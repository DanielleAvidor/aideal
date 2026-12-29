// Settings page: consent, pause, tools and plans, preference, what is stored and deleting it.
// The language picked on this page wins; otherwise Hebrew when the browser lists Hebrew (strings.js).
const LANG_PREF = (() => { try { return localStorage.getItem('aidealLang'); } catch (e) { return null; } })();
const HE = globalThis.AIdeal && globalThis.AIdeal.hebrew ? globalThis.AIdeal.hebrew(LANG_PREF) : (LANG_PREF ? LANG_PREF === 'he' : (navigator.language || '').toLowerCase().startsWith('he'));
const T = HE ? {
  tagline: 'המודל הנכון לכל משימה, בתוך הצ\'אט שכבר פתוח',
  consentTitle: 'ברוכים הבאים ל-AIdeal',
  onb: [['המלצה רגע לפני השליחה', 'תג קטן מעל תיבת ההודעה אומר איזו רמת מודל מתאימה למשימה, ולמה.'],
    ['החלפה בלחיצה', 'ב-ChatGPT וב-Gemini כפתור אחד מחליף את המודל באותה שיחה. ב-Claude התג מראה איפה מחליפים.'],
    ['נשאר במחשב', 'בלי חשבון ובלי שרת. AIdeal לא שומר את ההודעות ולא שולח אותן לשום מקום.']],
  demo: ['ניתוח וחשיבה', 'חשיבה מעמיקה', 'משימה מורכבת', 'להחליף'],
  statusOn: 'פועל', statusPaused: 'מושהה', statusOff: 'עוד לא הופעל',
  toolsHint: 'AIdeal מזהה לבד את התוכנית בכל אתר, מהתווית ליד שם החשבון ומהמודלים שבבורר, ובודק שוב בכל ביקור. אם משהו זוהה לא נכון, אפשר לתקן בתפריט.',
  unset: 'אוטומטי', unsetSeen: () => 'אוטומטי', foundOn: (p, d) => `זוהתה: ${p}, ${d === 0 ? 'היום' : d === 1 ? 'אתמול' : `לפני ${d} ימים`}`, notFound: 'עוד לא זוהתה. היא תזוהה כשתפתחו את האתר ואת תפריט המודלים שלו, ואפשר גם לבחור כאן.', pickedNote: (p) => `נבחרה ידנית: ${p}`, planMissing: 'בחלק מהאתרים התוכנית עוד לא זוהתה. היא תזוהה כשתפתחו אותם, ועד אז AIdeal מניח תוכנית חינמית.',
  seenItem: (site, plan) => `\u2068${site}\u2069: התוכנית שזוהתה באתר היא \u2068${plan}\u2069`, lockedItem: (site, opt) => `\u2068${site}\u2069, \u2068${opt}\u2069: האתר הראה שהאפשרות נעולה`,
  wipeConfirm: 'ללחוץ שוב כדי למחוק הכול', planHe: { 'No Google AI plan': 'בלי מנוי Google AI', 'Free / Go': 'חינמי או Go', Free: 'חינמי' },
  prefHint: 'אפשר לשנות בכל רגע. ההמלצה מתעדכנת מיד.',
  moreTitle: 'מתקדם ופרטיות',
  consentText: 'AIdeal קורא את הטקסט שמוקלד בתיבת ההודעה ב-ChatGPT, ב-Claude וב-Gemini, רק במחשב הזה וכדי לזהות את סוג המשימה. הוא גם קורא הודעות קצרות של האתר על מכסה. AIdeal לא שומר את הטקסט ולא שולח אותו לשום מקום: הוא נבדק רק בתוך התוסף, ואם המודל המובנה של Chrome כבר נמצא במחשב, גם בו (האתר עצמו מקבל את ההודעה רק כשלוחצים על שליחה, כרגיל). הוא גם קורא את תפריט המודלים של האתר ואת שם התוכנית שליד שם החשבון, כדי לראות מה פתוח לכם ובאיזו תוכנית אתם. נשמרים במחשב רק ההגדרות, סימוני "נגמרה המכסה", מודלים שהאתר הראה כנעולים, התוכנית שזוהתה באתר ותיקונים לסוג המשימה.',
  consentBtn: 'להפעיל את AIdeal', consentDone: 'AIdeal פועל.',
  reloadNote: 'בלשוניות של ChatGPT, Claude או Gemini שכבר היו פתוחות צריך לרענן את העמוד פעם אחת.',
  pauseLabel: 'להשהות את AIdeal (בלי למחוק נתונים)',
  toolsTitle: 'התוכנית שלך בכל אתר', none: 'לא בשימוש', free: 'חינמי', paid: 'בתשלום', pro: 'בתשלום, התוכנית הגבוהה',
  prefTitle: 'מה חשוב',
  best: ['הכי מתאים למשימה', 'הרמה שהמשימה צריכה, עם המודל החזק ביותר ברמה הזו. במשימה קשה גם מודל פרימיום. שונה מאיזון רק כשיש מודל פרימיום בתוכנית (למשל ChatGPT Plus ו-Pro, Claude Max) או כשהמכסה נמוכה.'],
  balance: ['איזון (ברירת מחדל)', 'מודל קל למשימות פשוטות, מודל חזק כשצריך, וחיסכון כשהמכסה נמוכה.'],
  savings: ['חיסכון', 'הרמה הנמוכה ביותר שמספיקה למשימה.'],
  autoLabel: 'להחליף מודל אוטומטית',
  autoHint: 'כבוי כברירת מחדל. כשזה דלוק, ב-ChatGPT וב-Gemini AIdeal מחליף בעצמו למודל המומלץ, פעם אחת בכל הודעה, אחרי שמפסיקים להקליד. ב-Claude הוא רק ממליץ.',
  dataTitle: 'מה נשמר במחשב', dataText: 'הגדרות, סימוני "נגמרה המכסה", אפשרויות שהאתר הראה כנעולות, התוכנית שזוהתה באתר ותיקונים לסוג המשימה. בלי תוכן של הודעות.',
  stats: (q, c) => `סימוני מכסה: ${q} · תיקונים: ${c}`,
  outItem: (site, opt, until) => `\u2068${site}\u2069, \u2068${opt}\u2069: המכסה סומנה כגמורה עד \u2068${until}\u2069`,
  noticeItem: (site, opt, st) => `\u2068${site}\u2069, \u2068${opt}\u2069: האתר הודיע על מכסה ${st === 'out' ? 'שנגמרה' : 'נמוכה'}`,
  corrItem: (word, type, n) => `"\u2068${word}\u2069" ← ${type} (${n >= 2 ? 'נלמד' : 'תיקון אחד, נלמד אחרי שניים'})`,
  types: { short: 'שאלה קצרה', summary: 'סיכום', writing: 'כתיבה', code: 'קוד', analysis: 'ניתוח וחשיבה' },
  del: 'למחוק', wipe: 'למחוק את כל הנתונים ולכבות את AIdeal', wiped: 'הכול נמחק ו-AIdeal כבוי',
  privacy: 'מדיניות פרטיות',
  nanoTitle: 'זיהוי חכם יותר',
  nanoText: 'כשרשימות המילים לא בטוחות, AIdeal משווה את ההודעה לדוגמאות מתויגות שמגיעות עם התוסף. אם המודל המובנה של Chrome (Gemini Nano) כבר נמצא במחשב, AIdeal שואל גם אותו. הכול רץ במחשב הזה, ו-AIdeal לא שולח טקסט לשום מקום. הודעות בעברית לא נשלחות למודל של Chrome, כי Chrome עוד לא תומך בעברית.',
  nanoLabel: 'להשתמש במודל המובנה של Chrome כשהוא זמין',
  nanoStates: { available: 'המודל של Chrome מוכן במחשב הזה.', downloadable: 'אפשר להוריד את המודל של Chrome. ההורדה גדולה וצריך לפחות 22GB פנויים.',
    downloading: 'המודל של Chrome בהורדה.', unavailable: 'המחשב הזה לא עומד בדרישות של המודל של Chrome. AIdeal ממשיך עם הדוגמאות.',
    unsupported: 'הגרסה הזאת של Chrome לא תומכת במודל המובנה. AIdeal ממשיך עם הדוגמאות.' },
  nanoDownload: 'להוריד את המודל של Chrome', nanoProgress: (p) => `הורדה: ${p}%`,
} : {
  tagline: 'The right model for each task, inside the chat you already use',
  consentTitle: 'Welcome to AIdeal',
  onb: [['A suggestion right before you send', 'A small badge above the message box says which model level fits the task, and why.'],
    ['Switch in one click', 'On ChatGPT and Gemini one button switches the model in the same chat. On Claude the badge shows where to switch.'],
    ['Stays on your computer', 'No account and no server. AIdeal never saves your messages and never sends them anywhere.']],
  demo: ['Analysis', 'Deep thinking', 'Complex task', 'Switch'],
  statusOn: 'On', statusPaused: 'Paused', statusOff: 'Not on yet',
  toolsHint: "AIdeal finds your plan on each site by itself, from the label next to your account name and the models in the picker, and checks again on every visit. If something was found wrong, correct it in the menu.",
  unset: 'Automatic', unsetSeen: () => 'Automatic', foundOn: (p, d) => `Found: ${p}, ${d === 0 ? 'today' : d === 1 ? 'yesterday' : `${d} days ago`}`, notFound: "Not found yet. It is found when you open the site and its model menu; you can also pick it here.", pickedNote: (p) => `Picked by hand: ${p}`, planMissing: "Some sites have no plan found yet. It is found when you open them; until then AIdeal assumes the free plan.",
  seenItem: (site, plan) => `${site}: plan detected on the site: ${plan}`, lockedItem: (site, opt) => `${site}, ${opt}: the site showed this option as locked`,
  wipeConfirm: 'Click again to delete everything', planHe: {},
  prefHint: 'You can change this any time. The suggestion updates right away.',
  moreTitle: 'Advanced and privacy',
  consentText: 'AIdeal reads the text typed in the message box on ChatGPT, Claude and Gemini, only on this computer, to detect the task type. It also reads short site notices about quota. AIdeal never saves the text and never sends it anywhere: it is checked only inside the extension and, if Chrome\'s built-in model is already on this computer, by that model (the site itself receives your message only when you press send, as always). It also reads the site\'s model menu and the plan name next to the account name, to see which options are open and which plan you have. Only settings, "quota ran out" marks, options the site showed as locked, the plan detected on the site and task-type corrections are stored on this computer.',
  consentBtn: 'Turn on AIdeal', consentDone: 'AIdeal is on.',
  reloadNote: 'ChatGPT, Claude or Gemini tabs that were already open need one page reload.',
  pauseLabel: 'Pause AIdeal (keeps your data)',
  toolsTitle: 'Your plan on each site', none: 'Not used', free: 'Free', paid: 'Paid', pro: 'Paid, top plan',
  prefTitle: 'What matters',
  best: ['Best fit for the task', 'The level the task needs, on the strongest model at that level. For a hard task, premium models too. It differs from Balance only where your plan has a premium model (for example ChatGPT Plus and Pro, Claude Max) or when quota is low.'],
  balance: ['Balance (default)', 'A light model for simple tasks, a strong one when needed, saving when quota is low.'],
  savings: ['Savings', 'The lowest level that is enough for the task.'],
  autoLabel: 'Switch the model automatically',
  autoHint: 'Off by default. When on, AIdeal switches to the suggested model by itself on ChatGPT and Gemini, once per message, after you stop typing. On Claude it only suggests.',
  dataTitle: 'What is stored on this computer', dataText: 'Settings, "quota ran out" marks, options the site showed as locked, the plan detected on the site and task-type corrections. No message content.',
  stats: (q, c) => `Quota marks: ${q} · Corrections: ${c}`,
  outItem: (site, opt, until) => `${site}, ${opt}: marked as used up until ${until}`,
  noticeItem: (site, opt, st) => `${site}, ${opt}: the site reported ${st === 'out' ? 'no quota left' : 'low quota'}`,
  corrItem: (word, type, n) => `"${word}" → ${type} (${n >= 2 ? 'learned' : 'one correction, learned after two'})`,
  types: { short: 'Short question', summary: 'Summary', writing: 'Writing', code: 'Code', analysis: 'Analysis' },
  del: 'Delete', wipe: 'Delete all data and turn AIdeal off', wiped: 'Everything deleted, AIdeal is off',
  privacy: 'Privacy policy',
  nanoTitle: 'Smarter detection',
  nanoText: "When the word lists aren't sure, AIdeal compares the message with labeled examples that ship with the extension. If Chrome's built-in model (Gemini Nano) is already on this computer, AIdeal asks it too. Everything runs on this computer, and AIdeal sends no text anywhere. Messages in Hebrew are not given to Chrome's model, since Chrome doesn't support Hebrew yet.",
  nanoLabel: "Use Chrome's built-in model when available",
  nanoStates: { available: "Chrome's model is ready on this computer.", downloadable: "Chrome's model can be downloaded. The download is large and needs at least 22 GB free.",
    downloading: "Chrome's model is downloading.", unavailable: "This computer doesn't meet the requirements of Chrome's model. AIdeal keeps using the examples.",
    unsupported: "This version of Chrome doesn't support the built-in model. AIdeal keeps using the examples." },
  nanoDownload: "Download Chrome's model", nanoProgress: (p) => `Downloading: ${p}%`,
};
document.documentElement.dir = HE ? 'rtl' : 'ltr';
document.documentElement.lang = HE ? 'he' : 'en';
const $ = (id) => document.getElementById(id);
for (const id of ['tagline', 'consentTitle', 'consentText', 'consentBtn', 'reloadNote', 'pauseLabel', 'toolsTitle', 'toolsHint', 'prefTitle', 'prefHint', 'autoLabel', 'autoHint', 'moreTitle', 'nanoTitle', 'nanoText', 'nanoLabel', 'nanoDownload', 'dataTitle', 'dataText', 'wipe', 'privacy']) $(id).textContent = T[id];
$('privacy').href = HE ? 'privacy.html' : 'privacy.html#en';
['demoType', 'demoLevel', 'demoReason', 'demoBtn'].forEach((id, i) => { $(id).textContent = T.demo[i]; });
$('steps').replaceChildren(...T.onb.map(([title, text], i) => {
  const item = document.createElement('li');
  const ic = document.createElement('span'); ic.className = 'ic'; ic.textContent = String(i + 1); ic.setAttribute('aria-hidden', 'true');
  const body = document.createElement('div');
  const b = document.createElement('b'); b.textContent = title;
  const t = document.createElement('span'); t.textContent = text;
  body.append(b, t);
  item.append(ic, body);
  return item;
}));
$('ver').textContent = chrome.runtime.getManifest().version;
for (const [id, lang] of [['langHe', 'he'], ['langEn', 'en']]) {
  $(id).setAttribute('aria-pressed', String(HE === (lang === 'he')));
  $(id).addEventListener('click', async () => {
    try { localStorage.setItem('aidealLang', lang); } catch (e) { /* the page still follows the settings */ }
    await save({ lang });
    location.reload();
  });
}

