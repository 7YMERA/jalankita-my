"""Render frames straight from the keyframed source scene (the Blender glTF importer only attaches one clip per object).
usage: python anim_preview.py OUTDIR"""
import sys, os, math; sys.path.insert(0, os.path.dirname(__file__))
import bpy, kl, anim, render
from mathutils import Vector
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
JOBS = {"cute_anim_walkers": ((1, 7, 13, 19), (2.8, 1.0, 7.0), (1.4, 0.9, 0), 40, (0, 0, 0)),
        "cute_anim_bus_doors": ((1, 40, 70, 110), (11, 4, 8), (1, 1.5, 1), 40, (0, 0, 0)),
        "cute_anim_flag": ((1, 13, 25, 37), (3, 7, 9), (1, 7, 0), 40, (0, 0, 0)),
        "cute_anim_wau": ((1, 25, 49, 73), (0, 3, 8), (0, 2.5, 0), 40, (0, 0, 0))}
for n, (frames, cp, lk, lens, _) in JOBS.items():
    kl.reset(); sc = bpy.context.scene; sc.render.fps = 24
    roots = []
    for i, f in enumerate(anim.BUILD[n]):
        r = f(); roots.append(r)
        if n == "cute_anim_walkers": r.location = anim.blender_loc(i * 1.4, 0, 0)
    sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = 14; sc.cycles.use_denoising = True
    sc.render.resolution_x, sc.render.resolution_y = 480, 360; sc.view_settings.exposure = -1.5
    try: sc.view_settings.view_transform = "AgX"
    except Exception: pass
    render.sky("day"); render.ground("paving", 600)
    cam = bpy.data.cameras.new("C"); cam.lens = lens; co = bpy.data.objects.new("C", cam); sc.collection.objects.link(co); sc.camera = co
    co.location = Vector((cp[0], -cp[2], cp[1])); co.rotation_euler = (Vector((lk[0], -lk[2], lk[1])) - co.location).to_track_quat("-Z", "Y").to_euler()
    for f in frames:
        sc.frame_set(f); sc.render.filepath = f"{out}/{n}_{f:03d}.png"; bpy.ops.render.render(write_still=True)
print("DONE")
