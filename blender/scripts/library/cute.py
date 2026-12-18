"""Cute low-poly redesigns: chunky bevelled shapes, big wheels/heads, saturated palette. Frame-friendly (<~1.5k tris each)."""
import sys, os, math; sys.path.insert(0, os.path.dirname(__file__))
import kl; from kl import *

def P():
    return dict(blue=mat("Cute_Cobalt", "#1F66D1", 0.55), red=mat("Cute_Red", "#E8333F", 0.55), white=mat("Cute_White", "#F7F4EE", 0.6),
                glass=mat("Cute_Glass", "#7FB6E6", 0.2, 0.1), dark=mat("Cute_Dark", "#2B3037", 0.7), tyre=mat("Cute_Tyre", "#23272B", 0.9),
                hub=mat("Cute_Hub", "#D8DDE2", 0.4, 0.5), gold=mat("Cute_Gold", "#FFB259", 0.55), green=mat("Cute_Emerald", "#13935F", 0.6),
                leaf=mat("Cute_Leaf", "#2FA860", 0.7), leaf2=mat("Cute_Leaf_Light", "#6CC24A", 0.7), leafd=mat("Cute_Leaf_Deep", "#17804F", 0.7),
                bark=mat("Cute_Bark", "#8A5A36", 0.8), cream=mat("Cute_Cream", "#F6E9CE", 0.75), yel=mat("Cute_Butter", "#F7CF6B", 0.75),
                teal=mat("Cute_Teal", "#37A6A0", 0.75), pink=mat("Cute_Terracotta", "#D9674A", 0.75), skin=mat("Cute_Skin", "#D9A074", 0.7),
                skin2=mat("Cute_Skin_Dark", "#A8714A", 0.7), hair=mat("Cute_Hair", "#2A1E18", 0.8), lamp=mat("Cute_Lamp", "#FFF0C2", 0.4, emit="#FFE7A0", es=1.2),
                sand=mat("Cute_Sand", "#E5D7BC", 0.85), shut=mat("Cute_Shutter", "#8E5B3A", 0.7))

def wheel(a, p, x, y, z, r, w=0.35):
    a.cyl(p["tyre"], x, y, z, r, w, seg=14, rz=90, c=True); a.cyl(p["hub"], x + (0.02 if x > 0 else -0.02), y, z, r * 0.55, w + 0.04, seg=10, rz=90, c=True)

def bus():
    a = Asset("Cute_Bus"); p = P()
    a.rbox(p["blue"], 0, 0.55, 0, 2.7, 1.1, 8.6, 0.35)
    a.rbox(p["white"], 0, 1.55, 0, 2.6, 1.9, 8.4, 0.4)
    a.rbox(p["glass"], 0, 1.95, 0, 2.72, 0.95, 7.4, 0.25)                       # window band
    a.rbox(p["glass"], 0, 1.75, 4.25, 2.3, 1.3, 0.2, 0.2)                        # windscreen
    a.rbox(p["red"], 0, 1.05, 0, 2.74, 0.22, 8.2, 0.08)
    a.rbox(p["white"], 0, 3.4, 0, 2.2, 0.32, 5.0, 0.15)                          # roof pod
    for sx in (-0.85, 0.85): a.sph(p["lamp"], sx, 0.95, 4.35, 0.26, 0.26, 0.12, seg=8)
    for sx in (-0.9, 0.9): a.sph(p["red"], sx, 1.0, -4.35, 0.2, 0.18, 0.1, seg=8)
    a.rbox(p["gold"], 0, 3.0, 4.28, 1.9, 0.38, 0.1, 0.08)                          # destination board
    for z in (2.7, -2.7):
        for sx in (-1, 1): wheel(a, p, sx * 1.25, 0.62, z, 0.62)
    return a

