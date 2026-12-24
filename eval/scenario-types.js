// Task-type accuracy on the 600 messages of the two 30-agent rounds (eval/sets/switch-scenarios.json and
// switch-scenarios-r2.json), against labels made by a separate Claude session that saw only the messages
// (eval/sets/scenario-types.json). Per site and overall. These rounds were also used to find bugs, so this is not a
// held-out number: the held-out ones are in agents-eval.js --split=held and run-eval.js.
// Run: node eval/scenario-types.js [--misses]
const fs = require('fs');
const path = require('path');
const src = path.join(__dirname, '..', 'src');
for (const f of ['strings', 'ranking', 'sites', 'request', 'classifier', 'examples', 'examples-model', 'detect']) require(path.join(src, f + '.js'));
const A = globalThis.AIdeal;
const sets = path.join(__dirname, 'sets');
const scen = {};
for (const [file, prefix] of [['switch-scenarios.json', 'r1-'], ['switch-scenarios-r2.json', 'r2-']]) {
  for (const s of JSON.parse(fs.readFileSync(path.join(sets, file), 'utf8'))) scen[prefix + s.id] = s;
}
const { labels } = JSON.parse(fs.readFileSync(path.join(sets, 'scenario-types.json'), 'utf8'));
// The badge's type, in the labels' terms: no badge for chat and feelings, a media note for images and video.
const typeOf = (d) => (d.source === 'chat' || d.source === 'personal' ? 'chat' : d.source === 'media' || d.media ? 'media' : d.type);
const tot = {}; const ok = {}; const misses = [];
for (const l of labels) {
  const s = scen[l.id];
  if (!s) continue;
  const got = typeOf(A.detect(s.message));
  for (const k of [s.site, 'all']) { tot[k] = (tot[k] || 0) + 1; if (got === l.type) ok[k] = (ok[k] || 0) + 1; }
  if (got !== l.type) misses.push(`${l.id} expected ${l.type}, got ${got}: ${s.message.slice(0, 80)}`);
}
for (const k of ['chatgpt', 'claude', 'gemini', 'all']) console.log(`${k}: ${ok[k] || 0}/${tot[k]} (${Math.round((100 * (ok[k] || 0)) / tot[k])}%)`);
if (process.argv.includes('--misses')) misses.forEach((m) => console.log('  ' + m));
