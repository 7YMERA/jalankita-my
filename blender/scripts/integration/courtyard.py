"""One plain block of flats becomes a ring round a garden, one problem at a time. Then evening.
Inspired by courtyard urbanism (Alicia Pederson) and the mossfieldnotes reel, redrawn for Malaysia. No brands.
  MODELS=<unpacked glbs> python courtyard.py SET OUT_DIR frames(a-b or a,b) [scale] [samples]     SET: wide tall still
"""
import sys, random, os
from kit import *
SET, OUT, F = sys.argv[1:4]
N = int(os.environ.get('N', 0)) or {'wide': 217, 'tall': 217, 'still': 2}[SET]  # set N to render in-between frames
FRAMES = range(int(F.split('-')[0]), int(F.split('-')[1]) + 1) if '-' in F else [int(f) for f in F.split(',')]
SCALE = int(sys.argv[4]) if len(sys.argv) > 4 else 100
SAMPLES = int(sys.argv[5]) if len(sys.argv) > 5 else 6
random.seed(5); R = random.random; ri = lambda a: a[int(R() * len(a))]
ROAD, PAVE, NEW, GRASS, LAWN, DEEP, YEL, WHITE, BUS, BIKE, RED, INK, SAND, CREAM = '#39414a', '#b8b3a6', '#eadfc8', '#7fa35c', '#8cb765', '#4c8f55', '#f5b518', '#f4f5f5', '#0b55c4', '#11875f', '#d92332', '#1b2127', '#e8d3ae', '#f0e6d2'
CARS = ['#d92332', '#eef0f1', '#8b98a3', '#0b55c4', '#2f3a44', '#eef0f1', '#c9ccd0']
PEDS = ['Ped_Student', 'Ped_Worker', 'Ped_Grandmother', 'Ped_Child', 'Ped_Parent_Stroller', 'Ped_Wheelchair']
cl = lambda v: max(0., min(1., v))
def ease(t, a, b): k = cl((t - a) / (b - a)); return k * k * (3 - 2 * k)
def pop(t, a, b): k = cl((t - a) / (b - a)); return 0 if k <= 0 else 1 if k >= 1 else 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2
glows = []
def lit(c, day, night):
    m = mat(c, .001 + len(glows) * 1e-6); b = m.node_tree.nodes['Principled BSDF']; glows.append((b, day, night)); return m
WARM, COOL, SHOP, BULB, MINE = lit('#8fb4c9', 0, 0), lit('#84a9bf', 0, .12), lit('#ffd48a', .25, 2.2), lit('#ffe2a6', .3, 8), lit('#ffc02e', 1.1, 3)
WARM_B = WARM.node_tree.nodes['Principled BSDF']

groups, pops = [], []
class Rise:
    """meshes that grow straight up ('y') or outwards over the ground ('xz'); out=True shrinks them instead"""
    def __init__(s, x, z, a, b, axis='y', out=False): s.e = bpy.data.objects.new('g', None); sc.collection.objects.link(s.e); s.x, s.z, s.a, s.b, s.axis, s.out, s.kids = x, z, a, b, axis, out, []; groups.append(s)
    def add(s, *os):
        bpy.context.view_layer.update()
        for o in os: o = o.o if isinstance(o, Thing) else o; m = o.matrix_world.copy(); o.parent = s.e; o.matrix_local = Matrix.Translation((-s.x, s.z, 0)) @ m; s.kids.append(o)
        return s
    def pose(s, t):
        k = pop(t, s.a, s.b) if s.axis == 'y' else ease(t, s.a, s.b)
        if s.out: k = 1 - ease(t, s.a, s.b)
        for o in s.kids: o.hide_render = k < .004
        k = max(k, .004); s.e.matrix_world = Matrix.Translation((s.x, -s.z, 0)) @ Matrix.Diagonal((1, 1, k, 1) if s.axis == 'y' else (k, k, 1, 1))
