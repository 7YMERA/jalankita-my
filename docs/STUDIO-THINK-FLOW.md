# Jalan Kita — Studio Notes & Collective Think Flows (Rounds 1–4)

*A permanent field guide capturing how the site evolved across four rounds, how the multi-agent collective thinks and verifies, and the key architectural & craft recipes worth reusing on future projects.*

---

## 1. The Four-Round Arc (What Each Round Taught Us)

| Round | Branch | Core Goal | Honest Outcome & Key Lesson |
|---|---|---|---|
| **Round 1** | `feat/world-class-leap` | Engineering discipline, perf budget, honesty & accessibility (`docs/specs/5-world-class-audit.md`) | Fixed draw-call breaches (`378 → 99` on skyline), removed all 22 `backdrop-filter` rules, fixed collisions, built `src/evidence.js`, verbatim `OWNER-STORIES.md` Field Notes, opt-in sound + live illustrative dB pill, and compliant `assets/og-card.png`. **Lesson:** Polishing UI chrome *around* a weak 3D city isn't a leap — the 3D world itself has to carry the emotion. |
| **Round 2** | `feat/round-2` | Living Klang Valley Map Mode & Bespoke Malaysian 3D World (`docs/specs/6-round-2-go-crazy.md`) | Built 3 Blender 5.3 Malaysian hero packs (`malaysian_shophouse_row.glb`, `malaysian_street_life.glb`, `malaysian_rain_tree.glb`), Rumi/Jawi/Chinese/Tamil signage, Live 3D Split-Screen Wipe (`setScissor`), Ride-Along POV, Subuh-to-Midnight lighting, Dusk Finale, 10 Fairness Personas, and cut initial download 78% (`13.74 MB → 3.03 MB`). **Lesson:** Pushing big 3D ideas works when instancing, WebP textures, and Tier-1/Tier-2 streaming pay for them. |
| **Round 3** | `feat/round-3` | 3-Pillar Civic Universe: See → Explore → Build (`docs/specs/7-round-3-build-race-decade.md`) | Reborn 3D 36 m Street Designer (`play.html` / `src/play3d.js` at `14–33` draw calls!), Blender Round 3 pack (`malaysian_living_details.glb`: cranes, delivery moto, school padang, temple lantern arch, scarlet/gold pergola, kingfisher), 2026→2036 Decade Build Time-Lapse, Live 3D Commute Race, 0/4 Discoveries, and `< 280` calls on 100% of views. **Breakthrough:** `play3d.js`'s bright, sunlit, cute architectural-miniature style proved far more joyful, legible, and fast than heavy realistic clutter. |
| **Round 4** | `feat/round-4-rework` | Clean-Slate Total Rework: Floating Diamond Malaysia, Underground X-Ray & Original Score (`docs/specs/8-round-4-total-rework.md`) | Threw out the 21,000 px linear scroll marathon for a zero-scroll `100svh` 4-tab app + Sliding Proposal Panel where every feature is 1 click away from second one. Rebuilt the world in `play3d.js`'s cute sunlit miniature aesthetic on a whole **Floating Diamond** island (Shah Alam Blue Mosque → Federal Highway & Klang River → Subang/PJ → Mid Valley → KL Sentral → KLCC/Merdeka 118/TRX & Titiwangsa), removed all end-to-end neon lights, added **Live Underground X-Ray Dream Transit**, composed an original Rhodes + Nusantara pentatonic Web Audio score, and dropped boot to **`0.90 MB`** / **`49` draw calls** while keeping all 27 high-poly `.glb`s untouched. |

---

## 2. The Collective Think Flow (How Decisions Get Made)

Every round follows a repeatable five-stage studio loop:

```mermaid
flowchart LR
    A["1. Experience & Baseline\n(1440px + 390px + ?perf=1)"] --> B["2. Diverge Independently\n(Wildcard leads, 11 creative seats)"]
    B --> C["3. Audit & Fairness Crit\n(7 auditors; Section 5 vetoes only)"]
    C --> D["4. Zero-Collision Build Waves\n(Strict file ownership per worker)"]
    D --> E["5. Visual + Perf Sign-Off\n(Playwright screenshots + bounce fixes)"]
```

### Core Operating Rules That Actually Worked
1. **The Wildcard speaks first.** Starting ideation with the most ambitious seat prevents safe incrementalism and sets a high bar before convergence.
2. **Auditors only veto on hard principles (Section 3 / Section 5), never on "too big" or "risky".** Risk is solved by better instancing, cleaner architecture, and automated verification — not by shrinking ambition.
3. **Every persona must show an honest trade-off (Fairness Auditor).** Showing what a Car Driver or *Kaki Lima* Shopkeeper gives up alongside what they gain makes a civic proposal credible to sceptics.
4. **Design out merge conflicts before spawning parallel work.** Split waves strictly by file ownership (e.g., 3D engine files vs music synthesis vs data module vs UI shell vs Blender `.blend`/`.glb` assets). Shared files run sequentially, never in parallel.
5. **Never trust code inspection alone — inspect live pixels at 1440 px and 390 px.** Headless Playwright + SwiftShader (`--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`) + `read_file` visual checks caught real bugs every single round (floating car LODs, mirrored highway gantry text, `dataset` camelCase failing on `data-reality-2026`, synthetic font-weight blanking, `.blog-section p` contrast overrides, and mobile sheet overlaps).
6. **Start clean when legacy debt fights the vision.** Round 4's clean-slate `src/v2/` cut draw calls by 80% and boot size by 93.5% in a single sprint compared to patching a 3,500-line scrolling scene.

