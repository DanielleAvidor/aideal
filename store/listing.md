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
- **Site access (chatgpt.com, claude.ai, gemini.google.com):** shows the recommendation badge next to the send button and reads the message box locally to detect the task type. On ChatGPT and Gemini it can switch the model when the user presses "Switch".

## Data use disclosures (Privacy practices tab)
- Collects: "Website content" (text typed in the message box), read locally only. Nothing is transmitted.
- Not sold, not used for purposes unrelated to the single purpose, not used for creditworthiness.
- Privacy policy URL: host privacy.html publicly (for example on GitHub Pages) and paste its address.

## Notes for the review
- No remote code. All logic ships in the package, including the small example-based detection model (src/examples-model.js, about 130 KB of weights, trained by tools/train.js).
- Optional use of Chrome's built-in Prompt API (Gemini Nano), which runs on device; used only when Chrome reports the model as available and the user hasn't turned it off. No extra permission is needed. Chrome downloads that model from Google only after the user presses the download button on the settings page.
- The extension is not affiliated with OpenAI, Anthropic or Google; the listing must not suggest otherwise.

## Still needed before submitting
- At least one 1280×800 screenshot (icons are done: icons/).
- A contact address in the privacy policy.
- Site selectors verified with the stage 0 prototype reports.
