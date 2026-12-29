# Launch checklist

Going live is one PR that does the "Switch on" steps below, after the "Before" steps are done. Nothing here happens before the founder says so.

## Before

- [ ] The founder has read and edited the lab's story (`src/data/lab.ts`, `src/pages/about.astro`, `src/pages/tools.astro`) and added his own lines to About me. It was drafted from what he said on December 27.
- [ ] The founder has decided whether the Big Tech Role Tracker is on the site at launch.
- [ ] Voice copy: no `<Pending>` left in `src/`. The switch-on PR fails its checks while any remain.
- [ ] A question for each project in lab-hq `registry/projects.yaml` (`question`). They are drafts in `src/data/lab.ts` for now.
- [ ] AI Money Report issue 001 in `src/content/issues/`.
- [ ] Notebook entries approved: `draft: false` in `src/content/notebook/`.
- [ ] Privacy and Disclosures reviewed by the founder; the `[DRAFT…]` notes removed; `privacy@unclebuckslab.com` working and the mailing address filled in.
- [ ] The first real Thoughts post written, or Writing launches without one.
- [ ] `src/content/thoughts/sample-draft.md` deleted.
- [ ] The field and the home page's Denver prices rebuilt from current data (`scripts/field/build.py`, then the stills).
- [ ] Share images current: `npm run og` (set `CHROME_PATH` if needed), then check `public/og/`.
- [ ] beehiiv: welcome email rewritten in the lab's voice (Automations → Welcome); publication name and sender details checked.

## Switch on (one PR)

- [ ] Signups: `SIGNUPS_LAUNCHED = true` in `src/lib/env.ts` and `"SIGNUPS_OPEN": "true"` in `wrangler.jsonc` (top level, not `previews`).
- [ ] Search: delete only the `X-Robots-Tag: noindex` line (and its comment) from `public/_headers`; the security headers under it stay, the `<meta name="robots" content="noindex" />` tag in `src/layouts/Base.astro`, and the noindex step in `.github/workflows/ci.yml`.
- [ ] `npm run check` passes; the preview looks right on a laptop and a phone.

## Right after merge

- [ ] Sign up on unclebuckslab.com with a test address; confirm the welcome email and the beehiiv row (source `site`).
- [ ] In beehiiv, delete the test subscribers with source `preview` (and the live test address).
- [ ] Share a page in a message to yourself and check the link preview shows the right image.
- [ ] Submit `https://unclebuckslab.com/sitemap-index.xml` in Google Search Console and Bing Webmaster Tools.
- [ ] Update lab-desk `BOARD.md`.
