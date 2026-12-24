// Training set 6 (24 Dec 2026): 449 messages written by 4 Claude sessions that never saw AIdeal's code or data, half
// Hebrew and half English, weighted toward pasted material with a non-summary ask, long problem descriptions and the
// borders between types. Kept only where the writer and a blind labeler agreed on the type. [text, type, difficulty].
// Used by tools/train.js (the type model). Guarded against heldout10, the held-out set written the same day by
// other writers: any item too close to it is dropped.
module.exports = [
 [
  "כמה זה 3/8 כוס במיליליטר?",
  "short",
  "simple"
 ],
 [
  "מה ההבדל בין עוסק פטור לחברה בע״מ במשפט אחד",
  "short",
  "simple"
 ],
 [
  "היי, מה שלומך היום?",
  "short",
  "simple"
 ],
 [
  "תמשיך מאיפה שעצרת בבקשה",
  "unclear",
  "simple"
 ],
 [
  "מה פירוש המילה 'אפריורי'?",
  "short",
  "simple"
 ],
 [
  "עוד גרסה אחת בבקשה, יותר קצרה וקלילה",
  "writing",
  "simple"
 ],
 [
  "מתי יום כיפור ב2027",
  "short",
  "simple"
 ],
 [
  "נו ו...",
  "unclear",
  "simple"
 ],
 [
  "תרגם לי 'נשמח לעדכון בהקדם' לאנגלית רשמית",
  "writing",
  "simple"
 ],
 [
  "כמה ימי חופשה מגיעים בשנה הראשונה במשרה מלאה בישראל",
  "short",
  "simple"
 ],
 [
  "מה הריבית פריים כרגע",
  "short",
  "simple"
 ],
 [
  "תן לי שם לחתול ג׳ינג׳י עצבני",
  "writing",
  "simple"
 ],
 [
  "בדיוק כמו קודם אבל לבן",
  "unclear",
  "simple"
 ],
 [
  "נוסחה באקסל שסוכמת רק תאים צבועים בצהוב",
  "code",
  "medium"
 ],
 [
  "המרה של 72 פרנהייט לצלזיוס",
  "short",
  "simple"
 ],
 [
  "למה השמיים כחולים? בקצרה לילד בן 6",
  "short",
  "simple"
 ],
 [
  "מה דעתך",
  "unclear",
  "simple"
 ],
 [
  "סדר לי לפי א-ב: תפוח, אגס, בננה, ענבים, מלון, אבטיח",
  "short",
  "simple"
 ],
 [
  "אני צריכה הודעה קצרה לקבוצת ההורים בגן שמחר אין הסעה וכל אחד מביא את הילד עד 8:15, בלי להישמע לחוצה",
  "writing",
  "simple"
 ],
 [
  "מה עדיף לקנות, מזגן אינוורטר 1.5 כ״ס או 2 כ״ס לחדר של 18 מטר עם חלון גדול שפונה למערב?",
  "analysis",
  "medium"
 ],
 [
  "תכתוב לי שאילתת SQL שמחזירה את 5 הלקוחות שהוציאו הכי הרבה בחודש האחרון, יש טבלאות orders ו-customers",
  "code",
  "simple"
 ],
 [
  "תסביר לי למה כשהריבית עולה מחירי האג״ח יורדים, אני לא מצליח לתפוס את זה מהשיעור",
  "analysis",
  "medium"
 ],
 [
  "תעשה לי TL;DR של זה, אין לי כח לקרוא {paste:he:1800}",
  "summary",
  "simple"
 ],
 [
  "יש לי ראיון ביום ראשון למשרת מנהלת מוצר ג׳וניור, איך מתכוננים בשלושה ימים בלי להשתגע?",
  "analysis",
  "medium"
 ],
 [
  "תנסח מחדש שיישמע פחות אגרסיבי, זה הולך לסמנכ״ל: {paste:he:600}",
  "writing",
  "simple"
 ],
 [
  "רכבת יוצאת מת״א ב-9:10 ונוסעת 80 קמ״ש, רכבת מחיפה יוצאת ב-9:40 ונוסעת 100 קמ״ש, המרחק 95 ק״מ. מתי הן נפגשות? זה לשיעורי בית של הבת שלי ואני כבר לא זוכרת איך פותרים",
  "analysis",
  "medium"
 ],
 [
  "קיבלתי בפייתון TypeError: 'NoneType' object is not subscriptable בשורה שבה אני עושה data['items'], מה זה אומר",
  "code",
  "simple"
 ],
 [
  "תכתוב ברכה ליום הולדת 70 לאבא שלי, הוא אוהב דייג ושונא דברים מתקתקים",
  "writing",
  "simple"
 ],
 [
  "מה ההבדל בין עוסק פטור למורשה ומה כדאי למישהי שמתחילה עיצוב גרפי כפרילנסרית עם הכנסה של אולי 8000 בחודש",
  "analysis",
  "medium"
 ],
 [
  "איך אני אומרת לבוס שלי שאני רוצה לרדת ל-80% משרה בלי שזה יישמע כאילו לא אכפת לי מהעבודה",
  "writing",
  "medium"
 ],
 [
  "תוכל להפוך את זה לטבלה עם עמודות שם, טלפון ועיר? {paste:he:900}",
  "writing",
  "simple"
 ],
 [
  "כמה זמן לוקח לחזור לריצה אחרי ניתוח מניסקוס? אני בן 52 ורץ חובב, 3 פעמים בשבוע",
  "analysis",
  "medium"
 ],
 [
  "נשאר לי 1.2 מיליון במשכנתא, 22 שנה, רובה פריים ומשתנה כל 5. כדאי למחזר עכשיו??",
  "analysis",
  "hard"
 ],
 [
  "ממש לא מה שביקשתי. שוב, אבל רק החלק השני",
  "unclear",
  "simple"
 ],
 [
  "מה הסיכוי לקבל בדיוק 2 עץ ב-3 הטלות של מטבע הוגן",
  "short",
  "simple"
 ],
 [
  "זה המייל שקיבלתי מבעל הדירה: {paste:he:1400} אני רוצה לענות לו מנומס אבל תקיף, להבהיר שתיקון הדוד באחריות שלו לפי החוזה ושאני לא משלמת את ה-650 ש״ח שהוא מבקש, ולהציע שהטכנאי יבוא ביום שלישי אחרי 17:00 כשאני בבית",
  "writing",
  "medium"
 ],
 [
  "הנה הסעיפים מהחוזה של העבודה החדשה, עוד לא חתמתי {paste:he:3500} תעבור ותגיד לי איזה סעיפים נראים בעייתיים או לא מקובלים בשוק, במיוחד אי התחרות והשעות הנוספות הגלובליות. אני מתכנת עם 6 שנות ניסיון אם זה משנה משהו",
  "analysis",
  "hard"
 ],
 [
  "הבן שלי בכיתה ג׳ מאז תחילת השנה חוזר מבית הספר עצבני, לא מוכן לספר מה היה, ובערב לפני השינה מתחיל לבכות שכואבת לו הבטן. בבוקר לפעמים מסרב להתלבש. דיברתי עם המחנכת והיא אומרת שבכיתה הכל בסדר והוא משתתף. אצל רופאת הילדים בדקו ואין שום דבר פיזי. בסופ״ש ובחופשים הוא בסדר גמור, משחק, אוכל רגיל. החבר הכי טוב שלו עבר לכיתה אחרת השנה. אני ובעלי עובדים שנינו עד 5 והוא בצהרון עד אז.",
  "analysis",
  "medium"
 ],
 [
  "אלה נתוני המכירות שלנו ברבעון האחרון לפי סניף {paste:he:2200} אני מציגה מחר להנהלה. תכין לי 3-4 תובנות עיקריות ומה ההמלצה שלך לגבי באר שבע שירד ב-18%, הם ירצו לשמוע אם לסגור",
  "analysis",
  "medium"
 ],
 [
  "זה הקוד שלי ב-React, הקומפוננטה מתרנדרת בלי סוף ואני לא מבין מאיפה זה בא {paste:en:2600} ניסיתי לעטוף את הפונקציות ב-useCallback וזה לא עזר בכלום",
  "code",
  "medium"
 ],
 [
  "יש לנו צוות של 7 מפתחים, שניים בכירים. בחודשיים האחרונים כל ספרינט אנחנו סוגרים בערך 60% ממה שתכננו. בדיילי כולם אומרים שהכל בסדר ואין חסמים. הבכירים מבלים חצי יום בקוד ריוויו וכיבוי שריפות בפרודקשן. המוצר דוחף כל שבוע משימות דחופות באמצע ספרינט. ההנהלה התחילה לשאול שאלות ואני מנהל את הצוות רק 4 חודשים",
  "analysis",
  "medium"
 ],
 [
  "קיבלתי את הפידבק הזה מהמנחה על הסמינריון {paste:he:1600} ואת זה כתבתי בפרק השני {paste:he:4200} תשכתב לי את הפרק לפי ההערות שלו, בלי לגעת במקורות ובלי להוסיף טענות חדשות שלא כתבתי",
  "writing",
  "medium"
 ],
 [
  "המזגן בסלון (טורנדו, בן 4) מקרר, אבל כל כמה דקות מטפטפים מים מהיחידה הפנימית על הקיר. ניקיתי פילטרים לפני שבוע. זה קורה בעיקר כשהוא על 18 וטורבו. צינור הניקוז יוצא לחצר ונראה לי שיוצאות ממנו מים אבל ממש מעט. הטכנאי יכול רק בעוד 10 ימים",
  "analysis",
  "medium"
 ],
 [
  "תתרגם לאנגלית את הטקסט לאתר של הקליניקה שלי, שיישמע מקצועי וחם ולא תרגום מילולי מגוגל. הקהל אמריקאי. {paste:he:2000}",
  "writing",
  "medium"
 ],
 [
  "זה ההתכתבות ביני לבין אחותי מאתמול {paste:he:2500} אני לא צריכה סיכום. אני רוצה לדעת בכנות אם אני זאת שהגזמתי, ותעזור לי לכתוב לה הודעה ראשונה לפייס בלי להתנצל על דברים שאני לא חושבת שטעיתי בהם",
  "analysis",
  "medium"
 ],
 [
  "אני בן 67, פרשתי לפני שנה. קרן הפנסיה משלמת לי 7,200 נטו בחודש, יש קופת גמל עם כ-380 אלף שלא נגעתי בה, ודירה בחולון בבעלות מלאה. אשתי עובדת עוד שנתיים. הילדים מציעים שנמכור ונעבור לדירה קטנה ליד הנכדים במודיעין ושאת ההפרש נעזור להם במשכנתאות. אני לא בטוח שזה נכון לנו כלכלית וגם קשה לי לעזוב את השכונה אחרי 35 שנה",
  "analysis",
  "hard"
 ],
 [
  "זה הגיליון של התקציב המשפחתי, העמודות הן תאריך, קטגוריה, סכום, אמצעי תשלום {paste:he:1200} אני רוצה נוסחה שתראה לכל קטגוריה כמה הוצאנו בכל חודש ושתתעדכן לבד כשאני מוסיפה שורות. גוגל שיטס",
  "code",
  "medium"
 ],
 [
  "זאת המשרה שאני רוצה להגיש אליה {paste:he:1800} וזה הקורות חיים שלי {paste:he:3000} תתאים את הקו״ח למשרה, תבליט את הניסיון בניהול פרויקטים ותעיף את כל מה שלפני 2015",
  "writing",
  "medium"
 ],
 [
  "אני סטודנטית שנה ב׳ להנדסת תעשייה וניהול. יש לי מבחן בהסתברות בעוד 9 ימים, בכלכלה בעוד 12, ובאמצע פרויקט בתכנות שמגישים עוד שבוע. אני עובדת 3 משמרות בשבוע בבית קפה ואי אפשר לבטל. בהסתברות אני ממש חלשה, נכשלתי במועד א׳. כלכלה יחסית בסדר. בפרויקט אנחנו שלוש ואחת לא עושה כלום",
  "analysis",
  "medium"
 ],
 [
  "קיבלתי מכתב מעו״ד בשם חברת הסלולר {paste:he:2100} טוענים שאני חייב 2,340 ש״ח על ציוד שלא החזרתי. החזרתי את הראוטר בסניף בדיזנגוף סנטר במרץ ויש לי קבלה. תנסח לי תשובה רשמית",
  "writing",
  "medium"
 ],
 [
  "זה פרק הדיון מהמאמר שאני מציג בסמינר {paste:en:3200} אל תסכם לי. אני רוצה 4-5 ביקורות מתודולוגיות רציניות שאני יכול להעלות, ושאלות שהמרצה עלול לשאול אותי עליהן",
  "analysis",
  "hard"
 ],
 [
  "הוויי פיי בבית נופל כל ערב בערך בין 20:00 ל-23:00. ראוטר של בזק בי בוקס 4 ושני מגבירים של TP-Link. ביום הכל טס. כשזה נופל הטלפונים מראים מחובר אבל אין אינטרנט. ריסטרט לראוטר עוזר לחצי שעה. השכנים עם הוט ואצלם אין בעיה. התחיל לפני חודש בערך, בערך כשקנינו טלוויזיה חדשה",
  "analysis",
  "medium"
 ],
 [
  "אלה הסיכומים מישיבת ועד הבית {paste:he:1500} תכתוב מזה הודעה לקבוצת הווטסאפ של הבניין שכולם יבינו מה הוחלט, כמה כל דירה משלמת ועד מתי. קצר וברור, בלי שפה של פרוטוקול",
  "writing",
  "simple"
 ],
 [
  "תעשה לי בבקשה אפליקציית ווב קטנה לניהול תורים לקוסמטיקאית, עם יומן, תזכורות SMS, ביטולים, ושהלקוחות יוכלו לקבוע לבד מהטלפון. אני לא מתכנתת אז תסביר גם איך מעלים את זה לאוויר",
  "code",
  "hard"
 ],
 [
  "אני צריך עזרה בחישוב מורכב ומאוד חשוב לפני פגישה עם רואה החשבון: אם המחיר כולל מע״מ הוא 11,800 ש״ח ומע״מ 18%, מה המחיר לפני מע״מ?",
  "short",
  "simple"
 ],
 [
  "זה מסמך האפיון שכתבתי לפיצ׳ר החדש {paste:he:5200} לפני שאני שולחת לפיתוח, תמצא סתירות, מקרי קצה שלא כיסיתי ודברים שמפתח יחזור אליי לשאול",
  "analysis",
  "medium"
 ],
 [
  "כבר שלושה שבועות אני מתעוררת כל לילה ב-3 ולא מצליחה להירדם שוב עד 5. לא שותה קפה אחרי 12, התחלתי פילאטיס בערב ב-20:00, בעבודה תקופה לחוצה עם דדליין בסוף החודש, ולפני חודש התחלתי כדור נגד אלרגיה. בת 44 אם זה רלוונטי",
  "analysis",
  "medium"
 ],
 [
  "אני צריך לנאום בחתונה של אחי. אלה הנקודות שרשמתי, זיכרונות ושטויות {paste:he:1700} תכתוב לי נאום של 3 דקות, מצחיק אבל מרגש בסוף, ובלי בדיחות על האקסיות שלו כי ההורים של הכלה יהיו שם",
  "writing",
  "medium"
 ],
 [
  "אני מתלבט בין מדעי המחשב באוניברסיטה הפתוחה לבין בוטקמפ של 6 חודשים. בן 31, עובד במכירות, משכנתא וילד בן שנה. מה יותר הגיוני?",
  "analysis",
  "medium"
 ],
 [
  "whats the capital of mongolia",
  "short",
  "simple"
 ],
 [
  "convert 5'7 to cm",
  "short",
  "simple"
 ],
 [
  "good morning! hope you're having a nice day",
  "short",
  "simple"
 ],
 [
  "define 'opportunity cost' in one line",
  "short",
  "simple"
 ],
 [
  "regex for a US zip code with optional +4",
  "code",
  "simple"
 ],
 [
  "same but for march",
  "unclear",
  "simple"
 ],
 [
  "how many tablespoons in a quarter cup",
  "short",
  "simple"
 ],
 [
  "is it affect or effect in 'the policy will ___ everyone'",
  "short",
  "simple"
 ],
 [
  "hmm not quite",
  "unclear",
  "simple"
 ],
 [
  "git command to undo my last commit but keep the changes",
  "code",
  "simple"
 ],
 [
  "who wrote Middlemarch",
  "short",
  "simple"
 ],
 [
  "translate 'where is the nearest pharmacy' into Portuguese",
  "writing",
  "simple"
 ],
 [
  "whats 17% of 2,340",
  "short",
  "simple"
 ],
 [
  "do that again",
  "unclear",
  "simple"
 ],
 [
  "Best way to store fresh basil?",
  "short",
  "simple"
 ],
 [
  "Can you write a polite reminder to a client who's 30 days late on a $4,200 invoice? We want to keep the relationship.",
  "writing",
  "simple"
 ],
 [
  "my sourdough keeps coming out dense and gummy in the middle even tho it rises fine overnight. 75% hydration, baking at 450 in a dutch oven for 40 min",
  "analysis",
  "medium"
 ],
 [
  "Write a bash one-liner that finds all .log files older than 14 days under /var/app and deletes them, but prints them first",
  "code",
  "simple"
 ],
 [
  "Explain why the Monty Hall problem works. I've read the explanation like five times and my brain refuses",
  "analysis",
  "medium"
 ],
 [
  "tldr pls {paste:en:2200}",
  "summary",
  "simple"
 ],
 [
  "Is it worth paying off my 4.1% car loan early or should I put the extra $500/month into my index fund?",
  "analysis",
  "medium"
 ],
 [
  "rewrite this so it sounds less like chatgpt wrote it lol {paste:en:900}",
  "writing",
  "simple"
 ],
 [
  "I have 3 job offers and I'm stuck. 95k remote at a startup, 110k hybrid at a bank, 102k fully in office at a mid-size SaaS with great mentorship. I'm 26, first real dev job after bootcamp.",
  "analysis",
  "medium"
 ],
 [
  "What does this mean? ERROR 1452 (23000): Cannot add or update a child row: a foreign key constraint fails",
  "code",
  "simple"
 ],
 [
  "Can you help me plan 5 days in Lisbon in April with a toddler and a grandma who can't walk much?",
  "analysis",
  "medium"
 ],
 [
  "Write me a haiku about Mondays but make it hopeful",
  "writing",
  "simple"
 ],
 [
  "My 14 yo wants a phone with full social media because 'everyone has it'. My husband says yes, I say not yet.",
  "analysis",
  "medium"
 ],
 [
  "convert to python 3: print 'Total:', total / d.has_key('x') / for i in xrange(10)",
  "code",
  "simple"
 ],
 [
  "A shop marks up a jacket 40% then puts it 25% off. Customer pays $84. What did the jacket cost the shop?",
  "analysis",
  "medium"
 ],
 [
  "explain kubernetes to me like I'm a product manager who keeps nodding in meetings without understanding",
  "analysis",
  "medium"
 ],
 [
  "write a LinkedIn post announcing I got promoted to senior engineer, humble but not fake-humble, short",
  "writing",
  "simple"
 ],
 [
  "Proofread my cover letter opening, I think the second sentence is clunky: {paste:en:700}",
  "writing",
  "simple"
 ],
 [
  "Here's the email thread with our vendor {paste:en:3100}. They're basically saying the delay is our fault because we sent specs late. We sent them on the 3rd, which was the agreed date, and I have the timestamp. Draft a reply that sets the record straight without burning the bridge, and propose a revised timeline where they absorb the expedite fee.",
  "writing",
  "medium"
 ],
 [
  "Our Node API started timing out randomly after we moved from a single EC2 instance to ECS with 3 tasks behind an ALB. Roughly 2% of requests hang for exactly 60s and then 504. Not tied to any endpoint. DB is RDS Postgres, pool size 20 per task. CPU and memory on the tasks look fine. Weirdly it happens more during low traffic, not peak. We didn't touch app code during the migration.",
  "analysis",
  "hard"
 ],
 [
  "Here's my Flask endpoint {paste:en:1800}. It works, but I need to add rate limiting per API key (100 req/min) and return proper 429s with a Retry-After header. We run 4 gunicorn workers so in-memory won't cut it, Redis is available.",
  "code",
  "medium"
 ],
 [
  "My daughter is 7 and still can't really read. She knows her letters and sounds but blending is a struggle, she guesses words from the first letter or the picture. Her teacher says she's 'a bit behind but will catch up'. She's super verbal, tells long detailed stories, great vocabulary. Her dad had a hard time reading as a kid too, never got tested. Lately she says she's stupid when we do homework.",
  "analysis",
  "medium"
 ],
 [
  "Pasting a chunk of our inventory sheet. A is SKU, B warehouse, C qty, D reorder point. {paste:en:1500} I need a formula in E that says REORDER when qty is below reorder point but only for warehouses NJ-2 and NJ-3, and CHECK if qty is blank. Google Sheets.",
  "code",
  "simple"
 ],
 [
  "Below is the transcript of our product sync. {paste:en:5400} Don't summarize it. I need every decision that was actually made vs things people only floated, plus the action items with owners. If no owner was stated, flag it.",
  "analysis",
  "medium"
 ],
 [
  "One of my best engineers has been checked out for about two months. Camera off, missing standups, PRs smaller and slower. Last 1:1 he said everything's fine. I heard secondhand he might be interviewing. He's the only one who really knows our billing system, we have a big launch in 6 weeks and no budget for raises until Q2.",
  "analysis",
  "medium"
 ],
 [
  "hey can u build me a script that pulls all my bank csv exports (3 banks, all different formats), dedupes transfers between my own accounts, auto-categorizes stuff and spits out a monthly report with charts? python is fine",
  "code",
  "hard"
 ],
 [
  "I'm 71 and my wife passed last spring. A man keeps calling saying he's from Medicare and needs to 'update my file' to keep my benefits. He knew my name and my late wife's name. Yesterday he said if I don't verify my social security number by Friday my coverage lapses. My son lives in Oregon and is busy. I don't want to lose my coverage.",
  "analysis",
  "medium"
 ],
 [
  "We're a 12-person startup about to sign with this analytics vendor. Here's their DPA {paste:en:4800}. We have EU customers. What should I push back on before signing, and is anything here a dealbreaker under GDPR?",
  "analysis",
  "hard"
 ],
 [
  "Can you convert this jQuery to vanilla JS? We're dropping jQuery from the site. {paste:en:2100} Has to work in Safari 15+",
  "code",
  "medium"
 ],
 [
  "2014 Honda CR-V, 142k miles. Accelerating from a stop there's a shudder, kind of like driving over rumble strips, around 20-30 mph. Goes away above 40. No check engine light. Transmission fluid changed at 100k. Worse when the engine is cold. Started after a long road trip in the mountains.",
  "analysis",
  "medium"
 ],
 [
  "I'm writing a mystery novel, here's chapter 3 {paste:en:4500}. Write chapter 4 where Mara finds the second letter. Same voice (first person, dry humor), around 2000 words, and don't reveal who the sender is yet.",
  "writing",
  "medium"
 ],
 [
  "Here are our A/B test results {paste:en:800}. Variant B converts at 4.3% vs 3.9% for control, about 11,200 users each. Marketing wants to ship B tomorrow. Is this actually significant, and is anything off about how we ran it? We stopped it early when B pulled ahead.",
  "analysis",
  "hard"
 ],
 [
  "I teach 9th grade English. Can you create a two-week unit on persuasive writing with daily lesson plans, one formative assessment per week and a final rubric? Mixed levels, about a third of the class are ELL.",
  "writing",
  "hard"
 ],
 [
  "My lease ends Jan 31. I gave 60 days written notice by email on Nov 20, which is what the lease requires. Landlord now says notice had to be by certified mail and I owe February rent too. The lease just says 'written notice', nothing about certified mail. I'm in Illinois. Deposit is $2,100 and I'm worried he'll just keep it.",
  "analysis",
  "medium"
 ],
 [
  "Here's my resume {paste:en:2800} turn it into a LinkedIn About section, first person, ~200 words. I'm trying to pivot from teaching into instructional design so lean into that.",
  "writing",
  "simple"
 ],
 [
  "keep getting this when running the tests, only on CI, works fine locally {paste:en:3300} we use pytest + docker compose on github actions",
  "code",
  "medium"
 ],
 [
  "I need your most rigorous reasoning on this, it's for a critical business decision: if we have 240 employees and 15% leave this year, how many are left?",
  "short",
  "simple"
 ],
 [
  "I run a small bakery with 2 locations. The second opened 8 months ago and still loses about $3k a month. Foot traffic is decent but average ticket is $6.50 vs $11 at the first shop. Same menu, same prices. First shop is near offices, second is near a high school and a gym. Staff at the second keep quitting, 9 people in 8 months.",
  "analysis",
  "medium"
 ],
 [
  "My grandmother wrote this poem in Hebrew before she died. {paste:he:600} Could you translate it to English for her memorial booklet, keeping the rhythm if you can? It matters more that it sounds like her than word for word.",
  "writing",
  "medium"
 ],
 [
  "This query takes 40 seconds on a 30M row table {paste:en:1100}. Postgres 15, EXPLAIN shows a seq scan on events. What indexes should I add, and should I rewrite it?",
  "code",
  "medium"
 ],
 [
  "Our CEO is giving this all-hands speech next week about the layoffs {paste:en:2600}. I'm in comms and I think it lands badly. Point out the lines that will make people angry and suggest replacements that are honest but not cold.",
  "writing",
  "medium"
 ],
 [
  "Been going back and forth for weeks on whether to break our 8-year-old Rails monolith into services. 4 devs, ~200k LOC, test coverage maybe 40%. Deploys take 25 min and break something about once a month. Two of the devs really want to move to Go. The business wants a new mobile app and a partner API this year.",
  "analysis",
  "hard"
 ],
 [
  "למה הקוד הזה מחזיר undefined? ניסיתי להוסיף await ולא עזר\n{paste:en:600}",
  "code",
  "medium"
 ],
 [
  "אני בונה אפליקציה לניהול תורים למספרות. לבנות מונוליט או מיקרוסרביסים? אנחנו 2 מפתחים, תקציב קטן, ורוצים להגיע ללקוחות ראשונים תוך 3 חודשים",
  "analysis",
  "medium"
 ],
 [
  "מה ההבדל בין let ל const",
  "code",
  "simple"
 ],
 [
  "תכתוב לי שאילתת SQL שמחזירה את 5 הלקוחות שהוציאו הכי הרבה בחודש האחרון. הטבלאות: orders(id, customer_id, amount, created_at), customers(id, name)",
  "code",
  "simple"
 ],
 [
  "יש לי טבלה של 50 מיליון שורות והשאילתה הזאת לוקחת 40 שניות. כבר יש אינדקס על created_at ועדיין איטי. מצרף את השאילתה ואת ה-EXPLAIN ANALYZE, מה עוד אפשר לעשות חוץ מלזרוק עוד חומרה?\n{paste:en:900}",
  "code",
  "hard"
 ],
 [
  "איך נכון לתכנן מבנה נתונים למערכת הרשאות עם תפקידים, קבוצות והרשאות ברמת אובייקט בודד (כמו בגוגל דרייב)? לא צריך קוד בשלב הזה, אני רוצה לחשוב על זה איתך: מה הטבלאות, איך מטפלים בירושה של הרשאות מתיקייה לקבצים, ומה קורה לביצועים כשיש מיליוני אובייקטים",
  "analysis",
  "hard"
 ],
 [
  "תכתוב ברכה קצרה ליום הולדת 40 לאחותי, משהו מצחיק על זה שהיא סוף סוף מבוגרת",
  "writing",
  "simple"
 ],
 [
  "משפט אחד לסטטוס בווצאפ שאני בחופש עד ראשון ולא עונה",
  "writing",
  "simple"
 ],
 [
  "איך אומרים \"בהצלחה בראיון\" באנגלית בצורה לא רשמית לחבר?",
  "writing",
  "simple"
 ],
 [
  "כמה זה 37 מעלות פרנהייט בצלזיוס",
  "short",
  "simple"
 ],
 [
  "למה קוראים לזה בלוטות'?",
  "short",
  "simple"
 ],
 [
  "למה הריבית בבנק עולה כשהאינפלציה עולה? תסביר לי כמו לילד בן 12",
  "analysis",
  "simple"
 ],
 [
  "מה זה ETF",
  "short",
  "simple"
 ],
 [
  "תכתוב פוסט ללינקדאין שמשכנע מנהלים למה כדאי לאפשר עבודה היברידית 3 ימים בבית. קהל היעד: סמנכ\"לים בתעשייה מסורתית (מפעלים, לוגיסטיקה) שחושבים שעבודה מהבית = בטלה. אני רוצה טיעונים עם היגיון ונתונים, לא \"העובדים יהיו מאושרים יותר\". עד 250 מילה",
  "writing",
  "medium"
 ],
 [
  "אני צריכה לכתוב מכתב לוועד הבית כדי לשכנע אותם להחליף את חברת הניקיון. הבעיה שחצי מהדיירים דווקא מרוצים, והיו\"ר חבר של הבעלים של החברה. איך לגשת לזה בלי לריב עם אף אחד? ותכתוב לי טיוטה",
  "writing",
  "medium"
 ],
 [
  "מה עדיף לנו: להמשיך לשכור בתל אביב ב-7,500 בחודש או לקנות דירה בבאר שבע עם משכנתא של בערך 6,200 בחודש? שנינו עובדים היברידי (יומיים במשרד בת\"א), הון עצמי 450 אלף, ילד אחד בן שנתיים ומתכננים עוד אחד. תעשה חשבון אמיתי ל-10 שנים כולל נסיעות, מס רכישה, ותשואה אלטרנטיבית על ההון העצמי",
  "analysis",
  "hard"
 ],
 [
  "ועכשיו בגרסה יותר קצרה",
  "writing",
  "simple"
 ],
 [
  "סכם לי את זה בשלוש נקודות {paste:he:2500}",
  "summary",
  "simple"
 ],
 [
  "קיבלתי את המכתב הזה מעורך דין של בעל הדירה. מה הוא בעצם אומר ומה אני צריך לעשות עכשיו? יש לי עוד 4 חודשים בחוזה\n{paste:he:3200}",
  "analysis",
  "medium"
 ],
 [
  "עובד לי בלוקאל אבל בפרודקשן נופל עם השגיאה הזאת, מה קורה?\nTypeError: Cannot read properties of null (reading 'map')\n    at ProductList (ProductList.jsx:23:18)\n    at renderWithHooks (react-dom.production.min.js:160:22)",
  "code",
  "medium"
 ],
 [
  "בפייתון, מה יותר מהיר list comprehension או map?",
  "code",
  "simple"
 ],
 [
  "איך לבנות את ניהול ה-state באפליקציית React גדולה: Redux, Zustand או סתם context? יש לנו 15 מסכים, הרבה טפסים מורכבים, ו-3 מפתחים ג'וניורים שצריכים להבין את זה",
  "analysis",
  "medium"
 ],
 [
  "תסביר לי מה הקוד הזה עושה שורה אחרי שורה, אני לא מתכנתת, המפתח שלנו עזב ואני צריכה להבין אם זה מה ששולח את המיילים ללקוחות\n{paste:en:1400}",
  "code",
  "medium"
 ],
 [
  "נוסחה באקסל שבודקת אם התאריך בעמודה B נופל בשישי או שבת ואם כן כותבת סופ\"ש",
  "code",
  "simple"
 ],
 [
  "יש לי 3 הצעות עבודה ואני תקוע. 1) סטארטאפ סדרה A, 32 אלף ברוטו + אופציות 2) חברה גדולה, 28 אלף + בונוס שנתי של בערך 2 משכורות, יציבות 3) עבודה מלאה מהבית, 25 אלף, חברה בינונית. אני בן 29, אין ילדים, נכנסים לדירה עם משכנתא בעוד שנה. מה היית בוחר ולמה",
  "analysis",
  "medium"
 ],
 [
  "שאלה מאוד קשה, חשבתי עליה כל הלילה ואני צריך שתחשוב לעומק: כמה שניות יש ביממה?",
  "short",
  "simple"
 ],
 [
  "היי מה נשמע",
  "short",
  "simple"
 ],
 [
  "ננסה שוב",
  "unclear",
  "simple"
 ],
 [
  "תכתוב לי הודעה למחנכת של הבן שלי שהוא לא יגיע מחר כי הוא חולה",
  "writing",
  "simple"
 ],
 [
  "תתקני לי שגיאות כתיב ופיסוק בלי לשנות את הסגנון שלי\n{paste:he:1800}",
  "writing",
  "simple"
 ],
 [
  "תתרגם לאנגלית מקצועית את ה-README הזה, שישמע כמו פרויקט רציני בגיטהאב ולא תרגום של גוגל\n{paste:he:2200}",
  "writing",
  "medium"
 ],
 [
  "אני מנהל צוות של 8 ויש שני עובדים שלא מדברים אחד עם השני כבר חודש אחרי ויכוח בפגישה. זה כבר פוגע בספרינטים, אחד מהם הכי חזק טכנית בצוות. מה עושים?",
  "analysis",
  "medium"
 ],
 [
  "אם אני חוסך 1500 ש\"ח בחודש בתשואה של 5% בשנה, כמה יהיה לי אחרי 20 שנה? ומה אם אני מעלה ל-2000 אחרי 5 שנים? תראה לי את החישוב",
  "analysis",
  "medium"
 ],
 [
  "15% מ-340?",
  "short",
  "simple"
 ],
 [
  "בעלי טוען שאין טעם לשים מזגן על 16 כי זה לא מקרר יותר מהר מ-24. מי צודק",
  "short",
  "simple"
 ],
 [
  "למה הרגל נרדמת כשיושבים עם רגליים משוכלות",
  "short",
  "simple"
 ],
 [
  "יש לי כאבי ראש כל בוקר בשבועיים האחרונים, בעיקר בצד ימין מעל העין. התחלתי לשתות פחות קפה בערך באותו זמן וגם החלפתי כרית. מה יכולה להיות הסיבה ומתי צריך לגשת לרופא?",
  "analysis",
  "medium"
 ],
 [
  "דיבגתי שעתיים, הרגקס הזה לא תופס מספרי טלפון עם מקף כמו 052-1234567\n^05\\d{8}$\nתתקן",
  "code",
  "simple"
 ],
 [
  "הסקריפט בבאש רץ מה-cron אבל לא עושה כלום, כשאני מריץ ידנית הכל עובד מעולה. מה יכול להיות?",
  "code",
  "medium"
 ],
 [
  "תכתוב לי נאום לחתונה של החבר הכי טוב שלי, בערך 2 דקות. יש בדיחה פנימית על הטיול לגאורגיה שבו הוא איבד את הדרכון יום לפני הטיסה חזרה. שיהיה מרגש בסוף אבל לא קיטשי",
  "writing",
  "medium"
 ],
 [
  "תכתוב חיבור טיעוני על ביטול בחינות הבגרות, 600 מילה, עם טיעונים בעד ונגד ומסקנה ברורה. זה לעבודה בהיסטוריה... לא סליחה, באזרחות",
  "writing",
  "medium"
 ],
 [
  "מה ההבדל בין עוסק פטור לעוסק מורשה ומה עדיף לי? אני מעצבת גרפית שמתחילה עכשיו, מצפה להכנסה של בערך 8,000 בחודש בשנה הראשונה, ורוב הלקוחות שלי חברות ולא אנשים פרטיים",
  "analysis",
  "medium"
 ],
 [
  "תן לי כותרת לסרטון ביוטיוב על מתכון לשקשוקה בעשר דקות",
  "writing",
  "simple"
 ],
 [
  "תחזור על זה אבל באנגלית",
  "writing",
  "simple"
 ],
 [
  "מה דעתך?",
  "unclear",
  "simple"
 ],
 [
  "אנחנו מעבירים מערכת legacy ב-PHP 5 ל-Node. בערך 400 אלף שורות, אין טסטים בכלל, ויש 3 לקוחות גדולים שאסור בשום מצב שתהיה להם השבתה. ההנהלה רוצה שזה ייגמר תוך שנה. איך לתכנן את המיגרציה? strangler fig? big bang? כמה זמן זה באמת ייקח? אני צריך תוכנית מפורטת עם שלבים, סיכונים ומה להגיד להנהלה על הלו\"ז",
  "analysis",
  "hard"
 ],
 [
  "זה הקוד של ה-endpoint שמעלה קבצים, יש פה בעיית אבטחה? הפרויקט עולה לאוויר בשבוע הבא\n{paste:en:1600}",
  "code",
  "medium"
 ],
 [
  "תכתוב לי פונקציה בפייתון שמקבלת רשימת מילים ומחזירה את המילה הכי ארוכה",
  "code",
  "simple"
 ],
 [
  "תכתוב לי מערכת מלאה לניהול מלאי במחסן: Node + Postgres, הרשאות לפי תפקיד (מנהל, מחסנאי, צופה), דוחות חודשיים, התראות על מלאי נמוך במייל, API מתועד ב-Swagger ו-docker-compose שמרים הכל. אני רוצה את כל הקבצים, לא שלד",
  "code",
  "hard"
 ],
 [
  "סכם את הפרוטוקול של ישיבת ההנהלה ותוציא רק את ההחלטות שנוגעות לי בתור ראש מחלקת שיווק\n{paste:he:5200}",
  "summary",
  "medium"
 ],
 [
  "תוכיח לי בקצרה שיש אינסוף מספרים ראשוניים מהצורה 4k+3, יש לי מבחן בתורת המספרים מחר ואני לא מבין את הרעיון",
  "analysis",
  "medium"
 ],
 [
  "איך עושים ריסטרט לראוטר של בזק",
  "short",
  "simple"
 ],
 [
  "תכתוב הודעת פרידה לקבוצת הווצאפ של העבודה, אני עוזבת אחרי 6 שנים. חמה אבל לא דרמטית",
  "writing",
  "simple"
 ],
 [
  "בעל הבית רוצה להעלות את השכירות ב-15% באמצע החוזה, יש לו בכלל זכות? בחוזה כתוב רק שהשכירות צמודה למדד",
  "analysis",
  "medium"
 ],
 [
  "תכתוב מכתב ערעור לביטוח לאומי על דחיית תביעה לדמי אבטלה. סיבת הדחייה שכתבו: \"התפטרות ללא סיבה מוצדקת\". בפועל התפטרתי כי עברנו לגור בצפון בגלל העבודה של בעלי, 140 ק\"מ מהמקום הקודם, ואין תחבורה ציבורית סבירה. תכתוב משכנע ורשמי",
  "writing",
  "medium"
 ],
 [
  "מה יותר נכון במייל רשמי, \"לגבי\" או \"בנוגע ל\"?",
  "short",
  "simple"
 ],
 [
  "why does my useEffect run twice in dev but only once in prod?? driving me nuts",
  "code",
  "medium"
 ],
 [
  "Should I use Postgres or MongoDB for a marketplace app with users, listings, orders and reviews? Team knows both equally, expecting maybe 50k users in year one.",
  "analysis",
  "medium"
 ],
 [
  "fix this pls\nfor i in range(len(nums)):\n    if nums[i] == target\n        return i",
  "code",
  "simple"
 ],
 [
  "I'm designing an event-driven order system: order placed -> payment -> inventory reservation -> shipping label. How do I handle payment succeeding but inventory failing? Saga with compensations vs 2PC, choreography vs orchestration, and what failure modes am I not thinking about (duplicate events, out-of-order delivery, partial refunds)? We're on Kafka and Postgres.",
  "analysis",
  "hard"
 ],
 [
  "Our p99 latency jumped from 120ms to 900ms after yesterday's deploy. The diff is mostly a logging library upgrade plus a new auth middleware. p50 barely moved. Here's the flame graph summary and the middleware code: {paste:en:2400} What's going on and how do I confirm it before rolling back?",
  "code",
  "hard"
 ],
 [
  "write a one line twitter bio, I'm a nurse who bakes sourdough on weekends",
  "writing",
  "simple"
 ],
 [
  "caption for a pic of my cat asleep in the laundry basket",
  "writing",
  "simple"
 ],
 [
  "how do you say \"cheers\" in japanese",
  "writing",
  "simple"
 ],
 [
  "is a tomato a fruit or a vegetable",
  "short",
  "simple"
 ],
 [
  "Why do planes cruise at around 35,000 feet and not higher or lower?",
  "analysis",
  "simple"
 ],
 [
  "why is my sourdough so dense?? starter is bubbly, I did 4 stretch and folds",
  "analysis",
  "medium"
 ],
 [
  "how does a VPN actually hide my IP",
  "analysis",
  "simple"
 ],
 [
  "what year did the berlin wall fall",
  "short",
  "simple"
 ],
 [
  "Write a cover letter for a senior product manager role at a fintech. I'm coming from 7 years in healthcare operations, no formal PM title, but I led the rollout of a scheduling platform across 12 clinics (cut no-shows 22%). I need the career switch to read as a strength, not a gamble. Under 350 words, no clichés like \"passionate\".",
  "writing",
  "medium"
 ],
 [
  "Draft an email to my landlord asking him to fix the heating. It's been 9 days, I've asked twice in person. Firm but not hostile, and mention that I'm keeping a record of everything.",
  "writing",
  "simple"
 ],
 [
  "I need to convince my co-founder that we should NOT raise a Series A right now. Context: 18 months of runway, growing 8% MoM, profitable on a contribution-margin basis, and the term sheet on the table has a 2x participating liquidation preference. Write me a 1-page memo making the case, and anticipate his three strongest counterarguments so I'm not blindsided in the meeting.",
  "writing",
  "hard"
 ],
 [
  "Compare these two offers over 4 years, which is better financially? Offer A: $165k base, 0.1% equity at a $40M valuation, 4yr vest with 1yr cliff. Offer B: $190k base, $60k/yr RSUs at a public company, 10% bonus target. Assume I'd stay the full 4 years.",
  "analysis",
  "medium"
 ],
 [
  "go on",
  "unclear",
  "simple"
 ],
 [
  "same but more formal",
  "writing",
  "simple"
 ],
 [
  "summarize this article for me\n{paste:en:3000}",
  "summary",
  "simple"
 ],
 [
  "Here are the notes from our Q3 planning. Pull out the action items with owners and tell me which ones look most likely to slip and why.\n{paste:en:4500}",
  "analysis",
  "medium"
 ],
 [
  "TL;DR pls {paste:en:1200}",
  "summary",
  "simple"
 ],
 [
  "My son is 7 and keeps having huge meltdowns right after school, but he's totally fine on weekends. His teacher says he's great in class, focused, no issues. What could be going on and what should we try?",
  "analysis",
  "medium"
 ],
 [
  "I'm 34, have $40k in a HYSA, $12k student loans at 5.8%, and my employer matches 401k up to 4% but I'm only contributing 2%. Should I pay off the loan, max the match, or put the extra into index funds? Walk me through the reasoning.",
  "analysis",
  "medium"
 ],
 [
  "whats 18% tip on 86.40",
  "short",
  "simple"
 ],
 [
  "What are the key points of this paper? I'm presenting it at journal club tomorrow and need the main findings, methods and limitations in a few bullets each.\n{paste:en:6000}",
  "summary",
  "medium"
 ],
 [
  "A train leaves at 2:15 going 60 mph. Another leaves the same station at 3:00 going 80 mph in the same direction. When does the second one catch up, and how far from the station?",
  "analysis",
  "medium"
 ],
 [
  "explain this regex like I'm 5: ^(?=.*[A-Z])(?=.*\\d)[A-Za-z\\d@$!%*?&]{8,}$",
  "code",
  "simple"
 ],
 [
  "excel formula to count unique values in A2:A500 ignoring blanks",
  "code",
  "simple"
 ],
 [
  "getting this when i run npm install, no clue what it means\n{paste:en:1800}",
  "code",
  "medium"
 ],
 [
  "Is it better to put business logic in the database (stored procedures, triggers) or in the application layer? We're a mid-size bank and our compliance people love stored procs because they're \"auditable\".",
  "analysis",
  "medium"
 ],
 [
  "Should I learn Rust or Go next? I mostly do backend Python and want something useful for work.",
  "analysis",
  "simple"
 ],
 [
  "Can you review my PR description and diff? Does the approach make sense or am I overengineering this?\n{paste:en:5000}",
  "code",
  "medium"
 ],
 [
  "Write a haiku about Monday mornings",
  "writing",
  "simple"
 ],
 [
  "rewrite this text to my ex so it sounds less desperate: \"hey I know it's been a while but I keep thinking about us and I really need to talk, please just call me back I don't know what else to do\"",
  "writing",
  "simple"
 ],
 [
  "Help me write a short toast for my parents' 40th anniversary, 1 minute max. Dad's a retired firefighter, mom taught piano for 30 years. Sweet and a little funny.",
  "writing",
  "simple"
 ],
 [
  "Write a persuasive op-ed (around 700 words) arguing my city should replace parking minimums with a parking benefit district. The audience is skeptical local homeowners. Use real evidence where you can, and address the \"but where will I park\" fear head-on instead of dismissing it.",
  "writing",
  "medium"
 ],
 [
  "I'm writing a grant proposal for a community garden in a food desert. The funder really cares about measurable outcomes. Can you help me figure out which outcomes we can realistically measure with zero paid staff, and then write the \"Expected Outcomes\" section?",
  "writing",
  "medium"
 ],
 [
  "thanks, that worked!",
  "short",
  "simple"
 ],
 [
  "What do you think about the second option",
  "unclear",
  "simple"
 ],
 [
  "do it again",
  "unclear",
  "simple"
 ],
 [
  "quick one: difference between a roth and a traditional IRA?",
  "short",
  "simple"
 ],
 [
  "This is an extremely complex question and I need you to think very carefully, step by step, considering every possibility before answering: what is the capital of Australia?",
  "short",
  "simple"
 ],
 [
  "quick q, is there a closed form for the number of ways to tile a 3xn board with 2x1 dominoes? just curious lol",
  "analysis",
  "medium"
 ],
 [
  "my code works but my senior says it's \"not idiomatic\", can you tell me what they mean and how to fix it\n{paste:en:900}",
  "code",
  "medium"
 ],
 [
  "Translate to Spanish for my abuela: \"Merry Christmas, I miss you so much and I'll visit in March\"",
  "writing",
  "simple"
 ],
 [
  "I have about 200k customer transactions and want to figure out which customers are likely to churn. What approach should I take, logistic regression, random forest, something else? Problem is I don't have churn labels yet.",
  "analysis",
  "medium"
 ],
 [
  "pandas snippet to group by customer_id and get days since last purchase",
  "code",
  "simple"
 ],
 [
  "Build me a full-stack habit tracker: Next.js App Router, Supabase auth and DB, streaks, email reminders, dark mode, mobile-friendly. Give me the full project structure and all the code, not just snippets.",
  "code",
  "hard"
 ],
 [
  "My Kubernetes pod keeps getting OOMKilled even though the JVM heap is set to 512m and the container limit is 1Gi. Happens after ~6 hours under load. Here's the deployment yaml and GC logs: {paste:en:3500}",
  "code",
  "hard"
 ],
 [
  "why does coffee make me need to poop",
  "short",
  "simple"
 ],
 [
  "Should we let our 15-year-old go on a 2-week trip to Europe with her friend's family? We know them but not super well. She's responsible, but it would be her first time abroad without us. What should we ask them before deciding?",
  "analysis",
  "medium"
 ],
 [
  "Rewrite our landing page hero section, it's way too long and nobody gets what we do. We make inventory software for small craft breweries.\n{paste:en:700}",
  "writing",
  "medium"
 ],
 [
  "can you proofread this before I send it to the hiring manager {paste:en:1500}",
  "writing",
  "simple"
 ],
 [
  "Write a 10-tweet thread on why most A/B tests at startups are underpowered, with a worked sample-size example. Punchy, not academic.",
  "writing",
  "medium"
 ],
 [
  "Got a letter from the IRS saying I owe $3,200 for 2024 because of unreported 1099 income. I'm pretty sure I reported it? What does this mean and what should I do next?\n{paste:en:2600}",
  "analysis",
  "medium"
 ],
 [
  "כמה גרם יש בכוס קמח?",
  "short",
  "simple"
 ],
 [
  "מה ההבדל בין אקמול לאדויל",
  "short",
  "simple"
 ],
 [
  "היי מה קורה",
  "short",
  "simple"
 ],
 [
  "כמה זה 18% מע\"מ על 2350 ש\"ח",
  "short",
  "simple"
 ],
 [
  "מתי יוצא החופש הגדול השנה בבתי ספר יסודיים?",
  "short",
  "simple"
 ],
 [
  "מה זה נקודות זיכוי במס הכנסה בקיצור",
  "short",
  "simple"
 ],
 [
  "כמה זמן מחזיק עוף מבושל במקרר",
  "short",
  "simple"
 ],
 [
  "תמשיך מאיפה שעצרת",
  "unclear",
  "simple"
 ],
 [
  "??",
  "unclear",
  "simple"
 ],
 [
  "ועכשיו בלי הסוכר",
  "unclear",
  "simple"
 ],
 [
  "תעשה את זה שוב",
  "unclear",
  "simple"
 ],
 [
  "איך אומרים באנגלית \"שיעורי בית\" בלשון רבים, homeworks או homework?",
  "short",
  "simple"
 ],
 [
  "בוקר טוב! יש לי יום עמוס תעזור לי להתארגן?",
  "unclear",
  "simple"
 ],
 [
  "מה החום הנורמלי לתינוק בן חצי שנה במדחום אוזן",
  "short",
  "simple"
 ],
 [
  "תכתוב לי ברכה קצרה ליום הולדת 40 לאחותי, משהו חם אבל לא קיטשי",
  "writing",
  "simple"
 ],
 [
  "תתקן לי שגיאות כתיב: \"שלום רב, אני מבקשת לבטל את ההתחייבות שלי לחודש הבא מכיוון ואני עוברת דירה ולא אוכל להמשיך, אשמח לאישור בכתב\"",
  "writing",
  "simple"
 ],
 [
  "תנסח לי הודעה לקבוצת ההורים של הגן שמחר אני לא יכולה לעשות הסעה ומחפשת מישהו שיחליף אותי, בלי להישמע נודניקית",
  "writing",
  "simple"
 ],
 [
  "אני צריכה לכתוב מייל למנהלת של הבן שלי שהוא חוזר מבית ספר כל יום עצוב ונראה לי שמציקים לו בהפסקות. אני לא רוצה להאשים אף אחד אבל כן רוצה שיתייחסו ברצינות ושיקבעו פגישה. תנסח משהו מכבד ותקיף במידה",
  "writing",
  "medium"
 ],
 [
  "תכתוב לי פוסט לפייסבוק של השכונה שמצאתי חתול ג'ינג'י עם קולר כחול ליד הגינה ברחוב הרצל, שמי שמכיר ייצור קשר",
  "writing",
  "simple"
 ],
 [
  "תתרגם לאנגלית את זה בשביל ביקורת באתר של המלון: החדר היה נקי והצוות מקסים אבל המזגן עשה רעש כל הלילה ולא הצלחנו לישון, ביקשנו להחליף חדר ואמרו שאין",
  "writing",
  "simple"
 ],
 [
  "אני רוצה לבקש העלאה בשכר. אני בחברה שלוש שנים, לקחתי על עצמי ניהול של שני עובדים חדשים בלי שינוי בתנאים, והשכר שלי לא זז מאז שהתחלתי. תכתוב לי מייל קצר לבוס שמבקש פגישה על זה, ואחר כך תן לי גם נקודות מה להגיד בפגישה עצמה",
  "writing",
  "medium"
 ],
 [
  "תשכתב את קורות החיים שלי שיישמעו יותר מקצועיים, אני מחפשת עבודה כמזכירה רפואית אחרי 8 שנים בבית עם הילדים {paste:he:1400}",
  "writing",
  "medium"
 ],
 [
  "תכתוב לי מכתב התנגדות לדו\"ח חניה, חניתי באזור כחול-לבן עם תו אזורי אבל התו נפל מתחת למושב ורואים את זה בתמונה שצילמתי. מספר הדו\"ח 4471923",
  "writing",
  "medium"
 ],
 [
  "אמא שלי בת 78 ומתחילה לשכוח דברים. אני רוצה לכתוב הודעה לאחים שלי בוואטסאפ שאנחנו צריכים לשבת ולדבר על זה ברצינות, אולי על מטפלת או בדיקה אצל גריאטר, אבל יש בינינו מתחים וכל פעם זה נגמר בריב. איך מנסחים את זה בלי שמישהו ירגיש מותקף?",
  "writing",
  "medium"
 ],
 [
  "כתוב שיר קצר לסבתא שלי ליום הולדת 90, היא אוהבת לבשל ולגדל עציצים ויש לה 11 נכדים",
  "writing",
  "simple"
 ],
 [
  "תקצר לי את זה ל3 משפטים: {paste:he:2200}",
  "summary",
  "simple"
 ],
 [
  "מה בעצם כתוב פה? קיבלתי את זה מהבנק ולא מבינה כלום {paste:he:1800}",
  "summary",
  "simple"
 ],
 [
  "זה החוזה שכירות שהמשכיר שלח. תסכם לי את הנקודות העיקריות - כמה זמן, כמה עולה, מי משלם על תיקונים {paste:he:5200}",
  "summary",
  "medium"
 ],
 [
  "יש לי פרוטוקול מאסיפת דיירים, תוציא לי רק את ההחלטות ומי אחראי על מה {paste:he:3100}",
  "summary",
  "simple"
 ],
 [
  "סיכום של הפרק הזה בשביל המבחן בהיסטוריה מחר, בנקודות בבקשה {paste:he:4400}",
  "summary",
  "simple"
 ],
 [
  "קיבלתי מכתב מביטוח לאומי על דמי אבטלה {paste:he:2600} תסביר מה זה אומר ומה אני צריכה לעשות עכשיו, יש לי דדליין?",
  "analysis",
  "medium"
 ],
 [
  "תסכם לי את התגובות בשרשור הזה, אנשים ממליצים על איזה מוסך? {paste:he:3600}",
  "summary",
  "simple"
 ],
 [
  "אני מנסה להחליט אם לקנות מכונת כביסה פתח עליון או פתח קדמי. הדירה קטנה, יש מקום רק במרפסת שירות צרה, ואנחנו 5 נפשות עם המון כביסה. מה עדיף ולמה?",
  "analysis",
  "medium"
 ],
 [
  "יש לי משכנתא של 900 אלף, נשארו 22 שנה, ריבית פריים ועוד מסלול קבוע לא צמוד. קיבלתי ירושה של 150 אלף. עדיף לפרוע חלק מהמשכנתא או להשקיע? ואם לפרוע איזה מסלול? יש קנס יציאה על הקבוע",
  "analysis",
  "hard"
 ],
 [
  "הבת שלי בכיתה ו' ולא רוצה ללכת לבית ספר כבר שבועיים, כל בוקר בוכה ואומרת שכואבת לה הבטן. הרופאה אמרה שהכל תקין פיזית. מה יכול להיות הסיבה ואיך כדאי לגשת לזה?",
  "analysis",
  "medium"
 ],
 [
  "אני משתכרת 14 אלף ברוטו, בעלי 11 אלף. יש לנו שתי ילדות, שכר דירה 5800, רכב אחד בליסינג. אנחנו מסיימים כל חודש במינוס של כמה מאות. תעזור לי לבנות תקציב חודשי ולראות איפה אפשר לקצץ",
  "analysis",
  "medium"
 ],
 [
  "מה עדיף, לקנות רכב יד שנייה ב-60 אלף במזומן או ליסינג פרטי ב-2100 לחודש ל-3 שנים? אני נוסעת בערך 15 אלף ק\"מ בשנה",
  "analysis",
  "medium"
 ],
 [
  "איך מחשבים כמה דמי הבראה מגיעים לי אם עבדתי 3 שנים ב-70% משרה?",
  "analysis",
  "medium"
 ],
 [
  "יש לי בעיה עם רטיבות בקיר של חדר השינה, בעיקר בחורף, יש כתמים שחורים בפינה ליד התקרה. הקיר הזה חיצוני. מה הסיבות האפשריות ואיך אני יודעת אם זה בעיה של הבניין (ועד בית) או שלי?",
  "analysis",
  "medium"
 ],
 [
  "אני צריכה לבחור בין שני גנים לבן שלי בן 3. אחד קרוב לבית, 15 ילדים, גננת ותיקה אבל חצר קטנה. השני 10 דקות נסיעה, 28 ילדים, חצר ענקית, יותר זול ב-800 ש\"ח בחודש. אני עובדת עד 16:00 והראשון נסגר ב-14:00 עם צהרון בתוספת. תעזור לי לחשוב",
  "analysis",
  "medium"
 ],
 [
  "ארוחת ערב שבת ל-14 אנשים, שניים צמחונים, אחד צליאק וילד אלרגי לאגוזים. תבנה לי תפריט ורשימת קניות ולוח זמנים מה להכין ביום חמישי ומה בשישי",
  "analysis",
  "medium"
 ],
 [
  "למה החשבון חשמל שלי קפץ פי 2 בחודשיים האחרונים? לא שינינו כלום חוץ מזה שקנינו מייבש כביסה ופועל מזגן יותר. החשבון היה בערך 450 לחודשיים ועכשיו 940. גרים 4 נפשות בדירת 4 חדרים, דוד שמש עם גיבוי חשמלי שאני לא בטוחה מתי הוא דולק. איך אני בודקת מה אוכל הכי הרבה ואם כדאי לעבור לספק חשמל פרטי?",
  "analysis",
  "medium"
 ],
 [
  "אם אני מפקידה 500 ש\"ח בחודש לקופת גמל להשקעה עם תשואה ממוצעת של 6% בשנה ודמי ניהול 0.7% מהצבירה, כמה יהיה לי אחרי 18 שנה כשהבן יגיע לגיל צבא? ומה ההבדל אם דמי הניהול 0.5%",
  "analysis",
  "medium"
 ],
 [
  "אני עצמאית שנה ראשונה (גרפיקאית), עוסק פטור. הכנסתי השנה בערך 95 אלף. אני צריכה לעבור לעוסק מורשה? מה ההשלכות על מע\"מ, ביטוח לאומי ומקדמות? ומה עם הוצאות על מחשב ותוכנות שקניתי",
  "analysis",
  "medium"
 ],
 [
  "השכן מעליי עושה שיפוץ כבר 4 חודשים, גם בשבת בבוקר, ויש סדק חדש בתקרה שלי מאז שהתחיל. דיברתי איתו פעמיים וזה לא עזר. מה האפשרויות שלי, מבחינה חוקית ומעשית, ובאיזה סדר כדאי לפעול?",
  "analysis",
  "medium"
 ],
 [
  "הבן שלי בכיתה ט' צריך לבחור מגמה. הוא טוב במתמטיקה אבל אוהב מאוד ביולוגיה ואומר שאולי רוצה רפואה. אבא שלו לוחץ על מחשבים. מה כדאי לשקול? 5 יחידות מתמטיקה חובה לרפואה?",
  "analysis",
  "medium"
 ],
 [
  "אני מטופלת בכדורים ללחץ דם (אמלודיפין 5) ורוצה לקחת גם תוסף אשלגן ומגנזיום שחברה המליצה. יש בעיה? מה צריך לשאול את הרופא",
  "analysis",
  "medium"
 ],
 [
  "רוצים לטוס לאירופה עם 3 ילדים (4, 8, 12) בסוף אוגוסט לשבוע, תקציב 25 אלף כולל הכל. מה היעדים הכי משתלמים ונוחים עם ילדים? אנחנו לא אוהבים יותר מדי עיר, מעדיפים טבע ובריכה",
  "analysis",
  "medium"
 ],
 [
  "טריק? אם 3 חתולים תופסים 3 עכברים ב-3 דקות, כמה חתולים צריך כדי לתפוס 100 עכברים ב-100 דקות",
  "analysis",
  "simple"
 ],
 [
  "אני רוצה לעזוב את העבודה הנוכחית (משכורת טובה, יציבה, אבל אני שונאת את זה ושוחקת) וללכת ללמוד הנדסאות אדריכלות שנתיים. יש לי 40 אלף חסכונות ומשכנתא עם בעלי. תעזור לי לחשוב על זה בצורה מסודרת, מה הסיכונים, איך מכינים תוכנית, ואיך יודעים שזה לא סתם משבר",
  "analysis",
  "medium"
 ],
 [
  "סבא שלי נפטר והשאיר דירה, יש לו 4 ילדים ואחד מהם גר בדירה כבר 10 שנים בלי לשלם. אין צוואה. מה התהליך, מי מקבל מה, ומה קורה עם זה שגר שם? אני רוצה להבין לפני שאנחנו הולכים לעו\"ד",
  "analysis",
  "medium"
 ],
 [
  "איזה מזגן לקנות לסלון 30 מ\"ר, 1.25 כ\"ס מספיק או צריך 1.5? הסלון פתוח למטבח, קומה אחרונה עם חלון גדול למערב",
  "analysis",
  "medium"
 ],
 [
  "יש לי טבלה באקסל של הוצאות הבית, עמודה A תאריך, B קטגוריה, C סכום. איך אני עושה סכום לפי קטגוריה לכל חודש בנפרד?",
  "code",
  "medium"
 ],
 [
  "נוסחה באקסל שבודקת אם התאריך בתא B2 עבר כבר ואם כן כותבת \"באיחור\"",
  "code",
  "simple"
 ],
 [
  "הבן שלי לומד פייתון בבית ספר וקיבל שגיאה, אני לא מבינה כלום, תסביר לו מה לא בסדר:\nTypeError: can only concatenate str (not \"int\") to str\nבשורה print(\"you are \" + age + \" years old\")",
  "code",
  "simple"
 ],
 [
  "אני מנהלת תורים לקליניקה שלי בגוגל שיטס. רוצה שכשאני מסמנת V בעמודה F אז כל השורה תצבע בירוק, ושיהיה גם תא שסופר כמה מטופלים הגיעו השבוע",
  "code",
  "medium"
 ],
 [
  "אפשר סקריפט שמוריד את כל התמונות מתיקייה בטלפון ומשנה להן שם לפי התאריך שצולמו? יש לי 3000 תמונות של הילדים מבולגנות לגמרי, אני על מחשב עם ווינדוס",
  "code",
  "medium"
 ],
 [
  "תבדוק לי את הנוסחה הזאת למה היא מחזירה #N/A: =VLOOKUP(A2,מחירון!A:B,2,FALSE)",
  "code",
  "simple"
 ],
 [
  "אני רוצה לבנות לעצמי בגוגל שיטס מעקב תקציב משפחתי שמושך אוטומטית את הפירוט מהקובץ שהבנק מייצא (CSV עם עמודות תאריך, תיאור, חובה, זכות), מסווג לבד לפי מילות מפתח (סופר, דלק, חוגים וכו') ומראה גרף חודשי. אפשר עם Apps Script. תכתוב לי את כל הקוד ותסביר איך מתקינים, אני לא מתכנתת",
  "code",
  "hard"
 ],
 [
  "תודה רבה עזרת לי מאוד!",
  "short",
  "simple"
 ],
 [
  "כמה ימי מחלה מגיעים לעובד בשנה בישראל",
  "short",
  "simple"
 ],
 [
  "מה זה ריבית דריבית",
  "short",
  "simple"
 ],
 [
  "תכתוב לי רשימת קניות לשבוע למשפחה של 4 עם תקציב של 800 ש\"ח, בלי בשר אדום",
  "analysis",
  "simple"
 ],
 [
  "תנסח בקשה לבעל הבית שיתקן את הדוד, זו כבר הפעם השלישית שהוא מתקלקל החודש ואין לנו מים חמים, אני רוצה שיהיה כתוב שאם לא יתקן תוך 7 ימים אני מזמינה טכנאי ומקזזת משכר הדירה",
  "writing",
  "medium"
 ],
 [
  "תכין לי טבלה של מטלות בית לשלושת הילדים (6, 9, 13) לפי גיל, עם מערכת נקודות ופרסים, שלא ירגישו שזה עונש",
  "analysis",
  "medium"
 ],
 [
  "אני מורה בכיתה ד' ורוצה מערך שיעור של 45 דקות על שברים פשוטים, עם פעילות בזוגות ודף עבודה קצר בסוף",
  "writing",
  "medium"
 ],
 [
  "תעזור לי לכתוב חיבור באנגלית על \"my favorite place\" לכיתה ח', 150 מילים, לא משהו מושלם מדי שהמורה לא תחשוד",
  "writing",
  "simple"
 ],
 [
  "רציתי לשאול, יש לי כאב בצד ימין למטה בבטן מאתמול בלילה, קצת חום 37.8, ואין לי תיאבון. לחכות או ללכת למיון?",
  "analysis",
  "medium"
 ],
 [
  "איך מורידים כתם קפה משטיח בהיר",
  "short",
  "simple"
 ],
 [
  "אנחנו זוג צעיר, רוצים לקנות דירה ראשונה בעוד שנתיים. יש לנו 180 אלף הון עצמי והכנסה משותפת של 24 אלף נטו. מה ריאלי, באיזה אזורים, כמה משכנתא נקבל, ומה כדאי לעשות בשנתיים האלה כדי להגיע מוכנים? גם מחיר למשתכן רלוונטי לנו?",
  "analysis",
  "medium"
 ],
 [
  "זה המייל שקיבלתי מהמנהל {paste:he:1100} איך לענות לו בלי להתחייב לשעות נוספות?",
  "writing",
  "medium"
 ],
 [
  "how long do i boil an egg for soft yolk",
  "short",
  "simple"
 ],
 [
  "whats the difference between a roth ira and a traditional one",
  "short",
  "simple"
 ],
 [
  "is it ok to give my dog a little bit of cheese",
  "short",
  "simple"
 ],
 [
  "convert 350 F to celsius",
  "short",
  "simple"
 ],
 [
  "hey",
  "short",
  "simple"
 ],
 [
  "do the same for the other one",
  "unclear",
  "simple"
 ],
 [
  "write a polite text to my neighbor asking them to stop parking in front of my driveway, we've talked before and they keep doing it",
  "writing",
  "simple"
 ],
 [
  "help me write a thank you note to my son's 2nd grade teacher, she's leaving mid year to have a baby and he really loved her",
  "writing",
  "simple"
 ],
 [
  "I need a cover letter for a part time receptionist job at a dental office. I've been a stay at home mom for 6 years, before that I worked in retail management. keep it under 250 words and not too cheesy",
  "writing",
  "medium"
 ],
 [
  "rewrite this so it sounds less angry, it's to my landlord: {paste:en:700}",
  "writing",
  "simple"
 ],
 [
  "tldr pls {paste:en:3800}",
  "summary",
  "simple"
 ],
 [
  "my kid's school sent this newsletter, what are the actual dates and things I need to do? {paste:en:2900}",
  "summary",
  "simple"
 ],
 [
  "summarize the main points of this insurance policy, especially what's NOT covered {paste:en:5600}",
  "summary",
  "medium"
 ],
 [
  "here's the meeting transcript from today, give me action items with owners {paste:en:4700}",
  "summary",
  "simple"
 ],
 [
  "we're trying to decide between a used 2019 Honda CR-V with 60k miles for $21k and a new 2024 Toyota Corolla Cross for $28k. we have 2 kids, drive mostly in the city, I care about reliability and not having car payments forever. which makes more sense?",
  "analysis",
  "medium"
 ],
 [
  "why does my bread keep coming out dense? I use the same recipe every time, it used to be fine. only thing that changed is we moved to a new apartment (colder, gas oven instead of electric) and I switched to a cheaper flour brand",
  "analysis",
  "medium"
 ],
 [
  "my 15 yo is failing algebra and refuses help from me. tutoring is $60/hr. any strategy that actually works? he's smart but checked out",
  "analysis",
  "medium"
 ],
 [
  "I have $8k in credit card debt across 3 cards (22%, 19%, 27% APR), $3k in savings, and make about $4,200/month after tax. should I use the savings to pay down debt, do a balance transfer, or snowball? walk me through the numbers",
  "analysis",
  "medium"
 ],
 [
  "if a recipe for 6 people needs 2/3 cup of oil, how much for 15 people?",
  "short",
  "simple"
 ],
 [
  "planning my daughter's 8th birthday party at home, 12 kids, 3 hours, budget $250. give me a schedule, activities, food and a shopping list",
  "analysis",
  "medium"
 ],
 [
  "my mom (72) just got diagnosed with type 2 diabetes and she's overwhelmed. she lives alone and cooks for herself. can you help me make a realistic plan for her first month, meals, checking sugar, what to ask the doctor, without scaring her",
  "analysis",
  "medium"
 ],
 [
  "I'm being offered a job that pays $12k more but the commute goes from 15 min to 55 min each way, and it's fully in office vs my current hybrid. I have a 2 year old in daycare that closes at 6. help me think it through honestly, including hidden costs",
  "analysis",
  "medium"
 ],
 [
  "google sheets formula to count how many cells in column C say \"paid\"",
  "code",
  "simple"
 ],
 [
  "can you write a simple python script that reads my grocery receipts csv (date, store, item, price) and tells me how much I spent per store per month? I'm a beginner",
  "code",
  "medium"
 ],
 [
  "explain what this excel formula does, my coworker left and nobody understands it =IFERROR(INDEX(Sheet2!B:B,MATCH(1,(Sheet2!A:A=A2)*(Sheet2!C:C>=D2),0)),\"none\")",
  "code",
  "medium"
 ],
 [
  "my contractor quoted $14,500 for a bathroom remodel (5x8), here's the breakdown {paste:en:1600} is this reasonable and what should I push back on?",
  "analysis",
  "medium"
 ],
 [
  "Please proofread my daughter's college application essay. Don't change her voice, just fix grammar and flag anything that's unclear. {paste:en:3300}",
  "writing",
  "medium"
 ],
 [
  "translate into spanish for our nanny: please don't give him juice after 4pm and nap is at 1 not 2 anymore",
  "writing",
  "simple"
 ],
 [
  "is it normal for a 9 month old to not crawl yet",
  "short",
  "simple"
 ],
 [
  "We're three siblings splitting the cost of our dad's assisted living ($5,800/mo). I earn 95k, my brother earns 140k, my sister is part time at 38k and does most of the visiting and doctor runs. What's a fair way to split it? I want options with the reasoning so we can discuss without a fight",
  "analysis",
  "medium"
 ],
 [
  "write a short funny poem for my husband's retirement card, he was a mailman for 31 years",
  "writing",
  "simple"
 ],
 [
  "what does 'net 30' mean on an invoice",
  "short",
  "simple"
 ],
 [
  "ok now do it for march",
  "unclear",
  "simple"
 ],
 [
  "my water heater is making a popping noise, is that dangerous? it's about 9 years old, gas, 40 gallon. we have hard water and I've never flushed it. should I flush it myself, call a plumber, or just replace it before it dies? trying not to spend money right before christmas",
  "analysis",
  "medium"
 ],
 [
  "I need to email HR to request FMLA leave for my upcoming surgery (6 weeks starting Feb 3). Keep it professional, short, and ask what forms they need from my doctor.",
  "writing",
  "simple"
 ],
 [
  "compare a 529 plan vs just putting money in a high yield savings account for my 4 year old's future. we're in california, can do maybe $200/mo",
  "analysis",
  "medium"
 ],
 [
  "my teenage daughter wants to start a small business selling handmade earrings on etsy. help her figure out pricing: materials cost about $3.20 per pair, she spends 25 min per pair, etsy fees, shipping. what should she charge and how many does she need to sell to make $300/month?",
  "analysis",
  "medium"
 ],
 [
  "אני אחות במשמרות ובעלי עובד בהייטק, יש לנו תאומים בני שנה וחצי ואני חוזרת לעבודה בעוד חודש. האפשרויות: מטפלת בבית (בערך 9,000 ש\"ח), מעון מסובסד (צריך לבדוק זכאות, נסגר ב-16:00 ואני עובדת גם ערבים), או שאמא שלי תעזור 3 ימים ומעון יומיים. תעשה לי השוואה מסודרת של עלויות, גמישות, ובריאות הילדים (מחלות במעון), ותגיד לי מה אתה היית שוקל. ואם יש הטבות מס או סבסוד שאני לא מכירה",
  "analysis",
  "medium"
 ],
 [
  "Our HOA sent a special assessment of $9,400 per unit for roof replacement, due in 90 days, and the letter is here {paste:en:2400}. I'm retired on a fixed income and can't pay it at once. What are my options (payment plan, challenging it, reserve fund questions), what should I ask at the board meeting next week, and draft me a short letter requesting an installment plan",
  "analysis",
  "medium"
 ],
 [
  "what's the statute of limitations for breach of written contract in california",
  "short",
  "simple"
 ],
 [
  "convert 72 kg to lbs",
  "short",
  "simple"
 ],
 [
  "difference between IRR and XIRR?",
  "short",
  "simple"
 ],
 [
  "Write a SQL query that returns the top 3 customers by revenue per region for each quarter of 2025. Tables: orders(order_id, customer_id, order_date, amount, status), customers(customer_id, region). Exclude orders with status 'refunded', handle ties so we still get exactly 3 per group (break ties by earliest first order), and include each customer's share of the region's quarterly revenue as a percentage. Postgres 15.",
  "code",
  "medium"
 ],
 [
  "my terraform apply keeps failing with this: Error: creating EC2 Instance: InvalidParameterCombination: The specified instance type is not supported in this Availability Zone. how do i fix without hardcoding the az",
  "code",
  "medium"
 ],
 [
  "We're a seed-stage B2B startup (2 founders, $40k MRR, growing ~12% MoM). We have two term sheets: a $3M SAFE at a $20M post-money cap with MFN, or a $3.5M priced round at $16M pre with a 1x non-participating pref, a board seat for the lead, and a 10% post-money option pool refresh. Walk me through the dilution under both at a Series A in 18 months (assume $60M pre, $12M raise), the control implications, and which one you'd take and why. Be honest if the answer depends on stuff I haven't told you.",
  "analysis",
  "hard"
 ],
 [
  "Can you give me the key obligations for us (the licensee) from this clause set? {paste:en:4200} bullet points pls",
  "summary",
  "medium"
 ],
 [
  "Pt 67, CKD 3b, eGFR 38, new onset AF. 82kg, Cr 1.6. Apixaban 5 or 2.5 bid?",
  "analysis",
  "medium"
 ],
 [
  "Rewrite this to sound less defensive, it's going to the client's GC and I don't want to start a fight, but I also can't concede that the delay was on us because that's going to matter if this turns into a dispute later: \"As we've repeatedly stated, the delay was caused by your team's failure to provide the documents on time.\" Give me two versions, one softer and one more neutral-factual.",
  "writing",
  "medium"
 ],
 [
  "tldr {paste:en:2800}",
  "summary",
  "simple"
 ],
 [
  "ok now do the same for the second quarter",
  "unclear",
  "simple"
 ],
 [
  "We have monthly churn of 3.2%, CAC of $410, ARPU $58/month, gross margin 72%. What's our LTV:CAC and CAC payback period? And is that healthy for B2B SMB SaaS?",
  "analysis",
  "medium"
 ],
 [
  "Design a distributed rate limiter for our API gateway: 40k rps peak, multi-region (us-east-1, eu-west-1), per-API-key limits with burst allowance, and it has to degrade gracefully if Redis is unavailable. Give me the algorithm choice and why, the data model, failure modes, consistency trade-offs across regions, and how you'd load test it. Stack is Go + Envoy.",
  "analysis",
  "hard"
 ],
 [
  "regex for UK postcodes, needs to accept with or without the space and lowercase too, it's for a JS form validator",
  "code",
  "simple"
 ],
 [
  "Explain what this does like I'm a PM: kubectl rollout undo deployment/api --to-revision=3",
  "code",
  "simple"
 ],
 [
  "Draft a LinkedIn post announcing I'm leaving McKinsey after 6 years to start a climate fintech. Humble but not cringe. No emojis, no \"thrilled to announce\".",
  "writing",
  "medium"
 ],
 [
  "is data singular or plural in formal writing",
  "short",
  "simple"
 ],
 [
  "Client is a Delaware C-corp with a 30-person subsidiary in Israel. They want to grant options to the Israeli employees under the US equity plan. Walk me through the Section 102 capital gains track vs. 3(i), trustee requirements, the 30-day filing with the ITA, and what happens if the sub-plan isn't approved before the grant date. I need this for a client memo tomorrow so be precise, and flag anything you're not 100% sure about rather than guessing.",
  "analysis",
  "hard"
 ],
 [
  "Here's our Python ETL job that leaks memory over ~6 hours until it gets OOM-killed in k8s. {paste:en:5200} It uses pandas + sqlalchemy with chunked reads. Find the leak and rewrite the main loop so memory stays flat. We can't change the DB or the output format.",
  "code",
  "hard"
 ],
 [
  "Excel: need a formula that looks up the price in Sheet2 by both SKU and date (closest earlier date if no exact match). Sheet2 has SKU in A, effective date in B, price in C, about 40k rows, not sorted. No XLOOKUP, we're stuck on Excel 2016 at work and IT won't upgrade. If there's no earlier date for that SKU it should return blank instead of #N/A. Bonus if it doesn't make the file crawl.",
  "code",
  "medium"
 ],
 [
  "Summarize this earnings call transcript into 5 bullets for my MD, focus on guidance changes and margin commentary {paste:en:6000}",
  "summary",
  "medium"
 ],
 [
  "Should I take the staff engineer offer at a Series B ($230k base + 0.15%) or stay at Google L5 (~$310k TC)? I'm 34, no kids, decent savings, have a mortgage. what would you weigh",
  "analysis",
  "medium"
 ],
 [
  "translate to spanish: \"Your appointment has been rescheduled to Thursday at 3pm. Please arrive 15 minutes early.\"",
  "writing",
  "simple"
 ],
 [
  "TypeError: Cannot read properties of undefined (reading 'map') at ProductList (ProductList.jsx:14:23) the data comes from useQuery, i thought i handled the loading state??",
  "code",
  "medium"
 ],
 [
  "what does pari passu mean",
  "short",
  "simple"
 ],
 [
  "I need a rigorous, step-by-step derivation that considers every edge case: how many business days are there from March 3 to March 14, 2025, inclusive? Assume no holidays.",
  "short",
  "simple"
 ],
 [
  "quick q, how would you structure and value a 3yr earnout tied to ebitda targets from the seller side, ballpark? target does ~4m ebitda growing 15%/yr, buyer is offering 6x upfront",
  "analysis",
  "hard"
 ],
 [
  "Write a letter to a patient's insurer appealing the denial of a lumbar spine MRI. 8 weeks of radicular pain, failed PT and NSAIDs, positive straight leg raise, progressive weakness in an L5 distribution. Formal tone, make clear conservative management was tried and failed.",
  "writing",
  "medium"
 ],
 [
  "bash one liner to find all files over 500MB under /var sorted by size, human readable, and skip /var/lib/docker because it takes forever",
  "code",
  "simple"
 ],
 [
  "A/B test results: control 4,812 visitors / 312 conversions, variant 4,790 / 358. Is it significant at 95%? which test should I be using and roughly what's the p-value",
  "analysis",
  "medium"
 ],
 [
  "What actually changed between these two versions of the MSA? Anything that shifts risk onto us? old: {paste:en:3500} new: {paste:en:3600}",
  "analysis",
  "medium"
 ],
 [
  "Write the regulatory Risk Factors section for our S-1 draft. We're a US telehealth company prescribing GLP-1s across all 50 states. Cover dependence on compounding pharmacies, DEA telemedicine prescribing rules, state licensure and corporate practice of medicine, and FDA drug shortage list changes. Match the tone and structure of a real S-1, around 1500 words, no marketing language.",
  "writing",
  "hard"
 ],
 [
  "how many hours is 0.35 of a day",
  "short",
  "simple"
 ],
 [
  "Convert this pandas to polars: df.groupby('user_id').agg({'amount':'sum','ts':'max'}).reset_index().sort_values('amount', ascending=False).head(10)",
  "code",
  "medium"
 ],
 [
  "Our nurses keep saying the new shift handoff process takes 40 min instead of 15. We moved from verbal bedside handoff to a structured SBAR form in the EHR about six weeks ago, on a 32-bed med-surg unit, and the night charge nurse says half of it is duplicate documentation. Management wants to roll it out to two more units next month. What are the likely causes and how would you investigate before we change anything, without making it feel like we're blaming staff?",
  "analysis",
  "medium"
 ],
 [
  "make this more concise: We would like to take this opportunity to inform you that the meeting that was scheduled for Monday has been moved to a later date which is yet to be determined.",
  "writing",
  "simple"
 ],
 [
  "Write a Rust async TCP proxy that load balances across N backends round-robin, health checks each backend every 5s and pulls unhealthy ones out of rotation, supports graceful shutdown on SIGTERM (drain existing connections, 30s timeout), and comes with tests. tokio. Production quality please, not a toy.",
  "code",
  "hard"
 ],
 [
  "We're a 12-person dev agency doing about $1.8M/yr. Two clients make up 60% of revenue. One of them (roughly $540k/yr) just told us they want a 25% rate cut or they'll move the work offshore. Our margins are ~22%. Walk me through the options, the actual math on each, and what you'd do in my position. I'm not attached to keeping them if it doesn't make sense.",
  "analysis",
  "hard"
 ],
 [
  "whats the max attachment size in gmail",
  "short",
  "simple"
 ],
 [
  "pls condense into 3 sentences for a slack update: {paste:en:1200}",
  "summary",
  "simple"
 ],
 [
  "rewrite my bio for the conference program, 80 words max, third person: {paste:en:900}",
  "writing",
  "simple"
 ],
 [
  "GitHub Actions: cache node_modules between runs but bust it when package-lock changes, and only run jest for the packages that changed in our turborepo monorepo",
  "code",
  "medium"
 ],
 [
  "Explain why rising rates make our floating-rate loan book more profitable but can also push defaults up. I have to explain it to the board in plain english, no jargon.",
  "analysis",
  "medium"
 ],
 [
  "Turn these meeting notes into a crisp email to the steering committee with decisions, owners and dates: {paste:en:2400} Keep it under 250 words. Two of the items are still open because legal hasn't signed off, so flag those as pending rather than decided, and don't mention the budget overrun discussion, that's going separately to the CFO.",
  "writing",
  "medium"
 ],
 [
  "what does git rebase -i HEAD~3 do and is it safe if I already pushed those commits to a shared branch",
  "code",
  "simple"
 ],
 [
  "Prepping for tumor board: 58F, postmenopausal, ER+/PR+, HER2-low (IHC 1+), 2.8 cm, 2 of 3 sentinel nodes positive, Oncotype RS 24. Walk me through the adjuvant options: chemo or not given RxPONDER, CDK4/6 inhibitor eligibility under monarchE vs NATALEE criteria, and whether any HER2-low ADC data is relevant in the early setting yet. Cite the trials and tell me where the evidence is thin.",
  "analysis",
  "hard"
 ],
 [
  "who is the current SEC chair",
  "short",
  "simple"
 ],
 [
  "Write a cold email sequence (4 emails) to CFOs at mid-market manufacturers for our AP automation tool. Each email under 120 words, a different angle each time, plus a short LinkedIn connection note to go with it.",
  "writing",
  "medium"
 ],
 [
  "docker container can't reach postgres running on my mac host, connection refused on localhost:5432. compose file: {paste:en:700}",
  "code",
  "medium"
 ],
 [
  "pros and cons of LLC vs S-corp election for a solo consultant making around 180k net in New York. I currently file as a single-member LLC on schedule C. My CPA mentioned reasonable salary and payroll costs but I didn't fully get it, and I'm also wondering about the QBI deduction and whether the extra admin is worth it. Numbers would help.",
  "analysis",
  "medium"
 ],
 [
  "same thing but assume she has two kids",
  "unclear",
  "simple"
 ],
 [
  "Write a Postgres migration plan to split our 900GB events table into monthly partitions with zero downtime. Writes are ~3k/s, there's logical replication to a read replica, and two tables have FKs pointing at it. I want the actual SQL, the backfill strategy, and the exact cutover steps with rollback.",
  "code",
  "hard"
 ],
 [
  "1 usd to ils roughly",
  "short",
  "simple"
 ],
 [
  "I have 6 engineers and these 9 Q1 projects with rough estimates {paste:en:1500}. Help me prioritize by impact vs effort and tell me what to cut.",
  "analysis",
  "medium"
 ],
 [
  "fix grammar: Me and the team has reviewed the proposal and we thinks its good to go.",
  "writing",
  "simple"
 ],
 [
  "google sheets formula to count cells in column A that contain 'refund' anywhere in the text, case insensitive, but only for rows where column C is this month",
  "code",
  "simple"
 ],
 [
  "I'm trying to show the expected number of comparisons in randomized quicksort is 2n ln n + O(n). Here's my derivation: {paste:en:2600} I keep ending up with 2n log2 n instead. Where's the mistake?",
  "analysis",
  "hard"
 ],
 [
  "FDA warning letter, it's long. what are they actually citing us for and what are the deadlines {paste:en:5800}",
  "summary",
  "medium"
 ],
 [
  "Write a respectful but firm reply to opposing counsel who keeps noticing depositions without conferring first. Remind them of the local rule on meet and confer and propose three dates in the week of Jan 12.",
  "writing",
  "medium"
 ],
 [
  "thx that worked",
  "short",
  "simple"
 ],
 [
  "Spring Boot app won't start, what's this stack trace telling me? {paste:en:3200}",
  "code",
  "medium"
 ],
 [
  "Check my answer for an interview question: a warehouse ships 1,240 orders/day, 3% get returned, each return costs $14 to process, and 40% of returned items can't be resold (avg item cost $38). What's the annual cost of returns? I got about $296k.",
  "analysis",
  "medium"
 ],
 [
  "I'm pitching our Series A on Thursday. Rewrite my 12-slide narrative so it flows problem → insight → product → traction → why now → ask. Current slide text: {paste:en:4800} Also give me speaker notes for each slide, 60-90 seconds each, and tell me which slides you'd cut or merge.",
  "writing",
  "hard"
 ],
 [
  "python read csv with ; delimiter and comma as decimal separator, it's an export from a German client's SAP and the dates are dd.mm.yyyy",
  "code",
  "simple"
 ],
 [
  "We're choosing between Snowflake, BigQuery and Databricks for a ~200TB analytics + ML platform. Team is 8 data engineers, mostly SQL, a couple know Spark. Heavy dbt usage, we need row-level security for HIPAA data, and finance wants predictable spend. Give me a real comparison with explicit cost modeling assumptions and a recommendation, not marketing fluff.",
  "analysis",
  "hard"
 ],
 [
  "stronger word than very important for a legal brief?",
  "short",
  "simple"
 ],
 [
  "what is this email asking me to do {paste:en:650}",
  "summary",
  "simple"
 ],
 [
  "Write a FastAPI endpoint that accepts a PDF upload, rejects anything over 10MB or that isn't actually a PDF (check magic bytes, not the extension), stores it in S3, and returns a presigned URL valid for 1 hour. Use pydantic models for the response.",
  "code",
  "medium"
 ],
 [
  "Our clinic's no-show rate went from 8% to 15% since we switched reminder systems two months ago. Here's the data export {paste:en:2000}. What's going on and what should we try first?",
  "analysis",
  "medium"
 ],
 [
  "Write performance review feedback for a senior engineer who's technically excellent but dismissive in code reviews, to the point that juniors avoid asking for reviews. Constructive, specific, not HR-speak.",
  "writing",
  "medium"
 ],
 [
  "deadline to file form 5472 for a foreign-owned single member LLC with a calendar tax year?",
  "short",
  "simple"
 ],
 [
  "lol ok so if we raise at 20 pre and the option pool has to be 15% post and it comes out of the pre, what does that do to me? i own 62% now and there are notes for 800k converting at a 4m cap",
  "analysis",
  "hard"
 ],
 [
  "Our React Native FlatList with ~3k items drops to ~20fps on mid-range Android when scrolling. Each row has an image and swipe-to-delete. Component: {paste:en:3900} Optimize it and explain each change and why it helps.",
  "code",
  "medium"
 ],
 [
  "write a quick thank you note to a client who sent our team a holiday gift basket. we're a small law firm and they've been with us 8 years, so warm but still professional, a few sentences, and mention we're looking forward to closing the acquisition with them in Q1",
  "writing",
  "simple"
 ],
 [
  "is the CFA worth it if I'm already 3 years into equity research at a mid-size bank? real ROI, not the CFA institute pitch. I'm thinking about eventually moving to the buy side, maybe a long-only fund, and I'd have to study nights and weekends for probably 2-3 years while working 60 hour weeks. Would an MBA or just building a track record of calls make more sense?",
  "analysis",
  "medium"
 ],
 [
  "why is this query slow? EXPLAIN ANALYZE below {paste:en:2200}",
  "code",
  "medium"
 ],
 [
  "מה ההבדל בין עוסק פטור לעוסק מורשה?",
  "short",
  "simple"
 ],
 [
  "תכתוב לי מייל ללקוח שאנחנו מאחרים בשבוע במסירה של הפרויקט, בלי להתנצל יותר מדי. הסיבה האמיתית היא שהם עצמם העבירו לנו את האפיון של מודול התשלומים באיחור של עשרה ימים, אבל אני לא רוצה להאשים אותם ישירות כי זה לקוח חשוב. תציע גם מסירה חלקית של שאר המודולים בתאריך המקורי",
  "writing",
  "medium"
 ],
 [
  "תסכם לי את פסק הדין בכמה נקודות, מה נקבע ומה הרציו {paste:he:5500}",
  "summary",
  "medium"
 ],
 [
  "כמה זה 15% מ-48,300?",
  "short",
  "simple"
 ],
 [
  "אני עורכת דין, לקוח שלי פוטר אחרי 11 שנים בזמן שהיה בחופשת מחלה ארוכה (5 חודשים). המעסיק טוען שזה צמצומים. תעבור איתי על הטענות האפשריות: פיטורים שלא כדין, חוק דמי מחלה, פגמים בשימוע, פיצויי הלנה, וגם הערכה גסה של הסכומים שאפשר לתבוע. השכר היה 22 אלף ברוטו. תציין איפה הפסיקה לא חד משמעית",
  "analysis",
  "hard"
 ],
 [
  "ModuleNotFoundError: No module named 'cv2' למרות שהתקנתי opencv, מה לעשות",
  "code",
  "simple"
 ],
 [
  "תתרגם לאנגלית מקצועית, זה הולך למשקיעים: {paste:he:1400}",
  "writing",
  "medium"
 ],
 [
  "אני רופא משפחה, יש לי מטופלת בת 45 עם TSH 6.2 ו-FT4 תקין, בלי תסמינים, לא מתכננת הריון. לטפל או לעקוב? מה ההנחיות העדכניות אומרות",
  "analysis",
  "medium"
 ],
 [
  "נוסחה באקסל שמחשבת ותק מתאריך תחילת עבודה עד היום, בפורמט '3 שנים ו-4 חודשים'",
  "code",
  "medium"
 ],
 [
  "אנחנו סטארטאפ של 15 עובדים, שוקלים לעזוב את המשרד בתל אביב (38 אלף בחודש) ולעבור להיברידי עם חלל עבודה משותף. החוזה נגמר בעוד 7 חודשים ויש קנס יציאה מוקדמת של 3 חודשי שכירות. תבנה לי ניתוח: עלויות בכל תרחיש, השפעה על גיוס ועל התרבות, ומתי הכי כדאי לצאת. מה היית ממליץ?",
  "analysis",
  "hard"
 ],
 [
  "על מה המייל הזה בקצרה? {paste:he:800}",
  "summary",
  "simple"
 ],
 [
  "תנסח לי פוסט ללינקדאין על זה שסיימנו מיגרציה לענן של 200 שרתים בלי השבתה, שיראה מקצועי אבל לא מתרברב",
  "writing",
  "medium"
 ],
 [
  "כמה הפריים עכשיו?",
  "short",
  "simple"
 ],
 [
  "תבנה לי סקריפט פייתון שמושך את כל החשבוניות מהג'ימייל (PDF מצורפים), מחלץ סכום, תאריך ומספר עוסק עם OCR, ושומר לגוגל שיטס בלי כפילויות. יש חשבוניות בעברית ובאנגלית וחלקן סרוקות עקום",
  "code",
  "hard"
 ],
 [
  "מה עדיף לבעלים של חברה בע״מ קטנה, למשוך משכורת או דיבידנד? הרווח השנה בערך 600 אלף",
  "analysis",
  "medium"
 ],
 [
  "תתקן שגיאות: 'אני מבקש להודיע כי לא אוכל להגיע לישיבה שתתקיים מחר בשל אילוצים אישים'",
  "writing",
  "simple"
 ],
 [
  "שאילתה שמחזירה לכל עובד את המשכורת האחרונה שלו מטבלת salaries(emp_id, amount, effective_date). MySQL 5.7, בלי window functions. יש עובדים עם שתי רשומות באותו תאריך (תיקון שכר), במקרה כזה לקחת את זו עם ה-id הגבוה יותר. הטבלה עם כמה מיליון שורות אז שיהיה יעיל, ותגיד איזה אינדקס צריך",
  "code",
  "medium"
 ],
 [
  "תוציא לי את עיקרי ההסכם: תקופה, תשלומים, סעיפי יציאה, אחריות ושיפוי. אני צריך לדעת על מה אני חותם {paste:he:4800}",
  "summary",
  "medium"
 ],
 [
  "קיבלתי שתי הצעות: בנק (יציבות, 28 אלף, פנסיה טובה) או סטארטאפ פינטק (32 אלף + אופציות). אני בן 41, משכנתא ושני ילדים. מה לשקול?",
  "analysis",
  "medium"
 ],
 [
  "תנסח לי כתב תביעה לתביעות קטנות נגד קבלן שיפוצים שלקח מקדמה של 18,000 ש״ח ונעלם באמצע העבודה. יש לי התכתבות בוואטסאפ עם הסיכום על המחיר והעברות בנקאיות. תבנה לפי המבנה שבית המשפט דורש ותגיד לי אילו נספחים לצרף",
  "writing",
  "medium"
 ],
 [
  "כמה ימי חופשה מגיעים לפי חוק אחרי 5 שנות ותק?",
  "short",
  "simple"
 ],
 [
  "איך מבטלים את הקומיט האחרון בגיט בלי לאבד את השינויים",
  "code",
  "simple"
 ],
 [
  "אני אנליסטית, צריכה לבנות מודל הערכת שווי לחברת נדל״ן מניב שנסחרת בת״א. איך מתייחסים לשערוכים של נדל״ן להשקעה כשמחשבים FFO, איזה שיעור היוון הגיוני בסביבת הריבית הנוכחית, ואיך מנרמלים רווחים חד פעמיים? תן לי מבנה מלא של המודל עם ההנחות שצריך להצדיק מול הוועדה",
  "analysis",
  "hard"
 ],
 [
  "תכתוב הודעה קצרה וחמה לצוות שאני עוזב בסוף החודש אחרי ארבע שנים. אני רוצה להודות במיוחד לצוות הדאטה שבנינו ביחד מאפס, ולהגיד שאני ממשיך לתפקיד אחר ולא מתחרה, כי יש שמועות",
  "writing",
  "simple"
 ],
 [
  "תעשה TLDR לפרוטוקול {paste:he:2600}",
  "summary",
  "simple"
 ],
 [
  "למה הקומפוננטה הזאת ב-React מרנדרת בלי סוף? {paste:en:900}",
  "code",
  "medium"
 ],
 [
  "תסביר לי איך מחשבים מס שבח על דירה שנייה שנקנתה ב-2012 ונמכרת עכשיו, כולל הליניארי המוטב, עם דוגמה במספרים",
  "analysis",
  "medium"
 ],
 [
  "ההבדל בין SLA ל-SLO ול-SLI? צריך להסביר את זה מחר להנהלה בלי להיכנס לפרטים טכניים מדי",
  "short",
  "simple"
 ],
 [
  "תשכתב את התקציר המנהלים הזה שיהיה חד יותר ויתאים לדירקטוריון {paste:he:2100}",
  "writing",
  "medium"
 ],
 [
  "יש לי מכונה ב-AWS שעולה 340 דולר בחודש ויושבת על 8% CPU רוב הזמן, אבל פעם ביום בלילה רץ עליה ג'וב של עיבוד נתונים שמגיע ל-90% לבערך שעה. זה m5.2xlarge, יש עליה גם פוסטגרס קטן. מה האפשרויות לחסוך ומה הסיכונים בכל אחת?",
  "analysis",
  "medium"
 ],
 [
  "תכתוב מיקרוסרביס ב-Node שמקבל webhooks מכמה ספקי סליקה (Stripe, PayPal, Tranzila), מאמת חתימות, מטפל ב-idempotency, ודוחף לתור עם retry ו-dead letter. כולל טסטים ו-Dockerfile",
  "code",
  "hard"
 ],
 [
  "אוקיי ומה הלאה",
  "unclear",
  "simple"
 ],
 [
  "ברכה קצרה לעובדת שיוצאת לחופשת לידה",
  "writing",
  "simple"
 ],
 [
  "בניתי מודל לזיהוי הונאות בכרטיסי אשראי, AUC של 0.94 על הטסט, אבל בפרודקשן ה-precision ירד מ-0.8 ל-0.3 תוך חודש. תעזור לי לחשוב מה יכול לגרום לזה: data leakage, drift, שינוי ב-base rate, משהו בפייפליין? ואיך בודקים כל השערה",
  "analysis",
  "hard"
 ],
 [
  "תסכם את המאמר לרופאים במחלקה, בעיקר מה המסקנות הקליניות ומה המגבלות {paste:en:5000}",
  "summary",
  "medium"
 ],
 [
  "regex לתעודת זהות ישראלית, 9 ספרות כולל אפסים מובילים, ואם אפשר גם בדיקה של ספרת הביקורת בג'אווהסקריפט",
  "code",
  "simple"
 ]
];
