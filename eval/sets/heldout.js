// Held-out set: 50 new messages written and labeled on 22 Dec 2026, before the classifier was run on them.
// They are not used to tune the word lists. Change a label only if it was plainly wrong, and say so in the notes.
// Same format and placeholders as messages.js: [id, text, expected, hard].
module.exports = [
  // short
  [101, 'מתי נוסדה מדינת ישראל?', 'short', false],
  [102, 'how many ml in a cup', 'short', false],
  [103, 'מה זה אינפלציה במשפט אחד', 'short', true],
  [104, 'Who wrote Pride and Prejudice?', 'short', false],
  [105, 'איך אומרים "תודה רבה" ביפנית?', 'short', false],
  [106, 'what time zone is lisbon in', 'short', false],
  [107, 'תודה!', 'short', true],
  [108, 'Is it "affect" or "effect" in "the weather will ___ the game"?', 'short', true],

  // summary
  [109, 'אפשר תקציר של זה? {paste:he:2600}', 'summary', false],
  [110, 'give me the highlights of this report {paste:en:3200}', 'summary', true],
  [111, '{paste:en:2200} what does this say in short?', 'summary', true],
  [112, 'תוציא לי את 3 הנקודות הכי חשובות מהטקסט {paste:he:1900}', 'summary', true],
  [113, 'Can you condense these meeting notes into a few bullet points? {paste:en:1500}', 'summary', true],
  [114, 'סיכום של הפרוטוקול מהישיבה בבקשה {paste:he:2800}', 'summary', false],
  [115, 'Summarize the attached article for a 10 year old {paste:en:2400}', 'summary', false],
  [116, 'מה המסקנות העיקריות של המחקר הזה? {paste:en:3000}', 'summary', true],
  [117, 'בקיצור, מה כתוב פה {paste:he:1200}', 'summary', true],

  // writing
  [118, 'Write a thank you note to my team for finishing the release on time', 'writing', false],
  [119, 'אני צריכה לכתוב הודעה לבעל הדירה שהמזגן לא עובד, משהו מנומס אבל תקיף', 'writing', true],
  [120, 'compose a short bio for my portfolio site, I am a UX designer with 4 years of experience', 'writing', true],
  [121, 'תשפר לי את הניסוח {lines:he:3}', 'writing', true],
  [122, 'Help me word a message to decline a job offer politely', 'writing', true],
  [123, 'תכתבי ברכה ליום הולדת 60 של אבא שלי, משהו מצחיק ומרגש', 'writing', false],
  [124, 'translate this to english and keep the tone casual: "נתראה מחר בשמונה, אל תאחרו"', 'writing', false],
  [125, 'Proofread my essay intro and fix the grammar {paste:en:900}', 'writing', true],
  [126, 'נוסח לפוסט בלינקדאין על זה שהתחלתי עבודה חדשה', 'writing', true],

  // code
  [127, 'למה הסקריפט הזה זורק שגיאה? {code:py:10}', 'code', false],
  [128, 'how do I center a div horizontally and vertically', 'code', true],
  [129, 'Write a SQL query that returns the top 5 customers by total spend', 'code', true],
  [130, 'תכתוב פונקציה בפייתון שבודקת אם מחרוזת היא פלינדרום', 'code', true],
  [131, 'TypeError: Cannot read properties of undefined (reading \'length\') what does this mean', 'code', false],
  [132, 'npm install keeps failing with ERESOLVE, how do I fix it', 'code', true],
  [133, 'איזו נוסחה באקסל תספור תאים שאינם ריקים בעמודה B?', 'code', true],
  [134, 'convert this to async/await {code:js:12}', 'code', false],
  [135, 'git says "detached HEAD", what did I do and how do I get back to main', 'code', true],

  // analysis
  [136, 'Should I rent or buy an apartment in Tel Aviv given a 15 year horizon? Walk me through the math.', 'analysis', true],
  [137, 'מה היתרונות והחסרונות של לימודי מדעי המחשב באוניברסיטה הפתוחה לעומת תואר רגיל?', 'analysis', false],
  [138, 'Which of these three laptops would you pick for video editing and why? MacBook Air M3, Dell XPS 15, ThinkPad X1', 'analysis', true],
  [139, 'תעזור לי לבנות תוכנית לימודים של 8 שבועות למבחן ב-GMAT', 'analysis', true],
  [140, 'If 5 machines take 5 minutes to make 5 widgets, how long would 100 machines take to make 100 widgets? Show your reasoning.', 'analysis', true],
  [141, 'Here is our churn data, what patterns do you see and what would you test next? {table:1500}', 'analysis', true],
  [142, 'למה לדעתך הסטארטאפ נכשל? הנה הנתונים {paste:he:1400}', 'analysis', true],
  [143, 'Evaluate the risks of launching our product in Germany before the US', 'analysis', false],
  [144, 'what\'s the best strategy to pay off 3 loans with different interest rates?', 'analysis', true],

  // unclear
  [145, 'שוב', 'unclear', true],
  [146, 'make it shorter', 'unclear', true],
  [147, 'תעשה את זה יותר טוב', 'unclear', true],
  [148, 'ok now the second one', 'unclear', true],
  [149, 'אפשר עזרה?', 'unclear', true],
  [150, 'what about this one {paste:en:400}', 'unclear', true],
];
