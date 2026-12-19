# What's left: share cards and trailers (stream `share-trailer`)

Branch `claude/share-trailer` on `7YMERA/kakilima-my`, last commit before this file: 78ef3ee. Built on `claude/project-thread-0lkg3d`, with `claude/release-candidate` merged in. No PR, main untouched. Owner rule: no merge until the owner says "merge".

## What exists
- **In git (`assets/share/`)**: OG cards `og-card.jpg` (home), `og-play.jpg`, `og-city.jpg`, `og-street-studio.jpg`; `trailer.mp4` (40 s, 8.0 MB, sound), `trailer-vertical.mp4` (15 s city, 4.0 MB), `story-trailer.mp4` (33 s), `story-vertical.mp4` (15 s), `trailer-poster.jpg`.
- **In git (`docs/hero/`)**: `banner.jpg`, `loop-city.webp` (1.5 MB), `loop-story.webp` (0.7 MB). README opens with a hero block that uses them.
- **Wired OG/Twitter tags**: `index.html` (og-card, plus `og:video`), `play.html` (Street Studio card, since play.html is the Studio on release-candidate), `city3d.html` (og-city).
- **Capture rigs**: `tools/share-capture/*.cjs` plus a README there. One-off, ports and `/tmp/cap` paths hardcoded.
- **Project files only (not in git)**: folder `kakilima-trailer/` holds `weekend-reel.mp4` (28 s), `make-your-own-story-demo.mp4` (26 s), `trailer-vertical-30s.mp4` (30 s, 1080x1920, 7.0 MB), the GIF loops in `gif/`, PNG card sources.

## Known issues
1. **release-candidate renders props black.** Under headless swiftshader, motorbikes and props along shophouse five-foot ways draw as black blobs on `claude/release-candidate` (golden hour and later). `0lkg3d` tip does not. The 30 s vertical was filmed from `0lkg3d` for that reason. Cause unknown. Check in a real GPU browser first; if real, it is a release-candidate bug (likely a material or instancing difference after the merges).
2. **Cards say things the owner should re-read.** Home card: "My bus today: 40 min for 18 km / With its own lane: about 22 min (a projection)". Play and Studio cards also carry marketing lines ("Five ways to fix one street", "Spoiler: a wider road fills up again", "36 m of road, your choices", "Hari Raya, CNY and Deepavali dress-up") that were not checked against the pages. `og-play.jpg` is unused on release-candidate (play.html is the Studio there). `city.html` and `transit.html` have no OG tags.
3. **Videos never watched end to end.** Every clip was checked on stills and a volume reading only. Soundtrack is the procedural ambience engine recorded in real time from headless Chromium (one 41 s take reused, morning to golden to night); it was not listened to. Loudness was normalised with `loudnorm`.
4. **Story demo**: custom stories start in a fixed state by the rig (seek first beat to "before"); the tip pill overlaps the card title for a moment. Story clips use a runtime camera override at the island stop that is not in the story branch (`b.cam = {off:[[9,3.0,-7],[10,2.4,-2]]}`).
5. **Prayer shot** was reframed to end outside the canopy; the crowd is small in frame. Weekend reel frames 192-335 were re-filmed separately from the rest.
6. **Repo size**: `.git` is about 83 MB because earlier GIFs and trailer versions are in history. Owner said leave history as is.
7. **Story-branch dependency**: `story-trailer.mp4`, `story-vertical.mp4` and the demo came from `claude/project-thread-p6yiad`, which is not merged here. Re-filming needs that branch.

## Next steps, in order
1. Open the branch in a real browser (GPU): check issue 1 on release-candidate; watch all videos with sound; fix or re-record anything off.
2. Owner reviews the card wording (issue 2). Edit `tools/share-capture/cards.cjs`, re-render, copy JPGs into `assets/share/`.
3. If the owner wants the Studio card to be the play page card, decide the fate of `og-play.jpg` (use it on a page that is the congestion game, or drop it).
4. Add OG tags to `city.html` and `transit.html` only if they are meant to be shared.
5. Add a real music bed if the procedural ambience is not good enough (not started).
6. After the story and weekend branches merge into release-candidate, re-film the story and weekend clips from one branch so the media matches the shipped build.
7. Decide where the large MP4s should live long term (Vercel `assets/share/` serves them now; 25 MB of video is in the repo). Move to external hosting if the repo size matters.
8. Merge only when the owner says "merge".

## Re-running the capture
See `tools/share-capture/README.md`. Pattern: `vite` dev server on a worktree of the right branch, Playwright with `--use-angle=swiftshader`, page loaded with `?shot=1`, `CITY.frame(1/24)` per frame, screenshot to JPEG, ffmpeg to H.264. About 1 to 2 frames per second at 1280x720.
