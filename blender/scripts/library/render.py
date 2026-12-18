"""Headless Cycles (CPU) renderer for the KL asset library.
usage: python render.py config.json   (config may be one dict or a list of dicts)
config: files:[{path, at:[x,y,z], ry}], ground, time(day|golden|night|rain|studio), cam:{pos,look,lens},
        res:[w,h], samples, out, orbit:{frames, radius, height, centre, start, dir} for turntables
"""
import bpy, sys, json, math, os
from mathutils import Vector, Matrix
sys.path.insert(0, os.path.dirname(__file__))
import kl

SKY = {  # sun elevation deg, azimuth deg, sun strength, sky "air", dust
    "day": (52, 215, 3.0, 1.0), "golden": (9, 235, 4.0, 1.4), "night": (-12, 215, 0.0, 1.0),
    "rain": (35, 215, 0.4, 1.0), "studio": (48, 220, 3.0, 1.0)}

def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True); kl._mats.clear()

def sky(time):
    w = bpy.data.worlds.new("W"); bpy.context.scene.world = w; w.use_nodes = True
    nt = w.node_tree; nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld"); bg = nt.nodes.new("ShaderNodeBackground")
    el, az, st, _ = SKY[time]
    if time in ("night",):
        bg.inputs["Color"].default_value = kl.lin("#0C1B34"); bg.inputs["Strength"].default_value = 0.5
    elif time == "rain":
        bg.inputs["Color"].default_value = kl.lin("#8FA0AE"); bg.inputs["Strength"].default_value = 0.9
    else:
        try:
            s = nt.nodes.new("ShaderNodeTexSky")
            for t in ("MULTIPLE_SCATTERING", "SINGLE_SCATTERING", "NISHITA"):
                try: s.sky_type = t; break
                except Exception: pass
            s.sun_elevation = math.radians(el); s.sun_rotation = math.radians(az)
            s.air_density = 1.3 if time == "golden" else 1.0; s.sun_disc = False
            nt.links.new(s.outputs[0], bg.inputs["Color"])
        except Exception as e:
            print("sky fallback", e); bg.inputs["Color"].default_value = kl.lin("#9CC4E8")
        bg.inputs["Strength"].default_value = 1.0 if time == "day" else 0.8
    nt.links.new(bg.outputs[0], out.inputs[0])
    if st > 0:
        sun = bpy.data.lights.new("Sun", "SUN"); sun.energy = st; sun.angle = math.radians(1.2 if time != "rain" else 8)
        if time == "golden": sun.color = (1.0, 0.72, 0.45)
        o = bpy.data.objects.new("Sun", sun); bpy.context.scene.collection.objects.link(o)
        o.rotation_euler = (math.radians(90 - el), 0, math.radians(az + 180))
    if time == "night":
        moon = bpy.data.lights.new("Moon", "SUN"); moon.energy = 0.35; moon.color = (0.62, 0.74, 1.0); moon.angle = math.radians(2)
        o = bpy.data.objects.new("Moon", moon); bpy.context.scene.collection.objects.link(o)
        o.rotation_euler = (math.radians(55), 0, math.radians(40))

def ground(kind, size):
    if kind == "none": return
    cols = {"road": ("#3A3D40", 0.85), "wet": ("#2C3034", 0.12), "paving": ("#A99F8C", 0.85),
            "grass": ("#3F7D3A", 0.95), "studio": ("#D9D1BF", 0.9), "sand": ("#D6CBB8", 0.9)}
    c, r = cols.get(kind, cols["studio"])
    bpy.ops.mesh.primitive_plane_add(size=size, location=(0, 0, -0.002))
    o = bpy.context.active_object; o.name = "Ground"
    o.data.materials.append(kl.mat("GroundMat_" + kind, c, rough=r))

def load(files):
    objs = []
    for f in files:
        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=f["path"])
        new = [o for o in bpy.data.objects if o not in before]
        roots = [o for o in new if o.parent is None]
        only = f.get("only")
        for r in roots:
            if only and r.name not in only:
                for ch in [r] + list(r.children_recursive): bpy.data.objects.remove(ch)
                continue
            x, y, z = f.get("at", (0, 0, 0))
            r.location = Vector(r.location) + Vector((x, -z, y))
            r.rotation_mode = "XYZ"; r.rotation_euler[2] += math.radians(f.get("ry", 0))
            if f.get("scale"): r.scale = [s * f["scale"] for s in r.scale]
            objs.append(r)
    return objs

def cam(c, centre=None):
    d = bpy.data.cameras.new("C"); d.lens = c.get("lens", 40); d.clip_end = 2000
    o = bpy.data.objects.new("Cam", d); bpy.context.scene.collection.objects.link(o)
    bpy.context.scene.camera = o
    o.location = Vector((c["pos"][0], -c["pos"][2], c["pos"][1]))
    t = c["look"]; target = Vector((t[0], -t[2], t[1]))
    o.rotation_euler = (target - o.location).to_track_quat("-Z", "Y").to_euler()
    return o, target

