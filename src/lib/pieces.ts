// The one list of everything the lab has published. Home, Latest, project pages and the lab RSS feed read it,
// so publishing a piece updates every page at once.
import { getCollection } from 'astro:content';
import { isPreview } from './env';

export const PIECE_TYPES = {
  report: { label: 'Report', plural: 'Reports', slug: 'reports' },
  daily: { label: 'Daily charts', plural: 'Daily charts', slug: 'daily-charts' },
  issue: { label: 'Issue', plural: 'AI Money Report issues', slug: 'issues' },
  thought: { label: 'Thoughts', plural: 'Thoughts', slug: 'thoughts' },
  notebook: { label: 'Notebook', plural: 'Notebook entries', slug: 'notebook' },
} as const;
export type PieceType = keyof typeof PIECE_TYPES;

export type Piece = {
  type: PieceType;
  /** Shown above the title: the type, or the format a report gives itself. */
  label: string;
  title: string;
  summary?: string;
  href: string;
  date: Date;
  projects: string[];
  minutes?: number;
  draft: boolean;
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
  const [reports, daily, issues, thoughts, notebook] = await Promise.all([
    getCollection('dorkgraphs', shown),
    getCollection('dorkgraphs-daily', shown),
    getCollection('issues', shown),
    getCollection('thoughts', shown),
    getCollection('notebook', shown),
  ]);
  const pieces: Piece[] = [
    ...reports.map((e) => ({ type: 'report' as const, label: `DorkGraphs · ${e.data.format ?? 'Report'}`, title: e.data.title, summary: e.data.dek, href: `/dorkgraphs/${e.id}`, date: e.data.date, projects: ['dorkgraphs'], minutes: readMinutes(e.body), draft: e.data.draft })),
    ...daily.map((e) => ({ type: 'daily' as const, label: 'DorkGraphs · Daily charts', title: e.data.title, summary: e.data.dek, href: `/dorkgraphs/daily/${e.id}`, date: e.data.date, projects: ['dorkgraphs'], draft: e.data.draft })),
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

/** The first chart of a report page, as inline SVG, for use as its picture elsewhere. The heading beside it
 *  names it, so the drawing itself is hidden from screen readers. */
export function firstChart(body = ''): string | undefined {
  const frame = body.match(/<div class="dg-frame">([\s\S]*?)<\/div>/)?.[1];
  return frame?.replace(/role="img" aria-labelledby="[^"]*"/g, 'aria-hidden="true" focusable="false"');
}

export const isoDate = (d: Date) => d.toISOString().slice(0, 10);
