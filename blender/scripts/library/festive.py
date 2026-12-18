"""Festive-night set: Raya pelita and ketupat, CNY lion dance with drummer, Deepavali kolam and diyas.
Usage: python3 festive.py OUT_DIR
 cute_festive_static: Cute_Kolam_A/B (floor rangoli, 2 m), Cute_Ketupat_String (6 m)
 cute_anim_flames: Cute_Pelita_Row (12 lamps, 6 m), Cute_Diya_Cluster, Cute_Diya_Row (flames flicker, 2 s loop)
 cute_anim_lion_dance: Cute_Lion_Red, Cute_Lion_Gold (two-dancer lions, 4 s loop) and Cute_Lion_Drummer"""
import sys, os, math; sys.path.insert(0, os.path.dirname(__file__))
import bpy, kl; from kl import *
from cute import P
from anim import blender_loc, part, group
from anim2 import keys
from weekend import export, fresh

def flame_mat(): return mat("Cute_Flame", "#FFB847", 0.4, emit="#FF9A1F", es=3.0)

def lamp(a, p, x, z, clay="#B5572B", scale=1.0):
    cm = mat("Cute_Clay_" + clay.lstrip("#"), clay, 0.8)
    a.cyl(cm, x, 0, z, 0.1 * scale, 0.05 * scale, r2=0.065 * scale, seg=10); a.cyl(cm, x, 0.05 * scale, z, 0.075 * scale, 0.04 * scale, r2=0.1 * scale, seg=10)

def flame(g, x, y, z, ph, n=48, size=1.0):
    f = Asset("Flame"); f.sph(flame_mat(), 0, 0.08 * size, 0, 0.05 * size, 0.1 * size, 0.05 * size, seg=6); f.sph(mat("Cute_FlameCore", "#FFF3C2", 0.4, emit="#FFF3C2", es=3.5), 0, 0.06 * size, 0, 0.025 * size, 0.05 * size, 0.025 * size, seg=5)
    fp = part(f, g, (x, y, z))
    keys(fp, n, 4, None, None, lambda t: (1 + 0.1 * math.sin(2 * math.pi * (t * 3 + ph)), 1 + 0.3 * math.sin(2 * math.pi * (t * 4 + ph * 2)), 1 + 0.1 * math.sin(2 * math.pi * (t * 3 + ph))))

def pelita_row():
    g = group("Cute_Pelita_Row"); p = P(); a = Asset("Pelita_Base")
    for i in range(12): lamp(a, p, -2.75 + i * 0.5, 0.0)
    a.finish().parent = g
    for i in range(12): flame(g, -2.75 + i * 0.5, 0.09, 0.0, i * 0.37)
    return g

def diya_cluster():
    g = group("Cute_Diya_Cluster"); p = P(); a = Asset("Diya_Base"); pts = [(0, 0), (0.35, 0.1), (-0.3, 0.2), (0.12, -0.3), (-0.2, -0.25)]
    for i, (x, z) in enumerate(pts): lamp(a, p, x, z, ("#C9622E", "#D9893A", "#C9622E", "#E8A24A", "#B5572B")[i], 1.5)
    a.finish().parent = g
    for i, (x, z) in enumerate(pts): flame(g, x, 0.1, z, i * 0.31, 48, 1.5)
    return g

def diya_row():
    g = group("Cute_Diya_Row"); p = P(); a = Asset("DiyaRow_Base")
    for i in range(8): lamp(a, p, -1.4 + i * 0.4, 0.0, "#C9622E", 1.4)
    a.finish().parent = g
    for i in range(8): flame(g, -1.4 + i * 0.4, 0.1, 0.0, i * 0.23, 48, 1.4)
    return g

def kolam(name, cols):
    a = Asset(name); p = P(); a.cyl(mat("Cute_KolamBase", "#F4EBD8", 0.9), 0, 0, 0, 1.0, 0.02, seg=24)
    for ring, (r, n, sz) in enumerate(((0.85, 16, 0.14), (0.62, 12, 0.16), (0.38, 8, 0.18))):
        for i in range(n):
            ang = 2 * math.pi * i / n + ring * 0.2; c = cols[(i + ring) % len(cols)]
            a.rbox(mat("Cute_Kolam_" + c.lstrip("#"), c, 0.8), r * math.cos(ang), 0.02, r * math.sin(ang), sz * 1.6, 0.015, sz * 0.7, 0.005, ry=-math.degrees(ang) + 90, seg=1)
    a.sph(mat("Cute_Kolam_Centre", "#E8333F", 0.8), 0, 0.02, 0, 0.12, 0.03, 0.12, seg=8)
    return a.finish()

