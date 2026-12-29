import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Every published piece shares these fields, so Latest, the home page, project pages and RSS can list
// them together (src/lib/pieces.ts). Drafts build in previews but never on the live site.
const shared = {
  title: z.string(),
  date: z.coerce.date(),
  updated: z.coerce.date().optional(),
};

// Thoughts: Garrett's writing. One Markdown file per post in src/content/thoughts/.
const thoughts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/thoughts' }),
  schema: z.object({
    ...shared,
    summary: z.string().optional(),
    // Project ids from the registry, to link a post to the work it is about.
    projects: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

// DorkGraphs reports. Written by the dorkgraphs repo's publish script (pipeline/publish/publish_report.py),
// one Markdown file per report with its charts inline. Edit the report in dorkgraphs, not here.
const dorkgraphs = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/dorkgraphs' }),
  schema: z.object({
    ...shared,
    dek: z.string(),
    number: z.number().int().positive(),
    format: z.string().optional(),
    evidence: z.string(),
    draft: z.boolean().default(true),
  }),
});

// DorkGraphs weekly groups. Written by dorkgraphs pipeline/publish/publish_daily.py as YYYY-MM-DD.md, dated
// the Sunday it is proposed. Merging the group's pull request publishes it as the week's issue.
const dorkgraphsDaily = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/dorkgraphs-daily' }),
  schema: z.object({
    ...shared,
    dek: z.string(),
    evidence: z.string(),
    charts: z.array(z.object({ id: z.string(), headline: z.string() })).min(1),
    draft: z.boolean().default(false),
  }),
});

// AI Money Report issues.
const issues = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/issues' }),
  schema: z.object({
    ...shared,
    number: z.number().int().positive(),
    summary: z.string(),
    evidence: z.string().optional(),
    draft: z.boolean().default(true),
  }),
});

// Lab notebook: what the agents did, what the founder checked, what broke (handbook principle 2).
const notebook = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/notebook' }),
  schema: z.object({
    ...shared,
    // A registry project id, or "lab" for work on the lab itself.
    project: z.string(),
    did: z.string(),
    checked: z.string().optional(),
    broke: z.string(),
    changed: z.string().optional(),
    spend: z.string().optional(),
    draft: z.boolean().default(true),
  }),
});

// Build stories: dated posts on something while it's being made. The project page shows them newest first.
const build = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/build' }),
  schema: z.object({ ...shared, project: z.string(), screen: z.enum(['home', 'money', 'pick']).optional(), draft: z.boolean().default(true) }),
});

export const collections = { build, thoughts, dorkgraphs, 'dorkgraphs-daily': dorkgraphsDaily, issues, notebook };
