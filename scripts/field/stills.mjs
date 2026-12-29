// Draws the still picture of each form (public/field/<form>.webp) with the same engine the site runs, so what
// shows without JavaScript or WebGL matches. Build with STILLS=1 npm run build, serve it, then: node scripts/field/stills.mjs http://localhost:8788
import { chromium } from 'playwright';
import { writeFile, readdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
const base = process.argv[2] ?? 'http://localhost:8788';
const out = new URL('../../public/field/', import.meta.url).pathname;
const browser = await chromium.launch({ ...(process.env.CHROME_PATH && { executablePath: process.env.CHROME_PATH }), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
await page.goto(`${base}/field-stills`, { waitUntil: 'networkidle' });
for (const form of ['denver', 'bridges', 'dorkgraphs', 'congress']) {
  const url = await page.evaluate((f) => window.drawStill(f), form);
  await writeFile(`${out}${form}.png`, Buffer.from(url.split(',')[1], 'base64'));
  execFileSync('python3', ['-c', `from PIL import Image; Image.open('${out}${form}.png').save('${out}${form}.webp', quality=50, alpha_quality=60, method=6)`]);
  execFileSync('rm', [`${out}${form}.png`]);
  console.log(`field: ${form}.webp`);
}
await browser.close();
