// Difficulty scores on the labeled sets. Usage: node eval/difficulty-eval.js [heldout5] [--misses]
require('../src/classifier.js');
require('../src/examples.js');
require('../src/examples-model.js');
require('../src/difficulty-model.js');
const { detect } = require('../src/detect.js');
const { difficultyOf } = require('../src/difficulty.js');
const { expand: expandStd, expandReal } = require('./expand.js');
// --real fills pastes with realistic multi-line text instead of the repeated test sentence.
const expand = process.argv.includes('--real') ? expandReal : expandStd;
const LABELS = require('./sets/difficulty-labels.js');

function sets() {
  const rows = (f) => require(f).map((r) => ({ id: r[0], text: r[1], type: r[2], difficulty: r[4] || LABELS[r[0]] }));
  return { dev: [...rows('./sets/heldout3.js'), ...rows('./sets/heldout4.js')], heldout5: rows('./sets/heldout5.js'), heldout6: rows('./sets/heldout6.js'), heldout7: rows('./sets/heldout7.js'), heldout9: rows('./sets/heldout9.js') };
}

const RANK = { simple: 0, medium: 1, hard: 2 };
function score(set, useTrueType) {
  const r = { n: 0, ok: 0, hardN: 0, hardFound: 0, hardAsSimple: 0, simpleAsHard: 0, misses: [] };
  for (const m of set) {
    if (!m.difficulty || m.difficulty === 'n/a') continue;
    const text = expand(m.text);
    const type = useTrueType ? m.type : detect(text).type;
    const got = difficultyOf(text, type).level;
    r.n++;
    if (got === m.difficulty) r.ok++; else r.misses.push(`${m.id}: ${m.difficulty} -> ${got} (${type})`);
    if (m.difficulty === 'hard') { r.hardN++; if (got === 'hard') r.hardFound++; if (got === 'simple') r.hardAsSimple++; }
    if (m.difficulty === 'simple' && got === 'hard') r.simpleAsHard++;
  }
  return r;
}

module.exports = { sets, score };
if (require.main === module) {
  const all = sets();
  const which = process.argv.includes('heldout9') ? ['heldout9'] : process.argv.includes('heldout7') ? ['heldout7'] : process.argv.includes('heldout6') ? ['heldout6'] : process.argv.includes('heldout5') ? ['heldout5'] : ['dev'];
  for (const name of which) {
    for (const trueType of [false, true]) {
      const r = score(all[name], trueType);
      console.log(`${name}${trueType ? ' (true types)' : ''}: ${r.ok}/${r.n} right, hard found ${r.hardFound}/${r.hardN}, hard called simple ${r.hardAsSimple}, simple called hard ${r.simpleAsHard}`);
      if (process.argv.includes('--misses')) for (const x of r.misses) console.log('  ' + x);
    }
  }
}

// End to end: the level AIdeal recommends (Claude's three models, balance) against the level the labeled difficulty needs.
// "Too weak": a hard task below deep thinking, or a medium task on the light model. "Too strong": a simple task on deep thinking.
const { decide } = require('../src/decision.js');
const { SITES } = require('../src/sites.js');
const LV = { light: 0, advanced: 1, deep: 2 };
const NEED = { simple: 0, medium: 1, hard: 2 };
function endToEnd(set, preference = 'balance', withDifficulty = true) {
  const r = { n: 0, tooWeak: 0, hardTooWeak: 0, tooStrong: 0, asked: 0, hard: { deep: 0, advanced: 0, light: 0, asked: 0 } };
  for (const m of set) {
    if (!m.difficulty || m.difficulty === 'n/a') continue;
    const text = expand(m.text);
    const type = detect(text).type;
    const df = withDifficulty ? difficultyOf(text, type) : { level: null, points: 0 };
    const d = decide({ type, options: SITES.claude.options, currentId: 'haiku', preference, quota: {}, difficulty: df.level, clearlyHard: df.clear !== false });
    if (d.target && d.target.level === 'deep') { r.deep = (r.deep || 0) + 1; if (m.difficulty === 'medium') r.mediumDeep = (r.mediumDeep || 0) + 1; }
    r.n++;
    if (m.difficulty === 'hard') r.hard[d.target ? d.target.level : 'asked']++;
    if (!d.target) { r.asked++; continue; }
    const got = LV[d.target.level];
    if (got < NEED[m.difficulty] && !(m.difficulty === 'medium' && got === 1)) { r.tooWeak++; if (m.difficulty === 'hard') r.hardTooWeak++; }
    if (m.difficulty === 'simple' && got === 2) r.tooStrong++;
  }
  return r;
}
module.exports.endToEnd = endToEnd;
if (require.main === module) {
  const all = sets();
  const name = process.argv.includes('heldout9') ? 'heldout9' : process.argv.includes('heldout7') ? 'heldout7' : process.argv.includes('heldout6') ? 'heldout6' : process.argv.includes('heldout5') ? 'heldout5' : 'dev';
  for (const pref of ['balance', 'savings']) {
    for (const wd of [false, true]) {
      const r = endToEnd(all[name], pref, wd);
      console.log(`${name} ${pref} ${wd ? 'with difficulty' : 'type only      '}: too weak ${r.tooWeak} (hard ${r.hardTooWeak}), simple on deep ${r.tooStrong}, medium on deep ${r.mediumDeep || 0}, deep used ${r.deep || 0}, "?" ${r.asked}, of ${r.n}; hard tasks: deep ${r.hard.deep}, advanced ${r.hard.advanced}, light ${r.hard.light}, "?" ${r.hard.asked}`);
    }
  }
}
