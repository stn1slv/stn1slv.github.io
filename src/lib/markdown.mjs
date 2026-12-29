// Adapts articles written for GitHub and LinkedIn to this site, without changing the source files.
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineHastPlugin, defineMdastPlugin } from 'satteri';
import { ARTICLES_DIR, CONTENT_DIR, normalizeLink, publishedLinks, urlOf } from './paths.mjs';

const REPOSITORY = 'https://github.com/stn1slv/stn1slv/blob/main/';
const published = publishedLinks();

function siteLink(href, fileURL) {
  const hash = /#.*$/.exec(href)?.[0] ?? '';
  if (/^https?:/.test(href)) {
    const page = published.get(normalizeLink(href));
    return page ? page + hash : href;
  }
  if (/^([a-z]+:|#|\/)/i.test(href) || !fileURL) return href;
  const target = resolve(dirname(fileURLToPath(fileURL)), decodeURI(href.replace(/#.*$/, '')));
  const file = relative(ARTICLES_DIR, target);
  if (file.endsWith('.md') && !file.startsWith('..')) return urlOf(file) + hash;
  return REPOSITORY + relative(CONTENT_DIR, target) + hash;
}

/** Links between articles stay on this site, even when the source points to LinkedIn. */
export const siteLinks = defineMdastPlugin({
  name: 'site-links',
  link(node, ctx) {
    const url = siteLink(node.url, ctx.fileURL);
    if (url !== node.url) ctx.setField(node, 'url', url);
  },
});

/** The page layout prints the title, so the opening H1 goes and any later H1 becomes an H2. */
export const pageHeadings = defineMdastPlugin({
  name: 'page-headings',
  heading(node, ctx) {
    if (node.depth !== 1) return;
    const first = ctx.parent(node)?.children.find((child) => child.type !== 'yaml');
    if (first?.position?.start.offset === node.position?.start.offset) ctx.removeNode(node);
    else ctx.setField(node, 'depth', 2);
  },
});

const HTML_TAGS =
  /^<(!--|\/?(a|audio|b|blockquote|br|code|details|div|em|figcaption|figure|hr|i|iframe|img|kbd|li|mark|ol|p|picture|pre|s|small|source|span|strong|sub|summary|sup|table|tbody|td|th|thead|tr|u|ul|video)[\s/>])/i;

/**
 * `<foreach>` or `<UUID>` in a sentence is text. As an unknown HTML tag, the browser would hide it.
 * Code and `{{ }}` need nothing here: they are printed as they are.
 */
export const unknownTags = defineMdastPlugin({
  name: 'unknown-tags',
  html(node, ctx) {
    if (HTML_TAGS.test(node.value)) return;
    const text = { type: 'text', value: node.value };
    const isBlock = ['root', 'blockquote', 'listItem'].includes(ctx.parent(node)?.type);
    ctx.replaceNode(node, isBlock ? { type: 'paragraph', children: [text] } : text);
  },
});

/** Wide tables scroll on their own, so the page does not. */
export const scrollingTables = defineHastPlugin({
  name: 'scrolling-tables',
  element: {
    filter: ['table'],
    visit(node, ctx) {
      ctx.wrapNode(node, { type: 'element', tagName: 'div', properties: { className: ['scroll'], tabIndex: 0 }, children: [] });
    },
  },
});
