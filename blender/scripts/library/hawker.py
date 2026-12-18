"""Hawker & everyday street life: cendol cart, satay grill, kopitiam corner, plastic stool set, ice-kacang umbrella."""
import sys, os, math, random; sys.path.insert(0, os.path.dirname(__file__))
import kl; from kl import *
import vehicles as V

def M():
    return dict(steel=mat("Metal_Silver", STEEL, 0.3, 0.9), dark=mat("Metal_Dark", "#2A2E33", 0.5, 0.6), wood=mat("Timber_Warm", WOOD, 0.6),
                woodd=mat("Timber_Dark", WOOD_D, 0.7), red=mat("Signal_Red", RED, 0.6), cob=mat("Cobalt_Blue", COBALT, 0.6), gold=mat("Golden_Amber", GOLD, 0.6),
                em=mat("Emerald", EMERALD, 0.6), white=mat("Stucco_White", WHITE, 0.7), cream=mat("Stucco_Cream", CREAM, 0.9),
                glowW=mat("Emissive_Warm", "#FFD9A0", 0.5, emit="#FFC878", es=1.4), ember=mat("Emissive_Ember", "#FF6A1A", 0.5, emit="#FF5A10", es=2.5),
                tyre=V.TYRE(), marble=mat("Marble_Top", "#E8E4DA", 0.3), chairR=mat("Plastic_Red", "#D9382F", 0.5), chairB=mat("Plastic_Blue", "#2A62B8", 0.5),
                ice=mat("Shaved_Ice", "#F4FAFF", 0.4), cendol=mat("Cendol_Green", "#6FCB6A", 0.4), gula=mat("Gula_Melaka", "#5A3317", 0.5), tile=mat("Paving_Tile", "#C9BFAA", 0.8))

def stool(a, m, x, z, c="chairR", h=0.45):
    a.cyl(m[c], x, h - 0.05, z, 0.17, 0.05, seg=10)
    for k in range(4): a.link(m[c], (x + 0.12 * math.cos(k * 1.57), 0, z + 0.12 * math.sin(k * 1.57)), (x + 0.1 * math.cos(k * 1.57), h - 0.05, z + 0.1 * math.sin(k * 1.57)), 0.014, 4)

def chair(a, m, x, z, ry=0, c="chairR"):
    a.push(x, 0, z, ry)
    a.box(m[c], 0, 0.42, 0, 0.42, 0.04, 0.42); a.box(m[c], 0, 0.45, -0.2, 0.42, 0.42, 0.04, rx=-6)
    for sx in (-0.18, 0.18):
        for sz in (-0.18, 0.18): a.box(m[c], sx, 0, sz, 0.03, 0.42, 0.03)
    a.pop()

def cendol_cart():
    a = Asset("KL_Cendol_Cart"); m = M()
    a.box(m["cob"], 0, 0.45, 0, 1.3, 0.7, 0.8); a.box(m["white"], 0, 1.15, 0, 1.34, 0.04, 0.84)
    for sx in (-0.4, 0.4): a.cyl(m["tyre"], sx, 0.0, -0.45, 0.3, 0.07, seg=14, rz=90, c=False) if False else a.cyl(m["tyre"], sx * 1.7, 0.3, 0.0, 0.3, 0.07, seg=14, rz=90, c=True)
    a.link(m["steel"], (0.65, 0.5, 0), (1.5, 0.85, 0), 0.02); a.link(m["steel"], (0.65, 0.4, 0), (1.5, 0.8, 0), 0.02)
    # umbrella
    a.cyl(m["steel"], 0, 1.15, 0, 0.025, 1.5, seg=6); a.cyl(m["red"], 0, 2.5, 0, 1.4, 0.35, r2=0.04, seg=12) ; a.cyl(m["white"], 0, 2.5, 0, 1.0, 0.0, seg=1) if False else None
    for k in range(6): a.box(m["white"], math.sin(k * 1.047 + 0.52) * 0.7, 2.62, math.cos(k * 1.047 + 0.52) * 0.7, 0.35, 0.1, 0.35, ry=math.degrees(k * 1.047 + 0.52) + 0, c=True)
    # bowls and ice block
    for k in range(4): a.cyl(m["white"], -0.45 + k * 0.28, 1.19, 0.15, 0.1, 0.1, r2=0.07, seg=10); a.cyl(m["cendol"], -0.45 + k * 0.28, 1.28, 0.15, 0.08, 0.02, seg=10)
    a.box(m["ice"], 0.4, 1.19, -0.15, 0.3, 0.3, 0.3); a.box(m["gula"], -0.1, 1.19, -0.2, 0.2, 0.15, 0.2)
    a.box(m["glowW"], 0, 1.1, 0.4, 1.1, 0.04, 0.04)
    return a

