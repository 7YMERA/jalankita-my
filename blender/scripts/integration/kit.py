"""Shared helpers for the site scenes. x is east, z is south, y is up. Metres."""
import bpy, math, os, sys
from mathutils import Vector, Matrix

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
MODELS = os.environ.get('MODELS') or os.path.join(ROOT, 'assets', 'models')

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
cache, mats = {}, {}

def lin(h):
    f = lambda v: v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    return (*[f(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)], 1)
def mat(c, glow=0):
    if (c, glow) not in mats:
        m = bpy.data.materials.new(c); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value = lin(c); b.inputs['Roughness'].default_value = .85
        if glow: b.inputs['Emission Color'].default_value = lin(c); b.inputs['Emission Strength'].default_value = glow
        mats[(c, glow)] = m
    return mats[(c, glow)]
class Thing:
    """an object placed by foot point; grow() makes it rise out of the ground"""
    def __init__(s, o, x, z, y=0., rot=0., size=1.): s.o, s.x, s.z, s.y, s.rot, s.size = o, x, z, y, rot, size; s.set()
    def set(s, k=1., x=None, z=None, y=None, flip=1):
        s.o.hide_render = k < .01
        s.o.matrix_world = Matrix.Translation((s.x if x is None else x, -(s.z if z is None else z), s.y if y is None else y)) @ Matrix.Rotation(math.radians(s.rot), 4, 'Z') @ Matrix.Diagonal((s.size * k * flip, s.size * k, s.size * k, 1))
def mesh(verts, faces, c, glow=0):
    me = bpy.data.meshes.new('m'); me.from_pydata(verts, [], faces); me.materials.append(mat(c, glow)); o = bpy.data.objects.new('m', me); sc.collection.objects.link(o); return o
CUBE = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
def box(x, z, w, d, c, top=0., h=.1, glow=0):
    v = [(sx * w / 2, sy * d / 2, zz) for zz in (-h, 0) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    return Thing(mesh(v, CUBE, c, glow), x, z, top)
def ramped(x, z, w, d, c, top, run):
    """a slab whose north and south edges slope down to the road"""
    v = [(-w/2, -d/2, -.1), (w/2, -d/2, -.1), (w/2, d/2, -.1), (-w/2, d/2, -.1), (-w/2, -d/2 + run, 0), (w/2, -d/2 + run, 0), (w/2, d/2 - run, 0), (-w/2, d/2 - run, 0)]
    v = [(a, b, 0 if q == 0 else -top) for a, b, q in v]
    return Thing(mesh(v, CUBE, c), x, z, top)
def load(name):
    if name not in cache:
        before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(MODELS, name + '.glb')); col = bpy.data.collections.new(name)
        for o in set(bpy.data.objects) - before:
            for c in list(o.users_collection): c.objects.unlink(o)
            col.objects.link(o)
        cache[name] = col
    return cache[name]
def put(name, x, z, rot=0, size=1., y=0., only=None, tint=None):
    col = load(name); key = f'{name}:{only}:{tint}'
    if only and key not in cache:
        bpy.context.view_layer.update(); r = bpy.data.objects[only]; sub = bpy.data.collections.new(key)
        for o in [r, *r.children_recursive]: sub.objects.link(o)
        sub.instance_offset = r.matrix_world.translation; cache[key] = sub
    if tint and key not in cache:
        sub = bpy.data.collections.new(key); bpy.context.view_layer.update()
        for o in col.objects:
            if o.type != 'MESH': continue
            n = bpy.data.objects.new(o.name, o.data.copy()); n.matrix_world = o.matrix_world
            for i, m in enumerate(n.data.materials):
                if m and m.name.split('.')[0] in ('car_paint', 'Body'): n.data.materials[i] = mat(tint)
            sub.objects.link(n)
        cache[key] = sub
    e = bpy.data.objects.new(name, None); e.instance_type = 'COLLECTION'; e.instance_collection = cache.get(key, col); sc.collection.objects.link(e)
    return Thing(e, x, z, y, rot, size)
def text(s, x, z, y, size, c, face='up'):
    cu = bpy.data.curves.new(s, 'FONT'); cu.body = s; cu.size = size; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.extrude = .01; cu.materials.append(mat(c))
    o = bpy.data.objects.new(s, cu); sc.collection.objects.link(o)
    o.matrix_world = Matrix.Translation((x, -z, y)) @ (Matrix.Rotation(math.radians(90), 4, 'X') if face == 'south' else Matrix.Identity(4)); return o
