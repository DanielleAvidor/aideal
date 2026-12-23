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

- [ ] **Plan from the account button (1.0.14).** With no plan chosen in the settings, open claude.ai and type a message. Expect: the settings page shows "Not chosen (detected: …)" with your plan. The account button's plan text ("Max plan") has not been seen live by AIdeal yet.

- [ ] The button says where to switch and outlines the picker; it never opens the menu.

## Bugs fixed in 1.0.11 (check each once; it was found on a fake page, not on the site)

Use a message that gets a badge, such as the proof above. "Expect" is what a pass looks like.

- [ ] **#2, every site.** Type, select all, press Backspace. Expect: the badge goes within a second. Repeat with
      Ctrl/Cmd+X instead of Backspace, and with Ctrl/Cmd+Z after typing one word.
- [ ] **#2, chat change, ChatGPT and Claude.** Type, then click another chat in the sidebar. Expect: no badge there
      until you type.
- [ ] **Hand-picked type, every site.** Type, set the type to Code in the badge's menu, clear the box, type a
      writing task. Expect: the badge says Writing, not Code.
- [ ] **After "thanks", ChatGPT or Gemini.** Turn on automatic switching, send "thanks!", then type the proof and
      pause. Expect: the picker moves once.
- [ ] **#3, ChatGPT Work tab** (if the account has it). Picker on a model with a level. Expect: the badge names
      the level ("… Light") and offers Switch.
- [ ] **#4, Claude.** Picker on Auto. Expect: "… instead of Auto", with no "a guess".
- [ ] **#5, ChatGPT.** Picker on an older model (Older models), press Switch to a current one. Expect: Switched.
- [ ] **ChatGPT label extras.** If the picker label ever shows "·", "New", "Beta" or "(Latest)": the badge must not
      call the current model older, and Switch must report Switched when the picker moved.
- [ ] **Claude older model** (if the menu lists one). Pick it. Expect: the badge names it as the picker does and
      never says ✓ for it.
- [ ] **Plan not chosen.** In the settings set ChatGPT's plan to "not chosen", picker on Thinking (Free account) or
      any model. Expect: no suggestion of a model the account doesn't have.
- [ ] **#6, every site.** Type "Write an email to my professor asking for a two day extension", set the type to
      Analysis twice (two drafts), then once back to Writing. Expect: the next draft says Writing. Then type
      "Write a birthday poem for my grandmother". Expect: Writing.
- [ ] **Quota notices.** Only if a site shows one: an image, file or video limit must not mark the model used up;
      "almost out" must show as low, not used up; a reset date in Hebrew must show the right day in the settings.
- [ ] **"My quota is back", Gemini in Hebrew.** Mark the current model used up (⋯ > My quota ran out), then ⋯ > My
      quota is back. Expect: the mark is gone from the settings page.
- [ ] **ChatGPT in Hebrew.** If ChatGPT shows Hebrew level names, the badge must read them (not disappear).
- [ ] **Settings page.** The data list names models as the badge does (no "xhigh" or "think"), and deleting a
      learned correction with the keyboard keeps focus in the list.

## Record

Write the date, the Chrome version, the accounts' plans and any failure in the release's CHANGELOG entry.
