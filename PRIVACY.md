# AIdeal – מדיניות פרטיות

עדכון אחרון: 22 בדצמבר 2026.

## מה התוסף קורא

AIdeal פועל רק ב-chatgpt.com, ב-claude.ai וב-gemini.google.com, ורק אחרי אישור בדף ההגדרות. הוא קורא את הטקסט שמוקלד בתיבת ההודעה ואת התווית של בורר המודלים, כדי לזהות את סוג המשימה ולהמליץ על מודל. הוא גם קורא הודעות קצרות שהאתר עצמו מציג (התראות וחלונות, ואזור תיבת ההודעה) כדי לזהות הודעה על מכסה שנגמרה או נמוכה. הוא לא קורא את השיחות עצמן. הקריאה נעשית בזיכרון של הדפדפן בלבד.

כדי לזהות את סוג המשימה AIdeal משתמש ברשימות מילים ובמודל דוגמאות קטן שמגיעים עם התוסף. אם המודל המובנה של Chrome (Gemini Nano) כבר נמצא במחשב והאפשרות לא כובתה, הטקסט של ההודעה מועבר גם אליו. המודל הזה רץ במחשב עצמו, כחלק מ-Chrome, והטקסט לא יוצא מהמחשב.

## מה נשמר

במחשב של המשתמש, באחסון המקומי של התוסף: ההגדרות (כלים, תוכניות, העדפה, שפה, והאם ההחלפה האוטומטית מופעלת), סימון "נגמרה המכסה" לכל מודל עם שעת התפוגה שלו, ותיקונים לסוג המשימה (הסוג שנבחר והמילה מהרשימה הקבועה שזוהתה, בלי טקסט ההודעה). תוכן ההודעות לא נשמר.

## מה נשלח

שום דבר. התוסף לא שולח מידע לשום שרת, לא משתמש בכלי ניתוח, ולא משתף מידע עם אף אחד.

## מחיקה

כפתור "למחוק את כל הנתונים" בדף ההגדרות מוחק הכול, ואפשר גם למחוק כל סימון או תיקון בנפרד. הסרת התוסף מוחקת הכול גם כן.

## קשר

שאלות על המדיניות: אפשר לפתוח issue במאגר https://github.com/DanielleAvidor/aideal/issues.

---

# AIdeal – Privacy policy

Last updated: December 22, 2026.

## What the extension reads

AIdeal runs only on chatgpt.com, claude.ai and gemini.google.com, and only after approval on its settings page. It reads the text typed in the message box and the label of the model picker, to detect the task type and recommend a model. It also reads short notices that the site itself shows (alerts, dialogs and the area around the message box) to detect a quota that ran out or is low. It does not read the conversations themselves. Reading happens in the browser's memory only.

To detect the task type AIdeal uses word lists and a small example-based model that ship with the extension. If Chrome's built-in model (Gemini Nano) is already on the computer and the option is on, the message text is also passed to it. That model runs on the computer itself, as part of Chrome, and the text does not leave the computer.

## What is stored

On the user's computer, in the extension's local storage: settings (tools, plans, preference, language, and whether automatic switching is on), a "quota ran out" mark per model with its expiry time, and task-type corrections (the chosen type and the matched word from a fixed list, never the message text). Message content is not stored.

## What is sent

Nothing. The extension sends no data to any server, uses no analytics and shares nothing with anyone.

## Deletion

The "Delete all data" button on the settings page deletes everything, and each mark or correction can also be deleted on its own. Removing the extension deletes everything too.

## Contact

Questions about this policy: open an issue at https://github.com/DanielleAvidor/aideal/issues.
