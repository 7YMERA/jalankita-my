# KakiLima 3D asset catalogue

Generated from the GLB files on `claude/lowpoly-lite`. Contact sheets: `/mnt/project-files/kakilima-3d/library-contact-sheet-1…4-*.jpg` (project files). Every pack has a meshopt copy under `meshopt/` (needs `MeshoptDecoder`; the cute static folders have them, the `anim`, `weekend`, `festive`, `transit`, `station`, `shop` folders ship plain GLBs). `assets/models/lite/` holds 40 decimated copies of the library packs, same names and pivots.

## Conventions
- glTF space: +Y up, front faces +Z, base at y = 0. Palette: cobalt `#1F66D1`/`#0047AB`, signal red `#E8333F`/`#D92332`, emerald `#13935F`, sandstone `#E5D7BC`, golden `#FFB259`. No purple, magenta or pink; no real brands.
- Animated files use one clip per moving node (play them all: `gltf.animations.forEach(c => mixer.clipAction(c).play())`). Characters and sets with several roots: clone each root with its own clips (match by node name prefix) as `src/builder/animatedLife.js` does.
- Batch-friendly route (used in Street Studio): bake each figure to one skinned geometry with vertex colours, so one actor costs one draw call. Static pieces instance well.
- Sign materials in `cute/shop/cute_shop_details.glb` carry embedded emissive textures; do not strip their `map`.
- Generators: `blender/scripts/library/*.py` (headless Blender via `pip install bpy`).


## Library packs (realistic, `assets/models/library`)

| File | Roots | Animation | Size | Suggested use |
|---|---|---|---|---|
| `library/kl_active_travel_pack.glb` | KL_Bikeshare_Dock, KL_Cargo_Bike, KL_Kick_Scooter | static | 140 KB | Cargo bike, scooter, bikeshare |
| `library/kl_cars_pack.glb` | KL_Hatch_Cobalt, KL_Hatch_Red, KL_MPV_Sand, KL_Pickup_Emerald, KL_Sedan_Taxi, KL_Sedan_White | static | 281 KB | Realistic cars for traffic |
| `library/kl_fivefootway_pair.glb` | KL_FiveFootWay_After, KL_FiveFootWay_Before | static | 407 KB | Before and after of a covered five-foot way |
| `library/kl_hawker_pack.glb` | KL_Cendol_Cart, KL_Kopitiam_Corner, KL_Plastic_Stool_Set, KL_Satay_Grill | static | 130 KB | Hawker stalls and mamak furniture |
| `library/kl_island_bus_stop.glb` | KL_Island_Bus_Stop | static | 364 KB | Bus island with shelter, between bus and moto lanes |
| `library/kl_lrt_train_set.glb` | KL_LRT_Kelana | static | 47 KB | LRT set pieces for the line and depot |
| `library/kl_motorbike_pack.glb` | KL_Delivery_Rider, KL_Moto_Family, KL_Motorbike_Row | static | 319 KB | Motorbikes and delivery riders |
| `library/kl_mrt_train.glb` | KL_MRT_Train | static | 119 KB | Realistic MRT train for viaduct and station scenes |
| `library/kl_protected_bike_lane.glb` | KL_Protected_Bike_Lane | static | 190 KB | Protected track module, tile along the street |
| `library/kl_rain_fx.glb` | KL_Puddle_Splashes, KL_Rain_Volume, KL_Roof_Drips, KL_Umbrellas | static | 151 KB | Rain volume for weather scenes |
| `library/kl_residential.glb` | KL_Flat_Block_PPR, KL_Rumah_Teres_Row | static | 687 KB | PPR flats, terrace rows, kampung houses |
| `library/kl_skyline_towers.glb` | KL_Skyline_Towers | static | 75 KB | Skyline towers for the distance |
| `library/kl_street_furniture.glb` | KL_Street_Furniture | static | 68 KB | Benches, bins, lamps, bollards, signs |
| `library/kl_tropical_flora.glb` | KL_Angsana_Tree, KL_Bamboo_Clump, KL_Coconut_Palm, KL_Frangipani, KL_Hibiscus_Hedge, KL_Pot_Plants (+1 more) | static | 333 KB | Palms, rain tree, hedges |
| `library/kl_viaduct_station.glb` | KL_Viaduct_Station | static | 230 KB | Elevated station with concourse, the city boulevard median |

## Cute static (`assets/models/cute`)

| File | Roots | Animation | Size | Suggested use |
|---|---|---|---|---|
| `cute/cute_banana_plant.glb` | Cute_Banana_Plant | static | 18 KB | Street, district or landmark filler |
| `cute/cute_bench_bin.glb` | Cute_Bench_And_Bin | static | 31 KB | Street, district or landmark filler |
| `cute/cute_bike_lane_kit.glb` | Cute_Bike_Lane_Kit | static | 45 KB | 12 m cute bike lane module |
| `cute/cute_bus.glb` | Cute_Bus | static | 71 KB | Main city bus |
| `cute/cute_bus_stop.glb` | Cute_Bus_Stop | static | 48 KB | Street, district or landmark filler |
| `cute/cute_cars.glb` | Cute_Hatch_Red, Cute_MPV_Mint, Cute_Sedan_Cobalt, Cute_Taxi | static | 174 KB | Four cars (variants), traffic filler |
| `cute/cute_cendol_cart.glb` | Cute_Cendol_Cart | static | 37 KB | Street, district or landmark filler |
| `cute/cute_chinese_temple.glb` | Cute_Chinese_Temple | static | 62 KB | Street, district or landmark filler |
| `cute/cute_clock_tower.glb` | Cute_Clock_Tower | static | 75 KB | Street, district or landmark filler |
| `cute/cute_coconut_palm.glb` | Cute_Coconut_Palm | static | 32 KB | Street, district or landmark filler |
| `cute/cute_compact_hatch.glb` | Cute_Compact_Hatch | static | 47 KB | Street, district or landmark filler |
| `cute/cute_cyclist.glb` | Cute_Cyclist | static | 42 KB | Street, district or landmark filler |
| `cute/cute_delivery_rider.glb` | Cute_Delivery_Rider | static | 80 KB | Street, district or landmark filler |
| `cute/cute_durian_stall.glb` | Cute_Durian_Stall | static | 70 KB | Street, district or landmark filler |
| `cute/cute_feeder_bus.glb` | Cute_Feeder_Bus | static | 55 KB | Street, district or landmark filler |
| `cute/cute_flag_pole.glb` | Cute_Flag_Pole | static | 22 KB | Street, district or landmark filler |
| `cute/cute_food_trucks.glb` | Cute_Foodtruck_Mint, Cute_Foodtruck_Red | static | 125 KB | Street, district or landmark filler |
| `cute/cute_footbridge.glb` | Cute_Footbridge | static | 225 KB | Street, district or landmark filler |
| `cute/cute_gopuram.glb` | Cute_Gopuram | static | 114 KB | Street, district or landmark filler |
| `cute/cute_island_bus_stop.glb` | Cute_Island_Bus_Stop | static | 54 KB | Cute bus island module |
| `cute/cute_kampung_house.glb` | Cute_Kampung_House | static | 52 KB | Street, district or landmark filler |
| `cute/cute_kopitiam.glb` | Cute_Kopitiam | static | 59 KB | Street, district or landmark filler |
| `cute/cute_lamp_post.glb` | Cute_Lamp_Post | static | 7 KB | Street, district or landmark filler |
| `cute/cute_lantern_string.glb` | Cute_Lantern_String | static | 30 KB | Street, district or landmark filler |
| `cute/cute_lrt.glb` | Cute_LRT | static | 110 KB | LRT train |
| `cute/cute_lrt_platform.glb` | Cute_LRT_Platform | static | 105 KB | Street, district or landmark filler |
| `cute/cute_mamak_stall.glb` | Cute_Mamak_Stall | static | 103 KB | Mamak stall at the kaki lima |
| `cute/cute_masjid.glb` | Cute_Masjid | static | 97 KB | Street, district or landmark filler |
| `cute/cute_monsoon_drain.glb` | Cute_Monsoon_Drain | static | 47 KB | Street, district or landmark filler |
| `cute/cute_moto_rider.glb` | Cute_Moto_Rider | static | 69 KB | Street, district or landmark filler |
| `cute/cute_national_hatch.glb` | Cute_National_Hatch | static | 59 KB | Street, district or landmark filler |
| `cute/cute_pasar_malam_stall.glb` | Cute_Pasar_Malam_Stall | static | 93 KB | Street, district or landmark filler |
| `cute/cute_people.glb` | Cute_Auntie, Cute_Boy, Cute_Girl_Hijab, Cute_Kid, Cute_Worker | static | 215 KB | Static five-person cast, queues and background |
| `cute/cute_petrol_station.glb` | Cute_Petrol_Station | static | 55 KB | Street, district or landmark filler |
| `cute/cute_ppr_flats.glb` | Cute_PPR_Flats | static | 219 KB | Street, district or landmark filler |
| `cute/cute_rain_tree.glb` | Cute_Rain_Tree | static | 19 KB | Street, district or landmark filler |
| `cute/cute_raised_zebra.glb` | Cute_Raised_Zebra | static | 27 KB | Raised zebra crossing |
| `cute/cute_road_crossing.glb` | Cute_Road_Crossing | static | 28 KB | Street, district or landmark filler |
| `cute/cute_road_straight.glb` | Cute_Road_Straight | static | 25 KB | Street, district or landmark filler |
| `cute/cute_saga_sedan.glb` | Cute_Saga_Sedan | static | 59 KB | Street, district or landmark filler |
| `cute/cute_satay_cart.glb` | Cute_Satay_Cart | static | 80 KB | Street, district or landmark filler |
| `cute/cute_shophouse_row.glb` | Cute_Shophouse_Row | static | 200 KB | 12.4 m shophouse row with arcade, the street wall of the city and builder |
| `cute/cute_station.glb` | Cute_Station | static | 81 KB | Viaduct station building |
| `cute/cute_surau.glb` | Cute_Surau | static | 53 KB | Street, district or landmark filler |
| `cute/cute_terrace_houses.glb` | Cute_Terrace_Houses | static | 165 KB | Street, district or landmark filler |
| `cute/cute_tower_block.glb` | Cute_Tower_Block | static | 102 KB | Mid-rise towers |
| `cute/cute_traffic_light.glb` | Cute_Traffic_Light | static | 17 KB | Street, district or landmark filler |
| `cute/cute_trishaw.glb` | Cute_Trishaw | static | 41 KB | Street, district or landmark filler |
| `cute/cute_tunnel_portal.glb` | Cute_Tunnel_Portal | static | 86 KB | Motorbike tunnel portal |
| `cute/cute_wakaf.glb` | Cute_Wakaf | static | 16 KB | Street, district or landmark filler |
| `cute/cute_wau_kite.glb` | Cute_Wau_Kite | static | 44 KB | Street, district or landmark filler |

