// Shared journal: parse Markdown articles, gate drafts, and render static HTML.
// Contract: content/journal/<slug>.md with YAML front matter. See content/journal/README.md.

import {readdirSync, readFileSync, mkdirSync, writeFileSync, existsSync, rmSync} from "node:fs"
import {join, basename} from "node:path"

export const SITE = "https://www.thirdaxis.co.uk"
export const HOST = "thirdaxis"
export const HOSTS = {
  thirdaxis: {name: "Third Axis", origin: "https://www.thirdaxis.co.uk"},
  shootless: {name: "Shootless", origin: "https://www.shootless.co.uk"},
}

const REQUIRED = ["title", "description", "slug", "host", "date", "status", "hero_image", "hero_alt", "hero_caption"]
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const DATE = /^\d{4}-\d{2}-\d{2}$/
const PLACEHOLDER = "[Tim:"

export function journalMode(env = process.env) {
  if (env.VERCEL_ENV === "production") return "production"
  if (env.VERCEL_ENV === "preview") return "preview"
  if (env.JOURNAL_DEV === "1") return "dev"
  return "production"
}

export function showDrafts(mode) {
  return mode === "preview" || mode === "dev"
}

function fail(file, message) {
  throw new Error(`Journal: ${file}: ${message}`)
}

function parseScalar(raw) {
  const value = raw.trim()
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
    return value.slice(1, -1)
  }
  return value
}

export function parseArticle(source, file) {
  const text = source.replace(/^\uFEFF/, "")
  if (!text.startsWith("---\n") && !text.startsWith("---\r\n")) {
    fail(file, "missing YAML front matter")
  }
  const end = text.indexOf("\n---", 4)
  if (end === -1) fail(file, "unterminated YAML front matter")
  const yaml = text.slice(4, end).replace(/\r/g, "")
  const body = text.slice(end + 4).replace(/^\r?\n/, "")
  const data = {}
  for (const line of yaml.split("\n")) {
    if (!line.trim() || line.trim().startsWith("#")) continue
    const match = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/)
    if (!match) fail(file, `invalid front matter line: ${line}`)
    data[match[1]] = parseScalar(match[2])
  }
  return {data, body, source: text}
}

function validDate(value) {
  if (!DATE.test(value)) return false
  const [y, m, d] = value.split("-").map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d))
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d
}

export function validateArticle(article, file, {strict}) {
  const {data, source} = article
  const errors = []
  for (const key of REQUIRED) {
    if (!data[key]) errors.push(`missing ${key}`)
  }
  if (data.slug && !SLUG.test(data.slug)) errors.push("slug must be lowercase kebab-case")
  if (data.slug && basename(file, ".md") !== data.slug) errors.push("slug must match the filename")
  if (data.host && !HOSTS[data.host]) errors.push("host must be thirdaxis or shootless")
  if (data.date && !validDate(data.date)) errors.push("date must be YYYY-MM-DD")
  if (data.updated && !validDate(data.updated)) errors.push("updated must be YYYY-MM-DD")
  if (data.hero_image && !(data.hero_image.startsWith("https://") || data.hero_image.startsWith("/"))) {
    errors.push("hero_image must be an absolute https URL or a site path")
  }
  if (data.status === "approved" && source.includes(PLACEHOLDER)) {
    errors.push("approved article still contains a [Tim: placeholder")
  }
  if (strict && errors.length) fail(file, errors.join("; "))
  return errors
}

export function isApproved(article) {
  return article.data.status === "approved"
}

export function loadArticles(dir) {
  if (!existsSync(dir)) return []
  const files = readdirSync(dir).filter((name) => name.endsWith(".md") && name !== "README.md").sort()
  const articles = []
  const seen = new Set()
  for (const name of files) {
    const file = join(dir, name)
    const parsed = parseArticle(readFileSync(file, "utf8"), name)
    parsed.file = name
    parsed.path = file
    if (parsed.data.slug) {
      if (seen.has(parsed.data.slug)) fail(name, `duplicate slug ${parsed.data.slug}`)
      seen.add(parsed.data.slug)
    }
    articles.push(parsed)
  }
  return articles
}

