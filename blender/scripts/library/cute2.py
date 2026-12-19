"""Cute round 3: more Malaysian street pieces + road tiles."""
import sys, os, math; sys.path.insert(0, os.path.dirname(__file__))
import kl; from kl import *
from cute import P, wheel, car

def trishaw():
    a = Asset("Cute_Trishaw"); p = P()
    for z in (0.9, -0.9): wheel(a, p, 0, 0.4, z, 0.4, 0.12)
    a.rbox(p["red"], 0, 0.5, -0.9, 1.2, 0.35, 1.6, 0.12)
    a.rbox(p["gold"], 0, 0.85, -1.0, 1.1, 0.45, 1.1, 0.15)
    a.sph(p["pink"], 0, 1.5, -1.0, 0.75, 0.45, 0.8, seg=10)                       # canopy
    a.sph(p["skin2"], 0, 1.75, 0.4, 0.2, 0.2, 0.19, seg=8); a.rbox(p["blue"], 0, 0.95, 0.35, 0.4, 0.6, 0.25, 0.1)
    a.link(p["dark"], (0, 0.4, 0.9), (0, 1.0, 0.5), 0.05); a.sph(p["leaf"], 0, 1.9, 0.4, 0.24, 0.1, 0.24, seg=8)
    return a

def temple():
    a = Asset("Cute_Chinese_Temple"); p = P()
    a.rbox(p["red"], 0, 0, 0, 8, 3.4, 6, 0.3)
    for k, (w, y) in enumerate(((9.6, 3.2), (7.6, 4.6))):
        a.rbox(p["gold"], 0, y, 0, w, 0.45, w * 0.8, 0.2); a.rbox(p["pink"], 0, y + 0.4, 0, w - 0.8, 0.5, w * 0.8 - 0.8, 0.2)
    a.rbox(p["red"], 0, 4.4, 0, 5.2, 1.4, 4.0, 0.2); a.cyl(p["gold"], 0, 6.2, 0, 0.1, 1.0, seg=6)
    a.rbox(p["dark"], 0, 0, 3.05, 2.2, 2.6, 0.2, 0.2)
    for sx in (-3, 3): a.cyl(p["gold"], sx, 0, 3.4, 0.28, 3.2, seg=9)
    for i in range(5): a.sph(p["red"], -3 + i * 1.5, 2.8, 3.8, 0.3, 0.38, 0.3, seg=8); a.cyl(p["gold"], -3 + i * 1.5, 2.2, 3.8, 0.04, 0.3, seg=4)
    return a

