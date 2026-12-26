# Jalan Kita (jalankita-my, formerly ruangkita-my / alif-manifesto) handoff & agent log

## 2026-12-26 Shop lots, a real neighbourhood, and films that play by themselves
- New `/jalan-kita#shops` from the owner's Seri Iskandar story. Renders: `blender/scripts/integration/visions.py shops-now|shops-then`.
- Ride map: the masjid sits beside the houses with its own way in, flats behind the railway have a road to the station, and the KL street goes round a block instead of ending at a roundabout. Cars there now keep left.
- The jejantas model had its stair rails and roof sloping the wrong way. Fixed in `kl_jejantas_bridge.glb` itself.
- The car park and courtyard are now 1080p films that play by themselves (`components/Film.tsx`), because the owner said nobody scrolls that slowly. Frames: `gather.py` and `courtyard.py`, then `tools/film.sh`. `smoke --only films` checks them. Only the crossing on `/oku-safety` still moves with scrolling.
- The trip is now "from my home to my workplace": 18 km, 60 to 90 minutes every day (the owner's correction). Sums use 75, and about 40 with a lane (22 to 26 on the bus plus about 15 walking and waiting), so about 270 hours a year. The workplace area isn't named.
- `lanes-*` and `station-*` pictures redone in `visions.py`. The old pairs came from two different models, so buildings seemed to vanish in 2036. Rule: a before and after pair keeps every building.
- Drive my bus rebuilt in `src/drive/`: a 1.4 km winding road through a taman, shop lots, a park and school, a mall, flats and a masjid, then KL. Open the doors, people tap in and get off, wait at zebras, change lanes, honk, and switch between the outside, inside and driver's view.
- [Pull request 5](https://github.com/7YMERA/kakilima-my/pull/5), merged 2026-12-26 and live.
- [Pull request 7](https://github.com/7YMERA/kakilima-my/pull/7), merged 2026-12-26: the slower README videos.
- README videos are slow and 16:9 (the owner's rule, 2026-12-26): at most three places or long shots in about 15 seconds, melting back to the start so they loop. GIFs are 800 x 450. `ride.gif` and `drive.gif` also show on his GitHub profile from `main`, so show him before merging.
- `docs/clips/*.mp4` are HD versions of the README GIFs, for the owner's portfolio site. Remake both when a scene changes, and keep the names. The portfolio itself is updated in its own repo, not from here.
- [Pull request 6](https://github.com/7YMERA/kakilima-my/pull/6), merged 2026-12-26 and live: the train meme and ticket demand.
- ECRL ticket sales under the train meme on the main page: 40,000 in 3 hours, 72,646 by midnight, 120,000 in a week, each linked to its report. No count of people carried had been published by 2026-12-26: swap it in when there is one. The line about jams and scenery is his own, from his portfolio.
- "my brother thats just trains" on the main page, just before the departures board (`public/img/train-meme.webp`). His caption stays word for word. The name, handle and photo of the person who posted the quote are left out on purpose.
- The owner's nuclear meme sits beside the chart on `/clean-energy`: `public/img/nuclear-meme.webp`, upscaled from the small copy on his portfolio, with the words set again in a real font.
- The game now has a button in the bar on every page, a button in the opening, and its own section with a film right after the ride (`components/DriveTeaser.tsx`).

## 2026-12-26 Ride: no more cut-off land or floating train
- From the owner's phone screenshots. In the ride and the bus game the land, road and rails run on past the letters and fade into the sky (`horizon()` in `src/journey/world.js`). `/3d/map` stays a model with edges.
- Traffic swaps right at the yellow line, so no toy-sized buses. The header on the home page follows dark mode.
- [Pull request 4](https://github.com/7YMERA/kakilima-my/pull/4) merged 2026-12-26.

## 2026-12-25 Phone test fixes: sound, menu, smoother scroll
- One menu for every page, also on the 3D pages (`lib/site.ts`, `src/site-menu.js`). `smoke --only links` checks it.
- Sound (`src/sound.js`, files from `tools/make-audio.py`), off until tapped. Contrast and text size settings removed.
- Scroll scenes unpack frames off the main thread (`components/useFrames.ts`). The car park and courtyard became films on 2026-12-26.
- The ride only draws what is on screen (`world.cull`).
- [Pull request 3](https://github.com/7YMERA/kakilima-my/pull/3) merged and live 2026-12-26.

## 2026-12-25 Car park scroll, under the highway, two new ideas
- [Pull request 1](https://github.com/7YMERA/kakilima-my/pull/1) merged 2026-12-25: the new site is live on `kakilima-my.vercel.app`.
- New `/courtyard-flats`: a scroll scene (`components/Courtyard.tsx`, frames from `blender/scripts/integration/courtyard.py`), then the catch and a fact check. `components/Film.tsx` now runs both this and the car park. Lift costs and the number of homes aren't worked out.
- `docs/OWNER-STORIES.md` starts with an index of every idea and where it lives. Update it when an idea is added, moved or dropped.
- New `/early-days` (`content/early-days.ts`): both sites' history from the first commits, two lines joining at the merge. Pictures in `public/img/early` are old commits, built and photographed. The first manifesto shows the owner's age and job and some old buses show the route number, so those frames are left out: keep it that way. When something is retired, add it there.
- Phones come first: most visitors open the link on one. The ride shows one slim sign with the words swapping by year, the camera stands further back, and long lists on Jalan Kita fold (`Fold.tsx`). In the 3D world the railway runs through the station, the KL street ends at a roundabout and the power plant has its own headland.
- Drive my bus (`drive.html`, `src/journey/drive.js`) takes Kota Kita's place on Explore, in the footer and in goal 1. The owner called Kota Kita ugly. Kota Kita is deleted (owner's OK, 2026-12-25); the last commit with it is `7a67962`.
- New opening for the ride: a shophouse row spelling KAKILIMA (`src/journey/street.js`), repainted as the owner's bus pulls the yellow line past. Phones get KAKI over LIMA. The owner's own line, "what if i were to have power to change my country in 10 years? what would i do?", stays word for word on the home page and in the README. Never reword it, only expand under it.
- README cut to a short page with GIFs (`docs/gifs`). How to work on the site is now in `docs/DEVELOPING.md`, the first version's notes in `docs/OLD-3D-NOTES.md`. The repo was renamed to `7YMERA/kakilima-my`.
- Main page is now a ride: `components/Ride.tsx` and `src/journey/ride.js` fly through the `/3d/map` world on scroll, with a 2026/2036 line (`world.setFront`), day to night light and a stop bar. With reduced motion or no WebGL it becomes a still map and a list. The crossing scene moved to `/oku-safety`. `public/img/ride-*.webp` are screenshots of the first view: retake them if that view changes.
- Main page has a second scroll scene, `components/CarPark.tsx`: the hypermarket car park becomes a café crescent, then evening. Frames from `blender/scripts/integration/gather.py`. Both scroll scenes share `components/useFrames.ts`.
- `/jalan-kita#under` (land under the DASH), `/ideas#highways` and `/ideas#trains` added, with renders from `blender/scripts/integration/visions.py`.
- New pages: `/worth-it` (what doing nothing costs, who gains, a car cost calculator, what isn't costed yet) and `/nuclear-101` (cutaway from `blender/scripts/integration/reactor.py`, true or false quiz in `content/crash-course.ts`).
- Parked: the owner's "strong commission" journal. Feedback given in chat, not published.
- The 3D map's car park stop shows the same café crescent.
- The owner is deleting the `jalankita-my` Vercel project and putting the site live on `kakilima-my` themselves. Don't touch Vercel until they say it's safe.

## 2026-12-25 One site: KakiLima and Jalan Kita merged, site rebuilt
- Owner decision, same day: no logins, posting, wall or database. The site is a portfolio of ideas and a manifesto that credits the people already doing the work. `/report`, `/wall*` and `/admin` redirect to `/people`. The old code is still in the KakiLima repo.
- `/3d/map` rebuilt (2026-12-25, owner's request) as "Home to KL": six stops, one 2026/2036 switch, `src/journey/`. The older detailed map moved to `/3d/klang-valley` (`klang-valley.html`). Old `?district=` links open the matching stop.
- Slogan is now "Lintas dengan selamat dan tak harapkan nasib" (owner's words). Never bring back "Selamat, bukan nasib"; the owner finds it cringy.
- Images and clips with the old slogan baked in: `docs/hero/*` and any share trailers. Not remade; the capture scripts now use the new line but the longer text is unchecked there.
- Main page opens with a street you cross by scrolling (`components/Crossing.tsx`), then three points: teach drivers to let people pass, sidewalks that cars climb over, streets that force low speed (`content/ways.ts`). Frames and stills come from `blender/scripts/integration/crossing.py`.
- Recycling idea added at `/ideas#recycling` (2026-12-25, from the owner's IPC visit): drop-off walls at malls and stations for points or cash. Render from `blender/scripts/integration/recycling.py`. Only the photo with no people in it is used.
- Structure (owner's list): main page, then Jalan Kita, OKU safety and Clean energy in the menu, and links to other sites as a split-flap board at the bottom of the main page (`components/Departures.tsx`). Everything else is in the footer.
- New: `/oku-safety` (step-free trip, Singapore lessons, Blender station renders), a transit-style map of ideas on `/` and `/ideas`, a larger `/people`.
- Address: `kakilima-my.vercel.app` becomes the main one after the merge and `jalankita-my.vercel.app` redirects to it (owner's decision). Links in the code already use the new address.
- Unconfirmed: the `kakijalankaki.jb` link (Instagram refused the check) and who "urbandesignkl" is (not listed; Urbanist Kuala Lumpur is).
- Owner asked for the merge, which replaces the 2026-12-01 "do not merge" decision. Site name is KakiLima (owner's pick, 2026-12-25); Jalan Kita is the plan inside it. The owner is renaming the repo.
- Next.js 16 now serves everything. The Vite pages build into `public/3d` and live at `/3d/*`; old addresses redirect (`next.config.ts`). `index.html` became `klang-valley.html`; its Plan and Build tabs open `/plan` and `/3d/play`.
- New `/ideas`: more buses, trains between states, nuclear to power them, each with a visible fact check. `/3d/buses` came from `suggestion/more-buses`.
- Dropped: Malay, Chinese and Tamil text (still in the old KakiLima repo), first-visit and "What's new" popups, the transit parts sheet from the public build, the "750" label in the UI (now "BUS").
- Fixed: builder vehicles sat in the wrong lanes (`centreX` in `src/builder/cuteKit.js`).
- Open: the old KakiLima address should redirect here; `src/scene.js`, `styles.css` and other scroll-story code look unused but were left alone.
- Checked in software rendering and phone-sized windows only, not on a real phone.

- Audio: city page now uses the landing's unified ambience engine (one Sound panel in the dock, scene-aware via `zoneAt`). Story narration ducking and scene cues go through new `amb.duck` / `amb.cue` in `src/ambience/engine.js`; `cityaudio.js` deleted. Finale ribbons brightened.
## 2026-12-19 First-visit onboarding as a phone sheet (stopped early)
- "Three places to start" is now a compact bottom sheet on phones (was a 400 px floating card over the dock); swipe down or Got it closes it (`.onb` added to `swipe.js`). Rules at the end of `mobile.css`. Checked at 390x844 only.
- NOT done: the install-to-home-screen hint (nothing exists yet; idea: iOS Share then Add to Home Screen, Android `beforeinstallprompt`, shown once after onboarding) and a first Sound prompt polish.
- Software rendering only.

## 2026-12-19 Reduced motion and low battery
- Emulated `prefers-reduced-motion: reduce` on landing, builder and city at 390 px: no infinite CSS animations running in either mode, no errors. Landing and builder already pause their 3D loops when the tab is hidden; the city's frames stop natively when hidden, and now drop the elapsed time on return (`visibilitychange`), so nothing jumps.
- Story mode now starts paused under reduced motion (button reads Play; the viewer steps with Next) instead of auto-playing a cinematic.
- City: under 20% battery and not charging, the render resolution cap drops to 1 (Battery API only, so Chrome and Android; Safari ignores it). Checked with a faked battery: pixel ratio 3 to 1.
- Software rendering only.

## 2026-12-19 iPad Pro, offline page, share cards, RC merge
- iPad Pro (1024x1366, 1366x1024): no errors or overflow; music, Sources and KakiLima buttons in the top bar raised to 44 px on touch (`mobile.css` tablet block).
- `offline.html` fits 390x844 (light and dark), 360x640 and 844x390 with a 48 px button. The share cards (`assets/share/og-*.jpg`, 1200x630) look right. Their URLs still say `jalankita-my.vercel.app`; the repo is now kakilima-my, so the owner should decide whether the domain changes too.
- Merged `origin/claude/release-candidate` again. The merge dropped my day-summary phone rules from `story.css`; restored and re-checked (summary and closing chapter fit 390x844).
- Software rendering only.

## 2026-12-19 Tablet pass (768x1024 and 1024x768)
- Walked landing (all tabs), builder, city and the story picker at both sizes: no errors, no sideways scroll, layouts already tidy from the earlier tablet work.
- Only gap was touch size: at 1024 wide (desktop layout) and 768 the main tabs, sub-tabs, district and year pills, mini buttons, Plan pills, builder Undo/Redo/camera chips and the builder brand link were 32 to 38 px. A `pointer: coarse` and `min-width: 641px` block at the end of `mobile.css` makes them 44 px; mouse desktops are untouched.
- iPad Pro sizes (1024x1366, 1366x1024) were not checked. Software rendering only.

## 2026-12-19 Builder challenge, postcard, festive picker on phones
- 390x844: Festive season (four 44 px pills), Challenge HUD and the postcard flow have no controls under 44 px, no sideways scroll, no errors. Postcard already uses Web Share with a download fallback.
- Toasts ("Reach score 85...", "Postcard saved") used to sit on top of the Festive and Time-of-day buttons just tapped. With a panel open on a portrait phone they now float over the 3D view, one line, between the challenge pill and the camera chips (`mobile.css`, `.studio-toast`, offset is from the shell, so `top: 234px`).
- No leaderboard exists on any branch I can see; skipped.
- Software rendering only.

## 2026-12-19 Drive HUD and photo mode on phones
- Checked the delivery and bus HUD, drive buttons and photo mode at 390x844 and 844x390: no controls under 44 px, no sideways scroll, no errors. There is no leaderboard in the city page, only the bus HUD's "Best RM", which reads fine.
- Landscape: Tilt and Exit moved to the top-right corner (they sat on the road and hid the vehicle). Photo bar needed nothing.
- Software rendering only.

## 2026-12-19 Merged release candidate (its sound wins), finale screens on phones
- Merged `origin/claude/release-candidate` (10fc4bd lineage) again; on sound conflicts in `main.js` its side won (`initStory({... amb })`). My Sound sheet styling (`src/ambience`) sits on top and still works (open, swipe, outside tap).
- Day summary: new "All six together" button made five actions, so an odd one spans the row; time and stress boxes sit side by side so the card fits 390x844 with no scroll.
- Closing chapter card (`.sm-fin`): lifted clear of the letterbox bars, legend rows on one line, buttons fit.
- Not tested on a real phone.

## 2026-12-19 Story mode: landing merge, wider finale routes
- Merged `claude/landing-combined` (Take Action tab opens with `?tab=action`, checked). City files kept as on the story branch; landing's ambience engine in `main.js` was NOT wired in, so the release merge must choose between `cityaudio.js` and the ambience engine. `cityaudio.js` restored because the landing branch deleted it.
- Finale route ribbons widened 3.2 -> 9. Malay subtitles skipped (English-only rule).

> Read this first alongside `7YMERA/skills/project-skills/alif-manifesto/SKILL.md`. Update it in the same commit as any change. Keep under ~200 lines.



## 2026-12-19 Sound panel as a phone sheet, landscape fixes
- Did NOT merge story branch `d33f5d4`: it rebuilds the unified Sound on `createAmbience` and conflicts heavily with the RC (which already mounts `mountSoundPanel` with `sharedAmbience` on the city page). Needs a decision on which side wins. Aborted cleanly, nothing half-merged.
- Sound drawer (`src/ambience/panel.js`, `ambience.css`) is now a bottom sheet on phones: grab handle, swipe down, tap outside, big "Done", 48 px rows, safe-area padding. The dock, hint and Story pill step aside while it is open (`:has`). The landing's top-bar version keeps its dropdown.
- City landscape phones (844x390, 667x375): the dock rules now also apply to short landscape screens, the place shortcuts hide, the hint moves to the top. Tablet dock block limited to height over 500.
- Builder landscape: camera chips hide while a panel is open (they sat under it); they return on the 3D Street tab.
- Software rendering only.

## 2026-12-19 What's new on phones, story finale
- Merged `claude/release-candidate` into `claude/mobile-builder` (took the RC's `loadCute` loader for the animated packs; kept the deferred neon load and the model cache).
- "What's new": a 44 px "New" pill in the floating top-left cluster, and the panel is a bottom sheet with a grab handle (swipe down closes it; `.wn` added to `swipe.js`). Rules in `mobile.css` use `body .wn` to beat `epic.css`.
- Map legend chip moved under the cluster on phones so the cluster no longer covers it.
- Story day summary on phones now fits the screen with safe-area padding and a two-up button grid, "Back to the city" full width.
- 390 px, software rendering only. The full-page map is the Map tab; nothing separate to polish.

## 2026-12-19 Builder meshopt models, story and driving tap targets
- Builder (`animatedLife.js`, `nightDetails.js`) now loads the meshopt copies. `life_anim_*` were byte-identical to `cute_anim_*`, so it reads `cute/anim/meshopt/cute_anim_*`. No load errors at 390 px.
- Story controls and the Tilt button were 40 to 42 px high; all are now 44 px (landscape keeps 38 on purpose, short screens). Tilt and Exit moved 10 px right so they no longer touch the stick.
- Audited dock, story picker, story run and bus-driving screens at 390 px: nothing under 44 px, no text under 11 px, no errors. Software rendering only, not a real phone.

## 2026-12-19 City load: meshopt animated models and model cache
- City loads the meshopt copies of the animated packs and shop signs (`cute/anim/meshopt`, `cute/shop/meshopt`, from `claude/city-night-details`, see `docs/COMPRESSION.md`) in `animated.js`, `neon.js` and `story.js`. Builder (`src/builder`) still uses the plain files.
- 4x CPU, slow 4G: ready 30.1 s to 25.8 s, 5.8 MB to 4.9 MB (from 36.7 s and 7.9 MB at the start).
- `sw.js` now keeps `.glb` models (stale-while-revalidate, cache `jalankita-models-v1`). `city3d` registers it too. 77 models cached after one visit.
- Not done: streaming districts nearest-first. It needs `populate()` split by district, which I did not attempt blind. No models dropped.

## 2026-12-18 Low-end phone pass (4x CPU, slow 4G)
- Measured at 390 px, CPU x4, 1.6 Mbps, 150 ms latency. Landing: FCP 640 ms, interactive in 2.2 s, 164 KB, no 3D, so nothing to trim. Builder: first paint about 1 s.
- City was the stall: ready in 36.7 s, 7.9 MB. Shop signs and laundry (about 1.3 MB) now load after the loading screen closes (`neon` in `src/city3d/main.js`). Now 30.1 s, 5.8 MB. The rest is the 5 MB model library, which the street needs; pruning it is the next step.
- Builder shows a shimmer skeleton (`data-loading` on the canvas host, styles in `mobile.css`) while its kit streams in. The city already had a loading card.
- `terrain_color.jpg` and the 1024 logo are not loaded by any page, so I left them alone.
- Not tested on a real phone.

## 2026-12-18 · Mobile round 11: landscape iPad splash and full phone walkthrough (on `claude/mobile-builder`, merged with the latest `claude/release-candidate`)

- Landscape splash images for iPad, iPad Air and iPad Pro.
- Walked the latest RC at 390 px: landing and onboarding, map drawer, Network, all six Plan chapters, Build (preset, coach), Take Action, Ambience, city, story (picker and a run), night mood. No page errors, no failed requests, no sideways scroll on any step.
- Fixed: the city's **Story mode** chip was scrolled out of sight in the phone dock (the row opens scrolled to the active chip), so it is now its own gold pill under the title on phones. The story picker's fifth card (Nadia) now spans the row.
- Merge: `story.css` (kept my tablet rules and the RC's phone rules), `play.html` (RC's share image plus my theme-colour pair), log (kept both).

## 2026-12-18 · Mobile round 10: city on tablets, status bar, splash (on `claude/mobile-builder`)

- **City and story mode on iPads (768 and 1024):** centred dock, the hint moves to the top so it no longer sits on the chip rows, bigger minimap hidden during stories, story label kept under the letterbox bars, chooser as a centred card. Driving controls moved for the wider screen.
- **Status bar:** `theme-color` now has light and dark values (ivory and deep teal for the landing and builder, navy for the city). iOS standalone uses the `default` status bar on the landing and builder (it follows the system light or dark setting and no longer draws white text over the ivory top bar) and `black-translucent` on the city page. Manifest `theme_color` ivory, `background_color` navy.
- **Splash screens:** 11 portrait `apple-touch-startup-image` files in `assets/pwa/splash/` (iPhone 8 up to 15 Pro Max, iPad, iPad Air and Pro) in the cobalt-to-golden gradient with the app icon; Android builds its own from the manifest. Landscape iPad launches show the portrait image's colour only if iOS falls back, otherwise a white flash.
- Open: no true dark theme for the site itself; only the system chrome follows dark mode. Splash images not checked on a device.



## 2026-12-18 · Mobile round 9: Plan pills and tablets (on `claude/mobile-builder`)

- **Plan chapter pills** are 44 px wide in a row that scrolls sideways with snap, and the current chapter scrolls into view (`initPillScroll` in `swipe.js`). Commute Line stops are 44 wide too. The tap-target script now finds nothing under 44 px on any tab at 390.
- **Tablets (`mobile.css`):** portrait iPad (600 to 780 px) keeps the phone layout but sheets, builder panels and the dock sit centred at 640 px instead of stretching. At 781 to 1200 px (iPad landscape, small laptops) the top bar drops the brand sub-line, text labels and KakiLima so it stays on one line, and the builder panels are centred at 640 px (the builder switches to its phone-style tabs below 1080 px).
- **Welcome hero (`epic.js`):** tapping any main tab or the brand now dismisses it; before, on iPad landscape it stayed over the tabs.
- Checked at 768x1024 and 1024x768: landing tabs, Network, builder and city, no sideways scroll.

## 2026-12-18 · Mobile round 8: swipe-to-close, offline page, reduced motion (on `claude/mobile-builder`)

- **Swipe down to close:** every bottom sheet (Plan, Take Action, Network, builder Design and Metrics) has a 30 px grip zone (`.m-grip`, injected by `initSheetDismiss` in `src/v2/swipe.js`). The sheet follows the finger and closes past 90 px (Plan, Action and Network go to Map; builder panels go to 3D Street). Sheet entry animations now use `backwards` fill so the drag transform works.
- **Offline:** `sw.js` + `offline.html` (copied into `dist` by `vite.config.js`). The worker caches only the offline page and shows it when a page load fails; nothing else is cached, so deploys show up straight away. Registered from `src/v2/app.js` on https and localhost. Tested with the preview build and the browser set offline.
- **Reduced motion:** a phone-wide rule in `mobile.css`, `city3d.css` and `story.css` collapses animation and transition time when the phone asks for reduced motion (the 3D engines already honoured the setting). No in-app toggle; it follows the system setting only.
- Open: the Vercel `cleanUrls` redirect on `/offline.html` is handled by re-wrapping the cached copy; not tested on the live host.




## 2026-12-18 · Mobile round 7: touch feel (on `claude/mobile-builder`)

- **Tap targets:** every button, pill, tab and slider on phones is now at least 44 px tall (checked by script on all five tabs at 390 px). Left at 40 px wide: the Plan chapter pills and Commute Line stops (44 tall).
- **Swipe:** `src/v2/swipe.js`, left or right on the tab strip moves between tabs (phones only, touch only; the strip uses `touch-action: pan-y`).
- **Pinch:** builder (`play3d.js`): two fingers zoom the orbit camera; city (`city3d/main.js`): two fingers move the camera forward and back in fly and walk. The landing map already had pinch.
- Open: swipe from the top strip of a sheet was not wired (only the tab strip); pinch tested with synthetic touches only.
- To pull everything mobile: merge `claude/mobile-builder` (it contains `mobile-rc`, `mobile-story` and `mobile-games`).

## 2026-12-18 · Mobile round 6: 360 px, landscape, story mode (on `claude/mobile-builder`)

- Checked the landing (map, drawer, plan, build) at 360x640 and story mode with the updated animated people at 390, 360 and sideways: no sideways scroll, no errors.
- Phones held sideways (`max-height: 500px`, landscape): top bar icon-only, legend hidden, builder hero slimmer, story caption becomes a slim bar on the right with the minimap hidden.
- Open: the full-page `mapMode` page is not in the combined landing; only its Map tab was checked.

## 2026-12-18 · Mobile round 5: builder challenge, postcard, gallery (branch `claude/mobile-builder`)

- Branch = `claude/mobile-games` + `claude/project-thread-2rjp8m` merged (conflict: `cute_anim_people.glb`, took the builder branch's newer file; log kept both).
- Checked the Challenge timer, Postcard export, Street gallery and Festive/Time-of-day rows on `play.html` at 390 px: all usable, no sideways scroll. Tuned: challenge pill sits below the preset card, toast clears the bottom tab bar.
- Open: the challenge timer and postcard were run in software rendering only.

## 2026-12-18 · Mobile round 4: driving games and time-lapse on phones (branch `claude/mobile-games`)

- Branch = `claude/mobile-story` + `claude/project-thread-0lkg3d` (motorbike, bus and delivery games, stats, time-lapse). Conflicts in `city3d.html`, `city3d.css` and `main.js` resolved by keeping both; the older `CityAudio` and its Sound button were dropped in favour of the shared ambience engine.
- Touch controls while driving: the existing stick steers and throttles; added a hold-to-sprint **Boost** button, **Exit game**, and **Play again** after a delivery run (it was a keyboard R only). The dock and map hide while driving, the HUD wraps under the title, and the hint explains the stick.
- Time-lapse and City stats: panels sit clear of the year and the minimap on phones.
- Added a hold **Brake / reverse** button (holding it stops, then reverses) and an optional **Tilt: on/off** steer using the phone's motion sensor (asks permission on iPhone; the stick then only handles go and brake). Tilt untested on a real device.
- Open: playtested only in software rendering.

## 2026-12-18 · Mobile round 3: story mode, popovers (branch `claude/mobile-story`)

- Branch = `claude/mobile-rc` + `claude/project-thread-p6yiad` (story mode) merged; conflicts only in `city3d/main.js` imports/`window.CITY` (kept the RC's fx, animated props and shared ambience, plus `initStory`).
- Story mode on phones (`src/city3d/story.css`): chooser is a bottom sheet, district label clears the letterbox bars, minimap hidden while a story runs, tighter caption and control rows.
- The music track picker was unreachable on phones; the chevron is back inside the floating cluster.
- No bus or delivery game exists on any remote branch, so their touch controls were not checked.

## 2026-12-18 · Mobile pass on the release candidate (branch `claude/mobile-rc`)

- **Top bar at phone width:** five tabs (Map, Lines, Plan, Build, Act) now share one row. The tab-pill element injected by `epic.js` was a 6th grid cell and wrapped the bar; hidden under 900 px. Ambience, music and Sources moved into one small floating cluster under the bar (top left), which also keeps the Ambience drawer on-screen.
- **Network tab:** now a bottom sheet that scrolls as one page (plan card no longer scrolls inside itself).
- **city3d:** Photo, Day-night, Storm, Motion and Sound controls fit in three tidy rows; hint and stick moved clear of them.
- All in `src/v2/mobile.css` and `src/city3d/city3d.css`, phone-only. Checked 390 and 430 px, no sideways scroll.
## 2026-12-19 · Reel and demo fixes, 30 s vertical trailer (branch claude/share-trailer)

- `weekend-reel.mp4`: prayer shot reframed so it ends outside the masjid canopy.
- `make-your-own-story-demo.mp4`: first scene now starts on "Today" and flips to the idea (the capture rig re-seeks the first beat in the before view).
- `trailer-vertical-30s.mp4` (30 s, 1080x1920, sound): the main trailer path at 9:16. Filmed from `claude/project-thread-0lkg3d` (bac984f), not `claude/release-candidate`: on release-candidate the motorbikes and props along the five-foot ways render as black blobs under swiftshader (golden hour, shophouse streets). Worth a look in a real browser before release.
- All media is in the project files folder `kakilima-trailer/`, not in git. The swarm was ended by the owner after this.

## 2026-12-19 · Weekend reel and Make-your-own-story demo (branch claude/share-trailer)

- `weekend-reel.mp4` (28 s, 5.1 MB, sound): car-free Sunday (weekend mode on), Friday prayer at the masjid and school-out (golden hour), rain umbrellas in the five-foot way. Filmed from `claude/project-thread-0lkg3d` tip bac984f.
- `make-your-own-story-demo.mp4` (26 s, sound): a scripted cursor opens Story mode, Make your own story, picks Faiz, turns ideas on and off, plays it (tunnel off stays "Today", lane and island flip to the idea). Filmed from `claude/project-thread-p6yiad` tip 10df53a.
- Both are in the project files folder `kakilima-trailer/`, not in git (size). Capture scripts are in `tools/share-capture/`.
- Open: the prayer shot ends under the masjid canopy; custom stories start in the "after" view, so the demo shows no flip on the first beat.

## 2026-12-18 · Pole fix and smaller loops (branch claude/share-trailer)

- Story trailer re-filmed for the two island-stop clips with a higher, side-on camera (`off: [[9,3.0,-7],[10,2.4,-2]]`, set at runtime in the capture rig on the story branch, not committed there), so no palm trunk crosses the child or the wheelchair user. `story-trailer.mp4` 33 s, 6.4 MB.
- `assets/share/story-vertical.mp4`: 9:16, 1080x1920, 15 s, 4.3 MB, with sound. Aina at the island stop, then Pak Hassan under the arcade, intro and end card. Filmed at a 720x1280 viewport (the story caption card is the phone layout).
- `docs/hero` loops are now WebP only (1.5 MB city, 0.7 MB story, both under 2 MB, 480 px). GIF versions (2 to 4 MB) were taken out of git; they live in the project files folder `kakilima-trailer/gif/`. README uses the WebP.

## 2026-12-18 · Story trailer, loops and README hero (branch claude/share-trailer)

- `assets/share/story-trailer.mp4`: 33 s, 1280x720, 6.4 MB, with the ambience soundtrack. Aina and Pak Hassan, today then with the idea in (island bus stop, five-foot way), captured frame by frame from the story branch `claude/project-thread-p6yiad` (not merged here; a throwaway worktree ran it) via `CITY.story.seek` and auto mode.
- `docs/hero/`: `banner.jpg` (1600x640), `loop-city` and `loop-story` as GIF (README) and animated WebP (social, 1.5 to 3.7 MB). README now opens with a hero block; the agent handoff text below it is unchanged.
- Open: the story cut needs the story branch merged before anyone can re-film it; animated WebP is not decodable by ffmpeg, so keep the source frame scripts if loops need redoing.

## 2026-12-18 · Share cards and trailer (branch claude/share-trailer)

- New 1200x630 OG cards in `assets/share/`: `og-card.jpg` (home), `og-play.jpg` (play.html), `og-city.jpg` (city3d.html), `og-street-studio.jpg` (ready for the Street Studio page, not wired: that page lives on `claude/project-thread-2rjp8m`). All use clean stills from the 3D city, same layout as the old card. OG/Twitter tags updated in `index.html`, `play.html`, `city3d.html` (the last had none).
- `assets/share/trailer.mp4`: 40 s, 1280x720, 24 fps, 7.4 MB, silent. Captured frame by frame from `city3d.html?shot=1` (paused loop, `CITY.frame(1/24)`), morning, golden hour, night, with brand titles. `og:video` added on the home page.
- Round 2 (same branch, merged with `claude/release-candidate`): soundtrack recorded from the shared ambience engine (`src/ambience/engine.js` on `claude/project-thread-kl8t6a`) in headless Chromium by capturing its output node in real time, with morning, golden and night scenes; muxed into `trailer.mp4` (now 8.0 MB). `trailer-vertical.mp4` is a 15 s 1080x1920 cut (4.0 MB). On release-candidate `play.html` is Street Studio, so it now uses `og-street-studio.jpg`; `og-play.jpg` (congestion game) is unused there.
- The "40 -> 22 min" claim: HANDOFF and OWNER-STORIES say 40 min is measured, 22 min is a projection. The home card now says so, and the play card no longer names route 750 (site rule).
- Open: `city.html` and `transit.html` (dev kit pages) have no OG tags; the ambience engine is not wired into the trailer pipeline as a script (one-off rig).

## 2026-12-18 · Release candidate (`claude/release-candidate`)

- Merged into `claude/landing-epic`: `transit-network`, `mobile-clean`, `project-thread-kl8t6a` (ambience), `-wkdxs8` (map), `-2rjp8m` (builder), `-0lkg3d` (city), `audit-fixes`. Re-merge periodically.
- Conflicts: CLAUDE-LOG (kept both), `city3d.html`, `city3d.css`, `city3d/main.js` (kept the shared ambience engine and its Sound panel; dropped the city branch's older `CityAudio` and its Sound button; kept photo mode, fireworks, storm, signage, animated props), `transit/palette.js` (kept the version with `teal` for BRT).
- Fixed in the merge: epic tab pill followed stale widths once the Network tab and Ambience button appeared (now a ResizeObserver); an empty selector on the Build tab.
- Open: at 390 px the top bar wraps the tab row onto a second line now that there are five tabs plus the Ambience button.
- Re-merge 2 (also `mobile-rc`, `mobile-games` incl. story mode, `city-night-details`, `share-trailer`, latest builder/city/audit-fixes): kept the shared ambience engine over the city's older `CityAudio`; builder and city both shipped `cute_anim_*.glb` with different contents, so the builder's copies are now `life_anim_*.glb` (loader in `src/builder/animatedLife.js` updated). Tab switches now slide panels in from the tab's side, settle the map and run a route light across the top bar (`epic.js`, `epic.css`).
- First-visit hint `src/v2/onboard.js` (+ `.onb` rules at the end of `epic.css`): a card "Three places to start" with Open Build, Open 3D City and a Sound pointer (ring around the Ambience button). Shows once (`localStorage` key `jk-onboard-v1`), after the desktop hero closes or ~2.5 s after load on phones; skipped for deep links; Esc or Got it closes it. Re-merged city (LOD pass), mobile-games and builder; kept the city's `lite` limit for widths up to 820 px plus its far-cull constants.
- Performance and accessibility pass (headless Chromium, `vite preview`): first load of `/` is ~1.0 MB over 19 requests on both desktop and phone (three 0.5 MB, app 0.13 MB, fonts 0.18 MB); the builder (`mount-*`) and city bundles load only when opened. The Google Fonts stylesheet no longer blocks first paint (preload plus `onload`, with a `noscript` fallback). Accessibility scan of `/`, `city3d`, `play`, `transit` at 1440 and 390: lang, one h1, no missing alt, no unnamed buttons or inputs, no duplicate ids, targets at least 32 px; the only gap was the 13 unlabeled transit preview canvases, now `role="img"` with the caption as label. Share images are JPEG (`assets/share/*.jpg`); `og-card.png` (358 KB) is no longer referenced by the pages. Not done: the ambience engine (46 KB) is still imported eagerly by `app.js`; making it a dynamic import changes startup order and was left alone.
- Story mode used the old `CityAudio` (`audio.on/ctx/master/tone`); `city3d/main.js` now passes a small adapter (`storyAudio`) over the shared ambience engine, and `story.js` calls `audio.toggle()` instead of clicking the removed Sound button. Narration ducking is a no-op for now.

## 2026-12-18 · Epic landing pass (desktop only, branch `claude/landing-epic` off `claude/landing-combined`)

- New `src/v2/epic.css` + `src/v2/epic.js`, linked after `app.js` in `index.html` (all rules behind `min-width: 901px`; motion behind `prefers-reduced-motion: no-preference`). Does not touch `mobile.css`.
- Hero on first load: "Selamat, *bukan nasib.*" in Instrument Serif over the live map, route line draws, count-up 18 km / 40 min, "Enter the map" and "Read the plan". Skipped for deep links (`?` or `#`). Esc or Enter skips.
- Serif display titles and `[ bracket ]` eyebrows in panels. Sliding tab pill, travelling route light under the top bar, button sheen, breathing live dots, hover lift on cards.
- Every tab never sits idle: panels slide in, their children rise in turn on each tab, subtab and plan-chapter change, and items below the fold reveal as you scroll the panel.
- Fixed: the dark ~54 px band under the map (canvas was `position: fixed` inside the overflow-hidden stage). It is now absolute and lifted by the top bar height, in `v2.css`; checked at 1440 and 390 px.

## 2026-12-18 · Mobile round 2: install, feel, performance

- **PWA:** `assets/pwa/manifest.webmanifest` + icons (192, 512, maskable, apple-touch) linked from `index.html`, `play.html`, `city3d.html`, with iOS standalone meta. No service worker yet, so it installs as a shortcut only.
- **Feel:** safe-area padding on the top bar and dock, press-scale on tappable controls, sheet rise-in, tap highlight off, `overscroll-behavior: contain`, and a light haptic tick (`src/v2/haptics.js`, Android only, off with reduced motion). All in `src/v2/mobile.css`.
- **3D on phones:** `city3d` now treats screens up to 820 px as lite and lowers its render resolution when frames stay slow (recovers when faster). Landing and builder already used pixel ratio 1 and no shadows on phones.
- Open: no offline support; the adaptive resolution was checked only in software rendering, so real-device frame rates are untested.

## 2026-12-18 · Map page polish pass 1 (branch claude/project-thread-wkdxs8)
- **Pass 2:** phone place card is a bottom sheet with a grabber (drag down to dismiss, up or tap to expand), compass hides while it is open, and the heatmap legend shows a gradient colour bar with low/high ends.
- **Merged `origin/claude/landing-combined`** into this branch (conflicts only in CLAUDE-LOG and mapMode.css, both kept). Note: its `index.html` now runs the v2 engine (`src/v2/`); the old `src/mapMode.js` polish above only applies to the legacy Map Mode.
- **v2 map tab:** `src/v2/transitLines.js` adds streaming light pulses along the elevated LRT and the underground Dream Transit line plus breathing station beacons (texture-offset and transform/opacity only, reduced motion respected). Wired into `src/v2/engine.js`.
- **Ported to v2 (`src/v2/app.js`, `v2.css`):** proposal rows now have switches, and an on-map Legend (right side, collapsed on phones) lists the proposals switched on.

- **Map Mode (`src/mapMode.js`, `src/mapMode.css`):** layers are now compact switch rows with an (i) button for details, camera controls use icons plus a live compass needle, and a new on-map Legend lists the active layers (collapsed on phones). Transform/opacity only, no backdrop-filter. Based on `main`; rebase onto the round 2 branch when it lands.


## 2026-12-18 Sky check and frame-cost pass
- Morning, rain and storm skies sampled: no pink (R never above G and B at the sky). Screens `q-sky-*.png`.
- Chunks beyond FAR_CULL (1100 m full, 520 m lite) are not drawn, shadow-casting chunks only within 190 m (110 m lite), animated pieces frozen and hidden beyond 90 m in lite, laundry poles hidden beyond 110 m (they were ~400 draw calls).
- Draw calls, all passes, headless: aerial 1436 -> 1072 (full), 696 (lite); boulevard 1299 -> 1005 / 785. Triangles still 4-6 M per frame in all passes; no phone has been tested, only counts.

## 2026-12-18 Neon merge, lit interiors, sky grade
- Merged `claude/city-night-details` (neon blade signs, fascias, swaying laundry poles).
- Lit shop interiors (Kopitiam, Sundry, Tailor) instanced into the arcade bays in front of the dark shutters (the shophouse model has solid shutters, so they do not show through glass). Neon and interior emission follows the time of day. Shopfront-style glass gets clearer at night (opacity 0.86 -> 0.52), which also affects tower glass.
- Sky shader: three-stop gradient with a cyan-leaning middle so the golden-hour sky no longer averages into lilac (no pink/purple rule). Night lifted slightly (hemi 0.8, exposure 1.35).

## 2026-12-18 Time-lapse, island-stop paint, story merge
- `timelapse.js`: "Time-lapse 2026 -> 2036" button. 18 s camera glide with a year counter while lanes repaint (fade), the bike track fades in, canopies, car-park decks and the pasar street grow, MRT frequency doubles; the City stats panel updates live. Esc or tap the year to skip. Reduced motion jumps straight to the plan.
- Island-stop modules now get the plain-road overlay too when lanes are off.
- Merged `claude/project-thread-p6yiad` (Story mode) into this branch; conflicts were imports and `window.CITY` only.

## 2026-12-18 Plan ideas that change the scene (aligned with docs/HANDOFF.md)
- `ideas.js` + `traffic.setIdea`: six switches in the City stats panel, default ON (the 2036 plan); untick to see today. Goal 1 lanes (reserved lanes vs grey road, buses and cars share lane and slow when off), bike track, Goal 2 shaded five-foot ways and MRT every 3 min (2 vs 4 trains), Goal 3 car parks become green decks with trees, car-free pasar street (paving, stalls, no cars).
- Stats are now measured against "today" (all off). Island-stop modules keep their baked paint when lanes are switched off. Draw calls aerial about 1020.

## 2026-12-18 Diverse cast, perf pass, city stats
- `cute_anim_people` (8 characters) now walks the promenades and loops around both stations; animated pieces are hidden and frozen beyond 150 m and do not cast shadows.
- Perf: instanced chunks only cast shadows within ~190 m of the camera. Draw calls (all passes, headless count): aerial 1607 -> 1053, boulevard 1359 -> 972, station 697 -> 636. Triangles down about 40% in the aerial view.
- City stats overlay (`stats.js`): modal share, average commute and CO2 per commuter reacting to five switchable ideas. Illustrative what-if model with round assumptions, not data. The bike-track idea also shows or hides the animated cyclists.

## 2026-12-18 Playtest, leaderboard, crowd, LRT halts
- `tools/city-playtest.js`: scripted end-to-end check (bus boards and alights, throttle moves, courier drop, time-up saves score, R restarts, bus best saved on exit, no page errors). All 9 checks passed headless.
- Leaderboard: localStorage `kk-city-scores` (top 5 courier by RM, best bus fare), shown in the HUD.
- Ambient crowd at the stations and island stops; cute LRT platform halts scaled to fit between the tracks at z +-225.

## 2026-12-18 Bus driving, delivery game, bridges and promenade
- `drive.js`: three drive modes. Motorbike (free), bus (stop at island stops: alight, fare, board up to 20, waiting passengers regrow), delivery game (60 s, gold beam drops, +14 s per drop, R restarts). HUD is `#hud`.
- River: boulevard bridge (76 m) with approach road, two narrow bridges at x +-190, riverside promenade with lamps and trees.
- Open: cute LRT island platform not placed. Not play-tested by hand, only started and driven a few frames.

## 2026-12-18 River, driving, more animated pieces
- `river.js`: river along the north edge (z -410) with five cruising boats; plantation belt skips it.
- Drive mode ("Drive a motorbike"): chase camera on the animated moto, W/S/A/D, Shift boost, uses the walk colliders. Stick works on touch.
- Animated cyclists (bike lane), satay sellers (market), cats, circling birds.
- Open: cute LRT island platform not placed; no boats-under-bridge, no bus driving.

## 2026-12-18 Animated hero pieces
- `src/city3d/animated.js`: plays the `cute/anim` GLBs with AnimationMixer (spinning wau, rippling flags, bus with opening doors, walkers that stroll the promenade). Few instances, not baked. Frozen under reduced motion.
- Not placed: `cute_lrt_platform`, still open with river/boats and drivable vehicles.

## 2026-12-18 City round 5: weather, fireworks, landmark, reduced motion
- Storm mood with lightning (`fx.js` Lightning: exposure flash + bolt), Fireworks button (night, pooled round points), KL-tower-style landmark (`proc.klTower`, two placed outside the grid).
- Reduced motion: no tour (starts in fly), auto day-night and fireworks disabled, no lightning flashes.
- Open: river with boats and drivable bus/motorbike not built yet.

## 2026-12-18 City round 4 pieces
- Placed cute masjid (M block), kampung houses (mixed into K blocks), clock towers (park, heritage courtyards), food trucks (night market, heritage courtyards), Saga sedan, compact hatch and green feeder bus (traffic and parked cars). Models pulled from `claude/lowpoly-lite`.

## 2026-12-18 City Story mode (branch `claude/project-thread-p6yiad`, off `claude/project-thread-0lkg3d`)
- New: `src/city3d/story.js` (engine, HUD, Before/After scenes), `stories.js` (cast and captions), `story.css`. Gold **Story mode** button in the dock opens a chooser: Aina (schoolkid), Puan Siti (mum + pram), Faiz (delivery rider), Pak Hassan (wheelchair). Each has 3 scenes with a cinematic camera that follows them, a caption, and a big Before / After toggle (auto flips mid-scene; B key, arrows, Esc work).
- Before/After: the city is the "after". "Before" scales to zero the instances inside a box (`hideBox`) and adds old-style props (parked motorbikes, pole and puddle bus stop, cars on the promenade, mixed junction); the tunnel scene adds portals as an "after" prop. All restored on exit.
- `main.js` only gained the import, one `initStory(...)` call, a `story` mode branch in `updateCamera`. Test hook: `CITY.story.seek(id, beat, u, 'before'|'after')`.
- Round 2: Faiz rides the animated moto (`cute_anim_moto.glb`); fifth story **Nadia** (office worker: promenade, station, MRT cab view, `ride` and `fixed` beats have no toggle); **day summary** card after each story (sums per-beat `save` minutes and `stress` 0 to 10, labelled illustrative); **Sound** and **Narrate** buttons in the HUD (browser speech voice reads captions and ducks the ambience; short procedural cues per scene through `audio.tone`).
- Round 3: merged the latest city branch (new people model). Nadia is now fivefoot, `station` (Before/After: parked cars vs promenade; camera sits road-side and pans from her to the station, clear of the promenade trees), MRT ride (still fixed, no visual change to toggle). Copied the phone story CSS from `claude/mobile-story` (did not merge that branch: it carries the whole release candidate).
- Round 4: **Make your own story** (chooser or summary card): pick a commuter and which of six ideas are on (`IDEA_OF` maps scenes to ideas); places with an idea off stay in the "before" view with no toggle, and the summary only counts ideas that are on. `start(id, customSet)`.
- Round 5: **Frequent MRT** now has a visual: Nadia's `platform` beat (scene `platform`): before = crowded platform and a board reading 9 min with the trains held away (`platformTick` pins `traffic.trains[0..1]`), after = a train glides in over 5 s and the board counts down to NOW. The cab ride stays as a fixed beat. **Save postcard** on the summary card draws a 1200 x 800 PNG with Canvas 2D (`postcard()`), shared with the Web Share API where files are supported, otherwise downloaded. Open: platform framing is cramped (crowd close to the camera, board small).
- Round 6 (framing sweep, all 16 scenes on desktop and 390 px): gold ring under the person, camera stands back and aims lower on portrait screens (`portrait` in `update`), promenade walks moved to x 32.9 so they don't pass through the tree trunks (x 34.6), platform camera pulled back and board enlarged. Bug fixed: `MOVE_YAW` lacked `office`, which made Nadia's matrix NaN (invisible).
- Round 7: sixth story **Cik Mariam** (wheelchair: raised zebra, level bus boarding with an `after` bus parked flush with the island platform, clinic five-foot way); tag no longer wraps on phones, platform board scales up in portrait, Aina's promenade camera raised. Open: static bus at the island can overlap a live bus.
- Round 8: station kit `cute_anim_psd.glb` (copied from `claude/city-night-details`): three platform screen door modules at x 2.0, z 125/135/145, opened together about 5 s after the train arrives in the platform scene (`setDoors`). `traffic.hold` (new, 3 lines in `traffic.js`) stops live buses 23 m before the island stop while an island scene plays, so the static after-bus can't be driven through.
- Round 9: **closing chapter** (chooser button "Closing chapter" and "All six together" on the summary card): golden-hour aerial pull-back, each story's route drawn as an additive glowing ribbon with a tall beam at both ends (`buildFinale`, `finaleTick`), legend and a counting-up "time saved together" (sum of every beat's `save`, 63 min, illustrative), then **Take Action for 2036** linking to `./index.html?tab=action` (the landing's `?tab=` param exists on `claude/landing-combined`, not on this branch's older index.html). Test hook: `CITY.story.finale()` then set `CITY.story.state.ft`.
- Open: tunnel is portals only (ground is opaque, no real dig); Aina, Siti (with pram) and Hassan use the walking cast `assets/models/cute/anim/cute_anim_people.glb` (copied from `claude/lowpoly-lite`, node animations, one mixer); Faiz is still the static delivery rider; falls back to static people if the GLB fails to load.

## 2026-12-18 City round 3 (festive pieces, signage, day-night, photo mode)
- Placed the 14 new cute pieces: Chinese temple and gopuram (scaled up), PPR flats and terrace houses, cendol and satay carts, trishaws, lantern strings (market, temple court, heritage street), Jalur Gemilang flag poles on the promenade, wau kites over the park, petrol stations in some terrace blocks.
- Transit-kit signage (`src/city3d/signage.js`, imports `src/transit/signs3d.js` from `claude/transit-kit`): station pylons, wayfinding gantries, bus-stop totems.
- Day-night button (auto cycle, 28 s per mood) and Photo mode (P key, hides UI, Save photo downloads a PNG).
- Open: bus totems and traffic lights not yet checked up close, no real-device fps.
## 2026-12-18 · Mobile pass (390 and 430 px)

- New `src/v2/mobile.css` (linked from `index.html` and `play.html`, phone-only media queries): even tab bar, flush Plan and Take Action bottom sheets with grab handles, scroll-shadow map dock that hides while the drawer is open, Build tab with a 3-up preset row, bottom coach card, tidier panel sheets. `src/city3d/city3d.css`: compact title and map, two single-row chip bars. Also fixed "undefined min/trip" on Take Action.
- Open: the full-page map (`mapMode`) was not separately reworked; no sideways scroll at 390 or 430.

## 2026-12-18 · Ambience round 2: landing, UI cues, richer voices

- **One shared engine per page** (`sharedAmbience()` in `src/ambience/engine.js`): the landing, the Build tab and the city share one Sound state, so there is no double audio. Landing has an "Ambience" button in the top bar (`src/v2/app.js`: zone by tab, time of day and Hujan follow the dock; the Build tab hands the scene to the Street Studio). The landing keeps its own track player for music.
- **UI sound cues** (only while sound is on): soft bell cues for taps, tabs, toggles on/off, sliders, plus `amb.cue('success')` for pages to call. One delegated click listener, nothing to wire per button.
- **New voices:** distant thunder in heavy rain, bus air brake + stop bell, motorbike beeps, ice-cream bike horn, gecko at night, koel by day, grace notes, a low gender line, kendang hand drum in busy blocks, key shifts with time of day.
- Phones: on the landing's top bar the tabs, music pill and Sources shrink to 38-40 px to fit the new button (checked at 390 px, no overflow).
- Open: levels are only checked as RMS in headless Chromium, not by ear.

## 2026-12-18 · Shared ambience and music (city + builder)

- New `src/ambience/`: `engine.js` (procedural Web Audio, no files), `panel.js` + `ambience.css` (big Sound button with a drawer: Turn off, Music, Distant call to prayer, Volume). Off until tapped; reduced motion = calmer (fewer one-shots, music starts off).
- Beds: rain on zinc (+ roof ticks), traffic, wind, cicadas, night crickets, lake water, crowd murmur, mamak clatter, pasar malam sizzle and generator hum, train cabin. One-shots: motorbikes, MRT chime + muffled PA, LRT pass, temple bell, birds, frogs. Zoned by block letter (`zoneAt` in `city3d/layout.js`), time of day and weather; high flight muffles the mix.
- Music: slendro-style generative bell phrase, soft pad, gong, lo-fi kick and brush, vinyl crackle; tempo, density and filter follow zone, time of day and rain.
- Call to prayer: optional, off by default, mosque and kampung blocks at morning or golden only. The built-in voice is an abstract soft texture, not a recitation; pass `createAmbience({ prayerUrl })` to use a real recording the owner has the right to use.
- Wired: `city3d.html` (Sound group in the dock, scene updated every 0.3 s, MRT mode = cabin) and `src/play-sound.js` (builder state: lanes, rain, tod, lrt, stops).
- Checked in headless Chromium: no errors, every voice audible, silence when off. Not heard by a human yet; mix levels need the owner's ears.

## 2026-12-18 · Combined landing: round-4 tabs + Street Studio mounted + 3D City link

- Branch `claude/landing-combined` = round-4 base + builder branch + `city3d.html` branch. The Build Street tab now calls `mountBuilder` (`src/builder/mount.js`) instead of an iframe; "3D City" link in the tab bar. The scroll story (Commute Line rail, `src/journey.*`) lives on `claude/project-thread-e1cps5` (main base) and is not in this tabbed page. The Plan tab now has a Commute Line (chapters as stations, "Build" as terminus, now/next stop; `buildCommuteLine` in `src/v2/app.js`, styles at the end of `src/v2/v2.css`). The full scroll story is still only on `claude/project-thread-e1cps5`.


## 2026-12-18 (late): animated life in Street Studio
New `src/builder/animatedLife.js` (self-contained) plus 5 lines in `src/play3d.js` (import, `life` instance, `life.populate` after the mamak block, `life.update(dt)` in `frame`, load alongside `loadKit`). Walkers on the kaki lima, cyclists on the track, satay seller or cat at each stall, birds overhead; node animation via AnimationMixer, ~14 actors, `assets/models/cute/anim/*.glb`. Verified in the real builder with Playwright (no console errors). Drop the play3d.js hunk to disable.

## 2026-12-18 · Street Studio: timed challenge

- **Challenge button** (`src/play-challenge.js`): loads the 2026 Federal Highway, starts a 90 s clock, red timer pill shows time and live score; reach score 85 to win. Best time is kept in localStorage `jk-street-challenge-best`. Also re-merged `claude/animated-life-builder` (batched actors, ~171 draw calls).
- Open: before/after slider; challenge has a single fixed target and start street.

## 2026-12-18 · Street Studio: animated life merged

- Merged `claude/animated-life-builder` (fast-forward): `src/builder/animatedLife.js` + `assets/models/cute/anim/*` plus the small hook in `play3d.js` (walkers, cyclists, satay sellers, cats, birds). Draw calls rise from ~152 to ~247 at 1440 px, so check fps with CPU throttling x4 on phones before shipping.

## 2026-12-18 · Street Studio: street gallery, lighter stamp, share sheet

- **Street gallery** (Design panel): one-tap Jalan Petaling (night market, CNY lanterns), Bangsar (bus lane, bike track, golden hour) and Brickfields (LRT, footbridge, Deepavali) setups. Loose illustrative takes, not surveyed. Petaling scores 66 thanks to the people-first rule below.
- **People-first scoring:** one car lane each way and a 4.5 m+ walkway is not judged on bus speed (fixed 17.5 of the 25 bus points, and the bus goal counts as met) and earns +12 walking bonus (`ev.peopleFirst` in `evaluateStreet`, used in `scoreStreet`).
- **Postcard:** light greeting stamp so it reads at night; on phones it opens the Web Share sheet (falls back to a download).
- Open: before/after slider, timed challenge mode.

## 2026-12-18 · Street Studio: postcard export

- **Postcard button** (`src/play-postcard.js`): saves a 1080x1350 JPEG of the current 3D view with a season greeting, score badge, tier and the street's key features. Separate from the 1200x630 blueprint export.
- Open: greeting stamp is dark and blends into night scenes; no share-sheet integration, download only.

## 2026-12-18 · Street Studio: cute raised zebra

- Raised zebra crossings now use `cute_raised_zebra.glb` (scaled to the road width, 0.4 high); the box version is the fallback. Signals and the median refuge stay as built geometry.
- Not swapped, on purpose: `cute_island_bus_stop` bundles its own lanes (our stop sits on the user's lane layout), `cute_tunnel_portal` has its own ramp walls that clash with our trench, and `cute_bike_lane_kit` is a fixed 5.7 m module. Files for these are not copied. Postcard export is still open.

## 2026-12-18 · Street Studio: festive seasons

- **Festive season** group in the Design panel (`fest=raya|cny|deepavali` in the share URL, saved in undo): lantern strings across the street every 15 m (green and gold ketupat for Hari Raya, red lanterns for CNY, marigold diyas for Deepavali), glowing kerb lights every 3 m, and Deepavali kolam rings on the footpath when it is 2.4 m or wider. Basic (unlit) materials so they glow at night. ~152 draw calls, 150k tris.
- Fix: the time-of-day pill selector now needs `[data-tod]`, since the season pills reuse the `.tod-pill` style.
- Open: postcard export not built; no festive sound or tour captions.

## 2026-12-18 · Street Studio: guided tour

- **Tour button** (`src/play-tour.js`): hides the panels and runs a 7-step cinematic camera sequence (overview, top-down, bus stop, tunnel, ride the bus, ride a bike, back) with a caption per step. Drives the existing camera pills; clicking the 3D view or "Stop tour" ends it.
- Captions react to the street: they say whether you built a bus lane, island stops, a tunnel or the LRT. On phones the tour switches to the 3D Street tab so the captions are not hidden by the sheet.
- Open: festive modes and a postcard export are not built.

## 2026-12-18 · Street Studio: ambient sound

- **Sound button** (`src/play-sound.js`, off by default, starts only on tap): procedural Web Audio, no files. Rain hiss, traffic hum that grows with car lanes, cicadas by day and crickets at night, and a passing LRT rumble every 14 s when the LRT is built. Suspends when the builder is offscreen.
- Phone check of the LRT and haze: no sideways scroll at 390 px, no errors.
- Open: no per-vehicle positional sound; sound is not saved in the share link.

## 2026-12-18 · Street Studio: elevated LRT, station, kit footbridge and Jerebu haze

- **Elevated LRT:** new toggle (`lrt` in the share URL; on in the Charter preset). Viaduct with piers at z -40, two animated cute LRT trains, and a cute station beside the street. Adds 3,200 people/hour to transit, +3 shade, a cost row, a Pak Ali boost and a "Bus meets rail" mission.
- **Footbridge** now uses the cute kit model (box version only as a fallback).
- **Weather:** Jerebu (haze) toggle (`haze`): warmer sky, denser fog, dimmer sun. Saved in undo history and the share link.
- Open: trains hold still under reduced motion; no sound yet.

## 2026-12-18 · Street Studio: cute Malaysian kit and ride cameras

- **Cute kit (`src/builder/cuteKit.js`, `assets/models/cute/*.glb` from `claude/lowpoly-lite`):** the street now uses the cute low-poly set: shophouse rows, buses, four car types, riders, cyclists, five people, rain trees and coconut palms, lamp posts, mamak stalls and wakaf (appear when the kaki lima is 3.2 m / 4.4 m or wider), a surau landmark and a tower skyline. One `ModelSet` per model (one InstancedMesh per sub-mesh); falls back to the old boxes until the GLBs load. About 145 draw calls, 135k tris.
- **Night:** windows and lamp heads glow (shared `GLOW` materials), brighter night sky. **Ride cameras:** Ride the bus and Ride a bike (the bike goes through the tunnel).
- Fixed: tool pills no longer reset the camera view; camera bar no longer squeezes the side panels.
- Open: shophouse rows are fixed length; weather and the other `cute` models (station, LRT, footbridge) are not used yet.

## 2026-12-18 · Street Studio: placeable elements and mountable builder

- **Elements (`src/play3d-elements.js`, `src/play3d.js`, `src/play.js`, `play.html`):** island bus stops (raised island, shelter, live board, glass, moto and bike lanes swing round it, buses slow and dwell), motorbike tunnel under a cross street (trench cut into the ground, ramps, portals, riders dip underground), raised zebra crossings with signals and a median refuge, footbridge with lifts, Bike and Ride hub. Each feeds score, cost, people lens and missions (3 new missions). Tunnel and Bike and Ride need their lane. New camera views: Tunnel, Bus Stop.
- **Mount seam for the landing page (`src/builder/mount.js`):** `mountBuilder(el, { preset, onScore, syncUrl:false })` injects its own markup (`src/builder/markup.js`), sizes to the container (ResizeObserver), pauses offscreen (IntersectionObserver), leaves page scroll, header and URL alone (wheel zoom only after a click on the canvas), and cleans up on `destroy()`. `play.html` is now a thin page using the same mount (`src/play-page.js`). DOM lookups are root-scoped (`src/builder/dom.js`).
- Open: the journey thread owns `index.html` and calls `mountBuilder`. Cost and persona numbers are illustrative. Transit-kit buses and trains not yet used.

## 2026-12-18 · Street Studio expansion: missions, people, cost, time of day, saved designs

- **New (`src/play-expand.js`, `src/play-polish.css`, `play.html`, `src/play3d.js`):** panel tabs (Design / Missions / Saved; Outcome / Who it's for / Cost). Six missions with 1-3 stars (stored locally). Five-person lens (school child, bus commuter, rider, cyclist, elder with pram) with quotes. Illustrative RM-per-km build cost with a people-per-RM efficiency figure. Time of day (morning, midday, golden hour, night) with instanced street lamps at night (`tod` in the share URL). Six saved designs compared with the current street. Score now printed on the exported blueprint.
- Open: the transit-kit branch (`claude/transit-kit`) was not on the remote, so bus stops and trains are not pulled in yet. Cost and persona numbers are illustrative.

## 2026-12-18 · Street Studio polish: score, goals, undo, coach

- **Build/play page (`play.html`, `src/play.js`, new `src/play-polish.js` + `play-polish.css`):** animated 0-100 street score (ring + hero pill, tiers Car trap to Charter grade, best score kept in localStorage), five goals with tick animation and toasts, "Charter grade reached" banner, deltas vs the 2026 highway on every KPI, count-up numbers, Undo / Redo / Start over history (keys Z, Shift+Z), first-run 3-step coach plus a labelled "How it works" button, "Hide panels" for a full-screen city (key H), keys 1-3 presets and R rain. Fixed wrapping lane labels; slimmer 390px hero (more 3D visible).
- Built on `feat/round-4-rework`. Only the score ring animates a non-transform property (tiny SVG). Open: sound and haptic feedback on goals, share card showing the score.

## 2026-12-11 · Round 4 Total Rework: Floating Diamond Klang Valley, Underground X-Ray & Original Malaysian Score

- **Clean-Slate Zero-Scroll Tabbed App (`index.html`, `src/v2/app.js`, `src/v2/v2.css`, `src/v2/data.js`):** Replaced the 21k px scroll marathon with a 4-tab `100svh` app (`Klang Valley` · `The Plan` 6-chapter sliding deck · `Build Street` embedded `play.html` · `Take Action` Commuter Pass + KakiLima) + collapsible Sliding Proposal Panel and floating quick-action dock (`2026|2036`, `Split`, `X-Ray`, `Ride Bus`, `Time`, `Hujan`, `Diamond`, `Share`), so every feature is 1 click away from second one.
- **Bright Sunlit Toy-Diorama Klang Valley + Live Underground X-Ray (`src/v2/{klangValley,fleet,proposals,weather,engine}.js`):** Adopted `play3d.js`'s light, joyful miniature art direction across a whole solid Floating Diamond island (Shah Alam Blue Mosque → curving Federal Highway & Klang River → Subang/PJ *kaki lima* shophouses & *surau* → Mid Valley bend → KL Sentral → KLCC/Merdeka 118/TRX & Titiwangsa ridges), removed all end-to-end neon lights, added crisp stylized low-poly instanced buses/cars/kapcais/LRT (preserving all 27 high-poly `.glb`s untouched in `assets/models/`), and built interactive **`setXray(true)`** revealing the opaque teal-and-brass underground Dream Transit stations, lifts, and moving express trains straight through the translucent ground.
- **Composed Original Malaysian Score (`src/v2/music.js`):** Pure Web Audio ensemble (Rhodes electric piano, Nusantara pentatonic saron/marimba bells, warm upright bass, gentle brush pulse, optional soft Hujan bed) across 3 opt-in tracks (`Dawn Over Klang Valley`, `Kaki Lima Dusk`, `Still City`) modulating `2026 → 2036`.
- **Verified (`npm run check`, `npm run build` 1.14s, 0 console errors, 0 Section 3/5 violations):** Boot transfer **`0.90 MB`** (0 GLB fetches on boot; -93.5% vs Round 1); Floating Diamond `49 calls / 56k tris` (2036), `32 calls / 51k tris` (2026), Underground X-Ray `49 calls / 56k tris`, Dual-Pass Split-Wipe `81 calls / 107k tris`, Decade Build 2031 `51 calls / 54k tris`, Mobile 390 px `48 calls / 52k tris` with 80% open canvas & 0 sub-44 px targets.

## 2026-12-11 · Slice R3-5: 3-pillar Story, Map & 3D Street Studio bridges

- **3-Pillar Navigation & Story Bridges (`index.html`, `src/app.js`, `styles.css`):** Unified topbar as **Story · Map · Design Street** (compact `Street` on `<=720px`, `>=44×44 px` targets), added `#frustration` *"Race 2026 vs 2036 on the 3D Map →"* CTA, `#city-showcase` Dusk Finale *"Watch 2026→2036 Build"* & *"Design Your Own Street (3D) →"* CTAs, `#phase-4` Street Studio bridge, and Story Split-Wipe `ManifestoAudio.setSplitWipeAudio(ratio)` coupling.
- **Verified Round 3 (`npm run check`, `npm run build` 2.28s, 0 console errors, 0 Section 5 issues):** Tier-1 pre-interactive load `3.08 MB` (`<5 MB`); 100% of views strictly `<280` draw calls & `<410k` tris (Story `122–240`, Story Split-Wipe `272`, Map Overview `275`, Map Street `226`, Map Split-Wipe `258`, Decade Build 2031 `244`, Commute Race `279`, Hujan `186`, Mobile Map `165`, `play.html` `14–33` calls / `3.3k–8.8k` tris).

## 2026-12-11 · Slice R3-4: upgraded Malaysian soundscape, Map Build/Race drawers & Discovery tracker

- **Upgraded procedural Malaysian audio (`src/audio.js`):** Added train rail-joint clack, zinc-roof rain body (sheltered 2036 canopy vs exposed 2026 kerb spray), warm evening *pasar malam* / *mamak* ambient murmur, plus `setTimeOfDay`, `setSplitWipeAudio`, `setTimelapsePhase`, and muted-compatible `getAcousticState()`.
- **Map Mode Build, Race & Discoveries (`src/mapData.js`, `src/mapMode.js`, `src/mapMode.css`):** Added `MAP_TIMELAPSE_MILESTONES`, `MAP_DISCOVERIES` (4 Malaysian hidden gems), and `COMMUTE_RACE_PRESETS`; upgraded dock to 6 tabs (`Layers`, `Build`, `Race`, `People`, `World`, `Pins`) with 30 s Decade Rollout scrubber, live Red vs Cobalt Commute Race with honest My50 vs car-cost framing, `0/4` Discovery Tracker popover (clear of right camera rail), `?mode=map&tab=...&build=...` deep links, and single-row 390px mobile topbar (`>=44 px` targets, zero `backdrop-filter`).

## 2026-12-11 · Slice R3-3: Decade Time-Lapse, Live 3D Commute Race, real puddles & <280-call perf cure

- **Live 3D Decade Construction Time-Lapse (`src/city/timelapse.js`, `src/scene.js`):** 4-phase rollout (`2026.0..2036.0`) with shoulder hi-vis cones & barriers (`2026–28`), island shelters & lifts (`2028–30`), rotating yellow Blender tower cranes (`2029.6–2033.4`, static under `prefers-reduced-motion`), and sapling-to-canopy maturity through 2036 (`setTimelapseYear`).
- **Live 3D Head-to-Head Commute Race (`src/city/commuteRace.js`, `src/scene.js`):** Animated Signal Red (2026 jam bottlenecks) vs RapidKL Cobalt/Emerald (2036 dedicated corridor) beacons & ribbons (`startCommuteRace` / `stopCommuteRace`), plus `getDiscoveryPoints()` (`biawak`, `kingfisher`, `flyover-riders`, `blue-mosque`).
- **Real rain puddles, rising monsoon drain & Round 3 living details (`src/city/streetLife.js`, `src/scene.js`):** Instanced rippling 2026 rain puddles (`LW-3`), physically rising Klang River monsoon drain runoff water (`W4`), and Tier-2 streaming of all 6 `malaysian_living_details.glb` sub-objects (keeping Tier-1 pre-interactive load at `3.08 MB < 5 MB`).
- **100% `<280`-call perf cure (`src/scene.js`):** Shared shadow map + per-pass culling on dual-pass Split-Wipe (`383→272` Story, `393→258` Map) and tightened altitude/street distance culling across Map Overview (`275`), Map Street (`226`), Decade Build (`244`), and Commute Race (`279`).

## 2026-12-11 · Slice R3-2: Blender 5.3 Round 3 living-details pack

- **New Tier-2 asset pack (`blender/round3_living_details.blend` → `assets/models/malaysian_living_details.glb`, `220.3 KB`, `3,554` tris, cataloged in `assets/models/CATALOG.md`):**
  - 6 grounded, origin-centered, Section-5-compliant Malaysian sub-objects (zero purple/magenta/pink, zero real brands): `Construction_Crane` (`772` tris, slewing yellow lattice tower crane), `Delivery_Rider_Moto` (`516` tris, unbranded insulated delivery box), `School_Padang_Gate` (`590` tris, covered waiting bench + padang goalpost), `Temple_Lantern_Arch` (`816` tris, traditional vermilion/terracotta *paifang* with glowing red-and-gold lanterns), `Bougainvillea_Pergola` (`676` tris, scarlet-red & golden-amber blossoms), and `River_Kingfisher` (`184` tris, riverbank Discovery #2).

## 2026-12-11 · Slice R3-1: reborn 3D 36 m Malaysian Street Designer studio (`play.html`)

- **Live 3D 36.0 m right-of-way engine (`src/play3d.js`):** Self-contained Three.js 0.128 corridor designer with per-material merged static geometry and instanced vehicles/pedestrians (`14–33` draw calls, `3.3k–8.8k` tris across all presets & Hujan rain), dynamic car/bus/moto/bike/noise-wall/kaki-lima widths, 1-draw 4:30 p.m. Hujan rain + wet sheen/puddles, 3 camera presets (*Elevated 3/4*, *Eye-Level*, *Top-Down*) + damped drag orbit/zoom, and `prefers-reduced-motion` parity.
- **Civic dashboard & blueprint export (`play.html`, `src/play.js`, `src/play.css`):** Exact 36.0 m budget bar with smart car-lane auto-trade, 3 Malaysian presets (*2026 Federal Highway*, *Add One More Car Lane* induced demand trap, *2036 Jalan Kita Charter*), live sourced metrics + collapsible *Formula & sources* (Duranton & Turner 2011, NACTO/ITDP, PDRM/MIROS, WHO, 6-step noise hierarchy), `?cars=...` URL sync, `1200×630` Blueprint export (`123 KB`), and 390px thumb-first 3-tab bottom sheet with zero overlap.






## 2026-12-19: Raya extras and everyday set on the current city base
- Branch `claude/city-raya-extras` (off `project-thread-0lkg3d`): `everyday.js` (interchanges, wakaf, skinned stroller and scooter walkers) wired into `main.js`; `festival.js` Raya set gains a kuih stall, lemang stand and gateway arch at the mosque courtyards (`cute/festive/cute_raya_extras.glb`). Not done on this base: half-res shop signs in lite mode (the city thread's `neon.js` differs; `shop/half/` is in the assets).








## 2026-12-19 · Final push: more skinned packs
- Skinned versions now used for the cyclist, satay seller, cats, walker files, phone commuters, weekend busker and bubble seller, and the lion dance (festival.js clones them with SkeletonUtils). E-hail car, feeder bus and delivery rider stay on the unskinned files. Draw calls full: boulevard 810, station 682, aerial 826, market 811, heritage 489 (lite 642 / 556 / 579 / 620 / 413).
- Not checked: the lions, busker and commuters in a close-up still after this swap (screenshot reads were interrupted), and the glow strength of the updated packs at night. Play-test 9 of 9.

## 2026-12-19 · Batched static props, skinned weekend and dawn packs
- `batch.js` (`batchStatic`, `placement`): static GLB roots drawn as one InstancedMesh per mesh. Used for the weekend stalls (now removing the root offset), the station kit (kiosks, pillars, benches), and the festival static pieces (ketupat, kolam). Forecourt floor/canopy boxes merged per material. Batched station meshes are shown only within 220 m (150 lite) of a station, they are not frustum-culled.
- Skinned packs swapped in: weekend cyclists and joggers (`weekend/skinned/`), dawn tai chi and sweeper (`dawn/skinned/`); the sweeper no longer needs the box broom, which remains only as a fallback.
- Draw calls (full): boulevard 870, station 682, aerial 850, market 826 (lite 687 / 556 / 579 / 620). Since the start of the pass: 1098 / 761 / 1176 / 925.
- Open: the tai chi group looks much like the idle one in a still frame; judge the clip in a browser.

## 2026-12-19 · Skinned people, draw-call pass
- Crowd people (`people`, idle, fidget, umbrella) load from `assets/models/cute/anim/skinned/` (plain GLBs, one draw call each, cloned with SkeletonUtils.clone); falls back to the meshopt files if they fail. Night-market crowd raised to 18 per block in 3 blocks (8 in 2 blocks lite).
- Cheap wins: animated pieces cull at 110 m (70 lite) instead of 150/90, shadow casters to 150 m, and small static parts (bbox diagonal under 9 m: lamps, benches, bins, small plants) are hidden beyond 320 m (200 lite).
- Draw calls (full, before to after): boulevard 1098 to 902, station 761 to 686, aerial 1176 to 938, market 925 to 858, heritage 507 to 489. Lite: 810 to 719, 600 to 560, 839 to 691, 752 to 652, 426 to 413.
- Open: weekend joggers/cyclists, dawn people and the festival/transit pieces still use unskinned files (about 15 draws each); station kit props (kiosk, pillar) are not batched. Real tai chi/sweeper clips are on `claude/skinned-people` (assets/models/cute/dawn/), not yet swapped in.

## 2026-12-19 · Sunrise inside dawn, dawn life
- `env.js` `_dawn`: while the mood is dawn the sun climbs 7 to 17 degrees, mist thins by half, lights/emissives (tower windows, neon, lamps) fade to about 0.04 and stars fade, over ~90 s (`env.dawnT`, frozen at 0 with `env.still` for reduced motion; resets when dawn is chosen again).
- `animated.js`: dawn-only people: six-person tai chi group (idle clip at 0.35x) on the park lawn, 2-4 joggers running along the park path, two street sweepers with brooms on the promenade. `SPOTS.park` from districts.js. Hidden in every other mood, culled beyond 75 m (50 lite).
- Open: the sweepers use the walk clip with a box broom; the tai chi group is the idle clip slowed, not real tai chi.

## 2026-12-19 · Dawn mood
- New `dawn` mood (button first in the mood bar, first in the day-night cycle): low gold-blue sun, heavy mist (fogD 0.0034), lights still on (emit 0.55), faint stars, denser bird chorus in the audio. No pink. The night-market crowd waits for emit > 0.6 so it stays off at dawn.
- No call to prayer: I did not synthesise one. It needs a real, respectful recording and the owner's say; the audio engine has no sample playback yet.
- Checked: tour stepped through eight 12 s jumps and the story opened and advanced, no page errors.

## 2026-12-19 · Night-market polish, gantry glow
- `market.js`: steam and grill smoke rising from the stalls (one Points object, CPU-updated, only within 200 m / 120 m lite) and a flickering warm bulb string along each pasar block's bunting line (additive Points, constant pixel size). Night crowd: 18 idle people per pasar block (3 blocks; 8 in 1 block in lite) appear when the lights come on (`animated.setNight`, driven by `U.emit > 0.5`).
- Gantries now glow (emissive 0.9, scaled by the night like the neon).
- Dimmed the pasar canopy hall's roof strips (emissive 1.0 to 0.35), which blew out the view at night. Night crowd capped at 8 per block in 2 blocks (4 in 1 block lite), culled beyond 70 m (45 lite): each animated person costs about 15 draw calls. Market pose draw calls, full: morning 1020, night 911; lite: 787 / 650.

## 2026-12-19 · Neon fix after meshopt, tour stop at the gantries
- neon.js bakes from raw vertex arrays, which meshopt quantisation garbles (signs drew as black blobs after the meshopt switch). Took the fix from `claude/city-raya-extras`: the shop details GLB loads from the plain copy (`half/` in lite mode). Checked at night, signs and interiors are back.
- New tour stop at the station forecourt kerb ([15,3.5,-125] looking at [8.4,1,-118]). The gantries are still hard to spot in my shots from here.
## 2026-12-19: weekday morning and rain moments
- `cute/morning/` (school bus, roti man, poncho rider, kopi shutter; `cute8.py`). `everyday.js` gets `setMoment(mood)`, hooked in `main.js` setMood: morning shows the bus and kopi shutter at the school plus roti riders on the moto lanes; rain/storm shows poncho riders. Bus and riders load plain GLBs (skin/bake). Open: bus parks on the school lawn edge, check the kerb alignment.

## 2026-12-19: CNY and Deepavali extras, neon sign fix on the city base
- `festival.js`: CNY gets a mandarin stall, angpao tree and red lantern arch; Deepavali a sweets stall, rangoli stand and gold arch (`cute/festive/cute_cny_extras`, `cute_deepavali_extras`). Fixed: `neon.js` loaded the meshopt shop file and drew black blobs (bake() reads raw arrays); it now loads the plain file, or `shop/half/` in lite mode. Pre-existing meshopt copies on this branch were restored to the city thread's versions.

## 2026-12-19: Raya extras and everyday set on the current city base
- Branch `claude/city-raya-extras` (off `project-thread-0lkg3d`): `everyday.js` (interchanges, wakaf, skinned stroller and scooter walkers) wired into `main.js`; `festival.js` Raya set gains a kuih stall, lemang stand and gateway arch at the mosque courtyards (`cute/festive/cute_raya_extras.glb`). Not done on this base: half-res shop signs in lite mode (the city thread's `neon.js` differs; `shop/half/` is in the assets).

## 2026-12-18 · Forecourt fixes, meshopt copies
- Station forecourts: median palms/trees inside the footprint are skipped (`ENT` in layout.js, `inEnt` in districts.js), full canopy back (emerald roof, cobalt underside and top, no red), escalator dropped (the footbridge stairs are the way up), lift kept, gantries tinted gold and scaled 1.3.
- All runtime GLB loads now go through `glb.js` (`loadCute`, meshopt decoder) and read the `meshopt/` copies (anim, weekend, transit, station, festive, shop). story.js too. Plain copies stay in the repo for reference.
- Open: the ticket gantries still cannot be seen in my check shots even at 1.3x, so I do not know if they render properly; look at one in a browser.

## 2026-12-18 · Station entrance forecourts
- `animated.js`: at each station and side, a paved forecourt on the median kerb where the footbridge stairs land (`ENT` x 9.8, z +17 from the station), with a short awning, kiosk, wayfinding pillar, bench, two ticket gantries, an escalator and a lift from the station kit. Stair foot position is eyeballed from a screenshot.
- Open: the gantries, escalator and lift are hard to make out in my check shot (white-on-white), look at them in a real browser; the escalator has no link to the viaduct; palms on the median stand inside the forecourt.

## 2026-12-18 · Transit life, CNY lions on the pavement
- `animated.js`: phone commuters at the first four island stops, phone walkers on the promenade, parked feeder buses (not in lite) at z +-160, an e-hail car pulling over beside each station (moto lane), delivery riders on the moto lane. Lions and drummer now stand in the five-foot way (`festival.js`) instead of on the street. Ketupat strings hang at the upper-floor window line (checked).
- Station kit: wayfinding pillar and bench on each median lawn near the stations (`ENT` in animated.js); escalator, lift, kiosk, PSD not used. Ticket gantries still NOT placed, the footbridge stairs seem to land on the carriageway side and I could not find a stair foot to hang a concourse on. Older note: the station platform geometry is not known well enough to set them without sitting on the track; the feeder bus is static apart from its doors and blinkers.

## 2026-12-18 · Festival dressing
- `festival.js` + "Festival" button cycles off / Hari Raya / Chinese New Year / Deepavali. Raya: pelita rows at shophouse kerbs and mosque courtyards, ketupat strings; CNY: gold and red lions with a drummer; Deepavali: kolam and diya rows. Flame materials join `neonMats`, so they glow with the night.
- Open: the ketupat strings (hung at y 3.7, 4.5 m out from the row) were not seen in my night shot, check their height; lions walk through traffic on the heritage street.

## 2026-12-18 · Weekend mode and idle clips
- Mood bar button "Weekend: on/off": no cars or motorbikes on the boulevard (buses keep running), 12 extra cyclists, 18 joggers (walk clip at 1.7x) and 38 pop-up stalls (two instanced meshes). `traffic.setWeekend`, `animated.setWeekend`.
- People moments use the real clips from `claude/city-night-details`: idle for prayer crowd and parents, fidget for school kids, umbrella for rain huddles (the pram mum keeps idle, no umbrella).
- Weekend now uses the artist's `assets/models/cute/weekend/` set (weekend cyclists, joggers, busker, bubble seller, pop-up stalls + bunting); the box stalls and sped-up walkers remain only as fallbacks if those files fail to load. Weekend does not change the sky or sound.
- Weekend extras: stalls batched into InstancedMeshes (kinds x meshes), chalk drawings (hopscotch, sun, flower; one merged mesh), strolling families, weekend crowd culled beyond 85 m (55 m lite). Draw calls at the boulevard pose: off 868, on 1011 (lite 704 / 753).

## 2026-12-18 · City life moments
- `animated.js` `setMoment(mood)`: golden hour shows a Friday-prayer crowd outside the surraus and a school-out crowd (kids at 0.62 scale, parents) at a school gate on the mosque plaza; rain and storm show people huddled in the five-foot way of every third shophouse row. Hidden otherwise. Poses are frozen-ish walk frames (no idle clip yet).
- Revised: the prayer crowd now stands in the mosque courtyard facing the masjid (the surau is only a small dome pavilion). The school is its own building (two floors, sign board, flagpole, gate, railings) in the last terrace row of the first terrace estate (`SPOTS.school`), always visible; its school-out crowd shows at golden hour. Playtest is `tools/city-playtest.cjs`.
- Open: still frozen walk poses until idle clips land.

## 2026-12-18 Softer LOD switch and windows on far boxes
- LOD switch distance is spread +-60 m per chunk (no visible ring) with 18 m hysteresis. A true cross-fade was not done: the baked material is shared and three r128 does not re-upload per-object uniforms between draws of one material.
- Far building boxes (shophouse, terrace, flats, tower, temple, masjid, etc.) get a procedural window grid in the baked material shader (attribute `win`): dark glass by day, warm lit windows at night. `defaultAttributeValues = { win: [0] }` keeps normal meshes unaffected.

## 2026-12-18 Impostor LOD for heavy far parts
- `Stamper.build` adds a box stand-in (12 tris, averaged colour/emission/material) for every non-glass part with 400+ triangles and a bounding diagonal under 70 m. It shares the instance buffers; `main.js` swaps it in beyond `LOD_DIST` (400 m full, 170 m lite) and hides far shophouse glass. Towers and landmarks keep full detail so the skyline stays.
- Triangles (all passes, headless): aerial 5.66 M -> 3.29 M full, 1.88 M lite (at 260 m the full-quality aerial dropped to 2.53 M but looked too boxy, so full uses 400 m). Draw calls unchanged (~1050 full).
- Knob: `LOD_DIST` in main.js. Heaviest parts were shophouse rows (3042 tris), bamboo clumps (4480), motorbike rows (2640), coconut palms, frangipani.


## 2026-12-18 Sky check and frame-cost pass
- Morning, rain and storm skies sampled: no pink (R never above G and B at the sky). Screens `q-sky-*.png`.
- Chunks beyond FAR_CULL (1100 m full, 520 m lite) are not drawn, shadow-casting chunks only within 190 m (110 m lite), animated pieces frozen and hidden beyond 90 m in lite, laundry poles hidden beyond 110 m (they were ~400 draw calls).
- Draw calls, all passes, headless: aerial 1436 -> 1072 (full), 696 (lite); boulevard 1299 -> 1005 / 785. Triangles still 4-6 M per frame in all passes; no phone has been tested, only counts.

## 2026-12-18 Neon merge, lit interiors, sky grade
- Merged `claude/city-night-details` (neon blade signs, fascias, swaying laundry poles).
- Lit shop interiors (Kopitiam, Sundry, Tailor) instanced into the arcade bays in front of the dark shutters (the shophouse model has solid shutters, so they do not show through glass). Neon and interior emission follows the time of day. Shopfront-style glass gets clearer at night (opacity 0.86 -> 0.52), which also affects tower glass.
- Sky shader: three-stop gradient with a cyan-leaning middle so the golden-hour sky no longer averages into lilac (no pink/purple rule). Night lifted slightly (hemi 0.8, exposure 1.35).

## 2026-12-18 Time-lapse, island-stop paint, story merge
- `timelapse.js`: "Time-lapse 2026 -> 2036" button. 18 s camera glide with a year counter while lanes repaint (fade), the bike track fades in, canopies, car-park decks and the pasar street grow, MRT frequency doubles; the City stats panel updates live. Esc or tap the year to skip. Reduced motion jumps straight to the plan.
- Island-stop modules now get the plain-road overlay too when lanes are off.
- Merged `claude/project-thread-p6yiad` (Story mode) into this branch; conflicts were imports and `window.CITY` only.

## 2026-12-18 Plan ideas that change the scene (aligned with docs/HANDOFF.md)
- `ideas.js` + `traffic.setIdea`: six switches in the City stats panel, default ON (the 2036 plan); untick to see today. Goal 1 lanes (reserved lanes vs grey road, buses and cars share lane and slow when off), bike track, Goal 2 shaded five-foot ways and MRT every 3 min (2 vs 4 trains), Goal 3 car parks become green decks with trees, car-free pasar street (paving, stalls, no cars).
- Stats are now measured against "today" (all off). Island-stop modules keep their baked paint when lanes are switched off. Draw calls aerial about 1020.



## 2026-12-18 Diverse cast, perf pass, city stats
- `cute_anim_people` (8 characters) now walks the promenades and loops around both stations; animated pieces are hidden and frozen beyond 150 m and do not cast shadows.
- Perf: instanced chunks only cast shadows within ~190 m of the camera. Draw calls (all passes, headless count): aerial 1607 -> 1053, boulevard 1359 -> 972, station 697 -> 636. Triangles down about 40% in the aerial view.
- City stats overlay (`stats.js`): modal share, average commute and CO2 per commuter reacting to five switchable ideas. Illustrative what-if model with round assumptions, not data. The bike-track idea also shows or hides the animated cyclists.

## 2026-12-18 Playtest, leaderboard, crowd, LRT halts
- `tools/city-playtest.cjs`: scripted end-to-end check (bus boards and alights, throttle moves, courier drop, time-up saves score, R restarts, bus best saved on exit, no page errors). All 9 checks passed headless.
- Leaderboard: localStorage `kk-city-scores` (top 5 courier by RM, best bus fare), shown in the HUD.
- Ambient crowd at the stations and island stops; cute LRT platform halts scaled to fit between the tracks at z +-225.

## 2026-12-18 Bus driving, delivery game, bridges and promenade
- `drive.js`: three drive modes. Motorbike (free), bus (stop at island stops: alight, fare, board up to 20, waiting passengers regrow), delivery game (60 s, gold beam drops, +14 s per drop, R restarts). HUD is `#hud`.
- River: boulevard bridge (76 m) with approach road, two narrow bridges at x +-190, riverside promenade with lamps and trees.
- Open: cute LRT island platform not placed. Not play-tested by hand, only started and driven a few frames.

## 2026-12-18 River, driving, more animated pieces
- `river.js`: river along the north edge (z -410) with five cruising boats; plantation belt skips it.
- Drive mode ("Drive a motorbike"): chase camera on the animated moto, W/S/A/D, Shift boost, uses the walk colliders. Stick works on touch.
- Animated cyclists (bike lane), satay sellers (market), cats, circling birds.
- Open: cute LRT island platform not placed; no boats-under-bridge, no bus driving.

## 2026-12-18 Animated hero pieces
- `src/city3d/animated.js`: plays the `cute/anim` GLBs with AnimationMixer (spinning wau, rippling flags, bus with opening doors, walkers that stroll the promenade). Few instances, not baked. Frozen under reduced motion.
- Not placed: `cute_lrt_platform`, still open with river/boats and drivable vehicles.

## 2026-12-18 City round 5: weather, fireworks, landmark, reduced motion
- Storm mood with lightning (`fx.js` Lightning: exposure flash + bolt), Fireworks button (night, pooled round points), KL-tower-style landmark (`proc.klTower`, two placed outside the grid).
- Reduced motion: no tour (starts in fly), auto day-night and fireworks disabled, no lightning flashes.
- Open: river with boats and drivable bus/motorbike not built yet.

## 2026-12-18 City round 4 pieces
- Placed cute masjid (M block), kampung houses (mixed into K blocks), clock towers (park, heritage courtyards), food trucks (night market, heritage courtyards), Saga sedan, compact hatch and green feeder bus (traffic and parked cars). Models pulled from `claude/lowpoly-lite`.

## 2026-12-18 · Share cards and trailer (branch claude/share-trailer)

- New 1200x630 OG cards in `assets/share/`: `og-card.jpg` (home), `og-play.jpg` (play.html), `og-city.jpg` (city3d.html), `og-street-studio.jpg` (ready for the Street Studio page, not wired: that page lives on `claude/project-thread-2rjp8m`). All use clean stills from the 3D city, same layout as the old card. OG/Twitter tags updated in `index.html`, `play.html`, `city3d.html` (the last had none).
- `assets/share/trailer.mp4`: 40 s, 1280x720, 24 fps, 7.4 MB, silent. Captured frame by frame from `city3d.html?shot=1` (paused loop, `CITY.frame(1/24)`), morning, golden hour, night, with brand titles. `og:video` added on the home page.
- Open: add a music bed; wire the Studio card when that branch merges; the home card still quotes "40 -> 22 min*" from the old card.




## 2026-12-18 City Story mode (branch `claude/project-thread-p6yiad`, off `claude/project-thread-0lkg3d`)
- New: `src/city3d/story.js` (engine, HUD, Before/After scenes), `stories.js` (cast and captions), `story.css`. Gold **Story mode** button in the dock opens a chooser: Aina (schoolkid), Puan Siti (mum + pram), Faiz (delivery rider), Pak Hassan (wheelchair). Each has 3 scenes with a cinematic camera that follows them, a caption, and a big Before / After toggle (auto flips mid-scene; B key, arrows, Esc work).
- Before/After: the city is the "after". "Before" scales to zero the instances inside a box (`hideBox`) and adds old-style props (parked motorbikes, pole and puddle bus stop, cars on the promenade, mixed junction); the tunnel scene adds portals as an "after" prop. All restored on exit.
- `main.js` only gained the import, one `initStory(...)` call, a `story` mode branch in `updateCamera`. Test hook: `CITY.story.seek(id, beat, u, 'before'|'after')`.
- Round 2: Faiz rides the animated moto (`cute_anim_moto.glb`); fifth story **Nadia** (office worker: promenade, station, MRT cab view, `ride` and `fixed` beats have no toggle); **day summary** card after each story (sums per-beat `save` minutes and `stress` 0 to 10, labelled illustrative); **Sound** and **Narrate** buttons in the HUD (browser speech voice reads captions and ducks the ambience; short procedural cues per scene through `audio.tone`).
- Round 3: merged the latest city branch (new people model). Nadia is now fivefoot, `station` (Before/After: parked cars vs promenade; camera sits road-side and pans from her to the station, clear of the promenade trees), MRT ride (still fixed, no visual change to toggle). Copied the phone story CSS from `claude/mobile-story` (did not merge that branch: it carries the whole release candidate).
- Round 4: **Make your own story** (chooser or summary card): pick a commuter and which of six ideas are on (`IDEA_OF` maps scenes to ideas); places with an idea off stay in the "before" view with no toggle, and the summary only counts ideas that are on. `start(id, customSet)`.
- Round 5: **Frequent MRT** now has a visual: Nadia's `platform` beat (scene `platform`): before = crowded platform and a board reading 9 min with the trains held away (`platformTick` pins `traffic.trains[0..1]`), after = a train glides in over 5 s and the board counts down to NOW. The cab ride stays as a fixed beat. **Save postcard** on the summary card draws a 1200 x 800 PNG with Canvas 2D (`postcard()`), shared with the Web Share API where files are supported, otherwise downloaded. Open: platform framing is cramped (crowd close to the camera, board small).
- Round 6 (framing sweep, all 16 scenes on desktop and 390 px): gold ring under the person, camera stands back and aims lower on portrait screens (`portrait` in `update`), promenade walks moved to x 32.9 so they don't pass through the tree trunks (x 34.6), platform camera pulled back and board enlarged. Bug fixed: `MOVE_YAW` lacked `office`, which made Nadia's matrix NaN (invisible).
- Round 7: sixth story **Cik Mariam** (wheelchair: raised zebra, level bus boarding with an `after` bus parked flush with the island platform, clinic five-foot way); tag no longer wraps on phones, platform board scales up in portrait, Aina's promenade camera raised. Open: static bus at the island can overlap a live bus.
- Round 8: station kit `cute_anim_psd.glb` (copied from `claude/city-night-details`): three platform screen door modules at x 2.0, z 125/135/145, opened together about 5 s after the train arrives in the platform scene (`setDoors`). `traffic.hold` (new, 3 lines in `traffic.js`) stops live buses 23 m before the island stop while an island scene plays, so the static after-bus can't be driven through.
- Round 9: **closing chapter** (chooser button "Closing chapter" and "All six together" on the summary card): golden-hour aerial pull-back, each story's route drawn as an additive glowing ribbon with a tall beam at both ends (`buildFinale`, `finaleTick`), legend and a counting-up "time saved together" (sum of every beat's `save`, 63 min, illustrative), then **Take Action for 2036** linking to `./index.html?tab=action` (the landing's `?tab=` param exists on `claude/landing-combined`, not on this branch's older index.html). Test hook: `CITY.story.finale()` then set `CITY.story.state.ft`.
- Open: tunnel is portals only (ground is opaque, no real dig); Aina, Siti (with pram) and Hassan use the walking cast `assets/models/cute/anim/cute_anim_people.glb` (copied from `claude/lowpoly-lite`, node animations, one mixer); Faiz is still the static delivery rider; falls back to static people if the GLB fails to load.



## 2026-12-18 City round 3 (festive pieces, signage, day-night, photo mode)
- Placed the 14 new cute pieces: Chinese temple and gopuram (scaled up), PPR flats and terrace houses, cendol and satay carts, trishaws, lantern strings (market, temple court, heritage street), Jalur Gemilang flag poles on the promenade, wau kites over the park, petrol stations in some terrace blocks.
- Transit-kit signage (`src/city3d/signage.js`, imports `src/transit/signs3d.js` from `claude/transit-kit`): station pylons, wayfinding gantries, bus-stop totems.
- Day-night button (auto cycle, 28 s per mood) and Photo mode (P key, hides UI, Save photo downloads a PNG).
- Open: bus totems and traffic lights not yet checked up close, no real-device fps.


## 2026-12-18 · Kota Kita alive pass, branch `claude/project-thread-0lkg3d`

- Cute round 2 (pasar malam stall, kopitiam, durian stall, delivery rider, national hatch, banana plant, bench and bin) pulled from `claude/lowpoly-lite` and placed: durian stalls in the night market and kampung blocks, benches along the promenades, delivery riders and national hatches in traffic.
- **Buses pause** about 6-9 s at each island stop (`lane.stops`, `dwell` in `traffic.js`). **Pedestrians cross** zebras at ordinary intersections only while that street's cars are red (`cross`, windows in the 42 s signal cycle); boulevard crossings are not used.
- **Sound** (old `cityaudio.js`, replaced on the ambience branch by the shared engine): all procedural WebAudio, no files. Traffic hush, birds by day, crickets at night, rain, train rumble near the viaduct, rare horn. Off until the Sound button is pressed (browser autoplay rule).
- Open: no sound test on a real device, monsoon drain model not placed, transit-kit signs not merged.

## 2026-12-18 · Cute low-poly set in Kota Kita, branch `claude/project-thread-0lkg3d`

- Pulled `assets/models/cute/` and `cute.py` from `claude/lowpoly-lite`. `city3d.html` now defaults to the cute style (`styleLibrary` in `assets.js` aliases detailed names to `Cute_*`); **Style** button or `?style=detailed` switches back (reloads). New in the city: cute bus stops on block kerbs and four footbridges over the boulevard carriageways. Shophouse width, bus and car lengths now come from asset sizes. Cute station and procedural lamps were not swapped in (the detailed viaduct station and lamps stay).

## 2026-12-18 · Kota Kita: one continuous Malaysian city, branch `claude/project-thread-0lkg3d`

- **New page** `city3d.html` + `src/city3d/` (own Vite entry, no changes to `index.html`, so it can be mounted on either landing branch later). Built on the asset library branch, uses `assets/models/library/meshopt/*` and the older Round 2 packs (shophouse row, mosque, surau, wakaf, mamak, pasar malam, rain tree, TOD blocks, pedestrians, 750 bus).
- **Plan** (`layout.js`): 8x8 block grid, 9 N-S and 9 E-W streets, one 74 m **boulevard** (`x=0`) with a 22 m planted median carrying the **MRT/LRT viaduct**, two stations (z -135 and 135), island bus stops (the library module, east side as modelled, west side turned 180 degrees), cobalt bus lane, amber motorbike lane, green two-way bike track and a tree promenade. Districts by block letter in `GRID`: towers, station quarter (TOD), shophouse heritage, temple quarter (procedural Chinese temple and gopuram), mosque square, city park, pasar malam, flats, terrace estates, kampung (procedural stilt houses), lake.
- **Life:** car-following traffic on every lane (drive on the left) stopping at two-phase signals with all-red gaps, RapidKL buses in the bus lane, motorbikes in the amber lane, cyclists, pedestrians looping block edges, MRT and LRT trains dwelling at both stations. Lighting: golden hour, morning, night (lit windows, lamp pools, bloom), rain. Camera: cinematic tour, walk (with building collision), fly, ride the MRT, minimap click, district jumps; WASD/drag on desktop, stick on touch.
- **How assets are used:** each GLB root is **baked into one vertex-coloured geometry** (colour, emission, roughness, metalness as attributes) so a building is a single draw call; `Stamper` chunks instances in 200 m cells with manual culling because r128 InstancedMesh has no bounds. Meshopt-quantised positions are *interleaved and normalised* in r128: read them with `getX/Y/Z` and divide by 32767, never `array[i]`. The skyline pack is split into five towers by footprint (`splitAssetX`). Bus pack has many roots: it is merged as `lib.Bus`.
- **Gotchas:** shadow `normalBias` above ~0.5 blacks out the ground at low sun; keep `0.3`. Never mirror instances (negative scale flips culling in r128). `?lite` (also auto on touch) halves traffic and shadow resolution; `?mood=night` starts at night.
- **Numbers:** ~860 draw calls and 6.8 M triangles for a worst-case aerial frame including the shadow pass (desktop-class GPU target). Not measured on a real phone.
- **Open:** no mobile GPU test, no audio, no night-time interiors, buses do not dwell at stops, pedestrians do not cross streets, walking collides only with buildings. Not linked from any menu; link it from the landing once the owner picks main or round 4.
## 2026-12-19: everyday set and lite-mode shop signs
- Added `cute/everyday/` (bus interchange with ramp, mosque-side wakaf, stroller mums, scooter student), generator `cute5.py`. City lite mode now loads `shop/half/` sign textures (made by `tools/halfglb.py`). Note: gltf-transform rewrites geometry, so neon bake() needs the plain-geometry files. Open: scooter student does not kick; interchange has no bus lane markings.

## 2026-12-19: school and clinic props, half-res sign textures
- Added `cute/school/` (clinic with ramp, canteen, pharmacy signs, animated crossing guard) and `meshopt_half/` texture variants for shop, station and school. Generator: `blender/scripts/library/school_clinic.py`. Open: not tested on a real phone.

## 2026-12-18 (night): library meshopt and WebP textures
Regenerated `library/meshopt/` and re-encoded textures as WebP q92 in the meshopt copies of the shop details, station static and library packs with textures. Details in `docs/COMPRESSION.md`.

## 2026-12-18 (night): meshopt copies of every cute file
Regenerated `meshopt/` beside all 84 cute GLBs (static, anim, weekend, festive, transit, station, shop); sizes and parity in `docs/COMPRESSION.md`.

## 2026-12-18 (night): asset catalogue
Added `docs/ASSETS.md` (every GLB: roots, clips, size, suggested use) and four contact sheets in the project files (`library-contact-sheet-*.jpg`).

## 2026-12-18 (night): station kit, e-hail wheels
`station_kit.py` builds PSD, escalator, lift, benches, wayfinding pillar and kiosk (`assets/models/cute/station/`). The e-hail car in `transit_life.py` has separate spinning wheels. Verified in three r128.

## 2026-12-18 (night): transit-life set
`transit_life.py` builds feeder bus with doors, e-hailing car, delivery rider, ticket gantry and phone commuters (`assets/models/cute/transit/`). Verified in three r128. No real branding.

## 2026-12-18 (night): festive set
`festive.py` builds Raya pelita and ketupat, CNY lion dance pair with drummer, Deepavali kolam and diyas (`assets/models/cute/festive/`). Busker guitar tidied in `weekend.py`. Verified in three r128.

## 2026-12-18 (night): weekend set
`blender/scripts/library/weekend.py` builds cyclists, joggers, busker, bubble seller and pop-up canopy stalls (`assets/models/cute/weekend/`). `characters.py` gained a `jog` mode. Verified in three r128; not wired into any scene.

## 2026-12-18 (night): standing crowd poses
`characters.py OUT MODE` now builds `cute_anim_people_idle`, `_umbrella` and `_fidget` (48 frame loops) next to the walk file, same roots and clip names so crowds can swap files. Verified in three r128.

## 2026-12-18 (late): characters, night details
Added `cute_anim_people` (8 characters; kids now 0.62 scale, wheelchair pushes clearer), `shop/cute_shop_details.glb` (neon signs in Jawi, Chinese, Tamil and Latin, lit shop interiors, lit upper windows) and `anim/cute_anim_laundry`. Generators: `characters.py`, `signs.py`, `laundry.py`. Signs use PIL text with raqm shaping and the WenQuanYi, FreeSans and DejaVu fonts. Not wired into any scene yet.

## 2026-12-18 (late): animated life
Added cyclist, moto, satay seller, cats and birds animated GLBs (`assets/models/cute/anim/`, meshopt copies in `anim/meshopt/`), plus corrected wau/flag/bus/walker clip lengths. All verified playing in three r128 with MeshoptDecoder. Not wired into `src/`.

## 2026-12-18 · Cute models, branch `claude/lowpoly-lite`

- **New:** `assets/models/cute/` (50 static + 4 animated GLBs, incl. animated wau, flag, bus doors, walkers, LRT platform, builder kit: bike lane, island stop, raised zebra, tunnel portal, masjid, kampung house, food trucks, clock tower, temple, gopuram, flats, road tiles, trishaw, lanterns, mamak, wakaf, surau, footbridge, cyclist, lamp, pasar malam, durian, kopitiam, delivery rider, monsoon drain, `cute.py`): chunky redesigns of bus, LRT, cars, shophouses, people, rider, trees, station, tower, bus stop. Not wired into `src/`; known nits: LRT noses hard to see, shophouse roof joins show slits.

## 2026-12-18 · Lite models, branch `claude/lowpoly-lite`

- **New:** `assets/models/lite/` (+ `meshopt/`), decimated drop-in copies of all old and library GLBs, see its CATALOG.md. Pipeline: `blender/scripts/library/lite.py`.
- **Renderer fix:** `render.py` ignored `ry` on imported GLB roots (quaternion mode); fixed. Earlier hero stills placed with `ry` (01, 04, 06) were shot before this fix.
- **Open:** these are decimations, not a restyle; no chunkier 'cute' redesign yet. Not wired into `src/`.

## 2026-12-18 · KL asset library (headless Blender), branch `claude/blender-asset-library`

- **New:** 15 GLB packs in `assets/models/library/` (MRT/LRT trains, viaduct station, island bus stop, protected bike lane, five-foot-way before/after, cars, motorbikes, cargo/scooter/bike-share, hawker carts, kopitiam, tropical flora, flats/terrace/towers, rain FX). Catalog: `assets/models/library/CATALOG.md`. `meshopt/` copies are 3-4x smaller (~0.7 MB total) and need `MeshoptDecoder`.
- **Sources:** `blender/scripts/library/` (`kl.py` helpers, one script per family, `render.py` Cycles-CPU renderer, `build_all.sh`). Pure `pip install bpy`; Draco is not bundled in the headless build, so compression is `gltf-transform meshopt`.
- **Detail pass (same day):** fuller multi-blob tree canopies, car bumpers/arches/pillars, tighter hero framing.
- **Detail pass 2:** riders and motorbikes rebuilt (torso, head, hands, shoes, mirrors, spokes), small tiled stucco/tile/asphalt textures (128 px, box UVs) on street and residential packs, viaduct hero from below.
- **Not wired into the site yet.** Models are blocky low-poly; renders live in the project files folder, not the repo. Open: detail pass (trees, bus/train interiors), PBR textures, wire into `src/` loaders.

## 2026-12-09 · Slice R2-5: integrate Map Mode, Split-Wipe, Ride-Along, Night Finale & shorter 390px flow

- **Story ↔ Map Mode integration (`index.html`, `src/app.js`, `styles.css`):** Wired topbar `"Map"` button, opening gate `"Explore the Map"` quick path, `?mode=map&...` direct deep-link boot past gate, Story-mode Split-Wipe (`mountSplitWipe`) & Ride-Along (`Bus`/`Moto`/`Cycle`/`Walk`) triggers on key stages, and replaced the static finale slider dock with a cinematic Dusk-to-Night finale leading directly into `"Explore the Klang Valley Map →"`.
- **Tighter Story & shorter 390px mobile flow:** Cut stage/blog/charter repetition while preserving every legacy section `#id` anchor; shortened 390px mobile scroll height by -43% (`37.5k → 21,421 px`) with clean `>=44 px` touch targets and zero Story UI bleed in Map Mode.
- **Verified (`npm run check`, `npm run build` 2.03s, 0 console errors, 0 Section 5 issues):** Pre-interactive load `13.74 MB → 3.03 MB` (-78%); all 19/19 Story stages `<260 calls / <329k tris`; Map Mode Overview (`294 / 428k`), Heatmaps (`290 / 394k`), Persona (`235 / 256k`), Night (`237 / 257k`), Ride-Along (`193 / 251k`), Mobile Story (`97 / 160k`), Mobile Map (`201 / 248k`).

## 2026-12-09 · Slice R2-4: Living Explorable Klang Valley Map Mode UI

- **Map Mode controller & editorial UI (`src/mapMode.js`, `src/mapMode.css`):** Free-roam drag/pinch/wheel/keyboard (`WASD`/Arrows/`+`/`-`/`Q`/`E`/`B`/`R`/`Esc`) navigation with Street ↔ Valley 2.5D phone toggle, filterable search & Place Cards across all 12 districts (with *"See this in the story →"* and `[data-evidence-open]`), 9 live proposal layer toggles, 10 Fairness Personas lighting up 3D routes with honest trade-offs, Subuh→Night scrubber + Hujan toggle, 3 ground heatmaps, Ride-Along launcher (`bus`/`moto`/`cycle`/`walk`), anonymous *"Leave a Mark"* 3D civic pin dropper linked to KakiLima, reusable draggable Live 3D Split-Screen Wipe (`mountSplitWipe`), full `?mode=map&...` URL deep-link sync, and live 3D postcard export.
- Zero `backdrop-filter`, `transform`/`opacity` only, strict Section 5 palette, collapsible mobile dock leaving >=65% unobstructed 3D map on 390px phones.

## 2026-12-09 · Slice R2-3: 3D Map Engine, Live Split-Wipe, Ride-Along, night cycle, dusk finale & Goal 1 fix

- **3D Malaysian World & Fixes (`src/scene.js`, `src/city/streetLife.js`, `src/city/malaysianSigns.js`, `src/city/surfaces.js`, `src/city/mergeModel.js`, `src/city/simplify.js`):**
  - Grounded car LOD template (`lodTemplate` wheels + lowered body) to fix Goal 1 floating blue car, fixed 2026 Hold views to show dense packed traffic, and fixed deinterleaved GLB merging (`mergeModel.js` / `simplify.js`) so every compressed GLB renders solid.
  - Switched `surfaces.js` and `sky_2036` to `.webp` with Tier-1 / Tier-2 lazy streaming (pre-interactive transfer cut from `13.74 MB → 3.03 MB`, -78%).
  - Integrated all Round 2 Malaysian GLBs via `InstancedSet` (`Malaysian_Shophouse_Row`, `Mamak_Corner`, `Pasar_Malam_Stall`, `Wakaf_Pavilion`, `Surau_Landmark`, `Blue_Mosque_Silhouette`, `Rain_Tree`, `Banana_Cluster`, Klang River `Monitor_Lizard`), added 1-atlas multilingual signage (`malaysianSigns.js`: Rumi/Jawi/Chinese/Tamil, zero brands/logos), rain-sheltering motorbike riders, 2026 asphalt shimmer, and warm 2036 streetlamps (`streetLife.js`).
- **Living Map 3D Engine & Modes (`src/city/mapEngine.js`, `src/city/heatmaps.js`, `src/scene.js`):**
  - Free-roam damped Map Mode camera (`enterMapMode`/`exitMapMode`/`flyToMapPoint`), 9 independently toggleable proposal layers, 1-draw ground heatmaps (`noise`/`heat`/`danger`), 3D Persona Route ribbon + beacon, instanced Community Pins + ground raycast, and distance-aware overview/street culling.
  - Real dual-pass `renderer.setScissorTest` Live 3D Split-Screen Wipe (`setSplitWipe`), calm Ride-Along camera (`bus`/`moto`/`cycle`/`walk`), full Subuh-to-Midnight day-cycle (`setTimeOfDay`, zero purple/pink), and continuous dusk-to-night 2036 boulevard Finale.

## 2026-12-09 · Slice R2-2: Blender 5.3 Malaysian shophouse, street life & rain tree GLBs

- **New hero Malaysian GLBs (`blender/round2_malaysian_world.blend`, cataloged in `assets/models/CATALOG.md`):**
  - `assets/models/malaysian_shophouse_row.glb` (`158 KB`, `2,892` tris): 3-bay heritage row with twin kaki lima five-foot arches, half-open roller shutters, warm interior glow, louvred windows, AC units, potted plants, terracotta roofs, and unbranded signage plaques.
  - `assets/models/malaysian_street_life.glb` (`246 KB`, `4,562` tris): `Mamak_Corner` (striped awning, teh tarik/roti canai counter, plastic tables & chairs), `Pasar_Malam_Stall` (canopy, string bulbs, kuih trays, satay grill), `Wakaf_Pavilion` (bumbung bertingkat + warm lantern), `Surau_Landmark` (pointed-arch serambi + teal dome), and `Blue_Mosque_Silhouette` (644 tris, far south Shah Alam horizon).
  - `assets/models/malaysian_rain_tree.glb` (`105 KB`, `2,044` tris): wide-spreading `Rain_Tree` (Pokok Hujan-Hujan), `Banana_Cluster`, and `Monitor_Lizard` (208 tris, Klang River Easter egg).

## 2026-12-09 · Slice R2-1: WebP textures, optimized GLBs & Klang Valley map data

- **Sub-5 MB asset compression:** Re-encoded all 18 tiling surface textures (`assets/textures/*/*.webp`, 512px Lanczos WebP: `2,654 KB → 482 KB`, -81.8%) and `assets/city/sky_2036.webp` (`142 KB → 48 KB`, -66.1%). Optimized existing active `assets/models/*.glb` via `gltf-transform` (`dedup` + `weld` + `prune` + `simplify 0.50` + WebP texture compression, Float32-safe for Three.js 0.128 with zero extra decoder: `8.27 MB → 5.87 MB`, -29%).
- **Living Map data (`src/mapData.js`):** Pure-data ES module anchored to `src/city/layout.js` exporting 12 Klang Valley `MAP_PLACES` (with sourced metrics, verbatim `OWNER-STORIES.md` Field Notes, Easter eggs, and `storyId` deep links), 9 toggleable `MAP_LAYERS`, 10 honest `MAP_PERSONAS` (explicit gains and trade-offs incl. Car Driver & Kaki Lima Shopkeeper), `MAP_HEATMAPS`, `MAP_TIMEOFDAY_STOPS`, and `MAP_PIN_CATEGORIES`.

## 2026-12-09 · Slice 5: zero-backdrop-filter, 390px thumb bar, Civic Pointer, sharing, Commuter Pass & compliant OG card

- **Zero `backdrop-filter` & transform-only CSS (`styles.css`, `src/whimsy.css`):** Stripped all 22 `backdrop-filter` / `-webkit-backdrop-filter` rules (0 in CSS & computed DOM) in favour of opaque warm-ivory / deep-navy surfaces; converted CTA sheens (`translate3d`), `.deck-dot` (`scaleX`), and simulator sheet (`translateY`) to `transform`/`opacity` with full `prefers-reduced-motion` parity.
- **Overlap elimination & thumb-first 390px UX (`styles.css`, `src/app.js`):** Keyed `.compare-dock` strictly to `#city-showcase` (never covers `#phase-4`), centered `.goal-stage__foot` clear of `.corner-copy` and mobile `.goal-hold`, cleared `#opening` `.scroll-cue` before `#year-hud`, enforced `>=44×44 px` touch targets across mobile topbar, and tucked `↑ Top` during active stages on `<=720px` so bottom chrome sits cleanly in the safe-area thumb zone.
- **Desktop Civic Pointer (`src/cursor.js`, `src/app.js`):** Added fine-pointer desktop-only (`pointer: fine` + non-reduced-motion) transit node pointer that sleeps RAF at rest, morphs to `"Hold · 2026"` over open holdable stages, shows a 3-bar zebra yield mark (`STOP · PEJALAN KAKI`) on compare/crossing controls, and yields native cursor over inputs/sliders.
- **Deep links, postcards, Commuter Pass & OG compliance (`src/postcard.js`, `src/app.js`, `src/whimsy.js`, `index.html`, `assets/og-card.png`):** Added `?stage=<alias|id>` boot routing past the gate, per-stage Share & client-side 1200×630 Postcard export (`exportStagePostcard`), `#phase-4` 4-priority radio picker + honest local witness stamp + downloadable 2036 Commuter Pass (`exportCommuterPass` wired to `getCommuteState()`), primary KakiLima broken-crossing report CTA, absolute OG/Twitter/canonical URLs, and freshly rendered Section-3-compliant `assets/og-card.png` (`1200×630`, `350.2 KB`, zero route numbers or obsolete title).
- **Verified (1440px & 390px, `?perf=1`):** All 19/19 stages `<275 calls / <513k tris`, 0 console errors, 0 `backdrop-filter`, 0 sub-44px mobile topbar targets, `npm run check` & `npm run build` PASS.

## 2026-12-08 · Slice 3: sensory Hold-to-Compare 2.0, opt-in Malaysian soundscape & live dB pill

- **Procedural Malaysian soundscape (`src/audio.js`):** Added `DynamicsCompressorNode` soft master limiter, 0% CPU suspend on mute & `visibilitychange`, `setCompareOverride(is2026)` (160 ms smooth crossfade + directional transit tick), `setStage(key, factor)` (`stage-widen` horn escalation, `stage-underdeck` concrete rumble → river flow, `stage-transit` subterranean concourse resonance), `setRain(intensity)` (exposed kerb downpour vs sheltered canopy patter), enriched 2026 kapcai/exhaust + 2036 electric bus hum & tropical koel-like bird calls, and `getAcousticState()` working even when muted.
- **Sensory Hold-to-Compare 2.0 & live dB gauge (`src/app.js`, `src/tour.js`, `index.html`, `styles.css`):** Upgraded `.goal-hold` and `.tour__hold` to a tap-or-hold hybrid (quick tap latches 2026 ON/OFF; press-and-hold peeks & springs back), added hold-anywhere on open `.goal-stage` canvas (`>8 px` drag cancels) and global `B` shortcut. Every 2026 flip syncs 3D scene, audio crossfade, `#year-hud` (`2026 · TODAY`), `#compare-live-status` (`aria-live="polite"`), verbatim 2026 reality sublines (`data-reality-2026`), and `#acoustic-pill` (`~84 dB` ↔ `~61 dB`, `~74 dB` ↔ `~56 dB` in rain, marked *"illustrative dB"*). Added animated 3-bar `scaleY` equalizer to `#sound-toggle` & `#gate-sound-optin` (opt-in muted by default) and story `"Hujan"` rain-test toggles on `#stage-stops` & `#stage-underdeck`.
- **Verified (1440px & 390px):** `npm run check` & `npm run build` PASS, 0 console errors, all sampled stages `<229 calls / <307k tris`, zero new `backdrop-filter`, zero purple/pink.

## 2026-12-08 · Slice 4: uncluttered opening gate, commute calculator, Field Notes & evidence drawer

- **First 10 seconds & accessible gate (`index.html`, `src/app.js`, `styles.css`):** Stripped the 3-goal lecture plates from `#bus-intro-overlay` so the hero RapidKL bus, *"18 km. 40 minutes. Every morning."*, and a live ticking stuck-clock (`#gate-stuck-clock` + `#gate-2036-dist`) own the frame; moved the 3-goal thesis into `.thesis-strip` in `#frustration`. Upgraded gate to `role="dialog" aria-modal="true"` with `Tab`/`Shift+Tab` focus trap, disabled topbar `Tour` while gated, stopped auto-starting audio on dismiss (added `#gate-sound-optin`), added a `transform: scaleX` asset loader (`#scene-loader`) and WebGL fallback/context-loss banner (`#webgl-notice`).
- **Personal Commute Calculator & Show the Working (`src/evidence.js`, `index.html`, `src/app.js`, `styles.css`):** Mounted 2-slider commute-cost calculator (`#commute-calc-mount`) in `#frustration` with live `aria-live="polite"` output and `'commute:change'` event; built focus-trapped `#evidence-drawer` (`role="dialog"`, 7 planner-grade cards covering the 18 km/40 min audit, express-corridor 22–26 min projection caveat, PDRM/MIROS >60% motorcyclist road fatalities, Duranton & Turner 2011, WHO 30 km/h survivability, 6-step noise hierarchy, and 26-min door-to-door math) with `[data-evidence-open]` triggers across the story.
- **Verbatim `OWNER-STORIES.md` Field Notes & hygiene:** Added `<details class="field-note">` quotes on `#stage-stops` (Old Klang Road), `#stage-underdeck` (DASH/Klang River), `#stage-underline` (LRT Hang Tuah), and `#goal-shared` (car park near home — unnamed brand), open on desktop and collapsed 1-line pills on 390px phones. Unified `Goal 1 / Goal 2 / Goal 3` + `Supporting fix` numbering, fixed monotonic `HUD_CHAPTERS` chronology (`2026 → 2036`), switched `.scroll-progress-bar` to `transform: scaleX`, condensed `#charter-grid`, swapped `⏱` for outline SVG, updated footer attribution in a semantic `<footer>`, and added `<h1>` + canonical/OG/Twitter tags to `play.html`.
- **Verified (1440px & 390px):** `npm run check` & `npm run build` PASS, 0 console errors, Section 3 scan clean.

## 2026-12-08 · Slice 2: 4:30 p.m. Klang Valley downpour, living day-cycle & breathing opening

- **1-draw tropical downpour (`src/city/rain.js`, `src/city/surfaces.js`, `src/scene.js`):** Single `InstancedBufferGeometry` draw call (`400` angled streaks desktop / `160` phone, 0 per-frame allocations, auto-hidden when clear or under `prefers-reduced-motion`). Darkens wet asphalt roughness/albedo via `surfaces.trackWet`/`setWetness`, shifts sky/fog to warm slate-blue `#6C7F93` (zero purple/pink), auto-activates on `#stage-stops` and `#stage-underdeck` (heavy exposed 2026 vs sheltered 2036), and exposes `setRainOverride`, `getRainState`, and throttled `scene:atmosphere` events. Added `Hujan (Rain)` toggle in `src/tour.js`.
- **Uniform-only Malaysian commute day-cycle (`src/scene.js`):** Stage-coupled atmosphere banishes gloomy 2026 haze from 2036 Goals 1/2 and Finale, brings warm 6:45 p.m. golden amber (`#FFB259`) to `#stage-jalan`, and warm evening futsal/pasar malam tungsten glow (`#0B1A30` + `#FFB259`) to `#goal-shared`; Hold-for-2026 snaps sky/haze back to 2026 on any stage.
- **Breathing 40-minute opening (`src/scene.js`):** Subtle stop-and-go jam creep (`1.15 m`) and pulsing red brake lights while gated (frozen under `prefers-reduced-motion`), lifting via one calm crane-rise on dismiss.
- **Verified (1440px, `?perf=1`):** All stages `<275 calls / <496k tris`; live rain override adds `+1` draw call (`131 → 132` on `goal-1`). `npm run check` & `npm run build` PASS.

## 2026-12-08 · World-class leap audit (spec 5) + Slice 1 (instancing perf, finale rescue, 4-beat growth, 390px poses)

- **Spec 5 (`docs/specs/5-world-class-audit.md`):** Multi-seat baseline audit (1440px & 390px), 31 divergent ideas, 6-auditor crit, and 5-slice execution plan.
- **Instancing, LOD & Silhouette (`WA-4`):** Routed `sharedSpaces.js` walkers/cyclists and all scene `clonePed`/`placePedestrians` into <=6 pedestrian archetype `InstancedSet`s and 1 unified cyclist `InstancedSet`; converted `stationDistrict.js` TOD blocks A/B/C to instanced archetypes (removed per-block `cloneMaterials()`) and merged benches; batched `stopPoles`, `arrivalBoards`, and `buildPromenade` stalls/benches/lamps; unified `treeScene` sets with far LOD (`14 / 1.25`) + added LOD to `viaductModules`, `coveredWalkways`, `flowerPlanters`, `busShelters` and dynamic `carLodDist` (`48 m` close opening jam, `14–24 m` corridor/aerial). Upgraded blocky noise-wall shrubs (`busMotoLane.js`) into layered organic foliage clusters and added tapered concrete bridge piers (`underDeck.js`).
- **3D Bug & Finale Rescue:** Re-posed `#city-showcase` finale onto the living 2036 boulevard + KL skyline (`FINALE_POS`/`FINALE_LOOK`, dramatic 2026↔2036 contrast); fixed `#goal-3` motorbike-car clipping (`resMotos` yield behind waiting cars); fixed `#stage-underline` bus & stroller collisions; re-aimed `#goal-2` camera to frame station, sunlit plaza, interchange & TOD blocks + fixed plaza pin; fixed `#stage-connect` `0/9` pin gap & `Arrived: 26 min, no car` arithmetic (`connections.js`, `pins.js`); fixed `#stage-transit` protruding canopy diagonals, solid roof slab & `Platform screen doors` pin (`dreamTransit.js`, `pins.js`).
- **Motion & Mobile Camera (`MC-1`, `MC-3`):** Added `src/city/growth.js` 4-beat smoothstep/easeOutCubic helper, directional z-wave trees, smooth `crossFadeY` replacing hard boolean pops (`street.g36`, `transit`, `underDeck` channel), `stageEnvelope` smooth trapezoid camera blends, and authored 390px portrait camera poses (`station`, `shared`, `under`, `connect`, `transit`, `skyline`).
- **Verified (1440x900, `?perf=1`, headless; all 19/19 stages `<300 calls` & `<500k tris`):** `stage-skyline` 378→109 calls / 383k→141k tris, `goal-2` 264→169 calls / 313k→175k tris, `stage-bridges` hold 295→199 calls / 551k→241k tris, `stage-connect` 574k→261k tris, `city-showcase` 275 calls / 474k tris (390px: 188 / 272k). `npm run check` & `npm run build` PASS.

## 2026-12-05 · Dream transit (spec 4) with fixes A to F

- **Fix A, full buses:** `city/busPassengers.js` bakes ~half the 18 seats (low-poly torso + head, 5 skin tones, 8 clothing tones) and 3 standing people into ONE vertex-coloured mesh and adds it to the bus root (`addBusPassengers`), so the hero bus and the instanced set (lane, stop, feeder and journey buses) are all full for one extra draw each. The glass is the model's own 42% tinted pane, so people read through the windows. Kept in the 2026 jam too.
- **Fix B, Goal 2 camera:** `GOAL_POS[1]` is now high to the north-east of the grand station (98, 58, -164), looking down at the station and plaza with a slow descent as t grows; the LRT viaduct and canopy sit at the frame edge. A low view along the street showed every prop (360 calls); the high view is 250.
- **Fix C, real bus turns:** `connections.js` `roundPath()` rounds every corner of a feeder route with a circular arc of 12 m centre-line radius (min radius checked numerically: 12.0), sampled every 1.5 m so the heading follows the tangent; the bus runs at 65% speed on an arc (15 km/h). Routes changed: **A** (closed loop: +x lane, connector, residential street, z -12 street, back into the lane, 4 left turns), **B** split into **B1** (lane onto the z -96 cross street, east, out of town) and **B2** (the same street in, onto the lane): the old B drove across the car lanes and U-turned in the street. **C** (the park & ride feeder bus) is dropped; its link street and route line stay (a real turnaround would not fit). Open routes start and end beyond the fog and fade over 10 m. `city/busTurns.js` draws the infrastructure: a cobalt bus-only pocket following the bus's own curve, a raised table across the motorbike lane and promenade, stop lines, zebra bars and a bus-priority signal with a "B" aspect, at four gates. Lane buses and the buses that pull into a bay now yaw along their real path (`headFromMove`) instead of sliding sideways. The journey bus no longer crosses the boulevard: it rides the -x lane to the z -178 island stop and the traveller crosses by the z -132 footbridge.
- **Fix D, no crossroads on the highway:** the three full-width cross-street zebras, the raised crossing at z -96 and the connector's raised crossing are gone; the cross streets stop at the promenade edge (left-in / left-out, median whole). People cross by footbridges: a third footbridge (z 80) carries the connector's cyclists and walkers (`bridgeY()` lifts the traveller up the lift and over the deck). The "Cross the road and feel safe, not lucky" stage (`#goal-3`) moved to the residential street: `city/resCrossing.js` (raised table across the carriageway and both bike lanes, zebra, kerb planters, belisha beacons, "SEKOLAH 30" sign), a 36 s cycle of peds crossing and two cars (one with the L-plate) that brake to the line, and the 2026 hold with speeding cars and a parent and child waiting. The boulevard's traffic no longer stops (`stopMode` is false). `RAISED_CROSSINGS` in busMotoLane.js is unused.
- **Fix E, the KL skyline:** Merdeka 118, Exchange 106 and Menara KL (on a low hill) are back as far background, one merged vertex-coloured mesh each (clustered copies to keep triangles down), in `LANDMARKS` with a clearance. The background city got an outer band of blocks (own random stream) so the count stays at 137.
- **Fix F, the LRT viaduct:** the two end ramps were tilted the wrong way (they climbed away from the deck); flipped, with a dark portal opening in each portal face. The train re-enters from the Shah Alam portal (z 292) and dives at the KL portal, so it never pops in mid-air or bunches at the cut-off end.
- **Part C, Dream transit:** `city/dreamTransit.js` + `#stage-transit` (key `transit`, `transitFactor`, 420vh) after `#phase-2`, before `#stage-bridges`; tour site 6 ("Dream transit"), HUD chapter 2032, route-drawer stop. A cutaway diorama on `TRANSIT_DEMO` (x 236, z 104..-246), the earth cut on its west face (strata texture, voids carved out), standing on a plinth (lifted 36 m so the camera can look straight at the cut): elevated station on a viaduct, portal, daylit box station (glass-and-lattice canopy, light shafts), twin bored tunnels (ring segments), deep station (vault ribs, full-height screen doors, escalator shaft, lift, ticket hall, oversite building), square with a bus stop, bike racks and trees. One 9-car teal-and-brass train runs the whole line, stops at each station and its doors open (reduced motion: parked in the box station). The 2026 hold is the same plot as it is today (a highway, a stairs-only footbridge, a cramped station). Pins as the spec.
- **Perf (1440x900, `?perf=1`, headless; calls / triangles):** open 176 / 358k, goal 1 209 / 400k, stops 0.95 274 / 592k, under the line 184 / 305k, goal 2 253 / 330k (was 177 / 242k), **transit 0.1 / 0.5 / 0.9: 75 / 76k, 81 / 76k, 69 / 58k**, bridges 288 / 594k, goal 3 145 / 182k (was 269 / 508k), jalan 238 / 398k, **connect 0.4 305 / 509k (5 calls over)**, connect 0.85 261 / 471k, showcase 116 / 184k. The tour sites were not re-measured.
- Checked: `npm run check`, `node --check` on every file in `src/`, `npm run build`; screenshots in the scratchpad `transit/` folder.

## 2026-12-05 · Showcase tour and end-to-end connectivity (spec 3), plus the stops-stage camera fix

- **Stops fix (first):** the `#stage-stops` late pan to the residential street ended at (54, 5.5, 126), so a house wall filled the middle of the frame and the "Set back, behind a barrier" pin pointed at bike parking. The pan now starts at t 0.8 (smoothstep 0.8..0.97), ends high and well back (74, 26, 138) looking at (40, 0, 50) so the residential street and the island stop read together, and the pin stays on the island railing (still in frame at 0.85, small at 0.95).
- **Showcase tour:** `src/city/tourSites.js` (12 sites, orbit centre / radius / height, phone pair), orbit camera in `scene.js` (`tour` state, `setTour`, `tourGo`, `setTourOverlay`, `getTourPhase`, `isReady`). The camera lerps centre, radius, height and angle together to the next site, then orbits (52 s per turn); leaving glides back to the scroll pose through `tour.blend`. The site's own stage details play because the scene sets that stage's `goalT` to 0.7; the 2026 | 2036 switch is the existing compare ratio override, so every factor swaps together, damped. `src/tour.js` is the UI (bottom bar of cards, Prev / Next, arrow keys, B, hold, Show connections, Auto-compare, Auto, Esc), `src/pins.js` the shared pin data (moved out of `app.js`). Entry points: top-bar "Tour" (also on `play.html`), a big button in `#city-showcase` and at the end of `#phase-4`, `?tour=<id>`. While it runs `app.js` stops Lenis and ignores scroll; `html.is-touring` hides the story. (A first version used `html.tour`, which collided with the overlay's own `.tour` rule and made the page unscrollable: the root class is `is-touring`.) Far stage groups are hidden by distance while orbiting a small site (`tourFar`).
- **Network overlay:** `src/city/connections.js`. One merged ribbon mesh per mode (bus cobalt on both bus lanes, bike green on both promenade tracks, the residential lanes, the under-line, riverside and link tracks; walk sand; rail white on the LRT and the KTM line), a dark underlay, a UV dash crawl in the direction of travel (static under reduced motion), 13 interchange nodes with a dot per mode, grey broken fragments and 3-D red crosses in 2026. Left-hand traffic is respected: the -x bus lane runs -z, the +x lane +z, the feeders only make left turns across nothing.
- **Links added** (so the four networks join; all in one plain-colour mesh, 2036 only): (1) connector bike lane to the residential lane, x 54..59 at z 106..108.5; (2) a raised crossing with zebra bars over the whole boulevard at z 106..112, so the home streets reach the west promenade; (3) bike link from the west promenade track to a new Bike & Ride hub under the elevated highway (x -32.5, z 88, a third instanced hub); (4) a feeder street from the west promenade to the shared-spaces park & ride (x -60..-26, z 58..66).
- **Feeder buses:** three, instanced with the others, closed loops A (+x lane, connector, residential street, z -12), B (cross street z -96 to the station foot) and C (the park & ride street). The journey bus is a fourth proxy.
- **`#stage-connect`** ("Door to door. No car needed.", key `connect`, 360vh, `connectFactor`): one traveller (a walker, the cycle-rider proxy, the journey bus) on five legs, each with a ring and a beacon in the leg's colour, pins "Walk 4 min", "Cycle 6 min, protected", "Bus 12 min, own lane", "Walk 3 min, covered", "Arrived: 25 min, no car" (footnote "Illustrative times"), the camera blended over eight poses. Hold to see 2026: the network turns grey with breaks, the traveller stops where the bike lane ends (red ring), pins "Today: you'd drive", "The bike lane ends at the highway", "A pole by fast traffic". HUD chapter 2034 "End to end", drawer stop "Door to door".
- **Copy:** gate subline, Goal 1 sentence about feeders, the 7:40 morning vignette now a full door-to-door trip, the RAIL charter card became PRINCIPLE "End to end, door to door", meta / OG / twitter / share text.
- **Perf (1440x900, `?perf=1`, headless; calls / triangles):** open 172 / 320k, highways 103 / 198k, under the highway 180 / 289k, what-if 233 / 148k, goal 1 222 / 356k, stops 0.5 220 / 385k, stops pan 0.95 286 / 538k, under the line 185 / 247k, goal 2 177 / 242k, bridges 280 / 583k, goal 3 269 / 532k, jalan 225 / 323k, shared 180 / 140k, **connect 0.4 331 / 530k**, connect 0.85 286 / 480k, finale 123 / 133k. Tour, three angles each: site 1 321 / 707k, 311 / 417k, 258 / 355k; site 4 295 / 524k, 335 / 490k, 290 / 371k; site 9 309 / 424k, 435 / 793k, 261 / 491k; site 11 460 / 910k, 454 / 755k, 396 / 568k. Over the budget: connect at 0.4 (calls), tour sites 1, 4, 9 at their worst angle and site 11 everywhere (everything is 2036 at once and the orbit sees the whole street). Trim candidates are in NEXT-STEPS (known issues).
- Checked: `npm run check`, `node --check` on every file in `src/`, `npm run build`; tour flow (open, wheel blocked, arrows, B, Auto, Esc restores the scroll position, deep link, play page); screenshots in the scratchpad `tour/` folder.

## 2026-12-05 · Safe stops and noise (spec Part C), plus two known-issue fixes

- layout.js `CROSS`: separator `kerb` 0.4 -> 1.2 (it now carries the wall), `busLane` 3.6 -> 3.3, `kerb2` 0.6 -> 0.4, `motoLane` 3.6 -> 3.3 (the total is unchanged), `island` 2.6 -> 3.2 (1.5 m setback). `stopShift` grew by 0.8 m, so the deck, viaduct, homes and shops derived from it moved out by 0.8 m; the hard-coded x ranges in underLine.js (24.3..34.8) and underDeck.js still hold.
- Green noise wall (busMotoLane.js, `wall` group, one vertex-coloured draw, scales with `laneFactor`): a 1.2 m planter on each car-lane kerb with a concrete body, coping, pilasters every 3 m, a lumpy shrub row and creepers over the faces; segments stop at the cross streets. The blue reflector posts on that kerb were removed. Not present in 2026.
- Promenade buffer (street.js, promenade.js): the kerb and buffer are now a 0.46 m low stone wall, with the hedge standing on it (0.65 m). Trees unchanged.
- Island railings (street.js): waist-high rails on both island edges, 9 m open at the bus doors on the bay side, 5.6 m open at the zebra on the motorbike side. The first stop's railings are a separate draw (`street.stopRails0`) that grows in with its shelter. The shelter, the waiting people and the arrival board moved to `SHELTER_X` / `WAIT_X` (scene.js): 1.65 m behind the bay edge.
- Stops stage 2026: the pole and a puddle now sit on the island's bay edge (or on the kaki lima edge in the true 2026 street), two people (`kind: 'edge'`) stand there, and the stage's bus is shown at the kerb for the whole stage, so the traffic is about 0.3 m from them.
- Under the highway: ribbed absorptive panels (one draw) on the deck underside between the LED strips and on both fascias; a planted berm (crest 1.3 m, shrubs) along the boulevard side where nothing else stands, four stretches.
- Pins: Goal 1 "Green noise wall" (4th, desktop only); stops "Set back, behind a barrier" (first) and "Was: one step from the traffic"; `#phase-1` copy sentence and a "Safe stops" milestone; README links docs/OWNER-STORIES.md.
- Known issues fixed: Bike & Ride hub moved from z -64 (it stood across the walkway under the line) to z 64; bicycles keep a gap behind the rider ahead (`keepBikeGap`); the jalan-jalan riders had three different speeds in one lane and now share one per heading.

## 2026-12-05 · "Under the highway": the riverside park beneath the elevated deck (spec Part B)

- New `city/underDeck.js` (`DK`, `createUnderDeck`) and, in layout.js, `RIVER` / `riverFrames()` / `riverOutline()` / `DECK_SITE`. The river comes from the west horizon at z -36, turns south at x -94 (clear of the Goal 3 site) and runs parallel to the deck into the fog; the terrain has a hole along `riverOutline()` (scene.js), filled by a swept channel (one vertex-coloured mesh per state) and one animated water strip (scrolling ripple texture; frozen under reduced motion). The z -96 and z -182 cross streets carry on over it on short bridges. clearance.js excludes the river corridor and `DECK_SITE` (x -80..-24, z -22..-152), so 40 background blocks west of the corridor are gone (160 -> 120).
- 2036 (`g36`): futsal court and a basketball half-court under the deck (lines, low fences, lit poles with LED heads), permeable paver pad (grid texture), rain-garden swales between courts and lawn, wakaf with benches, four hawker kiosks, benches, mural bands and planters on four piers, warm LED strips under the deck, lawn with trees, playground, wetland pond with reeds and a boardwalk, riverside walk (paving texture) and 3.0 m two-way bike track (promenade green) joined to the promenade at the north end (z -26..-30) and across the z -96 street on a raised crossing, steps down the terraces and seating steps on the lowest tier, a flood-level post (three bands = three tiers). Channel 2036: three tiers (planted, planted, paved promenade) with reeds. 2026 (`g26`): gravel, chain-link fence along the bank, 12 parked cars, puddles, litter, weeds, stained piers, steep stained concrete trapezoid, brown-grey water.
- Stage: `#stage-underdeck` after `#stage-highways` (key `deck`, `deckFactor` = smoothstep(0.12, 0.6), ratio override first, hold, own pose at (-125, 26, -60), 5 pins, HUD chapter 2027, route-drawer stop). g26 shrinks and g36 grows with scale.y; the channel swaps at deckFactor 0.5; water colour lerps brown-grey to blue. People (6 walkers, 6 static on the courts and at the wakaf) and 4 riders show only while the stage plays; LED strips likewise. Both groups hide while the what-if skyline stage plays (it has its own promenade where the deck stood). Milestone "Under the deck" added to the `#highways-reimagined` card (it had no list, so it got a one-item `milestone-list`).
- Deviations: the old pocket park (community.js: lawn and 28 m court at x -50, z -79) is no longer added to the world; the park under the deck supersedes it (file kept, unused). Left shophouse rows at z -56 and -140 are no longer created (they stood on the site), in every stage. `three` 0.128 reads vertex colours as linear, so underDeck.js converts all plain/channel colours with `lin()` (the bike green is authored linear).

## 2026-12-05 · "Under the line": the covered street beneath the LRT (spec Part A)

- New `city/underLine.js` (`UL` constants, `createUnderLine`): z -34..-152 centred on the existing station canopy at z -102, x 24.3..34.8 between the promenade and the Goal 2 plaza. 2036 (`g36`): 3.0 m bike track (promenade green, dashed line) joined to the promenade track by green links at both ends and either side of the z -96 cross street, a paved walkway (paving texture) with the pier colonnade wrapped in planters and vines, hanging planters, benches, cobalt wayfinding totems, kiosks, a concourse with a glass lift shaft and an escalator from the platform beam, warm LED strips under the beam, a raised crossing over the cross street, and a feeder bus stop (shelter, sign, a bus, raised zebra) at the station's foot. 2026 (`g26`): gravel, chain-link fence, weeds, parked cars, a plain staircase.
- Deviation: the lane stops can't sit at z -102 (the motorbike tunnel is there), so instead of moving an island stop a feeder stop sits on the cross street at the foot of the station; the island stops stay put.
- Stage: `#stage-underline` after `#stage-stops` (key `under`, `underFactor` = smoothstep(0.12, 0.6), ratio override first, hold, own pose, 4 pins, HUD chapter 2029, route-drawer stop); milestone item added to `#phase-1`. g26 shrinks and g36 grows with scale.y; people (6 walkers, 2 waiting, 4 cyclists) and the bus show only while the stage plays; the viaduct is forced fully up whenever the stage has been reached (`railLift`).
- Removed the Goal 2 plaza's own bike track (it duplicated this one); the jalan stage cyclists now ride the under-line track.
- Perf vs HEAD (1440, calls / tris): open 180->182 / 350k->351k, goal 1 227->229, stops 246->248, goal 2 165->172 (+4.2%), jalan 237->235, shared 190, finale 133->135; the new stage 184 calls / 222k tris. LED and glass meshes are hidden outside the stage to stay inside the 5% budget at goal 2.

## 2026-12-04 · Bicycles leave the motorbike lane: highway promenade, residential bike-lane street

- layout.js: motorbike lane 3.6 m (motorbikes only), 0.3 m kerb + 1.0 m planted buffer, ~7.5 m promenade (3.0 m two-way bike track, 0.3 m strip, 4.2 m walk); frontage, DECK_X/VIADUCT_X and everything derived moved out (FRONT_SHIFT). `RES` holds the residential cross-section; `bikeCentre` follows the stop chicanes.
- New: `city/promenade.js` (hedge, benches, grates, tree positions), `city/residential.js` (road, kerbs, bike lanes, doors; one merged mesh plus `bakePlain` vertex-coloured draw in mergeStatic.js). street.js, tunnel.js, busMotoLane.js (give-way triangles, zebra over the track), homes.js, network.js (road check passes), clearance.js updated.
- Traffic: boulevard cyclists ride the bike track both directions (2036); residential street has 6 cyclists, 2 slow motorbikes, 3 walkers. Goal 1 pins and copy replaced; stops stage pans late to the residential street (pin "Home streets: bike lanes, no motorbike lane"); `#stage-jalan` camera and pins unchanged.
- Perf kept within 5% of 5888913 at all six stages (tris: lane trees LOD, bridge foliage simplified, fewer bend samples, boxes without bottom faces; calls within +-3).
- Sim 40 s: 17 bay cycles, bus-bus 1.1-1.4 m, motorbike-motorbike 0.6 m, bicycle-bicycle ~0-0.6 m (queued at a zebra), bicycle-pedestrian 0.64 m; no motorbike-bicycle interaction (separate lanes).

## 2026-12-02 · Lanes split: bus lane, motorbike lane, island stops, motorbike tunnel (fixes)

- New cross-section in layout.js (bus lane 3.6 m, motorbike lane 4.2 m with a 1.3 m slow side; deck/viaduct now at +-28.6, homes 37.6, shops 41.2). New modules `city/street.js` (road, islands, bay, lane ribbon, 2026 grade cover), `city/tunnel.js` (underpass at z -96), `city/mergeStatic.js` (merges static boxes per material), `city/simplify.js` (vertex-clustering far LOD); `busMotoLane.js` rewritten (kerbs, bollards, decals as instanced meshes, island zebras).
- Fixes pass: motorbike lane is now a deeper amber (`0xb4600a`; three treats hex as linear, the old ochre rendered as pale sand) with white edge lines, dashed slow-side line, bicycle symbols, MOTOSIKAL and "50"; the "50 km/h" pin sits on it (z -27). Tunnel: walls and floor carry a warm emissive lift, ceiling LED strips under the cross street, thicker wall LEDs; the dip was always in the geometry (ramp, walls, roof, riders follow `motoY`) but is only obvious from low in the lane: `p3_tunnel_1440.png` is framed there. All old p3 shots were stale (old title); retaken from a fresh dev server.
- Perf: `InstancedSet` takes `lod: { dist, cell }` (far instances use a clustered copy of each part); used for buses, trees, hubs, bikes and riders. Hi-detail cars only within 26 m (was 38). Empty instanced meshes no longer stay visible. Fewer draws: planters / trees / walkways in one chunk, road strips + cross streets merged, both lane ribbons merged, tunnel baked to 2 meshes, static LRT viaduct merged per material.
- Stops are at z 40, 2, -178, -220 (deviation from the spec's z list, to clear the tunnel ramps). Station plaza shifted to x 31..41, dedicated bike track beside it; jejantas at z -60 / -132; hubs at z -64 / 88; raised crossing at z -96.
- Traffic: buses only in the bus lane, motorbikes in their own lists (two files on the inner 2.9 m), 3 cyclists per side on the slow side (2036 only), 30 km/h in stop zones, zebra yield, follow-gap between bikes.
- Motion test (40 s, sim hook): 17 bay cycles, bus-bus 1.1 m, motorbike-bicycle >=0.51 m worst case (axis-aligned, in a chicane; straight-road gap is 1.3 m, so the 1.2 m target is not met in the chicanes), motorbike-motorbike 0.6 m, no rider clips a tunnel wall.
- Perf (1440, `?perf=1`): goal 1 252 calls / 461k tris (was 260 / 667k), goal 2 164 / 220k (was 206 / 219k).

## 2026-12-01 · Phase 2 leftovers: motion test, deck and viaduct moved, play page, phone Goal 1

- Motion test: `window.__lane.sim(n)` (debug builds) steps the scene n x 50 ms with rendering off. 40 s of Goal 1 at t 0.85, sampled every 0.5 s: 19 full bay cycles, dwell 4 s, no bus stuck, 0 overlaps; min gaps: bus-bus 1.6 m, bus-motorbike 0.11 m. (First run found motorbikes crossing a bus that curved into its bay; bikes now ride the inner side of the lane at all times.)
- `DECK_X` / `VIADUCT_X` (layout.js) = +-23.8: just beyond the widest verge, so no pier stands in the bike track, kaki lima or a bay. Derived from them: highway deck, rails, piers, ramps (their ends now land at x -11.5), vine modules, LRT beam/piers/portals/station, Bike & Ride hubs, the what-if promenade, camera collision boxes, pins. Shops stand at `SHOP_X` 36.4, homes at `HOME_X` 32.8, the pocket park moved to x -50, the station plaza starts at x 28.
- play.html checked on all 5 scenarios, desktop and phone; sim tags and the widen step re-anchored to the new road.
- Phone Goal 1: slimmer head block; a pin is hidden if its label or anchor would touch the hold button.

## 2026-12-01 · Phase 2: the leftmost bus + motorbike lane, bus bays, homes

- **One cross-section** in `src/city/layout.js` (`CROSS`, `X`, `STOPS`, `bayAt`, `bikeTrackX`), per direction from the median: 1.0 m median kerb, 2 x 3.3 m car lanes, 0.4 m separator, **4.5 m bus + motorbike lane (outermost = leftmost for the driver)**, then 2.2 m raised bike track and 4 m kaki lima; at stops a 3.2 m bay is cut into the verge and the bike track and kaki lima step out behind it. Road slab, lane paint, kerbs, posts, road text, verge, bike track ribbon, bays, crossing slab/zebra/signals/stop lines, shelters, poles, boards, hubs and the cars' lane x all derive from it. Left-hand traffic checked: -z traffic on the -x side everywhere.
- 2026 has car lanes in all three lanes per side; in 2036 the outer one becomes the cobalt bus lane (cars in it vanish as before). The hero bus now stands in the outer lane.
- **Bus bays:** `stepLaneBus` (scene.js) gives every lane bus a state machine: slow down inside 24 m of a stop, curve into the bay, dwell 4 s (scaled to scene speed), rejoin only when the lane behind is clear; one bus per bay; buses never overlap (gap rule between buses sharing lateral space). Motorbikes ride either side of the lane centre (+-1.75 m), so they pass a bus in the lane or one in its bay. Bike-track cyclists follow the track's jog behind each bay.
- **Stops:** 4 per direction at z -30, -122, -163, -208 (clear of cross streets, the footbridges at -46/-142 and the raised zebra at -70). Shelter, 2026 pole-and-puddle, arrival board and waiting people derive from `STOPS`.
- **Shophouses cut roughly in half** (16 -> 10 rows; the rest make way for the Bike & Ride hubs and homes). **Homes** (`src/city/homes.js`, two instanced draws) stand behind the stops, except at the station plaza. Bike & Ride hubs moved to x 22, z 16 / -64.
- Copy: Goal 1 stage sub and the `#phase-1` paragraph now describe the Federal Highway style lane; pins re-anchored; Goal 1 camera now looks at the right-hand bay.
- Phase 1 follow-up: the background blocks now vary (calm palette of whites, sandstone, clay, muted greens and blues, rare cobalt; heights 12-45 m with a few towers; a darker warm roof per block; per-block window tone), still ONE instanced draw call.
- Not done: the optional underpass at the z -96 cross street; the old highway deck (x -16.5) and LRT viaduct (x 17.8) stay where they were, so their piers stand in the new verge.
- Perf after Phase 2 (1440x900): opening 240 calls / 440k tris, goal 1 291 / 547k, goal 2 161 / 200k, goal 3 194 / 143k, finale 146 / 174k; phone finale 101 / 117k.

## 2026-12-01 · Phase 1 of the owner's "lighter, straighter city": performance, ground, straight road, fewer buildings

Owner feedback: "the lag is crazy", "the ground is like a stretched ground.png", "remove buildings, leave just the Twin Towers on the right, extend the road straight". Owner decision (overrides the old rule): KLCC is the ONLY landmark; Menara KL, Merdeka 118, Exchange 106 / TRX, Bukit Nanas and the real-KL OSM city are removed.

- **Perf readout:** `?perf=1` shows fps, draw calls (incl. shadow + post passes), triangles, geometries, textures (`window.__perf()` for scripts). Off by default.
- **Why it was slow:** the Blender glTFs are hundreds of tiny meshes each (a footbridge is 386 nodes), so a frame was ~16,000 draw calls and ~2.4M triangles. Fixes:
  - `src/city/mergeModel.js`: every loaded glTF is folded into one mesh per material at load; flat-colour models (pedestrians, trees, planters, vine modules, shelters, walkways) bake colours to vertex colours so a whole model is 1-3 draws (`bakeVertexColors`).
  - `src/city/instancedSet.js`: clones (shop rows, vine modules, planters, trees, walkways, shelters, hubs, trains, buses, motorbikes, cyclists, plaza trees, cars) are drawn as `InstancedMesh`. Scene code keeps moving empty proxy Object3Ds; `sync()` mirrors them once per frame, culls per chunk and per instance against the camera frustum (three cannot cull inside an InstancedMesh).
  - Cars: full 8.6k-tri sedan only within 28 m and in view, a two-box stand-in beyond, nothing when out of view.
  - Shadows: 1024 map on desktop, none on phones; only the hero bus, the station and the highway deck cast. No bloom on phones or when `hardwareConcurrency <= 4`.
  - Lazy loading: the base street loads first; hub, motorbikes, cyclists, pedestrians, then the Goal 2 station models, then the Goal 3 site load after the first frame, in story order, each optional.
  - Highway deck piers, centre dashes and zebra bars are single instanced draws.
- **Ground:** the stretched `terrain_color.jpg` plane is gone. A flat 7 km plane with tiling ambientCG Grass001 (7 m tiles, normal map on desktop), a ~200 m value-noise colour variation in the shader, and the scene fog doing the fade. Credited in `assets/textures/CREDITS.md`.
- **Straight road:** the boulevard runs dead straight to z -760 (horizon node `mainN`, dissolving into the fog). The KLCC ring and arterials are gone from `network.js`; the highway's far ramp now lands on the boulevard at (-5, -336). `BASIN.maxRoadRadius` raised to 640.
- **Background city:** `src/city/backdrop.js` places ~165 low mid-rise blocks (12-45 m, calm palette, generated window texture in world-space UVs) in two bands |x| 66-230 as ONE instanced mesh, no shadows. `tools/check-city.mjs` now proves none overlaps a road, ramp, the station / Goal 3 sites, KLCC or the corridor (the `groundKept >= 600` rule is retired).
- **KLCC** moved to (80, 0, -430), right of the road; camera gaze highlights for the removed landmarks deleted, finale pose re-aimed.
- **Left in the repo, no longer loaded** (owner can delete): `assets/city/{menara_kl,merdeka118,exchange106,kl_city,terrain_color,terrain_ao...}`, `src/city/osmCity.js`, `src/city/skyline.js`, `src/city/landmarkNormals.js` (still imported but unused for KLCC).
- Phase 2 (leftmost bus + motorbike lane, bays, homes) is NOT started.

## 2026-12-01 · Every scenario is a scroll scene; the congestion game moves to /play

- New stages (`.goal-stage--short`, 170vh / 160vh phone): `#stage-widen` (the five sim scenarios by scroll; captions in `src/scenarioCopy.js`), `#stage-highways` (drives `greenFactor`), `#stage-skyline` (`neverBuiltFactor`: spaghetti on, then the highway and flyovers ghost to ~8% and hide, a promenade with trees, stalls, benches, walkers and cyclists grows where the deck stood; hold = "see the flyovers"; returns to normal after the stage), `#stage-stops` (`stopsFactor`: pole + puddle -> `kl_bus_shelter` + amber arrival board, a bus pulls in), `#stage-bridges` (`bridgeFactor`: tall grimy 1.12x -> clean 0.88x, a shopper climbs the stairs, then strollers on the deck), `#stage-jalan` (`jalanFactor` + `eveningFactor`: golden-hour sky/light/shop glow that ramps back to day, 12 more cyclists, students boarding a bus).
- Crossing: the car waiting at each stop line wears an L-plate (front + rear); pin "Taught in driving school" follows it (`ManifestoScene.getAnchor('lplate')`).
- Play page: `play.html` + `src/play.js`; scene `mode: 'play'` (intro skipped, sim camera always on). `#jam-simulator` removed from `index.html`; top-bar "Play" link and a route-drawer footer link.
- Polish: shophouse plaster + roof-tile textures and grand-station wood + stone (ambientCG CC0, 0.7 MB more, colour-only on phones, stained tint in 2026), finale camera tilted up so the sky shows (`camera/path.js`, oracle still 0 backward steps).
- Page height 30.5 screens at 1440x900. Known: stage cameras were tuned from reduced-motion screenshots; skyline start frame is dominated by ribbon piers.

## 2026-12-01 · Real 2036 sky + CC0 surface textures

- Sky: `assets/city/sky_2036.jpg` (Poly Haven kloofendal_48d_partly_cloudy_puresky, CC0, 2048x1024, 145 KB; credits in `assets/city/SKY_CREDITS.md`). The existing sky dome shader mixes it in by `uPhoto` (smoothstep(0.15, 0.60, prettyFactor)); the horizon blends into the fog colour. 2036 fog/hemi/sun colours moved to clear blue-white, fog density 0.0011. The breeze motes were removed. 2026 smog is unchanged. Loads lazily (flat gradient until it arrives).
- Textures: `src/city/surfaces.js` + `assets/textures/{asphalt,paving,concrete}/{color,normal,rough}.jpg` (ambientCG Asphalt031, PavingStones128, Concrete031, CC0, 1.5 MB total; `assets/textures/CREDITS.md`). World-space UVs injected with `onBeforeCompile` (chained after the horizon-fade hook), so stretched slabs and instanced piers tile correctly. Applied to the road slab and cross streets, sidewalks and the Goal 2 plaza, highway deck/rails/piers/ribbons. Phones load colour only. Colour tints keep the 2026 stained to 2036 sandstone (#D6CBB8) story. Lane overlays are untouched (still depthWrite false, renderOrder after the road).
- Total new downloads about 1.7 MB.
- Known: desktop finale camera looks down, so little sky shows there; the phone finale and the goal stages show it best.

## 2026-12-01 · Merged to main

- Owner said "merge". `claude/eager-goldberg-x3bp1t` was fast-forwarded into `main` (was `4b34296`), so Vercel production (`jalankita-my.vercel.app`) now builds the three goal stages, the Jalan Kita brand and all new models. Keep using a feature branch for new work.

## 2026-12-01 · Renamed again: Jalan Kita

- The owner renamed the brand to **Jalan Kita** ("Our Street"; it also echoes *jalan-jalan*) because "Ruang Kita" was hard to remember. The slogan stays **"Selamat, bukan nasib"**. Repo `7YMERA/kakilima-my` (GitHub redirects the old names). Live at `jalankita-my.vercel.app` (`ruangkita-my.vercel.app` now 404s). All site copy, the package name, README and HANDOFF were updated; older log entries below keep the names used at the time.

## 2026-12-01 · Cross-project handoff

- `docs/HANDOFF.md` is the single starting point for a project that works on Ruang Kita and KakiLima in parallel: positioning (plan vs advocate's voice), owner rules, exact branch state (15 commits ahead of `main`, unmerged), prioritised tasks for both repos, the feed contract between them, and the owner's to-dos.

## 2026-12-01 · Rebrand to Ruang Kita

- Owner chose the name **Ruang Kita** ("Our Space"), slogan **"Selamat, bukan nasib"**. GitHub repo renamed by the owner to `7YMERA/ruangkita-my` (agents cannot change repo settings through the session proxy); Vercel project is `ruangkita-my.vercel.app`. Title, top bar, gate eyebrow, OG/Twitter titles, corner badge, share text and package name updated. The owner's name stays on the site (brand sub-line, gate, copyright). `assets/og-card.png` still shows the old title: regenerate it.
- The project skill in `7YMERA/skills` still lives at `project-skills/alif-manifesto/`: update it.

## 2026-12-01 · Signature Goal 3: empty car parks become places for people

- New stage `#goal-shared` + card `#shared-spaces` (Fix 5) between Fix 4 and the 2036 card; route stop `★ Fix 5`, HUD year 2033; badges now read "of 3"; gate subline, meta/OG/Twitter, 2036 vignette (futsal + pasar malam) and charter card 3 (now Signature Goal 3, green) updated. `SHARE_TEXT` already named all three goals.
- `src/city/sharedSpaces.js`: `kl_g3_before/after/park.glb` at one transform, centre (-115, 0, 38) turned 180 degrees so the street edge faces the boulevard. It sits SOUTH of the z -12 cross street, because 80 m does not fit between z -12 and -96 (the spec start of z -20 sat on that road). `sharedFactor` = smoothstep(0.12, 0.60, stage t) (ratio override, intro lock, `setGoalHold('shared')`). before shrinks 0-0.45, after grows 0.35-0.75, park grows outward 0.45-0.9, 12 strollers + 4 cyclists appear above 0.7. `SHARED_DISTRICT` added to `layout.js`/`clearance.js` (no OSM buildings fell inside: still 1100 kept / 214 cleared).
- Stage camera (-14, 66, 46) -> (-114, 0, 36) frames the whole site with the street edge nearest.
- Pins: label rects are measured once per scroll event (title block) and per resize (label sizes); a label that would sit on the title flips to the other side, else hides; labels never stack on each other; phones show at most 3. Crossing camera moved higher/further so the zebra and people are the subject.
- Known: headless ~1.5 fps, strollers/cyclists not watched live.

## 2026-12-01 · Goal stages: full-screen 3D moment per goal

- Owner: "I need it to be very obvious what my goal is." Each goal now has a card-free full-screen STAGE before its detail card: `#goal-1` (lane), `#goal-2` (station), `#goal-3` (crossing), 220vh (200vh phone), `.goal-stage__sticky` 100svh and transparent. Head block (badge, big white title, sub) bottom-left on desktop and top on phone, with a soft scrim and no card. Cards `#phase-1..3` stay after the stages (they are still the route-drawer stops; stages are NOT in the drawer; `HUD_CHAPTERS` has them with `stop:` pointing to the card).
- `app.js`: per-stage progress `t` (cached tops, measured on resize/load/fonts) -> `ManifestoScene.setGoalProgress(key, t)`. `laneFactor` / `stationFactor` / new `crossFactor` targets are smoothstep(0.12, 0.55-0.60, t) (ratio override first, then intro lock, then "hold"). Bike & Ride follows `laneFactor`. The Before/After dock threshold (`endAt`) is now measured from `#phase-4` because the page got longer. The station gaze highlight was removed from `camera/path.js` (the stage camera replaces it).
- Camera: `GOAL_POS/GOAL_LOOK` in `scene.js` blend in while 0.04 < t < 0.96 (`1 - exp(-2.2 dt)`), phones pull back 25% (not the crossing, which sits just past the z -46 footbridge) and lift 4 m.
- Pins: `GOAL_PINS` in `app.js`, built once per stage with the `.sim-tag` CSS; positioned each frame with `ManifestoScene.project`, shown when the factor > 0.6, max 3 on phones, kept off the title.
- "Hold to see 2026": `.goal-hold` (pointer + Space/Enter) -> `setGoalHold(key, on)` forces that factor to 0.
- Crossing: raised zebra at z -70 grows with `crossFactor`; sedans, buses, motorbikes and cyclists brake to stop lines (-62.5 southbound, -77.5 northbound), queue without overlap (respaced once when the stop begins; under reduced motion anything sitting on the zebra is moved behind its line), cars show red and the posts walk-green. `kl_pedestrians.glb` walkers cross at 1.1 m/s; a few stroll on the Goal 2 plaza (stationFactor > 0.7).
- Rail links that would span a stage are hidden (`.rail-link:has(+ .goal-stage)`, and skipped in `drawRailLinks`).
- Known: headless run is ~1.5 fps so live braking was only checked in reduced-motion (instant queue) shots; phone lane/station views depend on the pulled-back pose.

## 2026-12-01 · Goal 2 in 3D: grand station district

- `src/city/stationDistrict.js`, driven by `stationFactor` (smoothstep(0.46, 0.58, scroll), with the ratio override). The station sits at (62, -128), between the z -96 and z -182 cross streets.
  - In 2026: `kl_station_old.glb` (rusty shed, car park, noise wall, bare bus-stop pole) on a dead lot.
  - In 2036: `kl_station_grand.glb` (modern tropical roof + white heritage arches with 8-point-star screens, low steps and a ramp, low footbridge with lifts), a sandstone plaza with trees and benches, `kl_bus_interchange.glb` at (41.5, -62) with a service road to the z -96 cross street, 6 `kl_tod_blocks.glb` blocks (calmed colours, one accent each, no red), and a cobalt and amber Komuter at the platform.
- The +x shop rows at z -112 and -140 shrink away in 2036 and stay in 2026. The old KL Sentral-style hub is removed from `community.js`; the pocket park stays.
- `STATION_DISTRICT` was added to `layout.js` / `clearance.js`. No OSM buildings fell inside it (still 1100 kept, 214 cleared).
- Camera: one gaze highlight toward the station at s ~0.595 in `camera/path.js`. Turn rate peaks at 351 against a limit of 420, with 0 backward steps.
- Cards: Fix 3 (`#phase-2`) is now on the LEFT and Fix 4 (`#phase-3`) on the RIGHT, because the station sits on the +x side and the right card hid it. Rail links still draw.
- Known: on phones the Fix 3 card covers most of the 3D, an existing mobile layout limit (next item: mobile "breathing room" so each goal's 3D gets a moment on screen; re-tune the scroll-fraction thresholds if section heights change). The Komuter train's motion has not been watched live.

## 2026-12-01 · Goal 1 in 3D: walled bus + motorbike lane, Bike & Ride, crossings

- New `laneFactor` in `src/scene.js` (smoothstep(0.36, 0.46, scroll); 1/0 under the Before/After slider and sim rail/non-rail). `src/city/busMotoLane.js` builds the kerbs (x = ±3.95 and median 0, gaps at cross streets and the z -70 crossing), cobalt reflector posts and "BAS & MOTOSIKAL" road text; lane recolours to solid cobalt.
- Lane traffic: hero bus, corridor buses and 28 `kl_motorbike_rider.glb` clones share one speed per side so they never overlap. In-lane sedans (x ±2.4) vanish by laneFactor 0.5; outer-lane cars crawl (0.12x) until s 0.55-0.75.
- Owner ideas built in: Dutch-style Bike & Ride hubs (`kl_bike_ride_hub.glb`, 40 bikes + separate 8-scooter bay) under the LRT viaduct at (17.0, z -56 / -104); 16 `kl_bicycle_rider.glb` cyclists in the green lanes (x ±7.1), separate from buses/motorbikes. Copy: "nobody forced to ride a motorbike".
- Jejantas (owner: bridges are fine, but not tall/tiring/disconnected/unmaintained): z -46 and -142 bridges go grimy+tall (2026) to lower (scale.y 0.88, deck underside >= 4.6 m) + clean (2036). Raised sandstone zebra with green walk signals at z -70.
- Models built headless with `bpy==5.3.0` (pip, Python 3.13; Eevee/Workbench need a GPU, so previews use Cycles CPU).
- Known: headless Chromium runs ~1.5 fps, so live vehicle spacing was not watched in motion; check on a real device. On phones the Fix 2 card covers most of the lane (existing card layout).
- Owner policy added to Fix 4: driving-school module "Pedestrians have the road. Always stop." for new drivers and test retakers (teach the law and penalty, then enforce). Keep it.
- Next: Goal 2 in 3D (grand KTM station + neighbourhood), then "hold to see 2026" per goal.

## 2026-12-01 · Story rewrite + two signature goals

- Page copy rewritten as 5 acts with the voter as hero: Act 1 `#opening`/`#frustration`, Act 2 `#jam-simulator`, Act 3 fixes (`#highways-reimagined` Fix 1, `#phase-1` Fix 2, `#phase-2` Fix 3, `#phase-3` Fix 4), Act 4 `#phase-4` (7:40 a.m. in 2036 + charter), Act 5 `.promise-path` (career path, moved out of the old Line 01/02/03 chapters).
- Signature goals: (1) bus + motorbike shared lane = `#phase-1`; (2) station-area revamp = `#phase-2`. Both use `.blog-section--signature` (gold `#FFB259` top ribbon + glow) and `.signature-badge`; charter cards 0 and 1 use `.charter-card--signature` (gold ring, works in grid and 3D deck). The stylesheet has no dark theme; `.blog-section` had no ribbon before, so the signature class adds the only one.
- Gate: new `.bus-intro-headline` / `.bus-intro-goals`, button `Start the commute`. New live clock `#time-here` (starts once when the gate opens, `startTimeHere()` in `src/app.js`, no aria-live).
- HUD stages and years renamed in `HUD_CHAPTERS` (phase-1 2027, phase-2 2029, phase-3 2031); route drawer labels updated in `index.html`; meta/OG/Twitter descriptions and `SHARE_TEXT` mention both goals.
- Pledge button copy: `I'm in. Add my name` / `✓ You're in · Hold me to this in 2036`.
- Section ids, order, `.rail-link` dividers and charter markup unchanged. `#phase-4` grew (vignette + `.promise-path`), so the page is ~10% taller and scroll fractions shift slightly; the finale and Before/After dock still trigger (checked in headless Chromium, 1440x900 and 390x844).
- Owner follow-up, same day: Fix 3 now names the Federal Highway corridor (homes, offices, malls already there; bus stops are "a pole and a puddle") and adds a bus-stop item. Fix 4 headline is the owner's line **"Cross the road and feel safe, not lucky"**, with protected bike lanes and evening/weekend buses so young people can jalan-jalan without a car. Keep these lines.
- Next (owner asked to *visualise* the goals): show both signature goals in the 3D scene, not just in copy. The sim sub is already hidden on phones and short laptops by existing CSS.

## 2026-11-28 · Blender 5.3 Real-World KL OSM Map & Hero Asset Package (`2d5a756`, `d3573b0`)

- **Standalone Real-World KL OSM Map (`2d5a756`):**
  - `assets/city/kl_real_roads.json` (`151.1 KB`) — OpenStreetMap Overpass geometry (`roads.motorway` 317, `primary` 146, `secondary` 765, `roundabout` 27, `river` 18, `rail` 106, `parks` 13) projected into the exact `+Y`-up scene frame (`scale = 0.065937`, `rot = -3.56°`, aligned to KLCC `(18, 0, -295)`, Menara KL `(-62, 10, -262)`, Merdeka 118 `(-66, 0, -186)`, Exchange 106 `(72, 0, -198)`).
  - `assets/models/kl_city_map.glb` (`997.7 KB`, `440m × 8.23m × 570m`) — 13 batched Golden Hour PBR meshes (`KL_Terrain`, `KL_River_SungaiKlang`, `KL_Parks`, curved `KL_Roads_*`, `KL_Roads_BusLanes`, `KL_Rail_ViaductDeck`, `KL_Rail_Corridors`); source in `blender/kl_city_map.blend`.
  - `assets/models/road_paths.json` — exact 3D centerline splines (`bus_routes` 6 corridors, `car_lanes` 8 arteries) + `plaza_anchors` (`shared_spaces` 6, `bus_shelters` 8, `tree_clusters` 24) + `viaduct_anchors` (10).
- **11 Sculpted Blender 5.3 Hero `.glb` Assets (`d3573b0`, source in `blender/alif_mirage_assets.blend`):**
  - `rapidkl_750_bus.glb`, `lrt_train.glb`, `kl_sedan.glb`, `kl_bus_shelter.glb`, `kl_shoplot_row.glb`, `kl_covered_walkway.glb`, `kl_jejantas_bridge.glb`, `green_viaduct_module.glb`, `roadside_flower_planter.glb`, `shared_space_plaza.glb`, `tropical_tree_cluster.glb`.
  - Full dimensions, pivots (`+Y` up, `y=0`, `+Z` forward), and material slots documented in `assets/models/CATALOG.md`.

## 2026-11-28 · Claude handoff: real landmark colours, drone-HUD simulator, road-widening step (merged into `main` by fast-forward on 2026-11-28 at owner's "merge")

**Done this session (all on the branch, unmerged; owner said "merge" only for earlier work):**
- Pulled Gemini's 7 commits (Lenis, GSAP, route drawer, whimsy, OSM map package). `npm run check`, `node --check`, `npm run build` all pass on top of them.
- Landmark colours set from sources (stainless steel + laminated glass for Petronas; crystalline glass for Merdeka 118; metallic-coated glass, clear low-iron crown, **no gold** for Exchange 106; white concrete shaft for Menara KL). Menara's bronze pod is a guess (no source). Sources: Otis, Pelli write-ups, CIDB, Fender Katsalidis. Owner has not yet seen the new colours.
- Simulator rebuilt as a drone-HUD (as in `7ymera.github.io`): corner brackets, numbered step list left, live readout right with "vs today" chips, caption bottom, tags pinned to the 3D city (`ManifestoScene.project`), "Play the story" autoplay (7.5 s/step). Phone/tablet (<=980 px): one stacked panel, no pins.
- New step 2 **Widen the road**: shophouses demolish, 8 new lanes grow out and fill with cars. Order now: base, widen, bypass2, bypass3, rail.

**Follow-up (same day, second Claude session):**
- Simulator verified in headless Chrome (real GPU) at 1300x800, 1366x768, 390x844 and 375x667, all 5 steps: no panel overlap, no overflow. Fixes: phone panels stretch full width (steps panel was shrink-wrapped), metric labels stay on one line under 480 px, short phones (<=740 px high) drop eyebrow/legend/progress so the caption fits; "8 new lanes" pin re-anchored to `[11, 1, -60]` (was off-screen); unchanged metric now reads "= same as today".
- Merdeka 118 patchy glass and TRX triangle marks fixed: new `src/city/landmarkNormals.js` (`orientAndSmooth`) re-winds every triangle outward and builds crease-angle normals (Merdeka 8 deg keeps the diamond facets, TRX 30 deg smooths facade jitter). TRX no longer uses `flatShading`. Merdeka skin now blue-silver `0xb4c3cf`, roughness 0.16.
- Owner approved the landmark colours, including Menara KL's bronze pod ("Pod is fine"), and said merge.

**Open / next (in priority order):**
1. Real-device spot-check (iPhone, laptop GPU) of the simulator; headless checks pass.
2. (done) Merged. For future work: commit as `git -c user.name=Claude -c user.email=noreply@anthropic.com`. Run `git pull` first (Gemini pushes to `main`).
3. (decided 2026-11-28) Owner said **leave** Gemini's real OSM roads (`kl_city_map.glb`, `kl_real_roads.json`, `road_paths.json`) unwired for now; `src/city/network.js` stays. Don't re-ask unless the owner raises it.
4. (done) Merdeka 118 / TRX shading, see follow-up above.
5. Replace SKILL.md in `7YMERA/skills` (`alif-manifesto/SKILL.md` still describes the old 2D simulator and camera). Not edited yet.
6. KakiLima merge question (owner asked my opinion; see chat): recommendation is **keep separate repos, link them**; KakiLima's own log says 3D effects were rejected for slow phones and it is Next.js 16 with four languages.

**Gotchas added:** never `flatShading` or plain `computeVertexNormals` on Merdeka/TRX: pass a crease angle to `loadPortfolioModel`; headless screenshots need `--use-angle=d3d11` (SwiftShader is too slow and times out); road-widen group scales on x about the road edge (x = +-8.8); sidewalks and shop rows are hidden/scaled by `widenT` in `animate()`; tag anchors live in `SCENARIOS[*].tags` in `src/simulator.js`.

## Current state (2026-11-27)

- **Branch / deploy**: `main` builds with Vite (`npm run build` → `dist/`, split `three` `524.20 kB` + `motion` `93.92 kB` vendor chunks) and deploys automatically to Vercel with immutable `/assets/*` caching and hardened security headers (`vercel.json`).
- **Stack**: Vanilla HTML/CSS/ES modules + Three.js `0.128.0` + `lenis` + `gsap` (`ScrollTrigger`) + Web Audio API. (Per the Vercel experiment rule in `7YMERA/skills`, focused bundled libraries are allowed here even though `7ymera.github.io` stays zero-bundler.)
- **Checks**: `npm run check` passes (`road network connectivity`, `real-KL city: 1100 buildings kept / 214 cleared`, `camera path: max turn rate 238, 0 backwards steps`), `node --check src/*.js` and `vite.config.js` pass, `npm run build` succeeds in `1.34s` with 0 errors, `dist/assets/og-card.png` verified (`1200×630`).
- **Browser audit (2026-11-27)**: Verified in headless Chrome across Desktop `1300×820`, Mobile `390×844`, and `prefers-reduced-motion: reduce` (24/24 assertions, 0 console/page errors, `overflowX: 0`) — interactive Klang Valley Route Map drawer (9 stops, all `>= 44px`), route jumps to `#phase-4`, Charter Grid keyboard `Enter`/`Space` + 3D Deck `ArrowRight` & `44×44px` dots, Witness Pledge stamp + 28-piece RapidKL-palette confetti cleanup (disabled under reduced motion), Share Manifesto toast floating clear of `#compare-dock`, and `H` jam-horn easter egg all verified visually.

## Handoff

Nothing in progress. Both `7YMERA/alif-manifesto` (`main` at `ebe6b4a`, plus this log refresh) and `7YMERA/skills` (`main` at `d486afa`, syncing `project-skills/alif-manifesto/SKILL.md`) are clean and pushed.

## Owner to-dos (not code)

- Visual & UX spot-check on a real GPU and an iPhone: Lenis wheel/touch feel, portrait FOV framing, HDR bloom + MSAA 2× on HiDPI, sunlit 2036 breeze motes, and native `navigator.share` sheet on `#share-btn` (Mobile Safari).
- Real audio spot-check: toggle Sound on and verify comfortable volume balance for LRT pledge chime (`C5→E5→G5`), transit control `'tick'`, and `H` Bus 750 jam horn.
- Post-Vercel deploy check: confirm `/assets/*` returns `Cache-Control: public, max-age=31536000, immutable` and `assets/og-card.png` renders cleanly in social link preview debuggers.
- Optional branch cleanup on GitHub once no longer needed:
  - `7YMERA/alif-manifesto` → `claude/optimistic-allen-qal8zv` (0 commits ahead of `main`, fully included).
  - `7YMERA/skills` → `claude/bold-mayer-ia1sl2` (merged into `main` at `d749267`).

## Map (path → what)

- `index.html` — `Press to Go` intro gate, top bar, OG/Twitter `1200×630` card meta, interactive `#year-hud` + 9-stop `#route-drawer`, 9 sections in 5 acts (see 2026-12-01 entry), keyboard-accessible Charter cards & 3D Deck, `.creed-actions` (`#pledge-btn` + `#share-btn`), `#share-toast`, 3D Induced Demand simulator panel, full-bleed `#city-showcase`, Before/After timelapse dock.
- `styles.css` — RapidKL Cobalt Blue (`#0047AB`), Signal Red (`#D92332`), Tropical Emerald (`#0E7C59`) design system; compact alternating 455 px cards; rail-map connectors; Klang Valley Route Drawer; `>= 44px` tap targets (`.view-pill`, `.btn`, `.deck-dot`, `.route-stop`); high-contrast `:focus-visible`; staggered `.animate-on-scroll`; mobile compositing trim; `.no-webgl` fallback.
- `src/main.js` — Boots `createManifestoScene`, `initApp`, `initWhimsy`, `initSimulator`.
- `src/scene.js` — Three.js KL corridor, intro bus departure, traffic/train/walkers, bypass spaghetti stacks, sunlit 2036 breeze motes, portrait FOV pullback, reactive reduced motion, `webglcontextlost`/`restored`, true RAF cancel/restart.
- `src/camera/path.js` — Pure `cameraPose(s)` curve + turn-rate & collision oracle.
- `src/post.js` — Desktop HDR bloom, NaN sanitizer, ACES filmic grade, vignette, HiDPI MSAA scaling (`dpr > 1.25 ? 2 : 4`), slow-frame auto-fallback.
- `src/app.js` — Lenis smooth scroll, scroll → scene bridge, interactive Route Drawer jump/keyboard/scroll-sync + `dataset.realStage` hook, Charter Grid/Deck keyboard nav, SVG rail-map connectors, `.animate-on-scroll` observer, timelapse/Before-After slider, localStorage pledge stamp, `.no-webgl` un-gate fallback.
- `src/audio.js` — Scroll-driven Web Audio soundscape (`cancelScheduledValues` before `setTargetAtTime`, pauses timers & suspends context when muted or tab hidden), plus `playChime('pledge' | 'tick')` and `playHorn()`.
- `src/whimsy.js` & `src/whimsy.css` — Witness Pledge LRT chime + 28-piece self-cleaning RapidKL confetti burst (respects reduced motion), `#share-btn` mobile Web Share / desktop clipboard + `#share-toast` (clears `#compare-dock`), tactile CTA sheen sweep, transit control `'tick'` wiring, and `H` key Bus 750 jam-horn easter egg.
- `src/simulator.js` — Induced Demand Test UI driving `ManifestoScene.setSimScenario` + `'tick'` micro-SFX on scenario change.
- `src/city/{layout,network,roadMesh,clearance,osmCity,skyline,community}.js` — Checked KL road graph, 1,100 real OSM buildings, Bukit Nanas, pocket park + basketball court, KL Sentral-style glass hub.
- `src/mirage/env.js` — Procedural golden-hour PMREM environment map.
- `assets/og-card.png` — `1200×630` RapidKL-palette Klang Valley social share OG/Twitter card.
- `vercel.json` — Clean URLs, immutable `/assets/*` cache header, and hardened security headers (`X-Frame-Options`, `Permissions-Policy`, `X-Content-Type-Options`, `Referrer-Policy`).
- `vite.config.js` — Vite build config splitting `three` and `motion` (`gsap`, `lenis`) vendor chunks + static `assets/` copy plugin.
- `tools/{check-city,camera-report}.mjs` — `npm run check` oracle.

## Decisions (don't re-litigate)

- **Privacy**: Personal manifesto only — zero employer/company names, zero client/colleague details, residence general as "Section 13, Shah Alam", never mention age (years only), never link GitHub source in UI.
- **Highway policy**: Do **not** destroy existing highways — keep them active with traffic on top, stop building *new* urban mega-highways, decorate existing concrete with tropical greenery & flowers that absorb/reflect/disperse traffic noise.
- **Theme**: RapidKL Cobalt Blue + Signal Red + Tropical Emerald + Warm Sandstone + Golden Sky. Zero purple or magenta. No white footer bar.
- **Camera**: Straight calm forward glide — no mouse-follow camera drift, no zig-zags, no early spoiler toggles in chapters `00`–`01`.
- **Vercel experiment bypass**: Because this repo builds on Vercel (not static GitHub Pages), focused bundled libraries (like `lenis`) are permitted when they serve the story and respect the frame-time budget.

## Gotchas

- Never allocate `new THREE.Color()` or `new THREE.Vector3()` inside `animate()`.
- Landmark glass meshes using `DoubleSide` must keep `polygonOffset` (`-2, -2`) to avoid z-fighting; TRX stays flat-shaded for SketchUp flipped faces.
- Road lane overlays must have `depthWrite: false` and draw after the boulevard road so terrain doesn't bleed through as green patches.
- Always call `param.cancelScheduledValues(now)` before `AudioParam.setTargetAtTime(...)` on scroll.
- Keep `mobile <= 820px` DPR capped at `1.0` on **both** init and `resize`, and keep `.rail-link` mobile `margin-top: -12vh` matched to `.blog-section` mobile `margin-bottom: 12vh`.
- Never call `navigator.share(...)` unconditionally on Desktop Chrome (Windows Chrome exposes it and hangs indefinitely); keep it gated to mobile/coarse-pointer contexts so Desktop copies cleanly and shows `#share-toast`.
- When `body.is-compare` is active (`progress > 0.86`, including `.creed-box` in `#phase-4`), `#compare-dock` sits bottom-center — keep `.share-toast` raised above it (`bottom: 104px` desktop / `152px` mobile).
- Never use `scale(<1)` in `@keyframes drawer-rise` on `#route-drawer` (it shrinks `.route-stop` hit boxes below `44px` during entry); animate `opacity` + `translateY` only.
- `#year-hud-stage` uses `dataset.realStage` and `dataset.honkActive` so scroll updates in `src/app.js` do not clobber the 1.6s `H` jam-horn toast in `src/whimsy.js`.

## Log (newest first)

- **2026-12-18** · `claude/transit-network` (Claude) — New "Network" tab on the landing page: `src/transit/network.js` + `network.css`, an interactive schematic of 5 lines (750, BRT, KTM, LRT, MRT) from Section 13 to KLCC with animated vehicles, line toggles, and a station card (sign, live board, connections). Mounted lazily from `src/v2/app.js`; the 3D engine pauses while it is open. Built on `claude/landing-combined` + `claude/transit-kit`.
- **2026-12-18** · `claude/transit-kit` (Claude) — Added the shared transit kit in `src/transit/` (`index.js` for 2D: icons, line badges, map pins, route strip, live board, trip chips + `kit.css`; `models.js` + `street.js` for 3D: bus, train, track, island bus stop, station, motorbike, cyclist, bus-lane stop street, motorbike underpass, protected bike lane, viaduct and station with access tower; `city.js` for shophouse rows, towers, rain trees, cars and a continuous street). Previews: `transit.html` (gallery) and `city.html` (gliding city, day and golden hour). Open: the old pages do not use the kit yet; the real city in `src/city/` is untouched.
- **2026-11-27** · `ebe6b4a` (Antigravity swarm · `skills` synced at `d486afa`) — Iteration 17 polish, a11y, perf & civic whimsy pass across 4 tracks:
  - **Perf/SEO/Security**: `vercel.json` immutable `/assets/*` cache (`max-age=31536000, immutable`) + `X-Frame-Options: DENY` + `Permissions-Policy`; `vite.config.js` `motion` (`gsap`, `lenis`) vendor chunk split (`524.20 kB` `three`, `93.92 kB` `motion`); generated `1200×630` RapidKL-palette `assets/og-card.png` wired to `og:image`/`twitter:card="summary_large_image"`; verified Google Fonts `&display=swap`.
  - **HUD & Charter A11y**: removed `aria-live` spam from `#year-hud`, upgraded to clickable `>= 44px` button opening 9-stop Klang Valley Route Map drawer (`#route-drawer`, all stops `>= 44px`, Escape/Arrow/outside-click, focus transfer, live `aria-current="location"`); added Charter Grid `Enter`/`Space` + `aria-pressed`, 3D Deck `ArrowLeft`/`ArrowRight` + `aria-live="polite"` `#deck-count`, `44×44px` `.deck-dot`, `>= 44px` `.view-pill`/`.btn`, and RapidKL Blue/Gold `:focus-visible`.
  - **Whimsy & Web Audio**: added `ManifestoAudio.playChime('pledge'|'tick')` & `playHorn()` (`src/audio.js`), scenario `'tick'` in `src/simulator.js`, and modular `src/whimsy.js` + `src/whimsy.css` (pledge LRT chime + 28-piece self-cleaning RapidKL confetti skipped under reduced motion, `#share-btn` + `#share-toast`, CTA sheen/press microinteractions, and `H` Bus 750 jam-horn easter egg).
  - **QA Finish-Gate (24/24 PASS)**: real headless Chrome (`1300×820`, `390×844`, `prefers-reduced-motion: reduce`), `0` console/page errors, `overflowX: 0`, 5 screenshots + `og-card.png` inspected; caught and fixed Desktop `navigator.share` hang, `.share-toast` vs `#compare-dock` overlap, and `drawer-rise` `scale(0.98)` sub-44px shrink before push.
- **2026-11-27** · `21b6590` (Antigravity) — High-visibility cinematic & 21st.dev upgrade: added GSAP ScrollTrigger masked word-by-word headlines, staggered station cascades, RapidKL 750 rolling stat tickers, scroll-drawn rail-map SVG beams with glowing interchange pulses, floating Kinetic Year & Transit Line HUD (`2026 → 2036`), 21st.dev border-spotlight + 3D tilt + interactive Grid ↔ 3D Deck Charter switcher, and stronger 2026 overcast smog → 2036 golden-hour 3D sky/sun-halo/motes/bloom contrast.
- **2026-11-27** · `94c121c` (Antigravity) — Created `docs/CLAUDE-LOG.md` handoff log; merged `7YMERA/skills` branch `claude/bold-mayer-ia1sl2` (reorganized `agent-skills/`, `project-skills/`, `exported/` obsidian + 21st.dev ports) into `7YMERA/skills` `main` (`d749267`) and synced `alif-manifesto` handoff pointers; verified `claude/optimistic-allen-qal8zv` had 0 unmerged commits.
- **2026-11-27** · `afd774c` (Antigravity) — Applied `7YMERA/skills` upgrades: added Lenis smooth scroll (gated on intro/visibility/reduced-motion), wired `.animate-on-scroll` onto chapters/charter/creed, true RAF cancel/restart + `webglcontextlost`/`restored`, portrait FOV pullback, reactive reduced motion, mobile resize DPR cap, sunlit 2036 breeze motes (`cloud-pass`), Web Audio `cancelScheduledValues` + timer pause, HiDPI MSAA scaling, hidden scroll-cue pause, mobile `backdrop-filter` trim + opaque topbar + flush mobile `.rail-link`, and `.no-webgl` fallback. Updated `7YMERA/skills` with Vercel experiment bypass rule (`d42ca9c`).
- **2026-11-27** · `5fe418b` (Claude) — Fixed green road depth-bleed (road draws first, lane overlays `depthWrite: false`), made landmark materials `DoubleSide`, flat-shaded Exchange 106 TRX.
- **2026-11-27** · `3dd3eca` (Claude · `claude/optimistic-allen-qal8zv`) — Brief audit fixes: alternating 455 px side cards, bigger `<mark class="hl">`, rail-map phase flowcharts + 3-line fan into 2036, updated acoustic copy, delayed highway greening (47–62%) and frozen opening highway jam, amber `750 / KL SENTRAL` rear bus LED, new `src/city/community.js` (pocket park + basketball court + KL Sentral hub), Before/After labels, glass `\7` portfolio logo.
- **2026-11-27** · `099efd8` / `389ae4d` / `c0fca66` / `03f46d2` (Claude) — Fixed doubled render loop after off-screen RAF gate + scroll-reveal merge.
- **2026-11-27** · `5f7fc09` / `24176d3` (Claude) — Real KL towers from portfolio, 1,100 OSM KL buildings (`kl_city.json`), checked road graph, smooth camera rig + oracle (`tools/check-city.mjs`), desktop HDR bloom/ACES post (`src/post.js`), flyovers that dim/empty the street beneath.
- **2026-11-27** · `7ca7a29` / `93d1f89` / `a6b2ff5` (Claude) — Moved Induced Demand Test from 2D canvas into the live 3D city with spaghetti flyovers; fixed simulator crash, reduced-motion, 44 px tap targets, and contrast.

- 2026-12-18: Landing ambience engine now loads on the first Sound tap (`src/ambience/lazy.js`); the engine gained `duck(g)` and story narration ducks through the `storyAudio` adapter.
