# Changelog

Each release lists what changed for users first. Before a release, run `docs/LIVE-CHECK.md` and note the result here.

## 1.0.24 (29 Dec 2026)

Found by 20 simulated users (one persona each, from a first-time installer to a screen-reader user) and two bug sweeps.
Level accuracy is unchanged (fresh23 held: 11 of 97 hard tasks under-powered; fresh24 held: 9 of 99), so the release
guardrail is still missed; the owner chose to ship these fixes over 1.0.17.

- Automatic switching: an Enter pressed right after the last key is now held for the switch too (before, a send within
  about 250 ms went out on the old model). A pending switch no longer swallows an Enter after the message changed.
- Russian, Arabic and other languages AIdeal doesn't read get a short note and no advice or switch (a Russian "chest pain"
  message was sent to the light model).
- Safety and stakes: "kill my self" with a space and "nobody cares about me" hide the badge; "statute of limitations",
  "legally", "GDPR", contract redlines and Hebrew contract-risk asks count as legal; money questions without "?" count.
- Fewer wrong types: kidney function, import duties, a pet python, f(x) and "here's the gist" no longer read as code or a
  summary; derivations, estimators, redlines and itineraries read as analysis.
- Fewer wrong levels: pasted code to review or a backtrace is never light; converting pasted code isn't light; a fraction
  sum is not a word problem; "בית" and "משקל" in a story are no verse; "pricing page" headlines are no design task.
- Claude: the ⋯ menu asks whether one model or all ran out, a second model can be marked, and "My quota is back" for one
  model keeps the others. "Where to pick it" names the model and focuses the picker.
- Badge: menus open downward when there is no room above; "Why this suggestion?" has a Close button that keeps keyboard
  focus and names a reason at every level; "Press Enter again" stays until you act; a quota fallback reads "Use instead";
  button borders meet 3:1 contrast; free Gemini says once that its plan has a single model.
- Plans: a plan picked by hand is dropped once the account label changes, so it can't come back after a downgrade.
- Settings page: plan menus no longer cut off, Hebrew wording fixed, names isolated in the Hebrew data list, privacy link
  opens the English part from the English page. Privacy texts synced in both languages (29 Dec).

## 1.0.23 (26 Dec 2026)

Measured on a new set: 20 agents wrote 600 cases without seeing the code, all committed before any run. Changes were
chosen on half of the writers (b01-b10); the other half (b11-b20) is report-only (`npm run eval:fresh23`). On that half,
hard tasks given less than deep thinking fell from 19 to 11 of 97, and exact level per site and mode is 64-85% (1.0.22:
63-81%). Both are still short of the release guardrail (at most 5%) and the 85% target, so this version is not for the
store either.

- Typing or pressing Ctrl+V while an automatic switch runs keeps every character, in order. Before, a site menu that
  handed focus back to its button after closing could swallow the next letters, and a paste went into the menu.
- A long ask typed before pasted code, or after a pasted text, is read as the request. Before, it was dropped and the
  badge waited for an ask that was already there. A short plain ask under pasted code or data ("sort by revenue",
  "refactor this", "תמיין לפי הכנסות") is read too.
- Fewer hard tasks get a weaker model: the difficulty model was retrained with the tune halves of the two 26 Dec QA
  sets. A summary of a paste is hard only for a reason in the ask (a contract to check, why sources disagree).
- In a narrow window (half a laptop screen, zoom 200%) the badge wraps onto two lines instead of running off the screen.
- After the extension is updated, a tab that was open says "AIdeal was updated. Refresh this page to keep using it here"
  instead of going quiet.
- "Why this suggestion?" says whether the plan was chosen in settings, found on the site or assumed, and keeps model
  names in order in Hebrew.
- The settings page shows the plans found right after "Turn on AIdeal", and a hand-picked plan the account label has
  since replaced shows as Automatic. An old account label no longer beats what the picker and menu show today.
- A ChatGPT limit on a model ("the Plus plan limit for GPT-6.2 Sol") covers all its levels; "My quota ran out" on Claude
  marks every Claude model, since they share one limit.
- Options shown locked, the plan read from the site and quota marks are deleted once they expire (3 days, 30 days, and
  when the limit resets), as the privacy policy says. The English policy now says when the account label replaces a
  plan picked by hand.
- "Best fit" in settings says when it differs from Balance.
- "לגמור את הכל הכי מהר" in a scheduling question no longer hides the badge as distress.

