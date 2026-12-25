"""Pictures of the owner's stories (docs/OWNER-STORIES.md): the land under an elevated
highway, a highway that has to carry a train, and trains built here. No brands anywhere.
  MODELS=<unpacked glbs> python visions.py NAME OUT.png [scale] [samples]
  NAME: deck-now deck-then rule trains
"""
import sys, random
from kit import *
NAME, OUT = sys.argv[1], sys.argv[2]
SCALE = int(sys.argv[3]) if len(sys.argv) > 3 else 100
SAMPLES = int(sys.argv[4]) if len(sys.argv) > 4 else 40
random.seed(4); R = random.random
ROAD, PAVE, NEW, GRASS, DEEP, YEL, WHITE, BUS, BIKE, RED, INK = '#39414a', '#b8b3a6', '#eadfc8', '#7fa35c', '#4c8f55', '#f5b518', '#f4f5f5', '#0b55c4', '#11875f', '#d92332', '#1b2127'
CARS = ['#d92332', '#eef0f1', '#8b98a3', '#0b55c4', '#2f3a44', '#eef0f1', '#c9ccd0']
PEDS = ['Ped_Student', 'Ped_Worker', 'Ped_Grandmother', 'Ped_Child', 'Ped_Parent_Stroller', 'Ped_Wheelchair']
ped = lambda n, x, z, r=0, y=0.: put('kl_pedestrians', x, z, rot=r, only=PEDS[n % 6], y=y)
tree = lambda x, z, s=.55, y=0.: put('malaysian_rain_tree', x, z, only='Rain_Tree', size=s * (.9 + R() * .22), rot=R() * 360, y=y)
car = lambda x, z, r=0, c=None, y=0.: put('kl_sedan', x, z, rot=r, y=y, tint=c or CARS[int(R() * 7)])
street = lambda n, x, z, r=0, s=1., y=0.: put('malaysian_street_life', x, z, rot=r, size=s, only=n, y=y)
def lines(x0, x1, z, step, w, d, c=WHITE, y=.02):
    x = x0
    while x < x1: box(x, z, w, d, c, top=y, h=.04); x += step
def court(x, z, w, d, y=.06):
    box(x, z, w, d, '#2f7fc4', top=y, h=.06)
    for dx, dz, a, b in ((0, d / 2, w, .16), (0, -d / 2, w, .16), (w / 2, 0, .16, d), (-w / 2, 0, .16, d), (0, 0, .16, d)): box(x + dx, z + dz, a, b, WHITE, top=y + .02, h=.03)
    for s in (-1, 1):
        for dz in (-1.6, 1.6): box(x + s * w / 2, z + dz, .14, .14, WHITE, top=y + 2, h=2)
        box(x + s * w / 2, z, .14, 3.3, WHITE, top=y + 2.12, h=.14)

def deck(x0, x1, z, y, w, bus, cars):
    L, cx = x1 - x0, (x0 + x1) / 2
    box(cx, z, L, w, '#cfd3d5', top=y, h=1.5); box(cx, z, L, w - 1.2, ROAD, top=y + .05, h=.08)
    for s in (-1, 1): box(cx, z + s * w / 2, L, .4, '#e4e6e7', top=y + 1.05, h=1.6)
    box(cx, z, L, .6, '#e4e6e7', top=y + .95, h=.95)
    lanes = [2.4, 5.9, 9.4]
    for s in (-1, 1):
        if bus: box(cx, z + s * 9.4, L, 3.4, BUS, top=y + .08, h=.06)
        for l in (4.15, 7.65): lines(x0 + 2, x1, z + s * l, 7, 3, .16, y=y + .1)
        for k, l in enumerate(lanes):
            if bus and k == 2: continue
            x = x0 + 5 + R() * 6
            while x < x1 - 4: car(x, z + s * l, -90 * s, y=y + .07); x += (6.4 + R() * 3) if cars else (16 + R() * 14)
    x = x0 + 9
    while x < x1:
        box(x, z, 3, 3.4, '#c3c7c9', top=y - 1.5, h=y + 1); box(x, z, 3.2, w * .72, '#c3c7c9', top=y - 1.5, h=1.6); x += 30

