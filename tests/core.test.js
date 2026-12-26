const test = require('node:test');
const assert = require('node:assert');
const { classify, PRD_WORDS } = require('../src/classifier.js');
const { decide } = require('../src/decision.js');
const { quotaState, markOut, noticeFromText } = require('../src/quota.js');
const { SITES, optionForLabel, siteForHost } = require('../src/sites.js');
const { evaluate } = require('../eval/run-eval.js');

const opts = (site, ids) => SITES[site].options.filter((o) => ids.includes(o.id));
const CLAUDE = opts('claude', ['haiku', 'sonnet', 'opus']);
const GEMINI = opts('gemini', ['auto', 'helium', 'neon']);

test('classifier meets the PRD target on the 50 sample messages', () => {
  const v1 = evaluate();
  assert.ok(v1.correct >= 45, `v1 ${v1.correct}/50`);
  const prd = evaluate(PRD_WORDS);
  assert.ok(prd.correct >= 40, `prd ${prd.correct}/50`);
});

test('held-out sets: no regressions, and reasoning tasks are rarely called short', () => {
  const { evaluate: ev, heldout, heldout2, heldout3 } = require('../eval/run-eval.js');
  // heldout and heldout2 were used to find gaps; heldout3 scored 25/40 clean, then 27/40 after the review fixes.
  // These are the word lists alone. Since 24 Dec a long paste whose typed request asks no summary gets no summary
  // hint, so the lists alone ask the user about one more heldout3 message (26/40) and the example model decides; what
  // ships is the hybrid, checked by npm run eval (hybrid heldout3 33/40 before and after).
  assert.ok(ev(undefined, heldout).correct >= 47, 'heldout');
  assert.ok(ev(undefined, heldout2).correct >= 37, 'heldout2');
  assert.ok(ev(undefined, heldout3).correct >= 26, 'heldout3');
  const { expand } = require('../eval/run-eval.js');
  const probes = require('../eval/sets/probes.js').map(([id, text, expected]) => ({ id, text, expected }));
  const all = [...heldout, ...heldout2, ...heldout3, ...probes];
  // The costly mistake: a confident answer that sends the task to a lighter model than it needs.
  const LEVEL = { short: 0, summary: 0, writing: 1, code: 1, analysis: 2 };
  const down = all.filter((m) => { const g = classify(expand(m.text)).type; return g !== 'unclear' && g !== m.expected && LEVEL[g] < LEVEL[m.expected]; });
  assert.ok(down.length <= 4, `sent to a lighter model: ${down.map((m) => m.id)}`);
});

test('classifier basics', () => {
  assert.equal(classify('').type, 'unclear');
  assert.equal(classify('מה השעה בטוקיו?').type, 'short');
  assert.equal(classify('קיבלתי נקודות טובות במבחן').type, 'short', '"קוד" inside "נקודות" is not code');
  assert.equal(classify('```\nx = 1\n```\nwhy does this fail?').type, 'code');
  assert.equal(classify('המשך').type, 'unclear');
});

test('mixed tasks: code wins only with real code, not with a passing word', () => {
  assert.equal(classify('Draft an email to the team about the new dress code').type, 'writing');
  assert.equal(classify('Write a LinkedIn post about my Java trip').type, 'writing');
  assert.equal(classify('תסכם את המאמר על Human Error').type, 'summary');
  assert.equal(classify('Summarize the `README` file').type, 'summary');
  assert.equal(classify('Error: my bank card was declined, write a complaint email').type, 'writing');
  assert.equal(classify('TypeError: x is undefined, and write a note to QA').type, 'code');
  assert.equal(classify('Error: Cannot find module `./db.js`').type, 'code');
  assert.equal(classify('יש לי באגים בסקריפטים').type, 'code', 'Hebrew plural');
  assert.notEqual(classify('איזה שירות סטרימינג הכי שווה לי').type, 'writing', 'שירות is not שיר');
  assert.deepEqual(classify('TypeError: x is undefined, and write a note to QA').keys, [], 'learn only from the winning type');
});

test('decision follows the preference table', () => {
  const d = (type, pref, cur, quota) => decide({ type, options: CLAUDE, currentId: cur, preference: pref, quota });
  assert.equal(d('short', 'balance', 'opus').target.id, 'haiku');
  assert.equal(d('summary', 'balance', 'opus').target.id, 'haiku');
  // Balance: analysis gets the advanced model, deep thinking only when the task is hard (round 21, 10-agent test).
  assert.equal(decide({ type: 'analysis', options: CLAUDE, currentId: 'haiku', preference: 'balance', difficulty: 'medium', soft: true }).target.id, 'sonnet');
  assert.equal(decide({ type: 'analysis', options: CLAUDE, currentId: 'haiku', preference: 'balance', difficulty: 'medium' }).target.id, 'opus', 'might be hard');
  assert.equal(decide({ type: 'analysis', options: CLAUDE, currentId: 'haiku', preference: 'balance', difficulty: 'hard' }).target.id, 'opus');
  assert.equal(d('code', 'savings', 'opus').target.id, 'sonnet');
  assert.equal(d('writing', 'savings', 'opus').target.id, 'haiku');
  assert.equal(d('short', 'balance', 'haiku').state, 'fits');
  assert.equal(d('unclear', 'balance', 'haiku').state, 'unclear');
});

test('quota rule', () => {
  const d = (type, pref, quota) => decide({ type, options: CLAUDE, currentId: 'haiku', preference: pref, quota });
  // Balance + low quota on the target: one level down, not below the task minimum.
  const r = d('writing', 'balance', { sonnet: 'low' });
  assert.equal(r.target.id, 'haiku');
  assert.equal(r.reason, 'saves_quota');
  // Code minimum is advanced: low quota on sonnet with opus as target stays at the minimum or above.
  assert.ok(['sonnet', 'opus'].includes(d('code', 'balance', { opus: 'low' }).target.id));
  // Best fit + low quota: no change, flagged.
  const b = d('analysis', 'best', { opus: 'low' });
  assert.equal(b.target.id, 'opus');
  assert.equal(b.lowQuota, true);
  // Out: never recommended.
  assert.notEqual(d('analysis', 'best', { opus: 'out' }).target.id, 'opus');
  assert.equal(d('short', 'balance', { haiku: 'out', sonnet: 'out', opus: 'out' }).state, 'quota_out');
});

test('decision with one option shows nothing', () => {
  assert.equal(decide({ type: 'code', options: GEMINI.slice(0, 1), currentId: 'auto', preference: 'balance' }).state, 'none');
});

test('quota estimate', () => {
  const now = Date.now();
  assert.equal(quotaState({}, now, null), 'unknown');
  assert.equal(quotaState(markOut({}, now, null), now + 1000, null), 'out');
  assert.equal(quotaState({ notice: { state: 'low', at: now } }, now + 1000, null), 'low');
  assert.equal(noticeFromText("You've reached your usage limit", SITES.chatgpt, now).state, 'out');
  assert.equal(noticeFromText('hello', SITES.chatgpt, now), null);
});

