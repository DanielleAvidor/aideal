// Model-level accuracy under one preference: is the suggested level exactly the one the task needs, stronger, or weaker?
// node eval/level-eval.js heldout11 [balance|savings|best]   (heldout10 / heldout11 are report-only sets: never tune on them)
for (const f of ['strings', 'ranking', 'sites', 'request', 'classifier', 'examples', 'examples-model', 'detect', 'difficulty-model', 'difficulty', 'decision']) require(`../src/${f}.js`);
const A = globalThis.AIdeal;
const { expand } = require('./expand.js');
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const set = args[0] || 'heldout11', pref = args[1] || 'balance';
// --labels=file.json: difficulty labels by id from another labeling (eval/sets/held-rubric-labels.json) in place of the set's own.
const lab = process.argv.find((a) => a.startsWith('--labels='));
const raw = lab ? JSON.parse(require('fs').readFileSync(lab.slice(9), 'utf8')) : null;
const relabel = raw && raw.labels ? raw.labels : raw;
const msgs = require(`./sets/${set}.json`).messages.map((m) => (relabel && relabel[m.id] ? { ...m, difficulty: relabel[m.id] } : m));
const OPTS = A.SITES.claude.options.filter((o) => ['haiku', 'sonnet', 'opus'].includes(o.id));
const LV = { light: 0, advanced: 1, deep: 2 }, NEED = { simple: 0, medium: 1, hard: 2 };
const out = { shown: 0, exact: 0, strong: 0, weak: 0, none: 0, twoOff: 0, strongOne: 0 }, byNeed = {};
for (const m of msgs) {
  if (!NEED.hasOwnProperty(m.difficulty)) continue;
  const text = expand(m.text), det = A.detect(text), df = A.difficultyOf(text, det.type);
  const d = A.decide({ type: det.type, options: OPTS, currentId: 'haiku', preference: pref, quota: {}, difficulty: df.level,
    clearlyHard: df.level === 'hard' && df.clear !== false, soft: df.level === 'medium' && A.softMedium(df, det.type), stakes: df.stakes || null });
  if (!d.target || ['chat', 'personal', 'media', 'waiting'].includes(det.source)) { out.none++; continue; }
  out.shown++;
  const g = LV[d.target.level], need = NEED[m.difficulty], k = g === need ? 'exact' : g > need ? 'strong' : 'weak';
  if (Math.abs(g - need) === 2) out.twoOff++;
  if (g - need === 1) out.strongOne++;
  out[k]++; (byNeed[m.difficulty] ||= { exact: 0, strong: 0, weak: 0 })[k]++;
}
const pc = (n) => Math.round((100 * n) / out.shown) + '%';
console.log(`${set} ${pref}: shown ${out.shown}/${msgs.length}  exact ${pc(out.exact)}  stronger ${pc(out.strong)}  weaker ${pc(out.weak)}  right-or-stronger ${pc(out.exact + out.strong)}`);
console.log(`  off by two levels ${pc(out.twoOff)}  misses that are one step stronger ${Math.round((100 * out.strongOne) / Math.max(1, out.shown - out.exact))}%  no badge ${out.none}`);
console.log(' by need:', JSON.stringify(byNeed));