def lrt():
    a = Asset("Cute_LRT")
    p = P()
    for i, z in enumerate((-4.9, 4.9)):
        a.rbox(p["white"], 0, 0.7, z, 2.5, 2.3, 9.4, 0.45)
        a.rbox(p["blue"], 0, 0.7, z, 2.56, 0.85, 9.2, 0.2)
        a.rbox(p["glass"], 0, 1.75, z, 2.58, 0.9, 8.2, 0.2)
        a.rbox(p["dark"], 0, 3.0, z, 1.4, 0.2, 6, 0.08)
        for dz in (-3, 3):
            for sx in (-1, 1): wheel(a, p, sx * 0.9, 0.42, z + dz, 0.42, 0.25)
    a.sph(p["white"], 0, 1.7, 9.6, 1.25, 1.1, 1.3, seg=10); a.sph(p["blue"], 0, 0.9, 9.6, 1.22, 0.45, 0.9, seg=10)
    a.sph(p["glass"], 0, 1.95, 10.05, 0.95, 0.5, 0.35, seg=8)
    a.sph(p["white"], 0, 1.7, -9.6, 1.25, 1.1, 1.3, seg=10); a.sph(p["blue"], 0, 0.9, -9.6, 1.22, 0.45, 0.9, seg=10)
    a.sph(p["glass"], 0, 1.95, -10.05, 0.95, 0.5, 0.35, seg=8)
    for sx in (-0.7, 0.7): a.sph(p["lamp"], sx, 1.0, 10.4, 0.2, 0.2, 0.1, seg=6)
    a.rbox(p["dark"], 0, 0.55, 0, 2.0, 0.2, 0.4, 0.05)
    return a

def car(name, color, kind="sedan", taxi=False):
    a = Asset(name); p = P(); body = mat("Cute_Car_" + name, color, 0.4, 0.1)
    L = {"sedan": 3.6, "hatch": 3.1, "mpv": 3.5}[kind]
    a.rbox(body, 0, 0.35, 0, 1.75, 0.8, L, 0.3)
    cl = {"sedan": 1.9, "hatch": 1.8, "mpv": 2.5}[kind]
    cz = -0.1 if kind != "mpv" else -0.3
    a.rbox(p["glass"], 0, 0.95, cz, 1.5, 0.62, cl, 0.25); a.rbox(body, 0, 1.5, cz, 1.4, 0.14, cl - 0.15, 0.06)
    for sx in (-0.58, 0.58): a.sph(p["lamp"], sx, 0.78, L / 2 + 0.0, 0.2, 0.15, 0.08, seg=6); a.sph(p["red"], sx, 0.78, -L / 2, 0.17, 0.12, 0.06, seg=6)
    for z in (L / 2 - 0.75, -L / 2 + 0.75):
        for sx in (-1, 1): wheel(a, p, sx * 0.88, 0.38, z, 0.38, 0.25)
    if taxi: a.rbox(mat("Cute_Taxi_Sign", "#FFF4C2", 0.4, emit="#FFF4C2", es=0.9), 0, 1.6, -0.1, 0.5, 0.22, 0.28, 0.06)
    return a

def cars():
    pk = []
    for i, (n, c, k, t) in enumerate((("Cute_Hatch_Red", "#E8333F", "hatch", False), ("Cute_Sedan_Cobalt", "#1F66D1", "sedan", False), ("Cute_Taxi", "#F7CF6B", "sedan", True), ("Cute_MPV_Mint", "#6CCFA8", "mpv", False))):
        a = car(n, c, k, t); [kl.bmesh.ops.transform(b, matrix=kl._T(i * 3, 0, 0), verts=b.verts) for b in a.bms.values()]; pk.append(a)
    return pk

def shophouse_row():
    a = Asset("Cute_Shophouse_Row"); p = P()
    for i, (wall, shut) in enumerate((("cream", "green"), ("yel", "blue"), ("teal", "red"))):
        x = (i - 1) * 4.2
        a.rbox(p[wall], x, 0.3, 0, 4.0, 6.8, 5.5, 0.35)
        a.rbox(p["pink"], x, 7.0, 0.1, 4.25, 0.7, 6.1, 0.3)                      # roof
        a.rbox(p["pink"], x, 7.6, 0.1, 3.6, 0.6, 5.2, 0.3)
        a.rbox(p["white"], x, 3.5, 3.0, 3.6, 0.3, 1.2, 0.12)                    # first-floor ledge
        for sx in (-0.95, 0.95):
            a.rbox(p["glass"], x + sx, 4.4, 2.78, 1.1, 1.8, 0.3, 0.2); a.rbox(p[shut], x + sx - 0.7 * (1 if sx > 0 else -1) * 0.0 + (0.7 if sx > 0 else -0.7), 4.4, 2.82, 0.35, 1.8, 0.3, 0.12)
            a.cyl(p["white"], x + sx * 1.8, 0.3, 3.5, 0.22, 3.0, seg=10)         # column
        a.rbox(p["dark"], x, 0.35, 2.7, 2.6, 2.4, 0.3, 0.15)                      # shutter door
        a.rbox(p["gold"], x, 2.9, 2.9, 2.2, 0.5, 0.2, 0.1)                        # sign
        a.sph(p["leaf"], x + 1.7, 0.7, 3.6, 0.3, 0.3, 0.3, seg=7)
    a.rbox(p["white"], 0, 3.0, 3.55, 12.4, 0.3, 0.7, 0.1)                         # shared kaki lima beam
    return a