def ketupat_string():
    a = Asset("Cute_Ketupat_String"); p = P(); gm = mat("Cute_Ketupat", "#3FAE5E", 0.7); gd = mat("Cute_Ketupat_D", "#1F7F45", 0.7)
    a.link(p["dark"], (-3, 3.2, 0), (3, 3.2, 0), 0.012, 3)
    for i in range(7):
        x = -2.7 + i * 0.9
        a.link(p["dark"], (x, 3.2, 0), (x, 2.8, 0), 0.01, 3)
        a.rbox(gm if i % 2 else gd, x, 2.25, 0, 0.42, 0.55, 0.14, 0.04, rz=0); a.rbox(gd if i % 2 else gm, x, 2.25, 0, 0.3, 0.4, 0.17, 0.04, rz=45)
        for k in range(3): a.link(p["red"] if k == 1 else p["gold"], (x, 2.25, 0), (x + (k - 1) * 0.08, 1.8 - 0.05 * k, 0), 0.01, 3)
    return a.finish()

def lion(name, main, trim, n=96):
    g = group(name); p = P(); mm = mat("Cute_Lion_" + main.lstrip("#"), main, 0.6); tm = mat("Cute_LionTrim_" + trim.lstrip("#"), trim, 0.5)
    head = Asset(name + "_Head")
    head.rbox(mm, 0, 0, 0, 1.0, 0.8, 0.9, 0.3); head.rbox(tm, 0, 0.78, 0.1, 0.7, 0.2, 0.5, 0.08)                                  # brow ridge
    head.cyl(tm, 0, 0.95, 0.35, 0.09, 0.3, r2=0.02, seg=6); head.sph(p["white"], 0, 0.55, 0.5, 0.2, 0.12, 0.12, seg=8)            # horn, nose
    for sx in (-1, 1):
        head.sph(p["white"], sx * 0.3, 0.52, 0.42, 0.17, seg=8); head.sph(p["dark"], sx * 0.3, 0.52, 0.56, 0.08, seg=6)             # eyes
        head.sph(tm, sx * 0.52, 0.55, -0.1, 0.15, 0.2, 0.06, seg=6)                                                                  # ears
    for i in range(7): head.sph(p["white"], -0.45 + i * 0.15, -0.28, 0.35, 0.09, seg=6)                                              # beard fluff
    head.rbox(tm, 0, 0.1, -0.5, 1.2, 0.8, 0.12, 0.05)                                                                               # mane back
    hp = part(head, g, (0, 1.65, 0.95))
    keys(hp, n, 4, lambda t: (math.radians(10 * math.sin(2 * math.pi * t * 4)), math.radians(14 * math.sin(2 * math.pi * t * 2)), math.radians(4 * math.sin(2 * math.pi * t * 4))),
         lambda t: blender_loc(0, 1.65 + 0.12 * abs(math.sin(2 * math.pi * t * 4)), 0.95))
    jaw = Asset(name + "_Jaw"); jaw.rbox(mat("Cute_LionMouth", "#8A1E1E", 0.7), 0, 0, 0, 0.8, 0.2, 0.7, 0.06); jaw.rbox(mm, 0, -0.1, 0.1, 0.9, 0.2, 0.7, 0.08)
    jp = part(jaw, g, (0, 1.2, 1.15)); keys(jp, n, 4, lambda t: (math.radians(22 * max(0, math.sin(2 * math.pi * t * 4 + 0.5))), 0, 0))
    body = Asset(name + "_Body"); body.rbox(mm, 0, 0, 0, 0.95, 0.9, 2.0, 0.3)
    for i in range(6): body.rbox(tm, 0, 0.0, -0.8 + i * 0.32, 1.0, 0.92, 0.1, 0.03)
    bp = part(body, g, (0, 0.85, -0.6)); keys(bp, n, 4, lambda t: (math.radians(4 * math.sin(2 * math.pi * t * 4 + 1)), 0, math.radians(3 * math.sin(2 * math.pi * t * 2))))
    tail = Asset(name + "_Tail"); tail.link(mm, (0, 0, 0), (0, 0.5, -0.5), 0.1, 6); tail.sph(p["white"], 0, 0.6, -0.55, 0.26, 0.3, 0.26, seg=8)
    tp = part(tail, g, (0, 1.2, -1.55)); keys(tp, n, 4, lambda t: (0, math.radians(25 * math.sin(2 * math.pi * t * 4)), math.radians(12 * math.sin(2 * math.pi * t * 4 + 1))))
    dm = mat("Cute_LionPants", "#2B3037", 0.8)
    for z, ph in ((0.55, 0.0), (-1.5, math.pi)):
        for sx in (-1, 1):
            leg = Asset(f"{name}_Leg{z}_{sx}"); leg.rbox(dm, 0, -0.4, 0, 0.34, 0.8, 0.36, 0.1); leg.rbox(p["white"], 0, -0.82, 0.08, 0.38, 0.12, 0.5, 0.06)
            lp = part(leg, g, (sx * 0.28, 0.85, z)); keys(lp, n, 4, lambda t, ph=ph, sx=sx: (math.radians(28 * math.sin(2 * math.pi * t * 4 + ph + (0 if sx < 0 else math.pi))), 0, 0))
    return g

