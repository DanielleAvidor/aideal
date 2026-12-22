// The cases the simulated users flagged (10-agent test, 22 Dec): each gives the levels a user would accept and the
// task types that would look wrong on the badge. node eval/usertest-eval.js [--show]
const path = require('path');
const { simulate } = require('../tools/simulate.js');
const A = globalThis.AIdeal;
const setName = (process.argv.find((a) => a.startsWith('--set=')) || '--set=usertest').slice(6);
const cases = require('./sets/' + setName + '.json');
let ok = 0;
const rows = [];
for (const c of cases) {
  const r = simulate(c);
  const opts = A.optionsFor(c.site, c.plan);
  let level;
  if (r.badge.startsWith('(hidden')) level = 'hidden';
  else if (r.decision === 'fits') level = (opts.find((o) => o.name === r.target) || opts.find((o) => o.id === c.current)).level;
  else if (r.target) level = (opts.find((o) => o.name === r.target) || {}).level;
  else level = r.typeSource === 'media' || /\(.*(סרטון|video|תמונה|image)/.test(r.badge) ? 'media' : 'unclear';
  const type = level === 'hidden' ? 'hidden' : r.type || (level === 'media' ? 'media' : 'unclear');
  const tid = r.target && (opts.find((o) => o.name === r.target) || {}).id;
  const good = !(c.notTarget || []).includes(tid) && c.ok.includes(level) && !(c.notType || []).includes(type) && !(c.notType || []).includes(level);
  if (good) ok++;
  rows.push(`${good ? 'ok ' : 'BAD'} ${level.padEnd(8)} ${String(type).padEnd(9)} ${r.badge.slice(0, 90)} | ${c.text.slice(0, 60)}`);
}
if (process.argv.includes('--show')) console.log(rows.join('\n'));
else console.log(rows.filter((r) => r.startsWith('BAD')).join('\n'));
console.log(`${setName}: ${ok}/${cases.length}`);
