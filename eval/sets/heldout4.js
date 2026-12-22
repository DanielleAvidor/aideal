// Fourth held-out set: 48 messages written and labeled on 22 Dec 2026 before the hybrid detector existed and
// before anything was run on them. The clean measure for round 10. Never train or tune on it.
// Same format and placeholders as messages.js: [id, text, expected, hard].
module.exports = [
  // short
  [501, 'מה עונת הגשמים בווייטנאם?', 'short', false],
  [502, 'how many calories in a banana', 'short', false],
  [503, 'מי כתב את "הנסיך הקטן"?', 'short', false],
  [504, 'what does "ad hoc" mean', 'short', false],
  [505, 'כמה זמן לוקח להגיע מתל אביב לחיפה ברכבת?', 'short', true],
  [506, 'is 37.8 a fever', 'short', true],
  [507, 'שלום!', 'short', true],
  [508, 'which planet is the hottest', 'short', false],

  // summary
  [509, 'תסכם לי את המסמך הזה בחמש שורות {paste:he:2400}', 'summary', false],
  [510, 'give me a quick rundown of this thread {paste:en:2000}', 'summary', true],
  [511, 'What are the key decisions from this meeting? {paste:en:2600}', 'summary', true],
  [512, 'אני לא מספיקה לקרוא, מה השורה התחתונה? {paste:he:3300}', 'summary', true],
  [513, 'Shorten this to a paragraph I can paste in Slack {paste:en:1600}', 'summary', true],
  [514, 'תעשה לי סיכום לפי נושאים {paste:he:4000}', 'summary', false],
  [515, 'explain this article in simple words, briefly {paste:en:2900}', 'summary', true],
  [516, 'מה היה בפרק הזה? {paste:he:2200}', 'summary', true],

  // writing
  [517, 'Write a short wedding toast for my best friend Maya', 'writing', false],
  [518, 'תכתוב לי הודעת וואטסאפ לבעל הבית שאני רוצה לסיים את החוזה מוקדם', 'writing', false],
  [519, 'make this email sound friendlier {paste:en:500}', 'writing', true],
  [520, 'צריך לי טקסט קצר לכרטיס ברכה לפרידה מעמית', 'writing', true],
  [521, 'Give me 5 subject lines for a newsletter about our spring sale', 'writing', true],
  [522, 'תתרגם את הפסקה לאנגלית {lines:he:4}', 'writing', false],
  [523, 'can you turn these notes into a proper cover letter {lines:he:5}', 'writing', true],
  [524, 'כתבי לי סיפור קצר לילדים על דינוזאור שמפחד מהחושך', 'writing', false],

  // code
  [525, 'why is this returning NaN {code:js:7}', 'code', false],
  [526, 'איך מתקינים חבילה בפייתון בלי הרשאות מנהל?', 'code', true],
  [527, 'Create a function that validates an email address in TypeScript', 'code', false],
  [528, 'my docker container exits immediately after starting, what could be wrong', 'code', true],
  [529, 'תכתוב לי שאילתה שמחזירה את כל ההזמנות מהחודש האחרון', 'code', true],
  [530, 'how do I make a button stay at the bottom of the screen on mobile', 'code', true],
  [531, 'Refactor this to be more readable {code:py:14}', 'code', false],
  [532, 'יש לי טבלה באקסל ואני רוצה שכל שורה עם "בוטל" תיצבע באדום', 'code', true],

  // analysis
  [533, 'Should we hire a senior engineer or two juniors with our budget? Consider ramp-up and risk.', 'analysis', true],
  [534, 'מה עדיף לי, ליסינג או לקנות רכב יד שנייה, אם אני נוסעת 20 אלף ק"מ בשנה?', 'analysis', true],
  [535, 'Find the flaw in this reasoning: every time I wash my car it rains, so washing causes rain.', 'analysis', true],
  [536, 'תבנה לי תוכנית אימונים לחצי מרתון ב-12 שבועות', 'analysis', true],
  [537, 'Why might our signup rate drop after we added Google login? List hypotheses and how to test each.', 'analysis', true],
  [538, 'Here are last quarter\'s numbers, where are we losing money? {table:1300}', 'analysis', true],
  [539, 'אם אני מכפילה את המחיר ומאבדת שליש מהלקוחות, אני מרוויחה יותר? תסביר', 'analysis', true],
  [540, 'compare the three offers below and tell me which one to accept {paste:en:900}', 'analysis', false],

  // unclear
  [541, 'עוד פעם, אבל קצר יותר', 'unclear', true],
  [542, 'try again', 'unclear', true],
  [543, 'and the last one?', 'unclear', true],
  [544, 'זה לא מה שביקשתי', 'unclear', true],
  [545, 'נו?', 'unclear', true],
  [546, 'same thing for Friday', 'unclear', true],
  [547, 'תוסיף את זה גם', 'unclear', true],
  [548, 'perfect, now in hebrew', 'unclear', true],
];
