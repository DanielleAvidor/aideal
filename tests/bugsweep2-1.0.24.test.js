// Repros for the second bug sweep on 1.0.24. Reuses dom.test.js's harness.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'dom.test.js'), 'utf8');
const head = src.slice(0, src.indexOf("test('without consent"));
const helperSrc = src.match(/const userKey = [^\n]+\n/)[0];
const H = new Function('require', '__dirname', head.replace("const test = require('node:test');", '') + helperSrc + '\nreturn { page, gptSetup, GPT, ON, ANALYSIS, wait, userKey };')(require, __dirname);
const { page, gptSetup, GPT, ON, wait, userKey, ANALYSIS } = H;

test('language gate: an English request with pasted Russian text still gets advice', async () => {
  const p = await page('https://chatgpt.com/c/1', GPT, ON, gptSetup);
  const ru = 'Квантовая запутанность — это физическое явление, при котором квантовые состояния двух или более объектов оказываются взаимозависимыми. '.repeat(3);
  await p.type('#prompt-textarea', 'Translate this into English and keep the tone formal:\n\n' + ru);
  console.log('badge:', p.badge().textContent);
  assert.doesNotMatch(p.badge().textContent, /reads only English and Hebrew/);
});

test('single note: a usage-locked row does not make a two-model plan read as "one model"', async () => {
  const until = Date.now() + 3 * 864e5;
  const p = await page('https://chatgpt.com/c/1', GPT, { ...ON, plans: { chatgpt: 'free' } }, gptSetup, { locked: { chatgpt: { think: until } } });
  await p.type('#prompt-textarea', 'what is the capital of Australia?');
  console.log('badge:', p.badge().hidden ? '(hidden)' : p.badge().textContent);
  assert.doesNotMatch(p.badge().hidden ? '' : p.badge().textContent, /one model/);
});

test('menu: a background re-check while the ⋯ menu is open keeps it open (keyboard focus)', async () => {
  const p = await page('https://chatgpt.com/c/1', GPT, ON, gptSetup);
  const box = p.d.getElementById('prompt-textarea');
  box.textContent = ANALYSIS; box.dispatchEvent(new p.w.Event('input', { bubbles: true }));
  await wait(100); // the 300 ms check is still pending
  await p.type('#prompt-textarea', ANALYSIS);
  const more = [...p.badge().querySelectorAll('button')].find((b) => b.textContent === '⋯');
  // a key, then the menu opened within 300 ms
  box.dispatchEvent(new p.w.Event('input', { bubbles: true }));
  more.click();
  const menu = p.shadow().getElementById('menu');
  assert.equal(menu.hidden, false);
  await wait(400);
  console.log('menu hidden after the check:', menu.hidden, 'focus:', p.shadow().activeElement && p.shadow().activeElement.textContent);
  assert.equal(menu.hidden, false, 'the menu closed under the user');
});

test('menu: Escape after a background re-check returns focus to the ⋯ button', async () => {
  const p = await page('https://chatgpt.com/c/1', GPT, ON, gptSetup);
  const box = p.d.getElementById('prompt-textarea');
  await p.type('#prompt-textarea', ANALYSIS);
  const more = [...p.badge().querySelectorAll('button')].find((b) => b.textContent === '⋯');
  more.click();
  const menu = p.shadow().getElementById('menu');
  box.dispatchEvent(new p.w.Event('input', { bubbles: true })); // e.g. a streaming answer, a storage change, Chrome's model
  await wait(400);
  menu.dispatchEvent(new p.w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  const a = p.shadow().activeElement;
  console.log('menu hidden:', menu.hidden, 'focus after Escape:', a ? a.textContent : null, 'connected:', a && a.isConnected);
  assert.ok(a && a.isConnected && a.textContent === '⋯', 'keyboard focus dropped');
});

test('Claude: with Opus marked and Sonnet fitting on its own, the ⋯ menu still offers "quota is back" for Opus', async () => {
  const html = '<body><fieldset><div class="ProseMirror" contenteditable="true"></div><button aria-label="Send message">s</button><button data-testid="model-selector-dropdown" aria-haspopup="menu">Sonnet 5.6</button></fieldset></body>';
  const until = Date.now() + 5 * 3600e3;
  const p = await page('https://claude.ai/chat/1', html, ON, null, { quota: { claude: { opus: { manualOutUntil: until } } } });
  await p.type('.ProseMirror', 'what is the capital of Australia?');
  [...p.badge().querySelectorAll('button')].find((b) => b.textContent === '⋯').click();
  const items = [...p.shadow().getElementById('menu').children].map((b) => b.textContent);
  console.log('badge:', p.badge().textContent, '| menu:', items.join(' / '));
  const back = [...p.shadow().getElementById('menu').children].find((b) => /back/.test(b.textContent));
  assert.ok(back, 'no way back for Opus');
  back.click(); await wait(100);
  assert.equal((p.data.quota.claude || {}).opus, undefined);
});
