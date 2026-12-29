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
    autoTo: null,       // { chat, id }: the last automatic switch, to notice when the user moves back
    autoOff: {},        // chat path -> true: the user undid an automatic switch here, so AIdeal leaves this chat's model alone
    lastKeyAt: 0,
    switching: null,    // a switch in progress (one at a time)
    snoozed: false,     // "Not now" on the first-run badge: hidden in this tab until it reloads
    locked: {},         // optionId -> until: the site's menu showed it locked or unavailable for this account
    seen: null,         // { plan, planAt, from }: the plan read from the account label or the model menu, when none is chosen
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
  // No plan chosen yet: the free plan, so nobody is sent to a model they don't have (round 22: the default was paid).
  // No plan chosen counts as free, unless the site's own picker shows an option that only paid plans have: then the
  // account is paid, whatever the settings say (round 23: a paid user who never opened settings got free advice).
  let pickerPlan = null;
  // With no plan chosen: what the picker showed, then what the site's own model menu showed (kept with the menu's
  // record), then the free plan. A Plus account left on "not chosen" was read as Free, so the badge suggested Think,
  // which the Plus menu doesn't offer, and the switch failed (live check, 23 Dec).
  // The higher of the two guesses (a Max account whose picker shows Opus and whose menu offers Fable is Max), and a
  // menu guess lasts 30 days, so a changed plan is read again (10-agent review, 23 Dec).
  const PLAN_DAYS = 30;
  const seenPlan = () => (state.seen && state.seen.plan && Date.now() - (state.seen.planAt || 0) < PLAN_DAYS * 864e5 ? state.seen.plan : null);
  const planRank = (p) => Object.keys(SITE.plans).indexOf(p);
  // The plan word the site prints by the account name is the site's own statement, so it wins over both guesses
  // (user report, 23 Dec: with no plan chosen and the menu never opened, every site read as free).
  const accountSeen = () => !!(state.seen && state.seen.from === 'account' && seenPlan());
  // The account label wins over the plan chosen in settings too: a plan picked once goes out of date when the user
  // upgrades or cancels, and the label is read again every visit (user request, 24 Dec: "it should know by itself").
  // A plan picked by hand wins while the label hasn't changed since it was picked, and "Not used" always wins
  // (sites.js choiceHolds; QA, 26 Dec).
  // An account label read on an earlier visit, with no label on the page now (a collapsed sidebar, a cancelled plan
  // that shows none): the picker and the menu, which show what the account has today, may replace it (QA 20, 26 Dec:
  // an old label beat the page for up to 30 days, and every switch failed).
  let labelCheckAt = 0, labelShown = false;
  const staleLabel = () => {
    if (!accountSeen() || !SITE.accountPlan) return false;
    if (Date.now() - labelCheckAt > 5000) { labelCheckAt = Date.now(); labelShown = !!planFromPage(); }
    return !labelShown;
  };
  const planOf = () => {
    const label = accountSeen() && !(staleLabel() && pickerPlan && pickerPlan !== state.seen.plan) ? state.seen.plan : null;
    if (A.choiceHolds(state.settings, siteKey, label)) return state.settings.plans[siteKey];
    return label || (state.settings && state.settings.plans[siteKey])
      || [pickerPlan, seenPlan()].filter(Boolean).sort((a, b) => planRank(b) - planRank(a))[0] || 'free';
  };
  // Where the plan came from, for "Why this suggestion?": picked in settings, read from the site, or only assumed
  // (QA 20, 26 Dec: it always said "found automatically").
  const planSource = () => {
    const label = accountSeen() ? state.seen.plan : null;
    if (A.choiceHolds(state.settings, siteKey, label)) return 'chosen';
    if (label) return 'found';
    if (state.settings && state.settings.plans[siteKey]) return 'chosen';
    return pickerPlan || seenPlan() ? 'found' : 'assumed';
  };
  const notUsed = () => !!(state.settings && state.settings.plans && state.settings.plans[siteKey] === 'none');
  // Reads the plan word next to the account name (sites.js accountPlan). Nothing else on the page is read for it.
  function planFromPage() {
    const ap = SITE.accountPlan;
    if (!ap) return null;
    for (const el of document.querySelectorAll(ap.sel)) {
      let n = el;
      for (let i = 0; i < (ap.up || 0) && n.parentElement; i++) n = n.parentElement;
      const text = (n.innerText || n.textContent || '').trim();
      if (!text || text.length > 200) continue;
      let word = null;
      if (ap.re) { const m = text.match(new RegExp(ap.re, 'i')); word = m && m[1]; }
      else {
        // A label of its own (Gemini's tier label) is the word; a block with the name above it (ChatGPT) ends with it.
        const lines = text.split(/\n+/).map((x) => x.trim()).filter(Boolean);
        word = !ap.up ? lines[0] : lines.length > 1 ? lines[lines.length - 1] : null;
      }
      const plan = word && ap.map[word.toLowerCase()];
      if (plan && SITE.plans[plan]) return plan;
    }
    return null;
  }
  let accountCheckedAt = 0, planReadHere = false;
  async function notePlanFromPage() {
    if (!alive() || notUsed() || Date.now() - accountCheckedAt < 5000) return;
    accountCheckedAt = Date.now();
    const plan = planFromPage();
    // The account label moved away from what it said when a plan was picked by hand (an upgrade, a cancellation): the
    // pick is dropped for good, so it doesn't come back if the label later says the old thing again (QA 25, 29 Dec: a
    // "Plus" picked on Free returned after a cancellation and sent the user to a model Free doesn't have).
    const st = state.settings || {};
    const basis = st.planBasis && Object.prototype.hasOwnProperty.call(st.planBasis, siteKey) ? st.planBasis[siteKey] : undefined;
    if (plan && st.plans && st.plans[siteKey] && st.plans[siteKey] !== 'none' && basis !== undefined && basis !== plan) {
      const d = await store.get('settings');
      if (d.settings && d.settings.consent && d.settings.plans && d.settings.plans[siteKey] === st.plans[siteKey]) {
        delete d.settings.plans[siteKey];
        if (d.settings.planBasis) delete d.settings.planBasis[siteKey];
        await store.set({ settings: d.settings });
      }
    }
    if (!plan || (accountSeen() && state.seen.plan === plan && Date.now() - state.seen.planAt < 864e5)) return;
    state.seen = { plan, planAt: Date.now(), from: 'account' };
    await saveSite('seen', state.seen);
    schedule();
  }
  // The plan as soon as the page shows it, with nothing typed yet (user report, 24 Dec: a fresh install showed "not
  // detected yet" on every site, because the label was read only while a message was being written). The account
  // label first; on a site without one (Gemini), an option in the picker that only paid plans have, kept like the
  // menu's guess so the settings page can show it.
  async function notePlanNow() {
    if (!alive() || !state.settings || !state.settings.consent || state.settings.off || !active()) return;
    await notePlanFromPage();
    if ((accountSeen() && !staleLabel()) || (state.settings.plans && state.settings.plans[siteKey])) return;
    inferPlan(labelOf(findPicker()));
    if (pickerPlan && (!seenPlan() || planRank(pickerPlan) > planRank(seenPlan()))) {
      state.seen = { plan: pickerPlan, planAt: Date.now(), from: 'picker' };
      await saveSite('seen', state.seen);
    }
  }
  // Done for this page once the account label was read, or, on a site that shows none, once the picker gave a plan.
  const readPlan = () => notePlanNow().then(() => { planReadHere = accountSeen() || (!SITE.accountPlan && !!pickerPlan && !!seenPlan()); });
  function inferPlan(label) {
    if (!label || (state.settings && state.settings.plans[siteKey]) || pickerPlan) return;
    // A model the free plan doesn't have ("6.2 Sol Light" on ChatGPT) means a paid plan, whatever the level word says:
    // "Light" alone reads as Free's Instant, so a Plus account was taken for Free and offered 5.6 Luna (QA, 26 Dec).
    const named = A.modelInLabel(siteKey, label);
    const freeModels = A.optionsFor(siteKey, 'free').map((x) => x.model && A.shortModel(x.model)).filter(Boolean);
    if (named && (SITE.currentModels || []).includes(named) && freeModels.length && !freeModels.some((f) => A.sameModel(named, f))) { pickerPlan = 'paid'; return; }
    // The option the label names, and the smallest plan that has it, when the free plan doesn't (Helium means AI Plus
    // on Gemini, not the paid plan with Neon).
    // A label the free plan's own options can read says nothing about the plan: "Thinking" is Think on Free, and
    // looking it up in the top plan's list made a Free user a paid one (bug sweep, 23 Dec).
    if (A.optionForLabel(siteKey, label, 'free') && A.optionsFor(siteKey, 'free').some((x) => new RegExp(x.match, 'i').test(A.cleanLabel(label)))) return;
    const o = A.optionForLabel(siteKey, label, 'pro');
    if (!o || A.optionsFor(siteKey, 'free').some((x) => x.id === o.id)) return;
    const order = Object.keys(SITE.plans).filter((p) => p !== 'free');
    pickerPlan = order.find((p) => (SITE.plans[p] || []).includes(o.id)) || 'paid';
  }
  const {
    visible, first, cached, getInput, getKnownPicker, labelOf, textOf, EDITABLE, TURNS, isEditable, findPicker, switchTo, highlightPicker, lastSwitch,
    menuAvailability, MENU_SELECTOR, setAvailabilityListener,
  } = A.makePage({ SITE, siteKey, S, planOf });
  // The plan, read from the site's own model menu when the user chose none (user request, 23 Dec: "not chosen" made a
  // Plus account read as Free, so the badge suggested an option the menu doesn't have and the switch failed).
  // The smallest plan that offers every option the menu lets this account pick; on ChatGPT's newer picker, whose
  // menu names one level at a time, the level slider: Free has two levels, paid plans more (Plus showed five).
  // Only the menu's own labels and controls are read, never message text.
  async function notePlanFromMenu(m, av) {
    if (!alive() || (state.settings && state.settings.plans[siteKey]) || (accountSeen() && !staleLabel())) return;
    const free = A.optionsFor(siteKey, 'free').map((o) => o.id);
    // The open rows read as the free plan names them ("Thinking" is Think there), so an earlier guess can't hold
    // itself up by reading the menu its own way.
    const openFree = [...new Set(((av && av.openNames) || []).map((n) => { const o = A.optionForLabel(siteKey, n, 'free'); return o && o.id; }).filter(Boolean))];
    const extra = openFree.filter((id) => !free.includes(id));
    let plan = null;
    if (extra.length) {
      const order = Object.keys(SITE.plans).filter((p) => p !== 'free');
      plan = order.find((p) => extra.every((id) => (SITE.plans[p] || []).includes(id))) || 'paid';
    } else if (siteKey === 'chatgpt') {
      const sl = m.querySelector('[role="slider"]');
      if (sl && Number(sl.getAttribute('aria-valuemax')) - Number(sl.getAttribute('aria-valuemin') || 0) >= 2) plan = 'paid';
    }
    // A free plan only when the menu says so: paid rows behind an upgrade offer, or (Gemini) nothing but the free
    // options. Rows greyed out by a usage limit say nothing about the plan.
    if (!plan && av && openFree.length && openFree.every((id) => free.includes(id))
      && ((av.upsold || []).some((id) => !free.includes(id)) || (siteKey === 'gemini' && !av.locked.length))) plan = 'free';
    if (!plan || (seenPlan() === plan)) return;
    state.seen = { plan, planAt: Date.now() };
    await saveSite('seen', state.seen);
    schedule();
  }
  // Locked options seen in the site's own menu: kept for 3 days, cleared as soon as the menu shows them open.
  const LOCK_DAYS = 3;
  async function noteAvailability({ locked, open }) {
    if (!alive() || (!locked.length && !open.length)) return;
    const now = Date.now();
    let changed = false;
    for (const id of locked) { if (!(state.locked[id] > now)) changed = true; state.locked[id] = now + LOCK_DAYS * 864e5; }
    for (const id of open) if (state.locked[id]) { delete state.locked[id]; changed = true; }
    if (!changed) return;
    await saveSite('locked', state.locked);
    // During a switch the badge is showing its result; the next evaluation picks the change up.
    if (!state.switching) schedule();
  }
  setAvailabilityListener(noteAvailability);

  // ---------- storage ----------
  const store = chrome.storage.local;
  // One site's entry in a shared object (seen, locked, quota). Tabs of other sites write the same object, and Chrome
  // has no atomic update, so the write is read back once after a short random wait and repeated if another tab's
  // write replaced it (bug hunt, 24 Dec: two tabs opened together lost one site's plan in 3 of 10 runs). Nothing is
  // written once the user has withdrawn consent or deleted all data, even by a write that started before.
  async function saveSite(key, value) {
    for (let tries = 0; tries < 3; tries++) {
      if (!alive()) return;
      const d = await store.get([key, 'settings']);
      if (!d.settings || !d.settings.consent) return;
      const all = d[key] || {};
      all[siteKey] = value;
      await store.set({ [key]: all });
      await new Promise((r) => setTimeout(r, 60 + Math.floor(Math.random() * 140)));
      if (!alive()) return;
      const back = await store.get(key);
      if (JSON.stringify((back[key] || {})[siteKey]) === JSON.stringify(value)) return;
      // A newer value of this tab's own replaced it: nothing to repeat.
      const mine = { seen: state.seen, locked: state.locked, quota: state.quota }[key];
      if (mine !== value) return;
    }
  }
  // Records past the time the privacy policy gives are deleted, for every site, not only skipped: options shown locked
  // after 3 days, the plan read from the page after 30, and quota marks once they no longer apply (QA 20, 26 Dec: they
  // stayed in storage, hidden from the settings page's list).
  let pruned = false;
  async function prune(d) {
    if (pruned || !d.settings || !d.settings.consent) return;
    pruned = true;
    const now = Date.now();
    const out = {};
    if (d.locked) {
      const n = {};
      for (const [site, ids] of Object.entries(d.locked)) n[site] = Object.fromEntries(Object.entries(ids || {}).filter(([, until]) => until > now));
      if (JSON.stringify(n) !== JSON.stringify(d.locked)) out.locked = n;
    }
    if (d.seen) {
      const n = Object.fromEntries(Object.entries(d.seen).filter(([, v]) => v && now - (v.planAt || v.at || 0) < PLAN_DAYS * 864e5));
      if (Object.keys(n).length !== Object.keys(d.seen).length) out.seen = n;
    }
    if (d.quota) {
      const n = {};
      for (const [site, recs] of Object.entries(d.quota)) n[site] = Object.fromEntries(Object.entries(recs || {}).filter(([, r]) => A.quotaState(r, now) !== 'unknown'));
      if (JSON.stringify(n) !== JSON.stringify(d.quota)) out.quota = n;
    }
    if (Object.keys(out).length) { Object.assign(d, out); await store.set(out); }
  }
  async function load() {
    if (!alive()) return teardown();
    const d = await store.get(KEYS);
    await prune(d);
    state.locked = (d.locked && d.locked[siteKey]) || {};
    state.seen = (d.seen && d.seen[siteKey]) || null;
    state.settings = Object.assign({ consent: false, off: false, preference: 'balance', plans: {}, nano: true }, d.settings);
    Object.assign(S, A.strings(state.settings.lang));
    if (typeof refreshNano === 'function' && state.settings.consent && !state.settings.off) refreshNano();
    state.quota = (d.quota && d.quota[siteKey]) || {};
    state.corrections = d.corrections || {};
  }
  async function saveQuota() {
    if (!alive()) return teardown();
    await saveSite('quota', state.quota);
  }
  // Only the keys this script reads; the listener goes with teardown (store review).
  const KEYS = ['settings', 'quota', 'corrections', 'locked', 'seen'];
  // Not while a switch runs or its message shows: a lock noted by the switch itself wiped "Switched" at once (QA 20, 26
  // Dec, Google AI Plus); the check 2.5 s after the message picks the change up.
  const onStorage = (changes, area) => {
    if (area !== 'local' || !KEYS.some((k) => k in changes)) return;
    load().then(() => { if (!state.switching && Date.now() - (state.switchEndAt || 0) > 2600) schedule(); });
  };
  chrome.storage.onChanged.addListener(onStorage);

  // ---------- badge (badge.js) ----------
  const { host, badge, place, closeMenu, hide, render, flash } = A.makeBadge({
    state, S, SITE, alive, store,
    page: { visible, first, cached, getInput },
    actions: {
      teardown: () => teardown(), currentOption: () => shownCurrent(), chatKey: () => chatKey(),
      evaluate: (...a) => evaluate(...a), correct: (...a) => correct(...a), onSwitch: (...a) => onSwitch(...a), markOut: (...a) => markOut(...a),
      diagnose: (...a) => diagnose(...a), explain: (...a) => explain(...a),
      quotaBack: (...a) => quotaBack(...a), isMarked: () => isMarked(), quotaItems: () => quotaItems(),
      // Switching needs the picker found by its own selectors; one found only by its text can just be pointed at.
      // Not from a model newer than any AIdeal knows ("GPT-7 High"): switching would move the user back to an older
      // family. The badge then shows where to switch instead (round 23 review).
      canSwitch: () => !!getKnownPicker() && !newerModel(),
    },
  });

  // ---------- behaviour ----------
  function newerModel() {
    const label = labelOf(findPicker());
    const m = A.modelInLabel(siteKey, label);
    const cur = A.optionForLabel(siteKey, label, planOf());
    return !!(m && cur && !(SITE.currentModels || []).includes(m) && A.differentModel(siteKey, label, cur) && !A.otherModel(siteKey, label, cur));
  }
  const currentOption = () => { const l = labelOf(findPicker()); inferPlan(l); return A.optionForLabel(siteKey, l, planOf()); };
  // The picker is on a model AIdeal has no rank for (ChatGPT's "Older models": "5.6 High"): its level, and its name
  // as the picker shows it, for the badge's "instead of".
  const otherCurrent = () => {
    const label = labelOf(findPicker());
    const cur = A.optionForLabel(siteKey, label, planOf());
    return cur && A.otherModel(siteKey, label, cur) ? { level: cur.level, premium: !!cur.premium, name: label.replace(/^(chatgpt|claude)\s*/i, '').trim() } : null;
  };
  // What the badge names as the model in use.
  // On ChatGPT the badge names it as the picker does ("6.2 Sol Light"), since the lowest level is called Instant on
  // some accounts and Light on others.
  const shownCurrent = () => {
    const o = otherCurrent();
    if (o) return { id: 'other', name: o.name, level: o.level };
    const cur = currentOption();
    // Claude on a model newer than AIdeal knows ("Opus 6"): named as the picker shows it, not as Opus 5.6.
    if (cur && siteKey === 'claude') {
      const label = A.cleanLabel(labelOf(findPicker())).replace(/^claude\s*/i, '');
      return /\d/.test(A.modelInLabel(siteKey, label)) && A.differentModel(siteKey, label, cur) ? Object.assign({}, cur, { name: label }) : cur;
    }
    // Gemini in Hebrew: the model in use by the menu's own Hebrew name, as the suggestion is (10-agent review, 23 Dec).
    if (cur && siteKey === 'gemini') { const he = availableOptions().find((o) => o.id === cur.id); return he ? Object.assign({}, cur, { name: he.name }) : cur; }
    if (!cur || siteKey !== 'chatgpt') return cur;
    const label = labelOf(findPicker()).replace(/^chatgpt\s*/i, '').replace(/^gpt-/i, '').trim();
    return A.modelInLabel(siteKey, label) ? Object.assign({}, cur, { name: label }) : cur;
  };
  // A new chat starts on a landing path and moves to its own address after the first message.
  // New-chat pages, also on a second Google account (/u/1/app), a Gem and a ChatGPT project (bug hunt, 24 Dec).
  const LANDING = /^(\/u\/\d+)?\/(|new|app|chat|c|gem\/[^/]+|g\/[^/]+(\/project)?|project\/[^/]+)\/?$/;
  const chatKey = () => location.pathname;
  let lastPath = location.pathname;
  // Counts are kept per chat (at most 20 chats); only a new chat's first address hands its count to its own address.
  function followPath() {
    const now = location.pathname;
    if (now === lastPath) return;
    if (LANDING.test(lastPath) && state.ignored[lastPath] && !state.ignored[now] && Date.now() - state.lastSendAt < 10000) state.ignored[now] = state.ignored[lastPath];
    if (LANDING.test(lastPath) && state.landingUndo === lastPath && !LANDING.test(now) && Date.now() - state.lastSendAt < 10000) state.autoOff[now] = true;
    state.landingUndo = null;
    if (LANDING.test(lastPath)) delete state.ignored[lastPath];
    const keys = Object.keys(state.ignored);
    if (keys.length > 20) delete state.ignored[keys[0]];
    lastPath = now;
    state.expanded = false;
    // A draft's own choices stay with it: a type picked by hand in one chat doesn't follow the user to the next.
    state.manualType = null; state.correctedThisDraft = false; state.autoDone = false; state.autoLevel = null;
    // Another chat: a pending automatic switch belonged to the one the user left (round 22), and so did the last one.
    clearTimeout(autoTimer);
    state.autoTo = null;
    state.autoDone = false; state.autoLevel = null;
  }

  // The current model as a guess from its name, ranked like the plan's best option at that level.
  function estimatedCurrent() {
    const label = labelOf(findPicker()).replace(/^chatgpt\s*/i, '').trim();
    const level = label && A.estimateLevel(label);
    if (!level) return null;
    const same = A.optionsFor(siteKey, planOf()).filter((o) => o.level === level);
    const rank = same.length ? Object.assign({}, same.sort((a, b) => (b.rank.analysis || 0) - (a.rank.analysis || 0))[0].rank) : {};
    // Claude's "Auto" picks a model per message (issue #4): its own id, so a stronger pick says Auto may choose a faster one.
    return { id: /^auto$/i.test(label) ? 'auto' : 'estimated', name: label.slice(0, 40), level, rank, cost: 0, estimated: true };
  }
  function availableOptions() {
    let list = A.optionsFor(siteKey, planOf());
    // The lowest ChatGPT level is called Light on some accounts: name it the way this picker does.
    if (siteKey === 'chatgpt' && /\blight\b/i.test(labelOf(findPicker()))) {
      list = list.map((o) => (o.id === 'instant' ? Object.assign({}, o, { name: o.name.replace(/Instant$/, 'Light') }) : o));
    }
    // Gemini in Hebrew names its options in Hebrew: the badge uses the menu's own words (round 22).
    if (siteKey === 'gemini' && /[\u0590-\u05FF]/.test(labelOf(findPicker()))) {
      const HE_NAMES = { auto: 'אוטומטי', helium: 'הליום', neon: 'נאון', carbon: 'קרבון' };
      list = list.map((o) => (HE_NAMES[o.id] ? Object.assign({}, o, { name: HE_NAMES[o.id] }) : o));
    }
    // Never an option the site's menu showed as locked for this account.
    const now = Date.now();
    list = list.filter((o) => !(state.locked[o.id] > now));
    // (The "only what the menu offered" filter was removed in round 23: a submenu that lists two options made every
    // other option disappear for three days.)
    // The option in use is offered even if the chosen plan doesn't list it (the plan setting may be out of date),
    // so a user already on it isn't told to switch away on every message.
    const cur = currentOption();
    return cur && !list.some((o) => o.id === cur.id) ? list.concat(cur) : list;
  }

  function quotaMap() {
    const now = Date.now();
    const m = {};
    for (const o of SITE.options) m[o.id] = A.quotaState(state.quota[o.id], now);
    return m;
  }

  // The word a correction is learned on. A generic verb ("write", "make") alone would carry one correction to every
  // message that starts with it, a birthday poem included (bug sweep, 23 Dec): it is learned with the word after it.
  const GENERIC = /^(write|make|create|give|do|help|draft|generate|produce|prepare|כתוב|תכתוב|תכתבי|כתבי|צור|תיצור|תני|תן)$/i;
  // The word after it only from a fixed list of kinds of output ("email", "poem", "query"), so nothing else the user
  // typed is ever stored (10-agent review, 23 Dec: "write my divorce letter" stored "divorce").
  const KINDS = new Set(('email mail letter report essay poem story post tweet caption summary plan list script code function query sql '
    + 'class test program app website page proposal cv resume speech toast message text note article blog review analysis comparison '
    + 'table chart formula regex song joke description bio title headline outline presentation slides recipe menu schedule itinerary '
    + 'workout budget contract invoice cover '
    + 'מייל מכתב דוח חיבור שיר סיפור פוסט סיכום תוכנית רשימה סקריפט קוד פונקציה שאילתה מצגת נאום הודעה טקסט מאמר ביקורת ניתוח '
    + 'השוואה טבלה נוסחה תיאור כותרת מתכון תפריט חוזה הצעה').split(' '));
  const FILLER = new Set('a an the me us my our some up out it this that please pls quick short new לי לנו את בבקשה רק'.split(' '));
  function corrKey(c, text) {
    const key = c && c.keys && c.keys[0];
    if (!key) return null;
    const word = key.slice(key.indexOf(':') + 1);
    if (!GENERIC.test(word)) return key;
    // The verb with up to two Hebrew prefix letters ("ותכתוב"), then the first word that isn't filler, past any
    // punctuation ("Write: a cover letter").
    const words = String(text || '').toLowerCase().split(/[^\p{L}\d'"-]+/u).filter(Boolean);
    const at = words.findIndex((w) => w === word || (w.length > word.length && w.endsWith(word) && /^[ושהלבכמ]{1,2}$/.test(w.slice(0, w.length - word.length))));
    if (at < 0) return null;
    for (const w of words.slice(at + 1, at + 6)) {
      if (FILLER.has(w)) continue;
      const k = KINDS.has(w) ? w : KINDS.has(w.replace(/^ה/, '')) ? w.replace(/^ה/, '') : null;
      return k ? `${key} ${k}` : null;
    }
    return null;
  }
  // Learns only from a matched list word, and only once the user has corrected it twice.
  function classifyWithCorrections(text) {
    let c = A.detect(text);
    // Chrome's built-in model, when it already answered for this exact text.
    const known = c.source === 'none' && nano.answers.get(text);
    if (known && known.type) c = { ...c, type: known.type, confidence: 1, source: 'nano' };
    const key = corrKey(c, text);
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
    nanoTimer = setTimeout(() => { if (active() && state.settings.consent && textOf(getInput()).trim() === text) askNano(text); }, 1500);
  }

  // One question at a time; while one is out, only the newest text waits. A failed answer is kept for 30 s.
  function askNano(text) {
    if (nano.state !== 'available' || !alive() || !active() || !state.settings.consent) return;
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

  const active = () => state.settings && !state.settings.off && !state.snoozed && planOf() !== 'none';

  function evaluate() {
    clearTimeout(state.timer);
    state.timer = null;
    if (!alive()) return teardown();
    if (!state.settings) return;
    // A switch that waits from an earlier run is dropped; this run arms a new one if it still holds (bug hunt, 24 Dec:
    // pausing AIdeal or deleting all data left a pending automatic switch that still fired).
    clearTimeout(autoTimer);
    pendingFire = null;
    followPath();
    // Settings, billing and pricing pages have no chat: nothing to show there. Checked on each run, since these sites
    // move between pages without reloading (round 23: the manifest's exclude list never applied after the first page).
    if (/^\/(settings|upgrade|admin|pricing|billing|account)\b/.test(location.pathname) || /#pricing\b/.test(location.hash)) return hide();
    if (!active()) return hide();
    if (!state.settings.consent) return render(null, null);
    // The account's plan is read and kept only once AIdeal is on and allowed (bug hunt, 24 Dec: it was stored before
    // consent, while paused and right after "Delete all data").
    notePlanFromPage();
    const text = textOf(getInput()).trim();
    if (!text) {
      state.manualType = null; state.classified = null; state.lastDecision = null; state.correctedThisDraft = false;
      state.autoDone = false; state.autoLevel = null; clearTimeout(autoTimer);
      return hide();
    }
    // With no language chosen in the settings, the badge follows what the user writes: Hebrew text, Hebrew badge,
    // even on a page and browser set to English (live test, 22 Dec).
    // Counted in what the user typed, not in pasted code or text (bug sweep, 29 Dec).
    const asked = A.typedRequest ? A.typedRequest(text, 600).request : text;
    if (!state.settings.lang) {
      // By the main script: a Hebrew phrase quoted in an English message keeps the badge English (QA 25, 29 Dec).
      const nHe = (asked.match(/[\u0590-\u05FF]/g) || []).length, nLat = (asked.match(/[A-Za-z]/g) || []).length;
      const he = nHe || nLat ? nHe > nLat : A.hebrew();
      if ((S.dir === 'rtl') !== he) Object.assign(S, A.strings(he ? 'he' : 'en'));
    }
    const auto = classifyWithCorrections(text);
    state.classified = auto;
    // A picture, video or song comes from the site's own tool, not from a stronger model: no advice.
    // A follow-up that only makes sense in the chat ("make it shorter", "the second one") gets no badge: "task type
    // unclear" on half their messages was noise (10-agent test, 22 Dec).
    const followUp = (auto.signals || []).includes('needs context');
    // Thanks, a message from someone in distress, or pasted material with no request yet: no badge.
    if ((['chat', 'personal', 'waiting'].includes(auto.source) || followUp) && !state.manualType) { state.lastDecision = null; return hide(); }
    // Russian, Arabic or any other language AIdeal doesn't read: no advice and no automatic switch, never a confident
    // guess (QA 25, 29 Dec: "chest pain, left arm numb" in Russian was sent to the light model).
    // Read in what the user typed, and in its first line or clause: "Translate this into English:" over pasted Russian
    // is an English request (bug sweep 2, 29 Dec: it got the "only English and Hebrew" note).
    const OTHER_RE = /[\u0400-\u04FF\u0600-\u06FF\u0750-\u077F\u0370-\u03FF\u0900-\u097F\u0E00-\u0E7F\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF]/g;
    const nOf = (s, re) => (s.match(re) || []).length;
    const otherLang = (s) => nOf(s, OTHER_RE) > 3 && nOf(s, OTHER_RE) > nOf(s, /[A-Za-z\u0590-\u05FF]/g);
    const lead = asked.trim().split(/\n|:\s/)[0];
    const askedInOurs = lead.length < asked.trim().length && nOf(lead, /[A-Za-z\u0590-\u05FF]/g) >= 12 && !otherLang(lead);
    if (otherLang(asked) && !askedInOurs && !state.manualType) { state.lastDecision = { state: 'lang' }; return render('unclear', state.lastDecision); }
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
    state.stakes = diff.stakes || null;
    // The first reason the badge has words for: "padding ignored" has none, and lost the hint (bug sweep, 23 Dec).
    // At any level, for "Why this suggestion?"; the badge itself names it only for a complex task (QA 25, 29 Dec).
    state.difficultyWhy = diff.stakes ? 'high stakes' : (diff.why.find((w) => S.why && S.why[w]) || null);
    const cur = currentOption();
    // The picker shows something AIdeal can't read (ChatGPT's "Auto"): no advice it can't act on, except for a hard
    // or high-stakes task (round 22: a nag on every message with a button that did nothing).
    // A model AIdeal doesn't know (a new one, ChatGPT's "Auto"): the badge stays, with its level guessed from the name
    // and marked as a guess; switching from it is left to the user (user request, 22 Dec).
    const est = !cur && !otherCurrent() ? estimatedCurrent() : null;
    // The user moved back from an automatic switch in this chat: leave this chat's model alone from now on.
    // Never for the new-chat page: every new chat starts there, so one undo there would turn switching off for good.
    // On a new-chat page the undo is kept aside and moves with the chat to its own address after the first send (QA,
    // 26 Dec: the undo was lost and the next message switched again). Never while a switch is running: the picker is
    // mid-change then, not undone (QA: a storage change mid-switch turned switching off for the chat).
    if (!state.switching && state.autoTo && state.autoTo.chat === chatKey() && cur && cur.id !== state.autoTo.id) {
      if (!LANDING.test(chatKey())) state.autoOff[chatKey()] = true; else state.landingUndo = chatKey();
      state.autoTo = null;
    }
    const opts = availableOptions();
    const decision = A.decide({
      type, options: est ? opts.concat(est) : opts, currentId: cur ? cur.id : est ? est.id : undefined,
      preference: state.settings.preference, quota: quotaMap(), difficulty, other: otherCurrent(),
      // Chrome's model may raise a task to hard, but that alone never makes it clearly hard.
      clearlyHard: diff.level === 'hard' && diff.clear !== false,
      soft: difficulty === 'medium' && A.softMedium(diff, type),
      stakes: diff.stakes || null,
    });
    // A plan with a single model (free Gemini): say so once in this tab, so the badge doesn't look broken, then stay out
    // of the way (QA 25, 29 Dec: "nothing ever appears and nothing says why").
    if (decision.state === 'none' && A.optionsFor(siteKey, planOf()).length < 2 && !state.singleSeen && SITE.options.length > 1) decision.state = 'single';
    if (est) { decision.estimated = est.name; decision.estimatedAuto = est.id === 'auto'; }
    state.lastDecision = decision;
    render(type, decision);
    maybeAutoSwitch(decision);
  }

  // At most 300 ms after the first change: a streaming answer next to the box changes the page every few ms, and
  // restarting the wait each time kept the badge from ever updating (10-agent review, 23 Dec).
  function schedule() {
    const now = Date.now();
    if (state.timer && now - state.schedAt >= 600) return; // waiting too long already: let it run
    clearTimeout(state.timer);
    if (!state.timer) state.schedAt = now;
    state.timer = setTimeout(evaluate, 300);
  }

  async function correct(type) {
    // Moved to another chat since the last check: settle that first, so it doesn't wipe this correction afterwards.
    followPath();
    state.manualType = type;
    const c = state.classified;
    const key = corrKey(c, textOf(getInput()).trim());
    // One correction per draft at most, and only when it changes the type.
    if (key && type !== c.type && !state.correctedThisDraft && alive()) {
      state.correctedThisDraft = true;
      const d = await store.get('corrections');
      const all = d.corrections || {};
      // Correcting a type AIdeal learned undoes it: the word starts over from this one correction (issue #6).
      all[key] = c.learned ? {} : all[key] || {};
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
      .map(([id, v]) => { const o = SITE.options.find((x) => x.id === id); return `\u2068${o ? o.name : id}\u2069 ${v === 'out' ? '✗' : '↓'}`; });
    const text = S.whyLine({
      type: (type && S.types[type]) || S.unclearShort || S.unclear,
      diff: S.diffNames[state.difficulty] || S.diffNames.medium,
      hint: state.difficultyWhy && S.why[state.difficultyWhy],
      pref: S.prefNames[state.settings.preference] || S.prefNames.balance,
      // Hebrew names for the plans that have one, as on the settings page (bug hunt, 24 Dec: "תוכנית: No Google AI plan").
      plan: ((n) => (S.planHe && S.planHe[n]) || n)((SITE.planNames && SITE.planNames[planOf()]) || planOf()),
      src: planSource(),
      quota: quotaNow.length ? S.quotaKnown(quotaNow.join(', ')) : S.quotaUnknown,
      // Model names are isolated so a Hebrew line keeps "6.2 Sol High" in order (QA 20, 26 Dec), and the arrow points
      // the way the text reads.
    }) + (d && d.target && d.state === 'switch' ? ` ${S.dir === 'rtl' ? '←' : '→'} \u2068${d.target.name}\u2069` : '');
    flash('muted', text, true);
    // Long enough to read; the next keystroke still brings the badge back (round 22: 9 seconds was too short).
    setTimeout(schedule, 25000);
  }

  // Automatic switching (settings, off by default; only where AIdeal can switch, never on Claude): once per draft,
  // after a pause in typing, to the model the badge recommends.
  const AUTO_WAIT = 1500;
  let autoTimer = null;
  // Round 22 (15-agent test): never in another chat than the one it was armed in, never after the text changed or
  // was sent, never while AIdeal's own menu or the site's is open, never two at once, never down a level unless the
  // preference is savings (otherwise a step down stays a suggestion), and not in a chat where the user undid an automatic switch or keeps ignoring the suggestion.
  let pendingFire = null;
  const LVS = ['light', 'advanced', 'deep'];
  // One automatic switch per message, with one exception: when the message grew into a harder task after a pause, one
  // more switch up is allowed (QA, 26 Dec: "quick question" + pause switched to Light, and the proof typed after it
  // stayed there).
  const autoSpent = (target) => state.autoDone && !(state.autoLevel && target && LVS.indexOf(target.level) > LVS.indexOf(state.autoLevel));
  function maybeAutoSwitch(decision) {
    clearTimeout(autoTimer);
    pendingFire = null;
    if (!state.settings.autoSwitch || !SITE.canSwitch || newerModel() || !decision || decision.state !== 'switch' || !decision.target) return;
    if (autoSpent(decision.target) || state.switching || !getKnownPicker()) return;
    // A health question may be an emergency: never hold its Enter or move the picker; the badge still advises (review,
    // 29 Dec: "my dad isn't breathing" waited for a switch to deep thinking).
    if (state.stakes === 'medical') return;
    const chat = chatKey();
    if (state.autoOff[chat] && !LANDING.test(chat)) return;
    // Switched back by hand on a new chat's page: not again in this message, even one level up (QA 20, 26 Dec).
    if (state.landingUndo && state.landingUndo === chat) return;
    const ig = state.ignored[chat];
    if (ig && ig.id === decision.target.id && ig.n >= 3) return;
    const cur = currentOption();
    const LV = ['light', 'advanced', 'deep'];
    // Savings is the exception: the person asked for the lowest level that is enough, so a step down is what they
    // switched it on for (30-agent test, 23 Dec: Extra High stayed on for "what's the capital of Australia?").
    const down = LV.indexOf(decision.target.level) < LV.indexOf(cur ? cur.level : '') || decision.reason === 'step_down';
    // A step down to a model that still has quota is no saving but the only way to send at all (QA 25, 29 Dec).
    if (!cur || (down && state.settings.preference !== 'savings' && !(decision.reason === 'quota_fallback' && decision.usedUpId === cur.id))) return;
    const id = decision.target.id;
    const draft = textOf(getInput()).trim();
    const fromId = cur.id;
    // now: the user pressed Enter (or Send) before the pause ran out; the send is held, the switch runs at once, and the
    // badge asks for Enter again (QA, 26 Dec: a send within about 1.8 s of the last key went on the old model).
    const fire = async (force) => {
      pendingFire = null;
      const d = state.lastDecision;
      if (autoSpent(d && d.target) || state.switching || !d || d.state !== 'switch' || !d.target || d.target.id !== id || !alive()) return;
      // Still on, still allowed, and the picker still where it was when this was armed: a pick the user made in the
      // site's own menu meanwhile is theirs (bug hunt, 24 Dec).
      if (!active() || !state.settings.consent || !state.settings.autoSwitch) return;
      const now = currentOption();
      if (!now || now.id !== fromId) return;
      if (chatKey() !== chat || textOf(getInput()).trim() !== draft || !draft) return;
      if (!force && Date.now() - state.lastKeyAt < AUTO_WAIT - 100) return;
      // A menu is open (AIdeal's or the site's): wait for it to close rather than drop the switch.
      if (state.menuOpen || document.querySelector('[aria-haspopup][aria-expanded="true"]')) { if (!force) { autoTimer = setTimeout(fire, 800); pendingFire = () => fire(true); } else flash('warn', S.sendAgain); return; }
      state.autoDone = true;
      state.autoLevel = d.target.level;
      const ok = await runSwitch(d.target);
      if (ok) state.autoTo = { chat, id: d.target.id };
      // Stopped because the user kept typing: the next pause may try again (QA, 26 Dec: it never ran again for that
      // message, so it went out on the weaker model).
      else if ((lastSwitch() || {}).stopped) { state.autoDone = false; state.autoLevel = null; }
      const r = switchResult(ok, S.autoSwitched(d.target.name));
      // A held send always gets "press Enter again", whether the switch worked or not (QA 20, 26 Dec: a failed switch
      // swallowed the Enter with no word).
      flash(r.cls, force && !r.text.includes(S.sendAgain) ? r.text + ' · ' + S.sendAgain : r.text);
      // "Press Enter again" stays until the user acts: at 2.5 s a magnifier user missed it (QA 25, 29 Dec). Typing or
      // sending brings the badge back anyway.
      setTimeout(schedule, force || r.text.includes(S.sendAgain) ? 60000 : 2500);
    };
    autoTimer = setTimeout(fire, AUTO_WAIT);
    pendingFire = () => fire(true);
  }
  // What the badge says after a switch: done, stopped because the user typed, or failed, plus where the picker ended up
  // when a failed switch changed it, and a reminder to press Enter again when a send was held back (store review).
  function switchResult(ok, okText) {
    const sw = lastSwitch() || {};
    const parts = [];
    if (ok) parts.push('✓ ' + okText);
    else if (sw.stopped) parts.push(S.switchStopped);
    else parts.push(S.switchFailed);
    if (!ok && sw.endLabel && sw.endLabel !== sw.label && !sw.undone) parts.push(S.leftOn(sw.endLabel.replace(/^chatgpt\s*/i, '')));
    if (sw.blockedSend) parts.push(S.sendAgain);
    return { cls: ok ? 'ok' : 'warn', text: parts.join(' · ') };
  }
  async function runSwitch(target) {
    if (state.switching) return state.switching;
    state.switching = switchTo(target).finally(() => { state.switching = null; state.switchEndAt = Date.now(); });
    return state.switching;
  }

  async function onSwitch(target, canSwitch) {
    delete state.ignored[chatKey()];
    state.autoTo = null; // the user's own switch is not an undo of the automatic one (round 23 review)
    clearTimeout(autoTimer);
    state.autoDone = true;
    if (state.switching) return;
    if (!canSwitch) {
      flash('muted', highlightPicker(true) ? (target && target.name && S.whereHintName ? S.whereHintName(target.name) : S.whereHint) : S.pickerNotFound);
      setTimeout(schedule, 5000);
      return;
    }
    const ok = await runSwitch(target);
    if (!ok && !(lastSwitch() || {}).stopped) highlightPicker();
    const r = switchResult(ok, S.switched);
    flash(r.cls, r.text);
    setTimeout(schedule, 2500);
  }

  // Page check, from the badge's menu: which of the site's elements AIdeal finds, and what the last switch saw.
  // The report holds page labels and settings only, never what the user typed, and leaves the computer only if the
  // user pastes it somewhere.
  // A label goes into the report only when it is nothing but a model and level name ("6.2 Sol High", "Opus 5.6",
  // "Helium"): a chat title like "How to think about high school" never does (round 23 review).
  function namesOption(x) {
    const t = String(x || '').replace(/[\u2010-\u2015]/g, '-').replace(/^chatgpt\s*/i, '').trim();
    if (!t || t.length > 40 || !A.optionForLabel(siteKey, t, planOf())) return false;
    const rest = t.toLowerCase().replace(/\b(gpt-?|claude|gemini|model|models?)\b/g, ' ').replace(/[\d.]+/g, ' ')
      .replace(/\b(sol|astra|luna|opus|sonnet|haiku|fable|auto|helium|neon|carbon|instant|light|medium|high|extra[ -]?high|x-?high|think(ing)?|standard|pro|max|legacy|default|new|·|-)\b/g, ' ')
      .replace(/אוטומטי|הליום|נאון|קרבון|[·()\-]/g, ' ').trim();
    return !rest;
  }
  function pageReport() {
    const which = (sels) => {
      for (const s of sels) if ([...document.querySelectorAll(s)].some(visible)) return s;
      return null;
    };
    const known = getKnownPicker();
    const picker = known || findPicker();
    const opt = picker ? currentOption() : null;
    // Only a label that names one of the site's options goes into the report: anything else could be a chat title.
    const label = picker && opt && namesOption(labelOf(picker)) ? labelOf(picker).slice(0, 60) : picker ? '[label not shown]' : '';
    const sw0 = lastSwitch();
    // Menu items and picks the same way: only names of the site's own options; anything else (a chat title, a project
    // name in a menu) is counted, not copied (round 23).
    const safe = (x) => (typeof x === 'string' && namesOption(x) ? x.slice(0, 40) : '[other]');
    const sw = sw0 && Object.assign({}, sw0, { items: (sw0.items || []).map((a) => [].concat(a).map(safe)), picked: sw0.picked ? safe(sw0.picked) : '' });
    const d = state.lastDecision;
    const v = (globalThis.chrome && chrome.runtime && chrome.runtime.getManifest) ? chrome.runtime.getManifest().version : '?';
    const lines = [
      `AIdeal ${v} page check, ${siteKey}, ${location.pathname.split('/')[1] || '/'}, selectors last checked live ${SITE.liveChecked || 'never'}`,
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

  // all: Claude's session limit is one pool for every model, but a weekly limit can be one model's alone, so on Claude
  // the menu asks which (QA 25, 29 Dec: one press marked all four models and every message said only "Quota used up").
  async function markOut(all) {
    const cur = currentOption();
    if (!cur) return flash('warn', S.pickerNotFound);
    const ids = siteKey === 'claude' && all === true ? SITE.options.map((o) => o.id) : [cur.id];
    for (const id of ids) state.quota[id] = A.markOut(state.quota[id], Date.now(), null);
    await saveQuota();
    evaluate();
  }
  // Undo from the badge: the current model's quota mark (the user's or a site notice's) is cleared (round 22).
  async function quotaBack() {
    // The model the badge says is used up, if there is one; else the one in use (round 23 review).
    const d = state.lastDecision;
    // By id: the name can be the menu's own (Hebrew on Gemini), and a lookup by name then cleared nothing (bug sweep, 23 Dec).
    const named = d && d.reason === 'quota_fallback' && (d.usedUpId || d.usedUp)
      && SITE.options.find((o) => (d.usedUpId ? o.id === d.usedUpId : o.name === d.usedUp));
    // Else the one in use if it is marked, else the one model that is (bug sweep 2: with Opus marked and Sonnet fitting on
    // its own, the menu had no way back for Opus).
    const inUse = currentOption();
    const outNow = SITE.options.filter((o) => quotaMap()[o.id] === 'out');
    const cur = named || (inUse && quotaMap()[inUse.id] === 'out' ? inUse : outNow.length === 1 ? outNow[0] : inUse);
    if (!cur) return;
    // Claude: all marks go when every model was marked (the shared pool); a mark on one model alone goes on its own
    // (bug sweep, 29 Dec: "back" for Sonnet cleared "only Opus ran out").
    const outIds = Object.keys(state.quota).filter((id) => quotaMap()[id] === 'out');
    if (siteKey === 'claude' && SITE.options.every((o) => outIds.includes(o.id))) for (const id of Object.keys(state.quota)) delete state.quota[id];
    else delete state.quota[cur.id];
    await saveQuota();
    evaluate();
  }
  // The quota items of the ⋯ menu: "back" for a model marked used up, and "ran out" for the one in use when it isn't
  // marked yet, so a second model can be marked too (QA 25, 29 Dec).
  function quotaItems() {
    const items = [];
    if (isMarked() || Object.values(quotaMap()).filter((v) => v === 'out').length === 1) items.push([S.quotaBack, quotaBack]);
    const cur = currentOption();
    if (!cur || quotaMap()[cur.id] !== 'out') {
      if (siteKey === 'claude' && cur && S.outOne) items.push([S.outOne(cur.name), () => markOut(false)], [S.outAll, () => markOut(true)]);
      else items.push([S.outBtn, () => markOut(false)]);
    }
    return items;
  }
  const isMarked = () => {
    const d = state.lastDecision;
    if (d && d.reason === 'quota_fallback' && d.usedUp) return true;
    const cur = currentOption(); return !!cur && quotaMap()[cur.id] === 'out';
  };

  // A send counts only once, and only if the message box empties afterwards.
  function onSend() {
    if (state.lastDecision && state.lastDecision.state === 'single') state.singleSeen = true;
    const now = Date.now();
    if (now - state.lastSendAt < 800) return;
    evaluate(); // the decision as it stood at the moment of sending
    // Sent: an automatic switch now would change the model for the next message, not this one (round 22).
    clearTimeout(autoTimer);
    pendingFire = null;
    state.autoDone = true; state.autoLevel = null;
    const d = state.lastDecision;
    state.lastSendAt = now;
    // A message with no badge (thanks, a follow-up) still ends its draft: the next one starts fresh, or its automatic
    // switch is skipped (bug sweep, 23 Dec).
    if (!d) {
      setTimeout(() => {
        if (textOf(getInput()).trim()) { state.autoDone = false; state.autoLevel = null; return; }
        state.autoTo = null;
        followPath();
        state.manualType = null; state.correctedThisDraft = false; state.autoDone = false; state.autoLevel = null;
        schedule();
      }, 300);
      return;
    }
    const counts = d.state === 'switch' && !!currentOption() && d.target;
    setTimeout(() => {
      // Not sent (blocked, or a newline in a long message): the draft goes on, and so may its automatic switch.
      // The site didn't send (an answer still streaming, a newline): the draft goes on, and so does its switch, armed
      // again (QA, 26 Dec: the waiting switch was dropped and the next Enter sent on the old model).
      if (textOf(getInput()).trim()) { state.autoDone = false; state.autoLevel = null; schedule(); return; }
      // Sent: the last automatic switch belonged to that message, so a later pick in the site's menu is no undo of it
      // (bug hunt, 24 Dec: following AIdeal's next suggestion by hand turned automatic switching off for the chat).
      state.autoTo = null;
      followPath();
      // Only the same suggestion ignored again counts: a different one (a lighter model for an easy message after
      // three ignored "use Opus") is news and shows in full. Before 1.0.7 any three ignored suggestions in a chat
      // folded the badge into a bare dot for the rest of the chat, which read as "it stopped suggesting" (user
      // report on Claude, 22 Dec), where switching is always by hand.
      // "In a row": a send whose suggestion wasn't this switch resets the count (round 22).
      if (counts) {
        const prev = state.ignored[chatKey()];
        state.ignored[chatKey()] = prev && prev.id === counts.id ? { id: counts.id, n: prev.n + 1 } : { id: counts.id, n: 1 };
      } else delete state.ignored[chatKey()];
      state.manualType = null;
      state.correctedThisDraft = false;
      state.autoDone = false; state.autoLevel = null;
      schedule();
    }, 300);
  }

  const onInput = (e) => { if (e.target instanceof Element && isEditable(e.target)) { state.lastKeyAt = Date.now(); schedule(); } };
  // ProseMirror (ChatGPT, Claude) handles Backspace or Delete over a selection, cut, drop and undo itself and fires no
  // input event, so a cleared box kept its badge (issue #2). These edits, and the box changing under the observer
  // below, run the check too.
  const EDIT_KEYS = /^(Backspace|Delete)$/;
  const onEditKey = (e) => { if (EDIT_KEYS.test(e.key) || ((e.ctrlKey || e.metaKey) && /^[xyz]$/i.test(e.key))) onInput(e); };
  // Only the user's own Enter or click counts as a send; one the page makes up counts for nothing (security review,
  // 24 Dec). The page tests run in jsdom, where no event is trusted, and set __aidealTrustSynthetic instead; a page
  // can't set it, since content scripts run in their own world.
  const real = (e) => e.isTrusted || window.__aidealTrustSynthetic === true;
  const onKey = (e) => {
    // Cut, undo and redo by their key position: macOS sends no keyup while Cmd is held, and a Hebrew layout names
    // the key "ז", not "z" (10-agent review, 23 Dec).
    if ((e.ctrlKey || e.metaKey) && /^Key[XYZ]$/.test(e.code || '')) onInput(e);
    if (e.key !== 'Enter' || e.shiftKey || e.isComposing || !state.settings || !state.settings.consent || !active()) return;
    const input = getInput();
    if (real(e) && input && (e.target === input || input.contains(e.target)) && textOf(input).trim()) {
      if (holdForSwitch(e)) return;
      onSend();
    }
  };
  // A due automatic switch that hasn't run yet: hold this send, switch now, and ask for Enter again.
  function holdForSwitch(e) {
    // An Enter right after the last key, before the 300 ms check ran, had no switch armed yet and went out on the old
    // model (QA 25, 29 Dec: 5 of 5 sends within 250 ms): the check runs now, then the switch is held as usual.
    if (state.switching || !state.settings || !state.settings.autoSwitch) return false;
    // A menu is open: the switch can't run now, so the send goes through rather than being swallowed (QA 20).
    if (state.menuOpen || document.querySelector('[aria-haspopup][aria-expanded="true"]')) return false;
    evaluate();
    const go = pendingFire;
    if (!go) return false;
    e.preventDefault(); e.stopImmediatePropagation();
    clearTimeout(autoTimer);
    go();
    return true;
  }
  const onClick = (e) => {
    if (e.composedPath().includes(host)) return;
    closeMenu(false);
    if (!state.settings || !state.settings.consent || !active()) return;
    const t = e.target instanceof Element && e.target.closest(SITE.send.join(','));
    if (t && real(e)) { if (holdForSwitch(e)) return; onSend(); }
  };
  document.addEventListener('input', onInput, true);
  for (const t of ['cut', 'drop', 'paste']) document.addEventListener(t, onInput, true);
  document.addEventListener('keyup', onEditKey, true);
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
    // Nor a search dialog, a list of chats, a link or a toast about a chat: chat titles are the user's words (round 22:
    // a chat named "Why do I keep hitting usage limits?" in search marked the model used up).
    const chatList = (d) => !!d && !!d.querySelector('input,[role="searchbox"],[role="combobox"],a[href*="/c/"],a[href*="/chat/"],a[href*="/app/"]');
    const readable = (n) => !isEditable(n) && !n.querySelector(EDITABLE) && !n.closest(TURNS) && !n.querySelector(TURNS)
      && !(input && (input.contains(n) || n.contains(input))) && !n.closest('a[href]') && !n.querySelector('a[href*="/c/"],a[href*="/chat/"]')
      && !/\b(renamed|archived|deleted|pinned|moved)\b|שונה שם|הועבר לארכיון|נמחק/i.test(n.textContent || '')
      && !chatList(n.closest('[role="dialog"],[role="alertdialog"],[role="status"]'));
    // A model menu the user (or a switch) opened: read which options it shows locked. Labels of the site's own menu
    // only, never message text.
    for (const n of nodes) {
      if (!n.isConnected || host.contains(n)) continue;
      // Only the model menu: one opened while the known picker says it is expanded, or the one it points to. Search,
      // mention and slash popups are listboxes too, and their entries are chat titles (round 23 review).
      const pk = getKnownPicker();
      if (!pk || pk.getAttribute('aria-expanded') !== 'true') continue;
      const ctl = pk.getAttribute('aria-controls');
      const menus = (n.matches(MENU_SELECTOR) ? [n] : [...n.querySelectorAll(MENU_SELECTOR)].slice(0, 3))
        .filter((m) => !ctl || m.id === ctl || m.closest('#' + CSS.escape(ctl)));
      for (const m of menus) { const av = menuAvailability(m); noteAvailability(av).then(() => notePlanFromMenu(m, av)); }
    }
    const candidates = [];
    for (const n of nodes) {
      if (!n.isConnected || host.contains(n)) continue;
      const inZone = (zone && zone.contains(n)) || n.closest('[role="alert"],[role="status"],[role="dialog"],[role="alertdialog"]');
      if (!inZone || n.closest(TURNS)) continue;
      if (readable(n) && (n.textContent || '').trim().length <= 200) candidates.push(n);
      // A re-rendered block may hold a short notice inside it.
      else for (const c of [...n.querySelectorAll('*')].slice(0, 300)) if (readable(c) && (c.textContent || '').trim().length <= 200 && !c.firstElementChild) candidates.push(c);
    }
    // A file the user attached is the user's own words too: its chip sits in the form ("API limit reached -
    // screenshot.png" marked the model used up and switched; QA, 26 Dec).
    const FILE_CHIP = '[data-testid*="attachment" i],[data-testid*="file" i],[class*="attachment" i],[class*="file-" i],[class*="upload" i],[aria-label*="attachment" i],[aria-label*="file" i],[aria-label*="קובץ"],[aria-label*="צירוף"]';
    const FILE_NAME = /\S\.(png|jpe?g|gif|webp|heic|svg|pdf|docx?|xlsx?|csv|tsv|txt|md|json|pptx?|zip|rtf|odt|mp[34]|mov|wav|py|js|ts|html?)\b/i;
    for (const n of candidates) {
      const text = (n.textContent || '').trim();
      if (!text || FILE_NAME.test(text) || (zone && zone.contains(n) && n.closest(FILE_CHIP))) continue;
      const notice = A.noticeFromText(text, SITE, Date.now());
      // Charge the notice to the model it names next to the limit ("limit for High", "Opus limit"), never to a
      // fallback it mentions ("responses now come from Instant", "עברנו ל-Helium"); else to the one in use.
      // The model named next to "limit" is read before the fallback sentences are dropped ("limit for High … responses
      // now come from Medium") (round 23).
      const first = notice && text.match(/limit (for|on) ([^.!?,\n]{1,30})/i);
      const firstOpt = first && A.optionForLabel(siteKey, first[2], planOf());
      const clean = notice && text.replace(/\b(upgrade to|get|try|switch to|use|using|now on|now come from|come from|responses? (will )?(now )?(come|be) from|switched (you )?to|moved (you )?to|keep chatting (with|on|using)|continue (with|on|using)|you can (still )?use|still use)\b[^.!?\n]*|\b[\w. -]{1,25}\b(is|are) still available\b[^.!?\n]*|\b[\w., -]{1,40}\bremains? available\b[^.!?\n]*|(עברנו|הועברת|ישתמשו|נעבור|להמשיך|המשך|תמשיך|תמשיכי)\s*(ל-?|ב-?|עם)[^.!?\n]*|יגיעו מ-?[^.!?\n]*|\bhigh (demand|traffic|load)\b/gi, ' ');
      const near = notice && (clean.match(/limit (for|on) ([^.!?,\n]{1,30})|([^.!?,\n\s]{2,20}) limit\b|(?:למגבלת|למכסת)\s+([^.!?,\n]{1,20})/i) || []);
      const named = notice && (firstOpt || (near[2] && A.optionForLabel(siteKey, near[2], planOf())) || (near[3] && A.optionForLabel(siteKey, near[3], planOf()))
        || (near[4] && A.optionForLabel(siteKey, near[4], planOf())) || A.optionForLabel(siteKey, clean, planOf()));
      const opt = named || (notice && currentOption());
      // Claude's limits are one shared pool: a notice that names no model covers them all, also while the picker is
      // on Auto, which names no option (10-agent review, 23 Dec: such notices were dropped).
      const pool = siteKey === 'claude' && notice && !named;
      // ChatGPT: a limit on a model with no level named ("the Plus plan limit for GPT-6.2 Sol") covers every level of
      // that model, so the badge doesn't send the user up to High of the same model (QA 20, 26 Dec).
      const modelName = siteKey === 'chatgpt' && notice && !named && A.modelInLabel(siteKey, (first && first[2]) || near[2] || '');
      const sameModel = modelName ? SITE.options.filter((o) => o.model && A.sameModel(modelName, A.shortModel(o.model))).map((o) => o.id) : [];
      if (notice && (opt || pool || sameModel.length)) {
        const ids = pool ? SITE.options.map((o) => o.id) : sameModel.length ? sameModel : [opt.id];
        for (const id of ids) state.quota[id] = Object.assign({}, state.quota[id], { notice });
        saveQuota();
        schedule();
        return;
      }
    }
  }
  const observer = new MutationObserver((muts) => {
    if (!badge.hidden) place(); // a site dialog may have opened or closed; a hidden badge has nothing to move
    if (!state.settings || !state.settings.consent) return;
    // The account label and the picker usually draw after the page loads: look again (at most every 5 seconds) until
    // this page's plan is known.
    if (!planReadHere && Date.now() - accountCheckedAt >= 5000) readPlan();
    // The box changed without an input event, or the site moved to another chat without reloading (issue #2).
    if (location.pathname !== lastPath) { followPath(); schedule(); }
    else {
      const box = getInput();
      if (box && muts.some((m) => m.target === box || box.contains(m.target))) schedule();
      // A model picked in the site's own menu: the badge follows it, instead of keeping the old advice until the next
      // key (QA 20, 26 Dec). At most twice a second, and not while AIdeal switches.
      else if (box && !state.switching && Date.now() - (state.pickerCheckedAt || 0) > 500 && textOf(box).trim()) {
        state.pickerCheckedAt = Date.now();
        const cur = currentOption();
        const id = cur ? cur.id : null;
        if (id !== state.pickerSeen) { const had = state.pickerSeen !== undefined; state.pickerSeen = id; if (had && Date.now() - (state.switchEndAt || 0) > 2600) schedule(); }
      }
    }
    for (const m of muts) for (const n of m.addedNodes) if (n instanceof Element) pending.push(n);
    if (pending.length > 500) pending = pending.slice(-500);
    if (!scanTimer && pending.length) scanTimer = setTimeout(scan, 250);
  });

  function teardown() {
    if (state.dead) return;
    // The extension was updated or reloaded while this tab stayed open: this copy of AIdeal can no longer read its
    // settings, so it says so once instead of vanishing (QA 20, 26 Dec: open tabs stopped working with no word).
    const updated = !!document.body && !(globalThis.chrome && chrome.runtime && chrome.runtime.id) && state.settings && state.settings.consent && !state.settings.off;
    state.dead = true;
    observer.disconnect();
    clearTimeout(state.timer);
    clearTimeout(autoTimer);
    document.removeEventListener('input', onInput, true);
    for (const t of ['cut', 'drop', 'paste']) document.removeEventListener(t, onInput, true);
    document.removeEventListener('keyup', onEditKey, true);
    document.removeEventListener('keydown', onKey, true);
    document.removeEventListener('click', onClick, true);
    window.removeEventListener('resize', place);
    window.removeEventListener('scroll', place, true);
    try { chrome.storage.onChanged.removeListener(onStorage); } catch (e) { /* the API is gone after an update */ }
    if (updated && active()) {
      closeMenu();
      const note = document.createElement('span');
      note.className = 'muted';
      note.textContent = S.updatedRefresh;
      const x = document.createElement('button');
      x.type = 'button'; x.textContent = '✕'; x.setAttribute('aria-label', S.close);
      x.addEventListener('click', () => host.remove());
      badge.replaceChildren(note, x);
      badge.hidden = false;
      place();
      return;
    }
    host.remove();
  }

  if (!document.body) return teardown();
  load().then(() => {
    observer.observe(document.body, { childList: true, subtree: true });
    // Notices that were already on the page when it loaded.
    pending.push(...document.querySelectorAll('[role="alert"],[role="status"],[role="alertdialog"]'));
    scan();
    schedule();
    readPlan();
    // The live sites draw the account block late, often with no change the observer would act on in time.
    for (const t of [2000, 6000, 15000]) setTimeout(() => { if (!planReadHere) { accountCheckedAt = 0; readPlan(); } }, t);
  });
})();
