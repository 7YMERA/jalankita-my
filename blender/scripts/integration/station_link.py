"""One joined-up station: homes, raised crossing, covered walk, bus bays, bikes, gates, train.
Composes the finished models in assets/models and renders stills for the access page.
  python blender/scripts/integration/station_link.py OUT_DIR [--draft] [--only name]
Needs `pip install bpy==5.3.0` (Python 3.13). The shipped GLBs use meshopt compression, which that build can't read:
unpack copies with gltf-transform and point MODELS at them. Coordinates are glTF style: x east, z south, y up, in metres.
"""
import bpy, math, os, sys
from mathutils import Vector, Matrix

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
MODELS = os.environ.get('MODELS') or os.path.join(ROOT, 'assets', 'models')
OUT = sys.argv[1]
DRAFT = '--draft' in sys.argv
ONLY = sys.argv[sys.argv.index('--only') + 1] if '--only' in sys.argv else None

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
cache = {}

def lin(h):
    h = h.lstrip('#')
    f = lambda v: v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    return (*[f(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)], 1)

mats = {}
def mat(c, rough=0.85):
    if c not in mats:
        m = bpy.data.materials.new(c); m.use_nodes = True
        b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = lin(c); b.inputs['Roughness'].default_value = rough
        mats[c] = m
    return mats[c]

def box(x, z, w, d, c, top=0.0, h=0.1):
    """a slab with its top at `top`"""
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, -z, top - h / 2)); o = bpy.context.object
    o.scale = (w, d, h); o.data.materials.append(mat(c)); return o

def load(name):
    if name in cache: return cache[name]
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(MODELS, name + '.glb'))
    new = [o for o in bpy.data.objects if o not in before]
    col = bpy.data.collections.new(name)
    for o in new:
        for c in list(o.users_collection): c.objects.unlink(o)
        col.objects.link(o)
    cache[name] = col
    return col

# the way in: no steps, one slope from the bus stop level up to the station floor, 1:17
X0, X1, RISE = -36.0, -20.2, 0.925
SLOPE = math.atan2(RISE, X1 - X0)
def ground(x): return RISE * max(0.0, min(1.0, (x - X0) / (X1 - X0)))

def wedge(z0, z1, c, lift=0.0, x0=X0, x1=X1 + 0.6):
    v = [(x0, -z0, ground(x0) + lift), (x1, -z0, ground(x1) + lift), (x1, -z1, ground(x1) + lift), (x0, -z1, ground(x0) + lift)]
    v += [(a, b, -0.1) for a, b, _ in v]
    me = bpy.data.meshes.new('slope'); me.from_pydata(v, [], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])
    me.materials.append(mat(c)); o = bpy.data.objects.new('slope', me); sc.collection.objects.link(o)

def put(name, x, z, rot=0, y=0.0, s=1.0, only=None, long=None, tilt=0.0):
    """instance a model; `only` picks one root object out of a set and centres it"""
    col = load(name)
    if only:
        key = name + ':' + only
        if key not in cache:
            root = bpy.data.objects[only]; sub = bpy.data.collections.new(key)
            for o in [root, *root.children_recursive]: sub.objects.link(o)
            sub.instance_offset = root.matrix_world.translation
            cache[key] = sub
        col = cache[key]
    e = bpy.data.objects.new(name, None); e.instance_type = 'COLLECTION'; e.instance_collection = col
    e.matrix_world = Matrix.Translation((x, -z, y)) @ Matrix.Rotation(-tilt, 4, 'Y') @ Matrix.Rotation(math.radians(rot), 4, 'Z') @ Matrix.Diagonal((s, long or s, s, 1))
    sc.collection.objects.link(e); return e

# ground
box(0, 0, 400, 400, '#9fb58a', top=-0.12)
box(-22, 0, 74, 72, '#d9d2c4', top=0.0)                       # plaza and pavements
box(-88, 0, 62, 72, '#d9d2c4', top=0.0)
box(-53.6, 0, 16.2, 240, '#3a4149', top=0.02)                     # street
for z in range(-118, 119, 12):
    if abs(z) > 8: box(-49.0, z, 0.15, 4.5, '#f4f5f5', top=0.035, h=0.02)
box(-54.0, 0, 3.4, 240, '#0b55c4', top=0.034, h=0.03)            # bus lane
box(-57.1, 0, 2.6, 240, '#f5b518', top=0.03, h=0.03)            # motorbike lane
for z0, z1 in ((-120, -4), (4, 120)): box(-55.55, (z0 + z1) / 2, 0.35, z1 - z0, '#e7e9ea', top=0.2, h=0.2); box(-58.6, (z0 + z1) / 2, 0.35, z1 - z0, '#e7e9ea', top=0.2, h=0.2)
box(-60.4, 0, 2.8, 240, '#11875f', top=0.03)                   # bike track
box(-44.9, -23, 2.2, 30, '#3a4149', top=0.012)                  # bus bays open onto the street
# raised crossing, level with the pavement
box(-52, 0, 16, 7, '#b9553f', top=0.14, h=0.16)
for i in range(7): box(-58 + i * 2.0, 0, 1.0, 6, '#f7f8f8', top=0.155, h=0.03)
# tactile path: homes, crossing, bus shelter, wide gate
TACT = '#f5b518'
wedge(-4.4, 5.6, '#cfc7b7')
wedge(-0.3, 0.3, TACT, 0.024)
for x0, x1, z in [(-78, -60, 0), (-44, X0, 0)]: box((x0 + x1) / 2, z, x1 - x0, 0.6, TACT, top=0.03, h=0.04)
box(-59.2, 0, 0.9, 6, TACT, top=0.17, h=0.05); box(-44.4, 0, 0.9, 6, TACT, top=0.17, h=0.05)
box(-36.6, -5, 0.6, 10, TACT, top=0.036, h=0.04)
for z in (-4.9, 6.1): put('roadside_flower_planter', -28, z, rot=90, long=1.9, s=0.9)

