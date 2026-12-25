"""The opening scene: one walk across a street that fixes itself as you scroll.
Renders transparent frames that components/Crossing.tsx scrubs through.
  MODELS=<unpacked glbs> python crossing.py OUT_DIR --set wide|tall|still [--frames 0,10,20] [--scale 50] [--samples 12]
x is the way we walk, z is south (towards the camera), y is up. Metres.
"""
import bpy, math, os, sys
from mathutils import Vector, Matrix

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
MODELS = os.environ.get('MODELS') or os.path.join(ROOT, 'assets', 'models')
OUT = sys.argv[1]
arg = lambda k, d: sys.argv[sys.argv.index('--' + k) + 1] if '--' + k in sys.argv else d
SET, SCALE, SAMPLES = arg('set', 'wide'), int(arg('scale', '100')), int(arg('samples', '16'))
N = {'wide': 84, 'tall': 60, 'still': 3}[SET]
FRAMES = [int(f) for f in arg('frames', '').split(',') if f] or range(N)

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

ROAD, WALK, NEW, EARTH, TACT = '#39414a', '#b8b3a6', '#e9dcc3', '#6e5a45', '#f5b518'
Z0, Z1 = -14.5, 11.5; ZC, ZD = (Z0 + Z1) / 2, Z1 - Z0
X0, X1 = -9.5, 58
# the block of ground everything sits on
box((X0 + X1) / 2, ZC, X1 - X0, ZD, EARTH, top=-.16, h=2.2)
box((X0 - 1.0) / 2, ZC, -1 - X0, ZD, WALK, top=0, h=.18); box((15 + X1) / 2, ZC, X1 - 15, ZD, WALK, top=0, h=.18)
box(7, ZC, 16, ZD, ROAD, top=-.12, h=.1)
box((X0 - 1.2) / 2, 8.4, -1.2 - X0, 6.2, '#7fa35c', top=.03); box((X0 - 1.2) / 2, -10, -1.2 - X0, 9, '#7fa35c', top=.03); box((15 + X1) / 2, 8, X1 - 15, 7, ROAD, top=.02)
for i in range(-4, 4): box(7, i * 3.4 - 1.2, .16, 1.7, '#f4f5f5', top=-.105, h=.02)
for x in (3.5, 10.5):
    for i in range(-4, 4): box(x, i * 3.4 - 1.2, .1, 1.2, '#9aa3ab', top=-.105, h=.02)
for i in range(8): box(17.5 + i * 5.2, 8, 2, .14, '#f4f5f5', top=.035, h=.02)

put('malaysian_shophouse_row', 47.6, -9.4, only='Malaysian_Shophouse_Row')
put('malaysian_rain_tree', -5.6, -10.4, only='Rain_Tree', size=.5)
# office with a car entrance beside it
box(22.6, -9.6, 12.6, 8.6, '#eef0f1', top=9.2, h=9.2)
for f in range(3):
    box(22.6, -5.25, 11.4, .12, '#2f6f9e', top=2.75 + f * 3, h=2.1); box(22.6, -5.1, 12.9, .7, '#ffffff', top=3.15 + f * 3, h=.22)
    for i in range(6): box(17.4 + i * 2.08, -5.15, .14, .16, '#eef0f1', top=2.8 + f * 3, h=2.2)
box(22.6, -9.6, 12.2, 8.2, '#5f9e63', top=9.35, h=.2); box(22.6, -4.9, 5.6, .2, '#0b55c4', top=3.45, h=.95); text('PEJABAT', 22.6, -4.62, 2.96, .8, '#ffffff', 'south')
DW = 33.2   # the driveway
box(DW, -5.2, 5.2, 19.4, ROAD, top=.03, h=.04)
box(DW - 3.1, -5.4, .3, .3, '#d92332', top=1.1, h=1.1)
put('kl_bus_shelter', 49.5, 2.2, size=1.1)