def satay_cart():
    a = Asset("KL_Satay_Grill"); m = M()
    a.box(m["dark"], 0, 0.7, 0, 1.4, 0.18, 0.45); a.box(m["ember"], 0, 0.86, 0, 1.3, 0.03, 0.35)
    for sx in (-0.6, 0.6):
        for sz in (-0.18, 0.18): a.box(m["steel"], sx, 0, sz, 0.05, 0.7, 0.05)
    for k in range(14): a.link(m["woodd"], (-0.55 + k * 0.085, 0.95, -0.24), (-0.55 + k * 0.085, 1.0, 0.24), 0.008, 4); a.box(m["woodd"], -0.55 + k * 0.085, 0.96, -0.05, 0.05, 0.05, 0.12)
    a.box(m["glowW"], 0, 1.5, 0, 1.6, 0.05, 0.05)
    a.box(m["gold"], 0, 1.4, -0.25, 1.7, 0.04, 0.9, rx=8)
    for sx in (-0.8, 0.8): a.box(m["steel"], sx, 0, -0.25, 0.04, 1.45, 0.04)
    for k in range(3): a.sph(m["white"], 0.0, 0.95 + k * 0.0, 0.0, 0.0, 0.0, 0.0) if False else None
    return a

def kopitiam_corner():
    a = Asset("KL_Kopitiam_Corner"); m = M()
    a.box(m["tile"], 0, 0, 0, 6.0, 0.04, 4.5)
    # marble-top round tables with wooden bentwood-style chairs
    for i, (x, z) in enumerate(((-1.8, -0.5), (0.0, -0.5), (1.8, -0.5), (-0.9, 1.4), (0.9, 1.4))):
        a.cyl(m["dark"], x, 0.04, z, 0.06, 0.68, seg=8); a.cyl(m["dark"], x, 0.04, z, 0.28, 0.03, seg=10)
        a.cyl(m["marble"], x, 0.72, z, 0.42, 0.04, seg=18)
        for k in range(2): chair(a, m, x + (0.55 if k else -0.55), z, ry=-90 if k else 90, c="chairR" if k else "chairB") if False else None
        for k in range(2): chair(a, m, x + (0.6 if k else -0.6), z + 0.0, ry=(-90 if k else 90), c="chairR")
        a.cyl(m["white"], x, 0.76, z, 0.05, 0.1, r2=0.04, seg=8); a.cyl(m["cob"], x, 0.76, z + 0.1, 0.03, 0.08, seg=8)
    # back counter with glowing signboard, drink machine and shutters
    a.box(m["cream"], 0, 0.0, -2.1, 6.0, 3.2, 0.3); a.box(m["wood"], 0, 0.0, -1.7, 4.0, 1.0, 0.5); a.box(m["marble"], 0, 1.0, -1.7, 4.1, 0.05, 0.55)
    a.box(m["glowW"], 0, 2.0, -1.93, 3.0, 0.7, 0.04); a.box(m["red"], 0, 2.1, -1.9, 2.6, 0.5, 0.02)
    a.box(m["steel"], -1.3, 1.05, -1.75, 0.5, 0.6, 0.35); a.box(m["gold"], 0.2, 1.05, -1.75, 0.5, 0.4, 0.3)
    a.box(m["em"], 2.6, 0.0, -2.0, 0.6, 2.2, 0.1)    # fridge/cooler door
    # ceiling fan
    for k in range(4): a.box(m["woodd"], 0, 2.7, 0, 0.9, 0.02, 0.15, ry=k * 90, c=False) if False else None
    for sx in (-3.0, 3.0): a.box(m["steel"], sx, 0, 2.1, 0.08, 3.0, 0.08)
    a.box(m["cob"], 0, 3.0, 2.1, 6.2, 0.12, 0.2) if False else None
    return a

def plastic_set():
    a = Asset("KL_Plastic_Stool_Set"); m = M()
    a.box(m["white"], 0, 0.7, 0, 0.9, 0.04, 0.9); a.box(m["red"], 0, 0.7, 0, 0.92, 0.015, 0.92)
    for sx in (-0.38, 0.38):
        for sz in (-0.38, 0.38): a.box(m["steel"], sx, 0, sz, 0.04, 0.7, 0.04)
    for k, (x, z) in enumerate(((-0.8, 0), (0.8, 0), (0, -0.8), (0, 0.8))): stool(a, m, x, z, "chairR" if k % 2 else "chairB")
    return a

def bundle():
    return [cendol_cart, satay_cart, kopitiam_corner, plastic_set]

if __name__ == "__main__":
    def shift(f, x):
        def g():
            a = f(); [kl.bmesh.ops.transform(b, matrix=kl._T(x, 0, 0), verts=b.verts) for b in a.bms.values()]; return a
        return g
    build_and_export(sys.argv[1], "kl_hawker_pack", [shift(f, i * 7) for i, f in enumerate(bundle())])
