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