export function selectArticles(articles, mode) {
  const drafts = showDrafts(mode)
  const selected = []
  for (const article of articles) {
    const approved = isApproved(article)
    if (approved) {
      validateArticle(article, article.file, {strict: true})
      selected.push(article)
      continue
    }
    if (!drafts) continue
    const errors = validateArticle(article, article.file, {strict: false})
    if (errors.length) {
      console.warn(`Journal: skipping draft ${article.file}: ${errors.join("; ")}`)
      continue
    }
    selected.push(article)
  }
  return selected.sort((a, b) => {
    if (a.data.date === b.data.date) return a.data.slug.localeCompare(b.data.slug)
    return a.data.date < b.data.date ? 1 : -1
  })
}

export function canonicalUrl(article) {
  return `${HOSTS[article.data.host].origin}/journal/${article.data.slug}`
}

export function resolveHero(article) {
  const src = article.data.hero_image
  if (src.startsWith("https://")) return src
  return `${HOSTS[article.data.host].origin}${src}`
}

export function localHero(article) {
  const src = article.data.hero_image
  if (src.startsWith("/") ) return src
  try {
    const url = new URL(src)
    if (url.origin === SITE) return url.pathname
  } catch {}
  return src
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
}

function safeHref(href) {
  return href.startsWith("/") || href.startsWith("https://") || href.startsWith("mailto:")
}

function inline(text) {
  let html = escapeHtml(text)
  html = html.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, href) => {
    if (!(href.startsWith("/") || href.startsWith("https://"))) return alt
    return `<img src="${href}" alt="${alt}" loading="lazy" decoding="async">`
  })
  html = html.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => {
    if (!safeHref(href)) return label
    const ext = href.startsWith("https://") && !href.startsWith(SITE) ? ' target="_blank" rel="noopener"' : ""
    return `<a href="${href}"${ext}>${label}</a>`
  })
  html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
  html = html.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, "$1<em>$2</em>")
  return html
}

function isListItem(line) {
  return /^\s*[-*]\s+/.test(line) || /^\s*\d+\.\s+/.test(line)
}

function isBlockStart(line) {
  return /^#{2,3}\s+/.test(line) || isListItem(line) || /^>\s?/.test(line) || /^!\[[^\]]*\]\([^)\s]+\)$/.test(line.trim())
}

export function renderMarkdown(markdown) {
  const lines = markdown.replace(/\r/g, "").split("\n")
  const out = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) {
      i++
      continue
    }
    const heading = line.match(/^(#{2,3})\s+(.*)$/)
    if (heading) {
      const level = heading[1].length
      out.push(`<h${level}>${inline(heading[2])}</h${level}>`)
      i++
      continue
    }
    if (/^>\s?/.test(line)) {
      const quote = []
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        quote.push(lines[i].replace(/^>\s?/, ""))
        i++
      }
      out.push(`<blockquote>${renderMarkdown(quote.join("\n"))}</blockquote>`)
      continue
    }
    const image = line.trim().match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/)
    if (image) {
      out.push(`<figure class="journal-figure">${inline(line.trim())}</figure>`)
      i++
      continue
    }
    if (/^\s*[-*]\s+/.test(line)) {
      const items = []
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(`<li>${inline(lines[i].replace(/^\s*[-*]\s+/, ""))}</li>`)
        i++
      }
      out.push(`<ul>${items.join("")}</ul>`)
      continue
    }
    if (/^\s*\d+\.\s+/.test(line)) {
      const items = []
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(`<li>${inline(lines[i].replace(/^\s*\d+\.\s+/, ""))}</li>`)
        i++
      }
      out.push(`<ol>${items.join("")}</ol>`)
      continue
    }
    const para = [line]
    i++
    while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i])) {
      para.push(lines[i])
      i++
    }
    out.push(`<p>${inline(para.join(" "))}</p>`)
  }
  return out.join("\n")
}

export function splitFaq(body) {
  const lines = body.replace(/\r/g, "").split("\n")
  const start = lines.findIndex((line) => /^##\s+frequently asked questions\s*$/i.test(line))
  if (start === -1) return {before: body, faq: [], after: ""}
  let end = lines.length
  for (let i = start + 1; i < lines.length; i++) {
    if (/^##\s+/.test(lines[i]) && !/^###\s+/.test(lines[i])) {
      end = i
      break
    }
  }
  const faqLines = lines.slice(start + 1, end)
  const faq = []
  let current = null
  for (const line of faqLines) {
    const question = line.match(/^###\s+(.*)$/)
    if (question) {
      if (current) faq.push(current)
      current = {question: question[1].trim(), answer: []}
      continue
    }
    if (current) current.answer.push(line)
  }
  if (current) faq.push(current)
  return {
    before: lines.slice(0, start).join("\n"),
    faq: faq.map((item) => ({
      question: item.question,
      answer: item.answer.join("\n").trim(),
    })).filter((item) => item.question && item.answer),
    after: lines.slice(end).join("\n"),
  }
}

function formatDate(value) {
  const [y, m, d] = value.split("-").map(Number)
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  })
}