---

## 3. Reusable Engineering & Art-Direction Notes

### A. Sunlit Malaysian Toy-Diorama Recipe (`src/play3d.js` & `src/v2/`)
- **Lighting:** Warm daylight sky (`#C8E0F2`), `HemisphereLight(0xd9ebff, 0x998162, 0.92)`, warm tropical directional sun (`#FFE7C2`) with soft shadows, `ACESFilmicToneMapping` at `1.08` exposure.
- **Materials:** Matte-satin vertex-coloured merged geometry (`roughness 0.72–0.88`, `metalness 0.04–0.12`) in strictly compliant Malaysian civic tones: RapidKL Cobalt `#0047AB`, Signal Red `#D92332`, Tropical Emerald `#0E7C59`, Sandstone `#D6CBB8`, Golden Sky `#FFB259`, Transit Teal `#0f6e6a`, Brass `#c9a24a`, Warm Ivory `#FCF9F3`, Deep Navy `#0A1628`. **Zero purple, magenta, or pink anywhere** — including dusk, night, rain, heatmaps, and bougainvillea (use scarlet-red & golden-amber blooms).
- **No end-to-end neon strips:** Communicate transit corridors through clean painted asphalt markings, architectural canopies, gantries, and warm local tungsten lamp pools at night.

### B. Whole-Island Live Underground X-Ray (`src/v2/klangValley.js` & `src/v2/engine.js`)
- Keep the Floating Diamond terrain slab solid and whole (never carve an awkward slice out of the rim).
- Tag surface terrain & building materials in a tracked array; keep underground Dream Transit tunnels, stations, platform screen doors, glass lifts, and underground express trains on separate opaque materials.
- On `setXray(true)`, transition surface materials to `{ transparent: true, opacity: 0.16..0.22, depthWrite: false }` while keeping underground layers at `opacity: 1, depthWrite: true`. On `setXray(false)`, restore `transparent: false, opacity: 1, depthWrite: true` cleanly with zero z-fighting.

### C. Dual-Pass Live 3D Split-Screen Wipe (`setScissor`) Under 100 Calls
- Disable `renderer.shadowMap.autoUpdate` across the two half-frame passes so shadows render once per frame, not twice.
- Pass 1 (Left `0..splitX`): apply `2026` state, hide `2036`-only groups, render with `renderer.setScissor(0, 0, splitPx, h)`.
- Pass 2 (Right `splitX..w`): apply `2036` state, hide `2026`-only groups, render with `renderer.setScissor(splitPx, 0, w - splitPx, h)`.
- Result in Round 4: **`81` draw calls / `107k` tris** for a live, moving dual-reality 3D city.

### D. Generative Malaysian Music Engine (`src/v2/music.js`)
- Zero external audio files, strictly opt-in, `ctx.suspend()` on mute or `visibilitychange` (0% CPU idle).
- Signal chain: dry bus + procedurally generated 2.6 s warm stereo hall `ConvolverNode` reverb + dotted-8th stereo bell delay + time-of-day analog `BiquadFilterNode` + `DynamicsCompressorNode` limiter + `AnalyserNode` for CSS `scaleY` bars.
- Harmony responds live to `yearBlend`: `2026` plays introspective suspended minor voicings (`Bm9 → Gmaj7#11 → Em9 → F#7sus4`, 74 BPM); `2036` blooms on the bar into luminous D-major-9th progressions (`Dmaj9 → F#m7 → Gmaj9 → A13sus4`, 86 BPM) with Nusantara pentatonic (`D E F# A B`) saron/marimba counter-melodies.

### E. Preserved 3D Asset Library (`assets/models/` & `blender/`)
All **27 `.glb` models** in `assets/models/` (cataloged in `assets/models/CATALOG.md`) and all **17 `.blend` source files** in `blender/` — including Round 2's `round2_malaysian_world.blend` (`malaysian_shophouse_row.glb`, `malaysian_street_life.glb`, `malaysian_rain_tree.glb`), Round 3's `round3_living_details.blend` (`malaysian_living_details.glb`), and `alif_mirage_assets.blend` — are preserved intact in the repository for future high-detail scenes and spin-off projects, while Round 4's runtime stays ultra-fast (`0.90 MB` boot, `49` draw calls) via stylized low-poly instancing.
