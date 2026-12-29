import { satteri } from '@astrojs/markdown-satteri';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import { getInfographics } from './src/lib/infographics.mjs';
import { pageHeadings, scrollingTables, siteLinks, unknownTags } from './src/lib/markdown.mjs';

const site = 'https://stn1slv.github.io';

export default defineConfig({
  site,
  trailingSlash: 'always',
  redirects: { '/articles/': '/' },
  integrations: [sitemap({ customPages: getInfographics().map((page) => site + page.url) })],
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
