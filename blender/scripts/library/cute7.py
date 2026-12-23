"""CNY and Deepavali extras. Usage: python3 cute7.py OUT_DIR -> cute_cny_extras.glb, cute_deepavali_extras.glb (3 roots each)"""
import sys, os, math; sys.path.insert(0, os.path.dirname(__file__))
import bpy, kl; from kl import *
from cute import P
from anim import blender_loc
from school_clinic import board, export, fresh
from cute6 import root

def stall(name, canopy, trays, sign, signbg, signtxt):
    r = root(name); p = P(); a = Asset(name + "_Body"); wood = mat("Cute_Timber", "#B27A4B", 0.8); dk = mat("Cute_Timber_Dark", "#7A4E2E", 0.8); cm = mat("Cute_Canopy_" + name, canopy, 0.6)
    a.rbox(wood, 0, 0, 0, 3.0, 0.95, 1.2, 0.06); a.rbox(dk, 0, 0.95, 0, 3.1, 0.08, 1.3, 0.03)
    for sx in (-1.4, 1.4):
        for sz in (-0.55, 0.55): a.cyl(dk, sx, 0.95, sz, 0.06, 1.6, seg=6)
    a.cyl(cm, 0, 2.55, 0, 2.3, 0.5, r2=0.1, seg=4, ry=45); a.rbox(p["gold"], 0, 3.0, 0, 0.14, 0.3, 0.14, 0.03)
    for i in range(6):
        for j in range(2):
            c = trays[(i + j) % len(trays)]; a.sph(mat("Cute_Tray_" + c, c, 0.5), -1.2 + i * 0.48, 1.16, -0.2 + j * 0.45, 0.16, 0.16, 0.16, seg=7)
    a.finish().parent = r
    board(r, name + "_Sign", [(sign, signtxt, 0.3, False)], signbg, 2.2, 0.5, (0, 1.55, 0.75), size=(512, 128))
    return r

def arch(name, col, trim, text, hang):
    r = root(name); p = P(); a = Asset(name + "_Body"); cm = mat("Cute_Arch_" + name, col, 0.6); tm = mat("Cute_ArchTrim_" + name, trim, 0.5)
    for sx in (-3.2, 3.2): a.rbox(cm, sx, 0, 0, 0.5, 4.2, 0.5, 0.1); a.sph(tm, sx, 4.3, 0, 0.3, seg=6)
    a.rbox(cm, 0, 4.0, 0, 7.4, 0.7, 0.45, 0.1); a.rbox(tm, 0, 4.7, 0, 5.0, 0.3, 0.3, 0.08)
    for k in range(7): a.sph(mat("Cute_Hang_" + name, hang, 0.5, 0, hang, 0.6), -2.7 + k * 0.9, 3.3, 0.0, 0.26, 0.34, 0.26, seg=7); a.cyl(tm, -2.7 + k * 0.9, 3.5, 0.0, 0.02, 0.3, seg=4)
    a.finish().parent = r
    board(r, name + "_Sign", [(text, "#FFE08A" if col != "#F2C230" else "#8A2B00", 0.28, False)], col, 4.6, 0.55, (0, 4.0, 0.26), size=(768, 96))
    return r

def angpao_tree():
    r = root("Cute_Angpao_Tree"); p = P(); a = Asset("Angpao_Body"); a.cyl(p["bark"], 0, 0, 0, 0.12, 1.8, seg=6)
    a.sph(mat("Cute_TreeLeaf", "#2CA66B", 0.7), 0, 2.2, 0, 1.0, 0.9, 1.0, seg=8)
    red = mat("Cute_Angpao", "#D92332", 0.6)
    for k in range(10):
        ang = k * 0.63; a.rbox(red, math.cos(ang) * 0.85, 1.6 + (k % 4) * 0.35, math.sin(ang) * 0.85, 0.16, 0.26, 0.04, 0.01, ry=-math.degrees(ang)); a.sph(p["gold"], math.cos(ang) * 0.86, 1.6 + (k % 4) * 0.35, math.sin(ang) * 0.86, 0.04, seg=4)
    a.rbox(mat("Cute_Pot", "#B5323A", 0.7), 0, 0, 0, 0.6, 0.35, 0.6, 0.06)
    a.finish().parent = r; return r

def rangoli_stand():
    r = root("Cute_Rangoli_Stand"); p = P(); a = Asset("Rangoli_Body")
    a.rbox(mat("Cute_Timber", "#B27A4B", 0.8), 0, 0.0, 0, 1.8, 0.5, 1.8, 0.05); a.rbox(mat("Cute_RangoliBase", "#F7F4EE", 0.8), 0, 0.5, 0, 1.6, 0.03, 1.6, 0.01)
    cols = ["#E8333F", "#F2C230", "#1F66D1", "#2CA66B", "#FFB259"]
    for ring, rad in enumerate((0.7, 0.5, 0.3)):
        for k in range(8): ang = k * math.pi / 4 + ring * 0.4; a.sph(mat("Cute_Rg_" + cols[(k + ring) % 5], cols[(k + ring) % 5], 0.6), math.cos(ang) * rad, 0.56, math.sin(ang) * rad, 0.11, 0.05, 0.11, seg=6)
    a.sph(p["gold"], 0, 0.58, 0, 0.14, 0.06, 0.14, seg=6)
    a.finish().parent = r; return r

if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    fresh(); rs = [stall("Cute_Mandarin_Stall", "#D92332", ["#FF8A1F", "#FFB259"], "MANDARIN ORANGES", "#D92332", "#FFE08A"), arch("Cute_CNY_Arch", "#D92332", "#F2C230", "GONG XI FA CAI", "#E8333F"), angpao_tree()]
    for i, x in enumerate(rs): x.location = blender_loc(i * 8, 0, 0)
    export(out, "cute_cny_extras", rs, 1)
    fresh(); rs = [stall("Cute_Sweets_Stall", "#F2C230", ["#E8A24A", "#F7F4EE", "#D92332"], "MURUKKU & LADOO", "#B5323A", "#FFE08A"), arch("Cute_Deepavali_Arch", "#F2C230", "#D92332", "HAPPY DEEPAVALI", "#FF8A1F"), rangoli_stand()]
    for i, x in enumerate(rs): x.location = blender_loc(i * 8, 0, 0)
    export(out, "cute_deepavali_extras", rs, 1)