## 1.0.22 (26 Dec 2026)

From a QA round with 40 agents: each wrote 30 cases (10 per site) with the level each mode should pick, and checked
automatic switching in a real Chrome on sample pages. The rules were chosen on half the cases (a01-a20) and measured
once on the other half (a21-a40), committed before that run: exact level from the light model, per site and mode,
59-84% in 1.0.21 and 82-90% now; 6 of 9 cells reach 85% (`npm run eval:qa40`). Not for the store: hard tasks given a
weaker model rose (see the last line), which fails the release guardrail; the next store update waits for 1.0.23.

- Best fit now gives the level the task needs, on the strongest model at that level (premium models too for a hard
  task). Before, it took the top-ranked model for the task type, so medium writing, code and analysis went to deep
  thinking and never stepped down. It is never lower than balance.
- Fewer medium tasks read as hard: explaining, comparing or listing pros and cons makes a task hard only when the
  example model leans that way too. Read as hard now: poems or songs with rhyme and meter (written or translated),
  going through a contract or lease for what could hurt you, translations whose legal meaning must stay exact,
  security reviews, a letter from a bank or court with "anything to worry about", errors from production, slow
  queries at scale, logic puzzles and differential equations. A description typed before pasted code counts too.
- "Summarize in 2 lines: …" and "translate to English: …" with the text on the same line are light jobs again; plain
  questions ("whats the difference between OKR and KPI") are quick ones; a plain question or a request for one line
  of text no longer shows "?".
- A plan set to "Not used", or chosen by hand, holds after the account label is read; the label wins only when it
  changes (an upgrade or cancellation).
- Emergencies count as high stakes in more words (heart attack, choking, a head injury, bleach, an allergic reaction,
  in English and Hebrew); "Sue", "technical debt" and "swim strokes" no longer do.
- Picture requests are told apart from text about a picture: a film logline, a shot list or alt text gets advice.
- Quota notices: a "few messages left until 3 PM" notice stays a warning; Hebrew times of day ("9:30 בערב") are read
  right; a file name in the message box is no notice.
- Automatic switching: a message sent before the switch is held until it finishes; a stopped switch can run again;
  one more switch up is allowed when the task turns out harder; a new chat's undo is kept.