def under(then):
    Y = 13.5
    box(0, 2, 124, 74, '#6e5a45', top=-3.2, h=4); box(0, -14, 124, 42, '#a59d8c' if not then else GRASS, top=0, h=3.4)
    # the river along the front
    box(0, 28, 124, 22, '#7f9a92' if not then else '#5f9fb8', top=-2.4, h=1)
    if not then:
        v = [(-62, -7, 0), (62, -7, 0), (62, -17, -2.4), (-62, -17, -2.4), (-62, -7, -3), (62, -7, -3), (62, -17, -3), (-62, -17, -3)]
        mesh(v, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], '#a39a78')
        for i in range(60): box(-60 + R() * 120, -32 + R() * 38, 1 + R() * 4, .6 + R() * 2.4, ('#b3ab9a', '#968e7e', '#8d8576')[i % 3], top=.03, h=.05)
        for r in range(3):
            for i in range(24):
                if R() < .7: car(-56 + i * 4.9 + R(), -24 + r * 10 + R(), 180 * (R() < .5) + R() * 14 - 7, y=.03)
        for x in (-40, -8, 29): box(x, 3.6, 3, 2, '#7a7264', top=.7, h=.7)
        ped(1, 14, 2.4, 60)
    else:
        for i, (z, y, c) in enumerate(((8.6, -.5, '#8cb765'), (11.6, -1.1, NEW), (14.6, -1.7, '#8cb765'))): box(0, z, 124, 3.2, c, top=y, h=2)
        for i in range(26): box(-60 + i * 4.8, 17.2, 2.4, .9, DEEP, top=-1.5, h=1.2)
        box(0, 4.4, 124, 5, NEW, top=.08, h=.2); box(0, -.4, 124, 3.4, BIKE, top=.07, h=.2); lines(-60, 62, -.4, 5, 2, .14, y=.09)
        for x in (-36.5, 23.5): court(x, -14, 24, 14)
        box(-6.5, -14, 22, 16, '#d9a35c', top=.05, h=.06)
        box(-7, -16, 9, 5, RED, top=.5, h=.5); box(-3, -11, 4, 4, YEL, top=1.1, h=1.1); box(-11, -10, 3, 3, BUS, top=1.7, h=1.7)
        for i in range(5): box(48 + 2 * (i % 3), -8 - i * 3, 7, 1.1, '#a8713f', top=.5, h=.5)
        for x, z, r in ((-42, -12, 80), (-37, -16, 200), (-31, -12, 300), (-34, -10, 20), (20, -15, 60), (26, -11, 240), (29, -17, 320), (18, -10, 130)): ped(0, x, z, r, .06)
        for i in range(12): ped(i, -56 + i * 10 + R() * 3, 3.4 + R() * 2, (90, -90)[i % 2], .08)
        for i, (x, r) in enumerate(((-50, 90), (-22, -90), (4, 90), (38, -90), (55, 90))): put('kl_bicycle_rider', x, -.4 + (.7 if r > 0 else -.7), rot=r, y=.07)
        street('Wakaf_Pavilion', -15, 7.6, 0, 1.2, -.4); street('Wakaf_Pavilion', 42, 7.6, 0, 1.2, -.4)
        street('Pasar_Malam_Stall', 50, -20, 0, 1.2); street('Mamak_Corner', 42, -21, 0, 1.1)
        for x in range(-58, 62, 11): tree(x, 8.2, .42, -.5)
    deck(-62, 62, -13, Y, 25, then, not then)
    if then:
        for x, r in ((-34, 90), (31, 90)): put('rapidkl_750_bus', x, -13 + 9.4, rot=90, y=Y + .1)
        put('rapidkl_750_bus', 6, -13 - 9.4, rot=-90, y=Y + .1)