function pageShell({title, description, canonical, robots, image, jsonLd, body, ogType = "website"}) {
  const ld = jsonLd.map((item) => `<script type="application/ld+json">${JSON.stringify(item).replaceAll("<", "\\u003c")}</script>`).join("\n")
  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
<link rel="canonical" href="${escapeHtml(canonical)}">
<meta name="robots" content="${escapeHtml(robots)}">
<meta name="theme-color" content="#0a0a0c">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="Third Axis Creative">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:url" content="${escapeHtml(canonical)}">
<meta property="og:image" content="${escapeHtml(image)}">
<meta property="og:locale" content="en_GB">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/css/services.css">
<link rel="stylesheet" href="/css/journal.css">
<link rel="stylesheet" href="/assets/shared-nav.css">
${ld}
</head>
<body>
<script src="/assets/shared-nav.js"></script>
<a class="skip" href="#main">Skip to content</a>
${body}
${footer()}
</body>
</html>
`
}

function footer() {
  return `<footer class="sfoot">
  <div class="wrap fgrid">
    <div><a href="/" class="wm"><span>THIRD AXIS</span><span>CREATIVE&nbsp;<b>//</b></span></a>
      <p class="muted">Production studio · Peterborough, UK<br><a href="/about">About the studio</a><br><a href="/journal">Journal</a><br><a href="/values">Our values</a><br><a href="mailto:hello@thirdaxis.co.uk">hello@thirdaxis.co.uk</a></p></div>
    <nav aria-label="Services"><h2 class="fh">Services</h2><ul>
      <li><a href="/production-management">Production management</a></li>
      <li><a href="/ai-workflow-automation">AI &amp; workflow automation</a></li>
      <li><a href="/fashion-photography">Fashion &amp; product photography</a></li>
      <li><a href="/retouching">Retouching &amp; post-production</a></li>
      <li><a href="/3d-product-rendering">3D &amp; CGI product rendering</a></li>
      <li><a href="/sample-management-system">Sample management systems</a></li>
    </ul></nav>
    <div><h2 class="fh">Studio family</h2><p class="fl"><a href="https://www.shootless.co.uk/" target="_blank" rel="noopener">Shootless</a> <a href="https://shop.thirdaxis.co.uk/" target="_blank" rel="noopener">OFF SET</a></p><h2 class="fh">Follow</h2><p class="fl"><a href="https://www.instagram.com/thisisthirdaxis/" target="_blank" rel="noopener">Instagram</a> <a href="https://www.linkedin.com/company/third-axis-creative/" target="_blank" rel="noopener">LinkedIn</a></p></div>
  </div>
  <p class="wrap copy">© 2026 Third Axis Creative</p>
  <p class="company-line">Third Axis Creative Ltd · Registered in England and Wales No. 17608486 · Registered office: 82a James Carter Road, Mildenhall, United Kingdom, IP28 7DE</p>
</footer>`
}

function articleHref(article, mode) {
  if (!isApproved(article) && showDrafts(mode) && article.data.host === HOST) {
    return `/journal/${article.data.slug}`
  }
  return canonicalUrl(article)
}

export function renderIndex(articles, mode) {
  const items = articles.map((article) => {
    const draft = !isApproved(article)
    const host = HOSTS[article.data.host].name
    return `<article class="journal-card">
      <a class="journal-card-link" href="${escapeHtml(articleHref(article, mode))}">
        <img src="${escapeHtml(article.data.host === HOST ? localHero(article) : resolveHero(article))}" alt="${escapeHtml(article.data.hero_alt)}" loading="lazy" decoding="async">
        <div class="journal-card-body">
          <p class="eyebrow">${escapeHtml(host)}${draft ? " · Draft" : ""} · ${escapeHtml(formatDate(article.data.date))}</p>
          <h2>${escapeHtml(article.data.title)}</h2>
          <p>${escapeHtml(article.data.description)}</p>
        </div>
      </a>
    </article>`
  }).join("\n")

  const empty = `<div class="journal-empty">
    <h2>No articles yet.</h2>
    <p>There is nothing to read here yet. Please check back soon.</p>
  </div>`

  const hasDraft = articles.some((article) => !isApproved(article))
  const previewNote = hasDraft
    ? `<p class="journal-draft-note">Some of the articles below are drafts.</p>`
    : ""

  const body = `<main id="main" class="journal">
<nav class="wrap crumbs" aria-label="Breadcrumb"><a href="/">Third Axis Creative</a> / <span aria-current="page">Journal</span></nav>
<section class="wrap hero">
  <p class="eyebrow">Journal</p>
  <h1>Journal.</h1>
  <p class="lead">Notes on photography, 3D, production and the day-to-day work of a studio.</p>
</section>
<section class="wrap journal-index">
  ${previewNote}
  ${articles.length ? `<div class="journal-list">${items}</div>` : empty}
</section>
</main>`

  return pageShell({
    title: "Journal | Third Axis Creative",
    description: "Practical articles from Third Axis Creative and Shootless on photography, 3D, production and studio workflow.",
    canonical: `${SITE}/journal`,
    robots: hasDraft ? "noindex, nofollow" : "index, follow, max-image-preview:large",
    image: `${SITE}/og-image.png`,
    jsonLd: [
      {"@context": "https://schema.org", "@type": "CollectionPage", name: "Journal", url: `${SITE}/journal`, isPartOf: {"@id": `${SITE}/#organization`}},
      {"@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
        {"@type": "ListItem", position: 1, name: "Third Axis Creative", item: `${SITE}/`},
        {"@type": "ListItem", position: 2, name: "Journal", item: `${SITE}/journal`},
      ]},
    ],
    body,
  })
}