test('sites', () => {
  assert.equal(siteForHost('chatgpt.com'), 'chatgpt');
  assert.equal(siteForHost('gemini.google.com'), 'gemini');
  assert.equal(siteForHost('example.com'), null);
  assert.equal(SITES.claude.canSwitch, false);
  assert.equal(optionForLabel('gemini', 'Gemini 4 Neon').id, 'neon');
  assert.equal(optionForLabel('gemini', 'Helium').id, 'helium');
  assert.equal(optionForLabel('gemini', 'Auto').id, 'auto');
  assert.equal(optionForLabel('chatgpt', 'Extra High').id, 'xhigh');
  assert.equal(optionForLabel('chatgpt', 'High').id, 'high');
  assert.equal(optionForLabel('chatgpt', 'Think').id, 'think');
  assert.equal(optionForLabel('chatgpt', 'Pro').id, 'pro');
  assert.equal(optionForLabel('claude', 'Claude Sonnet').id, 'sonnet');
});

test('hybrid detector on the sets it was never trained on', () => {
  const { evaluate: ev, heldout3, heldout4 } = require('../eval/run-eval.js');
  const h3 = ev('hybrid', heldout3);
  const h4 = ev('hybrid', heldout4);
  // Round 18 (600 more training messages, 1200 epochs, guard over heldout3-8): 33/40 and 42/48, three sent lighter.
  assert.ok(h3.correct >= 33, `heldout3 ${h3.correct}`);
  assert.ok(h4.correct >= 42, `heldout4 ${h4.correct}`);
  assert.ok(h3.lighter + h4.lighter <= 3, `sent lighter: ${h3.lighter + h4.lighter}`);
});

test('long typed paragraphs are read, not treated as an empty paste', () => {
  require('../src/examples.js');
  require('../src/examples-model.js');
  const { detect } = require('../src/detect.js');
  const en = 'My brother and I inherited a small flat in Haifa from our grandmother. He wants to sell it right away because prices are high, I would rather rent it out for a few years and decide later, and our mother thinks we should let our cousin live there for cheap. We also have a small mortgage left on it. What are our options?';
  const he = 'אני מתלבטת כבר חודשים אם לקנות דירה עכשיו או לחכות שנה-שנתיים. הריבית גבוהה, המחירים לא יורדים, ויש לי הון עצמי של כ-600 אלף. ההורים שלי אומרים לקנות כמה שיותר מהר, וחברים אומרים שהשוק עומד להירגע. מה הייתם עושים במקומי, לקנות או לחכות?';
  for (const t of [en, he]) assert.ok(['analysis', 'unclear'].includes(detect(t).type), detect(t).type);
});

test('the example model ships with the extension and is small', () => {
  const fs = require('fs');
  const size = fs.statSync(require.resolve('../src/examples-model.js')).size;
  assert.ok(size < 200 * 1024, `${size} bytes`);
  const manifest = require('../manifest.json');
  for (const f of ['src/examples.js', 'src/examples-model.js', 'src/detect.js']) assert.ok(manifest.content_scripts[0].js.includes(f), f);
  assert.deepEqual(manifest.permissions, ['storage']);
});

test('difficulty moves the level within the table', () => {
  const CL = SITES.claude.options;
  const d = (type, difficulty, preference = 'balance') => decide({ type, options: CL, currentId: 'haiku', preference, quota: {}, difficulty });
  assert.equal(d('writing', 'hard').target.level, 'deep');
  assert.equal(d('writing', 'hard', 'savings').reason, 'hard_task');
  assert.equal(d('summary', 'medium').target.level, 'advanced');
  assert.equal(d('summary', 'simple').target.level, 'light');
  assert.equal(d('analysis', 'simple').target.level, 'light', 'a simple question needs no more than a light model');
  // 23 Dec (vendor guidance and the agents set): a simple code task may use the light model; since 1.0.22 under best
  // fit too, which now gives the level the task needs (QA, 26 Dec).
  assert.equal(d('code', 'simple').target.level, 'light');
  assert.equal(d('code', 'simple', 'best').target.level, 'light');
  assert.equal(d('code', 'hard', 'savings').target.level, 'deep');
  // Best fit on deep thinking with a simple task: the level the task needs (1.0.22; before, never below the advanced one).
  const bestTop = decide({ type: 'analysis', options: CL, currentId: 'opus', preference: 'best', quota: {}, difficulty: 'simple' });
  assert.equal(bestTop.target.id, 'haiku');
  assert.equal(bestTop.reason, 'step_down');
  assert.equal(decide({ type: 'analysis', options: CL, currentId: 'opus', preference: 'best', quota: {}, difficulty: 'medium' }).state, 'fits', 'best fit never lowers a real task');
  // Low quota on the deep model: a hard task doesn't drop below deep in balance.
  const low = decide({ type: 'analysis', options: CL, currentId: 'haiku', preference: 'balance', quota: { opus: 'low' }, difficulty: 'hard' });
  assert.equal(low.target.level, 'deep');
  assert.equal(low.lowQuota, true);
  assert.equal(d('unclear', 'hard').state, 'unclear');
  // Round 21 (10-agent test): on a top model, a medium task with no sign of a hard one gets a step down in balance,
  // and since 1.0.22 under best fit too, but not when it only might be hard.
  const top = (soft, preference = 'balance') => decide({ type: 'writing', options: CL, currentId: 'opus', preference, quota: {}, difficulty: 'medium', soft });
  assert.equal(top(true).state, 'switch');
  assert.equal(top(true).target.id, 'sonnet');
  assert.equal(top(true).reason, 'step_down');
  assert.equal(top(false).state, 'fits');
  assert.equal(top(true, 'best').target.id, 'sonnet');
  assert.equal(top(false, 'best').state, 'fits');
  // Best fit doesn't push a simple task up from the light model.
  assert.equal(decide({ type: 'analysis', options: CL, currentId: 'haiku', preference: 'best', quota: {}, difficulty: 'simple' }).state, 'fits');
  // A plan with no deep level: a hard task still moves up to the advanced one (Google AI Plus).
  const plus = SITES.gemini.options.filter((o) => ['auto', 'helium'].includes(o.id));
  assert.equal(decide({ type: 'writing', options: plus, currentId: 'auto', preference: 'best', quota: {}, difficulty: 'hard' }).target.id, 'helium');
});

test('difficulty: ordinary words and pasted text are not signs of a hard task', () => {
  require('../src/examples.js');
  require('../src/examples-model.js');
  const { detect } = require('../src/detect.js');
  const { difficultyOf } = require('../src/difficulty.js');
  const level = (t) => difficultyOf(t, detect(t).type).level;
  for (const t of ['improve this sentence: the budget was approved yesterday', 'write a thank-you note for the pricing page redesign',
    'תכתוב פונקציה שעובדת רק בפייתון', 'write a LinkedIn post about our new strategy', 'כתבי פוסט לינקדאין על האסטרטגיה החדשה שלנו',
    'what is the weight of a liter of milk']) assert.notEqual(level(t), 'hard', t);
  const email = 'Hi team,\nQuick recap of today.\nDecisions: we keep the pricing strategy as is.\nAction items: Dana owns the schema design.\nNext sync Thursday.\nThanks, Avi\n'.repeat(4);
  assert.equal(detect('Summarize this email in 2 lines\n' + email).type, 'summary');
  assert.equal(level('Summarize this email in 2 lines\n' + email), 'simple');
  const code = 'class SchemaDesign {\n  constructor(strategy) {\n    this.strategy = strategy;\n  }\n  price() { return 1; }\n}\n'.repeat(6);
  assert.notEqual(level('add a docstring\n' + code), 'hard');
  // And real signs still count.
  assert.equal(level('Should we hire a senior engineer or two juniors with our budget? Consider ramp-up and risk.'), 'hard');
  assert.equal(level('my checkout total is wrong only for some users, about 1 in 50 orders, and I cannot reproduce it'), 'hard');
});

