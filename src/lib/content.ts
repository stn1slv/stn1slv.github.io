import { getCollection, type CollectionEntry } from 'astro:content';
import { DIGEST_DIR, urlOf } from './paths.mjs';

export type Article = CollectionEntry<'articles'>;
export type Digest = CollectionEntry<'digests'>;

export interface Series {
  folder: string;
  url: string;
  title: string;
  intro: string;
  parts: Article[];
}

const openingHeading = /^\s*# (.+)$/m;

/** The H1 reads better than the front matter title, which some articles shorten. */
export function titleOf(article: Article) {
  const body = (article.body ?? '').trimStart();
  return body.startsWith('# ') ? openingHeading.exec(body)![1].trim() : article.data.title;
}

/** "Integration governance, end to end (1/8): why we govern" is "Why we govern" inside its series. */
export function partTitle(part: Article) {
  const text = titleOf(part).replace(/^.*\(\d+\/\d+\):\s*/, '');
  return text[0].toUpperCase() + text.slice(1);
}

/** "Integration governance, end to end" is "Governance" in the menu, so that the menu fits one line on a phone. */
export function shortTitle(series: Series) {
  const text = series.title.split(',')[0].replace(/^Integration /, '');
  return text[0].toUpperCase() + text.slice(1);
}

export const articleUrl = (article: Article) => urlOf(article.id);
export const digestUrl = (digest: Digest) => urlOf(`${DIGEST_DIR}/${digest.id}`);
export const digestName = (digest: Digest) => digest.data.title.replace(/^Integration Digest for /, '');
/** Each entry of an issue starts with an emoji and a link. */
export const digestLinks = (digest: Digest) => (digest.body?.match(/^\S+\s+\[[^\]]+\]\(http/gm) ?? []).length;
export const folderOf = (article: Article) => (article.id.includes('/') ? article.id.split('/')[0] : undefined);

export const monthYear = (date: Date) =>
  date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });

export const readingMinutes = (body = '') => Math.max(1, Math.round(body.split(/\s+/).length / 220));

/** Newest first. Articles of one month keep a stable order by file name. */
export async function getArticles() {
  const articles = await getCollection('articles');
  return articles.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf() || a.id.localeCompare(b.id));
}

export async function getSeries(): Promise<Series[]> {
  const articles = await getArticles();
  const entries = await getCollection('series');
  return entries.map((entry) => {
    const folder = entry.id.split('/')[0];
    const blocks = (entry.body ?? '').trim().split(/\n\s*\n/);
    return {
      folder,
      url: urlOf(entry.id),
      title: blocks[0].replace(/^# /, ''),
      intro: blocks[1] ?? '',
      parts: articles.filter((article) => folderOf(article) === folder).sort((a, b) => a.id.localeCompare(b.id)),
    };
  });
}

/** Newest first. Issue files are named by year and month, so the name gives the order. */
export async function getDigests() {
  return (await getCollection('digests')).sort((a, b) => b.id.localeCompare(a.id));
}

/** `2022.02-03.md` covers February and March, `2021.12-01.md` December and January. */
export function digestMonths(digest: Digest) {
  const [, year, first, last] = /^(\d{4})\.(\d{2})(?:-(\d{2}))?\.md$/.exec(digest.id) ?? [];
  if (!year) throw new Error(`Digest file name "${digest.id}" is not like 2026.11.md or 2022.02-03.md`);
  const months = [{ year: Number(year), month: Number(first) }];
  if (last) months.push({ year: Number(year) + (last < first ? 1 : 0), month: Number(last) });
  return months;
}
