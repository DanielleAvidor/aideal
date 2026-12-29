// AIdeal badge: the small recommendation shown above the message box, in a closed shadow DOM positioned over the
// page (never inside the site's own markup), with its menu, screen-reader announcements and theme. Used by content.js.
(function (g) {
  function makeBadge(ctx) {
    const { state, S, SITE, alive, store, page, actions } = ctx;
    const { visible, first, cached, getInput } = page;
    const teardown = (...a) => actions.teardown(...a);
    const currentOption = (...a) => actions.currentOption(...a);
    const chatKey = (...a) => actions.chatKey(...a);
    const evaluate = (...a) => actions.evaluate(...a);
    const correct = (...a) => actions.correct(...a);
    const onSwitch = (...a) => actions.onSwitch(...a);
    const markOut = (...a) => actions.markOut(...a);
    const diagnose = (...a) => actions.diagnose(...a);
    const explain = (...a) => (actions.explain ? actions.explain(...a) : null);

    const host = document.createElement('div');
    host.style.cssText = 'position:fixed;z-index:2147483647;top:-1000px;left:-1000px;';
    const root = host.attachShadow({ mode: 'closed' });
    root.innerHTML = `
      <style>
        /* AIdeal look: a small level meter (three bars: light, advanced, deep) colours the badge by the level it recommends. */
        .wrap{position:relative;--bg:#fff;--fg:#0f172a;--line:rgba(15,23,42,.13);--btn:#f1f5f9;--muted:#64748b;--ok:#0f766e;--warn:#b45309;
          --l1:#0f766e;--l2:#4f46e5;--l3:#9333ea;--off:#cbd5e1;--accent:#4f46e5;--ring:#4f46e5;--btnline:#94a3b8}
        .wrap.dark{--bg:#1c2130;--fg:#e2e8f0;--line:rgba(226,232,240,.16);--btn:#2a3144;--muted:#94a3b8;--ok:#2dd4bf;--warn:#fbbf24;
          --l1:#2dd4bf;--l2:#a5b4fc;--l3:#d8b4fe;--off:#475569;--ring:#a5b4fc;--accent:#a5b4fc;--btnline:#64748b}
        .wrap.lv-light{--accent:var(--l1)}.wrap.lv-advanced{--accent:var(--l2)}.wrap.lv-deep{--accent:var(--l3)}
        .b{direction:${S.dir};display:flex;gap:6px;align-items:center;font:500 12.5px/1.25 system-ui,-apple-system,"Segoe UI",sans-serif;
          background:var(--bg);color:var(--fg);border:1px solid var(--line);border-radius:999px;padding-block:3px;padding-inline:8px 4px;
          box-shadow:0 1px 2px rgba(15,23,42,.06),0 6px 16px rgba(15,23,42,.10);white-space:nowrap}
        .wrap.dark .b{box-shadow:0 1px 2px rgba(0,0,0,.3),0 6px 16px rgba(0,0,0,.35)}
        .mark{direction:ltr;display:inline-flex;align-items:flex-end;gap:2px;height:12px;padding-inline-end:2px}
        .mark i{display:block;width:3px;border-radius:2px;background:var(--off)}
        .mark i:nth-child(1){height:5px}.mark i:nth-child(2){height:8.5px}.mark i:nth-child(3){height:12px}
        .mark i.on{background:var(--accent)}
        button{font:inherit;border:1px solid var(--btnline);background:var(--btn);border-radius:999px;padding:3px 10px;cursor:pointer;color:inherit}
        button:hover{filter:brightness(.97)}
        button:focus-visible{outline:2px solid var(--ring);outline-offset:1px}
        button.go{background:var(--accent);border-color:transparent;color:#fff;font-weight:600}
        .wrap.dark button.go{color:#0f172a}
        .lvl{color:var(--accent);font-weight:650}
        .reason::before{content:'· ';color:var(--muted)}
        .ok{color:var(--ok);font-weight:600}.warn{color:var(--warn);font-weight:600}.muted{color:var(--muted);font-weight:450}
        .menu{direction:${S.dir};position:absolute;bottom:115%;${S.dir === 'rtl' ? 'right' : 'left'}:0;background:var(--bg);color:var(--fg);
          border:1px solid var(--line);border-radius:12px;box-shadow:0 8px 24px rgba(15,23,42,.18);padding:4px;display:flex;flex-direction:column;gap:2px;
          font:500 12.5px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;min-width:140px;max-height:60vh;overflow-y:auto}
        .menu.down{bottom:auto;top:115%}
        .menu button{border:none;border-radius:8px;text-align:start;background:none;padding:6px 10px}
        .menu button:hover,.menu button:focus-visible{background:var(--btn);filter:none}
        .quiet{display:inline-flex;align-items:center;gap:6px;font-weight:550}
        .dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--accent);opacity:.7}
        .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
        /* A narrow window (half a laptop screen, zoom 200%): the badge wraps onto two lines instead of running off the
           screen with its Switch button and menu (QA 20, 26 Dec). */
        .wrap.narrow .b{flex-wrap:wrap;white-space:normal;border-radius:14px;row-gap:4px;padding-inline:8px}
        [hidden]{display:none!important}
      </style>
      <div class="wrap" id="wrap"><div class="b" id="b"></div><div class="menu" id="menu" role="menu" hidden></div>
        <span class="sr" id="live" role="status" aria-live="polite"></span></div>`;
    document.documentElement.appendChild(host);
    const wrap = root.getElementById('wrap');
    const badge = root.getElementById('b');
    const menu = root.getElementById('menu');
    const live = root.getElementById('live');

    // Follow the site's own theme, not only the system setting.
    function siteIsDark() {
      const bg = getComputedStyle(document.body).backgroundColor || '';
      const m = bg.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/);
      if (m && !(m[4] !== undefined && parseFloat(m[4]) === 0)) {
        const [r, g, b] = [m[1], m[2], m[3]].map(Number);
        return 0.2126 * r + 0.7152 * g + 0.0722 * b < 128;
      }
      const html = document.documentElement;
      const scheme = getComputedStyle(html).colorScheme || '';
      if (/^dark$/.test(scheme.trim())) return true;
      if (/^light$/.test(scheme.trim())) return false;
      const mode = (html.getAttribute('data-theme') || html.getAttribute('data-mode') || document.body.getAttribute('data-theme') || '').toLowerCase();
      if (mode.includes('dark')) return true;
      if (mode.includes('light')) return false;
      const cls = html.className + ' ' + document.body.className;
      if (/\bdark\b/i.test(cls)) return true;
      if (/\blight\b/i.test(cls)) return false;
      return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }

    let placeQueued = false;
    function place() {
      if (placeQueued) return;
      placeQueued = true;
      requestAnimationFrame(() => {
        placeQueued = false;
        const off = () => { host.style.top = '-1000px'; };
        if (badge.hidden) return off();
        // Stay out of the way of the site's own dialogs.
        if ([...document.querySelectorAll('[aria-modal="true"],dialog[open]')].some(visible)) return off();
        const input = getInput();
        const send = cached('send', () => first(SITE.send));
        if (!input && !send) return off();
        // Above the whole message box, so the badge never covers the text being typed.
        const box = (input && (input.closest('form') || input.parentElement)) || send;
        const r = box.getBoundingClientRect();
        const a = (send || box).getBoundingClientRect();
        const avail = Math.max(160, window.innerWidth - 8);
        host.style.maxWidth = avail + 'px';
        wrap.classList.remove('narrow');
        if (badge.scrollWidth > avail - 2) wrap.classList.add('narrow');
        const hb = host.getBoundingClientRect();
        const w = hb.width || 200;
        // No room above (a box near the top of a zoomed or short window): below the box, never over the text.
        const above = r.top - Math.max(34, (hb.height || 28) + 6);
        host.style.top = (above >= 4 || r.bottom + 6 + (hb.height || 28) > window.innerHeight ? Math.max(4, above) : r.bottom + 6) + 'px';
        // Line up with the send button's side of the box: its right edge on left-to-right pages, its left edge on right-to-left ones.
        const sendOnLeft = send ? a.left + a.width / 2 < r.left + r.width / 2 : S.dir === 'rtl';
        const left = sendOnLeft ? (send ? a.left : r.left) : a.right - w;
        host.style.left = Math.max(4, Math.min(window.innerWidth - w - 4, left)) + 'px';
      });
    }
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);

    const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
    // The level meter: one bar for a light model, two for advanced, three for deep thinking. Decorative only.
    const LEVELS = ['light', 'advanced', 'deep'];
    function meter(level) {
      const m = el('span', 'mark');
      m.setAttribute('aria-hidden', 'true');
      const n = LEVELS.indexOf(level) + 1;
      for (let i = 1; i <= 3; i++) m.append(el('i', i <= n ? 'on' : null));
      return m;
    }
    function setLevel(level) {
      for (const l of LEVELS) wrap.classList.toggle('lv-' + l, l === level);
    }

    let menuOpener = null;
    function closeMenu(restoreFocus) {
      if (menu.hidden) return;
      menu.hidden = true;
      state.menuOpen = false;
      if (restoreFocus && menuOpener) menuOpener.focus();
      if (menuOpener) menuOpener.setAttribute('aria-expanded', 'false');
    }
    function showMenu(opener, items) {
      menuOpener = opener;
      state.menuOpen = true; // an automatic switch waits while the user is in AIdeal's menu
      opener.setAttribute('aria-expanded', 'true');
      menu.replaceChildren(...items.map(([label, fn]) => {
        const b = el('button', null, label);
        b.setAttribute('role', 'menuitem');
        b.tabIndex = -1;
        b.addEventListener('click', () => { closeMenu(true); fn(); });
        return b;
      }));
      menu.hidden = false;
      // No room above (a new chat's box near the top, a zoomed half-screen window): open downward (QA 25, 29 Dec).
      menu.classList.remove('down');
      if (menu.getBoundingClientRect().top < 4) menu.classList.add('down');
      const btns = [...menu.children];
      if (btns[0]) btns[0].focus();
    }
    menu.addEventListener('keydown', (e) => {
      const btns = [...menu.children];
      const i = btns.indexOf(root.activeElement);
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeMenu(true); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); btns[(i + 1) % btns.length].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); btns[(i - 1 + btns.length) % btns.length].focus(); }
      else if (e.key === 'Tab') closeMenu(false);
    });
    const menuButton = (label, aria) => {
      const b = el('button', null, label);
      if (aria) b.setAttribute('aria-label', aria);
      b.setAttribute('aria-haspopup', 'menu');
      b.setAttribute('aria-expanded', 'false');
      return b;
    };

    // Screen readers hear the badge once typing pauses, not every 300 ms while the type flips mid-sentence (store
    // review). Results of a press (now) are read at once.
    let announceTimer = null;
    function announce(summary, now) {
      clearTimeout(announceTimer);
      const say = () => {
        if (summary === state.lastSummary) return;
        state.lastSummary = summary;
        live.textContent = summary ? 'AIdeal: ' + summary : '';
      };
      const typing = Date.now() - (state.lastKeyAt || 0) < 1200;
      if (now || !summary || !typing) say(); else announceTimer = setTimeout(say, 1200);
    }
    function hide() {
      badge.hidden = true;
      closeMenu(false);
      announce('');
      place();
    }

    function render(type, decision) {
      badge.style.whiteSpace = badge.style.maxWidth = badge.style.borderRadius = '';
      wrap.classList.toggle('dark', siteIsDark());
      // The language can change after the settings load.
      badge.style.direction = menu.style.direction = S.dir;
      menu.style.right = S.dir === 'rtl' ? '0' : 'auto';
      menu.style.left = S.dir === 'rtl' ? 'auto' : '0';
      if (menuOpener && !menuOpener.isConnected) closeMenu(false);
      const focused = root.activeElement;
      const focusKey = focused && badge.contains(focused) ? focused.dataset.k : null;
      badge.replaceChildren();
      badge.hidden = false;
      if (!state.settings.consent) {
        setLevel(null);
        badge.append(meter('deep'));
        const b = el('button', 'go', S.needConsent);
        b.addEventListener('click', () => { if (alive()) chrome.runtime.sendMessage({ type: 'openOptions' }); else teardown(); });
        const later = el('button', null, S.notNow);
        // "Not now" hides it in this tab only; it never turns AIdeal off everywhere (round 22: testers lost the badge
        // for good after one click mid-chat).
        later.addEventListener('click', () => {
          if (!alive()) return teardown();
          state.snoozed = true;
          hide();
        });
        badge.append(b, later);
        announce(S.needConsent);
        return place();
      }
      if (!decision || decision.state === 'none') return hide();
      // A picture, video or song request: a quiet note instead of advice, so the badge doesn't look broken.
      if (decision.state === 'lang' || decision.state === 'single') {
        setLevel(null);
        const note = decision.state === 'lang' ? S.langNote : S.singleNote;
        badge.append(el('span', 'muted', note));
        announce(note);
        return place();
      }
      if (decision.state === 'media') {
        setLevel(null);
        const note = S.mediaNote(S.mediaKinds[decision.media] || S.mediaKinds.image);
        badge.append(el('span', 'muted', note));
        announce(note);
        return place();
      }

      const level = decision.target ? decision.target.level : null;
      setLevel(level);
      badge.append(meter(level));
      const typeName = type === 'unclear' ? S.unclearLong : S.types[type];
      const typeBtn = menuButton(type === 'unclear' ? S.unclear : S.types[type], S.fixType + ' ' + typeName);
      typeBtn.dataset.k = 'type';
      typeBtn.addEventListener('click', () => showMenu(typeBtn, Object.keys(S.types).map((t) => [S.types[t], () => correct(t)])));
      badge.append(typeBtn);

      const known = !!currentOption();
      const ig = state.ignored[chatKey()];
      const quiet = decision.state === 'switch' && !state.expanded && !!ig && !!decision.target && ig.id === decision.target.id && ig.n >= 3;
      let summary = typeName;

      if (quiet) {
        // Compact, never silent: the suggestion stays readable, one tap opens it in full.
        const d = el('button', 'quiet');
        d.append(el('span', 'dot'), el('span', null, S.quietShort(decision.target.name)));
        d.setAttribute('aria-label', S.quietLabel + ' ' + decision.target.name);
        d.title = S.levels[decision.target.level];
        d.dataset.k = 'act';
        d.addEventListener('click', () => { state.expanded = true; delete state.ignored[chatKey()]; evaluate(); });
        badge.append(d);
        summary += ', ' + S.quietShort(decision.target.name);
      } else if (decision.state === 'unclear') {
        summary = S.unclearLong;
      } else if (decision.state === 'quota_out') {
        badge.append(el('span', 'warn', S.quotaOut));
        summary += ', ' + S.quotaOut;
      } else if (decision.state === 'fits') {
        // Name the model that fits, so the user knows what was checked ("✓ Sonnet 5.6 fits").
        // As the picker names it ("6.2 Sol Persistent" on a work plan, not "Extra High").
        const shown = currentOption();
        const fitName = (shown && decision.target && shown.id === decision.target.id && shown.name) || (decision.target && decision.target.name);
        const fitText = (fitName ? S.fitsName(fitName) : S.fits) + (decision.estimated && !decision.estimatedAuto ? ' ' + S.estimate : '');
        badge.append(el('span', 'ok', '✓ ' + fitText));
        summary += ', ' + fitText;
        if (decision.lowQuota) { badge.append(el('span', 'warn', S.lowQuota)); summary += ', ' + S.lowQuota; }
        // The model fits only because a better one is marked used up: say so, never a plain ✓ (round 22).
        const fb = decision.usedUp ? S.usedUpReason(decision.usedUp) : S.reasons.quota_fallback;
        if (decision.reason === 'quota_fallback') { badge.append(el('span', 'warn', fb)); summary += ', ' + fb; }
      } else {
        const reason = decision.reason === 'quota_fallback' && decision.usedUp ? S.usedUpReason(decision.usedUp) : S.reasons[decision.reason] || '';
        // Which model, by the name the site's own menu uses, and why, in plain words ("Better: Opus, it's a
        // complex task"). The level name stays as a tooltip; the meter already shows it.
        const name = decision.target.name || '';
        // A step down says "Enough: Sonnet", not "Better: Sonnet" (round 22: a false claim for a best-fit user).
        const lead = decision.reason === 'step_down' || decision.reason === 'saves_quota' ? S.enough : decision.reason === 'quota_fallback' && S.useInstead ? S.useInstead : S.recommend;
        const sk = String(SITE.name || '').toLowerCase();
        const hint = (S.levelHintSite && S.levelHintSite[sk] && S.levelHintSite[sk][decision.target.level]) || S.levelHint[decision.target.level];
        // "6.2 Sol Light (light)" says it twice: the level in brackets only when the name doesn't hold it (design review).
        const lvlEl = el('span', 'lvl', name ? (name.toLowerCase().includes(String(hint).toLowerCase()) ? lead(name) : `${lead(name)} (${hint})`) : S.levels[decision.target.level]);
        lvlEl.title = S.levels[decision.target.level];
        badge.append(lvlEl);
        // The model in use, so the advice reads as a change from something ("instead of Sonnet 5.6").
        const now = currentOption();
        if (name && now && now.name && now.id !== decision.target.id) badge.append(el('span', 'muted', S.instead(now.name)));
        else if (name && decision.estimated) badge.append(el('span', 'muted', S.instead(decision.estimated) + (decision.estimatedAuto ? '' : ' ' + S.estimate)));
        const reasonEl = el('span', reason ? 'muted reason' : 'muted', reason);
        // Why a task counts as complex, in a few words (a tooltip and part of the announcement).
        const why = decision.reason === 'hard_task' && state.difficultyWhy && S.why[state.difficultyWhy];
        if (why) { reasonEl.title = why; summary += ', ' + why; }
        badge.append(reasonEl);
        summary += ', ' + (name ? lead(name) + ', ' : '') + hint + ', ' + reason;
        if (decision.lowQuota) { badge.append(el('span', 'warn', S.lowQuota)); summary += ', ' + S.lowQuota; }
        // When the current model can't be read, AIdeal only points at the picker.
        const canSwitch = SITE.canSwitch && known && (!actions.canSwitch || actions.canSwitch());
        const act = el('button', 'go', canSwitch ? S.switchBtn : S.whereBtn);
        act.dataset.k = 'act';
        // The button names its target and the reason for readers that see it alone.
        if (canSwitch) { act.setAttribute('aria-label', S.switchTo + (name || S.levels[decision.target.level])); act.title = act.getAttribute('aria-label') + (reason ? ' · ' + reason : ''); }
        act.addEventListener('click', () => onSwitch(decision.target, canSwitch));
        badge.append(act);
      }
      const more = menuButton('⋯', S.more);
      more.dataset.k = 'more';
      more.addEventListener('click', () => showMenu(more, [[S.whyBtn, explain], ...(actions.quotaItems ? actions.quotaItems() : [actions.isMarked && actions.isMarked() ? [S.quotaBack, actions.quotaBack] : [S.outBtn, markOut]]), [S.diagBtn, diagnose]]));
      badge.append(more);
      announce(summary);
      place();
      // Keep keyboard focus where it was after a re-render.
      // The menu stays open over a re-render (typing, Chrome's model, a storage change): its opener is the new button, so
      // Escape or a pick puts focus back on it instead of on a removed one (bug sweep 2, 29 Dec).
      if (!menu.hidden && menuOpener && !menuOpener.isConnected) {
        const opener = [...badge.querySelectorAll('button')].find((b) => b.dataset.k && b.dataset.k === menuOpener.dataset.k);
        if (opener) { menuOpener = opener; opener.setAttribute('aria-expanded', 'true'); } else closeMenu(false);
      }
      if (focusKey) {
        const again = [...badge.querySelectorAll('button')].find((b) => b.dataset.k === focusKey);
        if (again) again.focus();
      }
    }

    // long: a few lines of explanation, so the badge wraps instead of running off the page.
    // A long explanation gets a Close button that takes the keyboard focus, so a keyboard or screen-reader user isn't
    // dropped to the page and can read it at their pace (QA 25, 29 Dec).
    function flash(cls, text, long) {
      const hadFocus = !!root.activeElement;
      badge.style.whiteSpace = long ? 'normal' : '';
      badge.style.maxWidth = long ? '460px' : '';
      badge.style.borderRadius = long ? '14px' : '';
      badge.replaceChildren(meter(null), el('span', cls, text));
      if (long) {
        const c = el('button', null, S.close || 'Close');
        c.dataset.k = 'more';
        c.addEventListener('click', () => evaluate());
        badge.append(c);
        if (hadFocus) c.focus();
      }
      badge.hidden = false;
      announce(text, true);
      place();
    }

    return { host, badge, place, closeMenu, hide, render, flash };
  }

  g.AIdeal = Object.assign(g.AIdeal || {}, { makeBadge });
})(typeof globalThis !== 'undefined' ? globalThis : this);
