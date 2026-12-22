
## Follow-up: findings 1-4 on `claude/audit-fixes` (off `landing-combined`)
1. **GLBs:** all 27 root models and 50 `cute_*` models were compressed in place with gltfpack (`-cc -kn -km -ke -noq`: meshopt compression, node and material names and extras kept, no quantisation so geometry stays float). Root models 7.9 MB to 3.9 MB, cute kit 3.0 MB to 0.77 MB. `scene.js` and `builder/cuteKit.js` now set `MeshoptDecoder` on their loaders. The uncompressed `assets/models/library/*.glb` Blender exports are no longer copied into `dist` (the pages use `library/meshopt/`); they stay in git. Checked: all 52 files parse with the meshopt decoder (one needs a browser for its texture), mesh/material names match the original on a spot check, the builder loads 13 cute models with no errors and renders correctly. **Not run:** `scene.js`'s own root-model path (play mode and the story scene), because no page in this build exercised it; give it one look in a browser before merging.
2. **three chunk:** it is `three` itself (515 kB, shared and cached once). It cannot shrink without moving off three 0.128, so I only set `chunkSizeWarningLimit` to 560 with a comment. Making the landing paint before three arrives needs a lazy import of the scene, which I did not attempt.
3. **city3d reduced motion:** with `prefers-reduced-motion: reduce` the page starts in fly mode at the boulevard, traffic, trains, weather and sun cycle are frozen, and a new "Motion: on/off" dock button (`aria-pressed`) restarts them. Verified in Chromium: reduce gives mode `fly` and traffic time stays 0; normal gives `tour` and traffic advances.
4. **city3d landmarks:** `<main>` around the controls, skip link, `role="img"` on both canvases with a longer description of the controls.

### Follow-up 2: lazy 3D engine on the landing
- The landing (`index.html`) runs `src/v2/app.js` and `src/v2/engine.js`; it never loads `src/scene.js`. `src/scene.js` and `src/main.js` are not referenced by any HTML page (dead code, about 234 kB of source, not removed here). So the "scene.js models" cannot be broken by the compression; the models that matter are loaded by `city3d/assets.js` (45 GLBs, verified, no errors) and `builder/cuteKit.js` (13, verified).
- `engine.js` is now imported after the UI is built (`bootEngine()` in `app.js`). three.js and the engine (about 147 kB gzip) arrive after the panel paints. The engine replays year, time of day, rain, x-ray, layers, pins, persona, split, ride-bus and deep-linked district once it is ready, and canvas controls attach then. Verified at 1440 and 390 px, with and without `?district=section-13&year=2026&rain=1&perf=1`: no console errors, the scene renders, `?perf=1` HUD works. Main chunk 171 kB to 126 kB.
- Note: first contentful paint in the headless run was already fast (0.2-1.5 s, noisy), so the gain shows mostly on slow networks. Time-to-interactive of the 3D view is unchanged or slightly later by design.

## Follow-up 3: release-candidate audit and contrast sweep (2026-12-18)
Merged `claude/release-candidate` (`f718b45`) into `claude/audit-fixes`, built, and ran the page audit and a contrast pass at 390 and 1440 px on `/`, `/city3d.html`, `/play.html`, `/transit.html`, `/city.html`.
- **Clean on all five pages:** no console errors (city3d keeps its one three.js texture warning), no 404s, one `h1`, no duplicate ids, no missing `alt`, targets 24 px or larger.
- **Fixed:**
  - `transit.html` scrolled sideways at 390 px (a 524 px signage row): `.sign-stage` now scrolls inside itself.
  - `city.html` had no `<main>`: added, and `role="img"` on its canvas.
  - `play.html` top-bar links were icon-only on phones again in the release candidate: `aria-label`s re-applied.
  - Dead code removed: `src/scene.js` and `src/main.js` (nothing loaded them). `src/app.js` and `src/whimsy.js` were only imported by `main.js` and look dead too; left for the owner to confirm.
- **Contrast (WCAG AA, computed from the real background stack, text over images skipped):** city3d dock and jump buttons pass in all four moods (cobalt on near-white, white on cobalt). The builder had three failures, now fixed: white "On" label on the amber lane swatch (2.9:1, pill darkened to about 5.6:1), and small emerald text on light tints in the score card and KPI deltas (4.2-4.3:1, now `#0b6b4c`). Landing and transit pass. Not covered: text drawn directly over the 3D scene or photos (transit has 7 such labels), and states that need interaction (open popovers, dialogs).
- **Still open:** landing `v2-tab__full` reports 1.12:1 in my script, but it sits on a dark pill drawn by a pseudo-element and reads fine in screenshots (false positive). `/` at 390 px logs a SwiftShader ReadPixels warning (finding 9). Third-party Google Fonts on city3d and transit (finding 5). city3d texture warning (finding 8).

