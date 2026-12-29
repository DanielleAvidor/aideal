// Trains the difficulty model (simple / medium / hard) and writes src/difficulty-model.js.
// Usage: node tools/train-difficulty.js [--cv]
// Data: data/training.js with data/training-difficulty.js, data/training2.js, the labeled sets 3-6, and (1.0.23) the tune
// halves of the 26 Dec QA sets.
// Held-out set 7 is never used, and training items too similar to it are dropped first.
const fs = require('fs');
const path = require('path');
const { examplesVector, EXAMPLE_SIZE: SIZE } = require('../src/examples.js');
const { expand } = require('../eval/expand.js');
const { difficultyModelInput } = require('../src/difficulty.js');
// The model learns from what the user typed only (see modelInput in src/difficulty.js).
const vec = (text) => examplesVector(difficultyModelInput(expand(text)));
const LEVELS = ['simple', 'medium', 'hard'];

function grams(s) {
  s = ' ' + s.toLowerCase().replace(/\{[^}]*\}/g, '') + ' ';
  const o = new Set();
  for (let i = 0; i < s.length - 2; i++) o.add(s.slice(i, i + 3));
  return o;
}
const words = (s) => new Set(s.toLowerCase().replace(/\{[^}]*\}/g, '').split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 1));
const jaccard = (a, b) => { let i = 0; for (const x of a) if (b.has(x)) i++; return i / (a.size + b.size - i); };
const HELD = require('../eval/sets/heldout7.js').map((r) => r[1]);
// Files added after heldout8 (training5, training6) are guarded against every report-only set written since.
const LATER = [...require('../eval/sets/heldout8.js').map((r) => r[1]), ...require('../eval/sets/heldout9.js').map((r) => r[1]),
  ...require('../eval/sets/heldout10.json').messages.map((m) => m.text), ...require('../eval/sets/heldout11.json').messages.map((m) => m.text),
  ...require('../eval/sets/agents600.json').filter((m) => m.split === 'held').map((m) => m.text),
  // 1.0.23: the two report-only halves of the QA sets written on 26 Dec.
  ...require('../eval/sets/qa40-held.json').messages.map((m) => m.text), ...require('../eval/sets/fresh23-held.json').messages.map((m) => m.text)];
const laterG = LATER.map(grams), laterW = LATER.map(words);
const heldG = HELD.map(grams), heldW = HELD.map(words);
// heldout8 and heldout9 need no guard here: every file this model trains on (training, training2, training3 and
// heldout3 to heldout6) was written before them (heldout8: round 18; heldout9: 22 Dec, store review). Any training file
// added later must be guarded against both.
// 0.2 after review: near-paraphrases of heldout7 slipped past 0.3.
const GUARD = 0.2;
const tooClose = (t, later = false) => { const g = grams(t), w = words(t); return heldG.some((h) => jaccard(g, h) >= GUARD) || heldW.some((h) => w.size && jaccard(w, h) >= GUARD)
  || (later && (laterG.some((h) => jaccard(g, h) >= GUARD) || laterW.some((h) => w.size && jaccard(w, h) >= GUARD))); };

