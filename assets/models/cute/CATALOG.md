# Cute models (`assets/models/cute/`)

Hand-built chunky low-poly redesigns (bevelled boxes, big wheels and heads, saturated palette), made by `blender/scripts/library/cute.py`. 350-3,700 tris each, flat colours, +Y up, front +Z, base on y=0. `meshopt/` copies need `MeshoptDecoder`.

`cute_bus`, `cute_lrt`, `cute_cars` (Hatch_Red, Sedan_Cobalt, Taxi, MPV_Mint, 3 m apart on X), `cute_shophouse_row`, `cute_people` (5 figures, 1.4 m apart), `cute_moto_rider`, `cute_rain_tree`, `cute_coconut_palm`, `cute_station`, `cute_tower_block`, `cute_bus_stop`.

Added later: `cute_mamak_stall`, `cute_wakaf`, `cute_surau`, `cute_footbridge`, `cute_cyclist`, `cute_lamp_post`. Fixed: car cabins now boxy-bubble, shophouse roof slits, station roof clip, LRT noses.

Round 2: `cute_pasar_malam_stall`, `cute_durian_stall`, `cute_kopitiam`, `cute_delivery_rider` (green box rider), `cute_national_hatch`, `cute_monsoon_drain`, `cute_banana_plant`, `cute_bench_bin`. Cyclist wheels smaller; footbridge has lift shafts, roof ribs and red rails.

Round 3: `cute_trishaw`, `cute_chinese_temple`, `cute_gopuram`, `cute_ppr_flats`, `cute_terrace_houses`, `cute_cendol_cart`, `cute_satay_cart`, `cute_flag_pole` (Jalur Gemilang), `cute_lantern_string` (emissive), `cute_traffic_light`, `cute_road_straight` and `cute_road_crossing` (12 m tiles, road along Z, pavements at x +-7.2), `cute_petrol_station`, `cute_wau_kite`, plus `cute_lamp_post`. The showcase town used these (render in the project files, `kakilima-3d/town/`).

Round 4: `cute_masjid` (blue dome, 2 minarets), `cute_kampung_house` (stilts, pyramid roof, steps), `cute_saga_sedan`, `cute_compact_hatch`, `cute_feeder_bus` (green), `cute_clock_tower`, `cute_food_trucks` (2 trucks 4.5 m apart). Build script: `blender/scripts/library/cute3.py`.

Builder kit (12 m modules along Z, match `cute_road_straight`): `cute_bike_lane_kit` (green track, bollards, hedge planter), `cute_island_bus_stop` (blue bus lane, island + shelter, amber moto lane), `cute_raised_zebra` (12 m wide plateau), `cute_tunnel_portal` (concrete portal with cobalt band, planters, ramp walls).

Animated (`anim/`, uncompressed, 24 fps, keyframed node transforms): `cute_anim_wau` (spin + bob), `cute_anim_flag` (6 flag segments ripple), `cute_anim_bus_doors` (two doors swing open/close, 120 frames), `cute_anim_walkers` (3 walkers, leg/arm swing + head bob, 24-frame loop, walking toward +Z). Each moving part is its own clip, so play them all: `gltf.animations.forEach(c => mixer.clipAction(c).play())`. Plus static `cute_lrt_platform` (24 m island platform with canopy, screen doors, lift shaft). Scripts: `anim.py`, `anim_preview.py`.

## Animated life (`anim/`, meshopt copies in `anim/meshopt/`)
One clip per moving node; play all with `gltf.animations.forEach(c => mixer.clipAction(c).play())`. Verified in three r128 + MeshoptDecoder.
- `cute_anim_cyclist` pedalling, wheels spin, body bobs (2 s loop)
- `cute_anim_moto` spinning wheels and bob (2 s loop)
- `cute_anim_satay_seller` fanning arm, rising smoke puffs (2 s loop)
- `cute_anim_cats` ginger and grey cat, breathing, head tilt, tail swish (2 s loop)
- `cute_anim_birds` three birds circling with flapping wings (4 s loop)
- `cute_anim_people` eight walking characters in one file, each a top-level root (school boy and tudung school girl, baju kurung girl, office man and woman, uncle with cane, tudung mum with pram, wheelchair user); 1 s loop walking toward +Z, wheels roll. Clips are per node, so split by root as `src/builder/animatedLife.js` does.