export function articleJsonLd(article) {
  const url = canonicalUrl(article)
  const image = resolveHero(article)
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.data.title,
    description: article.data.description,
    image,
    datePublished: article.data.date,
    dateModified: article.data.updated || article.data.date,
    author: {
      "@type": "Person",
      name: "Tim Durkin",
      url: "https://www.thirdaxis.co.uk/about",
    },
    publisher: {
      "@type": "Organization",
      name: "Third Axis Creative",
      url: `${SITE}/`,
      logo: `${SITE}/favicon.svg`,
      "@id": `${SITE}/#organization`,
    },
    mainEntityOfPage: url,
  }
}

export function faqJsonLd(faq) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {"@type": "Answer", text: item.answer.replace(/\s+/g, " ").trim()},
    })),
  }
}

export function renderArticle(article, _mode) {
  const draft = !isApproved(article)
  const {before, faq, after} = splitFaq(article.body)
  const faqHtml = faq.length
    ? `<section class="wrap block faq" id="faq"><h2>Frequently asked questions</h2>${faq.map((item) => `<details><summary>${escapeHtml(item.question)}</summary>${renderMarkdown(item.answer)}</details>`).join("\n")}</section>`
    : ""
  const service = article.data.service_url
    ? `<p class="journal-service"><a class="btn" href="${escapeHtml(article.data.service_url)}">Related service</a></p>`
    : ""
  const draftBanner = draft
    ? `<div class="wrap"><p class="journal-draft-banner" role="status">Draft</p></div>`
    : ""
  const title = article.data.seo_title || article.data.title
  const canonical = canonicalUrl(article)
  const jsonLd = [articleJsonLd(article)]
  if (faq.length) jsonLd.push(faqJsonLd(faq))
  jsonLd.push({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {"@type": "ListItem", position: 1, name: "Third Axis Creative", item: `${SITE}/`},
      {"@type": "ListItem", position: 2, name: "Journal", item: `${SITE}/journal`},
      {"@type": "ListItem", position: 3, name: article.data.title, item: canonical},
    ],
  })

  const body = `<main id="main" class="journal journal-article">
<nav class="wrap crumbs" aria-label="Breadcrumb"><a href="/">Third Axis Creative</a> / <a href="/journal">Journal</a> / <span aria-current="page">${escapeHtml(article.data.title)}</span></nav>
${draftBanner}
<article>
<section class="wrap hero">
  <p class="eyebrow">Journal · ${escapeHtml(formatDate(article.data.date))}${article.data.updated ? ` · Updated ${escapeHtml(formatDate(article.data.updated))}` : ""}</p>
  <h1>${escapeHtml(article.data.title)}</h1>
  <p class="byline"><a href="https://www.thirdaxis.co.uk/about">Tim Durkin</a>, Founder &amp; Creative Director, Third Axis Creative</p>
</section>
<figure class="wrap journal-hero">
  <img src="${escapeHtml(localHero(article))}" alt="${escapeHtml(article.data.hero_alt)}" width="1200" height="800" decoding="async">
  <figcaption>${escapeHtml(article.data.hero_caption)}</figcaption>
</figure>
<div class="wrap prose journal-body">
${renderMarkdown(before)}
</div>
${faqHtml}
${after.trim() ? `<div class="wrap prose journal-body">${renderMarkdown(after)}</div>` : ""}
${service}
</article>
</main>`

  return pageShell({
    title: `${title} | Third Axis Creative`,
    description: article.data.description,
    canonical,
    robots: draft ? "noindex, nofollow" : "index, follow, max-image-preview:large",
    image: resolveHero(article),
    jsonLd,
    body,
    ogType: "article",
  })
}

