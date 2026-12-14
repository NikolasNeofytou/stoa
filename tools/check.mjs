// Varro's smoke check: every page loads on a phone and on a 1440px laptop without script errors or sideways scrolling,
// and every local link and file it names exists. Run: node tools/check.mjs  (needs Playwright)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pages = [];
(function walk(d) {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    if (f.name.startsWith('.') || f.name === 'node_modules' || f.name === 'tools' || f.name === 'src') continue;
    const p = path.join(d, f.name);
    if (f.isDirectory()) walk(p); else if (f.name.endsWith('.html')) pages.push(path.relative(root, p).split(path.sep).join('/'));
  }
})(root);

const types = { '.html': 'text/html', '.svg': 'image/svg+xml', '.png': 'image/png', '.js': 'text/javascript', '.css': 'text/css' };
const server = http.createServer((req, res) => {
  let u = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/varro/, '');
  if (u.endsWith('/')) u += 'index.html';
  const f = path.join(root, u);
  if (!f.startsWith(root) || !fs.existsSync(f)) { res.writeHead(404); return res.end('404'); }
  res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}/varro/`;

const problems = [];
// 1. local links resolve (static: href/src that are relative or /varro/ absolute)
for (const p of pages) {
  const s = fs.readFileSync(path.join(root, p), 'utf8');
  for (const m of s.matchAll(/\b(?:href|src)="([^"#?]+)[^"]*"/g)) {
    const h = m[1];
    if (/^(https?:|data:|mailto:|javascript:|about:)/.test(h) || !/^[\w./-]+$/.test(h)) continue; // skip URLs built in script
    const t = h.startsWith('/varro/') ? path.join(root, h.slice(7)) : path.join(root, path.dirname(p), h);
    const target = h.endsWith('/') || (fs.existsSync(t) && fs.statSync(t).isDirectory()) ? path.join(t, 'index.html') : t;
    if (!fs.existsSync(target)) problems.push(`${p}: broken link ${h}`);
  }
}
// 2. each page on a phone: no script errors, no sideways scroll
const browser = await chromium.launch();
const ctx = await browser.newContext({ ...devices['iPhone 13'] });
for (const p of pages) {
  if (p === '404.html') continue;
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message.split('\n')[0]));
  await page.goto(base + p.replace(/index\.html$/, ''), { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(800);
  const { sw, w } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, w: innerWidth }));
  if (w > 500) problems.push(`${p}: no mobile viewport, a phone draws it ${w}px wide and shrinks it`);
  if (sw > w + 1) problems.push(`${p}: scrolls sideways on a phone (${sw}px wide in a ${w}px screen)`);
  for (const e of errs) problems.push(`${p}: script error: ${e}`);
  await page.close();
}
// 3. each page on a laptop (1440px): no script errors, no sideways scroll; labs also with their first item open,
//    and a two-pane card (laptop layout, src/labs/wide.js) must keep its panes side by side without overlap
const wide = await browser.newContext({ viewport: { width: 1440, height: 900 } });
for (const p of pages) {
  if (p === '404.html') continue;
  const page = await wide.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message.split('\n')[0]));
  await page.goto(base + p.replace(/index\.html$/, ''), { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(500);
  const look = (when) => page.evaluate(() => {
    const sw = document.documentElement.scrollWidth, w = innerWidth;
    const c = document.querySelector('.card.two-up'); let bad = '';
    if (c) { const l = c.querySelector(':scope>.lhs').getBoundingClientRect(), r = c.querySelector(':scope>.rhs').getBoundingClientRect(); if (r.left < l.right - 60 || r.width < 300) bad = `panes overlap (${Math.round(l.right)} / ${Math.round(r.left)})`; }
    return { sw, w, bad };
  }).then(({ sw, w, bad }) => {
    if (sw > w + 1) problems.push(`${p}${when}: scrolls sideways on a laptop (${sw}px wide in ${w}px)`);
    if (bad) problems.push(`${p}${when}: ${bad}`);
  });
  await look('');
  if (p.includes('/labs/')) {
    const b = await page.$('.menu button, .prow .pb button');
    if (b) { await b.click(); await page.waitForTimeout(500); await look(' (first item open)'); }
  }
  for (const e of errs) problems.push(`${p} (laptop): script error: ${e}`);
  await page.close();
}
await browser.close();
server.close();
console.log(`${pages.length} pages checked`);
if (problems.length) { console.log(problems.join('\n')); process.exit(1); }
console.log('all clear');
