"""Residential: PPR flat block with laundry poles, terrace-house row (rumah teres), tower cluster."""
import sys, os, math, random; sys.path.insert(0, os.path.dirname(__file__))
import kl; from kl import *

def flats():
    a = Asset("KL_Flat_Block_PPR"); r = random.Random(12)
    cream = mat("Stucco_Cream", CREAM, 0.9, tex="stucco"); sand = mat("Stucco_Sandstone", SAND, 0.9, tex="stucco"); blue = mat("Cobalt_Blue", COBALT, 0.7)
    dark = mat("Glass_Dark", "#18242F", 0.1, 0.4); conc = mat("Concrete", CONC, 0.9); roof = mat("Terracotta", TERRA, 0.8)
    red = mat("Signal_Red", RED, 0.7); gold = mat("Golden_Amber", GOLD, 0.7); em = mat("Emerald", EMERALD, 0.7); steel = mat("Metal_Silver", STEEL, 0.3, 0.9)
    warm = mat("Emissive_Warm", "#FFD9A0", 0.5, emit="#FFC878", es=1.1); wh = mat("Laundry_White", "#F4F1EA", 0.9)
    L, W, floors, fh = 48.0, 11.0, 15, 3.0
    a.box(sand, 0, 0, 0, W, floors * fh, L); a.box(roof, 0, floors * fh, 0, W + 0.6, 0.4, L + 0.6)
    a.box(blue, 0, floors * fh + 0.4, 0, W * 0.5, 1.2, L * 0.4)           # lift core/water tank
    a.box(cream, 0, 0, 0, W + 0.1, fh, L + 0.1)                              # ground floor
    for z in range(-20, 21, 5):
        a.box(dark, W / 2 + 0.02, 0.2, z, 0.05, 2.2, 3.4); a.box(warm, W / 2 + 0.04, 2.2, z, 0.03, 0.06, 3.2)
    for f in range(1, floors):
        y = f * fh
        a.box(cream, 0, y, 0, W + 1.0, 0.18, L + 0.2)                         # slab edge
        a.box(conc, W / 2 + 0.7, y, 0, 1.6, 1.0, L - 0.4)                     # open walkway deck with rail
        a.box(steel, W / 2 + 1.45, y + 1.0, 0, 0.04, 0.1, L - 0.4)
        for z in range(-21, 22, 3):
            if r.random() < 0.7: a.box(dark, W / 2 + 0.05, y + 0.6, z + 0.5, 0.05, 1.5, 1.2)
            if r.random() < 0.25: a.box(warm, W / 2 + 0.06, y + 0.9, z + 0.5, 0.03, 0.9, 0.9)
        # laundry poles
        for z in range(-20, 21, 6):
            if r.random() < 0.55:
                a.box(steel, W / 2 + 1.7, y + 1.0, z, 0.03, 1.6, 0.03); a.box(steel, W / 2 + 1.7, y + 1.0, z + 1.4, 0.03, 1.6, 0.03)
                a.box(steel, W / 2 + 1.7, y + 2.4, z + 0.7, 0.03, 0.03, 1.6)
                for k in range(4):
                    c = r.choice([wh, red, gold, em, blue]); a.box(c, W / 2 + 1.7, y + 1.5, z + 0.2 + k * 0.28, 0.03, 0.9, 0.22)
    for z in (-20.5, 20.5): a.box(blue, W / 2 + 0.1, 0, z, 0.15, floors * fh, 2.4)
    return a