## Cute animated, weekend, festive, transit, station, shop

| File | Roots | Animation | Size | Suggested use |
|---|---|---|---|---|
| `cute/anim/cute_anim_birds.glb` | Cute_Birds | 9 clips, 4.04 s | 74 KB | Three birds circling; sky |
| `cute/anim/cute_anim_bus_doors.glb` | Cute_Bus_Doors | 2 clips, 5 s | 90 KB | Bus at an island stop; doors open and close |
| `cute/anim/cute_anim_cats.glb` | Cute_Cat_Ginger, Cute_Cat_Grey | 6 clips, 2.04 s | 45 KB | Two cats; street corners |
| `cute/anim/cute_anim_cyclist.glb` | Cute_Cyclist_Pedal | 5 clips, 2.04 s | 63 KB | Single pedalling cyclist on bike tracks |
| `cute/anim/cute_anim_flag.glb` | Cute_Flag_Wave | 6 clips, 2.04 s | 91 KB | Flag poles along boulevards; waves |
| `cute/anim/cute_anim_laundry.glb` | Cute_Laundry_Sarongs, Cute_Laundry_Shirts | 9 clips, 4.04 s | 151 KB | Laundry poles for shophouse upper floors |
| `cute/anim/cute_anim_moto.glb` | Cute_Moto_Spin | 3 clips, 2.04 s | 80 KB | Motorbike with spinning wheels |
| `cute/anim/cute_anim_people.glb` | Cute_Kurung_Girl, Cute_Mum_Pram, Cute_Office_Man, Cute_Office_Woman, Cute_School_Boy, Cute_School_Girl (+2 more) | 45 clips, 1.04 s | 678 KB | Eight-character walking cast (school boy and girl, kurung girl, office man and woman, uncle with cane, mum with pram, wheelchair user) |
| `cute/anim/cute_anim_people_fidget.glb` | Cute_Kurung_Girl, Cute_Mum_Pram, Cute_Office_Man, Cute_Office_Woman, Cute_School_Boy, Cute_School_Girl (+2 more) | 36 clips, 2.04 s | 683 KB | Same cast hopping and swinging: school-out, kids |
| `cute/anim/cute_anim_people_idle.glb` | Cute_Kurung_Girl, Cute_Mum_Pram, Cute_Office_Man, Cute_Office_Woman, Cute_School_Boy, Cute_School_Girl (+2 more) | 36 clips, 2.04 s | 684 KB | Same cast standing: crowds, queues, waiting |
| `cute/anim/cute_anim_people_umbrella.glb` | Cute_Kurung_Girl, Cute_Mum_Pram, Cute_Office_Man, Cute_Office_Woman, Cute_School_Boy, Cute_School_Girl (+2 more) | 31 clips, 2.04 s | 716 KB | Same cast waiting with umbrellas: rain huddles |
| `cute/anim/cute_anim_satay_seller.glb` | Cute_Satay_Seller | 4 clips, 2.04 s | 124 KB | Satay seller fanning the grill with smoke |
| `cute/anim/cute_anim_walkers.glb` | Cute_Walker_Auntie, Cute_Walker_Boy, Cute_Walker_Girl | 15 clips, 1.04 s | 174 KB | Basic walkers on the kaki lima; 3 roots, one clip per node |
| `cute/anim/cute_anim_wau.glb` | Cute_Wau_Spin | 1 clips, 4.04 s | 57 KB | Kite above kampung and parks; spin and bob |
| `cute/festive/cute_anim_flames.glb` | Cute_Diya_Cluster, Cute_Diya_Row, Cute_Pelita_Row | 25 clips, 2.04 s | 221 KB | Pelita row and diya flames; use at night with bloom |
| `cute/festive/cute_anim_lion_dance.glb` | Cute_Lion_Drummer, Cute_Lion_Gold, Cute_Lion_Red | 19 clips, 4.04 s | 425 KB | CNY lion dance pair and drummer |
| `cute/festive/cute_festive_static.glb` | Cute_Ketupat_String, Cute_Kolam_A, Cute_Kolam_B | static | 294 KB | Kolam, ketupat string (festive modes) |
| `cute/shop/cute_shop_details.glb` | Cute_Fascia_Biriyani, Cute_Fascia_NasiLemak, Cute_Fascia_Restoran, Cute_Interior_Kopitiam, Cute_Interior_Sundry, Cute_Interior_Tailor (+8 more) | static | 1150 KB | Neon blade signs and fascia boards (Jawi, Chinese, Tamil, Latin), lit shop interiors, upper windows |
| `cute/station/cute_anim_escalator.glb` | Cute_Escalator | 23 clips, 2.04 s | 248 KB | Moving escalator, rises toward +Z |
| `cute/station/cute_anim_lift.glb` | Cute_Lift | 3 clips, 4.04 s | 104 KB | Glass lift with sliding doors |
| `cute/station/cute_anim_psd.glb` | Cute_PSD | 9 clips, 6.04 s | 230 KB | Platform screen doors, open with the train |
| `cute/station/cute_station_static.glb` | Cute_Bench_Steel, Cute_Bench_Timber, Cute_Kiosk, Cute_Wayfinding_Pillar | static | 237 KB | Benches, wayfinding pillar, kiosk |
| `cute/transit/cute_anim_commuter_phone.glb` | Cute_Commuter_Phone | 4 clips, 2.04 s | 92 KB | Commuter scrolling a phone |
| `cute/transit/cute_anim_commuter_walk_phone.glb` | Cute_Commuter_WalkPhone | 4 clips, 1.04 s | 89 KB | Commuter walking with a phone |
| `cute/transit/cute_anim_delivery_rider.glb` | Cute_Delivery_Rider | 3 clips, 2.04 s | 110 KB | Delivery rider, plain teal box, no branding |
| `cute/transit/cute_anim_ehail_car.glb` | Cute_Ehail_Car | 10 clips, 6.04 s | 124 KB | Ride-hail car pulling over (drive-in is on the Cute_Ehail_Drive node) |
| `cute/transit/cute_anim_feeder_bus.glb` | Cute_Feeder_Bus_Doors | 6 clips, 5.04 s | 92 KB | Feeder bus with opening door and indicators |
| `cute/transit/cute_anim_ticket_gantry.glb` | Cute_Ticket_Gantry | 5 clips, 4.04 s | 64 KB | Station ticket gantry with tap animation |
| `cute/weekend/cute_anim_bubbles.glb` | Cute_Bubble_Seller | 11 clips, 4.04 s | 118 KB | Bubble seller; parks and weekend |
| `cute/weekend/cute_anim_busker.glb` | Cute_Busker | 4 clips, 4.04 s | 152 KB | Seated busker with coin case |
| `cute/weekend/cute_anim_cyclists_weekend.glb` | Cute_Cyclist_Blue, Cute_Cyclist_Kid, Cute_Cyclist_Red | 15 clips, 2.04 s | 179 KB | Car-free Sunday cyclists, three riders |
| `cute/weekend/cute_anim_joggers.glb` | Cute_Jogger_A, Cute_Jogger_B, Cute_Jogger_C | 15 clips, 1.04 s | 190 KB | Joggers on promenades and Sunday boulevard |
| `cute/weekend/cute_popup_stalls.glb` | Cute_Bunting, Cute_Popup_Balloon, Cute_Popup_Craft, Cute_Popup_Fruit, Cute_Popup_Kopi | static | 485 KB | Pop-up canopy stalls and bunting |
# Asset catalogue

Generated by `tools/catalogue.mjs` (161 GLBs). Each folder may hold `meshopt/` (compressed copies), `meshopt_half/` or `half/` (half-resolution textures, phones). Conventions: glTF Y-up, front faces +Z, base at y=0. Skinned files (`skinned/`) are NOT compressed. See docs/COMPRESSION.md for the copy rules and the notes on which loaders can read which.

## assets/models

