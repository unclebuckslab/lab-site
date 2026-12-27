// The "how it's made" block of each project page.
// Facts here are method facts taken from each project's own README, not brand copy.
// Move these into the registry (public fields) once lab-hq adds them.

export type ProjectPage = {
  /** `pending` rows are drafting notes: previews only. */
  howMade: { label: string; text: string; pending?: boolean }[];
  methodsUrl?: string;
};

export const PROJECT_PAGES: Record<string, ProjectPage> = {
  'denver-sales': {
    howMade: [
      {
        label: 'Sources',
        text: "City and County of Denver Open Data: sales, parcels, residential characteristics and neighborhood boundaries. FRED's consumer price index for today's dollars.",
      },
      {
        label: 'How it runs',
        text: "A scheduled job pulls the data every Monday, cleans it and rebuilds the dashboard. Guards stop any run that looks wrong, so last week's data stays live.",
      },
      { label: 'Privacy', text: 'Buyer and seller names are reduced to yes/no flags before anything is saved.' },
      { label: 'Human check', pending: true, text: 'Who reviews what before it ships.' },
    ],
    methodsUrl: 'https://github.com/unclebuck20/denver-dashboard',
  },
  'bridge-society': {
    howMade: [
      { label: 'Photos', text: 'Wikimedia Commons. Each photo carries its credit in the game.' },
      { label: 'Fair play', text: 'Everyone gets the same three bridges each day. The answers stay on the server until you lock in a pin.' },
      { label: 'Privacy', text: 'No account and no ads. Your streak and stats stay in your own browser.' },
      { label: 'Timmy', text: 'The troll\u2019s lines are written ahead of time, not made up on the spot by an AI.' },
    ],
  },
  'ai-money-report': {
    howMade: [
      {
        label: 'Sources',
        text: 'SEC filings (private fundraising, insider trades, ownership stakes, financial statements and executive pay), federal lobbying disclosures, layoff notices, and Census and energy data.',
      },
      {
        label: 'How it runs',
        text: 'Scheduled pipelines pull the public data. An AI layer reads and explains it, and agents draft each issue.',
      },
      {
        label: 'Labels',
        text: 'Every number links to its source document. Every claim about why something happened is labeled: Fact, Stated (what the company says) or Our read.',
      },
      { label: 'Human check', text: 'A person reviews every issue before it ships. Mistakes are corrected publicly in a corrections log.' },
      { label: 'Note', text: 'Not investment advice.' },
    ],
  },
  'congress-cards': {
    howMade: [
      {
        label: 'Sources',
        text: 'Public records on campaign finance, lobbying, legislation and votes. Every fact on a card is sourced.',
      },
      { label: 'Standard', text: 'One standard for every party. The cards carry no opinion.' },
      { label: 'Human check', pending: true, text: 'Who reviews what before it ships.' },
    ],
  },
  'annual-outings': {
    howMade: [
      {
        label: 'Picking the trip',
        text: "Everyone rates the options I'm in, Maybe or Can't. Code applies the rule: the option with the fewest Can'ts wins. The AI only explains the result, and the planner confirms. The AI never decides the trip.",
      },
      {
        label: 'Prices',
        text: 'Free price sources only. Every estimate shows a range, a conservative number to plan for, and the date prices were checked.',
      },
      { label: 'Privacy', text: "Nobody sees another person's budget, hard nos or individual ratings." },
    ],
  },
  dorkgraphs: {
    howMade: [
      { label: 'Sources', text: 'An approved library of public data sources. Numbers are computed in code, not by the AI.' },
      {
        label: 'How it runs',
        text: 'Separate agents find and compute a finding, test it, pick the angle, render the chart from locked templates and write the caption.',
      },
      {
        label: 'Checks',
        text: 'Reviewers run as separate agents and never grade their own work: one tests every finding, one checks every chart is clear and honest, one scores the finished post.',
      },
      { label: 'Human check', text: 'A person gives final approval on every issue and post.' },
    ],
  },
};

export const projectPage = (id: string): ProjectPage | undefined => PROJECT_PAGES[id];
