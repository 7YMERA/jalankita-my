"""Street kit: island bus stop, protected bike lane, five-foot way before/after, furniture."""
import sys, os, random, math; sys.path.insert(0, os.path.dirname(__file__))
import kl; from kl import *
import vehicles as V

def M():
    return dict(
        asph=mat("Asphalt", ASPHALT, 0.9, tex="asphalt"), cob=mat("Bus_Lane_Cobalt", "#2A62B8", 0.85), amber=mat("Moto_Lane_Amber", "#E8A33C", 0.85),
        green=mat("Bike_Track_Green", "#2E9467", 0.85), conc=mat("Concrete", CONC, 0.9, tex="asphalt"), concl=mat("Concrete_Light", "#C9C6BF", 0.9),
        white=mat("Road_Marking", "#F1EFE8", 0.7), kerb=mat("Kerb", "#BDB9B0", 0.9), tact=mat("Tactile_Yellow", "#F2C230", 0.7),
        tile=mat("Paving_Terracotta", "#C97B55", 0.8, tex="tile"), tile2=mat("Paving_Sand", "#D8CDB6", 0.85, tex="tile"), steel=mat("Metal_Silver", STEEL, 0.3, 0.9),
        dark=mat("Metal_Dark", "#2A2E33", 0.5, 0.6), roof=mat("Roof_Emerald", EMERALD, 0.5, 0.1), glass=mat("Glass_Tint", "#9CC3D6", 0.05, 0.1, alpha=None),
        wood=mat("Timber_Warm", WOOD, 0.6), cobp=mat("Paint_Cobalt", COBALT, 0.4, 0.2), redp=mat("Paint_Red", RED, 0.45),
        amberE=mat("Emissive_Amber", GOLD, 0.5, emit=GOLD, es=1.6), cabE=mat("Emissive_Cabin", "#FFF1D0", 0.5, emit="#FFE9B8", es=1.0),
        leaf=mat("Foliage_Emerald", LEAF_M, 0.8), leafd=mat("Foliage_Deep", LEAF_D, 0.85), leafb=mat("Foliage_Bright", LEAF_B, 0.8),
        bark=mat("Bark_Warm", WOOD_D, 0.85), cream=mat("Stucco_Cream", CREAM, 0.9, tex="stucco"), ochre=mat("Stucco_Ochre", OCHRE, 0.9),
        flower=mat("Flower_Gold", GOLD, 0.7), red_f=mat("Flower_Crimson", RED, 0.7))

def ring(a, m, x, y, z, r, t, seg=16, axis="y"):
    pts = [(x + r * math.cos(2 * math.pi * i / seg), y, z + r * math.sin(2 * math.pi * i / seg)) for i in range(seg + 1)]
    for p, q in zip(pts[:-1], pts[1:]):
        a.link(m, p, q, t / 2, seg=4)

def bike_symbol(a, m, x, y, z, s=1.0):
    ring(a, m, x, y, z + 0.5 * s, 0.32 * s, 0.07 * s); ring(a, m, x, y, z - 0.5 * s, 0.32 * s, 0.07 * s)
    a.link(m, (x, y, z - 0.5 * s), (x, y, z - 0.1 * s), 0.035 * s, 4); a.link(m, (x, y, z - 0.1 * s), (x, y, z + 0.5 * s), 0.035 * s, 4)
    a.link(m, (x, y, z - 0.1 * s), (x, y, z - 0.45 * s), 0.035 * s, 4); a.link(m, (x, y, z + 0.5 * s), (x, y, z + 0.4 * s - 0.0), 0.035 * s, 4)

