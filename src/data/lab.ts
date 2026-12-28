// What the lab is, in one place, in the founder's first person. From his own description in chat on
// December 27, 2026 (lab-hq decision 2026-12-27-lab-story). His to change. Rules that come with it: no
// third-person "Uncle Buck", no name or photo, nothing from his job, no claim to be an engineer, and no
// build instructions (how a thing is put together is what the kits will sell).
export const LAB = {
  line: 'My personal research and creative lab, where I build things alongside AI.',
  short: 'Uncle Buck’s Laboratory is a personal research and creative lab, where one curious generalist builds things alongside AI.',
};

export type Story = { what: string; question?: string };
/** What each project is, and the curiosity behind it. */
export const STORIES: Record<string, Story> = {
  'bridge-society': { what: 'A free daily game. You see a photo of a bridge and guess where on Earth it is. There are three a day, and a troll named Timmy judges your answers.', question: 'Could you find a bridge on a globe from one photo?' },
  'denver-sales': { what: 'What homes have really sold for in 17 Denver neighborhoods, back to 2015. Look up a neighborhood, compare it with another, or find a single sale on the map.', question: 'What do homes in these neighborhoods really sell for, and how is that changing?' },
  dorkgraphs: { what: 'A weekly set of charts about pay, prices and everyday life in America. Each chart comes with a plain explanation and the official data behind it.', question: 'How did we get here, and where are we going?' },
  'ai-money-report': { what: 'A long report every two weeks on where the money in AI comes from, where it goes and who ends up paying. It’s built from the filings companies have to make public.', question: 'Who wins, and who pays?' },
  'annual-outings': { what: 'An app for a group of friends who want to take one trip together every year. It helps them agree on a place, commit to it and get it booked.', question: 'How do you get the same friends on a trip every single year?' },
  'congress-cards': { what: 'One card for every member of Congress: who funds them, who lobbies them, what they write and how they vote. Every fact comes with its source.', question: 'What would a baseball card for every member of Congress say?' },
};

/** Short names for the marks, where a full name won't fit on a phone. */
export const SHORT: Record<string, string> = { 'bridge-society': 'Bridges', 'denver-sales': 'Denver homes', dorkgraphs: 'DorkGraphs', 'ai-money-report': 'AI Money Report', 'annual-outings': 'Annual Outings', 'congress-cards': 'Congress Cards', 'flight-atlas': 'Flight Atlas', 'concert-watch': 'Concert Watch', 'sneaker-tracker': 'Sneaker prices', 'role-tracker': 'Big tech jobs' };

/** Tools he built for his own life. Written up at a high level; kits to build your own come later. */
export const TOOLS = [
  { id: 'flight-atlas', name: 'Flight Atlas', short: 'Everywhere I’ve been, what’s booked and where I want to go, on one map.',
    does: ['One map holds every trip: flights, drives and trains, plus the places I still want to see. I can filter it by year or by whether I’ve been, or play the whole history back in order.', 'I can also ask it a question in plain words, like “where have I skied?”, and it answers by lighting up the map.'],
    works: 'When I book a flight, it lands on the map by itself. If the AI isn’t sure something was a trip, it asks, and I add it or wave it off.' },
  { id: 'concert-watch', name: 'Concert Watch', short: 'Shows I’d go to, when tickets go on sale and what they cost.',
    does: ['One list of upcoming shows by the artists and venues I care about, sorted by month, with the starting price and a link to tickets.', 'The strip along the top shows what goes on sale soon, counting down.'],
    works: 'It checks every day for new dates, sale times and prices, and marks what’s new. I mark the shows I’m going to.' },
  { id: 'sneaker-tracker', name: 'Sneaker Price Tracker', short: 'The shoes I want, in my size, and the week the price drops.',
    does: ['A page of the sneakers on my wish list, with the lowest price in my size and how it’s moved since I started watching.', 'I’m building a collection slowly, so I can wait for the right week.'],
    works: 'Once a week it looks up each shoe, saves the price and redraws the page. There’s nothing to open or remember.' },
  { id: 'role-tracker', name: 'Big Tech Role Tracker', short: 'Open jobs at big tech companies, straight from their own careers pages.',
    does: ['One table of open roles at the companies you choose, with the location, the pay range when it’s posted, and how well each one fits what you’re looking for.', 'When a job closes, it says so.'],
    works: 'It refreshes weekly and only reads official careers pages, so there are no recycled listings. The AI reads each posting and explains the fit in a sentence, and you can disagree.' },
];

/** The home page's groups, by what a visitor can do with them. */
export const CHAPTERS = [
  { id: 'use', title: 'Things you can use', text: 'Open them and go. No account needed.', projects: ['bridge-society', 'denver-sales'] },
  { id: 'read', title: 'Things you can read', text: 'I get curious about something, dig through the public records with AI, and publish what turns up.', projects: ['dorkgraphs', 'ai-money-report'] },
];
export const PERSONAL = { id: 'personal', title: 'Tools I built for myself', text: 'These run parts of my own life. I’ll show you what they do, and I’m working on kits so you can build your own.' };
export const BENCH = { id: 'bench', title: 'Still on the bench', text: 'Not finished yet. You can see where they’re headed.', projects: ['annual-outings', 'congress-cards'] };
