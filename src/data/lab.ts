// What the lab is, in one place. Drafted from the founder's own mission, identity and principles
// (lab-hq handbook/IDENTITY.md and PRINCIPLES.md; decision 2026-12-27-lab-story). He edits it here.
export const LAB = {
  question: 'How much can one person build with a team of AI agents?',
  what: "Uncle Buck's Laboratory is an independent research lab exploring AI's capabilities. Every project here is a test of that question, done in the open.",
  short: "Uncle Buck's Laboratory is one person working with a team of AI agents, building in the open to find out how far that can go.",
};

/** Who does what, for every project. */
export const STEPS = [
  { who: 'Uncle Buck', does: 'picks the idea', text: 'Something he wants to know, or wants to exist.' },
  { who: 'AI agents', does: 'do the digging', text: 'Software that can research, write code and draft pages.' },
  { who: 'Uncle Buck', does: 'checks it', text: 'He signs off before it goes public.' },
  { who: 'You', does: 'get to use it', text: 'Free, with its sources and how it was made.' },
];

export type Story = { what: string; test: string; agents: string; person: string };
/** What each project is, and what the lab is finding out with it. */
export const STORIES: Record<string, Story> = {
  'denver-sales': {
    what: 'What homes have really sold for in 17 Denver neighborhoods, back to 2015. Look up a neighborhood, compare it with another, or find a single sale on the map.',
    test: 'Can a pile of city records keep itself clean and current?',
    agents: 'Built the data cleanup, the charts and the map. The weekly update is plain code, with no AI in it.',
    person: 'Chose the neighborhoods, and decides what gets added.',
  },
  dorkgraphs: {
    what: 'A weekly set of charts about pay, prices and everyday life in America. Each chart comes with a plain explanation and the official data behind it.',
    test: 'Can agents find a story in the numbers that you would send to a friend?',
    agents: 'Pull the data, find the story, draw the chart and check each other’s work. Many ideas are thrown out along the way.',
    person: 'Sets the themes and signs off on every issue.',
  },
  'ai-money-report': {
    what: 'A long report every two weeks on where the money in AI comes from, where it goes and who ends up paying. It’s built from the filings companies have to make public.',
    test: 'Can agents read stacks of company filings and get every number right?',
    agents: 'Collect the filings, read them and draft the report.',
    person: 'Reviews every issue before it goes out.',
  },
  'congress-cards': {
    what: 'One card for every member of Congress: who funds them, who lobbies them, what they write and how they vote. Every fact comes with its source.',
    test: 'Can one standard hold for every member, whatever their party?',
    agents: 'Will gather the public records. None of the cards are published yet.',
    person: 'Is setting the rules that every card has to follow.',
  },
  'bridge-society': {
    what: 'A free daily game. You see a photo of a bridge and guess where on Earth it is. There are three a day, and a troll named Timmy judges your answers.',
    test: 'Can a lab this small make a game people come back to tomorrow?',
    agents: 'Helped build the game and draft the troll’s insults.',
    person: 'Came up with the game, and approves every line Timmy says.',
  },
  'annual-outings': {
    what: 'An app for a group of friends who want to take one trip together every year. It helps them agree on a place, commit to it and get it booked.',
    test: 'Where should AI help a group decide, and where should it stay out of the way?',
    agents: 'Write the code and explain the results. They never choose the trip.',
    person: 'Makes the product decisions, and is trying it out with one group of friends.',
  },
};

/** The home page's two chapters. */
export const CHAPTERS = [
  { id: 'records', title: 'Making public records readable', text: 'Governments and companies publish a huge amount about homes, pay, money and power. Most of it is hard to find and harder to read. These projects do the reading.', projects: ['denver-sales', 'ai-money-report', 'dorkgraphs', 'congress-cards'] },
  { id: 'friends', title: 'Making things to play with and share', text: 'The other half of the test: can a lab this small make something you’d open for fun, or use with your friends?', projects: ['bridge-society', 'annual-outings'] },
];
