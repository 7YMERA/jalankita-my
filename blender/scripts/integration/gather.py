"""The hypermarket car park becomes a place to hang out: a curved cafe street round a garden, then evening.
The owner's story is in docs/OWNER-STORIES.md. No brands, no real shop names.
  MODELS=<unpacked glbs> python gather.py SET OUT_DIR frames(a-b or a,b) [scale] [samples]     SET: wide tall still
"""
import sys, random, os
from kit import *
SET, OUT = sys.argv[1], sys.argv[2]
N = int(os.environ.get('N', 0)) or {'wide': 193, 'tall': 193, 'still': 2}[SET]  # set N to render in-between frames
F = sys.argv[3]; FRAMES = range(int(F.split('-')[0]), int(F.split('-')[1]) + 1) if '-' in F else [int(f) for f in F.split(',')]
SCALE = int(sys.argv[4]) if len(sys.argv) > 4 else 100
SAMPLES = int(sys.argv[5]) if len(sys.argv) > 5 else 6
random.seed(7); R = random.random; ri = lambda a: a[int(R() * len(a))]
ROAD, PAVE, NEW, GRASS, LAWN, DEEP, YEL, WHITE, BUS, BIKE, RED, INK, SAND, BRICK = '#39414a', '#b8b3a6', '#eadfc8', '#7fa35c', '#8cb765', '#4c8f55', '#f5b518', '#f4f5f5', '#0b55c4', '#11875f', '#d92332', '#1b2127', '#e8d3ae', '#c4553e'
CARS = ['#d92332', '#eef0f1', '#8b98a3', '#0b55c4', '#2f3a44', '#eef0f1', '#c9ccd0']
PEDS = ['Ped_Student', 'Ped_Worker', 'Ped_Grandmother', 'Ped_Child', 'Ped_Parent_Stroller', 'Ped_Wheelchair']
cl = lambda v: max(0., min(1., v))
def ease(t, a, b): k = cl((t - a) / (b - a)); return k * k * (3 - 2 * k)
def pop(t, a, b):
    k = cl((t - a) / (b - a)); return 0 if k <= 0 else 1 if k >= 1 else 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2

# materials that light up in the evening
glows = {}
def lit(c, day, night):
    m = mat(c, .001 + len(glows) * 1e-6); b = m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = lin(c); glows[c + str(night)] = (b, day, night); return m
SHOP, WIN, BULB, SCREEN = lit('#ffd48a', .25, 2.6), lit('#9cc7de', 0, .25), lit('#ffe2a6', .3, 9), lit('#7fd0e8', .05, 2.2)
WARM = lit('#ffc877', .05, 1.7)

class Rise:
    """a group of meshes that grows straight up (axis 'y') or outwards over the ground ('xz')"""
    def __init__(s, x, z, a, b, axis='y', out=False): s.e = bpy.data.objects.new('g', None); sc.collection.objects.link(s.e); s.x, s.z, s.a, s.b, s.axis, s.out, s.kids = x, z, a, b, axis, out, []
    def add(s, o):
        o = o.o if isinstance(o, Thing) else o; m = o.matrix_world.copy(); o.parent = s.e; o.matrix_local = Matrix.Translation((-s.x, s.z, 0)) @ m; s.kids.append(o); return s
    def pose(s, t):
        k = pop(t, s.a, s.b) if s.axis == 'y' else ease(t, s.a, s.b)
        if s.out: k = 1 - ease(t, s.a, s.b)
        for o in s.kids: o.hide_render = k < .004
        k = max(k, .004); s.e.matrix_world = Matrix.Translation((s.x, -s.z, 0)) @ Matrix.Diagonal((1, 1, k, 1) if s.axis == 'y' else (k, k, 1, 1))
groups, pops = [], []
def rise(*a, **k): g = Rise(*a, **k); groups.append(g); return g
def later(thing, a, b=None): pops.append((thing, a, b or a + .05)); return thing
def solid(o, m): o = o.o if isinstance(o, Thing) else o; o.data.materials.clear(); o.data.materials.append(m); return o