## Skinned people (`anim/skinned/`)
`cute_anim_people`, `_idle`, `_fidget`, `_umbrella`: same 8 root names (Cute_Kurung_Girl, Cute_Mum_Pram, Cute_Office_Man, Cute_Office_Woman, Cute_School_Boy, Cute_School_Girl, Cute_Uncle_Cane, Cute_Wheelchair) and the same clip names as the originals, but each root is ONE skinned mesh (vertex colours, shared material `Cute_Skinned`, 7-13 joints) = 1 draw call. Roots sit at the origin. Not quantised or meshopt-compressed (skins and KHR_mesh_quantization do not mix); about 1.1 MB each. Load with GLTFLoader and clone with SkeletonUtils.clone (r128: `import { SkeletonUtils }`). Made by `tools/skinpack.mjs`.
## Night and interior details (`shop/cute_shop_details.glb`, 1.1 MB, embedded emissive sign textures)
Top-level roots, all front-facing +Z: `Cute_Sign_Jawi` (Kedai Kopi), `Cute_Sign_Chinese` (茶餐室), `Cute_Sign_Tamil` (உணவகம் Restoran), `Cute_Sign_Mamak`, `Cute_Sign_Sundry` (杂货店) are 0.8 x 2.3 m blade signs with a wall bracket; `Cute_Fascia_NasiLemak`, `_Biriyani`, `_Restoran` are 3 x 0.8 m fascia boards; `Cute_Interior_Kopitiam`, `_Sundry`, `_Tailor` are open-front 3 x 3 x 2.4 m lit interiors; `Cute_Upper_Window_A`, `_B`, `_Dark` are lit and unlit upper-floor windows with shutters. Sign materials carry a base-colour and emissive texture, so keep them out of `cuteKit.js`'s `map = null` strip.
- `anim/cute_anim_laundry` two bamboo laundry poles (shirts; sarongs and towels) with garments swaying, 4 s loop.
- `anim/cute_anim_people_idle` / `_umbrella` / `_fidget`: same eight roots, node names and clip naming as `cute_anim_people` (drop-in swap, split by root the same way). 2 s loops (48 frames at 24 fps). Idle: breathing, weight shift, slow look-around. Umbrella: arm raised holding a coloured umbrella (canopy sways), foot tap, for rain huddles. Fidget: hopping, swinging arms, twisting torso, for kids and waiting crowds. Pram and wheelchair roots stay put in all three.

## Weekend set (`weekend/`, for the car-free Sunday boulevard)
Animated roots ride or run in place facing +Z; the scene moves them along their loop.
- `cute_anim_cyclists_weekend` red, blue and kid riders (3 roots, 2 s pedal loop, wheels spin)
- `cute_anim_joggers` three joggers with bent-arm stride (3 roots, 1 s loop)
- `cute_anim_busker` seated busker strumming, foot tapping, open coin case (4 s loop)
- `cute_anim_bubbles` bubble seller with a wand and drifting, popping bubbles (4 s loop)
- `cute_popup_stalls` static: `Cute_Popup_Fruit`, `_Kopi`, `_Craft`, `_Balloon` 3 x 3 m canopies plus a 12 m `Cute_Bunting` line

## Festive-night set (`festive/`)
- `cute_festive_static` static: `Cute_Kolam_A`, `Cute_Kolam_B` (2 m floor rangoli) and `Cute_Ketupat_String` (6 m hanging ketupat)
- `cute_anim_flames` flickering flames, 2 s loop: `Cute_Pelita_Row` (12 lamps, 6 m, Raya), `Cute_Diya_Cluster` and `Cute_Diya_Row` (Deepavali). Flames are emissive, so they bloom at night.
- `cute_anim_lion_dance` 4 s loop: `Cute_Lion_Red`, `Cute_Lion_Gold` (head bob, jaw, tail and legs of the two dancers) and `Cute_Lion_Drummer` striking a big drum.
The busker's guitar in `weekend/cute_anim_busker` was rebuilt (body, hole, neck, headstock).

## Transit-life set (`transit/`, all animated, one root each)
- `cute_anim_feeder_bus` green MRT feeder bus: front door opens and closes, four indicators blink (5 s loop)
- `cute_anim_ehail_car` plain white sedan with a green roof lamp: pulls over from 9 m back, brakes, hazards blink, rear door opens and shuts (6 s loop; `Cute_Ehail_Drive` node carries the movement, `Cute_Ehail_Car` root stays put)
- `cute_anim_delivery_rider` motorbike with a plain teal food box and phone holder, wheels spin (2 s loop). No real brand colours or marks.
- `cute_anim_ticket_gantry` gantry: card taps the reader, light red to green, flaps open and close (4 s loop)
- `cute_anim_commuter_phone` standing commuter scrolling a phone (2 s loop); `cute_anim_commuter_walk_phone` walks with the phone raised (1 s loop)

## Station-interior kit (`station/`)
- `cute_anim_psd` 12 m platform screen door module: three door pairs slide open, lamps red to green (6 s loop)
- `cute_anim_escalator` 10 m incline escalator (5 m rise at 30 degrees, rises toward +Z, origin at the foot): 21 step nodes march up in a seamless 2 s loop, steps shrink out of sight under the comb plates
- `cute_anim_lift` glass lift with sliding doors and a status lamp (4 s loop)
- `cute_station_static` `Cute_Bench_Timber`, `Cute_Bench_Steel`, `Cute_Wayfinding_Pillar` (textured two-sided panels), `Cute_Kiosk` (lit hatch, awning, sign)
`transit/cute_anim_ehail_car` now has four separate wheels that roll while it drives in.

