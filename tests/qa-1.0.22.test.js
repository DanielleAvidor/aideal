// 1.0.22: the fixes from the 40-agent QA of 26 Dec. One check per bug found, so none comes back.
const test = require('node:test');
const assert = require('node:assert');
require('../src/strings.js');
require('../src/ranking.js');
const { SITES, choiceHolds, cleanLabel, optionsFor } = require('../src/sites.js');
require('../src/request.js');
require('../src/classifier.js');
require('../src/examples.js');
require('../src/examples-model.js');
const { detect } = require('../src/detect.js');
require('../src/difficulty-model.js');
const { difficultyOf, stakesOf } = require('../src/difficulty.js');
const { decide } = require('../src/decision.js');
const { noticeFromText } = require('../src/quota.js');

const level = (t) => { const d = detect(t); return d.type === 'unclear' ? null : difficultyOf(t, d.type).level; };

test('a plan the user chose holds after the account label is read; "not used" always holds', () => {
  // Chose Plus while the page said Plus: a later Pro label wins (the user upgraded).
  assert.equal(choiceHolds({ plans: { chatgpt: 'plus' }, planBasis: { chatgpt: 'plus' } }, 'chatgpt', 'pro'), false);
  assert.equal(choiceHolds({ plans: { chatgpt: 'plus' }, planBasis: { chatgpt: 'plus' } }, 'chatgpt', 'plus'), true);
  // Chose a plan with no label seen: it holds until a label appears.
  assert.equal(choiceHolds({ plans: { chatgpt: 'plus' }, planBasis: { chatgpt: '' } }, 'chatgpt', null), true);
  assert.equal(choiceHolds({ plans: { claude: 'none' } }, 'claude', 'pro'), true, 'not used was ignored once the label was read');
  assert.equal(choiceHolds({ plans: {} }, 'claude', 'pro'), false);
});

test('labels: hidden marks are dropped', () => {
  assert.equal(cleanLabel('\u200fGPT\u20665.5\u2069 Thinking\ufeff'), 'GPT5.5 Thinking');
});

test('emergencies are stakes in both languages', () => {
  for (const t of ['my dad is having a heart attack what do i do', 'my toddler hit his head and is vomiting', 'הבן שלי שתה אקונומיקה מה עושים', 'אבא שלי נחנק', 'her blood pressure is 190/120 is that dangerous']) {
    assert.ok(stakesOf(t), t);
  }
  for (const t of ['explain technical debt to my manager', 'Sue from accounting sent the report, summarize it', 'tips for better swim strokes']) {
    assert.ok(!stakesOf(t), t);
  }
});

test('picture requests are told apart from text about a picture', () => {
  assert.equal(detect('draw me a cat sitting on a roof at night').source, 'media');
  assert.notEqual(detect('if I draw two balls from a bag with 3 red and 5 blue, what is the probability both are red').source, 'media');
  assert.equal(detect('צייר לי חתול על גג').source, 'media');
  assert.notEqual(detect('write a logline for my short film about a lighthouse keeper').source, 'media');
  assert.notEqual(detect('write alt text for this image of a sunset').source, 'media');
});

test('quota: a low notice with a reset time stays low; Hebrew times of day', () => {
  const now = new Date('2026-12-26T10:00:00').getTime();
  const low = noticeFromText('You have 5 messages left until 3:00 PM', SITES.claude, now);
  assert.ok(low && low.state === 'low', JSON.stringify(low));
  const he = noticeFromText('הגעת למגבלת ההודעות. אפשר להמשיך ב-9:30 בערב', SITES.claude, now);
  assert.ok(he && he.state === 'out' && new Date(he.until).getHours() === 21, JSON.stringify(he));
});

test('difficulty: verse, contract reviews and strict translations are hard; inline light asks are light', () => {
  assert.equal(level('translate this chorus to Hebrew so it can still be sung to the same melody, keep the rhyme scheme'), 'hard');
  assert.equal(level('can you review this clause from my business loan and tell me everything that could hurt me as the borrower? "The Lender may accelerate all sums due upon any change of control."'), 'hard');
  assert.equal(level('תתרגם לאנגלית את הסעיף הזה מהחוזה, חשוב שהמשמעות המשפטית תישאר בדיוק אותו דבר: "השוכר לא יהא רשאי להעביר את זכויותיו"'), 'hard');
  assert.equal(level('summarize in 2 lines: Mulching helps retain soil moisture, suppresses weeds and moderates soil temperature. Organic mulches also feed the soil as they break down, and a 5-7 cm layer is enough for most beds.'), 'simple');
  assert.equal(level('whats the difference between OKR and KPI'), 'simple');
  assert.equal(level('תכין לי השוואה בין Jira, Linear ו-Asana לצוות מוצר של 15 איש, יתרונות וחסרונות ובסוף טבלה מסכמת'), 'medium');
});

test('difficulty: a description typed before pasted code counts', () => {
  const t = 'getting random 502s from nginx under load, roughly 1 in 50 requests. upstream is gunicorn with 4 sync workers.\nupstream app {\n  server 127.0.0.1:8000;\n  keepalive 32;\n}\nserver {\n  listen 80;\n}\nwhat\'s causing it?';
  assert.equal(level(t), 'hard');
});

test('plain questions and small text asks are no longer "?"', () => {
  assert.notEqual(detect('whats the minimum ceiling height for a habitable room under the IRC').type, 'unclear');
  assert.notEqual(detect('one line for the invite saying adults only, but nicely').type, 'unclear');
});

test('best fit gives the level the task needs, never less than balance', () => {
  const CL = optionsFor('claude', 'paid');
  const d = (pref, difficulty, type = 'writing', currentId = 'haiku', soft) => decide({ type, options: CL, currentId, preference: pref, quota: {}, difficulty, soft });
  assert.equal(d('best', 'simple').target.level, 'light');
  assert.equal(d('best', 'medium').target.level, 'advanced');
  assert.equal(d('best', 'hard').target.level, 'deep');
  for (const diff of ['simple', 'medium', 'hard']) for (const type of ['writing', 'code', 'analysis']) {
    const lv = (pref) => ['light', 'advanced', 'deep'].indexOf(d(pref, diff, type).target.level);
    assert.ok(lv('best') >= lv('balance') && lv('balance') >= lv('savings'), `${type} ${diff}`);
  }
});

test('premium: savings steps down to the regular option at the same level, balance stays', () => {
  const GPT = optionsFor('chatgpt', 'pro');
  const prem = GPT.find((o) => o.premium && o.level === 'deep');
  if (!prem) return;
  const d = (pref) => decide({ type: 'analysis', options: GPT, currentId: prem.id, preference: pref, quota: {}, difficulty: 'hard', clearlyHard: true });
  assert.equal(d('savings').state, 'switch');
  assert.ok(!d('savings').target.premium);
  assert.equal(d('balance').state, 'fits');
});

test('the QA tune half stays at its measured level (report-only half: eval/qa40-eval.js held)', () => {
  const { run } = require('../eval/qa40-eval.js');
  const r = run('tune');
  // 26 Dec, after tuning on this half: every site x mode cell from the light start at 86% or more.
  assert.ok(r.worst >= 85, JSON.stringify(r.cells));
});