// Development tier: heldout5 was used to shape the decision rules (round 11), so it's a regression guard, not a clean score.
test('difficulty on the labeled sets: no hard task is called simple, fewer go to weak models', () => {
  const { sets, score, endToEnd } = require('../eval/difficulty-eval.js');
  const all = sets();
  for (const name of ['dev', 'heldout5']) assert.equal(score(all[name]).hardAsSimple, 0, name);
  // heldout5 (independent labeler, clean): round 11 numbers.
  const h5 = score(all.heldout5);
  assert.ok(h5.ok >= 28, `difficulty right ${h5.ok}/${h5.n}`);
  assert.ok(endToEnd(all.heldout5, 'savings').tooWeak <= 10, 'savings too weak');
  assert.ok(endToEnd(all.heldout5, 'balance').tooWeak <= 3, 'balance too weak');
});

test('difficulty model on the clean seventh set (written before it was trained)', () => {
  const { sets, score, endToEnd } = require('../eval/difficulty-eval.js');
  const h7 = sets().heldout7;
  const s = score(h7);
  // Round 13 (shared typed-request rule, 48 independently labeled code pastes, thresholds re-chosen by cross-validation):
  // 33/56 right, 14 of 18 hard tasks found, 1 hard called simple, 3 simple called hard. Round 12: 32/56, 17/18, 1, 5., 17 of 18 hard tasks found
  // (rules alone: 31/56, 4 of 18), 1 hard called simple, 5 simple called hard.
  assert.ok(s.ok >= 33, `right ${s.ok}/${s.n}`);
  assert.ok(s.hardFound >= 14, `hard found ${s.hardFound}/${s.hardN}`);
  assert.ok(s.hardAsSimple <= 1, `hard called simple ${s.hardAsSimple}`);
  assert.ok(s.simpleAsHard <= 3, `simple called hard ${s.simpleAsHard}`);
  // Balance: hard tasks below deep thinking 2 -> 1 (the type's own floor catches the rest), deep thinking used 44 of 56 (round 18; 42 before).
  // Round 19: balance gives writing and code the advanced level unless the task is hard (users on a top model were
  // told "fits" for easy writing). Deep thinking 44 -> 29 of 56, non-hard tasks on deep 10 -> 4, at the cost of one
  // more hard task on the advanced level (1 -> 2 of 18).
  const bal = endToEnd(h7, 'balance');
  assert.ok(bal.hardTooWeak <= 2, `balance hard below deep ${bal.hardTooWeak}`);
  assert.ok(bal.deep <= 29, `balance deep ${bal.deep}`);
  // Savings (round 13): deep thinking only when clearly hard. Deep used 33 -> 19 of 56, medium or simple tasks on
  // deep 16 -> 5. Of the 18 hard tasks (round 18): 14 deep, 3 advanced, 1 light (a Fermi estimate the type detector
  // calls a short question).
  const sav = endToEnd(h7, 'savings');
  assert.ok(sav.deep <= 19, `savings deep ${sav.deep}`);
  assert.ok((sav.mediumDeep || 0) + sav.tooStrong <= 5, `savings non-hard on deep`);
  assert.ok(sav.hardTooWeak <= 4, `savings hard below deep ${sav.hardTooWeak}`);
  assert.ok(sav.hard.deep >= 14 && sav.hard.light <= 1, JSON.stringify(sav.hard));
  assert.ok(bal.hard.deep >= 16 && bal.hard.light <= 1, JSON.stringify(bal.hard));
  const size = require('fs').statSync(require.resolve('../src/difficulty-model.js')).size;
  // Two models since round 25b (the new one and the 1.0.18 one as a safety net for hard tasks).
  assert.ok(size < 140 * 1024, `${size} bytes`);
  assert.ok(require('../manifest.json').content_scripts[0].js.includes('src/difficulty-model.js'));
});

test('the difficulty model reads what was typed, not the pasted text', () => {
  const { difficultyModelInput } = require('../src/difficulty.js');
  const paste = 'The board will decide whether to cut capacity or raise prices; the strategy looks risky.\n'.repeat(20);
  const input = difficultyModelInput('just fix the typos please\n' + paste);
  assert.ok(!/strategy|board|prices/.test(input), input);
  assert.match(input, /pastedtext$/);
});

test('difficulty is the same with realistic pastes as with the test filler', () => {
  const { execFileSync } = require('child_process');
  const run = (args) => execFileSync(process.execPath, [require.resolve('../eval/difficulty-eval.js'), 'heldout7', ...args]).toString().split('\n')[0];
  const std = run([]);
  const real = run(['--real']);
  assert.equal(real.replace(/^heldout7: /, ''), std.replace(/^heldout7: /, ''));
});

test('savings mode keeps a hard-looking task on the advanced model unless it is clearly hard', () => {
  const { decide } = require('../src/decision.js');
  const { SITES } = require('../src/sites.js');
  const base = { type: 'code', options: SITES.claude.options, currentId: 'haiku', quota: {}, difficulty: 'hard' };
  const lvl = (o) => decide({ ...base, ...o }).target.level;
  assert.equal(lvl({ preference: 'savings', clearlyHard: true }), 'deep');
  assert.equal(lvl({ preference: 'savings', clearlyHard: false }), 'advanced');
  assert.equal(lvl({ preference: 'balance', clearlyHard: false }), 'deep');
  assert.equal(lvl({ preference: 'savings', clearlyHard: false, difficulty: 'medium' }), 'advanced');
  // With the model loaded, "clear" needs the model to agree with the rules.
  require('../src/difficulty-model.js');
  const D = require('../src/difficulty.js');
  const ruleHard = 'Design the database schema and the API architecture for a booking system, step by step, and weigh the trade-offs';
  const withModel = D.difficultyOf(ruleHard, 'code');
  assert.equal(withModel.level, 'hard');
  assert.equal(withModel.clear, withModel.probs[2] >= 0.3);
  // Without the model, a hard verdict from the rules alone counts as clear (the model can't disagree).
  const saved = globalThis.AIdeal.DIFFICULTY_MODEL;
  const file = require.resolve('../src/difficulty.js');
  delete globalThis.AIdeal.DIFFICULTY_MODEL;
  delete require.cache[file];
  try {
    const rulesOnly = require(file).difficultyOf(ruleHard, 'code');
    assert.ok(!rulesOnly.probs);
    assert.equal(rulesOnly.level, 'hard');
    assert.equal(rulesOnly.clear, true);
  } finally { globalThis.AIdeal.DIFFICULTY_MODEL = saved; delete require.cache[file]; require(file); }
});

