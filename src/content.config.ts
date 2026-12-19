import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Work positions: one Markdown file per job in src/content/work. The body is the bullet list.
const work = defineCollection({
  loader: glob({ pattern: '[^_]*.md', base: './src/content/work' }),
  schema: z.object({
    role: z.string(),
    company: z.string(),
    where: z.string(),
    when: z.string(),
    order: z.number(), // 1 = newest
    url: z.string().url().optional(),
    urlLabel: z.string().optional(),
    chart: z.enum(['latency']).optional(),
    stack: z.string(),
  }),
});

// Blog posts: one Markdown file per post in src/content/blog. Files starting with "_" are ignored.
const blog = defineCollection({
  loader: glob({ pattern: '[^_]*.{md,mdx}', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    draft: z.boolean().default(false),
    tags: z.array(z.string()).default([]),
  }),
});

export const collections = { work, blog };
