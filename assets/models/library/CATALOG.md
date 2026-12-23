# KL asset library (`assets/models/library/`)

Generated headlessly with Blender 5.3 (`pip install bpy`), scripts in `blender/scripts/library/` (`build_all.sh` rebuilds everything).
Conventions match `assets/models/CATALOG.md`: glTF 2.0 GLB, +Y up, front faces +Z, base on y=0, palette from `docs/HANDOFF.md` (no purple/magenta).
Each file is a **pack of named root nodes**; pull one out with `scene.getObjectByName('KL_...')`. Pack roots may sit at showroom offsets along X (cars, flora, hawker, rain): reset `position.set(0,0,0)` before placing.
`meshopt/` holds the same files compressed with `gltf-transform meshopt` (about 3-4x smaller, needs `MeshoptDecoder`). Plain files load with the existing `loadGLB`.

| File | Root nodes | Size (plain / meshopt) | Notes |
|---|---|---|---|
| `kl_mrt_train.glb` | `KL_MRT_Train` | 119 KB / 31 KB | 3-car set, 65 m, white + cobalt + red stripe, facing +Z |
| `kl_lrt_train_set.glb` | `KL_LRT_Kelana` | 47 KB / 16 KB | 2-car narrow set with gold stripe, 39 m |
| `kl_viaduct_station.glb` | `KL_Viaduct_Station` | 230 KB / 58 KB | 70 m viaduct, deck y=8 m, island platform + screen doors, emerald canopy, stair + lift core; train sits at `y=8.75`, `x=±3` |
| `kl_island_bus_stop.glb` | `KL_Island_Bus_Stop` | 135 KB / 49 KB | 40 m module: cobalt bus lane, island + shelter + board, amber motorbike lane swinging round it, raised zebra, green two-way bike track, promenade, trees. Moto lane is `Moto_Lane_Amber`, bus lane `Bus_Lane_Cobalt` |
| `kl_protected_bike_lane.glb` | `KL_Protected_Bike_Lane` | 63 KB / 28 KB | 12 m tileable-ish module: bollard buffer, raised green track, hedge planter, footpath with tactile strip |
| `kl_fivefootway_pair.glb` | `KL_FiveFootWay_Before`, `KL_FiveFootWay_After` | 182 KB / 60 KB | Both roots at origin, 12 m along Z, shophouse facade on -X, street on +X. Before: cracked tiles, parked bikes, pole, wires, puddle. After: level terracotta, tactile strip, lights |
| `kl_street_furniture.glb` | `KL_Street_Furniture` | 42 KB / 26 KB | Lamp + banner, bench, recycling bins, bike rack, ped signal, bollards, BAS SAHAJA sign, bunting, kiosk |
| `kl_cars_pack.glb` | `KL_Hatch_Cobalt`, `KL_Hatch_Red`, `KL_Sedan_White`, `KL_Sedan_Taxi`, `KL_MPV_Sand`, `KL_Pickup_Emerald` | 111 KB / 46 KB | ~560-620 tris each, spaced 4 m on X |
| `kl_motorbike_pack.glb` | `KL_Motorbike_Row`, `KL_Delivery_Rider`, `KL_Moto_Family` | 110 KB / 47 KB | Underbone bikes; delivery rider has an emerald box |
| `kl_active_travel_pack.glb` | `KL_Cargo_Bike`, `KL_Kick_Scooter`, `KL_Bikeshare_Dock` | 73 KB / 40 KB | |
| `kl_hawker_pack.glb` | `KL_Cendol_Cart`, `KL_Satay_Grill`, `KL_Kopitiam_Corner`, `KL_Plastic_Stool_Set` | 130 KB / 59 KB | Emissive_Warm / Emissive_Ember glow at night |
| `kl_tropical_flora.glb` | `KL_Coconut_Palm`, `KL_Travellers_Palm`, `KL_Angsana_Tree`, `KL_Bamboo_Clump`, `KL_Hibiscus_Hedge`, `KL_Frangipani`, `KL_Pot_Plants` | 288 KB / 107 KB | |
| `kl_residential.glb` | `KL_Flat_Block_PPR`, `KL_Rumah_Teres_Row` | 448 KB / 97 KB | 15-storey flat block (front faces +X, laundry poles); 6-house terrace row (front faces +Z) |
| `kl_skyline_towers.glb` | `KL_Skyline_Towers` | 56 KB / 18 KB | 5 generic glass towers, 95-210 m, background use |
| `kl_rain_fx.glb` | `KL_Rain_Volume`, `KL_Puddle_Splashes`, `KL_Umbrellas`, `KL_Roof_Drips` | 151 KB / 37 KB | Rain volume is 14x9x14 m of alpha streaks (`Rain_Streak`, BLEND). Scroll it down in Y and wrap to animate |

Renders: `/mnt/project-files/kakilima-3d/` (contact sheets per asset, hero scenes, turntable).
