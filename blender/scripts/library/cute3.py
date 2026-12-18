"""Cute round 4: masjid, kampung stilt house, sedan, compact hatch, feeder bus, clock tower, food trucks."""
import sys, os, math; sys.path.insert(0, os.path.dirname(__file__))
import kl; from kl import *
from cute import P, wheel, car

def masjid():
    a = Asset("Cute_Masjid"); p = P()
    a.rbox(p["white"], 0, 0, 0, 14, 4.5, 11, 0.5); a.rbox(p["cream"], 0, 4.4, 0, 14.6, 0.4, 11.6, 0.15)
    a.cyl(p["white"], 0, 4.8, 0, 3.6, 1.2, seg=14); a.sph(p["blue"], 0, 5.9, 0, 3.7, 3.0, 3.7, seg=14); a.cyl(p["gold"], 0, 8.8, 0, 0.1, 1.4, seg=6); a.sph(p["gold"], 0, 10.2, 0, 0.28, seg=6)
    for sx in (-4.6, 4.6): a.sph(p["blue"], sx, 5.1, 3.0, 1.1, 0.9, 1.1, seg=9)
    for i in range(6): a.rbox(p["glass"], -5.5 + i * 2.2, 0.5, 5.55, 1.3, 2.8, 0.2, 0.55)
    for sx in (-8.2, 8.2):
        a.rbox(p["white"], sx, 0, 4.6, 1.6, 9.5, 1.6, 0.3); a.rbox(p["gold"], sx, 9.5, 4.6, 2.0, 0.35, 2.0, 0.1); a.sph(p["green"], sx, 10.2, 4.6, 0.85, 1.1, 0.85, seg=8); a.cyl(p["gold"], sx, 11.2, 4.6, 0.05, 1.0, seg=5)
    return a

def kampung():
    a = Asset("Cute_Kampung_House"); p = P(); wood = mat("Cute_Timber", "#B27A4B", 0.8); dk = mat("Cute_Timber_Dark", "#7A4E2E", 0.8)
    for sx in (-2.4, 0, 2.4):
        for sz in (-1.8, 1.8): a.cyl(dk, sx, 0, sz, 0.16, 2.0, seg=7)
    a.rbox(dk, 0, 2.0, 0, 6.4, 0.3, 4.8, 0.08)
    a.rbox(wood, 0, 2.3, -0.4, 5.6, 2.2, 4.0, 0.15); a.rbox(p["glass"], -1.6, 3.0, 1.62, 1.1, 1.1, 0.12, 0.2, seg=1); a.rbox(p["glass"], 1.6, 3.0, 1.62, 1.1, 1.1, 0.12, 0.2, seg=1)
    a.rbox(dk, 0, 2.3, 1.62, 1.0, 1.8, 0.12, 0.1)
    a.cyl(p["pink"], 0, 4.5, -0.4, 4.9, 2.2, r2=0.2, seg=4, ry=45)                        # pyramid roof
    a.rbox(wood, 0, 2.3, 3.0, 5.2, 0.25, 1.4, 0.06)                                       # veranda
    for k in range(5): a.link(dk, (-2.3 + k * 1.15, 2.5, 3.5), (-2.3 + k * 1.15, 3.2, 3.5), 0.03, 4)
    for k in range(5): a.box(dk, 0, 0.0 + 0.4 + k * 0.28, 3.9 + (4 - k) * 0.26, 1.2, 0.08, 0.28) if False else a.box(dk, 0, 0.4 * k, 4.2 - 0.26 * k * 0 + 0.3 * (5 - k) * 0 + 0.3 * (5 - k), 1.2, 0.1, 0.3)
    a.sph(p["leaf"], 3.9, 0.9, 1.5, 0.8, 0.8, 0.8, seg=7); a.cyl(p["bark"], 3.9, 0, 1.5, 0.12, 0.8, seg=5)
    return a

def saga():
    a = car("Cute_Saga_Sedan", "#8B1E2B", "sedan"); p = P()
    a.rbox(mat("Cute_Chrome", "#E4E8EE", 0.3, 0.6), 0, 0.55, 1.82, 0.8, 0.18, 0.08, 0.05)
    a.rbox(mat("Cute_Car_Saga_Boot", "#8B1E2B", 0.4, 0.1), 0, 0.95, -1.3, 1.5, 0.3, 0.9, 0.12)       # defined boot
    return a

def compact():
    a = car("Cute_Compact_Hatch", "#F7CF6B", "hatch")
    a.rbox(mat("Cute_Stripe_White", "#F7F4EE", 0.5), 0, 1.38, 0.0, 0.3, 0.05, 2.9, 0.02)
    return a