def people():
    pk = []
    cfg = (("Cute_Girl_Hijab", "#E8333F", "skin", "#13935F"), ("Cute_Boy", "#1F66D1", "skin2", "#2B3037"), ("Cute_Auntie", "#F7CF6B", "skin", "#6B4A8A" if False else "#37A6A0"), ("Cute_Worker", "#13935F", "skin2", "#2B3037"), ("Cute_Kid", "#FFB259", "skin", "#1F66D1"))
    for i, (n, shirt, sk, pant) in enumerate(cfg):
        a = Asset(n); p = P(); k = 0.65 if n == "Cute_Kid" else 1.0
        sh = mat("Cute_Shirt_" + n, shirt, 0.7); pt = mat("Cute_Pant_" + n, pant, 0.75)
        a.rbox(pt, 0, 0, 0, 0.36 * k, 0.62 * k, 0.24 * k, 0.07)
        a.rbox(sh, 0, 0.5 * k, 0, 0.46 * k, 0.62 * k, 0.28 * k, 0.12)
        a.sph(p[sk], 0, 1.35 * k, 0, 0.3 * k, 0.3 * k, 0.28 * k, seg=10)       # big head
        a.sph(p["hair"] if n != "Cute_Girl_Hijab" else mat("Cute_Hijab", "#F7F4EE", 0.7), 0, 1.45 * k, -0.03 * k, 0.32 * k, 0.28 * k, 0.3 * k, seg=10)
        for sx in (-1, 1): a.rbox(sh, sx * 0.3 * k, 0.6 * k, 0, 0.12 * k, 0.45 * k, 0.12 * k, 0.04); a.rbox(p["dark"], sx * 0.1 * k, -0.0, 0.05, 0.14 * k, 0.1 * k, 0.26 * k, 0.04)
        [kl.bmesh.ops.transform(b, matrix=kl._T(i * 1.4, 0, 0), verts=b.verts) for b in a.bms.values()]; pk.append(a)
    return pk

def rider():
    a = Asset("Cute_Moto_Rider"); p = P()
    for z in (0.7, -0.7): wheel(a, p, 0, 0.38, z, 0.38, 0.2)
    a.rbox(p["red"], 0, 0.4, 0, 0.5, 0.5, 1.3, 0.18); a.rbox(p["red"], 0, 0.55, 0.65, 0.4, 0.7, 0.3, 0.12)
    a.rbox(p["dark"], 0, 0.9, -0.2, 0.4, 0.14, 0.7, 0.05); a.sph(p["lamp"], 0, 1.0, 0.85, 0.15, 0.15, 0.08, seg=6)
    a.rbox(p["blue"], 0, 0.95, -0.1, 0.5, 0.7, 0.3, 0.12)
    a.sph(p["skin"], 0, 1.85, 0.0, 0.24, 0.24, 0.23, seg=10); a.sph(p["gold"], 0, 1.95, -0.01, 0.28, 0.25, 0.27, seg=10)
    for sx in (-1, 1): a.rbox(p["blue"], sx * 0.33, 1.2, 0.25, 0.12, 0.12, 0.5, 0.04); a.rbox(p["dark"], sx * 0.22, 0.45, 0.25, 0.14, 0.5, 0.2, 0.05)
    return a

