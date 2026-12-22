// AIdeal content script: the badge next to the send button.
// Reads the message box only to classify it, in memory. Nothing is sent anywhere.
(function () {
  if (window.__aidealV1) return;
  window.__aidealV1 = true;

  const A = globalThis.AIdeal;
  const siteKey = A.siteForHost(location.hostname);
  if (!siteKey) return;
  const SITE = A.SITES[siteKey];
  // Filled again once the settings load, since the user can pick the language there.
  const S = Object.assign({}, A.strings());

  const state = {
    settings: null,
    quota: {},          // optionId -> { notice?, manualOutUntil? }: no message counts are kept
    corrections: {},    // "type:word" -> { chosenType: count }
    manualType: null,   // the user's correction for the current draft
    classified: null,   // the last classification before any correction
    ignored: {},        // chat path -> { id, n }: the same switch suggestion sent n times in a row without switching (memory only)
    lastDecision: null,
    lastSummary: '',
    lastSendAt: 0,
    correctedThisDraft: false,
    timer: null,
    dead: false,
  };

  // After the extension is updated or removed, the old script stays in open tabs without an API.
  const alive = () => !state.dead && !!(globalThis.chrome && chrome.runtime && chrome.runtime.id);

  // ---------- page helpers and switching (page.js) ----------
  const planOf = () => (state.settings && state.settings.plans[siteKey]) || 'paid';
  const {
    visible, first, cached, getInput, getKnownPicker, labelOf, textOf, EDITABLE, TURNS, isEditable, findPicker, switchTo, highlightPicker, lastSwitch,
  } = A.makePage({ SITE, siteKey, S, planOf });

  // ---------- storage ----------
  const store = chrome.storage.local;
  async function load() {
    if (!alive()) return teardown();
    const d = await store.get(['settings', 'quota', 'corrections']);
    state.settings = Object.assign({ consent: false, off: false, preference: 'balance', plans: {}, nano: true }, d.settings);
    Object.assign(S, A.strings(state.settings.lang));
    if (typeof refreshNano === 'function' && state.settings.consent) refreshNano();
    state.quota = (d.quota && d.quota[siteKey]) || {};
    state.corrections = d.corrections || {};
  }
  async function saveQuota() {
    if (!alive()) return teardown();
    const d = await store.get('quota');
    const all = d.quota || {};
    all[siteKey] = state.quota;
    await store.set({ quota: all });
  }
  chrome.storage.onChanged.addListener(() => load().then(schedule));

  // ---------- badge (badge.js) ----------
  const { host, badge, place, closeMenu, hide, render, flash } = A.makeBadge({
    state, S, SITE, alive, store,
    page: { visible, first, cached, getInput },
    actions: {
      teardown: () => teardown(), currentOption: () => shownCurrent(), chatKey: () => chatKey(),
      evaluate: (...a) => evaluate(...a), correct: (...a) => correct(...a), onSwitch: (...a) => onSwitch(...a), markOut: (...a) => markOut(...a),
      diagnose: (...a) => diagnose(...a), explain: (...a) => explain(...a),
      // Switching needs the picker found by its own selectors; one found only by its text can just be pointed at.
      canSwitch: () => !!getKnownPicker(),
    },
  });

  // ---------- behaviour ----------
  const currentOption = () => A.optionForLabel(siteKey, labelOf(findPicker()), planOf());
  // The picker is on a model AIdeal has no rank for (ChatGPT's "Older models": "5.6 High"): its level, and its name
  // as the picker shows it, for the badge's "instead of".
  const otherCurrent = () => {
    const label = labelOf(findPicker());
    const cur = A.optionForLabel(siteKey, label, planOf());
    return cur && A.otherModel(siteKey, label, cur) ? { level: cur.level, name: label.replace(/^chatgpt\s*/i, '').trim() } : null;
  };
  // What the badge names as the model in use.
  // On ChatGPT the badge names it as the picker does ("6.2 Sol Light"), since the lowest level is called Instant on
  // some accounts and Light on others.
  const shownCurrent = () => {
    const o = otherCurrent();
    if (o) return { id: 'other', name: o.name, level: o.level };
    const cur = currentOption();
    if (!cur || siteKey !== 'chatgpt') return cur;
    const label = labelOf(findPicker()).replace(/^chatgpt\s*/i, '').replace(/^gpt-/i, '').trim();
    return A.modelInLabel(siteKey, label) ? Object.assign({}, cur, { name: label }) : cur;
  };
  // A new chat starts on a landing path and moves to its own address after the first message.
  const LANDING = /^\/(|new|app|chat|c|g\/[^/]+)\/?$/;
  const chatKey = () => location.pathname;
  let lastPath = location.pathname;
  function followPath() {
    const now = location.pathname;
    if (now === lastPath) return;
    if (LANDING.test(lastPath) && state.ignored[lastPath] && !state.ignored[now]) state.ignored[now] = state.ignored[lastPath];
    delete state.ignored[lastPath];
    lastPath = now;
    state.expanded = false;
  }

  function availableOptions() {
    let list = A.optionsFor(siteKey, planOf());
    // The lowest ChatGPT level is called Light on some accounts: name it the way this picker does.
    if (siteKey === 'chatgpt' && /\blight\b/i.test(labelOf(findPicker()))) {
      list = list.map((o) => (o.id === 'instant' ? Object.assign({}, o, { name: o.name.replace(/Instant$/, 'Light') }) : o));
    }
    // The option in use is offered even if the chosen plan doesn't list it (the plan setting may be out of date),
    // so a user already on it isn't told to switch away on every message.
    const cur = currentOption();
    return cur && !list.some((o) => o.id === cur.id) ? list.concat(cur) : list;
  }

  function quotaMap() {
    const now = Date.now();
    const m = {};
    for (const o of SITE.options) m[o.id] = A.quotaState(state.quota[o.id], now, null);
    return m;
  }

  // Learns only from a matched list word, and only once the user has corrected it twice.
  function classifyWithCorrections(text) {
    let c = A.detect(text);
    // Chrome's built-in model, when it already answered for this exact text.
    const known = c.source === 'none' && nano.answers.get(text);
    if (known && known.type) c = { ...c, type: known.type, confidence: 1, source: 'nano' };
    const key = c.keys && c.keys[0];
    const learned = key && state.corrections[key];
    if (learned) {
      const [t, n] = Object.entries(learned).sort((a, b) => b[1] - a[1])[0];
      if (n >= 2) return { ...c, type: t, confidence: 1, learned: true };
    }
    return c;
  }

  // ---------- Chrome's built-in model (optional, on this computer) ----------
  const nano = { state: 'unknown', answers: new Map(), pending: null, next: null, retry: null };
  function refreshNano() {
    if (!alive()) return;
    if (state.settings && state.settings.nano === false) { nano.state = 'off'; return; }
    try {
      chrome.runtime.sendMessage({ type: 'nanoState' }, (r) => {
        if (chrome.runtime.lastError) return;
        nano.state = (r && r.state) || 'unavailable';
        // While Chrome's model is downloadable or downloading, look again in a minute, with one timer at most
        // however often the settings change.
        clearTimeout(nano.retry);
        if (nano.state === 'downloading' || nano.state === 'downloadable') nano.retry = setTimeout(refreshNano, 60000);
      });
    } catch (e) { nano.state = 'unavailable'; }
  }
  // Ask only once typing has paused for 1.5 s, so the model doesn't run on every keystroke pause.
  let nanoTimer = null;
  function scheduleNano(text) {
    if (nano.state !== 'available') return;
    const known = nano.answers.get(text);
    if (known && (known.type || known.difficulty || Date.now() - known.at < 30000)) return;
    clearTimeout(nanoTimer);
    nanoTimer = setTimeout(() => { if (textOf(getInput()).trim() === text) askNano(text); }, 1500);
  }

  // One question at a time; while one is out, only the newest text waits. A failed answer is kept for 30 s.
  function askNano(text) {
    if (nano.state !== 'available' || !alive()) return;
    const known = nano.answers.get(text);
    if (known && (known.type || Date.now() - known.at < 30000)) return;
    if (nano.pending) { if (nano.pending !== text) nano.next = text; return; }
    nano.pending = text;
    try {
      chrome.runtime.sendMessage({ type: 'nanoClassify', text }, (r) => {
        nano.pending = null;
        const ok = !chrome.runtime.lastError && r;
        const type = ok && r.type ? r.type : null;
        const difficulty = ok && r.difficulty ? r.difficulty : null;
        nano.answers.set(text, { type, difficulty, at: Date.now() });
        if (nano.answers.size > 50) nano.answers.delete(nano.answers.keys().next().value);
        // Only if the message hasn't changed while the model was thinking.
        if ((type || difficulty) && textOf(getInput()).trim() === text) evaluate();
        const next = nano.next;
        nano.next = null;
        if (next && textOf(getInput()).trim() === next) askNano(next);
      });
    } catch (e) { nano.pending = null; }
  }

  const active = () => state.settings && !state.settings.off && (state.settings.plans[siteKey] || 'paid') !== 'none';

  function evaluate() {
    clearTimeout(state.timer);
    if (!alive()) return teardown();
    if (!state.settings) return;
    followPath();
    if (!active()) return hide();
    if (!state.settings.consent) return render(null, null);
    const text = textOf(getInput()).trim();
    if (!text) {
      state.manualType = null; state.classified = null; state.lastDecision = null; state.correctedThisDraft = false;
      state.autoDone = false; clearTimeout(autoTimer);
      return hide();
    }
    // With no language chosen in the settings, the badge follows what the user writes: Hebrew text, Hebrew badge,
    // even on a page and browser set to English (live test, 22 Dec).
    if (!state.settings.lang) {
      const he = /[\u0590-\u05FF]/.test(text) || A.hebrew();
      if ((S.dir === 'rtl') !== he) Object.assign(S, A.strings(he ? 'he' : 'en'));
    }
    const auto = classifyWithCorrections(text);
    state.classified = auto;
    // A picture, video or song comes from the site's own tool, not from a stronger model: no advice.
    // A follow-up that only makes sense in the chat ("make it shorter", "the second one") gets no badge: "task type
    // unclear" on half their messages was noise (10-agent test, 22 Dec).
    const followUp = (auto.signals || []).includes('needs context');
    if ((auto.source === 'chat' || followUp) && !state.manualType) { state.lastDecision = null; return hide(); }
    if (auto.source === 'media' && !state.manualType) { state.lastDecision = { state: 'media', media: auto.media }; return render('unclear', state.lastDecision); }
    const type = state.manualType || auto.type;
    // Difficulty from fixed rules. Chrome's model, while unmeasured, may only turn "medium" into "hard", and only
    // when the rules already saw a sign of a hard task; never for a type the user set by hand.
    const diff = A.difficultyOf(text, type);
    let difficulty = diff.level;
    const fromNano = nano.answers.get(text);
    // Savings mode spends deep thinking only on clearly hard tasks, and a raise from Chrome's model is never clear,
    // so there it would change nothing: Chrome's model is not asked for it.
    const mayRaise = !state.manualType && difficulty === 'medium' && diff.points >= 1 && state.settings.preference !== 'savings';
    if (mayRaise && fromNano && fromNano.difficulty === 'hard') difficulty = 'hard';
    // Chrome's model is asked when the other layers aren't sure of the type, or when it could raise the difficulty,
    // never for Hebrew, which Chrome doesn't list as supported, and only after a pause in typing (see scheduleNano).
    const notHebrew = !/[\u0590-\u05FF]/.test(text);
    if (notHebrew && (auto.source === 'none' || mayRaise)) scheduleNano(text);
    state.difficulty = difficulty;
    state.difficultyWhy = difficulty === 'hard' && diff.why.length ? diff.why[0] : null;
    const cur = currentOption();
    const decision = A.decide({
      type, options: availableOptions(), currentId: cur && cur.id,
      preference: state.settings.preference, quota: quotaMap(), difficulty, other: otherCurrent(),
      // Chrome's model may raise a task to hard, but that alone never makes it clearly hard.
      clearlyHard: diff.level === 'hard' && diff.clear !== false,
      soft: difficulty === 'medium' && A.softMedium(diff, type),
    });
    state.lastDecision = decision;
    render(type, decision);
    maybeAutoSwitch(decision);
  }

  function schedule() {
    clearTimeout(state.timer);
    state.timer = setTimeout(evaluate, 300);
  }

  async function correct(type) {
    state.manualType = type;
    const c = state.classified;
    const key = c && c.keys && c.keys[0];
    // One correction per draft at most, and only when it changes the type.
    if (key && type !== c.type && !c.learned && !state.correctedThisDraft && alive()) {
      state.correctedThisDraft = true;
      const d = await store.get('corrections');
      const all = d.corrections || {};
      all[key] = all[key] || {};
      all[key][type] = (all[key][type] || 0) + 1;
      await store.set({ corrections: all });
      state.corrections = all;
    }
    evaluate();
  }

  // "Why this suggestion?": what AIdeal saw and went by, including what it knows about the quota.
  function explain() {
    const d = state.lastDecision;
    const c = state.classified;
    const type = state.manualType || (c && c.type);
    const quotaNow = Object.entries(quotaMap()).filter(([, v]) => v === 'out' || v === 'low')
      .map(([id, v]) => { const o = SITE.options.find((x) => x.id === id); return `${o ? o.name : id} ${v === 'out' ? '✗' : '↓'}`; });
    const text = S.whyLine({
      type: (type && S.types[type]) || S.unclear,
      diff: S.diffNames[state.difficulty] || S.diffNames.medium,
      hint: state.difficultyWhy && S.why[state.difficultyWhy],
      pref: S.prefNames[state.settings.preference] || S.prefNames.balance,
      plan: (SITE.planNames && SITE.planNames[planOf()]) || planOf(),
      quota: quotaNow.length ? S.quotaKnown(quotaNow.join(', ')) : S.quotaUnknown,
    }) + (d && d.target && d.state === 'switch' ? ` → ${d.target.name}` : '');
    flash('muted', text, true);
    setTimeout(schedule, 9000);
  }

  // Automatic switching (settings, off by default; only where AIdeal can switch, never on Claude): once per draft,
  // after a pause in typing, to the model the badge recommends.
  const AUTO_WAIT = 1500;
  let autoTimer = null;
  function maybeAutoSwitch(decision) {
    clearTimeout(autoTimer);
    if (!state.settings.autoSwitch || !SITE.canSwitch || !decision || decision.state !== 'switch' || !decision.target) return;
    if (state.autoDone || !getKnownPicker()) return;
    const id = decision.target.id;
    autoTimer = setTimeout(async () => {
      const d = state.lastDecision;
      if (state.autoDone || !d || d.state !== 'switch' || !d.target || d.target.id !== id || !alive()) return;
      if (document.querySelector('[aria-haspopup][aria-expanded="true"]')) return; // the user has a menu open
      state.autoDone = true;
      const ok = await switchTo(d.target);
      flash(ok ? 'ok' : 'warn', ok ? '✓ ' + S.autoSwitched(d.target.name) : S.switchFailed);
      setTimeout(schedule, 2500);
    }, AUTO_WAIT);
  }

  async function onSwitch(target, canSwitch) {
    delete state.ignored[chatKey()];
    if (!canSwitch) {
      flash('muted', highlightPicker() ? S.whereHint : S.pickerNotFound);
      setTimeout(schedule, 5000);
      return;
    }
    const ok = await switchTo(target);
    if (!ok) highlightPicker();
    flash(ok ? 'ok' : 'warn', ok ? '✓ ' + S.switched : S.switchFailed);
    setTimeout(schedule, 2500);
  }

  // Page check, from the badge's menu: which of the site's elements AIdeal finds, and what the last switch saw.
  // The report holds page labels and settings only, never what the user typed, and leaves the computer only if the
  // user pastes it somewhere.
  function pageReport() {
    const which = (sels) => {
      for (const s of sels) if ([...document.querySelectorAll(s)].some(visible)) return s;
      return null;
    };
    const known = getKnownPicker();
    const picker = known || findPicker();
    const label = picker ? labelOf(picker).slice(0, 60) : '';
    const opt = picker ? currentOption() : null;
    const sw = lastSwitch();
    const d = state.lastDecision;
    const v = (globalThis.chrome && chrome.runtime && chrome.runtime.getManifest) ? chrome.runtime.getManifest().version : '?';
    const lines = [
      `AIdeal ${v} page check, ${siteKey}, ${location.pathname.split('/')[1] || '/'}`,
      `plan ${planOf()}, preference ${(state.settings && state.settings.preference) || '?'}`,
      `input: ${which(SITE.input) || 'NOT FOUND'}`,
      `send: ${which(SITE.send) || 'NOT FOUND'}`,
      `picker: ${known ? (SITE.picker.find((s) => known.matches(s)) || 'cached') : picker ? 'found by text only' : 'NOT FOUND'}${label ? ` "${label}"` : ''} -> ${opt ? opt.id : 'unknown option'}`,
      `last decision: ${d ? `${d.state} ${d.target ? d.target.id : ''}` : 'none yet'}`,
      `last switch: ${sw ? `to ${sw.target}, picker ${sw.picker}, menu ${sw.menu}, items ${JSON.stringify(sw.items)}, picked ${JSON.stringify(sw.picked)}, ${sw.result ? 'OK' : 'FAILED'}` : 'none yet'}`,
    ];
    const ok = (x) => (x ? '✓' : '✗');
    const short = `${S.diagInput} ${ok(which(SITE.input))} · ${S.diagSend} ${ok(which(SITE.send))} · ${S.diagPicker} ${ok(known)}${opt ? ` (${label})` : known ? ` ("${label}" ?)` : ''}`;
    return { text: lines.join('\n'), short, allFound: !!(which(SITE.input) && which(SITE.send) && known && opt) };
  }
  async function diagnose() {
    const r = pageReport();
    let copied = false;
    try { await navigator.clipboard.writeText(r.text); copied = true; } catch (e) { copied = false; }
    flash(r.allFound ? 'ok' : 'warn', r.short + ' · ' + (copied ? S.diagCopied : S.diagCopyFailed));
    setTimeout(schedule, 8000);
  }

  async function markOut() {
    const cur = currentOption();
    if (!cur) return flash('warn', S.pickerNotFound);
    state.quota[cur.id] = A.markOut(state.quota[cur.id], Date.now(), null);
    await saveQuota();
    evaluate();
  }

  // A send counts only once, and only if the message box empties afterwards.
  function onSend() {
    const now = Date.now();
    if (now - state.lastSendAt < 800) return;
    evaluate(); // the decision as it stood at the moment of sending
    const d = state.lastDecision;
    if (!d) return;
    state.lastSendAt = now;
    const counts = d.state === 'switch' && !!currentOption() && d.target;
    setTimeout(() => {
      if (textOf(getInput()).trim()) return; // not sent (blocked, or a newline in a long message)
      followPath();
      // Only the same suggestion ignored again counts: a different one (a lighter model for an easy message after
      // three ignored "use Opus") is news and shows in full. Before 1.0.7 any three ignored suggestions in a chat
      // folded the badge into a bare dot for the rest of the chat, which read as "it stopped suggesting" (user
      // report on Claude, 22 Dec), where switching is always by hand.
      if (counts) {
        const prev = state.ignored[chatKey()];
        state.ignored[chatKey()] = prev && prev.id === counts.id ? { id: counts.id, n: prev.n + 1 } : { id: counts.id, n: 1 };
      }
      state.manualType = null;
      state.correctedThisDraft = false;
      schedule();
    }, 300);
  }

  const onInput = (e) => { if (e.target instanceof Element && isEditable(e.target)) schedule(); };
  const onKey = (e) => {
    if (e.key !== 'Enter' || e.shiftKey || e.isComposing || !state.settings || !state.settings.consent || !active()) return;
    const input = getInput();
    if (input && (e.target === input || input.contains(e.target)) && textOf(input).trim()) onSend();
  };
  const onClick = (e) => {
    if (e.composedPath().includes(host)) return;
    closeMenu(false);
    if (!state.settings || !state.settings.consent || !active()) return;
    const t = e.target instanceof Element && e.target.closest(SITE.send.join(','));
    if (t) onSend();
  };
  document.addEventListener('input', onInput, true);
  document.addEventListener('keydown', onKey, true);
  document.addEventListener('click', onClick, true);

  // Quota notices: short texts the site adds in alerts, dialogs or next to the message box,
  // never anything inside the box itself.
  let pending = [];
  let scanTimer = null;
  function scan() {
    scanTimer = null;
    const nodes = pending;
    pending = [];
    if (!alive()) return teardown();
    if (!state.settings || !state.settings.consent || !active()) return;
    const input = getInput();
    // The area around the message box, unless it also holds the conversation.
    let zone = input && (input.closest('form') || input.parentElement?.parentElement?.parentElement);
    if (zone && zone.querySelector(TURNS)) zone = null;
    // Never read anything the user writes (the box, or any area holding an editable field) or the conversation.
    const readable = (n) => !isEditable(n) && !n.querySelector(EDITABLE) && !n.closest(TURNS) && !n.querySelector(TURNS)
      && !(input && (input.contains(n) || n.contains(input)));
    const candidates = [];
    for (const n of nodes) {
      if (!n.isConnected || host.contains(n)) continue;
      const inZone = (zone && zone.contains(n)) || n.closest('[role="alert"],[role="status"],[role="dialog"],[role="alertdialog"]');
      if (!inZone || n.closest(TURNS)) continue;
      if (readable(n) && (n.textContent || '').trim().length <= 200) candidates.push(n);
      // A re-rendered block may hold a short notice inside it.
      else for (const c of [...n.querySelectorAll('*')].slice(0, 300)) if (readable(c) && (c.textContent || '').trim().length <= 200 && !c.firstElementChild) candidates.push(c);
    }
    for (const n of candidates) {
      const text = (n.textContent || '').trim();
      if (!text) continue;
      const notice = A.noticeFromText(text, SITE, Date.now());
      // Charge the notice to the model it names, or else to the one in use.
      const named = notice && A.optionForLabel(siteKey, text.replace(/\b(upgrade to|get|try|switch to|use|using)\b[^.!?\n]*|\bhigh (demand|traffic|load)\b/gi, ' '), planOf());
      const opt = named || (notice && currentOption());
      if (notice && opt) {
        state.quota[opt.id] = Object.assign({}, state.quota[opt.id], { notice });
        saveQuota();
        schedule();
        return;
      }
    }
  }
  const observer = new MutationObserver((muts) => {
    place(); // a site dialog may have opened or closed
    if (!state.settings || !state.settings.consent) return;
    for (const m of muts) for (const n of m.addedNodes) if (n instanceof Element) pending.push(n);
    if (pending.length > 500) pending = pending.slice(-500);
    if (!scanTimer && pending.length) scanTimer = setTimeout(scan, 250);
  });

  function teardown() {
    if (state.dead) return;
    state.dead = true;
    observer.disconnect();
    clearTimeout(state.timer);
    clearTimeout(autoTimer);
    document.removeEventListener('input', onInput, true);
    document.removeEventListener('keydown', onKey, true);
    document.removeEventListener('click', onClick, true);
    window.removeEventListener('resize', place);
    window.removeEventListener('scroll', place, true);
    host.remove();
  }

  if (!document.body) return teardown();
  load().then(() => {
    observer.observe(document.body, { childList: true, subtree: true });
    // Notices that were already on the page when it loaded.
    pending.push(...document.querySelectorAll('[role="alert"],[role="status"],[role="alertdialog"]'));
    scan();
    schedule();
  });
})();
