"""More animated life: pedalling cyclist, motorbike with spinning wheels, satay seller fanning, cats, birds."""
import sys, os, math; sys.path.insert(0, os.path.dirname(__file__))
import bpy, kl; from kl import *
from cute import P, wheel
from anim import blender_loc, part, group, key

def keys(obj, n, step, fn, loc_fn=None, scale_fn=None):
    for f in range(0, n + 1, step):
        t = f / n
        bpy.context.scene.frame_set(f + 1)
        obj.rotation_euler = fn(t) if fn else obj.rotation_euler
        if fn: obj.keyframe_insert("rotation_euler", frame=f + 1)
        if loc_fn: obj.location = loc_fn(t); obj.keyframe_insert("location", frame=f + 1)
        if scale_fn: obj.scale = scale_fn(t); obj.keyframe_insert("scale", frame=f + 1)

def spin_x(turns=1): return lambda t: (2 * math.pi * turns * t, 0, 0)

def wheel_part(g, p, pivot, r, w, n, turns=2):
    a = Asset("Wheel"); a.cyl(p["tyre"], 0, 0, 0, r, w, seg=14, rz=90, c=True); a.cyl(p["hub"], 0, 0, 0, r * 0.55, w + 0.04, seg=10, rz=90, c=True)
    for k in range(4): a.box(p["red"], 0, 0, 0, w + 0.06, r * 0.18, r * 0.9, rx=k * 45) if False else a.box(p["white"], 0, 0, 0, w + 0.05, 0.06, r * 1.6, rx=k * 45, c=True)
    w_ = part(a, g, pivot); keys(w_, n, 6, spin_x(turns)); return w_

def cyclist():
    g = group("Cute_Cyclist_Pedal"); p = P(); n = 48
    wheel_part(g, p, (0, 0.34, 0.65), 0.34, 0.09, n, 3); wheel_part(g, p, (0, 0.34, -0.65), 0.34, 0.09, n, 3)
    fr = Asset("Frame"); fr.link(p["green"], (0, 0.34, -0.65), (0, 0.9, -0.15), 0.05); fr.link(p["green"], (0, 0.9, -0.15), (0, 0.4, 0.1), 0.05); fr.link(p["green"], (0, 0.4, 0.1), (0, 0.34, 0.65), 0.05); fr.link(p["green"], (0, 0.9, -0.15), (0, 1.1, 0.5), 0.05)
    fr.rbox(p["white"], 0, 0.9, 0.8, 0.5, 0.2, 0.4, 0.08); fr.box(p["dark"], 0, 1.0, -0.2, 0.2, 0.05, 0.3); fr.finish().parent = g
    body = Asset("Rider"); body.rbox(p["gold"], 0, 0, 0, 0.4, 0.7, 0.3, 0.12); body.sph(p["skin"], 0, 0.95, 0.0, 0.24, 0.24, 0.23, seg=10); body.sph(p["leaf"], 0, 1.05, -0.01, 0.28, 0.24, 0.27, seg=10)
    body.link(p["gold"], (0.15, 0.55, 0.02), (0.15, 0.2, 0.62), 0.06); body.link(p["gold"], (-0.15, 0.55, 0.02), (-0.15, 0.2, 0.62), 0.06)
    rb = part(body, g, (0, 0.95, -0.15)); keys(rb, n, 12, None, lambda t: blender_loc(0, 0.95 + 0.025 * math.sin(2 * math.pi * t * 3), -0.15))
    for sx, ph in ((-1, 0), (1, math.pi)):
        l = Asset(f"Leg{sx}"); l.link(p["blue"], (0, 0, 0), (0, -0.5, 0.1), 0.08); l.box(p["dark"], 0, -0.52, 0.14, 0.12, 0.08, 0.26)
        lp = part(l, g, (sx * 0.12, 0.95, -0.12)); keys(lp, n, 4, lambda t, ph=ph: (math.radians(34) * math.sin(2 * math.pi * t * 3 + ph), 0, 0))
    return g

