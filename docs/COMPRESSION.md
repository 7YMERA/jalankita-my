# Compressed (meshopt) copies of the cute models

Every GLB under `assets/models/cute/**` has a copy in a sibling `meshopt/` folder (`gltf-transform meshopt --level high`, geometry only). Textures, node names, animation clips and materials are untouched. Load with `GLTFLoader.setMeshoptDecoder(MeshoptDecoder)` (`three/examples/jsm/libs/meshopt_decoder.module.js`). Draco is not used: the headless Blender build has no Draco encoder and the gltf-transform meshopt route is already 2 to 3 times smaller on this low-poly geometry.

Total: **11.8 MB to 4.6 MB** (61% smaller) over 84 files.

Checked: all 84 pairs rendered in three r128 at t = 0.4 s, max mean pixel difference 0.37 of 255, identical clip counts, no load errors. Sign textures: `shop/cute_shop_details.glb` keeps its 8 embedded PNGs byte for byte (410 KB of the 618 KB that remain).

| File | Plain KB | Meshopt KB | Saved | Textures | Clips |
|---|---|---|---|---|---|
| `anim/cute_anim_birds.glb` | 74 | 20 | 73% | 0 | 9 |
| `anim/cute_anim_bus_doors.glb` | 90 | 44 | 51% | 0 | 2 |
| `anim/cute_anim_cats.glb` | 45 | 28 | 38% | 0 | 6 |
| `anim/cute_anim_cyclist.glb` | 63 | 36 | 43% | 0 | 5 |
| `anim/cute_anim_flag.glb` | 91 | 21 | 77% | 0 | 6 |
| `anim/cute_anim_laundry.glb` | 151 | 33 | 78% | 0 | 9 |
| `anim/cute_anim_moto.glb` | 80 | 40 | 50% | 0 | 3 |
| `anim/cute_anim_people.glb` | 678 | 195 | 71% | 0 | 45 |
| `anim/cute_anim_people_fidget.glb` | 683 | 189 | 72% | 0 | 36 |
| `anim/cute_anim_people_idle.glb` | 684 | 191 | 72% | 0 | 36 |
| `anim/cute_anim_people_umbrella.glb` | 716 | 210 | 71% | 0 | 31 |
| `anim/cute_anim_satay_seller.glb` | 124 | 59 | 52% | 0 | 4 |
| `anim/cute_anim_walkers.glb` | 174 | 40 | 77% | 0 | 15 |
| `anim/cute_anim_wau.glb` | 57 | 27 | 51% | 0 | 1 |
| `cute_banana_plant.glb` | 18 | 13 | 26% | 0 | 0 |
| `cute_bench_bin.glb` | 31 | 16 | 49% | 0 | 0 |
| `cute_bike_lane_kit.glb` | 45 | 25 | 46% | 0 | 0 |
| `cute_bus.glb` | 71 | 36 | 49% | 0 | 0 |
| `cute_bus_stop.glb` | 48 | 24 | 51% | 0 | 0 |
| `cute_cars.glb` | 174 | 77 | 56% | 0 | 0 |
| `cute_cendol_cart.glb` | 37 | 22 | 40% | 0 | 0 |
| `cute_chinese_temple.glb` | 62 | 28 | 54% | 0 | 0 |
| `cute_clock_tower.glb` | 75 | 36 | 52% | 0 | 0 |
| `cute_coconut_palm.glb` | 32 | 19 | 39% | 0 | 0 |
| `cute_compact_hatch.glb` | 47 | 26 | 44% | 0 | 0 |
| `cute_cyclist.glb` | 42 | 27 | 35% | 0 | 0 |
| `cute_delivery_rider.glb` | 80 | 39 | 51% | 0 | 0 |
| `cute_durian_stall.glb` | 70 | 34 | 51% | 0 | 0 |
| `cute_feeder_bus.glb` | 55 | 30 | 46% | 0 | 0 |
| `cute_flag_pole.glb` | 22 | 13 | 41% | 0 | 0 |
| `cute_food_trucks.glb` | 125 | 53 | 57% | 0 | 0 |
| `cute_footbridge.glb` | 225 | 82 | 64% | 0 | 0 |
| `cute_gopuram.glb` | 114 | 50 | 56% | 0 | 0 |
| `cute_island_bus_stop.glb` | 54 | 32 | 41% | 0 | 0 |
| `cute_kampung_house.glb` | 52 | 27 | 48% | 0 | 0 |
| `cute_kopitiam.glb` | 59 | 30 | 50% | 0 | 0 |
| `cute_lamp_post.glb` | 7 | 6 | 14% | 0 | 0 |
| `cute_lantern_string.glb` | 30 | 17 | 41% | 0 | 0 |
| `cute_lrt.glb` | 110 | 49 | 55% | 0 | 0 |
| `cute_lrt_platform.glb` | 105 | 48 | 55% | 0 | 0 |
| `cute_mamak_stall.glb` | 103 | 46 | 56% | 0 | 0 |
| `cute_masjid.glb` | 97 | 42 | 56% | 0 | 0 |
| `cute_monsoon_drain.glb` | 47 | 23 | 51% | 0 | 0 |
| `cute_moto_rider.glb` | 69 | 36 | 47% | 0 | 0 |
| `cute_national_hatch.glb` | 59 | 32 | 45% | 0 | 0 |
| `cute_pasar_malam_stall.glb` | 93 | 42 | 55% | 0 | 0 |
| `cute_people.glb` | 215 | 80 | 63% | 0 | 0 |
| `cute_petrol_station.glb` | 55 | 24 | 56% | 0 | 0 |
| `cute_ppr_flats.glb` | 219 | 80 | 64% | 0 | 0 |
| `cute_rain_tree.glb` | 19 | 13 | 28% | 0 | 0 |
| `cute_raised_zebra.glb` | 27 | 14 | 46% | 0 | 0 |
| `cute_road_crossing.glb` | 28 | 13 | 53% | 0 | 0 |
| `cute_road_straight.glb` | 25 | 12 | 51% | 0 | 0 |
| `cute_saga_sedan.glb` | 59 | 32 | 45% | 0 | 0 |
| `cute_satay_cart.glb` | 80 | 35 | 55% | 0 | 0 |
| `cute_shophouse_row.glb` | 200 | 77 | 61% | 0 | 0 |
| `cute_station.glb` | 81 | 36 | 56% | 0 | 0 |
| `cute_surau.glb` | 53 | 27 | 48% | 0 | 0 |
| `cute_terrace_houses.glb` | 165 | 65 | 61% | 0 | 0 |
| `cute_tower_block.glb` | 102 | 43 | 58% | 0 | 0 |
| `cute_traffic_light.glb` | 17 | 13 | 24% | 0 | 0 |
| `cute_trishaw.glb` | 41 | 27 | 34% | 0 | 0 |
| `cute_tunnel_portal.glb` | 86 | 39 | 55% | 0 | 0 |
| `cute_wakaf.glb` | 16 | 9 | 43% | 0 | 0 |
| `cute_wau_kite.glb` | 44 | 22 | 51% | 0 | 0 |
| `festive/cute_anim_flames.glb` | 221 | 96 | 57% | 0 | 25 |
| `festive/cute_anim_lion_dance.glb` | 425 | 130 | 69% | 0 | 19 |
| `festive/cute_festive_static.glb` | 294 | 85 | 71% | 0 | 0 |
| `shop/cute_shop_details.glb` | 1150 | 619 | 46% | 8 | 0 |
| `station/cute_anim_escalator.glb` | 248 | 50 | 80% | 0 | 23 |
| `station/cute_anim_lift.glb` | 104 | 40 | 62% | 0 | 3 |
| `station/cute_anim_psd.glb` | 230 | 49 | 79% | 0 | 9 |
| `station/cute_station_static.glb` | 237 | 118 | 50% | 4 | 0 |
| `transit/cute_anim_commuter_phone.glb` | 92 | 42 | 55% | 0 | 4 |
| `transit/cute_anim_commuter_walk_phone.glb` | 89 | 41 | 54% | 0 | 4 |
| `transit/cute_anim_delivery_rider.glb` | 110 | 55 | 50% | 0 | 3 |
| `transit/cute_anim_ehail_car.glb` | 124 | 56 | 55% | 0 | 10 |
| `transit/cute_anim_feeder_bus.glb` | 92 | 50 | 46% | 0 | 6 |
| `transit/cute_anim_ticket_gantry.glb` | 64 | 30 | 53% | 0 | 5 |
| `weekend/cute_anim_bubbles.glb` | 118 | 52 | 56% | 0 | 11 |
| `weekend/cute_anim_busker.glb` | 152 | 70 | 54% | 0 | 4 |
| `weekend/cute_anim_cyclists_weekend.glb` | 179 | 65 | 64% | 0 | 15 |
| `weekend/cute_anim_joggers.glb` | 190 | 47 | 75% | 0 | 15 |
| `weekend/cute_popup_stalls.glb` | 485 | 157 | 68% | 0 | 0 |

