"""MRT/LRT train + elevated viaduct station."""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
import kl; from kl import *

def window_band(a, glass, x_side, z0, z1, y0, h, n, frame):
    step = (z1 - z0) / n
    for i in range(n):
        zc = z0 + step * (i + 0.5)
        a.box(glass, x_side, y0, zc, 0.06, h, step * 0.78)

def car(a, z0, L, lead=None, mrt=True):
    W, H, floor = 3.0, 3.6, 0.9
    paint = mat("Paint_White", WHITE, 0.35, 0.1)
    blue = mat("Paint_Cobalt", COBALT, 0.35, 0.2)
    red = mat("Paint_Red", RED, 0.4, 0.1)
    glass = mat("Glass_Dark", "#16222E", 0.08, 0.6)
    dark = mat("Metal_Dark", "#2A2E33", 0.5, 0.6)
    steel = mat("Metal_Silver", STEEL, 0.3, 0.9)
    cab = mat("Emissive_Cabin", "#FFF1D0", 0.5, emit="#FFE9B8", es=0.8)
    # body shell
    a.box(paint, 0, floor, z0, W, H - floor - 0.15, L, c=False) if False else None
    zc = z0 + L / 2
    a.box(paint, 0, floor, zc, W, 2.55, L - 0.1)
    a.box(blue, 0, floor, zc, W + 0.02, 0.5, L - 0.08)        # cobalt skirt band
    a.box(red, 0, floor + 0.5, zc, W + 0.025, 0.07, L - 0.08)  # signal-red pinstripe
    a.box(paint, 0, floor + 2.55, zc, W - 0.5, 0.2, L - 0.5)   # roof shoulder
    a.box(dark, 0, floor + 2.75, zc, W - 1.2, 0.18, L - 2.0)   # roof AC
    a.box(dark, 0, 0.55, zc, W - 0.4, 0.5, L - 3.5)            # underframe
    # windows both sides + doors
    for sgn in (-1, 1):
        xs = sgn * (W / 2 + 0.01)
        n = 4
        seg = (L - 2.0) / n
        for i in range(n):
            zz = z0 + 1.0 + seg * (i + 0.5)
            a.box(glass, xs, floor + 0.85, zz, 0.05, 1.05, seg * 0.42)
            a.box(glass, xs, floor + 0.55, zz + seg * 0.42 * 0.5 + 0.18, 0.04, 1.6, 0.9)   # door
            a.box(steel, xs, floor + 0.55, zz + seg * 0.42 * 0.5 + 0.18 - 0.47, 0.06, 1.6, 0.03)
            a.box(cab, xs - sgn * 0.0, floor + 2.0, zz, 0.04, 0.1, seg * 0.7)           # LED strip above doors
    # bogies
    for bz in (z0 + 3.3, z0 + L - 3.3):
        for dz in (-1.0, 1.0):
            for sgn in (-1, 1):
                a.cyl(dark, sgn * 0.74, 0.46, bz + dz, 0.46, 0.14, seg=14, rz=90, c=True)
        a.box(dark, 0, 0.3, bz, 2.0, 0.35, 2.6)
    return

def cab_end(a, z_front, sgn_z):
    """Streamlined cab on one end (sgn_z=+1 faces +Z)."""
    W = 3.0; floor = 0.9
    paint = mat("Paint_White", WHITE, 0.35, 0.1); blue = mat("Paint_Cobalt", COBALT, 0.35, 0.2)
    red = mat("Paint_Red", RED, 0.4, 0.1); glass = mat("Glass_Dark", "#16222E", 0.08, 0.6)
    head = mat("Emissive_Headlight", "#FFFFFF", 0.3, emit="#FFFFFF", es=2.0)
    tail = mat("Emissive_Tail", RED, 0.4, emit="#FF2A2A", es=1.5)
    # tapered nose: stacked prisms
    segs = [(0.0, 3.0, 2.55), (0.6, 2.8, 2.45), (1.1, 2.5, 2.2), (1.5, 2.1, 1.9)]
    for dz, w, h in segs:
        z = z_front - sgn_z * dz
        a.box(paint, 0, floor, z - sgn_z * 0.3, w, h, 0.6)
    a.box(blue, 0, floor, z_front - sgn_z * 0.9, 2.7, 0.5, 1.8)
    a.box(red, 0, floor + 0.5, z_front - sgn_z * 0.95, 2.72, 0.07, 1.8)
    # windscreen
    a.box(glass, 0, floor + 1.0, z_front + sgn_z * 0.02 - sgn_z * 0.5, 2.3, 1.2, 0.12, rx=-sgn_z * 12)
    for sx in (-0.9, 0.9):
        a.box(head if sgn_z > 0 else tail, sx, floor + 0.35, z_front + sgn_z * 0.05, 0.4, 0.2, 0.08)
    a.box(mat("Metal_Dark", "#2A2E33", .5, .6), 0, floor - 0.05, z_front, 2.4, 0.2, 0.3)

