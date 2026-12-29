# stn1slv.github.io

The code of <https://stn1slv.github.io>. The articles are in [stn1slv/stn1slv](https://github.com/stn1slv/stn1slv), and this repository has no copy of them.

## How it is published

1. A push to `main` in `stn1slv/stn1slv` that changes `articles/`, `img/article/` or `infographics/` starts the `Deploy site` workflow here.
2. The workflow checks out the articles into `content/`, builds the site with [Astro](https://astro.build) and deploys it to GitHub Pages.

If a build fails, the previous version stays online. To publish by hand, run `Deploy site` in the Actions tab.

## How files become pages

| File in `stn1slv/stn1slv` | Page |
|---|---|
| `articles/camel-dsl-aug-2026.md` | `/articles/camel-dsl/` |
| `articles/integration-governance/README.md` | `/articles/integration-governance/` |
| `articles/integration-governance/01-why-governance-nov-2026.md` | `/articles/integration-governance/01-why-governance/` |
| `articles/integration-digests/2026.11.md` | `/digest/2026-11/` |
| `infographics/mcp-version-history.html` | `/infographics/mcp-version-history/` |

- The groups on the home page are the folders. A new folder with a `README.md` becomes a new series: its heading is the title and its first paragraph is the introduction.
- Each group has a route line in its own colour. In the menu, a series loses the word "Integration" and everything after the first comma, so that the menu fits one line on a phone.
- An article needs `title`, `description` and `date` (`Nov-2026`) in its front matter. A wrong date stops the build.
- Links to the LinkedIn version of an article lead to its page on this site. The addresses come from `published-at`.
- An infographic is a complete HTML page and is published as it is. It needs a `<title>` and the meta tags `description` and `date` (`Dec-2026`). A file without them is left out.

## Run it locally

```bash
git clone https://github.com/stn1slv/stn1slv content
npm ci
npm run dev
```

To use another copy of the articles, set `CONTENT_DIR`.

## Text that looks like code

Words such as `<foreach>` or `<UUID>` and expressions such as `${{ secrets.TOKEN }}` need no escaping in the articles: the build prints them as they are. The exception is a real HTML tag name, such as `<table>` or `<source>`. Put it in backticks. `npm test` checks these rules.

## Security overrides

`svgo` 4.1.0, which comes with Astro, asks for versions of `css-select` and `css-what` with known vulnerabilities. The `overrides` in `package.json` replace them, and `domutils`, with fixed versions. Remove the overrides when a new `svgo` no longer needs them: `npm audit` must still find no vulnerabilities.