def gopuram():
    a = Asset("Cute_Gopuram"); p = P()
    cols = (p["red"], p["gold"], p["blue"], p["teal"], p["pink"], p["leaf2"])
    for i in range(6):
        w = 7.0 - i * 1.0; a.rbox(cols[i], 0, i * 1.5, 0, w, 1.4, w * 0.55, 0.2); a.rbox(p["white"], 0, i * 1.5 + 1.3, 0, w + 0.3, 0.22, w * 0.55 + 0.3, 0.06)
        for k in range(max(1, int(w // 1.4))): a.sph(p["white"], -w / 2 + 0.8 + k * 1.3 * (w - 1.6) / max(1, (int(w // 1.4) * 1.3)), i * 1.5 + 0.7, w * 0.275 + 0.05, 0.28, 0.4, 0.12, seg=6)
    a.rbox(p["gold"], 0, 9.0, 0, 3.0, 0.8, 1.3, 0.2); a.sph(p["gold"], 0, 9.9, 0, 0.4, seg=6)
    a.rbox(p["dark"], 0, 0, 1.95, 1.6, 2.0, 0.3, 0.2)
    return a

def flats():
    a = Asset("Cute_PPR_Flats"); p = P()
    a.rbox(p["cream"], 0, 0, 0, 20, 17, 5.5, 0.5)
    for f in range(6):
        y = 2.0 + f * 2.5; a.rbox(p["white"], 0, y - 0.2, 2.9, 20.4, 0.35, 1.0, 0.08, seg=1)
        for k in range(6):
            x = -8.2 + k * 3.3
            a.rbox(p["glass"], x, y + 0.5, 2.75, 1.6, 1.1, 0.15, 0.12, seg=1)
            c = (p["red"], p["white"], p["gold"], p["blue"], p["leaf2"], p["white"])[(f + k) % 6]
            a.rbox(c, x + 1.3, y + 0.4, 3.4, 0.9, 0.7, 0.15, 0.04, seg=1)               # laundry
    a.rbox(p["blue"], 0, 17, 0, 8, 1.6, 4.5, 0.3); a.rbox(p["red"], -9.5, 0, 2.8, 1.8, 17, 0.35, 0.15)
    return a

def terrace():
    a = Asset("Cute_Terrace_Houses"); p = P()
    for i, c in enumerate((p["cream"], p["teal"], p["yel"], p["leaf2"])):
        x = (i - 1.5) * 4.6
        a.rbox(c, x, 0, 0, 4.4, 4.0, 6, 0.3); a.rbox(p["pink"], x, 3.8, 0, 4.8, 0.5, 6.6, 0.2); a.rbox(p["pink"], x, 4.2, 0, 3.4, 0.8, 5.4, 0.2)
        a.rbox(p["glass"], x - 0.9, 2.2, 3.05, 1.2, 1.1, 0.12, 0.2); a.rbox(p["dark"], x + 1.0, 0, 3.05, 1.0, 2.0, 0.15, 0.1)
        a.rbox(p["white"], x, 0, 4.1, 4.2, 0.35, 2.0, 0.1); a.sph(p["leaf"], x - 1.3, 0.6, 4.6, 0.45, 0.4, 0.45, seg=7)
        if i % 2 == 0: a.rbox(mat("Cute_Porch_Car" + str(i), "#E8333F" if i == 0 else "#1F66D1", 0.5), x, 0.35, 5.1, 1.5, 0.7, 2.6, 0.25)
    return a

def cendol():
    a = Asset("Cute_Cendol_Cart"); p = P()
    a.rbox(p["blue"], 0, 0.45, 0, 1.6, 0.9, 1.0, 0.2); a.rbox(p["white"], 0, 1.35, 0, 1.7, 0.1, 1.1, 0.04)
    for sx in (-1, 1): wheel(a, p, sx * 0.85, 0.35, 0, 0.35, 0.1)
    a.cyl(p["white"], 0, 1.4, 0, 0.04, 1.6, seg=6); a.cyl(p["red"], 0, 2.9, 0, 1.4, 0.4, r2=0.05, seg=10)
    for k in range(3): a.cyl(p["leaf2"], -0.5 + k * 0.5, 1.45, 0.1, 0.18, 0.16, seg=8); a.sph(p["white"], -0.5 + k * 0.5, 1.65, 0.1, 0.17, 0.1, 0.17, seg=6)
    return a

def satay():
    a = Asset("Cute_Satay_Cart"); p = P()
    a.rbox(p["dark"], 0, 0.7, 0, 1.8, 0.4, 0.7, 0.1); a.rbox(mat("Cute_Ember", "#FF6A1A", 0.5, emit="#FF5A10", es=2.0), 0, 1.05, 0, 1.6, 0.06, 0.5, 0.02)
    for sx in (-0.8, 0.8):
        for sz in (-0.25, 0.25): a.cyl(p["hub"], sx, 0, sz, 0.05, 0.7, seg=6)
    for k in range(8): a.link(p["bark"], (-0.7 + k * 0.2, 1.15, -0.3), (-0.7 + k * 0.2, 1.15, 0.3), 0.02, 4); a.rbox(p["red"], -0.7 + k * 0.2, 1.12, 0.0, 0.1, 0.07, 0.2, 0.02)
    a.rbox(p["gold"], 0, 2.0, -0.2, 2.2, 0.12, 1.2, 0.04, rx=8)
    return a

def flagpole():
    a = Asset("Cute_Flag_Pole"); p = P()
    a.cyl(p["hub"], 0, 0, 0, 0.1, 8.0, seg=6); a.sph(p["gold"], 0, 8.1, 0, 0.16, seg=6)
    for k in range(14):
        c = p["red"] if k % 2 == 0 else p["white"]; a.box(c, 0.95, 7.7 - k * 0.12, 0, 1.9, 0.12, 0.05)
    a.box(p["blue"], 0.5, 6.86, 0, 1.0, 0.96, 0.06); a.sph(p["gold"], 0.5, 7.34, 0.05, 0.22, 0.22, 0.02, seg=8); a.sph(p["blue"], 0.56, 7.34, 0.08, 0.19, 0.19, 0.02, seg=8)
    return a

def lanterns():
    a = Asset("Cute_Lantern_String"); p = P()
    for sx in (-4, 4): a.cyl(p["hub"], sx, 0, 0, 0.08, 4.0, seg=6)
    for i in range(9):
        t = (i + 0.5) / 9; x = -4 + 8 * t; y = 3.8 - 0.6 * math.sin(math.pi * t)
        c = (mat("Cute_Lantern_Red", "#E8333F", 0.5, emit="#E8333F", es=1.2), mat("Cute_Lantern_Gold", "#FFB259", 0.5, emit="#FFB259", es=1.2))[i % 2]
        a.sph(c, x, y - 0.35, 0, 0.32, 0.4, 0.32, seg=8); a.cyl(p["gold"], x, y - 0.8, 0, 0.04, 0.2, seg=4)
    return a

def traffic_light():
    a = Asset("Cute_Traffic_Light"); p = P()
    a.cyl(p["dark"], 0, 0, 0, 0.1, 3.4, seg=7); a.rbox(p["dark"], 0, 2.8, 0.1, 0.45, 1.1, 0.35, 0.1)
    for k, c in enumerate(("#E8333F", "#FFB259", "#2EEA7A")): a.sph(mat("Cute_Sig_" + c, c, 0.4, emit=c, es=1.5 if k != 1 else 0.2), 0, 3.1 - k * 0.3, 0.3, 0.12, 0.12, 0.05, seg=6)
    return a

def road_straight():
    a = Asset("Cute_Road_Straight"); p = P(); asph = mat("Cute_Asphalt", "#4B5159", 0.9); line = p["white"]
    a.rbox(asph, 0, -0.2, 0, 12, 0.2, 12, 0.02); a.rbox(mat("Cute_Pavement", "#D5C9AE", 0.85), -7.2, -0.2, 0, 2.4, 0.4, 12, 0.05); a.rbox(mat("Cute_Pavement", "#D5C9AE", 0.85), 7.2, -0.2, 0, 2.4, 0.4, 12, 0.05)
    for k in range(3): a.box(line, 0, 0.0, -4 + k * 4, 0.25, 0.02, 2.0)
    for sx in (-5.6, 5.6): a.box(line, sx, 0.0, 0, 0.15, 0.02, 12)
    return a

def road_crossing():
    a = Asset("Cute_Road_Crossing"); p = P(); asph = mat("Cute_Asphalt", "#4B5159", 0.9)
    a.rbox(asph, 0, -0.2, 0, 12, 0.2, 12, 0.02); a.rbox(mat("Cute_Pavement", "#D5C9AE", 0.85), -7.2, -0.2, 0, 2.4, 0.4, 12, 0.05); a.rbox(mat("Cute_Pavement", "#D5C9AE", 0.85), 7.2, -0.2, 0, 2.4, 0.4, 12, 0.05)
    for k in range(9): a.box(p["white"], -4.6 + k * 1.15, 0.0, 0, 0.6, 0.02, 3.6)
    return a

def petrol():
    a = Asset("Cute_Petrol_Station"); p = P()
    a.rbox(p["white"], 0, 4.3, 0, 12, 0.7, 8, 0.25); a.rbox(p["red"], 0, 4.3, 4.05, 12, 0.7, 0.2, 0.1)
    for sx in (-4.5, 4.5): a.rbox(p["white"], sx, 0, -2.5, 0.8, 4.3, 0.8, 0.2)
    for sx in (-2.2, 2.2): a.rbox(p["red"], sx, 0, 0, 1.0, 1.9, 0.8, 0.2); a.rbox(p["glass"], sx, 1.2, 0.42, 0.6, 0.4, 0.05, 0.05)
    a.rbox(p["cream"], 0, 0, -3.8, 9, 3.2, 3, 0.3)
    return a

def kite_wau():
    a = Asset("Cute_Wau_Kite"); p = P()
    a.rbox(p["red"], 0, 2.0, 0, 1.6, 1.6, 0.05, 0.1, rz=45); a.rbox(p["gold"], 0, 2.0, 0.03, 1.0, 1.0, 0.05, 0.08, rz=45); a.rbox(p["blue"], 0, 2.0, 0.06, 0.45, 0.45, 0.05, 0.05, rz=45)
    for k in range(4): a.rbox(p[("red", "gold", "blue", "leaf2")[k]], 0, 1.2 - k * 0.35, 0, 0.18, 0.18, 0.05, 0.04, rz=45)
    return a

BUILD = {"cute_trishaw": [trishaw], "cute_chinese_temple": [temple], "cute_gopuram": [gopuram], "cute_ppr_flats": [flats], "cute_terrace_houses": [terrace],
         "cute_cendol_cart": [cendol], "cute_satay_cart": [satay], "cute_flag_pole": [flagpole], "cute_lantern_string": [lanterns], "cute_traffic_light": [traffic_light],
         "cute_road_straight": [road_straight], "cute_road_crossing": [road_crossing], "cute_petrol_station": [petrol], "cute_wau_kite": [kite_wau]}
if __name__ == "__main__":
    for n, b in BUILD.items():
        kl.reset(); roots = [x().finish() for x in b]; os.makedirs(sys.argv[1], exist_ok=True)
        sz = kl.export(roots, os.path.join(sys.argv[1], n + ".glb")); print(f"OK {n}: {sz/1024:.0f} KB, {[(r.name, r['tris']) for r in roots]}")
