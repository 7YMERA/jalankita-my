# What's left: mobile stream

Branch: `claude/mobile-builder` on 7YMERA/kakilima-my. Last commit before this file: `95c62f2`. It includes `claude/release-candidate` as merged on 2026-12-19. Nothing is merged to main and there is no PR. The round-by-round history is in `docs/CLAUDE-LOG.md`.

All checks were made in Playwright with software rendering (swiftshader) and emulated touch. **Nothing was tested on a real phone or iPad.**

## Where the mobile code lives
- `src/v2/mobile.css`: phone, landscape and tablet rules for the landing and builder (linked from `index.html` and `play.html`). Rules use `body .x` or `.builder-root` to beat later-loaded sheets.
- `src/v2/haptics.js`, `src/v2/swipe.js`: tap vibration, tab swipe, swipe-down-to-close sheets, Plan pill scroll. Sheets covered: `.v2-plan`, `.v2-action`, `.tkn`, `.wn`, `.onb`, builder panels.
- `src/city3d/city3d.css`, `story.css`: city dock, driving controls, story, finale, landscape.
- `src/ambience/panel.js`, `ambience.css`: Sound drawer as a bottom sheet on phones.
- `assets/pwa/` (manifest, icons, 14 splash images), `sw.js`, `offline.html`: home-screen app and offline page. `sw.js` also caches `.glb` models.

## Unfinished
1. **DONE (`feat/finish-handoff-items`):** Install-to-home-screen hint built in `src/v2/onboard.js` + `src/v2/mobile.css` (`.a2hs`, persisted in `jk-install-v1`, Android `beforeinstallprompt` Install button + iOS Safari Share instructions, skipped when standalone). Still needs a real iPhone/Android pass.
2. **First Sound prompt polish.** The onboarding "Show me" for Sound rings the Ambience button for 3.5 s. Not reviewed on phones beyond a screenshot.
3. **PARTIALLY DONE (`feat/finish-handoff-items`):** Pruned 5 dead + 10 detailed-only GLBs in cute mode and lazy-loaded festival/weekend/dawn/morning/rain/umbrella/story packs + skipped `people_idle`/`people_fidget` on `lite` (phone GLBs now `5.86 MB`, `102` reqs). District streaming nearest-first (`populate()` split) remains optional.
4. **DONE (`feat/finish-handoff-items`):** Builder loading state now shows a live progress bar pill (`.studio-loader`, driven by `loadKit(onProgress)` + `life.load()` + `night.load()`) in `src/play3d.js` + `src/play.css`.
5. **DONE (`feat/finish-handoff-items`):** Added Escape-to-close on mobile bottom sheets in `src/v2/swipe.js` and fixed reduced-motion `transition-duration: 0s` so `.v2-dock` is never stuck hidden.

## Known issues and open decisions
- **Share card URLs** (`og:image`, `twitter:image`) still use `jalankita-my.vercel.app` while the repo is `kakilima-my`. The coordinator will ask the owner; left untouched.
- **Story branch `d33f5d4`** (`claude/project-thread-p6yiad`) was not merged: the release candidate already reconciled story sound. Do not merge it directly.
- **Merge hazard:** merging `claude/release-candidate` into this branch has twice dropped or conflicted my `story.css` day-summary phone rules and the `main.js` neon deferral. After any merge, check: `grep -c "sm-sum .row button" src/city3d/story.css` should be 2, `buildNeon(...).then` should be after the loading screen closes in `main.js`, and the day summary and closing chapter must fit 390x844.
- **Landscape builder:** camera chips hide while a panel is open (they return on the 3D Street tab). A better fix would place them without overlap.
- **Battery saver** uses `navigator.getBattery`, so it only works on Chrome and Android.
- **`epic.js`** injects an `.epic-tab-pill` into the tab strip; it is hidden under 900 px in `mobile.css`. If that element is renamed, the 5-tab grid will wrap again.
- No leaderboard exists for the delivery game on any branch I could see.

## Unverified (needs a real device)
- Tilt-to-steer (including the iOS motion permission prompt), haptics (`navigator.vibrate`, Android only), swipe gestures and pinch zoom feel.
- Splash images and status bar colours in the iOS home-screen app; the Android manifest install.
- Service worker model cache across a deploy (stale-while-revalidate; clear `jalankita-models-v1` if a model is replaced under the same name).
- Real frame rates; adaptive resolution thresholds in `main.js` (`adaptDpr`) were never tuned on hardware.
- Safe-area insets on notched phones.
- Screen readers and focus order in the new bottom sheets (grip is `aria-hidden`; Escape handling exists only where the original panels had it).

## Next steps, in order
1. Test the branch on one real iPhone and one Android phone: landing tabs, Plan, builder, city, story, driving (tilt, brake), Sound sheet, offline mode, add to home screen. Fix what breaks.
2. Build the install hint (item 1) and review the first Sound prompt (item 2).
3. Decide the share-card domain, then update the meta tags in `index.html`, `play.html`, `city3d.html`.
4. Reduce city load: district streaming or pruning unused model files (item 3).
5. Re-merge the latest `claude/release-candidate`, run the merge checks above, run `npx vite build`, and re-walk 390x844, 844x390, 768x1024, 1024x768.
6. When the owner says "merge", open the merge into the integration branch or main as they direct. Never before.

## How to re-run the checks
```bash
npm ci && npx vite build && npx vite preview --port 4199 --host 127.0.0.1 &
export NODE_PATH=$(npm root -g)   # Playwright is preinstalled
# launch chromium with --use-gl=swiftshader --enable-unsafe-swiftshader --no-sandbox
# use viewport 390x844 isMobile hasTouch; city: add ?shot=1 and call window.CITY.frame(dt)
# set localStorage jk-onboard-v1=1 and jk-street-coach-done=1 to skip first-visit overlays
```
Screenshots from the work are in the project files folder `mobile-clean/`.
