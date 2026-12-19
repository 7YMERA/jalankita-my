"""School and clinic props for the story scenes. Usage: python3 school_clinic.py OUT_DIR
 cute_school_clinic       static: Cute_Clinic_Front (9 m, ramp with rails, sliding door), Cute_School_Canteen (14 x 6 m), Cute_Pharmacy_Blade, Cute_Pharmacy_Fascia
 cute_anim_crossing_guard crossing guard in hi-vis holding a stop sign that raises and lowers (4 s loop)"""
import sys, os, math; sys.path.insert(0, os.path.dirname(__file__))
import bpy, kl; from kl import *
from cute import P
from anim import blender_loc, part, group
from anim2 import keys
from transit_life import kf
from weekend import export, fresh
from signs import quad, neon_mat, sign
from station_kit import panel_tex, tex_mat
import characters as ch

def board(root, name, rows, bg, w, h, pos, rot=0.0, size=(512, 256), emit=0.6):
    q = quad(name, tex_mat(name + "_M", panel_tex(name, rows, bg, size), emit), w, h, 0.0, 0.0); q.parent = root
    q.location = blender_loc(*pos); q.rotation_euler = (0, 0, rot); return q

def clinic():
    root = bpy.data.objects.new("Cute_Clinic_Front", None); bpy.context.scene.collection.objects.link(root); p = P()
    a = Asset("Clinic_Body"); wall = mat("Cute_ClinicWall", "#F4F1E8", 0.8); teal = mat("Cute_ClinicTeal", "#18A39B", 0.6); conc = mat("Cute_ClinicConcrete", "#C9C6BF", 0.9)
    a.rbox(wall, 0, 0, 0, 9.0, 4.4, 5.0, 0.12); a.rbox(teal, 0, 3.6, 2.45, 9.2, 0.8, 0.25, 0.06)                 # band and fascia
    a.rbox(conc, 0, 0, 3.4, 9.4, 0.5, 3.2, 0.05)                                                                   # raised porch slab at 0.5 m
    a.rbox(mat("Cute_ClinicRoof", "#7C8793", 0.8), 0, 4.4, 0.0, 9.6, 0.25, 5.6, 0.08)
    for sx in (-3.2, 3.2): a.rbox(p["glass"], sx, 1.0, 2.52, 2.6, 1.7, 0.1, 0.04); a.rbox(wall, sx, 0.95, 2.55, 2.8, 0.08, 0.14, 0.02); a.rbox(wall, sx, 2.67, 2.55, 2.8, 0.08, 0.14, 0.02)
    a.rbox(p["dark"], -1.0, 0.5, 2.52, 2.2, 2.3, 0.12, 0.04)                                                       # door recess
    a.rbox(teal, 0, 3.0, 4.2, 9.0, 0.16, 2.2, 0.05)                                                                # awning
    for sx in (-4.3, 4.3, 0.0): a.rbox(p["white"], sx, 0.5, 4.9, 0.18, 2.5, 0.18, 0.03)
    a.rbox(mat("Cute_Tactile_Y", "#F2C230", 0.7), -1.0, 0.5, 3.8, 1.6, 0.02, 1.4, 0.01, seg=1)                     # tactile strip
    rail = mat("Cute_ClinicRail", "#9AA6B4", 0.4, 0.5)
    rampL, rampW, rise = 6.0, 1.5, 0.5                                                                              # 1:12 ramp to the right of the door
    ang = math.degrees(math.atan2(rise, rampL))
    a.rbox(conc, 3.0, rise / 2 - 0.05, 5.0 + rampL / 2, rampW + 0.2, 0.1, math.hypot(rampL, rise), 0.01, rx=ang, seg=1)   # sloped slab, rises toward the door
    for sx in (2.2, 3.8): a.rbox(conc, sx, rise / 2 - 0.02, 5.0 + rampL / 2, 0.12, 0.2, math.hypot(rampL, rise), 0.01, rx=ang, seg=1)   # kerbs
    for sx in (2.2, 3.8):
        a.link(rail, (sx, 1.0, 5.0 + rampL), (sx, 1.0 + rise, 5.0), 0.035, 5)
        for t in (0.0, 0.5, 1.0): a.link(rail, (sx, 0.0 + rise * (1 - t), 5.0 + rampL * t), (sx, 1.0 + rise * (1 - t), 5.0 + rampL * t), 0.03, 5)
    a.rbox(p["green"], -4.6, 0.5, 3.6, 0.6, 0.6, 0.6, 0.15); a.sph(p["leaf"], -4.6, 1.4, 3.6, 0.45, seg=8)      # planter
    a.rbox(mat("Cute_ClinicBench", "#B27A4B", 0.8), 2.0, 0.5, 4.5, 1.6, 0.08, 0.5, 0.03)
    a.finish().parent = root
    cross = Asset("Clinic_Cross"); gm = mat("Cute_ClinicGreen", "#2CE08F", 0.4, emit="#2CE08F", es=2.5)
    cross.rbox(gm, 0, 0, 0, 0.9, 0.3, 0.12, 0.03); cross.rbox(gm, 0, -0.3, 0, 0.3, 0.9, 0.12, 0.03); cross.rbox(p["white"], 0, -0.35, -0.05, 1.2, 1.2, 0.06, 0.1)
    cr = part(cross, root, (-4.0, 5.6, 2.65)); cr.parent = root
    board(root, "Clinic_Board", [("KLINIK", "#18A39B", 0.18, False), ("Buka 8 pagi - 10 malam", "#2B3037", 0.09, False)], "#F7F4EE", 4.2, 0.9, (1.0, 3.55, 2.62), size=(840, 180))
    return root

