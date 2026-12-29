// Badge behaviour on fake pages that imitate each site. Needs jsdom (npm install).
// These are fake pages, not the live markup: they check AIdeal's own logic. The live sites are checked by hand with
// docs/LIVE-CHECK.md before each release.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
let JSDOM;
try { ({ JSDOM } = require('jsdom')); } catch (e) { JSDOM = null; }
const skip = JSDOM ? false : 'jsdom is not installed';

const SRC = path.join(__dirname, '..', 'src');
const FILES = require('../manifest.json').content_scripts[0].js.map((f) => f.replace('src/', ''))
  .map((f) => fs.readFileSync(path.join(SRC, f), 'utf8'));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function page(url, html, settings, setup, stored) {
  const dom = new JSDOM(html, { url, runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  Object.defineProperty(w.navigator, 'language', { value: 'en-US', configurable: true });
  w.PointerEvent = class extends w.MouseEvent {};
  w.Element.prototype.getClientRects = function () { return this.isConnected && !this.closest('[hidden]') ? [{}] : []; };
  w.Element.prototype.scrollIntoView = function () {};
  Object.defineProperty(w.HTMLElement.prototype, 'innerText', { get() { return this.textContent; }, set(v) { this.textContent = v; }, configurable: true });
  const data = Object.assign({ settings }, stored || {});
  const sent = [];
  const network = [];
  const listeners = [];
  w.chrome = {
    runtime: { id: 'test', lastError: null, sendMessage: (m, cb) => { sent.push(m); if (cb && w.__reply) setTimeout(() => cb(w.__reply(m)), 5); } },
    storage: {
      local: {
        get: async (k) => { const o = {}; (Array.isArray(k) ? k : [k]).forEach((x) => { if (data[x] !== undefined) o[x] = JSON.parse(JSON.stringify(data[x])); }); return o; },
        set: async (o) => { Object.assign(data, JSON.parse(JSON.stringify(o))); },
        clear: async () => { for (const k of Object.keys(data)) delete data[k]; },
      },
      onChanged: { addListener(f) { listeners.push(f); }, removeListener() {} },
    },
  };
  w.fetch = () => { network.push('fetch'); throw new Error('network'); };
  w.XMLHttpRequest = function () { network.push('xhr'); throw new Error('network'); };
  w.WebSocket = function () { network.push('ws'); throw new Error('network'); };
  w.navigator.sendBeacon = () => { network.push('beacon'); return false; };
  if (setup) setup(w);
  let shadow;
  const orig = w.Element.prototype.attachShadow;
  w.Element.prototype.attachShadow = function (o) { shadow = orig.call(this, { ...o, mode: 'open' }); return shadow; };
  FILES.forEach((f) => w.eval(f));
  await wait(50);
  const d = w.document;
  const type = async (sel, text) => {
    const i = d.querySelector(sel);
    i.textContent = text;
    i.dispatchEvent(new w.Event('input', { bubbles: true }));
    await wait(450);
  };
  const badge = () => shadow.getElementById('b');
  // The point-at-the-picker button was renamed; tests keep the old name.
  const KIND = { 'Where to switch': /^Where to (switch|pick it)$/ };
  const button = (label) => [...badge().querySelectorAll('button')].find((b) => (KIND[label] ? KIND[label].test(b.textContent) : b.textContent === label));
  // A change made elsewhere (the settings page): stored, then announced as Chrome does.
  const setSettings = async (patch) => {
    const oldValue = data.settings; data.settings = Object.assign({}, data.settings, patch);
    listeners.forEach((f) => f({ settings: { oldValue, newValue: data.settings } }, 'local'));
    await wait(50);
  };
  return { w, d, data, sent, network, type, badge, button, setSettings, shadow: () => shadow };
}

// A ChatGPT-like page whose picker opens a new role=menu on pointerdown, like Radix menus.
const GPT = `<body><form><div id="prompt-textarea" contenteditable="true"></div><button type="button" data-testid="send-button">send</button></form>
  <button data-testid="model-switcher-dropdown-button" aria-haspopup="menu">Instant</button>
  <div role="menu" id="other"><div role="menuitem">High contrast</div></div></body>`;
function gptSetup(w) {
  const d = w.document;
  const picker = d.querySelector('[data-testid=model-switcher-dropdown-button]');
  picker.addEventListener('pointerdown', () => {
    if (d.getElementById('models')) return d.getElementById('models').remove();
    const m = d.createElement('div');
    m.id = 'models'; m.setAttribute('role', 'menu');
    m.innerHTML = '<a href="/upgrade" role="menuitem">Upgrade to Pro</a><div role="menuitem">Instant</div><div role="menuitem">Medium</div><div role="menuitem">High</div>';
    m.querySelectorAll('div[role=menuitem]').forEach((i) => i.addEventListener('click', () => { picker.textContent = i.textContent; m.remove(); }));
    m.querySelector('a').addEventListener('click', (e) => { e.preventDefault(); w.__upgradeClicked = true; });
    d.body.append(m);
  });
  d.getElementById('other').querySelector('[role=menuitem]').addEventListener('click', () => { w.__wrongMenu = true; });
  // The site empties the box when a message is sent.
  d.querySelector('[data-testid=send-button]').addEventListener('click', () => { d.getElementById('prompt-textarea').textContent = ''; });
}
const ON = { consent: true, preference: 'balance', plans: { chatgpt: 'paid', claude: 'paid', gemini: 'paid' } };
// A hard analysis (round 22: a plain 'pros and cons' question is medium and stays on the advanced model under balance).
const ANALYSIS = 'Analyze the pros and cons of remote work for our 12-person startup, considering we have offices in two time zones, and recommend a policy';

test('without consent: only a button that opens the settings, nothing else', { skip }, async () => {
  const p = await page('https://chatgpt.com/c/1', GPT, { consent: false }, gptSetup);
  await p.type('#prompt-textarea', ANALYSIS);
  assert.match(p.badge().textContent, /^Turn on AIdeal/);
  p.badge().querySelector('button').click();
  assert.deepEqual(p.sent.filter((m) => m.type === 'openOptions'), [{ type: 'openOptions' }]);
  // "Not now" hides it in this tab only and never turns AIdeal off everywhere (round 22).
  p.button('Not now').click();
  await wait(50);
  assert.notEqual(p.data.settings.off, true);
  assert.equal(p.badge().hidden, true);
});

test('after delete or pause: no badge and no nag', { skip }, async () => {
  const p = await page('https://chatgpt.com/c/1', GPT, { consent: false, off: true }, gptSetup);
  await p.type('#prompt-textarea', ANALYSIS);
  assert.equal(p.badge().hidden, true);
});

test('switching picks the item in the menu it opened, skips upgrade links', { skip }, async () => {
  const p = await page('https://chatgpt.com/c/1', GPT, ON, gptSetup);
  await p.type('#prompt-textarea', ANALYSIS);
  assert.match(p.badge().textContent, /Analysis.*Better: 6.2 Sol High.*Switch/);
  p.button('Switch').click();
  await wait(1500);
  assert.equal(p.d.querySelector('[data-testid=model-switcher-dropdown-button]').textContent, 'High');
  assert.ok(!p.w.__wrongMenu, 'clicked an item in an unrelated menu');
  assert.ok(!p.w.__upgradeClicked, 'clicked an upgrade link');
  assert.match(p.badge().textContent, /Switched/);
});

test('unknown current model: only points at the picker, never opens it', { skip }, async () => {
  const p = await page('https://chatgpt.com/c/1', GPT.replace('>Instant</button>', '>Something new</button>'), ON, gptSetup);
  await p.type('#prompt-textarea', ANALYSIS);
  assert.equal(p.button('Switch'), undefined);
  p.button('Where to switch').click();
  await wait(100);
  assert.equal(p.d.getElementById('models'), null, 'opened the site menu');
  assert.match(p.badge().textContent, /highlighted menu/);
});

test('switching ignores items that only mention the target in a description', { skip }, async () => {
  const html = '<body><rich-textarea><div contenteditable="true"></div></rich-textarea><button class="send-button">s</button><button data-test-id="bard-mode-menu-button" aria-haspopup="menu">Auto</button></body>';
  const p = await page('https://gemini.google.com/app', html, { consent: true, preference: 'balance', plans: { gemini: 'paid' } }, (w) => {
    const d = w.document;
    const picker = d.querySelector('[data-test-id=bard-mode-menu-button]');
    picker.addEventListener('pointerdown', () => {
      const m = d.createElement('div');
      m.setAttribute('role', 'menu');
      m.innerHTML = '<div role="menuitem">Auto\nPicks Helium or Neon for you</div><div role="menuitem">Helium\nFaster than Neon</div><div role="menuitem">Neon\nDeeper analysis</div>';
      m.querySelectorAll('[role=menuitem]').forEach((i) => i.addEventListener('click', () => { picker.textContent = i.textContent.split('\n')[0]; m.remove(); }));
      d.body.append(m);
    });
    Object.defineProperty(w.HTMLElement.prototype, 'innerText', { get() { return this.textContent; }, configurable: true });
  });
  await p.type('rich-textarea [contenteditable]', 'Prove that the square root of 2 is irrational and explain each step');
  const sw = p.button('Switch');
  assert.ok(sw, p.badge().textContent);
  sw.click();
  await wait(1500);
  assert.equal(p.d.querySelector('[data-test-id=bard-mode-menu-button]').textContent, 'Neon');
});

test('sends: an Enter or click the page makes up is not counted', { skip }, async () => {
  const p = await page('https://chatgpt.com/c/1', GPT, ON, gptSetup);
  const input = p.d.getElementById('prompt-textarea');
  const send = p.d.querySelector('[data-testid=send-button]');
  for (let n = 0; n < 4; n++) {
    await wait(850);
    await p.type('#prompt-textarea', ANALYSIS);
    input.dispatchEvent(new p.w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    send.click();
    await wait(400);
  }
  await wait(850);
  await p.type('#prompt-textarea', ANALYSIS);
  assert.ok(p.button('Switch'), 'page-made sends were counted as ignored suggestions');
});

test('sends: counted once, only when the box empties; quiet after three ignored suggestions', { skip }, async () => {
  const p = await page('https://chatgpt.com/c/1', GPT, ON, (w) => { gptSetup(w); w.__aidealTrustSynthetic = true; });
  const input = p.d.getElementById('prompt-textarea');
  const send = p.d.querySelector('[data-testid=send-button]');
  // Enter that does not send (box stays full) is not counted.
  await p.type('#prompt-textarea', ANALYSIS);
  input.dispatchEvent(new p.w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  await wait(400);
  for (let n = 0; n < 3; n++) {
    await wait(850);
    await p.type('#prompt-textarea', ANALYSIS);
    // Enter and click together are one send.
    input.dispatchEvent(new p.w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    send.click();
    await wait(400);
    if (n === 1) {
      await wait(850);
      await p.type('#prompt-textarea', ANALYSIS);
      assert.ok(p.button('Switch'), 'went quiet after two sends: a send was counted twice');
      input.textContent = '';
    }
  }
  await wait(850);
  await p.type('#prompt-textarea', ANALYSIS);
  assert.equal(p.button('Switch'), undefined, 'still suggesting after 3 ignored');
  const dot = p.badge().querySelector('.quiet');
  assert.ok(dot && /Quiet suggestion/.test(dot.getAttribute('aria-label')));
  // Folded, never silent: the model it suggests stays readable (user report on Claude, 22 Dec).
  assert.match(dot.textContent, /\?$/);
  assert.ok(dot.textContent.length > 2, 'the quiet suggestion must name the model');
  dot.click();
  assert.ok(p.button('Switch'), 'the quiet suggestion should open in full');
  assert.equal(p.data.quota, undefined, 'message counts must not be stored');
});

test('quota notices: ignores the user typing, reads the site alert', { skip }, async () => {
  const p = await page('https://chatgpt.com/c/1', GPT, ON, gptSetup);
  const input = p.d.getElementById('prompt-textarea');
  const para = p.d.createElement('p');
  para.textContent = "you've reached your usage limit";
  input.append(para);
  input.dispatchEvent(new p.w.Event('input', { bubbles: true }));
  await wait(500);
  assert.equal(p.data.quota, undefined, 'read the text box as a site notice');
  const alert = p.d.createElement('div');
  alert.setAttribute('role', 'alert');
  alert.textContent = "You've reached your usage limit for High.";
  p.d.body.append(alert);
  await wait(500);
  assert.ok(p.data.quota.chatgpt.high.notice, 'site notice not stored under the model it names');
  assert.equal(p.data.quota.chatgpt.high.notice.state, 'out');
  assert.equal(p.data.quota.chatgpt.instant, undefined);
  // An upsell after the notice must not move it to the model the upsell names.
  const up = p.d.createElement('div');
  up.setAttribute('role', 'alert');
  up.textContent = "You've reached your usage limit for Medium. Upgrade to Pro for higher limits.";
  p.d.body.append(up);
  await wait(500);
  assert.ok(p.data.quota.chatgpt.medium && p.data.quota.chatgpt.medium.notice);
  assert.equal(p.data.quota.chatgpt.pro, undefined);
  // A conversation turn is never read, even in a live region.
  const turn = p.d.createElement('div');
  turn.setAttribute('role', 'status');
  turn.innerHTML = '<div data-message-author-role="assistant">Instant has a usage limit reached message sometimes.</div>';
  p.d.body.append(turn);
  await wait(500);
  assert.ok(!p.data.quota.chatgpt.instant, 'read a conversation turn as a notice');
});

test('corrections: learned from the matched word after two, ignored when nothing changed', { skip }, async () => {
  const p = await page('https://chatgpt.com/c/1', GPT, ON, gptSetup);
  const pick = async (label) => {
    p.badge().querySelector('button').click();
    const item = [...p.shadow().getElementById('menu').querySelectorAll('button')].find((b) => b.textContent === label);
    item.click();
    await wait(50);
  };
  await p.type('#prompt-textarea', ANALYSIS);
  await pick('Analysis'); // same type: not a correction
  assert.equal(p.data.corrections, undefined);
  await pick('Writing');
  await pick('Writing'); // same draft: counts once
  const key = Object.keys(p.data.corrections)[0];
  assert.match(key, /^analysis:/);
  assert.equal(p.data.corrections[key].writing, 1);
  // A second draft with the same word: now learned.
  p.d.getElementById('prompt-textarea').textContent = '';
  p.d.getElementById('prompt-textarea').dispatchEvent(new p.w.Event('input', { bubbles: true }));
  await wait(400);
  await p.type('#prompt-textarea', ANALYSIS);
  await pick('Writing');
  assert.equal(p.data.corrections[key].writing, 2);
  p.d.getElementById('prompt-textarea').textContent = '';
  p.d.getElementById('prompt-textarea').dispatchEvent(new p.w.Event('input', { bubbles: true }));
  await wait(400);
  await p.type('#prompt-textarea', ANALYSIS);
  assert.match(p.badge().querySelector('button').textContent, /Writing/);
  // Correcting a learned type undoes it at once (issue #6).
  await pick('Analysis');
  assert.deepEqual(p.data.corrections[key], { analysis: 1 });
  p.d.getElementById('prompt-textarea').textContent = '';
  p.d.getElementById('prompt-textarea').dispatchEvent(new p.w.Event('input', { bubbles: true }));
  await wait(400);
  await p.type('#prompt-textarea', ANALYSIS);
  assert.match(p.badge().querySelector('button').textContent, /Analysis/);
});

test('menus and announcements are accessible', { skip }, async () => {
  const p = await page('https://chatgpt.com/c/1', GPT, ON, gptSetup);
  await p.type('#prompt-textarea', ANALYSIS);
  const live = p.shadow().getElementById('live');
  // Read once typing pauses, not on every evaluation while the user types (store review).
  assert.equal(live.textContent, '', 'announced mid-typing');
  await wait(1500);
  assert.match(live.textContent, /Analysis/);
  const more = [...p.badge().querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === 'More options');
  assert.ok(more);
  more.click();
  const menu = p.shadow().getElementById('menu');
  assert.equal(menu.hidden, false);
  assert.equal(menu.getAttribute('role'), 'menu');
  assert.equal(menu.querySelector('button').getAttribute('role'), 'menuitem');
  menu.dispatchEvent(new p.w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  assert.equal(menu.hidden, true);
  assert.equal(more.getAttribute('aria-expanded'), 'false');
});

test('Claude: points at the picker, never switches', { skip }, async () => {
  const html = '<body><div class="ProseMirror" contenteditable="true"></div><button aria-label="Send message">s</button><button data-testid="model-selector-dropdown" aria-haspopup="menu">Claude Haiku</button></body>';
  let clicked = false;
  const p = await page('https://claude.ai/chat/1', html, ON, (w) => {
    w.document.querySelector('[data-testid=model-selector-dropdown]').addEventListener('click', () => { clicked = true; });
  });
  await p.type('.ProseMirror', ANALYSIS);
  assert.equal(p.button('Switch'), undefined);
  p.button('Where to switch').click();
  await wait(50);
  assert.match(p.badge().textContent, /highlighted menu/);
  assert.equal(clicked, false, 'pressed the Claude picker');
  assert.match(p.d.querySelector('[data-testid=model-selector-dropdown]').style.outline, /solid/);
});

test('Claude "Auto": compared with the suggestion, never switched (issue #4)', { skip }, async () => {
  const html = '<body><div class="ProseMirror" contenteditable="true"></div><button aria-label="Send message">s</button><button data-testid="model-selector-dropdown" aria-haspopup="menu">Auto</button></body>';
  const p = await page('https://claude.ai/chat/1', html, ON);
  await p.type('.ProseMirror', ANALYSIS);
  assert.match(p.badge().textContent, /instead of Auto/);
  assert.doesNotMatch(p.badge().textContent, /a guess/, 'Auto is known, not a guess');
  assert.equal(p.button('Switch'), undefined);
});

test('nothing is sent over the network', { skip }, async () => {
  const p = await page('https://gemini.google.com/app', '<body><rich-textarea><div contenteditable="true"></div></rich-textarea><button class="send-button">s</button><button data-test-id="bard-mode-menu-button" aria-haspopup="menu">Fast</button></body>', ON);
  await p.type('rich-textarea [contenteditable]', ANALYSIS);
  assert.match(p.badge().textContent, /Analysis/);
  assert.deepEqual(p.network, []);
});

test("Chrome's built-in model: asked after a pause, may only turn medium into hard, never for Hebrew", { skip }, async () => {
  const asked = [];
  let answer = { type: 'analysis', difficulty: 'hard' };
  const p = await page('https://chatgpt.com/c/1', GPT, { consent: true, preference: 'balance', plans: { chatgpt: 'paid' } }, (w) => {
    gptSetup(w);
    w.__reply = (m) => {
      if (m.type === 'nanoState') return { state: 'available' };
      if (m.type === 'nanoClassify') { asked.push(m.text); return answer; }
      return {};
    };
  });
  await wait(50);
  // Medium with one sign of a hard task: asked after the pause, and "hard" raises the level.
  await p.type('#prompt-textarea', 'Write a short post weighing remote and office work for our team blog');
  assert.equal(asked.length, 0, 'asked before the pause');
  await wait(1700);
  assert.equal(asked.length, 1);
  assert.match(p.badge().textContent, /Writing/);
  assert.match(p.badge().textContent, /Better: 6.2 Sol High/);
  // Medium with no sign of a hard task: not asked at all.
  await p.type('#prompt-textarea', 'Write a short thank-you note to my neighbours for the plants');
  await wait(1700);
  assert.equal(asked.length, 1);
  assert.doesNotMatch(p.badge().textContent, /complex task/);
  // Hebrew is never sent to Chrome's model, which doesn't list Hebrew as supported.
  await p.type('#prompt-textarea', 'תכתוב פוסט קצר ששוקל עבודה מהבית מול עבודה מהמשרד, בהתחשב בצוות שלנו');
  await wait(1700);
  assert.equal(asked.length, 1);
});

test("Chrome's built-in model is not asked to raise a task in savings mode, where it would change nothing", { skip }, async () => {
  const asked = [];
  const p = await page('https://chatgpt.com/c/1', GPT, { consent: true, preference: 'savings', plans: { chatgpt: 'paid' } }, (w) => {
    gptSetup(w);
    w.__reply = (m) => {
      if (m.type === 'nanoState') return { state: 'available' };
      if (m.type === 'nanoClassify') { asked.push(m.text); return { type: 'writing', difficulty: 'hard' }; }
      return {};
    };
  });
  await wait(50);
  await p.type('#prompt-textarea', 'Write a short post weighing remote and office work for our team blog');
  await wait(1700);
  assert.equal(asked.length, 0);
  assert.match(p.badge().textContent, /Writing/);
  assert.doesNotMatch(p.badge().textContent, /complex task/);
});

test('page check: reports what was found, copies a report without the typed text', { skip }, async () => {
  let copied = null;
  const p = await page('https://chatgpt.com/c/1', GPT, ON, (w) => {
    gptSetup(w);
    Object.defineProperty(w.navigator, 'clipboard', { value: { writeText: async (t) => { copied = t; } }, configurable: true });
  });
  await p.type('#prompt-textarea', ANALYSIS);
  const more = [...p.badge().querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === 'More options');
  more.click();
  const item = [...p.shadow().getElementById('menu').querySelectorAll('button')].find((b) => b.textContent === 'Check this page');
  assert.ok(item, 'no Check this page item');
  item.click();
  await wait(50);
  assert.match(p.badge().textContent, /Box ✓ · Send ✓ · Picker ✓/);
  assert.ok(copied && /input: /.test(copied) && /picker: /.test(copied), copied);
  assert.ok(!copied.includes(ANALYSIS.slice(0, 20)), 'the report holds the typed text');
});

// ChatGPT's newer picker (seen 22 Dec): the button names model and level; its menu's first row ("5.6" / "High") opens
// the model list in the same menu, and a slider sets the level. "Default" mixes two models on one slider. Next to an
// older model the page shows a "Dismiss model retirement notice" button, which the loose selectors used to match.
function newPicker(w, start) {
  const d = w.document;
  const LV = { std: ['Light', 'Medium', 'High', 'Extra High'], old: ['Instant', 'Medium', 'High'],
    def: [['6.2 Sol', 'Instant'], ['6.2 Sol', 'Medium'], ['6.2 Sol', 'High'], ['6.3 Astra', 'Light'], ['6.3 Astra', 'Medium']] };
  const st = { model: start.model, at: start.at };
  const steps = () => (st.model === 'Default' ? LV.def : (st.model === '5.6' ? LV.old : LV.std).map((l) => [st.model, l]));
  const label = () => steps()[st.at].join(' ');
  const picker = d.querySelector('button[aria-label="Select ChatGPT model"]');
  picker.textContent = label();
  d.querySelector('button[aria-label="Dismiss model retirement notice"]').addEventListener('click', () => { w.__dismissed = true; });
  const close = () => { const m = d.getElementById('pk'); if (m) { m.remove(); picker.textContent = label(); } };
  d.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  picker.addEventListener('pointerdown', () => {
    if (d.getElementById('pk')) return close();
    const m = d.createElement('div');
    m.id = 'pk'; m.setAttribute('role', 'menu');
    const draw = () => {
      const [mo, lv] = steps()[st.at];
      m.innerHTML = `<div role="menuitem">${mo}\n${lv}</div><div role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="${steps().length - 1}" aria-valuenow="${st.at}"></div>`;
      m.querySelector('[role=menuitem]').addEventListener('click', () => {
        const list = d.createElement('div');
        list.innerHTML = (start.list || ['Default', 'GPT-6.3 Astra', 'GPT-6.2 Sol', 'GPT-5.6']).map((x) => `<div role="menuitemradio">${x}</div>`).join('');
        list.querySelectorAll('[role=menuitemradio]').forEach((r) => r.addEventListener('click', () => {
          st.model = r.textContent === 'Default' ? 'Default' : r.textContent.replace(/^GPT-/, '');
          st.at = Math.min(st.at, steps().length - 1);
          draw();
        }));
        m.append(list);
      });
      m.querySelector('[role=slider]').addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') st.at = Math.min(st.at + 1, steps().length - 1);
        if (e.key === 'ArrowLeft') st.at = Math.max(st.at - 1, 0);
        draw(); m.querySelector('[role=slider]').focus();
      });
    };
    draw();
    d.body.append(m);
  });
}
const NEW_GPT = `<body><form><div id="prompt-textarea" contenteditable="true"></div><button type="button" data-testid="send-button">send</button></form>
  <button aria-label="Dismiss model retirement notice">×</button><button aria-label="Select ChatGPT model" aria-haspopup="menu"></button></body>`;

test('newer ChatGPT picker: switches from an older model and past the notice button, and across the Default slider', { skip }, async () => {
  const cases = [
    [{ model: '5.6', at: 2 }, 'medium', '6.2 Sol Medium'],
    [{ model: '5.6', at: 0 }, 'xhigh', '6.2 Sol Extra High'],
    [{ model: 'Default', at: 1 }, 'xhigh', '6.2 Sol Extra High'],
    [{ model: 'Default', at: 4 }, 'high', '6.2 Sol High'],
    [{ model: '6.3 Astra', at: 0 }, 'instant', '6.2 Sol Light'],
    [{ model: '6.2 Sol', at: 3 }, 'medium', '6.2 Sol Medium'],
    // The model list names versions only (issue #5).
    [{ model: '6', at: 0, list: ['Latest', 'GPT-6.2', 'GPT-6', 'GPT-5.6 Luna'] }, 'medium', '6.2 Medium'],
  ];
  for (const [start, id, end] of cases) {
    const p = await page('https://chatgpt.com/', NEW_GPT, ON, (w) => newPicker(w, start));
    const A = p.w.AIdeal;
    const P = A.makePage({ SITE: A.SITES.chatgpt, siteKey: 'chatgpt', S: A.STRINGS.en, planOf: () => 'paid' });
    const ok = await P.switchTo(A.optionsFor('chatgpt', 'paid').find((o) => o.id === id));
    const btn = p.d.querySelector('button[aria-label="Select ChatGPT model"]').textContent;
    assert.ok(ok, `${JSON.stringify(start)} -> ${id}: ended on "${btn}" ${JSON.stringify(P.lastSwitch().items)}`);
    assert.equal(btn, end);
    assert.ok(!p.w.__dismissed, 'pressed the retirement notice');
  }
});

// Work plans (user report, 22 Dec): the picker button holds every level name in hidden text after the visible label.
const WORK_GPT = `<body><form><div id="prompt-textarea" contenteditable="true"></div><button type="button" data-testid="send-button">send</button></form>
  <button aria-label="Select ChatGPT model" aria-haspopup="menu"><span>GPT-6.2 Sol</span> <span>Light</span><span style="display:none">NoneMinimalLightMediumHighExtra HighMaxUltraPersistent</span></button></body>`;

test('work-plan picker: reads only the visible label, names the current model as the picker does', { skip }, async () => {
  const p = await page('https://chatgpt.com/c/1', WORK_GPT, ON);
  await p.type('#prompt-textarea', ANALYSIS);
  const t = p.badge().textContent;
  assert.doesNotMatch(t, /NoneMinimal|Persistent/);
  assert.match(t, /Better: 6.2 Sol High.*instead of 6.2 Sol Light/);
  const A = p.w.AIdeal;
  for (const [label, id] of [['6.2 Sol None', 'instant'], ['6.2 Sol Minimal', 'instant'], ['6.2 Sol Max', 'xhigh'], ['6.2 Sol Ultra', 'xhigh'], ['6.2 Sol Persistent', 'xhigh']]) {
    assert.equal(A.optionForLabel('chatgpt', label, 'paid').id, id, label);
  }
});

// The level as ChatGPT draws it on some accounts: a screen-reader-only copy and an aria-hidden visible one (issue #3).
const SR_GPT = `<body><form><div id="prompt-textarea" contenteditable="true"></div><button type="button" data-testid="send-button">send</button></form>
  <button aria-label="Select ChatGPT model" aria-haspopup="menu"><span>GPT-6.3 Astra</span> <span style="position:absolute;clip:rect(0 0 0 0)">Light</span><span aria-hidden="true">Light</span></button></body>`;

test('work-plan picker: a level shown only in an aria-hidden span still counts (issue #3)', { skip }, async () => {
  const p = await page('https://chatgpt.com/c/1', SR_GPT, ON);
  await p.type('#prompt-textarea', ANALYSIS);
  assert.match(p.badge().textContent, /instead of 6.3 Astra Light/);
  assert.ok(p.button('Switch'), 'no Switch');
});

test('"why this suggestion" says what was detected and what is known about the quota', { skip }, async () => {
  const p = await page('https://chatgpt.com/c/1', GPT, ON, gptSetup);
  await p.type('#prompt-textarea', ANALYSIS);
  p.button('⋯').click();
  await wait(20);
  const item = [...p.shadow().getElementById('menu').querySelectorAll('button')].find((b) => /Why this suggestion/.test(b.textContent));
  assert.ok(item, 'no why item in the menu');
  item.click();
  await wait(20);
  assert.match(p.badge().textContent, /Detected Analysis.*Mode: balance, plan: Plus.*Remaining quota/);
});

test('automatic switching: off by default; when on, switches once after a pause, never on Claude', { skip }, async () => {
  const off = await page('https://chatgpt.com/c/1', GPT, ON, gptSetup);
  await off.type('#prompt-textarea', ANALYSIS);
  await wait(1800);
  assert.equal(off.d.querySelector('[data-testid=model-switcher-dropdown-button]').textContent, 'Instant');
  const on = await page('https://chatgpt.com/c/1', GPT, { ...ON, autoSwitch: true }, gptSetup);
  await on.type('#prompt-textarea', ANALYSIS);
  await wait(2600);
  assert.equal(on.d.querySelector('[data-testid=model-switcher-dropdown-button]').textContent, 'High');
  assert.match(on.badge().textContent, /automatically|6.2 Sol High fits/);
});

// Round 22 (15-agent test): automatic switching gives focus back, stays in its own chat, and never runs after a send.
test('automatic switching: focus goes back to the box, a chat change cancels it, a send cancels it', { skip }, async () => {
  const on = await page('https://chatgpt.com/c/1', GPT, { ...ON, autoSwitch: true }, gptSetup);
  const box = on.d.getElementById('prompt-textarea');
  box.focus();
  await on.type('#prompt-textarea', ANALYSIS);
  await wait(2600);
  assert.equal(on.d.querySelector('[data-testid=model-switcher-dropdown-button]').textContent, 'High');
  assert.equal(on.d.activeElement, box, 'focus left the message box');

  const nav = await page('https://chatgpt.com/c/1', GPT, { ...ON, autoSwitch: true }, gptSetup);
  await nav.type('#prompt-textarea', ANALYSIS);
  nav.w.history.pushState({}, '', '/c/2');
  nav.d.getElementById('prompt-textarea').textContent = '';
  await wait(2600);
  assert.equal(nav.d.querySelector('[data-testid=model-switcher-dropdown-button]').textContent, 'Instant', 'switched in another chat');

  const sent = await page('https://chatgpt.com/c/1', GPT, { ...ON, autoSwitch: true }, gptSetup);
  await sent.type('#prompt-textarea', ANALYSIS);
  sent.d.querySelector('[data-testid=send-button]').click();
  await wait(2600);
  assert.equal(sent.d.querySelector('[data-testid=model-switcher-dropdown-button]').textContent, 'Instant', 'switched after the message was sent');
});

// Store review (22 Dec): a switch takes a moment, and the user may keep typing or press Enter meanwhile.
// jsdom has no trusted events; __aidealTrustSynthetic lets the test's keydown stand in for a real keypress.
const userKey = (w, el, key) => { const ev = new w.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }); el.dispatchEvent(ev); return ev; };
function slowGptSetup(w, { lateMenu = 0, lands = null, noInstant = false } = {}) {
  const d = w.document;
  const picker = d.querySelector('[data-testid=model-switcher-dropdown-button]');
  picker.addEventListener('pointerdown', () => setTimeout(() => {
    if (d.getElementById('models')) return;
    const m = d.createElement('div');
    m.id = 'models'; m.setAttribute('role', 'menu');
    m.innerHTML = (noInstant && picker.textContent !== 'Instant' ? '' : '<div role="menuitem">Instant</div>') + '<div role="menuitem">Medium</div><div role="menuitem">High</div>';
    m.querySelectorAll('div[role=menuitem]').forEach((i) => i.addEventListener('click', () => {
      picker.textContent = lands && lands[i.textContent] ? lands[i.textContent] : i.textContent; m.remove();
    }));
    d.body.append(m);
  }, lateMenu));
  d.addEventListener('keydown', (e) => { if (e.key === 'Escape' && d.getElementById('models')) d.getElementById('models').remove(); });
  w.__aidealTrustSynthetic = true;
}

test('while a switch runs, Enter is held back and the badge asks to press it again', { skip }, async () => {
  const p = await page('https://chatgpt.com/c/1', GPT, ON, (w) => slowGptSetup(w, { lateMenu: 200 }));
  const box = p.d.getElementById('prompt-textarea');
  box.focus();
  await p.type('#prompt-textarea', ANALYSIS);
  p.button('Switch').click();
  await wait(60);
  const ev = userKey(p.w, box, 'Enter');
  assert.equal(ev.defaultPrevented, true, 'Enter went through during the switch');
  await wait(1500);
  assert.equal(p.d.querySelector('[data-testid=model-switcher-dropdown-button]').textContent, 'High');
  assert.match(p.badge().textContent, /Switched.*Press Enter again to send/);
});

test('typing during a switch stops it, closes the menu and keeps focus in the box', { skip }, async () => {
  const p = await page('https://chatgpt.com/c/1', GPT, ON, (w) => slowGptSetup(w, { lateMenu: 100 }));
  const box = p.d.getElementById('prompt-textarea');
  box.focus();
  await p.type('#prompt-textarea', ANALYSIS);
  p.button('Switch').click();
  await wait(40);
  const ev = userKey(p.w, box, 'a');
  assert.equal(ev.defaultPrevented, false, 'the keystroke was swallowed');
  await wait(1200);
  assert.equal(p.d.querySelector('[data-testid=model-switcher-dropdown-button]').textContent, 'Instant');
  assert.equal(p.d.getElementById('models'), null, 'the site menu was left open');
  assert.equal(p.d.activeElement, box);
  assert.match(p.badge().textContent, /Stopped switching because you kept typing/);
});

// QA 20 (26 Dec): Ctrl+V during a switch went into the site's menu, and a menu that handed focus back to its button a
// moment after closing took the next letters with it.
test('a paste during a switch goes to the box, and focus the menu hands back late returns to the box', { skip }, async () => {
  const p = await page('https://chatgpt.com/c/1', GPT, ON, (w) => slowGptSetup(w, { lateMenu: 100 }));
  const d = p.d, w = p.w;
  const box = d.getElementById('prompt-textarea');
  const picker = d.querySelector('[data-testid=model-switcher-dropdown-button]');
  // Like Radix: closing the menu gives focus back to its button, a tick later.
  d.addEventListener('keydown', (e) => { if (e.key === 'Escape') setTimeout(() => picker.focus(), 0); });
  box.focus();
  await p.type('#prompt-textarea', ANALYSIS);
  p.button('Switch').click();
  await wait(150);
  picker.focus(); // the menu has focus now, as on the live site
  const ev = new w.KeyboardEvent('keydown', { key: 'v', code: 'KeyV', ctrlKey: true, bubbles: true, cancelable: true });
  picker.dispatchEvent(ev);
  assert.equal(d.activeElement, box, 'Ctrl+V left focus in the menu');
  await wait(1200);
  assert.equal(d.activeElement, box, 'focus stayed on the picker after the switch');
  // A key that still lands on the picker goes to the box.
  picker.focus();
  await wait(20);
  assert.equal(d.activeElement, box, 'focus that went to the picker by itself was not given back');
});

// QA 20 (26 Dec): after an update of the extension, open tabs stopped working with no word until refreshed.
test('after the extension is updated, an open tab says to refresh instead of going quiet', { skip }, async () => {
  const p = await page('https://chatgpt.com/c/1', GPT, ON, gptSetup);
  await p.type('#prompt-textarea', ANALYSIS);
  delete p.w.chrome.runtime.id; // what Chrome does to a content script left behind by an update
  await p.type('#prompt-textarea', ANALYSIS + ' and more');
  assert.match(p.badge().textContent, /AIdeal was updated\. Refresh this page/);
  assert.equal(p.badge().hidden, false);
});

test('a switch that lands on the wrong option is undone, or the badge says where the picker is', { skip }, async () => {
  const undo = await page('https://chatgpt.com/c/1', GPT, ON, (w) => slowGptSetup(w, { lands: { High: 'Medium' } }));
  await undo.type('#prompt-textarea', ANALYSIS);
  undo.button('Switch').click();
  await wait(4000);
  assert.equal(undo.d.querySelector('[data-testid=model-switcher-dropdown-button]').textContent, 'Instant', 'not put back');
  assert.doesNotMatch(undo.badge().textContent, /The picker is on/);

  const stuck = await page('https://chatgpt.com/c/1', GPT, ON, (w) => slowGptSetup(w, { lands: { High: 'Medium' }, noInstant: true }));
  await stuck.type('#prompt-textarea', ANALYSIS);
  stuck.button('Switch').click();
  await wait(4000);
  assert.match(stuck.badge().textContent, /Couldn't switch.*The picker is on Medium/);
});

// A model the site's own menu shows locked for this account is never recommended (user request, 22 Dec).
test('a locked option in the site menu is never recommended again', { skip }, async () => {
  const p = await page('https://chatgpt.com/c/1', GPT, ON, (w) => {
    gptSetup(w);
    const d = w.document;
    const m = d.createElement('div');
    m.setAttribute('role', 'menu');
    m.innerHTML = '<div role="menuitem">Instant</div><div role="menuitem">Medium</div><div role="menuitem" aria-disabled="true">High</div>';
    m.id = 'radix-menu';
    // Read only when the model picker says this menu is its own (round 23): a search or mention popup is ignored.
    const pk = d.querySelector('[data-testid=model-switcher-dropdown-button]');
    setTimeout(() => { pk.setAttribute('aria-expanded', 'true'); pk.setAttribute('aria-controls', 'radix-menu'); d.body.append(m); }, 100);
  });
  await wait(500);
  await p.type('#prompt-textarea', ANALYSIS);
  assert.doesNotMatch(p.badge().textContent, /Sol High/);
  assert.ok(p.data.locked && p.data.locked.chatgpt && p.data.locked.chatgpt.high > Date.now());
});

test('a listbox that is not the model menu never locks anything', { skip }, async () => {
  const p = await page('https://chatgpt.com/c/1', GPT, ON, (w) => {
    gptSetup(w);
    const d = w.document;
    const m = d.createElement('div');
    m.setAttribute('role', 'listbox');
    m.innerHTML = '<div role="option" aria-disabled="true">High not available here</div><div role="option">Medium</div>';
    setTimeout(() => d.body.append(m), 100);
  });
  await wait(500);
  assert.ok(!(p.data.locked && p.data.locked.chatgpt && p.data.locked.chatgpt.high));
});


// ---------- Bug sweep, 23 Dec ----------

test('a box the editor clears itself (no input event) hides the badge; a hand-picked type ends with its draft (issue #2)', { skip }, async () => {
  const p = await page('https://chatgpt.com/c/1', GPT, ON, gptSetup);
  const box = p.d.getElementById('prompt-textarea');
  await p.type('#prompt-textarea', ANALYSIS);
  p.badge().querySelector('button').click();
  [...p.shadow().getElementById('menu').querySelectorAll('button')].find((b) => b.textContent === 'Code').click();
  await wait(50);
  // ProseMirror clears a selection on Backspace itself: the DOM changes, no input event fires.
  box.innerHTML = '<p><br></p>';
  box.dispatchEvent(new p.w.KeyboardEvent('keyup', { key: 'Backspace', bubbles: true }));
  await wait(450);
  assert.equal(p.badge().hidden, true, 'badge stayed on an empty box');
  // Same without the key: the box changing under the observer is enough.
  await p.type('#prompt-textarea', ANALYSIS);
  assert.match(p.badge().textContent, /^Analysis/, 'the hand-picked type followed the user to a new draft');
  box.innerHTML = '<p><br></p>';
  await wait(450);
  assert.equal(p.badge().hidden, true, 'badge stayed after the box changed without events');
  // Another chat in the same page.
  await p.type('#prompt-textarea', ANALYSIS);
  p.w.history.pushState({}, '', '/c/2');
  box.innerHTML = '<p><br></p>';
  await wait(450);
  assert.equal(p.badge().hidden, true, 'badge stayed in the next chat');
});

test('after a message with no badge, the next draft still switches by itself', { skip }, async () => {
  const p = await page('https://chatgpt.com/c/1', GPT, Object.assign({}, ON, { autoSwitch: true }), gptSetup);
  await p.type('#prompt-textarea', 'thanks, that was great!');
  assert.equal(p.badge().hidden, true);
  p.d.querySelector('[data-testid=send-button]').click();
  await wait(800);
  await p.type('#prompt-textarea', ANALYSIS);
  await wait(2500);
  assert.equal(p.d.querySelector('[data-testid=model-switcher-dropdown-button]').textContent, 'High');
});

test('no plan chosen: "Thinking" on the picker is read as the free plan, never as a paid one', { skip }, async () => {
  const p = await page('https://chatgpt.com/c/1', GPT.replace('>Instant</button>', '>Thinking</button>'), Object.assign({}, ON, { plans: {} }));
  await p.type('#prompt-textarea', ANALYSIS);
  assert.doesNotMatch(p.badge().textContent, /6\.2 Sol/, p.badge().textContent);
});

test('a correction on a generic verb is learned with the word after it, not for every "write"', { skip }, async () => {
  const p = await page('https://chatgpt.com/c/1', GPT, ON, gptSetup);
  const pick = async (label) => {
    p.badge().querySelector('button').click();
    [...p.shadow().getElementById('menu').querySelectorAll('button')].find((b) => b.textContent === label).click();
    await wait(50);
  };
  const clear = async () => { const b = p.d.getElementById('prompt-textarea'); b.textContent = ''; b.dispatchEvent(new p.w.Event('input', { bubbles: true })); await wait(400); };
  const REPORT = 'Write a report on why our Q3 sales dropped in the northern region compared with last year';
  for (let i = 0; i < 2; i++) { await p.type('#prompt-textarea', REPORT); await pick('Analysis'); await clear(); }
  await p.type('#prompt-textarea', REPORT);
  assert.match(p.badge().querySelector('button').textContent, /Analysis/);
  await clear();
  await p.type('#prompt-textarea', 'Write a birthday poem for my grandmother who loves gardening and old movies');
  assert.match(p.badge().querySelector('button').textContent, /Writing/);
});

test('"My quota is back" clears the used-up model on Gemini in Hebrew too', { skip }, async () => {
  const GEM = '<body><form><rich-textarea><div contenteditable="true"></div></rich-textarea><button class="send-button">s</button></form><button data-test-id="bard-mode-menu-button" aria-haspopup="menu">הליום</button></body>';
  const p = await page('https://gemini.google.com/app/abc', GEM, ON, null, { quota: { gemini: { neon: { manualOutUntil: Date.now() + 5 * 3600e3 } } } });
  await p.type('rich-textarea [contenteditable]', ANALYSIS);
  assert.match(p.badge().textContent, /נאון/);
  [...p.badge().querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === 'More options').click();
  const back = [...p.shadow().getElementById('menu').querySelectorAll('button')].find((b) => /quota is back/i.test(b.textContent));
  back.click();
  await wait(200);
  assert.equal(p.data.quota.gemini.neon, undefined, JSON.stringify(p.data.quota));
});

test('Claude: an older model is named as itself, never as the current one', { skip }, async () => {
  const html = (label) => `<body><div class="ProseMirror" contenteditable="true"></div><button aria-label="Send message">s</button><button data-testid="model-selector-dropdown" aria-haspopup="menu">${label}</button></body>`;
  for (const label of ['Sonnet 4.5', 'Opus 3']) {
    const p = await page('https://claude.ai/chat/1', html(label), ON);
    await p.type('.ProseMirror', ANALYSIS);
    const t = p.badge().textContent;
    assert.doesNotMatch(t, /fits|instead of (Sonnet|Opus) 5\.6/, `${label}: ${t}`);
  }
});

test('ChatGPT label extras: "·", "New", "(Latest)" keep the current model current', { skip }, async () => {
  for (const label of ['6.2 Sol · Instant', '6.2 Sol Instant New', 'GPT-6.2 Sol Instant (Latest)']) {
    const html = WORK_GPT.replace(/<button aria-label="Select ChatGPT model"[\s\S]*<\/button><\/body>/, `<button aria-label="Select ChatGPT model" aria-haspopup="menu">${label}</button></body>`);
    const p = await page('https://chatgpt.com/c/1', html, ON);
    await p.type('#prompt-textarea', ANALYSIS);
    const t = p.badge().textContent;
    assert.doesNotMatch(t, /older|replaces/i, `${label}: ${t}`);
    assert.ok(p.button('Switch'), `${label}: no Switch`);
  }
});

test('no plan chosen: a ChatGPT level slider with more than two levels reads as a paid plan (live check, 23 Dec)', { skip }, async () => {
  const html = `<body><form><div id="prompt-textarea" contenteditable="true"></div><button type="button" data-testid="send-button">send</button></form>
    <button aria-label="Select ChatGPT model" aria-haspopup="menu">6.2 Sol Instant</button></body>`;
  const p = await page('https://chatgpt.com/', html, Object.assign({}, ON, { plans: {} }));
  await p.type('#prompt-textarea', ANALYSIS);
  // 6.2 Sol is a paid-only model, so the picker label alone says paid (QA, 26 Dec: it read as Free and offered Luna).
  assert.doesNotMatch(p.badge().textContent, /Luna/, 'a paid-only model in the picker is not the free plan');
  assert.match(p.badge().textContent, /6\.2 Sol High/);
  // The user opens the picker: its menu has a five-step level slider.
  const pk = p.d.querySelector('button[aria-label="Select ChatGPT model"]');
  pk.setAttribute('aria-expanded', 'true');
  const m = p.d.createElement('div');
  m.setAttribute('role', 'menu');
  m.innerHTML = '<div role="menuitem">6.2 Sol\nInstant</div><div role="slider" aria-valuemin="0" aria-valuemax="4" aria-valuenow="0"></div>';
  p.d.body.append(m);
  await wait(900);
  m.remove(); pk.setAttribute('aria-expanded', 'false');
  await wait(450);
  assert.doesNotMatch(p.badge().textContent, /Luna/, p.badge().textContent);
  assert.equal(p.data.seen.chatgpt.plan, 'paid');
});

test('no plan chosen: Claude and Gemini read the plan from the options their menus offer', { skip }, async () => {
  const cases = [
    ['https://claude.ai/chat/1', '<body><div class="ProseMirror" contenteditable="true"></div><button aria-label="Send message">s</button><button data-testid="model-selector-dropdown" aria-haspopup="menu" aria-controls="mm">Sonnet 5.6</button></body>',
      '[data-testid=model-selector-dropdown]', '.ProseMirror', ['Opus 5.6', 'Sonnet 5.6', 'Haiku 5.5'], 'paid'],
    ['https://gemini.google.com/app/abc', '<body><form><rich-textarea><div contenteditable="true"></div></rich-textarea><button class="send-button">s</button></form><button data-test-id="bard-mode-menu-button" aria-haspopup="menu" aria-controls="mm">Auto</button></body>',
      '[data-test-id=bard-mode-menu-button]', 'rich-textarea [contenteditable]', ['Auto', 'Helium'], 'plus'],
  ];
  for (const [url, html, pkSel, box, items, plan] of cases) {
    const p = await page(url, html, Object.assign({}, ON, { plans: {} }));
    await p.type(box, ANALYSIS);
    const pk = p.d.querySelector(pkSel);
    pk.setAttribute('aria-expanded', 'true');
    const m = p.d.createElement('div');
    m.id = 'mm'; m.setAttribute('role', 'menu');
    m.innerHTML = items.map((x) => `<div role="menuitemradio">${x}</div>`).join('');
    p.d.body.append(m);
    await wait(900);
    assert.equal(p.data.seen && p.data.seen[url.includes('claude') ? 'claude' : 'gemini'].plan, plan, url);
  }
});

test('no plan chosen: the plan word by the account name is read without opening any menu (user report, 23 Dec)', { skip }, async () => {
  const cases = [
    ['https://chatgpt.com/', `<body><nav><div><div>Dani</div>\n<div>Plus</div><button aria-label="Open profile menu" aria-haspopup="menu"></button></div></nav>
      <form><div id="prompt-textarea" contenteditable="true"></div><button type="button" data-testid="send-button">send</button></form>
      <button aria-label="Select ChatGPT model" aria-haspopup="menu">6.2 Sol Instant</button></body>`, '#prompt-textarea', 'chatgpt', 'paid'],
    ['https://claude.ai/new', `<body><nav><button data-testid="user-menu-button" aria-haspopup="menu"><span>Dani</span> <span>Max plan</span></button></nav>
      <div class="ProseMirror" contenteditable="true"></div><button aria-label="Send message">s</button><button data-testid="model-selector-dropdown" aria-haspopup="menu">Sonnet 5.6</button></body>`, '.ProseMirror', 'claude', 'pro'],
    ['https://gemini.google.com/app/abc', `<body><div class="mavatar-user-info"><span>Danielle</span><span class="mavatar-tier-label">Pro</span></div>
      <form><rich-textarea><div contenteditable="true"></div></rich-textarea><button class="send-button">s</button></form><button data-test-id="bard-mode-menu-button" aria-haspopup="menu">Auto</button></body>`, 'rich-textarea [contenteditable]', 'gemini', 'paid'],
  ];
  for (const [url, html, box, site, plan] of cases) {
    const p = await page(url, html, Object.assign({}, ON, { plans: {} }));
    await p.type(box, ANALYSIS);
    await wait(500);
    assert.equal(p.data.seen && p.data.seen[site] && p.data.seen[site].plan, plan, url);
    assert.equal(p.data.seen[site].from, 'account', url);
  }
});

test('the plan is read when the page shows it, before anything is typed (user report, 24 Dec)', { skip }, async () => {
  const html = `<body><form><div id="prompt-textarea" contenteditable="true"></div><button type="button" data-testid="send-button">send</button></form>
      <button aria-label="Select ChatGPT model" aria-haspopup="menu">6.2 Sol Light</button></body>`;
  const p = await page('https://chatgpt.com/', html, Object.assign({}, ON, { plans: {} }), (w) => {
    // The account block draws a moment after the page, as on the live site.
    setTimeout(() => {
      const nav = w.document.createElement('nav');
      nav.innerHTML = '<div><div>Dani</div>\n<div>Plus</div><button aria-label="Open profile menu" aria-haspopup="menu"></button></div>';
      w.document.body.prepend(nav);
    }, 1200);
  });
  await wait(7000);
  assert.equal(p.data.seen && p.data.seen.chatgpt && p.data.seen.chatgpt.plan, 'paid');
  assert.equal(p.data.seen.chatgpt.from, 'account');
});

test('with no account label, a paid-only option in the picker is kept as the plan before anything is typed', { skip }, async () => {
  const html = '<body><rich-textarea><div contenteditable="true"></div></rich-textarea><button class="send-button">s</button><button data-test-id="bard-mode-menu-button" aria-haspopup="menu">Neon</button></body>';
  const p = await page('https://gemini.google.com/app', html, Object.assign({}, ON, { plans: {} }));
  await wait(1500);
  assert.equal(p.data.seen && p.data.seen.gemini && p.data.seen.gemini.plan, 'paid');
  assert.equal(p.data.seen.gemini.from, 'picker');
});

test('the plan word by the account name wins over a plan chosen in settings (user request, 24 Dec)', { skip }, async () => {
  const html = `<body><nav><div><div>Dani</div>\n<div>Plus</div><button aria-label="Open profile menu" aria-haspopup="menu"></button></div></nav>
      <form><div id="prompt-textarea" contenteditable="true"></div><button type="button" data-testid="send-button">send</button></form>
      <button aria-label="Select ChatGPT model" aria-haspopup="menu">6.2 Sol Light</button></body>`;
  const p = await page('https://chatgpt.com/', html, Object.assign({}, ON, { plans: { chatgpt: 'free' } }));
  await p.type('#prompt-textarea', ANALYSIS);
  await wait(500);
  assert.equal(p.data.seen && p.data.seen.chatgpt && p.data.seen.chatgpt.plan, 'paid');
  assert.equal(p.data.seen.chatgpt.from, 'account');
  // Read as Plus, the badge names Plus options ("Luna" is Free's model).
  assert.ok(!/Luna/.test(p.badge().textContent), p.badge().textContent);
});

test('the settings page loads without errors and lists what the site menu showed', async () => {
  const { JSDOM } = require('jsdom');
  const fs = require('fs'), path = require('path');
  const root = path.join(__dirname, '..');
  const html = fs.readFileSync(path.join(root, 'options.html'), 'utf8').replace(/<script[^>]*src="[^"]*"[^>]*><\/script>/g, '');
  const dom = new JSDOM(html, { runScripts: 'outside-only', url: 'https://example.test/' });
  const w = dom.window, errs = [];
  w.addEventListener('error', (e) => errs.push(e.message));
  const store = { settings: { consent: true, plans: {}, preference: 'balance' }, seen: { chatgpt: { plan: 'paid', planAt: Date.now() } }, locked: { gemini: { neon: Date.now() + 1e8 } } };
  w.chrome = {
    storage: { local: { get: async (k) => { const o = {}; [].concat(k || Object.keys(store)).forEach((x) => { if (x in store) o[x] = store[x]; }); return o; }, set: async (o) => Object.assign(store, o), remove: async () => {}, clear: async () => {} }, onChanged: { addListener() {} } },
    runtime: { getManifest: () => require('../manifest.json'), getURL: (x) => x, sendMessage: async () => ({}) }, i18n: { getUILanguage: () => 'en' },
  };
  for (const m of fs.readFileSync(path.join(root, 'options.html'), 'utf8').matchAll(/<script[^>]*src="([^"]+)"/g)) {
    try { w.eval(fs.readFileSync(path.join(root, m[1]), 'utf8')); } catch (e) { errs.push(m[1] + ': ' + e.message); }
  }
  await new Promise((r) => setTimeout(r, 300));
  assert.deepEqual(errs, []);
  const items = [...w.document.querySelectorAll('#dataList li')].map((l) => l.firstChild.textContent);
  assert.ok(items.some((t) => /ChatGPT/.test(t) && /Plus/.test(t)), JSON.stringify(items));
  assert.ok(items.some((t) => /Neon/.test(t)), JSON.stringify(items));
  assert.match(w.document.querySelector('#tools .found').textContent, /Plus.*(today|היום)/);
});

// 30-agent test (23 Dec): with "Switch automatically" on and savings chosen, a step down is switched too; under
// balance a step down stays a suggestion.
test('automatic switching steps down under savings only', { skip }, async () => {
  const SHORT = 'what is the capital of Australia?';
  const sav = await page('https://chatgpt.com/', NEW_GPT, { ...ON, preference: 'savings', autoSwitch: true }, (w) => newPicker(w, { model: '6.2 Sol', at: 3 }));
  await sav.type('#prompt-textarea', SHORT);
  await wait(2600);
  assert.equal(sav.d.querySelector('button[aria-label="Select ChatGPT model"]').textContent, '6.2 Sol Light');
  const bal = await page('https://chatgpt.com/', NEW_GPT, { ...ON, autoSwitch: true }, (w) => newPicker(w, { model: '6.2 Sol', at: 3 }));
  await bal.type('#prompt-textarea', SHORT);
  await wait(2600);
  assert.equal(bal.d.querySelector('button[aria-label="Select ChatGPT model"]').textContent, '6.2 Sol Extra High');
  assert.match(bal.badge().textContent, /6\.2 Sol Light/);
});

// Bug hunt (24 Dec): pausing AIdeal while an automatic switch waits stops it.
test('automatic switching: a pause during the wait cancels the switch', { skip }, async () => {
  const p = await page('https://chatgpt.com/c/1', GPT, { ...ON, autoSwitch: true }, gptSetup);
  await p.type('#prompt-textarea', ANALYSIS);
  await wait(300);
  await p.setSettings({ off: true });
  await wait(2600);
  assert.equal(p.d.querySelector('[data-testid=model-switcher-dropdown-button]').textContent, 'Instant');
});

// QA 25 (29 Dec, 20 simulated users).
test('a fast Enter, before the check ran, is still held for the automatic switch', { skip }, async () => {
  const p = await page('https://chatgpt.com/c/1', GPT, { ...ON, autoSwitch: true }, (w) => { gptSetup(w); w.__aidealTrustSynthetic = true; });
  const box = p.d.getElementById('prompt-textarea');
  box.focus();
  box.textContent = ANALYSIS;
  box.dispatchEvent(new p.w.Event('input', { bubbles: true }));
  await wait(100);
  const ev = userKey(p.w, box, 'Enter');
  assert.equal(ev.defaultPrevented, true, 'the Enter went out on the old model');
  await wait(1500);
  assert.equal(p.d.querySelector('[data-testid=model-switcher-dropdown-button]').textContent, 'High');
});

test('a language AIdeal does not read gets a note, no advice and no switch', { skip }, async () => {
  const p = await page('https://chatgpt.com/c/1', GPT, { ...ON, autoSwitch: true }, gptSetup);
  await p.type('#prompt-textarea', 'У меня болит грудь и немеет левая рука, что делать?');
  await wait(1800);
  assert.match(p.badge().textContent, /only English and Hebrew/);
  assert.equal(p.button('Switch'), undefined);
  assert.equal(p.d.querySelector('[data-testid=model-switcher-dropdown-button]').textContent, 'Instant');
});

test('Claude: the quota menu asks whether one model or all ran out, and "Where to pick it" names the model', { skip }, async () => {
  const html = '<body><div class="ProseMirror" contenteditable="true"></div><button aria-label="Send message">s</button><button data-testid="model-selector-dropdown" aria-haspopup="menu">Claude Haiku</button></body>';
  const p = await page('https://claude.ai/chat/1', html, ON);
  await p.type('.ProseMirror', ANALYSIS);
  p.button('⋯').click();
  await wait(30);
  const items = [...p.shadow().getElementById('menu').querySelectorAll('button')].map((b) => b.textContent);
  assert.ok(items.some((t) => /^Only .*Haiku.* ran out$/.test(t)), items.join(' | '));
  assert.ok(items.includes('All models ran out'), items.join(' | '));
  p.shadow().getElementById('menu').querySelector('button').dispatchEvent(new p.w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  p.button('Where to switch').click();
  await wait(50);
  assert.match(p.badge().textContent, /^Pick .+ in the highlighted menu/);
});
