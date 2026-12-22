// Quick perf snapshot of city3d: bytes loaded, draw calls and triangles for a whole frame (shadow and post passes included),
// normal vs ?lite vs phone. SwiftShader has no GPU, so only the counts mean anything, not the times.
//   npm run build && node tools/perf-city3d.mjs [--url http://host/]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';

const i = process.argv.indexOf('--url');
let base = i >= 0 ? process.argv[i + 1] : null;
let pw;
try { pw = await import('playwright'); } catch (_) { pw = createRequire(path.join(execSync('npm root -g', { encoding: 'utf8' }).trim(), 'x.js'))('playwright'); }
const chromium = pw.chromium || pw.default.chromium;
let server;
if (!base) {
  const dist = path.resolve('dist');
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.glb': 'model/gltf-binary', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
  server = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(dist, p);
    if (!f.startsWith(dist) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    const st = fs.statSync(f);
    res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream', 'content-length': st.size });
    fs.createReadStream(f).pipe(res);
  }).listen(0);
  base = `http://127.0.0.1:${server.address().port}/`;
}
const rows = [];
for (const [label, q, w, h, dpr] of [['normal 1440', '?mood=golden', 1440, 900, 1], ['lite 1440', '?lite=1&mood=golden', 1440, 900, 1], ['phone 390 (auto lite)', '?mood=golden', 390, 844, 2]]) {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
  const page = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, reducedMotion: 'reduce' })).newPage();
  let bytes = 0, glb = 0, reqs = 0;
  page.on('response', (r) => { reqs++; const l = +r.headers()['content-length'] || 0; bytes += l; if (r.url().endsWith('.glb')) glb += l; });
  await page.goto(base + 'city3d.html' + q);
  await page.waitForFunction(() => window.CITY && window.CITY.ready, null, { timeout: 120000 });
  await page.waitForTimeout(3000);
  const at = (pose) => page.evaluate((pose) => {
    const C = window.CITY; C.renderer.info.autoReset = false;
    if (pose) C.setPose(pose[0], pose[1], pose[2]);
    C.frame(0.016); C.renderer.info.reset(); C.frame(0.016);
    const r = C.renderer.info.render; return { calls: r.calls, kTris: Math.round(r.triangles / 1000) };
  }, pose);
  const overview = await at(null);
  const street = await at([[22, 2.4, 200], [0, 3, 100], 'walk']);
  rows.push({ view: label, MB: +(bytes / 1048576).toFixed(2), glbMB: +(glb / 1048576).toFixed(2), requests: reqs, overview, street });
  await b.close();
}
console.table(rows.map((r) => ({ view: r.view, MB: r.MB, glbMB: r.glbMB, requests: r.requests, 'calls (overview)': r.overview.calls, 'kTris (overview)': r.overview.kTris, 'calls (street)': r.street.calls, 'kTris (street)': r.street.kTris })));
server?.close();
