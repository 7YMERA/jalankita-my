"""Weekend set for the car-free Sunday boulevard. Usage: python3 weekend.py OUT_DIR
 cute_anim_cyclists_weekend (3 riders, 2 s loop, ride in place; the scene moves them round their loop)
 cute_anim_joggers (3 joggers, 1 s loop, run in place)
 cute_anim_busker (seated busker, strumming + foot tap + coin case, 4 s loop)
 cute_anim_bubbles (bubble seller with drifting bubbles, 4 s loop)
 cute_popup_stalls (static: four pop-up canopy stalls + bunting)"""
import sys, os, math; sys.path.insert(0, os.path.dirname(__file__))
import bpy, kl; from kl import *
from cute import P
from anim import blender_loc, part, key, group
from anim2 import keys, wheel_part
import characters as ch

def cyclist_v(name, top, helmet, frame, scale=1.0, n=48):
    g = group(name); p = P(); fm = mat("Cute_Frame_" + name, frame, 0.5, 0.2)
    wheel_part(g, p, (0, 0.34, 0.65), 0.34, 0.09, n, 3); wheel_part(g, p, (0, 0.34, -0.65), 0.34, 0.09, n, 3)
    fr = Asset(name + "_Frame")
    for a, b in (((0, 0.34, -0.65), (0, 0.9, -0.15)), ((0, 0.9, -0.15), (0, 0.4, 0.1)), ((0, 0.4, 0.1), (0, 0.34, 0.65)), ((0, 0.9, -0.15), (0, 1.1, 0.5))): fr.link(fm, a, b, 0.05)
    fr.rbox(p["white"], 0, 0.9, 0.8, 0.5, 0.2, 0.4, 0.08); fr.box(p["dark"], 0, 1.0, -0.2, 0.2, 0.05, 0.3); fr.finish().parent = g
    tm = mat("Cute_RiderTop_" + name, top, 0.7); body = Asset(name + "_Rider")
    body.rbox(tm, 0, 0, 0, 0.4, 0.7, 0.3, 0.12); body.sph(p["skin"], 0, 0.95, 0.0, 0.24, 0.24, 0.23, seg=10); body.sph(mat("Cute_Helmet_" + name, helmet, 0.5), 0, 1.05, -0.01, 0.28, 0.24, 0.27, seg=10)
    body.link(tm, (0.15, 0.55, 0.02), (0.15, 0.2, 0.62), 0.06); body.link(tm, (-0.15, 0.55, 0.02), (-0.15, 0.2, 0.62), 0.06)
    rb = part(body, g, (0, 0.95, -0.15)); keys(rb, n, 12, None, lambda t: blender_loc(0, 0.95 + 0.025 * math.sin(2 * math.pi * t * 3), -0.15))
    for sx, ph in ((-1, 0), (1, math.pi)):
        l = Asset(f"{name}_Leg{sx}"); l.link(p["blue"], (0, 0, 0), (0, -0.5, 0.1), 0.08); l.box(p["dark"], 0, -0.52, 0.14, 0.12, 0.08, 0.26)
        lp = part(l, g, (sx * 0.12, 0.95, -0.12)); keys(lp, n, 4, lambda t, ph=ph: (math.radians(34) * math.sin(2 * math.pi * t * 3 + ph), 0, 0))
    g.scale = (scale, scale, scale); return g

def joggers():
    ch.MODE = "jog"; ch.N = 24; ch.STEP = 3
    return [ch.figure("Cute_Jogger_A", dict(tag="JogA", top="#2CE08F", bottom="#1F4FA0", head="hair", amp=1.5)),
            ch.figure("Cute_Jogger_B", dict(tag="JogB", top="#FF6B3D", bottom="#2B3037", head="tudung", tudung="#2B3037", skirt=False, amp=1.4, skin="skin2")),
            ch.figure("Cute_Jogger_C", dict(tag="JogC", top="#FFB259", bottom="#2B3037", head="hair", amp=1.6, skin="skin2"))]

