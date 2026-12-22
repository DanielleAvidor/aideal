# AIdeal 1.0.10 – Chrome Web Store submission package

Everything below is ready to paste into the Chrome Web Store developer console. Nothing has been
submitted. Opening the developer account, paying the one-time fee, accepting the developer
agreement and pressing Submit are the owner's steps.

## Package
- Upload: `dist/aideal-v1.zip`, built with `npm run build` (manifest at the root, version 1.0.10).
- The store takes the name ("AIdeal"), the summary and the icon from `manifest.json`.

## Store listing tab

**Summary** (from the manifest, 123 of 132 characters):
Suggests which model fits each task in ChatGPT, Claude and Gemini. Runs locally; AIdeal never sends your messages anywhere.

**Description** (English, default language):

AIdeal tells you, before you press send, which model and reasoning level fit the task, inside the AI chat you already use.

Chat apps now offer several models and levels in one picker: a fast one, a stronger one, a "thinking" one, sometimes a premium one with a small weekly allowance. Most people leave the picker where it is, so quick questions use up the strong model's allowance and hard tasks get a weaker answer.

AIdeal adds a small badge above the message box on ChatGPT, Claude and Gemini:
• What it sees: the task type (writing, code, analysis, a quick question and more) and how hard it looks.
• What it recommends for your plan and your preference: best fit, balance or savings.
• Why: open "Why this suggestion?" to see the reason, your plan and what it knows about your quota.
• One click to switch on ChatGPT and Gemini. On Claude it shows where to switch.
• Optional automatic switching on ChatGPT and Gemini, off by default.

