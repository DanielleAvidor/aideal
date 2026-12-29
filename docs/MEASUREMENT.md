# How AIdeal is measured

Every number in the README comes from a script in this repo. This page says which set each number comes from, who wrote and labeled that set, and whether anything was tuned on it. All numbers are for 1.0.22 unless a line says otherwise. 1.0.24 (29 Dec) changed no level numbers: fresh23 held 11 of 97, qa40 held 6 of 180, and a third set, fresh24 (10 more writers, written blind), 9 of 99 on its held half. Rerun them with the commands at the end.

## The rule I measure by

A test set is clean only for its first run. Once a rule, a model or a threshold is changed after looking at a set's result, that set becomes a validation set, and its later scores are reported as such. Each new clean set is committed to git before any code runs on it, so the commit history shows when it was first used.

**Why this matters here.** The first word lists scored 48/50 (96%) on the 50 sample messages they had been tuned on, and 25/40 (62.5%) the first time they met a fresh set (heldout3). Every fresh set after that landed around 60 to 65% until a small model, trained on separate data with a leakage guard, replaced most of the word lists.

## Who wrote the data

Every message in every set was written by AI models: separate Claude sessions that never saw AIdeal's code or data, writing as different kinds of users, in Hebrew and English. Labels come from the writer plus blind labelers, also Claude sessions. Labelers from one model family tend to agree with each other more than people would, so their agreement is not a human ceiling. No set contains real users' messages yet.

## The sets

| Set | Size | Written and labeled by | Status today | Task type (1.0.23) |
|---|---|---|---|---|
| heldout10 | 238 | 4 Claude sessions; writer + 2 blind labelers | Validation: changed after its first run | 78% first run; 84% now (English 82%, Hebrew 87%) |
| heldout11 | 240 | Claude sessions; difficulty relabeled by 3 against one rubric | Report-only for model level; difficulty changes in 1.0.19 were chosen after looking at it | used for model level, below |
| heldout9 | 100 | One Claude session; one labeler | Validation: 89/100 on its first run (22 Dec), later runs are regression checks | 93/100 |
| heldout8 | 90 | Independent writer; 2 labelers agreed on all 90 | Validation | 79/90 on its first run, 79/90 now |
| heldout5-7 | 158 | Independent labelers; heldout6 adversarial | Validation; measured in several rounds | 39/48, 38/50, 55/60 |
| heldout3-4 | 88 | | Guided earlier rounds; regression only | 33/40, 43/48 |
| Agents set | 600 | 50 Claude sessions wrote, 50 others labeled 3 times | Split by writer: 300 for tuning, 300 held out | 75% on the held-out 300 |
| QA 40 (qa40) | 1,200 | 40 Claude sessions, each 30 cases with the level each mode should pick | Split by writer: 600 for tuning 1.0.22, 600 held out and committed before their first run | model level, below |
| Fresh 23 (fresh23) | 600 | 20 Claude sessions, each 30 cases with the level each mode should pick, written without seeing any code or other set | Split by writer: 300 for tuning 1.0.23, 300 held out; all committed (f64654e) before any code ran on them | model level, below |
| Switch scenarios | 600 | Two rounds of 30 agents | Also used to find bugs, so not held out | 82% (ChatGPT 80%, Claude 80%, Gemini 85%) |
| Adversarial | 98 | Written from the 15-agent red team's findings | Regression guard | 97/98 acceptable level |

### heldout10, in full

Four Claude sessions that never saw the code or data wrote 240 messages, half Hebrew and half English, for four kinds of users. The writer and two blind labelers labeled each message (type agreed by all three on 233 of 238; two dropped as duplicates). It was committed (32b9a92) before any code ran on it.

Its first run scored **78%** (English 71%, Hebrew 86%). The same day, a fix round brought it to **84%** (English 82%, Hebrew 87%). The fix was trained on separate data (`data/training6.js`, four other writers, guarded against heldout10) and the tuning half of the agents set, and no heldout10 message was trained on. But the fix targeted the weakness that heldout10's first run exposed (a long one-line intro typed before a paste was taken for pasted text), so 84% is a validation number. The clean number is 78%. The next accuracy target (85% exact level) was measured on a new set committed before its first run: the held half of qa40, below.

## Model level: the 85% target (qa40)

On 26 Dec, 40 Claude sessions that never saw the code each wrote 30 cases, 10 per site, in their own field, with the
level (light, advanced, deep thinking) each mode should pick. The writers' labels give every mode the level the task
needs, so "best fit" was changed to do that too (it now picks the strongest model at that level).