def busker(n=96):
    g = group("Cute_Busker"); p = P(); sk = p["skin2"]
    st = Asset("Cute_Busker_Stool"); st.cyl(p["bark"], 0, 0, 0, 0.25, 0.1, seg=10); st.cyl(p["dark"], 0, 0.1, 0, 0.05, 0.4, seg=6); st.cyl(p["bark"], 0, 0.5, 0, 0.26, 0.08, seg=10); st.finish().parent = g
    case = Asset("Cute_Busker_Case"); case.rbox(mat("Cute_Case", "#3A2A20", 0.8), 0.15, 0, 0.9, 0.9, 0.12, 0.45, 0.04); case.rbox(mat("Cute_CaseIn", "#C8352F", 0.8), 0.15, 0.1, 0.9, 0.8, 0.03, 0.36, 0.01)
    for i in range(6): case.cyl(p["gold"], -0.1 + 0.1 * i, 0.12, 0.85 + 0.07 * (i % 3), 0.04, 0.015, seg=8)
    case.rbox(p["white"], 0.15, 0.0, 1.35, 0.55, 0.35, 0.03, 0.02); case.finish().parent = g
    hips = Asset("Cute_Busker_Hips"); hips.rbox(mat("Cute_BuskJeans", "#2F4F8F", 0.8), 0, 0, 0, 0.4, 0.2, 0.3, 0.08); part(hips, g, (0, 0.58, 0))
    torso = Asset("Cute_Busker_Torso"); tm = mat("Cute_BuskTop", "#E8A24A", 0.7)
    torso.rbox(tm, 0, 0, 0, 0.46, 0.6, 0.28, 0.12); torso.sph(sk, 0, 0.88, 0, 0.3, 0.3, 0.28, seg=10); torso.sph(p["hair"], 0, 0.98, -0.03, 0.32, 0.26, 0.3, seg=10); torso.rbox(p["red"], 0, 1.12, 0.05, 0.4, 0.08, 0.4, 0.03)   # cap
    tr = part(torso, g, (0, 0.68, 0)); keys(tr, n, 6, lambda t: (math.radians(-3 + 3 * math.sin(2 * math.pi * t * 2)), 0, math.radians(4) * math.sin(2 * math.pi * t * 2)))
    gt = Asset("Cute_Busker_Guitar"); gm = mat("Cute_Guitar", "#C8742A", 0.5)
    gt.sph(gm, 0, -0.05, 0, 0.27, 0.32, 0.09, seg=10); gt.sph(gm, 0, 0.22, 0, 0.2, 0.22, 0.09, seg=10)       # figure-8 body
    gt.cyl(p["dark"], 0, 0.0, 0.08, 0.075, 0.03, seg=10, rx=90); gt.rbox(p["dark"], 0, -0.2, 0.09, 0.16, 0.04, 0.04, 0.01)   # sound hole, bridge
    gt.rbox(p["bark"], 0, 0.3, 0.02, 0.06, 0.62, 0.05, 0.015); gt.rbox(p["dark"], 0, 0.95, 0.02, 0.1, 0.16, 0.05, 0.02)      # neck, headstock
    for sx in (-1, 1): gt.cyl(p["hub"], sx * 0.035, 0.0, 0.075, 0.004, 0.62, seg=3)                                          # strings
    part(gt, g, (0.0, 0.84, 0.3)).rotation_euler = (math.radians(-8), math.radians(50), 0)
    for sx, strum in ((-1, 0), (1, 1)):
        arm = Asset(f"Cute_Busker_Arm{sx}"); arm.rbox(tm, 0, -0.38, 0, 0.12, 0.45, 0.12, 0.04); arm.sph(sk, 0, -0.64, 0, 0.1, 0.1, 0.1, seg=6)
        am = part(arm, g, (sx * 0.31, 1.25, 0))
        if strum: keys(am, n, 3, lambda t: (math.radians(-62 + 16 * math.sin(2 * math.pi * t * 8)), 0, math.radians(6)))
        else: keys(am, n, 6, lambda t: (math.radians(-80 + 5 * math.sin(2 * math.pi * t * 2)), 0, math.radians(-8)))
    for sx in (-1, 1):
        th = Asset(f"Cute_Busker_Thigh{sx}"); th.rbox(mat("Cute_BuskJeans", "#2F4F8F", 0.8), 0, 0, 0.25, 0.17, 0.17, 0.5, 0.05)
        tp = part(th, g, (sx * 0.12, 0.58, 0.0)); tp.rotation_euler = (0, 0, 0)
        sh = Asset(f"Cute_Busker_Shin{sx}"); sh.rbox(mat("Cute_BuskJeans", "#2F4F8F", 0.8), 0, -0.25, 0, 0.16, 0.5, 0.16, 0.05); sh.rbox(p["dark"], 0, -0.52, 0.06, 0.18, 0.1, 0.3, 0.04)
        sp = part(sh, g, (sx * 0.12, 0.58, 0.5))
        if sx == 1: keys(sp, n, 3, lambda t: (math.radians(10 * max(0, math.sin(2 * math.pi * t * 4))), 0, 0))
    return [g]