def tree(a, m, x, z, h=4.0, r=1.8, y=0):
    import random as _r; rn = _r.Random(int(x * 7 + z * 13) & 0xffff)
    a.cyl(m["bark"], x, y, z, 0.2, h, r2=0.11, seg=8)
    for i in range(3):
        ang = i * 2.1; a.link(m["bark"], (x, y + h * 0.7, z), (x + math.sin(ang) * r * 0.6, y + h + 0.4, z + math.cos(ang) * r * 0.6), 0.07, 5, 0.04)
    mats = (m["leafd"], m["leaf"], m["leafb"])
    for k in range(9):
        ang = k * 2.4 + rn.random(); d = r * (0.25 + 0.55 * rn.random()); yy = y + h + 0.2 + rn.random() * r * 0.9
        a.sph(mats[k % 3], x + math.sin(ang) * d, yy, z + math.cos(ang) * d, r * 0.55, r * 0.42, r * 0.55, seg=8)

def shelter(a, m, x, y, z, length=7.0):
    w = 2.2
    for sx in (-w / 2 + 0.1, w / 2 - 0.1):
        for k in (-length / 2 + 0.2, 0, length / 2 - 0.2): a.box(m["steel"], sx, y, z + k, 0.1, 2.7, 0.1)
    a.box(m["roof"], x, y + 2.7, z, w + 0.5, 0.1, length + 0.6)
    a.box(m["cobp"], x, y + 2.62, z, w + 0.5, 0.1, length + 0.6) if False else None
    a.box(m["cobp"], x, y + 2.7, z - length / 2 - 0.3, w + 0.5, 0.14, 0.08)
    a.box(m["glass"], x - w / 2 + 0.1, y + 0.5, z, 0.04, 1.9, length - 1.2)
    a.box(m["wood"], x, y + 0.45, z - 0.5, 0.45, 0.06, 3.4); a.box(m["dark"], x, y, z - 0.5, 0.4, 0.45, 0.06) if False else None
    for k in (-2.1, 1.1): a.box(m["dark"], x, y, z + k - 0.5 + 0.0, 0.4, 0.45, 0.06)
    # live arrivals board
    a.box(m["dark"], x + 0.7, y + 1.4, z + length / 2 - 0.3, 0.08, 0.9, 0.9)
    a.box(m["amberE"], x + 0.76, y + 1.6, z + length / 2 - 0.3, 0.02, 0.5, 0.72)
    a.box(m["cabE"], x, y + 2.64, z, 0.4, 0.04, length - 1.0)