- On a premium option (Pro, Extra High), savings steps down to the regular option at the same level; balance stays.
- Hidden direction marks in model names are ignored, and 6.10 counts as newer than 6.3.
- After a 20-agent QA of this version (bugs, usability, promises):
  - High stakes now also for heat stroke, "isn't breathing", "won't wake up", overdoses ("took 30 of her sleeping
    pills", "לקחתי 20 כדורי אקמול"), drug interactions, a child's dose by age, Hebrew generic drug names, index funds
    and ETFs in the plural, and a pasted diagnosis or lease with "what does this mean?". "Cancer" at the start of a
    sentence and "file the appeal" count again; cache eviction is no eviction.
  - More ways of saying "I want to die" hide the badge; a story about such a character, leaving social media and a
    resignation letter no longer do.
  - The new hard rules fire only in context: "מחרוזת" (a string) and "משקל" (weight) are no verse, a plain rhyming poem
    is not hard, "Sonnet" the model is no sonnet, a policy typo check is no contract review, a bank letter is checked
    only when pasted or a legal notice, and "exploit my free time" is no security review.
  - "Summarize this: … should I take it?" keeps its question; a description with commas typed before pasted code
    counts; prose with commas is no pasted data.
  - Switching: switching back by hand on a new chat's page holds for that message; a held Enter always gets "press
    Enter again", and goes through when a menu is open; "Switched" is no longer wiped at once on Google AI Plus; the
    badge follows a model picked in the site's own menu.
  - Quota: "12 בלילה", "8 בבוקר" and "יומיים ו-3 שעות" are read right; "limit of 3 images" is a tool limit.
  - Both models retrained from the repo, so `npm run check:models` passes again.
- Other measured sets: heldout10 exact level in balance 54% -> 61%, heldout11 66% -> 71%; hard tasks given a weaker
  model 3 -> 5 of 30 and 12 -> 15 of 53 (`npm run eval:level`).

## 1.0.21 (25 Dec 2026)

- New wordmark: "AIdeal" is written in a serif face with "AI" in purple, so it reads as "AI + deal" and not "Aldeal". It appears on the settings page, in the README and in the store images. The icon is unchanged.

## 1.0.20 (24 Dec 2026)

- The plan is read as soon as a site shows it, with nothing typed: the account label (looked for again for a few seconds while the page draws), or, on a site without one, a paid-only option in the picker. Before, a fresh install showed "not found yet" until a message was written.
- The settings page shows the plan first, with what was found on each site ("Found: Plus, today"); the menu only corrects it.
- Note: tabs opened before installing or updating AIdeal need one refresh.

## 1.0.19 (24 Dec 2026)

- The plan on each site is found automatically: the plan word next to the account name wins over a plan picked by hand and is read again on every visit, so an upgrade or cancellation is picked up. Picking a plan moved from the first steps of the settings page to a card for correcting a wrong guess.
- Difficulty, and so the model level, follows one written rubric (`eval/sets/DIFFICULTY-RUBRIC.md`). Exact level on the clean sets 51% -> 54% and 59% -> 66%; no hard task gets a weaker model than in 1.0.18 (the 1.0.18 model is kept as a safety net). Short requests for concurrent code count as harder.
- README: model level shown as never too weak, within one level and exact, with baselines. `npm run eval:level` and the heldout11 clean set.

## 1.0.18 (24 Dec 2026)

- Task-type detection, measured on heldout10, a new clean set of 238 messages committed before its first run: 78% to
  84% (English 71% to 82%, Hebrew 86% to 87%); the older held-out agent half 66% to 73%.
  - A long one-line intro typed before a paste ("I wrote this essay…", "our sensors die in 3 months…") is read as the
    request, not as pasted text; this was most of the gap in English.
  - A paste whose typed request asks for something else (a reply, a fix, a review) gets no summary hint; "don't
    summarize" and "אל תסכם" no longer count as asking for one.
  - "Do it again", "same but for March", "תמשיך מאיפה שעצרת", "כמו קודם אבל…" are follow-ups that need the chat.
  - Asking for a keyboard shortcut is a quick question.
  - The example model is retrained with 449 new messages (data/training6.js), written by four writers who never saw
    the code and kept only where a blind labeler agreed, guarded against heldout10.
- Before release (24 Dec), the remaining medium and low findings:
  - After a switch started from the badge's button, focus and the caret go back to the message box; a key typed just
    after the switch landed no longer reports it as stopped; the switch clicks only rows inside the open menu.
  - An Enter or click that the page makes up is no longer counted as a send.
  - Two tabs saving at once no longer drop each other's detected plan, locked options or quota marks (3 of 10 runs
    lost one before); a write that started before "Delete all data" no longer brings data back.
  - Settings page: focus stays on the control the user was on when a chat tab changes something; after deleting an
    item focus moves to the next one; "Everything deleted" stays and is announced.
  - An older premium option ("5.6 Pro") is treated like the current one: a simple question goes to the regular deep
    option, and Pro to High is a step down, which switches by itself only under savings.
  - A long paste with no question mark no longer takes most of a second to check.
  - The badge's "Why" line names Gemini plans in Hebrew.
  - Store images re-rendered with the current badge and settings text; store texts and privacy policy aligned.
  - New: `npm run eval:scenarios`, task-type accuracy on the 600 agent scenarios per site (82%).

## 1.0.17 (24 Dec 2026, submitted to the Chrome Web Store)