def rain_tree():
    a = Asset("Cute_Rain_Tree"); p = P()
    a.cyl(p["bark"], 0, 0, 0, 0.7, 3.2, r2=0.45, seg=9)
    for i, (x, y, z, r) in enumerate(((0, 4.6, 0, 2.5), (2.4, 4.1, 0.6, 1.9), (-2.3, 4.2, -0.4, 2.0), (0.4, 4.0, 2.3, 1.8), (-0.4, 4.2, -2.4, 1.9), (1.2, 5.6, -0.6, 1.5))):
        a.sph((p["leaf"], p["leaf2"], p["leafd"])[i % 3], x, y, z, r, r * 0.7, r, seg=9)
    return a

def palm():
    a = Asset("Cute_Coconut_Palm"); p = P()
    pts = [(0.3 * (t / 6) ** 2 * 3, t * 1.3, 0) for t in range(7)]
    for (x0, y0, _), (x1, y1, _) in zip(pts[:-1], pts[1:]): a.link(p["bark"], (x0, y0, 0), (x1, y1, 0), 0.28, 8, 0.24)
    tx, ty = pts[-1][0], pts[-1][1]
    for i in range(7):
        ang = math.radians(i * 51); dx, dz = math.sin(ang), math.cos(ang)
        a.link(p["leaf"] if i % 2 else p["leaf2"], (tx, ty, 0), (tx + dx * 2.4, ty + 0.2, dz * 2.4), 0.3, 5, 0.06)
        a.link(p["leafd"], (tx + dx * 2.4, ty + 0.2, dz * 2.4), (tx + dx * 3.2, ty - 0.9, dz * 3.2), 0.2, 5, 0.04)
    for i in range(3): a.sph(p["bark"], tx + math.sin(i * 2.1) * 0.35, ty - 0.35, math.cos(i * 2.1) * 0.35, 0.25, seg=7)
    return a

def station():
    a = Asset("Cute_Station"); p = P()
    a.rbox(p["cream"], 0, 0.0, 0, 14, 4.2, 9, 0.5)
    a.sph(p["green"], 0, 4.0, 0, 7.6, 2.2, 5.2, seg=12)                           # big friendly roof
    a.rbox(p["white"], 0, 4.1, 4.6, 12.5, 0.4, 0.5, 0.1)
    for i in range(5):
        x = -5.6 + i * 2.8; a.rbox(p["glass"], x, 0.5, 4.55, 1.6, 2.8, 0.3, 0.45); a.cyl(p["white"], x + 1.4, 0, 4.7, 0.25, 3.6, seg=9)
    a.rbox(p["blue"], 0, 3.4, 4.75, 4.2, 0.9, 0.25, 0.15); a.rbox(p["white"], 0, 3.52, 4.9, 3.6, 0.5, 0.1, 0.1)
    for sx in (-1, 1): a.rbox(p["gold"], sx * 5, 0.0, -5.0, 3.0, 0.5, 4, 0.1)
    return a

def tod():
    a = Asset("Cute_Tower_Block"); p = P()
    a.rbox(p["cream"], 0, 0, 0, 7, 3.0, 7, 0.5); a.rbox(p["white"], 0, 3.0, 0, 5.6, 13.0, 5.6, 0.5)
    for k in range(6):
        c = (p["red"], p["gold"], p["green"], p["blue"], p["teal"], p["yel"])[k]
        a.rbox(c, 0, 3.6 + k * 2.0, 2.95, 5.0, 0.9, 0.5, 0.15)                       # colourful balcony bands
        a.rbox(p["glass"], 0, 4.2 + k * 2.0, 2.82, 3.8, 0.6, 0.12, 0.1)
    a.rbox(p["green"], 0, 16.0, 0, 6.2, 0.7, 6.2, 0.25); a.sph(p["leaf"], 1.4, 17.2, 1.0, 1.3, 0.9, 1.3, seg=8); a.sph(p["leaf2"], -1.5, 17.0, -1.0, 1.1, 0.8, 1.1, seg=8)
    for sx in (-1, 1): a.cyl(p["white"], sx * 3.2, 0, 3.6, 0.3, 3.0, seg=8)
    return a