| file | roots | clips | loop s | tris | KB |
|---|---|---|---|---|---|
| green_viaduct_module.glb | Viaduct_Asphalt, Viaduct_BearingPad_+2.9_+1.22, Viaduct_BearingPad_+2.9_-1.22, Viaduct_BearingPad_-2.9_+1.22, Viaduct_BearingPad_-2.9_-1.22, Viaduct_BearingPlate_+2.9_+1.22, Viaduct_BearingPlate_+2.9_-1.22, Viaduct_BearingPlate_-2.9_+1.22, Viaduct_BearingPlate_-2.9_-1.22, Viaduct_BoxGirder_Deck, Viaduct_Crown_Front_0, Viaduct_Crown_Front_1, Viaduct_Crown_Front_2, Viaduct_Crown_Front_3, Viaduct_Crown_Front_4, Viaduct_Crown_Front_5, Viaduct_Crown_Front_6, Viaduct_Crown_Front_7, Viaduct_Crown_Front_8, Viaduct_Crown_Rear_0, Viaduct_Crown_Rear_1, Viaduct_Crown_Rear_2, Viaduct_Crown_Rear_3, Viaduct_Crown_Rear_4, Viaduct_Crown_Rear_5, Viaduct_Crown_Rear_6, Viaduct_Crown_Rear_7, Viaduct_Crown_Rear_8, Viaduct_CrownBloom_Front_0, Viaduct_CrownBloom_Front_1, Viaduct_CrownBloom_Front_2, Viaduct_CrownBloom_Front_3, Viaduct_CrownBloom_Front_4, Viaduct_CrownBloom_Front_5, Viaduct_CrownBloom_Front_6, Viaduct_CrownBloom_Front_7, Viaduct_CrownBloom_Front_8, Viaduct_CrownBloom_Rear_0, Viaduct_CrownBloom_Rear_1, Viaduct_CrownBloom_Rear_2, Viaduct_CrownBloom_Rear_3, Viaduct_CrownBloom_Rear_4, Viaduct_CrownBloom_Rear_5, Viaduct_CrownBloom_Rear_6, Viaduct_CrownBloom_Rear_7, Viaduct_CrownBloom_Rear_8, Viaduct_Footing_+2.9, Viaduct_Footing_-2.9, Viaduct_Hammerhead_+2.9, Viaduct_Hammerhead_-2.9, Viaduct_Parapet_Front, Viaduct_Parapet_Rear, Viaduct_Pier_+2.9, Viaduct_Pier_-2.9, Viaduct_PierWrap_+2.9_PierBloom_1, Viaduct_PierWrap_+2.9_PierBloom_3, Viaduct_PierWrap_+2.9_PierBloom_5, Viaduct_PierWrap_+2.9_PierLeaf_0, Viaduct_PierWrap_+2.9_PierLeaf_1, Viaduct_PierWrap_+2.9_PierLeaf_2, Viaduct_PierWrap_+2.9_PierLeaf_3, Viaduct_PierWrap_+2.9_PierLeaf_4, Viaduct_PierWrap_+2.9_PierLeaf_5, Viaduct_PierWrap_-2.9_PierBloom_1, Viaduct_PierWrap_-2.9_PierBloom_3, Viaduct_PierWrap_-2.9_PierBloom_5, Viaduct_PierWrap_-2.9_PierLeaf_0, Viaduct_PierWrap_-2.9_PierLeaf_1, Viaduct_PierWrap_-2.9_PierLeaf_2, Viaduct_PierWrap_-2.9_PierLeaf_3, Viaduct_PierWrap_-2.9_PierLeaf_4, Viaduct_PierWrap_-2.9_PierLeaf_5, Viaduct_PlanterTrough_Front, Viaduct_PlanterTrough_Rear, Viaduct_Vine_Front_0_Bloom_0, Viaduct_Vine_Front_0_Bloom_1, Viaduct_Vine_Front_0_Bloom_2, Viaduct_Vine_Front_0_Bloom_3, Viaduct_Vine_Front_0_Bloom_4, Viaduct_Vine_Front_0_Leaf_0, Viaduct_Vine_Front_0_Leaf_1, Viaduct_Vine_Front_0_Leaf_2, Viaduct_Vine_Front_0_Leaf_3, Viaduct_Vine_Front_0_Leaf_4, Viaduct_Vine_Front_0_Leaf_5, Viaduct_Vine_Front_0_Leaf_6, Viaduct_Vine_Front_0_Stem, Viaduct_Vine_Front_1_Bloom_0, Viaduct_Vine_Front_1_Bloom_1, Viaduct_Vine_Front_1_Bloom_2, Viaduct_Vine_Front_1_Bloom_3, Viaduct_Vine_Front_1_Bloom_4, Viaduct_Vine_Front_1_Leaf_0, Viaduct_Vine_Front_1_Leaf_1, Viaduct_Vine_Front_1_Leaf_2, Viaduct_Vine_Front_1_Leaf_3, Viaduct_Vine_Front_1_Leaf_4, Viaduct_Vine_Front_1_Leaf_5, Viaduct_Vine_Front_1_Leaf_6, Viaduct_Vine_Front_1_Stem, Viaduct_Vine_Front_2_Bloom_0, Viaduct_Vine_Front_2_Bloom_1, Viaduct_Vine_Front_2_Bloom_2, Viaduct_Vine_Front_2_Bloom_3, Viaduct_Vine_Front_2_Bloom_4, Viaduct_Vine_Front_2_Leaf_0, Viaduct_Vine_Front_2_Leaf_1, Viaduct_Vine_Front_2_Leaf_2, Viaduct_Vine_Front_2_Leaf_3, Viaduct_Vine_Front_2_Leaf_4, Viaduct_Vine_Front_2_Leaf_5, Viaduct_Vine_Front_2_Leaf_6, Viaduct_Vine_Front_2_Stem, Viaduct_Vine_Front_3_Bloom_0, Viaduct_Vine_Front_3_Bloom_1, Viaduct_Vine_Front_3_Bloom_2, Viaduct_Vine_Front_3_Bloom_3, Viaduct_Vine_Front_3_Bloom_4, Viaduct_Vine_Front_3_Leaf_0, Viaduct_Vine_Front_3_Leaf_1, Viaduct_Vine_Front_3_Leaf_2, Viaduct_Vine_Front_3_Leaf_3, Viaduct_Vine_Front_3_Leaf_4, Viaduct_Vine_Front_3_Leaf_5, Viaduct_Vine_Front_3_Leaf_6, Viaduct_Vine_Front_3_Stem, Viaduct_Vine_Front_4_Bloom_0, Viaduct_Vine_Front_4_Bloom_1, Viaduct_Vine_Front_4_Bloom_2, Viaduct_Vine_Front_4_Bloom_3, Viaduct_Vine_Front_4_Bloom_4, Viaduct_Vine_Front_4_Leaf_0, Viaduct_Vine_Front_4_Leaf_1, Viaduct_Vine_Front_4_Leaf_2, Viaduct_Vine_Front_4_Leaf_3, Viaduct_Vine_Front_4_Leaf_4, Viaduct_Vine_Front_4_Leaf_5, Viaduct_Vine_Front_4_Leaf_6, Viaduct_Vine_Front_4_Stem, Viaduct_Vine_Front_5_Bloom_0, Viaduct_Vine_Front_5_Bloom_1, Viaduct_Vine_Front_5_Bloom_2, Viaduct_Vine_Front_5_Bloom_3, Viaduct_Vine_Front_5_Bloom_4, Viaduct_Vine_Front_5_Leaf_0, Viaduct_Vine_Front_5_Leaf_1, Viaduct_Vine_Front_5_Leaf_2, Viaduct_Vine_Front_5_Leaf_3, Viaduct_Vine_Front_5_Leaf_4, Viaduct_Vine_Front_5_Leaf_5, Viaduct_Vine_Front_5_Leaf_6, Viaduct_Vine_Front_5_Stem, Viaduct_Vine_Front_6_Bloom_0, Viaduct_Vine_Front_6_Bloom_1, Viaduct_Vine_Front_6_Bloom_2, Viaduct_Vine_Front_6_Bloom_3, Viaduct_Vine_Front_6_Bloom_4, Viaduct_Vine_Front_6_Leaf_0, Viaduct_Vine_Front_6_Leaf_1, Viaduct_Vine_Front_6_Leaf_2, Viaduct_Vine_Front_6_Leaf_3, Viaduct_Vine_Front_6_Leaf_4, Viaduct_Vine_Front_6_Leaf_5, Viaduct_Vine_Front_6_Leaf_6, Viaduct_Vine_Front_6_Stem, Viaduct_Vine_Front_7_Bloom_0, Viaduct_Vine_Front_7_Bloom_1, Viaduct_Vine_Front_7_Bloom_2, Viaduct_Vine_Front_7_Bloom_3, Viaduct_Vine_Front_7_Bloom_4, Viaduct_Vine_Front_7_Leaf_0, Viaduct_Vine_Front_7_Leaf_1, Viaduct_Vine_Front_7_Leaf_2, Viaduct_Vine_Front_7_Leaf_3, Viaduct_Vine_Front_7_Leaf_4, Viaduct_Vine_Front_7_Leaf_5, Viaduct_Vine_Front_7_Leaf_6, Viaduct_Vine_Front_7_Stem, Viaduct_Vine_Front_8_Bloom_0, Viaduct_Vine_Front_8_Bloom_1, Viaduct_Vine_Front_8_Bloom_2, Viaduct_Vine_Front_8_Bloom_3, Viaduct_Vine_Front_8_Bloom_4, Viaduct_Vine_Front_8_Leaf_0, Viaduct_Vine_Front_8_Leaf_1, Viaduct_Vine_Front_8_Leaf_2, Viaduct_Vine_Front_8_Leaf_3, Viaduct_Vine_Front_8_Leaf_4, Viaduct_Vine_Front_8_Leaf_5, Viaduct_Vine_Front_8_Leaf_6, Viaduct_Vine_Front_8_Stem, Viaduct_Vine_Rear_0_Bloom_0, Viaduct_Vine_Rear_0_Bloom_1, Viaduct_Vine_Rear_0_Bloom_2, Viaduct_Vine_Rear_0_Bloom_3, Viaduct_Vine_Rear_0_Bloom_4, Viaduct_Vine_Rear_0_Leaf_0, Viaduct_Vine_Rear_0_Leaf_1, Viaduct_Vine_Rear_0_Leaf_2, Viaduct_Vine_Rear_0_Leaf_3, Viaduct_Vine_Rear_0_Leaf_4, Viaduct_Vine_Rear_0_Leaf_5, Viaduct_Vine_Rear_0_Leaf_6, Viaduct_Vine_Rear_0_Stem, Viaduct_Vine_Rear_1_Bloom_0, Viaduct_Vine_Rear_1_Bloom_1, Viaduct_Vine_Rear_1_Bloom_2, Viaduct_Vine_Rear_1_Bloom_3, Viaduct_Vine_Rear_1_Bloom_4, Viaduct_Vine_Rear_1_Leaf_0, Viaduct_Vine_Rear_1_Leaf_1, Viaduct_Vine_Rear_1_Leaf_2, Viaduct_Vine_Rear_1_Leaf_3, Viaduct_Vine_Rear_1_Leaf_4, Viaduct_Vine_Rear_1_Leaf_5, Viaduct_Vine_Rear_1_Leaf_6, Viaduct_Vine_Rear_1_Stem, Viaduct_Vine_Rear_2_Bloom_0, Viaduct_Vine_Rear_2_Bloom_1, Viaduct_Vine_Rear_2_Bloom_2, Viaduct_Vine_Rear_2_Bloom_3, Viaduct_Vine_Rear_2_Bloom_4, Viaduct_Vine_Rear_2_Leaf_0, Viaduct_Vine_Rear_2_Leaf_1, Viaduct_Vine_Rear_2_Leaf_2, Viaduct_Vine_Rear_2_Leaf_3, Viaduct_Vine_Rear_2_Leaf_4, Viaduct_Vine_Rear_2_Leaf_5, Viaduct_Vine_Rear_2_Leaf_6, Viaduct_Vine_Rear_2_Stem, Viaduct_Vine_Rear_3_Bloom_0, Viaduct_Vine_Rear_3_Bloom_1, Viaduct_Vine_Rear_3_Bloom_2, Viaduct_Vine_Rear_3_Bloom_3, Viaduct_Vine_Rear_3_Bloom_4, Viaduct_Vine_Rear_3_Leaf_0, Viaduct_Vine_Rear_3_Leaf_1, Viaduct_Vine_Rear_3_Leaf_2, Viaduct_Vine_Rear_3_Leaf_3, Viaduct_Vine_Rear_3_Leaf_4, Viaduct_Vine_Rear_3_Leaf_5, Viaduct_Vine_Rear_3_Leaf_6, Viaduct_Vine_Rear_3_Stem, Viaduct_Vine_Rear_4_Bloom_0, Viaduct_Vine_Rear_4_Bloom_1, Viaduct_Vine_Rear_4_Bloom_2, Viaduct_Vine_Rear_4_Bloom_3, Viaduct_Vine_Rear_4_Bloom_4, Viaduct_Vine_Rear_4_Leaf_0, Viaduct_Vine_Rear_4_Leaf_1, Viaduct_Vine_Rear_4_Leaf_2, Viaduct_Vine_Rear_4_Leaf_3, Viaduct_Vine_Rear_4_Leaf_4, Viaduct_Vine_Rear_4_Leaf_5, Viaduct_Vine_Rear_4_Leaf_6, Viaduct_Vine_Rear_4_Stem, Viaduct_Vine_Rear_5_Bloom_0, Viaduct_Vine_Rear_5_Bloom_1, Viaduct_Vine_Rear_5_Bloom_2, Viaduct_Vine_Rear_5_Bloom_3, Viaduct_Vine_Rear_5_Bloom_4, Viaduct_Vine_Rear_5_Leaf_0, Viaduct_Vine_Rear_5_Leaf_1, Viaduct_Vine_Rear_5_Leaf_2, Viaduct_Vine_Rear_5_Leaf_3, Viaduct_Vine_Rear_5_Leaf_4, Viaduct_Vine_Rear_5_Leaf_5, Viaduct_Vine_Rear_5_Leaf_6, Viaduct_Vine_Rear_5_Stem, Viaduct_Vine_Rear_6_Bloom_0, Viaduct_Vine_Rear_6_Bloom_1, Viaduct_Vine_Rear_6_Bloom_2, Viaduct_Vine_Rear_6_Bloom_3, Viaduct_Vine_Rear_6_Bloom_4, Viaduct_Vine_Rear_6_Leaf_0, Viaduct_Vine_Rear_6_Leaf_1, Viaduct_Vine_Rear_6_Leaf_2, Viaduct_Vine_Rear_6_Leaf_3, Viaduct_Vine_Rear_6_Leaf_4, Viaduct_Vine_Rear_6_Leaf_5, Viaduct_Vine_Rear_6_Leaf_6, Viaduct_Vine_Rear_6_Stem, Viaduct_Vine_Rear_7_Bloom_0, Viaduct_Vine_Rear_7_Bloom_1, Viaduct_Vine_Rear_7_Bloom_2, Viaduct_Vine_Rear_7_Bloom_3, Viaduct_Vine_Rear_7_Bloom_4, Viaduct_Vine_Rear_7_Leaf_0, Viaduct_Vine_Rear_7_Leaf_1, Viaduct_Vine_Rear_7_Leaf_2, Viaduct_Vine_Rear_7_Leaf_3, Viaduct_Vine_Rear_7_Leaf_4, Viaduct_Vine_Rear_7_Leaf_5, Viaduct_Vine_Rear_7_Leaf_6, Viaduct_Vine_Rear_7_Stem, Viaduct_Vine_Rear_8_Bloom_0, Viaduct_Vine_Rear_8_Bloom_1, Viaduct_Vine_Rear_8_Bloom_2, Viaduct_Vine_Rear_8_Bloom_3, Viaduct_Vine_Rear_8_Bloom_4, Viaduct_Vine_Rear_8_Leaf_0, Viaduct_Vine_Rear_8_Leaf_1, Viaduct_Vine_Rear_8_Leaf_2, Viaduct_Vine_Rear_8_Leaf_3, Viaduct_Vine_Rear_8_Leaf_4, Viaduct_Vine_Rear_8_Leaf_5, Viaduct_Vine_Rear_8_Leaf_6, Viaduct_Vine_Rear_8_Stem, Viaduct_WarmGrazing_Front, Viaduct_WarmGrazing_Rear | 0 |  | 18272 | 424 |
| kl_bicycle_rider.glb | KL_BicycleRider | 0 |  | 1324 | 57 |
| kl_bike_ride_hub.glb | KL_BikeRideHub | 0 |  | 11808 | 602 |
| kl_bus_interchange.glb | KL_BusInterchange | 0 |  | 2752 | 51 |
| kl_bus_shelter.glb | Shelter_BasePlate_0, Shelter_Bench_Back, Shelter_Bench_BackBracket_+0.68, Shelter_Bloom_0, Shelter_Canopy_Fascia, Shelter_Canopy_Shell, Shelter_Column_0, Shelter_Flora_0, Shelter_Glass_0, Shelter_LED_Strip, Shelter_Planter_Box, Shelter_Tactile_Strip, Shelter_Totem_RedCap | 0 |  | 3360 | 87 |
| kl_city_map.glb | KL_Parks, KL_Rail_Corridors, KL_Rail_ViaductDeck, KL_River_Embankment, KL_River_SungaiKlang, KL_Road_Markings, KL_Roads_BusLanes, KL_Roads_Motorway, KL_Roads_Primary, KL_Roads_Roundabouts, KL_Roads_Secondary, KL_Sidewalks_Primary, KL_Terrain | 0 |  | 50810 | 998 |
| kl_covered_walkway.glb | Walkway_Bloom_0_0, Walkway_Bloom_0_1, Walkway_Bloom_1_1, Walkway_Bloom_2_1, Walkway_Canopy_Shell, Walkway_ColBase_0, Walkway_ColBrace_0, Walkway_Deck, Walkway_Fascia_Blue, Walkway_Hedge_0, Walkway_Hedge_1, Walkway_LED_Strip, Walkway_Tactile, Walkway_TimberSlat_0 | 0 |  | 2688 | 70 |
| kl_g3_after.glb | KL_G3_After | 0 |  | 13415 | 712 |
| kl_g3_before.glb | KL_G3_Before | 0 |  | 9289 | 471 |
| kl_g3_park.glb | KL_G3_Park | 0 |  | 12908 | 493 |
| kl_jejantas_bridge.glb | Jejantas_ArchRib_0, Jejantas_ArchRib_1, Jejantas_ArchRib_2, Jejantas_ArchRib_3, Jejantas_ArchRib_4, Jejantas_ArchRib_5, Jejantas_ArchRib_6, Jejantas_ArchRib_7, Jejantas_ArchRib_8, Jejantas_ArchRib_9, Jejantas_ArchRib_10, Jejantas_BalustradeGlass_Front, Jejantas_BalustradeGlass_Rear, Jejantas_BlueRibbon_Front, Jejantas_BlueRibbon_Rear, Jejantas_Canopy_Roof, Jejantas_Crown_Front_0, Jejantas_Crown_Front_1, Jejantas_Crown_Front_2, Jejantas_Crown_Front_3, Jejantas_Crown_Front_4, Jejantas_Crown_Front_5, Jejantas_Crown_Front_6, Jejantas_Crown_Front_7, Jejantas_Crown_Front_8, Jejantas_Crown_Front_9, Jejantas_Crown_Front_10, Jejantas_Crown_Front_11, Jejantas_Crown_Rear_0, Jejantas_Crown_Rear_1, Jejantas_Crown_Rear_2, Jejantas_Crown_Rear_3, Jejantas_Crown_Rear_4, Jejantas_Crown_Rear_5, Jejantas_Crown_Rear_6, Jejantas_Crown_Rear_7, Jejantas_Crown_Rear_8, Jejantas_Crown_Rear_9, Jejantas_Crown_Rear_10, Jejantas_Crown_Rear_11, Jejantas_CrownBloom_Front_0, Jejantas_CrownBloom_Front_1, Jejantas_CrownBloom_Front_2, Jejantas_CrownBloom_Front_3, Jejantas_CrownBloom_Front_4, Jejantas_CrownBloom_Front_5, Jejantas_CrownBloom_Front_6, Jejantas_CrownBloom_Front_7, Jejantas_CrownBloom_Front_8, Jejantas_CrownBloom_Front_9, Jejantas_CrownBloom_Front_10, Jejantas_CrownBloom_Front_11, Jejantas_CrownBloom_Rear_0, Jejantas_CrownBloom_Rear_1, Jejantas_CrownBloom_Rear_2, Jejantas_CrownBloom_Rear_3, Jejantas_CrownBloom_Rear_4, Jejantas_CrownBloom_Rear_5, Jejantas_CrownBloom_Rear_6, Jejantas_CrownBloom_Rear_7, Jejantas_CrownBloom_Rear_8, Jejantas_CrownBloom_Rear_9, Jejantas_CrownBloom_Rear_10, Jejantas_CrownBloom_Rear_11, Jejantas_Deck_Walk, Jejantas_Handrail_Front, Jejantas_Handrail_Rear, Jejantas_LandingTop_L, Jejantas_LandingTop_R, Jejantas_LED_Crown, Jejantas_LiftAccent_L, Jejantas_LiftAccent_R, Jejantas_LiftCab_L, Jejantas_LiftCab_R, Jejantas_LiftCabTrim_L, Jejantas_LiftCabTrim_R, Jejantas_LiftCol_L_+1.1_+1.1, Jejantas_LiftCol_L_+1.1_-1.1, Jejantas_LiftCol_L_-1.1_+1.1, Jejantas_LiftCol_L_-1.1_-1.1, Jejantas_LiftCol_R_+1.1_+1.1, Jejantas_LiftCol_R_+1.1_-1.1, Jejantas_LiftCol_R_-1.1_+1.1, Jejantas_LiftCol_R_-1.1_-1.1, Jejantas_LiftCrown_L, Jejantas_LiftCrown_R, Jejantas_LiftDoorG_L, Jejantas_LiftDoorG_R, Jejantas_LiftDoorU_L, Jejantas_LiftDoorU_R, Jejantas_LiftGlassIn_L, Jejantas_LiftGlassIn_R, Jejantas_LiftGlassOut_L, Jejantas_LiftGlassOut_R, Jejantas_LiftGlassY_L_+1.0, Jejantas_LiftGlassY_L_-1.0, Jejantas_LiftGlassY_R_+1.0, Jejantas_LiftGlassY_R_-1.0, Jejantas_LiftRing_L_0.2, Jejantas_LiftRing_L_3.2, Jejantas_LiftRing_L_6.2, Jejantas_LiftRing_L_9.5, Jejantas_LiftRing_R_0.2, Jejantas_LiftRing_R_3.2, Jejantas_LiftRing_R_6.2, Jejantas_LiftRing_R_9.5, Jejantas_Main_Deck, Jejantas_Pad_L, Jejantas_Pad_R, Jejantas_PierCap_L, Jejantas_PierCap_R, Jejantas_PierFoot_L, Jejantas_PierFoot_R, Jejantas_PierLeg_L_+1.4, Jejantas_PierLeg_L_-1.4, Jejantas_PierLeg_R_+1.4, Jejantas_PierLeg_R_-1.4, Jejantas_Planter_Front, Jejantas_Planter_Rear, Jejantas_StairBeam_L_+0.9, Jejantas_StairBeam_L_-0.9, Jejantas_StairBeam_R_+0.9, Jejantas_StairBeam_R_-0.9, Jejantas_StairCanopy_L, Jejantas_StairCanopy_R, Jejantas_StairPost_L_+0.9, Jejantas_StairPost_L_-0.9, Jejantas_StairPost_R_+0.9, Jejantas_StairPost_R_-0.9, Jejantas_StairRail_L_+0.9, Jejantas_StairRail_L_-0.9, Jejantas_StairRail_R_+0.9, Jejantas_StairRail_R_-0.9, Jejantas_Step_L_0, Jejantas_Step_L_1, Jejantas_Step_L_2, Jejantas_Step_L_3, Jejantas_Step_L_4, Jejantas_Step_L_5, Jejantas_Step_L_6, Jejantas_Step_L_7, Jejantas_Step_L_8, Jejantas_Step_L_9, Jejantas_Step_L_10, Jejantas_Step_L_11, Jejantas_Step_L_12, Jejantas_Step_L_13, Jejantas_Step_L_14, Jejantas_Step_L_15, Jejantas_Step_R_0, Jejantas_Step_R_1, Jejantas_Step_R_2, Jejantas_Step_R_3, Jejantas_Step_R_4, Jejantas_Step_R_5, Jejantas_Step_R_6, Jejantas_Step_R_7, Jejantas_Step_R_8, Jejantas_Step_R_9, Jejantas_Step_R_10, Jejantas_Step_R_11, Jejantas_Step_R_12, Jejantas_Step_R_13, Jejantas_Step_R_14, Jejantas_Step_R_15, Jejantas_TimberPurlin_+0.00, Jejantas_TimberPurlin_+0.52, Jejantas_TimberPurlin_+1.05, Jejantas_TimberPurlin_-0.52, Jejantas_TimberPurlin_-1.05, Jejantas_Vine_Front_0_Bloom_0, Jejantas_Vine_Front_0_Bloom_1, Jejantas_Vine_Front_0_Bloom_2, Jejantas_Vine_Front_0_Leaf_0, Jejantas_Vine_Front_0_Leaf_1, Jejantas_Vine_Front_0_Leaf_2, Jejantas_Vine_Front_0_Leaf_3, Jejantas_Vine_Front_0_Leaf_4, Jejantas_Vine_Front_0_Stem, Jejantas_Vine_Front_1_Bloom_0, Jejantas_Vine_Front_1_Bloom_1, Jejantas_Vine_Front_1_Bloom_2, Jejantas_Vine_Front_1_Leaf_0, Jejantas_Vine_Front_1_Leaf_1, Jejantas_Vine_Front_1_Leaf_2, Jejantas_Vine_Front_1_Leaf_3, Jejantas_Vine_Front_1_Leaf_4, Jejantas_Vine_Front_1_Stem, Jejantas_Vine_Front_2_Bloom_0, Jejantas_Vine_Front_2_Bloom_1, Jejantas_Vine_Front_2_Bloom_2, Jejantas_Vine_Front_2_Leaf_0, Jejantas_Vine_Front_2_Leaf_1, Jejantas_Vine_Front_2_Leaf_2, Jejantas_Vine_Front_2_Leaf_3, Jejantas_Vine_Front_2_Leaf_4, Jejantas_Vine_Front_2_Stem, Jejantas_Vine_Front_3_Bloom_0, Jejantas_Vine_Front_3_Bloom_1, Jejantas_Vine_Front_3_Bloom_2, Jejantas_Vine_Front_3_Leaf_0, Jejantas_Vine_Front_3_Leaf_1, Jejantas_Vine_Front_3_Leaf_2, Jejantas_Vine_Front_3_Leaf_3, Jejantas_Vine_Front_3_Leaf_4, Jejantas_Vine_Front_3_Stem, Jejantas_Vine_Front_4_Bloom_0, Jejantas_Vine_Front_4_Bloom_1, Jejantas_Vine_Front_4_Bloom_2, Jejantas_Vine_Front_4_Leaf_0, Jejantas_Vine_Front_4_Leaf_1, Jejantas_Vine_Front_4_Leaf_2, Jejantas_Vine_Front_4_Leaf_3, Jejantas_Vine_Front_4_Leaf_4, Jejantas_Vine_Front_4_Stem, Jejantas_Vine_Front_5_Bloom_0, Jejantas_Vine_Front_5_Bloom_1, Jejantas_Vine_Front_5_Bloom_2, Jejantas_Vine_Front_5_Leaf_0, Jejantas_Vine_Front_5_Leaf_1, Jejantas_Vine_Front_5_Leaf_2, Jejantas_Vine_Front_5_Leaf_3, Jejantas_Vine_Front_5_Leaf_4, Jejantas_Vine_Front_5_Stem, Jejantas_Vine_Front_6_Bloom_0, Jejantas_Vine_Front_6_Bloom_1, Jejantas_Vine_Front_6_Bloom_2, Jejantas_Vine_Front_6_Leaf_0, Jejantas_Vine_Front_6_Leaf_1, Jejantas_Vine_Front_6_Leaf_2, Jejantas_Vine_Front_6_Leaf_3, Jejantas_Vine_Front_6_Leaf_4, Jejantas_Vine_Front_6_Stem, Jejantas_Vine_Front_7_Bloom_0, Jejantas_Vine_Front_7_Bloom_1, Jejantas_Vine_Front_7_Bloom_2, Jejantas_Vine_Front_7_Leaf_0, Jejantas_Vine_Front_7_Leaf_1, Jejantas_Vine_Front_7_Leaf_2, Jejantas_Vine_Front_7_Leaf_3, Jejantas_Vine_Front_7_Leaf_4, Jejantas_Vine_Front_7_Stem, Jejantas_Vine_Front_8_Bloom_0, Jejantas_Vine_Front_8_Bloom_1, Jejantas_Vine_Front_8_Bloom_2, Jejantas_Vine_Front_8_Leaf_0, Jejantas_Vine_Front_8_Leaf_1, Jejantas_Vine_Front_8_Leaf_2, Jejantas_Vine_Front_8_Leaf_3, Jejantas_Vine_Front_8_Leaf_4, Jejantas_Vine_Front_8_Stem, Jejantas_Vine_Front_9_Bloom_0, Jejantas_Vine_Front_9_Bloom_1, Jejantas_Vine_Front_9_Bloom_2, Jejantas_Vine_Front_9_Leaf_0, Jejantas_Vine_Front_9_Leaf_1, Jejantas_Vine_Front_9_Leaf_2, Jejantas_Vine_Front_9_Leaf_3, Jejantas_Vine_Front_9_Leaf_4, Jejantas_Vine_Front_9_Stem, Jejantas_Vine_Front_10_Bloom_0, Jejantas_Vine_Front_10_Bloom_1, Jejantas_Vine_Front_10_Bloom_2, Jejantas_Vine_Front_10_Leaf_0, Jejantas_Vine_Front_10_Leaf_1, Jejantas_Vine_Front_10_Leaf_2, Jejantas_Vine_Front_10_Leaf_3, Jejantas_Vine_Front_10_Leaf_4, Jejantas_Vine_Front_10_Stem, Jejantas_Vine_Front_11_Bloom_0, Jejantas_Vine_Front_11_Bloom_1, Jejantas_Vine_Front_11_Bloom_2, Jejantas_Vine_Front_11_Leaf_0, Jejantas_Vine_Front_11_Leaf_1, Jejantas_Vine_Front_11_Leaf_2, Jejantas_Vine_Front_11_Leaf_3, Jejantas_Vine_Front_11_Leaf_4, Jejantas_Vine_Front_11_Stem, Jejantas_Vine_Rear_0_Bloom_0, Jejantas_Vine_Rear_0_Bloom_1, Jejantas_Vine_Rear_0_Bloom_2, Jejantas_Vine_Rear_0_Leaf_0, Jejantas_Vine_Rear_0_Leaf_1, Jejantas_Vine_Rear_0_Leaf_2, Jejantas_Vine_Rear_0_Leaf_3, Jejantas_Vine_Rear_0_Leaf_4, Jejantas_Vine_Rear_0_Stem, Jejantas_Vine_Rear_1_Bloom_0, Jejantas_Vine_Rear_1_Bloom_1, Jejantas_Vine_Rear_1_Bloom_2, Jejantas_Vine_Rear_1_Leaf_0, Jejantas_Vine_Rear_1_Leaf_1, Jejantas_Vine_Rear_1_Leaf_2, Jejantas_Vine_Rear_1_Leaf_3, Jejantas_Vine_Rear_1_Leaf_4, Jejantas_Vine_Rear_1_Stem, Jejantas_Vine_Rear_2_Bloom_0, Jejantas_Vine_Rear_2_Bloom_1, Jejantas_Vine_Rear_2_Bloom_2, Jejantas_Vine_Rear_2_Leaf_0, Jejantas_Vine_Rear_2_Leaf_1, Jejantas_Vine_Rear_2_Leaf_2, Jejantas_Vine_Rear_2_Leaf_3, Jejantas_Vine_Rear_2_Leaf_4, Jejantas_Vine_Rear_2_Stem, Jejantas_Vine_Rear_3_Bloom_0, Jejantas_Vine_Rear_3_Bloom_1, Jejantas_Vine_Rear_3_Bloom_2, Jejantas_Vine_Rear_3_Leaf_0, Jejantas_Vine_Rear_3_Leaf_1, Jejantas_Vine_Rear_3_Leaf_2, Jejantas_Vine_Rear_3_Leaf_3, Jejantas_Vine_Rear_3_Leaf_4, Jejantas_Vine_Rear_3_Stem, Jejantas_Vine_Rear_4_Bloom_0, Jejantas_Vine_Rear_4_Bloom_1, Jejantas_Vine_Rear_4_Bloom_2, Jejantas_Vine_Rear_4_Leaf_0, Jejantas_Vine_Rear_4_Leaf_1, Jejantas_Vine_Rear_4_Leaf_2, Jejantas_Vine_Rear_4_Leaf_3, Jejantas_Vine_Rear_4_Leaf_4, Jejantas_Vine_Rear_4_Stem, Jejantas_Vine_Rear_5_Bloom_0, Jejantas_Vine_Rear_5_Bloom_1, Jejantas_Vine_Rear_5_Bloom_2, Jejantas_Vine_Rear_5_Leaf_0, Jejantas_Vine_Rear_5_Leaf_1, Jejantas_Vine_Rear_5_Leaf_2, Jejantas_Vine_Rear_5_Leaf_3, Jejantas_Vine_Rear_5_Leaf_4, Jejantas_Vine_Rear_5_Stem, Jejantas_Vine_Rear_6_Bloom_0, Jejantas_Vine_Rear_6_Bloom_1, Jejantas_Vine_Rear_6_Bloom_2, Jejantas_Vine_Rear_6_Leaf_0, Jejantas_Vine_Rear_6_Leaf_1, Jejantas_Vine_Rear_6_Leaf_2, Jejantas_Vine_Rear_6_Leaf_3, Jejantas_Vine_Rear_6_Leaf_4, Jejantas_Vine_Rear_6_Stem, Jejantas_Vine_Rear_7_Bloom_0, Jejantas_Vine_Rear_7_Bloom_1, Jejantas_Vine_Rear_7_Bloom_2, Jejantas_Vine_Rear_7_Leaf_0, Jejantas_Vine_Rear_7_Leaf_1, Jejantas_Vine_Rear_7_Leaf_2, Jejantas_Vine_Rear_7_Leaf_3, Jejantas_Vine_Rear_7_Leaf_4, Jejantas_Vine_Rear_7_Stem, Jejantas_Vine_Rear_8_Bloom_0, Jejantas_Vine_Rear_8_Bloom_1, Jejantas_Vine_Rear_8_Bloom_2, Jejantas_Vine_Rear_8_Leaf_0, Jejantas_Vine_Rear_8_Leaf_1, Jejantas_Vine_Rear_8_Leaf_2, Jejantas_Vine_Rear_8_Leaf_3, Jejantas_Vine_Rear_8_Leaf_4, Jejantas_Vine_Rear_8_Stem, Jejantas_Vine_Rear_9_Bloom_0, Jejantas_Vine_Rear_9_Bloom_1, Jejantas_Vine_Rear_9_Bloom_2, Jejantas_Vine_Rear_9_Leaf_0, Jejantas_Vine_Rear_9_Leaf_1, Jejantas_Vine_Rear_9_Leaf_2, Jejantas_Vine_Rear_9_Leaf_3, Jejantas_Vine_Rear_9_Leaf_4, Jejantas_Vine_Rear_9_Stem, Jejantas_Vine_Rear_10_Bloom_0, Jejantas_Vine_Rear_10_Bloom_1, Jejantas_Vine_Rear_10_Bloom_2, Jejantas_Vine_Rear_10_Leaf_0, Jejantas_Vine_Rear_10_Leaf_1, Jejantas_Vine_Rear_10_Leaf_2, Jejantas_Vine_Rear_10_Leaf_3, Jejantas_Vine_Rear_10_Leaf_4, Jejantas_Vine_Rear_10_Stem, Jejantas_Vine_Rear_11_Bloom_0, Jejantas_Vine_Rear_11_Bloom_1, Jejantas_Vine_Rear_11_Bloom_2, Jejantas_Vine_Rear_11_Leaf_0, Jejantas_Vine_Rear_11_Leaf_1, Jejantas_Vine_Rear_11_Leaf_2, Jejantas_Vine_Rear_11_Leaf_3, Jejantas_Vine_Rear_11_Leaf_4, Jejantas_Vine_Rear_11_Stem | 0 |  | 19780 | 589 |
| kl_motorbike_rider.glb | KL_MotorbikeRider | 0 |  | 1264 | 55 |
| kl_pedestrians.glb | Ped_Child, Ped_Grandmother, Ped_Parent_Stroller, Ped_Student, Ped_Wheelchair, Ped_Worker | 0 |  | 3556 | 158 |
| kl_sedan.glb | Sedan_Cabin_Greenhouse, Sedan_FL_Arch, Sedan_FL_Brake, Sedan_FL_RimLip, Sedan_FL_Tire, Sedan_Headlight_L, Sedan_MirrorCap_L, Sedan_Rear_LightBar, Sedan_Roof_Cap | 0 |  | 4736 | 113 |
| kl_shoplot_row.glb | Shop_ACScreen_0_0, Shop_Apron_0_+1.6, Shop_ArcadeLight_0, Shop_Door_0, Shop_Glass_0, Shop_GlowBack_0, Shop_Mullion_0_+0.8, Shop_ParapetStep_0, Shop_ParapetStep_1, Shop_ParapetStep_2, Shop_ParapetStep_3, Shop_Pot_0, Shop_PotPlant_0, Shop_SignBoard_0, Shop_SignBoard_1, Shoplot_Pitched_Roof | 0 |  | 8648 | 210 |
| kl_station_grand.glb | KL_StationGrand | 0 |  | 10511 | 531 |
| kl_station_old.glb | KL_StationOld | 0 |  | 7844 | 419 |
| kl_tod_blocks.glb | TOD_Block_A, TOD_Block_B, TOD_Block_C | 0 |  | 19150 | 272 |
| lrt_train.glb | LRT_Bench_+1.0_+2.1, LRT_Bogie_Front_Axle_+0.88, LRT_Bogie_Front_Flange_+0.88_+0.75, LRT_Cabin_Light_Strip, LRT_Dest_Display, LRT_DoorGlass_L_0, LRT_Emerald_Stripe_L, LRT_Front_CabGlass, LRT_Headlight_+0.82, LRT_HVAC_+3.6, LRT_Lower_Fuselage, LRT_Panto_Ins_+0.4_+0.5, LRT_Panto_Lower, LRT_Red_Stripe_L, LRT_Taillight_+0.82 | 0 |  | 7972 | 207 |
| malaysian_rain_tree.glb | Banana_Cluster, Monitor_Lizard, Rain_Tree | 0 |  | 2044 | 105 |
| malaysian_shophouse_row.glb | Malaysian_Shophouse_Row | 0 |  | 2892 | 158 |
| malaysian_street_life.glb | Blue_Mosque_Silhouette, Mamak_Corner, Pasar_Malam_Stall, Surau_Landmark, Wakaf_Pavilion | 0 |  | 4562 | 246 |
| rapidkl_750_bus.glb | Bus_Cabin_Light_Strip, Bus_Chassis_Under, Bus_Door_Glass_+0.7, Bus_Driver_Cluster, Bus_Driver_Seat, Bus_Front_Chrome_Bar, Bus_Front_Windshield, Bus_Headlight_L, Bus_Lower_Body, Bus_MirrorArm_L, Bus_Pillar_L_0, Bus_Red_Belt_L, Bus_Roof_HVAC_Pod, Bus_Taillight_L, Bus_Wheel_FL_Tire | 0 |  | 9390 | 230 |
| roadside_flower_planter.glb | Planter_BasePlinth, Planter_Bloom_0_0, Planter_Bloom_0_1, Planter_Bloom_0_2, Planter_Bloom_1_2, Planter_Bush_0, Planter_Bush_1, Planter_CopingRim, Planter_DrapeStem_L_0, Planter_TimberSlat_L_0 | 0 |  | 2714 | 62 |
| shared_space_plaza.glb | Plaza_Amphitheatre_Step_0, Plaza_Base_Stone, Plaza_BikeRack_0, Plaza_Bollard_0, Plaza_BollardCap_0, Plaza_PlanterBloom_0_0, Plaza_PlanterBush_0_0, Plaza_Terracotta_Court, Plaza_Tree_East_Limb_0 | 0 |  | 5280 | 137 |
| tropical_tree_cluster.glb | TreeCluster_East_Blossom_0, TreeCluster_East_Blossom_1, TreeCluster_East_Blossom_2, TreeCluster_East_Branch_0, TreeCluster_East_Branch_1, TreeCluster_East_Branch_2, TreeCluster_East_Branch_3, TreeCluster_East_CanopyLobe_0, TreeCluster_East_CanopyLobe_1, TreeCluster_East_CanopyLobe_2, TreeCluster_East_CanopyLobe_3, TreeCluster_East_CrownMain, TreeCluster_East_Trunk, TreeCluster_Main_Blossom_0, TreeCluster_Main_Blossom_1, TreeCluster_Main_Blossom_2, TreeCluster_Main_Branch_0, TreeCluster_Main_Branch_1, TreeCluster_Main_Branch_2, TreeCluster_Main_Branch_3, TreeCluster_Main_CanopyLobe_0, TreeCluster_Main_CanopyLobe_1, TreeCluster_Main_CanopyLobe_2, TreeCluster_Main_CanopyLobe_3, TreeCluster_Main_CrownMain, TreeCluster_Main_Trunk, TreeCluster_Shrub_0, TreeCluster_Shrub_1, TreeCluster_Shrub_2, TreeCluster_Shrub_3, TreeCluster_ShrubBloom_0, TreeCluster_ShrubBloom_1, TreeCluster_ShrubBloom_2, TreeCluster_ShrubBloom_3, TreeCluster_West_Blossom_0, TreeCluster_West_Blossom_1, TreeCluster_West_Blossom_2, TreeCluster_West_Branch_0, TreeCluster_West_Branch_1, TreeCluster_West_Branch_2, TreeCluster_West_Branch_3, TreeCluster_West_CanopyLobe_0, TreeCluster_West_CanopyLobe_1, TreeCluster_West_CanopyLobe_2, TreeCluster_West_CanopyLobe_3, TreeCluster_West_CrownMain, TreeCluster_West_Trunk | 0 |  | 2536 | 60 |

