// Checks every local href/src/data-src/data-image/data-video-* in the built pages.
// Fails on missing files, missing directory index pages and missing #anchors.
//   node tools/check-links.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE_ROOT = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'site.json'), 'utf8')).siteRoot; // e.g. /pintar/
const skip = new Set(['node_modules', 'src', 'tools', 'source-media', '.git']);
const pages = [];
(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) { if (!skip.has(f) && !p.includes(`${path.sep}assets`)) walk(p); }
    else if (f.endsWith('.html')) pages.push(p);
  }
})(ROOT);

const ids = new Map();
const idsOf = file => {
  if (!ids.has(file)) ids.set(file, new Set([...fs.readFileSync(file, 'utf8').matchAll(/\sid="([^"]+)"/g)].map(m => m[1])));
  return ids.get(file);
};

let errors = 0, checked = 0;
for (const page of pages) {
  // Script contents are code, not links (e.g. the 404 page's <base> snippet)
  const html = fs.readFileSync(page, 'utf8').replace(/(<script[^>]*>)[\s\S]*?(<\/script>)/g, '$1$2');
  const dir = path.dirname(page);
  const refs = [...html.matchAll(/\s(?:href|src|data-src|data-image|data-video-modal|data-video-poster)="([^"]*)"/g)].map(m => m[1]);
  for (const ref of refs) {
    if (!ref || /^(https?:|mailto:|tel:|data:)/.test(ref) || ref === '#') continue;
    checked++;
    const [p, hash] = ref.split('#');
    const clean = p.split('?')[0];
    let target = clean === '' ? page : (clean.startsWith(SITE_ROOT) ? path.join(ROOT, clean.slice(SITE_ROOT.length)) : clean.startsWith('/') ? path.join(ROOT, clean) : path.resolve(dir, clean));
    if (clean !== '' && (clean.endsWith('/') || (fs.existsSync(target) && fs.statSync(target).isDirectory()))) target = path.join(target, 'index.html');
    const rel = path.relative(ROOT, page);
    if (!fs.existsSync(target)) { console.log(`MISSING  ${rel} -> ${ref}`); errors++; continue; }
    if (hash && target.endsWith('.html') && !idsOf(target).has(hash)) { console.log(`ANCHOR   ${rel} -> ${ref}`); errors++; }
  }
  // duplicate ids within a page
  const all = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  const dup = all.filter((x, i) => all.indexOf(x) !== i);
  if (dup.length) { console.log(`DUP-ID   ${path.relative(ROOT, page)}: ${[...new Set(dup)].join(', ')}`); errors++; }
}
console.log(`${pages.length} pages, ${checked} local references, ${errors} problem(s)`);
process.exitCode = errors ? 1 : 0;
