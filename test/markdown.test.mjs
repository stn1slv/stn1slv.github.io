import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { markdownToHtml } from 'satteri';
import { pageHeadings, scrollingTables, siteLinks, unknownTags } from '../src/lib/markdown.mjs';
import { ARTICLES_DIR, slugOf, urlOf } from '../src/lib/paths.mjs';

const render = (markdown) =>
  markdownToHtml(markdown, {
    fileURL: pathToFileURL(`${ARTICLES_DIR}/example.md`),
    mdastPlugins: [siteLinks, pageHeadings, unknownTags],
    hastPlugins: [scrollingTables],
  }).html.trim();

test('text that looks like a tag stays visible', () => {
  assert.equal(render('Use <foreach> and </foreach> here'), '<p>Use &lt;foreach&gt; and &lt;/foreach&gt; here</p>');
  assert.equal(render('_keys like <UUID> here_'), '<p><em>keys like &lt;UUID&gt; here</em></p>');
  assert.equal(render('[a <foreach> b](https://example.com/)'), '<p><a href="https://example.com/">a &lt;foreach&gt; b</a></p>');
  assert.equal(render('<http:request config-ref="x">'), '<p>&lt;http:request config-ref="x"&gt;</p>');
  assert.equal(render('<foreach>\n\nText'), '<p>&lt;foreach&gt;</p>\n<p>Text</p>');
  assert.match(render('- <parallel-foreach>\n- b'), /<li>[\s\S]*&lt;parallel-foreach&gt;/);
  assert.match(render('<script>alert(1)</script>'), /&lt;script&gt;/);
});

test('template expressions are printed as they are', () => {
  assert.equal(render('Set ${{ secrets.TOKEN }} or {{ .Values.name }} or {% raw %}'), '<p>Set ${{ secrets.TOKEN }} or {{ .Values.name }} or {% raw %}</p>');
  assert.match(render('```yaml\ntoken: ${{ secrets.TOKEN }}\n```'), /token: \$\{\{ secrets\.TOKEN \}\}/);
});

test('code keeps its tags', () => {
  assert.equal(render('`<foreach>`'), '<p><code>&lt;foreach&gt;</code></p>');
  assert.match(render('```xml\n<foreach/>\n```'), /&lt;foreach\/&gt;/);
});

test('usual HTML and links in angle brackets still work', () => {
  assert.equal(render('a<br>b'), '<p>a<br>b</p>');
  assert.match(render('<https://example.com/>'), /<a href="https:\/\/example\.com\/">/);
});

test('links to other articles stay on the site', () => {
  assert.match(render('[x](integration-digests/2026.11.md#a)'), /href="\/digest\/2026-11\/#a"/);
  assert.match(render('[x](../README.md)'), /href="https:\/\/github\.com\/stn1slv\/stn1slv\/blob\/main\/README\.md"/);
});

test('addresses come from file names', () => {
  assert.equal(slugOf('speckit-reaches-1.0-aug-2026.md'), 'speckit-reaches-1-0');
  assert.equal(urlOf('integration-governance/README.md'), '/articles/integration-governance/');
});