const SITES = [['chatgpt', 'ChatGPT'], ['claude', 'Claude'], ['gemini', 'Gemini']];
const SITE_NAME = Object.fromEntries(SITES);
const store = chrome.storage.local;

async function getSettings() {
  const d = await store.get('settings');
  return Object.assign({ consent: false, off: false, preference: 'balance', plans: {}, nano: true }, d.settings);
}
let ownWriteAt = 0;
let pendingRender = false;
async function save(patch) {
  const s = await getSettings();
  ownWriteAt = Date.now();
  await store.set({ settings: Object.assign(s, patch) });
}
const li = (text, onDelete) => {
  const item = document.createElement('li');
  item.textContent = text;
  const b = document.createElement('button');
  b.textContent = T.del;
  b.setAttribute('aria-label', T.del + ': ' + text);
  b.dataset.key = 'del';
  // Focus moves to the next item's button (or the list's end, then the delete-all button), not to the page's start
  // (bug hunt, 24 Dec).
  b.addEventListener('click', async () => {
    const idx = [...$('dataList').querySelectorAll('button')].indexOf(b);
    await onDelete();
    await render();
    const left = [...$('dataList').querySelectorAll('button')];
    (left[Math.min(idx, left.length - 1)] || $('wipe')).focus();
  });
  item.append(b);
  return item;
};