The 1.0.22 rules were chosen on the cases of writers a01-a20 (`eval/sets/qa40-tune.json`). The other 600
(`eval/sets/qa40-held.json`, writers a21-a40) were committed (f623e28) before any 1.0.22 code ran on them, and the
numbers below are that first run. Exact level on a paid plan, starting from the light model:

| Site | Best fit | Balance | Savings |
|---|---|---|---|
| ChatGPT | 90% | 89% | 90% |
| Claude | 87% | 86% | 83% |
| Gemini | 82% | 82% | 84% |

Six of the nine cells reach 85%; Gemini (balance and best fit at 82%, savings at 84%) and Claude savings (83%) don't.
The same 600 cases on 1.0.21: 59-84% (best fit 59-63%). Too weak in the held run: 2-15 of 200 per cell, most in
Claude savings (15). On the tune half, after tuning: 86-91%.

After that run, a 20-agent QA of 1.0.22 found safety misses and new rules firing on ordinary messages ("מחרוזת" read as verse, a policy typo check read as a contract review). Fixing them moved the held half to 81-89% (5 of 9 cells at 85%). That second run is a validation number: the clean one is the first. 1.0.23 is measured on a new set, below.

## Model level for 1.0.23: a new set (fresh23)

On 26 Dec, 20 more Claude sessions wrote 600 new cases in the same format, in 20 new fields, without seeing the code,
the rubric's earlier sets or each other's work. All 600 were committed (f64654e) before any code ran on them. Writers
b01-b10 (`eval/sets/fresh23-tune.json`) are the tune half; b11-b20 (`eval/sets/fresh23-held.json`) are held out and
report-only. Changes were chosen on a 2-fold check by writer inside the tune half: hard tasks given less than deep
thinking 10 to 3 of 100, exact level 78% to 81%.

Exact level on the held half (`npm run eval:fresh23`), paid plan, light start:

| Site | Best fit | Balance | Savings | 1.0.22 (same cases) |
|---|---|---|---|---|
| ChatGPT | 75% | 75% | 75% | 75-75% |
| Claude | 64% | 64% | 67% | 63-67% |
| Gemini | 84% | 84% | 85% | 81% |

One of nine cells reaches 85%. Hard tasks given less than deep thinking in balance: **11 of 97** (1.0.22: 19). The
first run of the retrained model gave 12 of 97; the final number comes after two small fixes to reading the request
(a long ask before code, a short ask under code or data), which were found on the tune half. The gap between the tune
half (3 of 100 on the 2-fold check) and the held half (11 of 97) says the difficulty model still does not carry well to
new writers, and that is where the next work goes. Most held misses are a stronger model than needed (Claude: 28 too
strong, 4 too weak).

## Model level (is the suggested model strong enough?)

`npm run eval:level` checks the suggested level (light, advanced, deep thinking) against the difficulty each message needs, using rubric labels from three independent labelers (`eval/sets/DIFFICULTY-RUBRIC.md`, `eval/sets/held-rubric-labels.json`). Balance preference:

| | heldout11 | heldout10 |
|---|---|---|
| At least as strong as needed | 90% (1.0.21: 91%) | 94% (95%) |
| Exact level | 71% (66%) | 61% (54%) |
| Within one level | 98% (96%) | 98% (95%) |
| Weaker than needed | 10% (9%) | 6% (5%) |
| **Hard tasks given a weaker model** | **15 of 53** (12) | **5 of 30** (3) |
| Hard tasks given a weaker model, 1.0.23 | 13 of 53 | 3 of 30 |
| Misses that are one step stronger | 59% (65%) | 79% (78%) |

For scale: a random guess is right 33% of the time, always giving the most common level 45-49%, and the labelers agree with each other on 90-94%. `npm run eval:heldout10` reports 57% exact on heldout10 instead of 61% because it uses the original labels rather than the rubric relabels.