def mrt_train():
    a = Asset("KL_MRT_Train")
    L = 21.0; gap = 0.35; cars = 3
    total = cars * L + (cars - 1) * gap
    z0 = -total / 2
    for i in range(cars):
        car(a, z0 + i * (L + gap), L)
    # gangway bellows
    bel = mat("Bellows", "#1D2024", 0.9)
    for i in range(cars - 1):
        a.box(bel, 0, 1.0, z0 + (i + 1) * (L + gap) - gap / 2, 2.8, 2.5, gap + 0.1)
    cab_end(a, z0, -1); cab_end(a, z0 + total, 1)
    return a

def lrt_train_set():
    a = Asset("KL_LRT_Kelana")
    # narrower, lighter, cobalt-heavy 2-car set
    W = 2.7; L = 19.0
    body = mat("Paint_LRT", "#E9EEF4", 0.35, 0.1); blue = mat("Paint_Cobalt", COBALT, 0.35, 0.2)
    glass = mat("Glass_Dark", "#16222E", 0.08, 0.6); dark = mat("Metal_Dark", "#2A2E33", 0.5, 0.6)
    cab = mat("Emissive_Cabin", "#FFF1D0", 0.5, emit="#FFE9B8", es=0.8); gold = mat("Golden_Stripe", GOLD, 0.4)
    head = mat("Emissive_Headlight", "#FFFFFF", 0.3, emit="#FFFFFF", es=2.0)
    total = L * 2 + 0.4; z0 = -total / 2
    for i in range(2):
        zc = z0 + i * (L + 0.4) + L / 2
        a.box(body, 0, 0.8, zc, W, 2.7, L)
        a.box(blue, 0, 0.8, zc, W + 0.02, 0.9, L - 0.02)
        a.box(gold, 0, 1.7, zc, W + 0.025, 0.08, L - 0.02)
        a.box(dark, 0, 3.5, zc, W - 1.0, 0.16, L - 2.0)
        for sgn in (-1, 1):
            xs = sgn * (W / 2 + 0.01)
            for k in range(5):
                zz = z0 + i * (L + 0.4) + 1.6 + k * (L - 3.2) / 4
                a.box(glass, xs, 1.9, zz, 0.05, 1.0, 1.5)
        for bz in (zc - L / 2 + 3, zc + L / 2 - 3):
            for dz in (-0.9, 0.9):
                for sgn in (-1, 1): a.cyl(dark, sgn * 0.65, 0.42, bz + dz, 0.42, 0.14, seg=12, rz=90, c=True)
            a.box(dark, 0, 0.3, bz, 1.8, 0.3, 2.4)
    for zf, s in ((z0, -1), (z0 + total, 1)):
        for dz, w, h in ((0, 2.7, 2.7), (0.5, 2.5, 2.6), (0.95, 2.1, 2.3)):
            a.box(body, 0, 0.8, zf - s * (dz + 0.25), w, h, 0.5)
        a.box(blue, 0, 0.8, zf - s * 0.7, 2.55, 0.9, 1.4)
        a.box(glass, 0, 1.75, zf - s * 0.25, 2.2, 1.2, 0.1)
        for sx in (-0.8, 0.8): a.box(head, sx, 1.1, zf + s * 0.02, 0.35, 0.18, 0.06)
    return a

