// Accessibility check on the built site: axe (WCAG 2.2 A and AA rules) on every page, in light and dark,
// on desktop and phone widths, plus the house 44px tap-target rule (axe only checks 24px).
// Run after `npm run build`. Set CHROME_PATH to use an installed Chrome instead of Playwright's.
import { createServer } from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';

const DIST = new URL('../dist/', import.meta.url).pathname;
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.txt': 'text/plain' };

const server = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  // The Denver tool comes from its own repo through the Worker; here its frame gets a stand-in.
  if (p.startsWith('/denver/tool/')) { res.writeHead(200, { 'content-type': 'text/html' }); res.end('<!doctype html><html lang="en"><title>Denver tool</title><main><h1>Denver tool</h1></main></html>'); return; }
  if (p.endsWith('/')) p += 'index.html';
  if (!extname(p)) p += '.html';
  try {
    const body = await readFile(join(DIST, p));
    res.writeHead(200, { 'content-type': TYPES[extname(p)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404); res.end('not found');
  }
}).listen(0);
const base = `http://localhost:${server.address().port}`;

async function* pages(dir, prefix = '') {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (e.isDirectory()) { if (!e.name.startsWith('_')) yield* pages(join(dir, e.name), `${prefix}/${e.name}`); }
    else if (e.name.endsWith('.html') && e.name !== '404.html') yield e.name === 'index.html' ? `${prefix}/` : `${prefix}/${e.name.replace(/\.html$/, '')}`;
  }
}

// Interactive things that must be at least 44px tall: nav items, buttons, inputs, menus and standalone links.
// Links inside running text are exempt (WCAG's inline exception).
const TAP_SELECTOR = 'button, input, select, textarea, summary, nav a, footer a, .button, .skip:focus';

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const problems = [];
for await (const path of pages(DIST)) {
  for (const colorScheme of ['light', 'dark']) {
    for (const [device, viewport] of [['desktop', { width: 1280, height: 900 }], ['phone', { width: 390, height: 844 }]]) {
      const context = await browser.newContext({ viewport, colorScheme });
      const page = await context.newPage();
      await page.goto(base + path, { waitUntil: 'networkidle' });
      // Slideshows and folded sections hide most of a page: open everything, so every chart and note is checked.
      await page.evaluate(() => {
        document.querySelectorAll('[data-live]').forEach((el) => el.removeAttribute('data-live'));
        document.querySelectorAll('main details').forEach((el) => { el.open = true; });
      });
      const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      for (const v of result.violations) {
        problems.push(`${path} [${colorScheme}, ${device}] ${v.id}: ${v.help} (${v.nodes.length}) e.g. ${v.nodes[0]?.target.join(' ')}`);
      }
      const small = await page.$$eval(TAP_SELECTOR, (els) =>
        els
          .filter((el) => el.offsetParent !== null && !el.closest('.menu-list:not([open] .menu-list)'))
          .map((el) => ({ h: el.getBoundingClientRect().height, label: (el.textContent || el.getAttribute('aria-label') || el.tagName).trim().slice(0, 30) }))
          .filter((x) => x.h > 0 && x.h < 44),
      );
      for (const s of small) problems.push(`${path} [${colorScheme}, ${device}] tap target "${s.label}" is ${Math.round(s.h)}px, needs 44px`);
      // Two chart labels must not sit on top of each other.
      const clash = await page.$$eval('.dg-figure svg, .sheet svg', (svgs) =>
        svgs.filter((svg) => svg.getClientRects().length).flatMap((svg) => {
          const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
          // A line's letters fill about the middle 70% of its box.
          const lines = [...svg.querySelectorAll('text')].flatMap((t) => (t.querySelector('tspan') ? [...t.querySelectorAll('tspan')] : [t])).map((el) => {
            const r = el.getBoundingClientRect(); const pad = r.height * 0.15;
            return { text: el.textContent.trim(), l: r.left, r: r.right, t: r.top + pad, b: r.bottom - pad, owner: el.closest('text') };
          }).filter((x) => x.text && x.r > x.l);
          const hits = [];
          lines.forEach((a, i) => lines.slice(i + 1).forEach((b) => {
            const w = Math.min(a.r, b.r) - Math.max(a.l, b.l); const h = Math.min(a.b, b.b) - Math.max(a.t, b.t);
            if (a.owner !== b.owner && w > 2 * scale && h > 2 * scale) hits.push(`"${a.text.slice(0, 24)}" over "${b.text.slice(0, 24)}"`);
          }));
          return hits;
        }),
      );
      for (const c of clash) problems.push(`${path} [${device}] chart labels overlap, ${c}`);
      // Chart words must fit inside the chart: a label past the edge is cut off for every reader.
      const cut = await page.$$eval('.dg-figure svg, .sheet svg', (svgs) =>
        svgs.filter((svg) => svg.getClientRects().length).flatMap((svg) => {
          const box = svg.getBoundingClientRect();
          return [...svg.querySelectorAll('text')].filter((t) => {
            const r = t.getBoundingClientRect();
            return r.width > 0 && (r.right > box.right + 1 || r.left < box.left - 1 || r.bottom > box.bottom + 1 || r.top < box.top - 1);
          }).map((t) => `${svg.closest('.dg-figure')?.id ?? 'home page chart'}: "${t.textContent.trim().slice(0, 40)}"`);
        }),
      );
      for (const c of cut) problems.push(`${path} [${device}] chart label cut off, ${c}`);
      await context.close();
    }
  }
}
await browser.close();
server.close();

if (problems.length) {
  console.error('a11y: problems found\n  ' + [...new Set(problems)].join('\n  '));
  process.exit(1);
}
console.log('a11y: all pages pass axe (WCAG 2.2 AA) and the 44px rule in light and dark, desktop and phone');
