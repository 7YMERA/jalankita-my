# Story mode: what's left

Branch `claude/project-thread-p6yiad` of 7YMERA/kakilima-my. Last commit when written: `d33f5d4`.
Code: `src/city3d/story.js` (engine), `stories.js` (six stories), `story.css`. Hooks in `main.js` (`initStory`, camera mode `story`) and `traffic.js` (`traffic.hold`). Engine additions in `src/ambience/engine.js` (`cue`, `duck`). Entry: gold "Story mode" button in the city dock (`#story-open`).

## What exists
Six stories (Aina, Puan Siti, Faiz, Pak Hassan, Nadia, Cik Mariam), Before/After toggle, cinematic cameras, captions, narration (browser speech), sound cues, day-summary card with postcard export, Make your own story, MRT platform visual (board, train, screen doors), closing finale (six routes, 63 min total, Take Action link).

## Known issues
- Platform scene (Nadia) framing is still tight, and the board is smallish on phones.
- Static "after" bus at the island stop can overlap live buses beyond the 23 m `traffic.hold` zone.
- Tunnel idea is shown as portals only (ground is opaque, so no underground view).
- Aina's promenade camera still shows a tree trunk beside her on phones.
- MRT ride beat has no Before/After toggle.
- Finale ribbons were widened (3.2 to 9) and brightened, but no screenshot was taken after the brightening.
- Minutes saved and stress numbers are illustrative estimates, labelled as such. They are not measured.

## Unverified (headless only, never on a device)
- Sound cues, ducking and narration were never heard. Only the toggle state was checked.
- Screen doors: only dark frames seen; opening motion and alignment with train doors unconfirmed.
- Live buses queuing at the hold zone not watched.
- Real phones, real GPUs, frame rate under load: not tested (swiftshader only).
- After the landing merge, only `?tab=action` opening was checked, plus a successful build.

## Decisions made / to confirm
- Audio: city page uses the landing's unified ambience engine; `cityaudio.js` deleted.
- Malay subtitles skipped (English-only rule).
- The landing merge kept the story branch's versions of `main.js`, `city3d.html`, `city3d.css`. The release merge should re-check them against anything newer.

## Next steps, in order
1. View the finale at three times on desktop and 390 px after the ribbon change; adjust if still faint.
2. Listen to the cues and narration on a real device; tune levels and ducking.
3. Play every story start to finish on a phone; check pacing, auto-advance and transitions.
4. **DONE (`feat/finish-handoff-items`):** Reframed Nadia's platform scene (pulled back camera, raised/scaled board on phones). Still verify screen doors opening visually on a real GPU.
5. **DONE (`feat/finish-handoff-items`):** Fixed static after-bus overlap (`traffic.hold.skip = [20, 72]` hides live buses already inside the island stop zone).
6. **DONE (`feat/finish-handoff-items`):** Trimmed Aina's promenade camera away from the `x = 34.6` tree row.
7. **DONE (`feat/finish-handoff-items`):** Added Before/After view for Nadia's MRT ride beat (Before = boulevard car traffic looking up at infrequent rail; After = elevated MRT cab).
8. **DONE (`feat/finish-handoff-items`):** Added illustrative-model note on Take Action (`index.html`), and restored `syncSound()` on story start.
