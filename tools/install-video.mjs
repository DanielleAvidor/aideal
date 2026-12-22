// Renders store/src/install-video.html into an MP4 (720x1280, 24 fps, 25 s) for sharing on phones.
// One-time setup, not part of npm ci: npm i --no-save @sparticuz/chromium puppeteer-core; needs ffmpeg.
// Run: node tools/install-video.mjs [out.mp4] [--stills 3,5,10]
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
const chromium = (await import('@sparticuz/chromium')).default;
const puppeteer = (await import('puppeteer-core')).default;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const stills = args.includes('--stills') ? args[args.indexOf('--stills') + 1].split(',').map(Number) : null;
const out = path.resolve(args.find((a) => a.endsWith('.mp4')) || path.join(root, 'store', 'install-video.mp4'));
const FPS = 24, SECONDS = 25;
const dir = fs.mkdtempSync('/tmp/aideal-frames-');
const browser = await puppeteer.launch({ args: [...chromium.args, '--allow-file-access-from-files'], executablePath: await chromium.executablePath(), headless: true });
const p = await browser.newPage();
await p.setViewport({ width: 720, height: 1280, deviceScaleFactor: 1 });
await p.goto(pathToFileURL(path.join(root, 'store/src/install-video.html')).href, { waitUntil: 'load' });
const times = stills || Array.from({ length: FPS * SECONDS }, (_, i) => i / FPS);
for (let i = 0; i < times.length; i++) {
  await p.evaluate((t) => window.draw(t), times[i]);
  await p.screenshot({ path: path.join(dir, `f${String(i).padStart(4, '0')}.png`) });
}
await browser.close();
if (stills) { console.log(dir); process.exit(0); }
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, 'f%04d.png'),
  '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'medium', '-movflags', '+faststart', out]);
fs.rmSync(dir, { recursive: true, force: true });
console.log(out);
