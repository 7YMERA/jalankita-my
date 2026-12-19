"""Station-interior kit. Usage: python3 station_kit.py OUT_DIR
 cute_anim_psd         12 m platform screen door module, three door pairs slide open with the train (6 s loop)
 cute_anim_escalator   10 m incline escalator (5 m rise, 30 degrees) with moving steps (2 s loop, seamless); base at origin, rises toward +Z
 cute_anim_lift        glass lift: doors slide open, car stays, a light turns green (4 s loop)
 cute_station_static   Cute_Bench_Timber, Cute_Bench_Steel, Cute_Wayfinding_Pillar, Cute_Kiosk"""
import sys, os, math; sys.path.insert(0, os.path.dirname(__file__))
import bpy, bmesh, kl; from kl import *
from cute import P
from anim import blender_loc, part, group
from anim2 import keys
from transit_life import kf
from weekend import export, fresh
from signs import quad
from PIL import Image, ImageDraw, ImageFont

TMP = "/tmp/stationtex"; os.makedirs(TMP, exist_ok=True)
LATIN = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

def panel_tex(name, rows, bg, size=(256, 512)):
    """rows: [(text, colour, size_frac, rtl)] stacked; light panel with big readable type"""
    w, h = size; im = Image.new("RGB", size, bg); d = ImageDraw.Draw(im); y = h * 0.06
    for text, col, frac, rtl in rows:
        fs = int(h * frac); f = ImageFont.truetype(LATIN, fs)
        while d.textlength(text, font=f) > w * 0.88 and fs > 12: fs = int(fs * 0.9); f = ImageFont.truetype(LATIN, fs)
        d.text(((w - d.textlength(text, font=f)) / 2, y), text, font=f, fill=col); y += fs * 1.35
    path = f"{TMP}/{name}.png"; im.save(path); return path

def tex_mat(name, path, emit=0.6):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    t = nt.nodes.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(path); t.image.pack()
    nt.links.new(t.outputs["Color"], b.inputs["Base Color"]); nt.links.new(t.outputs["Color"], b.inputs["Emission Color"])
    b.inputs["Emission Strength"].default_value = emit; b.inputs["Roughness"].default_value = 0.6; return m

def psd(n=144):
    g = group("Cute_PSD"); p = P(); fm = mat("Cute_PSD_Frame", "#2B3F5C", 0.5, 0.3); a = Asset("PSD_Frame")
    a.rbox(fm, 0, 2.55, 0, 12.0, 0.45, 0.35, 0.05); a.rbox(fm, 0, 0, 0, 12.0, 0.25, 0.35, 0.04)
    for x in (-6, -2, 2, 6): a.rbox(fm, x, 0, 0, 0.25, 2.8, 0.35, 0.04)
    for x in (-4, 0, 4): a.rbox(mat("Cute_PSD_Glass", "#9FC8E8", 0.1, 0.0, alpha=0.35, double=True), x, 0.25, 0.0, 3.6, 2.3, 0.04, 0.02) if False else None
    lamp_red = mat("Cute_PSD_Red", "#FF3B3B", 0.4, emit="#FF3B3B", es=2.5)
    for x in (-4, 0, 4): a.rbox(lamp_red, x, 2.62, 0.2, 0.9, 0.08, 0.04, 0.01)
    a.finish().parent = g
    green = mat("Cute_PSD_Green", "#2CE08F", 0.4, emit="#2CE08F", es=2.5); one, zero = (1, 1, 1), (0.01, 0.01, 0.01)
    for i, x in enumerate((-4, 0, 4)):
        gl = Asset(f"PSD_LampG{i}"); gl.rbox(green, 0, 0, 0, 0.9, 0.08, 0.05, 0.01); gp = part(gl, g, (x, 2.64, 0.22))
        for f, s_ in ((1, zero), (30, zero), (32, one), (100, one), (102, zero), (n + 1, zero)): kf(gp, f, scale=s_)
        for sx in (-1, 1):
            d = Asset(f"PSD_Door{i}_{sx}"); d.rbox(mat("Cute_PSD_DoorGlass", "#8FBFE6", 0.15, 0.0, alpha=0.4, double=True), 0, 0, 0, 1.78, 2.3, 0.05, 0.02)
            d.rbox(fm, 0, 0, 0, 1.8, 0.08, 0.08, 0.01); d.rbox(fm, 0, 2.2, 0, 1.8, 0.08, 0.08, 0.01); d.rbox(mat("Cute_PSD_Strip", "#FFB259", 0.5), sx * 0.85, 1.0, 0.04, 0.06, 0.4, 0.02, 0.005)
            dp = part(d, g, (x + sx * 0.9, 0.3, 0.0))
            for f, off in ((1, 0), (36, 0), (60, sx * 1.55), (96, sx * 1.55), (120, 0), (n + 1, 0)): kf(dp, f, loc=blender_loc(x + sx * 0.9 + off, 0.3, 0.0))
    return g

