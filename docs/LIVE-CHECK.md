# Live check before each release

The page tests run on fake pages. ChatGPT, Claude and Gemini change their pages often, so before every release (and
right before a store submission) check the real sites by hand in a signed-in Chrome with the build you will ship.
It takes about 10 minutes. When every line passes, set `liveChecked` for that site in `src/sites.js` to today's date.

Load `dist/aideal-v1.zip` (after `npm run build`) with **Load unpacked**, turn AIdeal on, and set each plan in the
settings to the account you are testing with.

## Every site

- [ ] Type "Prove that the square root of 2 is irrational, step by step": the badge appears above the box, says
      Analysis, and names a model.
- [ ] **⋯ > Check this page** shows ✓ for the message box, the send button and the picker, and the picker label is
      a model name (not "label not shown").
- [ ] Type "thanks!": no badge.
- [ ] Clear the box: the badge goes away.
- [ ] Press **⋯ > Why this suggestion?**: the type, difficulty, mode and plan are right.

## ChatGPT and Gemini (switching)

- [ ] Press **Switch**: the picker moves to the named model and the badge says Switched.
- [ ] Press **Switch** and press Enter at once: the message is not sent; the badge says to press Enter again.
- [ ] Press **Switch** and keep typing: the letters land in the box, and the badge says it stopped.
- [ ] Turn on automatic switching in the settings, type a hard task and pause: the picker moves once, focus stays
      in the box, and the caret is where it was.
- [ ] ChatGPT only: test once with the newer picker (model list and level slider) if the account shows it.

## Claude (recommendations only)

- [ ] The button says where to switch and outlines the picker; it never opens the menu.

## Record

Write the date, the Chrome version, the accounts' plans and any failure in the release's CHANGELOG entry.
