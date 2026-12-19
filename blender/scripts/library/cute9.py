"""Dawn set: tai chi practitioners and a street sweeper with a lidi broom. Usage: python3 cute9.py OUT_DIR
 cute_anim_taichi (3 practitioners, 8 s loop at 24 fps): slow double arm sweeps with weight shifts
 cute_anim_sweeper (1 sweeper, 3 s loop): lidi broom sweeping side to side, body twisting"""
import sys, os, math; sys.path.insert(0, os.path.dirname(__file__))
import bpy, kl; from kl import *
from cute import P
from anim import blender_loc, part, key, group
from anim2 import keys
from school_clinic import export, fresh
import characters as ch

def find(name): return [o for o in bpy.data.objects if o.name == name]  # exact: mesh children are named Parent__Material and must not be re-keyed

def taichi(name, o, phase=0.0):
    ch.MODE = "idle"; ch.N = 96; ch.STEP = 12
    g = ch.figure(name, dict(o, tag=name[-4:], amp=0.2))
    for f in range(0, 97, 8):
        a = 2 * math.pi * f / 96 + phase; s = math.sin(a); c = math.cos(a)
        lift = max(0.0, s)                                                          # arms rise then sink, once per loop
        for sx in (-1, 1):
            for arm in find(f"{name}_Arm{sx}"): key(arm, f + 1, rot=(math.radians(-15 - 45 * lift), 0, math.radians(sx * (8 + 50 * lift))))
            for leg in find(f"{name}_Leg{sx}"): key(leg, f + 1, rot=(math.radians(-6 - 10 * (1 if (c * sx) > 0 else 0.3)), 0, math.radians(sx * 5 + 4 * c)))
        for tr in find(f"{name}_Torso"): key(tr, f + 1, loc=blender_loc(0.09 * c, 0.7 - 0.05 * abs(c), 0), rot=(math.radians(2 * lift), 0, math.radians(-8 * c)))
    return g

def sweeper():
    ch.MODE = "idle"; ch.N = 72; ch.STEP = 9
    g = ch.figure("Cute_Sweeper", dict(tag="Swp", top="#E8741F", bottom="#2B3037", head="grey", lean=14, amp=0.4, skin="skin2", scarf="#F7F4EE"))
    p = P(); n = 72
    br = Asset("Lidi_Broom"); wood = p["bark"]; lidi = mat("Cute_Lidi", "#C8A24A", 0.9)
    br.link(wood, (0, 0.05, -0.18), (0, -1.0, 0.87), 0.03, 5)                             # long bamboo handle from the hands to the ground
    br.rbox(lidi, 0, -1.02, 0.9, 0.5, 0.12, 0.22, 0.04, rx=-25)                            # lidi (coconut rib) bundle on the ground
    for k in range(9): br.link(lidi, (-0.24 + k * 0.06, -1.0, 0.92), (-0.34 + k * 0.085, -1.06, 1.15), 0.012, 3)
    bp = part(br, g, (0.0, 1.05, 0.38))
    keys(bp, n, 9, lambda t: (0, 0, math.radians(32) * math.sin(2 * math.pi * t * 2)))   # sweep side to side twice per loop
    for sx in (-1, 1):
        for arm in find(f"Cute_Sweeper_Arm{sx}"):
            for f in range(0, n + 1, 9): key(arm, f + 1, rot=(math.radians(-44), 0, math.radians(-sx * 17 + 5 * math.sin(2 * math.pi * f / n * 2))))
    for tr in find("Cute_Sweeper_Torso"):
        for f in range(0, n + 1, 9): key(tr, f + 1, rot=(math.radians(14), 0, math.radians(-10 * math.sin(2 * math.pi * f / n * 2))))
    return g

if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    fresh(); rs = [taichi("Cute_TaiChi_A", dict(top="#F7F4EE", bottom="#F7F4EE", head="grey", skin="skin2", lean=0), 0.0), taichi("Cute_TaiChi_B", dict(top="#2CA66B", bottom="#2B3037", head="hair", lean=0), 0.5), taichi("Cute_TaiChi_C", dict(top="#F2C230", bottom="#1F4FA0", head="hair", lean=0, skirt=False), 1.0)]
    for i, r in enumerate(rs): r.location = blender_loc(i * 1.8, 0, 0)
    export(out, "cute_anim_taichi", rs, 96)
    fresh(); export(out, "cute_anim_sweeper", [sweeper()], 72)
