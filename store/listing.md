# AIdeal – Chrome Web Store listing draft

Prepared for review; nothing is submitted. Submitting needs a Chrome Web Store developer account,
which is the owner's to open (one-time registration fee and developer agreement).

## Name
AIdeal – the right model for every task

## Short description (132 characters max)
Recommends the right model for each task inside ChatGPT, Claude and Gemini. Runs locally; your messages never leave your computer.

## Single purpose
Recommend, before a message is sent, which model to use inside the AI chat the user already has open, based on the task type and the user's quota.

## Permission justifications
- **storage:** saves the user's settings, "quota ran out" marks and task-type corrections on the computer. No message content.
- **Site access (chatgpt.com, claude.ai, gemini.google.com):** shows the recommendation badge next to the send button and reads the message box locally to detect the task type. On ChatGPT and Gemini it can switch the model when the user presses "Switch", or by itself if the user turns on the optional automatic switching (off by default).

## Data use disclosures (Privacy practices tab)
- Collects: "Website content" (text typed in the message box), read locally only. Nothing is transmitted.
- Not sold, not used for purposes unrelated to the single purpose, not used for creditworthiness.
- Privacy policy URL: host privacy.html publicly (for example on GitHub Pages) and paste its address.

## Notes for the review
- No remote code. All logic ships in the package, including the small example-based detection model (src/examples-model.js, about 130 KB of weights, trained by tools/train.js).
- Optional use of Chrome's built-in Prompt API (Gemini Nano), which runs on device; used only when Chrome reports the model as available and the user hasn't turned it off. No extra permission is needed. Chrome downloads that model from Google only after the user presses the download button on the settings page.
- The extension is not affiliated with OpenAI, Anthropic or Google; the listing must not suggest otherwise.

## Images (ready)
- Screenshots, 1280×800, in English and Hebrew: store/screenshots/screenshot-1…4-{en,he}.png.
  1. A complex task on a sample chat page labeled "Claude Pro": the badge recommends Opus 5.6 instead of Sonnet 5.6.
  2. A short summary on a sample chat page labeled "ChatGPT Plus": the badge suggests a lighter level to save quota.
  3. The settings page. 4. Privacy.
- Small promo tile, 440×280: store/screenshots/promo-tile-{en,he}.png.
- Each chat image says it is an illustration of the real badge on a sample page, and that AIdeal is not affiliated
  with OpenAI, Anthropic or Google. The sample page imitates none of the three sites.
- To rebuild them after a change to the badge, the settings page or the icon: `node tools/store-shots.mjs`
  (one-time setup in that file's header). The images use the shipped strings.js and badge.js.

## Still needed before submitting
- A contact address in the privacy policy.
- A last check of the site selectors right before submitting, since ChatGPT changes its picker often.
