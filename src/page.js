// AIdeal page helpers: finding the message box and the model picker on the page, and switching the model the way a
// person would (open the picker, pick the item). Used by content.js; selectors come from sites.js and are UNVERIFIED
// until the prototype reports from a signed-in browser.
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
          if (p.hidden || p.getAttribute('aria-hidden') === 'true' || cs.display === 'none' || cs.visibility === 'hidden'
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
    const labelOf = (el) => {
      if (!el) return '';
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
    // Conversation turns on each site (UNVERIFIED): never read for notices.
    const TURNS = '[data-message-author-role],[data-testid^="conversation-turn"],.font-user-message,.font-claude-message,user-query,model-response,message-content';
    const ITEM_SEL = '[role="menuitem"],[role="menuitemradio"],[role="option"]';
    const SKIP_ITEM = /upgrade|get plus|get pro|try |learn more|שדרג|לשדרג|מידע נוסף/i;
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
    const pageEscape = () => {
      const o = { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true };
      (document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', o));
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
        !i.closest('a[href]') && !i.matches('a[href]') && i.getAttribute('aria-disabled') !== 'true' && !SKIP_ITEM.test(i.textContent || ''));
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
    const LOCKED = /\bnot (supported|available)\b|\bunavailable\b|\blocked\b|\b(upgrade|subscribe) to (use|unlock|access)\b|\b(available|included) (with|on|in) (plus|pro|max|team|ultra|a paid plan)\b|\bget (plus|pro|max)\b|לא זמין|לא נתמך|נעול|זמין במנוי|למנויים בלבד|שדרג כדי/i;
    // A lock icon: exact class tokens and icon names, never a substring ("block" and "blockquote" contain "lock").
    const LOCK_ICON = '[data-icon="lock" i],[data-icon="lock-closed" i],[data-testid="lock-icon" i],[data-testid="lock" i],svg[aria-label="lock" i],[aria-label="locked" i],.lock,.lock-icon,.icon-lock';
    function menuAvailability(menu) {
      const locked = [], open = [];
      for (const i of [...menu.querySelectorAll(ITEM_SEL)].filter(visible)) {
        const name = nameLines(i).find((l) => A.optionForLabel(siteKey, l, planOf())) || '';
        const o = name && A.optionForLabel(siteKey, name, planOf());
        // Older models live in their own rows ("GPT-5.6 · legacy"): their lock says nothing about the current one.
        if (!o || (A.otherModel && A.otherModel(siteKey, name, o))) continue;
        const off = i.getAttribute('aria-disabled') === 'true' || i.hasAttribute('data-disabled') || i.matches(':disabled')
          || LOCKED.test(i.textContent || '') || !!i.querySelector(LOCK_ICON);
        (off ? locked : open).push(o.id);
      }
      const L = [...new Set(locked)], O = [...new Set(open.filter((id) => !locked.includes(id)))];
      // A menu where nothing is open was misread, not a menu of locks: never lock every option (round 23).
      if (!O.length) return { locked: [], open: [] };
      return { locked: L, open: O };
    }
    const MENU_SELECTOR = MENU_SEL;
    let onAvailability = null;
    const setAvailabilityListener = (fn) => { onAvailability = fn; };

    // Switching runs only after the user presses "Switch" in the badge.
    // What the last switch saw, for the page check (labels of the site's own menu, never message text).
    let last = null;
    const lastSwitch = () => last;
    // Switching moves focus into the site's menu; it goes back to where the user was, caret included (round 22: an
    // automatic switch took focus from the message box mid-sentence and never gave it back).
    async function switchTo(target) {
      const had = document.activeElement;
      const sel = typeof getSelection === 'function' ? getSelection() : null;
      const range = sel && sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null;
      let userMoved = false;
      const onKey = (e) => { if (e.isTrusted) userMoved = true; };
      document.addEventListener('keydown', onKey, true);
      try { return await switchInner(target); } finally {
        document.removeEventListener('keydown', onKey, true);
        // Only when focus is still in the site's menu or nowhere: if the user clicked or typed elsewhere meanwhile,
        // that is where they are now (round 23).
        const now = document.activeElement;
        // Menus hand focus back to their trigger when they close: the picker button counts as "lost" too.
        const pk = getKnownPicker();
        const lost = !now || now === document.body || !!(now.closest && now.closest(MENU_SEL + ',[role="menu"],[role="listbox"],[role="dialog"]'))
          || (pk && (now === pk || pk.contains(now)));
        if (lost && !userMoved && had && had.isConnected && had !== document.body && typeof had.focus === 'function') {
          had.focus({ preventScroll: true });
          if (range && sel) { try { sel.removeAllRanges(); sel.addRange(range); } catch (e) { /* the range may be gone */ } }
        }
      }
    }
    async function switchInner(target) {
      last = { target: target.id, picker: false, label: '', menu: false, items: [], picked: '', result: false };
      const picker = getKnownPicker();
      if (!picker) return false;
      last.picker = true;
      last.label = labelOf(picker).slice(0, 60);
      // Only switch from a state we understand.
      if (!A.optionForLabel(siteKey, labelOf(picker), planOf())) return false;
      const opened = [];
      let before = new Set([...document.querySelectorAll(MENU_SEL)]);
      await press(picker);
      if (!openedMenu(picker, before)) { picker.click(); await sleep(300); }
      let menu = openedMenu(picker, before);
      last.menu = !!menu;
      // ChatGPT now sets the level with a slider in the menu: each step names its model and level in the menu's
      // first row ("6.2 Sol Medium"). Step toward the target until that row names it.
      let slider = menu && menu.querySelector('[role="slider"]');
      if (slider) {
        opened.push(menu);
        // The first row names the model and the level, on one line ("6.2 Sol High") or two ("5.6 Luna" / "Medium").
        const head = () => { const r = menu.querySelector('[role="menuitem"]'); return r ? itemLines(r).join(' ') : ''; };
        // A different model first (newer picker, 22 Dec): the first row opens the model list in the same menu, and
        // picking "GPT-6.2 Sol" there keeps the menu open on its slider. The "Default" slider mixes two models
        // (6.2 Sol Instant to High, then 6.3 Astra), so a step that lands on another model also picks the model.
        const pickModel = async () => {
          const row = menu.querySelector('[role="menuitem"]');
          if (row) { row.click(); await sleep(400); }
          const norm = (x) => x.toLowerCase().replace(/[\u2010-\u2015\u00ad]/g, '-').replace(/^gpt-?\s*/, '').trim();
          const want = norm(target.model);
          const radio = [...document.querySelectorAll('[role="menuitemradio"]')].filter(visible)
            .find((i) => norm(itemName(i)) === want);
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
        if (A.differentModel(siteKey, head(), target) && !(await pickModel())) { pageEscape(); return false; }
        const key = (k) => slider.dispatchEvent(new KeyboardEvent('keydown', { key: k, code: k, bubbles: true }));
        const rank = (o) => (o ? ['light', 'advanced', 'deep'].indexOf(o.level) : -1);
        slider.focus();
        const startAt = Number(slider.getAttribute('aria-valuenow'));
        let modelPicked = false;
        for (let step = 0; step <= 8; step++) {
          if (A.differentModel(siteKey, head(), target)) {
            if (modelPicked || !(await pickModel())) break;
            modelPicked = true;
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
      for (let level = 0; level < 2 && menu; level++) {
        opened.push(menu);
        last.items.push(itemsIn(menu).map((i) => itemName(i).slice(0, 40)).slice(0, 12));
        // The item whose own name maps to the target, never one that only mentions it in a description.
        // Gemini in Hebrew puts the description above the name ("ניתוח מעמיק יותר" / "Neon"), so each short line is
        // tried; a long line is a description and may mention other models.
        const isTarget = (label) => { const o = A.optionForLabel(siteKey, label, planOf()); return o && o.id === target.id; };
        if (onAvailability) onAvailability(menuAvailability(menu));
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
      if (opened.some((m) => m.isConnected && visible(m))) pageEscape();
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
    function highlightPicker() {
      const p = findPicker();
      if (!p) return false;
      p.scrollIntoView({ block: 'nearest', inline: 'nearest' });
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
