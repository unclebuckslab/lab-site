// The one list of everything the lab has published. Home, Latest, project pages and the lab RSS feed read it,
// so publishing a piece updates every page at once.
import { getCollection } from 'astro:content';
import { getDorkIssues } from './dork-issues';
import { toChart } from './charts';
import { isPreview } from './env';

export const PIECE_TYPES = {
  dorkgraphs: { label: 'DorkGraphs', plural: 'DorkGraphs', slug: 'dorkgraphs' },
  issue: { label: 'Issue', plural: 'AI Money Report issues', slug: 'issues' },
  thought: { label: 'Thoughts', plural: 'Thoughts', slug: 'thoughts' },
  notebook: { label: 'Notebook', plural: 'Notebook entries', slug: 'notebook' },
} as const;
export type PieceType = keyof typeof PIECE_TYPES;

export type Piece = {
  type: PieceType;
  /** Shown above the title: the type or the publication. */
  label: string;
  title: string;
  summary?: string;
  href: string;
  date: Date;
  projects: string[];
  minutes?: number;
  draft: boolean;
  /** A drawing to show beside it. */
  art?: string;
};

const shown = (e: { data: { draft: boolean } }) => isPreview || !e.data.draft;

/** Read time from the words a reader sees: charts, data tables and markup don't count. */
export function readMinutes(body = '') {
  const text = body
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<section class="dg-preview"[\s\S]*?<\/section>/g, ' ')
    .replace(/<figure[\s\S]*?<\/figure>/g, ' ')
    .replace(/<[^>]+>/g, ' ');
  return Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / 230));
}

export async function getPieces(): Promise<Piece[]> {
  const [dorks, issues, thoughts, notebook] = await Promise.all([
    getDorkIssues(),
    getCollection('issues', shown),
    getCollection('thoughts', shown),
    getCollection('notebook', shown),
  ]);
  const pieces: Piece[] = [
    // DorkGraphs is one entry a week; each report's own page is reached from its issue.
    ...dorks.map((d) => ({ type: 'dorkgraphs' as const, label: `DorkGraphs ${d.title}`, title: d.slides[0].title, summary: d.slides.length > 1 ? `Also in this issue: ${d.slides.slice(1).map((x) => x.title).join('; ')}.` : d.slides[0].dek, art: toChart(d.slides[0], { href: d.href, date: d.date }).narrow, href: d.href, date: d.date, projects: ['dorkgraphs'], draft: d.draft })),
    ...issues.map((e) => ({ type: 'issue' as const, label: `AI Money Report · Issue ${String(e.data.number).padStart(3, '0')}`, title: e.data.title, summary: e.data.summary, href: `/ai-money-report/${e.id}`, date: e.data.date, projects: ['ai-money-report'], minutes: readMinutes(e.body), draft: e.data.draft })),
    ...thoughts.map((e) => ({ type: 'thought' as const, label: 'Thoughts', title: e.data.title, summary: e.data.summary, href: `/thoughts/${e.id}`, date: e.data.date, projects: e.data.projects, minutes: readMinutes(e.body), draft: e.data.draft })),
    ...notebook.map((e) => ({ type: 'notebook' as const, label: 'Lab notebook', title: e.data.title, summary: undefined, href: `/notebook#${e.id}`, date: e.data.date, projects: [e.data.project], draft: e.data.draft })),
  ];
  return pieces.sort((a, b) => b.date.getTime() - a.date.getTime() || a.title.localeCompare(b.title));
}

export async function getNotebook() {
  const entries = await getCollection('notebook', shown);
  return entries.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export async function getIssues() {
  const entries = await getCollection('issues', shown);
  return entries.sort((a, b) => b.data.number - a.data.number);
}

export async function getDaily() {
  const entries = await getCollection('dorkgraphs-daily', shown);
  return entries.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export const isoDate = (d: Date) => d.toISOString().slice(0, 10);
