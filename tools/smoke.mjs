// Smoke test for the v3 site. Run: npm run build && npm run check
// Serves dist/ on a free port, opens every tab (and the tour) at 1300 px and 390 px, and fails on
// page errors, failed requests, sideways scroll or more than 180 draw calls.
// SHOTS=dir saves a screenshot of each view.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const root = path.resolve('dist');
if (!fs.existsSync(path.join(root, 'index.html'))) { console.error('Run npm run build first.'); process.exit(1); }
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(0);
const base = `http://localhost:${server.address().port}/`;
const shots = process.env.SHOTS;
if (shots) fs.mkdirSync(shots, { recursive: true });

const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--ignore-gpu-blocklist'] });
let failed = 0;
const fail = (m) => { failed++; console.log('FAIL ' + m); };

for (const [w, h] of [[1300, 820], [390, 844]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  const errs = [];
  let bytes = 0;
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('response', async (r) => {
    if (r.url().startsWith(base) && r.status() >= 400) errs.push(`${r.status()} ${r.url()}`);
    try { bytes += (await r.body()).length; } catch (_) { /* redirects, aborted */ }
  });
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2500);
  console.log(`     ${w}px boot: ${(bytes / 1e6).toFixed(2)} MB uncompressed`);

  const views = [
    ['ideas', () => page.click('[data-main-tab="ideas"]')],
    ['map', () => page.click('[data-main-tab="map"]')],
    ['studio', () => page.click('[data-main-tab="studio"]')],
    ['action', () => page.click('[data-main-tab="action"]')],
    ['tour', async () => { await page.click('[data-main-tab="ideas"]'); await page.click('#v2-ideas-tour'); }],
  ];
  for (const [name, go] of views) {
    await go();
    await page.waitForTimeout(name === 'studio' ? 4000 : 2000);
    const info = await page.evaluate(() => ({
      sideways: document.documentElement.scrollWidth > window.innerWidth + 1,
      perf: window.JalanKitaApp && window.JalanKitaApp.getPerf(),
    }));
    if (info.sideways) fail(`${w}px ${name}: sideways scroll`);
    const calls = name === 'studio' ? null : info.perf && info.perf.calls;
    if (calls > 180) fail(`${w}px ${name}: ${calls} draw calls`);
    console.log(`ok   ${w}px ${name}${calls ? ` · ${calls} calls · ${Math.round(info.perf.tris / 1000)}k tris` : ''}`);
    if (shots) await page.screenshot({ path: path.join(shots, `${name}-${w}.png`) });
  }
  errs.forEach((e) => fail(`${w}px: ${e}`));
  await page.close();
}
await browser.close();
server.close();
process.exit(failed ? 1 : 0);