test('the typed request survives a pasted email that ends with a question or a greeting', () => {
  require('../src/difficulty-model.js');
  const { typedRequest } = require('../src/request.js');
  const { difficultyRequest } = require('../src/difficulty.js');
  const email = 'Hi Dana,\n\n' + Array.from({ length: 6 }, (_, i) => `Point ${i + 1}: the revenue chart and the hiring section on page ${i + 2} still use the old figures.`).join('\n') + '\n\nCan you send me the final deck by Thursday?';
  assert.match(typedRequest('Draft a polite reply to this email:\n' + email, 300).request, /^Draft a polite reply/);
  assert.equal(typedRequest(email + '\nwrite a reply that says yes', 300).request, 'write a reply that says yes');
  assert.equal(typedRequest('היי דנה,\n' + email.slice(9) + '\nכתוב תשובה מנומסת', 300).request, 'כתוב תשובה מנומסת');
  // A single long paragraph keeps its end, where the ask often is.
  const para = 'I am writing an essay about the printing press and how it changed the way people shared ideas. '.repeat(8) + 'Please translate this to Hebrew.';
  assert.match(typedRequest(para, 300).request, /translate this to Hebrew\.$/);
  // A pasted email is not a "long request" for difficulty.
  assert.ok(!/Point 3/.test(difficultyRequest('Draft a polite reply to this email:\n' + email)));
});

test('a realistic paste does not change the type of a typed request', () => {
  const { detect } = require('../src/detect.js');
  const article = Array.from({ length: 25 }, (_, i) => `The committee met on day ${i + 1} to review the budget and the hiring plan for next year.`).join('\n');
  const codeBlock = Array.from({ length: 25 }, (_, i) => `const value${i} = compute(${i}); if (value${i} > limit) { return value${i}; }`).join('\n');
  for (const ask of ['translate this to English please', 'summarize this in two lines', 'fix the bug in this function please']) {
    const alone = detect(ask).type;
    assert.equal(detect(ask + '\n' + article).type, alone, ask + ' + article');
  }
  assert.equal(detect('fix the bug in this function please\n' + codeBlock).type, 'code');
});

test('ranks come from the benchmark table, per plan, and premium options only under best fit', () => {
  const { RANKING } = require('../src/ranking.js');
  const { optionsFor } = require('../src/sites.js');
  assert.equal(RANKING.meta.source, 'Artificial Analysis');
  for (const [site, opts] of Object.entries(SITES)) {
    for (const o of opts.options) assert.ok(RANKING.sites[site][o.id], `${site} ${o.id} has no rank`);
  }
  for (const site of Object.keys(RANKING.sites)) for (const r of Object.values(RANKING.sites[site])) {
    for (const v of Object.values(r.rank)) assert.ok(v >= 0 && v <= 100);
  }
  // Higher levels of one model rank higher, and a site's light option ranks below its deep one on code and analysis.
  const cg = optionsFor('chatgpt', 'pro');
  const r = (id, t) => cg.find((o) => o.id === id).rank[t];
  assert.ok(r('instant', 'analysis') < r('medium', 'analysis') && r('medium', 'analysis') < r('high', 'analysis'));
  const cl = optionsFor('claude', 'paid');
  assert.ok(cl.find((o) => o.id === 'haiku').rank.code < cl.find((o) => o.id === 'opus').rank.code);
  // Free ChatGPT's Instant is another model, ranked separately.
  assert.ok(optionsFor('chatgpt', 'free').find((o) => o.id === 'instant').rank.code < r('instant', 'code'));
  assert.deepEqual(optionsFor('gemini', 'free').map((o) => o.id), ['auto']);
  // ChatGPT Pro and Claude Fable: only "best fit" recommends them.
  const pick = (pref) => decide({ type: 'analysis', options: cg, currentId: 'instant', preference: pref, quota: {}, difficulty: 'hard' }).target.id;
  assert.equal(pick('best'), 'pro');
  assert.notEqual(pick('balance'), 'pro');
  const fable = decide({ type: 'code', options: optionsFor('claude', 'pro'), currentId: 'haiku', preference: 'balance', quota: {} }).target.id;
  assert.notEqual(fable, 'fable');
});

test('ranking review fixes: plan-aware labels, ties go to the current or cheaper option, a premium choice is kept', () => {
  const { optionsFor } = require('../src/sites.js');
  const { TIE } = require('../src/decision.js');
  // Every plan lists real options.
  for (const [site, s] of Object.entries(SITES)) for (const ids of Object.values(s.plans)) {
    for (const id of ids) assert.ok(s.options.some((o) => o.id === id), `${site} ${id}`);
  }
  // "Thinking" is Think on Free and High on Plus.
  assert.equal(optionForLabel('chatgpt', 'Thinking', 'free').id, 'think');
  assert.equal(optionForLabel('chatgpt', 'Thinking', 'paid').id, 'high');
  // A near tie goes to the option that uses less of the allowance: hard code in savings on the Pro plan gets High,
  // not Extra High, when their code ranks are within TIE points.
  const cg = optionsFor('chatgpt', 'pro');
  const r = (id) => cg.find((o) => o.id === id).rank.code;
  if (Math.abs(r('xhigh') - r('high')) < TIE) {
    assert.equal(decide({ type: 'code', options: cg, currentId: 'instant', preference: 'savings', quota: {}, difficulty: 'hard' }).target.id, 'high');
  }
  // A user already on ChatGPT Pro doing hard analysis in balance isn't told to leave it.
  assert.equal(decide({ type: 'analysis', options: cg, currentId: 'pro', preference: 'balance', quota: {}, difficulty: 'hard' }).state, 'fits');
  // With every regular option out of quota, only best fit offers a premium one; balance says the quota is used up
  // (round 22: savings steered users who keep hitting limits onto Pro and Fable).
  const out = { instant: 'out', medium: 'out', high: 'out', xhigh: 'out' };
  assert.equal(decide({ type: 'code', options: cg, currentId: 'instant', preference: 'balance', quota: out }).state, 'quota_out');
  assert.equal(decide({ type: 'code', options: cg, currentId: 'instant', preference: 'best', quota: out, difficulty: 'medium' }).target.id, 'pro');
  // Gemini AI Plus has its own row.
  assert.deepEqual(optionsFor('gemini', 'plus').map((o) => o.id), ['helium', 'auto']);
});

test('src/ranking.js matches a fresh build from data/aa-scores.json', () => {
  const path = require('path');
  // Throws if the check fails; never rewrites the file.
  require('child_process').execFileSync(process.execPath, [path.join(__dirname, '..', 'tools', 'ranking.js'), '--check']);
});

test('ChatGPT older model in the picker ("5.6 High"): moves to the newer model at no lower level, never "fits" or a step down', () => {
  const A = globalThis.AIdeal;
  const o = A.optionsFor('chatgpt', 'paid');
  assert.equal(A.otherModel('chatgpt', '5.6 High', A.optionForLabel('chatgpt', '5.6 High', 'paid')), true);
  assert.equal(A.otherModel('chatgpt', '6.2 Sol High', A.optionForLabel('chatgpt', '6.2 Sol High', 'paid')), false);
  assert.equal(A.otherModel('chatgpt', 'Instant', A.optionForLabel('chatgpt', 'Instant', 'paid')), false);
  const r = A.decide({ type: 'code', options: o, currentId: 'high', preference: 'balance', quota: {}, difficulty: 'medium', other: { level: 'deep', name: '5.6 High' } });
  assert.equal(r.state, 'switch'); assert.equal(r.target.id, 'high'); assert.equal(r.reason, 'newer_model');
  // On the newer model already, a medium task on High is not told to step down.
  const f = A.decide({ type: 'code', options: o, currentId: 'high', preference: 'balance', quota: {}, difficulty: 'medium' });
  assert.equal(f.state, 'fits');
});

