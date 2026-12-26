// Per-site data: where things are on each page, which options the picker offers, and their level.
// Selectors and option labels were last checked on the live sites, in a signed-in Chrome, on the date in each site's
// liveChecked (README "Status"; commit 972648b and the 1.0.4 to 1.0.10 live tests). Sites change their pages often:
// before every release, run the checklist in docs/LIVE-CHECK.md and update liveChecked.
// Ranks come from src/ranking.js (built by tools/ranking.js from public benchmark results); the level placeholders
// below are used only for an option the ranking doesn't cover.
// Options and plans checked against each provider's help and pricing pages on 22 Dec 2026.
(function (root) {
  const PLACEHOLDER = {
    light: { short: 90, summary: 80, writing: 60, code: 50, analysis: 40 },
    advanced: { short: 85, summary: 88, writing: 85, code: 85, analysis: 75 },
    deep: { short: 80, summary: 85, writing: 88, code: 92, analysis: 95 },
  };
  const ranking = () => (root.AIdeal && root.AIdeal.RANKING)
    || (typeof require !== 'undefined' ? require('./ranking.js').RANKING : null);
  const rankOf = (site, id, level) => {
    const r = ranking();
    const row = r && r.sites[site] && r.sites[site][id];
    return Object.assign({}, row ? row.rank : PLACEHOLDER[level]);
  };
  // premium: an option with a tight weekly allowance or extra charges (usage credits). Only "best fit" recommends it.
  // name: the option as the site's own menu shows it, used on the badge's button.
  // On ChatGPT a level belongs to a model ("6.2 Sol High"), so the name carries the model's own short name too.
  const NAMES = { xhigh: 'Extra High', pro: 'Pro', auto: 'Auto' };
  // A benchmark stand-in named as the app names it: ChatGPT Free and Go run GPT-5.6 Luna, measured as GPT-6 Luna
  // (round 22: the badge named "6 Luna", a model the app doesn't have, and called it newer on every message).
  const APP_MODEL = { 'GPT-6 Luna': 'GPT-5.6 Luna' };
  const nameOf = (site, id) => {
    const base = NAMES[id] || id[0].toUpperCase() + id.slice(1);
    const r = ranking();
    const row = r && r.sites[site] && r.sites[site][id];
    if (!row || !row.model) return base;
    if (site === 'chatgpt') return `${(APP_MODEL[row.model] || row.model).replace(/^GPT-/, '')} ${base}`;
    if (site === 'claude') return row.model.replace(/^Claude /, '');
    return base;
  };
  const modelOf = (site, id) => { const r = ranking(); const row = r && r.sites[site] && r.sites[site][id]; return (row && (APP_MODEL[row.model] || row.model)) || ''; };
  const opt = (site, id, match, level, extra) => Object.assign({ id, match, level, name: nameOf(site, id), rank: rankOf(site, id, level), model: modelOf(site, id) }, extra || {});

  const SITES = {
    chatgpt: {
      name: 'ChatGPT',
      hosts: ['chatgpt.com'],
      canSwitch: true,
      liveChecked: '2026-12-22',
      input: ['#prompt-textarea', 'div.ProseMirror[contenteditable="true"]', 'textarea'],
      send: ['button[data-testid="send-button"]', 'button[aria-label="Send prompt"]', 'button[aria-label="Send"]', 'form button[type="submit"]'],
      picker: ['[data-testid="model-switcher-dropdown-button"]', 'button[aria-label="Select ChatGPT model"]', 'button[data-testid*="model" i]', 'button[aria-label*="model" i]'],
      pickerText: '(chatgpt|gpt|instant|light|think|thinking|pro|auto|medium|high)',
      // The picker pairs a model with a reasoning level; AIdeal works with the level. Free and Go show Instant and
      // Think (GPT-5.6 Luna); Plus shows Instant (or Light), Medium, High and, in the newer picker, Extra High; Pro, Business and Enterprise add Extra High and Pro.
      // cost: relative use of the plan's allowance, which breaks ties between options of about the same rank.
      options: [
        opt('chatgpt', 'pro', '\\bpro\\b', 'deep', { premium: true, cost: 5 }),
        // Work plans add None and Minimal below Light, and Max, Ultra and Persistent above Extra High.
        // Hebrew level names as ChatGPT may show them in Hebrew (not yet seen live: docs/LIVE-CHECK.md).
        opt('chatgpt', 'xhigh', 'extra[ -]?high|x-?high|\\bmax\\b|\\bultra\\b|\\bpersistent\\b|גבוה (במיוחד|מאוד)', 'deep', { cost: 4 }),
        opt('chatgpt', 'high', '\\bhigh\\b|thinking|גבוה', 'deep', { cost: 3 }),
        opt('chatgpt', 'medium', 'medium|standard|בינוני', 'advanced', { cost: 2 }),
        opt('chatgpt', 'think', '\\bthink(ing)?\\b|luna medium|חשיבה', 'advanced', { cost: 2 }),
        opt('chatgpt', 'instant', 'instant|\\blight\\b|\\bminimal\\b|\\bnone\\b|מיידי|קל(?![\\u0590-\\u05FF])', 'light', { cost: 1 }),
      ],
      plans: { free: ['instant', 'think'], paid: ['instant', 'medium', 'high', 'xhigh'], pro: ['instant', 'medium', 'high', 'xhigh', 'pro'] },
      // Models the picker offers today, by the short name in its label. Any other model is an older one ("Older
      // models"); round 22: 6.3 Astra on the Default slider was taken for an older model.
      currentModels: ['6.2 sol', '6.3 astra', '6.1 terra', '5.6 luna', '6 luna'],
      planNames: { free: 'Free / Go', paid: 'Plus', pro: 'Pro / Business / Enterprise' },
      // The plan the site prints under the account name in the sidebar ("Dani / Plus", live 23 Dec): read on every page
      // load, so the plan is known without opening the model menu. Only the plan word is used.
      accountPlan: { sel: '[aria-label="Open profile menu"]', up: 1, map: { plus: 'paid', pro: 'pro', business: 'pro', team: 'pro', enterprise: 'pro', edu: 'pro', free: 'free', go: 'free' } },
      // On Free and Go, "Instant" is a different model (GPT-5.6 Luna), ranked separately.
      planRank: { free: { instant: 'free_instant' } },
      // Plus and Pro name the light step "Light" in the newer picker (live check, 22 Dec); "Instant" is Free's model
      // (30-agent test, 23 Dec: the badge offered "6.2 Sol Instant", a step the Plus menu doesn't show by that name).
      planLevelName: { paid: { instant: 'Light' }, pro: { instant: 'Light' } },
      // On Plus, Extra High uses the allowance fastest: recommended only under "best fit", like Pro (see decision.js).
      planPremium: { paid: ['xhigh'] },
      // A limit reached, never a mention of limits (round 22: bare "usage limit" matched upgrade banners).
      quotaLow: "(?:^|\\s)([1-9]|10)\\s+(messages?|responses?)\\s+(left|remaining)|almost at your limit|(almost|nearly|running) out of|running low|(?:נותרו|נשארו)\\s+(?:לך\\s+)?([1-9]|10)\\s+(הודעות|תגובות)",
      quotaOut: "you('ve| have) (reached|hit) (the |your )?([\\w.-]+ ){0,3}(limit|cap)\\b(?! of (what|my|this))|\\blimit reached|\\bno more (messages|responses)\\b|(?<!(almost|nearly|running) )\\bout of [\\w -]{0,25}messages|הגעת (למגבלה|למגבלת|למכסה)|נגמרה (לך )?המכסה",
    },
    claude: {
      name: 'Claude',
      hosts: ['claude.ai'],
      // Stage 0: the consumer terms bar access "through automated or non-human means", so no switching.
      canSwitch: false,
      liveChecked: '2026-12-22',
      input: ['div.ProseMirror[contenteditable="true"]', 'div[contenteditable="true"][role="textbox"]', 'textarea'],
      send: ['button[aria-label="Send message"]', 'button[aria-label="Send Message"]'],
      picker: ['[data-testid="model-selector-dropdown"]', 'button[data-testid*="model" i]', 'button[aria-label*="model" i]'],
      pickerText: '(claude|opus|sonnet|haiku|fable)',
      // Free: Sonnet and Haiku. Pro adds Opus (Fable only on usage credits); Max and above include Fable.
      options: [
        opt('claude', 'fable', 'fable', 'deep', { premium: true, cost: 4 }),
        opt('claude', 'opus', 'opus', 'deep', { cost: 3 }),
        opt('claude', 'sonnet', 'sonnet', 'advanced', { cost: 2 }),
        opt('claude', 'haiku', 'haiku', 'light', { cost: 1 }),
      ],
      plans: { free: ['haiku', 'sonnet'], paid: ['haiku', 'sonnet', 'opus'], pro: ['haiku', 'sonnet', 'opus', 'fable'] },
      planNames: { free: 'Free', paid: 'Pro', pro: 'Max / Team / Enterprise' },
      // The sidebar's account button names the plan ("Max plan"). Not yet seen live by AIdeal: docs/LIVE-CHECK.md.
      accountPlan: { sel: '[data-testid="user-menu-button"], nav button[aria-haspopup="menu"], button[aria-haspopup="menu"][data-testid*="user"]', up: 0, re: '\\b(free|pro|max|team|enterprise) plan\\b', map: { free: 'free', pro: 'paid', max: 'pro', team: 'pro', enterprise: 'pro' } },
      quotaLow: "(?:^|\\s)([1-9]|10)\\s+messages?\\s+(left|remaining)|almost at your limit|approaching (your |the )?(usage )?limit|(almost|nearly|running) out of|running low|(?:נותרו|נשארו)\\s+(?:לך\\s+)?([1-9]|10)\\s+הודעות",
      quotaOut: "(?<!(almost|nearly|running) )\\bout of (free |extra )?(messages|usage)\\b|\\blimit reached|\\bno more (messages|responses)\\b|\\blimits? will reset\\b|you('ve| have) (reached|hit) (your|the) ([\\w.-]+ ){0,3}limit|הגעת (למגבלה|למגבלת|למכסה)|נגמרה (לך )?המכסה",
    },
    gemini: {
      name: 'Gemini',
      hosts: ['gemini.google.com'],
      canSwitch: true,
      liveChecked: '2026-12-22',
      input: ['rich-textarea [contenteditable="true"]', 'div[contenteditable="true"][role="textbox"]', 'textarea'],
      send: ['button.send-button', '.send-button button', 'button[aria-label="Send message"]', 'button[aria-label="שליחת הודעה"]'],
      picker: ['[data-test-id="bard-mode-menu-button"]', 'button[data-test-id*="mode" i]', 'button[aria-label*="mode" i]'],
      pickerText: '(auto|helium|neon|carbon|fast|thinking|pro|flash|אוטומטי|הליום|נאון|קרבון)',
      // Without a Google AI plan the app picks the model (Auto); AI Plus adds Helium, AI Pro adds Neon, AI Ultra adds
      // Carbon. A model picked without a thinking level runs at Low, so Auto and Helium share one measurement.
      options: [
        opt('gemini', 'carbon', 'carbon|קרבון', 'deep', { cost: 4 }),
        opt('gemini', 'neon', 'neon|נאון', 'deep', { cost: 3 }),
        opt('gemini', 'helium', 'helium|הליום', 'advanced', { cost: 2 }),
        opt('gemini', 'auto', '\\bauto\\b|אוטומטי', 'light', { cost: 1 }),
      ],
      plans: { free: ['auto'], plus: ['auto', 'helium'], paid: ['auto', 'helium', 'neon'], pro: ['auto', 'helium', 'neon', 'carbon'] },
      planNames: { free: 'No Google AI plan', plus: 'Google AI Plus', paid: 'Google AI Pro', pro: 'Google AI Ultra' },
      // The tier label next to the account avatar ("Pro", live 23 Dec). No label says nothing: no free guess from it.
      accountPlan: { sel: '.mavatar-tier-label', up: 0, map: { plus: 'plus', pro: 'paid', ultra: 'pro' } },
      quotaLow: "almost at your limit|you're close to your limit|approaching (your |the )?limit|(almost|nearly|running) out of|(?:נותרו|נשארו)\\s+(?:לך\\s+)?([1-9]|10)\\s+(הודעות|תגובות)",
      quotaOut: "you('ve| have) (reached|hit) (your|the) ([\\w.-]+ ){0,3}limit|\\blimit reached|\\bno more (messages|responses)\\b|\\blimit( for [\\w .-]{1,20})? (will )?resets? (at|on|tomorrow|in)|הגעת (למגבלה|למגבלת|למכסה|למכסה היומית)|נגמרה (לך )?המכסה",
    },
  };

  function siteForHost(hostname) {
    for (const [key, s] of Object.entries(SITES)) {
      if (s.hosts.some((h) => hostname === h || hostname.endsWith('.' + h))) return key;
    }
    return null;
  }

  // Maps the picker's visible label to one of the site's options: the plan's own options first, since one label can
  // mean different options on different plans ("Thinking" is Think on Free and High on Plus).
  // A label as AIdeal compares it: any hyphen as a plain one ("Extra‑High" with U+2011 read as High, bug sweep 23 Dec),
  // separators as spaces ("6.2 Sol · High"), and badge words dropped ("New", "Beta", "(Latest)"), which made the
  // current model read as an older one and a working switch read as failed.
  const BADGE_WORDS = /\b(new|latest|default|beta|preview|legacy|recommended|experimental|updated)\b/gi;
  function cleanLabel(label) {
    // Direction and zero-width marks, common in right-to-left pages, made "6.2 Sol\u200f High" read as an older model
    // and a working switch read as failed (QA, 26 Dec).
    return String(label || '').replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, '').replace(/[\u2010-\u2015]/g, '-').replace(/\u00ad/g, '')
      .replace(/[·•|,()[\]–—:]/g, ' ').replace(BADGE_WORDS, ' ').replace(/\s+/g, ' ').trim();
  }
  function optionForLabel(siteKey, label, plan) {
    const s = SITES[siteKey];
    if (!s || !label) return null;
    const l = cleanLabel(label).toLowerCase();
    // Options are listed most specific first ("pro" before "thinking").
    const lists = plan ? [optionsFor(siteKey, plan), s.options] : [s.options];
    for (const list of lists) for (const o of list) if (new RegExp(o.match, 'i').test(l)) return o;
    return null;
  }

  // The options a plan offers, with ranks for that plan's models.
  function optionsFor(siteKey, plan) {
    const s = SITES[siteKey];
    const ids = s.plans[plan] || s.plans.paid;
    const over = (s.planRank && s.planRank[plan]) || {};
    const prem = (s.planPremium && s.planPremium[plan]) || [];
    // A plan name another site uses ("plus" is Gemini's) counts as the paid plan here, as it does for the options.
    const lvName = (s.planLevelName && s.planLevelName[s.plans[plan] ? plan : 'paid']) || {};
    return s.options.filter((o) => ids.includes(o.id))
      .map((o) => (prem.includes(o.id) ? Object.assign({}, o, { premium: true }) : o))
      .map((o) => (over[o.id] ? Object.assign({}, o, { rank: rankOf(siteKey, over[o.id], o.level), model: modelOf(siteKey, over[o.id]), name: nameOf(siteKey, over[o.id]).replace(/ Free_instant$/, ' Instant') }) : o))
      .map((o) => (lvName[o.id] ? Object.assign({}, o, { name: o.name.replace(/\S+$/, lvName[o.id]) }) : o));
  }

  // ChatGPT's picker names a model and a level ("5.6 High", "6.2 Sol Medium", "5.6 Luna Medium"). The model part,
  // in lower case without "GPT-": '' when the label names a level only ("Instant").
  const LEVEL_WORDS = /\b(extra[ -]?high|x-?high|high|medium|light|instant|think(ing)?|standard|pro|auto|none|minimal|max|ultra|persistent)\b|גבוה (במיוחד|מאוד)|גבוה|בינוני|מיידי|חשיבה|קל(?![\u0590-\u05FF])/gi;
  function modelInLabel(siteKey, label) {
    if (!label) return '';
    const l = cleanLabel(label);
    // Claude names the model and its version ("Opus 5.6", "Sonnet 4.5"): read it too, so an older Claude model isn't
    // taken for the current one (bug sweep, 23 Dec). "Extended thinking" is a mode, not a model.
    if (siteKey === 'claude') return l.replace(/\bclaude\b/gi, ' ').replace(/\bextended( thinking)?\b|\bauto\b/gi, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
    if (siteKey !== 'chatgpt') return '';
    return l.replace(/chatgpt/gi, ' ').replace(LEVEL_WORDS, ' ').replace(/\bgpt-?/gi, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  }
  const shortModel = (model) => (model || '').replace(/^(GPT-|Claude )/i, '').trim().toLowerCase();
  // The same model, named in full or by its version alone: ChatGPT's model list says "GPT-6.2" where the picker says
  // "6.2 Sol" (issue #5). "6" and "6.2" are different models.
  const versionOf = (m) => ((m || '').match(/^\d+(\.\d+)?/) || [])[0] || '';
  const sameModel = (a, b) => a === b || (!!versionOf(a) && versionOf(a) === versionOf(b) && (a === versionOf(a) || b === versionOf(b)));
  // True when the label names a model other than the option's own (an older model kept in "Older models").
  function otherModel(siteKey, label, option) {
    const m = modelInLabel(siteKey, label);
    const current = (SITES[siteKey] && SITES[siteKey].currentModels) || [];
    if (!m || !option || !option.model || sameModel(m, shortModel(option.model)) || current.includes(m)) return false;
    // Claude: older when the label's version is below the option's own ("Sonnet 4.5" against Sonnet 5.6); no version
    // in the label ("Haiku") or a higher one ("Opus 6") is not an older model.
    if (siteKey === 'claude') {
      // Major and minor apart: "5.10" is newer than "5.6", which parseFloat reads the other way round.
      const ver = (x) => { const v = (x.match(/(\d+)(?:\.(\d+))?/) || []); return v[1] ? [+v[1], +(v[2] || 0)] : null; };
      const lv = ver(m), ov = ver(shortModel(option.model));
      return !!(lv && ov && (lv[0] < ov[0] || (lv[0] === ov[0] && lv[1] < ov[1])));
    }
    // Older only when its version is below the newest AIdeal knows: "GPT-7 High" is newer, not an old model kept in
    // "Older models" (round 23). A newer one is read as its level until AIdeal learns it.
    // Major and minor apart here too: "6.10 Sol" is newer than 6.3, not 6.1 (QA, 26 Dec).
    const ver = (x) => { const v = (String(x).match(/^(\d+)(?:\.(\d+))?/) || []); return v[1] ? [+v[1], +(v[2] || 0)] : null; };
    const v = ver(m);
    const newest = current.map(ver).filter(Boolean).sort((a, b) => b[0] - a[0] || b[1] - a[1])[0];
    return !(v && newest && (v[0] > newest[0] || (v[0] === newest[0] && v[1] > newest[1])));
  }

  // For switching: the label names a model other than the option's own, current or not (the Default slider runs
  // 6.2 Sol up to High, then 6.3 Astra).
  function differentModel(siteKey, label, option) {
    const m = modelInLabel(siteKey, label);
    return !!(m && option && option.model && !sameModel(m, shortModel(option.model)));
  }
  // A model the picker shows that AIdeal doesn't know yet: its level guessed from the words in its name, so the
  // badge never disappears when a site adds a model (user request, 22 Dec). Null when nothing in the name hints.
  function estimateLevel(label) {
    const l = (label || '').toLowerCase();
    if (/\b(pro|opus|ultra|max|deep ?think\w*|thinking|extra[ -]?high|x-?high|high|reason\w*|carbon|neon|o\d)\b|נאון|קרבון|חשיבה/.test(l)) return 'deep';
    if (/\b(medium|standard|sonnet|think|balanced|helium|plus)\b|הליום/.test(l)) return 'advanced';
    if (/\b(instant|light|lite|mini|nano|flash|fast|haiku|auto|minimal|none|quick)\b|אוטומטי|מהיר/.test(l)) return 'light';
    return null;
  }
  // A plan picked by hand on the settings page holds while the account label still says what it said when it was
  // picked (or says nothing). When the label changes later (an upgrade or a cancellation), the label wins again.
  // "Not used" always holds. A pick saved before 1.0.22 has no basis and gives way to the label, as before (QA, 26 Dec:
  // "Not used" and corrections were ignored once the label had been read).
  function choiceHolds(settings, key, labelPlan) {
    const chosen = settings && settings.plans && settings.plans[key];
    if (!chosen) return false;
    if (chosen === 'none') return true;
    const basis = settings.planBasis && Object.prototype.hasOwnProperty.call(settings.planBasis, key) ? settings.planBasis[key] : undefined;
    if (basis === undefined) return !labelPlan;
    return !labelPlan || labelPlan === basis;
  }
  const api = { SITES, choiceHolds, cleanLabel, siteForHost, optionForLabel, optionsFor, estimateLevel, modelInLabel, shortModel, sameModel, otherModel, differentModel, LEVELS: ['light', 'advanced', 'deep'] };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AIdeal = Object.assign(root.AIdeal || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this);
