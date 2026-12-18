"""Night/interior details for the cute shophouses: neon signs in Jawi, Chinese, Tamil and Latin,
lit shop interiors, lit upper windows. Run: python3 signs.py OUT_DIR. Anim laundry lives in laundry.py."""
import sys, os, math; sys.path.insert(0, os.path.dirname(__file__))
import bpy, bmesh, kl; from kl import *
from cute import P
from anim import blender_loc
from PIL import Image, ImageDraw, ImageFont, ImageFilter

FONT = dict(latin="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", zh="/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc",
            ar="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", ta="/usr/share/fonts/truetype/freefont/FreeSans.ttf")
TMP = "/tmp/signtex"; os.makedirs(TMP, exist_ok=True)

def sign_image(name, lines, colour, size, border=True):
    """lines: [(text, script, size_frac)] stacked top to bottom. Returns png path. Neon text on dark panel with glow."""
    w, h = size; im = Image.new("RGB", (w, h), (14, 20, 28)); glow = Image.new("RGB", (w, h), (0, 0, 0)); d = ImageDraw.Draw(im); gd = ImageDraw.Draw(glow)
    col = tuple(int(colour[i:i + 2], 16) for i in (1, 3, 5)); soft = tuple(int(c * 0.35) for c in col)
    if border:
        for dd, wd in ((glow, 14), (im, 6)):
            ImageDraw.Draw(dd).rounded_rectangle((10, 10, w - 10, h - 10), 28, outline=col, width=wd)
    total = sum(f for _, _, f in lines); y = h * (0.1 if (len(lines) == 1 or w >= h) else 0.3)
    for text, script, frac in lines:
        fs = int(h * 0.8 * frac / total)
        if script == "zh" and w < h: fs = int(min(w * 0.62, h * 0.8 / len(text)))
        font = ImageFont.truetype(FONT[script], fs)
        kw0 = dict(direction="rtl", language="ar") if script == "ar" else {}
        for _ in range(12):
            bb = d.textbbox((0, 0), text, font=font, **kw0); tw = bb[2] - bb[0]
            if tw <= w * 0.78 or fs < 14 or (script == "zh" and w < h): break
            fs = int(fs * 0.88); font = ImageFont.truetype(FONT[script], fs)
        if script == "zh" and w < h:   # stack Chinese characters vertically
            ch = fs * 1.05
            for i, c in enumerate(text):
                x = (w - d.textlength(c, font=font)) / 2; yy = y + i * ch
                gd.text((x, yy), c, font=font, fill=col); d.text((x, yy), c, font=font, fill=(255, 255, 255))
            y += ch * len(text)
        else:
            kw = dict(direction="rtl", language="ar") if script == "ar" else {}
            bb = d.textbbox((0, 0), text, font=font, **kw); x = (w - (bb[2] - bb[0])) / 2 - bb[0]
            gd.text((x, y), text, font=font, fill=col, **kw); d.text((x, y), text, font=font, fill=(255, 250, 240), **kw)
            y += fs * 1.25
    glow = glow.filter(ImageFilter.GaussianBlur(10)); im = Image.blend(im, Image.eval(Image.merge("RGB", [Image.eval(c, lambda v: v) for c in im.split()]), lambda v: v), 1.0)
    from PIL import ImageChops; im = ImageChops.add(im, glow)
    path = f"{TMP}/{name}.png"; im.save(path); return path

def neon_mat(name, path):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    t = nt.nodes.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(path); t.image.pack()
    nt.links.new(t.outputs["Color"], b.inputs["Base Color"]); nt.links.new(t.outputs["Color"], b.inputs["Emission Color"])
    b.inputs["Emission Strength"].default_value = 1.6; b.inputs["Roughness"].default_value = 0.5
    return m

def quad(name, material, w, h, y0, z=0.0):
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    vs = [bm.verts.new(blender_loc(x, y, z)) for x, y in ((-w / 2, y0), (w / 2, y0), (w / 2, y0 + h), (-w / 2, y0 + h))]
    f = bm.faces.new(vs); uv = bm.loops.layers.uv.new("UV")
    for l, (u, v) in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): l[uv].uv = (u, v)
    bm.normal_update(); bm.to_mesh(me); bm.free(); me.materials.append(material)
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o

