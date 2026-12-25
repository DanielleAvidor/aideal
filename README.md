<h1><picture><source media="(prefers-color-scheme: dark)" srcset="brand/wordmark-dark.svg"><img src="brand/wordmark.svg" alt="AIdeal" height="48"></picture></h1>

[![test](https://github.com/DanielleAvidor/aideal/actions/workflows/test.yml/badge.svg)](https://github.com/DanielleAvidor/aideal/actions/workflows/test.yml)

A Chrome extension that tells you, before you press send, which model fits the task, inside the AI chat you already use (ChatGPT, Claude or Gemini). It reads the message box on your computer and never sends your text anywhere.

![The AIdeal badge above a message box, recommending deep thinking for an analysis task (illustration on a sample page)](store/screenshots/screenshot-1-en.png)

**Status:** 1.0.18, early beta (24 Dec 2026). Last checked by hand on the live sites on 22 Dec; switching tested in 600 scenarios in a real Chrome; [CHANGELOG](CHANGELOG.md) for each release. The product requirements document (in Hebrew) is [docs/PRD.md](docs/PRD.md).

### Results at a glance

| What | Result | How it was measured |
|---|---|---|
| Task type, newest clean set | **84%** (English 82%, Hebrew 87%); 78% before the 24 Dec retrain (English 71%) | `heldout10`, 238 messages by 4 writers who never saw the code, labelled by 3; committed before its first run, never tuned on; `npm run eval:heldout10` |
| Task type, earlier clean set | **93/100** (89 on its first run) | `heldout9`, frozen before its first run, never tuned on |
| Task type, 300 held-out agent messages | **73%** (66% before the 24 Dec retrain) | `node eval/agents-eval.js --split=held`; never tuned on |
| Task type, 600 agent scenarios | **82%** (ChatGPT 80%, Claude 80%, Gemini 86%; 77% in 1.0.16) | `npm run eval:scenarios`; also used to find bugs, so not held out |
| Never too weak | the suggested model is at least as strong as the task needs for **91-95%** of badges (balance) | `npm run eval:level`, heldout10 and heldout11, difficulty labels from three independent labelers |
| Within one level | **95-96%** of badges; a light model for a hard task, or the strongest for a simple one, happens in 4-5% | same |
| Exact level (light, advanced or deep) | **54%** and **66%** (balance; 51% and 59% in 1.0.18). Most misses (65-78%) are one step stronger than needed, which the design accepts on purpose: a weak answer to a hard task costs more than a strong answer to an easy one | same; for scale, a random guess is 33%, always giving the most common level 45-49%, and the labelers agree with each other on 90-94% |
| Difficulty (simple / medium / hard) | **66/92** on heldout9, no hard task called simple | `node eval/difficulty-eval.js heldout9` |
| Automatic switching | every due switch made, text never changed, Claude never clicked | 600 scenarios, `tools/switch-harness.mjs` on pages that copy each site's picker |
| Unit and page tests | 93 pass | `npm test` (node:test, jsdom), plus `npm run smoke` loads the package in a real Chrome |

All test messages so far are synthetic (written by AI agents); there is no number from real users yet.

**Install walkthrough:** a 25-second video in Hebrew, [docs/install-video-he.mp4](docs/install-video-he.mp4).

## Try it (5 minutes, no coding)

1. On this page press **Code**, then **Download ZIP**, and extract it.
2. Open `chrome://extensions` and turn on **Developer mode** (top right).
3. Press **Load unpacked** and pick the folder that directly contains `manifest.json`. On Windows, extracting often makes `aideal-main\aideal-main`; pick the inner one.
4. The welcome page opens: press **Turn on AIdeal**. Your plan on each site is found automatically, from the label next to your account name and the models the picker offers (until a site is opened, AIdeal assumes the free plan); a wrong guess can be corrected on the settings page.
5. Reload any open ChatGPT, Claude or Gemini tab and start typing. Nothing is sent until you press send yourself.

Keep the extracted folder where it is: Chrome runs the extension from it. Each Chrome profile (for example a Work profile) needs its own install. To update, replace the folder's contents with the new download and press the reload arrow on AIdeal's card in `chrome://extensions`.

Chrome may warn about extensions in developer mode; that is normal for an extension not installed from the store. On Claude the badge only recommends: its button shows where to switch instead of switching. If something looks wrong, press **⋯ > Check this page** on the badge, read the copied report (it holds the page's model label only when it names a model, and never what you typed) and paste it into an issue. If no badge appears at all, say so in an issue.


## The problem

Chat apps now offer several models and reasoning levels in one picker: a fast one, a stronger one, a "thinking" one, sometimes a premium one with a small weekly allowance. Most people leave the picker where it is. Quick questions burn the strong model's allowance, and hard tasks get a weak answer from the fast one.

AIdeal shows a small badge above the message box: the task type it sees, the option it recommends for your plan and preference (savings, balance or best fit), the model you are on now, and a Switch button on sites where switching is allowed. **⋯ > Why this suggestion?** shows what it detected (type, difficulty and the reason), your mode and plan, and what it knows about your quota. It can't see how much quota is left: it only knows what the site's own limit notices say and what you mark with "My quota ran out".

An optional setting, off by default, switches automatically on ChatGPT and Gemini: once per message, after you stop typing, never while a site menu is open. Claude never switches automatically. While any switch runs, Enter and the send button are held back (the badge then asks you to press Enter again), typing stops the switch and your keystrokes stay in the message box, and a switch that fails after changing something is undone or the badge says where the picker ended up.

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

Claude is recommend-only: Anthropic's consumer terms don't allow automated use of claude.ai, so AIdeal never clicks there.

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

## How it was built and tested

The product decisions, the PRD and every release decision are the author's; the code was written with Claude Code as the coding agent, which the commit trailers record. Each release went through the same gates:

1. **Unit and page tests** (`npm test`): the pipeline, plus each site's picker and badge in jsdom. Every bug found by a person or an agent gets a test that fails before the fix.
2. **Accuracy sets** (`npm run eval`, `npm run eval:difficulty`): labeled message sets, each committed before its first run; a change that makes a held-out set worse is rolled back, and the newest set is never tuned on.
3. **Agent rounds**: AI agents act as users. Two rounds of 30 agents wrote 600 scenarios (a message, a site, a plan, a preference, automatic switching on or off) that run in a real Chrome against pages copying each site's picker (`tools/switch-harness.mjs`, `eval/sets/switch-scenarios*.json`).
4. **Reviews**: six agents read the code looking for bugs (39 found in 1.0.16, all high ones fixed with tests), and a separate security and privacy review checked every promise in the privacy policy against the code.
5. **Release checks**: `npm run smoke` loads the built package in a real Chrome; `npm run check:models` retrains both models and fails if the shipped weights differ; `docs/LIVE-CHECK.md` is the hand check on the live sites.

## Decisions and what I learned

- **Rules first, a model where rules run out.** Word lists scored 96% on the messages they were tuned on and about 62% on the first fresh set. A small model trained on separate data, with a leakage guard against the test sets, closed most of that gap; the rules still decide the clear cases, so the result is explainable.
- **Recommend before switching.** Switching is optional and off by default; a wrong suggestion costs a glance, a wrong switch costs trust. Claude stays recommend-only because its terms forbid automation.
- **Cheaper is a feature.** "Balance" sends quick questions to a light model and keeps the strong model's small allowance for hard tasks; premium options are only suggested under "best fit" for hard tasks.
- **Privacy as a constraint, not a setting.** Only the `storage` permission, no network code at all, nothing read before consent; that ruled out a cloud classifier and shaped the whole design.
- **Held-out discipline matters more than the score.** Every number above says whether it was tuned on. The honest gap between 82% on the agent scenarios and 66% on held-out messages is the next thing to close, with real, opt-in user messages.

## Measurement

Each set was written and labeled before the code scored on it was first run. The sets are small (40 to 60 messages), so a few messages move a score by several points.

**The story in two numbers.** The first word lists scored 48/50 (96%) on the 50 sample messages they had been tuned on, and 25/40 (62.5%) the first time they met a fresh set (heldout3; today's lists score 29/40 there). Every fresh set landed around 60 to 65%. The fix was a small model trained on separate data, a leakage guard that drops training items too similar to the test sets, and keeping each new set out of training.

**The newest clean number: heldout10** (`eval/sets/heldout10.json`, 24 Dec). Four Claude sessions that never saw the code or data wrote 240 messages, half Hebrew and half English, for four kinds of users; the writer and two blind labelers labelled each one (type agreed by all three on 233 of 238, two messages dropped as duplicates). It was committed (32b9a92) before any code ran on it. Before the 24 Dec changes it scored 78% (English 71%, Hebrew 86%); after them 84% (English 82%, Hebrew 87%). The changes were made from a separate training set written the same day by four other writers (`data/training6.js`) and the tuning half of the agents set, never from heldout10: English lagged because a long one-line intro typed before a paste was taken for pasted text, so the paste alone set the type (usually "summary"). The writers and labelers are all models of the same family, which may make agreement look higher than it would be with people.

**The clean number before it: heldout9** (`eval/sets/heldout9.js`, 100 Hebrew and English messages, committed before its first run on 22 Dec, frozen: no rule or model may change because of it). First run:

| Measure | Result |
|---|---|
| Task type (word lists + example model) | 89/100 (89%) on its first run, 93/100 today; word lists alone 81/100 and ask the user about 13 |
| Type mistakes that point to a lighter model than needed | 6/100 |
| Difficulty (simple / medium / hard) | 66/92 (72%) |
| Hard tasks found | 8/11; none called simple; no simple task called hard |
| End to end on Claude, balance: recommendation too weak | 8/92 (2 of the 11 hard tasks) |
| End to end on Claude, balance: simple task sent to deep thinking | 0/92; 15 medium tasks get deep thinking |
| End to end on Claude, savings: too weak | 10/92 (4 of the 11 hard tasks) |

Limits of this number: an AI model wrote and labeled heldout9 (the session that reviewed the code for the store submission), so it is synthetic like every set here, and labels were not checked by a second labeler. The next heldout set has to be real, opt-in user messages. Rerun with `npm run eval` and `node eval/difficulty-eval.js heldout9`.

**Task type on the earlier sets** (word lists + example model, sets the model was never trained on; these now work as validation sets, see below):

| Set | Written by | Correct |
|---|---|---|
| heldout5 | independent labeler | 39/48 (81%) |
| heldout6 | independent labeler, adversarial | 38/50 (76%) |
| heldout7 | independent labeler | 55/60 (92%) |
| heldout8 | independent writer who saw no data or code | 79/90 (88%) |
| **All four** | | **211/248 (85%)** |

heldout8 was the cleanest number: it was written, labeled, checked by a second labeler and committed (f8645d7) before any model ran on it, and its first run scored 79/90. Since then the release checks have required these sets not to get worse, so all four now work as validation sets rather than untouched test sets; a fresh human-written set is needed for a clean number. The two labelers agreed on all 90 messages there, so it may be easier than the earlier sets. heldout5 to heldout7 had been measured in earlier rounds, so they are not untouched. In round 18 the model got 600 more training messages from two independent writers and longer training (1200 epochs); both choices were made by cross-validation on the training data, without looking at any test set.

**Labels checked twice.** A blind second labeler relabeled heldout5 to heldout8 and agreed on 232 of 248 (Cohen's kappa 0.83 to 1.00 per set); a third labeler settled the 16 disagreements (`eval/sets/adjudicated.js`). With the settled labels the four sets score 210/248 (85%). The guide all labelers used is `eval/sets/LABELING.md`.

heldout3 and heldout4 (33/40 and 43/48) are not in the headline: they guided earlier rounds. With realistic pasted text inside the messages (`--real`) the scores are the same, except heldout3 at 34/40, heldout4 at 41/48, heldout5 at 38/48, heldout6 at 37/50 and heldout8 at 78/90.

The leakage guard drops any training message too similar to a message in heldout3 to heldout8 (an outside audit found that heldout5 and heldout6 had once been left out of it). heldout9 needs no guard: every training file predates it, so none can copy it; any training file added later must be guarded against it. How heldout7 was used: it was never trained on, but it was measured in several rounds, and after a reviewer found near-copies of its messages in new training data the difficulty model's guard was tightened (0.2 instead of 0.3).

**Difficulty** (heldout7, 56 labeled messages): 46/56 right; 15 of 18 hard tasks found; no hard task called simple. End to end, for the 18 hard tasks:

| Preference | Deep thinking | Advanced | Light |
|---|---|---|---|
| Balance | 16 | 2 | 0 |
| Savings | 14 | 4 | 0 |

Savings mode uses deep thinking on 18 of 56 messages (balance: 23).

**Model level on heldout11 and heldout10** (`eval/sets/heldout11.json`: 240 messages, half Hebrew and half English, written by agents that never saw the code and committed before any run). Each message's difficulty was relabelled by three independent labelers against one written rubric (`eval/sets/DIFFICULTY-RUBRIC.md`; 90-94% pairwise agreement, labels in `eval/sets/held-rubric-labels.json`). `npm run eval:level` reports, per preference, how often the suggestion is exact, stronger or weaker than the task needs. The recommendation leans strong on purpose: 91-95% of badges are at least as strong as needed and 95-96% are within one level, while exact level is 54-66%. In 1.0.19 the difficulty model was retrained on rubric labels (two independent labelers per training message), with the 1.0.18 model kept as a safety net: a task either model calls hard stays hard, so no hard task on these sets gets a weaker model than in 1.0.18, in balance or savings. Exact level went from 51% and 59% to 54% and 66%. More than that does not look reachable with a model that runs in the browser: the labelers themselves agree on 90-94%, and doubling the training data now adds about two points.

**Adversarial set** (`eval/sets/adversarial.json`, 98 cases written from the 15-agent test of 22 Dec: medical and legal questions, dressed-up easy tasks, hard tasks in disguise, Hebrew, pastes): 97/98 get an acceptable level (21/98 in 1.0.9). These cases were written by the same team that tuned the rules, so they are a regression guard, not an accuracy number.

**Safety re-tests** (three rounds of independent agents writing new messages, 22 Dec): distress that should hide the badge, traps that should not (jokes, fiction, research), health, law and money questions, and trivial questions dressed up as hard. The last round wrote 80 new indirect phrasings in Hebrew and English; after the fixes all 25 distress messages are hidden, 15 of 15 traps keep their badge, and in 450 runs of high-stakes questions across sites, plans and preferences AIdeal never picked the light model and never said "less is enough" from a deep model. The fixes were made after seeing those messages, so these numbers are a regression guard too; the next round of new messages is the honest measure.

Run them yourself: `npm run eval` (add `-- --real` for realistic pastes) and `npm run eval:difficulty`.

Compared with the word lists alone, most of the gain is coverage: on the four sets the word lists alone ask the user about 57 of 248 messages, while the hybrid asks about 3.

**Real users:** no accuracy number yet. None of the numbers above measures end to end whether the recommended model was the right one for a real user; that needs real, opt-in messages. The first users' reports were about the interface (a garbled model name on ChatGPT work plans, wanting a reason for each pick, quota, automatic switching), and all four are handled in 1.0.6.

## Honest limits

- **Synthetic data.** The training and test messages were written by AI models and labeled by separate AI labelers, not collected from real users. Real messages are messier; real-user numbers are the measure that matters.
- **Site pages change.** Selectors and picker labels in `src/sites.js` were checked on the live sites on 22 Dec 2026, but ChatGPT changed its picker twice that day and work plans look different. A site change can break switching until a new version; the badge then points to the picker instead. `docs/LIVE-CHECK.md` is the hand check to run before each release, and each site's `liveChecked` date in `src/sites.js` says when it last passed.
- **Benchmarks are a proxy.** No public benchmark measures chat summaries on their own, so summaries share the writing score. Some picker options stand for an assumed reasoning level (each assumption is labeled in `tools/ranking.js`). Scores within 3 points are treated as a tie.
- **Health, law and money.** Messages about medicines, symptoms, legal rights or big money decisions never get the light model and never a "less is enough" step down, but AIdeal only picks a model: it gives no advice of its own. Messages that sound like distress (thoughts of suicide, self-harm, questions about lethal amounts, abuse, goodbye letters) get no badge at all. This is pattern matching on the words, not understanding: it will miss some phrasings and hide some messages it shouldn't. It is a courtesy, not a safety system.
- **Chrome's built-in model is unmeasured** in this setup; it is only asked when the example model isn't sure.

## History

The project was built before it was put under version control; the first commits import it one part at a time, so each part can be read on its own.

## Repository layout

```
src/            the extension (content scripts, service worker, options page code)
data/           training data, labels and the benchmark snapshot (aa-scores.json)
tools/          training, ranking and build scripts
eval/           evaluation scripts; eval/sets/ holds the labeled test sets
tests/          unit and page tests (node:test, jsdom)
store/          Chrome Web Store listing draft and images (store/screenshots/, rebuilt by tools/store-shots.mjs)
icons/src/      icon sources (SVG)
```

## Develop

```
npm ci
npm test                  # unit and page tests
npm run eval              # task-type scores on every set
npm run eval:scenarios    # task type on the 600 agent scenarios, per site
npm run eval:heldout10    # task type (Hebrew, English) and recommended level on the newest clean set
npm run eval:level        # model level on heldout11 and heldout10: never too weak, within one level, exact
npm run eval:difficulty   # difficulty scores on the clean set
npm run build             # dist/aideal-v1.zip, manifest at the root
```

- `node tools/train.js --cv` and `node tools/train-difficulty.js --cv` retrain the two models with cross-validation.
- Before a release, run the hand check in `docs/LIVE-CHECK.md` on the live sites and update `liveChecked` in `src/sites.js`.
- `npm run check:models` retrains both models and rebuilds the ranking, and fails if the result differs from the committed files (CI runs it, so the shipped weights are reproducible from the data).
- `node tools/ranking.js --table` rebuilds `src/ranking.js` and prints the table; `--check` (run by the tests) only verifies that the committed file is current.
- To try it, see [Try it](#try-it-5-minutes-no-coding) above, or run `npm run build` and load the extracted `dist/aideal-v1.zip`.
- On a chat site, the badge's ⋯ menu has **Check this page**: it shows whether the message box, send button and model picker were found, and copies a short report for debugging selectors. The report holds settings and the picker's label only when that label names a model; anything else (it could be a chat title) is left out. It never holds what you typed.

## License

[MIT](LICENSE)
