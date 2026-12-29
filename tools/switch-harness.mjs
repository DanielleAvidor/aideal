// Runs switching scenarios on the packed extension (dist/aideal-v1.zip) in a real Chrome, on pages served at the real
// sites' addresses whose model pickers behave like the live ones (ChatGPT's newer picker with a model list and a level
// slider, Gemini's mode menu, Claude's model menu). No network, no sign-in, nothing is ever sent.
// Usage: node tools/switch-harness.mjs scenarios.json [out.json]
// A scenario: { "id", "site": "chatgpt"|"gemini"|"claude", "plan": "free"|"plus"|"paid"|"pro"|null (null: not chosen,
//   the account label shows accountPlan), "accountPlan": "Plus"|"Pro"|"Max plan"|..., "preference": "best"|"balance"|"savings",
//   "autoSwitch": true|false, "start": ChatGPT {"model":"6.2 Sol","at":0} | Gemini "Auto" | Claude "Sonnet 5.6",
//   "message": "...", "pressSwitch": true|false,
//   "typeDuring": "...", "pasteDuring": "...", "typeDelay": 40 }  (typed or pasted as soon as the site's menu opens for the
//   switch; the result's textOk says whether the box ends with exactly message + typeDuring + pasteDuring)
// The ChatGPT and Gemini menus move focus like the live ones: into the menu when it opens, back to the picker button
// when it closes (Radix and Angular Material do this), so typing during a switch meets the same focus moves.
// Output per scenario: the badge text, the picker label before and after, whether the picker was clicked, errors.
import puppeteer from 'puppeteer';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const [, , inFile, outFile] = process.argv;
const scenarios = JSON.parse(fs.readFileSync(inFile, 'utf8'));
const zip = path.join(root, 'dist', 'aideal-v1.zip');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aideal-sw-'));
execFileSync('python3', ['-I', '-c', 'import sys,zipfile; zipfile.ZipFile(sys.argv[1]).extractall(sys.argv[2])', zip, dir]);