def sign(name, lines, colour, vertical=True):
    root = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(root)
    p = P(); a = Asset(name + "_Frame")
    w, h = (0.8, 2.3) if vertical else (3.0, 0.8)
    px = (256, 736) if vertical else (960, 256)
    m = neon_mat(name + "_Neon", sign_image(name, lines, colour, px))
    front = quad(name + "_Front", m, w, h, 0.0, 0.07); front.parent = root
    back = quad(name + "_Back", m, w, h, 0.0, -0.07); back.rotation_euler = (0, 0, math.pi); back.location = blender_loc(0, 0, 0); back.parent = root
    back.rotation_euler = (0, 0, math.pi)
    a.rbox(p["dark"], 0, 0, 0, w + 0.06, h + 0.06, 0.12, 0.03)
    if vertical: a.rbox(p["dark"], 0, h * 0.5, -0.35, 0.08, 0.08, 0.7, 0.02); a.rbox(p["dark"], 0, h * 0.5 - 0.1, -0.35, 0.05, 0.05, 0.6, 0.01)
    else:
        for sx in (-1, 1): a.rbox(p["dark"], sx * (w / 2 - 0.2), -0.25, -0.05, 0.06, 0.3, 0.12, 0.02)
    a.finish().parent = root
    return root

def interior(name, kind):
    a = Asset(name); p = P(); W, H, D = 3.0, 3.0, 2.4
    warm = mat("Cute_WarmWall", "#FFE2A8", 0.9, emit="#FFC870", es=0.9); bulb = p["lamp"]
    a.rbox(mat("Cute_ShopFloor", "#C9A36B", 0.85), 0, 0, -D / 2, W, 0.1, D, 0.02); a.rbox(warm, 0, 0.1, -D + 0.05, W, H - 0.1, 0.1, 0.02)
    for sx in (-1, 1): a.rbox(mat("Cute_ShopSide", "#E8C98F", 0.9), sx * (W / 2 - 0.05), 0.1, -D / 2, 0.1, H - 0.1, D, 0.02)
    a.rbox(mat("Cute_ShopCeil", "#F2DDB0", 0.9), 0, H - 0.1, -D / 2, W, 0.1, D, 0.02)
    for x in (-0.9, 0.9): a.cyl(p["dark"], x, H - 0.5, -0.9, 0.02, 0.4, seg=5); a.sph(bulb, x, H - 0.55, -0.9, 0.16, seg=8)
    if kind == "kopitiam":
        for x, z in ((-0.8, -1.2), (0.7, -1.2), (-0.8, -0.4), (0.7, -0.4)):
            a.cyl(p["white"], x, 0.1, z, 0.4, 0.7, seg=12); a.rbox(mat("Cute_Marble", "#E6E2DA", 0.5), x, 0.78, z, 0.7, 0.05, 0.7, 0.02)
            for sx, sz in ((-0.5, 0), (0.5, 0), (0, -0.5), (0, 0.5)): a.cyl(p["red"], x + sx, 0.1, z + sz, 0.16, 0.42, seg=8)
        a.rbox(p["bark"], 0, 0.1, -D + 0.45, 2.6, 0.95, 0.5, 0.04); a.cyl(p["hub"], -0.8, 1.05, -D + 0.45, 0.2, 0.5, seg=10, c=False); a.rbox(p["red"], 0.6, 1.05, -D + 0.45, 0.5, 0.3, 0.3, 0.05)
    elif kind == "sundry":
        for lvl in range(4):
            for i in range(7):
                a.rbox((p["red"], p["gold"], p["green"], p["blue"], p["white"])[(i + lvl) % 5], -1.2 + i * 0.4, 0.7 + lvl * 0.5, -D + 0.3, 0.28, 0.32, 0.22, 0.04)
            a.rbox(p["bark"], 0, 0.54 + lvl * 0.5, -D + 0.3, 2.9, 0.04, 0.4, 0.01)
        a.rbox(p["bark"], 0, 0.1, -0.4, 2.2, 0.9, 0.5, 0.04); a.rbox(p["yel"], 0.5, 1.0, -0.4, 0.5, 0.2, 0.3, 0.05)
    else:   # tailor: clothes rack and mannequins
        for x in (-0.8, 0.8):
            a.cyl(p["dark"], x, 0.1, -1.4, 0.05, 1.4, seg=6); a.rbox(p["gold"] if x < 0 else p["blue"], x, 0.7, -1.4, 0.5, 0.7, 0.2, 0.08); a.sph(p["skin"], x, 1.55, -1.4, 0.13, seg=8)
        a.cyl(p["dark"], 0, 1.95, -1.4, 0.03, 0.01, seg=3); a.rbox(p["dark"], 0, 1.9, -1.4, 2.4, 0.04, 0.04, 0.01)
        for i, c in enumerate((p["red"], p["green"], p["blue"], p["gold"], p["white"])): a.rbox(c, -0.9 + i * 0.45, 1.35, -1.4, 0.34, 0.55, 0.06, 0.03)
        a.rbox(p["bark"], 0, 0.1, -D + 0.4, 2.4, 0.8, 0.6, 0.04)
    return a.finish()

