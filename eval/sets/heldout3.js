// Third held-out set: 40 messages written and labeled on 22 Dec 2026 after the fixes tuned on heldout.js and
// heldout2.js, before the classifier was run on them. This is the clean measure for this round.
// Same format and placeholders as messages.js: [id, text, expected, hard].
module.exports = [
  // short
  [301, 'מה מזג האוויר בדרך כלל בתאילנד בפברואר?', 'short', false],
  [302, 'how long to boil an egg', 'short', false],
  [303, 'what is a hash map', 'short', true],
  [304, 'איך מאייתים restaurant', 'short', true],
  [305, 'Who won the world cup in 2018?', 'short', false],
  [306, 'כמה עולה בערך מייל של משלוח דואר רשום?', 'short', true],
  [307, 'thx!!', 'short', true],

  // summary
  [308, 'תסכם בבקשה את השרשור הזה במשפט {paste:he:1600}', 'summary', false],
  [309, 'what are the main arguments in this op-ed? {paste:en:2800}', 'summary', true],
  [310, 'Make me a short version of this text I can read in 1 minute {paste:en:2100}', 'summary', true],
  [311, 'נקודות עיקריות מהמסמך בבקשה {paste:he:2500}', 'summary', false],
  [312, 'skim this and tell me if there is anything about refunds {paste:en:3000}', 'summary', true],
  [313, 'מה הם אומרים בגדול? {paste:he:1300}', 'summary', true],

  // writing
  [314, 'Write a birthday message for my grandma, warm and short', 'writing', false],
  [315, 'תכתוב תיאור למוצר: בקבוק מים מנירוסטה ששומר על קור 24 שעות', 'writing', false],
  [316, 'help me reply to this recruiter, I want to say I am not interested right now {paste:en:700}', 'writing', true],
  [317, 'תהפוך את זה ליותר רשמי: "היי, אני לא יכול להגיע מחר, סורי"', 'writing', true],
  [318, 'a few ideas for instagram captions for a beach photo', 'writing', true],
  [319, 'Rewrite my CV summary so it sounds more senior {lines:he:3}', 'writing', false],
  [320, 'תנסחי לי הודעה לקבוצת ההורים על טיול השנתי', 'writing', false],

  // code
  [321, 'why do I get a 404 when I call my flask route? {code:py:9}', 'code', false],
  [322, 'איך מוסיפים עמודה לטבלה ב-postgres?', 'code', true],
  [323, 'Write unit tests for this function {code:js:8}', 'code', false],
  [324, 'what does git rebase actually do compared to merge', 'code', true],
  [325, 'הקוד שלי איטי מאוד, איך משפרים? {code:py:12}', 'code', false],
  [326, 'Make a google sheets formula that sums column C only if column A says "paid"', 'code', true],
  [327, 'my css grid breaks on mobile, any idea why', 'code', true],

  // analysis
  [328, 'Is it worth paying off my mortgage early or investing the money instead?', 'analysis', true],
  [329, 'תעשה לי ניתוח SWOT לעסק של מספרה שכונתית', 'analysis', true],
  [330, 'Compare React and Vue for a small team building an internal dashboard', 'analysis', true],
  [331, 'איזה מסלול חיסכון יותר מתאים לי, מסלול מנייתי או סולידי, אם אני בת 30?', 'analysis', true],
  [332, 'Three friends split a bill of 270 but one paid 120. Who owes whom and how much? Explain.', 'analysis', true],
  [333, 'what would happen to rents if the city doubled the number of housing permits?', 'analysis', true],
  [334, 'Look at these numbers and tell me which campaign performed best {table:900}', 'analysis', false],

  // unclear
  [335, 'again but in english', 'unclear', true],
  [336, 'לא, הכוונה שלי הייתה אחרת', 'unclear', true],
  [337, 'can you continue from where you stopped', 'unclear', true],
  [338, 'ok', 'unclear', true],
  [339, 'תוסיף עוד דוגמאות', 'unclear', true],
  [340, 'redo it with less emojis', 'unclear', true],
];