def viaduct_station():
    a = Asset("KL_Viaduct_Station")
    conc = mat("Concrete", CONC, 0.85); conc_l = mat("Concrete_Light", "#C9C6BF", 0.85)
    steel = mat("Metal_Silver", STEEL, 0.3, 0.9); dark = mat("Metal_Dark", "#2A2E33", 0.5, 0.6)
    paint_b = mat("Paint_Cobalt", COBALT, 0.4, 0.2); paint_r = mat("Paint_Red", RED, 0.4)
    glass = mat("Glass_Tint", "#9CC3D6", 0.05, 0.1)
    roof = mat("Roof_Emerald", EMERALD, 0.55, 0.1); timber = mat("Timber_Warm", WOOD, 0.6)
    plat = mat("Platform", "#D8D2C4", 0.8); tact = mat("Tactile_Yellow", "#F2C230", 0.7)
    cab = mat("Emissive_Cabin", "#FFF1D0", 0.5, emit="#FFE9B8", es=0.8)
    amber = mat("Emissive_Amber", GOLD, 0.5, emit=GOLD, es=1.5)
    green = mat("Foliage_Emerald", LEAF_M, 0.8); bark = mat("Bark_Warm", WOOD_D, 0.8)
    L = 70.0; Wd = 11.0; deck_y = 8.0
    # pier + crossheads every 25 m
    for z in (-25, 25):
        a.box(conc, 0, 0, z, 2.2, deck_y - 1.4, 2.2)
        a.box(conc, 0, deck_y - 1.4, z, 8.2, 1.4, 2.6)   # hammerhead
        for sx in (-3.2, 3.2): a.cyl(dark, sx, deck_y - 1.55, z, 0.25, 0.15, seg=10)
    # deck (U-trough viaduct) with tracks
    a.box(conc, 0, deck_y, 0, Wd, 0.55, L)
    for sx in (-4.8, 4.8): a.box(conc, sx, deck_y + 0.55, 0, 0.9, 0.8, L)        # parapets
    # two tracks
    rail = mat("Rail", "#6E6A66", 0.5, 0.8)
    for tx in (-3.0, 3.0):
        a.box(mat("Ballast", "#7F7B74", 0.95), tx, deck_y + 0.55, 0, 2.4, 0.12, L)
        for sx in (-0.72, 0.72): a.box(rail, tx + sx, deck_y + 0.67, 0, 0.08, 0.12, L)
        for z in range(-34, 35, 1):
            a.box(conc_l, tx, deck_y + 0.67, z, 2.0, 0.07, 0.25)
    # central island platform
    a.box(plat, 0, deck_y + 0.55, 0, 3.8, 1.0, 44)
    a.box(tact, -1.7, deck_y + 1.55, 0, 0.4, 0.02, 44); a.box(tact, 1.7, deck_y + 1.55, 0, 0.4, 0.02, 44)
    # platform edge screen doors
    for sgn in (-1, 1):
        for i in range(-10, 11):
            z = i * 2.0
            a.box(glass, sgn * 1.55, deck_y + 1.57, z, 0.05, 2.1, 1.7)
            a.box(dark, sgn * 1.55, deck_y + 1.57, z + 1.0, 0.07, 2.1, 0.08)
    # roof: curved by stacked slats, 3 columns each side
    for z in (-18, -6, 6, 18):
        for sx in (-1.35, 1.35):
            a.cyl(steel, sx, deck_y + 1.55, z, 0.17, 4.6, seg=10)
    cols = 44
    for i in range(14):
        t = i / 13; ang = math.radians(-24 + 48 * t)
        x = (t - 0.5) * 8.2; y = deck_y + 6.15 + math.sin(math.pi * t) * 0.9
        a.box(roof, x, y, 0, 0.62, 0.12, cols + 4, rz=math.degrees(ang) * -0.0 + (t - 0.5) * 8 * 0)
    a.box(paint_b, 0, deck_y + 6.0, 0, 8.4, 0.14, 1.0)
    for z in (-21, 21): a.box(paint_b, 0, deck_y + 6.0, z, 8.6, 0.2, 0.3)
    # sign boards hanging
    a.box(paint_b, 0, deck_y + 4.1, 0, 0.12, 0.7, 6.0)
    a.box(mat("Sign_White", WHITE, 0.4, emit="#FFFFFF", es=0.5), 0.08, deck_y + 4.18, 0, 0.04, 0.5, 5.6)
    a.box(paint_r, 0.1, deck_y + 4.25, -1.8, 0.02, 0.35, 0.35); a.box(paint_b, 0.1, deck_y + 4.25, -1.2, 0.02, 0.35, 2.0)
    # benches & lights under canopy
    for z in (-14, -3, 8, 17):
        a.box(timber, 0, deck_y + 1.55, z, 0.5, 0.06, 2.2); a.box(dark, 0, deck_y + 1.55, z, 0.46, 0.4, 1.9) if False else None
        a.box(dark, 0, deck_y + 1.55, z - 0.9, 0.4, 0.45, 0.06); a.box(dark, 0, deck_y + 1.55, z + 0.9, 0.4, 0.45, 0.06)
    for z in range(-20, 21, 5):
        a.box(cab, 0, deck_y + 5.95, z, 0.3, 0.06, 2.0)
    # lift + stair + escalator tower at north end (-Z), under viaduct
    a.box(conc, 0, 0, -41, 6.0, deck_y + 0.5, 6.0)
    a.box(glass, 3.05, 0.5, -41, 0.06, deck_y - 1.0, 5.2)
    a.box(glass, 0, 0.5, -44.05, 5.2, deck_y - 1.0, 0.06)
    a.box(paint_b, 0, deck_y + 0.5, -41, 6.4, 0.25, 6.4)
    # staircase to ground (south side) as stepped boxes
    for k in range(32):
        a.box(conc_l, 0, k * deck_y / 32, 40 + (32 - k) * 0.42 - 6, 3.2, deck_y / 32, 0.42)
    for sx in (-1.7, 1.7): a.box(steel, sx, 0, 40 + 0, 0.06, 1.0, 0.06)
    a.box(conc, 0, deck_y - 0.2, 38, 4.2, 0.4, 5)
    # forecourt: planter + trees at ground
    a.box(conc_l, 8.5, 0, -41, 5.0, 0.4, 14); a.box(green, 8.5, 0.4, -41, 4.6, 0.6, 13.6)
    for z in (-46, -38): 
        a.cyl(bark, 8.5, 0.4, z, 0.14, 3.0, seg=8); a.sph(green, 8.5, 4.2, z, 2.0, 1.4, 2.0, seg=10)
    # emissive amber under-deck cove lighting
    for sx in (-4.2, 4.2): a.box(amber, sx, deck_y - 0.06, 0, 0.12, 0.05, L - 4)
    return a

if __name__ == "__main__":
    out = sys.argv[1]
    build_and_export(out, "kl_mrt_train", [mrt_train])
    build_and_export(out, "kl_lrt_train_set", [lrt_train_set])
    build_and_export(out, "kl_viaduct_station", [viaduct_station])
