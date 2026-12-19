"""Weekday-morning set. Usage: python3 cute8.py OUT_DIR -> cute_morning_static (school bus), cute_anim_roti_man, cute_anim_kopi_shutter, cute_anim_poncho_rider"""
import sys, os, math; sys.path.insert(0, os.path.dirname(__file__))
import bpy, kl; from kl import *
from cute import P
from anim import blender_loc, part, group
from anim2 import keys, wheel_part
from school_clinic import board, export, fresh
from cute6 import root

def school_bus():
    r = root("Cute_School_Bus"); p = P(); a = Asset("SchoolBus_Body"); y = mat("Cute_SchoolBusYellow", "#F2B800", 0.5); blk = p["dark"]
    a.rbox(y, 0, 0.45, 0, 2.5, 2.3, 8.4, 0.25); a.rbox(y, 0, 0.45, 4.9, 2.4, 1.3, 1.4, 0.2)                  # body and bonnet
    a.rbox(blk, 0, 1.05, 0, 2.54, 0.12, 8.0, 0.02); a.rbox(blk, 0, 0.55, 0, 2.54, 0.1, 8.6, 0.02)              # stripes
    for k in range(7): a.rbox(p["glass"], 1.27, 1.55, -3.4 + k * 1.15, 0.06, 0.8, 0.95, 0.08, seg=1); a.rbox(p["glass"], -1.27, 1.55, -3.4 + k * 1.15, 0.06, 0.8, 0.95, 0.08, seg=1)
    a.rbox(p["glass"], 0, 1.5, 4.25, 2.0, 0.9, 0.08, 0.1, seg=1)                                              # windscreen
    for sz in (-2.8, 3.1):
        for sx in (-1, 1): a.cyl(p["tyre"], sx * 1.2, 0.0, sz, 0.5, 0.35, seg=12, rz=90, c=True) if False else a.cyl(p["tyre"], sx * 1.2, 0.5, sz, 0.5, 0.35, seg=12, rz=90, c=True)
    for sx in (-0.8, 0.8): a.sph(p["lamp"], sx, 0.9, 5.62, 0.16, 0.16, 0.1, seg=6)
    a.rbox(mat("Cute_StopArm", "#D92332", 0.5), 1.4, 1.2, 1.2, 0.05, 0.5, 0.5, 0.02)                           # flip-out stop arm
    a.finish().parent = r
    board(r, "SchoolBus_Sign", [("BAS SEKOLAH", "#111111", 0.28, False)], "#F2B800", 3.6, 0.5, (0, 2.45, 4.0), size=(768, 128))
    return r

def moto_base(name, body, rider_top, helmet, n=48):
    g = group(name); p = P()
    wheel_part(g, p, (0, 0.38, 0.7), 0.38, 0.2, n, 4); wheel_part(g, p, (0, 0.38, -0.7), 0.38, 0.2, n, 4)
    bm = mat("Cute_MotoBody_" + name, body, 0.5); tm = mat("Cute_RiderTop_" + name, rider_top, 0.7)
    b = Asset(name + "_Bike"); b.rbox(bm, 0, 0.4, 0, 0.5, 0.5, 1.3, 0.18); b.rbox(bm, 0, 0.55, 0.65, 0.4, 0.7, 0.3, 0.12); b.rbox(p["dark"], 0, 0.9, -0.2, 0.4, 0.14, 0.7, 0.05); b.sph(p["lamp"], 0, 1.0, 0.85, 0.15, 0.15, 0.08, seg=6)
    for sx in (-1, 1): b.rbox(p["dark"], sx * 0.22, 0.45, 0.25, 0.14, 0.5, 0.2, 0.05)
    b.rbox(tm, 0, 0.95, -0.1, 0.5, 0.7, 0.3, 0.12); b.sph(p["skin"], 0, 1.85, 0.0, 0.24, 0.24, 0.23, seg=10); b.sph(mat("Cute_Helmet_" + name, helmet, 0.5), 0, 1.95, -0.01, 0.28, 0.25, 0.27, seg=10)
    for sx in (-1, 1): b.rbox(tm, sx * 0.33, 1.2, 0.25, 0.12, 0.12, 0.5, 0.04)
    return g, b, p

