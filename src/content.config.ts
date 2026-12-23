// Projects live as small text files in src/content/projects (one file per project).
// The dashboard at /admin edits these same files, so the site and the dashboard always agree.
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// every text can have an Arabic twin named <field>_ar (used on /ar; empty = the English text shows)
const text = z.coerce.string().default('');
const ar = z.coerce.string().optional();
const arList = z.array(z.string()).optional();
const step = z.object({ title: text, title_ar: ar, text: text, text_ar: ar });
const decision = z.object({ title: text, title_ar: ar, what: text, what_ar: ar, why: text, why_ar: ar, image: z.string().optional() });
const metric = z.object({ value: text, label: text, label_ar: ar });

// the dashboard may save empty fields as "" or null: treat them as "not filled in"
const clean = (v: any): any => {
  if (Array.isArray(v)) return v.map(clean).filter(x => x !== undefined);
  if (v && typeof v === 'object' && !(v instanceof Date)) {
    const o = Object.fromEntries(Object.entries(v).map(([k, x]) => [k, clean(x)]).filter(([, x]) => x !== undefined && !(Array.isArray(x) && !x.length)));
    return Object.keys(o).length ? o : undefined;
  }
  if (typeof v === 'string') return v.trim() === '' ? undefined : v;
  return v === null ? undefined : v;
};

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.preprocess(clean, z.object({
    title: z.string(), title_ar: ar,
    summary: z.string(), summary_ar: ar,                                   // one line under the title
    // one type or both (older entries hold a single word)
    category: z.preprocess(v => (Array.isArray(v) ? v : [v]), z.array(z.enum(['UI UX Design', 'Web Design'])).min(1)),
    year: z.coerce.string().optional(),
    cover: z.string(),                                     // 1600x1200: the projects page, and the two below when they are empty
    hero: z.string().optional(),                           // 2240x1260: first picture on the project's own page
    cover_home: z.string().optional(),                     // 1160x2000: the tall card on the home page
    order: z.number().default(99),                         // smaller shows first
    badge: z.boolean().default(false),                     // "Featured" label on its home page card
    draft: z.boolean().default(false),                     // hidden everywhere while true
    role: z.string().optional(), role_ar: ar,
    duration: z.string().optional(), duration_ar: ar,
    platform: z.string().optional(), platform_ar: ar,
    tools: z.array(z.string()).default([]),
    behance: z.string().optional(),                        // full case study (button shows only when set)
    live: z.string().optional(),                           // live website
    prototype: z.string().optional(),                      // clickable prototype
    glance: z.object({ problem: text, problem_ar: ar, solution: text, solution_ar: ar, outcome: text, outcome_ar: ar }).optional(),
    problem: z.object({ text: text, text_ar: ar, audience: z.string().optional(), audience_ar: ar, pains: z.array(z.string()).default([]), pains_ar: arList }).optional(),
    approach: z.object({ steps: z.array(step).default([]), insight: z.string().optional(), insight_ar: ar }).optional(),
    decisions: z.array(decision).default([]),
    metrics: z.array(metric).default([]),
    result: z.string().optional(), result_ar: ar,
    gallery: z.array(z.string()).default([]),
    learned: z.string().optional(), learned_ar: ar,
  })),
});

export const collections = { projects };
