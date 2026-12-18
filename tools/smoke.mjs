// Browser smoke test, ported from the 7ymera.github.io tools/check.js idea.
// Usage: npm run dev (or preview) in one shell, then: node tools/smoke.mjs [baseUrl]
// For each page at 1300 px and 390 px it reports page errors, 4xx/5xx responses,
// broken images and sideways scroll. It also fails on any backdrop-filter or
// purple/pink colour in the built-in stylesheets (owner rules). Exit 1 on a problem.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

// createRequire honours NODE_PATH, so a Playwright installed outside the repo works:
//   NODE_PATH=/opt/node-tools/node_modules node tools/smoke.mjs
const { chromium } = createRequire(import.meta.url)('playwright');

const base = (process.argv[2] || 'http://127.0.0.1:5173/').replace(/\/?$/, '/');
const pages = ['', 'play.html'];
const sizes = [[1300, 900], [390, 844]];
const problems = [];

// Static owner rules over the source stylesheets.
for (const f of ['styles.css', 'src/revamp.css', 'src/whimsy.css', 'src/mapMode.css']) {
  const css = readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  if (/backdrop-filter/.test(css)) problems.push(`${f}: backdrop-filter is banned`);
  if (/#(?:[89a-f][0-9a-f])(?:[0-4][0-9a-f])(?:[89a-f][0-9a-f])\b/i.test(css) && /(?:magenta|fuchsia|hotpink)/i.test(css)) problems.push(`${f}: pink or purple`);
}

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
for (const [w, h] of sizes) for (const u of pages) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  const tag = `${u || 'index.html'} @${w}`;
  page.on('pageerror', (e) => problems.push(`${tag}: page error: ${e.message}`));
  page.on('response', (r) => { if (r.status() >= 400) problems.push(`${tag}: ${r.status()} ${r.url()}`); });
  await page.goto(base + u, { waitUntil: 'load' });
  await page.waitForTimeout(4000);
  const bad = await page.evaluate(() => ({
    imgs: [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src),
    wide: document.documentElement.scrollWidth - window.innerWidth,
  }));
  bad.imgs.forEach((s) => problems.push(`${tag}: broken image ${s}`));
  if (bad.wide > 1) problems.push(`${tag}: sideways scroll (${bad.wide}px)`);
  await page.close();
}
await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('smoke: ok');