## cute

| file | roots | clips | loop s | tris | KB |
|---|---|---|---|---|---|
| cute_banana_plant.glb | Cute_Banana_Plant | 0 |  | 228 | 18 |
| cute_bench_bin.glb | Cute_Bench_And_Bin | 0 |  | 496 | 31 |
| cute_bike_lane_kit.glb | Cute_Bike_Lane_Kit | 0 |  | 756 | 45 |
| cute_bus.glb | Cute_Bus | 0 |  | 1300 | 71 |
| cute_bus_stop.glb | Cute_Bus_Stop | 0 |  | 836 | 48 |
| cute_cars.glb | Cute_Hatch_Red, Cute_MPV_Mint, Cute_Sedan_Cobalt, Cute_Taxi | 0 |  | 3388 | 174 |
| cute_cendol_cart.glb | Cute_Cendol_Cart | 0 |  | 640 | 37 |
| cute_chinese_temple.glb | Cute_Chinese_Temple | 0 |  | 1140 | 62 |
| cute_clock_tower.glb | Cute_Clock_Tower | 0 |  | 1308 | 75 |
| cute_coconut_palm.glb | Cute_Coconut_Palm | 0 |  | 518 | 32 |
| cute_compact_hatch.glb | Cute_Compact_Hatch | 0 |  | 820 | 47 |
| cute_cyclist.glb | Cute_Cyclist | 0 |  | 716 | 42 |
| cute_delivery_rider.glb | Cute_Delivery_Rider | 0 |  | 1452 | 80 |
| cute_durian_stall.glb | Cute_Durian_Stall | 0 |  | 1318 | 70 |
| cute_feeder_bus.glb | Cute_Feeder_Bus | 0 |  | 988 | 55 |
| cute_flag_pole.glb | Cute_Flag_Pole | 0 |  | 332 | 22 |
| cute_food_trucks.glb | Cute_Foodtruck_Mint, Cute_Foodtruck_Red | 0 |  | 2216 | 125 |
| cute_footbridge.glb | Cute_Footbridge | 0 |  | 4076 | 225 |
| cute_gopuram.glb | Cute_Gopuram | 0 |  | 2160 | 114 |
| cute_island_bus_stop.glb | Cute_Island_Bus_Stop | 0 |  | 872 | 54 |
| cute_kampung_house.glb | Cute_Kampung_House | 0 |  | 854 | 52 |
| cute_kopitiam.glb | Cute_Kopitiam | 0 |  | 1032 | 59 |
| cute_lamp_post.glb | Cute_Lamp_Post | 0 |  | 104 | 7 |
| cute_lantern_string.glb | Cute_Lantern_String | 0 |  | 580 | 30 |
| cute_lrt.glb | Cute_LRT | 0 |  | 2164 | 110 |
| cute_lrt_platform.glb | Cute_LRT_Platform | 0 |  | 1844 | 105 |
| cute_mamak_stall.glb | Cute_Mamak_Stall | 0 |  | 1848 | 103 |
| cute_masjid.glb | Cute_Masjid | 0 |  | 1808 | 97 |
| cute_monsoon_drain.glb | Cute_Monsoon_Drain | 0 |  | 792 | 47 |
| cute_moto_rider.glb | Cute_Moto_Rider | 0 |  | 1236 | 69 |
| cute_national_hatch.glb | Cute_National_Hatch | 0 |  | 1036 | 59 |
| cute_pasar_malam_stall.glb | Cute_Pasar_Malam_Stall | 0 |  | 1680 | 93 |
| cute_people.glb | Cute_Auntie, Cute_Boy, Cute_Girl_Hijab, Cute_Kid, Cute_Worker | 0 |  | 4040 | 215 |
| cute_petrol_station.glb | Cute_Petrol_Station | 0 |  | 972 | 55 |
| cute_ppr_flats.glb | Cute_PPR_Flats | 0 |  | 3756 | 219 |
| cute_rain_tree.glb | Cute_Rain_Tree | 0 |  | 356 | 19 |
| cute_raised_zebra.glb | Cute_Raised_Zebra | 0 |  | 384 | 27 |
| cute_road_crossing.glb | Cute_Road_Crossing | 0 |  | 432 | 28 |
| cute_road_straight.glb | Cute_Road_Straight | 0 |  | 384 | 25 |
| cute_saga_sedan.glb | Cute_Saga_Sedan | 0 |  | 1036 | 59 |
| cute_satay_cart.glb | Cute_Satay_Cart | 0 |  | 1364 | 80 |
| cute_shophouse_row.glb | Cute_Shophouse_Row | 0 |  | 3690 | 200 |
| cute_station.glb | Cute_Station | 0 |  | 1468 | 81 |
| cute_surau.glb | Cute_Surau | 0 |  | 948 | 53 |
| cute_terrace_houses.glb | Cute_Terrace_Houses | 0 |  | 2976 | 165 |
| cute_tower_block.glb | Cute_Tower_Block | 0 |  | 1772 | 102 |
| cute_traffic_light.glb | Cute_Traffic_Light | 0 |  | 240 | 17 |
| cute_trishaw.glb | Cute_Trishaw | 0 |  | 704 | 41 |
| cute_tunnel_portal.glb | Cute_Tunnel_Portal | 0 |  | 1448 | 86 |
| cute_wakaf.glb | Cute_Wakaf | 0 |  | 256 | 16 |
| cute_wau_kite.glb | Cute_Wau_Kite | 0 |  | 756 | 44 |

