import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { articleUrl, digestMonths, digestUrl, getArticles, getDigests, titleOf } from '../lib/content';

export async function GET(context: APIContext) {
  const articles = (await getArticles()).map((article) => ({
    title: titleOf(article),
    description: article.data.description,
    link: articleUrl(article),
    pubDate: article.data.date,
  }));
  // An issue comes out after the month that it covers.
  const digests = (await getDigests()).map((digest) => {
    const { year, month } = digestMonths(digest).at(-1)!;
    return {
      title: digest.data.title,
      description: digest.data.description,
      link: digestUrl(digest),
      pubDate: new Date(Date.UTC(year, month, 1)),
    };
  });
  return rss({
    title: 'Stanislav Deviatov',
    description: 'Articles on integration architecture and the monthly Integration Digest.',
    site: context.site!,
    items: [...articles, ...digests].sort((a, b) => b.pubDate.valueOf() - a.pubDate.valueOf()).slice(0, 30),
  });
}
