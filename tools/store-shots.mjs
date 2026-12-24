// Renders the icons (icons/src/*.svg) and the Chrome Web Store images (store/src/*.html) with headless Chromium.
// The store pages load the extension's real strings.js and badge.js, so the badge in the images is the shipped one.
// One-time setup, not part of npm ci: npm i --no-save @sparticuz/chromium puppeteer-core
// Run: node tools/store-shots.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
// Uses @sparticuz/chromium when installed; otherwise the Chrome that puppeteer (a dev dependency) downloads.
let chromium = null;
try { chromium = (await import('@sparticuz/chromium')).default; } catch (e) { /* not installed */ }
const puppeteer = (await import(chromium ? 'puppeteer-core' : 'puppeteer')).default;

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const at = (...p) => path.join(root, ...p);

// The settings page with a stand-in for chrome.* so it can render outside the extension.
const stub = fs.readFileSync(at('store/src/options-stub.html'), 'utf8');
let opts = fs.readFileSync(at('options.html'), 'utf8')
  .replace('<link rel="icon" href="icons/icon32.png">', stub)
  .replaceAll('src="icons/', 'src="../../icons/').replaceAll('src="src/', 'src="../../src/');
fs.writeFileSync(at('store/src/options-harness.html'), opts);

const browser = chromium
  ? await puppeteer.launch({ args: [...chromium.args, '--allow-file-access-from-files'], executablePath: await chromium.executablePath(), headless: true })
  : await puppeteer.launch({ args: ['--no-sandbox', '--allow-file-access-from-files'], headless: true });
async function shot(file, query, out, w, h, { transparent = false, lang = 'en' } = {}) {
  const p = await browser.newPage();
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
  await p.evaluateOnNewDocument((l) => { Object.defineProperty(Navigator.prototype, 'language', { get: () => l }); }, lang);
  await p.goto(pathToFileURL(at(file)).href + query, { waitUntil: 'load' });
  await new Promise((r) => setTimeout(r, 500));
  await p.screenshot({ path: at(out), omitBackground: transparent });
  await p.close();
  console.log(out);
}
await shot('icons/src/icon16.svg', '', 'icons/icon16.png', 16, 16, { transparent: true });
for (const s of [32, 48, 128]) await shot('icons/src/icon.svg', '', `icons/icon${s}.png`, s, s, { transparent: true });
for (const lang of ['en', 'he']) {
  for (const s of [1, 2, 3, 4]) await shot('store/src/store.html', `?s=${s}&lang=${lang}`, `store/screenshots/screenshot-${s}-${lang}.png`, 1280, 800, { lang });
  await shot('store/src/store.html', `?s=tile&lang=${lang}`, `store/screenshots/promo-tile-${lang}.png`, 440, 280, { lang });
}
await browser.close();
fs.unlinkSync(at('store/src/options-harness.html'));