def rule():
    box(0, 0, 124, 64, '#6e5a45', top=-.3, h=5); box(0, 0, 124, 64, GRASS, top=0, h=.4)
    box(0, 0, 124, 42, ROAD, top=.06, h=.1)
    box(0, 0, 124, 10.4, '#8f897c', top=.16, h=.2)
    for s in (-1, 1):
        box(0, s * 5.4, 124, .5, '#e4e6e7', top=1.1, h=1.1); box(0, s * 21, 124, .5, '#e4e6e7', top=1, h=1)
        for o in (-.72, .72): box(0, s * 2.7 + o, 124, .16, INK, top=.42, h=.2)
        x = -61
        while x < 62: box(x, s * 2.7, .5, 2.4, '#6b6256', top=.24, h=.1); x += 1.5
        box(0, s * 18.6, 124, 3.6, BUS, top=.09, h=.06)
        for l in (10.6, 14.2): lines(-60, 62, s * l, 7, 3, .16, y=.1)
        for l in (8.8, 12.4, 15.6):
            x = -56 + R() * 9
            while x < 58: car(x, s * l, -90 * s, y=.07); x += 12 + R() * 12
        for x in range(-52, 62, 26): box(x, s * 5.4, .25, .25, '#5b6570', top=6.6, h=6.6); box(x, s * 3.4, .16, 4.2, '#5b6570', top=6.6, h=.16)
    # station on a bridge over the lot: lifts both ends
    sx = 26
    box(sx, 0, 9, 56, WHITE, top=9.2, h=.9); box(sx, 0, 11, 58, BIKE, top=13.2, h=.5)
    for z in range(-26, 27, 13):
        for x in (-4, 4): box(sx + x, z, .3, .3, WHITE, top=12.8, h=3.8)
    for s in (-1, 1):
        box(sx, s * 27, 6, 5, BUS, top=13.6, h=13.6); box(sx, s * 27 + 2.55, 2.4, .1, '#7fb6d9', top=12, h=12)
        box(sx + s * 4.4, 0, .15, 49, '#7fb6d9', top=10.4, h=1.2)
    box(sx - 7, 0, 34, 1.5, NEW, top=1.25, h=1.05); box(sx, 0, 3, 1.4, WHITE, top=8.3, h=7)
    for i in range(8): ped(i, sx - 2 + (i % 2) * 3.4, -22 + i * 6, (0, 180)[i % 2], 9.2)
    put('lrt_train', -6, 2.7, rot=90, y=.42); put('lrt_train', -22.4, 2.7, rot=90, y=.42); put('lrt_train', -38.8, 2.7, rot=90, y=.42)
    put('lrt_train', 46, -2.7, rot=-90, y=.42); put('lrt_train', 29.6, -2.7, rot=-90, y=.42)
    put('rapidkl_750_bus', -14, 18.6, rot=90, y=.1); put('rapidkl_750_bus', 40, 18.6, rot=90, y=.1); put('rapidkl_750_bus', -40, -18.6, rot=-90, y=.1)
    box(0, 26, 124, 5, NEW, top=.1, h=.12)
    for i in range(9): ped(i, -54 + i * 12, 26 + R(), (90, -90)[i % 2], .1)
    for x in range(-56, 62, 14):
        if abs(x - sx) > 7: tree(x, 29.4, .42)
        tree(x + 5, -28, .55)