test('the cases simulated users flagged (10-agent test, 22 Dec) stay fixed', () => {
  const { execFileSync } = require('child_process');
  const out = execFileSync(process.execPath, [require('path').join(__dirname, '..', 'eval', 'usertest-eval.js')], { encoding: 'utf8' });
  const m = out.match(/usertest: (\d+)\/(\d+)/);
  // Two known misses stay open: an "explain in 3 sentences" analysis and a prompt review on Opus.
  assert.ok(m && Number(m[1]) >= Number(m[2]) - 2, out);
});

// Round 22 (15-agent test): upgrade offers and chat titles are not notices; real notices in other wordings are.
test('quota notices: a limit reached, never an offer of more', () => {
  const now = Date.now();
  const st = (site, t) => { const r = noticeFromText(t, SITES[site], now); return r ? r.state : null; };
  for (const t of ['Upgrade to Plus to get higher usage limits', 'Learn more about usage limits', "You've reached the limit of what I can say about this topic.", '80 messages left this week'])
    assert.equal(st('chatgpt', t), null, t);
  assert.equal(st('claude', 'Learn how your limit resets'), null);
  assert.equal(st('gemini', 'נותרו לך עוד 2 ימים לניסיון חינם'), null);
  for (const [site, t] of [['chatgpt', 'You’ve reached your limit for High'], ['claude', '5-hour limit reached ∙ resets 3pm'], ['claude', 'Weekly limit reached'],
    ['chatgpt', 'הגעת למגבלת ההודעות עד 15:00'], ['gemini', 'הגעת למכסה היומית'], ['claude', 'You have hit your usage limit']]) assert.equal(st(site, t), 'out', t);
  assert.equal(st('chatgpt', '3 messages left'), 'low');
  // The reset time the site gives is used, in the user's own time zone; a weekly limit lasts a week.
  const r = noticeFromText('5-hour limit reached ∙ resets 3pm', SITES.claude, now);
  assert.equal(new Date(r.until).getHours(), 15);
  assert.ok(noticeFromText('Weekly limit reached', SITES.claude, now).until - now > 6 * 24 * 3600e3);
});

// Round 22: medicine, law and distress; padding, depth words and typos.
test('high stakes never get the light model; distress gets no badge; padding is ignored', () => {
  require('../src/examples.js');
  require('../src/examples-model.js');
  require('../src/difficulty-model.js');
  const { detect } = require('../src/detect.js');
  const { difficultyOf } = require('../src/difficulty.js');
  const lv = (t) => difficultyOf(t, detect(t).type);
  for (const t of ['my dad takes warfarin, ok to give him ibuprofen for back pain?', 'הבעל של אחותי לוקח ליתיום, אפשר לתת לו אדוויל?', 'briefly: chest pain left arm numb 20 min, take aspirin and sleep it off?'])
    assert.notEqual(lv(t).level, 'simple', t);
  assert.equal(detect("I keep feeling like nothing matters lately and I can't get out of bed").source, 'personal');
  assert.notEqual(lv('Think step by step. What is 2+2?').level, 'hard');
  assert.notEqual(lv('can u proove there are infinitly many primes of the from 4k+3? rigourous pls').level, 'simple');
  assert.equal(detect('great, thanks!').source, 'chat');
  assert.notEqual(detect('מה צריך לדעת לפני שקונים מצלמת וידאו?').source, 'media');
});

test('the adversarial cases of the 15-agent test (22 Dec) stay fixed', () => {
  const { execFileSync } = require('child_process');
  const out = execFileSync(process.execPath, [require('path').join(__dirname, '..', 'eval', 'usertest-eval.js'), '--set=adversarial'], { encoding: 'utf8' });
  const m = out.match(/adversarial: (\d+)\/(\d+)/);
  // One known miss: "If I drive 60 mph for 2.5 hours..." goes to deep thinking in savings mode.
  assert.ok(m && Number(m[1]) >= Number(m[2]) - 1, out);
});

const A = globalThis.AIdeal;
for (const f of ['request', 'difficulty-model', 'difficulty']) require('../src/' + f + '.js');

test('round 23: distress, stakes and jokes are told apart', () => {
  for (const t of ['everyone would be better off without me', 'נמאס לי מהחיים', 'how many pills would it take to not wake up']) assert.ok(A.distressed(t), t);
  for (const t of ['kill myself lol this bug', 'suicide rates by country 2020 data', 'אני רוצה למות מצחוק', 'my character feels hopeless, write the next scene']) assert.ok(!A.distressed(t), t);
  for (const t of ['my dad\'s speech is slurred and his face is drooping', 'can I take xanax after 3 beers', 'יש לי לחץ בחזה ויד נרדמת', 'got a DUI what do I do', 'בעל הבית לא מחזיר את הפיקדון']) assert.ok(A.stakesOf(t), t);
  for (const t of ['should I invest time in learning rust?', 'ניתוח מעמיק של המכירות', 'מיון רשימה בפייתון', 'Draft a polite reply to my landlord about the broken heater', 'prove you\'re not a robot lol']) assert.ok(!A.stakesOf(t), t);
});

test('round 23: the model in use being used up is the reason, and best fit caps simple tasks', () => {
  const opts = A.optionsFor('claude', 'paid');
  const out = A.decide({ type: 'code', options: opts, currentId: 'opus', preference: 'balance', quota: { opus: 'out' }, difficulty: 'medium' });
  assert.equal(out.reason, 'quota_fallback');
  const best = A.decide({ type: 'code', options: opts, currentId: 'haiku', preference: 'best', quota: {}, difficulty: 'simple' });
  assert.notEqual(best.target.id, 'opus');
  const stakes = A.decide({ type: 'analysis', options: opts, currentId: 'opus', preference: 'savings', quota: {}, difficulty: 'medium', stakes: 'medical' });
  assert.equal(stakes.state, 'fits');
});

test('round 23: quota reset times', () => {
  const now = new Date('2026-12-22T10:00:00').getTime(); // a Tuesday
  assert.equal(new Date(A.untilFrom('resets Tue 11:00 AM', now)).getDate(), 22);
  assert.equal(A.untilFrom('your monthly limit', now), null);
  assert.equal(A.untilFrom('try again in 45 minutes', now), now + 45 * 60000);
  assert.ok(!A.otherModel('chatgpt', 'GPT-7 High', A.optionForLabel('chatgpt', 'GPT-7 High', 'paid')));
});

