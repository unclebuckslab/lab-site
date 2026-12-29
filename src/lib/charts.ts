// Every published DorkGraphs chart as a complete object: finding, units, drawing, source. Covers and
// the home page use them.
import { getDorkIssues, type Slide } from './dork-issues';

export type Chart = { title: string; dek?: string; sub: string; foot?: string; source: string; alt?: string; wide: string; narrow: string; href: string; date: Date };

const pick = (html: string, re: RegExp) => html.match(re)?.[1]?.trim();

export function toChart(slide: Slide, rest: Pick<Chart, 'href' | 'date'>): Chart {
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

/** Newest issue first, in each issue's own order. */
export async function getCharts(): Promise<Chart[]> {
  return (await getDorkIssues()).flatMap((d) => d.slides.map((s) => toChart(s, { href: `${d.href}#${s.id}`, date: d.date })));
}