## cute/anim

| file | roots | clips | loop s | tris | KB |
|---|---|---|---|---|---|
| cute_anim_birds.glb | Cute_Birds | 9 | 4 | 1008 | 74 |
| cute_anim_bus_doors.glb | Cute_Bus_Doors | 2 | 5 | 1528 | 90 |
| cute_anim_cats.glb | Cute_Cat_Ginger, Cute_Cat_Grey | 6 | 2 | 808 | 45 |
| cute_anim_cyclist.glb | Cute_Cyclist_Pedal | 5 | 2 | 908 | 63 |
| cute_anim_flag.glb | Cute_Flag_Wave | 6 | 2 | 1148 | 91 |
| cute_anim_laundry.glb | Cute_Laundry_Sarongs, Cute_Laundry_Shirts | 9 | 4 | 2524 | 151 |
| cute_anim_moto.glb | Cute_Moto_Spin | 3 | 2 | 1332 | 80 |
| cute_anim_people.glb | Cute_Kurung_Girl, Cute_Mum_Pram, Cute_Office_Man, Cute_Office_Woman, Cute_School_Boy, Cute_School_Girl, Cute_Uncle_Cane, Cute_Wheelchair | 45 | 1 | 11872 | 678 |
| cute_anim_people_fidget.glb | Cute_Kurung_Girl, Cute_Mum_Pram, Cute_Office_Man, Cute_Office_Woman, Cute_School_Boy, Cute_School_Girl, Cute_Uncle_Cane, Cute_Wheelchair | 36 | 2 | 11872 | 683 |
| cute_anim_people_idle.glb | Cute_Kurung_Girl, Cute_Mum_Pram, Cute_Office_Man, Cute_Office_Woman, Cute_School_Boy, Cute_School_Girl, Cute_Uncle_Cane, Cute_Wheelchair | 36 | 2 | 11872 | 684 |
| cute_anim_people_umbrella.glb | Cute_Kurung_Girl, Cute_Mum_Pram, Cute_Office_Man, Cute_Office_Woman, Cute_School_Boy, Cute_School_Girl, Cute_Uncle_Cane, Cute_Wheelchair | 31 | 2 | 12516 | 716 |
| cute_anim_satay_seller.glb | Cute_Satay_Seller | 4 | 2 | 2076 | 124 |
| cute_anim_walkers.glb | Cute_Walker_Auntie, Cute_Walker_Boy, Cute_Walker_Girl | 15 | 1 | 3072 | 174 |
| cute_anim_wau.glb | Cute_Wau_Spin | 1 | 4 | 876 | 57 |