def island_bus_stop():
    a = Asset("KL_Island_Bus_Stop"); m = M(); L = 40.0
    a.box(m["asph"], 0, -0.02, 0, 22, 0.02, L + 2)
    # bus lane (cobalt) x -6.5..-2.9 with bay widening in the middle
    a.box(m["cob"], -4.7, 0, 0, 3.6, 0.01, L)
    a.box(m["cob"], -5.2, 0, 0, 2.6, 0.012, 26)
    a.box(m["white"], -6.55, 0, 0, 0.12, 0.014, L); a.box(m["white"], -2.85, 0, -L / 2 + 6, 0.1, 0.014, 12)
    # BAS SAHAJA stencil blocks
    for z in (-15, 15):
        for k, w in enumerate((0.8, 0.5, 0.8)): a.box(m["white"], -4.7 + (k - 1) * 0.0, 0.012, z + (k - 1) * 0.9, w * 1.6, 0.012, 0.5)
    # island
    a.box(m["kerb"], -1.4, 0, 0, 3.0, 0.3, 32); a.box(m["tile2"], -1.4, 0.3, 0, 2.7, 0.02, 31.4)
    a.box(m["tact"], -2.55, 0.32, 0, 0.35, 0.01, 31.4)
    shelter(a, m, -1.0, 0.32, -4.0, 7.0)
    a.box(m["steel"], -1.8, 0.32, 8.5, 0.06, 3.2, 0.06); a.box(m["cobp"], -1.8, 3.2, 8.5, 0.6, 0.6, 0.06); a.box(m["white"], -1.8, 3.3, 8.54, 0.4, 0.4, 0.02)
    for z in (-12.5, 5, 12):  # bollards + lamp + planter
        a.cyl(m["dark"], -2.3, 0.32, z, 0.07, 0.8, seg=8)
    a.box(m["concl"], -0.4, 0.32, 11, 1.0, 0.6, 3.0); a.box(m["leafb"], -0.4, 0.9, 11, 0.9, 0.35, 2.9)
    tree(a, m, -0.4, 11, h=2.2, r=1.0, y=0.9)
    a.box(m["steel"], 0, 0.32, -13.5, 0.1, 4.8, 0.1); a.box(m["cabE"], -0.2, 5.0, -13.5, 0.7, 0.06, 0.25)
    # motorbike lane swings outward round the island (amber) as piecewise strips
    path = [(2.6, -20), (2.6, -17), (3.4, -14), (4.6, -10), (4.6, 10), (3.4, 14), (2.6, 17), (2.6, 20)]
    for (x0, z0), (x1, z1) in zip(path[:-1], path[1:]):
        ang = math.degrees(math.atan2(x1 - x0, z1 - z0)); ln = math.hypot(x1 - x0, z1 - z0)
        a.box(m["amber"], (x0 + x1) / 2, 0, (z0 + z1) / 2, 3.2, 0.012, ln + 0.25, ry=ang)
    # kerb between island bay and moto lane
    a.box(m["kerb"], 0.2, 0, 0, 0.3, 0.14, 36)
    # raised zebra for people crossing moto lane to promenade
    a.box(m["concl"], 6.2, 0, 14.5, 9.0, 0.1, 3.4)
    for k in range(9): a.box(m["white"], -1.5 + k * 1.0, 0.11, 14.5, 0.5, 0.01, 3.0)
    # raised zebra on island side too
    a.box(m["concl"], 0, 0, 0, 0.0, 0.0, 0.0) if False else None
    # promenade: walking zone + two-way green bike track
    a.box(m["tile2"], 11.8, 0, 0, 4.6, 0.12, L + 2)
    a.box(m["green"], 8.2, 0, 0, 3.0, 0.12, L + 2); a.box(m["white"], 8.2, 0.125, 0, 0.08, 0.005, L + 2)
    a.box(m["tact"], 9.85, 0.121, 0, 0.3, 0.01, L + 2)
    for z in (-12, 4, 18): bike_symbol(a, m["white"], 7.3, 0.13, z, 1.0); bike_symbol(a, m["white"], 9.1, 0.13, z - 6, 1.0)
    a.box(m["kerb"], 6.45, 0, 0, 0.3, 0.14, L + 2)
    for z in (-17, -6, 8, 18): tree(a, m, 13.6, z, 4.2, 1.9, y=0.12)
    for z in (-14, -1, 12): a.box(m["wood"], 11.8, 0.12, z, 0.5, 0.06, 1.6); a.box(m["dark"], 11.8, 0.12, z, 0.45, 0.4, 0.06) if False else None
    # light poles on promenade edge
    for z in (-16, -4, 8, 19): a.box(m["steel"], 10.2, 0.12, z, 0.1, 5.5, 0.1); a.box(m["cabE"], 10.0, 5.6, z, 0.5, 0.06, 0.25)
    # a bus waiting at stop & a few motorbikes in lane (as static props)
    return a

