"""KakiLima mascot: a five-foot-way kucing (street cat) with a tiny backpack and a red scarf. Usage: python3 cute10.py OUT_DIR
 cute_anim_mascot_wave (2 s loop), cute_anim_mascot_walk (1 s loop, walks toward +Z), cute_anim_mascot_point (3 s loop). One root: Cute_Mascot."""
import sys, os, math; sys.path.insert(0, os.path.dirname(__file__))
import bpy, kl; from kl import *
from cute import P
from anim import blender_loc, part, key, group
from anim2 import keys

def find(name): return [o for o in bpy.data.objects if o.name == name]

def mascot(pose, n):
    g = group("Cute_Mascot"); p = P()
    fur = mat("Mascot_Fur", "#F2A23A", 0.85); stripe = mat("Mascot_Stripe", "#C9701C", 0.85); cream = mat("Mascot_Cream", "#FFE9C7", 0.85)
    dk = mat("Mascot_Dark", "#2B3037", 0.7); scarf = mat("Mascot_Scarf", "#D92332", 0.85); pack = mat("Mascot_Pack", "#0047AB", 0.8); gold = mat("Mascot_Gold", "#FFB259", 0.6)
    t = Asset("Torso"); t.sph(fur, 0, 0, 0, 0.34, 0.4, 0.3, seg=10); t.sph(cream, 0, -0.04, 0.15, 0.22, 0.28, 0.16, seg=8)
    t.rbox(scarf, 0, 0.36, 0, 0.62, 0.1, 0.5, 0.05, c=True)                                          # scarf collar
    tp = part(t, g, (0, 0.72, 0))
    # tiny backpack with straps
    b = Asset("Pack"); b.rbox(pack, 0, 0, 0, 0.36, 0.42, 0.18, 0.06, c=True); b.rbox(gold, 0, -0.04, 0.1, 0.28, 0.12, 0.04, 0.02, c=True); b.sph(gold, 0, 0.2, 0.0, 0.05, 0.05, 0.05, seg=6)
    part(b, tp, (0, 0.02, -0.34))
    for sx in (-1, 1):
        s = Asset(f"Strap{sx}"); s.link(pack, (0, 0.28, 0.0), (0, -0.05, 0.0), 0.03, 4); part(s, tp, (sx * 0.17, 0.05, 0.22)).rotation_euler = (0, 0, 0)
    # head
    h = Asset("Head"); h.sph(fur, 0, 0, 0, 0.5, 0.42, 0.42, seg=12); h.sph(cream, 0, -0.14, 0.26, 0.26, 0.18, 0.16, seg=8)
    for sx in (-1, 1):
        h.cyl(fur, sx * 0.3, 0.26, 0.0, 0.14, 0.26, r2=0.01, seg=4); h.cyl(cream, sx * 0.3, 0.27, 0.07, 0.08, 0.17, r2=0.005, seg=4)
        h.sph(dk, sx * 0.17, 0.04, 0.37, 0.065, 0.085, 0.03, seg=6); h.sph(cream, sx * 0.19, 0.08, 0.395, 0.02, 0.025, 0.012, seg=4)
        for k in (-1, 1): h.link(cream, (sx * 0.22, -0.12 + k * 0.03, 0.42), (sx * 0.58, -0.12 + k * 0.1, 0.3), 0.008, 3)   # whiskers
        h.rbox(stripe, sx * 0.1, 0.38, 0.14, 0.05, 0.14, 0.04, 0.01, c=True)
    h.rbox(stripe, 0, 0.4, 0.15, 0.05, 0.16, 0.04, 0.01, c=True)
    h.sph(dk, 0, -0.04, 0.41, 0.055, 0.04, 0.03, seg=6); h.link(dk, (0, -0.08, 0.41), (0, -0.14, 0.41), 0.01, 3)
    hp = part(h, tp, (0, 0.62, 0.04))
    # limbs
    for sx in (-1, 1):
        a = Asset(f"Arm{sx}"); a.link(fur, (0, 0, 0), (sx * 0.03, -0.38, 0.04), 0.075, 6, 0.065); a.sph(cream, sx * 0.03, -0.42, 0.04, 0.09, 0.09, 0.09, seg=6)
        part(a, tp, (sx * 0.33, 0.14, 0)).name = f"Cute_Mascot_Arm{sx}"
        l = Asset(f"Leg{sx}"); l.link(fur, (0, 0, 0), (0, -0.4, 0), 0.09, 6, 0.08); l.sph(cream, 0, -0.46, 0.06, 0.11, 0.07, 0.15, seg=6)
        part(l, tp, (sx * 0.15, -0.3, 0)).name = f"Cute_Mascot_Leg{sx}"
    tl = Asset("Tail"); tl.link(fur, (0, 0, 0), (0, 0.12, -0.34), 0.07, 6, 0.055); tl.link(fur, (0, 0.12, -0.34), (0, 0.6, -0.46), 0.055, 6, 0.04); tl.sph(stripe, 0, 0.64, -0.47, 0.05, 0.06, 0.05, seg=6)
    tlp = part(tl, tp, (0, -0.26, -0.22))
    # name the keyed parts predictably
    for o, nm in ((tp, "Torso"), (hp, "Head"), (tlp, "Tail")): o.name = "Cute_Mascot_" + nm
    ARM = {sx: find(f"Cute_Mascot_Arm{sx}")[0] for sx in (-1, 1)}; LEG = {sx: find(f"Cute_Mascot_Leg{sx}")[0] for sx in (-1, 1)}
    r = math.radians; S = lambda t, k=1: math.sin(2 * math.pi * t * k); C = lambda t, k=1: math.cos(2 * math.pi * t * k)
    def go(ob, step, f): keys(ob, n, step, f)
    for ob in (tp, hp, tlp, *ARM.values(), *LEG.values()): ob.rotation_mode = "XYZ"
    if pose == "wave":
        keys(tp, n, 4, lambda t: (0, 0, r(2) * S(t)), lambda t: blender_loc(0, 0.72 + 0.02 * abs(S(t, 2)), 0))
        go(hp, 4, lambda t: (r(4) * S(t, 2), 0, r(10) * S(t)))
        go(ARM[1], 3, lambda t: (0, r(-150 + 22 * S(t, 3)), 0))                                  # right arm up, waving
        go(ARM[-1], 6, lambda t: (r(-4 * S(t)), r(-8), 0)); go(tlp, 4, lambda t: (0, r(30) * S(t), 0))
        for sx in (-1, 1): go(LEG[sx], 12, lambda t: (0, 0, 0))
    elif pose == "walk":
        keys(tp, n, 3, lambda t: (r(-5), 0, r(4) * S(t)), lambda t: blender_loc(0, 0.72 + 0.04 * abs(S(t, 2)), 0))
        go(hp, 3, lambda t: (r(3) * S(t, 2), r(5) * S(t), 0))
        for sx in (-1, 1):
            go(LEG[sx], 2, lambda t, sx=sx: (r(32) * S(t) * sx, 0, 0)); go(ARM[sx], 2, lambda t, sx=sx: (r(-26) * S(t) * sx, r(-sx * 6), 0))
        go(tlp, 3, lambda t: (r(8) * C(t, 2), r(22) * S(t), 0))
    else:  # point
        keys(tp, n, 6, lambda t: (r(-3), 0, r(-4) + r(2) * S(t)), lambda t: blender_loc(0, 0.72 + 0.015 * S(t, 2), 0))
        go(hp, 6, lambda t: (0, r(-14), r(6) * S(t)))
        go(ARM[1], 4, lambda t: (r(-78 - 6 * S(t, 2)), r(-14), 0))                               # right arm out front, pointing, small emphasis pulse
        go(ARM[-1], 6, lambda t: (0, r(-26), r(8)))                                                   # left hand on hip
        go(tlp, 4, lambda t: (0, r(26) * S(t), 0))
        for sx in (-1, 1): go(LEG[sx], 12, lambda t: (0, 0, 0))
    return g

FR = {"cute_anim_mascot_wave": 48, "cute_anim_mascot_walk": 24, "cute_anim_mascot_point": 72}
POSE = {"cute_anim_mascot_wave": "wave", "cute_anim_mascot_walk": "walk", "cute_anim_mascot_point": "point"}
if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for nme, n in FR.items():
        kl.reset(); sc = bpy.context.scene; sc.render.fps = 24; sc.frame_start = 1; sc.frame_end = n + 1
        r = mascot(POSE[nme], n)
        for o in sc.objects: o.select_set(False)
        r.select_set(True)
        for c in r.children_recursive: c.select_set(True)
        dst = os.path.join(out, nme + ".glb")
        bpy.ops.export_scene.gltf(filepath=dst, export_format="GLB", use_selection=True, export_yup=True, export_apply=True, export_animations=True, export_frame_range=True, export_cameras=False, export_lights=False)
        print(f"OK {nme}: {os.path.getsize(dst)/1024:.0f} KB")