def bbox(objs):
    lo = Vector((1e9,) * 3); hi = Vector((-1e9,) * 3)
    for r in objs:
        for o in [r] + list(r.children_recursive):
            if o.type != "MESH": continue
            for c in o.bound_box:
                w = o.matrix_world @ Vector(c)
                g = Vector((w.x, w.z, -w.y))   # back to glTF space
                lo = Vector(map(min, lo, g)); hi = Vector(map(max, hi, g))
    return lo, hi

def setup(cfg):
    clear(); sc = bpy.context.scene
    sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"
    sc.cycles.samples = cfg.get("samples", 48); sc.cycles.use_denoising = True
    try: sc.cycles.denoiser = "OPENIMAGEDENOISE"
    except Exception: pass
    sc.render.resolution_x, sc.render.resolution_y = cfg.get("res", [1600, 900]); sc.render.resolution_percentage = 100
    sc.cycles.max_bounces = 5; sc.cycles.diffuse_bounces = 3; sc.cycles.glossy_bounces = 3
    sc.render.threads = 4
    try: sc.view_settings.view_transform = "AgX"
    except Exception: pass
    try: sc.view_settings.look = cfg.get("look", "AgX - Medium High Contrast")
    except Exception: pass
    sc.view_settings.exposure = cfg.get("exposure", -1.5 if cfg.get("time","day") in ("day","studio") else (-1.2 if cfg.get("time")=="golden" else 0.0))
    sc.render.image_settings.file_format = "PNG"
    sky(cfg.get("time", "day"))
    ground(cfg.get("ground", "studio"), cfg.get("ground_size", 1500))
    objs = load(cfg["files"])
    if 'anim_frame' in cfg: sc.frame_set(int(cfg['anim_frame']))
    for l in cfg.get("lights", []):  # [{pos, color, power, size}]
        ld = bpy.data.lights.new("L", "POINT"); ld.energy = l.get("power", 800); ld.color = kl.lin(l.get("color", "#FFD9A0"))[:3]
        ld.shadow_soft_size = l.get("size", 0.2)
        lo = bpy.data.objects.new("L", ld); sc.collection.objects.link(lo)
        lo.location = (l["pos"][0], -l["pos"][2], l["pos"][1])
    cfg['_objs'] = objs
    return sc

def auto_frame(cfg):
    lo, hi = bbox(cfg['_objs']); c = (lo + hi) / 2; rad = (hi - lo).length / 2
    fr = cfg['frame']; el = math.radians(fr.get('el', 18)); az = math.radians(fr.get('az', 35)); lens = fr.get('lens', 40)
    res = cfg.get('res', [1600, 900]); fov = 2 * math.atan(18 / lens) * min(1, res[0] / res[1] * 0.75 + 0.25)
    dist = rad / math.sin(fov / 2) * fr.get('fit', 0.95)
    cfg['cam'] = {'pos': (c.x + dist * math.sin(az) * math.cos(el), c.y + dist * math.sin(el) + fr.get('lift', 0), c.z + dist * math.cos(az) * math.cos(el)), 'look': (c.x, c.y + fr.get('lookup', 0), c.z), 'lens': lens}
    cfg['_c'] = c; cfg['_rad'] = rad; cfg['_dist'] = dist

def run(cfg):
    sc = setup(cfg)
    if 'frame' in cfg: auto_frame(cfg)
    if 'orbit' in cfg and cfg['orbit'].get('auto'):
        auto_frame({**cfg, 'frame': cfg['orbit']}) if False else None
        cfg['frame'] = cfg['orbit']; auto_frame(cfg); o = cfg['orbit']; o['centre'] = tuple(cfg['_c']); o['radius'] = cfg['_dist']; o['height'] = cfg['_c'].y + cfg['_dist'] * math.sin(math.radians(o.get('el', 15)))
        sc.cycles.samples = cfg.get('samples', 24)
    if "orbit" in cfg:
        o = cfg["orbit"]; n = o["frames"]; cx, cy, cz = o.get("centre", (0, 1, 0))
        os.makedirs(cfg["out"], exist_ok=True)
        rg = o.get('range', [0, n])
        for i in range(rg[0], rg[1]):
            a = math.radians(o.get("start", 30) + 360 * i / n)
            if i == rg[0]:
                camobj, _ = cam({"pos": (0, 0, 0), "look": (cx, cy, cz), "lens": o.get("lens", 45)})
            camobj.location = Vector((cx + math.sin(a) * o["radius"], -(cz + math.cos(a) * o["radius"]), o["height"]))
            camobj.rotation_euler = (Vector((cx, -cz, cy)) - camobj.location).to_track_quat("-Z", "Y").to_euler()
            sc.render.filepath = os.path.join(cfg["out"], f"f{i:03d}.png"); bpy.ops.render.render(write_still=True)
    else:
        cam(cfg["cam"]); os.makedirs(os.path.dirname(cfg["out"]), exist_ok=True)
        sc.render.filepath = cfg["out"]; bpy.ops.render.render(write_still=True)
    print("RENDERED", cfg["out"])

if __name__ == "__main__":
    cfgs = json.load(open(sys.argv[1])); cfgs = cfgs if isinstance(cfgs, list) else [cfgs]
    for c in cfgs: run(c)
