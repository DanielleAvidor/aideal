# AIdeal 1.0.24 – Chrome Web Store submission package

Version 1.0.17 is live in the store. 1.0.24 is the owner's chosen update (29 Dec 2026): it fixes the bugs that 20
simulated users and two bug sweeps found. It still misses the release guardrail (hard tasks given a too-weak model: 11 of
97 and 9 of 99 on two fresh sets, limit 5%); the owner decided to ship it because the live 1.0.17 is worse on both (19 of
97 and 13 of 99). The 5% guardrail now gates the public launch.

Opening the developer account, paying the one-time fee, accepting the developer agreement and pressing Submit are the
owner's steps.

## Package
- Upload: `dist/aideal-v1.zip`, built with `npm run build` (manifest at the root, version 1.0.24).
- The store takes the name ("AIdeal"), the summary and the icon from `manifest.json`.

## Store listing tab

**Summary** (from the manifest, 129 of 132 characters):
Suggests which model fits each task in ChatGPT, Claude and Gemini (Gemini needs a paid plan). Runs locally; never sends messages.

**Description** (English, default language):

AIdeal tells you, before you press send, which model and reasoning level fit the task, inside the AI chat you already use.

Chat apps now offer several models and levels in one picker: a fast one, a stronger one, a "thinking" one, sometimes a premium one with a small weekly allowance. Most people leave the picker where it is, so quick questions use up the strong model's allowance and hard tasks get a weaker answer.

AIdeal adds a small badge above the message box on ChatGPT, Claude and Gemini:
• What it sees: the task type (writing, code, analysis, a quick question and more) and how hard it looks.
• What it recommends for your plan and your preference: best fit, balance or savings.
• Why: open "Why this suggestion?" to see the reason, your plan and what it knows about your quota.
• One click to switch on ChatGPT and Gemini. On Claude it shows where to switch.
• Optional automatic switching on ChatGPT and Gemini, off by default.
• While a switch is running, AIdeal holds Enter so the message isn't sent on the wrong model; press Enter again to send.

Private by design
• AIdeal reads the message box on your computer only and never sends your text anywhere. (The chat site itself receives your message when you press send, as always.)
• No account, no analytics, no servers. Stored on your computer: your settings, quota marks (yours and from the site's own limit notices), options the site shows as locked for you, the plan the site shows (its menu or the label next to your account name), and task-type corrections. Never message text.
• If Chrome's built-in model (Gemini Nano) is on your computer, AIdeal can also ask it; it runs inside Chrome and the text stays on your computer.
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
• בזמן החלפה AIdeal מעכב את Enter, כדי שההודעה לא תישלח במודל הלא נכון. לוחצים Enter שוב כדי לשלוח.

פרטיות
• AIdeal קורא את תיבת ההודעה רק במחשב שלכם ולא שולח את הטקסט לשום מקום. (האתר עצמו מקבל את ההודעה כשלוחצים שליחה, כרגיל.)
• בלי חשבון, בלי כלי ניתוח, בלי שרתים. נשמרים במחשב רק ההגדרות, סימוני מכסה (שלכם ומהודעות של האתר), אפשרויות שהאתר מראה כנעולות עבורכם, התוכנית שהאתר מציג (בתפריט או ליד שם החשבון), ותיקונים לסוג המשימה. אף פעם לא טקסט של הודעות.
• אם המודל המובנה של Chrome (Gemini Nano) נמצא במחשב, AIdeal יכול להיעזר גם בו. הוא רץ בתוך Chrome, והטקסט נשאר במחשב.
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
Saves the user's settings (plans, preference, language, automatic switching on or off), "quota ran out" marks with their expiry time (set by the user or read from the site's own limit notice), options the site's model menu shows as locked for this account (kept 3 days), the plan read from that menu or from the plan label next to the account name (deleted after 30 days; when the label changes after you picked a plan in the settings, the pick is removed and the label is used), and task-type corrections. Message text is never stored.

**Permission justification, host permissions (chatgpt.com, claude.ai, gemini.google.com):**
The content script shows the recommendation badge above the message box, reads the message box and the model picker locally to detect the task and the current model, and on ChatGPT and Gemini switches the model in the site's own picker when the user presses Switch, or by itself if the user turned on automatic switching. It also reads the site's own limit notices, the option names in the open model menu (to know which are locked) and the plan word next to the account name. Nothing is sent anywhere.

**Remote code:** No. All code and the small detection models ship in the package.

**Data usage:** tick "Personal communications" (the chat message the user is typing, which is read locally to detect the task) and "Website content" (the site's model picker and limit notices). Both are processed on the device only and never transmitted; there is no text field here, and the on-device handling is explained in the privacy policy. Then tick all three certifications: not sold to third parties, not used or transferred for purposes unrelated to the single purpose, not used or transferred to determine creditworthiness or for lending.

**Privacy policy URL:** https://github.com/DanielleAvidor/aideal/blob/main/PRIVACY.md

## Test instructions tab (for the reviewer)

Paste this, so the reviewer doesn't see an empty badge and think the extension is broken:

```
AIdeal needs no account of its own and no login to any AIdeal service. It works on chatgpt.com, claude.ai and
gemini.google.com while you are signed in to them; a free ChatGPT account is enough to see it work.

1. After installing, the settings page opens. Press "Turn on AIdeal". Leave each plan on "Automatic".
2. Open chatgpt.com, signed in to a free account, and start a new chat.
3. Type, without sending: "Prove that the square root of 2 is irrational, step by step".
   A small badge appears above the message box: Analysis, a recommendation for the "Think" option and a Switch button.
   Press Switch: the model picker moves to Think. Nothing is sent until you press send yourself.
4. Clear the box and type: "What is 72 Fahrenheit in Celsius?". The badge says the current Instant option fits.
5. Type "thanks!": no badge (nothing to recommend).
6. On claude.ai the badge only recommends (a conservative reading of Anthropic's consumer terms), so there is no Switch button.
   On gemini.google.com without a Google AI plan there is only one option, so AIdeal says once that it has nothing
   to suggest there; this is expected.

AIdeal never sends anything over the network: the message is read in the page to pick a recommendation. Automatic
switching is off by default (settings page). src/examples-model.js and src/difficulty-model.js hold the int8 weights of
two small linear classifiers as base64, generated by tools/train.js and tools/train-difficulty.js from data in the
public repository; they are decoded to an Int8Array (examples.js, difficulty.js) and never executed.
```

## Distribution tab
- Payment: free.
- Visibility: **Unlisted** for the beta (only people with the link can install, and they get updates automatically), then Public after the beta.
- Regions: all.

## Account tab (owner's decision)
- Trader or non-trader: a free personal project with no income is usually non-trader. This is a legal declaration, so it is the owner's call.
- The contact email set in the account may be shown on the listing; choose the address to show.

## Right before pressing Submit
- Run docs/LIVE-CHECK.md on the live sites, since ChatGPT changes its picker often. If something changed, fix, bump the version, rebuild and upload the new zip.
- Review usually takes from a few days to a few weeks for a new extension with site access.
