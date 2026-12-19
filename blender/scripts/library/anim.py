"""Animated cute GLBs: spinning wau, waving flag, bus with opening doors, walk-cycle characters, LRT platform.
Moving parts are separate empties keyframed in Blender; the glTF exporter writes them as node animations (24 fps)."""
import sys, os, math; sys.path.insert(0, os.path.dirname(__file__))
import bpy, kl; from kl import *
from cute import P, wheel

def blender_loc(x, y, z): return (x, -z, y)

def part(asset, parent, pivot):
    """Finish a part built in pivot-local space, move its root to the pivot, parent it."""
    r = asset.finish(); r.parent = parent; r.location = blender_loc(*pivot); return r

def key(obj, frame, **kw):
    bpy.context.scene.frame_set(frame)
    if "rot" in kw: obj.rotation_euler = kw["rot"]; obj.keyframe_insert("rotation_euler", frame=frame)
    if "loc" in kw: obj.location = kw["loc"]; obj.keyframe_insert("location", frame=frame)

def linear(obj):
    if obj.animation_data and obj.animation_data.action:
        try:
            for fc in obj.animation_data.action.fcurves:
                for kp in fc.keyframe_points: kp.interpolation = "LINEAR" if False else "BEZIER"
        except Exception: pass

def group(name):
    g = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(g); return g

# ---- spinning wau --------------------------------------------------------
def wau():
    g = group("Cute_Wau_Spin"); p = P()
    a = Asset("Wau_Body")
    a.rbox(p["red"], 0, 0, 0, 1.6, 1.6, 0.05, 0.1, rz=45, c=True); a.rbox(p["gold"], 0, 0, 0.03, 1.0, 1.0, 0.05, 0.08, rz=45, c=True); a.rbox(p["blue"], 0, 0, 0.06, 0.45, 0.45, 0.05, 0.05, rz=45, c=True)
    a.link(p["dark"], (0, -0.8, 0), (0, -3.0, 0), 0.015, 4)
    for t, c in enumerate(("red", "gold", "blue", "leaf2", "red")): a.rbox(p[c], 0, -1.2 - t * 0.35, 0, 0.18, 0.18, 0.05, 0.04, rz=45, c=True)
    body = part(a, g, (0, 3.0, 0))
    n = 96
    for f in range(0, n + 1, 12):
        t = f / n; key(body, f + 1, rot=(0, 0, t * 2 * math.pi)); 
    # bob
    for f in range(0, n + 1, 12): key(body, f + 1, loc=blender_loc(0, 3.0 + 0.25 * math.sin(f / n * 2 * math.pi * 2), 0))
    return g

# ---- waving flag ---------------------------------------------------------
def flag():
    g = group("Cute_Flag_Wave"); p = P()
    pole = Asset("Pole"); pole.cyl(p["hub"], 0, 0, 0, 0.1, 8.0, seg=6); pole.sph(p["gold"], 0, 8.1, 0, 0.16, seg=6); pole.finish().parent = g
    N = 6; w = 0.32; n = 48
    for i in range(N):
        a = Asset(f"Flag_Seg{i}")
        for kx in range(14):
            c = p["red"] if kx % 2 == 0 else p["white"]; a.box(c, w / 2, 7.7 - kx * 0.12 - 0.12, 0, w, 0.12, 0.04)
        if i < 3: a.box(p["blue"], w / 2, 6.86, 0.0, w, 0.96, 0.05)
        if i == 1: a.sph(p["gold"], w * 0.2, 7.34, 0.04, 0.2, 0.2, 0.02, seg=8)
        seg = part(a, g, (0.1 + i * w, 0, 0))
        for f in range(0, n + 1, 6):
            ph = f / n * 2 * math.pi - i * 0.9; key(seg, f + 1, rot=(0, 0, math.radians(14) * math.sin(ph) * (0.4 + 0.6 * i / N)))
    return g

# ---- bus with opening doors ---------------------------------------------
def bus():
    g = group("Cute_Bus_Doors"); p = P()
    a = Asset("Bus_Body")
    a.rbox(p["blue"], 0, 0.55, 0, 2.7, 1.1, 8.6, 0.35); a.rbox(p["white"], 0, 1.55, 0, 2.6, 1.9, 8.4, 0.4)
    a.rbox(p["glass"], 0, 1.95, 0, 2.72, 0.95, 7.4, 0.25); a.rbox(p["glass"], 0, 1.75, 4.25, 2.3, 1.3, 0.2, 0.2); a.rbox(p["red"], 0, 1.05, 0, 2.74, 0.22, 8.2, 0.08)
    a.rbox(p["white"], 0, 3.4, 0, 2.2, 0.32, 5.0, 0.15); a.rbox(p["gold"], 0, 3.0, 4.28, 1.9, 0.38, 0.1, 0.08)
    for sx in (-0.85, 0.85): a.sph(p["lamp"], sx, 0.95, 4.35, 0.26, 0.26, 0.12, seg=8)
    for z in (2.7, -2.7):
        for sx in (-1, 1): wheel(a, p, sx * 1.25, 0.62, z, 0.62)
    a.rbox(p["dark"], 1.33, 0.7, 2.3, 0.05, 1.9, 1.5, 0.05)    # door opening (dark)
    a.finish().parent = g
    n = 120
    for side, zc in ((1, 2.3),):
        for hinge_z, sign in ((zc - 0.75, 1), (zc + 0.75, -1)):
            d = Asset(f"Bus_Door_{'F' if sign > 0 else 'B'}")
            d.rbox(p["glass"], 0, 0.0, sign * 0.37, 0.06, 1.8, 0.74, 0.04, c=False)
            door = part(d, g, (1.36, 0.75, hinge_z))
            for f, ang in ((1, 0), (21, 0), (36, 95), (80, 95), (96, 0), (120, 0)):
                key(door, f, rot=(0, 0, math.radians(-ang * sign)))
    return g

