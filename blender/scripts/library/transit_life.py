"""Transit-life set. Usage: python3 transit_life.py OUT_DIR
 cute_anim_feeder_bus     feeder bus: front door opens and closes, indicators blink (5 s loop)
 cute_anim_ehail_car      e-hailing style car pulls over, brakes, hazards blink, rear door opens and shuts (6 s loop; the root node carries the drive-in)
 cute_anim_delivery_rider delivery motorbike with a plain teal food box, wheels spin (2 s loop). No real branding.
 cute_anim_ticket_gantry  gantry: card taps the reader, light red to green, flaps swing open and shut (4 s loop)
 cute_anim_commuter_phone standing commuter scrolling a phone (2 s loop); cute_anim_commuter_walk_phone walks while looking at a phone (1 s loop)"""
import sys, os, math; sys.path.insert(0, os.path.dirname(__file__))
import bpy, kl; from kl import *
from cute import P, wheel, car
from anim import blender_loc, part, key, group
from anim2 import keys, moto
import characters as ch
from weekend import export, fresh

def kf(obj, frame, loc=None, rot=None, scale=None):
    bpy.context.scene.frame_set(frame)
    if loc is not None: obj.location = loc; obj.keyframe_insert("location", frame=frame)
    if rot is not None: obj.rotation_euler = rot; obj.keyframe_insert("rotation_euler", frame=frame)
    if scale is not None: obj.scale = scale; obj.keyframe_insert("scale", frame=frame)

