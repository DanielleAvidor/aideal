// Second held-out set: 40 messages written and labeled on 22 Dec 2026 after the fixes from heldout.js,
// before the classifier was run on them. This is the clean measure; never tune the word lists on it.
// Same format and placeholders as messages.js: [id, text, expected, hard].
module.exports = [
  // short
  [201, 'כמה ק"מ יש במייל?', 'short', true],
  [202, 'what year did the berlin wall fall', 'short', false],
  [203, 'מי המציא את הטלפון', 'short', false],
  [204, 'Is coffee bad for kids?', 'short', false],
  [205, 'מה ההבדל בין "את" ל"עם"?', 'short', true],
  [206, 'what is docker', 'short', true],
  [207, 'בוקר טוב', 'short', true],

  // summary
  [208, 'שורה תחתונה, מה הוא רוצה ממני במייל הזה? {paste:he:900}', 'summary', true],
  [209, 'Boil this down to one paragraph {paste:en:2600}', 'summary', true],
  [210, 'תסכמי את הסרטון לפי התמלול {paste:he:3400}', 'summary', false],
  [211, 'quick summary pls {paste:en:1700}', 'summary', false],
  [212, '{paste:he:3100}', 'summary', true],
  [213, 'Give me an executive summary of this proposal {paste:en:4200}', 'summary', false],
  [214, 'מה הנקודות המרכזיות בהרצאה? {paste:he:2300}', 'summary', true],

  // writing
  [215, 'Could you write me a short poem about autumn in Jerusalem?', 'writing', false],
  [216, 'אני רוצה לשלוח למנהל שלי בקשה ליום חופש, תנסח משהו קצר', 'writing', false],
  [217, 'polish this paragraph for my grant application {lines:he:5}', 'writing', true],
  [218, 'תרגם לעברית: "We look forward to working with you."', 'writing', false],
  [219, 'need a catchy slogan for my bakery', 'writing', true],
  [220, 'Write an apology to a customer whose order arrived late', 'writing', false],
  [221, 'תכין לי טקסט להזמנה לחתונה, בסגנון קליל', 'writing', true],

  // code
  [222, 'my python loop never ends, why? {code:py:8}', 'code', false],
  [223, 'How do I reverse a list in JavaScript?', 'code', true],
  [224, 'תסביר מה הקוד הזה עושה {code:js:10}', 'code', false],
  [225, 'regex for an israeli phone number', 'code', true],
  [226, 'Fix the off-by-one error {code:js:6}', 'code', false],
  [227, 'איך עושים VLOOKUP בין שני גיליונות?', 'code', true],
  [228, 'write a bash one-liner that deletes empty folders', 'code', true],

  // analysis
  [229, 'Should I take the job with higher pay or the one with better growth? Help me think it through.', 'analysis', true],
  [230, 'תשווה בין שלוש תוכניות המנוי של ספוטיפיי ותגיד מה הכי משתלם למשפחה', 'analysis', false],
  [231, 'What are the second-order effects of a 4-day work week on small businesses?', 'analysis', true],
  [232, 'Is this argument logically valid? All cats are animals, some animals are pets, so some cats are pets.', 'analysis', true],
  [233, 'איך הייתי צריכה לתמחר את הקורס שלי? הנה העלויות {paste:he:600}', 'analysis', true],
  [234, 'Plan a 5 day trip to Rome on a budget', 'analysis', true],
  [235, 'למה המכירות שלנו ירדו ברבעון האחרון? {table:1200}', 'analysis', true],

  // unclear
  [236, 'עוד גרסה', 'unclear', true],
  [237, 'shorter please', 'unclear', true],
  [238, 'yes', 'unclear', true],
  [239, 'תתקן', 'unclear', true],
  [240, 'can you do the same for the other file', 'unclear', true],
];
