"""Shared helpers for the KL asset library.

All coordinates are glTF-space: +Y up, front of an asset faces +Z, base sits on y=0.
Geometry is collected per material into one bmesh each, so every asset exports
as a handful of draw calls. Palette follows docs/HANDOFF.md (no purple/magenta).
"""
import bpy, bmesh, math, os
from mathutils import Matrix, Vector

# ---- palette -------------------------------------------------------------
COBALT, RED, EMERALD, SAND, GOLD = "#0047AB", "#D92332", "#0E7C59", "#D6CBB8", "#FFB259"
CREAM, OCHRE, TEAL, SAGE = "#EFE6D2", "#D9A441", "#2E8B8B", "#9DB59A"
WHITE, GREY, DARK, STEEL = "#F3F1EC", "#8E9296", "#23272B", "#B9BEC3"
ASPHALT, CONC, TERRA, WOOD, WOOD_D = "#3A3D40", "#A8A59E", "#B8552F", "#9A6B3E", "#5B3E26"
LEAF_D, LEAF_M, LEAF_B = "#0B5A3F", "#14804F", "#4FA84A"

def lin(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c] + [1.0]

_mats = {}
TEXDIR = "/tmp/kl_tex"
def _tex(kind, hexcol):
    import random
    from PIL import Image
    os.makedirs(TEXDIR, exist_ok=True)
    p = f"{TEXDIR}/{kind}_{hexcol.lstrip('#')}.png"
    if os.path.exists(p): return p
    n = 128; r = random.Random(hash(kind) & 0xffff); base = [int(hexcol.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)]
    im = Image.new("RGB", (n, n)); px = im.load()
    for y in range(n):
        for x in range(n):
            v = 1.0 + r.uniform(-0.06, 0.06)
            if kind == "tile":
                if x % 64 < 3 or y % 64 < 3: v *= 0.72
                v *= 1.0 + 0.05 * ((x // 64 + y // 64) % 2)
            elif kind == "stucco" and y % 32 < 1: v *= 0.94
            elif kind == "asphalt": v *= 1.0 + r.uniform(-0.08, 0.08)
            px[x, y] = tuple(max(0, min(255, int(c * v))) for c in base)
    im.save(p); return p

def mat(name, hexcol, rough=0.7, metal=0.0, emit=None, es=1.0, alpha=None, double=False, tex=None):
    key = (name, hexcol, emit)
    if key in _mats and _mats[key].name in bpy.data.materials:
        return _mats[key]
    if any(k[0] == name for k in _mats):  # same name, different colour: keep names unique for glTF
        name = f"{name}_{hexcol.lstrip('#')}"
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = lin(hexcol)
    if tex:
        nt = m.node_tree; im = nt.nodes.new("ShaderNodeTexImage"); im.image = bpy.data.images.load(_tex(tex, hexcol)); im.image.pack()
        nt.links.new(im.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = lin(emit)
        b.inputs["Emission Strength"].default_value = es
    if alpha is not None:
        b.inputs["Alpha"].default_value = alpha
        m.blend_method = "BLEND" if hasattr(m, "blend_method") else None
    m.use_backface_culling = not double
    _mats[key] = m
    return m

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _mats.clear()

def _T(x, y, z): return Matrix.Translation((x, y, z))
def _R(ry=0, rx=0, rz=0):
    return (Matrix.Rotation(math.radians(ry), 4, "Y") @ Matrix.Rotation(math.radians(rx), 4, "X")
            @ Matrix.Rotation(math.radians(rz), 4, "Z"))
def _S(sx, sy, sz):
    m = Matrix.Identity(4); m[0][0], m[1][1], m[2][2] = sx, sy, sz; return m

# glTF (Y up, +Z front) -> Blender (Z up, -Y front)
_TO_BLENDER = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))

class Asset:
    def __init__(self, name, at=(0, 0, 0), ry=0):
        self.name, self.at, self.ry = name, at, ry
        self.bms, self.mats = {}, {}
        self.base = _T(*at) @ _R(ry)      # whole-asset placement (for packs)
        self.stack = []

    # -- internals
    def _bm(self, m):
        if m.name not in self.bms:
            self.bms[m.name] = bmesh.new(); self.mats[m.name] = m
        return self.bms[m.name]

    def push(self, x=0, y=0, z=0, ry=0):
        self.stack.append(self.base); self.base = self.base @ _T(x, y, z) @ _R(ry)
    def pop(self): self.base = self.stack.pop()

    def _put(self, m, bm, geom, M, smooth):
        verts = [v for v in geom if isinstance(v, bmesh.types.BMVert)]
        bmesh.ops.transform(bm, matrix=self.base @ M, verts=verts)
        for f in [g for g in geom if isinstance(g, bmesh.types.BMFace)]:
            f.smooth = smooth

    # -- primitives (y = bottom unless c=True)
    def box(self, m, x, y, z, w, h, d, ry=0, rx=0, rz=0, c=False):
        bm = self._bm(m)
        g = bmesh.ops.create_cube(bm, size=1.0)["verts"]
        faces = list({f for v in g for f in v.link_faces})
        self._put(m, bm, g + faces, _boxM(x, y, z, w, h, d, ry, rx, rz, c), False)

    def rbox(self, m, x, y, z, w, h, d, bev=0.12, ry=0, rx=0, rz=0, c=False, seg=2):
        """Chunky bevelled box (the 'cute' look)."""
        bm = self._bm(m)
        g = bmesh.ops.create_cube(bm, size=1.0)["verts"]
        edges = list({e for v in g for e in v.link_edges}); faces = list({f for v in g for f in v.link_faces})
        bmesh.ops.transform(bm, matrix=self.base @ _boxM(x, y, z, w, h, d, ry, rx, rz, c), verts=g)
        bmesh.ops.bevel(bm, geom=edges, offset=min(bev, w * 0.45, h * 0.45, d * 0.45), segments=seg, affine="EDGES" if False else "RADIUS") if False else bmesh.ops.bevel(bm, geom=edges, offset=min(bev, w * 0.45, h * 0.45, d * 0.45), segments=seg, profile=0.6)
        for f in bm.faces: f.smooth = True if seg > 1 and False else f.smooth

    def cyl(self, m, x, y, z, r, h, r2=None, seg=16, ry=0, rx=0, rz=0, c=False, smooth=True, cap=True):
        bm = self._bm(m)
        g = bmesh.ops.create_cone(bm, cap_ends=cap, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h)["verts"]
        faces = list({f for v in g for f in v.link_faces})
        # cone is centred on origin along Z; rotate to Y
        M = _T(x, y if c else y, z) @ _R(ry, rx, rz) @ (_T(0, 0, 0) if c else _T(0, h / 2, 0)) @ Matrix.Rotation(math.radians(-90), 4, "X")
        self._put(m, bm, g + faces, M, smooth)

    def sph(self, m, x, y, z, rx_, ry_=None, rz_=None, seg=12, smooth=True, ry=0):
        bm = self._bm(m)
        g = bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=max(4, seg // 2), radius=1.0)["verts"]
        faces = list({f for v in g for f in v.link_faces})
        ry_ = rx_ if ry_ is None else ry_; rz_ = rx_ if rz_ is None else rz_
        M = _T(x, y, z) @ _R(ry) @ _S(rx_, ry_, rz_) @ Matrix.Rotation(math.radians(-90), 4, "X")
        self._put(m, bm, g + faces, M, smooth)

    def prism(self, m, pts, y0, h, ry=0):
        """Extrude a closed polygon given as (x, z) points, y0..y0+h."""
        bm = self._bm(m)
        lo = [bm.verts.new((px, y0, pz)) for px, pz in pts]
        hi = [bm.verts.new((px, y0 + h, pz)) for px, pz in pts]
        fs = [bm.faces.new(lo[::-1]), bm.faces.new(hi)]
        n = len(pts)
        for i in range(n):
            j = (i + 1) % n
            fs.append(bm.faces.new((lo[i], lo[j], hi[j], hi[i])))
        bmesh.ops.recalc_face_normals(bm, faces=fs)
        self._put(m, bm, lo + hi + fs, _R(ry), False)

    def side(self, m, pts_zy, x0, x1):
        """Extrude a closed (z, y) side profile along X from x0 to x1 (vehicle bodies, roofs)."""
        bm = self._bm(m)
        a = [bm.verts.new((x0, y, z)) for z, y in pts_zy]
        b = [bm.verts.new((x1, y, z)) for z, y in pts_zy]
        n = len(a); fs = [bm.faces.new(a), bm.faces.new(b[::-1])]
        for i in range(n):
            j = (i + 1) % n
            fs.append(bm.faces.new((a[i], a[j], b[j], b[i])))
        bmesh.ops.recalc_face_normals(bm, faces=fs)
        self._put(m, bm, a + b + fs, Matrix.Identity(4), False)

    def poly(self, m, pts3, double=False):
        """Single flat polygon from glTF-space points (wound counter-clockwise seen from the front)."""
        bm = self._bm(m)
        vs = [bm.verts.new(p) for p in pts3]
        f = bm.faces.new(vs)
        self._put(m, bm, vs + [f], Matrix.Identity(4), False)

    def tube(self, m, pts, r, seg=8, rtop=None):
        """Chain of cylinders along a polyline of 3-D points (pipes, rails, branches)."""
        for a, b in zip(pts[:-1], pts[1:]):
            self.link(m, a, b, r, seg)

    def link(self, m, a, b, r, seg=8, r2=None):
        a, b = Vector(a), Vector(b); d = b - a; L = d.length
        if L < 1e-5: return
        bm = self._bm(m)
        g = bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=L)["verts"]
        faces = list({f for v in g for f in v.link_faces})
        q = Vector((0, 0, 1)).rotation_difference(d.normalized())
        M = _T(*((a + b) / 2)) @ q.to_matrix().to_4x4()
        self._put(m, bm, g + faces, M, True)

    # -- output
    def finish(self, collection=None):
        root = bpy.data.objects.new(self.name, None)
        (collection or bpy.context.scene.collection).objects.link(root)
        tris = 0
        for name, bm in self.bms.items():
            if not bm.faces:
                continue
            uv = bm.loops.layers.uv.verify()
            for f in bm.faces:
                n = f.normal; ax = max(range(3), key=lambda i: abs(n[i]))
                for l in f.loops:
                    c = l.vert.co; l[uv].uv = ((c.x, c.z), (c.z, c.y), (c.x, c.y))[ax] if ax != 0 else (c.z * 0.5, c.y * 0.5)
                    if ax == 1: l[uv].uv = (c.x * 0.5, c.z * 0.5)
                    elif ax == 2: l[uv].uv = (c.x * 0.5, c.y * 0.5)
            bmesh.ops.transform(bm, matrix=_TO_BLENDER, verts=bm.verts)
            me = bpy.data.meshes.new(f"{self.name}__{name}")
            bm.to_mesh(me); bm.free()
            me.materials.append(self.mats[name])
            ob = bpy.data.objects.new(f"{self.name}__{name}", me)
            (collection or bpy.context.scene.collection).objects.link(ob)
            ob.parent = root
            tris += sum(len(p.vertices) - 2 for p in me.polygons)
        root["tris"] = tris
        return root

def _boxM(x, y, z, w, h, d, ry, rx, rz, c):
    base = _T(x, y, z) @ _R(ry, rx, rz)
    return base @ (_S(w, h, d) if c else (_T(0, h / 2, 0) @ _S(w, h, d)))

def export(roots, path, draco=False):
    for o in bpy.context.scene.objects: o.select_set(False)
    for r in roots:
        r.select_set(True)
        for ch in r.children_recursive: ch.select_set(True)
    kw = dict(filepath=path, export_format="GLB", use_selection=True, export_yup=True, export_apply=True,
              export_cameras=False, export_lights=False, export_normals=True,
              export_draco_mesh_compression_enable=draco, export_animations=True)
    if draco:
        kw.update(export_draco_mesh_compression_level=7, export_draco_position_quantization=14,
                  export_draco_normal_quantization=10, export_draco_texcoord_quantization=12)
    bpy.ops.export_scene.gltf(**kw)
    return os.path.getsize(path)

def build_and_export(outdir, fname, builders, also_draco=False):
    """builders: list of callables returning an Asset. Exports plain + draco GLBs."""
    reset()
    roots = [b().finish() for b in builders]
    os.makedirs(outdir, exist_ok=True)
    s1 = export(roots, os.path.join(outdir, fname + ".glb"))
    s2 = 0
    if also_draco:
        os.makedirs(os.path.join(outdir, "draco"), exist_ok=True)
        s2 = export(roots, os.path.join(outdir, "draco", fname + ".glb"), draco=True)
    info = [(r.name, r["tris"]) for r in roots]
    print(f"OK {fname}: {s1/1024:.0f} KB plain, {s2/1024:.0f} KB draco, {info}")
    return info, s1, s2
