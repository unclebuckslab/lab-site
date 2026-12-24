# lab-site

The website for Uncle Buck's Laboratory. lab-hq's `CLAUDE.md` and handbook apply here; this file adds to them.

- The spec is `lab-hq/decisions/2026-11-10-site-and-newsletters.md`.
- Project pages come from `lab-hq/registry/projects.yaml`, synced into `src/data/projects.yaml` by `npm run sync` (it runs before every dev and build). Change projects in the registry, not here.
- Only public registry fields reach a page (`src/lib/projects.ts`). Never render `notes`, `agents` or private repo names.
- Brand copy is written by the founder. Mark a line that needs his words with `<Pending>` (`src/components/Pending.astro`): it shows on previews and never on the live site. Agents don't write brand copy.
- Everything published comes through one list, `src/lib/pieces.ts`: DorkGraphs days, AI Money Report issues, Thoughts and notebook entries (`src/content.config.ts`). Home, Latest, project pages and RSS read it, so a new piece needs only its Markdown file.
- `src/content/dorkgraphs/` and `src/content/dorkgraphs-daily/` are written by the dorkgraphs repo. Edit there, not here. Merging a daily post publishes it, so it needs the founder's yes.
- DorkGraphs is one post a day, `12/24/2026 - DorkGraphs`, shown as a slideshow. `src/lib/days.ts` builds each day from the daily run's charts plus any single report dated that day.
- The Denver tool runs at `/denver`, on its project page and on the home page (`src/components/DenverTool.astro`). The Worker serves `/denver/tool/*` from the denver-dashboard Pages build; change the tool in its own repo. Locally: `npx wrangler dev --var DENVER_ORIGIN:http://localhost:9000/` with that repo's `docs/` served on 9000.
- Annual Outings screens and demos use a made-up crew. Never show a real one.
- Section colors are fir, slate and moss. Rust stays on the signup button and focus ring.
- Every page meets WCAG AA: real headings, labels on every input, visible focus, 44px tap targets, contrast checked in light and dark.
- No external scripts or fonts. Analytics is added by Cloudflare at deploy, not in code.
- Every change is a PR; check the Cloudflare preview before merging.
- The look is Workshop + Fog. Colors, fonts and sizes come from `design/fog.tokens.json` (generated into `src/styles/tokens.css` on build). Never hard-code a color; change the token. Product and brand output (charts, screenshots) keeps its own style.
- Fonts are self-hosted from npm (Fraunces, IBM Plex Sans, IBM Plex Mono). Don't subset or rename Plex (Reserved Font Name).

## Check commands

Run before asking for review. CI runs the same.

- `npm run build`: registry sync (public fields only), tokens with a contrast check, then Astro.
- `npm run check:content`: no drafting notes on the live site, no broken internal links. Once signups are switched on, no drafting notes left in the source.
- `npm run check:privacy`: fails if any private registry value is in `dist/`.
- `npm run check:a11y`: axe WCAG 2.2 AA on every page, light and dark, desktop and phone, plus the 44px tap-target rule and no chart label cut off. Locally, set `CHROME_PATH` if Playwright's Chromium isn't installed.
- `npm run check`: all of the above.
- `npm run og`: redraws the link-preview images in `public/og/`. Run it when a project is added or its name or summary changes; commit the PNGs.

Going live follows `LAUNCH.md`.
