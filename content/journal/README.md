# Shared journal

Articles live here as Markdown files. The same file is kept in both repositories:

- Third Axis: `timwhois/TAC` → `content/journal/<slug>.md`
- Shootless: `timwhois/shootless-web` → `content/journal/<slug>.md`

`README.md` is documentation and is never published as an article.

## Add an article

1. Copy the approved template: YAML front matter, then the body. Do not repeat the H1 or byline in the body.
2. Set `slug` to the filename, `host` to `thirdaxis` or `shootless`, and `status: draft`.
3. Add the same file to both repositories.
4. Leave any `[Tim: add example` notes in place until Tim has supplied the copy.

Required front matter: `title`, `description`, `slug`, `host`, `date`, `status`, `hero_image`, `hero_alt`, `hero_caption`. Optional: `seo_title`, `updated`, `service_url`.

## Writing rules

- Keep each front matter value on one line. Wrap text values in double quotes and avoid double quotes inside them.
- Supported body Markdown: `##` and `###` headings, paragraphs, `-` and `1.` lists, bold, italic, images, blockquotes, and links starting with `https://`, `/` or `mailto:`.
- Use absolute `https://` links in the body. Don't use tables yet.
- Use the exact heading `## Frequently asked questions`. Each `###` heading is a question; the following paragraphs are the answer.

## Approve an article

1. Remove every `[Tim:` placeholder, including any in the front matter.
2. Set `status: approved`.
3. Copy the same approved file into both repositories.

Production builds publish only `status: approved`. Anything else is treated as a draft. An approved article with a `[Tim:` placeholder, or with invalid front matter, fails the build.

Vercel preview deployments and local dev show drafts, marked as drafts and `noindex`, so they can be reviewed. A production deployment never shows drafts. Drafts never appear in the sitemap.

An article page is served only on its host site. `/journal` on each site lists every approved article from both hosts and links to the canonical URL.