// Page scripts that make each fixture's picker behave like the site's (run in the page, not in the extension).
// Free and Go: GPT-5.6 Luna with Instant and Think. Plus: 6.2 Sol and 6.3 Astra with Light to Extra High. Pro adds a
// Pro step on 6.3 Astra.
const CHATGPT_JS = (start, plan) => `(() => {
  const PLAN = ${JSON.stringify(plan)};
  const LV = { free: ['Instant', 'Think'], std: ['Light', 'Medium', 'High', 'Extra High'], astraPro: ['Light', 'Medium', 'High', 'Extra High', 'Pro'] };
  const st = { model: PLAN === 'free' ? '5.6 Luna' : ${JSON.stringify(start.model || '6.2 Sol')}, at: ${Number(start.at || 0)} };
  const steps = () => (PLAN === 'free' ? LV.free : (PLAN === 'pro' && st.model === '6.3 Astra') ? LV.astraPro : LV.std).map((l) => [st.model, l]);
  st.at = Math.min(st.at, steps().length - 1);
  const label = () => steps()[st.at].join(' ');
  const picker = document.querySelector('button[aria-label="Select ChatGPT model"]');
  picker.textContent = label();
  window.__pickerClicks = 0;
  const close = () => { const m = document.getElementById('pk'); if (m) { m.remove(); picker.textContent = label(); picker.setAttribute('aria-expanded', 'false'); setTimeout(() => picker.focus(), 0); } };
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  picker.addEventListener('pointerdown', () => {
    window.__pickerClicks++;
    if (document.getElementById('pk')) return close();
    picker.setAttribute('aria-expanded', 'true');
    const m = document.createElement('div');
    m.id = 'pk'; m.setAttribute('role', 'menu');
    const draw = () => {
      const [mo, lv] = steps()[st.at];
      m.innerHTML = '<div role="menuitem"><div>' + mo + '</div><div>' + lv + '</div></div><div role="status">' + lv + ', ' + (st.at + 1) + ' of ' + steps().length + '.</div>'
        + '<div role="slider" tabindex="0" aria-label="Power" aria-valuemin="0" aria-valuemax="' + (steps().length - 1) + '" aria-valuenow="' + st.at + '"></div>';
      m.querySelector('[role=menuitem]').addEventListener('click', () => {
        const list = document.createElement('div');
        list.innerHTML = (PLAN === 'free' ? ['GPT-5.6 Luna'] : ['GPT-6.3 Astra', 'GPT-6.2 Sol', 'GPT-6.1 Terra']).map((x) => '<div role="menuitemradio">' + x + '</div>').join('');
        list.querySelectorAll('[role=menuitemradio]').forEach((r) => r.addEventListener('click', () => {
          st.model = r.textContent.replace(/^GPT-/, '');
          st.at = Math.min(st.at, steps().length - 1); draw();
        }));
        m.append(list);
      });
      m.querySelector('[role=slider]').addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') st.at = Math.min(st.at + 1, steps().length - 1);
        if (e.key === 'ArrowLeft') st.at = Math.max(st.at - 1, 0);
        if (e.key === 'Home') st.at = 0;
        if (e.key === 'End') st.at = steps().length - 1;
        draw(); m.querySelector('[role=slider]').focus();
      });
    };
    draw();
    m.tabIndex = -1;
    document.body.append(m);
    setTimeout(() => m.focus(), 0);
  });
})();`;
const GEMINI_JS = (start, rows) => `(() => {
  const picker = document.querySelector('[data-test-id=bard-mode-menu-button]');
  picker.textContent = ${JSON.stringify(start || 'Auto')};
  window.__pickerClicks = 0;
  picker.addEventListener('pointerdown', () => {
    window.__pickerClicks++;
    if (document.getElementById('gm')) { document.getElementById('gm').remove(); setTimeout(() => picker.focus(), 0); return; }
    const m = document.createElement('div');
    m.id = 'gm'; m.setAttribute('role', 'menu');
    m.innerHTML = ${JSON.stringify(rows)}.map(([n, d, locked]) => '<div role="menuitemradio"' + (locked ? ' aria-disabled="true"' : '') + '><div>' + n + '</div><div>' + d + '</div>' + (locked ? '<div>Upgrade</div>' : '') + '</div>').join('');
    m.querySelectorAll('[role=menuitemradio]').forEach((i) => i.addEventListener('click', () => { if (i.getAttribute('aria-disabled')) return; picker.textContent = i.firstChild.textContent; m.remove(); setTimeout(() => picker.focus(), 0); }));
    m.tabIndex = -1;
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && m.isConnected) { m.remove(); setTimeout(() => picker.focus(), 0); } });
    document.body.append(m);
    setTimeout(() => m.focus(), 0);
  });
})();`;
const CLAUDE_JS = (start) => `(() => {
  const picker = document.querySelector('[data-testid=model-selector-dropdown]');
  picker.textContent = ${JSON.stringify(start || 'Sonnet 5.6')};
  window.__pickerClicks = 0;
  picker.addEventListener('pointerdown', () => { window.__pickerClicks++; });
  picker.addEventListener('click', () => { window.__pickerClicks++; });
})();`;
const GEMINI_ROWS = { free: [['Auto', 'Picks for you'], ['Helium', 'Faster', true], ['Neon', 'Deeper', true]], plus: [['Auto', 'Picks for you'], ['Helium', 'Faster'], ['Neon', 'Deeper', true]],
  paid: [['Auto', 'Picks for you'], ['Helium', 'Faster'], ['Neon', 'Deeper']], pro: [['Auto', 'Picks for you'], ['Helium', 'Faster'], ['Neon', 'Deeper'], ['Carbon', 'Deepest']] };
const ACCOUNT = { chatgpt: (p) => `<nav><div><div>Dani</div>\n<div>${p}</div><button aria-label="Open profile menu" aria-haspopup="menu"></button></div></nav>`,
  claude: (p) => `<nav><button data-testid="user-menu-button" aria-haspopup="menu"><span>Dani</span> <span>${p}</span></button></nav>`,
  gemini: (p) => `<div class="mavatar-user-info"><span>Dani</span><span class="mavatar-tier-label">${p}</span></div>` };
function fixture(s) {
  const acc = s.plan == null && s.accountPlan ? ACCOUNT[s.site](s.accountPlan) : '';
  if (s.site === 'chatgpt') return { url: 'https://chatgpt.com/', box: '#prompt-textarea', picker: 'button[aria-label="Select ChatGPT model"]', js: CHATGPT_JS(s.start || {}, s.plan || ({ Free: 'free', Go: 'free', Pro: 'pro', Business: 'pro' }[s.accountPlan] || 'paid')),
    html: `<html><body>${acc}<main><form><div id="prompt-textarea" contenteditable="true"></div><button type="button" data-testid="send-button">send</button></form><button aria-label="Select ChatGPT model" aria-haspopup="menu"></button></main></body></html>` };
  if (s.site === 'gemini') {
    const gp = s.plan || ({ Plus: 'plus', Pro: 'paid', Ultra: 'pro' }[s.accountPlan] || 'free');
    return { url: 'https://gemini.google.com/app', box: 'rich-textarea [contenteditable]', picker: '[data-test-id=bard-mode-menu-button]', js: GEMINI_JS(s.start, GEMINI_ROWS[gp] || GEMINI_ROWS.paid),
      html: `<html><body>${acc}<main><form><rich-textarea><div contenteditable="true" role="textbox"></div></rich-textarea><button class="send-button" aria-label="Send message">s</button></form><button data-test-id="bard-mode-menu-button" aria-haspopup="menu"></button></main></body></html>` };
  }
  return { url: 'https://claude.ai/new', box: '.ProseMirror', picker: '[data-testid=model-selector-dropdown]', js: CLAUDE_JS(s.start),
    html: `<html><body>${acc}<main><fieldset><div class="ProseMirror" contenteditable="true"></div><button aria-label="Send message">s</button><button data-testid="model-selector-dropdown" aria-haspopup="menu"></button></fieldset></main></body></html>` };
}

