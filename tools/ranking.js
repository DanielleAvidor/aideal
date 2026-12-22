// Builds src/ranking.js: a 0-100 rank per picker option and task type, from public benchmark results.
// Source: Artificial Analysis (artificialanalysis.ai), copied by hand into data/aa-scores.json with the date and the
// pages they came from. Nothing in the extension fetches it; refresh the JSON and run `node tools/ranking.js`.
//
// Each picker option stands for one model at one reasoning level (OPTIONS below; the mapping notes say where the
// level is an assumption). For each task type the option gets a score from the benchmarks that measure that kind of work:
//   code      FrontierCode-AA 2.0 and Terminal-Bench 4.1
//   analysis  Terminal-Bench-Science, HLE-Diamond and FrontierPhysics
//   writing   GDP.pdf (documents) and AA-Briefcase (memos, decks and analyses for a project; Elo mapped to 0-100)
//   summary   the same as writing: no public benchmark measures chat summaries on its own
//   short     the mean of all the above (short tasks go to the light level anyway; the rank only breaks ties)
// Then each task's scores are scaled so the best option on any site gets 100.
// A model measured only at its top level (the older OpenAI ones) is scaled down for lower levels by its AA-Briefcase
// Elo, the one benchmark published at every level; the generated file marks those as scaled.
const fs = require('fs');
const path = require('path');
const AA = require('../data/aa-scores.json');

const SOL = 'GPT-6.2 Sol (extra: current successor of deprecated GPT-6 Sol)';
const ASTRA = 'GPT-6.3 Astra (extra: current successor line of GPT-6 Astra)';
// [site, option id, model in data/aa-scores.json, level, note]
const OPTIONS = [
  // ChatGPT: OpenAI's help page names GPT-6 Sol (paid levels), GPT-6 Astra ("Pro") and GPT-5.6 Luna (Free and Go).
  // AA lists GPT-6 Sol and Astra as replaced by GPT-6.2 Sol and GPT-6.3 Astra, which are used here.
  ['chatgpt', 'instant', SOL, 'low', 'Instant has no reasoning; AA has no such level for GPT-6.2 Sol, so its low level stands in'],
  ['chatgpt', 'medium', SOL, 'medium'],
  ['chatgpt', 'high', SOL, 'high'],
  ['chatgpt', 'xhigh', SOL, 'xhigh'],
  ['chatgpt', 'pro', ASTRA, 'max'],
  // Free and Go run GPT-5.6 Luna, which AA measured only at its top level; GPT-6 Luna, measured at every level, stands in.
  ['chatgpt', 'free_instant', 'GPT-6 Luna', 'non-reasoning', 'GPT-5.6 Luna in the app; GPT-6 Luna stands in'],
  ['chatgpt', 'think', 'GPT-6 Luna', 'medium', 'GPT-5.6 Luna in the app; "Think" level not published, medium assumed'],
  // Claude: each model at its default effort, assumed high (the selector marks one level as default per model).
  ['claude', 'haiku', 'Claude Haiku 5.5', 'high'],
  ['claude', 'sonnet', 'Claude Sonnet 5.6', 'high'],
  ['claude', 'opus', 'Claude Opus 5.6', 'high'],
  ['claude', 'fable', 'Claude Fable 5.2', 'high'],
  // Gemini: Google's help page says a model picked without a thinking level runs at Low.
  ['gemini', 'auto', 'Gemini Helium', 'low', 'Auto picks between Helium and a lighter model; Helium at low stands in'],
  ['gemini', 'helium', 'Gemini Helium', 'low'],
  ['gemini', 'neon', 'Gemini 4 Neon', 'low'],
  ['gemini', 'carbon', 'Gemini 4 Carbon', 'low'],
];

