// Interface text in Hebrew and English, picked by the browser language.
(function (root) {
  const STRINGS = {
    he: {
      dir: 'rtl',
      types: { short: 'שאלה קצרה', summary: 'סיכום', writing: 'כתיבה', code: 'קוד', analysis: 'ניתוח וחשיבה' },
      levels: { light: 'מודל קל', advanced: 'מודל מתקדם', deep: 'חשיבה מעמיקה' },
      reasons: { enough_light: 'מספיק מודל קל', better_writing: 'עדיף לכתיבה', better_code: 'עדיף לקוד',
        better_thinking: 'עדיף לחשיבה', saves_quota: 'חוסך מכסה',
        hard_task: 'משימה מורכבת', medium_task: 'לא שאלה קלה', simple_task: 'משימה פשוטה' },
      fits: 'מתאים', unclear: '?', quotaOut: 'המכסה נגמרה', lowQuota: 'מכסה נמוכה',
      switchBtn: 'להחליף', whereBtn: 'איפה מחליפים', outBtn: 'נגמרה לי המכסה', fixType: 'סוג המשימה:',
      needConsent: 'AIdeal: צריך אישור', switched: 'הוחלף', switchFailed: 'לא הצלחתי להחליף. אפשר לבחור ידנית בבורר המסומן',
      whereHint: 'בוחרים מודל בבורר המסומן', pickerNotFound: 'לא מצאתי את בורר המודלים בעמוד',
      why: { reasoning: 'מבקשים נימוק או הוכחה', design: 'תכנון של משהו עם חלקים', elusive: 'תקלה שקורה רק לפעמים', judge: 'צריך לשפוט ולבקר',
        tradeoffs: 'שקילה של אפשרויות', decision: 'בחירה בין אפשרויות', scenario: 'מה יקרה אם', explain: 'מבקשים הסבר',
        compare: 'השוואה', causes: 'חיפוש סיבות', data: 'ניתוח נתונים', numbers: 'חישוב עם כמה מספרים', 'many parts': 'הרבה דרישות',
        'long request': 'בקשה ארוכה', conditions: 'הרבה תנאים', 'like hard examples': 'דומה למשימות מורכבות' },
      unclearLong: 'סוג המשימה לא ברור', notNow: 'לא עכשיו', quietLabel: 'הצעה שקטה:', more: 'עוד',
      diagBtn: 'בדיקת העמוד', diagInput: 'תיבה', diagSend: 'שליחה', diagPicker: 'בורר', diagCopied: 'הדוח הועתק', diagCopyFailed: 'ההעתקה נכשלה',
    },
    en: {
      dir: 'ltr',
      types: { short: 'Short question', summary: 'Summary', writing: 'Writing', code: 'Code', analysis: 'Analysis' },
      levels: { light: 'Light model', advanced: 'Advanced model', deep: 'Deep thinking' },
      reasons: { enough_light: 'A light model is enough', better_writing: 'Better for writing', better_code: 'Better for code',
        better_thinking: 'Better for reasoning', saves_quota: 'Saves quota',
        hard_task: 'Complex task', medium_task: 'More than a quick task', simple_task: 'Simple task' },
      fits: 'Good fit', unclear: '?', quotaOut: 'Quota used up', lowQuota: 'Low quota',
      switchBtn: 'Switch', whereBtn: 'Where to switch', outBtn: 'My quota ran out', fixType: 'Task type:',
      needConsent: 'AIdeal: approval needed', switched: 'Switched', switchFailed: "Couldn't switch. Pick it in the highlighted menu",
      whereHint: 'Pick the model in the highlighted menu', pickerNotFound: "Couldn't find the model menu on this page",
      why: { reasoning: 'asks for reasoning or proof', design: 'designing something with parts', elusive: 'a bug that happens only sometimes',
        judge: 'needs judgment', tradeoffs: 'weighs options', decision: 'choosing between options', scenario: 'a what-if', explain: 'asks to explain',
        compare: 'a comparison', causes: 'looking for causes', data: 'analyzing data', numbers: 'math with several numbers',
        'many parts': 'many requirements', 'long request': 'a long request', conditions: 'several conditions', 'like hard examples': 'similar to complex tasks' },
      unclearLong: 'Task type unclear', notNow: 'Not now', quietLabel: 'Quiet suggestion:', more: 'More',
      diagBtn: 'Check this page', diagInput: 'Box', diagSend: 'Send', diagPicker: 'Picker', diagCopied: 'report copied', diagCopyFailed: 'could not copy',
    },
  };
  function strings() {
    const lang = (typeof navigator !== 'undefined' && navigator.language) || 'he';
    return lang.toLowerCase().startsWith('he') ? STRINGS.he : STRINGS.en;
  }
  const api = { STRINGS, strings };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AIdeal = Object.assign(root.AIdeal || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this);
