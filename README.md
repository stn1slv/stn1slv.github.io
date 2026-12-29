# stn1slv.github.io

The code of <https://stn1slv.github.io>. The articles are in [stn1slv/stn1slv](https://github.com/stn1slv/stn1slv), and this repository has no copy of them.

## How it is published

1. A push to `main` in `stn1slv/stn1slv` that changes `articles/` starts the `Deploy site` workflow here.
2. The workflow checks out the articles into `content/`, builds the site with [Astro](https://astro.build) and deploys it to GitHub Pages.

If a build fails, the previous version stays online. To publish by hand, run `Deploy site` in the Actions tab.

## How files become pages

| File in `articles/` | Page |
|---|---|
| `camel-dsl-aug-2026.md` | `/articles/camel-dsl/` |
| `integration-governance/README.md` | `/articles/integration-governance/` |
| `integration-governance/01-why-governance-nov-2026.md` | `/articles/integration-governance/01-why-governance/` |
| `integration-digests/2026.11.md` | `/digest/2026-11/` |

- The groups on the home page are the folders. A new folder with a `README.md` becomes a new series: its heading is the title and its first paragraph is the introduction.
- An article needs `title`, `description` and `date` (`Nov-2026`) in its front matter. A wrong date stops the build.
- Links to the LinkedIn version of an article lead to its page on this site. The addresses come from `published-at`.

## Run it locally

```bash
git clone https://github.com/stn1slv/stn1slv content
npm ci
npm run dev
```

To use another copy of the articles, set `CONTENT_DIR`.

## Text that looks like code

Words such as `<foreach>` or `<UUID>` and expressions such as `${{ secrets.TOKEN }}` need no escaping in the articles: the build prints them as they are. The exception is a real HTML tag name, such as `<table>` or `<source>`. Put it in backticks. `npm test` checks these rules.