# 2026: broken, blocked sidewalk
old = [box(-7.4, -1.6, 1.3, 1.2, '#4a3f35', top=.02), box(24.5, -.6, 1.7, 1.1, '#4a3f35', top=.02), box(20.4, 1.2, 1.1, .8, '#4a3f35', top=.02), box(-5, -1.5, .9, 1.4, '#4a3f35', top=.02)]
# 2036: the new sidewalk, the raised crossing, the sidewalk over the driveway
walk = [box((X0 - 1.2) / 2, -.1, -1.2 - X0, 6.2, NEW, top=.07), box(22.8, -.1, 15.6, 6.2, NEW, top=.07), box(46.9, -.1, 22.2, 6.2, NEW, top=.07)]
over = ramped(DW, -.1, 5.2, 7.6, NEW, .10, 1.0)
zebra = ramped(7, 0, 16, 7.4, '#c4553e', .13, 1.1); bars = [box(.3 + i * 1.92, 0, .96, 4.6, '#fbfbfa', top=.15, h=.03) for i in range(8)]
tact = [box(x, 1.9, w, .5, TACT, top=.13, h=.04) for x, w in ((-5.4, 8), (36.9, 42))] + [box(-1.6, 0, .7, 5, TACT, top=.14, h=.04), box(15.6, 0, .7, 5, TACT, top=.14, h=.04)]
island = [box(7, s * 6.3, 1.5, 3.2, NEW, top=.12, h=.25) for s in (-1, 1)]
# kerb build-outs with trees where cars used to park
outs = [(1.2, -8.6), (12.8, -8.6), (1.2, 7.6), (12.8, 7.6)]
build = [box(x, z, 3.4, 6.6, NEW, top=.1, h=.25) for x, z in outs]; bed = [box(x, z, 1.9, 5.2, '#4c8f55', top=.24, h=.2) for x, z in outs]
trees = [put('malaysian_rain_tree', x, z, rot=i * 70, only='Rain_Tree', size=s) for i, ((x, z), s) in enumerate(zip(outs, (.42, .42, .3, .3)))]
flowers = [put('roadside_flower_planter', x, z, rot=90, size=.62) for x, z in ((19.6, 5.6), (27.0, 10.2), (40.5, 5.6))]
beds2 = [box(x, z, 6.2, 1.5, NEW, top=.1, h=.2) for x, z in ((19.6, 5.6), (27.0, 10.2), (40.5, 5.6))]
hump = ramped(24.2, 8, 0.01, .01, NEW, .1, .001)
def sign(x, z):
    post = box(x, z, .12, .12, '#8d969e', top=2.5, h=2.5); out = []
    for r, c, dz in ((.62, '#d92332', 0), (.47, '#ffffff', .03)):
        bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=.05, vertices=40, rotation=(math.pi / 2, 0, 0), location=(x, -z - .08 - dz, 2.75)); o = bpy.context.object; o.data.materials.append(mat(c)); out.append(o)
    return [post.o, *out, text('30', x, z + .16, 2.75, .62, '#14191f', 'south')]
signs = sign(16.6, 4.3)

# traffic: two running lanes, and cars parked where they shouldn't be
COL = ['#d92332', '#eef0f1', '#7a8894', '#0b55c4', '#f5b518', '#2f3a44']
run = []
for lane, d in ((5.2, -1), (8.8, 1)):
    for k in range(3): run.append((put('kl_sedan', lane, 0, rot=0 if d > 0 else 180, tint=COL[(k * 2 + (d > 0)) % 6]), d, 7.6 + k * 5.6, False, k))
    for k in range(4): run.append((put('kl_sedan', lane, 0, rot=0 if d > 0 else 180, tint=COL[(k + 3 + (d > 0)) % 6]), d, -(1.5 - k * 5.8) if 0 else 0, True, k))
bikes = [(put('kl_motorbike_rider', x, 0, rot=r), d, o) for x, r, d, o in ((3.0, 180, -1, 0), (3.2, 180, -1, 7), (10.9, 0, 1, 3))]
parked = [put('kl_sedan', x, z, rot=r, tint=c) for x, z, r, c in ((1.1, 7.6, 180, '#7a8894'), (1.1, -7.2, 180, '#eef0f1'), (12.9, -8.2, 0, '#2f3a44'), (12.9, 7.2, 0, '#d92332'))]
blocker = put('kl_sedan', -6.2, 2.7, rot=90, tint='#0b55c4', y=.02)
turner = put('kl_sedan', DW, 8, rot=180, tint='#d92332')
street2 = put('kl_sedan', 24, 9.4, rot=90, tint='#eef0f1')
bus = put('rapidkl_750_bus', 50, 7.2, rot=90)

