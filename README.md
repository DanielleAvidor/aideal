# AIdeal

A Chrome extension that tells you, before you press send, which model fits the task, inside the AI chat you already use (ChatGPT, Claude or Gemini). It reads the message box on your computer and never sends your text anywhere.

<!-- DEMO: add a short GIF here after the Chrome test on the real sites (docs/demo.gif). -->

## The problem

Chat apps now offer several models and reasoning levels in one picker: a fast one, a stronger one, a "thinking" one, sometimes a premium one with a small weekly allowance. Most people leave the picker where it is. Quick questions burn the strong model's allowance, and hard tasks get a weak answer from the fast one.

AIdeal shows a small badge above the message box: the task type it sees, the option it recommends for your plan and preference (savings, balance or best fit), and a Switch button on sites where switching is allowed.

## How it works

Everything runs in the browser. The only permission is `storage` (settings and "quota ran out" marks, never message text).

1. **What did you type?** `src/request.js` separates the request you typed from text you pasted (an email, an article, code), so pasted words don't change the verdict.
2. **Task type** (`src/detect.js`), in three layers:
   - word lists and structure (`src/classifier.js`) decide the clear cases;
   - otherwise a small model trained on labeled examples (`src/examples.js`, 128 KB of int8 weights in `src/examples-model.js`);
   - otherwise, if the user has Chrome's built-in model downloaded, it is asked (`src/background.js`). Never for Hebrew, which it doesn't list as supported.
3. **Difficulty** (`src/difficulty.js`): fixed rules plus a second small model give simple, medium or hard.
4. **Decision** (`src/decision.js`): fixed rules pick a level (light, advanced, deep thinking) from the type, difficulty and preference, then the best-ranked option at that level on the user's plan. The same input always gives the same recommendation.
5. **Ranking** (`src/ranking.js`): a 0 to 100 score per picker option and task type, built by `tools/ranking.js` from nine public benchmarks published by [Artificial Analysis](https://artificialanalysis.ai) (copied into `data/aa-scores.json` on 22 Dec 2026). The extension never fetches anything.
6. **Badge** (`src/badge.js`): a closed shadow DOM positioned over the page, so it can't break the site's layout. Page reading and switching live in `src/page.js`; `src/content.js` wires them together.

Claude is recommend-only: Anthropic's consumer terms don't allow automated use of claude.ai, so AIdeal never clicks there.

## Measurement

Every number below comes from sets written and labeled before the code scored on them was run. Sets the models were trained on are reported separately and never as the headline.

**Task type**

| Stage | Set | Correct |
|---|---|---|
| Word lists, tuned on the 50 sample messages | the same 50 | 48/50 (96%) |
| The same word lists | a fresh set (heldout3) | 25/40 (62%) |
| Word lists + example model (today) | heldout7: 60 messages, independent labeler, never trained on | 53/60 (88%) |
| The same, with realistic pasted text inside the messages | heldout7 | 53/60 (88%) |

The drop from 96% to 62% was the turning point: the word lists had been fitted to the messages they were scored on. Every fresh set scored 60 to 65%, so the fix was a model trained on separate data, a leakage guard that drops training items too similar to the test sets, and a rule that no test set is ever used for tuning.

**Difficulty** (heldout7, 56 labeled messages): 33/56 right; 14 of 18 hard tasks found; 1 hard task called simple. End to end in savings mode, deep thinking is used on 19 of 56 messages, 15 of 18 hard tasks get it, and the other 3 get the advanced model, never the light one.

Run them yourself: `npm run eval` and `npm run eval:difficulty`.

**Real users:** not measured yet. <!-- REAL-USER NUMBERS: add after the Chrome test and a first round of users. -->

## Honest limits

- **Synthetic data.** The training and test messages were written by AI models and labeled by separate AI labelers, not collected from real users. Real messages are messier; real-user numbers are the measure that matters.
- **Unverified site details.** Selectors and picker labels in `src/sites.js` come from public sources and are marked UNVERIFIED until they are checked in a signed-in browser on each site. Sites change their pages often.
- **Benchmarks are a proxy.** No public benchmark measures chat summaries on their own, so summaries share the writing score. Some picker options stand for an assumed reasoning level (each assumption is labeled in `tools/ranking.js`). Scores within 3 points are treated as a tie.
- **Chrome's built-in model is unmeasured** in this setup; it is only asked when the example model isn't sure.

## Repository layout

```
src/            the extension (content scripts, service worker, options page code)
data/           training data, labels and the benchmark snapshot (aa-scores.json)
tools/          training, ranking and build scripts
eval/           evaluation scripts; eval/sets/ holds the labeled test sets
tests/          unit and page tests (node:test, jsdom)
store/          Chrome Web Store listing draft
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
- `node tools/ranking.js --table` rebuilds `src/ranking.js` and prints the table. A test checks that the committed file matches a fresh build.
- To try it: run `npm run build`, extract the zip into a new folder, open `chrome://extensions`, turn on Developer mode and press "Load unpacked".

## License

Not chosen yet.
