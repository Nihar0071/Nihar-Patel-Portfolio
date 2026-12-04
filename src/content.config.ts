import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const cases = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/cases' }),
  schema: z.object({
    order: z.number(),
    home: z.boolean().default(true), // shown as its own page in the home story
    nav: z.string(),
    layer: z.string(),
    source: z.string(),
    sourceUrl: z.string().url().optional(),
    title: z.string(),
    accent: z.string(),
    scene: z.string(),
    context: z.string(),
    wrong: z.string(),
    why: z.string(),
    fix: z.string(),
    result: z.string(),
    unit: z.string(),
    bridge: z.string().optional(),
    post: z.string().optional(),
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    summary: z.string(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { cases, blog };
