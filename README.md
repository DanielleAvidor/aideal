# AIdeal

[![test](https://github.com/DanielleAvidor/aideal/actions/workflows/test.yml/badge.svg)](https://github.com/DanielleAvidor/aideal/actions/workflows/test.yml)

A Chrome extension that tells you, before you press send, which model fits the task, inside the AI chat you already use (ChatGPT, Claude or Gemini). It reads the message box on your computer and never sends your text anywhere.

![The AIdeal badge above a message box, recommending deep thinking for an analysis task (illustration on a sample page)](store/screenshots/screenshot-1-en.png)

**Status (1.0.9, 22 Dec 2026):** tested on the live sites in a signed-in Chrome. Switching on ChatGPT's new picker passed 20 of 20 model and level combinations, Gemini switching works with its Hebrew menu, and Claude gets recommendations only. A first round of real users is under way; their reports so far are fixed (see the changelog in the commits).

**Install walkthrough:** a 25-second video in Hebrew, [docs/install-video-he.mp4](docs/install-video-he.mp4).

## Try it (5 minutes, no coding)

1. On this page press **Code**, then **Download ZIP**, and extract it.
2. Open `chrome://extensions` and turn on **Developer mode** (top right).
3. Press **Load unpacked** and pick the folder that directly contains `manifest.json`. On Windows, extracting often makes `aideal-main\aideal-main`; pick the inner one.
4. The welcome page opens: press **Turn on AIdeal** and choose your plan for each site.
5. Reload any open ChatGPT, Claude or Gemini tab and start typing. Nothing is sent until you press send yourself.

Chrome may warn about extensions in developer mode; that is normal for an extension not installed from the store. On Claude the badge only recommends: its button shows where to switch instead of switching. If something looks wrong, press **⋯ > Check this page** on the badge and paste the copied report into an issue. If no badge appears at all, say so in an issue.


## The problem

Chat apps now offer several models and reasoning levels in one picker: a fast one, a stronger one, a "thinking" one, sometimes a premium one with a small weekly allowance. Most people leave the picker where it is. Quick questions burn the strong model's allowance, and hard tasks get a weak answer from the fast one.

AIdeal shows a small badge above the message box: the task type it sees, the option it recommends for your plan and preference (savings, balance or best fit), the model you are on now, and a Switch button on sites where switching is allowed. **⋯ > Why this suggestion?** shows what it detected (type, difficulty and the reason), your mode and plan, and what it knows about your quota. It can't see how much quota is left: it only knows what the site's own limit notices say and what you mark with "My quota ran out".

An optional setting, off by default, switches automatically on ChatGPT and Gemini: once per message, after you stop typing, never while a site menu is open. Claude never switches automatically.

## How it works

Everything runs in the browser. The only API permission is `storage` (settings and "quota ran out" marks, never message text); site access is limited to chatgpt.com, claude.ai and gemini.google.com.

1. **What did you type?** `src/request.js` separates the request you typed from text you pasted (an email, an article, code), so pasted words don't change the verdict.
2. **Task type** (`src/detect.js`), in three layers:
   - word lists and structure (`src/classifier.js`) decide the clear cases;
   - otherwise a small model trained on labeled examples (`src/examples.js`, 128 KB of int8 weights in `src/examples-model.js`);
   - otherwise, if the user has Chrome's built-in model downloaded, it is asked (`src/background.js`). Never for Hebrew, which it doesn't list as supported.
3. **Difficulty** (`src/difficulty.js`): fixed rules plus a second small model give simple, medium or hard.
4. **Decision** (`src/decision.js`): fixed rules pick a level (light, advanced, deep thinking) from the type, difficulty and preference, then the best-ranked option at that level on the user's plan. The same input always gives the same recommendation.
5. **Ranking** (`src/ranking.js`): a 0 to 100 score per picker option and task type, built by `tools/ranking.js` from seven public benchmarks published by [Artificial Analysis](https://artificialanalysis.ai) (copied into `data/aa-scores.json` on 22 Dec 2026). The extension never fetches anything.
6. **Badge** (`src/badge.js`): a closed shadow DOM positioned over the page, so it can't break the site's layout. Page reading and switching live in `src/page.js`; `src/content.js` wires them together.

Claude is recommend-only: Anthropic's consumer terms don't allow automated use of claude.ai, so AIdeal never clicks there.

## Measurement

Each set was written and labeled before the code scored on it was first run. The sets are small (40 to 60 messages), so a few messages move a score by several points.

**The story in two numbers.** The first word lists scored 48/50 (96%) on the 50 sample messages they had been tuned on, and 25/40 (62.5%) the first time they met a fresh set (heldout3; today's lists score 27/40 there). Every fresh set landed around 60 to 65%. The fix was a small model trained on separate data, a leakage guard that drops training items too similar to the test sets, and keeping each new set out of training.

**Task type today** (word lists + example model, on sets the model was never trained on):

| Set | Written by | Correct |
|---|---|---|
| heldout5 | independent labeler | 36/48 (75%) |
| heldout6 | independent labeler, adversarial | 36/50 (72%) |
| heldout7 | independent labeler | 55/60 (92%) |
| heldout8 | independent writer who saw no data or code; first run | 79/90 (88%) |
| **All four** | | **206/248 (83%, 95% CI 78–87%)** |

heldout8 is the cleanest number: it was written, labeled, checked by a second labeler and committed (f8645d7) before any model ran on it, and it was run once. The two labelers agreed on all 90 messages there, so it may be easier than the earlier sets. heldout5 to heldout7 had been measured in earlier rounds, so they are not untouched. In round 18 the model got 600 more training messages from two independent writers and longer training (1200 epochs); both choices were made by cross-validation on the training data, without looking at any test set.

**Labels checked twice.** A blind second labeler relabeled heldout5 to heldout8 and agreed on 232 of 248 (Cohen's kappa 0.83 to 1.00 per set); a third labeler settled the 16 disagreements (`eval/sets/adjudicated.js`). With the settled labels the four sets score 204/248 (82%). The guide all labelers used is `eval/sets/LABELING.md`.

heldout3 and heldout4 (33/40 and 42/48) are not in the headline: they guided earlier rounds. With realistic pasted text inside the messages (`--real`) the scores are the same, except heldout3 at 34/40, heldout4 at 40/48 and heldout8 at 78/90.

The leakage guard drops any training message too similar to a message in heldout3 to heldout8 (an outside audit found that heldout5 and heldout6 had once been left out of it). How heldout7 was used: it was never trained on, but it was measured in several rounds, and after a reviewer found near-copies of its messages in new training data the difficulty model's guard was tightened (0.2 instead of 0.3).

**Difficulty** (heldout7, 56 labeled messages): 33/56 right; 15 of 18 hard tasks found; 1 hard task called simple. End to end, for the 18 hard tasks:

| Preference | Deep thinking | Advanced | Light |
|---|---|---|---|
| Balance | 17 | 0 | 1 |
| Savings | 14 | 3 | 1 |

The task on the light model is a Fermi estimate that the type detector reads as a short question. Savings mode uses deep thinking on 19 of 56 messages (balance: 44).

Run them yourself: `npm run eval` (add `-- --real` for realistic pastes) and `npm run eval:difficulty`.

Compared with the word lists alone, most of the gain is coverage: on the four sets the word lists alone ask the user about 57 of 248 messages, while the hybrid asks about 3.

**Real users:** no accuracy number yet. The first users' reports were about the interface (a garbled model name on ChatGPT work plans, wanting a reason for each pick, quota, automatic switching), and all four are handled in 1.0.6.

## Honest limits

- **Synthetic data.** The training and test messages were written by AI models and labeled by separate AI labelers, not collected from real users. Real messages are messier; real-user numbers are the measure that matters.
- **Site pages change.** Selectors and picker labels in `src/sites.js` were checked on the live sites on 22 Dec 2026, but ChatGPT changed its picker twice that day and work plans look different. A site change can break switching until a new version; the badge then points to the picker instead.
- **Benchmarks are a proxy.** No public benchmark measures chat summaries on their own, so summaries share the writing score. Some picker options stand for an assumed reasoning level (each assumption is labeled in `tools/ranking.js`). Scores within 3 points are treated as a tie.
- **Chrome's built-in model is unmeasured** in this setup; it is only asked when the example model isn't sure.

## History

The project was built before it was put under version control; the first commits import it one part at a time, so each part can be read on its own. It was developed with an AI coding assistant (Claude), which the commit trailers record.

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
npm run eval:difficulty   # difficulty scores on the clean set
npm run build             # dist/aideal-v1.zip, manifest at the root
```

- `node tools/train.js --cv` and `node tools/train-difficulty.js --cv` retrain the two models with cross-validation.
- `npm run check:models` retrains both models and rebuilds the ranking, and fails if the result differs from the committed files (CI runs it, so the shipped weights are reproducible from the data).
- `node tools/ranking.js --table` rebuilds `src/ranking.js` and prints the table; `--check` (run by the tests) only verifies that the committed file is current.
- To try it, see [Try it](#try-it-5-minutes-no-coding) above, or run `npm run build` and load the extracted `dist/aideal-v1.zip`.
- On a chat site, the badge's ⋯ menu has **Check this page**: it shows whether the message box, send button and model picker were found, and copies a short report (page labels and settings only, never what you typed) for debugging selectors.

## License

[MIT](LICENSE)
