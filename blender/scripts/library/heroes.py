"""Hero scene configs. usage: python heroes.py GLBDIR OUTDIR > heroes.json"""
import sys, json
G, O = sys.argv[1], sys.argv[2]
ex = "/home/claude/kakilima-my/assets/models/"
g = lambda n: f"{G}/{n}.glb"
F = lambda n, at=(0, 0, 0), ry=0, only=None, **k: dict(path=g(n), at=at, ry=ry, **({"only": only} if only else {}), **k)
E = lambda n, at=(0, 0, 0), ry=0, only=None: dict(path=ex + n + ".glb", at=at, ry=ry, **({"only": only} if only else {}))
palm = lambda x, z, off=0, n="KL_Coconut_Palm": F("kl_tropical_flora", (x - off, 0, z), only=[n])
cfgs = []

# 1. Golden hour boulevard: island bus stop, viaduct, towers
boul = [F("kl_island_bus_stop"), F("kl_viaduct_station", (36, 0, 0)), F("kl_mrt_train", (39, 8.75, -5)),
        F("kl_skyline_towers", (30, 0, 230), 180), F("kl_residential", (80, 0, 40), -90, only=["KL_Flat_Block_PPR"]),
        F("kl_residential", (-40, 0, 70), 90, only=["KL_Rumah_Teres_Row"]),
        E("rapidkl_750_bus", (-5.2, 0, -3)),
        F("kl_motorbike_pack", (3.9, 0, -9), only=["KL_Delivery_Rider"]), F("kl_motorbike_pack", (4.7, 0, 4), only=["KL_Moto_Family"]),
        F("kl_cars_pack", (-9 + 4, 0, 8), only=["KL_Sedan_White"]), F("kl_cars_pack", (-9 + 12, 0, -6), only=["KL_Hatch_Cobalt"]),
        F("kl_active_travel_pack", (8.6, 0.12, -9), only=["KL_Cargo_Bike"]), F("kl_active_travel_pack", (9.6, 0.12, 10), only=["KL_Kick_Scooter"]),
        E("kl_pedestrians", (-1.4 + 6.5, 0.32, -10), only=["Ped_Student"]), E("kl_pedestrians", (12 + 6.5, 0.12, -2), only=["Ped_Grandmother"]),
        E("kl_pedestrians", (11.6 - 6.5 + 6.5 - 6.5, 0.12, 6), only=["Ped_Parent_Stroller"]),
        palm(15.2, -12), palm(15.2, 2), palm(15.2, 14), palm(-12, 12), palm(-12, -14)]
cfgs.append(dict(files=boul, cam=dict(pos=(-2.5, 2.6, -36), look=(7, 3.2, 12), lens=27), time="golden", ground="paving", res=[1920, 1080], samples=72, out=f"{O}/hero/01-golden-hour-boulevard.png", exposure=-1.1))

# 2. Rainy night five-foot way
night = [F("kl_fivefootway_pair", (0, 0, 0), only=["KL_FiveFootWay_After"]), F("kl_rain_fx", (0, 0, 0), only=["KL_Rain_Volume"]),
         F("kl_rain_fx", (0 - 16, 0, 5), only=["KL_Puddle_Splashes"]), F("kl_rain_fx", (0, 0, -9), only=["KL_Rain_Volume"]), F("kl_rain_fx", (0, 0, 9), only=["KL_Rain_Volume"]),
         F("kl_rain_fx", (3, 0, 3), only=["KL_Rain_Volume"]), F("kl_rain_fx", (3, 0, -3), only=["KL_Rain_Volume"]),
         F("kl_rain_fx", (1.0 - 22, 0, 0), only=["KL_Umbrellas"]) if False else F("kl_rain_fx", (3.2 - 22, 0, 2.5), only=["KL_Umbrellas"]),
         F("kl_hawker_pack", (-2.4, 0.12, -4.6), ry=90, only=["KL_Cendol_Cart"]) if False else F("kl_hawker_pack", (-1.6, 0.12, -4.6), 90, only=["KL_Cendol_Cart"]),
         F("kl_motorbike_pack", (4.1, 0, -2), only=["KL_Delivery_Rider"]), F("kl_cars_pack", (3.6 + 0, 0, 5), 0, only=["KL_Sedan_Taxi"])]
