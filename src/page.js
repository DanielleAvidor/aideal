// AIdeal page helpers: finding the message box and the model picker on the page, and switching the model the way a
// person would (open the picker, pick the item). Used by content.js; selectors come from sites.js (see liveChecked
// there and docs/LIVE-CHECK.md).
(function (root) {
  function makePage({ SITE, siteKey, S, planOf }) {
    const A = root.AIdeal;
    const visible = (el) => !!el && el.isConnected && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
    const first = (sels) => {
      for (const s of sels) {
        const el = [...document.querySelectorAll(s)].find(visible);
        if (el) return el;
      }
      return null;
    };
    const cache = {};
    const cached = (name, find) => {
      const c = cache[name];
      if (c && c.isConnected && visible(c)) return c;
      cache[name] = find();
      return cache[name];
    };
    const getInput = () => cached('input', () => first(SITE.input));
    // A button whose label only mentions the model is not the picker: ChatGPT shows "Dismiss model retirement notice"
    // next to an older model (live test, 22 Dec), and the loose selectors matched it first, so Switch pressed it and
    // failed. Such buttons are skipped, and within a selector one that opens a menu wins.
    const NOT_PICKER = /dismiss|close|notice|banner|retire|upgrade|learn more|סגור|סגירה|לסגור|הודעה/i;
    // A loose selector ("button[aria-label*=model]") only counts near the message box: in the sidebar it matched a
    // chat's "More options for <chat title>" button, which then went into the page report (round 22).
    function nearInput(el) {
      const input = getInput();
      if (!input) return false;
      for (let a = input, i = 0; a && i < 6; a = a.parentElement, i++) if (a.contains(el)) return true;
      const r = input.getBoundingClientRect(), q = el.getBoundingClientRect();
      return Math.abs(q.top - r.top) < 260 && q.left < r.right + 40 && q.right > r.left - 40;
    }
    function findKnownPicker(sels) {
      for (const s of sels) {
        const loose = s.includes('*=');
        const els = [...document.querySelectorAll(s)].filter(visible)
          .filter((el) => !loose || nearInput(el))
          .filter((el) => !NOT_PICKER.test(el.getAttribute('aria-label') || '') && !NOT_PICKER.test(el.textContent || ''));
        const el = els.find((e) => e.hasAttribute('aria-haspopup') || e.hasAttribute('aria-expanded')) || els[0];
        if (el) return el;
      }
      return null;
    }
    const getKnownPicker = () => cached('picker', () => findKnownPicker(SITE.picker));

    // The picker's label as a person sees it: text inside hidden parts is left out. On ChatGPT's work plans the
    // button also holds every level name in hidden text, so its whole text read "GPT-6.2 Sol LightNoneMinimal...
    // Persistent" (user report, 22 Dec).
    function visibleText(el) {
      const parts = [];
      const walker = document.createTreeWalker(el, 4 /* text */);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const t = (n.nodeValue || '').trim();
        if (!t) continue;
        let hidden = false;
        for (let p = n.parentElement; p && !hidden; p = p === el ? null : p.parentElement) {
          const cs = getComputedStyle(p);
          if (cs.display === 'contents') continue; // a wrapper with no box of its own (ChatGPT's label)
          if (cs.opacity === '0' || /rect\(0/.test(cs.clip || '') || /inset\(50%/.test(cs.clipPath || '')) { hidden = true; break; }
          // aria-hidden hides text from screen readers, not from sight: ChatGPT shows the level ("Light") in an
          // aria-hidden span next to a screen-reader-only copy, so skipping both lost it (issue #3).
          if (p.hidden || cs.display === 'none' || cs.visibility === 'hidden'
            || p.getClientRects().length === 0) hidden = true;
          else {
            const r = p.getBoundingClientRect();
            if ((r.width > 0 && r.width <= 2) || (r.height > 0 && r.height <= 2)) hidden = true; // screen-reader-only text
          }
        }
        if (!hidden) parts.push(t);
      }
      return parts.join(' ');
    }
    // Last guard: a label that still runs several level names together keeps only its first level.
    const LEVELS_RUN = /^(.*?(?:extra[ -]?high|high|medium|light|instant|none|minimal|max|ultra|persistent))(?=(?:none|minimal|light|medium|high|extra|max|ultra|persistent))/i;
    // One evaluation asks for the picker's label about ten times, and each read walks its text with getComputedStyle:
    // a read is reused for 150 ms (store review). A switch waits 250 ms between its checks, so it always reads afresh.
    const labelMemo = new WeakMap();
    const labelOf = (el) => {
      if (!el) return '';
      const m0 = labelMemo.get(el);
      const now = Date.now();
      if (m0 && now - m0.at < 150) return m0.text;
      const text = readLabel(el);
      labelMemo.set(el, { text, at: now });
      return text;
    };
    const readLabel = (el) => {
      const t = (visibleText(el) || el.textContent || '').replace(/\s+/g, ' ').trim();
      const m = t.match(LEVELS_RUN);
      return (m ? m[1] : t) || el.getAttribute('aria-label') || '';
    };
    const textOf = (el) => (el ? ('value' in el && typeof el.value === 'string' ? el.value : el.innerText || el.textContent || '') : '');
    const EDITABLE = 'textarea,input,[contenteditable]:not([contenteditable="false"]),[role="textbox"]';
    const isEditable = (n) => !!(n.isContentEditable || (n.closest && n.closest(EDITABLE)));

    // Used only to point at the picker; switching uses the known selectors alone.
    function findPicker() {
      const known = getKnownPicker();
      if (known) return known;
      const re = new RegExp(SITE.pickerText, 'i');
      const input = getInput();
      const cands = [...document.querySelectorAll('button,[role="button"]')]
        .filter(visible)
        .filter((b) => (b.hasAttribute('aria-haspopup') || b.hasAttribute('aria-expanded')) && re.test(labelOf(b)))
        .filter((b) => nearInput(b));
      if (!cands.length) return null;
      if (!input) return cands[0];
      const r = input.getBoundingClientRect();
      const dist = (b) => { const q = b.getBoundingClientRect(); return Math.hypot(q.left - r.left, q.top - r.top); };
      return cands.sort((a, b) => dist(a) - dist(b))[0];
    }

    const MENU_SEL = '[role="menu"],[role="listbox"]';
    // Conversation turns on each site: never read for notices.
    const TURNS = '[data-message-author-role],[data-testid^="conversation-turn"],.font-user-message,.font-claude-message,user-query,model-response,message-content';
    const ITEM_SEL = '[role="menuitem"],[role="menuitemradio"],[role="option"]';
    const SKIP_ITEM = /upgrade|get plus|get pro|\btry\b|learn more|שדרג|לשדרג|מידע נוסף/i;
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

    async function press(el) {
      const r = el.getBoundingClientRect();
      const o = { bubbles: true, cancelable: true, composed: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, button: 0 };
      el.dispatchEvent(new PointerEvent('pointerdown', { ...o, pointerType: 'mouse', isPrimary: true }));
      el.dispatchEvent(new MouseEvent('mousedown', o));
      el.dispatchEvent(new PointerEvent('pointerup', { ...o, pointerType: 'mouse', isPrimary: true }));
      el.dispatchEvent(new MouseEvent('mouseup', o));
      await sleep(150);
    }
    // Escape goes to the menu itself, never to whatever has focus: by then focus may be back in the message box, and
    // an Escape there could clear or close something of the user's (store review, 22 Dec).
    const pageEscape = (menus) => {
      const o = { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true };
      const at = (menus || []).find((m) => m && m.isConnected && visible(m)) || document.activeElement || document.body;
      const ev = new KeyboardEvent('keydown', o);
      ev[OWN] = true;
      at.dispatchEvent(ev);
    };

    // The menu that a press opened: the one the picker names, or one that was not there before.
    function openedMenu(picker, before) {
      const id = picker && picker.getAttribute('aria-controls');
      const named = id && document.getElementById(id);
      if (named && visible(named)) return named;
      const pid = picker && picker.id && typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(picker.id) : null;
      const labelled = pid && document.querySelector(`[aria-labelledby="${pid}"]`);
      if (labelled && visible(labelled) && labelled.matches(MENU_SEL)) return labelled;
      return [...document.querySelectorAll(MENU_SEL)].filter(visible).find((m) => !before.has(m)) || null;
    }
    function itemsIn(menu) {
      return [...menu.querySelectorAll(ITEM_SEL)].filter(visible).filter((i) =>
        // The item's own name, not its description: "Upgrade your workflow" under Neon doesn't make Neon an upsell (bug
        // hunt, 24 Dec: the menu check counted it open, the switch skipped it).
        !i.closest('a[href]') && !i.matches('a[href]') && i.getAttribute('aria-disabled') !== 'true' && !SKIP_ITEM.test(itemName(i)));
    }

    // Short lines of an item: its name, wherever the site puts it, without a long description.
    function itemLines(i) {
      const lines = (i.innerText || i.textContent || '').split('\n').map((l) => l.trim()).filter(Boolean);
      const short = lines.filter((l) => l.length <= 24);
      return short.length ? short : lines.slice(0, 1);
    }
    // A line that can be a name: short and with no comparison in it ("מעמיק יותר מהליום" describes Neon, it doesn't
    // name Helium; round 22: Switch to Helium clicked Neon in the Hebrew Gemini menu).
    const DESCRIBES = /יותר|בין|בשבילך|מהיר|\b(than|more|faster|between|picks?|chooses?|for you|best for|uses?)\b/i;
    const nameLines = (i) => itemLines(i).filter((l) => l.split(/\s+/).length <= 4 && !DESCRIBES.test(l));
    // An item's own name: its first line of text, without the description under it.
    function itemName(i) {
      const lines = (i.innerText || i.textContent || '').split('\n').map((l) => l.trim()).filter(Boolean);
      return lines[0] || i.getAttribute('aria-label') || '';
    }

    // Options the site lists but won't let this account use: disabled, locked or behind an upgrade ("Opus 5.6 · Not
    // supported in this version", with a lock). Read from the site's own menu labels whenever a model menu is open, so
    // AIdeal never recommends or switches to them (user request, 22 Dec).
    // Status words only: "requires more reasoning" or "upgrade your workflow" in a description is not a lock (round 23).
    // An upgrade pill or line in the row ("Upgrade", "Upgrade to Google AI Pro", "שדרוג ל-…") is a lock too: such rows
    // counted as open, so a free account read as paid (10-agent review, 23 Dec).
    const UPSELL_ROW = /^(upgrade|get (plus|pro|max|ultra)|(plus|pro|max|ultra|team)( plan)?|שדרוג|שדרגו|שדרג)$|\bupgrade to (google )?(ai )?(plus|pro|max|ultra|team|a paid plan)\b|שדרו?ג(ו|י)? ל-?/i;
    const LOCKED = /\bnot (supported|available)\b|\bunavailable\b|\blocked\b|\b(upgrade|subscribe) to (use|unlock|access)\b|\b(available|included) (with|on|in) (plus|pro|max|team|ultra|a paid plan)\b|\bget (plus|pro|max)\b|לא זמין|לא נתמך|נעול|זמין במנוי|למנויים בלבד|שדרג כדי/i;
    // A lock icon: exact class tokens and icon names, never a substring ("block" and "blockquote" contain "lock").
    const LOCK_ICON = '[data-icon="lock" i],[data-icon="lock-closed" i],[data-testid="lock-icon" i],[data-testid="lock" i],svg[aria-label="lock" i],[aria-label="locked" i],.lock,.lock-icon,.icon-lock';
    function menuAvailability(menu) {
      const locked = [], open = [], upsold = [], openNames = [];
      for (const i of [...menu.querySelectorAll(ITEM_SEL)].filter(visible)) {
        const name = nameLines(i).find((l) => A.optionForLabel(siteKey, l, planOf())) || '';
        const o = name && A.optionForLabel(siteKey, name, planOf());
        // Older models live in their own rows ("GPT-5.6 · legacy"): their lock says nothing about the current one.
        if (!o || (A.otherModel && A.otherModel(siteKey, name, o))) continue;
        const upsell = LOCKED.test(i.textContent || '') || itemLines(i).some((l) => UPSELL_ROW.test(l)) || !!i.querySelector(LOCK_ICON);
        const off = upsell || i.getAttribute('aria-disabled') === 'true' || i.hasAttribute('data-disabled') || i.matches(':disabled');
        (off ? locked : open).push(o.id);
        if (upsell) upsold.push(o.id);
        if (!off) openNames.push(name);
      }
      const L = [...new Set(locked)], O = [...new Set(open.filter((id) => !locked.includes(id)))];
      // A menu where nothing is open was misread, not a menu of locks: never lock every option (round 23).
      if (!O.length) return { locked: [], open: [], upsold: [], openNames: [] };
      return { locked: L, open: O, upsold: [...new Set(upsold)], openNames };
    }
    const MENU_SELECTOR = MENU_SEL;
    let onAvailability = null;
    const setAvailabilityListener = (fn) => { onAvailability = fn; };

    // Switching runs only after the user presses "Switch" in the badge.
    // What the last switch saw, for the page check (labels of the site's own menu, never message text).
    let last = null;
    const lastSwitch = () => last;
    // A switch takes a second or more and moves focus into the site's menu. While it runs (store review, 22 Dec):
    // - Enter and the send button are held back, so a message never goes out with a model halfway through the change;
    // - any other key the user types stops the switch and puts focus and caret back in the message box at once, so the
    //   keystroke lands there and not in the site's menu or slider;
    // - a switch that fails after it changed something is undone once, and the badge says where the picker ended up.
    let aborted = false;
    const isSendKey = (e) => e.key === 'Enter' && !e.shiftKey && !e.isComposing;
    const MODIFIERS = /^(Shift|Control|Alt|Meta|CapsLock|Tab|Escape|Fn|OS)$/;
    // Events AIdeal dispatches itself carry this mark and are never taken for the user. The page tests run in jsdom,
    // where no event is trusted, and set __aidealTrustSynthetic to stand in for a real keypress; a page can't set it,
    // since content scripts run in their own world.
    const OWN = '__aidealOwn';
    const fromUser = (e) => !e[OWN] && (e.isTrusted || root.__aidealTrustSynthetic === true);
    // Switching moves focus into the site's menu; it goes back to where the user was, caret included (round 22: an
    // automatic switch took focus from the message box mid-sentence and never gave it back).
    async function switchTo(target) {
      // A switch started from the badge's button starts with focus on the badge: the message box is then where the
      // user goes back to, with the caret at the end (bug hunt, 24 Dec: focus ended on the picker).
      const active = document.activeElement;
      const box = getInput();
      const fromBadge = !(active && isEditable(active)) && box && box.isConnected;
      const had = fromBadge ? box : active;
      const sel = typeof getSelection === 'function' ? getSelection() : null;
      let range = !fromBadge && sel && sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null;
      if (fromBadge && sel && typeof document.createRange === 'function') {
        try { range = document.createRange(); range.selectNodeContents(box); range.collapse(false); } catch (e) { range = null; }
      }
      let userMoved = false;
      let blockedSend = false;
      aborted = false;
      const restoreCaret = () => {
        if (fromBadgeCaret && typeof had.value === 'string' && typeof had.setSelectionRange === 'function') {
          try { had.setSelectionRange(had.value.length, had.value.length); } catch (e) { /* not a text field */ }
          return;
        }
        if (range && sel) { try { sel.removeAllRanges(); sel.addRange(range); } catch (e) { /* the range may be gone */ } }
      };
      const backToBox = () => {
        if (!had || !had.isConnected || !isEditable(had) || document.activeElement === had || typeof had.focus !== 'function') return;
        had.focus({ preventScroll: true });
        restoreCaret();
      };
      // The caret moves as the user keeps typing during the switch: the saved one follows it, so focus that comes back
      // later puts the next letters after the ones just typed, not before them (QA 20, 26 Dec: letters typed during a
      // switch came out of order or were lost).
      const trackCaret = () => {
        if (!sel || !sel.rangeCount || !had || document.activeElement !== had) return;
        const r = sel.getRangeAt(0);
        if (had.contains(r.startContainer)) { range = r.cloneRange(); fromBadgeCaret = false; }
      };
      let fromBadgeCaret = fromBadge;
      // Paste with the keyboard is typing too: Ctrl+V or Cmd+V (and Shift+Insert) during a switch goes to the message
      // box, not to the site's menu (QA 20, 26 Dec: a paste during a switch was lost).
      const isPaste = (e) => ((e.ctrlKey || e.metaKey) && !e.altKey && (e.code === 'KeyV' || /^v$/i.test(e.key))) || (e.shiftKey && e.key === 'Insert');
      // A paste that still lands outside the box (the menu or the picker had focus) is put into the box as plain text.
      const pasteToBox = (e) => {
        const t = e.target;
        if (!had || !had.isConnected || (t instanceof Node && had.contains(t))) return false;
        if (t instanceof Element && isEditable(t) && !t.closest(MENU_SEL + ',[role="menu"],[role="listbox"]')) return false;
        const text = e.clipboardData && e.clipboardData.getData('text/plain');
        if (!text) return false;
        e.preventDefault(); e.stopImmediatePropagation();
        backToBox();
        try { document.execCommand('insertText', false, text); } catch (err) { /* nothing to do */ }
        trackCaret();
        return true;
      };
      const onKey = (e) => {
        if (!fromUser(e)) return;
        // Typing in another field of the page (a search box, a chat's new name) is the user's own: the switch stops,
        // but the key and the focus stay where they are (bug hunt, 24 Dec: the letters landed in the draft).
        const t = e.target;
        const inMenu = t instanceof Element && t.closest(MENU_SEL + ',[role="menu"],[role="listbox"]');
        if (t instanceof Element && isEditable(t) && t !== had && !(had && had.contains && had.contains(t)) && !inMenu) { userMoved = true; aborted = true; return; }
        if (isSendKey(e)) {
          // Held back, not lost: the badge asks the user to press Enter again once the switch is over.
          e.preventDefault(); e.stopImmediatePropagation(); blockedSend = true; backToBox();
          return;
        }
        if (isPaste(e)) { aborted = true; backToBox(); return; }
        if (MODIFIERS.test(e.key) || e.ctrlKey || e.metaKey || e.altKey) return;
        // Focus moves before the browser inserts the character, so the keystroke goes into the message box. Closing
        // the site's menu afterwards hands focus to the picker, so the box is given focus again at the end.
        aborted = true; backToBox();
      };
      const onClick = (e) => {
        if (!fromUser(e) || !(e.target instanceof Element) || !e.target.closest(SITE.send.join(','))) return;
        e.preventDefault(); e.stopImmediatePropagation(); blockedSend = true;
      };
      const onPaste = (e) => { if (pasteToBox(e)) aborted = true; };
      window.addEventListener('keydown', onKey, true);
      window.addEventListener('click', onClick, true);
      window.addEventListener('paste', onPaste, true);
      document.addEventListener('selectionchange', trackCaret);
      if (had && had.addEventListener) had.addEventListener('input', trackCaret);
      try {
        const ok = await switchInner(target, true);
        if (last) { last.blockedSend = blockedSend; last.stopped = aborted; }
        return ok;
      } finally {
        window.removeEventListener('keydown', onKey, true);
        window.removeEventListener('click', onClick, true);
        window.removeEventListener('paste', onPaste, true);
        // Only when focus is still in the site's menu or nowhere: if the user clicked or typed elsewhere meanwhile,
        // that is where they are now (round 23).
        const now = document.activeElement;
        // Menus hand focus back to their trigger when they close: the picker button counts as "lost" too.
        const pk = getKnownPicker();
        const lost = !now || now === document.body || !!(now.closest && now.closest(MENU_SEL + ',[role="menu"],[role="listbox"],[role="dialog"]'))
          || (pk && (now === pk || pk.contains(now)));
        if (lost && !userMoved && had && had.isConnected && had !== document.body && typeof had.focus === 'function') {
          had.focus({ preventScroll: true });
          restoreCaret();
        }
        // The site's menu can hand focus back to its button a moment after it closed, after AIdeal put focus back in the
        // box: the next letters then went nowhere (QA 20, 26 Dec). For a short while after the switch, focus that goes to
        // the picker or the menu by itself goes back to the box, and a key or paste that lands there goes to the box too.
        // A click or tap anywhere ends this at once: where the user clicks is theirs.
        if (!userMoved && had && had.isConnected && had !== document.body) guardAfter();
        else { document.removeEventListener('selectionchange', trackCaret); if (had && had.removeEventListener) had.removeEventListener('input', trackCaret); }
      }
      function guardAfter() {
        const stray = (el) => {
          if (!el || el === document.body || el === document.documentElement) return true;
          const pk = getKnownPicker();
          return !!((pk && (el === pk || pk.contains(el))) || (el.closest && el.closest(MENU_SEL + ',[role="menu"],[role="listbox"]')));
        };
        let timer = null;
        const stop = () => {
          clearTimeout(timer);
          window.removeEventListener('focusin', onFocus, true);
          window.removeEventListener('keydown', onGuardKey, true);
          window.removeEventListener('paste', onGuardPaste, true);
          window.removeEventListener('pointerdown', onPointer, true);
          document.removeEventListener('selectionchange', trackCaret);
          if (had && had.removeEventListener) had.removeEventListener('input', trackCaret);
        };
        const onPointer = (e) => { if (fromUser(e)) stop(); };
        const onFocus = (e) => { if (stray(e.target)) setTimeout(() => { if (stray(document.activeElement)) backToBox(); }, 0); };
        const onGuardKey = (e) => {
          if (!fromUser(e) || !stray(e.target)) return;
          // Enter on the picker would open its menu again, and in the box it would send: neither is what the user meant.
          if (isSendKey(e)) { e.preventDefault(); e.stopImmediatePropagation(); backToBox(); return; }
          if (isPaste(e) || !(MODIFIERS.test(e.key) || e.ctrlKey || e.metaKey || e.altKey)) backToBox();
        };
        const onGuardPaste = (e) => { pasteToBox(e); };
        window.addEventListener('focusin', onFocus, true);
        window.addEventListener('keydown', onGuardKey, true);
        window.addEventListener('paste', onGuardPaste, true);
        window.addEventListener('pointerdown', onPointer, true);
        timer = setTimeout(stop, 1500);
        if (stray(document.activeElement)) backToBox();
      }
    }
    async function switchInner(target, mayUndo) {
      last = { target: target.id, picker: false, label: '', menu: false, items: [], picked: '', result: false, endLabel: '', undone: false };
      const picker = getKnownPicker();
      if (!picker) return false;
      last.picker = true;
      const startLabel = labelOf(picker);
      last.label = startLabel.slice(0, 60);
      // Only switch from a state we understand.
      const startOpt = A.optionForLabel(siteKey, startLabel, planOf());
      if (!startOpt) return false;
      const ok = await switchSteps(target, picker);
      if (ok) return true;
      // Failed: if the picker no longer shows what it showed before, put it back once, unless the user is typing (that
      // would take focus from them again) or the start was an older model AIdeal can't pick by name.
      cache.picker = null;
      const endLabel = labelOf(getKnownPicker());
      last.endLabel = endLabel.slice(0, 60);
      if (mayUndo && !aborted && endLabel && endLabel !== startLabel && !(A.otherModel && A.otherModel(siteKey, startLabel, startOpt))) {
        const first = last;
        // Back to the model the label named ("6.1 Terra Medium"), not the option's ranked model (bug hunt, 24 Dec).
        const undone = await switchInner(Object.assign({}, startOpt, { model: (A.modelInLabel && A.modelInLabel(siteKey, startLabel)) || startOpt.model }), false);
        cache.picker = null;
        first.undone = undone;
        first.endLabel = labelOf(getKnownPicker()).slice(0, 60);
        last = first;
      }
      return false;
    }
    async function switchSteps(target, picker) {
      const opened = [];
      let before = new Set([...document.querySelectorAll(MENU_SEL)]);
      const before0 = before;
      await press(picker);
      if (!openedMenu(picker, before) && !aborted) { picker.click(); await sleep(300); }
      let menu = openedMenu(picker, before);
      last.menu = !!menu;
      // ChatGPT now sets the level with a slider in the menu: each step names its model and level in the menu's
      // first row ("6.2 Sol Medium"). Step toward the target until that row names it.
      let slider = menu && menu.querySelector('[role="slider"]');
      if (slider) {
        opened.push(menu);
        // The first row names the model and the level, on one line ("6.2 Sol High") or two ("5.6 Luna" / "Medium").
        // Only the lines that name a model or a level: state text in the same row ("Usage limit reached") made every
        // step read as another model (10-agent review, 23 Dec).
        const head = () => {
          const r = menu.querySelector('[role="menuitem"]');
          if (!r) return '';
          const keep = itemLines(r).filter((l) => /^(gpt-?)?\d/i.test(A.cleanLabel(l)) || A.optionForLabel(siteKey, l, 'pro'));
          return (keep.length ? keep : itemLines(r)).join(' ');
        };
        // A different model first (newer picker, 22 Dec): the first row opens the model list in the same menu, and
        // picking "GPT-6.2 Sol" there keeps the menu open on its slider. The "Default" slider mixes two models
        // (6.2 Sol Instant to High, then 6.3 Astra), so a step that lands on another model also picks the model.
        // Only rows inside an open menu: a radio elsewhere on the page is never clicked (security review, 24 Dec).
        const menuRadios = () => [...document.querySelectorAll('[role="menuitemradio"]')].filter((i) => i.closest(MENU_SEL));
        const pickModel = async () => {
          // The row opens the model list; when the list is already showing, a click would close it.
          const row = menu.querySelector('[role="menuitem"]');
          if (row && !menuRadios().some(visible)) { row.click(); await sleep(400); }
          // Separators and badge words ("GPT-6.3 Astra · New") are dropped as in the picker label (bug sweep, 23 Dec).
          const norm = (x) => A.cleanLabel(x).toLowerCase().replace(/^gpt-?\s*/, '').trim();
          const want = norm(target.model);
          const radios = menuRadios().filter(visible);
          // The full name first; then the version alone ("GPT-6.2" for 6.2 Sol, issue #5).
          const radio = radios.find((i) => norm(itemName(i)) === want) || radios.find((i) => A.sameModel(norm(itemName(i)), want));
          last.items.push(['model: ' + (radio ? itemName(radio) : 'not found')]);
          if (!radio) return false;
          radio.click();
          await sleep(500);
          if (!(menu.isConnected && visible(menu))) {
            before = new Set([...document.querySelectorAll(MENU_SEL)]);
            await press(picker);
            menu = openedMenu(picker, before);
            if (!menu) return false;
            opened.push(menu);
          }
          slider = menu.querySelector('[role="slider"]');
          return !!slider && !A.differentModel(siteKey, head(), target);
        };
        if (A.differentModel(siteKey, head(), target) && (aborted || !(await pickModel()))) { pageEscape(opened); return false; }
        const key = (k) => { const ev = new KeyboardEvent('keydown', { key: k, code: k, bubbles: true }); ev[OWN] = true; slider.dispatchEvent(ev); };
        const rank = (o) => (o ? ['light', 'advanced', 'deep'].indexOf(o.level) : -1);
        if (!aborted) slider.focus();
        const startAt = Number(slider.getAttribute('aria-valuenow'));
        let modelPicked = false;
        for (let step = 0; step <= 8; step++) {
          if (aborted) break;
          if (A.differentModel(siteKey, head(), target)) {
            if (modelPicked || !(await pickModel())) break;
            modelPicked = true;
            if (aborted) break;
            slider.focus();
          }
          const max = Number(slider.getAttribute('aria-valuemax') || 4);
          const o = A.optionForLabel(siteKey, head(), planOf());
          last.items.push([head().slice(0, 40)]);
          if (o && o.id === target.id) { last.picked = head().slice(0, 40); break; }
          const now = Number(slider.getAttribute('aria-valuenow'));
          const right = rank(o) < rank(target) || (rank(o) === rank(target) && (o ? o.cost : 0) < (target.cost || 0));
          if ((right && now >= max) || (!right && now <= 0)) break;
          key(right ? 'ArrowRight' : 'ArrowLeft');
          await sleep(250);
        }
        // Not reached: put the slider back where it was, so a failed switch leaves the user on their own model.
        if (!last.picked && slider.isConnected && !modelPicked) {
          for (let k = 0; k < 8 && Number(slider.getAttribute('aria-valuenow')) !== startAt; k++) {
            key(Number(slider.getAttribute('aria-valuenow')) > startAt ? 'ArrowLeft' : 'ArrowRight');
            await sleep(200);
          }
        }
        menu = null;
      }
      for (let level = 0; level < 2 && menu && !aborted; level++) {
        opened.push(menu);
        last.items.push(itemsIn(menu).map((i) => itemName(i).slice(0, 40)).slice(0, 12));
        // The item whose own name maps to the target, never one that only mentions it in a description.
        // Gemini in Hebrew puts the description above the name ("ניתוח מעמיק יותר" / "Neon"), so each short line is
        // tried; a long line is a description and may mention other models.
        const isTarget = (label) => { const o = A.optionForLabel(siteKey, label, planOf()); return o && o.id === target.id; };
        const av = menuAvailability(menu);
        if (onAvailability) onAvailability(av);
        // A row the menu shows as locked or as an upgrade offer ("High / Upgrade to Pro") is never clicked: it could
        // open a purchase page (security review, 24 Dec).
        if (av.locked.includes(target.id)) break;
        const items = itemsIn(menu);
        const item = items.find((i) => !DESCRIBES.test(itemName(i)) && isTarget(itemName(i)))
          || items.find((i) => nameLines(i).some(isTarget));
        if (!item) break;
        last.picked = itemName(item).slice(0, 40);
        const opensSub = item.getAttribute('aria-haspopup') === 'menu' || item.getAttribute('aria-haspopup') === 'true';
        before = new Set([...document.querySelectorAll(MENU_SEL)]);
        item.click();
        await sleep(opensSub ? 300 : 0);
        if (!opensSub) break;
        menu = openedMenu(item, before);
      }
      // Close only a menu that AIdeal opened and that is still open.
      if (opened.some((m) => m.isConnected && visible(m))) pageEscape(opened);
      if (aborted) {
        // A key typed just after the item was clicked: the switch may have landed, and then it is reported as done
        // (bug hunt, 24 Dec: "Stopped switching" while the picker showed the new level).
        if (last.picked) {
          await sleep(150);
          cache.picker = null;
          const label = labelOf(getKnownPicker());
          const now = A.optionForLabel(siteKey, label, planOf());
          if (now && now.id === target.id && !A.differentModel(siteKey, label, target)) { aborted = false; last.result = true; return true; }
        }
        // Stopped before the menu showed: a menu that opens late is closed too, so nothing is left hanging open.
        if (!opened.length) await sleep(300);
        const late = openedMenu(picker, before0);
        if (late && !opened.includes(late)) pageEscape([late]);
        return false;
      }
      cache.picker = null;
      for (let t = 0; t < 5; t++) {
        await sleep(250);
        const label = labelOf(getKnownPicker());
        const now = A.optionForLabel(siteKey, label, planOf());
        if (now && now.id === target.id && !A.differentModel(siteKey, label, target)) { last.result = true; return true; }
        cache.picker = null;
      }
      return false;
    }

    const outlined = new WeakMap(); // element -> { style, timer }
    // focus: keyboard and screen-reader users land on the menu itself, not only a purple outline (QA 25, 29 Dec).
    function highlightPicker(focus) {
      const p = findPicker();
      if (!p) return false;
      p.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      if (focus) { try { p.focus({ preventScroll: true }); } catch (e) { /* a picker that takes no focus */ } }
      let rec = outlined.get(p);
      if (rec) clearTimeout(rec.timer);
      else { rec = { style: [p.style.outline, p.style.outlineOffset] }; outlined.set(p, rec); }
      p.style.outline = '3px solid #8250df';
      p.style.outlineOffset = '3px';
      rec.timer = setTimeout(() => {
        p.style.outline = rec.style[0];
        p.style.outlineOffset = rec.style[1];
        outlined.delete(p);
      }, 5000);
      return true;
    }

    return { visible, first, cached, getInput, getKnownPicker, labelOf, textOf, EDITABLE, TURNS, isEditable, findPicker, switchTo, highlightPicker, lastSwitch, menuAvailability, MENU_SELECTOR, setAvailabilityListener };
  }

  root.AIdeal = Object.assign(root.AIdeal || {}, { makePage });
})(typeof globalThis !== 'undefined' ? globalThis : this);
