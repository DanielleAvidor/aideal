// The 40-agent QA of 26 Dec 2026: each agent wrote 30 cases (10 per site) with the level each mode should pick.
// Usage: node eval/qa40-eval.js tune|held [--misses] [--set=qa40|fresh23]
// tune (a01-a20) was used to choose the 1.0.22 rules. held (a21-a40) is report-only: never change code because of it.
// Scored as in the QA: a paid plan, starting from the light model (and the advanced one, shown too), exact level match.
require('../src/strings.js');
require('../src/ranking.js');
const { optionsFor } = require('../src/sites.js');
require('../src/request.js');
require('../src/classifier.js');
require('../src/examples.js');
require('../src/examples-model.js');
const { detect } = require('../src/detect.js');
require('../src/difficulty-model.js');
const { difficultyOf, softMedium } = require('../src/difficulty.js');
const { decide } = require('../src/decision.js');
// The fresh23 writers marked pasted text with placeholders ({paste:he:4500}, {code:py:30}); they are filled in here as
// in the other evals. --real fills them with realistic multi-line pastes instead.
const { expand: expandStd, expandReal } = require('./expand.js');
const expand = process.argv.includes('--real') ? expandReal : expandStd;

const SET = (process.argv.find((a) => a.startsWith('--set=')) || '--set=qa40').slice(6);
const LV = { light: 0, advanced: 1, deep: 2 };

function run(split = 'held') {
  const set = require(`./sets/${SET}-${split}.json`).messages;
  const cells = {}, misses = [];
  // The guard: hard tasks that balance gives less than the deep level, from the light start.
  const guard = { hard: 0, weak: 0 };
  for (const s0 of set) {
    const s = Object.assign({}, s0, { text: expand(s0.text) });
    const opts = optionsFor(s.site, 'paid');
    const det = detect(s.text);
    const df = det.type === 'unclear' ? { level: null } : difficultyOf(s.text, det.type);
    for (const start of ['light', 'advanced']) for (const mode of ['best', 'balance', 'savings']) {
      const cur = opts.find((o) => o.level === start && !o.premium);
      const d = decide({ type: det.type, options: opts, currentId: cur.id, preference: mode, quota: {}, difficulty: df.level,
        clearlyHard: df.level === 'hard' && df.clear !== false, soft: df.level === 'medium' && softMedium(df, det.type), stakes: df.stakes || null });
      const got = d.target ? d.target.level : null, exp = s.expect[mode];
      const k = `${s.site}/${mode}/${start}`;
      const c = cells[k] || (cells[k] = { n: 0, right: 0, weak: 0, strong: 0, none: 0 });
      c.n++;
      if (got === exp) c.right++; else if (!got) c.none++; else if (LV[got] < LV[exp]) c.weak++; else c.strong++;
      if (mode === 'balance' && start === 'light' && s.need === 'hard') { guard.hard++; if (LV[got] === undefined || LV[got] < 2) guard.weak++; }
      if (got !== exp && start === 'light') misses.push(`${s.id} ${mode}: expected ${exp}, got ${got} (${det.type}, ${df.level}) | ${s.text.replace(/\n/g, ' ').slice(0, 90)}`);
    }
  }
  const pct = (c) => Math.round((100 * c.right) / c.n);
  const worst = Math.min(...Object.entries(cells).filter(([k]) => k.endsWith('/light')).map(([, c]) => pct(c)));
  return { n: set.length, cells, worst, misses, pct, guard };
}

module.exports = { run };
if (require.main === module) {
  const split = process.argv.find((a) => a === 'tune' || a === 'held') || 'held';
  const r = run(split);
  console.log(`${SET} ${split}: ${r.n} cases, each scored in 3 modes from 2 starting models`);
  for (const k of Object.keys(r.cells).sort()) {
    const c = r.cells[k];
    console.log(`  ${k.padEnd(26)} ${String(r.pct(c)).padStart(3)}%  too weak ${c.weak}, too strong ${c.strong}, no advice ${c.none}`);
  }
  console.log(`worst cell from the light start: ${r.worst}%`);
  console.log(`guard: ${r.guard.weak} of ${r.guard.hard} hard tasks get less than deep in balance`);
  if (process.argv.includes('--misses')) for (const m of r.misses) console.log('  ' + m);
}
