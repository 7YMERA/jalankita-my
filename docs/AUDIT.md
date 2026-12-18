# Audit: landing-combined, Kota Kita (city3d) and the builder

Date: 2026-12-18. Audited `claude/landing-combined` at `2dc6b8b` (it already includes the city3d work and the cute-kit builder). Production build served statically, Chromium with SwiftShader (no GPU), reduced motion on, at 390x844 and 1440x900. Times are therefore indicative, byte counts are exact. Not covered: real-device fps, screen-reader runs, full colour-contrast sweep.

## Results at a glance

| Page | Console errors | 404s | Sideways scroll | Transferred (first 6 s) | Load event |
|---|---|---|---|---|---|
| `/` (landing) | none (GPU ReadPixels warning only at 390) | none | none | 0.9 MB | 0.5-1.2 s |
| `/city3d.html` | none (1 three.js warning) | none | none | 4.9 MB, 73 requests | 0.3-0.6 s |
| `/play.html` (builder) | none | none | none | 2.0 MB | 1.3-1.6 s |

`npm run check` (road graph, backdrop, camera path) passes. `vite build` passes in 2 s.

## Findings, highest priority first

### P1: worth doing next
1. **16 MB of uncompressed GLBs in `assets/models/` (27 root files, biggest `kl_city_map.glb` 1.0 MB, `kl_g3_after.glb` 0.7 MB).** Only the city3d page uses the Meshopt copies (`models/library/meshopt/`, 15 files, 1.6 MB total). The landing and builder still ship the plain ones. HANDOFF task 6 (Draco/Meshopt plus lazy-load the Goal 2 and 3 models) is still open. Biggest single win for phones.
2. **`three` chunk is 515 kB (129 kB gzip) and is the only chunk Vite warns about.** It is shared by all three pages so it caches once, but add `manualChunks` / dynamic import so the landing paints before it arrives.
3. **city3d ignores `prefers-reduced-motion` in JS.** The CSS handles only the loading fade (`src/city3d/city3d.css:30`); the cinematic tour autoplays and traffic, pedestrians and buses animate regardless. `src/city3d/*.js` has no reduced-motion check. Suggest: start in a still camera mode and keep traffic paused until the user presses play.
4. **city3d has no `<main>` landmark and both canvases have only `aria-label`, no role.** Add `role="img"` to the canvases and wrap the stage in `<main>`. Also no skip link, and the page is fully pointer/keyboard-game based, so describe the keyboard controls in the DOM.

### P2: polish
5. **Remote Google Fonts on city3d** (`city3d.html` line 9: `preconnect` with no `crossorigin`, then a blocking stylesheet). Self-host or add `crossorigin` and `display=swap` (already in the URL). It is the only third-party request in the audit.
6. **`assets/icons/7ymera-logo-1024.png` is 600 KB** and `assets/textures`/`assets/city` hold 6.3 MB. `exchange106.json` (765 kB), `kl_city.json` (535 kB), `klcc.json` (528 kB), `terrain_color.jpg` (482 kB) are loaded only if used; HANDOFF says those buildings were dropped for KLCC only, so check whether `exchange106`, `merdeka118`, `menara_kl` and `kl_city` are dead weight in the repo (they stay out of the build if unreferenced).
7. **`og-card.png` is 359 KB PNG** (under the 400 KB budget). A JPEG of the same card would be about 140 KB (the `review/og-card.jpg` in project files is). Check the card text is the new "Jalan Kita" one.
8. **three.js warning on city3d:** `Texture marked for update but image is undefined`. Harmless but a texture is being flagged before its image loads; find it with `?debug` or a breakpoint in `needsUpdate` assignments.
9. **Landing `/` at 390 px logs a SwiftShader `ReadPixels` stall.** Probably the picking or map-mode read-back each frame. Check on a real phone; if real, use a pixel-pack buffer or raycasting.
10. **Keyboard focus is good** (3 px outline on every focused control checked, skip link on `/`). Tab order starts on a skip link only on `/`; `/play.html` and `/city3d.html` have none.

### P3: notes
- Landing `#v2-drawer-toggle` reported as nameless by my script only because its text is hidden when collapsed. It does have a text span; confirm `aria-expanded` and the name change together on toggle.
- No `tabindex` above 0, no duplicate ids, every image has an `alt` (decorative ones use `alt=""`), every page has `lang`, a title, a viewport meta and one `h1`.
- Touch targets: nothing under 24 px at 390 px.
- `vercel.json` sets long immutable caching for `/assets/*` (good) and basic security headers; no CSP yet.
- Colour contrast: `--muted` is `#526275`, about 6:1 on white, passes. A full contrast sweep over the dark overlays (city3d dock, HUD) was not done.

## Fixed in this branch (trivial, safe)
- `play.html`: the two top-bar links (Story, Living Map) lose their text on phones, leaving icon-only links with no accessible name. Added `aria-label` to both.

## Suggested order
GLB compression and lazy-load, then reduced-motion in city3d, then the `three` chunk split, then fonts and landmarks.