def moto():
    g = group("Cute_Moto_Spin"); p = P(); n = 48
    wheel_part(g, p, (0, 0.38, 0.7), 0.38, 0.2, n, 4); wheel_part(g, p, (0, 0.38, -0.7), 0.38, 0.2, n, 4)
    b = Asset("Bike"); b.rbox(p["red"], 0, 0.4, 0, 0.5, 0.5, 1.3, 0.18); b.rbox(p["red"], 0, 0.55, 0.65, 0.4, 0.7, 0.3, 0.12); b.rbox(p["dark"], 0, 0.9, -0.2, 0.4, 0.14, 0.7, 0.05)
    b.sph(p["lamp"], 0, 1.0, 0.85, 0.15, 0.15, 0.08, seg=6); b.rbox(p["blue"], 0, 0.95, -0.1, 0.5, 0.7, 0.3, 0.12); b.sph(p["skin"], 0, 1.85, 0.0, 0.24, 0.24, 0.23, seg=10); b.sph(p["gold"], 0, 1.95, -0.01, 0.28, 0.25, 0.27, seg=10)
    for sx in (-1, 1): b.rbox(p["blue"], sx * 0.33, 1.2, 0.25, 0.12, 0.12, 0.5, 0.04); b.rbox(p["dark"], sx * 0.22, 0.45, 0.25, 0.14, 0.5, 0.2, 0.05)
    bp = part(b, g, (0, 0, 0)); keys(bp, n, 4, None, lambda t: blender_loc(0, 0.012 * math.sin(2 * math.pi * t * 8), 0))
    return g

def satay_seller():
    g = group("Cute_Satay_Seller"); p = P(); n = 24
    gr = Asset("Grill"); gr.rbox(p["dark"], 0, 0.7, 0.9, 1.8, 0.4, 0.7, 0.1); gr.rbox(mat("Cute_Ember", "#FF6A1A", 0.5, emit="#FF5A10", es=2.0), 0, 1.05, 0.9, 1.6, 0.06, 0.5, 0.02)
    for sx in (-0.8, 0.8):
        for sz in (0.65, 1.15): gr.cyl(p["hub"], sx, 0, sz, 0.05, 0.7, seg=6)
    for k in range(8): gr.rbox(p["red"], -0.7 + k * 0.2, 1.12, 0.9, 0.1, 0.07, 0.2, 0.02)
    gr.finish().parent = g
    sc = Asset("Seller"); sh = mat("Cute_Shirt_Seller", "#F7F4EE", 0.7)
    sc.rbox(p["dark"], 0, 0, 0, 0.36, 0.62, 0.24, 0.07); sc.rbox(sh, 0, 0.55, 0, 0.46, 0.62, 0.28, 0.12); sc.sph(p["skin2"], 0, 1.4, 0, 0.3, 0.3, 0.28, seg=10); sc.sph(p["white"], 0, 1.55, 0, 0.33, 0.14, 0.31, seg=10)
    sc.rbox(sh, -0.3, 0.6, 0, 0.12, 0.45, 0.12, 0.04); sc.finish().parent = g
    arm = Asset("FanArm"); arm.rbox(sh, 0, -0.1, 0.22, 0.12, 0.12, 0.5, 0.04); arm.rbox(p["gold"], 0, -0.05, 0.62, 0.34, 0.03, 0.34, 0.02); arm.rbox(p["bark"], 0, -0.1, 0.32, 0.04, 0.04, 0.3, 0.01)
    ap = part(arm, g, (0.3, 1.1, 0)); keys(ap, n, 2, lambda t: (math.radians(30) * math.sin(2 * math.pi * t * 2) , 0, math.radians(-10)))
    for i in range(3):   # smoke puffs rising
        s = Asset(f"Smoke{i}"); s.sph(mat("Cute_Smoke", "#E8EAEE", 0.9, alpha=0.7), 0, 0, 0, 0.18, 0.18, 0.18, seg=6)
        sp = part(s, g, (-0.4 + i * 0.4, 1.2, 0.9)); keys(sp, n * 2, 4, None, lambda t, i=i: blender_loc(-0.4 + i * 0.4 + 0.1 * math.sin(6 * t + i), 1.2 + ((t + i / 3) % 1) * 1.8, 0.9), lambda t, i=i: (lambda k: (k, k, k))(1.0 - ((t + i / 3) % 1) * 0.7))
    return g

