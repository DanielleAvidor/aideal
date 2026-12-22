// Sixth held-out set: written and labeled by an independent labeler on 22 Dec 2026, before running anything. The clean measure for round 11. Never tune on it.
// [id, text, type, hard, difficulty]; types: short | summary | writing | code | analysis | unclear; difficulty: simple | medium | hard | n/a.
module.exports = [
  // --- short ---
  [701, 'כמה זה 15% מ340', 'short', true, 'simple'],
  [702, 'hey whats the diffrence between affect and effect again', 'short', false, 'simple'],
  [703, 'מה זה בעצם אינפלציה? רק במשפט אחד', 'short', false, 'simple'],
  [704, 'is it better to say "pricing strategy" or "price strategy"?', 'short', true, 'simple'],
  [705, 'בוקר טוב! מה שלומך היום', 'short', false, 'simple'],
  [706, 'מה ההבדל בין RAM ל-ROM', 'short', false, 'simple'],
  [707, 'why does the moon always show the same side to us? explain like im 12 but dont skip the actual physics', 'short', false, 'medium'],
  [708, 'איך עובד בעצם זיכוי מס על תרומות? אם תרמתי 2000 ש"ח השנה מה אני צריך לעשות כדי לקבל משהו בחזרה', 'short', true, 'medium'],
  [709, 'whats the actual difference between a roth ira and a traditional one, and does it matter if im 24', 'short', true, 'medium'],

  // --- summary ---
  [710, 'תסכם לי בשורה אחת:\n{paste:he:600}', 'summary', false, 'simple'],
  [711, 'tldr pls\n\nHi team,\nQuick update on the pricing strategy review: we decided to keep the current tiers for Q1 and only revisit if churn goes above 4%. Marketing will improve the onboarding emails in the meantime. Either way, no action needed from you this week.\nThanks, Dana', 'summary', true, 'simple'],
  [712, '{paste:he:3500}', 'summary', true, 'medium'],
  [713, 'can you give me the main points from this, as bullets, for my manger who wont read the whole thing\n\n{paste:en:4000}', 'summary', false, 'medium'],
  [714, 'אני צריכה את עיקרי הדברים מהפרוטוקול הזה, מי אחראי על מה ועד מתי\n{paste:he:2500}', 'summary', false, 'medium'],
  [715, 'תעשה לי סיכום של המאמר בעברית, 5 נקודות\n{paste:en:3000}', 'summary', true, 'medium'],
  [716, 'This is our vendor contract (pasted below). I need a summary that flags every clause that conflicts with our data retention policy (30 days max, EU only storage, no subprocessors without written notice), notes which party bears liability in each case, and lists the renewal and termination dates. Keep it under one page.\n{paste:en:9000}', 'summary', false, 'hard'],
  [717, 'מצרפת שני מסמכים - גרסה ישנה וגרסה חדשה של התקנון. תסכם רק מה השתנה בפועל ומה מזה משפיע על דיירים ששוכרים לטווח ארוך. אל תפספס שינויים קטנים בניסוח שמשנים משמעות\n--- ישן ---\n{paste:he:4000}\n--- חדש ---\n{paste:he:4200}', 'summary', true, 'hard'],
  [718, 'summarize the reviewer comments below into the 3-4 real underlying issues. some reviewers say the same thing in different words and some contradict each other, I need to know where they actually disagree\n{paste:en:5000}', 'summary', false, 'hard'],

  // --- writing ---
  [719, 'just fix the typos, dont change anything else:\n{paste:en:2500}', 'writing', true, 'simple'],
  [720, 'איך אומרים באנגלית "אני אשמח לעזור אם צריך"', 'writing', true, 'simple'],
  [721, 'תנסח לי את זה יותר מנומס: תעבירו את התשלום עד מחר או שאני מבטל את ההזמנה', 'writing', false, 'simple'],
  [722, 'write a linkedin post announcing that im leaving my job after 6 years to start my own thing. grateful but not cheesy, maybe 150 words', 'writing', false, 'medium'],
  [723, 'תכתוב מייל לבעל הבית שהדוד שוב התקלקל, זו הפעם השלישית החודש, ושאני רוצה שיחליפו אותו ולא רק יתקנו. בלי להישמע עצבני מדי', 'writing', false, 'medium'],
  [724, 'can you improve this cover letter? I want it to sound more confident\n{paste:en:1800}', 'writing', false, 'medium'],
  [725, 'אני צריכה נאום לחתונה של אחי, 3 דקות. הקטע המסובך: אבא שלנו נפטר לפני שנה, אמא תהיה שם ונשבר לה הלב בקלות, והכלה מבית דתי אז בלי בדיחות גסות. אני רוצה שיהיה מצחיק בהתחלה, לזכור את אבא בלי להפוך את זה לאזכרה, ולסיים בטוב. הנה כמה סיפורים שאפשר להשתמש בהם:\n{lines:he:12}', 'writing', false, 'hard'],
  [726, 'rewrite our refund policy so its legally clearer but still friendly. it has to cover digital and physical goods, EU 14-day withdrawal, subscriptions that renew annually, and partial refunds for bundles. current version:\n{paste:en:3500}', 'writing', false, 'hard'],
  [727, 'תתרגם לאנגלית את פרק 2 של הסיפור שלי. חשוב לי לשמור על הסלנג והקול של הדמות (נער בן 16 מבאר שבע) ולא שזה יישמע כמו תרגום. משחקי מילים - תמצא מקבילה באנגלית ולא תתרגם מילולית\n{paste:he:6000}', 'writing', false, 'hard'],

  // --- code ---
  [728, 'regex for israeli phone numbers starting with 05', 'code', false, 'simple'],
  [729, 'איך אני מבטלת את הקומיט האחרון בגיט בלי למחוק את השינויים', 'code', false, 'simple'],
  [730, 'נוסחה באקסל שמחזירה "עבר" אם הציון מעל 55 או "נכשל" אחרת', 'code', true, 'simple'],
  [731, 'getting this when I run it, no idea why\n\nTypeError: Cannot read properties of undefined (reading \'map\')\n    at ProductList (ProductList.jsx:14)\n\n{code:js:25}', 'code', false, 'medium'],
  [732, 'תכתוב לי פונקציה בפייתון שמקבלת רשימה של מילונים של עובדים ומחזירה ממוצע שכר לפי מחלקה, רק לעובדים פעילים', 'code', false, 'medium'],
  [733, 'SQL: I need customers who ordered in 2025 but not in 2026, with their last order date. tables are customers(id, name) and orders(id, customer_id, created_at, total)', 'code', false, 'medium'],
  [734, 'יש לנו באג מוזר: משתמשים מדווחים שלפעמים העגלה שלהם מתרוקנת, אבל רק כשהם פותחים את האתר בשני טאבים, ורק אם אחד מהם במובייל. בלוגים לא רואים שגיאה. אנחנו שומרים את העגלה בlocalStorage ומסנכרנים לשרת כל 30 שניות. מה יכול לגרום לזה?', 'code', true, 'hard'],
  [735, 'our nightly job got slower over the past month, from 4 min to almost 40. nothing changed in the code. the table it reads grows maybe 2% a week. it does a join on orders and order_items then groups by customer. what would you check first and why', 'code', true, 'hard'],
  [736, 'design the db schema + api for a booking system for a clinic: multiple doctors, rooms that some treatments need, recurring appointments, cancellations with a waitlist that auto-fills, and it must never double-book a room even with concurrent requests', 'code', false, 'hard'],

  // --- analysis ---
  [737, 'מה יותר זול, חבילה של 6 ב-21 שקל או של 10 ב-33?', 'analysis', true, 'simple'],
  [738, 'should I get the macbook air or the pro? I mostly do web dev and some light photo editing, budget isnt a huge issue', 'analysis', false, 'medium'],
  [739, 'תעזור לי לתכנן שבוע של ארוחות צהריים לילדים לבית ספר, בלי אגוזים, ושיהיה מגוון', 'analysis', false, 'medium'],
  [740, 'אז ככה. קיבלתי הצעה לעבודה בתל אביב, 28 אלף ברוטו, אני כרגע בחיפה ב-21 אלף. השכירות בת"א תהיה בערך 7500 ואצלנו עכשיו 4200. בן הזוג שלי עובד מהבית אז לו זה לא משנה, אבל הגדולה בכיתה ה ולא רוצה לעבור. אפשרות שנייה זה לנסוע כל יום, שעה וחצי לכל כיוון ברכבת, והם מוכנים לתת יומיים מהבית. מה אתה היית עושה', 'analysis', true, 'hard'],
  [741, 'random thought while stuck in traffic - roughly how many cars pass through the ayalon highway in a day? walk me through it', 'analysis', true, 'hard'],
  [742, 'my kid brought this home: three boxes, one has only apples, one only oranges, one mixed. all labels are wrong. you can pick one fruit from one box. how do you fix all the labels? I know the answer is the mixed box but I cant explain WHY to him', 'analysis', true, 'hard'],
  [743, 'המכירות שלנו ירדו ב-18% בנובמבר. מצרפת את הנתונים לפי ערוץ ושבוע, תגיד לי מה באמת קרה ולא רק "עונתיות"\n{table:1500}', 'analysis', false, 'hard'],
  [744, 'planning my parents 40th anniversary trip to italy, 8 days in may. dad cant walk more than ~2km a day, mom wants at least one cooking class, they dont drive, budget around 6000 euro for both incl flights from TLV, and they hate changing hotels more than twice. what route would you do', 'analysis', false, 'hard'],
  [745, 'חבר שלי טוען שאם נוריד את המחיר של האפליקציה מ-30 ל-20 ש"ח לחודש נקבל פי 2 מנויים ולכן זה שווה. יש לנו 1200 מנויים, נטישה של 6% בחודש, ועלות גיוס לקוח של 45 ש"ח. הוא צודק?', 'analysis', false, 'hard'],

  // --- unclear ---
  [746, 'תעשה את זה שוב אבל יותר קצר', 'unclear', false, 'n/a'],
  [747, 'ok and the second option?', 'unclear', false, 'n/a'],
  [748, 'זה לא מה שביקשתי, תחזיר את הגרסה הקודמת ורק תשנה את הפסקה השנייה כמו שאמרתי', 'unclear', true, 'n/a'],
  [749, 'yeah that works, now do the same for the pricing section and the strategy part', 'unclear', true, 'n/a'],
  [750, 'תמשיך מאיפה שעצרת', 'unclear', false, 'n/a'],
];
