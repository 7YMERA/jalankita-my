# Round 4: Total Rework — Floating Diamond Malaysia, Underground X-Ray & Original Score

*Owner feedback & live creative direction after testing Round 3 (`feat/round-3`) in the browser.*

---

## 0. The Owner's Honest Feedback

After testing the Round 3 live preview, the owner stepped back and made the decisive call to rework the site cleanly from the ground up:

1. **Great features were only accessible by the end.** Visitors should not have to scroll through 20,000+ pixels to reach Split-Wipe, Ride-Along, Proposal Layers, Decade Build, Commute Race, or the Street Designer.
2. **Replace endless scrolling with a sliding panel, proposal-layer view, or separate top tabs** (calibrated to the clean, restrained multi-tab grammar of `7ymera.github.io`).
3. **Keep the Floating Diamond view — and remove the end-to-end lights.** The tilted isometric floating-island framing is the signature look; tacky end-to-end glowing neon ribbons must go.
4. **Keep cars and buses low-poly for performance — without deleting the high-quality GLBs.** Preserve every high-poly model in `assets/models/` and `blender/` for future projects while running a crisp, light low-poly fleet at runtime.
5. **Revamp the map to look like Malaysia IRL.** Replace the abstract straight corridor with recognisable Klang Valley geography (Section 13 Shah Alam & Blue Mosque → curving Federal Highway & Klang River → Subang/PJ *kaki lima* shophouses & terracotta *rumah teres* → Old Klang Road / Mid Valley river bend → KL Sentral → KLCC, Merdeka 118, Exchange 106, Menara KL & Titiwangsa hills).
6. **Clean-slate modular architecture instead of patching a page nobody loves.** Build fresh under `src/v2/` to eliminate legacy scroll/pin/DOM bugs rather than debugging spaghetti.
7. **Replace rainy background noise with original composed music.** Compose a unique, warm generative Malaysian soundtrack (Rhodes electric piano + Nusantara pentatonic saron/marimba + upright bass modulating 2026 → 2036) that complements the page, with optional soft rain only when *Hujan* is toggled.

---

## 1. Two Live Art-Direction Directives

During the build, the owner added two sharp taste calls that defined Round 4's final identity:

- **Cute, light, joyful miniature art direction (matching `play.html` / `src/play3d.js`):**
  > *"Can we make the city like the ones in 'Design Your Own Street' — it's cuter, lighter and more fun."*
  Adopt `src/play3d.js`'s bright sunlit sky, warm cream/sandstone/terracotta/emerald/cobalt matte-satin architectural palette, chunky stylized low-poly vehicles, and lush layered rain trees — zero muddy dark concrete, zero gloomy haze.

- **Underground Dream Transit via live X-Ray (no sliced rim):**
  > *"The 'Dream Cutaway' — implement it so we can see it in action via X-Ray, not some sliced crap."*
  Keep the Floating Diamond island whole and solid. Provide a live **`[X-Ray]`** toggle (`X` key, bottom dock, KL Sentral panel, and Chapter 3 of `The Plan`) that smoothly turns the surface terrain and buildings into a crisp translucent architectural ghost while keeping the deep teal-and-brass subterranean Dream Transit tunnels, stations, glass lift shafts, and moving express trains 100% opaque and vivid straight through the city.

---

## 2. Target Architecture & Non-Negotiables

- **Zero-scroll `100svh` 4-Tab App:** `Klang Valley` (default live Floating Diamond + Collapsible Sliding Proposal Panel + Floating Quick-Action Dock) · `The Plan` (6-chapter sliding editorial deck flying the 3D world behind it) · `Build Street` (embedded live 3D 36 m Street Designer) · `Take Action` (2036 Commuter Pass + KakiLima civic report bridge).
- **Targets:** `< 110` draw calls (`< 180` in dual-pass Split-Wipe), `< 140k` triangles, `< 1.5 MB` boot transfer (`0` GLB fetches on boot), `0` deleted `.glb`s, `0` `backdrop-filter`, `0` purple/magenta/pink, `0` route numbers, `0` emoji, `0` AI model names, `>= 44 px` mobile targets, and `>= 72%` unobstructed canvas on 390 px phones.

**Selamat, bukan nasib.**