cfgs.append(dict(files=night, cam=dict(pos=(-0.2, 1.55, -9.2), look=(0.2, 1.7, 6), lens=26), time="night", ground="wet", res=[1920, 1080], samples=96, out=f"{O}/hero/02-rainy-night-fivefootway.png",
                 lights=[dict(pos=(-2.2, 2.1, -3), power=500), dict(pos=(-2.2, 2.1, 3), power=500), dict(pos=(-1.5, 3.1, 0), power=300, color="#FFE3B0"), dict(pos=(1.1, 1.8, -4.6), power=60, color="#FFC878"), dict(pos=(3, 4.5, 4), power=600, color="#FFF0D0")]))

# 3. Protected bike lane morning
bike = [F("kl_protected_bike_lane"), F("kl_street_furniture", (-12, 0, 1), only=["KL_Street_Furniture"]) if False else F("kl_street_furniture", (-2, 0, -0.5)),
        F("kl_active_travel_pack", (0.5 - 0, 0.14, -3.5), only=["KL_Cargo_Bike"]), F("kl_active_travel_pack", (1.8, 0.14, 2.5), 180, only=["KL_Kick_Scooter"]),
        E("kl_bicycle_rider", (-0.2, 0.14, 4), 180), E("kl_pedestrians", (5.2 + 6.5, 0.14, 1), only=["Ped_Worker"]),
        F("kl_cars_pack", (-4 + 4, 0, 3), only=["KL_MPV_Sand"]), palm(6.0, -4.5), F("kl_motorbike_pack", (-3.7, 0, -4), only=["KL_Moto_Family"])]
cfgs.append(dict(files=bike, cam=dict(pos=(-9, 2.6, -11), look=(1.5, 0.9, 1.5), lens=34), time="day", ground="paving", res=[1920, 1080], samples=64, out=f"{O}/hero/03-protected-bike-lane-morning.png"))

# 4. Viaduct station + train, golden hour, wide
sta = [F("kl_viaduct_station"), F("kl_mrt_train", (3, 8.75, 2)), F("kl_skyline_towers", (-10, 0, -220), 0), F("kl_tropical_flora", (-12, 0, -50 + 6), only=["KL_Angsana_Tree"]),
       F("kl_residential", (-70, 0, 20), 90, only=["KL_Flat_Block_PPR"]), palm(14, -46, 0), palm(18, -34), palm(-15, 20), palm(-18, 36)]
cfgs.append(dict(files=sta, cam=dict(pos=(-14, 7.5, 30), look=(3, 9.2, -8), lens=34), time="golden", ground="paving", res=[1920, 1080], samples=72, out=f"{O}/hero/04-viaduct-station-golden.png", exposure=-1.1))

# 5. Five-foot way before / after (two matching shots, joined into one image by compose.py)
for tag, nm in (("before", "KL_FiveFootWay_Before"), ("after", "KL_FiveFootWay_After")):
    cfgs.append(dict(files=[F("kl_fivefootway_pair", only=[nm])], cam=dict(pos=(7.5, 1.7, -9.5), look=(-1.0, 1.5, 0.5), lens=24), time="day", ground="paving",
                     res=[1280, 1080], samples=64, out=f"{O}/hero/05-fivefootway-{tag}.png"))

# 6. Hawker evening
hk = [F("kl_hawker_pack", (-7, 0, 0), only=["KL_Cendol_Cart"]), F("kl_hawker_pack", (-14, 0, 2), only=["KL_Satay_Grill"]), F("kl_hawker_pack", (-14, 0, 0), only=["KL_Kopitiam_Corner"]) if False else F("kl_hawker_pack", (-14, 0, -1), only=["KL_Kopitiam_Corner"]),
      F("kl_hawker_pack", (-21 - 0, 0, 5), 20, only=["KL_Plastic_Stool_Set"]), F("kl_street_furniture", (-8, 0, 3.5), only=["KL_Street_Furniture"]) if False else F("kl_street_furniture", (-6, 0, 5)),
      F("kl_fivefootway_pair", (-4, 0, -9), ry=90, only=["KL_FiveFootWay_After"]), palm(8, 3), F("kl_cars_pack", (-4 + 4, 0, 12), 90, only=["KL_Hatch_Red"])]
cfgs.append(dict(files=hk, cam=dict(pos=(-3, 2.2, 14), look=(0, 1.2, -1), lens=32), time="golden", ground="paving", res=[1920, 1080], samples=64, out=f"{O}/hero/06-hawker-corner-dusk.png", exposure=-1.2,
                 lights=[dict(pos=(0, 2.6, 2), power=300, color="#FFC878")]))
json.dump(cfgs, sys.stdout)
