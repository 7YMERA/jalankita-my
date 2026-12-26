# Working on KakiLima

Next.js for the pages, Vite and Three.js for the 3D ones, Blender for the pictures. There are no environment variables, accounts or database.

## Commands

| Command | What it does |
|---|---|
| `npm run build:3d` | Builds the 3D pages into `public/3d` (not committed). Run it once before `npm run dev` |
| `npm run dev` | The whole site on `localhost:3000` |
| `npm run dev:3d` | The 3D pages alone |
| `npm run lint` | Type check |
| `npm run check` | Checks the 3D city's roads and camera path |
| `npm run build` | Production build |
| `npm run smoke` | Opens every page and checks errors, overflow, keyboard use, contrast, and that every page links to every other page. Add `-- --only pages --pages jalan-kita,3d/map` to run a part |

Run lint, check, build and smoke before pushing.

## Where things are

| Path | What it is | Where |
|---|---|---|
| `/` | One scroll through a 3D map from home to KL: a yellow line passes and 2026 turns into 2036, morning to night. Then three habits, the car park, two questions, people, links out | `app/page.tsx`, `components/Ride.tsx`, `src/journey/ride.js` (camera, light, yellow line), `src/journey/world.js` (shared with `/3d/map`), `src/journey/stops.js` (words) |
| `/jalan-kita` | The plan, trade-offs, year by year, sources | `content/plan.ts`, `src/evidence.js`, `src/v2/data.js` |
| `/clean-energy` | The case for nuclear, with each claim checked | `content/ideas.ts` |
| `/ideas` | Every idea as a transit map, then buses and rail, fact checked | `components/IdeasMap.tsx`, `content/ideas.ts` |
| `/oku-safety` | One step-free trip from front door to train seat, and what to copy from Singapore | `content/access.ts` |
| `/people` | Credits: who was already doing the work | `data/advocates.ts` |
| `/explore` | The way into the 3D pages | `app/explore/page.tsx` |
| `/3d/map` | Home to KL: six stops, 2026 and 2036 | `map.html`, `src/journey/` (words in `stops.js`, scene in `world.js`) |
| `/3d/klang-valley` | The older, detailed Klang Valley map | `klang-valley.html`, `src/mapMode.js`, `src/v2/` |
| `/3d/drive` | Drive my bus | `drive.html`, `src/drive/` (`route.js` the winding road, `town.js` what stands along it, `bus.js` the bus and its people, `game.js` the rules, controls and camera) |
| `/3d/play`, `/3d/buses` | Vite and Three.js pages | `play.html`, `buses.html`, `src/` |

## Blender pictures

`public/img/crossing/*.webp` (84 wide and 60 tall frames) and `public/img/still-*.webp` are rendered by `blender/scripts/integration/crossing.py`, then converted to WebP (quality 66 for frames, 82 for stills). The films in `public/video` are frames from `gather.py` (car park) and `courtyard.py`, joined by `tools/film.sh`, which paints the sky and adds in-between frames. `carpark-2026/2036.webp` come from `gather.py still`, and `shops-*`, `under-*`, `highway-rule` and `trains-here` from `visions.py`. `reactor.webp` is `reactor.py`, which also prints where the step numbers sit. `public/img/link-*.webp` are rendered by `blender/scripts/integration/station_link.py` from the models in `assets/models`. The header of the script says how to run it.

The README GIFs in `docs/gifs` come from the same frames, except `ride.gif`, which is recorded from the main page. Remake them if those scenes change.

## Style

- Overpass for headings (it descends from road-sign lettering), Atkinson Hyperlegible Next for text. White ground, asphalt sections, lane-paint colours. No purple.
- Colours are tokens in `app/globals.css`. Dark mode and high contrast swap the values, never the classes.
- A new figure needs a source, and a projection has to say it is one.

## More notes

- [Owner's stories](OWNER-STORIES.md): what the ideas are and where they came from. Read it before writing copy.
- [Build log](CLAUDE-LOG.md): what changed and when.
- [3D models](../assets/models/CATALOG.md): every model in the repo.
- [Older 3D notes](OLD-3D-NOTES.md): how the first version was built.