def bus_stop():
    a = Asset("Cute_Bus_Stop"); p = P()
    for sx in (-1.7, 1.7): a.rbox(p["white"], sx, 0, 0, 0.25, 2.8, 0.25, 0.06)
    a.sph(p["green"], 0, 2.9, 0, 2.6, 0.6, 1.5, seg=10)
    a.rbox(p["glass"], 0, 0.5, -0.7, 3.4, 2.0, 0.1, 0.08); a.rbox(p["gold"], 0, 0.5, 0, 2.4, 0.15, 0.7, 0.06)
    a.rbox(p["blue"], 1.9, 0, 0.0, 0.2, 3.6, 0.2, 0.05); a.rbox(p["blue"], 1.9, 3.1, 0.0, 0.9, 0.7, 0.14, 0.1); a.rbox(p["white"], 1.9, 3.28, 0.1, 0.5, 0.35, 0.05, 0.05)
    return a


def mamak():
    a = Asset("Cute_Mamak_Stall"); p = P()
    a.rbox(p["cream"], 0, 0, -1.6, 5.6, 2.8, 0.5, 0.15); a.rbox(p["gold"], 0, 2.0, -1.3, 4.4, 0.7, 0.2, 0.1); a.rbox(p["dark"], 0, 0.9, -1.2, 5.0, 0.2, 1.0, 0.08)
    a.rbox(p["white"], 0, 0, -1.0, 4.4, 0.9, 0.7, 0.15)
    for i, x in enumerate((-2.6, -1.3, 0, 1.3, 2.6)):
        a.rbox(p["red"] if i % 2 else p["white"], x, 3.0, 0.5, 1.3, 0.12, 4.2, 0.05, rx=-12)       # striped awning
    for sx in (-2.8, 2.8): a.cyl(p["white"], sx, 0, 2.3, 0.1, 2.9, seg=8)
    for x, z in ((-1.7, 0.4), (0, 0.4), (1.7, 0.4), (-0.9, 1.9), (0.9, 1.9)):
        a.cyl(p["dark"], x, 0, z, 0.35, 0.7, r2=0.3, seg=9); a.cyl(p["white"], x, 0.7, z, 0.45, 0.07, seg=10)
        for sx in (-0.65, 0.65): a.cyl(p["blue"], x + sx, 0, z, 0.2, 0.45, seg=7); a.cyl(p["red"], x + sx, 0.45, z, 0.24, 0.07, seg=7)
    return a

def wakaf():
    a = Asset("Cute_Wakaf"); p = P()
    a.rbox(p["bark"], 0, 0.5, 0, 3.2, 0.2, 3.2, 0.08)
    for sx in (-1.4, 1.4):
        for sz in (-1.4, 1.4): a.cyl(p["bark"], sx, 0.5, sz, 0.12, 2.0, seg=7)
    a.cyl(p["pink"], 0, 2.5, 0, 2.9, 1.5, r2=0.12, seg=4, ry=45)                      # pyramid roof
    for sx in (-0.9, 0.9): a.cyl(p["bark"], sx, 0.0, 1.9, 0.12, 0.5, seg=6)
    return a

def surau():
    a = Asset("Cute_Surau"); p = P()
    a.rbox(p["cream"], 0, 0, 0, 6.5, 3.4, 6.5, 0.35); a.rbox(p["teal"], 0, 3.2, 0, 7.0, 0.35, 7.0, 0.12)
    a.cyl(p["white"], 0, 3.5, 0, 2.2, 0.8, seg=12); a.sph(p["green"], 0, 4.3, 0, 2.1, 1.7, 2.1, seg=12); a.cyl(p["gold"], 0, 5.8, 0, 0.08, 1.2, seg=6); a.sph(p["gold"], 0, 7.0, 0, 0.2, seg=6)
    for sx in (-2.4, -0.8, 0.8, 2.4): a.rbox(p["glass"], sx, 0.5, 3.3, 1.0, 1.9, 0.2, 0.4)
    a.cyl(p["white"], 3.6, 0, 3.2, 0.35, 5.6, r2=0.28, seg=9); a.sph(p["green"], 3.6, 5.9, 3.2, 0.5, 0.6, 0.5, seg=8)
    return a