export function renderRedirect(article, _mode) {
  const url = canonicalUrl(article)
  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<title>Redirecting to ${escapeHtml(HOSTS[article.data.host].name)}</title>
<link rel="canonical" href="${escapeHtml(url)}">
<meta name="robots" content="noindex, follow">
<meta http-equiv="refresh" content="0;url=${escapeHtml(url)}">
</head>
<body>
<p>This article is published on <a href="${escapeHtml(url)}">${escapeHtml(HOSTS[article.data.host].name)}</a>.</p>
</body>
</html>
`
}

export function sitemapEntries(articles) {
  const hosted = articles.filter((article) => isApproved(article) && article.data.host === HOST)
  const newest = hosted[0]?.data.updated || hosted[0]?.data.date || "2026-12-27"
  const entries = [
    `  <url><loc>${SITE}/journal</loc><lastmod>${newest}</lastmod></url>`,
    ...hosted.map((article) => `  <url><loc>${canonicalUrl(article)}</loc><lastmod>${article.data.updated || article.data.date}</lastmod></url>`),
  ]
  return entries
}

export function updateSitemap(xml, articles) {
  let next = xml
  const extras = [
    [`${SITE}/work/offset-case-study`, `  <url><loc>${SITE}/work/offset-case-study</loc><lastmod>2026-12-02</lastmod></url>`],
    [`${SITE}/work/lunette-case-study`, `  <url><loc>${SITE}/work/lunette-case-study</loc><lastmod>2026-12-02</lastmod></url>`],
    [`${SITE}/journal`, null],
  ]
  for (const [loc, line] of extras) {
    if (line && !next.includes(`<loc>${loc}</loc>`)) {
      next = next.replace("</urlset>", `${line}\n</urlset>`)
    }
  }
  next = next.replace(/\n?  <url><loc>https:\/\/www\.thirdaxis\.co\.uk\/journal(?:\/[^<]*)?<\/loc>[\s\S]*?<\/url>\n?/g, "\n")
  const block = sitemapEntries(articles).join("\n")
  return next.replace("</urlset>", `${block}\n</urlset>`)
}

export function writeJournalSite({contentDir, outDir, sitemapPath, mode}) {
  const articles = selectArticles(loadArticles(contentDir), mode)
  mkdirSync(join(outDir, "journal"), {recursive: true})
  writeFileSync(join(outDir, "journal.html"), renderIndex(articles, mode))

  const journalDir = join(outDir, "journal")
  if (existsSync(journalDir)) {
    for (const name of readdirSync(journalDir)) {
      rmSync(join(journalDir, name), {recursive: true, force: true})
    }
  }

  for (const article of articles) {
    const html = article.data.host === HOST ? renderArticle(article, mode) : renderRedirect(article)
    writeFileSync(join(outDir, "journal", `${article.data.slug}.html`), html)
  }

  if (sitemapPath && existsSync(sitemapPath)) {
    writeFileSync(sitemapPath, updateSitemap(readFileSync(sitemapPath, "utf8"), articles))
  }

  return articles
}

export function renderJournalRequest(contentDir, pathname, mode) {
  const articles = selectArticles(loadArticles(contentDir), mode)
  const path = pathname.replace(/\/+$/, "") || "/"
  if (path === "/journal") return {status: 200, html: renderIndex(articles, mode)}
  const match = path.match(/^\/journal\/([a-z0-9]+(?:-[a-z0-9]+)*)$/)
  if (!match) return null
  const article = articles.find((item) => item.data.slug === match[1])
  if (!article) return {status: 404, html: "Not found"}
  if (article.data.host !== HOST) return {status: 200, html: renderRedirect(article), redirect: canonicalUrl(article)}
  return {status: 200, html: renderArticle(article, mode)}
}