def protected_bike_lane():
    a = Asset("KL_Protected_Bike_Lane"); m = M(); L = 12.0
    a.box(m["asph"], -4.0, -0.02, 0, 4.0, 0.02, L)
    a.box(m["white"], -2.1, 0, 0, 0.12, 0.012, L)
    # buffer + bollards
    a.box(m["kerb"], -1.4, 0, 0, 0.8, 0.14, L); a.box(m["tact"], -1.4, 0.14, 0, 0.08, 0.01, L)
    for z in (-5.2, -2.6, 0, 2.6, 5.2): a.cyl(m["redp"], -1.4, 0.14, z, 0.05, 0.75, seg=8); a.box(m["white"], -1.4, 0.55, z, 0.103, 0.1, 0.103) if False else None
    # raised green bike track
    a.box(m["green"], 0.5, 0, 0, 3.0, 0.14, L)
    a.box(m["white"], 0.5, 0.145, 0, 0.07, 0.005, L)
    for z in (-3.5, 3.0): bike_symbol(a, m["white"], -0.35, 0.15, z, 0.9); bike_symbol(a, m["white"], 1.35, 0.15, z + 1.5, 0.9)
    # arrows
    # kerb between track and footpath, hedge planter
    a.box(m["kerb"], 2.2, 0, 0, 0.3, 0.14, L)
    a.box(m["concl"], 3.0, 0, 0, 1.2, 0.35, L); a.box(m["leafd"], 3.0, 0.35, 0, 1.0, 0.5, L - 0.2)
    for z in (-4, 4): a.sph(m["flower"], 3.0, 0.9, z, 0.3, 0.2, 0.3, seg=8); a.sph(m["red_f"], 3.0, 0.9, z + 1.2, 0.25, 0.18, 0.25, seg=8)
    a.box(m["tile2"], 5.2, 0, 0, 3.2, 0.14, L); a.box(m["tact"], 3.8, 0.141, 0, 0.3, 0.01, L)
    tree(a, m, 4.4, 0, 4.2, 1.8, y=0.35)
    return a

