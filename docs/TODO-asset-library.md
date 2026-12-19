# What's left: 3D asset library stream

Branch: `claude/lowpoly-lite` (main asset branch, head at time of writing `afb50df` plus this file). Skinned packs and city wiring also live on
`claude/city-raya-extras-rebased` / `claude/skinned-people` (`a48b151`, based on the city thread's `c36c6af`). `claude/blender-asset-library` (`fc57a19`) holds
the first realistic packs. `main` is untouched. No PRs are open.

## Done (all pushed)
Realistic packs, lite (decimated) set, about 100 cute models, animated sets (people, vehicles, festive, transit, weekend, dawn, school/clinic, station kit),
skinned single-mesh packs with emissive glow, meshopt and half-res variants, catalogues (`docs/ASSETS.md`, `assets/models/cute/CATALOG.md`, `docs/COMPRESSION.md`).

## Unfinished or draft
1. **Mascot (draft):** `blender/scripts/library/cute10.py` -> `assets/models/cute/mascot/cute_anim_mascot_{wave,walk,point}.glb`. Exported but never rendered or
   viewed, not skinned, not compressed, not in the catalogue. Proportions, limb pivots and clip direction are unchecked. Walk should face +Z.
2. **Glow unverified at night:** skinned packs keep emissive as extra primitives (2 to 4 draws for headlights, phone screens, embers). Only checked in a daylight render.
   The city thread should judge strength in night mode.
3. **Draw calls not re-measured** after the final skinned sets (festive, transit, weekend, misc) were wired into the city.
4. **Station mechanisms** (escalator, lift, platform screen doors) are node-animated, not skinned.
5. **Merging branches:** generators exist only on `lowpoly-lite`; the city branches carry assets but a subset of scripts. Merge or cherry-pick before relying on regeneration there.

## Known issues
- Viaduct hero shot is still loosely framed; clock tower crops in the sheet framing; banana fronds are thin; durian stall sign overlaps its awning.
- Skinned files are plain GLBs (KHR_mesh_quantization does not mix with skins), so they are bigger than the meshopt statics.
- Shop sign geometry and half-res sign textures: always load plain files for code that reads raw vertex arrays. Quantised or meshopt copies garble neon and skin baking.
- three r128 logs one harmless "Texture marked for update but image is undefined" per WebP texture.
- No KTX2 or Draco encoder was available; sign PNGs are WebP.
- Nothing from `assets/models/lite/` is wired into `src/`.

## Next steps, in order
1. Render the mascot (use `/tmp/t3` style sheet or any three.js viewer), fix proportions, then skin with `GT=<gltf-transform dir> node tools/skinpack.mjs in out` and `gltf-transform prune`.
2. Add the mascot to `CATALOG.md`, run `GT=<dir> node tools/catalogue.mjs`, and push.
3. Check night glow in the city; tune emissive factors in `tools/skinpack.mjs` if too strong or weak and re-run over every `*/skinned/` file (source is the node-animated sibling one folder up).
4. Re-measure draw calls in the city with all skinned sets, and skin or instance anything heavy.
5. Reframe the viaduct hero and fix the small nits above.
6. Optionally skin the station mechanisms and do a bigger "cute" pass on remaining realistic pieces.

## How to regenerate
Blender via `pip install bpy` (5.3.1). Generators in `blender/scripts/library/` take an output directory. Compression: `npx gltf-transform meshopt --level high`, `webp --quality 92`.
Never commit `blender/scripts/library/__pycache__`.
