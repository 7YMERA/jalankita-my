"""Writes render configs for contact sheets + hero scenes. usage: python scenes.py GLBDIR OUTDIR > cfg.json"""
import sys, json
G, O = sys.argv[1], sys.argv[2]
ex = "/home/claude/kakilima-my/assets/models/"
def g(n): return f"{G}/{n}.glb"
cfgs = []
def asset(name, out, files=None, az=35, el=18, lens=40, fit=0.95, time="day", ground="studio", res=(1200, 800), s=40, **kw):
    cfgs.append(dict(files=files or [{"path": g(name)}], frame=dict(az=az, el=el, lens=lens, fit=fit, **kw.pop("fkw", {})), time=time, ground=ground, res=list(res), samples=s, out=f"{O}/assets/{out}.png", **kw))
asset("kl_mrt_train", "mrt-train", az=55, el=14, fit=0.72, ground="paving")
asset("kl_lrt_train_set", "lrt-train", az=55, el=14, fit=0.78, ground="paving")
asset("kl_viaduct_station", "viaduct-station", az=50, el=17, time="golden", ground="paving", fit=0.8)
asset("kl_island_bus_stop", "island-bus-stop", az=-35, el=30, time="golden", ground="paving", fit=0.85)
asset("kl_protected_bike_lane", "protected-bike-lane", az=-30, el=28, ground="paving", fit=0.95)
asset("kl_fivefootway_pair", "fivefootway-before-after", az=50, el=18, ground="paving", fit=0.7)
asset("kl_street_furniture", "street-furniture", az=-15, el=14, ground="studio", fit=0.8)
asset("kl_cars_pack", "cars-pack", az=30, el=14, ground="road", fit=0.95)
asset("kl_motorbike_pack", "motorbike-pack", az=35, el=15, ground="road", fit=0.95)
asset("kl_active_travel_pack", "active-travel-pack", az=35, el=15, ground="paving", fit=0.95)
asset("kl_tropical_flora", "tropical-flora", az=10, el=8, ground="grass", fit=0.82, time="golden")
asset("kl_hawker_pack", "hawker-pack", az=25, el=14, ground="paving", fit=0.85, time="golden")
asset("kl_rain_fx", "rain-fx", az=20, el=12, ground="wet", time="rain", fit=0.85)
asset("kl_residential", "residential", az=50, el=14, ground="grass", fit=0.8)
asset("kl_skyline_towers", "skyline-towers", az=20, el=8, ground="grass", time="golden", fit=0.9)
json.dump(cfgs, sys.stdout)
