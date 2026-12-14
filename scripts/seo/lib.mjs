// Shared SEO helpers: registries, content hashing, lastmod resolution and HTML inspection.
import {createHash} from 'node:crypto';
import {readFileSync, existsSync, statSync, readdirSync} from 'node:fs';
import {join, dirname, relative} from 'node:path';
import {fileURLToPath} from 'node:url';
import {parse} from 'node-html-parser';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const INDEXNOW_KEY = 'a5d4f29f573593e3c2873e92eb12d7fd';
const readJson = p => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));

export function registries() {
  const site = readJson('seo/pages.json');
  const featured = readJson('src/featured-projects.json');
  const lock = existsSync(join(ROOT, 'seo/lastmod.json')) ? readJson('seo/lastmod.json') : {};
  return {origin: site.origin, pages: site.pages, projects: featured.projects, lock};
}

function files(path) {
  const abs = join(ROOT, path);
  if (!existsSync(abs)) throw new Error(`SEO registry source missing: ${path}`);
  if (!statSync(abs).isDirectory()) return [path];
  return readdirSync(abs, {recursive: true}).map(f => join(path, String(f)))
    .filter(f => statSync(join(ROOT, f)).isFile()).sort();
}

// Content fingerprint of a sitemap entry: its source files plus (for projects) its registry record.
export function fingerprint(sources, extra = '') {
  const h = createHash('sha256');
  for (const f of sources.flatMap(files)) {
    h.update(relative(ROOT, join(ROOT, f)).replaceAll('\\', '/'));
    h.update('\0');
    h.update(readFileSync(join(ROOT, f)));
    h.update('\0');
  }
  h.update(extra);
  return h.digest('hex');
}

// Every URL that belongs in the sitemap (published only), with its sources and fingerprint.
export function entries({pages, projects}) {
  const out = pages.map(p => ({path: p.path, built: p.built, sources: p.sources, kind: 'page'}));
  for (const p of projects) {
    if (p.status !== 'published') continue;
    const meta = JSON.stringify({...p, relatedPages: undefined});
    out.push({path: p.path, built: builtFile(p.path), sources: p.files, kind: 'project', project: p, extra: meta});
    for (const r of p.relatedPages || [])
      out.push({path: r.path, built: builtFile(r.path), sources: r.files, kind: 'project-related', project: p, extra: ''});
  }
  for (const e of out) e.hash = fingerprint(e.sources, e.extra || '');
  return out;
}
export const builtFile = path => path === '/' ? 'index.html' : path.slice(1) + '.html';

// A recorded lastmod is only trusted when the content fingerprint still matches it. Anything
// changed since the last stamp is dated to the build (the moment the change goes live).
export function lastmod(entry, lock, buildDate) {
  const rec = lock[entry.path];
  return rec && rec.hash === entry.hash ? {date: rec.lastmod, stale: false} : {date: buildDate, stale: true};
}

const SKIP = new Set(['script', 'style', 'noscript', 'template', 'svg']);
function visibleText(node) {
  if (node.nodeType === 3) return node.rawText;
  if (SKIP.has(node.rawTagName?.toLowerCase())) return '';
  return node.childNodes.map(visibleText).join(' ');
}
const decode = s => s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

export function inspect(html, origin) {
  const doc = parse(html, {comment: false});
  const attr = (sel, a) => doc.querySelector(sel)?.getAttribute(a) ?? null;
  const jsonld = doc.querySelectorAll('script[type="application/ld+json"]').map(s => {
    try { return {ok: true, value: JSON.parse(s.textContent)}; } catch (e) { return {ok: false, error: e.message}; }
  });
  const types = jsonld.filter(j => j.ok).flatMap(j => [].concat(j.value['@graph'] || j.value)).filter(Boolean);
  const images = doc.querySelectorAll('img').filter(i => i.getAttribute('src')).map(i => ({
    src: i.getAttribute('src'), alt: i.getAttribute('alt'),
    decorative: i.getAttribute('aria-hidden') === 'true' || i.getAttribute('role') === 'presentation',
  }));
  const links = doc.querySelectorAll('a[href]').map(a => a.getAttribute('href'))
    .map(h => { try { const u = new URL(h, origin + '/'); return u.origin === origin ? u.pathname.replace(/\/$/, '') || '/' : null; } catch { return null; } })
    .filter(Boolean);
  const body = doc.querySelector('body') || doc;
  return {
    title: decode(doc.querySelector('title')?.textContent.trim() || ''),
    description: decode(attr('meta[name="description"]', 'content') || ''),
    canonical: attr('link[rel="canonical"]', 'href'),
    robots: (attr('meta[name="robots"]', 'content') || '').toLowerCase(),
    ogImage: attr('meta[property="og:image"]', 'content'),
    h1: doc.querySelectorAll('h1').length,
    jsonld, types, images, links: [...new Set(links)],
    text: decode(visibleText(body)).replace(/\s+/g, ' ').trim(),
  };
}

export const xmlEscape = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
