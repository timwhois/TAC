#!/usr/bin/env node
import {resolve} from "node:path"
import {journalMode, writeJournalSite} from "./journal.mjs"

const mode = journalMode()
const articles = writeJournalSite({
  contentDir: resolve("content/journal"),
  outDir: resolve("dist"),
  sitemapPath: resolve("dist/sitemap.xml"),
  mode,
})
const hosted = articles.filter((article) => article.data.host === "thirdaxis" && article.data.status === "approved")
console.log(`journal: ${mode}; ${articles.length} listed; ${hosted.length} hosted approved`)