// A re-render rebuilds the lists; the control that had focus gets it back, so a keyboard or screen-reader user stays
// where they were (bug hunt, 24 Dec: focus dropped to the page's start).
async function render() {
  const a = document.activeElement;
  const key = a && a.dataset && a.dataset.key && a.dataset.key !== 'del' ? a.dataset.key : null;
  await renderPage();
  if (key && (!document.activeElement || document.activeElement === document.body || !document.activeElement.isConnected)) {
    const back = document.querySelector('[data-key="' + key + '"]');
    if (back) back.focus();
  }
}
async function renderPage() {
  pendingRender = false;
  const s = await getSettings();
  const seenAll = (await store.get('seen')).seen || {};
  const PLAN_DAYS = 30;
  const seenPlan = (key) => { const v = seenAll[key]; return v && v.plan && Date.now() - (v.planAt || 0) < PLAN_DAYS * 864e5 ? v.plan : null; };
  $('consentBtn').hidden = s.consent && !s.off;
  $('consentDone').hidden = !s.consent || s.off;
  $('consentDone').textContent = T.consentDone;
  $('reloadNote').hidden = !s.consent || s.off;
  $('pauseRow').hidden = !s.consent;
  $('pause').checked = !!s.off;
  // First run shows the welcome steps; once AIdeal is on, the card shrinks to its status and the pause switch.
  $('consentCard').classList.toggle('on', !!s.consent);
  const on = s.consent && !s.off;
  $('statusPill').textContent = on ? T.statusOn : s.consent ? T.statusPaused : T.statusOff;
  $('statusPill').classList.toggle('on', !!on);

  $('tools').replaceChildren(...SITES.map(([key, name]) => {
    const label = document.createElement('label');
    const title = document.createElement('span'); title.textContent = name;
    label.append(title);
    // What was found, in words (user report, 24 Dec: a menu that only said "automatic" read as if nothing was found).
    const site0 = (globalThis.AIdeal && globalThis.AIdeal.SITES && globalThis.AIdeal.SITES[key]) || {};
    const nameOf = (v) => { const n = (site0.planNames && site0.planNames[v]) || T[v] || v; return T.planHe[n] || n; };
    const found = document.createElement('span');
    const sp0 = seenPlan(key), rec = seenAll[key] || {};
    const days = Math.max(0, Math.floor((Date.now() - (rec.planAt || Date.now())) / 864e5));
    // A plan picked by hand holds while the account label hasn't changed since (sites.js choiceHolds, as in
    // content.js planOf); otherwise the label wins. A menu or picker guess never beats a pick.
    const labelPlan = sp0 && rec.from === 'account' ? sp0 : null;
    const holds = globalThis.AIdeal && globalThis.AIdeal.choiceHolds ? globalThis.AIdeal.choiceHolds(s, key, labelPlan) : !!s.plans[key];
    const shown = s.plans[key] === 'none' ? T.none : holds ? T.pickedNote(nameOf(s.plans[key])) : sp0 && (labelPlan || !s.plans[key]) ? T.foundOn(nameOf(sp0), days) : s.plans[key] ? T.pickedNote(nameOf(s.plans[key])) : T.notFound;
    found.className = 'found' + (sp0 || s.plans[key] ? ' ok' : '');
    found.textContent = shown;
    label.append(found);
    const sel = document.createElement('select');
    sel.dataset.key = 'plan-' + key;
    // Plan names are the provider's own; unknown sites fall back to Free / Paid / Paid, top plan.
    const site = (globalThis.AIdeal && globalThis.AIdeal.SITES && globalThis.AIdeal.SITES[key]) || {};
    const plans = ['none'].concat(Object.keys(site.plans || { free: 1, paid: 1, pro: 1 }));
    for (const v of plans) {
      const o = document.createElement('option');
      const name = (site.planNames && site.planNames[v]) || T[v] || v;
      o.value = v; o.textContent = v === 'none' ? T.none : (T.planHe[name] || name);
      sel.append(o);
    }
    // "Not chosen" is always offered, so a plan picked by mistake can be undone (10-agent review). It counts as free
    // until the site's own model menu shows the plan, and then it names the plan it found.
    const planLabel = (v) => { const n = (site.planNames && site.planNames[v]) || T[v] || v; return T.planHe[n] || n; };
    {
      const o = document.createElement('option');
      const sp = seenPlan(key);
      o.value = ''; o.textContent = sp ? T.unsetSeen() : T.unset;
      sel.prepend(o);
    }
    // A hand pick the account label has since replaced is not what's in use: the menu shows "Automatic", so picking that
    // plan again saves it as a new correction (QA 20, 26 Dec: the menu kept the old pick and choosing it did nothing).
    sel.value = s.plans[key] && (holds || s.plans[key] === 'none') ? s.plans[key] : '';
    sel.addEventListener('change', async () => {
      const cur = await getSettings();
      const plans = Object.assign({}, cur.plans, { [key]: sel.value });
      // What the account label said when this was picked: the pick holds until the label changes (choiceHolds).
      const planBasis = Object.assign({}, cur.planBasis);
      if (sel.value) planBasis[key] = (rec.from === 'account' && seenPlan(key)) || ''; else delete planBasis[key];
      await save({ plans, planBasis });
      // The "Found" / "Picked by hand" line follows the menu at once (QA, 26 Dec: it kept the old plan).
      const label2 = rec.from === 'account' ? seenPlan(key) : null;
      const holds2 = globalThis.AIdeal && globalThis.AIdeal.choiceHolds ? globalThis.AIdeal.choiceHolds({ plans, planBasis }, key, label2) : !!sel.value;
      found.textContent = sel.value === 'none' ? T.none : holds2 ? T.pickedNote(nameOf(sel.value)) : seenPlan(key) ? T.foundOn(nameOf(seenPlan(key)), days) : T.notFound;
      found.className = 'found' + (sel.value || seenPlan(key) ? ' ok' : '');
      // The note about missing plans goes as soon as the last one is chosen (round 23: it stayed until a reload).
      $('planMissing').hidden = SITES.every(([k]) => plans[k] || seenPlan(k));
    });
    label.append(sel);
    return label;
  }));

  $('planMissing').textContent = T.planMissing;
  $('planMissing').hidden = SITES.every(([k]) => s.plans[k] || seenPlan(k));
  $('prefs').setAttribute('role', 'radiogroup');
  $('prefs').setAttribute('aria-labelledby', 'prefTitle');
  $('prefs').replaceChildren(...['best', 'balance', 'savings'].map((p) => {
    const label = document.createElement('label');
    const r = document.createElement('input');
    r.type = 'radio'; r.name = 'pref'; r.value = p; r.checked = s.preference === p; r.dataset.key = 'pref-' + p;
    r.addEventListener('change', () => save({ preference: p }));
    const t = document.createElement('strong'); t.textContent = ' ' + T[p][0];
    const d = document.createElement('div'); d.className = 'muted'; d.textContent = T[p][1];
    label.append(r, t, d);
    return label;
  }));

  $('autoOn').checked = s.autoSwitch === true;
  $('nanoOn').checked = s.nano !== false;
  renderNano();

  const d = await store.get(['quota', 'corrections', 'locked']);
  const quota = d.quota || {};
  const lockedAll = d.locked || {};
  const corrections = d.corrections || {};
  const now = Date.now();
  const items = [];
  let qn = 0;
  // Models by the names the badge uses, not internal ids ("think", "xhigh"); bug sweep, 23 Dec.
  const SITE_OPTS = (globalThis.AIdeal && globalThis.AIdeal.SITES) || {};
  // Named as the user's plan names them ("6.2 Sol Light" on Plus), not by the generic list (bug hunt, 24 Dec).
  const planFor = (site) => {
    const label = seenAll[site] && seenAll[site].from === 'account' ? seenPlan(site) : null;
    if (globalThis.AIdeal && globalThis.AIdeal.choiceHolds && globalThis.AIdeal.choiceHolds(s, site, label) && s.plans[site] !== 'none') return s.plans[site];
    return label || (s.plans[site] !== 'none' && s.plans[site]) || seenPlan(site) || 'paid';
  };
  const optName = (site, id) => {
    const list = globalThis.AIdeal && globalThis.AIdeal.optionsFor ? globalThis.AIdeal.optionsFor(site, planFor(site)) : [];
    const o = list.find((x) => x.id === id) || (SITE_OPTS[site] && SITE_OPTS[site].options.find((x) => x.id === id));
    return (o && o.name) || id;
  };
  for (const [site, opts] of Object.entries(quota)) {
    for (const [opt, rec] of Object.entries(opts || {})) {
      const delOne = async () => {
        const cur = (await store.get('quota')).quota || {};
        if (cur[site]) { delete cur[site][opt]; ownWriteAt = Date.now(); await store.set({ quota: cur }); }
      };
      if (rec && rec.manualOutUntil && rec.manualOutUntil > now) {
        qn++;
        items.push(li(T.outItem(SITE_NAME[site] || site, optName(site, opt), new Date(rec.manualOutUntil).toLocaleString(HE ? 'he-IL' : undefined)), delOne));
      } else if (rec && rec.notice && (rec.notice.state === 'out' ? rec.notice.until > now : now - (rec.notice.at || 0) < 3 * 3600 * 1000)) {
        // The same rule as the badge: a "low" notice counts for 3 hours (it stayed listed forever before).
        qn++;
        items.push(li(T.noticeItem(SITE_NAME[site] || site, optName(site, opt), rec.notice.state), delOne));
      }
    }
  }
  // What the site's own menu showed: the plan it points to and the options it showed as locked (10-agent review: these
  // were stored but not listed, so they could not be seen or deleted one by one).

  for (const [site, rec] of Object.entries(seenAll)) {
    if (!rec || !rec.plan || !seenPlan(site)) continue; // older than PLAN_DAYS: no longer used anywhere
    const def = (globalThis.AIdeal && globalThis.AIdeal.SITES && globalThis.AIdeal.SITES[site]) || {};
    const n = (def.planNames && def.planNames[rec.plan]) || T[rec.plan] || rec.plan;
    items.push(li(T.seenItem(SITE_NAME[site] || site, T.planHe[n] || n), async () => {
      const cur = (await store.get('seen')).seen || {};
      delete cur[site]; ownWriteAt = Date.now(); await store.set({ seen: cur });
    }));
  }
  for (const [site, opts] of Object.entries(lockedAll)) {
    for (const [opt, until] of Object.entries(opts || {})) {
      if (!(until > now)) continue;

      items.push(li(T.lockedItem(SITE_NAME[site] || site, optName(site, opt)), async () => {
        const cur = (await store.get('locked')).locked || {};
        if (cur[site]) { delete cur[site][opt]; ownWriteAt = Date.now(); await store.set({ locked: cur }); }
      }));
    }
  }
  for (const [key, counts] of Object.entries(corrections)) {
    const word = key.split(':').slice(1).join(':');
    const [type, n] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0] || [];
    if (!type) continue;
    items.push(li(T.corrItem(word, T.types[type] || type, n), async () => {
      const cur = (await store.get('corrections')).corrections || {};
      delete cur[key];
      ownWriteAt = Date.now();
      await store.set({ corrections: cur });
    }));
  }
  $('dataStats').textContent = T.stats(qn, Object.keys(corrections).length);
  $('dataList').replaceChildren(...items);
}