def five_foot_way(after=True):
    a = Asset("KL_FiveFootWay_" + ("After" if after else "Before")); m = M(); L = 12.0
    rnd = random.Random(7 if after else 11)
    # shophouse front (x<0): base wall, arcade columns + beam, upper floor
    a.box(m["cream"], -3.2, 0, 0, 0.4, 3.6, L); a.box(m["ochre"], -3.2, 3.6, 0, 0.4, 0.5, L)
    for z in range(-5, 6, 3):
        a.box(m["cream"], 0.2 if False else 0.75, 0, z, 0.45, 3.3, 0.45); a.box(m["ochre"], 0.75, 3.1, z, 0.55, 0.2, 0.55)
    a.box(m["cream"], 0.75, 3.3, 0, 0.5, 0.6, L)                # arcade beam
    a.box(m["cream"], -1.2, 3.9, 0, 4.0, 3.2, L)               # upper floor
    for z in range(-4, 5, 4):
        a.box(m["dark"], 0.8, 4.3, z, 0.05, 1.9, 1.4); a.box(m["roof"], 0.84, 4.3, z - 0.45, 0.05, 1.9, 0.45); a.box(m["roof"], 0.84, 4.3, z + 0.45, 0.05, 1.9, 0.45)
        a.box(m["wood"], 0.86, 4.3, z, 0.04, 0.06, 1.4); a.box(m["concl"], 0.9, 4.2, z, 0.3, 0.08, 1.6); a.box(m["leafb"], 0.9, 4.28, z, 0.26, 0.2, 1.2)
    a.box(m["roof"], -1.2, 7.1, 0, 4.6, 0.3, L + 0.4); a.box(m["roof"] if False else mat("Terracotta", TERRA, 0.8), -1.2, 7.4, 0, 4.2, 0.6, L)
    a.box(m["ochre"], -3.2, 0.0, 0, 0.0, 0.0, 0.0) if False else None
    # shopfronts
    for z in (-3.0, 3.0): a.box(m["dark"], -2.95, 0.1, z, 0.08, 2.4, 3.8); a.box(m["cabE"], -2.9, 2.2, z, 0.04, 0.1, 3.2) if after else a.box(m["dark"], -2.9, 0.1, z, 0.06, 2.4, 3.6)
    # five-foot way floor 1.52 m wide + kerb + road
    if after:
        for i in range(8):
            for j in range(int(L / 0.6)):
                col = m["tile"] if (i + j) % 2 == 0 else mat("Paving_Terracotta_Light", "#D49A6B", 0.8)
                a.box(col, -2.75 + i * 0.19, 0, -L / 2 + 0.3 + j * 0.6, 0.18, 0.08, 0.56) if False else None
        a.box(m["tile"], -1.5, 0, 0, 3.0, 0.12, L); a.box(m["tact"], 0.0, 0.121, 0, 0.3, 0.01, L)
        for z in (-4.5, 0, 4.5): a.box(m["cabE"], -1.5, 3.2, z, 0.5, 0.06, 0.3)
        a.box(m["concl"], 1.4, 0, 0, 0.3, 0.14, L)
        for z in (-5, 5):
            a.box(m["concl"], 1.1, 0.12, z, 0.6, 0.4, 1.2); a.box(m["leaf"], 1.1, 0.52, z, 0.5, 0.4, 1.0)
        a.box(m["wood"], -2.5, 0.12, 4.8, 0.4, 0.06, 1.4) ; a.box(m["dark"], -2.6, 0.12, 4.8, 0.06, 0.4, 1.3)
        # hawker corner + bike rack
        for k in range(3): a.link(m["steel"], (1.0, 0.12, -4.3 + k * 0.35), (1.0, 0.8, -4.3 + k * 0.35), 0.02) if False else None
    else:
        # cracked, uneven tiles
        for i in range(5):
            for j in range(20):
                h = rnd.uniform(0.04, 0.2) if rnd.random() < 0.4 else 0.1
                col = m["tile"] if rnd.random() < 0.8 else mat("Paving_Broken", "#8A6A55", 0.95)
                a.box(col, -2.8 + i * 0.6, 0, -L / 2 + 0.3 + j * 0.6, 0.56, h, 0.56)
        a.box(m["conc"], 1.4, 0, 0, 0.3, 0.14, L)
        # parked motorbikes blocking the way, a pole in the middle, a puddle, tangled wires, missing drain slab
        for z, c in ((-3.5, RED), (-2.5, "#1F2A33"), (2.0, COBALT), (3.0, "#E6E1D6")):
            V.motorbike(a, -1.3, z, ry=90, color=c)
        a.cyl(m["conc"], -0.1, 0, -0.4, 0.14, 5.5, seg=8)
        for k in range(5): a.link(m["dark"], (-0.1, 5.2 - k * 0.2, -0.4), (-3.0, 5.0 - k * 0.3, -5.5 + k * 0.5), 0.012, 4)
        a.box(mat("Puddle", "#5B7C8D", 0.05, 0.0), -1.8, 0.1, -0.5, 1.4, 0.005, 1.1)
        a.box(m["dark"], -2.4, 0.02, 4.8, 0.7, 0.2, 0.6) if False else None
        a.box(mat("Bin_Overflow", "#4A5A3F", 0.9), -2.7, 0.1, 5.3, 0.5, 0.9, 0.5)
        a.box(m["wood"], -2.55, 0.1, -1.5, 0.5, 0.9, 0.7)   # crates
    a.box(m["asph"], 4.0, -0.02, 0, 5.0, 0.02, L)
    return a

