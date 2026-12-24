// RSS feed for everything the lab publishes: /rss.xml.
import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPieces } from '../lib/pieces';

export async function GET(context: APIContext) {
  return rss({
    title: "Uncle Buck's Laboratory",
    description: "Everything Uncle Buck's Laboratory publishes.",
    site: context.site!,
    items: (await getPieces()).map((p) => ({ title: p.title, pubDate: p.date, description: p.summary, link: p.href, categories: [p.label] })),
    customData: '<language>en-us</language>',
  });
}