Private by design
• AIdeal reads the message box on your computer only and never sends your text anywhere. (The chat site itself receives your message when you press send, as always.)
• No account, no analytics, no servers. Stored on your computer: your settings, quota marks (yours and from the site's own limit notices), options the site shows as locked for you, and task-type corrections. Never message text.
• Works in English and Hebrew.

AIdeal can't see how much quota you have left. It knows only what the site's own limit notices say and what you mark yourself.

Early beta: the suggestions are measured on test messages written by AI, not yet on real users' messages, so treat them as advice. Supported plans: ChatGPT Free, Go, Plus, Pro and work plans; Claude Free, Pro and Max (recommendations only); Gemini with a Google AI plan (without one, Gemini offers a single option, so there is nothing to suggest).

AIdeal is an independent project and is not affiliated with OpenAI, Anthropic or Google.

**Description** (Hebrew, for an optional Hebrew listing):

AIdeal אומר לכם, לפני שלוחצים שליחה, איזה מודל ואיזו רמת חשיבה מתאימים למשימה, בתוך הצ'אט שאתם כבר משתמשים בו.

בצ'אטים יש היום כמה מודלים ורמות באותו בורר: מהיר, חזק יותר, מודל "חושב", ולפעמים גם מודל פרימיום עם מכסה שבועית קטנה. רוב האנשים לא נוגעים בבורר, ואז שאלות קצרות שורפות את המכסה של המודל החזק, ומשימות קשות מקבלות תשובה חלשה יותר.

AIdeal מוסיף תג קטן מעל תיבת ההודעה ב-ChatGPT, ב-Claude וב-Gemini:
• מה הוא מזהה: סוג המשימה (כתיבה, קוד, ניתוח, שאלה מהירה ועוד) וכמה היא נראית קשה.
• מה הוא ממליץ לפי המנוי שלכם ומה שחשוב לכם: התאמה מלאה, איזון או חיסכון.
• למה: "למה ההמלצה הזאת?" מראה את הסיבה, את המנוי ומה ידוע על המכסה.
• החלפה בלחיצה אחת ב-ChatGPT וב-Gemini. ב-Claude הוא מראה איפה מחליפים.
• החלפה אוטומטית ב-ChatGPT וב-Gemini, כבויה כברירת מחדל.

פרטיות
• AIdeal קורא את תיבת ההודעה רק במחשב שלכם ולא שולח את הטקסט לשום מקום. (האתר עצמו מקבל את ההודעה כשלוחצים שליחה, כרגיל.)
• בלי חשבון, בלי כלי ניתוח, בלי שרתים. נשמרים במחשב רק ההגדרות, סימוני מכסה (שלכם ומהודעות של האתר), אפשרויות שהאתר מראה כנעולות עבורכם ותיקונים לסוג המשימה. אף פעם לא טקסט של הודעות.
• עובד בעברית ובאנגלית.

AIdeal לא רואה כמה מכסה נשארה לכם. הוא יודע רק מה שהאתר עצמו מודיע ומה שאתם מסמנים.

גרסת בטא מוקדמת: ההמלצות נמדדו על הודעות בדיקה שנכתבו בידי AI, עוד לא על הודעות של משתמשים אמיתיים, אז כדאי להתייחס אליהן כעצה. ב-Gemini בלי מנוי Google AI יש אפשרות אחת בלבד, ולכן אין מה להמליץ.

AIdeal הוא פרויקט עצמאי, ואין לו קשר ל-OpenAI, ל-Anthropic או ל-Google.

**Category:** Productivity (Tools, or Workflow & Planning).
**Language:** English. Optionally add Hebrew with the Hebrew description and the Hebrew images.

**Graphics**
- Store icon 128×128: `icons/icon128.png`.
- Screenshots 1280×800, in this order: `store/screenshots/screenshot-1-en.png` … `screenshot-4-en.png` (Hebrew listing: the `-he` files).
- Small promo tile 440×280: `store/screenshots/promo-tile-en.png` (`-he` for Hebrew).
- Marquee 1400×560: optional, not made.

**Links**
- Homepage: https://github.com/DanielleAvidor/aideal
- Support: https://github.com/DanielleAvidor/aideal/issues

## Privacy practices tab

**Single purpose:**
Recommend, before a message is sent, which model and reasoning level to use inside the AI chat the user already has open, based on the task type, the user's plan and the user's preference, and switch to it when the user asks.

**Permission justification, storage:**
Saves the user's settings (plans, preference, language, automatic switching on or off), "quota ran out" marks with their expiry time (set by the user or read from the site's own limit notice), options the site's model menu shows as locked for this account (kept 3 days), and task-type corrections. Message text is never stored.

**Permission justification, host permissions (chatgpt.com, claude.ai, gemini.google.com):**
The content script shows the recommendation badge above the message box, reads the message box and the model picker locally to detect the task and the current model, and on ChatGPT and Gemini switches the model in the site's own picker when the user presses Switch, or by itself if the user turned on automatic switching. Nothing is sent anywhere.

**Remote code:** No. All code and the small detection models ship in the package.

**Data usage:** tick "Personal communications" (the chat message the user is typing, which is read locally to detect the task) and "Website content" (the site's model picker and limit notices). Say in the justification that both are processed on the device only and never transmitted. Then tick all three certifications: not sold to third parties, not used or transferred for purposes unrelated to the single purpose, not used or transferred to determine creditworthiness or for lending.

**Privacy policy URL:** https://github.com/DanielleAvidor/aideal/blob/main/PRIVACY.md

## Distribution tab
- Payment: free.
- Visibility: **Unlisted** for the beta (only people with the link can install, and they get updates automatically), then Public after the beta.
- Regions: all.

## Account tab (owner's decision)
- Trader or non-trader: a free personal project with no income is usually non-trader. This is a legal declaration, so it is the owner's call.
- The contact email set in the account may be shown on the listing; choose the address to show.

## Right before pressing Submit
- Re-check the ChatGPT and Gemini pickers on the live sites, since ChatGPT changes its picker often. If they changed, fix, bump the version, rebuild and upload the new zip.
- Review usually takes from a few days to a few weeks for a new extension with site access.
