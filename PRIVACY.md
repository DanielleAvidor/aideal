# AIdeal – מדיניות פרטיות

עדכון אחרון: 29 בדצמבר 2026.

## מה התוסף קורא

AIdeal פועל רק ב-chatgpt.com, ב-claude.ai וב-gemini.google.com, ורק אחרי אישור בדף ההגדרות. הוא קורא את הטקסט שמוקלד בתיבת ההודעה ואת התווית של בורר המודלים, כדי לזהות את סוג המשימה ולהמליץ על מודל. הוא גם קורא הודעות קצרות שהאתר עצמו מציג (התראות וחלונות, ואזור תיבת ההודעה) כדי לזהות הודעה על מכסה שנגמרה או נמוכה. כשתפריט המודלים של האתר פתוח, הוא קורא את שמות האפשרויות בו כדי לדעת אילו מהן נעולות עבורכם ובאיזו תוכנית אתם, אם לא בחרתם תוכנית בהגדרות. לאותה מטרה הוא קורא בכל ביקור את שם התוכנית שהאתר מציג ליד שם החשבון (למשל "Plus" או "Pro"), ומשתמש רק במילה הזו. תוכנית שבחרתם בהגדרות נשארת בתוקף עד שהתווית משתנה. הוא לא נועד לקרוא את השיחות עצמן, ומדלג על אזורי השיחה, על חיפוש ועל רשימות שיחות; הזיהוי של אזורים אלה תלוי במבנה העמוד של האתר. הקריאה נעשית בזיכרון של הדפדפן בלבד.

כדי לזהות את סוג המשימה AIdeal משתמש ברשימות מילים ובמודל דוגמאות קטן שמגיעים עם התוסף. אם המודל המובנה של Chrome (Gemini Nano) כבר נמצא במחשב והאפשרות לא כובתה, הטקסט של ההודעה מועבר גם אליו. המודל הזה רץ במחשב עצמו, כחלק מ-Chrome, והטקסט לא יוצא מהמחשב. אם המודל עוד לא במחשב, יש בדף ההגדרות כפתור שמבקש מ-Chrome להוריד אותו מ-Google; ההורדה קורית רק אחרי לחיצה.

## מה נשמר

במחשב של המשתמש, באחסון המקומי של התוסף: ההגדרות (כלים, תוכניות, העדפה, שפה, והאם ההחלפה האוטומטית מופעלת), סימון "נגמרה המכסה" לכל מודל עם שעת התפוגה שלו (שסימנתם או שנקרא מהודעה של האתר), אפשרויות שתפריט האתר הראה כנעולות עבורכם (נמחקות אחרי 3 ימים), התוכנית שזוהתה מתפריט האתר או מהתווית ליד שם החשבון (נמחקת אחרי 30 יום; כשהתווית משתנה אחרי שבחרתם תוכנית בהגדרות, הבחירה נמחקת והתווית קובעת), ותיקונים לסוג המשימה (הסוג שנבחר והמילה מהרשימה הקבועה שזוהתה, בלי טקסט ההודעה). תוכן ההודעות לא נשמר. "בדיקת העמוד" בתפריט של התג מעתיקה ללוח דוח קצר על מה ש-AIdeal מצא בעמוד (תוויות והגדרות, אף פעם לא טקסט ההודעה); הוא לא נשלח לשום מקום אלא אם מדביקים אותו.

## מה נשלח

שום דבר. התוסף לא שולח מידע לשום שרת, לא משתמש בכלי ניתוח, ולא משתף מידע עם אף אחד. ההודעה עצמה מגיעה לאתר הצ'אט כשלוחצים שליחה, כמו תמיד.

## מחיקה

כפתור "למחוק את כל הנתונים" בדף ההגדרות מוחק הכול, ואפשר גם למחוק כל סימון או תיקון בנפרד. הסרת התוסף מוחקת הכול גם כן.

## קשר

שאלות על המדיניות: אפשר לפתוח issue במאגר https://github.com/DanielleAvidor/aideal/issues.

---

# AIdeal – Privacy policy

Last updated: December 29, 2026.

## What the extension reads

AIdeal runs only on chatgpt.com, claude.ai and gemini.google.com, and only after approval on its settings page. It reads the text typed in the message box and the label of the model picker, to detect the task type and recommend a model. It also reads short notices that the site itself shows (alerts, dialogs and the area around the message box) to detect a quota that ran out or is low. When the site's model menu is open, it reads the option names in it to learn which are locked for you and, if no plan is chosen in the settings, which plan you have. For the same reason it reads the plan label the site shows next to the account name (such as "Plus" or "Pro"); only that word is used. A plan you picked in the settings stays in effect until that label changes. It is not meant to read the conversations themselves, and skips conversation turns, search and chat lists; recognising those areas depends on the site's page structure. Reading happens in the browser's memory only.

To detect the task type AIdeal uses word lists and a small example-based model that ship with the extension. If Chrome's built-in model (Gemini Nano) is already on the computer and the option is on, the message text is also passed to it. That model runs on the computer itself, as part of Chrome, and the text does not leave the computer. If the model isn't on the computer yet, the settings page has a button that asks Chrome to download it from Google; that happens only after a click.

## What is stored

On the user's computer, in the extension's local storage: settings (tools, plans, preference, language, and whether automatic switching is on), a "quota ran out" mark per model with its expiry time (set by the user or read from the site's own notice), options the site's menu showed as locked for this account (deleted after 3 days), the plan read from that menu or from the plan label next to the account name (deleted after 30 days; when the label changes after you picked a plan in the settings, the pick is removed and the label is used), and task-type corrections (the chosen type and the matched word from a fixed list, never the message text). Message content is not stored. The "Check this page" item in the badge menu copies a short report of what AIdeal found on the page (labels and settings, never the message text) to your clipboard; it goes nowhere unless you paste it.

## What is sent

Nothing. The extension sends no data to any server, uses no analytics and shares nothing with anyone. The chat site itself receives your message when you press send, as always.

## Deletion

The "Delete all data" button on the settings page deletes everything, and each mark or correction can also be deleted on its own. Removing the extension deletes everything too.

## Contact

Questions about this policy: open an issue at https://github.com/DanielleAvidor/aideal/issues.
