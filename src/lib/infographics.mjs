// Infographics are complete HTML pages. They are published as they are, without the page layout.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { CONTENT_DIR, parseMonth } from './paths.mjs';

const FOLDER = resolve(CONTENT_DIR, 'infographics');
const meta = (html, name) => new RegExp(`<meta\\s+name="${name}"\\s+content="([^"]+)"`, 'i').exec(html)?.[1];

/** Newest first. A page without a title, description and date is a draft and is left out. */
export function getInfographics() {
  if (!existsSync(FOLDER)) return [];
  const pages = [];
  for (const file of readdirSync(FOLDER).filter((name) => name.endsWith('.html'))) {
    const html = readFileSync(resolve(FOLDER, file), 'utf8');
    const title = /<title>([^<]+)<\/title>/i.exec(html)?.[1].trim();
    const description = meta(html, 'description');
    const date = meta(html, 'date');
    if (!title || !description || !date) {
      console.warn(`infographics/${file} is not published: it needs a <title> and meta tags "description" and "date".`);
      continue;
    }
    const name = file.replace(/\.html$/, '');
    pages.push({ name, url: `/infographics/${name}/`, title, description, date: parseMonth(date), html });
  }
  return pages.sort((a, b) => b.date - a.date || a.name.localeCompare(b.name));
}