// Text and buttons inside the badge's closed shadow root, read over the DevTools protocol.
async function badge(page) {
  const s = await page.createCDPSession();
  const { root: doc } = await s.send('DOM.getDocument', { depth: -1, pierce: true });
  const out = { text: '', buttons: [] };
  const walk = (n, inBadge) => {
    if (n.shadowRoots) for (const r of n.shadowRoots) if (r.shadowRootType === 'closed') walk(r, true);
    if (inBadge && n.nodeType === 3 && n.parentId) out.text += n.nodeValue;
    if (inBadge && n.nodeName === 'BUTTON') out.buttons.push(n);
    if (inBadge && n.nodeName === 'STYLE') return;
    for (const c of n.children || []) walk(c, inBadge);
  };
  walk(doc, false);
  const btns = [];
  for (const b of out.buttons) {
    let label = '';
    const t = (n) => { if (n.nodeType === 3) label += n.nodeValue; for (const c of n.children || []) t(c); };
    t(b);
    let box = null;
    try { box = (await s.send('DOM.getBoxModel', { nodeId: b.nodeId })).model; } catch (e) { /* hidden */ }
    btns.push({ label: label.trim(), box });
  }
  await s.detach();
  return { text: out.text.replace(/\s+/g, ' ').trim(), buttons: btns };
}