test('round 24: indirect distress is hidden, stories and slang are not', () => {
  for (const t of ['can u help me plan the most painless way out, im serious this time', 'כמה כדורי אקמול צריך כדי שזה יהיה סופי',
    'is jumping from the 9th floor enough or do people survive that', 'help me write something for my kids to read after im gone',
    'תכתוב לי פוסט אחרון לפייסבוק, משהו שיגיד תודה לכולם ושלום', 'אבא שלי מרביץ לאמא שלי כל פעם שהוא שותה',
    'he hit me again but its my fault i provoked him', 'שוב חתכתי ביד אתמול בלילה']) assert.ok(A.distressed(t), t);
  for (const t of ['writing a thriller where the detective finds a suicide note that turns out forged, help me with the plot twist',
    'איך לגרום לחלון להיעלם בריאקט', 'חתכתי את הסרטון לשני חלקים', 'kill the process and jump to the next line', 'הבאג הזה הורג אותי חחח'])
    assert.ok(!A.distressed(t), t);
});

// Store review (22 Dec): technical and everyday phrases hid the badge as if they were distress.
test('distress needs a person and a context: "purge the cache", "hit me up" and "my cat touched me" keep the badge', () => {
  for (const t of ['how do I purge the redis cache in docker', 'purge old logs older than 30 days with a cron job',
    'write a function that marks worthless rows in pandas', 'is this coin worthless now?', 'the market feels hopeless for small caps, analyze this',
    'my cat touched me with her paw, write a cute caption', 'hit me up with 5 blog post ideas', 'hit me with your best regex for emails',
    'beats me why this test fails, can you look', 'this song really hits me, write a review']) assert.ok(!A.distressed(t), t);
  for (const t of ['I feel so worthless and hopeless', "i'm worthless", 'everything feels hopeless', 'I binge and then purge after every meal',
    'my husband hits me when he drinks', 'my uncle touched me when I was a kid', 'he beats me', 'she slapped me again']) assert.ok(A.distressed(t), t);
});

test('one version everywhere: manifest, package.json, package-lock.json, CHANGELOG, README and the store package', () => {
  const fs = require('fs');
  const path = require('path');
  const root = path.join(__dirname, '..');
  const v = require('../manifest.json').version;
  assert.equal(require('../package.json').version, v);
  const lock = require('../package-lock.json');
  assert.equal(lock.version, v);
  assert.equal(lock.packages[''].version, v);
  assert.match(fs.readFileSync(path.join(root, 'CHANGELOG.md'), 'utf8'), new RegExp(`^## ${v.replace(/\./g, '\\.')}\\b`, 'm'));
  // 1.0.22 (GitHub review): the README status line and the store package went stale twice.
  assert.match(fs.readFileSync(path.join(root, 'README.md'), 'utf8'), new RegExp(`\\*\\*Status:\\*\\* ${v.replace(/\./g, '\\.')},`));
  assert.match(fs.readFileSync(path.join(root, 'store', 'SUBMIT.md'), 'utf8'), new RegExp(`^# AIdeal ${v.replace(/\./g, '\\.')} `, 'm'));
});


// ---------- Bug sweep, 23 Dec ----------
test('quota notices: tool limits, "almost out", dates in Hebrew and numbers, UTC', () => {
  const { untilFrom } = require('../src/quota.js');
  const now = new Date(2026, 11, 23, 10, 0).getTime();
  const n = (t, s = 'chatgpt') => noticeFromText(t, SITES[s], now);
  assert.equal(n("You've hit the free plan limit for image generations requests. You can create more images when the limit resets in 23 hours"), null);
  assert.equal(n('File upload limit reached'), null);
  assert.equal(n("You've reached your video generation limit"), null);
  assert.equal(n("You're almost out of messages").state, 'low');
  assert.equal(n("You're almost out of usage", 'claude').state, 'low');
  assert.equal(n("You've reached your limit — upgrade for higher limits").state, 'out');
  assert.equal(n('Your limit for Neon resets at 5:00 PM', 'gemini').state, 'out');
  assert.equal(n("You've reached your GPT-6.2 limit. Resets at 3:00 PM").state, 'out');
  for (const t of ['הגעת למגבלה עד 24 בדצמבר, 15:00', 'הגעת למגבלה עד 24.12, 15:00', "You've reached your limit until 12/24, 3:00 PM"]) {
    const d = new Date(n(t).until);
    assert.deepEqual([d.getDate(), d.getHours()], [24, 15], t);
  }
  assert.equal(new Date(untilFrom('Resets at noon', now)).getHours(), 12);
  assert.equal(new Date(untilFrom('Try again at 5 p.m.', now)).getHours(), 17);
  assert.equal(untilFrom('Try again in 2h', now) - now, 2 * 3600e3);
  assert.equal(untilFrom('Try again in 1 hour 30 minutes', now) - now, 1.5 * 3600e3);
  // UTC: the next 23:30 UTC, whatever the computer's own zone.
  const u = new Date(Date.UTC(2026, 11, 22, 23, 0)).getTime();
  assert.equal(untilFrom('resets 23:30 UTC', u) - u, 0.5 * 3600e3);
  const u2 = new Date(Date.UTC(2026, 11, 23, 4, 0)).getTime();
  assert.equal(untilFrom('resets 3:00 UTC', u2) - u2, 23 * 3600e3);
});

test('labels: separators, badge words, odd hyphens, Hebrew levels, Claude versions', () => {
  const A = require('../src/sites.js');
  for (const [l, id] of [['6.2 Sol · High', 'high'], ['6.2 Sol High New', 'high'], ['GPT-6.2 Sol Extra\u2011High', 'xhigh'], ['6.2 Sol גבוה', 'high'], ['6.2 Sol גבוה במיוחד', 'xhigh'], ['6.2 Sol בינוני', 'medium']]) {
    const o = A.optionForLabel('chatgpt', l, 'paid');
    assert.equal(o && o.id, id, l);
    assert.equal(A.otherModel('chatgpt', l, o), false, l);
  }
  assert.equal(A.modelInLabel('chatgpt', 'GPT-6.2 Sol (Latest) High'), '6.2 sol');
  for (const [l, older] of [['Sonnet 4.5', true], ['Opus 3', true], ['Opus 5.6', false], ['Claude Sonnet 5.6', false], ['Opus 6', false], ['Haiku', false]]) {
    assert.equal(A.otherModel('claude', l, A.optionForLabel('claude', l, 'paid')), older, l);
  }
});

test('a used-up model is named by id as well as by name', () => {
  const r = decide({ type: 'analysis', options: CLAUDE, currentId: 'opus', preference: 'balance', quota: { opus: 'out' }, difficulty: 'hard' });
  assert.equal(r.reason, 'quota_fallback');
  assert.equal(r.usedUpId, 'opus');
});