def feeder():
    a = Asset("Cute_Feeder_Bus"); p = P()
    a.rbox(p["green"], 0, 0.5, 0, 2.5, 1.1, 6.6, 0.35); a.rbox(p["white"], 0, 1.5, 0, 2.4, 1.7, 6.4, 0.4)
    a.rbox(p["glass"], 0, 1.85, 0, 2.52, 0.9, 5.6, 0.25); a.rbox(p["glass"], 0, 1.7, 3.25, 2.1, 1.2, 0.2, 0.2)
    a.rbox(p["gold"], 0, 2.9, 3.2, 1.6, 0.3, 0.1, 0.08)
    for sx in (-0.8, 0.8): a.sph(p["lamp"], sx, 0.9, 3.35, 0.22, 0.22, 0.1, seg=8)
    for z in (2.0, -2.0):
        for sx in (-1, 1): wheel(a, p, sx * 1.15, 0.55, z, 0.55)
    return a

def clock():
    a = Asset("Cute_Clock_Tower"); p = P()
    a.rbox(p["cream"], 0, 0, 0, 4.0, 2.0, 4.0, 0.3); a.rbox(p["yel"], 0, 2.0, 0, 3.0, 5.2, 3.0, 0.25)
    a.rbox(p["white"], 0, 7.2, 0, 3.8, 0.5, 3.8, 0.15); a.rbox(p["white"], 0, 7.7, 0, 3.4, 3.0, 3.4, 0.25)
    for ry in (0, 90):
        a.push(0, 9.2, 0, ry); a.cyl(p["dark"], 0, 0, 1.75, 1.15, 0.12, seg=16, rx=90, c=True); a.cyl(p["white"], 0, 0, 1.8, 1.0, 0.1, seg=16, rx=90, c=True)
        a.box(p["dark"], 0, 0, 1.87, 0.1, 0.8, 0.05); a.box(p["dark"], 0.3, -0.05, 1.87, 0.6, 0.1, 0.05); a.pop()
    a.cyl(p["red"], 0, 10.7, 0, 2.3, 1.8, r2=0.1, seg=4, ry=45); a.sph(p["gold"], 0, 12.7, 0, 0.3, seg=6)
    for sx in (-1, 1):
        for sz in (-1, 1): a.rbox(p["white"], sx * 1.5, 7.7, sz * 1.5, 0.4, 3.0, 0.4, 0.08)
    a.rbox(p["glass"], 0, 0.3, 2.05, 1.6, 1.4, 0.1, 0.4)
    return a

def foodtruck(name, color, awn):
    a = Asset(name); p = P(); body = mat("Cute_Truck_" + name, color, 0.5, 0.1); aw = mat("Cute_Awning_" + name, awn, 0.6)
    a.rbox(body, 0, 0.5, -0.5, 2.5, 2.6, 4.2, 0.4); a.rbox(body, 0, 0.5, 2.1, 2.4, 1.3, 1.6, 0.4); a.rbox(p["glass"], 0, 1.35, 2.75, 2.1, 0.8, 0.1, 0.2)
    a.rbox(p["white"], 1.27, 1.2, -0.7, 0.1, 1.0, 2.4, 0.08)                           # serving hatch
    a.rbox(aw, 1.7, 2.35, -0.7, 1.1, 0.12, 2.8, 0.05, rz=-18)
    a.rbox(p["lamp"], 1.3, 2.2, -0.7, 0.05, 0.12, 2.4, 0.02); a.rbox(p["gold"], 0, 3.2, -0.5, 1.8, 0.5, 0.2, 0.1)   # roof sign
    for z in (2.0, -1.5):
        for sx in (-1, 1): wheel(a, p, sx * 1.05, 0.5, z, 0.5)
    for i in range(3): a.sph(p["red"], 1.0 + 0.0, 1.0, -1.6 + i * 0.4, 0.07, seg=5) if False else None
    return a

BUILD = {"cute_masjid": [masjid], "cute_kampung_house": [kampung], "cute_saga_sedan": [saga], "cute_compact_hatch": [compact], "cute_feeder_bus": [feeder], "cute_clock_tower": [clock],
         "cute_food_trucks": lambda: [foodtruck("Cute_Foodtruck_Red", "#E8333F", "#F7CF6B"), foodtruck("Cute_Foodtruck_Mint", "#6CCFA8", "#E8333F")]}
if __name__ == "__main__":
    for n, b in BUILD.items():
        kl.reset(); items = b() if callable(b) and not isinstance(b, list) else [x() for x in b]
        if n == "cute_food_trucks":
            for i, a in enumerate(items): [kl.bmesh.ops.transform(bm, matrix=kl._T(i * 4.5, 0, 0), verts=bm.verts) for bm in a.bms.values()]
        roots = [x.finish() for x in items]; os.makedirs(sys.argv[1], exist_ok=True)
        sz = kl.export(roots, os.path.join(sys.argv[1], n + ".glb")); print(f"OK {n}: {sz/1024:.0f} KB, {[(r.name, r['tris']) for r in roots]}")