who = [('Ped_Student', 0, 0), ('Ped_Grandmother', -1.7, 1.15), ('Ped_Child', -1.75, .35), ('Ped_Wheelchair', -3.0, -1.1), ('Ped_Parent_Stroller', -4.9, .4)]
peds = [(put('kl_pedestrians', 0, z, rot=90, only=n), n, dx, z) for n, dx, z in who]
others = [put('kl_pedestrians', x, z, rot=r, only=n, y=.07) for n, x, z, r in (('Ped_Worker', 38.6, -1.7, -90), ('Ped_Worker', 20.2, -2.2, -90), ('Ped_Student', 49.2, 1.9, 0), ('Ped_Grandmother', 43.5, -2.6, -90))]

cl = lambda v: max(0., min(1., v))
def ease(t, a, b): k = cl((t - a) / (b - a)); return k * k * (3 - 2 * k)
def pop(t, a, b):
    k = cl((t - a) / (b - a)); return 0 if k == 0 else 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2
def path(t, keys):
    for (a, p), (b, q) in zip(keys, keys[1:]):
        if t <= b: return p + (q - p) * cl((t - a) / (b - a))
    return keys[-1][1]
STEPX = [(0, -2.6), (.16, -2.6), (.42, 16.8), (.56, 25.6), (.62, 28.6), (.66, 29.4), (.80, 38.6), (.92, 46.6), (1, 46.6)]
def edge(z): return cl(min(z - Z0, Z1 - z) / 1.6)

def pose(t):
    X = path(t, STEPX)
    r = ease(t, .07, .15)
    for o in (zebra, *bars): o.set(1 if r > 0 else 0, y=o.y - .3 * (1 - r))
    r = ease(t, .20, .28)
    for o in island: o.set(1 if r > 0 else 0, y=o.y - .3 * (1 - r))
    for o in walk[:1] + tact[2:3] + tact[:1]: k = ease(t, .10, .18); o.set(1 if k > 0 else 0, y=o.y - .2 * (1 - k))
    for o in walk[1:] + tact[1:2] + tact[3:]: k = ease(t, .36, .44); o.set(1 if k > 0 else 0, y=o.y - .2 * (1 - k))
    k = ease(t, .50, .58); over.set(1 if k > 0 else 0, y=over.y - .2 * (1 - k))
    for i, o in enumerate(old): o.set(1 if t < (.16 if i in (0, 3) else .42) else 0)
    for i, (b, g, tr) in enumerate(zip(build, bed, trees)):
        a = .24 + .025 * i; k = ease(t, a, a + .06); b.set(1 if k > 0 else 0, y=b.y - .3 * (1 - k)); g.set(1 if k > 0 else 0, y=g.y - .4 * (1 - k)); tr.set(pop(t, a + .03, a + .11))
    for i, p in enumerate(parked): p.set(1 - ease(t, .19 + .02 * i, .24 + .02 * i))
    for i, (f, b) in enumerate(zip(flowers, beds2)): a = .40 + .03 * i; f.set(pop(t, a, a + .08)); k = ease(t, a, a + .05); b.set(1 if k > 0 else 0, y=b.y - .25 * (1 - k))
    for o in signs: o.hide_render = t < .36
    blocker.set(1 - ease(t, .10, .15))
    go = ease(t, 0, .13)
    for c, d, stop, passing, k in run:
        z = (6 - k * 5.8 + 30 * cl(t / .13) * 1.0) * d if passing else -(stop + 24 * (1 - go)) * d
        c.set(edge(z), z=z, y=-.1)
    for m, d, o in bikes: z = (-12 + o + 34 * cl(t / .13)) * d; m.set(edge(z), z=z, y=-.1)
    a = ease(t, .50, .64); b = ease(t, .84, .94); turner.set(edge(12.2 - 5.6 * a - 0) if a < .2 else 1, z=12.2 - 5.0 * a - 16.5 * b, y=.05 + (.1 if .35 < b < .75 else 0))
    if b > .97: turner.set(0)
    street2.set(cl((58 - (19 + 40 * ease(t, .3, .52))) / 3), x=19 + 40 * ease(t, .3, .52), z=8.0 + 1.0 * math.sin(3 * ease(t, .3, .52) * 3.1), y=.03)
    bx = 80 - 28.5 * ease(t, .74, .92); bus.set(cl((X1 - 5 - bx) / 6), x=bx, z=7.4, y=.03); bus.rot = -90
    for p, n, dx, z in peds:
        x = X + dx; d = x + 40; on = zebra.y if -.6 < x < 14.6 else .07
        if t < .16: on = min(on, .07)
        moving = path(t + .004, STEPX) - path(t - .004, STEPX) > .02
        step = moving and n not in ('Ped_Wheelchair',)
        p.set(1, x=x, z=z, y=(on if t > .1 else .0) + (.05 * abs(math.sin(d * 2.6)) if step else 0), flip=-1 if step and int(d / .62) % 2 else 1)
    return X