- Round 2 of the 30-agent test (new scenarios on 1.0.16): a thank-you with what it was for ("תודה רבה על העזרה
  בשיעורי הבית אתמול!") shows no badge; "what does this error mean?" and "what's the difference between let and
  const?" count as simple, so savings no longer switches up to Think for them; a Hebrew request for a distributed
  system in Go is code, not writing. A request in parts ("a short email, then a Bash backup script") is read by its
  heaviest part, not its first. Follow-ups like "קצר יותר" or "now in English" show nothing and never switch. "I feel
  worthless" in Hebrew counts as feelings, with no advice. A thanks that says what it was for shows no badge.
- More sadness and worry in Hebrew ("אני כל כך עצובה היום", "לא ישנה כבר שבוע מרוב דאגה") gets no advice and no
  switch; sadness next to a real question or task ("...but please prove...", "רק שאלה קטנה: ...?") is still advised.
  "Merci", "gracias", "danke" and other thanks show no badge.
- Bug hunt (6 code reviewers, 39 findings; all 7 high ones fixed):
  - Pausing AIdeal, choosing "none" or deleting all data while an automatic switch waited no longer lets it fire. It
    also no longer overrides a model the user picked by hand meanwhile, waits instead of giving up when a menu is
    open, and following a later suggestion by hand no longer turns automatic switching off for the chat.
  - The plan on the account label is read and stored only after consent and while AIdeal is on; draft text no longer
    reaches Chrome's built-in model after a pause.
  - A thanks followed by a new ask ("Thanks! Now summarize…") is a task again; feelings next to a task ("I'm
    overwhelmed, help me prioritize…") get advice; "panic attack" as a topic, a phone that "died", "כל קורס" and
    "לא מצליח יותר להתקמפל" are no longer taken for distress.
  - "She's acting funny" after a dose keeps the medicine on the careful side; "implement a lock-free queue" is no
    quick question; a "30 minute video call", port numbers and "how many features" no longer count as hard.
  - Picker: an option whose description says "Upgrade your workflow" can be switched to; a failed switch goes back to
    the model it started on; typing in another field during a switch stays there; Hebrew "חשיבה" is Think.
  - Settings page: options named as your plan names them, detected plans older than 30 days left out.
  - A run of blank lines in a paste no longer freezes the tab.
- Security and privacy review (code, permissions, storage, store texts): no network, no message text stored or sent,
  nothing read before consent. Fixed: Switch never clicks a row the menu shows as locked or as an upgrade offer; the
  built-in model is not asked while AIdeal is paused, and the background checks consent and pause itself; the privacy
  policy, store texts and consent text now say the plan is also read from the label next to the account name.

## 1.0.16 (24 Dec 2026)

- Settings page: a site with no plan chosen read "Not chosen (counts as free)" right after install, before AIdeal had
  seen the site, which looked like it never checks (user report, 24 Dec). It now reads "Not chosen (detected when you
  open the site)", and the page shows "detected: Plus" as soon as a chat tab is open.

## 1.0.15 (23 Dec 2026)

- Tested by 30 AI agents (not real people): 300 scenarios on the built package in a real Chrome, on pages that copy
  each site's picker, with "Switch automatically" ticked or left off on the real settings page
  (`tools/switch-harness.mjs`, scenarios in `eval/sets/switch-scenarios.json`). With it on, AIdeal switched by itself
  every time a switch up was due (ChatGPT 42 of 42, model and level; Gemini 27 of 27); with it off the picker never
  moved (46 of 46); the Switch button worked 47 of 47; Claude's picker was never clicked (88 of 88).
- Savings: automatic switching now also steps down by itself (Extra High to Light for "what's the capital of
  Australia?"). Under balance and best a step down stays a suggestion.
- ChatGPT Plus and Pro: the light level is named "6.2 Sol Light", as the menu shows it, not "Instant".
- Sadness, grief, loneliness or being overwhelmed, with no task in the message, get no advice and no switch ("I can't
  stop crying and I feel so alone" switched Gemini to Helium).
- Greetings with a name or a day ("hello Claude!", "היי, מה שלומך היום?") show no badge.
- "Write an algorithm", "תכתוב לי ניתוח מעמיק", a distributed lock in Go: code or analysis, not writing. Hebrew
  counting questions ("בכמה דרכים...") are analysis. "Fix the spelling: '...'" is no longer taken for a follow-up.
- Restructuring a large legacy codebase ("2,000-line", "migration plan") counts as a hard task.

## 1.0.14 (23 Dec 2026)

- With no plan chosen, the plan is read from the label the site prints next to the account name ("Plus" in ChatGPT's
  sidebar, "Pro" by Gemini's avatar, "Max plan" in Claude's account button), on every page load. Before, it was read
  only when the model menu was opened, so a paid user who never opened it saw "not chosen (counts as free)" on every
  site (user report, 23 Dec). The settings page shows the plan found ("Not chosen (detected: Plus)").
- From a real ChatGPT chat on 6.2 Sol Medium (user report, 23 Dec): "a crazy website with lots of features" and "a
  2-minute 3D movie" now get High (a big build, planning a long film); "create a detailed picture, which model would
  you recommend?" gets the picture note instead of "Instant is enough"; "היי מהשלומך" shows no badge.

## 1.0.13 (23 Dec 2026)

- The settings page of 1.0.12 did not load: an apostrophe in an English text ended its quoted string, so Chrome
  showed "Unexpected identifier 's'" and the page stayed blank. Fixed. No test loaded that page, so nothing caught it.
- Now three checks guard against this: a test that parses every shipped script, a test that loads the settings page,
  and `npm run smoke`, which loads the built ZIP in a real Chrome (in CI too) and fails on any error in the service
  worker, the settings page or the content scripts on ChatGPT-, Claude- and Gemini-like pages.

## 1.0.12 (23 Dec 2026, not uploaded: its settings page failed to load)

Live check: run `docs/LIVE-CHECK.md` before uploading.

- With no plan chosen, AIdeal reads the plan from the site's own model menu the first time it opens: the options it
  lets the account pick (Claude, Gemini, ChatGPT's older picker) or ChatGPT's level slider (Free has two levels).
  Before, a Plus account left on "not chosen" was read as Free, so the badge suggested Think, which Plus doesn't
  offer, and the switch failed (live check, 23 Dec).

A 10-agent review of this build (23 Dec) found about 40 issues. Fixed:

- Plan guess: a guess older than 30 days is dropped; upgrade pills, "Upgrade to Pro" rows and usage-limit locks no
  longer make a paid account look free; the higher of the picker's plan and the menu's plan wins; Gemini with no
  locked rows counts as free only when every open option is free. "Not chosen" in the settings says which plan was
  read ("Not chosen (detected: Plus)") and can always be picked again.
- ChatGPT: the menu's top line is read only when it names a model or level, a model row isn't clicked again when its
  levels are already showing, and GPT-6.1 Terra counts as a current model.
- Claude: a quota notice that names no model covers every model even on Auto; "Claude 5.10" counts as newer than 5.6;
  the badge says "step down" when the advice is a lighter model.
- Gemini: the current model shows by its Hebrew name in a Hebrew menu.
- Quota notices: a version or a price is no longer read as a date ("Opus 4.5", "$20.00"), a date already past falls
  back to the 5-hour default, "7.30pm" and Hebrew times ("2 בצהריים", "8 בערב") are read, limits on a tool (Deep
  Research, images) no longer mark a model as used up, an upgrade ad that also says the limit was reached still
  counts, and "approaching / almost out" is read as low, not out.
- Distress: everyday words now hide the badge ("everyone would be fine if I just wasn't here", "want to disappear",
  "בא לי פשוט להירדם ולא להתעורר", "אני מעמסה", "לסיים את הכל"), while "hang a mirror for good", "the laptop doesn't
  wake up from sleep" and "the job will die if memory spikes" still get a badge.
- High-stakes questions now caught: a child who swallowed pills or a battery, sudden speech or face changes, blood
  sugar with a number, misspelled antibiotics, a landlord who changed the locks, an employer who won't pay overtime,
  a court summons, a deposit that isn't returned.
- Greetings and thanks ("hi", "בוקר טוב", "היי מה קורה", "תודה אחי עזרת מלא") show no badge; "give me an idea for
  dinner" is a quick question.
- While the reply streams, the badge waits for typing to pause instead of being reset by every change; a correction
  made just after moving to another chat is kept for the right chat; cut, undo and redo update the badge; a
  correction key keeps only a fixed kind of output ("cover letter"), never other words of the message.
- A larger test (23 Dec): 50 agents wrote 600 messages and 50 other agents labeled each one three times
  (eval/sets/agents600.json; full agreement 96% on type, 89% on difficulty). Tuned on the 300 messages of odd-numbered
  writers only; the other 300 are a held-out test. On the held-out half: task type 64% -> 67%; balance exact level
  54% -> 56%, too weak 3% -> 3%, one level or more above the need 40% -> 39%. On heldout9: balance exact 64% -> 71%,
  too expensive 26% -> 21%, too weak 10% -> 9%. A simple code task may now use the light model (balance and savings),
  the type model also learns from the tuning half, a long paste no longer makes a request a summary when the typed
  request asks for something else, and distress in everyday words is caught in 40 of 40 new cases (was 18), with no
  false alarm on 40 look-alikes. Retraining the difficulty model on the new data was tried and left out: it lowered
  "too expensive" to 34% but sent more hard tasks to a weaker model.
- Settings: the data list shows the plan read from each site and the options it showed as locked, each with its own
  delete button; the privacy texts say that the menu is read for the plan. The "AIdeal is on" line is announced and
  focus moves to the pause switch.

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
