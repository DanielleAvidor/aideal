// Daily check (GitHub Actions, .github/workflows/model-watch.yml): lists the model pages that Artificial Analysis
// publishes for OpenAI, Anthropic and Google models, and reports any model AIdeal's ranking doesn't cover yet, so a
// new model on the sites gets a ranking row soon. It reads public pages only; no user data is involved.
// node tools/model-watch.js            -> prints unknown models, exits 0
// node tools/model-watch.js --issue    -> also opens one GitHub issue (needs GITHUB_TOKEN and GITHUB_REPOSITORY)
const AA = require('../data/aa-scores.json');
const PAGES = ['https://artificialanalysis.ai/models', 'https://artificialanalysis.ai/leaderboards/models'];
const VENDOR = /^(gpt|claude|gemini)-/;
// Slugs AIdeal knows: every model page in the ranking's sources, plus older models it deliberately leaves out.
// Comparison pages ("a-vs-b") name two models each; both count as known.
const known = new Set(AA.sources.flatMap((u) => ((u.match(/\/models\/(?:releases\/)?([a-z0-9-]+)$/) || [])[1] || '').split('-vs-')).filter(Boolean)
  .concat(['gpt-6-3-astra']));
const IGNORE = /(-mini|-nano|-oss|-audio|-realtime|-image|-tts|-embedding|-search|-vision|-instruct|-codex|-thinking|-lite|-exp|-latest|-non-reasoning|-(low|medium|high|xhigh|extra-high|minimal)(-effort)?$|-\d{4}-\d{2}-\d{2}|-\d{8})/;
// Only models newer than the newest AIdeal knows from the same family: the pages also list every older model, which
// would open an issue a day about models nobody can pick any more (round 23).
const FAMILIES = [['gpt', /^gpt-(\d+(?:-\d+)?)/], ['claude', /^claude-(?:[a-z]+-)?(\d+(?:-\d+)?)/], ['gemini', /^gemini-(\d+(?:-\d+)?)/]];
// "6-10" is 6.10, newer than 6.9: compare major, then minor, as numbers.
const ver = (slug, re) => { const m = slug.match(re); if (!m) return NaN; const [a, b = '0'] = m[1].split('-'); return +a * 1000 + +b; };
const newestKnown = Object.fromEntries(FAMILIES.map(([f, re]) => [f, Math.max(0, ...[...known].map((k) => ver(k, re)).filter((v) => !isNaN(v)))]));
// Within a family, the tier counts too: "claude-fable-5-3" is newer than Fable 5.2 even though Opus is 5.6.
const tier = (slug) => slug.replace(/\d+/g, '').replace(/-+/g, '-').replace(/-$/, '');
const newestTier = {};
for (const k of known) for (const [, re] of FAMILIES) { const v = ver(k, re); if (!isNaN(v)) newestTier[tier(k)] = Math.max(newestTier[tier(k)] || 0, v); }
function newer(slug0) {
  const slug = slug0.replace(/-preview(-\d+)?$/, '');
  for (const [f, re] of FAMILIES) {
    if (!slug.startsWith(f)) continue;
    const v = ver(slug, re);
    // A name with no version number ("gemini-helium") is new only if AIdeal doesn't know it.
    if (isNaN(v)) return !known.has(slug);
    const bar = newestTier[tier(slug)] != null ? newestTier[tier(slug)] : newestKnown[f];
    return v > bar;
  }
  return false;
}

async function seen() {
  const out = new Set();
  for (const url of PAGES) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': 'aideal-model-watch' } });
      if (!r.ok) continue;
      const html = await r.text();
      for (const m of html.matchAll(/\/models\/([a-z0-9][a-z0-9-]{2,60})(?=["'?#/])/g)) {
        const slug = m[1];
        if (VENDOR.test(slug) && !IGNORE.test(slug) && !slug.startsWith('comparisons')) out.add(slug);
      }
    } catch (e) { /* a page that can't be read reports nothing */ }
  }
  return out;
}

async function openIssue(list) {
  const repo = process.env.GITHUB_REPOSITORY, token = process.env.GITHUB_TOKEN;
  if (!repo || !token) return console.log('no token: issue not opened');
  const h = { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json', 'user-agent': 'aideal-model-watch' };
  // Open and closed issues both: a model someone closed as "not in any picker" is not reported again.
  const open = [];
  for (let page = 1; page <= 10; page++) {
    const r = await (await fetch(`https://api.github.com/repos/${repo}/issues?state=all&labels=model-watch&per_page=100&page=${page}`, { headers: h })).json();
    if (!Array.isArray(r) || !r.length) break;
    open.push(...r);
    if (r.length < 100) break;
  }
  const already = new Set((Array.isArray(open) ? open : []).flatMap((i) => (i.body || '').match(/`[a-z0-9-]+`/g) || []).map((x) => x.slice(1, -1)));
  const fresh = list.filter((s) => !already.has(s));
  if (!fresh.length) return console.log('already reported');
  const body = 'Artificial Analysis lists models that AIdeal\'s ranking does not cover yet:\n\n' + fresh.map((s) => `- \`${s}\` https://artificialanalysis.ai/models/${s}`).join('\n')
    + '\n\nIf one of them is in the ChatGPT, Claude or Gemini picker, add its scores to `data/aa-scores.json`, map it in `tools/ranking.js` and `src/sites.js`, and release. Until then AIdeal guesses its level from its name and says so on the badge.';
  const r = await fetch(`https://api.github.com/repos/${repo}/issues`, { method: 'POST', headers: h, body: JSON.stringify({ title: `New model seen: ${fresh.slice(0, 3).join(', ')}`, body, labels: ['model-watch'] }) });
  console.log('issue', r.status);
}

(async () => {
  const s = await seen();
  const unknown = [...s].filter(newer).sort();
  console.log(`seen ${s.size} vendor models, unknown ${unknown.length}${unknown.length ? ': ' + unknown.join(', ') : ''}`);
  if (unknown.length && process.argv.includes('--issue')) await openIssue(unknown);
})();