CX, CZ = 2, 19
def arc(r0, r1, a0, a1, y0, y1, c, n=5):
    """a curved block round the garden; angles in degrees, 0 is east, 90 is north"""
    v, f = [], []
    for i in range(n + 1):
        a = math.radians(a0 + (a1 - a0) * i / n)
        for r, y in ((r0, y0), (r1, y0), (r1, y1), (r0, y1)): v.append((CX + r * math.cos(a), -CZ + r * math.sin(a), y))
    for i in range(n):
        p, q = i * 4, i * 4 + 4
        for k in range(4): f.append((p + k, p + (k + 1) % 4, q + (k + 1) % 4, q + k))
    f += [(3, 2, 1, 0), (n * 4, n * 4 + 1, n * 4 + 2, n * 4 + 3)]
    o = mesh(v, f, c if isinstance(c, str) else WHITE)
    if not isinstance(c, str): solid(o, c)
    bpy.context.view_layer.update(); return o
def at(r, a): a = math.radians(a); return CX + r * math.cos(a), CZ - r * math.sin(a)
def cyl(x, z, r, y0, y1, c, r1=None, n=14):
    r1 = r if r1 is None else r1; v = [(x + q * math.cos(2 * math.pi * i / n), -z + q * math.sin(2 * math.pi * i / n), y) for q, y in ((r, y0), (r1, y1)) for i in range(n)]
    o = mesh(v, [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], c if isinstance(c, str) else WHITE)
    if not isinstance(c, str): solid(o, c)
    return o

# ── what stays: ground, road, the hypermarket ──
box(0, 0, 128, 92, '#6e5a45', top=-.25, h=5); box(0, 0, 128, 92, GRASS, top=-.02, h=.24)
box(0, 39, 128, 11, ROAD, top=.02, h=.1); box(0, 31.8, 128, 3.4, PAVE, top=.1, h=.2)
for x in range(-61, 62, 6): box(x, 39.4, 2.6, .18, WHITE, top=.05, h=.04)
X, Z = 11, -33
box(X, Z, 90, 22, '#e6e8ea', top=10, h=10); box(X, Z, 91, 23, '#d5dadd', top=10.6, h=.6); box(X, Z + 11.2, 90.4, .5, RED, top=9.6, h=2.4); text('PASAR RAYA', X - 9, Z + 11.5, 8.4, 1.9, WHITE, 'south')
box(X - 9, Z + 11.1, 20, .3, '#7fb6d9', top=4.8, h=4.8); box(X - 9, Z + 13, 24, 4, WHITE, top=5.6, h=.5)
for i in range(6): box(X - 36 + i * 14, Z - 3, 5, 4, '#aeb6bd', top=11.8, h=1.3)
for r in range(3):
    for i in range(9): box(X + 4 + i * 4.2, Z - 6 + r * 4.6, 3.8, 3.6, '#2f3f5c', top=10.9, h=.25)

# ── 2026: tarmac, painted bays, two tin walkways, tired lamps ──
old = rise(0, 9, .23, .34, 'xz', out=True)
tar = rise(0, 0, .30, .33, 'y', out=True); tar.add(box(0, 4.6, 124, 51, ROAD, top=.03, h=.06)); tar.add(box(-49, -33, 26, 25, ROAD, top=.03, h=.06))
for x, z, w in ((-30, 9, 6), (12, 18, 4), (37, 4, 6), (-14, -3, 4), (48, 22, 5), (-46, 20, 5)): old.add(box(x, z, w, w * .5, '#545d66', top=.05, h=.03))
cars = []
for r in range(4):
    for i in range(41):
        x, z = -58 + i * 2.9, -13 + r * 10.4; old.add(box(x - 1.45, z, .12, 5, '#c9ccc9', top=.06, h=.03))
        if R() < (.5 if r == 0 and abs(x - 2) < 13 else .1): cars.append((put('kl_sedan', x, z, rot=0 if R() < .5 else 180, tint=ri(CARS), y=.04), .08 + R() * .10))
for x in (-20, 24):
    old.add(box(x, 8, 2.6, 36, '#a7aca9', top=3.1, h=.2))
    for z in range(-8, 27, 6): old.add(box(x, z, .2, .2, '#7f8688', top=2.9, h=2.9))
for x in (-48, -34, 2, 40, 55): old.add(box(x, 13, .28, .28, '#8d969e', top=8, h=8)); old.add(box(x, 13, 3, .4, '#8d969e', top=8.2, h=.2))

