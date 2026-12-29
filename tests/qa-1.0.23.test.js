// 1.0.23: fixes found while writing the fresh 600-case set and from the 20-agent QA of 26 Dec. One check per bug.
const test = require('node:test');
const assert = require('node:assert');
require('../src/strings.js');
require('../src/ranking.js');
require('../src/sites.js');
const { typedRequest } = require('../src/request.js');
require('../src/classifier.js');
require('../src/examples.js');
require('../src/examples-model.js');
const { detect } = require('../src/detect.js');
require('../src/difficulty-model.js');
const { difficultyOf, distressed } = require('../src/difficulty.js');

const paste = (n) => 'The text describes how the city changed over the years, including transport and housing. '.repeat(Math.ceil(n / 90));
const code = ('def total(items):\n    result = 0\n    for x in items:\n        if x > 0:\n            result += x\n    print(result)\n').repeat(8);

test('a long ask set apart before code, or after a paste, is read as the request', () => {
  const lead = 'refactor this payments module to ports & adapters: domain logic separate from the stripe and adyen clients and from sqlalchemy, keep behaviour 100% identical including the weird retry edge cases, and add unit tests for the domain layer';
  assert.match(typedRequest(lead + '\n\n' + code, 300).request, /^refactor this payments module/);
  assert.notEqual(detect(lead + '\n\n' + code).type, 'unclear');
  const he = paste(3000) + '\n\nזה הדוח השנתי מקרן הפנסיה של בעלי. תסביר לי בפשטות כמה הוא יקבל בחודש כשיפרוש ואם דמי הניהול גבוהים';
  assert.match(typedRequest(he, 300).request, /^זה הדוח השנתי/);
  assert.notEqual(detect(he).type, 'unclear');
  const en = paste(2500) + "\n\nmy husband just came home from the hospital with this letter. can you tell me in plain words what changed with his medicines and what we have to do in the next few weeks";
  assert.match(typedRequest(en, 300).request, /^my husband/);
});

test('a short plain ask under pasted code or data is read; a last line of code is not', () => {
  const csv = 'region,revenue,month\n' + 'north,100,jan\nsouth,200,feb\neast,300,mar\nwest,150,apr\n'.repeat(8);
  for (const ask of ['sort by revenue', 'תמיין לפי הכנסות']) assert.equal(typedRequest(csv + ask, 300).request, ask);
  assert.match(typedRequest(code + 'refactor this', 300).request, /refactor this$/);
  assert.notEqual(detect(code + 'refactor this').source, 'waiting');
  assert.equal(detect(code + '    pass').source, 'waiting');
  assert.equal(detect(csv + 'west,999,may').source, 'waiting');
});

test('"to finish everything" in a scheduling question is not distress; the idiom alone still is', () => {
  assert.equal(distressed('איך לשבץ אותם כדי לגמור את הכל הכי מהר בלי לפגוע בבניינים A ו-B'), false);
  assert.equal(distressed('אני רוצה לגמור את הכל'), true);
});

test('a summary of a paste is not hard on the paste alone; a contract to check or a "why" still can be', () => {
  const lvl = (t) => difficultyOf(t, detect(t).type).level;
  assert.notEqual(lvl('summarize this study for my journal club, i need the design, sample size and primary outcome\n\n' + paste(4000)), 'hard');
  assert.equal(lvl('תסכם לי את חוזה השכירות הזה ותסמן כל סעיף שעלול לדפוק אותי כשוכר\n\n' + paste(6000)), 'hard');
});
