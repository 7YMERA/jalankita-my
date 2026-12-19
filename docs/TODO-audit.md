# What's left: audit stream (quality, accessibility, performance)

Branch `claude/audit-fixes`, last commit `c6c812f` (2026-12-19). Not merged into `claude/release-candidate`: the RC at `aad0f4e` did not yet contain it when I checked. I merged the RC into this branch twice (clean), and a scratch merge the other way was clean too. Findings and results so far are in `docs/AUDIT.md`; this file is only what remains.

## Next steps, in order
1. **Merge `claude/audit-fixes` into the RC.** It carries: meshopt-compressed root and cute GLBs (loaders set `MeshoptDecoder`), lazy 3D engine on the landing (`bootEngine()` in `src/v2/app.js`), city3d reduced-motion mode and landmarks, contrast fixes in the builder, `transit.html` overflow fix, labels on the drawer toggle and ambience pill, coach focus return, and removal of dead code (`src/scene.js`, `main.js`, `app.js`, `whimsy.js`, `whimsy.css`). The merge is a no-conflict one as of `aad0f4e`.
2. **Lazy-load city3d packs (not started).** Phone loads 7.5 MB, 6.2 MB of it GLBs, the same as desktop. Load festival, weekend, animation and detail packs only when their toggle turns on, and skip them on lite (`?lite`, or width 820 px or less, or coarse pointer). Code: `src/city3d/animated.js`, `festival.js`, `glb.js` (`loadCute`), and the loader list in `assets.js`. Measure with `node tools/perf-city3d.mjs` before and after; baseline is in `docs/AUDIT.md` follow-up 5 (normal 7.4 MB / 1303 calls, lite 7.4 MB / 888, phone 7.5 MB / 656).
3. **Lite should also cut bytes, not only triangles.** Today lite saves 32 percent of draw calls and 58 percent of triangles but zero bytes.
4. **Fix or explain the flaky keyboard check on `play.html`.** In `tools/smoke.mjs`, the keyboard suite sometimes dies with "Target page, context or browser has been closed" on `play.html` under SwiftShader. Standalone runs pass. I suspect the headless renderer crashing; not confirmed. Try `page.on('crash')` logging, a lower `--use-gl` load, or skipping the WebGL canvas in that test.
5. **Decide on the other possibly-unused modules** (left in place on request): `src/mapMode.js`, `scenarioCopy.js`, `simulator.js`, and under `src/city/`: `community`, `heatmaps`, `instancedSet`, `landmarkNormals`, `malaysianSigns`, `mergeModel`, `osmCity`, `resCrossing`, `roadMesh`, `streetLife`, `surfaces`, `timelapse`, `underDeck`. My check was a plain filename grep, so confirm each by building with it removed. Also `assets/models/library/*.glb` (uncompressed Blender exports) is excluded from `dist` but still in git.

## Known issues, not fixed
- Landing `/` at 390 px logs a SwiftShader `ReadPixels` GPU-stall warning. May be a real per-frame read-back; check on a real phone.
- city3d logs `THREE.WebGLRenderer: Texture marked for update but image is undefined` (one texture is flagged before its image loads).
- Google Fonts are loaded from a third party on city3d and transit (blocking stylesheet, `preconnect` without `crossorigin`). Self-host or add `crossorigin`.
- `three` is a 515 kB chunk (130 kB gzip), shared. It cannot shrink without leaving three 0.128; only deferred on the landing.
- `assets/icons/7ymera-logo-1024.png` is 600 KB. `og-card.png` is 359 KB PNG (JPEG would be about 140 KB). Check the card text is the Jalan Kita one.
- `vercel.json` has no Content-Security-Policy.
- city3d has no skip link target description for keyboard controls beyond the canvas label and the hint text.

## Unverified, so do not trust yet
- **Ticket gantries:** I did not render the old `src/city/underLine.js` gates. For the city3d forecourt gantries I did render them (8 present, visible; screenshot in project files `audit/ticket-gantries-forecourt.png`); they are hidden from aerial shots by the new canopy.
- **Real devices:** no real-phone fps, no iPhone Safari run, no screen reader (VoiceOver, NVDA) pass. All timings were headless without a GPU, so only byte and call counts are reliable.
- **Contrast:** automated only. Text drawn directly over photos or 3D was sampled on city3d (golden, night) and city.html; transit.html's captions read 3.35:1 in the pixel sampler, which I believe is a sampler artifact (they are `#52636a` on white, about 6:1) but did not prove. Popover and dialog states beyond the music, share, Sources and coach ones were not covered. Dark mode (`data-theme`) was not checked.
- The landing's contrast checker flagged `v2-tab__full` at 1.12:1; I judged it a false positive from a pseudo-element pill and confirmed only by screenshot.
- Models in `assets/models/*.glb` were recompressed with gltfpack (`-cc -kn -km -ke -noq`). All 52 files parse, names and materials match on a spot check, and the city3d and builder pages load them cleanly. Not checked: pages other than city3d and the builder that might read them (none found).

## How to run the checks
```
npm run build
npm run smoke                      # all suites, about 6 minutes; use --only pages,keyboard,dialogs,city3d,contrast
node tools/perf-city3d.mjs         # bytes, draw calls, triangles: normal, lite, phone
```
Playwright is preinstalled in cloud sessions. Run the suites in groups to stay inside a 5 minute command limit.
