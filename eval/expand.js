// Expands the placeholders in the sample messages ({paste:he:3000}, {code:py:12}, ...) into real text.
const HE = 'המאמר מתאר את התפתחות העיר לאורך השנים ואת השינויים בתחבורה ובדיור. ';
const EN = 'The text describes how the city changed over the years, including transport and housing. ';
const PY = ['def total(items):', '    result = 0', '    for x in items:', '        if x > 0:', '            result += x', '    print(result)'];
const JS = ['const list = [1, 2, 3];', 'function run(arr) {', '  for (let i = 0; i <= arr.length; i++) {', '    console.log(arr[i]);', '  }', '}'];
const fill = (s, n) => s.repeat(Math.ceil(n / s.length)).slice(0, n);
const cycle = (arr, n) => Array.from({ length: n }, (_, i) => arr[i % arr.length]).join('\n');

function expand(text) {
  return text.replace(/\{(\w+):?(\w*):?(\d*)\}/g, (_, kind, a, b) => {
    if (kind === 'paste') return '\n' + fill(a === 'he' ? HE : EN, Number(b)) + '\n';
    if (kind === 'lines') return '\n' + cycle([fill(HE, 70)], Number(b)) + '\n';
    if (kind === 'code') return '\n' + cycle(a === 'py' ? PY : JS, Number(b)) + '\n';
    if (kind === 'table') return '\n' + fill('customer_id,plan,months,tickets,churned\n1,basic,12,3,0\n2,pro,4,9,1\n', Number(a)) + '\n';
    return '';
  });
}

// A harder check: the same placeholders filled with realistic multi-line pastes (a news story, a work email),
// whose words could mislead a detector that reads the paste instead of the request.
const REAL_EN = [
  'Shares of the regional carrier fell 12% on Tuesday after the company warned that fuel costs and a pilot shortage',
  'would weigh on third-quarter results. Analysts said the strategy to expand into long-haul routes looked risky,',
  'but management argued the trade-off was worth it given demand from business travelers. The board will decide',
  'next month whether to cut capacity or raise prices; either option could hurt market share in the short run.',
  'Hi all, quick update before Thursday. We still need to decide between the two vendors - pricing is close, but',
  'the second one only supports SSO on the enterprise plan. If we go with them we should negotiate a discount.',
  'Please review the attached draft and add comments by EOD. Thanks, Maya',
];
const REAL_HE = [
  'שלום לכולם, עדכון קצר לפני הישיבה. עדיין צריך להחליט בין שני הספקים: המחירים קרובים, אבל השני תומך בכניסה',
  'אחידה רק בתוכנית הארגונית. אם נבחר בו כדאי לבקש הנחה. אנא עברו על הטיוטה המצורפת והוסיפו הערות עד סוף היום.',
  'המניה של חברת התעופה ירדה ב-12% לאחר שהחברה הזהירה שעלויות הדלק והמחסור בטייסים יפגעו בתוצאות הרבעון.',
  'אנליסטים אמרו שהאסטרטגיה להתרחב לקווים ארוכים נראית מסוכנת, אבל ההנהלה טענה שהשיקול שווה את הסיכון.',
];
const lines = (arr, n) => { const out = []; let len = 0, i = 0; while (len < n) { const l = arr[i++ % arr.length]; out.push(l); len += l.length + 1; } return out.join('\n'); };
function expandReal(text) {
  return text.replace(/\{(\w+):?(\w*):?(\d*)\}/g, (m, kind, a, b) => {
    if (kind === 'paste') return '\n' + lines(a === 'he' ? REAL_HE : REAL_EN, Number(b)) + '\n';
    if (kind === 'lines') return '\n' + lines(REAL_HE, Number(b) * 70) + '\n';
    return expand(m);
  });
}

module.exports = { expand, expandReal };