## cute/anim/skinned

| file | roots | clips | loop s | tris | KB |
|---|---|---|---|---|---|
| cute_anim_cats.glb | Cute_Cat_Ginger, Cute_Cat_Grey | 6 | 2 | 808 | 67 |
| cute_anim_cyclist.glb | Cute_Cyclist_Pedal | 5 | 2 | 908 | 88 |
| cute_anim_moto.glb | Cute_Moto_Spin | 3 | 2 | 1332 | 127 |
| cute_anim_people.glb | Cute_Kurung_Girl, Cute_Mum_Pram, Cute_Office_Man, Cute_Office_Woman, Cute_School_Boy, Cute_School_Girl, Cute_Uncle_Cane, Cute_Wheelchair | 45 | 1 | 11872 | 1119 |
| cute_anim_people_fidget.glb | Cute_Kurung_Girl, Cute_Mum_Pram, Cute_Office_Man, Cute_Office_Woman, Cute_School_Boy, Cute_School_Girl, Cute_Uncle_Cane, Cute_Wheelchair | 36 | 2 | 11872 | 1126 |
| cute_anim_people_idle.glb | Cute_Kurung_Girl, Cute_Mum_Pram, Cute_Office_Man, Cute_Office_Woman, Cute_School_Boy, Cute_School_Girl, Cute_Uncle_Cane, Cute_Wheelchair | 36 | 2 | 11872 | 1126 |
| cute_anim_people_umbrella.glb | Cute_Kurung_Girl, Cute_Mum_Pram, Cute_Office_Man, Cute_Office_Woman, Cute_School_Boy, Cute_School_Girl, Cute_Uncle_Cane, Cute_Wheelchair | 31 | 2 | 12516 | 1165 |
| cute_anim_satay_seller.glb | Cute_Satay_Seller | 4 | 2 | 2076 | 202 |
| cute_anim_walkers.glb | Cute_Walker_Auntie, Cute_Walker_Boy, Cute_Walker_Girl | 15 | 1 | 3072 | 293 |

