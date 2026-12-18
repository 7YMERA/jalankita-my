"""Tropical flora: coconut & traveller palms, angsana, bamboo, hibiscus, frangipani, planters, ferns."""
import sys, os, random, math; sys.path.insert(0, os.path.dirname(__file__))
import kl; from kl import *

def _m():
    return dict(bark=mat("Bark_Warm", WOOD_D, 0.85), bark_l=mat("Bark_Pale", "#8C7B64", 0.9), leaf=mat("Foliage_Emerald", LEAF_M, 0.8),
                leafd=mat("Foliage_Deep", LEAF_D, 0.85), leafb=mat("Foliage_Bright", LEAF_B, 0.8), gold=mat("Flower_Gold", GOLD, 0.7),
                red=mat("Flower_Crimson", RED, 0.7), white=mat("Flower_White", "#F7F3E6", 0.7), coco=mat("Coconut", "#6B4A2B", 0.8),
                bam=mat("Bamboo_Green", "#8DB04A", 0.6), bam_d=mat("Bamboo_Node", "#5F7E2C", 0.7), pot=mat("Terracotta", TERRA, 0.85),
                conc=mat("Concrete", CONC, 0.9), soil=mat("Soil", "#4A3524", 0.95))

def frond(a, m, x, y, z, ang, length=3.2, droop=1.0, mat_=None, w=0.45):
    """A drooping palm frond as a chain of tapered quads."""
    mt = mat_ or m["leaf"]; n = 6
    ca, sa = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    prev = (x, y, z); 
    for i in range(1, n + 1):
        t = i / n; d = t * length; yy = y + 0.6 * math.sin(t * 2.2) * length * 0.35 - droop * t * t * length * 0.45
        p = (x + sa * d, yy, z + ca * d)
        wd = w * (1 - t * 0.8) * (0.6 + 0.8 * math.sin(math.pi * (t + 0.1)))
        a.box(mt, (prev[0] + p[0]) / 2, (prev[1] + p[1]) / 2, (prev[2] + p[2]) / 2, wd * 2, 0.04,
              math.dist(prev, p) * 1.05, ry=ang, rx=-math.degrees(math.atan2(p[1] - prev[1], math.dist((prev[0], prev[2]), (p[0], p[2])) or 1)), c=True)
        prev = p

