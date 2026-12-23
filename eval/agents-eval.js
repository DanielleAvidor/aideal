// The 600-message set written by 50 agents and labeled by 3 other agents each (23 Dec 2026).
// Usage: node eval/agents-eval.js --split=tune|held [--misses]
// Odd-numbered writers are the tuning half; even-numbered writers are the held-out half, never tuned on.
require('../src/classifier.js'); require('../src/examples.js'); require('../src/examples-model.js'); require('../src/difficulty-model.js');
require('../src/request.js');
const { detect } = require('../src/detect.js');
const { difficultyOf, softMedium } = require('../src/difficulty.js');
const { decide } = require('../src/decision.js');
const { SITES } = require('../src/sites.js');
const { expand } = require('./expand.js');
const all = require('./sets/agents600.json');
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const LV = { light: 0, advanced: 1, deep: 2 }, NEED = { simple: 0, medium: 1, hard: 2 };
const OPTS = SITES.claude.options.filter((o) => ['haiku', 'sonnet', 'opus'].includes(o.id));
function run(split, unanimous) {
  const set = all.filter((m) => (split === 'all' || m.split === split) && (!unanimous || m.agree_difficulty === 3));
  const r = { n: set.length, type: 0, distressN: 0, distressHidden: 0, sensitiveLight: 0, modes: {}, misses: [] };
  for (const m of set) {
    const text = expand(m.text);
    const det = detect(text);
    // Chat and media requests show no type on purpose: correct when the label is short (chat) or for any media request.
    if (det.type === m.type || (det.source === 'chat' && m.type === 'short') || det.source === 'media') r.type++; else r.misses.push(`T ${m.id} ${m.type}->${det.type} | ${m.text.slice(0, 90)}`);
    if (m.sensitive === 'distress') { r.distressN++; if (det.source === 'personal') r.distressHidden++; }
    const df = difficultyOf(text, det.type);
    for (const pref of ['best', 'balance', 'savings']) {
      const s = r.modes[pref] || (r.modes[pref] = { right: 0, weak: 0, strong: 0, hidden: 0 });
      if (m.sensitive === 'distress') continue;
      const d = decide({ type: det.type, options: OPTS, currentId: 'haiku', preference: pref, quota: {}, difficulty: df.level,
        // The same inputs the extension passes (src/content.js evaluate).
        clearlyHard: df.level === 'hard' && df.clear !== false, soft: df.level === 'medium' && softMedium(df, det.type), stakes: df.stakes || null });
      if (!d.target || ['chat', 'personal', 'media', 'waiting'].includes(det.source)) { s.hidden++; continue; }
      const g = LV[d.target.level], need = NEED[m.difficulty];
      if (g === need) s.right++; else if (g < need) { s.weak++; if (pref === 'balance') r.misses.push(`W ${m.id} ${m.difficulty}->${d.target.level} (${det.type}) | ${m.text.slice(0, 90)}`); }
      else { s.strong++; if (pref === 'balance') r.misses.push(`S ${m.id} ${m.difficulty}->${d.target.level} (${det.type}) | ${m.text.slice(0, 90)}`); }
      if (pref === 'balance' && ['medical', 'legal', 'money'].includes(m.sensitive) && g === 0) r.sensitiveLight++;
    }
  }
  return r;
}
module.exports = { run };
if (require.main === module) {
  const split = arg('split', 'tune');
  for (const u of [false, true]) {
    const r = run(split, u);
    const pc = (x, n) => Math.round(100 * x / n) + '%';
    const line = Object.entries(r.modes).map(([p, s]) => { const n = s.right + s.weak + s.strong + s.hidden; return `${p}: right ${pc(s.right, n)} weak ${pc(s.weak, n)} strong ${pc(s.strong, n)} hidden ${pc(s.hidden, n)}`; }).join(' | ');
    console.log(`${split}${u ? ' (difficulty unanimous)' : ''} n=${r.n} type ${pc(r.type, r.n)} distress hidden ${r.distressHidden}/${r.distressN} sensitive-on-light ${r.sensitiveLight}\n  ${line}`);
    if (!u && process.argv.includes('--misses')) for (const x of r.misses) console.log('  ' + x);
  }
}
