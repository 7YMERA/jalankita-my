"""Animated laundry poles for shophouse upper floors: a bamboo pole angled out of the wall with
garments swaying. Two roots (shirts, sarongs/towels). 96 frame loop at 24 fps."""
import sys, os, math; sys.path.insert(0, os.path.dirname(__file__))
import bpy, kl; from kl import *
from cute import P
from anim import blender_loc, part, key, group
N = 96

def pole(name, colours, kinds):
    g = group(name); p = P(); a = Asset(name + "_Pole")
    a.link(mat("Cute_Bamboo", "#C9A54B", 0.7), (0, 0, 0.0), (0, 0.5, 2.4), 0.05, 6, 0.045)     # leans out and up from the wall
    a.rbox(p["dark"], 0, 0.0, 0.0, 0.2, 0.12, 0.2, 0.03)                                          # bracket
    a.finish().parent = g
    for i, (c, kind) in enumerate(zip(colours, kinds)):
        z = 0.35 + i * 0.42; y = 0.5 * z / 2.4
        s = Asset(f"{name}_Cloth{i}"); m = mat("Cute_Cloth_" + c.lstrip("#"), c, 0.85, double=True)
        if kind == "shirt": s.rbox(m, 0, -0.45, 0, 0.34, 0.5, 0.03, 0.03); [s.rbox(m, sx * 0.24, -0.15, 0, 0.16, 0.14, 0.03, 0.02) for sx in (-1, 1)]
        elif kind == "sarong": s.rbox(m, 0, -0.5, 0, 0.3, 0.8, 0.03, 0.03); s.rbox(mat("Cute_Cloth_Trim", "#F7F4EE", 0.85, double=True), 0, -0.15, 0.0, 0.3, 0.08, 0.04, 0.01)
        else: s.rbox(m, 0, -0.3, 0, 0.3, 0.55, 0.03, 0.03)
        r = part(s, g, (0, y - 0.05, z))
        for f in range(0, N + 1, 6):
            ph = i * 0.9
            key(r, f + 1, rot=(math.radians(9) * math.sin(2 * math.pi * f / N + ph), 0, math.radians(5) * math.sin(2 * math.pi * f / N * 2 + ph)))
    return g

if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); kl.reset(); bpy.context.scene.render.fps = 24
    roots = [pole("Cute_Laundry_Shirts", ["#F7F4EE", "#1F66D1", "#F2C230", "#E8333F", "#2CA66B"], ["shirt"] * 5),
             pole("Cute_Laundry_Sarongs", ["#E8333F", "#F2C230", "#1F66D1", "#2CA66B"], ["sarong", "towel", "sarong", "towel"])]
    roots[1].location = blender_loc(1.2, 0, 0)
    bpy.context.scene.frame_start = 1; bpy.context.scene.frame_end = N + 1
    for o in bpy.context.scene.objects: o.select_set(False)
    for r in roots:
        r.select_set(True)
        for c in r.children_recursive: c.select_set(True)
    dst = os.path.join(out, "cute_anim_laundry.glb")
    bpy.ops.export_scene.gltf(filepath=dst, export_format="GLB", use_selection=True, export_yup=True, export_apply=True, export_animations=True, export_animation_mode="SCENE", export_frame_range=True, export_cameras=False, export_lights=False)
    print(f"OK laundry: {os.path.getsize(dst)/1024:.0f} KB")
