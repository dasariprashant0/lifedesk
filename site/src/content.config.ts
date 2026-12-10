// The privacy policy and terms are Markdown files, one per language: src/content/legal/<page>.<lang>.md
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const legal = defineCollection({
  // id is the file name without .md, e.g. "privacy.en"
  loader: glob({
    pattern: '*.md',
    base: './src/content/legal',
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    effective: z.string(),
  }),
});

export const collections = { legal };
