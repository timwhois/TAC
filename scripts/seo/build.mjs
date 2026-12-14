#!/usr/bin/env node
// Post-build SEO step (runs inside `npm run build`, so every deploy is validated):
//  1. removes unpublished (draft) featured-project pages from dist/
//  2. injects registry-driven JSON-LD into featured-project pages
//  3. generates dist/sitemap.xml from seo/pages.json + src/featured-projects.json
//  4. validates every sitemap URL and the sitemap itself; any error fails the build.
import {readFileSync, writeFileSync, existsSync, rmSync, readdirSync} from 'node:fs';
import {join} from 'node:path';
import {XMLValidator, XMLParser} from 'fast-xml-parser';
import {ROOT, INDEXNOW_KEY, registries, entries, lastmod, inspect, builtFile, xmlEscape} from './lib.mjs';

const DIST = join(ROOT, 'dist');
const reg = registries();
const {origin} = reg;
const buildDate = new Date().toISOString().slice(0, 10);
const errors = [], warnings = [];
const err = (path, msg) => errors.push(`${path}: ${msg}`);
const warn = (path, msg) => warnings.push(`${path}: ${msg}`);
const abs = path => origin + (path === '/' ? '/' : path);
const MARKER = '<!--seo:jsonld-->';
const site = {'@type': 'WebSite', name: 'Third Axis Creative', url: `${origin}/`};

// 1. Unpublished projects are not deployed at all.
const drafts = reg.projects.filter(p => p.status !== 'published');
for (const p of reg.projects) {
  if (!['published', 'draft'].includes(p.status)) err(p.path, `status must be "published" or "draft" (got ${JSON.stringify(p.status)})`);
  if (!/^[a-z0-9-]+$/.test(p.slug || '')) err(p.path, 'slug must be lowercase letters, digits and hyphens');
  if (!/^\/[a-z0-9/-]+$/.test(p.path || '') || p.path.endsWith('/')) err(String(p.path), 'path must be a clean absolute URL path without a trailing slash');
}
const dupSlug = reg.projects.map(p => p.slug).filter((s, i, a) => a.indexOf(s) !== i);
if (dupSlug.length) err('src/featured-projects.json', `duplicate slugs: ${dupSlug.join(', ')}`);
const draftPaths = new Set(drafts.flatMap(p => [p.path, ...(p.relatedPages || []).map(r => r.path)]));
for (const path of draftPaths) rmSync(join(DIST, builtFile(path)), {force: true});

// 2 + 3. Resolve entries, dates and structured data.
const list = entries(reg);
const seen = new Set();
for (const e of list) { if (seen.has(e.path)) err(e.path, 'listed twice in the SEO registries'); seen.add(e.path); }
const stale = [];
const read = e => {
  const file = join(DIST, e.built);
  if (!existsSync(file)) { err(e.path, `built file dist/${e.built} is missing (URL would return 404)`); return null; }
  return readFileSync(file, 'utf8');
};

function projectGraph(e, info) {
  const p = e.project, url = abs(p.path), org = {'@id': `${origin}/#organization`};
  const images = info.images.filter(i => i.alt && !i.decorative).map(i => new URL(i.src, origin + '/').href)
    .filter(u => u.startsWith(origin + '/'));
  if (e.kind === 'project-related') return {'@context': 'https://schema.org', '@graph': [
    {'@type': 'WebPage', '@id': `${abs(e.path)}#webpage`, url: abs(e.path), name: info.title, description: info.description,
      inLanguage: 'en-GB', dateModified: e.lastmod, creator: org, publisher: org, isPartOf: site,
      about: {'@id': `${url}#work`}},
  ]};
  return {'@context': 'https://schema.org', '@graph': [
    {'@type': 'Organization', '@id': `${origin}/#organization`, name: 'Third Axis Creative', url: `${origin}/`, logo: `${origin}/favicon.svg`},
    {'@type': 'CreativeWork', '@id': `${url}#work`, url, name: p.name, headline: info.title, description: p.description,
      inLanguage: 'en-GB', dateCreated: p.dateCreated, dateModified: e.lastmod, keywords: (p.keywords || []).join(', '),
      ...(images.length ? {image: [...new Set(images)]} : info.ogImage ? {image: info.ogImage} : {}),
      creator: org, publisher: org, isPartOf: site,
      ...(p.relatedPages?.length ? {hasPart: p.relatedPages.map(r => ({'@id': `${abs(r.path)}#webpage`}))} : {})},
    {'@type': 'BreadcrumbList', itemListElement: [
      {'@type': 'ListItem', position: 1, name: 'Third Axis Creative', item: `${origin}/`},
      {'@type': 'ListItem', position: 2, name: p.name, item: url},
    ]},
  ]};
}

