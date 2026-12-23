# TODO: street-focus triage (2026-12-23)

Rule: pick up what a resident would recognise as their own street. Park what only serves the big-city spectacle.

## Pick up (fits the street focus)
1. **School streets scene**: raised zebra, 30 km/h gate zone, wide sidewalk, protected bike lane. Models exist (`school` pack, `cute-school-clinic`). Source: Street Studio "school" mission on the release candidate.
2. **Street Studio (street builder)**: let people design their own street (lanes, tunnel, crossings, cost, saved designs). Port from `claude/release-candidate` (`play.html`, `src/v2`) onto this base, with the school mission first.
3. **Mobile pass**: phone sheets and the builder at 390 px (`claude/mobile-builder`, `src/v2/mobile.css`).
4. **Share cards**: re-render cards without "18 km / 40 min" (`tools/share-capture/cards.cjs` on `claude/share-trailer`); fix the `jalankita-my.vercel.app` domain.
5. **Audit fixes** that apply (a11y contrast, security headers; take the CSP from `claude/project-thread-tb3qis`, not `feat/finish-handoff-items`).
6. **Real-device checks** of anything shipped.

## Parked (big-city only, keep branches)
- Kota Kita continuous 3D city (`claude/project-thread-0lkg3d`), festivals, weekend mode, dawn, LOD, skinned crowd packs, mascot, asset library polish (`claude/lowpoly-lite`).
- Story mode characters (`claude/project-thread-p6yiad`): revisit later, a few stories (school, bus stop) could return as street stories.
- Trailers and reels (owner: not now).
- District map and Diamond view (round 4).
