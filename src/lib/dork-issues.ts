// DorkGraphs comes out in weekly issues, dated the Sunday the week ends (dorkgraphs decision log, 2026-12-27).
// An issue holds the week's group in its own order, then any single report published that week. Issues are
// numbered from the first one. The issue page, the shelf, the home page, Latest and RSS all read this list.
import { getReports } from './dorkgraphs';
import { getDaily } from './pieces';

export type Slide = {
  /** Anchor on the issue page: r031. */
  id: string;
  title: string;
  dek: string;
  figure: string;
  /** The explanation, up to the method. */
  words: string;
  method?: string;
  evidence: string;
  /** The chart's own page, when it has one. */
  href?: string;
  draft: boolean;
};
export type Issue = { number: number; iso: string; date: Date; title: string; summary: string; href: string; slides: Slide[]; draft: boolean };

const FIGURE = /<figure class="dg-figure"[\s\S]*?<\/figure>/;
const text = (html: string) => html.replace(/<[^>]+>/g, '').replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&').replace(/&quot;/g, '"').trim();

/** 2026-12-24 -> 12/24/2026 */
export const slashDate = (iso: string) => iso.replace(/^(\d+)-(\d+)-(\d+)$/, '$2/$3/$1');
export const issueTitle = (number: number, iso: string) => `Issue ${number} - ${slashDate(iso)}`;

/** The Sunday that ends the week a date falls in. */
function weekEnd(date: Date) {
  const d = new Date(date);
  d.setUTCDate(d.getUTCDate() + ((7 - d.getUTCDay()) % 7));
  return d.toISOString().slice(0, 10);
}

/** Splits off "Method and sources" and keeps heading ids unique when several charts share a page. */
function explain(html: string, id: string) {
  const own = html.replace(/<(h[2-6]) id="[^"]*"/g, '<$1').replace(/<(\/?)h2\b/g, '<$1h3');
  const at = own.search(/<h3>Method and sources<\/h3>/);
  const clean = (s: string) => s.replace(/<h3>[^<]*<\/h3>/, (h) => (s.trimStart().startsWith(h) && /The answer|Method and sources/.test(h) ? '' : h)).trim();
  return { words: clean(at < 0 ? own : own.slice(0, at)), method: at < 0 ? undefined : clean(own.slice(at)), id };
}

function dailySlides(d: Awaited<ReturnType<typeof getDaily>>[number]): Slide[] {
  const parts = (d.rendered?.html ?? '').split(/(?=<section class="dg-chart")/).slice(1);
  return parts.map((part) => {
    const id = part.match(/<section class="dg-chart" id="([^"]+)"/)![1];
    const figure = part.match(FIGURE)?.[0];
    const headline = d.data.charts.find((c) => c.id === id)?.headline;
    const words = part.match(/<details class="dg-more"><summary>[\s\S]*?<\/summary>([\s\S]*)<\/details>\s*<\/section>/)?.[1];
    if (!figure || !headline || !words) throw new Error(`dorkgraphs-daily/${d.id}: ${id} is missing its chart, headline or explanation`);
    const dek = text(part.slice(part.indexOf('</h2>') + 5, part.indexOf('<figure')));
    return { ...explain(words, id), title: headline, dek, figure, evidence: d.data.evidence, draft: d.data.draft };
  });
}

function reportSlide(r: Awaited<ReturnType<typeof getReports>>[number]): Slide {
  const id = `r${String(r.data.number).padStart(3, '0')}`;
  const html = (r.rendered?.html ?? '').replace(/<!--[\s\S]*?-->/g, '').replace(/<section class="dg-preview"[\s\S]*?<\/section>/g, '');
  const figure = html.match(FIGURE)?.[0];
  if (!figure) throw new Error(`dorkgraphs/${r.id}: no chart`);
  // The chart's own headline is the short one; the report's title can run to two sentences.
  const title = text(figure.match(/class="dg-fig-title"[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? r.data.title);
  return { ...explain(html.replace(FIGURE, ''), id), title, dek: r.data.dek, figure, evidence: r.data.evidence, href: `/dorkgraphs/${r.id}`, draft: r.data.draft };
}

/** Newest first. */
export async function getDorkIssues(): Promise<Issue[]> {
  const byWeek = new Map<string, Slide[]>();
  const add = (date: Date, slides: Slide[]) => {
    const iso = weekEnd(date);
    byWeek.set(iso, [...(byWeek.get(iso) ?? []), ...slides]);
  };
  for (const d of await getDaily()) add(d.data.date, dailySlides(d));
  for (const r of (await getReports()).sort((a, b) => a.data.number - b.data.number)) add(r.data.date, [reportSlide(r)]);
  return [...byWeek]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([iso, slides], i) => ({
      number: i + 1, iso, date: new Date(iso), title: issueTitle(i + 1, iso), href: `/dorkgraphs/issue-${i + 1}`, slides,
      summary: `${slides.length} chart${slides.length === 1 ? '' : 's'}: ${slides.map((s) => s.title.replace(/\.$/, '')).join('; ')}.`,
      draft: slides.every((s) => s.draft),
    }))
    .reverse();
}
