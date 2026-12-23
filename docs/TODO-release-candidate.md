# What's left: release candidate (integration) stream

Branch `claude/release-candidate`, last pushed commit `16b5691` (2026-12-19). `main` is untouched and there is no PR. Nothing here has been merged to `main`; that waits for the owner saying "merge".

## State at hand-off
- Build passes; `node tools/smoke.mjs` passed 125 of 125 on the merged tree.
- A crawl of index, play, transit, city and city3d (including `?mood=rain&lite=1`, `?mood=morning`, `?fest=raya`) found no 404s. The dist is about 50 MB.
- Landing tabs, the 3D city and story mode showed no console errors at 1440 px. Phone (390 px) screenshots were last checked before the final three merges.

## Not yet in the release candidate
Commits on these branches were not merged when the stream ended (counts are commits ahead of the RC at 2026-12-19 ~11:30 UTC):
- `claude/mobile-builder` 7 (latest `95c62f2`): newer phone fixes.
- `claude/project-thread-0lkg3d` 5 (`96cfc65`): newest city commits.
- `claude/city-raya-extras-rebased` 8 and `claude/skinned-people` 8 (both `a48b151`): further rebased Raya or people work, so re-check which of these still differs from what was merged.
- `claude/audit-fixes` 3 (`c6c812f`), `claude/share-trailer` 3 (`78ef3ee`), `claude/lowpoly-lite` 16 (`afb50df`), `claude/city-night-details` 17 (`0fe2d4c`), `claude/project-thread-e1cps5` 4: newer than the last merge. Several are probably already merged by content and show as "ahead" because of merge commits, so run `git diff HEAD..github/<branch> --stat` before assuming new work.
- Old or unrelated branches (`optimistic-*`, `eager-goldberg-x3bp1t`, `audit`, `project-thread-fnq5b7`) are not part of the RC.
- Story mode `claude/project-thread-p6yiad` was merged through `075f689`/the finale; check whether it moved again.

## Known issues and unverified items
1. **Motion feel**: headless Chromium runs at a low frame rate, so hero timing, tab transitions and the travelling route light were only checked as still frames. Watch them on a real device.
2. **Phone layout after the last merges**: re-run `/tmp`-style screenshots of every tab at 390 px (landing tabs, What's new sheet, Sound sheet, story finale, city dock). The What's new button is hidden above 900 px only; phones use the sheet from `mobile-builder`.
3. **Narration ducking** (`audio.duck`, `st.duck` in `src/ambience/engine.js`) was never heard by ear, only run without errors.
4. **Lazy Sound** (`src/ambience/lazy.js`): after the first tap the engine loads asynchronously. If the shared engine was already created by another module on the same page, the proxy adopts it; this path is only reasoned, not tested.
5. **Neon signs**: loaded after the city shows (deferred). The city thread's rebased branch loads the plain geometry copy because meshopt quantisation garbles baked vertices; the half-res version is `cute/shop/half/` in lite mode. Confirm night shop signs look right at night and in lite mode.
6. **dist slimming** lives in `vite.config.js`. It leaves out `models/lite/`, every `meshopt_half/` folder and the plain twins in `cute/{festive,weekend,transit,station,school}/`. If a new loader starts reading any of those directly, it will 404 in production: re-run the crawl after adding loaders.
7. **Reduced motion**: the landing motion, hero and What's new panel respect it, but city and story reduced-motion paths were only smoke-tested.
8. Two of my own checks stalled when two test runs overlapped on one output file; a single duplicate smoke run reported one failure that I did not reproduce in the clean run. Run the suite alone before trusting a failure.
9. The old scroll-story page (branch `claude/project-thread-fnq5b7`) has the round 2 restyle but is a separate line of work from the landing; it is not part of the RC.

## Next steps, in order
1. `git fetch github`; check the branches above with `git diff HEAD..github/<b> --stat`; merge only what is genuinely new (`mobile-builder`, then `project-thread-0lkg3d`, then the rebased Raya and skinned-people work).
2. Conflict rules used so far: keep the shared ambience engine (`sharedAmbience`) as the single sound system; keep one `duck()`; keep `loadCute` as the single GLB loader; keep both sides of `docs/CLAUDE-LOG.md` and CSS blocks; for binary add/add model conflicts take the city thread's file unless it is a deliberate half-res copy.
3. `npm run build`, `node tools/smoke.mjs` (alone), and a 404 crawl of every page including lite and festival modes.
4. Screenshot every tab at 1440 and 390 and look at them before pushing.
5. Show the owner the screenshots; only after the owner says "merge" open the merge to `main`.