def jejantas():
    a = Asset("Cute_Footbridge"); p = P()
    a.rbox(p["blue"], 0, 5.0, 0, 14.0, 0.5, 2.0, 0.15)
    a.rbox(p["glass"], 0, 5.5, 0, 14.2, 1.3, 2.2, 0.25); a.sph(p["green"], 0, 6.8, 0, 7.4, 0.7, 1.3, seg=10)
    for sx in (-5.5, 5.5): a.rbox(p["white"], sx, 0, 0, 0.9, 5.0, 1.2, 0.2)
    for sx in (-7.4, 7.4): a.rbox(p["glass"], sx, 0, 0, 1.6, 6.0, 1.6, 0.2); a.rbox(p["gold"], sx, 6.0, 0, 1.8, 0.3, 1.8, 0.1)   # lift shafts
    for k in range(7): a.rbox(p["white"], -6 + k * 2.0, 5.5, 0, 0.2, 1.3, 2.3, 0.06)
    a.rbox(p["red"], 0, 4.7, 1.05, 14.0, 0.3, 0.1, 0.05); a.rbox(p["red"], 0, 4.7, -1.05, 14.0, 0.3, 0.1, 0.05)
    for sx in (-1, 1):
        for k in range(10): a.rbox(p["white"], sx * (7.0 + k * 0.7), 5.0 - (k + 1) * 0.5, 0, 0.7, 0.2, 1.8, 0.05)
    return a

def cyclist():
    a = Asset("Cute_Cyclist"); p = P()
    for z in (0.6, -0.6): a.cyl(p["tyre"], 0, 0.32, z, 0.32, 0.09, seg=12, rz=90, c=True); a.cyl(p["hub"], 0, 0.32, z, 0.12, 0.11, seg=8, rz=90, c=True)
    a.link(p["green"], (0, 0.4, -0.6), (0, 0.9, -0.1), 0.05); a.link(p["green"], (0, 0.9, -0.1), (0, 0.4, 0.6), 0.05); a.link(p["green"], (0, 0.9, -0.1), (0, 1.1, 0.5), 0.05)
    a.rbox(p["gold"], 0, 0.9, -0.12, 0.4, 0.7, 0.3, 0.12); a.sph(p["skin"], 0, 1.85, 0.0, 0.24, 0.24, 0.23, seg=10); a.sph(p["leaf"], 0, 1.95, -0.01, 0.28, 0.24, 0.27, seg=10)
    for sx in (-1, 1): a.link(p["blue"], (sx * 0.1, 1.0, -0.12), (sx * 0.1, 0.5, 0.15), 0.07); a.link(p["gold"], (sx * 0.2, 1.4, -0.1), (sx * 0.15, 1.1, 0.5), 0.06)
    a.rbox(p["white"], 0, 0.9, 0.8, 0.5, 0.2, 0.4, 0.08)
    return a

def lamp():
    a = Asset("Cute_Lamp_Post"); p = P()
    a.cyl(p["dark"], 0, 0, 0, 0.14, 5.0, r2=0.1, seg=8); a.link(p["dark"], (0, 5, 0), (0.8, 5.3, 0), 0.07); a.sph(p["lamp"], 0.9, 5.2, 0, 0.3, 0.18, 0.3, seg=8)
    return a

def pasar_malam():
    a = Asset("Cute_Pasar_Malam_Stall"); p = P()
    a.rbox(p["dark"], 0, 0.0, 0, 3.4, 0.9, 1.6, 0.1)
    for i in range(4):
        c = (p["red"], p["gold"], p["leaf2"], p["blue"])[i]
        a.rbox(c, -1.2 + i * 0.8, 0.9, 0.1, 0.7, 0.3, 1.2, 0.1)                       # trays of kuih
        a.sph(p["white"], -1.2 + i * 0.8, 1.3, 0.1, 0.25, 0.14, 0.25, seg=6)
    for sx in (-1.7, 1.7): a.cyl(p["white"], sx, 0, -0.7, 0.07, 2.7, seg=7); a.cyl(p["white"], sx, 0, 0.9, 0.07, 2.4, seg=7)
    for i in range(6): a.rbox(p["green"] if i % 2 else p["gold"], -1.5 + i * 0.6, 2.6, 0.1, 0.6, 0.1, 2.0, 0.04, rx=-8)   # striped canopy
    for i in range(7): a.sph(p["lamp"], -1.8 + i * 0.6, 2.4 - 0.12 * math.sin(i * 0.5), 1.0, 0.1, seg=6)               # string bulbs
    return a

