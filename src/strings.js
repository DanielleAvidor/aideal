// Interface text in Hebrew and English, picked by the browser language.
(function (root) {
  const STRINGS = {
    he: {
      dir: 'rtl',
      types: { short: 'שאלה קצרה', summary: 'סיכום', writing: 'כתיבה', code: 'קוד', analysis: 'ניתוח וחשיבה' },
      levels: { light: 'מודל קל', advanced: 'מודל מתקדם', deep: 'חשיבה מעמיקה' },
      reasons: { enough_light: 'כי מודל קל מספיק לזה', better_writing: 'כי הוא כותב טוב יותר', better_code: 'כי הוא כותב קוד טוב יותר',
        better_thinking: 'כי זה דורש חשיבה', saves_quota: 'כי מודל קל מספיק, וזה חוסך מכסה',
        hard_task: 'כי זו משימה מורכבת', medium_task: 'כי זה דורש קצת יותר', simple_task: 'כי זו משימה פשוטה',
        step_down: 'כי זה מספיק כאן, וזה חוסך מכסה', newer_model: 'כי הוא המודל החדש שמחליף את הישן',
        high_stakes: 'כי טעות כאן עלולה לעלות ביוקר', auto_unsure: 'כי Auto עלול לבחור מודל מהיר יותר',
        quota_fallback: 'כי המכסה של המודל המתאים נגמרה' },
      // Model names are wrapped in a first-strong isolate so "6.2 Sol Medium" keeps its order inside Hebrew text.
      recommend: (n) => `עדיף \u2068${n}\u2069`, enough: (n) => `מספיק \u2068${n}\u2069`, instead: (n) => `במקום \u2068${n}\u2069`, fitsName: (n) => `\u2068${n}\u2069 מתאים`,
      levelHint: { light: 'קל', advanced: 'מתקדם', deep: 'חשיבה מעמיקה' },
      // On Claude and Gemini the top option is a stronger model, not a thinking switch (round 22).
      levelHintSite: { claude: { deep: 'חזק' }, gemini: { deep: 'חזק' } },
      mediaNote: (k) => `בקשה ל${k}: מודל אחר לא ישנה את התוצאה`, mediaKinds: { image: 'תמונה', video: 'סרטון', audio: 'שיר או קול' },
      fits: 'המודל הנוכחי מתאים', unclear: 'לא בטוח', quotaOut: 'המכסה נגמרה', lowQuota: 'מכסה נמוכה',
      switchBtn: 'להחליף', whereBtn: 'איפה בוחרים', outBtn: 'נגמרה לי המכסה', fixType: 'סוג המשימה:',
      needConsent: 'להפעיל את AIdeal', switched: 'הוחלף', switchFailed: 'לא הצלחתי להחליף. אפשר לבחור ידנית בבורר המסומן', switchStopped: 'עצרתי את ההחלפה כי המשכת להקליד', sendAgain: 'אפשר ללחוץ Enter שוב כדי לשלוח', updatedRefresh: 'AIdeal עודכן. כדי שימשיך לעבוד בלשונית הזו צריך לרענן את הדף', close: 'סגירה', leftOn: (n) => `הבורר נשאר על \u2068${n}\u2069`,
      whereHint: 'בוחרים מודל בבורר המסומן', whereHintName: (n) => `בוחרים \u2068${n}\u2069 בבורר המסומן`, useInstead: (n) => `במקום זה: \u2068${n}\u2069`,
      outOne: (n) => `נגמרה המכסה של \u2068${n}\u2069`, outAll: 'נגמרה המכסה בכל המודלים', langNote: 'AIdeal קורא בינתיים רק עברית ואנגלית, אז אין כאן המלצה', singleNote: 'בתוכנית הזאת יש מודל אחד, אז AIdeal לא ממליץ כאן', pickerNotFound: 'לא מצאתי את בורר המודלים בעמוד',
      why: { reasoning: 'מבקשים נימוק או הוכחה', design: 'תכנון של משהו עם חלקים', elusive: 'תקלה שקורה רק לפעמים', judge: 'צריך לשפוט ולבקר',
        tradeoffs: 'שקילה של אפשרויות', decision: 'בחירה בין אפשרויות', scenario: 'מה יקרה אם', explain: 'מבקשים הסבר',
        compare: 'השוואה', causes: 'חיפוש סיבות', data: 'ניתוח נתונים', numbers: 'חישוב עם כמה מספרים', 'many parts': 'הרבה דרישות',
        'long request': 'בקשה ארוכה', conditions: 'הרבה תנאים', 'like hard examples': 'דומה למשימות מורכבות', concurrency: 'קוד מקבילי',
        puzzle: 'בעיה מתמטית או חידה', estimate: 'הערכה או הסתברות', 'high stakes': 'רפואה, משפט או כסף', 'verse': 'שיר בתבנית קפדנית', long: 'טקסט ארוך', 'strict translation': 'תרגום שחייב להישאר מדויק', 'code review': 'סקירת קוד', 'contract review': 'בדיקת חוזה', security: 'אבטחה', 'official letter': 'מכתב רשמי', crash: 'קריסה', performance: 'ביצועים', 'big build': 'מערכת גדולה', 'large refactor': 'שכתוב גדול',  'long or literary': 'כתיבה ארוכה או ספרותית' },
      unclearLong: 'סוג המשימה לא ברור', notNow: 'לא עכשיו', quietLabel: 'הצעה שקטה:', quietShort: (n) => `אולי \u2068${n}\u2069?`, more: 'אפשרויות נוספות', switchTo: 'להחליף ל-',
      diagBtn: 'בדיקת העמוד', diagInput: 'תיבה', diagSend: 'שליחה', diagPicker: 'בורר', diagCopied: 'הדוח הועתק', diagCopyFailed: 'ההעתקה נכשלה',
      whyBtn: 'למה ההמלצה הזאת?', autoSwitched: (n) => `הוחלף אוטומטית ל-\u2068${n}\u2069`,
      diffNames: { simple: 'פשוטה', medium: 'בינונית', hard: 'מורכבת' },
      prefNames: { best: 'הכי מתאים', balance: 'איזון', savings: 'חיסכון' },
      whyLine: (x) => `זיהיתי: ${x.type}, משימה ${x.diff}${x.hint ? ` (${x.hint})` : ''}. מצב: ${x.pref}, תוכנית: ${x.plan} (${x.src === 'chosen' ? 'בחרת בהגדרות' : x.src === 'assumed' ? 'הנחה, אפשר לקבוע בהגדרות' : 'זוהתה לבד, אפשר לתקן בהגדרות'}). ${x.quota}`,
      quotaUnknown: 'AIdeal לא רואה כמה מכסה נשארה, אלא אם האתר מודיע על כך או שמסמנים "נגמרה לי המכסה".',
      quotaBack: 'המכסה חזרה', usedUpUntil: (n, t) => `המכסה של \u2068${n}\u2069 נגמרה${t ? ` עד ${t}` : ''}`, usedUpReason: (n) => `כי המכסה של \u2068${n}\u2069 נגמרה`,
      quotaKnown: (n) => `מכסה: ${n}.`,
      unclearShort: 'סוג לא ברור', planHe: { 'No Google AI plan': 'בלי מנוי Google AI', 'Free / Go': 'חינמי או Go', Free: 'חינמי' }, estimate: '(הערכה: מודל שעוד לא מוכר ל-AIdeal)',
    },
    en: {
      dir: 'ltr',
      types: { short: 'Short question', summary: 'Summary', writing: 'Writing', code: 'Code', analysis: 'Analysis' },
      levels: { light: 'Light model', advanced: 'Advanced model', deep: 'Deep thinking' },
      reasons: { enough_light: 'a light model is enough', better_writing: 'it writes better', better_code: 'it writes better code',
        better_thinking: 'this needs reasoning', saves_quota: 'a light model is enough and saves quota',
        hard_task: "it's a complex task", medium_task: "it's more than a quick question", simple_task: "it's a simple task",
        step_down: 'enough for this, saves quota', newer_model: "it's the newer model that replaces the older one",
        high_stakes: 'a mistake here could be costly', auto_unsure: 'Auto may pick a faster model',
        quota_fallback: 'the better fit is used up' },
      recommend: (n) => `Better: ${n}`, enough: (n) => `Enough: ${n}`, instead: (n) => `instead of ${n}`, fitsName: (n) => `${n} fits`,
      levelHint: { light: 'light', advanced: 'advanced', deep: 'deep thinking' },
      levelHintSite: { claude: { deep: 'strong' }, gemini: { deep: 'strong' } },
      mediaNote: (k) => `${k} request: another model won't change the result`, mediaKinds: { image: 'Picture', video: 'Video', audio: 'Song or voice' },
      fits: 'Current model fits', unclear: 'Not sure', unclearShort: 'Unclear type', planHe: {}, quotaOut: 'Quota used up', lowQuota: 'Low quota',
      switchBtn: 'Switch', whereBtn: 'Where to pick it', outBtn: 'My quota ran out', fixType: 'Task type:',
      needConsent: 'Turn on AIdeal', switched: 'Switched', switchFailed: "Couldn't switch. Pick it in the highlighted menu", switchStopped: 'Stopped switching because you kept typing', sendAgain: 'Press Enter again to send', updatedRefresh: 'AIdeal was updated. Refresh this page to keep using it here', close: 'Close', leftOn: (n) => `The picker is on ${n}`,
      whereHint: 'Pick the model in the highlighted menu', whereHintName: (n) => `Pick ${n} in the highlighted menu`, useInstead: (n) => `Use instead: ${n}`,
      outOne: (n) => `Only ${n} ran out`, outAll: 'All models ran out', langNote: 'AIdeal reads only English and Hebrew for now, so no suggestion here', singleNote: 'This plan has one model, so AIdeal has nothing to suggest here', pickerNotFound: "Couldn't find the model menu on this page",
      why: { reasoning: 'asks for reasoning or proof', design: 'designing something with parts', elusive: 'a bug that happens only sometimes',
        judge: 'needs judgment', tradeoffs: 'weighs options', decision: 'choosing between options', scenario: 'a what-if', explain: 'asks to explain',
        compare: 'a comparison', causes: 'looking for causes', data: 'analyzing data', numbers: 'math with several numbers',
        'many parts': 'many requirements', 'long request': 'a long request', conditions: 'several conditions', 'like hard examples': 'similar to complex tasks', concurrency: 'concurrent code',
        puzzle: 'a math problem or puzzle', estimate: 'an estimate or probability', 'high stakes': 'health, law or money', 'verse': 'verse with strict form', long: 'long text', 'strict translation': 'a translation that must stay exact', 'code review': 'code review', 'contract review': 'a contract to check', security: 'security', 'official letter': 'an official letter', crash: 'a crash', performance: 'performance', 'big build': 'a big build', 'large refactor': 'a large refactor',  'long or literary': 'long or literary writing' },
      unclearLong: 'Task type unclear', notNow: 'Not now', quietLabel: 'Quiet suggestion:', quietShort: (n) => `${n}?`, more: 'More options', switchTo: 'Switch to ',
      diagBtn: 'Check this page', diagInput: 'Box', diagSend: 'Send', diagPicker: 'Picker', diagCopied: 'report copied', diagCopyFailed: 'could not copy',
      whyBtn: 'Why this suggestion?', autoSwitched: (n) => `Switched to ${n} automatically`,
      diffNames: { simple: 'simple', medium: 'medium', hard: 'complex' },
      prefNames: { best: 'best fit', balance: 'balance', savings: 'savings' },
      whyLine: (x) => `Detected ${x.type}, ${x.diff} task${x.hint ? ` (${x.hint})` : ''}. Mode: ${x.pref}, plan: ${x.plan} (${x.src === 'chosen' ? 'chosen in settings' : x.src === 'assumed' ? 'assumed, set it in settings' : 'found automatically, correct it in settings'}). ${x.quota}`,
      quotaUnknown: "Remaining quota: AIdeal can't see it, unless the site shows a notice or you mark \"My quota ran out\".",
      quotaKnown: (n) => `Quota: ${n}.`,
      estimate: '(a guess: AIdeal doesn\'t know this model yet)',
      quotaBack: 'My quota is back', usedUpUntil: (n, t) => `${n} is used up${t ? ` until ${t}` : ''}`, usedUpReason: (n) => `because ${n} is used up`,
    },
  };
  // pref: 'he' or 'en' from the settings page; otherwise Hebrew when the page or the browser is in Hebrew.
  function hebrew(pref) {
    if (pref === 'he' || pref === 'en') return pref === 'he';
    const langs = [];
    if (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) langs.push(document.documentElement.lang);
    if (typeof navigator !== 'undefined') langs.push(...(navigator.languages || []), navigator.language || '');
    if (!langs.some(Boolean)) return true;
    return langs.some((l) => /^(he|iw)\b/i.test(l || ''));
  }
  function strings(pref) {
    return hebrew(pref) ? STRINGS.he : STRINGS.en;
  }
  const api = { STRINGS, strings, hebrew };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AIdeal = Object.assign(root.AIdeal || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this);
