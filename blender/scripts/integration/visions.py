"""Pictures of the owner's stories (docs/OWNER-STORIES.md): the land under an elevated
highway, a highway that has to carry a train, flats with stacked parking, a walkway hung under the LRT, and trains built here. No brands anywhere.
  MODELS=<unpacked glbs> python visions.py NAME OUT.png [scale] [samples]
  NAME: lanes-now lanes-then station-now station-then shops-now shops-then deck-now deck-then flats-now flats-then walk-now walk-then rule trains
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

def flats(then):
    """Two slab blocks of public flats. Same blocks both years: only the parking changes."""
    box(0, 0, 112, 74, '#6e5a45', top=-.3, h=4); box(0, 0, 112, 74, GRASS, top=0, h=.4)
    for x, z, w, c in ((-20, -26, 62, '#f0e6d2'), (36, -26, 34, '#f0e6d2')):
        box(x, z, w, 11, c, top=33, h=33); box(x, z, w + 1, 12, RED if x < 0 else BUS, top=34, h=1)
        for f in range(11):
            box(x, z + 5.9, w - 5, 1.2, '#d5cbb6', top=f * 3 + 1.1, h=1.1); box(x, z + 5.56, w - 5, .1, '#5b6570', top=f * 3 + 2.7, h=1.6)
            for i in range(int((w - 6) / 6)):
                if (i * 7 + f * 3) % 5 < 2: box(x - w / 2 + 6 + i * 6, z + 6.55, 1.7, .08, (YEL, WHITE, BUS, RED, BIKE)[(i + f) % 5], top=f * 3 + 1.9, h=1.2)
        for s in (-1, 1): box(x + s * (w / 2 - 1), z + .6, 3, 12, RED if x < 0 else BUS, top=34, h=34)
    box(0, 33, 112, 7, ROAD, top=.05, h=.1); lines(-54, 56, 33, 6, 2.6, .16, y=.07)
    for x, r in ((-34, 90), (8, -90), (42, 90)): car(x, 33 + (1.7 if r > 0 else -1.7), r, y=.05)
    if not then:
        box(0, 4, 106, 42, '#a59d8c', top=.04, h=.2)
        for i in range(70): box(-51 + R() * 102, -15 + R() * 38, 1 + R() * 5, .8 + R() * 2.6, ('#b3ab9a', '#968e7e', '#8d8576')[i % 3], top=.05 + i * .0008, h=.05)
        for r in range(4):
            for i in range(20):
                if R() < .86: car(-49 + i * 5.1 + R() * .7, -12 + r * 10.4 + R(), 180 * (R() < .5) + R() * 10 - 5, y=.05)
        for i in range(3): ped(i + 2, -20 + i * 22, 3.4, 90, .05)
        tree(-51, 26, .4); tree(52, 26, .4)
        return
    # the cars, stacked, with a garden on the roof
    px, pz = -37, 6
    for f in range(5):
        y = f * 3.1
        box(px, pz, 28, 26, '#dfe3e6', top=y + .3, h=.45)
        for s in (-1, 1): box(px, pz + s * 13, 28, .3, (BUS, YEL, BIKE, YEL, BUS)[f], top=y + 1.3, h=1); box(px + s * 14, pz, .3, 26, (BUS, YEL, BIKE, YEL, BUS)[f], top=y + 1.3, h=1)
        if f < 4:
            for i in range(9): car(px - 12 + i * 3, pz + 9.6, 0, y=y + .3); car(px + 11, pz - 11 + i * 2.6, 90, y=y + .3) if i < 7 else None
        for x in (-13, -4.5, 4.5, 13):
            for z in (-12, 12): box(px + x, pz + z, .6, .6, WHITE, top=15, h=15) if f == 0 else None
    box(px, pz, 27, 25, DEEP, top=12.8, h=.2); box(px, pz, 24, 2.4, NEW, top=12.86, h=.1)
    for i in range(5): box(px - 10 + i * 5, pz + 7, 3.4, 6, '#8d5f3a', top=13.2, h=.4); box(px - 10 + i * 5, pz + 7, 2.8, 5.4, '#7bbf4a', top=13.7, h=.5)
    for x in (-10, 0, 10): tree(px + x, pz - 7, .26, 12.8)
    for i in range(4): ped(i, px - 9 + i * 6, pz + .4, 90, 12.86)
    box(px + 16, pz - 8, 4, 5, BUS, top=16.5, h=16.5)
    # and the ground they gave back
    box(15, 4, 74, 42, '#8cb765', top=.05, h=.2); box(15, -13.4, 74, 4, NEW, top=.1, h=.2); box(15, 23, 74, 4, NEW, top=.1, h=.2); box(12, 5, 3.6, 34, NEW, top=.09, h=.2); box(-17, 5, 3.6, 34, NEW, top=.09, h=.2)
    court(35, -3, 22, 13, .1)
    box(-3, -3, 20, 13, '#d9a35c', top=.1, h=.1); box(-4, -5, 8, 4, RED, top=.6, h=.5); box(-.5, -1, 4, 4, YEL, top=1.2, h=1.1); box(-8, 0, 3, 3, BUS, top=1.8, h=1.7)
    for x in (18, 30, 42): street('Pasar_Malam_Stall', x, 14, 0, 1.15, .1)
    street('Wakaf_Pavilion', -5, 14, 0, 1.4, .1); street('Wakaf_Pavilion', 5, 14.6, 0, 1.2, .1)
    for i, (x, z, r) in enumerate(((31, -3, 80), (35, -5, 200), (39, -1, 300), (33, 0, 20), (-6, 3, 60), (0, 2, 240), (3, -6, 320), (18, 18, 180), (22, 19, 150), (30, 18, 190), (41, 18, 170), (-8, 19, 90))): ped(i, x, z, r, .1)
    for i in range(9): ped(i, -14 + i * 7.4, 23 + R(), (90, -90)[i % 2], .1)
    for x in range(-14, 54, 9): tree(x, 27, .4); 
    for x, z in ((8.5, -8), (16, -8), (16, 8), (8, 9.4), (49, -10), (49, 6), (-13, 10), (24, 6)): tree(x, z, .42)

def walk(then):
    """An LRT line down the middle of a road. In 2036 a covered walk hangs under the beam."""
    Y = 15.5
    box(0, 0, 124, 66, '#6e5a45', top=-.3, h=4); box(0, 0, 124, 66, PAVE if not then else NEW, top=0, h=.4)
    for s in (-1, 1):
        box(0, s * 10.6, 124, 11, ROAD, top=.05, h=.1); lines(-60, 62, s * 10.6, 6, 2.6, .16, y=.07)
        if then: box(0, s * 14.2, 124, 3.4, BUS, top=.08, h=.1)
        for l in (7.6, 13.6) if not then else (8.4,):
            x = -57 + R() * 6
            while x < 58: car(x, s * l, -90 * s, y=.05); x += 7 + R() * 4 if not then else 17 + R() * 12
    # viaduct
    box(0, 0, 124, 8.6, '#cfd3d5', top=Y, h=1.3); box(0, 0, 124, 4, '#c3c7c9', top=Y - 1.3, h=1)
    for s in (-1, 1):
        box(0, s * 4.3, 124, .3, '#e4e6e7', top=Y + 1, h=1.2)
        for o in (-.72, .72): box(0, s * 2.1 + o, 124, .14, INK, top=Y + .16, h=.16)
    for x in range(-50, 61, 25): box(x, 0, 2.2, 2.2, '#c3c7c9', top=Y - 2, h=Y); box(x, 0, 2.6, 7, '#c3c7c9', top=Y - 1.3, h=1.4)
    for x in (-30, -13.6, 2.8): put('lrt_train', x, 2.1, rot=90, y=Y + .16)
    # shops and offices behind
    for i, (x, w, h, c) in enumerate(((-46, 26, 17, '#f0e6d2'), (-14, 30, 23, '#d8e3ea'), (20, 30, 19, '#f0d9b8'), (49, 22, 26, '#d8e3ea'))):
        box(x, -27, w, 10, c, top=h, h=h); box(x, -27, w + .6, 10.6, (RED, BUS, BIKE, YEL)[i], top=h + .8, h=.8); box(x, -21.9, w - 3, .2, '#7fb6d9', top=4, h=3.4)
        for f in range(1, int(h / 4)): box(x, -21.9, w - 3, .2, '#5f7f95', top=f * 4 + 3.4, h=1.9)
    if not then:
        box(0, 0, 124, 8, '#a59d8c', top=.07, h=.12)
        for i in range(40): box(-60 + R() * 120, -3 + R() * 6, 1 + R() * 3, .5 + R() * 1.6, ('#b3ab9a', '#8d8576')[i % 2], top=.09 + i * .001, h=.05)
        x = -57
        while x < 58:
            if abs((x + 50) % 25) > 3 and abs((x + 50) % 25 - 25) > 3: car(x, 0, 90 * (1 if R() < .5 else -1) + R() * 8, y=.08)
            x += 6.2
        for i in range(5): ped(i, -46 + i * 23, 19.5, (90, -90)[i % 2], .02)
        return
    W = 7
    for s in (-1, 1):
        box(0, s * 2.9, 124, 3.4, WHITE, top=W, h=.5); box(0, s * 2.9, 124, 3, '#e9c98e', top=W + .04, h=.08)
        box(0, s * 4.55, 124, .12, '#7fb6d9', top=W + 1.2, h=1.2); box(0, -4.3, 124, .7, DEEP, top=W + .75, h=.75)
        for x in range(-56, 60, 8): box(x, s * 4.4, .14, .14, WHITE, top=Y - 1.3, h=Y - 1.3 - W); box(x + 4, s * 2.6, 1.6, .3, '#ffe2a0', top=Y - 2.35, h=.12, glow=1.5)
    box(0, 0, 124, 2.4, WHITE, top=W, h=.5)
    # bikes on the near side, people on the far side, planters between them
    box(0, 2.75, 124, 3.1, BIKE, top=W + .08, h=.08); lines(-60, 62, 2.75, 5, 2, .14, y=W + .1)
    for x in range(-58, 62, 5): box(x, .95, 3.2, .4, DEEP, top=W + .7, h=.65)
    for i in range(9): put('kl_bicycle_rider', -54 + i * 13 + R() * 4, 2.75 + (.75 if i % 2 else -.75), rot=(-90, 90)[i % 2], y=W + .1)
    for i in range(20): ped(i, -57 + i * 6 + R() * 2, (-.6, -2.4, -3.2)[i % 3], (90, -90)[i % 2], W + .04)
    # the spiral that brings bikes down to the ground
    cx, cz, ro, ri, turns = -7, 24.6, 7.6, 4.6, 2.5; n = 60; vs, fs = [], []
    for i in range(n + 1):
        a = math.pi / 2 - i / n * turns * 2 * math.pi; y = W + .08 - (W - .02) * i / n
        for q, h in ((ri, 0), (ro, 0), (ro, -.45), (ri, -.45)): vs.append((cx + q * math.cos(a), -cz + q * math.sin(a), y + h))
        if i: k = 4 * i; fs += [(k - 4 + j, k - 4 + (j + 1) % 4, k + (j + 1) % 4, k + j) for j in range(4)]
        if i and i % 2 == 0:
            a0 = a; rail = [(cx + ro * math.cos(a0), cz - ro * math.sin(a0))]
            box(rail[0][0], rail[0][1], .12, .12, WHITE, top=y + 1.1, h=1.1)
    mesh(vs, fs + [f[::-1] for f in fs], BIKE)
    for i in range(5):
        a = math.pi / 2 - (.12 + i * .2) * turns * 2 * math.pi; y = W + .08 - (W - .02) * (.12 + i * .2)
        put('kl_bicycle_rider', cx + 6.1 * math.cos(a), cz - 6.1 * math.sin(a), rot=math.degrees(-a) + 180, y=y)
    box(cx, cz, 1, 1, WHITE, top=W - .4, h=W - .4); box(cx, 10.7, 3.4, 12.6, BIKE, top=W + .06, h=.5)
    # bridges straight into the buildings and lifts down to the bus stops
    for x in (-14, 34):
        box(x, -13, 5, 18, WHITE, top=W, h=.5); box(x, -13, 6, 18, BIKE, top=W + 4, h=.35)
        for s in (-1, 1): box(x + s * 2.5, -13, .12, 18, '#7fb6d9', top=W + 1.2, h=1.2)
        for i in range(3): ped(i + 1, x + (i % 2) - .5, -18 + i * 4.6, 180 * (i % 2), W + .04)
    for x in (-32, 18):
        box(x, 13, 5, 18, WHITE, top=W, h=.5); box(x, 13, 6, 18, BIKE, top=W + 4, h=.35); box(x, 23.6, 5, 4, BUS, top=W + 4.6, h=W + 4.6); box(x, 25.65, 2.2, .1, '#7fb6d9', top=W + 3.4, h=W + 3)
        for s in (-1, 1): box(x + s * 2.5, 13, .12, 18, '#7fb6d9', top=W + 1.2, h=1.2)
        for i in range(3): ped(i + 3, x + (i % 2) - .5, 8 + i * 4.6, 180 * (i % 2), W + .04)
        ped(5, x + 1, 28, 160, .02); ped(3, x - 3.6, 27, 120, .02)
    # shade path and green at ground level too
    box(0, 0, 124, 9, '#8cb765', top=.12, h=.12); box(0, 0, 124, 3.4, BIKE, top=.15, h=.12)
    for i in range(5): put('kl_bicycle_rider', -48 + i * 23, .7 * (-1) ** i, rot=(90, -90)[i % 2], y=.15)
    for x in range(-58, 62, 5): box(x, 3.7, 2.6, .9, DEEP, top=.8, h=.7); box(x, -3.7, 2.6, .9, DEEP, top=.8, h=.7)
    put('rapidkl_750_bus', -8, 14.2, rot=-90, y=.1); put('rapidkl_750_bus', 44, 14.2, rot=-90, y=.1); put('rapidkl_750_bus', 6, -14.2, rot=90, y=.1)
    for x in range(-56, 62, 12):
        if min(abs(x + 32), abs(x - 18)) > 5 and abs(x + 7) > 10: tree(x, 28.6, .4)
    for i in range(9): ped(i, -54 + i * 13, 22 + R(), (90, -90)[i % 2], .02)

def shops(then):
    """Rows of shop lots seen from above. Same shops both years: only the space between them changes."""
    box(-3, 3, 142, 118, '#6e5a45', top=-.3, h=4); box(-3, 3, 142, 118, '#8a8a84' if not then else GRASS, top=0, h=.4)
    row = lambda x, z, r: put('kl_shoplot_row', x, z, rot=r)
    for x in (-48, -23.9): row(x, -35, 90); row(x, -21, -90); row(x, 11, 90); row(x, 25, -90)
    for x in (18, 42.1): row(x, -35, 90); row(x, -21, -90)
    A, B, C = -49, -5, 41   # the three streets, and the avenue at x = -3
    if not then:
        for z, w in ((A, 16), (B, 21), (C, 21)): box(-3, z, 142, w, ROAD, top=.05, h=.1)
        box(-3, 3, 18, 118, ROAD, top=.055, h=.1); box(30, 18, 48, 25, ROAD, top=.053, h=.1); box(61, 3, 13.9, 118, ROAD, top=.056, h=.1); box(-67, 3, 13.9, 118, ROAD, top=.057, h=.1); box(-3, 57, 142, 10, GRASS, top=.07, h=.2)
        for z in (-28, 18): box(-36, z, 48, 3.6, '#6f7276', top=.05, h=.1)
        box(30, -28, 48, 3.6, '#6f7276', top=.05, h=.1)
        def bays(x0, x1, z, d, full=.93):
            x = x0 + 1.4
            while x < x1:
                box(x - 1.4, z, .12, 5, WHITE, top=.08, h=.04)
                if R() < full: car(x, z + R() * .4, d, y=.05)
                x += 2.8
        for x0, x1 in ((-60, -12), (6, 54)): bays(x0, x1, A + 5, 0); bays(x0, x1, B - 7.6, 180); bays(x0, x1, C - 7.6, 180) if x0 < 0 else None
        bays(-60, -12, B + 7.6, 0); bays(6, 54, B + 7.6, 0); bays(-60, 54, C + 7.6, 0, .8)
        for z in (12, 20, 28): bays(8, 53, z, 0 if z < 20 else 180, .9)
        # double-parked, and the ones going round looking for a space
        for z, s in ((B - 3.4, 1), (B + 3.4, -1), (C - 3.4, 1), (A, 1)):
            x = -57 + R() * 5
            while x < 56:
                if abs(x + 3) > 10: car(x, z, 90 * s, y=.05)
                x += 6 + R() * 9
        for z, s in ((B, 1), (C + 1.5, -1), (A - 4, -1)):
            for x in (-50, -30, -4, 17, 38): car(x + R() * 8, z, 90 * s, y=.05)
        for z in (-38, -24, 8, 24): car(-5.5, z, 0, y=.06); car(-.5, z + 9, 180, y=.06)
        for x in (-41, 24): ped(1, x, B - 1.6, 180, .06); ped(3, x + 1, B - 1.6, 180, .06)
        ped(5, -20, C - 1.6, 90, .06); ped(2, 12, 24, 0, .06)
        return
    # the middle street is for people. Bikes, seats and shade; vans use the back lanes
    box(-3, B, 142, 20.4, NEW, top=.1, h=.2); box(-3, B, 142, 3.2, BIKE, top=.12, h=.1); lines(-70, 66, B, 5, 2, .14, y=.14)
    box(-3, 3, 15, 118, NEW, top=.11, h=.2); box(-3, 3, 3.2, 118, BIKE, top=.13, h=.1)
    for z in (-28, 18): box(-36, z, 48, 3.6, '#6f7276', top=.08, h=.1); car(-30, z, 90, WHITE, .08)
    box(30, -28, 48, 3.6, '#6f7276', top=.08, h=.1); box(-67, 3, 13, 118, '#8cb765', top=.07, h=.2)
    # the outer streets keep a car lane each way and a bus lane
    for z, s in ((A, -1), (C, 1)):
        box(-3, z, 142, 17 if s > 0 else 14, NEW, top=.08, h=.2); box(-3, z + s * 1.5, 142, 10, ROAD, top=.1, h=.1); box(-3, z + s * 4.8, 142, 3.4, BUS, top=.12, h=.06); lines(-70, 66, z - s * .2, 6, 2.6, .16, y=.12)
        for x in (-52, -20, 22, 47): car(x + R() * 6, z - s * 1.9, 90 * s, y=.1)
        for x in range(-66, 64, 11):
            if abs(x + 3) > 9 and not (s > 0 and -24 < x < -11): tree(x, z - s * 6.4, .36)
        put('rapidkl_750_bus', -26 if s > 0 else 34, z + s * 4.8, rot=90 * s, y=.12); ramped(-3, z + s * 1.2, 9, 12, NEW, .3, 1.4)
        for i in range(5): box(-6.4 + i * 1.7, z + s * 1.2, .9, 8, WHITE, top=.32, h=.04)
    for x in (-15, -19.4): box(x, 33.2, 3.8, 5, BUS, top=.13, h=.1); box(x, 33.2, 1.4, 1.4, WHITE, top=.15, h=.04)
    car(-15, 33.2, 180, WHITE, .12); ped(5, -20, 31.4, 0, .12)
    put('kl_bus_shelter', -26, 50.6, rot=180, y=.08)
    for x in range(-58, 60, 9):
        if abs(x + 3) > 9: tree(x, B - 5.4, .4); tree(x + 4.4, B + 5.4, .4)
    for x in (-55, -37, -19, 11, 29, 47): street('Pasar_Malam_Stall', x + 1.5, B + 7.6, 180, 1.05, .1)
    for i, x in enumerate(range(-54, 56, 9)):
        if abs(x + 3) > 9:
            for d in (-1.3, 1.3): box(x + 4 + d, B - 7.4, .7, .7, '#a8713f', top=.55, h=.45)
            box(x + 4, B - 7.4, 1.1, 1.1, WHITE, top=.85, h=.12); street('Wakaf_Pavilion', x + 2, B + 3.4, 0, .75, .1) if i % 4 == 1 else None
    for z in range(-42, 38, 9):
        if abs(z - B) > 9: tree(-8.6, z, .36); tree(2.8, z + 4, .36)
    for i in range(34): ped(i, -66 + i * 3.9 + R() * 2, B + (-3.4, 3, -4.6, 8.4)[i % 4] + R(), (90, -90)[i % 2], .1)
    for i in range(12): ped(i + 2, (-6.3, .6)[i % 2], -40 + i * 7, (0, 180)[i % 2], .11)
    for i in range(8): put('kl_bicycle_rider', -60 + i * 16 + R() * 4, B + (.75 if i % 2 else -.75), rot=(-90, 90)[i % 2], y=.12)
    # the open lot: half stacked parking with shops' roofs of solar, half a square
    px, pz = 42, 18
    for f in range(4):
        y = f * 3.1; c = (BUS, YEL, BIKE, YEL)[f]
        box(px, pz, 23, 23, '#dfe3e6', top=y + .3, h=.45)
        for s in (-1, 1): box(px, pz + s * 11.5, 23, .3, c, top=y + 1.3, h=1); box(px + s * 11.5, pz, .3, 23, c, top=y + 1.3, h=1)
        for i in range(7): car(px - 9 + i * 3, pz + 8.4, 0, y=y + .3); car(px - 8.4, pz - 9 + i * 2.7, 90, y=y + .3)
        if not f:
            for a in (-10.5, 0, 10.5):
                for b in (-10.5, 10.5): box(px + a, pz + b, .6, .6, WHITE, top=12.2, h=12.2)
    box(px, pz, 23.6, 23.6, WHITE, top=12.7, h=.5)
    for i in range(6):
        for j in range(3): box(px - 9 + i * 3.6, pz - 7 + j * 7, 3, 5.4, '#1d3f72', top=13, h=.15)
    box(18, pz, 24, 24.6, '#8cb765', top=.1, h=.2); box(18, pz, 24, 3, NEW, top=.13, h=.1); box(18, pz, 3, 24.6, NEW, top=.135, h=.1)
    box(11, 11.6, 9, 7, '#d9a35c', top=.14, h=.1); box(9.6, 11, 4, 3, RED, top=.6, h=.5); box(13, 12.6, 2.6, 2.6, YEL, top=1.1, h=1)
    street('Wakaf_Pavilion', 25, 12, 0, 1.3, .1); street('Wakaf_Pavilion', 11, 25, 0, 1.3, .1)
    for x, z in ((7.6, 7.6), (28.6, 7.6), (7.6, 29), (28.6, 29), (24, 24), (20, 29)): tree(x, z, .42)
    for i, (x, z, r) in enumerate(((10, 14, 30), (13, 10, 200), (15, 13, 90), (18, 20, 0), (22, 18, 90), (24, 16, 200), (14, 18, 270), (18, 26, 180))): ped((i * 3) % 6, x, z, r, .13)
    for z in range(-52, 58, 9): tree(-68, z, .45); tree(62, z + 3, .45)

def lanes(then):
    """Goal 1. The same shops, flats and masjid in both years: only the road between them changes."""
    box(0, 0, 150, 92, '#6e5a45', top=-.3, h=4); box(0, 0, 150, 92, GRASS, top=0, h=.4)
    for i in range(6): put('kl_shoplot_row', -62 + i * 24.4, -26, rot=-90) if i != 3 else None
    for i in range(6): put('kl_shoplot_row', -62 + i * 24.4, 26, rot=90) if i in (0, 5) else None
    street('Surau_Landmark', 11.2, -29, 0, 1.25); box(11.2, -24, 20, 10, NEW, top=.05, h=.1)
    box(0, 28, 96, 14, '#8cb765', top=.06, h=.1); court(-32, 28, 17, 10, .12); street('Wakaf_Pavilion', -12, 28, 0, 1.4)
    for x in (8, 22): box(x, 29, 11, 8, '#f0e6d2', top=4.4, h=4.4); box(x, 29, 12, 9, '#c4553e', top=5, h=.6); box(x, 24.9, 8, .2, '#5f7f95', top=3, h=1.8)
    for x, z in ((-46, 24), (-20, 32), (-3, 25), (-3, 33), (34, 26), (42, 32)): tree(x, z, .42)
    for i, x in enumerate((-46, -12, 32, 58)):
        for f in range(7): box(x, -40, 20, 7, ('#f0e6d2', '#e2d6bf')[f % 2], top=(f + 1) * 3.1, h=3.1); box(x, -36.4, 18, .2, '#5f7f95', top=f * 3.1 + 2.4, h=1.3)
        box(x, -40, 20.6, 7.6, (RED, BUS, BIKE, YEL)[i], top=22.6, h=.9)
    for x, z in ((-3, -36), (22, -37), (-28, -37), (-72, -38), (71, -36), (-28, 36), (-47, 37), (10, 40), (48, 40), (-68, 40)): tree(x, z, .5)
    box(0, 0, 150, 40, PAVE, top=.12, h=.2); box(0, 0, 150, 28, ROAD, top=.14, h=.1); box(0, 0, 150, .8, '#cfd3d5', top=.4, h=.4)
    for s in (-1, 1): lines(-74, 74, s * 4.3, 6, 2.6, .16, y=.17)
    if not then:
        for s in (-1, 1):
            lines(-74, 74, s * 7.8, 6, 2.6, .16, y=.17)
            for l in (2.5, 6, 9.6):
                x = -72 + R() * 5
                while x < 71:
                    if s > 0 and l > 9 and -7 < x < 9: x = 9.5
                    car(x, s * l, 90 * s, y=.14); x += 5.9 + R() * 2
            for i in range(9): put('kl_motorbike_rider', -66 + i * 16 + R() * 6, s * (4.3 if i % 2 else 7.8), rot=90 * s, y=.14)
            for i in range(6): car(-60 + i * 22 + R() * 6, s * 15.6, 90 * s, y=.12)
        put('rapidkl_750_bus', 1, 9.6, rot=90, y=.14)
        for i in range(8): ped(i, -62 + i * 17, 18.4 if i % 2 else -18.4, (90, -90)[i % 2], .12)
        return
    for s in (-1, 1):
        box(0, s * 9.8, 150, 3.5, BUS, top=.16, h=.06); box(0, s * 12, 150, .5, DEEP, top=.95, h=.85)
        box(0, s * 13.7, 150, 2.8, YEL, top=.17, h=.08); box(0, s * 15.5, 150, .6, DEEP, top=.7, h=.6)
        box(0, s * 16.8, 150, 1.9, BIKE, top=.17, h=.08); box(0, s * 18.9, 150, 2.2, NEW, top=.18, h=.08)
        for l, g in ((2.5, 15), (6, 17)):
            x = -68 + R() * 9
            while x < 70:
                if abs(x - 34) > 6: car(x, s * l, 90 * s, y=.14)
                x += g + R() * 9
        for i in range(6): put('kl_motorbike_rider', -64 + i * 24 + R() * 8, s * 13.7, rot=90 * s, y=.17)
        for i in range(8): put('kl_bicycle_rider', -66 + i * 17 + R() * 6, s * 16.8, rot=90 * s, y=.17)
        for i in range(15): ped(i, -70 + i * 9.8 + R() * 3, s * 18.9, (90, -90)[i % 2], .18)
        for x in range(-70, 74, 12):
            if abs(x - 34) > 6: tree(x, s * 15.5, .3, .1)
    for x, s in ((-44, 1), (0, 1), (22, -1), (-58, -1)): put('rapidkl_750_bus', x, s * 9.8, rot=90 * s, y=.16)
    box(34, 0, 7.5, 34, '#c4553e', top=.24, h=.2)
    for i in range(16): box(34, -15.4 + i * 2.05, 5, 1, WHITE, top=.26, h=.05)
    for i in range(5): ped(i, 32.6 + (i % 3), -10 + i * 4.6, (0, 180)[i % 2], .25)

def station(then):
    """Goal 2. Nothing that stands today goes: the homes are built on the station car park."""
    box(0, 4, 156, 112, '#6e5a45', top=-.3, h=4); box(0, 4, 156, 112, GRASS, top=0, h=.4)
    for i in range(6): put('kl_shoplot_row', -61 + i * 24.4, -43, rot=-90)
    put('kl_station_grand', 0, -14, rot=90)
    for s in (-1, 1):
        box(s * 47.5, -14, 60, 10, '#d5d9db', top=8.4, h=1.4)
        for z in (-19, -9): box(s * 47.5, z, 60, .3, WHITE, top=9.3, h=1)
        for x in (32, 50, 68): box(s * x, -14, 2.4, 3, '#c3c7c9', top=7, h=7)
    box(0, 52, 156, 14, ROAD, top=.06, h=.2); lines(-76, 76, 52, 6, 2.6, .16, y=.09)
    for i in range(9): car(-72 + i * 17 + R() * 5, 49 if i % 2 else 55, (-90, 90)[i % 2], y=.06)
    if not then:
        box(0, 28, 150, 34, '#6f7276', top=.05, h=.2)
        for z, r in ((14.5, 0), (24, 180), (30, 0), (40, 180)):
            x = -72
            while x < 73:
                box(x - 1.5, z, .14, 5, WHITE, top=.08, h=.04)
                if R() < .92 and not (z < 16 and abs(x) < 5): car(x, z, r + R() * 3, y=.05)
                x += 3
        for i in range(6): ped(i, -30 + i * 11, 19 + (i % 2) * 16, 180, .06)
        return
    box(0, 28, 150, 34, NEW, top=.1, h=.2); box(0, 43.4, 156, 3.2, BUS, top=.12, h=.1); box(0, 40.4, 156, 2.4, BIKE, top=.13, h=.1)
    for n, x in (('TOD_Block_A', -46), ('TOD_Block_C', 46)): put('kl_tod_blocks', x, 24, only=n, size=.86, y=.1)
    for x in (-22, 22): box(x, 27, 11, 20, '#8cb765', top=.2, h=.2)
    for x, z in ((-25, 20), (-20, 27), (-25, 34), (25, 20), (20, 27), (25, 34), (-70, 20), (-70, 32), (70, 20), (70, 32), (-10, 36), (10, 36)): tree(x, z, .42, .1)
    for x, z in ((-20, 21), (20, 34)): street('Wakaf_Pavilion', x, z, 0, 1.2, .2)
    for x in (-11, 11): street('Pasar_Malam_Stall', x, 17, 0, 1.1, .1); street('Pasar_Malam_Stall', x, 24, 0, 1.1, .1)
    for x in (-30, 6, 52): put('rapidkl_750_bus', x, 43.4, rot=-90, y=.12)
    for i in range(34): ped(i, -9 + R() * 18, 13 + R() * 25, R() * 360, .12)
    for i in range(18): ped(i, -72 + i * 8.4, 37.6 + R(), (90, -90)[i % 2], .12)
    for i in range(9): put('kl_bicycle_rider', -68 + i * 16, 40.4, rot=(90, -90)[i % 2], y=.13)

if NAME.startswith('lanes'): lanes(NAME == 'lanes-then')
if NAME.startswith('station'): station(NAME == 'station-then')
if NAME.startswith('flats'): flats(NAME == 'flats-then')
if NAME.startswith('walk'): walk(NAME == 'walk-then')
if NAME.startswith('shops'): shops(NAME == 'shops-then')
if NAME == 'deck-now': under(0)
if NAME == 'deck-then': under(1)
if NAME == 'rule': rule()
if NAME == 'trains': trains()
CAM = {'lanes': ((-2, 0, 2), 190, 24, 40), 'station': ((0, 6, 6), 236, 20, 30), 'shops': ((1, 5, 1), 300, 20, 43), 'flats': ((-3, 0, 9), 212, 20, 28), 'walk': ((-3, 1, 8), 124, 22, 24), 'deck': ((0, -1, 4), 166, 20, 19), 'rule': ((2, 0, 3.4), 176, 32, 27), 'trains': ((0, -2, 4), 122, 22, 24)}
t, d, a, e = CAM[NAME.split('-')[0]]
shoot(OUT, t, d, a, e, lens=62, scale=SCALE, samples=SAMPLES)
