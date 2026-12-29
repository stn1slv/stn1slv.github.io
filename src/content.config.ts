import { glob } from 'astro/loaders';
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { ARTICLES_DIR, DIGEST_DIR, parseMonth } from './lib/paths.mjs';

const common = {
  title: z.string(),
  description: z.string(),
  'seo-title': z.string().optional(),
  'seo-description': z.string().optional(),
  'published-at': z.url().optional(),
  language: z.string().default('en'),
};

// The default id drops dots, which would merge issue names. Keep the file path instead.
const generateId = ({ entry }: { entry: string }) => entry;

const articles = defineCollection({
  loader: glob({ base: ARTICLES_DIR, pattern: ['**/*.md', '!**/README.md', `!${DIGEST_DIR}/**`], generateId }),
  schema: z.object({
    ...common,
    date: z.string().transform((value, ctx) => {
      try {
        return parseMonth(value);
      } catch (error) {
        ctx.addIssue({ code: 'custom', message: (error as Error).message });
        return z.NEVER;
      }
    }),
  }),
});

// The README.md of a folder introduces the series in that folder.
const series = defineCollection({
  loader: glob({ base: ARTICLES_DIR, pattern: '*/README.md', generateId }),
  schema: z.object({}),
});

// `issue` is ignored: YAML reads 2026.10 as the number 2026.1. The file name is reliable.
const digests = defineCollection({
  loader: glob({ base: `${ARTICLES_DIR}/${DIGEST_DIR}`, pattern: '*.md', generateId }),
  schema: z.object(common),
});

export const collections = { articles, series, digests };
