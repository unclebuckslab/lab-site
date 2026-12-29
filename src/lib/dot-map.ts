// Redraws a DorkGraphs tile map as one dot per state, for the home page: the further along the chart's own color
// scale, the bigger the dot, and the last two steps turn white. Same values, read from the published drawing.
// Returns null for any other kind of chart, and the page shows the chart itself.
export function dotMap(svg: string): string | null {
  const tiles = [...svg.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="[\d.]+" rx="6" fill="(#\w{6})"><\/rect><text class="txt tile"[^>]*>([A-Z]{2})<\/text>/g)].map(([, x, y, w, fill, name]) => ({ x: +x + +w / 2, y: +y + +w / 2, fill, name }));
  if (tiles.length < 48) return null;
  const light = (hex: string) => [1, 3, 5].reduce((t, i) => t + parseInt(hex.slice(i, i + 2), 16), 0);
  const steps = [...new Set(tiles.map((t) => t.fill))].sort((a, b) => light(b) - light(a));
  const ends = [...svg.matchAll(/<text(?! class="txt tile")[^>]*>([^<]*\d[^<]*)<\/text>/g)].map((m) => m[1]);
  if (steps.length < 3 || ends.length < 2) return null;
  const r = (i: number) => 6 + (i / (steps.length - 1)) * 21, white = (i: number) => i >= steps.length - 2;
  const dot = (x: number, y: number, i: number) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r(i).toFixed(1)}" fill="${white(i) ? '#FFFFFF' : '#0B0C0E'}"/>`;
  const bottom = Math.max(...tiles.map((t) => t.y)) + 78, start = 230;
  const map = tiles.map((t) => { const i = steps.indexOf(t.fill); return dot(t.x, t.y, i) + (white(i) ? `<text x="${t.x.toFixed(1)}" y="${t.y.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="19">${t.name}</text>` : ''); }).join('');
  const key = `<text x="${start - 26}" y="${bottom}" text-anchor="end" dominant-baseline="central" font-size="24">${ends[0]}</text>${steps.map((_, i) => dot(start + i * 68, bottom, i)).join('')}<text x="${start + (steps.length - 1) * 68 + 46}" y="${bottom}" dominant-baseline="central" font-size="24">${ends[ends.length - 1]}</text>`;
  return `<svg class="dot-map" viewBox="30 14 720 ${Math.round(bottom + 22)}" aria-hidden="true" focusable="false">${map}${key}</svg>`;
}