const elo = (e) => Math.max(0, (e - 700) / 11); // AA-Briefcase Elo 700..1800 -> 0..100
const mean = (xs) => { const v = xs.filter((x) => typeof x === 'number'); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
function taskScores(s) {
  const writing = mean([s.gdppdf, s.briefcase != null ? elo(s.briefcase) : null]);
  const code = mean([s.frontiercode, s.terminalbench]);
  const analysis = mean([s.tbscience, s.hle, s.frontierphysics]);
  return { code, analysis, writing, summary: writing, short: mean([code, analysis, writing]) };
}
function scoresFor(model, level) {
  const m = AA.models[model];
  if (!m) throw new Error('no data for ' + model);
  const at = m[level];
  if (!at) throw new Error(`no ${level} level for ${model}`);
  const direct = taskScores(at);
  if (Object.values(direct).every((v) => v != null)) return { scores: direct, scaled: false };
  // Only Briefcase at this level: scale the top level's scores by the Briefcase ratio.
  const top = m.max || m.xhigh || m.high;
  if (at.briefcase == null || top.briefcase == null) throw new Error(`${model} ${level}: no AA-Briefcase to scale by`);
  const ratio = elo(at.briefcase) / elo(top.briefcase);
  const full = taskScores(top);
  const scores = {};
  for (const k of Object.keys(full)) scores[k] = direct[k] != null && k !== 'short' ? direct[k] : full[k] * ratio;
  if (direct.writing != null) { scores.writing = direct.writing; scores.summary = direct.writing; }
  scores.short = mean([scores.code, scores.analysis, scores.writing]);
  return { scores, scaled: true };
}

const TASKS = ['short', 'summary', 'writing', 'code', 'analysis'];
const rows = OPTIONS.map(([site, id, model, level, note]) => ({ site, id, model, level, note, ...scoresFor(model, level) }));
const best = {};
for (const t of TASKS) best[t] = Math.max(...rows.map((r) => r.scores[t]));
const out = {};
for (const r of rows) {
  out[r.site] = out[r.site] || {};
  const rank = {};
  for (const t of TASKS) rank[t] = Math.round((1000 * r.scores[t]) / best[t]) / 10;
  out[r.site][r.id] = { rank, model: r.model.replace(/ \(extra:.*\)$/, ''), level: r.level, scaled: r.scaled || undefined };
}
const meta = { source: 'Artificial Analysis', retrieved: AA.retrieved, pages: AA.sources.length };
const file = '// Generated by tools/ranking.js from data/aa-scores.json. Do not edit by hand.\n'
  + `// Ranks 0-100 (one decimal) per task type; 100 = the best option on any of the three sites. Source: ${meta.source}, ${meta.retrieved}.\n`
  + '(function (root) {\n  const RANKING = ' + JSON.stringify({ meta, sites: out }, null, 1).replace(/\n\s*/g, ' ') + ';\n'
  + "  if (typeof module !== 'undefined' && module.exports) module.exports = { RANKING };\n"
  + '  root.AIdeal = Object.assign(root.AIdeal || {}, { RANKING });\n'
  + "})(typeof globalThis !== 'undefined' ? globalThis : this);\n";
const target = path.join(__dirname, '..', 'src', 'ranking.js');
if (process.argv.includes('--check')) {
  // Used by the tests: fails if src/ranking.js is not what this script builds, without rewriting it.
  if (fs.readFileSync(target, 'utf8') !== file) { console.error('src/ranking.js is out of date: run node tools/ranking.js'); process.exit(1); }
  console.log('src/ranking.js is up to date');
  process.exit(0);
}
fs.writeFileSync(target, file);
if (process.argv.includes('--table')) {
  for (const r of rows) console.log(r.site.padEnd(8), r.id.padEnd(13), TASKS.map((t) => String(out[r.site][r.id].rank[t]).padStart(7)).join(''), ' ', r.model.replace(/ \(extra:.*\)$/, ''), r.level, r.scaled ? '(scaled)' : '');
}
console.log('wrote src/ranking.js', (file.length / 1024).toFixed(1), 'KB');