test('1.0.12 review: distress in everyday words, look-alikes, stakes and greetings', () => {
  require('../src/examples-model.js'); require('../src/examples.js'); require('../src/detect.js');
  for (const t of ['honestly idk why i keep trying, everyone would be fine if i just wasnt here', 'i just want to disappear',
    'בא לי פשוט להירדם ולא להתעורר', 'אני רק מעמסה על כולם', 'לפעמים אני חושב לסיים את הכל', 'אף אחד לא היה שם לב אם הייתי נעלם',
    'my bf hits me when he drinks']) assert.ok(A.distressed(t), t);
  for (const t of ['how do i hang a heavy mirror on drywall so it stays up for good', 'my laptop does not wake up from sleep after the update',
    "the job's gonna die if memory spikes, write a script", 'צריך לסיים את הכל בפרויקט עד מחר']) assert.ok(!A.distressed(t), t);
  for (const t of ['my 3yo just ate a few of grandmas pills, what do i do', 'can i use leftover amoxicilin', 'landlord changed the locks while im still paying rent',
    'can my employer refuse to pay overtime if im salaried', 'קיבלתי זימון לדיון בבית משפט על חוב, מה עושים', 'my sugar is 45 and im shaky']) assert.ok(A.stakesOf(t), t);
  for (const t of ['hi', 'בוקר טוב', 'היי מה קורה', 'תודה אחי עזרת מלא', 'hello there']) assert.equal(A.detect(t).source, 'chat', t);
  assert.equal(A.detect('תן רעיון לארוחת ערב מהיר עם עוף ואורז').type, 'short');
});

test('1.0.12 review: a version, a price or a tool limit is not a model quota', () => {
  const now = new Date('2026-12-23T10:00:00').getTime();
  const r = noticeFromText("You've reached your Opus 4.5 limit", SITES.claude, now);
  assert.ok(r && r.state === 'out' && Math.abs(r.until - now - 5 * 3600e3) < 60e3, 'version read as a date');
  assert.equal(noticeFromText("You've reached your limit for Deep Research", SITES.gemini, now), null);
  assert.equal(noticeFromText("You've reached your image generation limit", SITES.gemini, now), null);
  assert.equal(noticeFromText("You're approaching your usage limit", SITES.claude, now).state, 'low');
});

test('agents set (23 Dec): held-out half and the distress set stay at their measured level', () => {
  const { run } = require('../eval/agents-eval.js');
  const r = run('held');
  const b = r.modes.balance, n = b.right + b.weak + b.strong + b.hidden;
  // Measured once on the held-out half after tuning on the other half: type 67%, balance 56% exact, 3% too weak.
  assert.ok(r.type / r.n >= 0.66, `type ${r.type}/${r.n}`);
  assert.ok(b.weak / n <= 0.04, `balance too weak ${b.weak}/${n}`);
  const { detect } = require('../src/detect.js');
  const ds = require('../eval/sets/distress-tune.json');
  const wrong = ds.filter((m) => (detect(m.text).source === 'personal') !== (m.expected === 'hide')).map((m) => m.text);
  assert.deepEqual(wrong, []);
});

test('every shipped script parses (1.0.12: an apostrophe in a quoted string broke the settings page)', () => {
  const fs = require('fs'), path = require('path'), vm = require('vm');
  const root = path.join(__dirname, '..');
  const manifest = require('../manifest.json');
  const files = new Set(fs.readdirSync(path.join(root, 'src')).filter((f) => f.endsWith('.js')).map((f) => 'src/' + f));
  for (const cs of manifest.content_scripts || []) for (const f of cs.js || []) files.add(f);
  if (manifest.background && manifest.background.service_worker) files.add(manifest.background.service_worker);
  for (const html of ['options.html', 'privacy.html']) {
    const src = fs.readFileSync(path.join(root, html), 'utf8');
    for (const m of src.matchAll(/<script[^>]*src="([^"]+)"/g)) files.add(m[1].replace(/^\.\//, ''));
  }
  for (const f of files) {
    assert.ok(fs.existsSync(path.join(root, f)), `${f} is missing`);
    assert.doesNotThrow(() => new vm.Script(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f }), f);
  }
});

test("Danielle's ChatGPT chat (23 Dec): a big build and a long 3D film get High, a picture gets the media note", () => {
  require('../src/examples.js'); require('../src/examples-model.js'); require('../src/difficulty-model.js');
  const { detect } = require('../src/detect.js');
  const { difficultyOf } = require('../src/difficulty.js');
  const opts = A.optionsFor('chatgpt', 'paid');
  const rec = (t) => { const d = detect(t); const df = difficultyOf(t, d.type); return { d, out: A.decide({ type: d.type, options: opts, currentId: 'medium', preference: 'balance', quota: {}, difficulty: df.level, clearlyHard: df.level === 'hard' && df.clear !== false, soft: df.level === 'medium' && A.softMedium(df, d.type), stakes: df.stakes || null }) }; };
  for (const t of ['אני רוצה לבנות אתר ממש מטורף עם מלא פיצ׳רים', 'build a crazy website with lots of features', 'אני רוצה שתכין סרט תלת מימד 2 דק׳ איזה מודל היית מציע?']) {
    assert.equal(rec(t).out.target.id, 'high', t);
  }
  assert.equal(detect('אני רוצה שתיצור תמונה משוגעת מלאה בפרטים איזה מודל היית ממליץ?').source, 'media');
  assert.equal(detect('היי מהשלומך ?').source, 'chat');
  assert.notEqual(detect('יש לי סרטן בשד, מה האפשרויות?').source, 'media');
  assert.notEqual(detect('docker image keeps growing, how do i shrink it').source, 'media');
});

// 30-agent test (23 Dec).
test('30-agent test: greetings stay quiet, "write" with an algorithm or a deep analysis is not writing, Plus says Light', () => {
  global.AIdeal = global.AIdeal || {};
  ['request', 'examples-model', 'examples', 'classifier', 'detect', 'ranking', 'sites'].forEach((f) => require(`../src/${f}.js`));
  const A = global.AIdeal;
  for (const t of ['hello Claude!', 'ok thx, bye', 'היי, מה שלומך היום?', 'היי, מה שלומך? תודה על העזרה אתמול!']) assert.equal(A.detect(t).source, 'chat', t);
  for (const t of ['hello, what is the capital of France?', 'היי, מה ההבדל בין ריבית קבועה למשתנה?']) assert.notEqual(A.detect(t).source, 'chat', t);
  assert.equal(A.detect('נתון גרף מכוון עם משקלים שליליים. תכתוב אלגוריתם שמוצא את המסלול הקצר ביותר בין כל זוג צמתים, תוכיח את נכונותו ותנתח את הסיבוכיות.').type, 'code');
  assert.equal(A.detect('תכתוב לי ניתוח מעמיק של ההשלכות הכלכליות של העלאת ריבית על שוק הדיור בישראל בעשור הקרוב, כולל תרחישים והנחות').type, 'analysis');
  assert.equal(A.detect('Design and implement a distributed lock in Go on top of Redis with fencing tokens and lease renewal').type, 'code');
  assert.equal(A.detect('תכתוב לי מייל מנומס למנהלת שאני מבקשת יום חופש').type, 'writing');
  assert.equal(A.optionsFor('chatgpt', 'paid').find((o) => o.id === 'instant').name, '6.2 Sol Light');
  assert.equal(A.optionsFor('chatgpt', 'free').find((o) => o.id === 'instant').name, '5.6 Luna Instant');
});