## Follow-up 4: smoke suite, dialogs, text over 3D (2026-12-19)
- **`tools/smoke.mjs`** (`npm run build && npm run smoke`; `--url` to test a deployed copy, `--only pages,keyboard,dialogs,city3d,contrast` for a subset). Builds its own static server for `dist/`, one browser per page. Suites: pages (errors, 404s, sideways scroll, landmarks, names, alt, duplicate ids at 390 and 1440), keyboard (focus keeps moving, visible ring), dialogs (music and share popovers, Sources drawer focus trap, Esc and focus return, builder coach), city3d reduced motion, and a pixel-sampled contrast check for text over the 3D scene. Exit code is the number of failures. All suites pass on this branch (run in groups; the whole suite takes about 6 minutes under SwiftShader).
- **Real findings from it:** the landing's collapsed panel toggle and the ambience pill were icon-only with no accessible name (now labelled); the builder's first-run coach dropped keyboard focus on close (now returns to the Help button). Music and share popovers and the Sources drawer already behaved correctly (Esc closes, focus returns, Tab stays inside the dialog).
- **Removed:** `src/app.js`, `src/whimsy.js`, `src/whimsy.css` (no importers). Still unreferenced and probably dead, left in place: `mapMode.js`, `scenarioCopy.js`, `simulator.js` and about a dozen modules under `src/city/` that only the deleted `scene.js` used.
- **Station ticket gantries:** the only ticket gates in the code are in `src/city/underLine.js` (two 0.6 x 0.8 m cobalt boxes in the station concourse), part of the old Jalan Kita story scene. Their geometry is valid (the `slab` helper expects z0 > z1 and the call matches), and they sit under the concourse roof, so they cannot show in overhead or distant shots. That scene is not loaded by any page, so nothing renders them today. city3d's stations come from the `kl_viaduct_station` GLB, which contains no gate or ticket meshes. I did not render the old scene to confirm visually.

## Follow-up 5: release-candidate regression run and city3d perf (2026-12-19)
Merged `claude/audit-fixes` into `claude/release-candidate` at `aad0f4e` in a scratch copy (clean merge, not pushed) and ran everything: smoke suite 125 checks, 0 failures (pages 90, keyboard and dialogs 27, city3d motion and contrast 8). No regressions. `offline.html` is new in the RC and not in the suite's page list yet.

`node tools/perf-city3d.mjs` (counts include shadow and post passes; no GPU, so ignore timings), RC build:

| View | Loaded | GLBs | Requests | Overview calls / kTris | Street calls / kTris |
|---|---|---|---|---|---|
| Normal 1440 | 7.4 MB | 6.2 MB | 137 | 1303 / 3139 | 1203 / 3628 |
| `?lite` 1440 | 7.4 MB | 6.2 MB | 137 | 888 / 1315 | 904 / 1465 |
| Phone 390 (auto lite) | 7.5 MB | 6.2 MB | 145 | 656 / 1215 | 626 / 1324 |

Takeaways: lite cuts draw calls about 32 percent and triangles about 58 percent, but loads exactly the same bytes, so a phone still downloads 7.5 MB of which 6.2 MB is models. Lite loads the same 6.2 MB of GLBs as desktop; skipping the festival, weekend, anim and detail packs until used (or on lite) is the next saving. Normal mode is above the 1000-call mark that the old story scene used as its budget.

## Follow-up 6: lazy-loading, lite byte cuts, and audit polish on `feat/finish-handoff-items` (2026-12-22)
- **Fixed from earlier findings:**
  - Removed the `THREE.WebGLRenderer: Texture marked for update but image is undefined` warning (`src/city3d/materials.js`: `grassFar` loads with repeat `900` directly instead of cloning an unloaded texture).
  - Converted Google Fonts to non-blocking preload + `preconnect` (`crossorigin`) + `<noscript>` across `city3d.html`, `transit.html`, `city.html`, and `play.html`.
  - Added a `Content-Security-Policy` header in `vercel.json`.
  - Fixed reduced-motion visibility transition bug on `/` (`src/v2/mobile.css` `transition-duration: 0s !important` + `src/v2/epic.css` `transition: none !important` on `.v2-dock`), restoring Share popover keyboard focus after closing the welcome hero.
  - Added crash logging, `--disable-dev-shm-usage`, and timer polling (`polling: 500`) in `tools/smoke.mjs`; fixed missing MIME and `Content-Length` headers in `tools/perf-city3d.mjs`.
- **city3d lazy-loading & GLB pruning:** dropped 5 unreferenced GLBs and 10 detailed-only GLBs in cute mode (`assets.js`), lazy-loaded festival/weekend/dawn/morning/rain/umbrella/story packs on demand, skipped fallback `walkers` when `people` loads, and skipped `people_idle`/`people_fidget` on `lite`.

`node tools/perf-city3d.mjs` after lazy-loading (note: includes the newer skinned people packs merged after Follow-up 5):

| View | Loaded | GLBs | Requests | Overview calls / kTris | Street calls / kTris |
|---|---|---|---|---|---|
| Normal 1440 | 10.15 MB | 8.25 MB | 120 | 874 / 2794 | 946 / 4554 |
| `?lite` 1440 | 7.37 MB | 5.86 MB | 118 | 711 / 2625 | 741 / 2821 |
| Phone 390 (auto lite) | 6.98 MB | 5.86 MB | 102 | 502 / 1159 | 510 / 1310 |

- **Verified:** `npm run build`, 28/28 Playwright functional checks (zero 404s, zero console/texture warnings), `smoke.mjs --only dialogs` (18/18), and `smoke.mjs --only city3d` (5/5). Software rendering only.