def escalator(n=48, L=10.0, steps=20):
    g = group("Cute_Escalator"); p = P(); ang = math.radians(30); ca, sa = math.cos(ang), math.sin(ang); fm = mat("Cute_Esc_Frame", "#D5DBE3", 0.4, 0.3)
    a = Asset("Esc_Frame")
    for sx in (-1, 1):
        a.link(fm, (sx * 0.62, 0.0, 0.0), (sx * 0.62, L * sa, L * ca), 0.22, 6); a.link(p["dark"], (sx * 0.62, 1.0, 0.0), (sx * 0.62, 1.0 + L * sa, L * ca), 0.07, 5)
        for t in (0.0, 0.5, 1.0): a.rbox(fm, sx * 0.62, 0.0 + t * L * sa, t * L * ca, 0.12, 1.0, 0.08, 0.02)
        a.link(mat("Cute_Esc_Glass", "#A9CDE9", 0.1, 0.0, alpha=0.35, double=True), (sx * 0.64, 0.25, 0.0), (sx * 0.64, 0.25 + L * sa, L * ca), 0.0 + 0.45, 4) if False else None
    a.rbox(p["dark"], 0, -0.02, -0.25, 1.3, 0.1, 0.6, 0.03); a.rbox(p["dark"], 0, L * sa - 0.05, L * ca - 0.1, 1.3, 0.1, 0.6, 0.03)   # comb plates
    a.link(mat("Cute_Esc_Under", "#3A4452", 0.8), (0, -0.28, 0.0), (0, L * sa - 0.28, L * ca), 0.22, 4)
    a.finish().parent = g
    d = L / steps; sm = mat("Cute_Esc_Step", "#F2C230", 0.6); st = mat("Cute_Esc_Tread", "#3A4452", 0.8)
    for i in range(steps + 1):
        s_ = Asset(f"Esc_Step{i}"); s_.rbox(st, 0, 0.0, 0.0, 1.0, 0.05, 0.36, 0.01, seg=1); s_.rbox(sm, 0, 0.0, 0.17, 1.0, 0.06, 0.03, 0.005, seg=1); s_.rbox(st, 0, -0.14, 0.17, 1.0, 0.14, 0.04, 0.01, seg=1)
        sp = part(s_, g, (0, 0.18, 0))
        for f in range(1, n + 2, 3):
            t = (f - 1) / n; s = (i + t) * d
            sc = max(0.01, min(1.0, s / (0.5 * d), (L - s) / (0.5 * d)))
            kf(sp, f, loc=blender_loc(0, 0.5 + s * sa, s * ca), scale=(sc, sc, sc))
    return g

def lift(n=96):
    g = group("Cute_Lift"); p = P(); fm = mat("Cute_Lift_Frame", "#2B3F5C", 0.5, 0.3); a = Asset("Lift_Shaft"); gl = mat("Cute_Lift_Glass", "#A9CDE9", 0.1, 0.0, alpha=0.3, double=True)
    for sx in (-0.9, 0.9):
        for sz in (-0.9, 0.9): a.rbox(fm, sx, 0, sz, 0.12, 3.2, 0.12, 0.02)
    a.rbox(fm, 0, 3.2, 0, 2.0, 0.2, 2.0, 0.04); a.rbox(fm, 0, 0, 0, 2.0, 0.12, 2.0, 0.03)
    for sx in (-0.9, 0.9): a.rbox(gl, sx, 0.15, 0, 0.03, 3.0, 1.7, 0.01)
    a.rbox(gl, 0, 0.15, -0.9, 1.7, 3.0, 0.03, 0.01)
    a.rbox(mat("Cute_Lift_Panel", "#E5D7BC", 0.6), 1.15, 1.0, 0.7, 0.06, 0.3, 0.3, 0.02)
    red = mat("Cute_Lift_Red", "#FF3B3B", 0.4, emit="#FF3B3B", es=2.5); a.rbox(red, 0, 3.0, 0.92, 0.4, 0.08, 0.04, 0.01)
    a.finish().parent = g
    grn = Asset("Lift_Green"); grn.rbox(mat("Cute_Lift_Green", "#2CE08F", 0.4, emit="#2CE08F", es=2.5), 0, 0, 0, 0.4, 0.08, 0.05, 0.01); gp = part(grn, g, (0, 3.0, 0.94))
    for f, s_ in ((1, (0.01,) * 3), (24, (0.01,) * 3), (26, (1, 1, 1)), (70, (1, 1, 1)), (72, (0.01,) * 3), (n + 1, (0.01,) * 3)): kf(gp, f, scale=s_)
    for sx in (-1, 1):
        d = Asset(f"Lift_Door{sx}"); d.rbox(mat("Cute_Lift_Door", "#C9D3DE", 0.35, 0.4), 0, 0, 0, 0.9, 2.5, 0.05, 0.02); d.rbox(gl, 0, 0.8, 0.0, 0.5, 1.0, 0.06, 0.02)
        dp = part(d, g, (sx * 0.45, 0.15, 0.92))
        for f, off in ((1, 0), (30, 0), (46, sx * 0.88), (64, sx * 0.88), (80, 0), (n + 1, 0)): kf(dp, f, loc=blender_loc(sx * 0.45 + off, 0.15, 0.92))
    return g

