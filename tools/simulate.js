// What the badge would show for a message, without a browser: the same detection, difficulty and decision code the
// extension runs. Used for quick checks and by reviewers.
// node tools/simulate.js --site chatgpt --plan paid --current instant --pref balance --lang he "message"
// --json reads a JSON array of { site, plan, current, pref, text } from stdin and prints one line each.
const path = require('path');
for (const f of ['ranking', 'sites', 'request', 'classifier', 'examples-model', 'examples', 'detect', 'difficulty-model', 'difficulty', 'decision', 'strings'])
  require(path.join(__dirname, '..', 'src', f + '.js'));
const A = globalThis.AIdeal;

function simulate({ site = 'chatgpt', plan = 'paid', current, pref = 'balance', lang = 'he', text, quota }) {
  const S = A.STRINGS[lang === 'en' ? 'en' : 'he'];
  const opts = A.optionsFor(site, plan);
  const cur = opts.find((o) => o.id === current) || opts.slice().sort((a, b) => (a.cost || 0) - (b.cost || 0))[0];
  const d = A.detect(text);
  if (['chat', 'personal', 'waiting'].includes(d.source) || (d.signals || []).includes('needs context')) return { site, plan, current: cur.name, text, badge: '(hidden: no task)' };
  if (d.source === 'media') return { site, plan, current: cur.name, text, badge: `(${S.mediaNote(S.mediaKinds[d.media] || S.mediaKinds.image)})` };
  const diff = A.difficultyOf(text, d.type);
  const dec = A.decide({ type: d.type, options: opts, currentId: cur.id, preference: pref, quota: quota || {}, difficulty: diff.level,
    clearlyHard: diff.level === 'hard' && diff.clear !== false, soft: A.softMedium(diff, d.type), stakes: diff.stakes || null });
  const typeName = d.type === 'unclear' ? S.unclear : S.types[d.type];
  let badge;
  if (dec.state === 'none') badge = '(hidden)';
  else if (dec.state === 'unclear' || d.type === 'unclear') badge = `[${S.unclearLong}]`;
  else if (dec.state === 'fits') badge = `[${typeName}] ✓ ${S.fitsName(dec.target.name)}${dec.reason === 'quota_fallback' ? ' · ' + S.reasons.quota_fallback : ''}`;
  else if (dec.state === 'quota_out') badge = `[${typeName}] ${S.quotaOut}`;
  else {
    const name = dec.target.name;
    const btn = A.SITES[site].canSwitch ? S.switchBtn : S.whereBtn;
    const lead = dec.reason === 'step_down' || dec.reason === 'saves_quota' ? S.enough : S.recommend;
    const hint = (S.levelHintSite[site] || {})[dec.target.level] || S.levelHint[dec.target.level];
    badge = `[${typeName}] ${lead(name)} (${hint}) ${S.instead(cur.name)} · ${dec.reason === 'quota_fallback' && dec.usedUp ? S.usedUpReason(dec.usedUp) : S.reasons[dec.reason] || ''} · (${btn})`;
  }
  return { site, plan, current: cur.name, type: d.type, typeSource: d.source, difficulty: diff.level, decision: dec.state,
    target: dec.target ? dec.target.name : null, reason: dec.reason || null, badge, text };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args[0] === '--json') {
    const items = JSON.parse(require('fs').readFileSync(0, 'utf8'));
    for (const it of items) console.log(JSON.stringify(simulate(it)));
  } else {
    const o = {}; const rest = [];
    for (let i = 0; i < args.length; i++) if (args[i].startsWith('--')) o[args[i].slice(2)] = args[++i]; else rest.push(args[i]);
    console.log(JSON.stringify(simulate({ ...o, text: rest.join(' ') }), null, 2));
  }
}
module.exports = { simulate };