def terrace_row():
    a = Asset("KL_Rumah_Teres_Row"); r = random.Random(5)
    walls = [mat("Stucco_Cream", CREAM, 0.9, tex="stucco"), mat("Stucco_Ochre", OCHRE, 0.9, tex="stucco"), mat("Stucco_Sage", SAGE, 0.9, tex="stucco"), mat("Stucco_Sandstone", SAND, 0.9, tex="stucco")]
    roof = mat("Terracotta", TERRA, 0.8); dark = mat("Glass_Dark", "#18242F", 0.1, 0.4); wood = mat("Timber_Warm", WOOD, 0.6)
    steel = mat("Metal_Silver", STEEL, 0.3, 0.9); conc = mat("Concrete", CONC, 0.9); warm = mat("Emissive_Warm", "#FFD9A0", 0.5, emit="#FFC878", es=1.1)
    green = mat("Foliage_Emerald", LEAF_M, 0.8); car = mat("Car_Porch", "#E6E1D6", 0.5)
    n, w, d = 6, 6.0, 10.0
    for i in range(n):
        x = (i - (n - 1) / 2) * w; wl = walls[i % 4]
        a.box(wl, x, 0, 0, w - 0.05, 6.2, d)
        # pitched roof via side profile prism extruded along x
        a.side(roof, [(-d / 2 - 0.4, 6.1), (d / 2 + 0.4, 6.1), (0, 7.9)], x - w / 2 + 0.0, x + w / 2)
        a.box(conc, x, 0, d / 2 + 2.0, w - 0.1, 0.12, 4.0)                      # car porch slab
        a.box(wood, x - w / 2 + 0.2, 0.12, d / 2 + 3.7, 0.18, 2.6, 0.18); a.box(wood, x + w / 2 - 0.3, 0.12, d / 2 + 3.7, 0.18, 2.6, 0.18)
        a.box(roof, x, 2.7, d / 2 + 2.0, w - 0.1, 0.12, 4.1, rx=-4)
        a.box(dark, x - 1.0, 0.4, d / 2 + 0.02, 1.2, 1.9, 0.05); a.box(wood, x + 1.4, 0.2, d / 2 + 0.03, 1.0, 2.1, 0.06)
        a.box(dark, x, 3.6, d / 2 + 0.02, 2.6, 1.6, 0.05); a.box(steel, x, 3.6, d / 2 + 0.06, 2.7, 0.04, 0.04)
        if r.random() < 0.6: a.box(warm, x - 1.0, 2.0, d / 2 + 0.03, 1.1, 0.04, 0.03)
        a.box(conc, x, 0, d / 2 + 4.2, w - 0.1, 0.5, 0.2); a.box(green, x - 2.0, 0.5, d / 2 + 4.2, 0.9, 0.5, 0.7)
    return a

def towers():
    a = Asset("KL_Skyline_Towers"); r = random.Random(21)
    glass = [mat("Tower_Glass_Blue", "#3F73B7", 0.08, 0.6), mat("Tower_Glass_Teal", "#3E8F95", 0.08, 0.6), mat("Tower_Glass_Steel", "#6C8DA8", 0.08, 0.6)]
    band = mat("Tower_Band", "#E9E6DE", 0.5, 0.3); gold = mat("Emissive_Amber", GOLD, 0.5, emit=GOLD, es=1.4)
    cobp = mat("Paint_Cobalt", COBALT, 0.4, 0.2); steel = mat("Metal_Silver", STEEL, 0.3, 0.9)
    specs = [(-60, 28, 28, 120, 0), (-25, 24, 24, 175, 1), (15, 34, 26, 95, 2), (55, 26, 26, 150, 0), (92, 30, 24, 210, 1)]
    for x, w, d, h, g in specs:
        a.box(glass[g], x, 0, 0, w, h, d)
        for k in range(1, int(h // 12)): a.box(band, x, k * 12, 0, w + 0.4, 0.6, d + 0.4)
        a.box(band, x, h, 0, w + 0.6, 1.0, d + 0.6)
        a.box(gold, x, h - 2.5, d / 2 + 0.05, w * 0.5, 0.5, 0.05)
        a.box(cobp, x, h + 1.0, 0, w * 0.5, 4.0, d * 0.5); a.cyl(steel, x, h + 5.0, 0, 0.4, 14.0, r2=0.08, seg=8)
    return a

if __name__ == "__main__":
    build_and_export(sys.argv[1], "kl_residential", [flats, terrace_row])
    build_and_export(sys.argv[1], "kl_skyline_towers", [towers])