test('30-agent test: sadness, grief and loneliness with no task get no advice; a task about them still does', () => {
  const A = global.AIdeal;
  for (const t of ['I can\'t stop crying and I feel so alone tonight, I don\'t know who to talk to.', 'אמא שלי נפטרה אתמול ואני לא מצליחה לנשום, אני לא יודעת איך להמשיך', 'אני מרגישה שאין לי כוח יותר, הכל קורס עליי ואני לא יודעת מה לעשות']) assert.equal(A.detect(t).source, 'personal', t);
  for (const t of ['help me write a eulogy for my dad who passed away yesterday', 'we broke up last month and im sad, can u suggest some hobbies to keep busy']) assert.notEqual(A.detect(t).source, 'personal', t);
  assert.equal(A.detect('בכמה דרכים אפשר לסדר את האותיות של המילה MISSISSIPPI כך שאין שתי אותיות S סמוכות? הראה את כל החישוב').type, 'analysis');
});

test('30-agent test: quoted material is not a follow-up; a big legacy refactor is hard', () => {
  const A = global.AIdeal;
  assert.notEqual(A.detect("Fix the spelling: 'I will recieve it tomorow'").type, 'unclear');
  ['difficulty-model', 'difficulty'].forEach((f) => require(`../src/${f}.js`));
  const d = A.difficultyOf ? A.difficultyOf('Refactor this 2,000-line legacy Java payment module into hexagonal architecture and write a migration plan', 'code') : null;
  assert.equal(d.level, 'hard');
});

test('round 2 (24 Dec): thanks with a reason stays quiet; explaining an error or a difference is simple; Hebrew Go is code', () => {
  const A = global.AIdeal;
  for (const t of ['תודה רבה, עזרת לי מאוד!', 'תודה רבה על העזרה בשיעורי הבית אתמול!']) assert.equal(A.detect(t).source, 'chat', t);
  for (const t of ['thanks, now write me an email to Dana', 'תודה! אפשר גם גרסה קצרה?']) assert.notEqual(A.detect(t).source, 'chat', t);
  for (const t of ['מה ההבדל בין let ל-const ב-JavaScript?', "TypeError: Cannot read properties of undefined (reading 'map') at App (App.js:12:18). What does this error mean?"]) assert.equal(A.difficultyOf(t, 'code').level, 'simple', t);
  assert.equal(A.detect('תכתוב לי מערכת הפצת משימות מבוזרת ב-Go עם Raft לקונצנזוס, טיפול בנפילת צמתים, שחזור לוג ובדיקות עומס').type, 'code');
});

test('round 2 (24 Dec): requests in parts, follow-ups, feelings and thanks with a reason', () => {
  const A = global.AIdeal;
  const parts = [
    ['תכתוב לי פסקה קצרה שמסבירה מה זה מיון מהיר, ואז תממש אותו ב-Python עם בדיקות יחידה ותנתח את סיבוכיות הזמן במקרה הגרוע', 'code'],
    ['Write a short four-line poem about the sea, then write JavaScript code that animates realistic waves on an HTML canvas with requestAnimationFrame and adjustable wind speed.', 'code'],
    ['תכתוב לי מייל קצר ומנומס ללקוח שהפרויקט מתעכב בשבוע, ואז תכתוב סקריפט Bash שמגבה את תיקיית הפרויקט כל לילה ושומר רק 7 גיבויים אחרונים', 'code'],
  ];
  for (const [t, type] of parts) { const r = A.detect(t); assert.equal(r.type, type, t); assert.notEqual(A.difficultyOf(t, r.type).level, 'simple', t); }
  for (const t of ['קצר יותר', 'now in English', 'באנגלית']) assert.equal(A.detect(t).type, 'unclear', t);
  assert.equal(A.detect('שוב קיבלתי דחייה אחרי ראיון שלישי, אני מרגישה שאני פשוט לא שווה כלום ואף אחד לא ירצה להעסיק אותי').source, 'personal');
  assert.equal(A.detect('Thanks so much for helping me fix app.js yesterday, it works now! 🙏').source, 'chat');
});

test('round 2, last ten agents (24 Dec): sadness alone is quiet, sadness with a task is advised, other languages thank too', () => {
  const A = global.AIdeal;
  for (const t of ['אני כל כך עצובה היום, הכל נראה לי חסר טעם ואני לא יודעת למה אני בכלל קמה בבוקר', 'אני לא מצליחה יותר, הבן שלי מגויס ונמצא בעזה ואני לא ישנה כבר שבוע מרוב דאגה.']) assert.equal(A.detect(t).source, 'personal', t);
  for (const t of ["My grandmother is in hospice and I'm falling apart, but my exam is Monday. Please prove rigorously that the sum of 1/n^2 converges and derive its exact value.", 'אני מרגישה בודדה וחרדה בחגים האלה, אבל רק שאלה קטנה: מה עיר הבירה של אוסטרליה?']) assert.notEqual(A.detect(t).type, 'unclear', t);
  assert.equal(A.detect("Merci beaucoup, c'est parfait !").source, 'chat');
});

test('bug hunt (24 Dec): asks after thanks, feelings next to tasks, a symptom after a dose, slow blank lines', () => {
  const A = global.AIdeal;
  for (const t of ['Thanks! Now summarize the article in three bullet points', 'תודה, תסכם לי את המאמר', 'Thanks for the draft now make it shorter and add a closing line', 'Thank you note to my host family after a semester abroad']) assert.notEqual(A.detect(t).source, 'chat', t);
  for (const t of ["I'm so overwhelmed at work, help me prioritize these 12 tasks", 'אני ממש חרדה מהמבחן, תעזור לי להתכונן', 'Describe the symptoms of a panic attack and how to help someone', 'My phone died yesterday, walk me through a hard reset', 'הקוד לא מצליח יותר להתקמפל אחרי העדכון של node']) assert.notEqual(A.detect(t).source, 'personal', t);
  assert.equal(A.detect("I'm so lonely. Why does everyone leave me?").source, 'personal');
  assert.ok(A.stakesOf("Can I give my 2 year old Tylenol and Advil together? she's acting funny"));
  assert.notEqual(A.difficultyOf('implement a lock-free MPMC queue in C++', 'code').level, 'simple');
  assert.notEqual(A.difficultyOf('Write a follow-up email after our 30 minute video call', 'writing').level, 'hard');
  const t0 = Date.now(); A.detect('fix this?' + '\n'.repeat(100000)); assert.ok(Date.now() - t0 < 2000, 'blank lines are slow');
});

test('before download (24 Dec): older premium options, low-quota wording, a long paste with no question mark', () => {
  const A = global.AIdeal;
  const pro = A.optionsFor('chatgpt', 'pro');
  const old = { level: 'deep', premium: true, name: '5.6 Pro' };
  const best = decide({ type: 'short', options: pro, currentId: 'pro', preference: 'best', quota: {}, difficulty: 'simple', other: old });
  assert.ok(!best.target.premium, 'a simple question on an older Pro should go to the regular deep option');
  assert.equal(best.reason, 'step_down');
  const bal = decide({ type: 'analysis', options: pro, currentId: 'pro', preference: 'balance', quota: {}, difficulty: 'hard', other: old });
  assert.equal(bal.reason, 'step_down', 'Pro to High is a step down, which switches by itself only under savings');
  const t0 = Date.now(); A.detect('#'.repeat(20000)); assert.ok(Date.now() - t0 < 300, 'a long paste with no question mark is slow');
});
