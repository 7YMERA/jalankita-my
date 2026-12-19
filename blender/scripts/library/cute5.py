"""Everyday round 5: bus interchange shelter with ramp, mosque-side wakaf, stroller walkers, student on a scooter.
Usage: python3 cute5.py OUT_DIR   ->  cute_bus_interchange, cute_wakaf_masjid, cute_anim_stroller_walkers, cute_anim_scooter_student"""
import sys, os, math; sys.path.insert(0, os.path.dirname(__file__))
import bpy, kl; from kl import *
from cute import P
from anim import blender_loc, part, key, group
from anim2 import keys, wheel_part
import characters as ch
from school_clinic import board, export, fresh

def interchange():
    root = bpy.data.objects.new("Cute_Bus_Interchange", None); bpy.context.scene.collection.objects.link(root); p = P()
    a = Asset("Interchange_Body"); conc = mat("Cute_IC_Concrete", "#C9C6BF", 0.9); blue = mat("Cute_IC_Blue", "#1F66D1", 0.6); tac = mat("Cute_IC_Tactile", "#F2C230", 0.7)
    a.rbox(conc, 0, 0, 0, 20, 0.35, 5.0, 0.05)                                       # island platform 0.35 m
    a.box(tac, 0, 0.35, 1.9, 19.6, 0.02, 0.4)                                         # tactile strip along bus edge
    a.rbox(blue, 0, 3.4, 0, 21, 0.3, 5.6, 0.1); a.rbox(p["white"], 0, 3.7, 0, 20.6, 0.12, 5.2, 0.05)   # canopy
    for x in (-9.5, -3.2, 3.2, 9.5):
        for z in (-2.0, 2.0): a.cyl(p["dark"], x, 0.35, z, 0.1, 3.05, seg=8)
    for x in (-7, -1, 5):                                                              # benches with backrests
        a.rbox(p["wood"] if "wood" in p else conc, x, 0.35, -1.3, 2.4, 0.45, 0.5, 0.05); a.rbox(blue, x, 0.8, -1.55, 2.4, 0.5, 0.08, 0.03)
    a.rbox(p["glass"], 0, 0.35, -2.4, 19, 2.6, 0.08, 0.02, seg=1)                     # back glass wall
    # ramp at one end: 1:12-ish, 0.35 m rise over 4 m, with kerbs and rails
    ang = math.degrees(math.atan2(0.35, 4.0))
    a.rbox(conc, 11.9, 0.175, 0, 4.0, 0.1, 2.0, 0.01, rz=ang, seg=1)
    for s in (-1, 1):
        a.box(p["dark"], 11.9, 0.7, s * 1.0, 4.0, 0.05, 0.05, rz=ang); a.cyl(p["dark"], 10.0, 0.35, s * 1.0, 0.03, 0.6, seg=5); a.cyl(p["dark"], 13.8, 0.0, s * 1.0, 0.03, 0.65, seg=5)
    a.rbox(p["red"] if "red" in p else blue, -10.1, 0.35, 0, 0.12, 0.5, 5.0, 0.03)
    lane = mat("Cute_IC_BusLane", "#B5323A", 0.9); wl = mat("Cute_IC_Paint", "#F4F1E8", 0.8)
    a.box(lane, 0, 0.0, 4.5, 20, 0.03, 4.0)                                           # red bus lane in front of the platform
    a.box(wl, 0, 0.03, 2.6, 20, 0.012, 0.14); a.box(wl, 0, 0.03, 6.5, 20, 0.012, 0.14)  # solid edge lines
    for x in range(-9, 10, 3): a.box(wl, x, 0.03, 4.5, 1.2, 0.012, 0.1)                # dashed centre guide
    for x in (-6, 6): a.box(wl, x, 0.03, 3.4, 0.14, 0.012, 1.6)                        # bay stop lines
    a.finish().parent = root
    for x in (-6, 6): board(root, f"IC_Bas{x}", [("BAS", "#F4F1E8", 0.5, False)], "#B5323A", 2.2, 1.1, (x + 2.4, 0.06, 5.0), size=(256, 128)).rotation_euler = (-math.pi / 2, 0, 0)
    board(root, "IC_Sign", [("PERTUKARAN", "#FFFFFF", 0.22, False), ("BAS / Interchange", "#FFB259", 0.17, False)], "#1F66D1", 6.0, 1.0, (0, 3.9, 2.7), size=(768, 256))
    board(root, "IC_Routes", [("T101  Pasar", "#FFFFFF", 0.14, False), ("T203  Stesen", "#FFB259", 0.14, False), ("T305  Taman", "#FFFFFF", 0.14, False)], "#0E7C59", 2.2, 1.5, (-6, 1.2, -2.3), size=(384, 256))
    return root

