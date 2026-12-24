// Every published DorkGraphs chart as a complete object: finding, units, drawing, source. The home page opens
// with the newest one and shows the next three, so it changes whenever a day is published.
import { getDays, type Slide } from './days';

export type Chart = { title: string; dek?: string; sub: string; foot?: string; source: string; alt?: string; wide: string; narrow: string; href: string; date: Date };

const pick = (html: string, re: RegExp) => html.match(re)?.[1]?.trim();

function parse(slide: Slide, rest: Pick<Chart, 'href' | 'date'>): Chart {
  const { figure } = slide;
  // The heading and the hidden description name the chart, so the drawing itself is skipped by screen readers.
  const quiet = (s?: string) => s?.replace(/role="img" aria-labelledby="[^"]*"/, 'aria-hidden="true" focusable="false"');
  const wide = quiet(pick(figure, /(<svg class="dg-svg dg-wide"[\s\S]*?<\/svg>)/));
  const narrow = quiet(pick(figure, /(<svg class="dg-svg dg-narrow"[\s\S]*?<\/svg>)/));
  const sub = pick(figure, /class="dg-fig-sub">([\s\S]*?)<\/p>/);
  const source = pick(figure, /class="dg-source">([\s\S]*?)<\/p>/);
  if (!wide || !narrow || !sub || !source) throw new Error(`${rest.href}: the chart is missing its drawing, units or source`);
  return { ...rest, title: slide.title, dek: slide.dek, sub, source, wide, narrow, foot: pick(figure, /class="dg-foot">([\s\S]*?)<\/p>/), alt: pick(figure, /class="dg-alt[^>]*>([\s\S]*?)<\/p>/) };
}

/** Newest day first, in each day's own order. */
export async function getCharts(): Promise<Chart[]> {
  return (await getDays()).flatMap((d) => d.slides.map((s) => parse(s, { href: `${d.href}#${s.id}`, date: d.date })));
}