def durian():
    a = Asset("Cute_Durian_Stall"); p = P(); sp = mat("Cute_Durian", "#A9C24E", 0.8)
    a.rbox(p["bark"], 0, 0, 0, 3.2, 0.7, 1.4, 0.1); a.rbox(p["bark"], 0, 0.7, -0.5, 3.2, 1.4, 0.15, 0.05)
    for i in range(7):
        x = -1.2 + i * 0.4; a.sph(sp, x, 0.95, 0.1 + 0.15 * (i % 2), 0.22, 0.2, 0.22, seg=7)
        for k in range(4): a.cyl(sp, x + math.sin(k * 1.6) * 0.15, 0.95 + math.cos(k * 1.6) * 0.15, 0.1 + 0.15 * (i % 2) + 0.12, 0.03, 0.1, r2=0.005, seg=4, rx=60)
    a.cyl(p["white"], -1.5, 0, 0.6, 0.06, 2.3, seg=6); a.cyl(p["white"], 1.5, 0, 0.6, 0.06, 2.3, seg=6)
    a.rbox(p["yel"], 0, 2.2, 0.0, 3.6, 0.14, 1.9, 0.05); a.rbox(p["red"], 0, 1.85, 0.9, 2.8, 0.45, 0.1, 0.06)   # sign
    for x in (-0.8, 0.8): a.rbox(p["gold"], x, 0.7, 0.1, 0.6, 0.12, 0.5, 0.05)
    return a

def kopitiam():
    a = Asset("Cute_Kopitiam"); p = P()
    a.rbox(p["yel"], 0, 0, 0, 7.0, 3.6, 5.0, 0.35); a.rbox(p["pink"], 0, 3.5, 0, 7.6, 0.5, 5.6, 0.25)
    a.rbox(p["white"], 0, 3.0, 2.75, 6.0, 0.7, 0.3, 0.1); a.rbox(p["red"], 0, 3.1, 2.9, 5.0, 0.5, 0.1, 0.1)
    a.rbox(p["glass"], -1.6, 0.6, 2.5, 2.2, 2.0, 0.2, 0.3); a.rbox(p["dark"], 1.7, 0.1, 2.5, 1.4, 2.4, 0.2, 0.2)
    for x in (-2.6, 0, 2.6):
        a.cyl(p["white"], x, 0, 3.6, 0.5, 0.75, r2=0.1, seg=9) if False else a.cyl(p["white"], x, 0, 3.8, 0.4, 0.75, seg=10); a.cyl(p["hub"], x, 0.75, 3.8, 0.52, 0.06, seg=12)
        for sx in (-0.75, 0.75): a.cyl(p["red"], x + sx, 0, 3.8, 0.22, 0.45, seg=7)
    return a

def grab_rider():
    a = Asset("Cute_Delivery_Rider"); p = P()
    for z in (0.7, -0.7): wheel(a, p, 0, 0.38, z, 0.38, 0.2)
    a.rbox(p["white"], 0, 0.4, 0, 0.5, 0.5, 1.3, 0.18); a.rbox(p["white"], 0, 0.55, 0.65, 0.4, 0.7, 0.3, 0.12)
    a.rbox(p["dark"], 0, 0.9, -0.2, 0.4, 0.14, 0.7, 0.05); a.sph(p["lamp"], 0, 1.0, 0.85, 0.15, 0.15, 0.08, seg=6)
    a.rbox(p["green"], 0, 0.95, -0.1, 0.5, 0.7, 0.3, 0.12)
    a.sph(p["skin2"], 0, 1.85, 0.0, 0.24, 0.24, 0.23, seg=10); a.sph(p["green"], 0, 1.95, -0.01, 0.28, 0.25, 0.27, seg=10)
    a.rbox(p["green"], 0, 1.0, -0.85, 0.85, 0.85, 0.8, 0.2); a.rbox(p["white"], 0, 1.85, -0.85, 0.7, 0.08, 0.68, 0.04)  # big delivery box
    for sx in (-1, 1): a.rbox(p["green"], sx * 0.33, 1.2, 0.25, 0.12, 0.12, 0.5, 0.04); a.rbox(p["dark"], sx * 0.22, 0.45, 0.25, 0.14, 0.5, 0.2, 0.05)
    return a

def national_car():
    a = car("Cute_National_Hatch", "#C9CED6", "hatch"); p = P()
    a.rbox(mat("Cute_Chrome", "#E4E8EE", 0.3, 0.6), 0, 0.5, 1.58, 0.9, 0.22, 0.08, 0.05)   # grille
    a.rbox(mat("Cute_Boot_Spoiler", "#4A5260", 0.5), 0, 1.0, -1.6, 1.2, 0.1, 0.25, 0.04)
    return a

