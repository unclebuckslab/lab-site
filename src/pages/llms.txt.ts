// A plain map of the site for AI assistants (llmstxt.org), so a visitor's own AI can find and use the work.
import type { APIContext } from 'astro';
import { LAB, STORIES } from '../data/lab';
import { getProjects, projectHref } from '../lib/projects';
import { getPieces, isoDate } from '../lib/pieces';
export async function GET({ site }: APIContext) {
  const u = (p: string) => new URL(p, site).href, pieces = (await getPieces()).filter((p) => !p.draft).slice(0, 20);
  return new Response(`# Uncle Buck's Laboratory

> ${LAB.short}

## Work
${getProjects().map((p) => `- [${p.name}](${u(projectHref(p.id))}): ${STORIES[p.id].what}`).join('\n')}

## Data you can use
- [Denver home sales](${u('/denver/tool/data.json')}): JSON of recorded single-family sales since 2015 in 17 neighborhoods, from the City and County of Denver's open data. Column names are in meta.columns. Updated Mondays.
- The page ${u('/denver')} also offers a search tool, search_denver_home_sales, to browsers that support WebMCP.

## Published
${pieces.map((p) => `- [${p.title}](${u(p.href)}), ${isoDate(p.date)}${p.summary ? `: ${p.summary}` : ''}`).join('\n') || '- Nothing yet.'}

## About
- [About me and how I work with AI](${u('/about')})
- [Standards and corrections](${u('/standards')})
- [Disclosures](${u('/legal/disclosures')}). Nothing here is financial, legal or investment advice.
`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