## cute/dawn

| file | roots | clips | loop s | tris | KB |
|---|---|---|---|---|---|
| cute_anim_sweeper.glb | Cute_Sweeper | 6 | 3 | 1508 | 98 |
| cute_anim_taichi.glb | Cute_TaiChi_A, Cute_TaiChi_B, Cute_TaiChi_C | 15 | 4 | 3396 | 222 |

## cute/dawn/skinned

| file | roots | clips | loop s | tris | KB |
|---|---|---|---|---|---|
| cute_anim_sweeper.glb | Cute_Sweeper | 6 | 3 | 1508 | 154 |
| cute_anim_taichi.glb | Cute_TaiChi_A, Cute_TaiChi_B, Cute_TaiChi_C | 15 | 4 | 3396 | 348 |

## cute/everyday

| file | roots | clips | loop s | tris | KB |
|---|---|---|---|---|---|
| cute_anim_scooter_student.glb | Cute_Scooter_Student | 9 | 2 | 1828 | 117 |
| cute_anim_stroller_walkers.glb | Cute_Mum_Stroller_A, Cute_Mum_Stroller_B | 16 | 1 | 4016 | 230 |
| cute_bus_interchange.glb | Cute_Bus_Interchange | 0 |  | 1644 | 133 |
| cute_wakaf_masjid.glb | Cute_Wakaf_Masjid | 0 |  | 1864 | 110 |