# ── 2036 ──
g = rise(CX, CZ, .26, .42, 'xz'); g.add(box(0, 3.8, 124, 53, NEW, top=.09, h=.1))
g.add(box(0, 35.2, 124, 3, BUS, top=.06, h=.04))
g = rise(CX, CZ, .32, .46, 'xz'); g.add(cyl(CX, CZ, 12.6, 0, .16, LAWN, n=48)); g.add(cyl(CX, CZ, 5.6, 0, .19, NEW, n=36)); g.add(cyl(CX, CZ, 4.4, 0, .21, '#6fb3cf', n=36))
for a in (90, 210, 330): p = at(9, a); s = box(0, 0, 2.2, 7.4, NEW, top=0, h=.05); s.o.matrix_world = Matrix.Translation((p[0], -p[1], .2)) @ Matrix.Rotation(math.radians(a - 90), 4, 'Z'); g.add(s)
for i in range(7):
    a = i * 51.4; x, z = CX + 2.7 * math.cos(math.radians(a)), CZ + 2.7 * math.sin(math.radians(a)); q = rise(x, z, .50 + i * .008, .58 + i * .008); q.add(cyl(x, z, .16, .2, 1.7 + (i % 3) * .5, '#eaf6fb', .05, 8))
# the crescent: eight low cafe blocks, and a wide gap in the middle to walk to the hypermarket
FACE = [SAND, WHITE, '#d9a07a', '#cfe0d4', NEW, WHITE, SAND, '#dfe6ea', '#d9a07a', NEW]; TALL = [7.4, 4.7, 7.4, 4.7, 0, 0, 4.7, 7.4, 4.7, 7.4]
AWN = [RED, BIKE, YEL, BUS, RED, BIKE, YEL, RED, BUS, BIKE]
for i in range(10):
    if not TALL[i]: continue  # wide gap: the hypermarket's own entrance and sign stay in view
    a0 = (4 + i * 16.2) if i < 5 else (95 + (i - 5) * 16.2); a1 = a0 + 15.6; am = (a0 + a1) / 2; H = TALL[i]; x, z = at(26, am)
    b = rise(x, z, .38 + abs(i - 4.5) * .018, .50 + abs(i - 4.5) * .018)
    b.add(arc(24, 31, a0, a1, 0, 4, FACE[i])); b.add(arc(21, 31, a0, a1, 3.9, H, FACE[i])); b.add(arc(23.85, 24, a0 + 1, a1 - 1, .3, 3.3, SHOP))
    for k in range(4): p = at(21.4, a0 + .6 + k * (15.6 - 1.2) / 3); b.add(cyl(*p, .24, 0, 3.9, WHITE, n=8))
    b.add(arc(18.9, 21.1, a0 + .5, a1 - .5, 3.5, 3.68, AWN[i])); b.add(arc(20.8, 31.2, a0 - .1, a1 + .1, H, H + .45, WHITE)); b.add(arc(22, 30, a0 + 1, a1 - 1, H + .4, H + .7, DEEP if i % 3 else BRICK))
    y = 4.9
    while y < H - 1.5:
        for k in range(4): w = a0 + 1.5 + k * 3.5; b.add(arc(20.93, 21.05, w, w + 2.1, y, y + 1.7, WARM if (i * 3 + k + int(y)) % 5 < 2 else WIN, 2)); b.add(arc(30.95, 31.08, w, w + 2.1, y, y + 1.7, WIN, 2))
        b.add(arc(20.3, 21, a0 + 1, a1 - 1, y - .45, y - .1, DEEP, 4)); y += 3.2
    for k in (3, 8, 12.5): later(put('malaysian_rain_tree', *at(26, a0 + k), only='Rain_Tree', size=.2, rot=R() * 360, y=H + .6), .56 + R() * .06)
# cafe tables on the walk
for i in range(20):
    a = 8 + i * 8.6
    if 68 < a < 112: continue
    x, z = at(16.6 + (i % 2) * 1.2, a); q = rise(x, z, .56 + i * .004, .63 + i * .004)
    q.add(cyl(x, z, .62, .78, .86, WHITE)); q.add(cyl(x, z, .06, .1, 2.6, '#8d969e', n=6)); q.add(cyl(x, z, 1.6, 2.3, 2.95, [RED, YEL, WHITE, BIKE, BUS][i % 5], .06, 10))
    for d in (0, 120, 240): cx, cz = x + 1.15 * math.cos(math.radians(d + a)), z + 1.15 * math.sin(math.radians(d + a)); q.add(cyl(cx, cz, .27, .1, .56, '#a8713f', n=8))
