"""Rain effects: streak volume, splash rings, puddles, umbrellas, roof drips."""
import sys, os, math, random; sys.path.insert(0, os.path.dirname(__file__))
import kl; from kl import *

def rain_volume(w=14.0, h=9.0, d=14.0, n=900, seed=5):
    a = Asset("KL_Rain_Volume"); r = random.Random(seed)
    m = mat("Rain_Streak", "#DCEBF5", 0.2, emit="#CFE6F5", es=0.6, alpha=0.5, double=True)
    for i in range(n):
        x, z, y = r.uniform(-w / 2, w / 2), r.uniform(-d / 2, d / 2), r.uniform(0.2, h)
        L = r.uniform(0.35, 0.7); lean = 0.08 * L
        a.poly(m, [(x, y, z), (x + 0.012, y, z), (x + 0.012 + lean, y - L, z), (x + lean, y - L, z)], True)
    return a

def splash_puddle():
    a = Asset("KL_Puddle_Splashes"); r = random.Random(2)
    wet = mat("Puddle_Water", "#6C8FA3", 0.03, 0.0, alpha=0.75, double=True)
    ring = mat("Ripple_Ring", "#F0F8FF", 0.3, emit="#DDEEFF", es=0.5, alpha=0.65, double=True)
    a.box(wet, 0, 0.004, 0, 3.0, 0.004, 2.0)
    for i in range(18):
        x, z, rr = r.uniform(-1.3, 1.3), r.uniform(-0.8, 0.8), r.uniform(0.05, 0.22)
        for k in range(14):
            t0, t1 = k * math.pi * 2 / 14, (k + 1) * math.pi * 2 / 14
            p0 = (x + rr * math.cos(t0), 0.012, z + rr * 0.8 * math.sin(t0)); p1 = (x + rr * math.cos(t1), 0.012, z + rr * 0.8 * math.sin(t1))
            q0 = (x + (rr - 0.012) * math.cos(t0), 0.012, z + (rr - 0.012) * 0.8 * math.sin(t0)); q1 = (x + (rr - 0.012) * math.cos(t1), 0.012, z + (rr - 0.012) * 0.8 * math.sin(t1))
            a.poly(ring, [p0, q0, q1, p1], True)
    return a

def umbrella(c, name):
    a = Asset(name); steel = mat("Metal_Silver", STEEL, 0.3, 0.9); ca = mat("Umbrella_" + name, c, 0.6, double=True); wood = mat("Timber_Dark", WOOD_D, 0.7)
    a.cyl(steel, 0, 0.9, 0, 0.012, 1.05, seg=6); a.cyl(ca, 0, 1.78, 0, 0.55, 0.22, r2=0.02, seg=16)
    a.cyl(wood, 0, 0.75, 0, 0.018, 0.16, seg=6)
    for k in range(8):
        ang = k * 45; a.link(steel, (0, 1.99, 0), (0.55 * math.sin(math.radians(ang)), 1.78, 0.55 * math.cos(math.radians(ang))), 0.006, 4)
    return a

def umbrella_set():
    a = Asset("KL_Umbrellas")
    for i, c in enumerate((COBALT, GOLD, RED, EMERALD)):
        u = umbrella(c, f"u{i}")
        for n, b in u.bms.items():
            bm = a._bm(u.mats[n]); 
            tmp = {}
            for v in b.verts: tmp[v] = bm.verts.new((v.co.x + i * 1.3, v.co.y, v.co.z))
            for f in b.faces: nf = bm.faces.new([tmp[v] for v in f.verts]); nf.smooth = f.smooth
    return a

def roof_drips(L=6.0):
    a = Asset("KL_Roof_Drips"); r = random.Random(8)
    m = mat("Drip_Streak", "#E6F2FA", 0.2, emit="#D8ECF8", es=0.5, alpha=0.55, double=True)
    a.box(mat("Eave_Gutter", "#6E767C", 0.4, 0.8), 0, 3.0, 0, 0.12, 0.1, L)
    for i in range(int(L / 0.15)):
        z = -L / 2 + 0.1 + i * 0.15 + r.uniform(-0.03, 0.03); ln = r.uniform(0.6, 2.4)
        a.poly(m, [(0, 3.0, z), (0.01, 3.0, z), (0.01, 3.0 - ln, z), (0, 3.0 - ln, z)], True)
    return a

if __name__ == "__main__":
    def shift(f, x):
        def g():
            a = f(); [kl.bmesh.ops.transform(b, matrix=kl._T(x, 0, 0), verts=b.verts) for b in a.bms.values()]; return a
        return g
    build_and_export(sys.argv[1], "kl_rain_fx", [rain_volume, shift(splash_puddle, 16), shift(umbrella_set, 22), shift(roof_drips, 30)])
