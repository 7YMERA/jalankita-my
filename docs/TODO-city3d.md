# TODO: continuous 3D city (`city3d.html`, "Kota Kita")

Stream: the city page. Branch `claude/project-thread-0lkg3d` of `7YMERA/kakilima-my`, last commit `96cfc65`.
Nothing is merged into `main`, no PR is open. Do not merge until the owner says "merge". Per-round detail is in the top entries of `docs/CLAUDE-LOG.md`.

## How to run and check
- `npm i && npx vite --port 5173`, open `/city3d.html`. Add `?lite` for the phone path, `?mood=dawn|morning|golden|night|rain|storm`, `?shot=1` to pause the loop (then call `CITY.frame(dt)` before screenshots).
- `window.CITY` test API: `ready, spots, rows, festival, camera, cam, setPose(pos, look, mode), setMood, frame, stats, S, traffic, env, renderer, scene, setMode`.
- Play-test (9 checks: bus boarding, fares, courier game, leaderboard, no page errors): `NODE_PATH=$(npm root -g) node tools/city-playtest.cjs` with the dev server running. It needs Playwright.
- Everything here was checked only in headless Chromium on SwiftShader, no GPU, no real phone. All draw-call numbers are relative cost, not frame rate.
- Draw calls at five fixed poses (full / lite): boulevard 810 / 642, station 682 / 556, aerial 826 / 579, market 811 / 620, heritage 489 / 413. Pose script idea: set pose, `renderer.info.autoReset=false`, `info.reset()`, one `CITY.frame(0.05)`, read `info.render.calls`.

## Unverified (look at these first, in a real browser)
1. **Station ticket gantries.** Placed at the footbridge stair foot on each median forecourt (`ENT` in `src/city3d/layout.js`, build in `animated.js`), tinted gold and glowing at night, but never clearly seen in my shots (white on white under the canopy). The audit said they render; confirm, and check the tour stop at pose `[15, 3.5, -125]` looking at `[8.4, 1, -118]`.
2. **Skinned packs after the last swap.** Lions (`festival.js`), phone commuters, busker, bubble seller, cyclist, satay seller, cats now use `assets/models/cute/**/skinned/`. I did not look at close-up stills of lions, busker or commuters after the swap (my screenshot reads were interrupted). Play-test passes and no page errors.
3. **Glow of the latest skinned packs at night.** The asset thread said headlights, phone screens, embers keep their glow in the newest files, which I pulled; strength at night is unchecked.
4. **Tai chi and sweepers.** Real clips are now loaded from `dawn/skinned/`, but in a still frame the tai chi group looks like the idle pose. Judge the motion live. I never saw the sweeper in a shot (angle missed it).
5. **Night-market haze fix.** I dimmed the canopy hall roof strips (`proc.js`, emissive 1.0 to 0.35) and the aisle shot looked clean. Re-check from other positions inside the hall.
6. **Audio.** Birds, crickets, rain, trains, horns, dawn chorus: synthesised, never heard by me. The "Sound" button must be pressed to start the audio context.
7. **Real frame rate** on a laptop GPU and a phone. Never measured.

## Known issues and rough spots
- **Station entrance:** the forecourt (`ENT` x 9.8, z +17 from the station) was placed from a screenshot of where the footbridge stairs land. Palms are skipped inside it; the canopy is emerald with cobalt trim (no red, it read pink). The lift is placed but the escalator was dropped (it did not meet the viaduct deck). The viaduct station model itself has no ground concourse.
- **Ketupat strings** hang at the upper-floor window line, not between buildings.
- **Lions** shifted forward of the five-foot-way pillars (`lz = 6.3` in `festival.js`, `feat/finish-handoff-items`); re-verify visually on a real GPU.
- **People poses:** prayer crowd, school-out crowd, rain huddles use idle, fidget and umbrella clips. They stand in tight clusters, not natural groupings. The school (own building at `SPOTS.school`, last terrace row of the first terrace estate) and its gate are plain boxes.
- **LOD switch:** the detailed to box-impostor swap per chunk cannot cross-fade (shared baked material, three r128). It is staggered +-60 m with 18 m hysteresis. Window grid on far boxes is procedural.
- **Weekend mode** hides cars and motorbikes on the boulevard (buses keep running), adds cyclists, joggers, busker, bubble seller, stalls, chalk drawings, families. It does not change the sky or the sound.
- **Dawn mood** is a 90 s sunrise (`env.dawnT`, frozen at 0 with reduced motion). No call to prayer by decision: a synthesised one would be disrespectful; it needs a real recording the owner approves.
- **Neon signs and lit interiors** need the plain (not meshopt) shop GLB (`neon.js` bake reads raw vertex arrays); lite mode takes `shop/half/`.
- **Draw calls** are still near 800 at street level. Remaining cost: unbatched animated pieces (e-hail car, feeder bus, delivery rider keep old unskinned files for their glow), per-chunk instanced part meshes (about 400 visible in the aerial), shadow pass.
- Median trees were removed only inside the forecourt footprint; other palms can still poke through stray props.
- Ideas switches (bus lane, shade, MRT frequency, car-free pasar, bike track, car park to green) and the 2026 to 2036 time-lapse use the illustrative model in `stats.js`, labelled as a what-if, not data.

## Next steps, in order
1. Open the page in a real browser and tick off the "Unverified" list; fix what looks wrong (gantries first, then lions and busker close-ups).
2. Measure frame time on a mid laptop and a real phone. If the phone is under 30 fps, cut: shadow distance, `LOD_DIST`, `SMALL_DIST` in `main.js`, crowd counts in `animated.js`.
3. Skin or batch what is left unskinned (weekend and transit extras that need glow, festival flames) and batch the remaining per-chunk part meshes by material.
4. Replace box-built props (school, forecourt canopy, broom fallback) with proper cute models from the asset thread.
5. Decide with the owner whether `city3d.html` becomes the landing page (landing base chosen earlier is round-4, now `claude/landing-combined`); link it from the menu.
6. Real audio: a respectful call-to-prayer recording (if wanted), sample playback in `cityaudio.js`.
7. Reduced-motion and accessibility pass on the new buttons (Weekend, Festival, Dawn).
8. Only when the owner says "merge": open one PR from this branch, body starting with the attribution comment, assign 7YMERA as assignee and reviewer in separate calls.

## Branches that fed this one
`claude/transit-kit` (showcase city, signage), `claude/blender-asset-library`, `claude/lowpoly-lite` (cute models), `claude/city-night-details` (neon, festive, weekend, transit, station, meshopt copies), `claude/city-raya-extras` (neon fix), `claude/skinned-people` (skinned packs), story branch `claude/project-thread-p6yiad` (merged earlier).