def drummer(n=96):
    g = group("Cute_Lion_Drummer"); p = P(); sk = p["skin2"]; tm = mat("Cute_DrumTop", "#E8333F", 0.7)
    dr = Asset("Cute_Drum"); dr.cyl(mat("Cute_DrumBody", "#B31E2A", 0.6), 0, 0.5, 0.75, 0.55, 0.6, seg=16, rx=0)
    dr.cyl(mat("Cute_DrumSkin", "#F4EBD8", 0.8), 0, 1.1, 0.75, 0.5, 0.03, seg=16)
    for i in range(12): a_ = 2 * math.pi * i / 12; dr.sph(p["gold"], 0.55 * math.cos(a_), 0.85, 0.75 + 0.55 * math.sin(a_), 0.04, seg=5)
    for sx in (-1, 1): dr.cyl(p["dark"], sx * 0.45, 0, 0.75, 0.04, 0.5, seg=5)
    dr.finish().parent = g
    hips = Asset("Cute_Drummer_Hips"); hips.rbox(p["dark"], 0, 0, 0, 0.4, 0.2, 0.26, 0.08); part(hips, g, (0, 0.62, 0))
    for sx in (-1, 1):
        l = Asset(f"Cute_Drummer_Leg{sx}"); l.rbox(p["dark"], 0, -0.55, 0, 0.16, 0.6, 0.18, 0.05); l.rbox(p["white"], 0, -0.66, 0.05, 0.18, 0.12, 0.28, 0.05); part(l, g, (sx * 0.12, 0.62, 0))
    torso = Asset("Cute_Drummer_Torso"); torso.rbox(tm, 0, 0, 0, 0.46, 0.62, 0.28, 0.12); torso.rbox(p["gold"], 0, 0.5, 0.15, 0.46, 0.06, 0.03, 0.01)
    torso.sph(sk, 0, 0.9, 0, 0.3, 0.3, 0.28, seg=10); torso.sph(p["hair"], 0, 1.0, -0.03, 0.32, 0.28, 0.3, seg=10); torso.rbox(p["gold"], 0, 1.14, 0.0, 0.5, 0.07, 0.5, 0.03)
    tp = part(torso, g, (0, 0.7, 0)); keys(tp, n, 3, lambda t: (math.radians(3), 0, math.radians(5 * math.sin(2 * math.pi * t * 4))))
    for sx, ph in ((-1, 0), (1, math.pi)):
        arm = Asset(f"Cute_Drummer_Arm{sx}"); arm.rbox(tm, 0, -0.42, 0, 0.12, 0.5, 0.12, 0.04); arm.sph(sk, 0, -0.7, 0, 0.1, 0.1, 0.1, seg=6); arm.cyl(p["bark"], 0, -0.7, 0.0, 0.025, 0.4, seg=5, rx=90)
        am = part(arm, g, (sx * 0.31, 1.25, 0)); keys(am, n, 3, lambda t, ph=ph: (math.radians(-70 + 28 * math.sin(2 * math.pi * t * 8 + ph)), 0, 0))
    g.scale = (1.35, 1.35, 1.35)
    return g

if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    fresh(); rs = [kolam("Cute_Kolam_A", ["#E8333F", "#FFB259", "#13935F", "#1F66D1"]), kolam("Cute_Kolam_B", ["#FFB259", "#F7F4EE", "#E8333F", "#13935F"]), ketupat_string()]
    for i, r in enumerate(rs): r.location = blender_loc(i * 4, 0, 0)
    export(out, "cute_festive_static", rs, 1)
    fresh(); rs = [pelita_row(), diya_cluster(), diya_row()]
    for i, r in enumerate(rs): r.location = blender_loc(i * 7, 0, 0)
    export(out, "cute_anim_flames", rs, 48)
    fresh(); rs = [lion("Cute_Lion_Red", "#D92332", "#FFB259"), lion("Cute_Lion_Gold", "#F2B230", "#D92332"), drummer()]
    for i, r in enumerate(rs): r.location = blender_loc(i * 4, 0, 0)
    export(out, "cute_anim_lion_dance", rs, 96)