def roti_man():
    g, b, p = moto_base("Cute_Roti_Man", "#1F66D1", "#F7F4EE", "#F2C230")
    b.rbox(mat("Cute_RotiBox", "#E8A24A", 0.7), 0, 1.0, -0.95, 0.7, 0.8, 0.5, 0.08); b.rbox(mat("Cute_RotiBox2", "#F7F4EE", 0.7), 0, 1.5, -0.95, 0.74, 0.12, 0.54, 0.03)   # tall bread box on the carrier
    for k in range(3): b.rbox(mat("Cute_Paper", "#EFE6CF", 0.8), 0.45, 0.8 + k * 0.1, 0.0, 0.14, 0.12, 0.3, 0.02)                          # newspaper bundle
    bp = part(b, g, (0, 0, 0)); keys(bp, 48, 4, None, lambda t: blender_loc(0, 0.012 * math.sin(2 * math.pi * t * 8), 0)); return g

def poncho_rider():
    g, b, p = moto_base("Cute_Poncho_Rider", "#2C7A5B", "#F2C230", "#F2C230")
    pc = mat("Cute_Poncho", "#F2D030", 0.6, alpha=1.0)
    b.rbox(pc, 0, 1.0, -0.15, 0.82, 0.95, 0.5, 0.18); b.cyl(pc, 0, 0.45, -0.55, 0.45, 0.6, r2=0.3, seg=8)          # poncho hanging over rider and seat
    for sx in (-1, 1): b.rbox(pc, sx * 0.5, 1.15, 0.2, 0.18, 0.5, 0.5, 0.06)
    bp = part(b, g, (0, 0, 0)); keys(bp, 48, 4, None, lambda t: blender_loc(0, 0.012 * math.sin(2 * math.pi * t * 8), 0))
    fl = Asset("Poncho_Flap"); fl.rbox(pc, 0, -0.25, 0, 0.7, 0.5, 0.05, 0.02); fp = part(fl, g, (0, 0.85, -0.45))
    keys(fp, 48, 4, lambda t: (math.radians(18 + 14 * math.sin(2 * math.pi * t * 4)), 0, 0)); return g

def kopi_shutter():
    r = group("Cute_Kopi_Shutter"); p = P(); a = Asset("Kopi_Body"); wall = mat("Cute_KopiWall", "#F4F1E8", 0.8); teal = mat("Cute_KopiTeal", "#18A39B", 0.6)
    a.rbox(wall, 0, 0, 0, 5.0, 3.4, 3.0, 0.1); a.rbox(teal, 0, 2.7, 1.5, 5.2, 0.7, 0.3, 0.06); a.rbox(p["dark"], 0, 0.0, 1.52, 3.4, 2.4, 0.06, 0.02)   # dark shopfront opening
    for sx in (-1.0, 0.0, 1.0): a.rbox(mat("Cute_KopiTable", "#EFE6CF", 0.8), sx, 0.0, 2.3, 0.7, 0.75, 0.7, 0.05)
    a.rbox(p["gold"], -1.4, 1.1, 1.45, 0.4, 0.4, 0.3, 0.05); a.sph(p["white"], 1.2, 1.0, 1.45, 0.25, seg=8)                                         # kettle and lamp inside
    a.finish().parent = r
    board(r, "Kopi_Sign", [("KOPITIAM", "#FFFFFF", 0.3, False)], "#18A39B", 3.2, 0.55, (0, 2.7, 1.66), size=(512, 96))
    sh = Asset("Kopi_Shutter"); sh.rbox(mat("Cute_Shutter", "#9AA3AE", 0.5, 0.5), 0, -2.5, 0, 3.5, 2.5, 0.08, 0.01)
    for k in range(12): sh.box(p["dark"], 0, -2.4 + k * 0.2, 0.05, 3.5, 0.015, 0.02)
    sp = part(sh, r, (0, 2.5, 1.75)); n = 144
    for f, sy in ((0, 1.0), (24, 1.0), (60, 0.06), (100, 0.06), (130, 1.0), (144, 1.0)):
        bpy.context.scene.frame_set(f + 1); sp.scale = (1, 1, sy); sp.keyframe_insert("scale", frame=f + 1)   # blender z is up: roll the slats up
    return r

if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    fresh(); export(out, "cute_morning_static", [school_bus()], 1)
    fresh(); export(out, "cute_anim_roti_man", [roti_man()], 48)
    fresh(); export(out, "cute_anim_poncho_rider", [poncho_rider()], 48)
    fresh(); export(out, "cute_anim_kopi_shutter", [kopi_shutter()], 144)
