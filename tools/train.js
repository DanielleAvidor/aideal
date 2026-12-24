// Trains the example-based detector and writes src/examples-model.js. Usage: node tools/train.js [--cv]
// Training data: data/training.js, data/training2.js, the original 50, held-out sets 1-2 and the reviewer probes.
// Held-out sets 3, 4 and 7 are never used, and training items too similar to them are dropped first.
const fs = require('fs');
const path = require('path');
const { examplesVector, examplesScores, EXAMPLE_CLASSES: CLASSES, EXAMPLE_SIZE: SIZE } = require('../src/examples.js');
const { expand } = require('../eval/expand.js');

const rows = (file) => require(file).map(([id, text, expected]) => ({ id, text, expected }));
// Every fresh set the README reports is guarded, so no near-copy of a test message is trained on.
// heldout9 (the clean test set) is not in this list on purpose: every training file here was written before it, so
// none can copy it, and guarding it would only drop ordinary look-alikes and bias the test low. Any training file added
// after 22 Dec 2026 must be guarded against heldout9 too.
const HELD = ['heldout3', 'heldout4', 'heldout5', 'heldout6', 'heldout7', 'heldout8'].flatMap((s) => rows(`../eval/sets/${s}.js`));

function grams(s) {
  s = ' ' + s.toLowerCase().replace(/\{[^}]*\}/g, '') + ' ';
  const o = new Set();
  for (let i = 0; i < s.length - 2; i++) o.add(s.slice(i, i + 3));
  return o;
}
const jaccard = (a, b) => { let i = 0; for (const x of a) if (b.has(x)) i++; return i / (a.size + b.size - i); };
function words(s) {
  return new Set(s.toLowerCase().replace(/\{[^}]*\}/g, '').split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 1));
}
const heldGrams = HELD.map((h) => grams(h.text));
const heldWords = HELD.map((h) => words(h.text));
// A training item that looks like a held-out item (by letters or by words) is dropped, so the held-out score stays fair.
const tooClose = (t) => {
  const g = grams(t), w = words(t);
  return heldGrams.some((h) => jaccard(g, h) >= 0.3) || heldWords.some((h) => w.size && jaccard(w, h) >= 0.3);
};

// heldout11 (24 Dec) needs no guard yet: no training file was added after it. Guard it before adding one.
const LATER = [...require('../eval/sets/agents600.json').filter((m) => m.split === 'held').map((m) => m.text), ...rows('../eval/sets/heldout9.js').map((m) => m.text),
  ...require('../eval/sets/heldout10.json').messages.map((m) => m.text)];
const laterG = LATER.map(grams), laterW = LATER.map(words);
const tooCloseLater = (t) => { const g = grams(t), w = words(t); return laterG.some((h) => jaccard(g, h) >= 0.3) || laterW.some((h) => w.size && jaccard(w, h) >= 0.3); };

function dataset() {
  const out = [];
  const T = require('../data/training.js');
  for (const [type, list] of Object.entries(T)) for (const text of list) out.push({ text, expected: type, from: 'training' });
  for (const [text, type] of require('../data/training2.js')) out.push({ text, expected: type, from: 'training2' });
  for (const [text, type] of require('../data/training3.js')) out.push({ text, expected: type, from: 'training3' });
  for (const b of ['training4a', 'training4b']) for (const [text, type] of require(`../data/${b}.js`)) out.push({ text, expected: type, from: b });
  const msgs = require('../eval/sets/messages.js').map((m) => ({ text: m.text, expected: m.expected, from: 'original' }));
  out.push(...msgs, ...rows('../eval/sets/heldout.js').map((m) => ({ ...m, from: 'heldout1' })),
    ...rows('../eval/sets/heldout2.js').map((m) => ({ ...m, from: 'heldout2' })), ...rows('../eval/sets/probes.js').map((m) => ({ ...m, from: 'probes' })));
  // The agents' tuning half (23 Dec), guarded against the held-out half and heldout9, which it postdates.
  for (const [text, type] of require('../data/training5.js')) if (!tooCloseLater(text)) out.push({ text, expected: type, from: 'training5' });
  // Training set 6 (24 Dec), guarded against heldout10 and the earlier held-out sets the same way.
  for (const [text, type] of require('../data/training6.js')) if (!tooCloseLater(text)) out.push({ text, expected: type, from: 'training6' });
  const kept = out.filter((x) => !tooClose(x.text));
  return { kept, dropped: out.length - kept.length };
}