// Chrome's built-in model: status, and the download, which Chrome allows only after a click.
const NANO_OPTS = { expectedInputs: [{ type: 'text', languages: ['en'] }], expectedOutputs: [{ type: 'text', languages: ['en'] }] };
async function nanoAvailability() {
  if (typeof LanguageModel === 'undefined') return 'unsupported';
  try { return await LanguageModel.availability(NANO_OPTS); } catch (e) { return 'unavailable'; }
}
// The worker is where AIdeal asks the model, so its answer is the one shown.
const workerState = () => new Promise((res) => {
  try { chrome.runtime.sendMessage({ type: 'nanoState' }, (r) => res((!chrome.runtime.lastError && r && r.state) || null)); } catch (e) { res(null); }
});
async function renderNano() {
  const st = (await workerState()) || (await nanoAvailability());
  $('nanoStatus').textContent = T.nanoStates[st] || T.nanoStates.unavailable;
  $('nanoDownload').hidden = st !== 'downloadable' && st !== 'downloading';
}
$('nanoOn').addEventListener('change', () => save({ nano: $('nanoOn').checked }));
$('autoOn').addEventListener('change', () => save({ autoSwitch: $('autoOn').checked }));
$('nanoDownload').addEventListener('click', async () => {
  $('nanoDownload').disabled = true;
  try {
    const session = await LanguageModel.create({
      ...NANO_OPTS,
      monitor(m) { m.addEventListener('downloadprogress', (e) => { $('nanoStatus').textContent = T.nanoProgress(Math.round(e.loaded * 100)); }); },
    });
    session.destroy();
  } catch (e) { /* the status line shows what Chrome reports */ }
  $('nanoDownload').disabled = false;
  renderNano();
});

