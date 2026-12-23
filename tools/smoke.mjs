// Loads the packed extension (dist/aideal-v1.zip, as uploaded) in a real Chrome and fails on any error:
// the service worker, the settings page, and the content scripts on ChatGPT-, Claude- and Gemini-like pages served
// at the real addresses (no network, no sign-in). Run after `npm run build`: `npm run smoke`.
// Added 23 Dec 2026 after an apostrophe in a quoted string broke the settings page of 1.0.12 and no test caught it.
import puppeteer from 'puppeteer';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const zip = path.join(root, 'dist', 'aideal-v1.zip');
if (!fs.existsSync(zip)) { console.error('dist/aideal-v1.zip is missing: run npm run build first'); process.exit(1); }
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aideal-smoke-'));
execFileSync('python3', ['-I', '-c', 'import sys,zipfile; zipfile.ZipFile(sys.argv[1]).extractall(sys.argv[2])', zip, dir]);
const version = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8')).version;

const PAGES = {
  'https://chatgpt.com/': `<html><body><main><form><div id="prompt-textarea" contenteditable="true"></div>
    <button type="button" data-testid="send-button">send</button></form>
    <button data-testid="model-switcher-dropdown-button" aria-label="Select ChatGPT model" aria-haspopup="menu">Instant</button></main></body></html>`,
  'https://claude.ai/new': `<html><body><main><fieldset><div contenteditable="true" class="ProseMirror" aria-label="Write your prompt to Claude"></div>
    <button data-testid="model-selector-dropdown" aria-haspopup="menu">Sonnet 5.6</button>
    <button aria-label="Send message">send</button></fieldset></main></body></html>`,
  'https://gemini.google.com/app': `<html><body><main><rich-textarea><div class="ql-editor" contenteditable="true" role="textbox"></div></rich-textarea>
    <button class="input-area-switch" aria-haspopup="menu">Helium</button>
    <button aria-label="Send message">send</button></main></body></html>`,
};
const MESSAGE = 'Compare two pricing strategies for our SaaS product and recommend one, considering churn and cash flow.';

const errors = [];
const note = (where, msg) => errors.push(`${where}: ${msg}`);
const browser = await puppeteer.launch({
  headless: true,
  args: [`--disable-extensions-except=${dir}`, `--load-extension=${dir}`, '--no-sandbox'],
});
try {
  const sw = await browser.waitForTarget((t) => t.type() === 'service_worker' && t.url().startsWith('chrome-extension://'), { timeout: 15000 });
  const id = new URL(sw.url()).host;
  const worker = await sw.worker();
  worker.on('console', (m) => { if (m.type() === 'error') note('service worker', m.text()); });
  worker.on('error', (e) => note('service worker', e.message));

  const watch = (page, where) => {
    page.on('pageerror', (e) => note(where, e.message));
    page.on('console', (m) => { if (m.type() === 'error') note(where, m.text()); });
  };
  // The settings page: it must load, and turning AIdeal on must work.
  const opt = await browser.newPage();
  watch(opt, 'settings page');
  await opt.goto(`chrome-extension://${id}/options.html`, { waitUntil: 'load' });
  await opt.waitForSelector('#consentBtn', { timeout: 5000 });
  const shown = await opt.$eval('#ver', (e) => e.textContent).catch(() => '');
  if (shown !== version) note('settings page', `version shows "${shown}", expected ${version}`);
  const text = await opt.$eval('#consentText', (e) => e.textContent).catch(() => '');
  if (!text) note('settings page', 'the consent text is empty: the page script did not run');
  if (await opt.$eval('#consentBtn', (e) => !e.hidden)) await opt.click('#consentBtn');
  await new Promise((r) => setTimeout(r, 500));

  // Each site, served at its real address from a fixture.
  for (const [url, html] of Object.entries(PAGES)) {
    const page = await browser.newPage();
    const where = new URL(url).host;
    watch(page, where);
    await page.setRequestInterception(true);
    page.on('request', (req) => {
      if (req.isNavigationRequest() && req.url().startsWith(new URL(url).origin)) req.respond({ status: 200, contentType: 'text/html', body: html });
      else req.respond({ status: 204, body: '' });
    });
    await page.goto(url, { waitUntil: 'load' });
    await new Promise((r) => setTimeout(r, 1500));
    const box = await page.$('[contenteditable="true"]');
    await box.click();
    await page.keyboard.type(MESSAGE, { delay: 2 });
    await new Promise((r) => setTimeout(r, 2000));
    // The badge's host element sits in the page; its insides are in a closed shadow root.
    // The badge's host: a fixed div at the top z-index, with a closed shadow root. Present = the content scripts ran.
    const badge = await page.evaluate(() => {
      const h = [...document.querySelectorAll('div')].find((e) => e.style.zIndex === '2147483647' && e.style.position === 'fixed');
      return h ? (h.style.top === '-1000px' ? 'hidden' : 'shown') : 'missing';
    });
    if (badge === 'missing') note(where, 'the content scripts did not start (no badge element)');
    console.log(`${where}: page loaded, message typed, badge ${badge}`);
    await page.close();
  }
  await opt.close();
} finally {
  await browser.close();
  fs.rmSync(dir, { recursive: true, force: true });
}
if (errors.length) { console.error(`AIdeal ${version}: ${errors.length} error(s)\n` + errors.map((e) => '  ' + e).join('\n')); process.exit(1); }
console.log(`AIdeal ${version}: loaded in Chrome with no errors (service worker, settings page, ChatGPT, Claude, Gemini)`);
