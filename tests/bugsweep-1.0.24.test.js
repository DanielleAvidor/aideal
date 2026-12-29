// Repros for the QA 26 bug hunt. Reuses dom.test.js's harness by loading it with its tests filtered out.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'dom.test.js'), 'utf8');
// Pull the helpers (everything up to the first test) and expose them.
const head = src.slice(0, src.indexOf("test('without consent"));
const helperSrc = src.match(/const userKey = [^\n]+\n/)[0];
const H = new Function('require', '__dirname', head.replace("const test = require('node:test');", '') + helperSrc + '\nreturn { page, gptSetup, GPT, ON, ANALYSIS, wait, userKey };')(require, __dirname);
const { page, gptSetup, GPT, ON, wait, userKey } = H;

test('quota_fallback: a used-up Instant makes auto-switch step DOWN from a High that still has quota (balance)', async () => {
  const html = GPT.replace('>Instant</button>', '>High</button>');
  const until = Date.now() + 5 * 3600e3;
  const p = await page('https://chatgpt.com/c/1', html, { ...ON, autoSwitch: true }, gptSetup, { quota: { chatgpt: { instant: { manualOutUntil: until } } } });
  await p.type('#prompt-textarea', 'what is the capital of Australia?');
  console.log('badge:', p.badge().textContent);
  await wait(2600);
  const now = p.d.querySelector('[data-testid=model-switcher-dropdown-button]').textContent;
  console.log('picker after pause:', now);
  assert.equal(now, 'High', 'stepped down automatically though High has quota and the preference is balance');
});

for (const [label, text] of [['another language', 'Объясни, пожалуйста, подробно как работает квантовая запутанность и почему'], ['a picture request', 'draw me a picture of a cat on a skateboard'], ['thanks', 'thanks so much!']]) {
  test(`BUG stale pendingFire: Enter after the draft became ${label} is swallowed with no word`, async () => {
    const p = await page('https://chatgpt.com/c/1', GPT, { ...ON, autoSwitch: true }, (w) => { gptSetup(w); w.__aidealTrustSynthetic = true; });
    const box = p.d.getElementById('prompt-textarea');
    box.focus();
    await p.type('#prompt-textarea', H.ANALYSIS); // armed: switch to High after the pause
    await p.type('#prompt-textarea', text);        // re-evaluated: no switch any more, but pendingFire is left set
    const ev = userKey(p.w, box, 'Enter');
    await wait(100);
    console.log('badge:', JSON.stringify(p.badge().hidden ? '(hidden)' : p.badge().textContent), 'picker:', p.d.querySelector('[data-testid=model-switcher-dropdown-button]').textContent);
    assert.equal(ev.defaultPrevented, false, 'the Enter was held back for a switch that no longer applies');
  });
}