def bubble_seller(n=96):
    ch.MODE = "idle"; ch.N = n; ch.STEP = n // 8
    g = ch.figure("Cute_Bubble_Seller", dict(tag="Bub", top="#2A8CFF", bottom="#F7F4EE", head="hair", hold_arm=1, skin="skin"))
    p = P(); w = Asset("Cute_Bubble_Wand"); wm = mat("Cute_Wand", "#E8333F", 0.6)
    w.link(wm, (0, 0, 0), (0, 0.35, 0.2), 0.02, 5)
    for k in range(10): a0 = 2 * math.pi * k / 10; a1 = 2 * math.pi * (k + 1) / 10; w.link(wm, (0.18 * math.cos(a0), 0.55 + 0.18 * math.sin(a0), 0.3), (0.18 * math.cos(a1), 0.55 + 0.18 * math.sin(a1), 0.3), 0.015, 4)
    part(w, g, (0.31, 1.0, 0.66))
    bm = mat("Cute_Bubble", "#BFE6FF", 0.1, 0.0, alpha=0.4, double=True)
    for i in range(7):
        b = Asset(f"Cute_Bubble_{i}"); b.sph(bm, 0, 0, 0, 0.12 + 0.03 * (i % 3), seg=8)
        bp = part(b, g, (0.31, 1.6, 0.95)); ph = i / 7.0; dx = (-1) ** i * (0.4 + 0.1 * i % 3)
        def loc(t, ph=ph, dx=dx): u = (t + ph) % 1.0; return blender_loc(0.31 + dx * u * 1.2, 1.6 + 1.4 * u - 0.4 * u * u, 0.95 + 2.6 * u)
        def scl(t, ph=ph): u = (t + ph) % 1.0; s = max(0.01, math.sin(math.pi * min(1, u * 1.15))); return (s, s, s)
        keys(bp, n, 4, None, loc, scl)
    return [g]