## Round 2: library packs and WebP textures

The 15 library packs got fresh meshopt copies (`assets/models/library/meshopt/`). Every GLB with embedded PNG textures (4 library packs, `cute/shop/cute_shop_details`, `cute/station/cute_station_static`) now has its textures re-encoded as **WebP quality 92** inside the meshopt copy (`EXT_texture_webp`; three r128 `GLTFLoader` supports it and so does every current browser). KTX2/Basis was not used: no `toktx` or `basisu` encoder is available here, and WebP at q92 kept the sign type clean (mean error 0.6 to 2.3 of 255 per texture, worst pixel 69 at the glow edge; see `/mnt/project-files/kakilima-3d/sign-texture-png-vs-webp.png`). WebP is smaller on the wire but is still decoded to full RGBA on the GPU; if GPU memory is the problem on phones, the signs could be downscaled or moved to KTX2 later.

The same three.js render check (plain against compressed, 0.4 s): worst mean pixel difference 0.18 of 255 over these 17 pairs, no load errors.

| File | Textures | Plain KB | Compressed KB |
|---|---|---|---|
| `library/kl_active_travel_pack.glb` | 0 | 139 | 77 |
| `library/kl_cars_pack.glb` | 0 | 280 | 116 |
| `library/kl_fivefootway_pair.glb` | 4 | 407 | 143 |
| `library/kl_hawker_pack.glb` | 0 | 129 | 57 |
| `library/kl_island_bus_stop.glb` | 2 | 363 | 141 |
| `library/kl_lrt_train_set.glb` | 0 | 47 | 15 |
| `library/kl_motorbike_pack.glb` | 0 | 319 | 138 |
| `library/kl_mrt_train.glb` | 0 | 119 | 30 |
| `library/kl_protected_bike_lane.glb` | 2 | 190 | 77 |
| `library/kl_rain_fx.glb` | 0 | 151 | 36 |
| `library/kl_residential.glb` | 4 | 687 | 209 |
| `library/kl_skyline_towers.glb` | 0 | 74 | 30 |
| `library/kl_street_furniture.glb` | 0 | 68 | 44 |
| `library/kl_tropical_flora.glb` | 0 | 332 | 116 |
| `library/kl_viaduct_station.glb` | 0 | 230 | 56 |
| `cute/shop/cute_shop_details.glb` | 8 | 1150 | 314 |
| `cute/station/cute_station_static.glb` | 4 | 237 | 108 |

