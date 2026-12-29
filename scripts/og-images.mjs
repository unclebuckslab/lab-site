// Draws the link-preview images (Open Graph, 1200×630) into public/og/: the lab's own, and one per project on the
// site, in that project's color with its dot form where it has one. Rendered in Chromium by Playwright.
// Run by hand after a project's name changes or a form is redrawn: npm run og  (set CHROME_PATH if needed)
// The PNGs are committed, so the Cloudflare build needs no browser.
import { chromium } from 'playwright';
import { mkdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import yaml from 'js-yaml';
import { execSync } from 'node:child_process';

execSync('npm run sync && npm run tokens', { stdio: 'inherit' });
const root = resolve(import.meta.dirname, '..');
const data = async (p, type) => `data:${type};base64,${(await readFile(resolve(root, p))).toString('base64')}`;
const mona = await data('node_modules/@fontsource-variable/mona-sans/files/mona-sans-latin-standard-normal.woff2', 'font/woff2');
const tokens = await readFile(resolve(root, 'src/styles/tokens.css'), 'utf8');
const registry = yaml.load(await readFile(resolve(root, 'src/data/projects.yaml'), 'utf8'));
const logo = (await readFile(resolve(root, 'public/favicon.svg'), 'utf8'));

// Project id: its color, its form (public/field) and the name as it breaks on the card.
const LOOK = {
  'denver-sales': { tone: 'denver', form: 'denver', left: 330, name: 'Denver<br>Neighborhood<br>Sales' },
  'bridge-society': { tone: 'bridges', form: 'bridges', left: 420, name: 'Bridge<br>Appreciation<br>Society' },
  dorkgraphs: { tone: 'dork', form: 'dorkgraphs', left: 250, name: 'DorkGraphs' },
  'ai-money-report': { tone: 'money', name: 'AI Money<br>Report', big: 'Who wins, and who pays?' },
  'annual-outings': { tone: 'outings', name: 'Annual<br>Outings' },
  'congress-cards': { tone: 'congress', form: 'congress', left: 250, name: 'Congress<br>Cards' },
};
const page = ({ tone, form, left, name, big, brand }) => `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: 'Mona Sans Variable'; src: url(${mona}) format('woff2'); font-weight: 200 900; font-stretch: 75% 125%; }
${tokens}
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; overflow: hidden; position: relative; background: var(--color-p-${tone}); color: var(--color-text); font-family: var(--font-sans); }
img { position: absolute; height: 640px; bottom: -20px; left: ${left}px; }
h1 { position: absolute; left: 46px; top: 44px; font-weight: 700; font-stretch: 112%; line-height: .88; letter-spacing: -.052em; font-size: ${brand ? 158 : 108}px; }
.big { position: absolute; left: 48px; bottom: 118px; font-weight: 800; font-stretch: 118%; font-size: 82px; letter-spacing: -.06em; white-space: nowrap; }
.foot { position: absolute; left: 50px; bottom: 42px; display: flex; align-items: center; gap: 16px; font-weight: 650; font-size: 30px; letter-spacing: -.02em; }
.foot svg { width: 52px; height: 52px; }
</style>${form ? `<img src="${stills[form]}">` : ''}<h1>${name}</h1>${big ? `<p class="big">${big}</p>` : ''}<p class="foot">${logo}${brand ? 'unclebuckslab.com' : 'Uncle Buck&rsquo;s Laboratory'}</p>`;

const stills = {};
for (const f of ['denver', 'bridges', 'dorkgraphs', 'congress']) stills[f] = await data(`public/field/${f}.webp`, 'image/webp');
const cards = [{ file: 'default', html: page({ tone: 'denver', form: 'denver', left: 330, brand: true, name: 'Uncle Buck&rsquo;s<br>Laboratory' }) }];
for (const p of registry.projects) if (p.show_on_site === true && !LOOK[p.id]) throw new Error(`og: ${p.id} needs a look in scripts/og-images.mjs`);
for (const [file, look] of Object.entries(LOOK)) cards.push({ file, html: page(look) });
await mkdir(resolve(root, 'public/og'), { recursive: true });
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const tab = await (await browser.newContext({ viewport: { width: 1200, height: 630 } })).newPage();
for (const c of cards) {
  await tab.setContent(c.html, { waitUntil: 'load' });
  if (!(await tab.evaluate(async () => { await Promise.all([...document.fonts].map((f) => f.load())); await document.fonts.ready; return [...document.fonts].every((f) => f.status === 'loaded'); }))) throw new Error('og: the font did not load');
  await tab.screenshot({ path: resolve(root, `public/og/${c.file}.png`) });
  console.log(`og: public/og/${c.file}.png`);
}
await browser.close();