# lights strung over the garden
post = rise(CX, CZ, .60, .68)
for i in range(8):
    a = 22.5 + i * 45; x, z = at(13.4, a); post.add(cyl(x, z, .1, 0, 5.4, INK, n=6))
    for k in range(1, 9): f = k / 9; px, pz = at(13.4 * (1 - f), a); post.add(cyl(px, pz, .15, 5.2 + 1.9 * f - 2.6 * f * (1 - f), 5.5 + 1.9 * f - 2.6 * f * (1 - f), BULB, n=6))
post.add(cyl(CX, CZ, .12, 0, 7.3, INK, n=6))
# parking, stacked, with food at street level
PX, PZ = -47, -27; p = rise(PX, PZ, .12, .28)
p.add(box(PX, PZ, 22, 30, SAND, top=3.9, h=3.9))
for l in range(4):
    y = 4.3 + l * 3; p.add(box(PX, PZ, 23, 32, WHITE, top=y, h=.45)); c = (BIKE, YEL, BUS, BIKE)[l]; p.add(box(PX, PZ + 16, 23, .35, c, top=y + 1, h=1)); p.add(box(PX + 11.5, PZ, .35, 32, c, top=y + 1, h=1))
    if l < 3:
        for i in range(6): later(put('kl_sedan', PX - 8 + i * 3.1, PZ + 12.4, tint=ri(CARS), y=y), .21 + l * .03 + i * .004)
        for i in range(8): later(put('kl_sedan', PX + 8, PZ - 13 + i * 3, rot=90, tint=ri(CARS), y=y), .22 + l * .03 + i * .004)
for dx in (-11, 0, 11):
    for dz in (-15.6, 0, 15.6): p.add(box(PX + dx, PZ + dz, .5, .5, WHITE, top=13.6, h=13.6))
