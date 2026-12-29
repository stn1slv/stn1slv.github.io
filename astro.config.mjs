import { satteri } from '@astrojs/markdown-satteri';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import { pageHeadings, scrollingTables, siteLinks, unknownTags } from './src/lib/markdown.mjs';

export default defineConfig({
  site: 'https://stn1slv.github.io',
  trailingSlash: 'always',
  redirects: { '/articles/': '/' },
  integrations: [sitemap()],
  image: { layout: 'constrained', responsiveStyles: true },
  markdown: {
    shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' }, defaultColor: false },
    processor: satteri({
      mdastPlugins: [siteLinks, pageHeadings, unknownTags],
      hastPlugins: [scrollingTables],
      // Print the punctuation exactly as it is in the source.
      features: { smartPunctuation: false },
    }),
  },
});