$('consentBtn').addEventListener('click', async () => { await save({ consent: true, off: false }); await render(); $('pause').focus(); });
$('pause').addEventListener('change', async () => { await save({ off: $('pause').checked }); render(); });
// Stay in step with changes made from the badge while this page is open, but not after this page's own change: a
// re-render then threw keyboard and screen-reader focus out of the list the user was in (round 22).
// A change from a chat tab (a quota notice, a locked option) re-renders the page, but not while the user is choosing
// something here: re-rendering would take focus out of the control they are on (round 23). It waits for the blur.
// 1.0.23 (QA 20, 26 Dec): it waits only while a menu or a text field has focus in a window the user is looking at.
// After "Turn on AIdeal" focus sits on the Pause checkbox, and coming back from a chat tab fires no blur, so the plans
// found meanwhile stayed "not found yet" until a click. Other controls keep their focus across the re-render.
const rerender = async () => {
  const id = document.activeElement && document.activeElement.id;
  await render();
  const el = id && document.getElementById(id);
  if (el && el !== document.activeElement && !document.hidden) el.focus({ preventScroll: true });
};
chrome.storage.onChanged.addListener(() => {
  if (Date.now() - ownWriteAt <= 1000) return;
  const a = document.activeElement;
  const choosing = a && (a.tagName === 'SELECT' || a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && /^(text|search|number|email)$/.test(a.type)));
  if (choosing && !document.hidden && document.hasFocus()) {
    if (!pendingRender) { pendingRender = true; document.addEventListener('focusout', () => setTimeout(() => { if (pendingRender) { pendingRender = false; rerender(); } }, 0), { once: true }); }
    return;
  }
  rerender();
});
document.addEventListener('visibilitychange', () => { if (!document.hidden && pendingRender) { pendingRender = false; rerender(); } });
let wipeArmed = false;
let wipeTimer = null;
$('wipe').addEventListener('click', async () => {
  // Two clicks, so one slip doesn't delete everything.
  if (!wipeArmed) { wipeArmed = true; $('wipe').textContent = T.wipeConfirm; wipeTimer = setTimeout(() => { wipeArmed = false; $('wipe').textContent = T.wipe; }, 5000); return; }
  // The first click's timer would put the button's old words back over "Everything deleted" (bug hunt, 24 Dec).
  clearTimeout(wipeTimer); wipeArmed = false;
  try { localStorage.removeItem('aidealLang'); } catch (e) { /* nothing stored */ }
  await store.clear();
  // Remember only that AIdeal is off, so the pages don't ask for approval again.
  await store.set({ settings: { consent: false, off: true } });
  $('wipe').textContent = T.wiped;
  $('wipeStatus').textContent = T.wiped;
  render();
});
render();
