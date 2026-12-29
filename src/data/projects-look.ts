// How each project shows up on the site: its color, what a visitor can do with it, and how often it changes.
// The words are drafts for the founder (CLAUDE.md, lab-hq decision 2026-12-27-lab-story).
export type Look = { color: string; verb: string; action: string; href: string; when?: string };
export const LOOK: Record<string, Look> = {
  'denver-sales': { color: 'denver', verb: 'Look up a Denver home sale', action: 'Open the tool', href: '/denver', when: 'New sales every Monday' },
  'bridge-society': { color: 'bridges', verb: 'Play today’s three bridges', action: 'Play', href: '/bridges', when: 'Three new bridges every day' },
  dorkgraphs: { color: 'dork', verb: 'See where pay fell behind prices', action: 'Read', href: '/dorkgraphs', when: 'A new issue every Sunday' },
  'ai-money-report': { color: 'money', verb: 'Follow the AI money', action: 'Read', href: '/ai-money-report', when: 'Every two weeks, from January 11' },
  'annual-outings': { color: 'outings', verb: 'Try the trip picker', action: 'Try it', href: '/annual-outings' },
  'congress-cards': { color: 'congress', verb: 'See the plan', action: 'See the plan', href: '/congress-cards' },
};
/** Projects with a dot form, and its still in public/field. */
export const ART: Record<string, string> = { 'denver-sales': 'denver', 'bridge-society': 'bridges', dorkgraphs: 'dorkgraphs', 'congress-cards': 'congress' };
