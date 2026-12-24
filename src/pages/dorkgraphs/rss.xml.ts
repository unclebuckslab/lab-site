// RSS feed for DorkGraphs reports: /dorkgraphs/rss.xml. Drafts are left out the same way as on the page.
import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPieces } from '../../lib/pieces';

export async function GET(context: APIContext) {
  const pieces = (await getPieces()).filter((p) => p.type === 'report' || p.type === 'daily');
  return rss({
    title: "DorkGraphs · Uncle Buck's Laboratory",
    description: 'Reports on the numbers behind living in America now.',
    site: context.site!,
    items: pieces.map((p) => ({ title: p.title, pubDate: p.date, description: p.summary, link: p.href })),
    customData: '<language>en-us</language>',
  });
}
