#!/usr/bin/env node
// Records <lastmod> for sitemap URLs whose content changed: `npm run seo:stamp`.
// Date = last commit touching the page's sources, or today if they have uncommitted edits.
// Commit the updated seo/lastmod.json with (or after) the content change.
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {ROOT, registries, entries} from './lib.mjs';

const git = args => { try { return execFileSync('git', args, {cwd: ROOT, encoding: 'utf8'}).trim(); } catch { return ''; } };
const today = new Date().toISOString().slice(0, 10);
const reg = registries();
const next = {}, changed = [];
for (const e of entries(reg)) {
  const old = reg.lock[e.path];
  if (old && old.hash === e.hash) { next[e.path] = old; continue; }
  const sources = e.kind === 'project' ? [...e.sources, 'src/featured-projects.json'] : e.sources;
  const dirty = git(['status', '--porcelain', '--', ...sources]);
  const committed = git(['log', '-1', '--format=%cI', '--', ...e.sources]).slice(0, 10);
  const date = dirty || !committed ? today : committed;
  next[e.path] = {lastmod: date, hash: e.hash};
  changed.push(`${e.path} -> ${date}`);
}
writeFileSync(join(ROOT, 'seo/lastmod.json'), JSON.stringify(next, null, 2) + '\n');
console.log(changed.length ? 'seo:stamp updated\n  ' + changed.join('\n  ') : 'seo:stamp: nothing changed');