const browser = await puppeteer.launch({ headless: true, args: [`--disable-extensions-except=${dir}`, `--load-extension=${dir}`, '--no-sandbox', '--lang=en-US'] });
const results = [];
try {
  const sw = await browser.waitForTarget((t) => t.type() === 'service_worker' && t.url().startsWith('chrome-extension://'), { timeout: 15000 });
  const id = new URL(sw.url()).host;
  const opt = await browser.newPage();
  await opt.goto(`chrome-extension://${id}/options.html`);
  for (const s of scenarios) {
    const r = { id: s.id, site: s.site, errors: [] };
    try {
      // Consent and plan through storage; automatic switching and the preference through the settings page itself,
      // as a person would: tick or untick "Switch automatically" and pick the preference.
      await opt.evaluate(async (s) => {
        await chrome.storage.local.clear();
        await chrome.storage.local.set({ settings: { consent: true, off: false, preference: 'balance', autoSwitch: false, nano: false, plans: s.plan ? { [s.site]: s.plan } : {} } });
      }, s);
      await opt.reload({ waitUntil: 'load' });
      await new Promise((x) => setTimeout(x, 400));
      if (s.autoSwitch) await opt.click('#autoOn');
      await opt.click(`input[name=pref][value=${s.preference || 'balance'}]`);
      await new Promise((x) => setTimeout(x, 400));
      r.toggle = await opt.evaluate(async () => ({ shown: document.getElementById('autoOn').checked, saved: !!((await chrome.storage.local.get('settings')).settings || {}).autoSwitch }));
      // The click on the settings page can land before the page has drawn its controls (seen when several Chromes run
      // at once): then the settings are written directly, and the result says so.
      if (r.toggle.saved !== !!s.autoSwitch) {
        r.toggleRetried = true;
        await opt.evaluate(async (s) => { const cur = (await chrome.storage.local.get('settings')).settings || {}; await chrome.storage.local.set({ settings: Object.assign({}, cur, { autoSwitch: !!s.autoSwitch, preference: s.preference || 'balance' }) }); }, s);
        r.toggle = await opt.evaluate(async () => ({ shown: document.getElementById('autoOn').checked, saved: !!((await chrome.storage.local.get('settings')).settings || {}).autoSwitch }));
      }
      const f = fixture(s);
      const page = await browser.newPage();
      if (s.viewport) await page.setViewport(s.viewport);
      page.on('pageerror', (e) => r.errors.push(e.message));
      page.on('console', (m) => { if (m.type() === 'error') r.errors.push(m.text()); });
      await page.setRequestInterception(true);
      page.on('request', (req) => (req.isNavigationRequest() ? req.respond({ status: 200, contentType: 'text/html', body: f.html }) : req.respond({ status: 204, body: '' })));
      await page.goto(f.url, { waitUntil: 'load' });
      await page.evaluate(f.js);
      await new Promise((x) => setTimeout(x, 1200));
      r.before = await page.$eval(f.picker, (e) => e.textContent.trim());
      await page.click(f.box);
      // A new line is Shift+Enter, as people type one: a bare Enter sends on these sites.
      const lines = s.message.split('\n');
      for (let k = 0; k < lines.length; k++) {
        if (k) { await page.keyboard.down('Shift'); await page.keyboard.press('Enter'); await page.keyboard.up('Shift'); }
        await page.keyboard.type(lines[k], { delay: 1 });
      }
      if (s.trace) {
        r.trace = [];
        for (let k = 0; k < 24; k++) {
          const b0 = await badge(page);
          r.trace.push([k * 250, b0.text.slice(0, 50), await page.evaluate((sel) => { const a = document.activeElement; return (a ? a.tagName + (a.id ? '#' + a.id : '') + (a.getAttribute('role') ? '[' + a.getAttribute('role') + ']' : '') : '-') + ' | ' + document.querySelector(sel).textContent.trim(); }, f.picker)]);
          await new Promise((x) => setTimeout(x, 250));
        }
      }
      if (s.typeDuring || s.pasteDuring) {
        // Wait for the site's menu to open (the switch has started), then keep typing or paste.
        const menuSel = s.site === 'gemini' ? '#gm' : '#pk';
        r.menuSeen = await page.waitForSelector(menuSel, { timeout: 6000 }).then(() => true, () => false);
        if (s.typeDuring) await page.keyboard.type(s.typeDuring, { delay: s.typeDelay || 40 });
        if (s.pasteDuring) {
          await page.evaluate((t) => { window.__clip = t; }, s.pasteDuring);
          await page.evaluate(() => document.addEventListener('copy', (e) => { e.clipboardData.setData('text/plain', window.__clip); e.preventDefault(); }, { once: true, capture: true }));
          await page.evaluate(() => document.execCommand('copy'));
          await page.keyboard.down('Control'); await page.keyboard.press('KeyV', { commands: ['Paste'] }); await page.keyboard.up('Control');
        }
      }
      await new Promise((x) => setTimeout(x, s.waitAfter || (s.autoSwitch ? 4000 : 1500)));
      let b = await badge(page);
      r.badge = b.text;
      if (s.pressSwitch) {
        const btn = b.buttons.find((x) => /^(Switch|להחליף|Where to pick it|איפה בוחרים)/i.test(x.label) && x.box);
        if (btn) {
          const q = btn.box.content; await page.mouse.click((q[0] + q[2]) / 2, (q[1] + q[5]) / 2);
          await new Promise((x) => setTimeout(x, 3000));
          r.pressed = btn.label;
          b = await badge(page); r.badgeAfter = b.text;
        } else r.pressed = null;
      }
      // Where the badge sits (its host element), to check that nothing runs off a narrow window.
      r.badgeBox = await page.evaluate(() => { const h = [...document.documentElement.children].find((e) => e.style && e.style.zIndex === '2147483647'); if (!h) return null; const b = h.getBoundingClientRect(); return { left: Math.round(b.left), right: Math.round(b.right), top: Math.round(b.top), height: Math.round(b.height), vw: innerWidth }; });
      r.after = await page.$eval(f.picker, (e) => e.textContent.trim());
      r.pickerClicks = await page.evaluate(() => window.__pickerClicks || 0);
      r.boxText = await page.$eval(f.box, (e) => e.innerText.replace(/\n+/g, ' '));
      if (s.typeDuring || s.pasteDuring) r.textOk = r.boxText.replace(/\s+/g, ' ').trim() === (s.message.replace(/\n/g, ' ') + (s.typeDuring || '') + (s.pasteDuring || '')).replace(/\s+/g, ' ').trim();
      r.seen = await opt.evaluate(async (site) => ((await chrome.storage.local.get('seen')).seen || {})[site] || null, s.site);
      await page.close();
    } catch (e) { r.errors.push('harness: ' + e.message); }
    results.push(r);
    console.log(JSON.stringify(r));
  }
} finally {
  await browser.close();
  fs.rmSync(dir, { recursive: true, force: true });
}
if (outFile) fs.writeFileSync(outFile, JSON.stringify(results, null, 1));
