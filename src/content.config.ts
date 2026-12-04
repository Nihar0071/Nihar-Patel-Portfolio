import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const cases = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/cases' }),
  schema: z.object({
    order: z.number(),
    name: z.string(),
    tagline: z.string(),
    blurb: z.string(),
    tags: z.array(z.string()),
    source: z.string(),
    sourceUrl: z.string().url().optional(),
    scene: z.string().optional(),
    context: z.string(),
    wrong: z.string(),
    why: z.string(),
    fix: z.string(),
    result: z.string(),
    unit: z.string(),
    metric: z.object({
      label: z.string(),
      before: z.number(),
      after: z.number(),
      beforeLabel: z.string(),
      afterLabel: z.string(),
      big: z.string(),
    }),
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
