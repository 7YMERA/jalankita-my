"""Animated character variety: school kids, baju kurung, office workers, tudung mum with pram,
wheelchair user, elderly uncle with cane. One GLB, 8 roots, 24 frame loop at 24 fps, walking toward +Z."""
import sys, os, math; sys.path.insert(0, os.path.dirname(__file__))
import bpy, kl; from kl import *
from cute import P
from anim import blender_loc, part, key, group
N = 24
MODE = 'walk'   # walk | idle | umbrella | fidget
STEP = 3

def head(torso, p, o, y=0.9):
    sk = p[o.get("skin", "skin")]
    torso.sph(sk, 0, y, 0, 0.3, 0.3, 0.28, seg=10)
    hw = o.get("head", "hair")
    if hw == "hair": torso.sph(p["hair"], 0, y + 0.1, -0.03, 0.32, 0.28, 0.3, seg=10)
    elif hw == "tudung":
        torso.sph(mat("Cute_Tudung_" + o["tag"], o["tudung"], 0.7), 0, y + 0.05, -0.02, 0.36, 0.34, 0.34, seg=10)
        torso.sph(sk, 0, y, 0.2, 0.2, 0.2, 0.08, seg=8)                                  # face opening
    elif hw == "songkok": torso.sph(p["hair"], 0, y + 0.1, -0.03, 0.32, 0.26, 0.3, seg=10); torso.rbox(p["dark"], 0, y + 0.22, 0, 0.3, 0.16, 0.28, 0.05)
    elif hw == "grey": torso.sph(mat("Cute_Grey", "#D8D8D4", 0.8), 0, y + 0.1, -0.03, 0.32, 0.26, 0.3, seg=10); torso.rbox(p["white"], 0, y + 0.2, 0.0, 0.3, 0.1, 0.3, 0.04)  # thin white hair + kopiah

def figure(name, o):
    g = group(name); p = P(); sc = o.get("scale", 1.0)
    sh = mat("Cute_Top_" + o["tag"], o["top"], 0.7); pt = mat("Cute_Bot_" + o["tag"], o["bottom"], 0.75)
    lean = o.get("lean", 0.0); amp = o.get("amp", 1.0)
    torso = Asset(name + "_Torso")
    torso.rbox(sh, 0, 0.0, 0, 0.46, o.get("torso_h", 0.62), 0.28, 0.12)
    if o.get("tie"): torso.rbox(mat("Cute_Tie", o["tie"], 0.7), 0, 0.1, 0.15, 0.08, 0.45, 0.03, 0.02)
    if o.get("lanyard"): torso.rbox(p["gold"], 0, 0.15, 0.15, 0.1, 0.3, 0.03, 0.01)
    if o.get("scarf"): torso.rbox(mat("Cute_Scarf", o["scarf"], 0.7), 0, 0.5, 0.1, 0.4, 0.1, 0.32, 0.04)
    if o.get("bag"): torso.rbox(mat("Cute_Bag", o["bag"], 0.7), 0, 0.05, -0.24, 0.36, 0.45, 0.16, 0.06)
    head(torso, p, o)
    tr = part(torso, g, (0, 0.7, 0)); tr.rotation_euler = (math.radians(lean), 0, 0)
    hips = Asset(name + "_Hips"); hips.rbox(pt, 0, 0, 0, 0.4, 0.2, 0.26, 0.08)
    if o.get("skirt"):  # baju kurung: long tunic + kain skirt over the legs
        hips.rbox(sh, 0, -0.32, 0, 0.54, 0.62, 0.36, 0.14); hips.rbox(pt, 0, -0.62, 0, 0.5, 0.2, 0.34, 0.1)
    part(hips, g, (0, 0.62, 0))
    for sx, ph in ((-1, 0.0), (1, math.pi)):
        leg = Asset(f"{name}_Leg{sx}"); leg.rbox(pt, 0, -0.55, 0, 0.16, 0.6, 0.18, 0.05); leg.rbox(p["dark"], 0, -0.66, 0.05, 0.18, 0.12, 0.28, 0.05)
        lg = part(leg, g, (sx * 0.12, 0.62, 0))
        arm = Asset(f"{name}_Arm{sx}"); arm.rbox(sh, 0, -0.42, 0, 0.12, 0.5, 0.12, 0.04); arm.sph(p[o.get("skin", "skin")], 0, -0.7, 0, 0.1, 0.1, 0.1, seg=6)
        am = part(arm, g, (sx * 0.31, 0.0, 0)); am.location = blender_loc(sx * 0.31, 1.25, 0)
        hold = o.get("hold_arm") == sx
        for f in range(0, N + 1, STEP):
            a = 2 * math.pi * f / N
            if MODE == "walk": lr = 35 * amp * math.sin(a + ph); ar = -70 if hold else -30 * amp * math.sin(a + ph)
            elif MODE == "idle": lr = 2 * math.sin(a + ph); ar = -70 if hold else -4 * math.sin(a + ph)
            elif MODE == "jog": lr = 55 * amp * 0.7 * math.sin(a + ph); ar = -95 + 38 * math.sin(a + ph + math.pi)
            elif MODE == "umbrella": lr = 9 * max(0, math.sin(2 * a)) if sx == 1 else 0; ar = -85 if sx == 1 else -3 * math.sin(a)
            else: lr = 18 * math.sin(2 * a + ph); ar = -70 if hold else -50 * math.sin(2 * a + ph)
            key(lg, f + 1, rot=(math.radians(lr), 0, 0)); key(am, f + 1, rot=(math.radians(ar), 0, 0))
    yaw = {"walk": 0, "idle": 5, "umbrella": 3, "fidget": 12, "jog": 3}[MODE]
    for f in range(0, N + 1, STEP):
        a = 2 * math.pi * f / N
        if MODE == "walk": y = 0.7 + 0.03 * abs(math.sin(a * 2))
        elif MODE == "fidget": y = 0.7 + 0.09 * abs(math.sin(a))
        elif MODE == "jog": y = 0.7 + 0.07 * abs(math.sin(a))
        else: y = 0.7 + 0.012 * math.sin(a)
        key(tr, f + 1, loc=blender_loc(0, y, 0), rot=(math.radians(lean), 0, math.radians(yaw) * math.sin(a * (2 if MODE == "fidget" else 1))))
    if MODE == "umbrella":
        u = Asset(name + "_Umbrella"); uc = mat("Cute_Umbrella_" + o["tag"], o.get("umb", ("#E8333F", "#1F66D1", "#F2C230", "#2CA66B")[len(o["tag"]) % 4]), 0.6)
        u.cyl(p["dark"], 0, 0, 0, 0.025, 1.25, seg=6); u.cyl(uc, 0, 1.0, 0, 0.8, 0.32, r2=0.04, seg=10); u.sph(p["dark"], 0, 1.34, 0, 0.05, seg=6)
        um = part(u, g, (0.42, 0.95, 0.38))
        for f in range(0, N + 1, STEP):
            a = 2 * math.pi * f / N; key(um, f + 1, rot=(0, 0, math.radians(3) * math.sin(a)))
    g.scale = (sc, sc, sc)
    if o.get("cane"):
        c = Asset(name + "_Cane"); c.cyl(p["bark"], 0, -0.9, 0, 0.04, 0.95, seg=6); c.rbox(p["bark"], 0, 0.04, 0.05, 0.05, 0.05, 0.2, 0.02)
        cm = part(c, g, (0.4, 1.0, 0.25))
        for f in range(0, N + 1, STEP): key(cm, f + 1, rot=(math.radians(15 if MODE == 'walk' else 0) * math.sin(2 * math.pi * f / N + math.pi), 0, 0))
    return g