def canteen():
    root = bpy.data.objects.new("Cute_School_Canteen", None); bpy.context.scene.collection.objects.link(root); p = P()
    a = Asset("Canteen_Body"); roofc = mat("Cute_CanteenRoof", "#2A8CFF", 0.6)
    a.rbox(mat("Cute_CanteenFloor", "#D8C9A8", 0.9), 0, 0, 0, 14.0, 0.15, 6.0, 0.03)
    for sx in (-6.4, -2.1, 2.1, 6.4):
        for sz in (-2.6, 2.6): a.rbox(p["white"], sx, 0.15, sz, 0.3, 3.4, 0.3, 0.05)
    a.rbox(roofc, 0, 3.55, 0, 14.8, 0.3, 6.8, 0.1); a.rbox(p["gold"], 0, 3.45, 3.35, 14.8, 0.15, 0.1, 0.02)
    a.rbox(mat("Cute_CanteenCounter", "#E5D7BC", 0.8), 0, 0.15, -2.4, 13.0, 1.0, 0.9, 0.05)
    for i, (x, c) in enumerate(((-4.3, "#E8333F"), (0, "#F2C230"), (4.3, "#2CA66B"))):
        a.rbox(mat("Cute_Stall_" + c.lstrip("#"), c, 0.6), x, 2.2, -2.2, 3.9, 0.15, 1.2, 0.04); a.rbox(p["dark"], x, 1.15, -2.7, 3.6, 1.3, 0.1, 0.03)
        for k in range(4): a.rbox((p["red"], p["gold"], p["green"], p["blue"])[(i + k) % 4], x - 1.2 + k * 0.8, 1.15, -2.3, 0.5, 0.3, 0.4, 0.06)
    for i, x in enumerate((-4.8, -1.6, 1.6, 4.8)):
        for z in (0.2, 1.7):
            a.rbox(mat("Cute_CanteenTable", "#B27A4B", 0.8), x, 0.15, z, 2.2, 0.75, 0.8, 0.03)
            for sz in (-0.7, 0.7): a.rbox(p["blue"] if (i + int(z)) % 2 else p["red"], x, 0.15, z + sz, 2.0, 0.45, 0.3, 0.04)
    for x in (-5, 0, 5): a.cyl(p["dark"], x, 3.0, 0.0, 0.02, 0.55, seg=4); a.sph(p["lamp"], x, 2.95, 0.0, 0.2, seg=8)
    a.finish().parent = root
    board(root, "Canteen_Board", [("KANTIN", "#FFFFFF", 0.24, False), ("SEKOLAH", "#FFE9B0", 0.12, False)], "#1F66D1", 3.4, 0.85, (0.0, 3.7, 3.48), size=(680, 170))
    board(root, "Canteen_Menu", [("MENU", "#2B3037", 0.1, False), ("Nasi Lemak  RM2", "#C8352F", 0.065, False), ("Mee Goreng  RM3", "#C8352F", 0.065, False), ("Teh Ais  RM1", "#2A8CFF", 0.065, False)], "#FFF4C2", 1.6, 1.3, (-6.5, 1.0, -2.0), size=(256, 400))
    return root

