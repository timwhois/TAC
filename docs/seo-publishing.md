# Featured projects, sitemap and SEO checks

The website repo is the single source of truth. Nothing here depends on HQ.

## Publish, edit or unpublish a featured project

1. Edit `src/featured-projects.json`.
   - **Publish:** add an entry (or set `"status": "published"`). Its page must exist under `public/`, include `<!--seo:jsonld-->` before `</head>`, and have a homepage card in `FEATURED_CARDS` (`src/App.tsx`).
   - **Edit:** change the page and/or its registry entry.
   - **Unpublish:** set `"status": "draft"`. The build then deletes its pages from `dist/`, so they return 404. It also drops them from the sitemap and removes the homepage card. Remove any links to the page first; the build fails if one is left.
2. Run `npm run seo:stamp` after committing the change, and commit `seo/lastmod.json`. This records the real change date for `<lastmod>`. If you forget, changed URLs are dated to the build day, which is still accurate for when they went live.
3. Deploy as usual. `npm run build` runs `scripts/seo/build.mjs` last, which:
   - generates `/sitemap.xml` from `seo/pages.json` and the published projects, including the page images
   - injects `CreativeWork` and `BreadcrumbList` JSON-LD into project pages from the registry
   - **fails the build** on SEO errors: a wrong canonical, missing or duplicate titles or descriptions, noindex, missing alt text, invalid JSON-LD, content that needs JavaScript to appear, missing project ↔ service links, links to unpublished pages, malformed sitemap XML or namespaces, or a missing robots.txt Sitemap line or IndexNow key
4. After a production deploy, `.github/workflows/indexnow.yml` sends IndexNow the URLs that were added, changed or removed. It also runs daily and can be started manually. Google does not support IndexNow; it reads the sitemap instead.

## Static pages

Indexable non-project pages are listed in `seo/pages.json`. Add new indexable pages there.

## Warning

`tools/build_pages.py` is out of date compared with the live service pages. Running it rolls back live content: it brings back the retired Retouching nav item and swaps "OFF SET" for "The Rail". Edit `public/*.html` directly until the generator is updated.
