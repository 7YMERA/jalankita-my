"""Raya street pieces: kuih stall, lemang stand, festive arch. Usage: python3 cute6.py OUT_DIR -> cute_raya_extras.glb (3 roots)"""
import sys, os, math; sys.path.insert(0, os.path.dirname(__file__))
import bpy, kl; from kl import *
from cute import P
from anim import blender_loc
from school_clinic import board, export, fresh

def root(name):
    r = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(r); return r

def kuih_stall():
    r = root("Cute_Kuih_Raya_Stall"); p = P(); a = Asset("Kuih_Body")
    wood = mat("Cute_Timber", "#B27A4B", 0.8); dk = mat("Cute_Timber_Dark", "#7A4E2E", 0.8); green = mat("Cute_RayaGreen", "#0E7C59", 0.6); gold = p["gold"]
    a.rbox(wood, 0, 0.0, 0, 3.0, 0.95, 1.2, 0.06)                                          # counter
    a.rbox(dk, 0, 0.95, 0, 3.1, 0.08, 1.3, 0.03)
    for i, c in enumerate(("#F2C230", "#E8333F", "#2CA66B", "#F7F4EE", "#FFB259", "#1F66D1")):   # kuih trays
        a.rbox(p["white"], -1.2 + i * 0.48, 1.03, 0.1, 0.4, 0.04, 0.5, 0.01); a.rbox(mat("Cute_Kuih_" + c, c, 0.7), -1.2 + i * 0.48, 1.07, 0.1, 0.34, 0.1, 0.44, 0.04)
    for sx in (-1.4, 1.4):
        for sz in (-0.55, 0.55): a.cyl(dk, sx, 0.95, sz, 0.06, 1.6, seg=6)
    a.cyl(green, 0, 2.55, 0, 2.3, 0.5, r2=0.1, seg=4, ry=45)                               # green pyramid canopy
    a.rbox(gold, 0, 3.0, 0, 0.14, 0.3, 0.14, 0.03)
    for k in range(6): a.sph(green if k % 2 else gold, -1.25 + k * 0.5, 2.1, 0.6, 0.12, 0.2, 0.12, seg=6)   # hanging ketupat
    a.finish().parent = r
    board(r, "Kuih_Sign", [("KUIH RAYA", "#FFFFFF", 0.3, False)], "#0E7C59", 2.2, 0.5, (0, 1.55, 0.75), size=(512, 128))
    return r

def lemang_stand():
    r = root("Cute_Lemang_Stand"); p = P(); a = Asset("Lemang_Body")
    bark = p["bark"]; green = mat("Cute_Bamboo", "#6FA33D", 0.7); ember = mat("Cute_Ember", "#E8521F", 0.6, 0, "#E8521F", 1.2)
    a.rbox(mat("Cute_Timber_Dark", "#7A4E2E", 0.8), 0, 0.0, 0, 2.4, 0.5, 0.8, 0.05)         # fire bed
    a.rbox(ember, 0, 0.5, 0, 2.0, 0.05, 0.5, 0.02)
    for k in range(8):                                                                      # leaning bamboo logs
        a.cyl(green, -0.9 + k * 0.26, 0.55, 0.0, 0.1, 1.7, seg=6, rx=-70 if k % 2 else -75)
    a.cyl(bark, -1.1, 0, -0.6, 0.05, 1.2, seg=5); a.cyl(bark, 1.1, 0, -0.6, 0.05, 1.2, seg=5)
    a.rbox(mat("Cute_RayaGreen", "#0E7C59", 0.6), 0, 1.4, -0.6, 2.6, 0.12, 0.5, 0.03)       # little awning
    a.finish().parent = r; return r

def raya_arch():
    r = root("Cute_Raya_Arch"); p = P(); a = Asset("Arch_Body"); green = mat("Cute_RayaGreen", "#0E7C59", 0.6); gold = p["gold"]
    for sx in (-3.2, 3.2): a.rbox(green, sx, 0, 0, 0.5, 4.2, 0.5, 0.1); a.sph(gold, sx, 4.3, 0, 0.3, seg=6)
    a.rbox(green, 0, 4.0, 0, 7.4, 0.7, 0.45, 0.1); a.rbox(gold, 0, 4.7, 0, 5.0, 0.35, 0.3, 0.08); a.sph(gold, 0, 5.2, 0, 0.5, 0.6, 0.3, seg=8)
    for k in range(9): a.sph(gold if k % 2 else p["white"], -3.2 + k * 0.8, 3.45, 0.0, 0.16, 0.16, 0.16, seg=6)   # lights
    for k in range(5): a.sph(mat("Cute_Ketupat_Green", "#2CA66B", 0.6), -2.4 + k * 1.2, 3.1, 0.0, 0.2, 0.3, 0.2, seg=6)
    a.finish().parent = r
    board(r, "Arch_Sign", [("SELAMAT HARI RAYA", "#FFB259", 0.28, False)], "#0E7C59", 4.6, 0.55, (0, 4.0, 0.26), size=(768, 96))
    return r

if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); fresh()
    rs = [kuih_stall(), lemang_stand(), raya_arch()]
    for i, x in enumerate(rs): x.location = blender_loc(i * 8, 0, 0)
    export(out, "cute_raya_extras", rs, 1)