def upper_window(name, curtain, lit=True, plant=True):
    a = Asset(name); p = P(); sh = mat("Cute_Louvre", "#2F9467", 0.7)
    glow = mat("Cute_UpperGlow", "#FFD98C", 0.4, emit="#FFC25A", es=1.6)
    a.rbox(p["cream"], 0, 0, 0, 1.6, 2.2, 0.16, 0.05); a.rbox(glow if lit else p["glass"], 0, 0.15, 0.06, 1.3, 1.9, 0.06, 0.03)
    a.rbox(mat("Cute_Curtain_" + name, curtain, 0.8), -0.38, 0.15, 0.1, 0.5, 1.9, 0.05, 0.03); a.rbox(mat("Cute_Curtain_" + name, curtain, 0.8), 0.38, 0.15, 0.1, 0.5, 1.9, 0.05, 0.03)
    for sx in (-1, 1):
        a.rbox(sh, sx * 0.8, 0.0, 0.06, 0.18, 2.2, 0.16, 0.02)   # open shutters
    a.rbox(p["dark"], 0, 1.05, 0.06, 1.5, 0.06, 0.06, 0.02); a.rbox(p["cream"], 0, -0.1, 0.18, 1.9, 0.18, 0.3, 0.04)   # sill
    if plant: a.rbox(mat("Cute_Pot", "#D9674A", 0.8), -0.5, 0.05, 0.3, 0.26, 0.22, 0.22, 0.05); a.sph(p["leaf"], -0.5, 0.35, 0.3, 0.28, seg=7)
    return a.finish()

BUILD = []
def add(n, f): BUILD.append((n, f))
add("Cute_Sign_Jawi", lambda: sign("Cute_Sign_Jawi", [("كدي كوڤي", "ar", 0.5), ("KEDAI KOPI", "latin", 0.22)], "#2A8CFF"))
add("Cute_Sign_Chinese", lambda: sign("Cute_Sign_Chinese", [("茶餐室", "zh", 0.9)], "#FF4B55"))
add("Cute_Sign_Tamil", lambda: sign("Cute_Sign_Tamil", [("உணவகம்", "ta", 0.45), ("RESTORAN", "latin", 0.2)], "#2CE08F"))
add("Cute_Sign_Mamak", lambda: sign("Cute_Sign_Mamak", [("ماماق", "ar", 0.55), ("MAMAK", "latin", 0.3)], "#FFB259"))
add("Cute_Sign_Sundry", lambda: sign("Cute_Sign_Sundry", [("杂货店", "zh", 0.9)], "#FFB259"))
add("Cute_Fascia_NasiLemak", lambda: sign("Cute_Fascia_NasiLemak", [("نسي لمق  NASI LEMAK", "latin", 1.0)], "#FFB259", False))
add("Cute_Fascia_Biriyani", lambda: sign("Cute_Fascia_Biriyani", [("பிரியாணி  BIRIYANI", "ta", 1.0)], "#2CE08F", False))
add("Cute_Fascia_Restoran", lambda: sign("Cute_Fascia_Restoran", [("ريستوران  RESTORAN", "latin", 1.0)], "#2A8CFF", False))
add("Cute_Interior_Kopitiam", lambda: interior("Cute_Interior_Kopitiam", "kopitiam"))
add("Cute_Interior_Sundry", lambda: interior("Cute_Interior_Sundry", "sundry"))
add("Cute_Interior_Tailor", lambda: interior("Cute_Interior_Tailor", "tailor"))
add("Cute_Upper_Window_A", lambda: upper_window("Cute_Upper_Window_A", "#E8333F"))
add("Cute_Upper_Window_B", lambda: upper_window("Cute_Upper_Window_B", "#1F66D1", plant=False))
add("Cute_Upper_Window_Dark", lambda: upper_window("Cute_Upper_Window_Dark", "#F7F4EE", lit=False))

if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); kl.reset(); roots = []
    for i, (n, f) in enumerate(BUILD):
        r = f(); r.location = blender_loc(i * 3.6, 0, 0); roots.append(r)
    for o in bpy.context.scene.objects: o.select_set(False)
    for r in roots:
        r.select_set(True)
        for c in r.children_recursive: c.select_set(True)
    dst = os.path.join(out, "cute_shop_details.glb")
    bpy.ops.export_scene.gltf(filepath=dst, export_format="GLB", use_selection=True, export_yup=True, export_apply=True, export_cameras=False, export_lights=False)
    print(f"OK shop_details: {os.path.getsize(dst)/1024:.0f} KB")
