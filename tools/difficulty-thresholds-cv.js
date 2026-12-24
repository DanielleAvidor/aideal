// Chooses how the rules and the difficulty model are combined (src/difficulty.js TH) from the cross-validated
// predictions that `node tools/train-difficulty.js --cv` writes, never from a held-out set. The cost table makes a
// hard task called simple the worst mistake and a task sent one level too high the cheapest one.
// Run: node tools/train-difficulty.js --cv && node tools/difficulty-thresholds-cv.js
const os = require('os');
for (const f of ['strings', 'ranking', 'sites', 'request', 'classifier', 'examples', 'examples-model', 'detect', 'difficulty']) require(`../src/${f}.js`);
const A = globalThis.AIdeal;
const { expand } = require('../eval/expand.js');
const P = require(os.tmpdir() + '/aideal-cv-difficulty.json');
const L = ['simple', 'medium', 'hard'];
// COST[need][got]
const [W1, W2] = (process.argv[2] || '3,6').split(',').map(Number); // one step too weak, two steps too weak
const COST = { simple: { simple: 0, medium: 1, hard: 2 }, medium: { simple: W1, medium: 0, hard: 1 }, hard: { simple: W2, medium: W1, hard: 0 } };
const MIN_RECALL = Number((process.argv.find((a) => a.startsWith('--recall=')) || '--recall=0').slice(9));
const rows = P.map((p) => ({ ...p, text: expand(p.text) }));
const TH = A.difficultyThresholds;
function score() {
  let cost = 0; const m = {};
  for (const r of rows) { const got = A.difficultyOf(r.text, r.type, r.probs).level || 'medium'; cost += COST[r.level][got]; m[r.level + '>' + got] = (m[r.level + '>' + got] || 0) + 1; }
  const n = rows.length, exact = L.reduce((a, l) => a + (m[l + '>' + l] || 0), 0);
  const weak = (m['medium>simple'] || 0) + (m['hard>simple'] || 0) + (m['hard>medium'] || 0);
  const H = rows.filter((r) => r.level === 'hard').length, recall = (m['hard>hard'] || 0) / H;
  // A floor on how many hard tasks keep deep thinking: below it a choice costs too much whatever else it saves.
  if (recall < MIN_RECALL) cost += 10000;
  return { cost, exact: exact / n, weak: weak / n, hardAsSimple: m['hard>simple'] || 0, recall, m };
}
const show = (s) => `hard kept ${(100 * s.recall).toFixed(1)}% cost ${s.cost} exact ${(100 * s.exact).toFixed(1)}% weak ${(100 * s.weak).toFixed(1)}% hard called simple ${s.hardAsSimple}`;
const start = { ...TH }, s0 = score();
console.log('current', JSON.stringify(start), show(s0));
const grid = (lo, hi) => { const o = []; for (let x = lo; x <= hi + 1e-9; x += 0.05) o.push(Number(x.toFixed(2))); return o; };
// Product limits kept from earlier rounds: the model alone calls a task hard only at 0.54 or more (22 Dec: a birthday
// greeting and a parents' email went to deep thinking at 0.35), and lifts a light job only when fairly sure (round 21).
const RANGE = { hard: [0.15, 0.6], hardAlone: [0.54, 0.75], simple: [0.25, 0.6], simpleAlone: [0.4, 0.8], veto: [0.45, 0.9], capUp: [0.55, 0.8], capMedium: [0.6, 0.85] };
for (const k of Object.keys(RANGE)) TH[k] = Math.min(RANGE[k][1], Math.max(RANGE[k][0], TH[k]));
let best = score();
for (let pass = 0; pass < 3; pass++) for (const k of Object.keys(RANGE)) {
  let bv = TH[k];
  for (const v of grid(...RANGE[k])) { TH[k] = v; const s = score(); if (s.cost < best.cost) { best = s; bv = v; } }
  TH[k] = bv;
}
console.log('chosen ', JSON.stringify(TH), show(best));
console.log(JSON.stringify(best.m));
if (process.argv.includes('--json')) require('fs').writeFileSync(os.tmpdir() + '/aideal-th.json', JSON.stringify(TH));