Library total: 3542 KB to 1293 KB. The two cute files with textures dropped from 1387 KB to 422 KB (this replaces their rows in the first table).


## Round 3: half-resolution sign textures (phones / lite mode)

`meshopt_half/` siblings hold the textured files with textures resized to fit 480x368 (aspect kept), WebP q90, meshopt. Same node names and clips as the full copies, so the city can swap the path in lite mode.

| File | plain | meshopt (full tex) | meshopt_half |
|---|---|---|---|
| shop/cute_shop_details | 1150 KB | 315 KB | 261 KB |
| station/cute_station_static | 237 KB | 108 KB | 97 KB |
| school/cute_school_clinic | 664 KB | 256 KB | 239 KB |
| school/cute_anim_crossing_guard | 91 KB | 45 KB | 44 KB |

The saving is modest because most sign textures were already small; the bigger win on phones is GPU memory (about 4x less per halved texture). Not checked on a real phone.

### Correction (shop sign file)
`shop/meshopt_half/` was removed. gltf-transform rewrites geometry (quantised), and the city's `neon.js` bake() reads raw vertex arrays, so signs rendered as black blobs. The city loads `shop/cute_shop_details.glb` (full) or `shop/half/cute_shop_details.glb` (lite mode: same geometry bytes, sign textures halved to 128x368 / 480x128, made by `tools/halfglb.py`). Verified in the city at `?lite=1`: signs still readable. Other `meshopt_half/` copies (station, school) are untouched and only valid for loaders that handle quantised geometry.
