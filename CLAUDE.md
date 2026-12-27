# lab-site

The website for Uncle Buck's Laboratory. lab-hq's `CLAUDE.md` and handbook apply here; this file adds to them.

- The spec is `lab-hq/decisions/2026-11-10-site-and-newsletters.md`.
- Project pages come from `lab-hq/registry/projects.yaml`, synced into `src/data/projects.yaml` by `npm run sync` (it runs before every dev and build). Change projects in the registry, not here.
- Only public registry fields reach a page (`src/lib/projects.ts`). Never render `notes`, `agents` or private repo names.
- Brand copy is written by the founder. Mark a line that needs his words with `<Pending>` (`src/components/Pending.astro`): it shows on previews and never on the live site. Agents don't write brand copy.
- Everything published comes through one list, `src/lib/pieces.ts`: DorkGraphs issues, AI Money Report issues, Thoughts and notebook entries (`src/content.config.ts`). Home, Latest, project pages and RSS read it, so a new piece needs only its Markdown file.
- `src/content/dorkgraphs/` and `src/content/dorkgraphs-daily/` are written by the dorkgraphs repo. Edit there, not here. Merging a daily post publishes it, so it needs the founder's yes.
- **Each project has one page, in its own look and its own format** (`src/styles/skins.css`): Denver is a tool, Bridge Appreciation Society is a game, DorkGraphs is a shelf of weekly issues, the AI Money Report is a long read, Annual Outings is a build story. Don't pull them back into a shared template. The home page is a wall with one panel per project (`src/components/Wall.astro`).
- **The lab's story lives in `src/data/lab.ts`**: the question, who does what, the two chapters, and what each project is and tests. Home, About and every project page read it. A new project needs an entry there and a place in a chapter. The words are the founder's to change.
- DorkGraphs comes out in weekly issues, `Issue 2 - 12/27/2026`, dated the Sunday the week ends and shown as a slideshow. `src/lib/dork-issues.ts` builds and numbers them.
- Build stories are Markdown in `src/content/build/`. Facts come from the project's own history; the founder reviews each before `draft: false`.
- The bridge game runs at its own address and refuses to be framed; `/bridges` links to it.
- The Denver tool runs at `/denver` (`src/components/DenverTool.astro`). The Worker serves `/denver/tool/*` from the denver-dashboard Pages build; change the tool in its own repo. Locally: `npx wrangler dev --var DENVER_ORIGIN:http://localhost:9000/` with that repo's `docs/` served on 9000.
- Annual Outings screens and demos use a made-up crew. Never show a real one.
- On the lab's own pages, section colors are fir, slate and moss, and rust stays on the signup button and focus ring.
- Every page meets WCAG AA: real headings, labels on every input, visible focus, 44px tap targets, contrast checked in light and dark.
- No external scripts or fonts. Analytics is added by Cloudflare at deploy, not in code.
- Every change is a PR; check the Cloudflare preview before merging.
- The look is Workshop + Fog. Colors, fonts and sizes come from `design/fog.tokens.json` (generated into `src/styles/tokens.css` on build). Never hard-code a color on a lab page; change the token. Project pages and product output (charts, screenshots) keep their own style.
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