## cute/festive

| file | roots | clips | loop s | tris | KB |
|---|---|---|---|---|---|
| cute_anim_flames.glb | Cute_Diya_Cluster, Cute_Diya_Row, Cute_Pelita_Row | 25 | 2 | 3450 | 221 |
| cute_anim_lion_dance.glb | Cute_Lion_Drummer, Cute_Lion_Gold, Cute_Lion_Red | 19 | 4 | 7432 | 425 |
| cute_cny_extras.glb | Cute_Angpao_Tree, Cute_CNY_Arch, Cute_Mandarin_Stall | 0 |  | 3302 | 189 |
| cute_deepavali_extras.glb | Cute_Deepavali_Arch, Cute_Rangoli_Stand, Cute_Sweets_Stall | 0 |  | 2922 | 166 |
| cute_festive_static.glb | Cute_Ketupat_String, Cute_Kolam_A, Cute_Kolam_B | 0 |  | 5192 | 294 |
| cute_raya_extras.glb | Cute_Kuih_Raya_Stall, Cute_Lemang_Stand, Cute_Raya_Arch | 0 |  | 3504 | 203 |

## cute/festive/skinned

| file | roots | clips | loop s | tris | KB |
|---|---|---|---|---|---|
| cute_anim_lion_dance.glb | Cute_Lion_Drummer, Cute_Lion_Gold, Cute_Lion_Red | 19 | 4 | 7432 | 710 |

## cute/morning

| file | roots | clips | loop s | tris | KB |
|---|---|---|---|---|---|
| cute_anim_kopi_shutter.glb | Cute_Kopi_Shutter | 1 | 6 | 1058 | 71 |
| cute_anim_poncho_rider.glb | Cute_Poncho_Rider | 4 | 2 | 1792 | 108 |
| cute_anim_roti_man.glb | Cute_Roti_Man | 3 | 2 | 1872 | 110 |
| cute_morning_static.glb | Cute_School_Bus | 0 |  | 1450 | 90 |

## cute/school

| file | roots | clips | loop s | tris | KB |
|---|---|---|---|---|---|
| cute_anim_crossing_guard.glb | Cute_Crossing_Guard | 5 | 4 | 1336 | 88 |
| cute_school_clinic.glb | Cute_Clinic_Front, Cute_Pharmacy_Blade, Cute_Pharmacy_Fascia, Cute_School_Canteen | 0 |  | 9510 | 664 |

## cute/shop

| file | roots | clips | loop s | tris | KB |
|---|---|---|---|---|---|
| cute_shop_details.glb | Cute_Fascia_Biriyani, Cute_Fascia_NasiLemak, Cute_Fascia_Restoran, Cute_Interior_Kopitiam, Cute_Interior_Sundry, Cute_Interior_Tailor, Cute_Sign_Chinese, Cute_Sign_Jawi, Cute_Sign_Mamak, Cute_Sign_Sundry, Cute_Sign_Tamil, Cute_Upper_Window_A, Cute_Upper_Window_B, Cute_Upper_Window_Dark | 0 |  | 13616 | 1150 |

## cute/station

| file | roots | clips | loop s | tris | KB |
|---|---|---|---|---|---|
| cute_anim_escalator.glb | Cute_Escalator | 23 | 2 | 3720 | 248 |
| cute_anim_lift.glb | Cute_Lift | 3 | 4 | 1728 | 104 |
| cute_anim_psd.glb | Cute_PSD | 9 | 6 | 3888 | 230 |
| cute_station_static.glb | Cute_Bench_Steel, Cute_Bench_Timber, Cute_Kiosk, Cute_Wayfinding_Pillar | 0 |  | 3572 | 237 |

## cute/transit

| file | roots | clips | loop s | tris | KB |
|---|---|---|---|---|---|
| cute_anim_commuter_phone.glb | Cute_Commuter_Phone | 4 | 2 | 1528 | 92 |
| cute_anim_commuter_walk_phone.glb | Cute_Commuter_WalkPhone | 4 | 1 | 1528 | 89 |
| cute_anim_delivery_rider.glb | Cute_Delivery_Rider | 3 | 2 | 1872 | 110 |
| cute_anim_ehail_car.glb | Cute_Ehail_Car | 6 | 6 | 1504 | 97 |
| cute_anim_feeder_bus.glb | Cute_Feeder_Bus_Doors | 6 | 5 | 1456 | 92 |
| cute_anim_ticket_gantry.glb | Cute_Ticket_Gantry | 5 | 4 | 936 | 64 |

## cute/transit/skinned

| file | roots | clips | loop s | tris | KB |
|---|---|---|---|---|---|
| cute_anim_commuter_phone.glb | Cute_Commuter_Phone | 4 | 2 | 1528 | 150 |
| cute_anim_commuter_walk_phone.glb | Cute_Commuter_WalkPhone | 4 | 1 | 1528 | 147 |
| cute_anim_delivery_rider.glb | Cute_Delivery_Rider | 3 | 2 | 1872 | 180 |
| cute_anim_ehail_car.glb | Cute_Ehail_Car | 6 | 6 | 1504 | 148 |
| cute_anim_feeder_bus.glb | Cute_Feeder_Bus_Doors | 6 | 5 | 1456 | 142 |

## cute/weekend

| file | roots | clips | loop s | tris | KB |
|---|---|---|---|---|---|
| cute_anim_bubbles.glb | Cute_Bubble_Seller | 11 | 4 | 1568 | 118 |
| cute_anim_busker.glb | Cute_Busker | 4 | 4 | 2300 | 138 |
| cute_anim_cyclists_weekend.glb | Cute_Cyclist_Blue, Cute_Cyclist_Kid, Cute_Cyclist_Red | 15 | 2 | 2724 | 179 |
| cute_anim_joggers.glb | Cute_Jogger_A, Cute_Jogger_B, Cute_Jogger_C | 15 | 1 | 3336 | 190 |
| cute_popup_stalls.glb | Cute_Bunting, Cute_Popup_Balloon, Cute_Popup_Craft, Cute_Popup_Fruit, Cute_Popup_Kopi | 0 |  | 8672 | 485 |

## cute/weekend/skinned

| file | roots | clips | loop s | tris | KB |
|---|---|---|---|---|---|
| cute_anim_bubbles.glb | Cute_Bubble_Seller | 11 | 4 | 1568 | 170 |
| cute_anim_busker.glb | Cute_Busker | 4 | 4 | 2300 | 220 |
| cute_anim_cyclists_weekend.glb | Cute_Cyclist_Blue, Cute_Cyclist_Kid, Cute_Cyclist_Red | 15 | 2 | 2724 | 260 |
| cute_anim_joggers.glb | Cute_Jogger_A, Cute_Jogger_B, Cute_Jogger_C | 15 | 1 | 3336 | 315 |

## library

| file | roots | clips | loop s | tris | KB |
|---|---|---|---|---|---|
| kl_active_travel_pack.glb | KL_Bikeshare_Dock, KL_Cargo_Bike, KL_Kick_Scooter | 0 |  | 2564 | 140 |
| kl_cars_pack.glb | KL_Hatch_Cobalt, KL_Hatch_Red, KL_MPV_Sand, KL_Pickup_Emerald, KL_Sedan_Taxi, KL_Sedan_White | 0 |  | 4624 | 281 |
| kl_fivefootway_pair.glb | KL_FiveFootWay_After, KL_FiveFootWay_Before | 0 |  | 4480 | 407 |
| kl_hawker_pack.glb | KL_Cendol_Cart, KL_Kopitiam_Corner, KL_Plastic_Stool_Set, KL_Satay_Grill | 0 |  | 3300 | 130 |
| kl_island_bus_stop.glb | KL_Island_Bus_Stop | 0 |  | 6056 | 364 |
| kl_lrt_train_set.glb | KL_LRT_Kelana | 0 |  | 1256 | 47 |
| kl_motorbike_pack.glb | KL_Delivery_Rider, KL_Moto_Family, KL_Motorbike_Row | 0 |  | 5808 | 319 |
| kl_mrt_train.glb | KL_MRT_Train | 0 |  | 2952 | 119 |
| kl_protected_bike_lane.glb | KL_Protected_Bike_Lane | 0 |  | 2700 | 190 |
| kl_rain_fx.glb | KL_Puddle_Splashes, KL_Rain_Volume, KL_Roof_Drips, KL_Umbrellas | 0 |  | 3192 | 151 |
| kl_residential.glb | KL_Flat_Block_PPR, KL_Rumah_Teres_Row | 0 |  | 8244 | 687 |
| kl_skyline_towers.glb | KL_Skyline_Towers | 0 |  | 1040 | 75 |
| kl_street_furniture.glb | KL_Street_Furniture | 0 |  | 902 | 68 |
| kl_tropical_flora.glb | KL_Angsana_Tree, KL_Bamboo_Clump, KL_Coconut_Palm, KL_Frangipani, KL_Hibiscus_Hedge, KL_Pot_Plants, KL_Travellers_Palm | 0 |  | 12924 | 333 |
| kl_viaduct_station.glb | KL_Viaduct_Station | 0 |  | 4524 | 230 |