w = bpy.data.worlds.new('w'); w.use_nodes = True; sc.world = w; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = lin('#dbe8f4'); bg.inputs[1].default_value = .8
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sun.data.energy = 2.75; sun.data.angle = .02; sun.data.color = (1, .95, .87); sun.rotation_euler = (math.radians(42), math.radians(-22), 0); sc.collection.objects.link(sun)
r = sc.render; r.engine = 'CYCLES'; r.film_transparent = True; r.use_persistent_data = True; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 3
sc.view_settings.view_transform = 'Standard'; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'
r.resolution_x, r.resolution_y = {'wide': (1440, 810), 'tall': (720, 1200), 'still': (1400, 1000)}[SET]; r.resolution_percentage = SCALE
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.clip_end = 900; cam.data.lens = 60 if SET == 'wide' else 62
AZ, EL = math.radians(28), math.radians(33)
# close-ups for the three points under the intro: moment, target, distance, azimuth, elevation
STILLS = [('teach', .30, (7.4, -1.6, .6), 25, 200 - 360, 24), ('sidewalk', .665, (32.2, 1.6, .4), 25, -24, 30), ('slow', .60, (25, 6.4, 0), 36, 40, 34)]
if SET == 'still':
    for i in FRAMES:
        name, t, tg, dist, azd, eld = STILLS[i]; pose(t); a, e = math.radians(azd), math.radians(eld); tgt = Vector((tg[0], -tg[1], tg[2]))
        cam.location = tgt + dist * Vector((-math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))); cam.rotation_euler = (tgt - cam.location).to_track_quat('-Z', 'Y').to_euler()
        r.filepath = os.path.join(OUT, f'still-{name}.png'); bpy.ops.render.render(write_still=True)
    sys.exit()
for f in FRAMES:
    t = f / (N - 1); X = pose(t); out = ease(t, .86, 1)
    tx = X + 1.5 + (25.5 - X - 1.5) * out; start = 1 - ease(t, .02, .2); dist = (38 + 14 * start if SET == 'wide' else 52) + (66 if SET == 'wide' else 62) * out; az = AZ + (0 if SET == 'wide' else math.radians(36) * out)
    tgt = Vector((tx, .5 - 2.2 * ease(t, .4, .5), .8)); cam.location = tgt + dist * Vector((-math.sin(az) * math.cos(EL), -math.cos(az) * math.cos(EL), math.sin(EL)))
    cam.rotation_euler = (tgt - cam.location).to_track_quat('-Z', 'Y').to_euler()
    if SET == 'wide': cam.data.shift_x, cam.data.shift_y = (-.17 - .09 * start) * (1 - out), .05 - .03 * out
    else: cam.data.shift_x, cam.data.shift_y = 0, .14 - .06 * out
    r.filepath = os.path.join(OUT, f'{SET}-{f:03d}.png'); bpy.ops.render.render(write_still=True)
