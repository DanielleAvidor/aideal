<h1><picture><source media="(prefers-color-scheme: dark)" srcset="brand/wordmark-dark.svg"><img src="brand/wordmark.svg" alt="AIdeal" height="48"></picture></h1>

[![test](https://github.com/DanielleAvidor/aideal/actions/workflows/test.yml/badge.svg)](https://github.com/DanielleAvidor/aideal/actions/workflows/test.yml)

**Know which AI model fits your message before you press send, inside ChatGPT, Claude and Gemini.**

People on paid AI plans get several models in one picker, and most never touch it. Quick questions burn the strong model's small allowance, and hard tasks get a weak answer from the fast one. AIdeal is a Chrome extension that reads the message box on your computer, recommends the right model for this task, plan and preference, and switches in one click. Your text never leaves the browser.

**[Add to Chrome from the Chrome Web Store](https://chromewebstore.google.com/detail/lmalhppmkjohibofmpngiladfbiagabf)**

![AIdeal recommending a stronger model for a hard task on ChatGPT, a lighter one for an easy task on Gemini, and showing where to pick on Claude (real extension code on a sample chat page)](docs/demo.gif)

**Status:** 1.0.24, early beta. Version 1.0.17 is live in the Chrome Web Store, and 1.0.24 is the update I'm submitting. It fixes what 20 simulated users and two bug sweeps found on 29 Dec, including an automatic switch that a fast Enter could skip and confident advice in languages AIdeal doesn't read. It still misses my own release guardrail: on new sets written before any tuning, 11 of 97 and 9 of 99 hard tasks get a too-weak model, above the 5% limit. I'm shipping it because the live 1.0.17 is worse on the same sets (19 of 97 and 13 of 99) and has the bugs above. From 1.0.24 the release gate has two steps, set on 29 Dec after the 1.0.24 numbers were known: an update to the store needs no regression against the live version and no known severe bug; a public launch needs the 5% guardrail. Built from first PRD to store submission between 21 and 25 Dec 2026.

**Read next:** [5-minute product summary (English)](docs/PRD-summary-en.md) · [full PRD (Hebrew)](docs/PRD.md) · [how it was measured](docs/MEASUREMENT.md) · [try it](#try-it-5-minutes-no-coding)

## My role

I'm Danielle Avidor, and I own this product end to end. I found the problem, wrote the [PRD](docs/PRD.md), set the principles (suggest, don't decide; no message text leaves the browser; Claude stays recommend-only as a conservative reading of Anthropic's consumer terms on automation), defined the success metrics and stop conditions, and made every scope and release decision.

I built it AI-native. Claude Code wrote the code under my direction, which the commit trailers record. My job was the product and the quality gates: what "right" means for each task, how to measure it without fooling myself, and what blocks a release. AI agents worked as my test team: independent writers and blind labelers for the test sets, a 15-agent red team, two rounds of 30 agents that wrote 600 switching scenarios, a 40-agent QA round with 1,200 cases, and six code reviewers.

The lesson I'd bring to any team: my first word lists scored 96% on the messages they were tuned on and 62% on fresh ones. Since then every number here says whether it was tuned on.

## Results at a glance

| Question | Answer (1.0.24; level numbers unchanged from 1.0.23) |
|---|---|
| Does it read the task right? | **78%** on 238 fresh messages, on the first run. A fix round the same day, informed by that result, brought it to 84%, so 84% is a validation number, not a clean one. |
| Does it pick the right level? | **64-85%** exact, per site and mode, on 300 held-out cases from 10 new writers (fresh23, written blind and committed before any run; target 85%: met in 1 of 9 cells). 1.0.22 scored 63-81% on the same cases. On the older 40-writer set (qa40, no longer clean) it scores 81-89%. Most misses are a stronger model than needed. |
| Does it under-power hard tasks? | The miss that matters: on hard tasks, a weaker model in **11 of 97** on fresh23's held half (1.0.22: 19), 6 of 180 on qa40 (was 10), 13 of 53 on heldout11 (was 15) and 3 of 30 on heldout10 (was 5). On a third fresh set (fresh24, 10 more writers, `npm run eval:fresh24`), 9 of 99. The live 1.0.17 scores 19 of 97 and 13 of 99. **This still fails the 5% guardrail**, which now gates the public launch; see Status. |
| Does it break your chat? | **1,996** automated runs in a real Chrome, on pages that copy each site's picker and move focus as the live ones do: the text you typed never changed, and Claude was never clicked. 1.0.23 fixed letters lost when you keep typing or press Ctrl+V during an automatic switch (2 of 16 runs kept the text before, 16 of 16 now). |
| Privacy | One permission (`storage`) and no network code. Tests check that nothing is sent. |

All test messages so far were written and labeled by AI models (separate Claude sessions that never saw the code), not by real users. Real-user numbers are the next milestone. Method, every set and every number: [docs/MEASUREMENT.md](docs/MEASUREMENT.md).

## Try it (5 minutes, no coding)

The easiest way is [the Chrome Web Store](https://chromewebstore.google.com/detail/lmalhppmkjohibofmpngiladfbiagabf). To try the newest code from this repository instead:

1. On this page press **Code**, then **Download ZIP**, and extract it.
2. Open `chrome://extensions` and turn on **Developer mode** (top right).
3. Press **Load unpacked** and pick the folder that directly contains `manifest.json`. On Windows, extracting often makes `aideal-main\aideal-main`; pick the inner one.
4. The welcome page opens: press **Turn on AIdeal**. Your plan on each site is found automatically, from the label next to your account name and the models the picker offers (until a site is opened, AIdeal assumes the free plan); a wrong guess can be corrected on the settings page.
5. Reload any open ChatGPT, Claude or Gemini tab and start typing. Nothing is sent until you press send yourself.

Keep the extracted folder where it is: Chrome runs the extension from it. Each Chrome profile needs its own install. To update, replace the folder's contents with the new download and press the reload arrow on AIdeal's card in `chrome://extensions`. A 25-second install walkthrough in Hebrew: [docs/install-video-he.mp4](docs/install-video-he.mp4).

Chrome may warn about extensions in developer mode; that is normal for an extension not installed from the store. On Claude the badge only recommends: its button shows where to switch instead of switching. If something looks wrong, press **⋯ > Check this page** on the badge, read the copied report (it holds the page's model label only when it names a model, and never what you typed) and paste it into an issue.

## The problem

Chat apps now offer several models and reasoning levels in one picker: a fast one, a stronger one, a "thinking" one, sometimes a premium one with a small weekly allowance. The descriptions are vague, and the list grows with every release. Built-in automatic choice doesn't explain itself, ignores how much allowance is left, and ignores what the user cares about.

AIdeal shows a small badge above the message box: the task type it sees, the option it recommends for your plan and preference (savings, balance or best fit), the model you are on now, and a Switch button on sites where switching is allowed. **⋯ > Why this suggestion?** shows what it detected (type, difficulty and the reason), your mode and plan, and what it knows about your quota. It can't see how much quota is left: it only knows what the site's own limit notices say and what you mark with "My quota ran out".

An optional setting, off by default, switches automatically on ChatGPT and Gemini: once per message, after you stop typing, never while a site menu is open. Claude never switches automatically. While any switch runs, Enter and the send button are held back (the badge then asks you to press Enter again), typing stops the switch and your keystrokes stay in the message box, and a switch that fails after changing something is undone or the badge says where the picker ended up.

## Decisions and what I learned

- **Rules first, a model where rules run out.** Word lists scored 96% on the messages they were tuned on and about 62% on the first fresh set. A small model trained on separate data, with a leakage guard against the test sets, closed most of that gap; the rules still decide the clear cases, so every suggestion can be explained.
- **Recommend before switching.** Switching is optional and off by default; a wrong suggestion costs a glance, a wrong switch costs trust. Claude stays recommend-only as a conservative reading of Anthropic's consumer terms on automation.
- **Too strong beats too weak, on purpose.** A weak answer to a hard task costs more than a strong answer to an easy one, so when the extension is unsure it leans strong. Every attempt to cut "stronger than needed" raised "too weak" almost one for one, so I kept the lean and made the cost visible.
- **Cheaper is a feature.** "Balance" sends quick questions to a light model and keeps the strong model's small allowance for hard tasks; premium options are only suggested under "best fit" for hard tasks. Since 1.0.22 best fit also gives the level the task needs, with the strongest model at that level: 40 testers expected that, and the old "always the top model" matched 58% of their cases.
- **Privacy as a constraint, not a setting.** Only the `storage` permission, no network code at all, nothing read before consent. That ruled out a cloud classifier, and it caps accuracy: a browser-sized model won't match a server LLM, and I chose the privacy promise.
- **A test set is clean once.** The gap between 82% on scenarios that were also used to find bugs and 73% on held-out agent messages, and between 78% and 84% on heldout10, is why the 85% target was measured on cases committed before any 1.0.22 code ran on them. The rules were tuned to 86-91% on the other half; the clean half came in at 82-90%, and that is the number I report.

## What's next

1. **Beta with 5 to 10 paid-plan users for two weeks**, recruited outside my circle. Stop condition from the PRD: if fewer than 30% hit a quota wall at least once a week, the focus moves from saving quota to answer quality.
2. **Measure value, not just detection:** each participant sends 10 messages to both the recommended model and their default, and rates the answers blind.
3. **A local usage summary** on the settings page (suggestions, switches, corrections, no text) that testers can copy and send.
4. **Site rules in a remote file**, off by default, so a site redesign doesn't wait for a store update.

## How it works

Everything runs in the browser. The only API permission is `storage` (settings, "quota ran out" marks, options the site showed as locked and the plan read from its menu, never message text); site access is limited to chatgpt.com, claude.ai and gemini.google.com.

1. **What did you type?** `src/request.js` separates the request you typed from text you pasted (an email, an article, code), so pasted words don't change the verdict. It also drops greetings, courtesy and depth words ("step by step", "comprehensive") before judging how hard the task is.
2. **Task type** (`src/detect.js`), in three layers:
   - word lists and structure (`src/classifier.js`) decide the clear cases;
   - otherwise a small model trained on labeled examples (`src/examples.js`, 128 KB of int8 weights in `src/examples-model.js`);
   - otherwise, if the user has Chrome's built-in model downloaded, it is asked (`src/background.js`). Never for Hebrew, which it doesn't list as supported.
3. **Difficulty** (`src/difficulty.js`): fixed rules plus a second small model give simple, medium or hard.
4. **Decision** (`src/decision.js`): fixed rules pick a level (light, advanced, deep thinking) from the type, difficulty and preference, then the best-ranked option at that level on the user's plan. The same input always gives the same recommendation.
5. **Ranking** (`src/ranking.js`): a 0 to 100 score per picker option and task type, built by `tools/ranking.js` from seven public benchmarks published by [Artificial Analysis](https://artificialanalysis.ai) (copied into `data/aa-scores.json` on 22 Dec 2026). The extension never fetches anything.
6. **Badge** (`src/badge.js`): a closed shadow DOM positioned over the page, so it can't break the site's layout. Page reading and switching live in `src/page.js`; `src/content.js` wires them together.

```mermaid
flowchart LR
  T[Message box] --> R[request.js<br/>what you typed vs pasted]
  R --> C[classifier.js<br/>word lists]
  C -->|clear| D[detect.js<br/>task type]
  C -->|not sure| E[examples.js<br/>small trained model]
  E --> D
  D --> H[difficulty.js<br/>rules + small model]
  H --> X[decision.js<br/>level, then best option on your plan]
  P[Plan and preference<br/>storage] --> X
  K[ranking.js<br/>benchmark scores] --> X
  X --> B[badge.js<br/>recommendation and why]
  B -->|Switch, or automatic| S[page.js<br/>site's own picker]
```

## How each release is checked

1. **Unit and page tests** (`npm test`, 135 tests): the pipeline, plus each site's picker and badge in jsdom. Every bug found by a person or an agent gets a test that fails before the fix.
2. **Accuracy sets** (`npm run eval`, `npm run eval:level`): labeled message sets, each committed before its first run. Which sets are clean, which are validation and which only guard against regressions is in [docs/MEASUREMENT.md](docs/MEASUREMENT.md).
3. **Agent rounds**: AI agents act as users and write scenarios that run in a real Chrome against pages copying each site's picker (`tools/switch-harness.mjs`).
4. **Reviews**: agents read the code looking for bugs, and a separate security and privacy review checks every promise in the privacy policy against the code.
5. **Release checks**: `npm run smoke` loads the built package in a real Chrome; `npm run check:models` retrains both models and fails if the shipped weights differ; [docs/LIVE-CHECK.md](docs/LIVE-CHECK.md) is the hand check on the live sites.

## Honest limits

- **Synthetic data.** The training and test messages were written by AI models and labeled by separate AI labelers, not collected from real users. Labelers from one model family tend to agree with each other, so agreement is not a human ceiling. Real-user numbers are the measure that matters.
- **One real user so far.** A first user on a ChatGPT work plan sent four notes (a garbled model name, wanting a reason for each pick, a quota question, automatic switching); all four were handled in 1.0.6. Demand has not been validated with real users yet; that is the beta's job.
- **Site pages change.** Selectors and picker labels in `src/sites.js` were checked on the live sites on 22 Dec 2026, but ChatGPT changed its picker twice that day and work plans look different. A site change can break switching until a new version; the badge then points to the picker instead. Each site's `liveChecked` date in `src/sites.js` says when it last passed the hand check.
- **Benchmarks are a proxy.** No public benchmark measures chat summaries on their own, so summaries share the writing score. Some picker options stand for an assumed reasoning level (each assumption is labeled in `tools/ranking.js`). Scores within 3 points are treated as a tie.
- **Health, law and money.** Messages about medicines, symptoms, legal rights or big money decisions should never get the light model, but AIdeal only picks a model: it gives no advice of its own. Messages that sound like distress get no badge at all. This is pattern matching on the words, not understanding: it will miss some phrasings and hide some messages it shouldn't. It is a courtesy, not a safety system.
- **Chrome's built-in model is unmeasured** in this setup; it is only asked when the example model isn't sure.

## Repository layout

```
src/            the extension (content scripts, service worker, options page code)
data/           training data, labels and the benchmark snapshot (aa-scores.json)
tools/          training, ranking and build scripts
eval/           evaluation scripts; eval/sets/ holds the labeled test sets
tests/          unit and page tests (node:test, jsdom)
docs/           PRD (Hebrew), English summary, measurement, live check, demo
store/          Chrome Web Store texts (SUBMIT.md) and images (store/screenshots/, rebuilt by tools/store-shots.mjs)
brand/, icons/  wordmark and icon sources
```

The project was built before it was put under version control; the first commits import it one part at a time, so each part can be read on its own.

## Develop

```
npm ci
npm test                  # unit and page tests
npm run eval              # task-type scores on every set
npm run eval:scenarios    # task type on the 600 agent scenarios, per site
npm run eval:heldout10    # task type (Hebrew, English) and recommended level on heldout10
npm run eval:level        # model level on heldout11 and heldout10: at least as strong as needed, within one level, exact
npm run eval:qa40         # exact level per site and mode on the held half of the 40-agent QA
npm run eval:difficulty   # difficulty scores
npm run build             # dist/aideal-v1.zip, manifest at the root
```

- `node tools/train.js --cv` and `node tools/train-difficulty.js --cv` retrain the two models with cross-validation.
- Before a release, run the hand check in `docs/LIVE-CHECK.md` on the live sites and update `liveChecked` in `src/sites.js`.
- `npm run check:models` retrains both models and rebuilds the ranking, and fails if the result differs from the committed files (CI runs it, so the shipped weights are reproducible from the data).
- `node tools/ranking.js --table` rebuilds `src/ranking.js` and prints the table; `--check` (run by the tests) only verifies that the committed file is current.
- On a chat site, the badge's ⋯ menu has **Check this page**: it shows whether the message box, send button and model picker were found, and copies a short report for debugging selectors. It never holds what you typed.

## License

[MIT](LICENSE)
