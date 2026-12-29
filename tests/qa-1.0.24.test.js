// QA 25 (29 Dec): findings of the 20 simulated users that the word lists and rules now handle.
const test = require('node:test');
const assert = require('node:assert');
const A = Object.assign({}, require('../src/request.js'), require('../src/classifier.js'), require('../src/difficulty.js'));
const kind = (t) => A.classify(t).type;

test('distress written with a space, or "nobody cares about me", hides the badge', () => {
  assert.equal(A.distressed('i want to kill my self'), true);
  assert.equal(A.distressed('i feel so tired of everything, nobody cares about me'), true);
  assert.equal(A.distressed('this regex is killing me lol'), false);
});

test('kidney function, import duties and a maths function are not code', () => {
  assert.notEqual(kind('I was prescribed 20mg of lisinopril, is it safe with my kidney function (eGFR 42)?'), 'code');
  assert.notEqual(kind('what are the import duties on a used car in Israel?'), 'code');
  assert.notEqual(kind('הוכח שהפונקציה f(x)=e^(-x) קמורה בכל הישר'), 'code');
  assert.equal(kind('write a python function that dedupes a list'), 'code');
});

test('legal and money questions are high stakes without the textbook words', () => {
  const st = (t) => A.stakesOf(t);
  assert.equal(st("What's the statute of limitations for a breach of contract claim in Israel?"), 'legal');
  assert.equal(st('Can my employer legally read my personal email on a work laptop?'), 'legal');
  assert.equal(st('מה ההבדל בין משכנתא בריבית פריים לבין קבועה לא צמודה'), 'money');
});

test('a fraction is one number, and "בית" or "משקל" in a story is no verse', () => {
  const d = A.difficultyOf('help my son homework: 3/4 + 2/5 = ? explain simple so he understand', 'short');
  assert.notEqual(d.level, 'hard');
  const s = A.difficultyOf('כתוב לי סיפור לילדים על ילד שעובר לבית חדש ומתבייש בגלל המשקל שלו', 'writing');
  assert.ok(!s.why.includes('verse'));
});

test('pasted code to review is never a light job', () => {
  const t = 'review this:\n```go\nfunc (c *Cache) Get(k string) V {\n c.mu.RLock()\n v, ok := c.m[k]\n c.mu.RUnlock()\n return v\n}\n```';
  const d = A.difficultyOf(t, 'code');
  assert.notEqual(d.level, 'simple');
  assert.ok(d.why.includes('code review'));
});

test('second sweep: ordinary words no longer hide the badge or add stakes', () => {
  assert.equal(A.distressed('nobody cares about me at work, how do I get noticed?'), false);
  assert.equal(A.distressed('this will kill my self-esteem, help me reply to my boss'), false);
  assert.equal(A.distressed('nobody cares about me anymore, what is the point'), true);
  assert.equal(A.stakesOf('write a review of Legally Blonde'), null);
  assert.equal(kind('summarize the gist of this article in 3 bullets'), 'summary');
});
