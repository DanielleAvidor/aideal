# AIdeal 1.0.9 – Chrome Web Store submission package

Everything below is ready to paste into the Chrome Web Store developer console. Nothing has been
submitted. Opening the developer account, paying the one-time fee, accepting the developer
agreement and pressing Submit are the owner's steps.

## Package
- Upload: `dist/aideal-v1.zip`, built with `npm run build` (24 files, manifest at the root, version 1.0.9).
- The store takes the name ("AIdeal"), the summary and the icon from `manifest.json`.

## Store listing tab

**Summary** (from the manifest, 130 of 132 characters):
Recommends the right model for each task inside ChatGPT, Claude and Gemini. Runs locally; your messages never leave your computer.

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
• Your messages are read on your computer only and are never sent anywhere.
• No account, no analytics, no servers. The only stored data is your settings and the quota marks you set.
• Works in English and Hebrew.

AIdeal can't see how much quota you have left. It knows only what the site's own limit notices say and what you mark yourself.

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
• ההודעות נקראות רק במחשב שלכם ולא נשלחות לשום מקום.
• בלי חשבון, בלי כלי ניתוח, בלי שרתים. נשמרות רק ההגדרות וסימוני המכסה שאתם מסמנים.
• עובד בעברית ובאנגלית.

AIdeal לא רואה כמה מכסה נשארה לכם. הוא יודע רק מה שהאתר עצמו מודיע ומה שאתם מסמנים.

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
Saves the user's settings (plans, preference, language, automatic switching on or off), "quota ran out" marks with their expiry time, and task-type corrections. Message text is never stored.

**Permission justification, host permissions (chatgpt.com, claude.ai, gemini.google.com):**
The content script shows the recommendation badge above the message box, reads the message box and the model picker locally to detect the task and the current model, and on ChatGPT and Gemini switches the model in the site's own picker when the user presses Switch, or by itself if the user turned on automatic switching. Nothing is sent anywhere.

**Remote code:** No. All code and the small detection models ship in the package.

**Data usage:** tick "Website content" only (the text typed in the message box, processed locally and never transmitted). Then tick all three certifications: not sold to third parties, not used or transferred for purposes unrelated to the single purpose, not used or transferred to determine creditworthiness or for lending.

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
