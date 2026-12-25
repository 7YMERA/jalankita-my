"""How a nuclear plant runs a train, cut open so the inside shows. For /nuclear-101. Not a real plant.
  MODELS=<unpacked glbs> python reactor.py OUT.png [scale] [samples]      prints where each step sits, in % of the picture
"""
import sys
from kit import *
from bpy_extras.object_utils import world_to_camera_view
OUT = sys.argv[1]; SCALE = int(sys.argv[2]) if len(sys.argv) > 2 else 100; SAMPLES = int(sys.argv[3]) if len(sys.argv) > 3 else 40
WHITE, STEEL, GRASS, INK, HOT, COOL, BUS, YEL, RED, BIKE, NEW = '#f4f5f5', '#aeb8c0', '#7fa35c', '#2a323a', '#e4572e', '#3f8fd0', '#0b55c4', '#f5b518', '#d92332', '#11875f', '#eadfc8'
def pipe(pts, r, c, glow=0):
    cu = bpy.data.curves.new('p', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 5; s = cu.splines.new('POLY'); s.points.add(len(pts) - 1)
    for p, (x, y, z) in zip(s.points, pts): p.co = (x, -z, y, 1)
    cu.materials.append(mat(c, glow)); o = bpy.data.objects.new('p', cu); sc.collection.objects.link(o)
def lathe(x, z, prof, c, a0=0, a1=360, n=48, glow=0):
    """profile of (radius, height) turned round a standing axis; a0..a1 leaves a slice open"""
    m = len(prof); v = [(x + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), -z + r * math.sin(math.radians(a0 + (a1 - a0) * i / n)), y) for i in range(n + 1) for r, y in prof]
    f = [(i * m + k, (i + 1) * m + k, (i + 1) * m + k + 1, i * m + k + 1) for i in range(n) for k in range(m - 1)]
    o = mesh(v, f, c, glow)
    for p in o.data.polygons: p.use_smooth = m > 6
    return o
box(4, 0, 128, 50, '#6e5a45', top=-.3, h=5); box(4, 0, 128, 50, GRASS, top=0, h=.4)
# 1 and 2: containment building with the front cut away, the reactor and the steam generator inside
X = -38; box(X + 5.5, 0, 41, 34, NEW, top=.13, h=.2)
R = 14; dome = [(R, 0), (R, 17)] + [(R * math.cos(t), 17 + R * .75 * math.sin(t)) for t in [math.pi / 2 * i / 9 for i in range(1, 10)]]
inner = [(r * .93, y * .965) for r, y in dome]
lathe(X, 0, dome, WHITE, -20, 200); lathe(X, 0, inner, '#d3dbe1', -20, 200)
for a in (-20, 200):   # thickness of the cut wall
    c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); v = [(X + r * c, r * s, y) for r, y in dome + inner]; k = len(dome)
    mesh(v, [(i, i + 1, k + i + 1, k + i) for i in range(k - 1)], '#8d99a3')
lathe(X, 0, [(0, .3), (R * .93, .3)], '#8d99a3')
vx = X - 5; lathe(vx, 3, [(0, 1), (3.4, 1.4), (4, 3), (4, 12), (3.4, 14), (0, 15)], STEEL, 0, 180); lathe(vx, 3, [(0, 1.4), (3.3, 1.8), (3.6, 3), (3.6, 12), (0, 14.4)], '#4fb3e8', 0, 180, glow=.35)
for i in range(5): box(vx - 2.4 + i * 1.2, 3.6, .75, .75, YEL, top=9.4, h=6.2, glow=1.6)
for i in range(4): box(vx - 1.8 + i * 1.2, 3.6, .3, .3, INK, top=16.4, h=9)
gx = X + 6; lathe(gx, 1, [(0, 1), (2.6, 1.6), (2.6, 11), (3.5, 13), (3.5, 18), (0, 20)], STEEL)
pipe([(vx + 3.5, 10.5, 4), (gx - 2.4, 10.5, 3)], .75, HOT, .5); pipe([(gx - 2.4, 4, 3), (vx + 3.5, 4, 4)], .75, COOL)
# 3 and 4: steam to the turbine, and the generator on the same shaft
pipe([(gx, 19.6, 1), (gx, 21.6, 1), (X + 19, 21.6, 1), (X + 19, 8.6, 4), (-10, 8.6, 4)], .8, WHITE)
T = -6; box(T + 9, 0, 40, 34, NEW, top=.12, h=.2); box(T + 9, -14, 40, .8, WHITE, top=17, h=17); box(T + 9, -13.4, 40, .3, BUS, top=16, h=2.6); box(T + 9, -13.4, 36, .3, '#9cc7de', top=11, h=4)
for x in (T - 8, T - 1, T + 6, T + 15, T + 23): box(x, 4, 2, 7, '#8d99a3', top=4.2, h=4.2)
def turned(x0, x1, r0, r1, c, y=8, z=4, n=36):
    v = [(x, -z + r * math.cos(2 * math.pi * i / n), y + r * math.sin(2 * math.pi * i / n)) for x, r in ((x0, r0), (x1, r1)) for i in range(n)]
    mesh(v, [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)], c)