def pram_mum():
    o = dict(tag="Mum", top="#E8A24A", bottom="#2B3037", head="tudung", tudung="#13935F", skirt=True, lean=4, amp=0.7, hold_arm=1)
    g = figure("Cute_Mum_Pram", o); p = P()
    pr = Asset("Cute_Pram"); pr.rbox(mat("Cute_Pram", "#1F66D1", 0.6), 0, 0.5, 0, 0.6, 0.3, 0.9, 0.12)
    pr.rbox(p["white"], 0, 0.7, -0.1, 0.52, 0.25, 0.5, 0.12); pr.sph(p["skin"], 0, 0.88, 0.1, 0.18, 0.18, 0.16, seg=8)
    pr.rbox(mat("Cute_PramHood", "#FFB259", 0.6), 0, 0.95, -0.28, 0.56, 0.3, 0.3, 0.12)
    pr.rbox(p["dark"], 0, 1.1, -0.55, 0.5, 0.05, 0.05, 0.02)                           # handle
    r = pr.finish(); r.parent = g; r.location = blender_loc(0, 0, 0.95)
    for z in (0.3, -0.3):
        for sx in (-1, 1):
            w = Asset(f"Cute_PramWheel_{sx}_{z}"); w.cyl(p["tyre"], 0, 0, 0, 0.16, 0.06, seg=10, rz=90, c=True)
            wm = part(w, g, (sx * 0.34, 0.16, 0.95 + z))
            for f in range(0, N + 1, STEP * 2): key(wm, f + 1, rot=(math.radians(-360 if MODE == 'walk' else 0) * f / N, 0, 0))
    return g