def cat(name, color, at_x):
    g = group(name); p = P(); n = 48; fur = mat("Cute_Cat_" + name, color, 0.8); dk = mat("Cute_Cat_Dark", "#2B3037", 0.8)
    b = Asset("Body"); b.sph(fur, 0, 0.35, 0, 0.32, 0.38, 0.3, seg=10); b.sph(fur, 0, 0.12, 0.1, 0.36, 0.14, 0.3, seg=8)
    for sx in (-1, 1): b.sph(fur, sx * 0.15, 0.05, 0.28, 0.09, 0.08, 0.12, seg=6)
    bp = part(b, g, (0, 0, 0)); keys(bp, n, 8, None, None, lambda t: (1, 1 + 0.025 * math.sin(2 * math.pi * t), 1))
    h = Asset("Head"); h.sph(fur, 0, 0, 0, 0.24, 0.21, 0.22, seg=10)
    for sx in (-1, 1): h.cyl(fur, sx * 0.14, 0.12, 0.0, 0.07, 0.14, r2=0.01, seg=4); h.sph(dk, sx * 0.08, 0.04, 0.19, 0.04, 0.05, 0.02, seg=5)
    hp = part(h, g, (0, 0.78, 0.12)); keys(hp, n, 8, lambda t: (math.radians(6) * math.sin(2 * math.pi * t), 0, math.radians(8) * math.sin(2 * math.pi * t * 2)))
    t = Asset("Tail"); t.link(fur, (0, 0, 0), (0, 0.1, -0.3), 0.06, 6, 0.045); t.link(fur, (0, 0.1, -0.3), (0, 0.45, -0.42), 0.045, 6, 0.035)
    tp = part(t, g, (0, 0.15, -0.28)); keys(tp, n, 6, lambda t_: (0, math.radians(35) * math.sin(2 * math.pi * t_ * 2), 0))
    g.location = blender_loc(at_x, 0, 0); return g

def bird(name, color, phase):
    g = group(name); p = P(); n = 96; fur = mat("Cute_Bird_" + name, color, 0.7)
    body = Asset("Bird"); body.sph(fur, 0, 0, 0, 0.2, 0.18, 0.3, seg=8); body.sph(fur, 0, 0.1, 0.28, 0.13, 0.13, 0.13, seg=8); body.cyl(p["gold"], 0, 0.1, 0.42, 0.04, 0.12, r2=0.005, seg=4, rx=90, c=True)
    body.cyl(fur, 0, 0.0, -0.4, 0.07, 0.25, r2=0.02, seg=4, rx=-90, c=True)
    # body (and wings) fly a circle: pivot empty rotates, bird offset on +X
    orbit = part(Asset(name + "_Orbit"), g, (0, 6.0, 0)); keys(orbit, n, 8, lambda t: (0, 0, 2 * math.pi * (t + phase)))
    bp = part(body, orbit, (4.0, 0, 0)); bp.rotation_euler = (0, 0, math.pi); bp.rotation_mode = "XYZ"
    for sx in (-1, 1):
        w = Asset(f"Wing{sx}"); w.rbox(fur, sx * 0.3, 0, 0, 0.6, 0.04, 0.34, 0.02, c=True)
        wp = part(w, bp, (sx * 0.12, 0.05, 0)); wp.parent = bp; wp.location = (sx * 0.12, 0, 0.05)
        keys(wp, n, 2, lambda t, sx=sx: (0, math.radians(38) * math.sin(2 * math.pi * t * 12) * (-sx if False else 1) * (1 if sx > 0 else -1) * -1, 0))
    return g

def birds():
    g = group("Cute_Birds")
    for i, (c, ph) in enumerate((("#F7F4EE", 0.0), ("#37A6A0", 0.33), ("#E8333F", 0.66))):
        b = bird(f"Bird{i}", c, ph); b.parent = g
    return g

BUILD = {"cute_anim_cyclist": [cyclist], "cute_anim_moto": [moto], "cute_anim_satay_seller": [satay_seller], "cute_anim_cats": [lambda: cat("Cute_Cat_Ginger", "#E8A04A", 0), lambda: cat("Cute_Cat_Grey", "#9AA3AD", 1.2)], "cute_anim_birds": [birds]}
FR = {"cute_anim_cyclist": 49, "cute_anim_moto": 49, "cute_anim_satay_seller": 49, "cute_anim_cats": 49, "cute_anim_birds": 97}
if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for n, b in BUILD.items():
        kl.reset(); sc = bpy.context.scene; sc.render.fps = 24; sc.frame_start = 1; sc.frame_end = FR[n]
        roots = [f() for f in b]
        for o in sc.objects: o.select_set(False)
        for r in roots:
            r.select_set(True)
            for c in r.children_recursive: c.select_set(True)
        dst = os.path.join(out, n + ".glb")
        bpy.ops.export_scene.gltf(filepath=dst, export_format="GLB", use_selection=True, export_yup=True, export_apply=True, export_animations=True, export_frame_range=True, export_cameras=False, export_lights=False)
        print(f"OK {n}: {os.path.getsize(dst)/1024:.0f} KB")
