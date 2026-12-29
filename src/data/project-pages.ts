// What a reader should know about each project's numbers and privacy. How a project is built stays out: the
// kits will sell that (lab-hq decision 2026-12-27-lab-story). Facts come from each project's own docs.
export const GOOD_TO_KNOW: Record<string, { label: string; text: string }[]> = {
  'denver-sales': [
    { label: 'Where the numbers come from', text: "The sales come from the City and County of Denver's open data. Today's dollars use the federal consumer price index." },
    { label: 'How fresh it is', text: 'It updates every Monday. If something in the new data looks wrong, last week’s stays up.' },
    { label: 'Privacy', text: 'Buyer and seller names are never saved.' },
  ],
  'bridge-society': [
    { label: 'Photos', text: 'The photos are from Wikimedia Commons, and each one carries its credit in the game.' },
    { label: 'Fair play', text: 'Everyone gets the same three bridges each day.' },
    { label: 'Privacy', text: 'No account and no ads. Your streak and stats stay in your own browser.' },
  ],
  'ai-money-report': [
    { label: 'Where the numbers come from', text: 'SEC filings, federal lobbying disclosures, layoff notices, and Census and energy data. Every number links to its source.' },
    { label: 'If something’s wrong', text: 'It gets fixed, and the correction is listed in public.' },
    { label: 'One caution', text: 'This is not investment advice.' },
  ],
  dorkgraphs: [
    { label: 'Where the numbers come from', text: 'Official statistics, named under every chart. The math is done in code, not by the AI.' },
    { label: 'Before it’s published', text: 'Every chart gets a separate fact check, and I approve every issue.' },
  ],
};
