// Reads the project list synced from lab-hq (registry/projects.yaml).
// Only public fields leave this file: notes, agents and private repos never reach a page.
import yaml from 'js-yaml';
import raw from '../data/projects.yaml?raw';

type RegistryProject = {
  id: string;
  name: string;
  working_name?: boolean;
  type: string;
  stage: string;
  status: string;
  show_on_site?: boolean;
  priority?: number;
  public_url?: string | null;
  summary?: string;
  question?: string | null;
  stage_note?: string | null;
  next_up?: string | null;
};

export type Project = {
  id: string;
  name: string;
  workingName: boolean;
  type: string;
  priority: number;
  publicUrl: string | null;
  summary: string;
  /** The question the project is trying to answer, in the founder's words (registry `question`). */
  question?: string;
  /** Where it stands and what comes next, in plain words (registry `stage_note`, `next_up`). */
  stageNote?: string;
  nextUp?: string;
  retired: boolean;
  inLab: boolean;
};

// Finished work (live, archived) always shows. Before launch, in-progress projects also show, labeled
// "In the lab" (Garrett, Nov 21, 2026; overrides the finished-work rule until the launch review).
const SHOWN_STATUSES = new Set(['live', 'archived', 'in-the-lab']);


const TYPE_LABELS: Record<string, string> = {
  'recurring-report': 'Recurring report',
  dashboard: 'Dashboard',
  'reference-database': 'Reference database',
  writing: 'Writing',
  brand: 'Data brand',
  product: 'Product',
};

// Used until the registry carries stage_note and next_up (lab-hq decision 2026-12-24-site-rebuild).
const STAGE_FALLBACK: Record<string, { stage?: string; next?: string }> = {
  'denver-sales': { stage: 'Updated every Monday' },
  'bridge-society': { stage: 'New bridges every midnight Pacific' },
  dorkgraphs: { stage: 'One issue a week' },
  'ai-money-report': { stage: 'Practice issues', next: 'issue 001, January 11, 2027' },
  'congress-cards': { stage: 'Being defined' },
  'annual-outings': { stage: 'Pilot with one group' },
};

// Each project has one address on the site.
const ADDRESS: Record<string, string> = {
  'denver-sales': '/denver', 'bridge-society': '/bridges', dorkgraphs: '/dorkgraphs', 'ai-money-report': '/ai-money-report',
  'annual-outings': '/annual-outings', 'congress-cards': '/congress-cards',
};
export const projectHref = (id: string) => ADDRESS[id] ?? '/projects';

// Shown until the registry carries it (lab-hq decision 2026-12-27-project-formats).
const BRIDGES: RegistryProject = {
  id: 'bridge-society', name: 'Bridge Appreciation Society', type: 'product', stage: 'operate', status: 'live', show_on_site: true, priority: 2,
  public_url: 'https://crossings.pages.dev', summary: 'A daily game. Three photos of bridges, one globe, and a pin to drop where you think each one is.',
};

export const typeLabel = (t: string) => TYPE_LABELS[t] ?? t;

const rank = (p: { retired: boolean; inLab: boolean }) => (p.retired ? 2 : p.inLab ? 1 : 0);

export const statusLabel = (p: { retired: boolean; inLab: boolean }) =>
  p.retired ? 'Retired · no longer updated' : p.inLab ? 'In the lab' : 'Live';

/** One line: status, stage, what's next. */
export const stageLine = (p: Project) => [statusLabel(p), p.stageNote, p.nextUp && `Next: ${p.nextUp}`].filter(Boolean).join(' · ');

export function getProjects(): Project[] {
  const data = yaml.load(raw) as { projects: RegistryProject[] };
  const all = data.projects.some((p) => p.id === BRIDGES.id) ? data.projects : [...data.projects, BRIDGES];
  return all
    .filter((p) => p.show_on_site === true && SHOWN_STATUSES.has(p.status))
    .map((p) => ({
      id: p.id,
      name: p.name,
      workingName: p.working_name === true,
      type: p.type,
      priority: p.priority ?? 99,
      publicUrl: p.public_url ?? null,
      summary: p.summary ?? '',
      question: p.question ?? undefined,
      stageNote: p.stage_note ?? STAGE_FALLBACK[p.id]?.stage,
      nextUp: p.next_up ?? STAGE_FALLBACK[p.id]?.next,
      retired: p.status === 'archived',
      inLab: p.status === 'in-the-lab',
    }))
    // Live work first, then work in the lab, then retired work; by priority within each.
    .sort((a, b) => rank(a) - rank(b) || a.priority - b.priority);
}