const NEAR = 0.5;
const nearCopy = (t) => { const g = grams(t), w = words(t); return [...heldG, ...laterG].some((h) => jaccard(g, h) >= NEAR) || [...heldW, ...laterW].some((h) => w.size && jaccard(w, h) >= NEAR); };
function dataset() {
  const out = [];
  const T = require('../data/training.js');
  const D = require('../data/training-difficulty.js');
  for (const type of Object.keys(T)) T[type].forEach((text, i) => out.push({ text, type, level: D[type][i] }));
  for (const [text, type, level] of require('../data/training2.js')) out.push({ text, type, level });
  // Code pastes were rare in the data (19 items); an independent labeler added 48 (data/training3.js, round 13).
  for (const [text, type, level] of require('../data/training3.js')) out.push({ text, type, level });
  const labels = require('../eval/sets/difficulty-labels.js');
  for (const f of ['../eval/sets/heldout3.js', '../eval/sets/heldout4.js']) for (const r of require(f)) out.push({ text: r[1], type: r[2], level: labels[r[0]] });
  for (const f of ['../eval/sets/heldout5.js', '../eval/sets/heldout6.js']) for (const r of require(f)) out.push({ text: r[1], type: r[2], level: r[4] });
  // Round 25 (24 Dec, level accuracy): two newer sets with difficulty labels, 749 messages written by other agents.
  for (const f of ['../data/training5.js', '../data/training6.js']) for (const [text, type, level] of require(f)) out.push({ text, type, level, later: true });
  // Round 25b (24 Dec): every training message relabelled by two independent labelers against one written rubric
  // (eval/sets/DIFFICULTY-RUBRIC.md), the higher label where they differ. The old labels came from different writers'
  // own ideas of "hard", and the clean sets disagreed on direction because of it.
  const R = require('../data/difficulty-rubric.json').labels;
  for (const x of out) if (R[x.text] && !x.tune) x.level = R[x.text];
  // 1.0.23 (26 Dec): the tune halves of the two QA sets, 900 messages from 30 writers labelled against the same rubric,
  // with their own labels (not relabelled). The held halves (qa40-held, fresh23-held) are never trained on, and training
  // items too close to them are dropped (LATER). Chosen on a 2-fold check by writer on fresh23-tune: the guard (hard tasks
  // given less than deep in balance) 10 -> 3 of 100, exact level 78% -> 81%.
  for (const f of ['../eval/sets/qa40-tune.json', '../eval/sets/fresh23-tune.json']) for (const m of require(f).messages) out.push({ text: m.text, type: null, level: m.need, later: true, tune: true });
  const usable = out.filter((x) => LEVELS.includes(x.level));
  // The tune halves are checked for near-copies only (0.5): at 0.2 the check dropped 477 of their 900 messages, since 30
  // writers given the same domains share many words, and the model then did worse on the 2-fold check than without them.
  const kept = usable.filter((x) => (x.tune ? !nearCopy(x.text) : !tooClose(x.text, x.later)));
  return { kept, dropped: usable.length - kept.length };
}

// Hard examples count 2.2 times in training (round 25b, chosen on cross-validation and the agents' tune half): with
// rubric labels the model got shy of hard, and fewer hard tasks kept deep thinking (61% -> 71% on cross-validation).
const HARD_WEIGHT = Number(process.env.AIDEAL_HARD_WEIGHT || 2.2);
function scores(v, W, B) {
  const k = LEVELS.length;
  const z = Array.from(B);
  for (const [i, x] of v) for (let c = 0; c < k; c++) z[c] += W[i * k + c] * x;
  const m = Math.max(...z);
  const e = z.map((x) => Math.exp(x - m));
  const s = e.reduce((a, x) => a + x, 0);
  return e.map((x) => x / s);
}

function train(items, { epochs = 300, lr = 5, l2 = 1e-4, hardWeight = HARD_WEIGHT } = {}) {
  const k = LEVELS.length;
  const W = new Float32Array(SIZE * k);
  const B = new Float32Array(k);
  const X = items.map((x) => vec(x.text));
  const Y = items.map((x) => LEVELS.indexOf(x.level));
  for (let ep = 0; ep < epochs; ep++) {
    const gW = new Map();
    const gB = new Float32Array(k);
    for (let n = 0; n < X.length; n++) {
      const p = scores(X[n], W, B);
      p[Y[n]] -= 1;
      const wt = Y[n] === 2 ? hardWeight : 1;
      for (let c = 0; c < k; c++) p[c] *= wt;
      for (let c = 0; c < k; c++) gB[c] += p[c];
      for (const [i, x] of X[n]) {
        let g = gW.get(i);
        if (!g) { g = new Float32Array(k); gW.set(i, g); }
        for (let c = 0; c < k; c++) g[c] += p[c] * x;
      }
    }
    const m = X.length;
    for (let c = 0; c < k; c++) B[c] -= (lr * gB[c]) / m;
    for (const [i, g] of gW) for (let c = 0; c < k; c++) W[i * k + c] -= lr * (g[c] / m + l2 * W[i * k + c]);
  }
  return { W, B };
}

