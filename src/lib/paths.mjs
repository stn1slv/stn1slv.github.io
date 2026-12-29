// Maps files in the articles folder of stn1slv/stn1slv to addresses on this site.
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export const CONTENT_DIR = resolve(process.env.CONTENT_DIR ?? 'content');
export const ARTICLES_DIR = resolve(CONTENT_DIR, 'articles');
export const DIGEST_DIR = 'integration-digests';

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const DATE_SUFFIX = new RegExp(`-(${MONTHS.join('|')})-\\d{4}$`);

/** `mcp-tasks-jan-2025.md` gives `mcp-tasks`: the date is on the page, not in the address. */
export function slugOf(fileName) {
  return fileName.replace(/\.md$/, '').replace(DATE_SUFFIX, '').replaceAll('.', '-');
}

/** Address of an article, digest issue or series page. `file` is relative to the articles folder. */
export function urlOf(file) {
  const parts = file.split('/');
  const name = parts.pop();
  if (parts[0] === DIGEST_DIR) return `/digest/${slugOf(name)}/`;
  const folder = ['articles', ...parts].join('/');
  return name === 'README.md' ? `/${folder}/` : `/${folder}/${slugOf(name)}/`;
}

/** Turns `Nov-2026` into a date (the first day of the month, UTC). */
export function parseMonth(value) {
  const match = /^([A-Za-z]{3})-(\d{4})$/.exec(value);
  const month = match ? MONTHS.indexOf(match[1].toLowerCase()) : -1;
  if (month < 0) throw new Error(`"${value}" is not a date like Nov-2026`);
  return new Date(Date.UTC(Number(match[2]), month, 1));
}

/** Ignores the protocol, `www.`, query and trailing slash, which differ between links to one post. */
export function normalizeLink(href) {
  return href.replace(/^https?:\/\/(www\.)?/, '').replace(/[?#].*$/, '').replace(/\/$/, '');
}

/** Finds the site page for every address where an article was first published. */
export function publishedLinks() {
  const links = new Map();
  for (const file of readdirSync(ARTICLES_DIR, { recursive: true })) {
    if (!file.endsWith('.md')) continue;
    const published = /^published-at:\s*["']?(https?:[^\s"']+)/m.exec(readFileSync(resolve(ARTICLES_DIR, file), 'utf8'));
    if (published) links.set(normalizeLink(published[1]), urlOf(file));
  }
  return links;
}
