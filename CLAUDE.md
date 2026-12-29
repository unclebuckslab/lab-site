# lab-site

The website for Uncle Buck's Laboratory. lab-hq's `CLAUDE.md` and handbook apply here; this file adds to them.

- The spec is `lab-hq/decisions/2026-11-10-site-and-newsletters.md`.
- Project pages come from `lab-hq/registry/projects.yaml`, synced into `src/data/projects.yaml` by `npm run sync` (it runs before every dev and build). Change projects in the registry, not here.
- Only public registry fields reach a page (`src/lib/projects.ts`). Never render `notes`, `agents` or private repo names.
- Brand copy is written by the founder. Mark a line that needs his words with `<Pending>` (`src/components/Pending.astro`): it shows on previews and never on the live site. Agents don't write brand copy.
- Everything published comes through one list, `src/lib/pieces.ts`: DorkGraphs issues, AI Money Report issues, Thoughts and notebook entries (`src/content.config.ts`). Home, Latest, project pages and RSS read it, so a new piece needs only its Markdown file.
- `src/content/dorkgraphs/` and `src/content/dorkgraphs-daily/` are written by the dorkgraphs repo. Edit there, not here. Merging a daily post publishes it, so it needs the founder's yes.
- **Each project has one page, its own color and its own format.** Denver is a tool, Bridge Appreciation Society is a game, DorkGraphs is a shelf of weekly issues, the AI Money Report is a long read, Annual Outings is a build story. The frame around them is shared: the same header, the same opening (`src/components/ProjectHead.astro`), the same typeface. The project's color floods whole surfaces with ink on top. Charts and app screenshots keep their own look inside it. The Denver tool gets the lab's look from `src/styles/denver-frame.css`, added inside its frame; the Worker tells it to stay light.
- **The lab's story lives in `src/data/lab.ts`**: what the lab is, what each project is and the question behind it, the tools he built for himself, and the groups on the home page. It's in the founder's first person. Never write about "Uncle Buck" in the third person, never use his name or photo, never frame the lab as doing as much as possible with agents, and never claim he's an engineer. The words are his to change.
- **Don't publish how a thing is built.** Say once, on About me, how he works with AI. Project and tool pages say what it does, roughly how it works, and where its numbers come from. Build instructions are what the kits will sell.
- **`/tools` shows personal tools with made-up data only**: never his real trips, shows, sizes or searches. Nothing is for sale on the site yet.
- **The field** (`src/scripts/field.ts`, forms in `src/scripts/forms.ts`) is the lab's one picture: 14,000 dots that rearrange into each project's data. A form must come from that project's real data, built by `scripts/field/build.py`, and the page must say what a dot is. Never put addresses in the field data, and never a bridge from today's game or later. It opens the home page and the project pages, and the stills illustrate `/work`. Every form has a still (`scripts/field/stills.mjs`) for reduced motion, no JavaScript and no WebGL.
- **The Ask box on `/denver`** (`src/lib/ask-denver.ts`) is code, not a model: it reads the question, filters the sales and does the math. It says what it understood. Don't put a model behind it without the founder's yes.
- `npm run og` draws one link preview per project from its color and still. A new project needs an entry in `scripts/og-images.mjs`.
- DorkGraphs comes out in weekly issues, `Issue 2 - 12/27/2026`, dated the Sunday the week ends and shown as a slideshow. `src/lib/dork-issues.ts` builds and numbers them.
- Build stories are Markdown in `src/content/build/`. Facts come from the project's own history; the founder reviews each before `draft: false`.
- The bridge game runs at its own address and refuses to be framed; `/bridges` links to it.
- The Denver tool runs at `/denver` (`src/components/DenverTool.astro`). The Worker serves `/denver/tool/*` from the denver-dashboard Pages build; change the tool in its own repo. Locally: `npx wrangler dev --var DENVER_ORIGIN:http://localhost:9000/` with that repo's `docs/` served on 9000.
- Annual Outings screens and demos use a made-up crew. Never show a real one.
- Every page meets WCAG AA: real headings, labels on every input, visible focus, 44px tap targets, contrast checked.
- No external scripts or fonts. Analytics is added by Cloudflare at deploy, not in code.
- Every change is a PR; check the Cloudflare preview before merging.
- The look is ink, paper and project color (lab-hq decision 2026-12-29-site-look). There is one designed look, with no dark theme. Colors and type come from `design/lab.tokens.json` (generated into `src/styles/tokens.css` on build, with a contrast check). Never hard-code a color on a lab page; change the token.
- One typeface, Mona Sans, self-hosted from npm. Inter is used inside DorkGraphs charts only.

## Check commands

Run before asking for review. CI runs the same.

- `npm run build`: registry sync (public fields only), tokens with a contrast check, then Astro.
- `npm run check:content`: no drafting notes on the live site, no broken internal links. Once signups are switched on, no drafting notes left in the source.
- `npm run check:privacy`: fails if any private registry value is in `dist/`.
- `npm run check:a11y`: axe WCAG 2.2 AA on every page, moving and with reduced motion, desktop and phone, plus the 44px tap-target rule and no chart label cut off. Locally, set `CHROME_PATH` if Playwright's Chromium isn't installed.
- `npm run check`: all of the above.
- `npm run og`: redraws the link-preview images in `public/og/`. Run it when a project is added or its name or summary changes; commit the PNGs.

Going live follows `LAUNCH.md`.