## School and clinic (`school/`)
- `cute_school_clinic.glb`: roots `Cute_Clinic_Front` (ramp with rails, KLINIK board, green-cross sign), `Cute_School_Canteen` (stalls, tables, menu board), `Cute_Pharmacy_Fascia`, `Cute_Pharmacy_Blade`.
- `cute_anim_crossing_guard.glb`: hi-vis guard raising and lowering a stop sign (plain red octagon, no lettering: text quads clipped), 4 s loop, 5 clips.
- `meshopt/` full-texture copies; `meshopt_half/` half-resolution textures for phones.

## Everyday (`everyday/`)
- `cute_bus_interchange.glb`: root `Cute_Bus_Interchange`, 20 m island platform with canopy, benches, tactile strip, back glass, route board and a 1:12 ramp with rails at the +X end.
- `cute_wakaf_masjid.glb`: root `Cute_Wakaf_Masjid`, raised wakaf with green roof, prayer mat, shoe rack and water urn.
- `cute_anim_stroller_walkers.glb`: two tudung mums with single and double strollers, 24-frame walk loop toward +Z, wheels spin.
- `cute_anim_scooter_student.glb`: school boy on a kick scooter (deck and wheels spin, body idles), 48-frame loop.

## Raya extras (`festive/cute_raya_extras.glb`)
Roots `Cute_Kuih_Raya_Stall` (green canopy, six kuih trays, hanging ketupat, sign), `Cute_Lemang_Stand` (bamboo logs on an ember bed), `Cute_Raya_Arch` (7 m gateway with lights, ketupat and SELAMAT HARI RAYA board). Generator `cute6.py`.

## CNY and Deepavali extras (`festive/`)
- `cute_cny_extras.glb`: `Cute_Mandarin_Stall`, `Cute_CNY_Arch` (red/gold, lanterns, GONG XI FA CAI), `Cute_Angpao_Tree`.
- `cute_deepavali_extras.glb`: `Cute_Sweets_Stall` (murukku and ladoo), `Cute_Deepavali_Arch` (gold, HAPPY DEEPAVALI), `Cute_Rangoli_Stand`.
Generator `cute7.py`.

## Weekday morning (`morning/`)
- `cute_morning_static.glb`: `Cute_School_Bus` (yellow, BAS SEKOLAH, stop arm).
- `cute_anim_roti_man.glb`: roti and newspaper man on a motorbike (wheels spin, bob), 2 s loop.
- `cute_anim_poncho_rider.glb`: rider in a yellow rain poncho (flap flutters), 2 s loop.
- `cute_anim_kopi_shutter.glb`: kopitiam whose shutter rolls up, holds and rolls down, 6 s loop.
Generator `cute8.py`.

## Dawn (`dawn/`)
- `cute_anim_taichi.glb`: three practitioners (Cute_TaiChi_A/B/C), 4 s loop... 96 frames at 24 fps: slow double arm sweeps and weight shifts, phase-shifted so they are not in unison.
- `cute_anim_sweeper.glb`: `Cute_Sweeper` with a lidi (coconut-rib) broom, 72-frame loop, broom sweeps side to side twice while the torso twists.
Generator `cute9.py`. `dawn/` roots are node-animated; `dawn/skinned/` has the one-draw-call skinned versions (same root and clip names). Sweeper grip fixed (hands on the handle).

## Skinned weekend (`weekend/skinned/`)
`cute_anim_cyclists_weekend` (Cute_Cyclist_Red/Blue/Kid) and `cute_anim_joggers` (Cute_Jogger_A/B/C): one skinned mesh per root, same root and clip names as the originals (15 clips each). Made with `tools/skinpack.mjs`; not compressed. Dawn fix: tai chi and sweeper previously double-keyed the mesh children (names `Parent__Material`); regenerated and re-skinned.

## Skinned festival, transit and misc (`*/skinned/`)

Single skinned mesh per root (1 draw call each), same root and clip names as the node-animated originals. Plain, uncompressed GLBs: clone with `SkeletonUtils.clone`. Emissive glows (headlights, phone screens, embers) are kept: emissive faces become extra primitives on the same skinned mesh with a shared emissive material (2 to 4 draws for the roots that have glow).

- `festive/skinned/cute_anim_lion_dance.glb`: drummer and two lions (19 clips).
- `transit/skinned/`: commuter_phone, commuter_walk_phone, delivery_rider, ehail_car, feeder_bus.
- `weekend/skinned/`: busker, bubbles.
- `anim/skinned/`: cyclist, moto, satay_seller, cats, walkers.
