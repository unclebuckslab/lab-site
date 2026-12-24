// Every published DorkGraphs chart as a complete object: finding, units, drawing, source. The home page opens
// with the newest one and shows the next three, so it changes whenever a daily post is published.
import { getReports } from './dorkgraphs';
import { getDaily } from './pieces';

export type Chart = { title: string; dek?: string; sub: string; foot?: string; source: string; alt?: string; wide: string; narrow: string; href: string; date: Date };

const pick = (html: string, re: RegExp) => html.match(re)?.[1]?.trim();

function parse(figure: string, rest: Pick<Chart, 'href' | 'date' | 'dek'> & { title?: string }): Chart | undefined {
  // The heading and the hidden description name the chart, so the drawing itself is skipped by screen readers.
  const quiet = (s?: string) => s?.replace(/role="img" aria-labelledby="[^"]*"/, 'aria-hidden="true" focusable="false"');
  const wide = quiet(pick(figure, /(<svg class="dg-svg dg-wide"[\s\S]*?<\/svg>)/));
  const narrow = quiet(pick(figure, /(<svg class="dg-svg dg-narrow"[\s\S]*?<\/svg>)/));
  const title = rest.title ?? pick(figure, /class="dg-fig-title"[^>]*>([\s\S]*?)<\/p>/);
  const sub = pick(figure, /class="dg-fig-sub">([\s\S]*?)<\/p>/);
  const source = pick(figure, /class="dg-source">([\s\S]*?)<\/p>/);
  if (!wide || !narrow || !title || !sub || !source) return undefined;
  return { ...rest, title, sub, source, wide, narrow, foot: pick(figure, /class="dg-foot">([\s\S]*?)<\/p>/), alt: pick(figure, /class="dg-alt[^>]*>([\s\S]*?)<\/p>/) };
}

const FIGURE = /<figure class="dg-figure"[\s\S]*?<\/figure>/;

/** Newest first. Within a day, the daily post's own order, then single reports. */
export async function getCharts(): Promise<Chart[]> {
  const daily = (await getDaily()).flatMap((d) =>
    (d.body ?? '').split(/(?=<section class="dg-chart")/).slice(1).map((s) => {
      const id = pick(s, /<section class="dg-chart" id="([^"]+)"/);
      const figure = s.match(FIGURE)?.[0];
      const dek = pick(s, /<\/h2>\s*([\s\S]*?)\s*<figure/);
      return figure && id ? parse(figure, { title: d.data.charts.find((c) => c.id === id)?.headline, dek, href: `/dorkgraphs/daily/${d.id}#${id}`, date: d.data.date }) : undefined;
    }),
  );
  const reports = (await getReports()).map((r) => {
    const figure = r.body?.match(FIGURE)?.[0];
    return figure ? parse(figure, { title: r.data.title, dek: r.data.dek, href: `/dorkgraphs/${r.id}`, date: r.data.date }) : undefined;
  });
  return [...daily, ...reports].filter((c): c is Chart => !!c).sort((a, b) => b.date.getTime() - a.date.getTime());
}