def blinker(g, p, pos, n, phase=0.0):
    a = Asset("Blinker"); a.sph(mat("Cute_Indicator", "#FFB259", 0.4, emit="#FF9A1F", es=3.0), 0, 0, 0, 0.14, 0.1, 0.08, seg=6)
    b = part(a, g, pos)
    for f in range(1, n + 2, 6): kf(b, f, scale=((1, 1, 1) if ((f - 1) // 6 + int(phase)) % 2 == 0 else (0.05, 0.05, 0.05)))
    return b

def feeder_bus(n=120):
    g = group("Cute_Feeder_Bus_Doors"); p = P(); a = Asset("Feeder_Body")
    a.rbox(p["green"], 0, 0.5, 0, 2.5, 1.1, 6.6, 0.35); a.rbox(p["white"], 0, 1.5, 0, 2.4, 1.7, 6.4, 0.4)
    a.rbox(p["glass"], 0, 1.85, 0, 2.52, 0.9, 5.6, 0.25); a.rbox(p["glass"], 0, 1.7, 3.25, 2.1, 1.2, 0.2, 0.2); a.rbox(p["gold"], 0, 2.9, 3.2, 1.6, 0.3, 0.1, 0.08)
    for sx in (-0.8, 0.8): a.sph(p["lamp"], sx, 0.9, 3.35, 0.22, 0.22, 0.1, seg=8)
    for z in (2.0, -2.0):
        for sx in (-1, 1): wheel(a, p, sx * 1.15, 0.55, z, 0.55)
    a.rbox(p["dark"], 1.28, 0.55, 1.9, 0.05, 1.8, 1.4, 0.05); a.finish().parent = g
    for hz, sign in ((1.9 - 0.7, 1), (1.9 + 0.7, -1)):
        d = Asset(f"Feeder_Door_{'F' if sign > 0 else 'B'}"); d.rbox(p["glass"], 0, 0.0, sign * 0.35, 0.06, 1.7, 0.7, 0.04)
        door = part(d, g, (1.31, 0.6, hz))
        for f, ang in ((1, 0), (24, 0), (40, 100), (84, 100), (100, 0), (n + 1, 0)): kf(door, f, rot=(0, 0, math.radians(-ang * sign)))
    for sx in (-1, 1):
        for z in (3.3, -3.3): blinker(g, p, (sx * 1.0, 0.55, z), n, 0 if z > 0 else 1)
    return g

def ehail_body(name, color):
    a = Asset(name); p = P(); body = mat("Cute_Car_" + name, color, 0.4, 0.1); L = 3.6
    a.rbox(body, 0, 0.35, 0, 1.75, 0.8, L, 0.3); a.rbox(p["glass"], 0, 0.95, -0.1, 1.5, 0.62, 1.9, 0.25); a.rbox(body, 0, 1.5, -0.1, 1.4, 0.14, 1.75, 0.06)
    for sx in (-0.58, 0.58): a.sph(p["lamp"], sx, 0.78, L / 2, 0.2, 0.15, 0.08, seg=6); a.sph(p["red"], sx, 0.78, -L / 2, 0.17, 0.12, 0.06, seg=6)
    for z in (L / 2 - 0.75, -L / 2 + 0.75):   # wheel arches as dark discs behind the spinning wheels
        for sx in (-1, 1): a.cyl(p["dark"], sx * 0.86, 0.38, z, 0.42, 0.04, seg=12, rz=90, c=True)
    return a

def ehail_car(n=144):
    root = group("Cute_Ehail_Car"); p = P(); gcar = group("Cute_Ehail_Drive"); gcar.parent = root
    ehail_body("Cute_Ehail_Body", "#E8F0F8").finish().parent = gcar
    glow = mat("Cute_RoofLamp", "#2CE08F", 0.4, emit="#2CE08F", es=2.5); l = Asset("Ehail_Roof"); l.rbox(glow, 0, 1.68, -0.1, 0.4, 0.14, 0.22, 0.05); l.rbox(p["dark"], 0, 1.62, -0.1, 0.5, 0.06, 0.3, 0.02); l.finish().parent = gcar
    rec = Asset("Ehail_Recess"); rec.rbox(p["dark"], 0.89, 0.45, -0.8, 0.04, 0.6, 0.85, 0.02); rec.finish().parent = gcar
    for z in (1.05, -1.05):
        for sx in (-1, 1):
            w = Asset(f"Ehail_Wheel_{z}_{sx}"); w.cyl(p["tyre"], 0, 0, 0, 0.38, 0.25, seg=14, rz=90, c=True); w.cyl(p["hub"], 0, 0, 0, 0.21, 0.29, seg=10, rz=90, c=True)
            for k in range(3): w.box(p["white"], 0, 0, 0, 0.3, 0.05, 0.6, rx=k * 60, c=True)
            wp = part(w, gcar, (sx * 0.88, 0.38, z))
            # rolls while driving in (frames 1-60, slowing), still afterwards; ~9 m at r 0.38 = 3.8 turns
            for f in range(1, 62, 6):
                t = (f - 1) / 60.0; e = 1 - (1 - t) ** 2; kf(wp, f, rot=(-2 * math.pi * 3.8 * e, 0, 0))
            kf(wp, n + 1, rot=(-2 * math.pi * 3.8, 0, 0))
    d = Asset("Ehail_Door"); d.rbox(mat("Cute_Ehail_Door", "#E8F0F8", 0.4, 0.1), 0, 0.0, -0.42, 0.06, 0.62, 0.84, 0.04); d.rbox(p["glass"], 0, 0.45, -0.42, 0.07, 0.3, 0.7, 0.03)
    door = part(d, gcar, (0.9, 0.2, 0.0))
    for f, ang in ((1, 0), (80, 0), (96, 70), (118, 70), (130, 0), (n + 1, 0)): kf(door, f, rot=(0, 0, math.radians(ang)))
    for z in (1.7, -1.7):
        for sx in (-1, 1): blinker(gcar, p, (sx * 0.8, 0.62, z), n, 0)
    for f in range(1, 62, 6):
        t = (f - 1) / 60.0; e = 1 - (1 - t) ** 2
        kf(gcar, f, loc=blender_loc(-1.5 * (1 - e), 0, 9 * (1 - e)), rot=(math.radians(-3.0 * max(0, (t - 0.7) / 0.3)), math.radians(6 * math.sin(math.pi * e) * (1 - e)), 0))
    for f in (62, 100, 130, n + 1): kf(gcar, f, loc=blender_loc(0, 0, 0), rot=(0, 0, 0))
    return root

def delivery_rider():
    g = moto(); g.name = "Cute_Delivery_Rider"; p = P(); b = Asset("Delivery_Box"); tm = mat("Cute_DeliveryBox", "#18B7A8", 0.6)
    b.rbox(tm, 0, 0, 0, 0.62, 0.62, 0.62, 0.1); b.rbox(p["white"], 0, 0.3, 0.0, 0.64, 0.06, 0.64, 0.02); b.rbox(p["dark"], 0, 0.62, 0, 0.5, 0.04, 0.5, 0.02)
    part(b, g, (0, 0.95, -0.95)); ph = Asset("Phone_Holder"); ph.rbox(p["dark"], 0, 0, 0, 0.12, 0.2, 0.03, 0.01); ph.rbox(mat("Cute_Screen", "#CFE8FF", 0.3, emit="#9CCBFF", es=1.5), 0, 0.01, 0.02, 0.1, 0.16, 0.01, 0.005)
    part(ph, g, (0, 1.12, 0.6))
    return g

def ticket_gantry(n=96):
    g = group("Cute_Ticket_Gantry"); p = P(); a = Asset("Gantry_Body"); sm = mat("Cute_GantryBody", "#D8DEE6", 0.5, 0.2)
    for sx in (-1, 1):
        a.rbox(sm, sx * 0.85, 0, 0, 0.4, 1.1, 1.3, 0.1); a.rbox(p["blue"], sx * 0.85, 1.0, 0, 0.42, 0.14, 1.32, 0.04)
    a.rbox(p["dark"], -0.85, 1.12, 0.35, 0.3, 0.05, 0.4, 0.02)
    a.finish().parent = g
    red = Asset("Gantry_Red"); red.sph(mat("Cute_GateRed", "#FF3B3B", 0.4, emit="#FF3B3B", es=3.0), 0, 0, 0, 0.09, 0.05, 0.09, seg=6)
    grn = Asset("Gantry_Green"); grn.sph(mat("Cute_GateGreen", "#2CE08F", 0.4, emit="#2CE08F", es=3.0), 0, 0, 0, 0.09, 0.05, 0.09, seg=6)
    rp = part(red, g, (-0.85, 1.17, 0.5)); gp = part(grn, g, (-0.85, 1.17, 0.5))
    one, zero = (1, 1, 1), (0.01, 0.01, 0.01)
    for f, r_, g_ in ((1, one, zero), (28, one, zero), (30, zero, one), (80, zero, one), (84, one, zero), (n + 1, one, zero)): kf(rp, f, scale=r_); kf(gp, f, scale=g_)
    card = Asset("Gantry_Card"); card.rbox(mat("Cute_Card", "#FFB259", 0.5), 0, 0, 0, 0.1, 0.01, 0.16, 0.01)
    cp = part(card, g, (-0.85, 1.5, 0.5))
    for f, y in ((1, 1.5), (14, 1.5), (26, 1.17), (34, 1.17), (46, 1.5), (n + 1, 1.5)): kf(cp, f, loc=blender_loc(-0.85, y + 0.0, 0.5))
    for sx in (-1, 1):
        fl = Asset(f"Gantry_Flap{sx}"); fl.rbox(mat("Cute_Flap", "#7FB6E6", 0.3, 0.0, alpha=0.7, double=True), 0, 0.0, 0.0, 0.03, 0.55, 0.5, 0.02)
        fp = part(fl, g, (sx * 0.62, 0.55, 0.0))
        for f, ang in ((1, 0), (32, 0), (44, 88), (70, 88), (84, 0), (n + 1, 0)): kf(fp, f, rot=(0, 0, math.radians(ang * sx * (-1))))
    return g

def commuter(walk):
    ch.MODE = "walk" if walk else "idle"; ch.N = 24 if walk else 48; ch.STEP = ch.N // 8
    g = ch.figure("Cute_Commuter_WalkPhone" if walk else "Cute_Commuter_Phone", dict(tag="Com", top="#2A8CFF" if not walk else "#F2C230", bottom="#2B3037", head="hair", hold_arm=1, lanyard=True, bag="#2B3037", lean=14 if not walk else 10, amp=1.0))
    p = P(); ph = Asset("Commuter_Phone"); ph.rbox(p["dark"], 0, 0, 0, 0.1, 0.19, 0.02, 0.01); ph.rbox(mat("Cute_Screen", "#CFE8FF", 0.3, emit="#9CCBFF", es=1.5), 0, 0.0, 0.015, 0.085, 0.16, 0.01, 0.005)
    pp = part(ph, g, (0.31, 1.12, 0.68)); pp.rotation_euler = (math.radians(55), 0, 0)
    return g

if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    fresh(); export(out, "cute_anim_feeder_bus", [feeder_bus()], 120)
    fresh(); export(out, "cute_anim_ehail_car", [ehail_car()], 144)
    fresh(); export(out, "cute_anim_delivery_rider", [delivery_rider()], 48)
    fresh(); export(out, "cute_anim_ticket_gantry", [ticket_gantry()], 96)
    fresh(); export(out, "cute_anim_commuter_phone", [commuter(False)], 48)
    fresh(); export(out, "cute_anim_commuter_walk_phone", [commuter(True)], 24)