# ---- walk-cycle characters ----------------------------------------------
def walker(name, shirt, skin, pants, hijab=False):
    g = group(name); p = P(); n = 24
    sh = mat("Cute_Shirt_" + name, shirt, 0.7); pt = mat("Cute_Pant_" + name, pants, 0.75); sk = p[skin]
    torso = Asset(name + "_Torso")
    torso.rbox(sh, 0, 0.0, 0, 0.46, 0.62, 0.28, 0.12); torso.sph(sk, 0, 0.9, 0, 0.3, 0.3, 0.28, seg=10)
    torso.sph(mat("Cute_Hijab", "#F7F4EE", 0.7) if hijab else p["hair"], 0, 1.0, -0.03, 0.32, 0.28, 0.3, seg=10)
    hips = Asset(name + "_Hips"); hips.rbox(pt, 0, 0, 0, 0.4, 0.2, 0.26, 0.08)
    tr = part(torso, g, (0, 0.7, 0)); part(hips, g, (0, 0.62, 0))
    for sx, ph in ((-1, 0.0), (1, math.pi)):
        leg = Asset(f"{name}_Leg{sx}"); leg.rbox(pt, 0, -0.55, 0, 0.16, 0.6, 0.18, 0.05); leg.rbox(p["dark"], 0, -0.66, 0.05, 0.18, 0.12, 0.28, 0.05)
        lg = part(leg, g, (sx * 0.12, 0.62, 0))
        arm = Asset(f"{name}_Arm{sx}"); arm.rbox(sh, 0, -0.42, 0, 0.12, 0.5, 0.12, 0.04)
        am = part(arm, g, (sx * 0.31, 1.28 - 0.0 - 0.0 + 0.0 - 0.0 - 0.0, 0)); am.location = blender_loc(sx * 0.31, 1.25, 0)
        for f in range(0, n + 1, 3):
            a = 2 * math.pi * f / n
            key(lg, f + 1, rot=(math.radians(35) * math.sin(a + ph), 0, 0)); key(am, f + 1, rot=(math.radians(-30) * math.sin(a + ph), 0, 0))
    for f in range(0, n + 1, 3): key(tr, f + 1, loc=blender_loc(0, 0.7 + 0.03 * abs(math.sin(2 * math.pi * f / n * 2 * 0.5 * 2)), 0))
    return g

# ---- cute LRT platform --------------------------------------------------
def platform():
    g = group("Cute_LRT_Platform"); p = P(); a = Asset("Platform")
    a.rbox(mat("Cute_Platform", "#E5D7BC", 0.85), 0, 0, 0, 6.0, 1.0, 24, 0.12); a.rbox(mat("Cute_Tactile", "#F2C230", 0.7), 2.55, 1.0, 0, 0.5, 0.04, 24, 0.02, seg=1)
    for z in (-9, -3, 3, 9):
        for sx in (-1.2, 1.2): a.cyl(p["white"], sx, 1.0, z, 0.12, 3.4, seg=8)
    a.sph(p["green"], 0, 4.3, 0, 3.4, 0.55, 12.6, seg=12); a.rbox(p["blue"], 0, 3.9, 12.1, 4.0, 0.6, 0.15, 0.08)
    for z in (-6, 0, 6): a.rbox(p["bark"] if False else mat("Cute_Timber", "#B27A4B", 0.8), -0.2, 1.0, z, 0.6, 0.45, 2.0, 0.08)
    for z in range(-10, 11, 2): a.rbox(p["glass"], 2.3, 1.0, z, 0.08, 2.0, 1.8, 0.04, seg=1)
    for z in (-6, 6): a.rbox(p["lamp"], 0, 3.85, z, 1.0, 0.06, 0.3, 0.02)
    a.rbox(p["gold"], -2.4, 1.0, -11.0, 1.2, 2.4, 0.4, 0.1); a.rbox(p["glass"], -2.4, 1.2, -10.75, 0.8, 1.9, 0.08, 0.05)     # lift shaft
    a.finish().parent = g; return g

BUILD = {"cute_anim_wau": [wau], "cute_anim_flag": [flag], "cute_anim_bus_doors": [bus],
         "cute_anim_walkers": [lambda: walker("Cute_Walker_Girl", "#E8333F", "skin", "#13935F", True), lambda: walker("Cute_Walker_Boy", "#1F66D1", "skin2", "#2B3037"), lambda: walker("Cute_Walker_Auntie", "#F7CF6B", "skin", "#37A6A0")],
         "cute_lrt_platform": [platform]}
if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for n, b in BUILD.items():
        kl.reset(); bpy.context.scene.render.fps = 24; roots = []
        for i, f in enumerate(b):
            r = f(); roots.append(r)
            if n == "cute_anim_walkers": r.location = blender_loc(i * 1.4, 0, 0)
        bpy.context.scene.frame_start = 1; bpy.context.scene.frame_end = {'cute_anim_wau': 97, 'cute_anim_flag': 49, 'cute_anim_walkers': 25, 'cute_anim_bus_doors': 120}.get(n, 1)
        for o in bpy.context.scene.objects: o.select_set(False)
        for r in roots:
            r.select_set(True)
            for c in r.children_recursive: c.select_set(True)
        dst = os.path.join(out, n + ".glb")
        bpy.ops.export_scene.gltf(filepath=dst, export_format="GLB", use_selection=True, export_yup=True, export_apply=True, export_animations=True, export_animation_mode="SCENE", export_frame_range=True, export_cameras=False, export_lights=False)
        print(f"OK {n}: {os.path.getsize(dst)/1024:.0f} KB")