// Multinomial logistic regression, full-batch gradient descent with L2.
// 1200 epochs: chosen by 5-fold cross-validation on the training data only (300: 941, 600: 962, 1200: 973 of 1205 right).
function train(items, { epochs = 1200, lr = 0.5, l2 = 1e-4 } = {}) {
  const k = CLASSES.length;
  const W = new Float32Array(SIZE * k);
  const B = new Float32Array(k);
  const X = items.map((x) => examplesVector(expand(x.text)));
  const Y = items.map((x) => CLASSES.indexOf(x.expected));
  for (let ep = 0; ep < epochs; ep++) {
    const gW = new Map();
    const gB = new Float32Array(k);
    for (let n = 0; n < X.length; n++) {
      const p = examplesScores(X[n], W, B);
      p[Y[n]] -= 1;
      for (let c = 0; c < k; c++) gB[c] += p[c];
      for (const [i, x] of X[n]) {
        let g = gW.get(i);
        if (!g) { g = new Float32Array(k); gW.set(i, g); }
        for (let c = 0; c < k; c++) g[c] += p[c] * x;
      }
    }
    const m = X.length;
    for (let c = 0; c < k; c++) B[c] -= (lr * gB[c]) / m * 10;
    for (const [i, g] of gW) for (let c = 0; c < k; c++) W[i * k + c] -= lr * (g[c] / m * 10 + l2 * W[i * k + c]);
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

// Cross-validation of the hybrid (words first, then the example model) for a range of thresholds.
function sweep(items, folds = 5) {
  const { classify } = require('../src/classifier.js');
  const { wordsAreSure } = require('../src/detect.js');
  const LV = { short: 0, summary: 0, writing: 1, code: 1, analysis: 2, unclear: -1 };
  const Ts = [0, 0.2, 0.25, 0.3, 0.35, 0.4, 0.5];
  const res = Object.fromEntries(Ts.map((T) => [T, { ok: 0, lighter: 0, asked: 0 }]));
  const shuffled = items.map((x, i) => ({ x, r: (i * 2654435761) % 1000 })).sort((a, b) => a.r - b.r).map((o) => o.x);
  for (let f = 0; f < folds; f++) {
    const m = train(shuffled.filter((_, i) => i % folds !== f));
    for (const t of shuffled.filter((_, i) => i % folds === f)) {
      const text = expand(t.text);
      const k = classify(text);
      const p = examplesScores(examplesVector(text), m.W, m.B);
      const top = Math.max(...p);
      for (const T of Ts) {
        const got = wordsAreSure(k) ? k.type : top >= T ? CLASSES[p.indexOf(top)] : 'unclear';
        const r = res[T];
        if (got === t.expected) r.ok++; else if (got === 'unclear') r.asked++; else if (LV[got] < LV[t.expected]) r.lighter++;
      }
    }
  }
  return res;
}

function crossValidate(items, folds = 5) {
  let ok = 0;
  const shuffled = items.map((x, i) => ({ x, r: (i * 2654435761) % 1000 })).sort((a, b) => a.r - b.r).map((o) => o.x);
  for (let f = 0; f < folds; f++) {
    const test = shuffled.filter((_, i) => i % folds === f);
    const tr = shuffled.filter((_, i) => i % folds !== f);
    const m = train(tr);
    for (const t of test) {
      const p = examplesScores(examplesVector(expand(t.text)), m.W, m.B);
      if (CLASSES[p.indexOf(Math.max(...p))] === t.expected) ok++;
    }
  }
  return ok / items.length;
}

if (require.main === module) {
  const { kept, dropped } = dataset();
  console.log(`training items: ${kept.length} (dropped ${dropped} too close to held-out sets 3-8)`);
  if (process.argv.includes('--cv')) {
    console.log('5-fold accuracy of the example model alone:', crossValidate(kept).toFixed(3));
    console.log('hybrid by threshold (ok / sent lighter / asked the user):');
    for (const [T, r] of Object.entries(sweep(kept))) console.log(`  ${T}: ${r.ok} / ${r.lighter} / ${r.asked} of ${kept.length}`);
  }
  const model = quantize(train(kept));
  const out = `// Generated by tools/train.js from ${kept.length} labeled messages. Do not edit.\n`
    + `(function (root) { root.AIdeal = Object.assign(root.AIdeal || {}, { EXAMPLES_MODEL: ${JSON.stringify(model)} }); })(typeof globalThis !== 'undefined' ? globalThis : this);\n`;
  fs.writeFileSync(path.join(__dirname, '..', 'src', 'examples-model.js'), out);
  console.log('wrote src/examples-model.js', (out.length / 1024).toFixed(0), 'KB');
}

module.exports = { dataset, train, crossValidate, sweep };
