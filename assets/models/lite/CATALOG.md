# Lite models (`assets/models/lite/`)

Frame-friendly versions of every model in `assets/models/` (except `kl_city_map`) and `assets/models/library/`, made by `blender/scripts/library/lite.py`: planar dissolve, collapse-decimate to a triangle budget, meshes joined per material per root (fewer draw calls), textures dropped, vertex/flat colours kept. Same filenames, nodes, scale and pivots, so they swap in 1:1. `meshopt/` copies need `MeshoptDecoder`.

| Model | Tris before | Tris after |
|---|---|---|
| `green_viaduct_module` | 18272 | 9507 |
| `kl_bicycle_rider` | 1324 | 630 |
| `kl_bike_ride_hub` | 11808 | 1476 |
| `kl_bus_interchange` | 2742 | 1600 |
| `kl_bus_shelter` | 3360 | 2224 |
| `kl_covered_walkway` | 2687 | 2164 |
| `kl_g3_after` | 13415 | 9112 |
| `kl_g3_before` | 9289 | 4112 |
| `kl_g3_park` | 12908 | 8318 |
| `kl_jejantas_bridge` | 23140 | 12629 |
| `kl_motorbike_rider` | 1264 | 600 |
| `kl_pedestrians` | 3556 | 1865 |
| `kl_sedan` | 4736 | 971 |
| `kl_shoplot_row` | 8646 | 3284 |
| `kl_station_grand` | 10511 | 4500 |
| `kl_station_old` | 7844 | 3914 |
| `kl_tod_blocks` | 19148 | 12763 |
| `lrt_train` | 7969 | 6374 |
| `malaysian_rain_tree` | 2044 | 1495 |
| `malaysian_shophouse_row` | 2892 | 1366 |
| `malaysian_street_life` | 4562 | 2180 |
| `rapidkl_750_bus` | 9390 | 2799 |
| `roadside_flower_planter` | 2714 | 2351 |
| `shared_space_plaza` | 5279 | 4104 |
| `tropical_tree_cluster` | 2536 | 1761 |
| `kl_active_travel_pack` | 2564 | 1022 |
| `kl_cars_pack` | 4624 | 1828 |
| `kl_fivefootway_pair` | 4480 | 2044 |
| `kl_hawker_pack` | 3300 | 1380 |
| `kl_island_bus_stop` | 6056 | 3249 |
| `kl_lrt_train_set` | 1256 | 500 |
| `kl_motorbike_pack` | 5808 | 3698 |
| `kl_mrt_train` | 2952 | 1236 |
| `kl_protected_bike_lane` | 2700 | 1315 |
| `kl_rain_fx` | 3192 | 1532 |
| `kl_residential` | 8244 | 7420 |
| `kl_skyline_towers` | 1040 | 500 |
| `kl_street_furniture` | 902 | 374 |
| `kl_tropical_flora` | 12924 | 7496 |
| `kl_viaduct_station` | 4524 | 2202 |