put('kl_station_grand', 0, 0)
# covered walk from the crossing to the gates
put('kl_covered_walkway', -40.6, 3.4, rot=90, s=0.84, long=0.77)
put('kl_covered_walkway', (X0 + X1) / 2, 3.4, rot=90, s=0.84, long=1.32, tilt=SLOPE, y=RISE / 2)
for x in (-71, ): put('kl_covered_walkway', x, 3.4, rot=90)
put('kl_bus_interchange', -37.5, -23, rot=180, s=0.8)
put('kl_bike_ride_hub', -34, 21, rot=0)
put('kl_tod_blocks', -86, -24, rot=90, only='TOD_Block_B')
put('kl_tod_blocks', -88, 24, rot=90, only='TOD_Block_A')
put('kl_tod_blocks', -90, 66, rot=90, only='TOD_Block_C')
put('kl_tod_blocks', -88, -66, rot=90, only='TOD_Block_A')
for x, z in [(-42, 12), (-42, 32), (-26, 33), (-66, -20), (-66, 14), (-66, 34), (-66, -34), (-20, -34), (-42, 46), (-66, 52), (-42, -50), (-66, -54), (-20, 46)]:
    put('malaysian_rain_tree', x, z, rot=(x * z) % 360, s=0.8)
put('lrt_train', 9.25, -1, y=0.24)
for n, x, z, rr in [('Ped_Wheelchair', 12.3, 3.2, -90), ('Ped_Parent_Stroller', 13.4, 5.4, -90), ('Ped_Student', 12.6, 0.4, -90), ('Ped_Grandmother', 14.6, -2.5, 180), ('Ped_Worker', 13.8, -7, -90)]:
    put('kl_pedestrians', x, z, rot=rr, y=0.91, only=n)
put('rapidkl_750_bus', -54.0, 24, rot=0); put('rapidkl_750_bus', -39.6, -23, rot=0)
for z in (-48, 40): put('kl_sedan', -49.8, z, rot=180)
for z in (-16, 58): put('kl_bicycle_rider', -60.4, z)
for z in (-24, 13, 70): put('kl_motorbike_rider', -57.1, z)
P = [('Ped_Wheelchair', -56.5, 0.4, 90, .15), ('Ped_Parent_Stroller', -52.5, 1.6, 90, .15), ('Ped_Grandmother', -47.6, -1.3, 90, .15), ('Ped_Child', -48.4, -2.0, 90, .15),
     ('Ped_Student', -40, 1.6, 90, 0), ('Ped_Worker', -34.5, 2.9, -90, 0), ('Ped_Student', -35.6, -11, 0, 0), ('Ped_Grandmother', -34.6, -15, -90, 0), ('Ped_Worker', -35.2, -21, -90, 0),
     ('Ped_Wheelchair', -29.5, -1.6, 90, 0), ('Ped_Child', -68, 1.4, 90, 0), ('Ped_Parent_Stroller', -72, 2.2, 90, 0), ('Ped_Worker', -25, -2.6, 90, 0), ('Ped_Grandmother', -31.5, 1.4, 90, 0)]
for n, x, z, r, y in P: put('kl_pedestrians', x, z, rot=r, y=y + ground(x), only=n)

# light and camera
w = bpy.data.worlds.new('w'); w.use_nodes = True; sc.world = w
w.node_tree.nodes['Background'].inputs[0].default_value = lin('#cfe3f3'); w.node_tree.nodes['Background'].inputs[1].default_value = 0.75
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sun.data.energy = 3.2; sun.data.angle = 0.03; sun.data.color = (1, .95, .86)
sun.rotation_euler = (math.radians(48), math.radians(-14), math.radians(-40)); sc.collection.objects.link(sun)
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 12 if DRAFT else 64; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 4
sc.view_settings.view_transform = 'Standard'
sc.render.image_settings.file_format = 'PNG'

SHOTS = {   # name: camera, target, lens, width, height
    'link-overview': ((-104, -74, 62), (-38, -2, 2), 38, 1600, 900),
    'link-crossing': ((-64.5, -8.5, 2.7), (-48, 1.5, 1.2), 24, 1600, 900),
    'link-walk': ((-42.5, -3.4, 1.9), (-22, 1.5, 3.0), 23, 1600, 900),
    'link-bus': ((-46.5, -4.5, 2.6), (-35.5, -21, 1.3), 24, 1600, 900),
    'link-platform': ((12.7, 11.8, 2.7), (11.7, -4, 1.7), 23, 1600, 900),
}
for n, (loc, tgt, lens, W, H) in SHOTS.items():
    if ONLY and ONLY != n: continue
    c = bpy.data.objects.new(n, bpy.data.cameras.new(n)); sc.collection.objects.link(c)
    c.location = (loc[0], -loc[1], loc[2]); c.data.lens = lens; c.data.clip_end = 900
    d = Vector((tgt[0], -tgt[1], tgt[2])) - c.location; c.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    sc.camera = c; sc.render.resolution_x = W; sc.render.resolution_y = H; sc.render.resolution_percentage = 40 if DRAFT else 100
    sc.render.filepath = os.path.join(OUT, n + '.png'); bpy.ops.render.render(write_still=True)