def trains():
    box(0, 0, 74, 46, '#6e5a45', top=-.3, h=3); box(0, 0, 74, 46, '#c9ccd0', top=0, h=.4)
    box(0, -21, 74, 1, '#eef0f1', top=15, h=15); box(0, -20.4, 74, .3, BUS, top=13.6, h=3); text('KERETA API BUATAN MALAYSIA', 0, -20.2, 12.1, 2, WHITE, 'south')
    for i in range(8): box(-31.5 + i * 9, -20.4, 6, .2, '#7fb6d9', top=8.4, h=4.4)
    for z, c in ((-12, YEL), (2, YEL)): 
        for o in (-3, 3): box(0, z + o, 72, .25, c, top=.03, h=.04)
    for o in (-.72, .72): box(0, -12 + o, 74, .16, INK, top=.16, h=.18)
    box(-9, 2, 56, 3, '#5b6570', top=.2, h=.2)
    put('lrt_train', -23, -12, rot=90, y=.15); put('lrt_train', -5, -12, rot=90, y=.15)
    # a bare shell, then a floor on wheels
    x = 18
    box(x, -12, 15, 2.8, '#aeb6bd', top=1.5, h=.5)
    for i in range(8):
        for s in (-1, 1): box(x - 7.2 + i * 2.06, -12 + s * 1.35, .3, .16, '#8b98a3', top=4.2, h=2.8)
        box(x - 7.2 + i * 2.06, -12, .3, 2.8, '#8b98a3', top=4.3, h=.2)
    for s in (-1, 1): box(x, -12 + s * 1.4, 15, .1, '#dfe3e6', top=2.5, h=1.1)
    for dx in (-5, 5): box(x + dx, -12, 3, 2, INK, top=1, h=.7)
    box(31, -12, 7, 2.8, '#aeb6bd', top=1.5, h=.5); box(31, -12, 3, 2, INK, top=1, h=.7)
    # gantry crane carrying a roof panel
    for dx in (12, 25):
        for z in (-16.6, -7.4): box(dx, z, .5, .5, YEL, top=9, h=9)
        box(dx, -12, .7, 10, YEL, top=9.6, h=.7)
    box(18.5, -12, 14, .5, YEL, top=9.9, h=.5); box(18.5, -12, 11, 2.8, WHITE, top=6.6, h=.25)
    for dx in (-4, 4): box(18.5 + dx, -12, .1, .1, INK, top=9.5, h=2.9)
    # the car line next to it: the skill we already have
    for i in range(7): car(-31 + i * 7.4, 2, 90, (RED, WHITE, BUS, '#8b98a3')[i % 4], y=.45); box(-31 + i * 7.4, 2, 5, 2.2, '#5b6570', top=.45, h=.3)
    # parts: wheels, doors, seats, ready on the shelf
    box(26, 1.6, 14, 3, '#8b98a3', top=.6, h=.2)
    for i in range(3): box(26, 1.6, 14, 2.6, '#5b6570', top=1.4 + i * 1.7, h=.15)
    for dx in (-6.8, 0, 6.8): box(26 + dx, 1.6, .25, 2.6, '#5b6570', top=5, h=5)
    for l in range(3):
        for i in range(6): box(20.4 + i * 2.25, 1.8, 1.5, 1.5, (BUS, YEL, RED, BIKE)[(i + l) % 4], top=2.4 + l * 1.7, h=1)
    for i, (x, z, r) in enumerate(((-28, -7.6, 180), (-14, -7.8, 180), (10, -8, 180), (22, -7.6, 180), (18, 5, 180), (30, 5.4, 180), (-20, 5.4, 180), (-4, 5.6, 180))): put('kl_pedestrians', x, z, rot=r, only=('Ped_Worker', 'Ped_Worker', 'Ped_Student', 'Ped_Worker')[i % 4])
    # the finished one rolls out at the front
    for o in (-.72, .72): box(0, 15 + o, 74, .16, INK, top=.16, h=.18)
    for x in (-24, -7.6, 8.8): put('lrt_train', x, 15, rot=90, y=.15)
    for i in range(6): ped(i, 20 + i * 2.2, 19.4 - (i % 2), 200)

if NAME == 'deck-now': under(0)
if NAME == 'deck-then': under(1)
if NAME == 'rule': rule()
if NAME == 'trains': trains()
CAM = {'deck': ((0, -1, 4), 166, 20, 19), 'rule': ((2, 0, 3.4), 176, 32, 27), 'trains': ((0, -2, 4), 122, 22, 24)}
t, d, a, e = CAM[NAME.split('-')[0]]
shoot(OUT, t, d, a, e, lens=62, scale=SCALE, samples=SAMPLES)