const pages = new Map();
for (const e of list) {
  const lm = lastmod(e, reg.lock, buildDate);
  e.lastmod = lm.date;
  if (lm.stale) stale.push(e.path);
  let html = read(e);
  if (html === null) continue;
  if (e.kind !== 'page') {
    if (!html.includes(MARKER)) err(e.path, `missing ${MARKER} placeholder in <head> for structured data`);
    else {
      const ld = JSON.stringify(projectGraph(e, inspect(html, origin))).replace(/</g, '\\u003c');
      html = html.replace(MARKER, `<script type="application/ld+json">${ld}</script>`);
      writeFileSync(join(DIST, e.built), html);
    }
  }
  pages.set(e.path, {e, info: inspect(html, origin)});
}

// 4a. Page-level validation.
const titles = new Map(), descriptions = new Map();
for (const {e, info} of pages.values()) {
  const strict = e.kind !== 'page';
  if (info.canonical !== abs(e.path)) err(e.path, `canonical is ${JSON.stringify(info.canonical)}; expected ${abs(e.path)}`);
  if (/\bnoindex\b|\bnone\b/.test(info.robots)) err(e.path, `meta robots "${info.robots}" blocks indexing`);
  if (!info.title) err(e.path, 'missing <title>');
  else if (info.title.length < 15 || info.title.length > 70) warn(e.path, `title is ${info.title.length} characters (aim for 15–70)`);
  if (!info.description) err(e.path, 'missing meta description');
  else if (info.description.length < 70 || info.description.length > 170) warn(e.path, `meta description is ${info.description.length} characters (aim for 70–160)`);
  titles.set(info.title, [...(titles.get(info.title) || []), e.path]);
  descriptions.set(info.description, [...(descriptions.get(info.description) || []), e.path]);
  if (info.h1 !== 1) (strict ? err : warn)(e.path, `has ${info.h1} <h1> elements (expected 1)`);
  for (const j of info.jsonld) if (!j.ok) err(e.path, `invalid JSON-LD: ${j.error}`);
  for (const i of info.images) {
    if (i.alt === null) err(e.path, `image ${i.src} has no alt attribute`);
    else if (!i.alt.trim() && !i.decorative) (strict ? err : warn)(e.path, `image ${i.src} has empty alt text`);
    else if (strict && !i.decorative && i.alt.trim().length < 10) err(e.path, `image ${i.src} alt text is not descriptive ("${i.alt}")`);
  }
  if (info.text.length < 300) err(e.path, `only ${info.text.length} characters of text without JavaScript; content must be in the HTML`);
  for (const l of info.links) if (draftPaths.has(l)) err(e.path, `links to unpublished project page ${l}`);
}
for (const [t, ps] of titles) if (t && ps.length > 1) err(ps.join(', '), `duplicate title "${t}"`);
for (const [d, ps] of descriptions) if (d && ps.length > 1) err(ps.join(', '), 'duplicate meta description');

// 4b. Featured-project structure and crawlable cross-links.
const home = pages.get('/')?.info;
for (const p of reg.projects.filter(x => x.status === 'published')) {
  const page = pages.get(p.path)?.info;
  if (!page) continue;
  if (!p.name || !p.description) err(p.path, 'registry entry needs name and description');
  const work = page.types.find(t => t['@type'] === 'CreativeWork');
  if (!work || work.url !== abs(p.path)) err(p.path, 'CreativeWork structured data missing or has the wrong url');
  if (!home?.links.includes(p.path)) err(p.path, 'homepage does not link to this published project');
  for (const target of p.crossLinks || []) {
    if (!pages.has(target)) { err(p.path, `crossLinks target ${target} is not an indexable sitemap page`); continue; }
    if (!page.links.includes(target)) err(p.path, `does not link to related page ${target}`);
    if (!pages.get(target).info.links.includes(p.path)) err(target, `does not link back to featured project ${p.path}`);
  }
  if (!(p.crossLinks || []).length) warn(p.path, 'no crossLinks to commercial service pages');
  for (const r of p.relatedPages || []) {
    const rel = pages.get(r.path)?.info;
    if (rel && !rel.links.includes(p.path)) err(r.path, `does not link back to its project page ${p.path}`);
  }
}
// Unpublished pages must not be linked from anywhere else in the build either.
for (const f of readdirSync(DIST, {recursive: true}).map(String).filter(f => f.endsWith('.html'))) {
  const path = '/' + f.replace(/\\/g, '/').replace(/(index)?\.html$/, '').replace(/\/$/, '');
  if (pages.has(path || '/')) continue;
  for (const l of inspect(readFileSync(join(DIST, f), 'utf8'), origin).links)
    if (draftPaths.has(l)) err('/' + f, `links to unpublished project page ${l}`);
}