def later(thing, a, b=None): pops.append((thing, a, b or a + .05)); return thing
def paint(o, m): o.o.data.materials.clear(); o.o.data.materials.append(m); return o
def boxes(parts, m):
    """many boxes in one mesh: (x, z, width, depth, bottom, top)"""
    v, f = [], []
    for x, z, w, d, y0, y1 in parts: n = len(v); v += [(x + a * w / 2, -z + b * d / 2, y) for y in (y0, y1) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; f += [tuple(n + i for i in q) for q in CUBE]
    o = mesh(v, f, m if isinstance(m, str) else WHITE)
    if not isinstance(m, str): o.data.materials.clear(); o.data.materials.append(m)
    return o

def wing(g, x0, x1, z0, z1, floors, roof, y0=0, wall=CREAM):
    """a block one home deep, with windows and planted balconies on both long sides"""
    cx, cz, w, d, H = (x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, y0 + floors * 3; along = w > d; L = w if along else d
    g.add(box(cx, cz, w, d, wall, top=H, h=H - y0), box(cx, cz, w + .8, d + .8, roof, top=H + .7, h=.7), box(cx, cz, w - 3, d - 3, DEEP, top=H + 1, h=.35))
    warm, cool, ledge, plants, n = [], [], [], [], int((L - 2) / 4)
    for fl in range(floors):
        y = y0 + fl * 3
        for side in (-1, 1):
            for i in range(n):
                p = -(n - 1) * 2 + i * 4; W = warm if (i * 5 + fl * 3 + side) % 7 < 3 else cool
                a, b = (cx + p, cz + side * (d / 2 + .04)) if along else (cx + side * (w / 2 + .04), cz + p)
                W.append((a, b, 2.2, .1, y + .9, y + 2.4) if along else (a, b, .1, 2.2, y + .9, y + 2.4))
                if fl and (i + fl) % 2: a, b = (cx + p, cz + side * (d / 2 + .5)) if along else (cx + side * (w / 2 + .5), cz + p); s = (3, 1) if along else (1, 3); ledge.append((a, b, *s, y + .1, y + .75)); plants.append((a, b, s[0] * .8, s[1] * .8, y + .75, y + 1.05))
    g.add(boxes(warm, WARM), boxes(cool, COOL))
    if ledge: g.add(boxes(ledge, WHITE), boxes(plants, DEEP))
    return g

# ── always there: the ground, the road, the first block ──
box(0, 4, 122, 98, '#6e5a45', top=-.25, h=5); box(0, 4, 122, 98, GRASS, top=-.02, h=.24)
box(0, 35, 122, 8, ROAD, top=.03, h=.1); boxes([(x, 35, 2.6, .16, .02, .06) for x in range(-57, 60, 6)], WHITE); box(0, 29.6, 122, 2.8, PAVE, top=.1, h=.2); box(0, 40.2, 122, 2.4, PAVE, top=.1, h=.2)
boxes([(-14 + i * 1.3, 35, .7, 7.4, .03, .07) for i in range(5)], WHITE)
north = Rise(-8, -21, -1, -.5); wing(north, -42, 26, -26, -16, 5, RED)
MUM = (-16, -15.9, 7.6); north.add(boxes([(MUM[0], MUM[1] - .02, 2.5, .22, 6.75, 8.6)], MINE))

# ── now: gravel, cars, and the playground on the wrong side of the road ──
old = Rise(-4, 8, .20, .30, 'xz', out=True); old.add(box(-4, 7, 108, 41, '#a59d8c', top=.04, h=.1))
old.add(boxes([(-54 + R() * 100, -11 + R() * 36, 1 + R() * 5, .8 + R() * 2.6, .03, .05 + i * .0006) for i in range(50)], '#968e7e'))
cars = []
for r in range(4):
    for i in range(18):
        x, z = -53 + i * 5.7 + R() * .7, -7 + r * 9.6 + R()
        if R() < .84: cars.append((put('kl_sedan', x, z, rot=180 * (R() < .5) + R() * 10 - 5, tint=ri(CARS), y=.05), .08 + R() * .08))
def play(g, x, z):
    g.add(box(x, z, 20, 9, '#d9a35c', top=.12, h=.1), box(x - 5, z, 4.4, 4.4, RED, top=2.5, h=.3), box(x - 5, z, 4.8, 4.8, BIKE, top=4.7, h=.3), box(x + .4, z, 6, 1.4, YEL, top=1.4, h=.3), box(x + 6.5, z + 1, 3.4, 3.4, BUS, top=.8, h=.7))
    g.add(boxes([(x - 5 + a, z + b, .3, .3, 0, 4.5) for a in (-2, 2) for b in (-2, 2)], WHITE))
play(Rise(-12, 46, .22, .30, out=True), -12, 46)

# ── the cars, stacked ──
PX, PZ = 45, -8; p = Rise(PX, PZ, .10, .22); p.add(box(PX, PZ, 22, 32, SAND, top=.3, h=.3))
for l in range(5):
    y = .3 + l * 3; p.add(box(PX, PZ, 23, 33, WHITE, top=y, h=.4)); c = (BUS, YEL, BIKE, YEL, BUS)[l]; p.add(box(PX, PZ + 16.4, 23, .3, c, top=y + 1, h=1), box(PX - 11.4, PZ, .3, 33, c, top=y + 1, h=1), box(PX + 11.4, PZ, .3, 33, c, top=y + 1, h=1))
    if l < 4:
        for i in range(6): later(put('kl_sedan', PX - 8 + i * 3.1, PZ + 13, tint=ri(CARS), y=y), .15 + l * .02 + i * .003)
        for i in range(9): later(put('kl_sedan', PX - 8, PZ - 13 + i * 2.8, rot=90, tint=ri(CARS), y=y), .15 + l * .02 + i * .003)
p.add(boxes([(PX + a, PZ + b, .5, .5, 0, 12.2) for a in (-11, 0, 11) for b in (-16, 0, 16)], WHITE), box(PX, PZ, 19, 28, DEEP, top=12.8, h=.6))
for a, b in ((-5, -9), (5, -3), (-4, 5), (5, 10)): later(put('malaysian_rain_tree', PX + a, PZ + b, only='Rain_Tree', size=.26, rot=R() * 360, y=12.7), .23)

# ── the garden, then the ring ──
g = Rise(-8, -1, .24, .34, 'xz'); g.add(box(-8, 5, 78, 44, NEW, top=.08, h=.1), box(-8, -1, 47, 27, LAWN, top=.13, h=.06), box(-8, -1, 47, 2.6, NEW, top=.16, h=.05), box(3, -1, 2.6, 27, NEW, top=.165, h=.05))
play(Rise(-18, 7, .30, .37), -20, -8)
wing(Rise(-37, -1, .38, .47), -42, -32, -11.5, 9.5, 4, BUS); wing(Rise(21, -1, .41, .50), 16, 26, -11.5, 9.5, 4, BIKE)
for a0, x0, x1 in ((.44, -42, -13.5), (.47, -2.5, 26)):
    s = Rise((x0 + x1) / 2, 19, a0, a0 + .09); wing(s, x0, x1, 14, 24, 2, YEL, y0=4); s.add(box((x0 + x1) / 2, 17.8, x1 - x0, 7.4, SAND, top=4, h=4))
    s.add(boxes([(x0 + .5 + i * (x1 - x0 - 1) / 6, 23.6, .6, .6, 0, 4) for i in range(7)], WHITE))
    k = Rise((x0 + x1) / 2, 22, .66, .73); n = 6
    for i in range(n):
        x = x0 + 2.4 + i * (x1 - x0 - 4.8) / (n - 1); k.add(boxes([(x, 21.6, 3.6, .14, .3, 3)], SHOP), box(x, 25.4, 4.2, 2.8, (RED, WHITE, BIKE, YEL, WHITE, BUS)[i], top=3.7, h=.18))
        later(put('kl_pedestrians', x + R(), 27 + R() * 1.2, rot=(90, -90, 10)[i % 3], only=PEDS[(i * 2 + int(x0 > -9)) % 6], y=.1), .70 + i * .006)

# ── the wind: pale ribbons through every gap ──
wind = []
for i, (x, z) in enumerate([(-49, -13.8), (-49, 11.8), (-49, -12.9), (-8, 34)]):
    for j in range(5): wind.append((Thing(mesh([(-2.6, -.32, 0), (1.2, -.32, 0), (1.2, -.8, 0), (2.8, 0, 0), (1.2, .8, 0), (1.2, .32, 0), (-2.6, .32, 0)], [tuple(range(7))], BUS, .5), x, z, 5.2 + (i % 2) * .4, 90 if i == 3 else 0), i, j))

# ── a lift and a ramp at every door ──
for i, (x, z, ns) in enumerate(((-34, -14.4, 1), (-4, -14.4, 1), (18, -14.4, 1), (-30.6, 0, 0), (14.6, 0, 0), (-28, 12.6, 1), (12, 12.6, 1))):
    H = 17.4 if i < 3 else 13.6 if i < 5 else 11.6; c = (BUS, RED, BUS, YEL, YEL, RED, BUS)[i]; q = Rise(x, z, .76 + i * .008, .83 + i * .008); q.add(box(x, z, 3.2, 3.2, '#bcd6e4', top=H, h=H), box(x, z, 3.6, 3.6, c, top=H + .5, h=.5))
    q.add(boxes([(x + a * 1.6, z + b * 1.6, .3, .3, 0, H) for a in (-1, 1) for b in (-1, 1)], c)); q.add(boxes([(x, z, 3.5, 3.5, y - .2, y + .1) for y in range(3, int(H), 3)], WHITE))
wheel = [later(put('kl_pedestrians', x, z, rot=r, only='Ped_Wheelchair', y=.16), .82) for x, z, r in ((-2, -10, 160), (-25, 1, 90), (9, 7, 250))]
# trees, court, tables, lights
for i, (x, z, s) in enumerate(((-30, -12, .38), (-6, -10.6, .36), (13, -9, .42), (9, -4, .32), (-28, 9, .4), (-5, 9.6, .36), (13, 9.4, .4), (-54, -14, .5), (-54, 4, .55), (-54, 20, .5), (33, 21, .5), (50, 21, .5), (57, 13, .45))): later(put('malaysian_rain_tree', x, z, only='Rain_Tree', size=s, rot=R() * 360, y=.1), .31 + i * .005, .38 + i * .005)
for i in range(9): later(put('malaysian_rain_tree', -55 + i * 14 - (3 if i == 3 else 0), 42.4, only='Rain_Tree', size=.42, rot=R() * 360, y=.05), -1, -.5)
w1 = later(put('malaysian_street_life', 8, 4.6, only='Wakaf_Pavilion', size=1.3, y=.15), .52); later(put('kl_bus_shelter', 38, 29.4, size=1.1, y=.1), .5)
post = Rise(-8, -1, .84, .9)
for x in (-26, -14, -2, 10): post.add(box(x, 2.6, .2, .2, INK, top=5.4, h=5.4))
post.add(boxes([(-26 + i * 1.5, 2.6, .34, .34, 5.1 - 1.1 * math.sin(math.pi * ((i * 1.5) % 12) / 12), 5.45 - 1.1 * math.sin(math.pi * ((i * 1.5) % 12) / 12)) for i in range(25)], BULB))
for i in range(4): later(Thing(box(0, 0, 2.2, 1.2, '#a8713f', top=.8, h=.14).o, -24 + i * 9, 5.4, .16), .6 + i * .01)
folk = [(-22, -5, 3, 40), (-17, -4, 3, 200), (-14, -7, 3, 300), (-10, 4, 2, 90), (-7, 5, 1, 270), (5, 4, 2, 180), (10, 3, 4, 120), (-27, 5.4, 0, 60), (1, -7, 4, 30), (-20, 5.5, 2, 180), (-12, 6.6, 0, 10), (6, -11, 1, 200)]
for i, (x, z, k, r) in enumerate(folk): later(put('kl_pedestrians', x, z, rot=r, only=PEDS[k], y=.15), .54 + i * .02)
for i in range(6): later(put('kl_pedestrians', -50 + i * 19, 29.6, rot=(90, -90)[i % 2], only=PEDS[(i * 3 + 1) % 6], y=.1), -1, -.5)
through = [(put('kl_sedan', 0, z, rot=90 * d, tint=ri(CARS), y=.04), z, d, o) for z, d, o in ((37, 1, 8), (37, 1, 70), (33.1, -1, 30), (33.1, -1, 96))]; bus = later(put('rapidkl_750_bus', 34, 33.1, rot=-90, y=.05), .56)

# ── the kitchen, the kid, and the line between them ──
kid = put('kl_pedestrians', 0, 0, only='Ped_Child', size=2.1, y=.15)
BAD, GOOD = lit(RED, 1.2, 1.2), lit('#ffffff', 1.4, 2.5)
dots = [(Thing(boxes([(0, 0, .62, .62, -.31, .31)], BAD), 0, 0), Thing(boxes([(0, 0, .55, .55, -.27, .27)], GOOD), 0, 0)) for _ in range(26)]
ring = Thing(mesh([(r * math.cos(2 * math.pi * i / 28), r * math.sin(2 * math.pi * i / 28), 0) for r in (1.5, 2.1) for i in range(28)], [(i, (i + 1) % 28, 28 + (i + 1) % 28, 28 + i) for i in range(28)], YEL, .9), 0, 0, .22)

w = bpy.data.worlds.new('w'); w.use_nodes = True; sc.world = w; bg = w.node_tree.nodes['Background']
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sun.data.angle = .02; sc.collection.objects.link(sun)
lamps = []
for x, z, e in ((-20, 0, 900), (2, 0, 900), (-28, 27, 500), (12, 27, 500)):
    l = bpy.data.objects.new('lamp', bpy.data.lights.new('lamp', 'POINT')); l.data.color = (1, .72, .38); l.data.shadow_soft_size = 1.2; l.location = (x, -z, 6); sc.collection.objects.link(l); lamps.append((l, e))
mix = lambda a, b, k: tuple(p + (q - p) * k for p, q in zip(a, b))
def pose(t):
    for g in groups: g.pose(t)
    for o, a, b in pops: o.set(pop(t, a, b))
    for c, a in cars: k = ease(t, a, a + .09); c.set(1 - ease(t, a + .06, a + .09), x=c.x + (PX - 12 - c.x) * k * .8, z=c.z + (14 - c.z) * k * .5)
    for o, i, j in wind:
        f = ((t - .5) * 5 + j / 5) % 1; on = ease(t, .49, .54) * (1 - ease(t, .64, .68)) * math.sin(math.pi * f) ** .5 if 0 < f < 1 else 0
        o.set(on * 1.9, x=o.x + (82 * f if i < 3 else 0), z=o.z - (44 * f if i == 3 else 0))
    k = ease(t, .23, .33); hop = .5 * abs(math.sin(t * 60)); kx, kz = -12 + (-9 + 12) * k * .0 - 4 * k, 44 - 49 * k; kid.set(1, x=kx, z=kz, y=.15 + hop * (1 if k in (0, 1) else .3)); ring.set(1, x=kx, z=kz)
    clear = t > .33; L = math.dist((MUM[0], MUM[1], MUM[2]), (kx, kz, 1.4)); n = max(4, min(26, int(L / 2.6)))
    for i, (a, b) in enumerate(dots):
        f = (i + .8) / n; ok = f < .97
        for o, on in ((a, ok and not clear), (b, ok and clear)): o.set(1 if on else 0, x=MUM[0] + (kx - MUM[0]) * f, z=MUM[1] + .4 + (kz - MUM[1] - .4) * f, y=MUM[2] + (1.6 - MUM[2]) * f)
    for c, z, d, o in through: x = (o + t * 130) % 118; c.set(cl(min(x, 118 - x) / 5), x=(x - 59) * d)
    n = ease(t, .86, .97)
    for b, day, night in glows: b.inputs['Emission Strength'].default_value = day + (night - day) * n
    WARM_B.inputs['Base Color'].default_value = WARM_B.inputs['Emission Color'].default_value = (*mix(lin('#8fb4c9')[:3], lin('#ffc877')[:3], n), 1); WARM_B.inputs['Emission Strength'].default_value = 1.5 * n
    for l, e in lamps: l.data.energy = e * n
    bg.inputs[0].default_value = (*mix(lin('#dbe8f4')[:3], lin('#6a88c4')[:3], n), 1); bg.inputs[1].default_value = .92 - .22 * n
    sun.data.energy = 2.6 - 1.4 * n; sun.data.color = mix((1, .95, .87), (1, .58, .3), n); sun.rotation_euler = (math.radians(44 + 20 * n), 0, math.radians(-32 - 26 * n))

r = sc.render; r.engine = 'CYCLES'; r.film_transparent = True; r.use_persistent_data = True; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 2; sc.cycles.denoising_prefilter = 'FAST'; sc.cycles.denoising_quality = 'BALANCED'; r.image_settings.compression = 5
sc.view_settings.view_transform = 'Standard'; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'
r.resolution_x, r.resolution_y = {'wide': (1920, 1080), 'tall': (1080, 1800), 'still': (1440, 810)}[SET]; r.resolution_percentage = SCALE
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.clip_end = 900; cam.data.lens = 60
for f in FRAMES:
    if SET != 'still' and os.path.exists(os.path.join(OUT, f'{SET}-{f:03d}.png')): continue  # picks up where it stopped
    t = (0, .8)[f] if SET == 'still' else f / (N - 1); pose(t); m = ease(t, .08, .5); o = ease(t, .82, 1)
    if SET == 'still': d, az, el, tgt = 208, math.radians(-14), math.radians(38), Vector((0, -5, 2)); cam.data.shift_y = -.01
    elif SET == 'wide': d = 226 - 24 * m - 54 * o; az = math.radians(24 - 38 * m + 16 * o); el = math.radians(29 + 13 * m - 1 * o); tgt = Vector((-2 * (1 - o) - 9 * o, -8 + 6 * m + 5 * o, 3)); cam.data.shift_y = .01
    else: d = 318 - 80 * m - 42 * o; az = math.radians(30 - 42 * m + 14 * o); el = math.radians(35 + 11 * m); tgt = Vector((-3 - 5 * m, -8 + 5 * m, 3)); cam.data.shift_y = -.1
    cam.location = tgt + d * Vector((-math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el))); cam.rotation_euler = (tgt - cam.location).to_track_quat('-Z', 'Y').to_euler()
    r.filepath = os.path.join(OUT, f'{SET}-{f:03d}.png'); bpy.ops.render.render(write_still=True)