def popups():
    p = P(); out = []
    def canopy(name, col, build):
        a = Asset(name); cm = mat("Cute_Canopy_" + name, col, 0.7)
        for sx in (-1.4, 1.4):
            for sz in (-1.4, 1.4): a.cyl(p["dark"], sx, 0, sz, 0.04, 2.3, seg=6)
        a.cyl(cm, 0, 2.3, 0, 2.3, 0.7, r2=0.05, seg=4, ry=45)
        for i, x in enumerate((-1.1, -0.37, 0.37, 1.1)): a.rbox(cm if i % 2 else p["white"], x, 2.0, 1.45, 0.7, 0.28, 0.03, 0.02); a.rbox(cm if i % 2 else p["white"], x, 2.0, -1.45, 0.7, 0.28, 0.03, 0.02)
        a.rbox(mat("Cute_Table_" + name, "#E5D7BC", 0.8), 0, 0.0, 0.6, 2.6, 0.8, 0.9, 0.04); build(a); out.append(a.finish())
    def fruit(a):
        for i, c in enumerate(("#E8333F", "#FFB259", "#2CA66B", "#F2C230", "#E8333F", "#2CA66B")): a.sph(mat("Cute_Fruit_" + c, c, 0.6), -0.9 + 0.36 * i, 0.98, 0.6, 0.16, seg=8)
        a.rbox(p["bark"], 0, 0.8, 0.6, 2.4, 0.06, 0.7, 0.02)
    def kopi(a):
        a.cyl(p["hub"], -0.7, 0.8, 0.6, 0.14, 0.5, seg=8); a.cyl(p["hub"], -0.35, 0.8, 0.6, 0.12, 0.4, seg=8)
        for i in range(5): a.cyl(p["white"], 0.1 + 0.18 * i, 0.8, 0.8, 0.06, 0.1, seg=8)
        a.rbox(p["bark"], 0.6, 1.5, -1.0, 1.4, 0.35, 0.04, 0.02)
    def craft(a):
        for i, c in enumerate(("#1F66D1", "#FFB259", "#E8333F", "#13935F")): a.rbox(mat("Cute_Batik_" + c, c, 0.8), -1.0 + 0.66 * i, 1.0, -1.3, 0.5, 1.2, 0.04, 0.02)
        a.rbox(p["dark"], 0, 2.15, -1.3, 2.8, 0.05, 0.05, 0.01)
    def balloons(a):
        for i, c in enumerate(("#E8333F", "#FFB259", "#1F66D1", "#13935F", "#F2C230", "#E8333F", "#1F66D1")):
            x = -0.9 + 0.3 * i; a.sph(mat("Cute_Balloon_" + c, c, 0.4), x, 1.9 + 0.1 * (i % 3), 0.5, 0.17, 0.2, 0.17, seg=8); a.link(p["white"], (x, 1.75, 0.5), (0.0, 0.85, 0.6), 0.006, 3)
    canopy("Cute_Popup_Fruit", "#E8333F", fruit); canopy("Cute_Popup_Kopi", "#1F66D1", kopi); canopy("Cute_Popup_Craft", "#FFB259", craft); canopy("Cute_Popup_Balloon", "#13935F", balloons)
    b = Asset("Cute_Bunting"); cols = ("#E8333F", "#F7F4EE", "#1F66D1", "#FFB259", "#13935F")
    for i in range(24):
        x = -6 + i * 0.5; y = 3.6 - 0.5 * math.sin(math.pi * (x + 6) / 12)
        b.link(p["dark"], (x, y, 0), (x + 0.5, 3.6 - 0.5 * math.sin(math.pi * (x + 6.5) / 12), 0), 0.012, 3)
        b.prism(mat("Cute_Flag_" + cols[i % 5], cols[i % 5], 0.8, double=True), [(x + 0.05, y), (x + 0.45, y), (x + 0.25, y - 0.4)], 0, 0.02) if False else b.rbox(mat("Cute_Flag_" + cols[i % 5], cols[i % 5], 0.8), x + 0.25, y - 0.35, 0, 0.28, 0.32, 0.02, 0.01)
    out.append(b.finish()); return out

def export(out, name, roots, n):
    sc = bpy.context.scene; sc.frame_start = 1; sc.frame_end = n + 1
    for o in sc.objects: o.select_set(False)
    for r in roots:
        r.select_set(True)
        for c in r.children_recursive: c.select_set(True)
    dst = os.path.join(out, name + ".glb")
    bpy.ops.export_scene.gltf(filepath=dst, export_format="GLB", use_selection=True, export_yup=True, export_apply=True, export_animations=n > 1, export_animation_mode="SCENE", export_frame_range=True, export_cameras=False, export_lights=False)
    print(f"OK {name}: {os.path.getsize(dst)/1024:.0f} KB")

def fresh(): kl.reset(); bpy.context.scene.render.fps = 24

if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    fresh(); rs = [cyclist_v("Cute_Cyclist_Red", "#E8333F", "#F7F4EE", "#E8333F"), cyclist_v("Cute_Cyclist_Blue", "#1F66D1", "#FFB259", "#1F66D1"), cyclist_v("Cute_Cyclist_Kid", "#F2C230", "#2CA66B", "#2CA66B", 0.7)]
    for i, r in enumerate(rs): r.location = blender_loc(i * 1.8, 0, 0)
    export(out, "cute_anim_cyclists_weekend", rs, 48)
    fresh(); rs = joggers()
    for i, r in enumerate(rs): r.location = blender_loc(i * 1.4, 0, 0)
    export(out, "cute_anim_joggers", rs, 24)
    fresh(); export(out, "cute_anim_busker", busker(), 96)
    fresh(); export(out, "cute_anim_bubbles", bubble_seller(), 96)
    fresh(); rs = popups()
    for i, r in enumerate(rs[:4]): r.location = blender_loc(i * 6, 0, 0)
    rs[4].location = blender_loc(0, 0, -6)
    export(out, "cute_popup_stalls", rs, 1)
