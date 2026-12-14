#!/usr/bin/env node
// IndexNow submitter for www.thirdaxis.co.uk (Bing, Yandex, Naver, Seznam, Yep via api.indexnow.org).
// Self-contained so it can run from any branch's GitHub Action.
//
//   node scripts/seo/indexnow.mjs --snapshot .indexnow/sitemap.json   # diff live sitemap vs snapshot, submit changes
//   node scripts/seo/indexnow.mjs --all                                # submit every sitemap URL
//   node scripts/seo/indexnow.mjs https://www.thirdaxis.co.uk/evolution # submit specific URLs
//   add --dry-run to print without submitting.
//
// Changes = URLs added to the sitemap, URLs whose <lastmod> changed, and URLs removed from the
// sitemap (unpublished pages, so engines recrawl and drop them). Without a snapshot, URLs whose
// lastmod is within the last 2 days are submitted.
import {readFileSync, writeFileSync, mkdirSync, existsSync} from 'node:fs';
import {dirname} from 'node:path';

const HOST = 'www.thirdaxis.co.uk';
const ORIGIN = `https://${HOST}`;
const KEY = 'a5d4f29f573593e3c2873e92eb12d7fd';
const KEY_LOCATION = `${ORIGIN}/${KEY}.txt`;
const args = process.argv.slice(2);
const flag = f => args.includes(f);
const opt = f => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : undefined; };
const dry = flag('--dry-run');
const snapshotPath = opt('--snapshot');
const explicit = args.filter(a => /^https:\/\//.test(a));

async function get(url) {
  const r = await fetch(url, {redirect: 'manual', headers: {'User-Agent': 'ThirdAxis-IndexNow/1.0'}, signal: AbortSignal.timeout(20000)});
  return {status: r.status, type: r.headers.get('content-type') || '', text: await r.text()};
}

// The key file must be served directly (200, no redirect) or every submission is rejected.
const key = await get(KEY_LOCATION);
if (key.status !== 200 || key.text.trim() !== KEY) {
  console.error(`indexnow: key file ${KEY_LOCATION} returned ${key.status}; not submitting`);
  process.exit(1);
}

const sm = await get(`${ORIGIN}/sitemap.xml`);
if (sm.status !== 200 || !/xml/.test(sm.type)) { console.error(`indexnow: live sitemap returned ${sm.status} ${sm.type}`); process.exit(1); }
const live = Object.fromEntries([...sm.text.matchAll(/<url>\s*<loc>([^<]+)<\/loc>\s*(?:<lastmod>([^<]+)<\/lastmod>)?/g)]
  .map(m => [m[1].replace(/&amp;/g, '&'), m[2] || '']));
if (!Object.keys(live).length) { console.error('indexnow: no URLs in live sitemap'); process.exit(1); }

let urls;
if (explicit.length) urls = explicit;
else if (flag('--all')) urls = Object.keys(live);
else if (snapshotPath && existsSync(snapshotPath)) {
  const prev = JSON.parse(readFileSync(snapshotPath, 'utf8'));
  urls = [...Object.keys(live).filter(u => prev[u] !== live[u]), ...Object.keys(prev).filter(u => !(u in live))];
} else {
  const since = new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10);
  urls = Object.keys(live).filter(u => live[u] >= since);
  console.log(`indexnow: no snapshot; using URLs with lastmod >= ${since}`);
}
urls = [...new Set(urls)].filter(u => new URL(u).host === HOST);

if (snapshotPath) { mkdirSync(dirname(snapshotPath), {recursive: true}); writeFileSync(snapshotPath, JSON.stringify(live, null, 1)); }
if (!urls.length) { console.log('indexnow: nothing changed'); process.exit(0); }
console.log(`indexnow: ${urls.length} URL(s)\n  ${urls.join('\n  ')}`);
if (dry) process.exit(0);

const r = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST', headers: {'Content-Type': 'application/json; charset=utf-8'},
  body: JSON.stringify({host: HOST, key: KEY, keyLocation: KEY_LOCATION, urlList: urls.slice(0, 10000)}),
  signal: AbortSignal.timeout(20000),
});
// 200 = accepted, 202 = accepted pending key validation.
console.log(`indexnow: api.indexnow.org responded ${r.status}`);
if (![200, 202].includes(r.status)) { console.error(await r.text().catch(() => '')); process.exit(1); }