def wakaf_masjid():
    root = bpy.data.objects.new("Cute_Wakaf_Masjid", None); bpy.context.scene.collection.objects.link(root); p = P()
    a = Asset("WakafM_Body"); wood = mat("Cute_Timber", "#B27A4B", 0.8); dk = mat("Cute_Timber_Dark", "#7A4E2E", 0.8); tile = mat("Cute_WakafRoof", "#2C7A5B", 0.6)
    a.rbox(dk, 0, 0.5, 0, 4.4, 0.25, 3.4, 0.05)                                       # raised deck
    for x in (-1.9, 1.9):
        for z in (-1.4, 1.4): a.cyl(dk, x, 0, z, 0.12, 0.5, seg=6); a.cyl(wood, x, 0.75, z, 0.1, 2.2, seg=7)
    a.cyl(tile, 0, 2.95, 0, 3.6, 1.4, r2=0.15, seg=4, ry=45)                         # pyramid roof
    a.rbox(p["gold"], 0, 4.3, 0, 0.18, 0.4, 0.18, 0.04)
    a.rbox(dk, 0, 0.75, -1.6, 4.0, 0.7, 0.08, 0.02); a.rbox(wood, 0, 1.6, -1.6, 4.0, 0.12, 0.08, 0.02)   # back rail
    for k in range(3): a.rbox(dk, 0, 0.12 + k * 0.17, 2.1 + (2 - k) * 0.3, 1.4, 0.1, 0.3, 0.02)              # steps
    a.rbox(p["white"], 0, 0.76, 0.4, 1.8, 0.03, 1.0, 0.01)                             # prayer mat
    a.rbox(mat("Cute_PrayerMat", "#1F66D1", 0.8), 0, 0.78, 0.4, 1.4, 0.02, 0.8, 0.01)
    a.rbox(dk, 2.9, 0, 1.2, 1.2, 0.5, 0.5, 0.04); a.rbox(dk, 2.9, 0.5, 1.2, 1.2, 0.04, 0.5, 0.02)   # shoe rack
    for k in range(4): a.rbox(p["red"] if k % 2 == 0 else p["blue"], 2.5 + k * 0.28, 0.1, 1.2, 0.2, 0.1, 0.3, 0.04)
    a.cyl(p["blue"], -2.8, 0, 1.2, 0.28, 0.65, seg=10); a.cyl(p["dark"], -2.8, 0.65, 1.2, 0.04, 0.2, seg=6)      # water urn
    a.finish().parent = root
    return root

def stroller_walker(name, tud, top, scale=1.0, double=False):
    ch.MODE = "walk"; ch.N = 24; ch.STEP = 3
    o = dict(tag=name[-3:], top=top, bottom="#2B3037", head="tudung", tudung=tud, skirt=True, lean=4, amp=0.7, hold_arm=1)
    g = ch.figure(name, o); p = P()
    pr = Asset(name + "_Stroller"); col = mat("Cute_Stroller_" + name, "#E8333F" if double else "#2CA66B", 0.6)
    pr.rbox(col, 0, 0.5, 0, 0.6 if not double else 0.95, 0.3, 0.9, 0.12); pr.rbox(p["white"], 0, 0.7, -0.1, 0.52 if not double else 0.85, 0.25, 0.5, 0.12)
    for sx in ((0,) if not double else (-0.22, 0.22)): pr.sph(p["skin"], sx, 0.9, 0.1, 0.16, 0.16, 0.14, seg=8)
    pr.rbox(mat("Cute_StrollerHood", "#FFB259", 0.6), 0, 0.96, -0.3, 0.6 if not double else 0.95, 0.3, 0.3, 0.12); pr.rbox(p["dark"], 0, 1.1, -0.55, 0.55, 0.05, 0.05, 0.02)
    r = pr.finish(); r.parent = g; r.location = blender_loc(0, 0, 0.95)
    for z in (0.3, -0.3):
        for sx in (-1, 1):
            w = Asset(f"{name}_SW_{sx}_{z}"); w.cyl(p["tyre"], 0, 0, 0, 0.16, 0.06, seg=10, rz=90, c=True)
            wm = part(w, g, (sx * (0.34 if not double else 0.5), 0.16, 0.95 + z))
            for f in range(0, 25, 3): key(wm, f + 1, rot=(math.radians(-360) * f / 24, 0, 0))
    g.scale = (scale,) * 3; return g

def scooter_student():
    ch.MODE = "idle"; ch.N = 48; ch.STEP = 6
    o = dict(tag="Sco", top="#F7F4EE", bottom="#1F4FA0", head="hair", bag="#E8333F", scale=0.8, tie="#E8333F", lean=8)
    g = ch.figure("Cute_Scooter_Student", o); p = P(); n = 48
    sc = Asset("Scooter_Deck"); red = mat("Cute_Scooter", "#F2C230", 0.5, 0.2)
    sc.rbox(red, 0, 0.14, 0, 0.26, 0.05, 0.9, 0.02); sc.link(red, (0, 0.16, 0.45), (0, 0.9, 0.55), 0.03); sc.rbox(p["dark"], 0, 0.9, 0.55, 0.5, 0.05, 0.05, 0.02)
    part(sc, g, (0, 0.0, 0))
    wheel_part(g, p, (0, 0.1, 0.5), 0.1, 0.04, n, 6); wheel_part(g, p, (0, 0.1, -0.45), 0.1, 0.04, n, 6)
    kick = [o for o in bpy.data.objects if o.name.startswith("Cute_Scooter_Student_Leg1")]
    for l in kick:                                                                    # push-off: swing back, drive, return, glide
        for f, deg in ((1, 0), (9, -48), (17, -48), (27, 8), (33, 0), (48, 0), (49, 0)): key(l, f, rot=(math.radians(deg), 0, 0))
    for l in [o for o in bpy.data.objects if o.name.startswith("Cute_Scooter_Student_Leg-1")]:
        for f in (1, 24, 49): key(l, f, rot=(math.radians(-8), 0, 0))
    return g

if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    fresh(); export(out, "cute_bus_interchange", [interchange()], 1)
    fresh(); export(out, "cute_wakaf_masjid", [wakaf_masjid()], 1)
    fresh(); rs = [stroller_walker("Cute_Mum_Stroller_A", "#13935F", "#E8A24A"), stroller_walker("Cute_Mum_Stroller_B", "#3FA7C4", "#F7F4EE", 1.0, True)]
    for i, r in enumerate(rs): r.location = blender_loc(i * 2.4, 0, 0)
    export(out, "cute_anim_stroller_walkers", rs, 24)
    fresh(); r = scooter_student(); export(out, "cute_anim_scooter_student", [r], 48)