function quantize({ W, B }) {
  let max = 0;
  for (const x of W) max = Math.max(max, Math.abs(x));
  const scale = max / 127 || 1;
  const q = new Int8Array(W.length);
  for (let i = 0; i < W.length; i++) q[i] = Math.round(W[i] / scale);
  return { scale, b: Array.from(B, (x) => Number(x.toFixed(4))), w: Buffer.from(q.buffer).toString('base64') };
}

// Cross-validation of rules + model combinations; returns per-fold predictions to choose the combination.
// Similar messages (Jaccard >= 0.3 by letters or words) are kept in the same fold, so a message's near-copy
// never sits in the training part when it is tested.
function groups(items) {
  const parent = items.map((_, i) => i);
  const find = (i) => (parent[i] === i ? i : (parent[i] = find(parent[i])));
  const G = items.map((x) => grams(x.text)), Wd = items.map((x) => words(x.text));
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
    if (jaccard(G[i], G[j]) >= 0.3 || (Wd[i].size && jaccard(Wd[i], Wd[j]) >= 0.3)) parent[find(i)] = find(j);
  }
  return items.map((_, i) => find(i));
}
function crossValidate(items, folds = 5) {
  const g = groups(items);
  const foldOf = (i) => (g[i] * 2654435761 >>> 0) % folds;
  const preds = [];
  for (let f = 0; f < folds; f++) {
    const m = train(items.filter((_, i) => foldOf(i) !== f));
    for (const t of items.filter((_, i) => foldOf(i) === f)) preds.push({ ...t, probs: scores(vec(t.text), m.W, m.B) });
  }
  return preds;
}

if (require.main === module) {
  const { kept, dropped } = dataset();
  const count = (l) => kept.filter((x) => x.level === l).length;
  console.log(`difficulty items: ${kept.length} (simple ${count('simple')}, medium ${count('medium')}, hard ${count('hard')}; dropped ${dropped} too close to heldout7)`);
  if (process.argv.includes('--cv')) {
    const preds = crossValidate(kept);
    fs.writeFileSync(path.join(require('os').tmpdir(), 'aideal-cv-difficulty.json'), JSON.stringify(preds.map((p) => ({ text: p.text, type: p.type, level: p.level, probs: p.probs }))));
    const argmax = preds.filter((p) => LEVELS[p.probs.indexOf(Math.max(...p.probs))] === p.level).length;
    console.log(`5-fold accuracy of the model alone: ${(argmax / preds.length).toFixed(3)} (predictions saved to the temp folder as aideal-cv-difficulty.json)`);
  }
  const model = quantize(train(kept));
  // DIFFICULTY_GUARD: the 1.0.18 model, frozen, used only as a safety net for hard tasks (src/difficulty.js TH_GUARD).
  const guard = fs.readFileSync(path.join(__dirname, '..', 'data', 'difficulty-guard-model.json'), 'utf8').trim();
  const out = `// Generated by tools/train-difficulty.js from ${kept.length} labeled messages. Do not edit.\n`
    + `(function (root) { root.AIdeal = Object.assign(root.AIdeal || {}, { DIFFICULTY_MODEL: ${JSON.stringify(model)}, DIFFICULTY_GUARD: ${guard} }); })(typeof globalThis !== 'undefined' ? globalThis : this);\n`;
  fs.writeFileSync(path.join(__dirname, '..', 'src', 'difficulty-model.js'), out);
  console.log('wrote src/difficulty-model.js', (out.length / 1024).toFixed(0), 'KB');
}

module.exports = { dataset, train, scores, LEVELS };