// 3 (cont.). Sitemap with image extension. Only same-origin, described images are listed.
const urls = [...pages.values()].map(({e, info}) => {
  const imgs = info.images.filter(i => i.alt?.trim() && !i.decorative && !/\.svg(\?|$)/i.test(i.src)).map(i => new URL(i.src, origin + '/').href);
  if (info.ogImage && e.kind !== 'page') imgs.push(new URL(info.ogImage, origin + '/').href);
  const own = [...new Set(imgs.filter(u => u.startsWith(origin + '/')))].slice(0, 1000);
  return `  <url>\n    <loc>${xmlEscape(abs(e.path))}</loc>\n    <lastmod>${e.lastmod}</lastmod>\n` +
    own.map(u => `    <image:image><image:loc>${xmlEscape(u)}</image:loc></image:image>\n`).join('') + '  </url>';
});
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join('\n')}\n</urlset>\n`;

// 4c. Sitemap validation.
const valid = XMLValidator.validate(xml);
if (valid !== true) err('/sitemap.xml', `XML is not well-formed: ${valid.err.msg} (line ${valid.err.line})`);
else {
  const doc = new XMLParser({ignoreAttributes: false, isArray: n => ['url', 'image:image'].includes(n)}).parse(xml);
  const set = doc.urlset;
  if (set?.['@_xmlns'] !== 'http://www.sitemaps.org/schemas/sitemap/0.9') err('/sitemap.xml', 'wrong sitemap namespace');
  if (set?.['@_xmlns:image'] !== 'http://www.google.com/schemas/sitemap-image/1.1') err('/sitemap.xml', 'wrong image namespace');
  const locs = (set?.url || []).map(u => u.loc);
  if (!locs.length || locs.length > 50000) err('/sitemap.xml', `${locs.length} URLs (must be 1–50,000)`);
  if (new Set(locs).size !== locs.length) err('/sitemap.xml', 'duplicate <loc> entries');
  for (const u of set?.url || []) {
    if (!String(u.loc).startsWith(origin + '/')) err('/sitemap.xml', `non-canonical host in ${u.loc}`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(u.lastmod) || u.lastmod > buildDate) err('/sitemap.xml', `bad lastmod ${u.lastmod} for ${u.loc}`);
  }
  if (Buffer.byteLength(xml) > 50 * 1024 * 1024) err('/sitemap.xml', 'larger than 50 MB');
}
writeFileSync(join(DIST, 'sitemap.xml'), xml);

// 4d. robots.txt must still allow crawling and point at this sitemap; IndexNow key must be served.
const robots = existsSync(join(DIST, 'robots.txt')) ? readFileSync(join(DIST, 'robots.txt'), 'utf8') : '';
if (!robots.includes(`Sitemap: ${origin}/sitemap.xml`)) err('/robots.txt', 'missing Sitemap directive');
if (/^\s*Disallow:\s*\/\s*$/m.test(robots)) err('/robots.txt', 'disallows the whole site');
const keyFile = join(DIST, `${INDEXNOW_KEY}.txt`);
if (!existsSync(keyFile) || readFileSync(keyFile, 'utf8').trim() !== INDEXNOW_KEY) err(`/${INDEXNOW_KEY}.txt`, 'IndexNow key file missing or wrong');

// Report.
console.log(`seo: sitemap.xml with ${pages.size} URLs (${list.filter(e => e.kind !== 'page').length} featured-project URLs; ${drafts.length} draft project(s) excluded)`);
if (stale.length) console.log(`seo: content changed since last stamp, dated ${buildDate}: ${stale.join(', ')}\n     run \`npm run seo:stamp\` and commit seo/lastmod.json to record these dates.`);
for (const w of warnings) console.warn('seo warning: ' + w);
if (errors.length) {
  for (const e of errors) console.error('seo ERROR: ' + e);
  console.error(`seo: ${errors.length} error(s); build failed so the site is not published with SEO defects.`);
  process.exit(1);
}
console.log('seo: validation passed');