def wheelchair():
    o = dict(tag="Wheel", top="#1F66D1", bottom="#2B3037", head="hair", skin="skin2", amp=0.0)
    g = group("Cute_Wheelchair"); p = P()
    ch = Asset("Cute_WheelchairBody"); sh = mat("Cute_Top_Wheel", "#E8333F", 0.7); pt = mat("Cute_Bot_Wheel", "#2B3037", 0.75)
    ch.rbox(p["dark"], 0, 0.5, 0, 0.5, 0.08, 0.5, 0.03); ch.rbox(p["dark"], 0, 0.5, -0.24, 0.5, 0.7, 0.06, 0.03)
    ch.rbox(sh, 0, 0.58, -0.05, 0.46, 0.6, 0.28, 0.12); ch.sph(p["skin2"], 0, 1.5, -0.05, 0.3, 0.3, 0.28, seg=10)
    ch.sph(p["hair"], 0, 1.6, -0.08, 0.32, 0.28, 0.3, seg=10)
    ch.rbox(pt, 0, 0.55, 0.2, 0.4, 0.14, 0.5, 0.06); ch.rbox(pt, 0, 0.2, 0.5, 0.36, 0.45, 0.16, 0.05)
    for sx in (-1, 1): ch.rbox(p["dark"], sx * 0.2, 0.08, 0.62, 0.16, 0.08, 0.26, 0.03)
    r = ch.finish(); r.parent = g
    for sx in (-1, 1):
        w = Asset(f"Cute_WCWheel{sx}"); w.cyl(p["tyre"], 0, 0, 0, 0.36, 0.06, seg=14, rz=90, c=True); w.cyl(p["hub"], 0, 0, 0, 0.3, 0.07, seg=14, rz=90, c=True)
        w.rbox(p["tyre"], 0, 0, 0, 0.07, 0.62, 0.05, 0.01); w.rbox(p["tyre"], 0, 0, 0, 0.07, 0.05, 0.62, 0.01)
        wm = part(w, g, (sx * 0.34, 0.36, -0.1))
        for f in range(0, N + 1, STEP * 2): key(wm, f + 1, rot=(math.radians(-360 if MODE == 'walk' else 0) * f / N, 0, 0))
        fw = Asset(f"Cute_WCCaster{sx}"); fw.cyl(p["tyre"], 0, 0, 0, 0.12, 0.05, seg=8, rz=90, c=True)
        fm = part(fw, g, (sx * 0.2, 0.12, 0.45))
        for f in range(0, N + 1, STEP * 2): key(fm, f + 1, rot=(math.radians(-720 if MODE == 'walk' else 0) * f / N, 0, 0))
        arm = Asset(f"Cute_WCArm{sx}"); arm.rbox(sh, 0, -0.35, 0, 0.12, 0.45, 0.12, 0.04); arm.sph(p["skin2"], 0, -0.6, 0, 0.1, 0.1, 0.1, seg=6)
        am = part(arm, g, (sx * 0.3, 0.0, 0)); am.location = blender_loc(sx * 0.31, 1.05, -0.05)
        for f in range(0, N + 1, STEP): key(am, f + 1, rot=(math.radians(-25 + (50 if MODE == 'walk' else 3) * math.sin(2 * math.pi * f / N * 2)), 0, 0))
    bd = r
    for f in range(0, N + 1, STEP):
        a = 2 * math.pi * f / N * 2 * (1 if MODE == 'walk' else 0.5)
        key(bd, f + 1, loc=blender_loc(0, 0.02 * abs(math.sin(a)), 0), rot=(math.radians(-3 * math.sin(a)), 0, 0))
    return g

CAST = [
 lambda: figure("Cute_School_Boy", dict(tag="SchB", top="#F7F4EE", bottom="#1F4FA0", head="hair", bag="#E8333F", scale=0.62, tie="#E8333F")),
 lambda: figure("Cute_School_Girl", dict(tag="SchG", top="#F7F4EE", bottom="#1F4FA0", head="tudung", tudung="#F7F4EE", bag="#FFB259", scale=0.62, skirt=False)),
 lambda: figure("Cute_Kurung_Girl", dict(tag="Kur", top="#3FA7C4", bottom="#F2C230", head="tudung", tudung="#3FA7C4", skirt=True)),
 lambda: figure("Cute_Office_Man", dict(tag="OffM", top="#EAF1F7", bottom="#2B3037", head="hair", tie="#1F66D1", lanyard=True, bag="#2B3037", skin="skin2")),
 lambda: figure("Cute_Office_Woman", dict(tag="OffW", top="#F2C230", bottom="#2B3037", head="hair", lanyard=True, bag="#8E5B3A", skirt=False)),
 lambda: figure("Cute_Uncle_Cane", dict(tag="Unc", top="#F7F4EE", bottom="#6B7B8C", head="grey", cane=True, lean=12, amp=0.45, hold_arm=1, torso_h=0.58, scale=0.95)),
 pram_mum, wheelchair]

if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    mode = sys.argv[2] if len(sys.argv) > 2 else "walk"
    MODE = mode; N = 24 if mode == "walk" else 48; STEP = N // 8
    kl.reset(); bpy.context.scene.render.fps = 24; roots = []
    for i, f in enumerate(CAST):
        r = f(); roots.append(r); r.location = blender_loc(i * 1.8, 0, 0)
    bpy.context.scene.frame_start = 1; bpy.context.scene.frame_end = N + 1
    for o in bpy.context.scene.objects: o.select_set(False)
    for r in roots:
        r.select_set(True)
        for c in r.children_recursive: c.select_set(True)
    dst = os.path.join(out, "cute_anim_people.glb" if mode == "walk" else f"cute_anim_people_{mode}.glb")
    bpy.ops.export_scene.gltf(filepath=dst, export_format="GLB", use_selection=True, export_yup=True, export_apply=True, export_animations=True, export_animation_mode="SCENE", export_frame_range=True, export_cameras=False, export_lights=False)
    print(f"OK people {mode}: {os.path.getsize(dst)/1024:.0f} KB")
