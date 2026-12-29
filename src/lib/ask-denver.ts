// Reads a plain question about Denver home sales, filters the real records and does the math. No model is
// involved, so it can't invent a number; it says what it understood and what it ignored. The page's Ask box and
// the tool offered to a visitor's own AI (AskDenver.astro) both use this.
export type Raw = { meta: { neighborhoods: { name: string }[]; latest_recorded: string }; sales: any[][] };
// date, nbhd, price, sqft, year_built, lot, zone, address, recorded, beds, baths
const D = 0, NB = 1, PRICE = 2, SQFT = 3, BUILT = 4, ADDR = 7, BEDS = 9, BATHS = 10;
export type Query = { hoods: number[]; beds?: [number, number]; baths?: number; min?: number; max?: number; sqft?: [number, number]; from?: string; to?: string; built?: [number, number]; address?: string; sort: 'recent' | 'high' | 'low' | 'big' };

const ALIAS: Record<string, string[]> = {
  'Washington Park': ['wash park', 'washington park'], 'Washington Park West': ['wash park west', 'west wash park', 'washington park west', 'west washington park'],
  'Cory - Merrill': ['cory merrill', 'cory-merrill'], 'Sloan Lake': ['sloans lake', "sloan's lake", 'sloan lake'], 'West Highland': ['west highland', 'west highlands'], Highland: ['highland', 'highlands', 'lohi'],
};
const norm = (s: string) => s.toLowerCase().replace(/[’']/g, "'").replace(/[–—-]/g, ' ').replace(/\s+/g, ' ').trim();
const dollars = (n: string, unit = '') => { const v = Number(n.replace(/,/g, '')); return /^m/.test(unit) ? v * 1e6 : /^(k|thousand)/.test(unit) ? v * 1e3 : v < 30 ? v * 1e6 : v < 10000 ? v * 1e3 : v; };
const AMT = String.raw`\$?\s?(\d[\d,]*\.?\d*)\s?(million|mil|m|k|thousand)?\b`;

export function parse(text: string, data: Raw): { q: Query; said: string[]; left: string } {
  let t = ` ${norm(text)} `;
  const year = Number(data.meta.latest_recorded.slice(0, 4)), said: string[] = [], q: Query = { hoods: [], sort: 'recent' };
  const take = (re: RegExp, fn: (m: RegExpMatchArray) => void) => { const m = t.match(re); if (m) { fn(m); t = t.replace(m[0], ' '); } return !!m; };

  // A street address on its own looks up that home.
  const street = norm(text).replace(/[?.,!]/g, '').replace(/\b(north|south|east|west)\b/g, (w) => w[0]).match(/\b\d{2,5} (?:[nsew] )?[a-z0-9 ]+? (?:st|street|ave|avenue|ct|court|pl|place|dr|drive|way|blvd|ln|lane|pkwy|cir|ter)\b/);
  if (street) { q.address = street[0].replace(/ street$/, ' st').replace(/ avenue$/, ' ave').replace(/ court$/, ' ct').replace(/ place$/, ' pl').replace(/ drive$/, ' dr'); return { q, said: [q.address.toUpperCase()], left: '' }; }

  // Longest names first, so "Wash Park West" is not read as "Wash Park".
  const names = data.meta.neighborhoods.flatMap((n, i) => [...new Set([norm(n.name), ...(ALIAS[n.name] ?? [])])].map((a) => ({ a: norm(a), i }))).sort((x, y) => y.a.length - x.a.length);
  for (const { a, i } of names) while (t.includes(a)) { if (!q.hoods.includes(i)) q.hoods.push(i); t = t.replace(a, ' '); }
  if (q.hoods.length) said.push(q.hoods.map((i) => data.meta.neighborhoods[i].name).join(' or '));

  const words: Record<string, string> = { one: '1', two: '2', three: '3', four: '4', five: '5', six: '6' };
  t = t.replace(/\b(one|two|three|four|five|six)\b(?= ?(\+|or more|bed|bath|br\b|ba\b))/g, (w) => words[w]);
  take(/(\d+) ?(?:to|-) ?(\d+) ?(?:bed(?:room)?s?|br|bd)\b/, (m) => { q.beds = [+m[1], +m[2]]; }) ||
    take(/(?:at least )?(\d+) ?(\+|plus|or more)? ?(?:bed(?:room)?s?|br|bd)\b(?: or more)?/, (m) => { q.beds = [+m[1], m[2] || /at least|or more/.test(m[0]) ? 99 : +m[1]]; });
  if (q.beds) said.push(q.beds[1] === 99 ? `${q.beds[0]} or more bedrooms` : q.beds[0] === q.beds[1] ? `${q.beds[0]} bedrooms` : `${q.beds[0]} to ${q.beds[1]} bedrooms`);
  take(/(?:at least )?(\d+(?:\.\d)?) ?(?:\+|plus|or more)? ?(?:bath(?:room)?s?|ba)\b/, (m) => { q.baths = +m[1]; said.push(`${m[1]} or more baths`); });

  take(/(?:over|above|more than|bigger than|at least|larger than) ([\d,]+) ?(?:sq(?:uare)? ?(?:ft|feet|foot)|sqft)/, (m) => { q.sqft = [+m[1].replace(/,/g, ''), 1e9]; said.push(`over ${m[1]} square feet`); }) ||
    take(/(?:under|below|less than|smaller than) ([\d,]+) ?(?:sq(?:uare)? ?(?:ft|feet|foot)|sqft)/, (m) => { q.sqft = [0, +m[1].replace(/,/g, '')]; said.push(`under ${m[1]} square feet`); });
  take(/built (before|after|since|in) (\d{4})/, (m) => { const y = +m[2]; q.built = m[1] === 'before' ? [0, y - 1] : m[1] === 'after' ? [y + 1, 9999] : m[1] === 'since' ? [y, 9999] : [y, y]; said.push(m[0]); });

  const Y = '(20(?:1[5-9]|2\\d))';
  take(new RegExp(`(?:between|from) ${Y} (?:and|to|through) ${Y}`), (m) => { q.from = m[1]; q.to = `${m[2]}-99`; said.push(`sold ${m[1]} to ${m[2]}`); }) ||
    take(new RegExp(`since ${Y}`), (m) => { q.from = m[1]; said.push(`sold since ${m[1]}`); }) ||
    take(new RegExp(`after ${Y}`), (m) => { q.from = String(+m[1] + 1); said.push(`sold after ${m[1]}`); }) ||
    take(new RegExp(`before ${Y}`), (m) => { q.to = m[1]; said.push(`sold before ${m[1]}`); }) ||
    take(/(?:in the )?(?:last|past) (\d+)? ?(year|month)s?/, (m) => { const n = Number(m[1] ?? 1), d = new Date(data.meta.latest_recorded); m[2] === 'year' ? d.setUTCFullYear(d.getUTCFullYear() - n) : d.setUTCMonth(d.getUTCMonth() - n); q.from = d.toISOString().slice(0, 10); said.push(`sold in the last ${n === 1 ? m[2] : `${n} ${m[2]}s`}`); }) ||
    take(/this year/, () => { q.from = String(year); said.push(`sold in ${year}`); }) ||
    take(new RegExp(`(?:in |during )?${Y}\\b`), (m) => { q.from = m[1]; q.to = `${m[1]}-99`; said.push(`sold in ${m[1]}`); });

  const $ = (n: number) => `$${n.toLocaleString('en-US')}`;
  take(new RegExp(`(?:between|from) ${AMT} (?:and|to) ${AMT}`), (m) => { q.min = dollars(m[1], m[2] ?? m[4]); q.max = dollars(m[3], m[4]); said.push(`${$(q.min)} to ${$(q.max)}`); }) ||
    take(new RegExp(`(?:under|below|less than|up to|cheaper than|max(?:imum)?(?: of)?) ${AMT}`), (m) => { q.max = dollars(m[1], m[2]); said.push(`under ${$(q.max)}`); });
  if (q.min === undefined) take(new RegExp(`(?:over|above|more than|at least|min(?:imum)?(?: of)?) ${AMT}`), (m) => { q.min = dollars(m[1], m[2]); said.push(`over ${$(q.min)}`); });

  take(/(most expensive|priciest|highest(?: priced?)?|top)/, () => { q.sort = 'high'; said.push('highest price first'); }) || take(/(cheapest|lowest(?: priced?)?|least expensive)/, () => { q.sort = 'low'; said.push('lowest price first'); }) || take(/(biggest|largest)/, () => { q.sort = 'big'; said.push('biggest first'); });

  const left = t.replace(/\b(what|whats|what's|did|do|does|is|are|was|were|the|a|an|in|of|for|to|and|or|with|that|have|has|show|me|find|how|much|many|home|homes|house|houses|sale|sales|sell|sells|selling|sold|price|prices|priced|median|average|typical|go|went|near|around|denver|there|any|all|recent|latest|newest|which|place|places|single|family|i|please|at|it|by|on|been|usually|cost)\b/g, ' ').replace(/[?.,!$]/g, ' ').replace(/\s+/g, ' ').trim();
  return { q, said, left };
}

export type Answer = { count: number; median: number; low: number; high: number; first: string; last: string; since?: string; byYear: { year: number; count: number; median: number }[]; rows: { date: string; address: string; hood: string; price: number; beds: number; baths: number; sqft: number }[] };
const mid = (v: number[]) => (v.length % 2 ? v[v.length >> 1] : (v[v.length / 2 - 1] + v[v.length / 2]) / 2);

export function run(q: Query, data: Raw, limit = 8): Answer | null {
  const all = data.sales.filter((s) =>
    (!q.address || norm(String(s[ADDR])).includes(q.address)) &&
    (!q.hoods.length || q.hoods.includes(s[NB])) && (!q.beds || (s[BEDS] >= q.beds[0] && s[BEDS] <= q.beds[1])) && (!q.baths || s[BATHS] >= q.baths) &&
    (q.min === undefined || s[PRICE] >= q.min) && (q.max === undefined || s[PRICE] <= q.max) && (!q.sqft || (s[SQFT] >= q.sqft[0] && s[SQFT] <= q.sqft[1])) &&
    (!q.built || (s[BUILT] >= q.built[0] && s[BUILT] <= q.built[1])) && (!q.from || s[D] >= q.from) && (!q.to || s[D] < q.to));
  if (!all.length) return null;
  // Prices have moved a lot since 2015. With no dates asked for, the headline is the last 12 months, and the years sit under it.
  let hit = all, since: string | undefined;
  if (!q.from && !q.to && !q.address) {
    const d = new Date(data.meta.latest_recorded); d.setUTCFullYear(d.getUTCFullYear() - 1);
    const from = d.toISOString().slice(0, 10), recent = all.filter((s) => s[D] >= from);
    if (recent.length) { hit = recent; since = 'in the last 12 months'; } else since = 'since 2015';
  }
  const prices = hit.map((s) => s[PRICE]).sort((a, b) => a - b), years = new Map<number, number[]>();
  for (const s of all) { const y = Number(s[D].slice(0, 4)); years.set(y, [...(years.get(y) ?? []), s[PRICE]]); }
  const key = { recent: (s: any[]) => -Date.parse(s[D]), high: (s: any[]) => -s[PRICE], low: (s: any[]) => s[PRICE], big: (s: any[]) => -s[SQFT] }[q.sort];
  const dates = hit.map((s) => s[D]).sort();
  return {
    since, count: hit.length, median: Math.round(mid(prices)), low: prices[0], high: prices[prices.length - 1], first: dates[0], last: dates[dates.length - 1],
    byYear: [...years].sort(([a], [b]) => a - b).map(([year, v]) => ({ year, count: v.length, median: Math.round(mid(v.sort((a, b) => a - b))) })),
    rows: [...hit].sort((a, b) => key(a) - key(b)).slice(0, limit).map((s) => ({ date: s[D], address: s[ADDR], hood: data.meta.neighborhoods[s[NB]].name, price: s[PRICE], beds: s[BEDS], baths: s[BATHS], sqft: s[SQFT] })),
  };
}