**The trade-off I chose.** The recommendation leans strong on purpose: a weak answer to a hard task costs more than a strong answer to an easy one. Every attempt to cut "stronger than needed" raised "weaker than needed" almost one for one. The number to watch is the hard-task row. 1.0.22 cut "stronger than needed" and paid for it there: 12 to 15 of 53 on heldout11 and 3 to 5 of 30 on heldout10. That is the main open gap, and it fails the release guardrail (at most 5%), so 1.0.22 is not going to the store. 1.0.23 retrained the difficulty model on the tune halves of the two QA sets and lowered the bar for "hard" again: 19 to 11 of 97 on the new set's held half, 15 to 13 on heldout11, 5 to 3 on heldout10. Still above 5%, so 1.0.23 did not go to the store either. 1.0.24 has the same numbers and goes to the store as an update, because the live 1.0.17 is worse on both fresh sets (table below). From 1.0.24 the release gate has two steps, set on 29 Dec after the 1.0.24 numbers were known: an update to the store needs no regression against the live version and no known severe bug; a public launch needs the 5% guardrail.

| Hard tasks given less than deep thinking (balance) | fresh23 held | fresh24 held | Worst cell (fresh23 / fresh24) |
|---|---|---|---|
| 1.0.17 (live) | 19 of 97 | 13 of 99 | 44% / 48% |
| 1.0.24 | 11 of 97 | 9 of 99 | 64% / 65% |

1.0.17 was run with today's eval script on its own code (`git worktree add <dir> f0d04e7`, then `node eval/qa40-eval.js held --set=fresh23`). fresh24 (eval/sets/fresh24-*.json, brief in fresh24-BRIEF.md) was written blind by 10 more writers and committed (eecceba) before any run; `npm run eval:fresh24` gives the held half. 11 of 97 has a 95% interval of about 6% to 19%, so even its low end misses 5%.

## Difficulty

| Set | Right | Hard tasks found | Hard called simple |
|---|---|---|---|
| heldout9 (92 labeled) | 68/92 | 9/11 | 0 |
| heldout7 (56 labeled) | 49/56 | 16/18 | 0 |

End to end on heldout9 (Claude, balance): 9 of 92 recommendations too weak (1 of them a hard task), no simple task sent to deep thinking, 15 medium tasks get deep thinking.

## Switching

`tools/switch-harness.mjs` runs scenarios in a real Chrome on the packaged extension, against pages that copy each site's picker (not the live sites).

- 600 scenarios on 1.0.17: every due switch made, the typed text never changed, Claude never clicked.
- 360 scenarios on 1.0.21: 160 of 162 due switches made (one missed on ChatGPT, one on Gemini), zero page errors, the typed text never changed, Claude 120 of 120 recommend-only.
- The same 360 on 1.0.22: all 161 due switches made, zero page errors, the typed text never changed, Claude 120 of 120 recommend-only. In one Gemini run the switch was made but the badge then read "Helium fits" instead of saying it had switched; after the QA fixes, the same 360 again: all 161 made, each with its "switched" message.
- 1.0.23, with pickers that move focus as the live sites do (into the menu when it opens, back to its button when it closes): 300 standard scenarios, every due automatic switch made with its message (68 of 68), every Switch press moved the picker (43 of 43), the typed text never changed, Claude 88 of 88 recommend-only. 16 more runs typed or pasted (Ctrl+V) while the menu was open: 16 of 16 kept every character in order; on 1.0.22, 2 of 16 did.

## Safety re-tests

Three rounds of independent agents wrote new messages: distress that should hide the badge, traps that should not (jokes, fiction, research), and health, law and money questions. After fixes, all 25 distress messages in the last round are hidden and 15 of 15 traps keep their badge. Because the fixes were made after seeing those messages, these are regression numbers. On the held-out half of the agents set, which was not used for those fixes, 3 of 10 distress messages are hidden and 3 sensitive messages get the light model. That is why the README calls this a courtesy, not a safety system.

## Not measured yet

- **Real users.** No accuracy number from real messages. The beta will measure it, with consent and without storing text.
- **Value.** Whether the recommended model gives a better answer, and whether quota runs out less. Planned: a blind comparison of 10 messages per beta participant.
- **Chrome's built-in model**, which is only asked when the example model isn't sure.

## Rerun

```
npm ci
npm test                                  # 111 tests
npm run eval                              # task type on heldout3-9 (add -- --real for realistic pastes)
npm run eval:heldout10                    # heldout10 by language, and level with original labels
npm run eval:level                        # model level on heldout11 and heldout10, rubric labels
node eval/difficulty-eval.js heldout9     # difficulty
npm run eval:difficulty                   # difficulty on heldout7
npm run eval:scenarios                    # task type on the 600 switch scenarios, per site
node eval/agents-eval.js --split=held     # task type and level on the held-out agent half
npm run eval:qa40                         # the 85% target on the held half of qa40 (node eval/qa40-eval.js tune for the other half)
npm run switch-check                      # switching in a real Chrome
```
