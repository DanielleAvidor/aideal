// Fifth held-out set: written and labeled by an independent labeler on 22 Dec 2026, before running anything. Never tune on it.
// [id, text, type, hard, difficulty]; types: short | summary | writing | code | analysis | unclear.
module.exports = [
  // short
  [601, 'מה ההבדל בין כפית לכף במתכונים? כמה מ"ל כל אחת', 'short', false, 'simple'],
  [602, 'whats the capital of australia, i always forget', 'short', false, 'simple'],
  [603, 'בוקר טוב 🙂', 'short', true, 'simple'],
  [604, 'how do you say "thank you very much" in japanese', 'short', true, 'simple'],
  [605, 'מה זה בעצם ריבית דריבית? תסביר כמו לילד', 'short', true, 'simple'],
  [606, 'why do cats purr', 'short', false, 'simple'],
  [607, 'Can you explain how mRNA vaccines work, step by step, and why they need to be kept so cold?', 'short', true, 'medium'],
  [608, 'מה ההבדל בין סוכרת סוג 1 לסוג 2, ולמה אחת מהן אפשר למנוע?', 'short', false, 'medium'],

  // summary
  [609, 'tl;dr pls {paste:en:2200}', 'summary', true, 'simple'],
  [610, 'תסכמי לי את המייל הזה בשתי שורות {paste:he:900}', 'summary', false, 'simple'],
  [611, '{paste:he:3500}', 'summary', true, 'simple'],
  [612, 'Summarize this 40-page report into an exec summary with sections: findings, risks, recommendations, open questions {paste:en:18000}', 'summary', false, 'medium'],
  [613, 'תעבור על הפרוטוקול של ישיבת הוועד ותוציא לי רשימת משימות לפי אחראי ותאריך {paste:he:6000}', 'summary', true, 'medium'],
  [614, 'what does this privacy policy actually say about selling my data? give me the main points {paste:en:9000}', 'summary', true, 'medium'],
  [615, 'I have three studies here that seem to contradict each other on whether intermittent fasting helps with weight loss. summarize each one, then explain where they actually disagree and why (sample, duration, measures) {paste:en:14000}', 'summary', true, 'hard'],
  [616, 'תסכם לי את חוזה השכירות הזה ותסמן כל סעיף שחורג ממה שמקובל או שעלול לדפוק אותי כשוכר, כולל סעיפי יציאה מוקדמת, ערבויות ותיקונים {paste:he:12000}', 'summary', true, 'hard'],

  // writing
  [617, 'can u fix typos and grammar only, dont change anything else {paste:en:4000}', 'writing', true, 'simple'],
  [618, 'תתקני לי שגיאות כתיב בטקסט, בלי לשנות את הסגנון {paste:he:3000}', 'writing', true, 'simple'],
  [619, 'Write a LinkedIn post announcing I joined a new company as product manager, not cringe pls', 'writing', false, 'medium'],
  [620, 'תכתוב לי מכתב התפטרות מנומס, אני עובדת שם 4 שנים ורוצה לשמור על קשר טוב', 'writing', false, 'medium'],
  [621, 'write a short bedtime story about a turtle who wants to fly, for a 5 year old, with a gentle ending', 'writing', false, 'medium'],
  [622, 'תרגם לי את המייל הזה לאנגלית עסקית ותשפר קצת את הניסוח {paste:he:1200}', 'writing', false, 'medium'],
  [623, 'I need to write an appeal letter to my health insurer. They denied coverage for my MRI saying it was not medically necessary. Here is the denial letter and the relevant part of my policy. The letter has to cite the policy clauses, answer each reason they gave, keep a firm but polite tone and stay under one page {paste:en:5000}', 'writing', false, 'hard'],
  [624, 'צריכה לכתוב בקשה למענק של קרן תרבות: עד 800 מילה, חייב לכלול רציונל, קהל יעד, תקציב מפורט שמתאים ל-60 אלף ₪, מדדי הצלחה, ושיתאים לקריטריונים שלהם שמצורפים פה. וגם שלא יישמע גנרי {paste:he:3500}', 'writing', false, 'hard'],

  // code
  [625, 'regex for israeli phone number 05X-XXXXXXX', 'code', false, 'simple'],
  [626, 'איך עושים undo לקומיט האחרון בגיט בלי לאבד את השינויים?', 'code', false, 'simple'],
  [627, 'תכתוב לי פונקציה בפייתון שמקבלת רשימה של מילונים וממיינת לפי תאריך, חלק מהתאריכים חסרים', 'code', false, 'medium'],
  [628, 'getting "TypeError: Cannot read properties of undefined (reading \'map\')" in my react component {code:js:20}', 'code', false, 'medium'],
  [629, 'SQL query: top 5 customers by total spend in 2025, only those with at least 3 orders, show name and total', 'code', false, 'medium'],
  [630, 'so this is weird. our app shows the wrong date for some users, like one day earlier, but only for people in the US and only for events created after 8pm. on my machine (israel) everything is fine. we store dates in postgres and display with react. where do I even start', 'code', true, 'hard'],
  [631, 'יש לנו באג שקורה רק לפעמים: שני משתמשים לוחצים "הזמן" כמעט באותו רגע על אותו מקום אחרון, ושניהם מקבלים אישור. ניסינו לבדוק אם המקום פנוי לפני השמירה וזה לא עזר', 'code', true, 'hard'],
  [632, 'the node server memory keeps growing over ~2 days until it crashes. heap snapshots show lots of closures retained but I cant tell from where. we use express, a websocket lib and an in memory cache with no TTL. how would you hunt this down {code:js:40}', 'code', false, 'hard'],
  [633, 'אני רוצה לתכנן את מבנה הדאטהבייס לאפליקציה של הזמנת תורים לכמה סניפים, עם עובדים שעובדים בכמה סניפים, משמרות, חופשות, ותורים חוזרים. מה הטבלאות והקשרים?', 'code', true, 'hard'],

  // analysis
  [634, 'כמה זה 18% מ-2,450?', 'analysis', true, 'simple'],
  [635, 'pros and cons of renting vs buying a small apartment, just a quick overview', 'analysis', false, 'medium'],
  [636, 'תבני לי תוכנית לטיול של 4 ימים ברומא עם שני ילדים קטנים', 'analysis', false, 'medium'],
  [637, 'ok so I have two job offers. A pays 28k a month but 90 min commute each way and only 1 day a week from home. B pays 23k, 20 min away, fully flexible, but it\'s a startup that just raised seed and the options might be worth something or nothing. I have a 2 year old and my partner works shifts. I also want to get into management in the next 2-3 years. what would you do', 'analysis', false, 'hard'],
  [638, 'A train leaves Haifa at 8:10 going 90 km/h, another leaves Tel Aviv at 8:30 going 110 km/h toward it, distance is 95 km. when and where do they meet? also does the answer change if the second train stops 5 min in Netanya halfway', 'analysis', false, 'hard'],
  [639, 'אמא שלי בת 78 גרה לבד בבאר שבע, אחי בחו"ל ואני בתל אביב עם שלושה ילדים ועבודה במשרה מלאה. היא מתחילה לשכוח דברים אבל לא רוצה מטפלת. אנחנו מתלבטים בין דיור מוגן, מטפלת, או שהיא תעבור לגור לידי. מה כדאי לשקול ואיך מחליטים', 'analysis', true, 'hard'],
  [640, 'our churn went from 3% to 7% in two months. we changed pricing in month 1 and shipped a new onboarding in month 2. here is the cohort data, can you figure out what actually caused it {table:2500}', 'analysis', false, 'hard'],
  [641, 'יש לי 3 קופסאות: אחת עם שני כדורים לבנים, אחת עם שני שחורים ואחת עם לבן ושחור. התוויות כולן שגויות. מותר להוציא כדור אחד מקופסה אחת. איך יודעים מה בכל קופסה?', 'analysis', true, 'hard'],
  [642, 'we\'re a 6-person bakery, thinking of adding delivery. we can do it ourselves with a used van or go through wolt which takes 30%. avg order is 120 nis, we get maybe 15 orders a day. help me think through which makes sense', 'analysis', false, 'hard'],

  // unclear
  [643, 'שוב, אבל בלי הפסקה האחרונה', 'unclear', true, 'n/a'],
  [644, 'make it pop more', 'unclear', true, 'n/a'],
  [645, 'what about option 2', 'unclear', true, 'n/a'],
  [646, 'תמשיך', 'unclear', true, 'n/a'],
  [647, 'hmm not quite, closer to the first version but keep the ending you just did', 'unclear', true, 'n/a'],
  [648, 'אפשר גם בטבלה?', 'unclear', true, 'n/a'],
];