def furniture():
    a = Asset("KL_Street_Furniture"); m = M()
    items = []
    # 1 pedestrian lamp w/ banner
    a.push(-6, 0, 0)
    a.box(m["steel"], 0, 0, 0, 0.12, 5.2, 0.12); a.box(m["steel"], 0.5, 5.1, 0, 1.0, 0.07, 0.07); a.box(m["cabE"], 0.95, 5.05, 0, 0.45, 0.06, 0.22)
    a.box(m["cobp"], -0.35, 3.2, 0, 0.04, 1.4, 0.5); a.box(m["white"], -0.37, 3.7, 0, 0.02, 0.4, 0.3)
    a.pop()
    # 2 bench
    a.push(-4, 0, 0)
    a.box(m["wood"], 0, 0.45, 0, 1.8, 0.07, 0.45); a.box(m["wood"], 0, 0.75, -0.22, 1.8, 0.35, 0.05, rx=-8)
    for sx in (-0.8, 0.8): a.box(m["dark"], sx, 0, 0, 0.06, 0.45, 0.4)
    a.pop()
    # 3 bin (recycling pair)
    a.push(-2.4, 0, 0)
    for i, c in enumerate((COBALT, EMERALD)): a.cyl(mat("Bin_" + c, c, 0.6), i * 0.55, 0, 0, 0.22, 0.9, seg=12); a.cyl(m["dark"], i * 0.55, 0.9, 0, 0.23, 0.05, seg=12)
    a.pop()
    # 4 bike rack (3 loops)
    a.push(-1, 0, 0)
    for i in range(3):
        x = i * 0.5
        a.link(m["steel"], (x, 0, 0), (x, 0.8, 0), 0.025, 6); a.link(m["steel"], (x, 0.8, 0), (x, 0.8, 0.0), 0.025, 6)
        a.link(m["steel"], (x, 0.8, 0), (x, 0.8, 0.35), 0.025, 6); a.link(m["steel"], (x, 0.8, 0.35), (x, 0, 0.35), 0.025, 6)
    a.pop()
    # 5 traffic light (pedestrian green-man)
    a.push(1, 0, 0)
    a.box(m["dark"], 0, 0, 0, 0.12, 3.2, 0.12); a.box(m["dark"], 0, 2.5, 0.07, 0.3, 0.8, 0.2)
    a.box(mat("Emissive_Green", "#2EEA7A", 0.4, emit="#2EEA7A", es=2.0), 0, 2.62, 0.18, 0.12, 0.2, 0.02); a.box(mat("Emissive_Red", RED, 0.4, emit="#FF2A2A", es=2.0), 0, 2.95, 0.18, 0.12, 0.2, 0.02)
    a.pop()
    # 6 bollard row + 7 sign "BAS SAHAJA"
    a.push(2.5, 0, 0)
    for i in range(4): a.cyl(m["redp"], i * 0.5, 0, 0, 0.06, 0.8, seg=8); a.cyl(m["white"], i * 0.5, 0.55, 0, 0.062, 0.1, seg=8)
    a.pop()
    a.push(5, 0, 0)
    a.box(m["steel"], 0, 0, 0, 0.07, 3.0, 0.07); a.box(m["cobp"], 0, 2.3, 0.05, 0.9, 0.55, 0.05)
    for k in range(5): a.box(m["white"], -0.35 + k * 0.17, 2.4, 0.09, 0.1, 0.32, 0.01)
    a.pop()
    # 8 bunting line (gold/red/emerald/cobalt flags)
    a.push(7.5, 0, 0)
    a.box(m["steel"], 0, 0, 0, 0.1, 4.0, 0.1); a.box(m["steel"], 0, 0, 5, 0.1, 4.0, 0.1)
    for i in range(10):
        c = (RED, GOLD, EMERALD, COBALT)[i % 4]; t = (i + 0.5) / 10; sag = -0.5 * (1 - (2 * t - 1) ** 2)
        a.poly(mat("Bunting_" + c, c, 0.7, double=True), [(0, 3.8 + sag, 5 * t - 0.2), (0, 3.8 + sag, 5 * t + 0.2), (0, 3.4 + sag, 5 * t)])
    a.pop()
    # 9 tactile paving + drain grate + phone-charging kiosk
    a.box(m["tact"], 9.5, 0, 0, 1.6, 0.02, 0.5); a.box(m["dark"], 9.5, 0, 1, 0.5, 0.02, 0.5)
    a.box(m["cobp"], 11, 0, 0, 0.6, 1.8, 0.4); a.box(m["amberE"], 11, 1.1, 0.205, 0.4, 0.3, 0.01)
    return a

if __name__ == "__main__":
    out = sys.argv[1]
    build_and_export(out, "kl_island_bus_stop", [island_bus_stop])
    build_and_export(out, "kl_protected_bike_lane", [protected_bike_lane])
    build_and_export(out, "kl_fivefootway_pair", [lambda: five_foot_way(False), lambda: five_foot_way(True)])
    build_and_export(out, "kl_street_furniture", [furniture])
