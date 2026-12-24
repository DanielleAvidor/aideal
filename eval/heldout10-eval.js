// heldout10 (eval/sets/heldout10.json): the fresh held-out set of 24 Dec 2026. Never tune on it.
// Prints task-type accuracy (overall, Hebrew, English) and the level users feel: for each preference, how often the
// recommended level (light, advanced, deep thinking on Claude) matches the labelled difficulty, is weaker or stronger.
// Run: node eval/heldout10-eval.js [--misses]
require('../src/classifier.js'); require('../src/examples.js'); require('../src/examples-model.js'); require('../src/difficulty-model.js');
require('../src/request.js');
const { detect } = require('../src/detect.js');
const { difficultyOf, softMedium } = require('../src/difficulty.js');
const { decide } = require('../src/decision.js');
const { SITES } = require('../src/sites.js');
const { expand } = require('./expand.js');
const { messages } = require('./sets/heldout10.json');
const LV = { light: 0, advanced: 1, deep: 2 }, NEED = { simple: 0, medium: 1, hard: 2 };
const OPTS = SITES.claude.options.filter((o) => ['haiku', 'sonnet', 'opus'].includes(o.id));
const he = (t) => /[\u0590-\u05ff]/.test(t);
const r = { n: 0, type: 0, heN: 0, he: 0, enN: 0, en: 0, modes: {}, misses: [] };
for (const m of messages) {
  const text = expand(m.text);
  const det = detect(text);
  // As in agents-eval.js: chat counts as short; a media request shows no type on purpose.
  const ok = det.type === m.type || (det.source === 'chat' && m.type === 'short') || det.source === 'media';
  r.n++; if (ok) r.type++;
  if (he(m.text)) { r.heN++; if (ok) r.he++; } else { r.enN++; if (ok) r.en++; }
  if (!ok) r.misses.push(`T ${m.id} ${m.type}->${det.type} (${det.source}) | ${m.text.slice(0, 90)}`);
  const df = difficultyOf(text, det.type);
  for (const pref of ['best', 'balance', 'savings']) {
    const s = r.modes[pref] || (r.modes[pref] = { right: 0, weak: 0, strong: 0, hidden: 0 });
    const d = decide({ type: det.type, options: OPTS, currentId: 'haiku', preference: pref, quota: {}, difficulty: df.level,
      clearlyHard: df.level === 'hard' && df.clear !== false, soft: df.level === 'medium' && softMedium(df, det.type), stakes: df.stakes || null });
    if (!d.target || ['chat', 'personal', 'media', 'waiting'].includes(det.source)) { s.hidden++; continue; }
    const g = LV[d.target.level], need = NEED[m.difficulty];
    if (g === need) s.right++; else if (g < need) s.weak++; else s.strong++;
    if (pref === 'balance' && g !== need) r.misses.push(`${g < need ? 'W' : 'S'} ${m.id} ${m.difficulty}->${d.target.level} (${det.type}) | ${m.text.slice(0, 90)}`);
  }
}
const pc = (x, n) => Math.round((100 * x) / n) + '%';
console.log(`heldout10 n=${r.n} type ${pc(r.type, r.n)} (Hebrew ${pc(r.he, r.heN)}, English ${pc(r.en, r.enN)})`);
for (const [p, s] of Object.entries(r.modes)) {
  const n = s.right + s.weak + s.strong + s.hidden;
  console.log(`  ${p}: level right ${pc(s.right, n)}, too weak ${pc(s.weak, n)}, stronger than needed ${pc(s.strong, n)}, no badge ${pc(s.hidden, n)}; right or stronger ${pc(s.right + s.strong, n - s.hidden)} of shown`);
}
if (process.argv.includes('--misses')) r.misses.forEach((x) => console.log('  ' + x));