def drain():
    a = Asset("Cute_Monsoon_Drain"); p = P(); conc = mat("Cute_Concrete", "#C9C6BF", 0.85); water = mat("Cute_Drain_Water", "#5FA8C9", 0.1, 0.0)
    a.rbox(conc, -1.3, 0, 0, 0.5, 1.4, 8.0, 0.08); a.rbox(conc, 1.3, 0, 0, 0.5, 1.4, 8.0, 0.08); a.rbox(water, 0, 0.1, 0, 2.2, 0.4, 7.8, 0.05)
    for k in range(5): a.rbox(p["dark"], 0, 1.4, -3.2 + k * 1.6, 2.2, 0.1, 0.9, 0.04) if k % 2 == 0 else None   # cover slabs
    a.sph(p["green"], 0.4, 0.55, 1.0, 0.45, 0.14, 0.3, seg=6)     # lily pad
    a.rbox(p["gold"], 0, 0.55, -1.2, 0.5, 0.1, 0.3, 0.04)         # paper boat
    return a

def durian_tree_cluster():
    a = Asset("Cute_Banana_Plant"); p = P()
    a.cyl(p["leaf2"], 0, 0, 0, 0.3, 2.2, r2=0.22, seg=7)
    for i in range(7):
        ang = math.radians(i * 51); a.link(p["leaf"], (0, 2.1, 0), (math.sin(ang) * 1.7, 2.6, math.cos(ang) * 1.7), 0.22, 4, 0.05); a.link(p["leafd"], (math.sin(ang) * 1.7, 2.6, math.cos(ang) * 1.7), (math.sin(ang) * 2.2, 1.7, math.cos(ang) * 2.2), 0.16, 4, 0.04)
    a.sph(p["gold"], 0.5, 1.7, 0.2, 0.18, 0.3, 0.18, seg=6)
    return a

def bench_bin():
    a = Asset("Cute_Bench_And_Bin"); p = P()
    a.rbox(p["bark"], 0, 0.5, 0, 1.8, 0.14, 0.55, 0.05); a.rbox(p["bark"], 0, 0.85, -0.25, 1.8, 0.4, 0.1, 0.04, rx=-8)
    for sx in (-0.75, 0.75): a.rbox(p["dark"], sx, 0, 0, 0.12, 0.5, 0.5, 0.03)
    a.cyl(p["green"], 1.7, 0, 0, 0.32, 0.85, seg=9); a.cyl(p["hub"], 1.7, 0.85, 0, 0.34, 0.06, seg=9)
    return a

BUILD = {"cute_pasar_malam_stall": [pasar_malam], "cute_durian_stall": [durian], "cute_kopitiam": [kopitiam], "cute_delivery_rider": [grab_rider], "cute_national_hatch": [national_car], "cute_monsoon_drain": [drain], "cute_banana_plant": [durian_tree_cluster], "cute_bench_bin": [bench_bin], "cute_mamak_stall": [mamak], "cute_wakaf": [wakaf], "cute_surau": [surau], "cute_footbridge": [jejantas], "cute_cyclist": [cyclist], "cute_lamp_post": [lamp], "cute_bus": [bus], "cute_lrt": [lrt], "cute_cars": cars, "cute_shophouse_row": [shophouse_row], "cute_people": people, "cute_moto_rider": [rider],
         "cute_rain_tree": [rain_tree], "cute_coconut_palm": [palm], "cute_station": [station], "cute_tower_block": [tod], "cute_bus_stop": [bus_stop]}
if __name__ == "__main__":
    for n, b in BUILD.items():
        build_and_export(sys.argv[1], n, [(lambda f=f: f()) for f in b] if isinstance(b, list) else [lambda: None] and _multi(b) if False else None) if isinstance(b, list) else None
        if not isinstance(b, list):
            kl.reset(); roots = [x.finish() for x in b()]; os.makedirs(sys.argv[1], exist_ok=True)
            sz = kl.export(roots, os.path.join(sys.argv[1], n + ".glb")); print(f"OK {n}: {sz/1024:.0f} KB, {[(r.name, r['tris']) for r in roots]}")