def coconut_palm(h=9.0, seed=1):
    a = Asset("KL_Coconut_Palm"); m = _m(); r = random.Random(seed)
    pts = [(0.0, 0, 0)]
    bend = 0.9
    top = (bend, h, 0.3)
    for i in range(1, 9):
        t = i / 8; pts.append((bend * t * t, h * t, 0.3 * t * t))
    for p, q in zip(pts[:-1], pts[1:]):
        k = 1 - (p[1] / h) * 0.4
        a.link(m["bark_l"], p, q, 0.3 * k, 8, 0.3 * (1 - (q[1] / h) * 0.4))
    for k in range(9): a.cyl(m["bark"], pts[1 + k // 2][0] * 0 + pts[min(8, 1 + k // 2)][0], 0 if False else 0.0, 0, 0.0, 0.0) if False else None
    tx, ty, tz = top
    for i in range(16):
        ang = i * 23 + r.uniform(-8, 8)
        frond(a, m, tx, ty + 0.1, tz, ang, length=r.uniform(3.0, 3.8), droop=r.uniform(1.1, 1.6), mat_=m["leaf"] if i % 2 else m["leafd"], w=0.5)
    for i in range(3): a.sph(m["coco"], tx + math.sin(i * 2.1) * 0.25, ty - 0.15, tz + math.cos(i * 2.1) * 0.25, 0.17, seg=8)
    return a

def traveller_palm():
    a = Asset("KL_Travellers_Palm"); m = _m()
    a.cyl(m["bark_l"], 0, 0, 0, 0.18, 3.2, r2=0.13, seg=8)
    for i in range(11):
        ang = (i - 5) * 11
        x = 0; 
        a.box(m["leaf"] if i % 2 else m["leafb"], 0, 3.1 + 0.015 * i, 0, 0.0, 0.0, 0.0) if False else None
        # fan leaves lie in the x/y plane (the fan opens sideways), stacked slightly in z
        a.link(m["leafb"], (0, 3.2, 0.03 * (i - 5)), (math.sin(math.radians(ang)) * 3.4, 3.2 + math.cos(math.radians(ang)) * 3.4 + 0.5, 0.05 * (i - 5)), 0.03, 5)
        a.box(m["leaf"], math.sin(math.radians(ang)) * 3.0 * 0.93, 3.2 + math.cos(math.radians(ang)) * 3.0 + 0.5 * 0.85 - 0.3, 0.04 * (i - 5), 0.2, 1.8, 0.03, rz=-ang, c=True)
    return a

def angsana(h=8.0):
    a = Asset("KL_Angsana_Tree"); m = _m(); r = random.Random(4)
    a.cyl(m["bark"], 0, 0, 0, 0.34, h * 0.6, r2=0.22, seg=9)
    for i in range(5):
        ang = i * 72 + 10
        end = (math.sin(math.radians(ang)) * 3.0, h * 0.95 + r.uniform(-0.3, 0.3), math.cos(math.radians(ang)) * 3.0)
        a.link(m["bark"], (0, h * 0.55, 0), end, 0.13, 6, 0.07)
        for k in range(3):
            for q in range(3): a.sph((m["leafd"], m["leaf"], m["leafb"])[(k + q) % 3], end[0] * (0.7 + 0.2 * k) + math.sin(q * 2.1) * 0.9, end[1] + 0.25 * k + 0.1 * q, end[2] * (0.7 + 0.2 * k) + math.cos(q * 2.1) * 0.9, 1.25, 0.7, 1.25, seg=8)
            if r.random() < 0.7: a.sph(m["gold"], end[0] * (0.75 + 0.2 * k) + r.uniform(-.6, .6), end[1] + 0.8 * 0.3 + 0.25 * k, end[2] * (0.75 + 0.2 * k) + r.uniform(-.6, .6), 0.22, 0.12, 0.22, seg=6)
    return a

def bamboo_clump():
    a = Asset("KL_Bamboo_Clump"); m = _m(); r = random.Random(9)
    for i in range(14):
        ang = r.uniform(0, 6.28); d = r.uniform(0.0, 0.6); h = r.uniform(6, 9.5); lean = r.uniform(0.2, 0.9) * (1 if i % 2 else -1)
        base = (math.sin(ang) * d, 0, math.cos(ang) * d); tip = (base[0] + math.sin(ang) * lean, h, base[2] + math.cos(ang) * lean)
        a.link(m["bam"], base, tip, 0.06, 6, 0.035)
        for n in range(1, 7):
            t = n / 7; p = (base[0] + (tip[0] - base[0]) * t, h * t, base[2] + (tip[2] - base[2]) * t)
            a.cyl(m["bam_d"], p[0], p[1], p[2], 0.075 * (1 - t * 0.4), 0.05, seg=6)
        for n in range(5): a.sph(m["leafb"], tip[0] + r.uniform(-.5, .5), tip[1] - n * 0.5 + 0.2, tip[2] + r.uniform(-.5, .5), 0.5, 0.18, 0.28, seg=6)
    return a

def hibiscus_hedge(L=6.0):
    a = Asset("KL_Hibiscus_Hedge"); m = _m(); r = random.Random(3)
    a.box(m["conc"], 0, 0, 0, 1.1, 0.35, L); a.box(m["soil"], 0, 0.35, 0, 0.95, 0.04, L - 0.2)
    n = int(L / 0.7)
    for i in range(n):
        z = -L / 2 + 0.4 + i * (L - 0.8) / max(1, n - 1)
        a.sph(m["leafd"], 0, 0.9, z, 0.5, 0.55, 0.45, seg=8); a.sph(m["leaf"], 0.1, 1.2, z + 0.1, 0.35, 0.3, 0.35, seg=8)
        for k in range(2): a.sph(m["red"], r.uniform(-.3, .3), 1.0 + r.random() * 0.5, z + r.uniform(-.3, .3) , 0.09, 0.05, 0.09, seg=6) if r.random() < 0.8 else None
        a.sph(m["gold"], 0.35, 1.3, z, 0.04, 0.12, 0.04, seg=5)
    return a

def frangipani():
    a = Asset("KL_Frangipani"); m = _m()
    a.cyl(m["bark_l"], 0, 0, 0, 0.18, 1.6, r2=0.12, seg=8)
    for i, (x, z) in enumerate(((0.5, 0.2), (-0.5, 0.3), (0.0, -0.6), (0.6, -0.5))):
        a.link(m["bark_l"], (0, 1.5, 0), (x, 2.4 + i % 2 * 0.3, z), 0.08, 6, 0.06)
        a.sph(m["leaf"], x, 2.7 + i % 2 * 0.3, z, 0.8, 0.45, 0.8, seg=9)
        for k in range(4): a.sph(m["white"], x + math.sin(k * 1.7) * 0.5, 3.0 + i % 2 * 0.3, z + math.cos(k * 1.7) * 0.5, 0.11, 0.05, 0.11, seg=6); a.sph(m["gold"], x + math.sin(k * 1.7) * 0.5, 3.03 + i % 2 * 0.3, z + math.cos(k * 1.7) * 0.5, 0.04, 0.03, 0.04, seg=5)
    return a

def planters():
    a = Asset("KL_Pot_Plants"); m = _m()
    for i, (x, c) in enumerate(((0, "terra"), (1.1, "terra"), (2.1, "terra"))):
        a.cyl(m["pot"], x, 0, 0, 0.3 - i * 0.03, 0.55, r2=0.38 - i * 0.03, seg=12); a.cyl(m["soil"], x, 0.5, 0, 0.34, 0.03, seg=12)
    for k in range(7): frond(a, m, 0, 0.55, 0, k * 51, length=0.9, droop=0.5, w=0.2)                      # fern
    for k in range(9): a.box(m["leafb"], 1.1, 0.5 + 0.0, 0, 0.12, 0.7, 0.03, ry=k * 40, rx=18, c=False)  # snake plant
    for k in range(5): a.sph(m["leaf"], 2.1 + math.sin(k) * 0.2, 0.85 + k * 0.05, math.cos(k) * 0.2, 0.2, 0.12, 0.2, seg=6); a.sph(m["red"], 2.1 + math.sin(k) * 0.25, 1.1, math.cos(k) * 0.2, 0.09, 0.05, 0.09, seg=6)
    return a

if __name__ == "__main__":
    out = sys.argv[1]
    def shift(f, x):
        def g():
            a = f(); [kl.bmesh.ops.transform(b, matrix=kl._T(x, 0, 0), verts=b.verts) for b in a.bms.values()]; return a
        return g
    build_and_export(out, "kl_tropical_flora", [coconut_palm, shift(traveller_palm, 5), shift(angsana, 12), shift(bamboo_clump, 20), shift(hibiscus_hedge, 27), shift(frangipani, 33), shift(planters, 38)])