turned(T - 10, T + 27, .5, .5, INK)
for i in range(9): r = 1.7 + i * .32; turned(T - 6.5 + i * 1.55, T - 5.75 + i * 1.55, r, r, RED if i % 2 else STEEL)
turned(T + 12, T + 22, 4, 4, BUS); turned(T + 13, T + 13.8, 4.25, 4.25, YEL); turned(T + 20.2, T + 21, 4.25, 4.25, YEL)
pipe([(T + 4, 4, 5), (T + 4, 1.1, 8), (T + 4, 1.1, 14), (gx, 1.1, 14), (gx, 3, 3.6)], .7, COOL)
# cooling tower at the back, breathing out water vapour
tw = [(9 - 3.2 * math.sin(math.pi * min(1, i / 11)) - i * .12, i * 2.1) for i in range(13)]; lathe(-9, -20, tw, '#dfe4e7'); lathe(-9, -20, [(6.6, 25), (0, 24.4)], WHITE)
for x, y, z, r in ((-9, 28, -20, 5), (-6, 32, -20, 6), (-1, 35.5, -20, 5.4), (-12, 31.5, -20, 4)): bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=r, location=(x, -z, y)); o = bpy.context.object; o.data.materials.append(mat(WHITE, .25)); o.scale = (1, 1, .72)
# 5: out along the wires to the train
def pylon(x, z, h=20):
    for a, b in ((-1.6, -1.6), (1.6, -1.6), (1.6, 1.6), (-1.6, 1.6)): pipe([(x + a, 0, z + b), (x + a * .2, h, z + b * .2)], .16, INK)
    for y, w in ((h * .72, 4.6), (h * .92, 3.4)): box(x, z, .4, w * 2, INK, top=y, h=.3)
    for k in (.3, .55): w = 1.6 * (1 - k * .8); pipe([(x - w, h * k, z + w), (x + w, h * k, z + w)], .1, INK)
pylon(36, -8); pylon(56, -8)
for y, w in ((14.3, 4.4), (18.3, 3.2)):
    for s in (-1, 1): pipe([(T + 22, 9, 2)] + [(36 + 20 * i / 8, y - 5 * (i / 8) * (1 - i / 8), -8 + s * w) for i in range(9)] + [(67, y - .8, -8 + s * w)], .09, INK)
box(46, 13, 44, 8, NEW, top=.5, h=.6)
for o in (-.72, .72): box(46, 13 + o, 44, .16, INK, top=.7, h=.2)
for x in (36, 52.4): put('lrt_train', x, 13, rot=90, y=.72)
for i, x in enumerate((29, 45, 62)): pipe([(x, 0, 9.6), (x, 7.4, 9.6), (x, 7.4, 13)], .14, INK)
pipe([(25, 7, 13), (67, 7, 13)], .07, INK); pipe([(56, 13, -8), (62, 7.4, 9.6)], .09, INK)
for i in range(5): put('kl_pedestrians', 28 + i * 7.6, 18.5, rot=(90, -90)[i % 2], only=['Ped_Student', 'Ped_Wheelchair', 'Ped_Grandmother', 'Ped_Worker', 'Ped_Child'][i], y=0)
for x, z in ((62, -18), (48, -20), (30, -20), (64, 2), (-57, -16), (-57, 16)): put('malaysian_rain_tree', x, z, only='Rain_Tree', size=.6)
shoot(OUT, (3, 0, 11.5), 214, 10, 17, lens=62, size=(1600, 800), scale=SCALE, samples=SAMPLES)
bpy.context.view_layer.update()
for n, p in enumerate(((vx, 3, 12), (gx, 1, 9), (T - 1, 4, 13), (T + 17, 4, 13.5), (44, 13, 6)), 1):
    v = world_to_camera_view(sc, sc.camera, Vector((p[0], -p[1], p[2]))); print('STEP', n, round(v.x * 100, 1), round((1 - v.y) * 100, 1))