p.add(box(PX, PZ, 18, 25, DEEP, top=14, h=.8))
for i in range(4): p.add(solid(box(PX - 7.6 + i * 5.1, PZ + 15.3, 4.2, .3, WHITE, top=2.9, h=2.9), SHOP)); p.add(box(PX - 7.6 + i * 5.1, PZ + 17, 4.5, 2.6, (RED, YEL, BIKE, BUS)[i], top=3.5, h=.18))
# outdoor cinema and a futsal court on the right
q = rise(48, -8, .60, .70); q.add(box(48, -8, 19, .7, INK, top=9.6, h=8.4)); q.add(solid(box(48, -7.6, 17.6, .1, WHITE, top=9, h=7.2), SCREEN))
for dx in (-7, 7): q.add(box(48 + dx, -8.2, .6, .6, INK, top=1.4, h=1.4))
sunny = cyl(0, 0, 1.7, 0, .06, YEL, n=24); sunny.matrix_world = Matrix.Translation((51.5, 7.5, 6.6)) @ Matrix.Rotation(math.radians(90), 4, 'X'); solid(sunny, WARM); q.add(sunny)
for i, h in enumerate((1.4, 2.4, 1.8, 3, 2, 1.2)): q.add(solid(box(41.6 + i * 2.3, -7.5, 2, .08, INK, top=1.95 + h, h=h), mat('#14506a')))
g = rise(48, 1, .46, .56, 'xz'); g.add(box(48, 1, 21, 15, LAWN, top=.14, h=.06)); g.add(box(48, 19, 21, 13, '#2f7fc4', top=.14, h=.06))
for dx, dz, w, d in ((0, 6, 20, .14), (0, -6, 20, .14), (10, 0, .14, 12), (-10, 0, .14, 12), (0, 0, .14, 12)): g.add(box(48 + dx, 19 + dz, w, d, WHITE, top=.17, h=.03))
for s in (-1, 1): q = rise(48 + s * 10, 19, .58, .64); [q.add(box(48 + s * 10, 19 + dz, .14, .14, WHITE, top=2, h=2)) for dz in (-1.5, 1.5)]; q.add(box(48 + s * 10, 19, .14, 3.1, WHITE, top=2.1, h=.14))
for i in range(10): x, z = 40.5 + (i % 5) * 3.7, -.6 + (i // 5) * 3.6; later(Thing(cyl(0, 0, .9, 0, .55, [RED, YEL, BUS, WHITE, BIKE][(i * 2) % 5], .55, 10), x, z, .14), .64 + i * .004)
# playground, recycling wall and market on the left
g = rise(-47, 12, .46, .56, 'xz'); g.add(box(-47, 12, 24, 15, '#d9a35c', top=.14, h=.06))
q = rise(-51, 11, .58, .66); q.add(box(-51, 11, 5, 5, RED, top=2.7, h=.3)); q.add(box(-51, 11, 5.4, 5.4, BIKE, top=5, h=.3)); q.add(box(-45.6, 11, 6, 1.4, YEL, top=1.5, h=.3)); q.add(box(-40, 15, 4, 4, BUS, top=.9, h=.8))
for dx in (-2.2, 2.2):
    for dz in (-2.2, 2.2): q.add(box(-51 + dx, 11 + dz, .3, .3, WHITE, top=4.8, h=4.8))
q = rise(-47, 0, .56, .64); q.add(box(-47, 0, 15, 1.2, WHITE, top=3.4, h=3.4)); q.add(box(-47, 1.2, 16, 4, BIKE, top=3.8, h=.35))
for i, c in enumerate((BUS, RED, '#8d969e', BIKE, YEL)): q.add(box(-52.6 + i * 2.8, .66, 2.1, .12, c, top=2, h=1.5)); q.add(box(-52.6 + i * 2.8, .76, 1.6, .06, INK, top=1.75, h=.9))
for i in range(10): x = (-59 + i * 5.2) if i < 5 else (33 + (i - 5) * 5.2); later(put('malaysian_street_life', x, 27.6, only='Pasar_Malam_Stall', size=1.15, y=.1), .60 + i * .006, .66 + i * .006)
# trees, bus stop
for i, (x, z, s) in enumerate(((-35, 6, .6), (-35, 19, .6), (-59, 3, .55), (-60, 19, .6), (35.5, 9, .6), (60, 9.5, .55), (36, -9, .55), (60, -6, .6), (-34, -8, .55), (36, 24, .5), (-24, 26, .5), (28, 27, .5), *[(*at(10.6, a), .42) for a in (25, 62, 118, 155, 250, 292)])): later(put('malaysian_rain_tree', x, z, only='Rain_Tree', size=s, rot=R() * 360, y=.1), .46 + i * .007, .56 + i * .007)
later(put('kl_bus_shelter', -14, 31.4, size=1.1, y=.1), .5); bus = put('rapidkl_750_bus', -12, 35, rot=90, y=.05)
through = [(put('kl_sedan', 0, z, rot=90 * d, tint=ri(CARS), y=.04), z, d, o) for z, d, o in ((41.6, -1, 0), (41.6, -1, 46), (41.6, -1, 84), (37.5, 1, 20), (37.5, 1, 66), (37.5, 1, 104))]
# people: where they end up, and who. Everyone walks in from the street side
folk = []
def come(n, x, z, r, a, y=.14): folk.append((put('kl_pedestrians', x, z, rot=r, only=PEDS[n % 6], y=y), x, z, y, a, R()))
for i in range(26):
    a = 10 + i * 6.4; r = 19.4 if i % 3 == 0 else 15.2 - (i % 2); x, z = at(r, a)
    if abs(a - 90) > 2 and (r < 19 or abs(a - 90) > 22): come(i, x, z, (a + (90 if i % 2 else -90)) % 360, .62 + R() * .14)
for i in range(9): a = 20 + i * 40; x, z = at(3.4 + (i % 3) * 1.2, a); come(3 if i % 2 else i, x, z, a, .64 + R() * .12, .2)
for i in range(8): come(i, 41 + (i % 4) * 3.8, .2 + (i // 4) * 3.4, 180, .68 + R() * .1)
for i in range(6): come(0, 41 + R() * 14, 15 + R() * 8, R() * 360, .64 + R() * .08)
for i in range(5): come(3, -52 + i * 3, 13 + R() * 4, R() * 360, .64 + R() * .1)
for i in range(3): come((2, 5, 4)[i], -50 + i * 3.4, 2.6, 180, .66 + i * .02)
for i in range(12): come(i, (-58 + i * 4) if i < 6 else (12 + i * 3.6), 30 + R() * 1.4, (90, -90, 180)[i % 3], .62 + R() * .14, .12)
lonely = put('kl_pedestrians', 27, 12, rot=170, only='Ped_Parent_Stroller', y=.05)

w = bpy.data.worlds.new('w'); w.use_nodes = True; sc.world = w; bg = w.node_tree.nodes['Background']
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sun.data.angle = .02; sc.collection.objects.link(sun)
lamps = []
for x, z, e in ((CX, CZ, 1500), (CX - 14, CZ - 8, 900), (CX + 14, CZ - 8, 900), (48, 0, 700), (-46, 20, 700), (46, 28, 600)):
    l = bpy.data.objects.new('lamp', bpy.data.lights.new('lamp', 'POINT')); l.data.color = (1, .72, .38); l.data.shadow_soft_size = 1.2; l.location = (x, -z, 6.5); sc.collection.objects.link(l); lamps.append((l, e))
mix = lambda a, b, k: tuple(p + (q - p) * k for p, q in zip(a, b))

def pose(t):
    for g in groups: g.pose(t)
    for o, a, b in pops: o.set(pop(t, a, b))
    for c, a in cars: k = ease(t, a, a + .09); c.set(1 - ease(t, a + .06, a + .09), x=c.x + (-36 - c.x) * k * .8, z=c.z + (6 - c.z) * k * .4)
    for o, x, z, y, a, s in folk: k = ease(t, a, a + .1); o.set(cl(k * 5), x=x + (1 - k) * (s - .5) * 8, z=z + (1 - k) * 7, y=y + (.12 * abs(math.sin(k * 22)) if 0 < k < 1 else 0))
    lonely.set(1 - ease(t, .1, .14))
    k = ease(t, .56, .70); bus.set(cl(k * 8), x=-58 + 46 * k)
    for c, z, d, o in through: x = (o + t * 150) % 124; c.set(cl(min(x, 124 - x) / 5), x=(x - 62) * d)
    n = ease(t, .80, .96)
    for b, day, night in glows.values(): b.inputs['Emission Strength'].default_value = day + (night - day) * n
    for l, e in lamps: l.data.energy = e * n
    bg.inputs[0].default_value = (*mix(lin('#dbe8f4')[:3], lin('#5b7fc0')[:3], n), 1); bg.inputs[1].default_value = .92 - .28 * n
    sun.data.energy = 2.6 - 1.5 * n; sun.data.color = mix((1, .95, .87), (1, .55, .28), n); sun.rotation_euler = (math.radians(48 + 22 * n), 0, math.radians(-32 - 26 * n))

r = sc.render; r.engine = 'CYCLES'; r.film_transparent = True; r.use_persistent_data = True; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 2; sc.cycles.denoising_prefilter = 'FAST'; sc.cycles.denoising_quality = 'BALANCED'; r.image_settings.compression = 5
sc.view_settings.view_transform = 'Standard'; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'
r.resolution_x, r.resolution_y = {'wide': (1920, 1080), 'tall': (1080, 1800), 'still': (1440, 810)}[SET]; r.resolution_percentage = SCALE
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.clip_end = 900; cam.data.lens = 60
for f in FRAMES:
    if SET != 'still' and os.path.exists(os.path.join(OUT, f'{SET}-{f:03d}.png')): continue  # picks up where it stopped
    t = (0, .77)[f] if SET == 'still' else f / (N - 1); pose(t); m = ease(t, .1, .62); o = ease(t, .72, 1)
    if SET == 'still': d, az, el, tgt = 204, math.radians(8), math.radians(33), Vector((0, -5, 1)); cam.data.shift_y = -.01
    elif SET == 'wide': d = 236 - 40 * m - 6 * o; az = math.radians(26 - 30 * m + 14 * o); el = math.radians(27 + 9 * m - 5 * o); tgt = Vector((0, -2 - 4 * m, 2)); cam.data.shift_y = -.01
    else: d = 330 - 110 * m; az = math.radians(34 - 34 * m + 14 * o); el = math.radians(34 + 8 * m - 6 * o); tgt = Vector((2, -4 - 8 * m, 2)); cam.data.shift_y = .12
    cam.location = tgt + d * Vector((-math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el))); cam.rotation_euler = (tgt - cam.location).to_track_quat('-Z', 'Y').to_euler()
    r.filepath = os.path.join(OUT, f'{SET}-{f:03d}.png'); bpy.ops.render.render(write_still=True)