def bench(name, kind):
    a = Asset(name); p = P(); steel = mat("Cute_BenchSteel", "#9AA6B4", 0.4, 0.5); wood = mat("Cute_BenchTimber", "#B27A4B", 0.8)
    if kind == "timber":
        for sx in (-0.8, 0.8): a.rbox(p["dark"], sx, 0, 0, 0.08, 0.45, 0.45, 0.02)
        for z in (-0.17, 0.0, 0.17): a.rbox(wood, 0, 0.45, z, 2.0, 0.05, 0.14, 0.02)
        for z in (-0.22, -0.1): a.rbox(wood, 0, 0.7, -0.2 + z * 0.3, 2.0, 0.12, 0.04, 0.01) if False else None
        a.rbox(wood, 0, 0.7, -0.24, 2.0, 0.28, 0.05, 0.02); a.rbox(p["dark"], 0.0, 0.5, -0.24, 0.05, 0.25, 0.04, 0.01)
    else:
        a.rbox(steel, 0, 0.42, 0, 2.0, 0.08, 0.5, 0.03)
        for sx in (-0.85, 0, 0.85): a.rbox(steel, sx, 0, 0, 0.06, 0.42, 0.4, 0.02)
        for sx in (-0.5, 0.5): a.rbox(p["dark"], sx, 0.5, 0.0, 0.03, 0.18, 0.5, 0.01)    # separators
    return a.finish()

def wayfinding(name="Cute_Wayfinding_Pillar"):
    a = Asset(name + "_Body"); p = P(); fm = mat("Cute_Way_Frame", "#2A4B8F", 0.5, 0.2)
    a.rbox(fm, 0, 0, 0, 1.0, 3.2, 0.3, 0.06); a.rbox(p["dark"], 0, 0, 0, 1.2, 0.15, 0.5, 0.04); a.rbox(p["gold"], 0, 3.2, 0, 1.0, 0.12, 0.3, 0.03)
    root = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(root); a.finish().parent = root
    faces = [("Platform 1", "Jalan Kita", "#1F66D1"), ("Exit A", "Bus  Taxi  Grab", "#13935F")]
    for k, (t1, t2, col) in enumerate(faces):
        for side, z, rot in ((0, 0.16, 0), (1, -0.16, math.pi)):
            path = panel_tex(f"way{k}{side}", [(t1, col, 0.1, False), (t2, "#2B3037", 0.06, False), ("-->" if k == 0 else "<--", col, 0.14, False)], "#F7F4EE", (256, 700))
            q = quad(f"{name}_Face{k}{side}", tex_mat(f"Cute_Way{k}{side}", path), 0.86, 1.35, 0.0, 0.0); q.parent = root
            q.location = blender_loc(0, 0.2 + k * 1.45 + 0.0, z); q.rotation_euler = (0, 0, rot)
    return root

def kiosk():
    a = Asset("Cute_Kiosk"); p = P(); wm = mat("Cute_Kiosk_Wall", "#F2C230", 0.7)
    a.rbox(wm, 0, 0, 0, 3.0, 2.3, 2.0, 0.08); a.rbox(p["dark"], 0, 1.0, 1.0, 2.6, 0.08, 0.5, 0.02)           # counter
    a.rbox(mat("Cute_Kiosk_Open", "#FFE9B0", 0.5, emit="#FFD27A", es=0.8), 0, 1.1, 0.98, 2.4, 1.0, 0.05, 0.02)     # lit serving hatch
    for i, c in enumerate(("#E8333F", "#1F66D1", "#13935F", "#FFB259", "#F7F4EE")): a.rbox(mat("Cute_Snack_" + c.lstrip("#"), c, 0.6), -1.0 + i * 0.5, 1.5, 1.0, 0.35, 0.3, 0.1, 0.03)
    a.rbox(p["red"], 0, 2.3, 0.5, 3.4, 0.14, 1.4, 0.05)
    for i in range(7): a.rbox(p["white"] if i % 2 else p["red"], -1.5 + i * 0.5, 2.15, 1.2, 0.5, 0.22, 0.03, 0.01)    # awning valance
    a.rbox(mat("Cute_KioskSign", "#FFF4C2", 0.4, emit="#FFE7A0", es=1.4), 0, 2.5, 0.2, 2.0, 0.4, 0.06, 0.03)
    return a.finish()

if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    fresh(); export(out, "cute_anim_psd", [psd()], 144)
    fresh(); export(out, "cute_anim_escalator", [escalator()], 48)
    fresh(); export(out, "cute_anim_lift", [lift()], 96)
    fresh(); rs = [bench("Cute_Bench_Timber", "timber"), bench("Cute_Bench_Steel", "steel"), wayfinding(), kiosk()]
    for i, r in enumerate(rs): r.location = blender_loc(i * 4, 0, 0)
    export(out, "cute_station_static", rs, 1)
