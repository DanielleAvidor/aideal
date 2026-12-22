// Task-type scores on every set. Usage: node eval/run-eval.js [--json] [--real]
// --real fills the paste placeholders with realistic multi-line text instead of a repeated sentence.
const { classify, PRD_WORDS, V1_WORDS } = require('../src/classifier.js');
require('../src/examples.js');
require('../src/examples-model.js');
require('../src/difficulty-model.js');
const { detect } = require('../src/detect.js');
const messages = require('./sets/messages.js');
const rows = (file) => require(file).map(([id, text, expected, hard]) => ({ id, text, expected, hard }));
const heldout = rows('./sets/heldout.js');
const heldout2 = rows('./sets/heldout2.js');
const heldout3 = rows('./sets/heldout3.js');
const probes = rows('./sets/probes.js');
const heldout4 = rows('./sets/heldout4.js');
const heldout5 = rows('./sets/heldout5.js');
const heldout6 = rows('./sets/heldout6.js');
const heldout7 = rows('./sets/heldout7.js');
const heldout8 = rows('./sets/heldout8.js');
const heldout9 = rows('./sets/heldout9.js');
// The same sets with the labels settled by a second and third labeler (eval/sets/adjudicated.js).
const ADJ = require('./sets/adjudicated.js');
const adjudicated = (set) => set.map((m) => (ADJ[m.id] ? { ...m, expected: ADJ[m.id] } : m));

const { expand: expandStd, expandReal } = require('./expand.js');
const expand = require.main === module && process.argv.includes('--real') ? expandReal : expandStd;

const LEVEL = { short: 0, summary: 0, writing: 1, code: 1, analysis: 2, unclear: -1 };

function evaluate(words, set) {
  const rows = (set || messages).map((m) => {
    const r = words === 'hybrid' ? detect(expand(m.text)) : classify(expand(m.text), { words });
    return { ...m, got: r.type, confidence: Number(r.confidence.toFixed(2)), signals: r.signals };
  });
  const ok = rows.filter((r) => r.got === r.expected);
  const hard = rows.filter((r) => r.hard);
  return {
    correct: ok.length, total: rows.length,
    hardCorrect: hard.filter((r) => r.got === r.expected).length, hardTotal: hard.length,
    unclear: rows.filter((r) => r.got === 'unclear' && r.expected !== 'unclear').length,
    // Confident answers that send the task to a lighter model than it needs: the costly mistake.
    lighter: rows.filter((r) => r.got !== 'unclear' && LEVEL[r.got] < LEVEL[r.expected]).length,
    misses: rows.filter((r) => r.got !== r.expected).map((r) => ({ id: r.id, expected: r.expected, got: r.got, signals: r.signals })),
  };
}

const result = { prd: evaluate(PRD_WORDS), v1: evaluate(V1_WORDS), heldout: evaluate(V1_WORDS, heldout), heldout2: evaluate(V1_WORDS, heldout2), heldout3: evaluate(V1_WORDS, heldout3), probes: evaluate(V1_WORDS, probes),
  // The hybrid detector (word lists, then the example-based model). It was trained on the original 50,
  // held-out sets 1-2 and the probes, so only heldout3 and heldout4 are fair measures of it.
  'hybrid heldout3': evaluate('hybrid', heldout3), 'hybrid heldout4': evaluate('hybrid', heldout4), 'words heldout4': evaluate(V1_WORDS, heldout4),
  // heldout5 was written by an independent labeler after the hybrid was built; never trained on.
  'hybrid heldout5': evaluate('hybrid', heldout5), 'words heldout5': evaluate(V1_WORDS, heldout5),
  // heldout6: independent labeler, measured once in round 11 with no changes after.
  'hybrid heldout6': evaluate('hybrid', heldout6), 'words heldout6': evaluate(V1_WORDS, heldout6),
  // heldout7: independent labeler, written before the difficulty model (round 12).
  'hybrid heldout7': evaluate('hybrid', heldout7), 'words heldout7': evaluate(V1_WORDS, heldout7),
  // heldout8: independent writer, no existing data seen, committed before the first run (round 18). Never tune on it.
  'hybrid heldout8': evaluate('hybrid', heldout8), 'words heldout8': evaluate(V1_WORDS, heldout8),
  // heldout9: the clean test set (store review, 22 Dec), committed before its first run. Report it; never tune on it.
  'hybrid heldout9': evaluate('hybrid', heldout9), 'words heldout9': evaluate(V1_WORDS, heldout9),
  'hybrid heldout5 adjudicated': evaluate('hybrid', adjudicated(heldout5)), 'hybrid heldout6 adjudicated': evaluate('hybrid', adjudicated(heldout6)),
  'hybrid heldout7 adjudicated': evaluate('hybrid', adjudicated(heldout7)) };
if (require.main !== module) { /* used by tests */ }
else if (process.argv.includes('--json')) { console.log(JSON.stringify(result, null, 2)); }
else {
  for (const [name, r] of Object.entries(result)) {
    console.log(`${name}: ${r.correct}/${r.total} correct, hard ${r.hardCorrect}/${r.hardTotal}, asked the user ${r.unclear}, sent lighter ${r.lighter}`);
    for (const m of r.misses) console.log(`  #${m.id} expected ${m.expected}, got ${m.got} [${m.signals.join('; ')}]`);
  }
}
module.exports = { expand, evaluate, heldout, heldout2, heldout3, heldout4, heldout5, heldout8, heldout9, probes };
