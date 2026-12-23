# Changelog

Each release lists what changed for users first. Before a release, run `docs/LIVE-CHECK.md` and note the result here.

## 1.0.12 (23 Dec 2026, store submission candidate)

Live check: run `docs/LIVE-CHECK.md` before uploading.

- With no plan chosen, AIdeal reads the plan from the site's own model menu the first time it opens: the options it
  lets the account pick (Claude, Gemini, ChatGPT's older picker) or ChatGPT's level slider (Free has two levels).
  Before, a Plus account left on "not chosen" was read as Free, so the badge suggested Think, which Plus doesn't
  offer, and the switch failed (live check, 23 Dec).

## 1.0.11 (22 Dec 2026)

Live check: not yet run on this build; run `docs/LIVE-CHECK.md` before uploading.

- Switching is safer: while a switch runs, Enter and the send button are held back and the badge asks to press Enter
  again; typing stops the switch and the keystrokes stay in the message box; a switch that fails after changing
  something is undone once, or the badge says where the picker ended up. Escape goes to the site's menu, never to
  the message box.
- The badge no longer hides for ordinary messages that matched the distress patterns: "purge the cache",
  "worthless rows", "hit me up", "beats me why", "my cat touched me". Violence and touching need a person doing it,
  "hopeless" and "worthless" need the first person, and "purge" needs an eating context.
- Screen readers hear the badge once typing pauses, not every 300 ms while typing.
- Faster on long chats: the picker's label is read once per evaluation instead of about ten times, the badge isn't
  moved on page changes while it is hidden, and settings reload only when AIdeal's own keys change.
- The service worker ignores messages from anything but AIdeal before it handles any of them.
- Code and README agree: each site's `liveChecked` date replaces the old "unverified" notes; the page check report
  shows it. New: `docs/LIVE-CHECK.md`, the reviewer's test instructions in `store/SUBMIT.md`, this changelog.
- Measurement: `eval/sets/heldout9.js`, a 100-message set committed before its first run, is the clean number
  (type 89/100, difficulty 66/92). README numbers brought up to date.
- From manual tests (issues #3 to #6): the level ChatGPT shows only in an `aria-hidden` span ("Light") is read again;
  Claude's "Auto" is compared with the suggestion instead of being called an unknown model; Switch works when ChatGPT's
  model list names versions only ("GPT-6.2" for 6.2 Sol); correcting a task type AIdeal had learned undoes it at once.
- Bug sweep (23 Dec), all on fake pages: the badge goes when the editor clears the box itself (select all +
  Backspace, cut, undo) or the site moves to another chat (issue #2), and a hand-picked type ends with its draft;
  the next draft after a message with no badge still switches by itself; with no plan chosen, "Thinking" no longer
  reads as a paid plan; labels with "·", "New", "Beta" or "(Latest)" and odd hyphens ("Extra‑High") read right, so
  the current model isn't called older and a working switch isn't reported as failed; Claude's older models are
  named as themselves; image, file, video and research limits no longer mark the model used up; "almost out" is low,
  not used up; reset dates in Hebrew and in numbers, "noon", "5 p.m." and "in 2h" are read, and UTC times are right
  in every time zone; a correction on "write" is learned with the word after it; "My quota is back" works on Gemini
  in Hebrew; the settings page names models and drops "low" marks after 3 hours; the "why" hint survives a greeting;
  ChatGPT's level names are also read in Hebrew (not yet seen live).
- Removed dead code (message counting in `src/quota.js`). Tests: 73 (54 before), including the service worker, switching while
  the user types, and the distress false positives.

## 1.0.10 (22 Dec 2026)

Safer on health, law, money and distress; locked and new models; the plan defaults to free; the difficulty model
retrained on the new request cleanup.

## 1.0.9

Routine SQL and pandas no longer go to the strongest model; best fit says when less is enough.

## 1.0.8

Fewer over-strong picks, step-downs from top models, better labels.

## 1.0.7

The badge no longer goes silent in a long chat.

## 1.0.6

First user feedback: visible picker label, work-plan levels, "Why this suggestion?", opt-in automatic switching.

## 1.0.5 and earlier

ChatGPT's newer picker (model list and level slider), the retirement-notice button, Gemini's Hebrew menu, the badge
naming the current model, and the first live tests. See the git history before f197b01.
