// Checks the built site for three things (decision 2026-12-24-site-rebuild):
// 1. No drafting notes on the live site. Notes use <Pending>, which prints on previews only.
//    The two legal pages keep their DRAFT note in view until the founder has reviewed them.
// 2. Once signups are switched on (launch), no <Pending> or legal DRAFT note is left in the source at all.
// 3. Every internal link and #anchor goes somewhere.
import { readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('../', import.meta.url).pathname;
const DIST = join(root, 'dist/');
const isPreview = (process.env.WORKERS_CI_BRANCH ?? 'main') !== 'main';
const launched = /SIGNUPS_LAUNCHED = true/.test(await readFile(join(root, 'src/lib/env.ts'), 'utf8'));
const problems = [];

async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else yield p;
  }
}

const pages = new Map();
for await (const f of walk(DIST)) if (f.endsWith('.html')) pages.set('/' + f.slice(DIST.length).replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '').replace(/\/$/, ''), await readFile(f, 'utf8'));

for (const [path, html] of pages) {
  if (!isPreview && !path.startsWith('/legal/') && /VOICE PENDING|\[cadence\]|class="pending"/.test(html)) problems.push(`${path}: drafting note on the live site`);
  for (const [, href] of html.matchAll(/<a\b[^>]*?\bhref="([^"]+)"/g)) {
    if (!/^[/#]/.test(href) || href.startsWith('//')) continue;
    // Served by the Worker (test-worker.mjs covers it); #map and #n=... are views of the tool, not anchors.
    if (href.startsWith('/denver/tool/') || href.startsWith('/denver#')) continue;
    const [p, hash] = href.replace(/&amp;/g, '&').split('#');
    const target = p === '' ? path : p === '/' ? '/' : p.replace(/\/$/, '');
    const page = pages.get(target);
    if (page === undefined && !existsSync(join(DIST, target))) problems.push(`${path}: broken link ${href}`);
    else if (hash && page !== undefined && !page.includes(`id="${hash}"`)) problems.push(`${path}: no such anchor ${href}`);
  }
}

if (launched) {
  for await (const f of walk(join(root, 'src'))) {
    if (!/\.(astro|md|ts)$/.test(f) || f.endsWith('components/Pending.astro')) continue;
    const text = await readFile(f, 'utf8');
    if (/<Pending|VOICE PENDING|\[DRAFT|\[ADDRESS PENDING|pending: true/.test(text)) problems.push(`${f.slice(root.length)}: drafting note left in the source at launch`);
  }
}

if (problems.length) { console.error('content: problems found\n  ' + [...new Set(problems)].join('\n  ')); process.exit(1); }
console.log(`content: ${pages.size} pages, links and drafting notes check out`);
