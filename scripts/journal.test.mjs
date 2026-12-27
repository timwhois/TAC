import {mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, existsSync, readdirSync} from "node:fs"
import {tmpdir} from "node:os"
import {join} from "node:path"
import {describe, it, before, after} from "node:test"
import assert from "node:assert/strict"
import {
  loadArticles,
  selectArticles,
  writeJournalSite,
  renderJournalRequest,
  updateSitemap,
  articleJsonLd,
  canonicalUrl,
} from "./journal.mjs"

const ROOT_SITEMAP = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://www.thirdaxis.co.uk/</loc></url>
  <url><loc>https://www.thirdaxis.co.uk/work</loc></url>
</urlset>
`

function article({slug, host = "thirdaxis", status = "approved", date = "2027-01-04", title, extra = "", body = "Body copy.", hero = "https://www.thirdaxis.co.uk/portfolio/sample-system-concept-1200.webp"}) {
  return `---
title: "${title || slug}"
description: "Summary for ${slug}."
slug: ${slug}
host: ${host}
date: ${date}
status: ${status}
hero_image: "${hero}"
hero_alt: "Alt for ${slug}"
hero_caption: "Caption for ${slug}"
${extra}---

${body}

## Frequently asked questions

### Is this a question?

Yes, this is the answer.
`
}

function writeContent(dir, files) {
  mkdirSync(dir, {recursive: true})
  for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, name), text)
}

describe("journal approval gate", () => {
  let dir
  before(() => {
    dir = mkdtempSync(join(tmpdir(), "journal-approve-"))
    writeContent(dir, {
      "README.md": "# docs\n",
      "live-piece.md": article({slug: "live-piece", title: "Live piece"}),
      "hidden-draft.md": article({slug: "hidden-draft", status: "draft", title: "Hidden draft", body: "Secret draft sentence."}),
    })
  })
  after(() => rmSync(dir, {recursive: true, force: true}))

  it("treats README as documentation and publishes only approved articles in production", () => {
    const loaded = loadArticles(dir)
    assert.equal(loaded.length, 2)
    const selected = selectArticles(loaded, "production")
    assert.deepEqual(selected.map((item) => item.data.slug), ["live-piece"])
  })

  it("shows drafts in preview and local dev", () => {
    const loaded = loadArticles(dir)
    assert.equal(selectArticles(loaded, "preview").length, 2)
    assert.equal(selectArticles(loaded, "dev").length, 2)
  })

  it("keeps draft copy out of a production build", () => {
    const out = mkdtempSync(join(tmpdir(), "journal-out-"))
    const sitemap = join(out, "sitemap.xml")
    writeFileSync(sitemap, ROOT_SITEMAP)
    writeJournalSite({contentDir: dir, outDir: out, sitemapPath: sitemap, mode: "production"})
    const index = readFileSync(join(out, "journal", "index.html"), "utf8")
    assert.match(index, /Live piece/)
    assert.doesNotMatch(index, /Hidden draft/)
    assert.doesNotMatch(index, /Secret draft sentence/)
    assert.equal(existsSync(join(out, "journal", "hidden-draft", "index.html")), false)
    const live = readFileSync(join(out, "journal", "live-piece", "index.html"), "utf8")
    assert.match(live, /Live piece/)
    rmSync(out, {recursive: true, force: true})
  })

  it("fails the build when an approved article still contains a [Tim: placeholder", () => {
    const bad = mkdtempSync(join(tmpdir(), "journal-placeholder-"))
    writeContent(bad, {
      "needs-tim.md": article({
        slug: "needs-tim",
        body: "Intro.\n\n[Tim: add example. Keep it general.]",
      }),
    })
    assert.throws(() => selectArticles(loadArticles(bad), "production"), /\[Tim: placeholder/)
    rmSync(bad, {recursive: true, force: true})
  })

  it("fails the build when an approved article has invalid front matter", () => {
    const bad = mkdtempSync(join(tmpdir(), "journal-invalid-"))
    writeContent(bad, {
      "broken-piece.md": article({slug: "broken-piece"}).replace("host: thirdaxis", "host: elsewhere"),
    })
    assert.throws(() => selectArticles(loadArticles(bad), "production"), /host must be thirdaxis or shootless/)
    rmSync(bad, {recursive: true, force: true})
  })
})

describe("journal host-only routing and cross-listing", () => {
  let dir
  before(() => {
    dir = mkdtempSync(join(tmpdir(), "journal-host-"))
    writeContent(dir, {
      "studio-notes.md": article({slug: "studio-notes", host: "thirdaxis", date: "2027-01-18", title: "Studio notes"}),
      "ghost-mannequin.md": article({
        slug: "ghost-mannequin",
        host: "shootless",
        date: "2027-01-11",
        title: "Ghost mannequin",
        hero: "/images/ghost.webp",
        body: "Shootless body that must not be published on Third Axis.",
      }),
    })
  })
  after(() => rmSync(dir, {recursive: true, force: true}))

  it("lists both hosts on the index, newest first, with canonical links", () => {
    const html = renderJournalRequest(dir, "/journal", "production").html
    const studio = html.indexOf("Studio notes")
    const ghost = html.indexOf("Ghost mannequin")
    assert.ok(studio !== -1 && ghost !== -1 && studio < ghost)
    assert.match(html, /Third Axis/)
    assert.match(html, /Shootless/)
    assert.match(html, /https:\/\/www\.thirdaxis\.co\.uk\/journal\/studio-notes/)
    assert.match(html, /https:\/\/www\.shootless\.co\.uk\/journal\/ghost-mannequin/)
    assert.match(html, /https:\/\/www\.shootless\.co\.uk\/images\/ghost\.webp/)
  })

  it("serves a Third Axis article and does not publish a Shootless article body", () => {
    const hosted = renderJournalRequest(dir, "/journal/studio-notes", "production")
    assert.equal(hosted.status, 200)
    assert.match(hosted.html, /Studio notes/)
    assert.match(hosted.html, /rel="canonical" href="https:\/\/www\.thirdaxis\.co\.uk\/journal\/studio-notes"/)

    const other = renderJournalRequest(dir, "/journal/ghost-mannequin", "production")
    assert.equal(other.redirect, "https://www.shootless.co.uk/journal/ghost-mannequin")
    assert.match(other.html, /https:\/\/www\.shootless\.co\.uk\/journal\/ghost-mannequin/)
    assert.doesNotMatch(other.html, /Shootless body that must not be published on Third Axis/)
    assert.doesNotMatch(other.html, /"@type":"Article"/)
  })
})

describe("journal structured data and sitemap", () => {
  it("emits Article JSON-LD with Tim Durkin as author", () => {
    const dir = mkdtempSync(join(tmpdir(), "journal-ld-"))
    writeContent(dir, {"sample-care.md": article({slug: "sample-care", title: "Sample care", extra: "updated: 2027-01-06\nseo_title: \"Sample care SEO\"\n"})})
    const html = renderJournalRequest(dir, "/journal/sample-care", "production").html
    assert.match(html, /<title>Sample care SEO \| Third Axis Creative<\/title>/)
    assert.match(html, /<meta name="description" content="Summary for sample-care.">/)
    assert.match(html, /Tim Durkin/)
    assert.match(html, /href="https:\/\/www\.thirdaxis\.co\.uk\/about"/)
    assert.match(html, /Caption for sample-care/)
    assert.match(html, /Frequently asked questions/)
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)].map((match) => JSON.parse(match[1]))
    const articleLd = blocks.find((item) => item["@type"] === "Article")
    assert.equal(articleLd.headline, "Sample care")
    assert.equal(articleLd.author.name, "Tim Durkin")
    assert.equal(articleLd.author.url, "https://www.thirdaxis.co.uk/about")
    assert.equal(articleLd.datePublished, "2027-01-04")
    assert.equal(articleLd.dateModified, "2027-01-06")
    assert.equal(articleLd.mainEntityOfPage, "https://www.thirdaxis.co.uk/journal/sample-care")
    assert.equal(articleLd.publisher.name, "Third Axis Creative")
    const faqLd = blocks.find((item) => item["@type"] === "FAQPage")
    assert.equal(faqLd.mainEntity[0].name, "Is this a question?")
    const parsed = loadArticles(dir)[0]
    assert.equal(articleJsonLd(parsed).author["@type"], "Person")
    assert.equal(canonicalUrl(parsed), "https://www.thirdaxis.co.uk/journal/sample-care")
    rmSync(dir, {recursive: true, force: true})
  })

  it("adds /journal, hosted approved articles and the two case studies to the sitemap", () => {
    const dir = mkdtempSync(join(tmpdir(), "journal-map-"))
    writeContent(dir, {
      "hosted-live.md": article({slug: "hosted-live", host: "thirdaxis", date: "2027-01-18"}),
      "hosted-draft.md": article({slug: "hosted-draft", host: "thirdaxis", status: "draft"}),
      "other-live.md": article({slug: "other-live", host: "shootless", date: "2027-01-11"}),
    })
    const xml = updateSitemap(ROOT_SITEMAP, selectArticles(loadArticles(dir), "production"))
    assert.match(xml, /https:\/\/www\.thirdaxis\.co\.uk\/journal</)
    assert.match(xml, /https:\/\/www\.thirdaxis\.co\.uk\/journal\/hosted-live/)
    assert.match(xml, /<lastmod>2027-01-18<\/lastmod>/)
    assert.doesNotMatch(xml, /hosted-draft/)
    assert.doesNotMatch(xml, /other-live/)
    assert.match(xml, /https:\/\/www\.thirdaxis\.co\.uk\/work\/offset-case-study/)
    assert.match(xml, /https:\/\/www\.thirdaxis\.co\.uk\/work\/lunette-case-study/)
    rmSync(dir, {recursive: true, force: true})
  })

  it("marks preview drafts noindex and keeps them out of the sitemap", () => {
    const dir = mkdtempSync(join(tmpdir(), "journal-preview-"))
    const out = mkdtempSync(join(tmpdir(), "journal-preview-out-"))
    writeContent(dir, {"review-me.md": article({slug: "review-me", status: "draft", title: "Review me"})})
    const sitemap = join(out, "sitemap.xml")
    writeFileSync(sitemap, ROOT_SITEMAP)
    writeJournalSite({contentDir: dir, outDir: out, sitemapPath: sitemap, mode: "preview"})
    const html = readFileSync(join(out, "journal", "review-me", "index.html"), "utf8")
    assert.match(html, /noindex, nofollow/)
    assert.match(html, /Draft/)
    const index = readFileSync(join(out, "journal", "index.html"), "utf8")
    assert.match(index, /Review me/)
    assert.match(index, /Draft/)
    const xml = readFileSync(sitemap, "utf8")
    assert.doesNotMatch(xml, /review-me/)
    assert.equal(readdirSync(join(out, "journal")).includes("review-me"), true)
    rmSync(dir, {recursive: true, force: true})
    rmSync(out, {recursive: true, force: true})
  })
})