def pharmacy():
    r1 = sign("Cute_Pharmacy_Fascia", [("FARMASI", "latin", 0.62), ("PHARMACY", "latin", 0.3)], "#2CE08F", False)
    r2 = sign("Cute_Pharmacy_Blade", [("FARMASI", "latin", 0.3)], "#2CE08F", True)
    p = P(); cr = Asset("Pharmacy_Cross"); gm = mat("Cute_PharmGreen", "#2CE08F", 0.4, emit="#2CE08F", es=2.5)
    cr.rbox(gm, 0, 0, 0, 0.8, 0.26, 0.1, 0.03); cr.rbox(gm, 0, -0.27, 0, 0.26, 0.8, 0.1, 0.03); cr.rbox(p["white"], 0, -0.3, -0.04, 1.0, 1.0, 0.05, 0.08)
    c = part(cr, r2, (0, 2.8, 0.0)); return [r1, r2]

def crossing_guard(n=96):
    ch.MODE = "idle"; ch.N = n; ch.STEP = n // 8
    g = ch.figure("Cute_Crossing_Guard", dict(tag="Guard", top="#D8E83A", bottom="#2B3037", head="hair", scarf="#F7F4EE", hold_arm=1, amp=1.0, skin="skin2"))
    p = P(); pole = Asset("Guard_Pole"); pole.cyl(p["white"], 0, 0, 0, 0.03, 1.9, seg=6)
    pole.cyl(mat("Cute_StopRed", "#D92332", 0.5), 0, 1.9, 0.0, 0.42, 0.06, seg=8, rx=90, ry=22.5); pole.cyl(p["white"], 0, 1.9, 0.0, 0.46, 0.04, seg=8, rx=90, ry=22.5)
    pp = part(pole, g, (0.31, 0.7, 0.66))
    q = quad("Guard_StopText", tex_mat("Guard_Stop", panel_tex("guardstop", [("BERHENTI", "#FFFFFF", 0.15, False), ("STOP", "#FFFFFF", 0.15, False)], "#D92332", (256, 256)), 0.5), 0.46, 0.46, 0.0, 0.0)
    q.parent = pp; q.location = blender_loc(0, 1.6, 0.075)
    for f, y in ((1, 0.7), (16, 0.7), (32, 0.95), (64, 0.95), (80, 0.7), (n + 1, 0.7)): kf(pp, f, loc=blender_loc(0.31, y, 0.66))
    for f in range(1, n + 2, 12): kf(pp, f, rot=(0, math.radians(8 * math.sin(2 * math.pi * (f - 1) / n * 2)), 0)) if False else None
    return g

if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    fresh(); rs = [clinic(), canteen()] + pharmacy()
    for i, r in enumerate(rs): r.location = blender_loc(i * 18 - 20, 0, 0)
    export(out, "cute_school_clinic", rs, 1)
    fresh(); export(out, "cute_anim_crossing_guard", [crossing_guard()], 96)
