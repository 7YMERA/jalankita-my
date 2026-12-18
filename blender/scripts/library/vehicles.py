"""Malaysian road vehicles: cars, MPV, pickup, taxi, bus variants, motorbikes, cargo bikes."""
import sys, os, random, math; sys.path.insert(0, os.path.dirname(__file__))
import kl; from kl import *

TYRE = lambda: mat("Tyre_Rubber", "#17191B", 0.9)
HUB = lambda: mat("Metal_Silver", STEEL, 0.25, 0.9)
GLASS = lambda: mat("Glass_Dark", "#18242F", 0.06, 0.5)
DARK = lambda: mat("Metal_Dark", "#2A2E33", 0.5, 0.6)
HEAD = lambda: mat("Emissive_Headlight", "#FFFFFF", 0.3, emit="#FFFFFF", es=2.0)
TAIL = lambda: mat("Emissive_Tail", RED, 0.4, emit="#FF2A2A", es=1.5)

def wheel(a, x, y, z, r, w):
    a.cyl(TYRE(), x, y, z, r, w, seg=18, rz=90, c=True)
    a.cyl(HUB(), x + (0.01 if x > 0 else -0.01), y, z, r * 0.55, w + 0.02, seg=10, rz=90, c=True)

def car(name, kind="hatch", color=COBALT, at=(0, 0, 0), ry=0, taxi=False):
    a = Asset(name, at, ry)
    D = {"hatch": (3.95, 1.68, 0.32, 0.82, 1.52, 0.95, 2.9, 0.30),
         "sedan": (4.60, 1.76, 0.32, 0.85, 1.45, 1.05, 2.75, 0.28),
         "mpv":   (4.40, 1.70, 0.34, 0.95, 1.68, 0.98, 2.8, 0.32),
         "pickup": (5.30, 1.85, 0.40, 1.00, 1.80, 1.35, 3.2, 0.36)}[kind]
    L, W, g, bh, H, cab_len, wb, r = D
    paint = mat("Car_Paint", color, 0.28, 0.35); trim = DARK()
    zf, zr = L / 2, -L / 2
    # lower body + hood/deck
    a.box(paint, 0, g, 0, W, bh - g, L)
    a.box(trim, 0, g - 0.1, 0, W - 0.2, 0.15, L - 0.3)                # underbody/bumper line
    # greenhouse
    if kind == "hatch":
        prof = [(-L * 0.36, bh), (-L * 0.40, H - 0.15), (-L * 0.30, H), (0.05 * L, H), (0.22 * L, bh + 0.05)]
    elif kind == "sedan":
        prof = [(-L * 0.33, bh), (-L * 0.25, H), (0.02 * L, H), (0.22 * L, bh)]
    elif kind == "mpv":
        prof = [(-L * 0.42, bh), (-L * 0.42, H - 0.1), (-L * 0.38, H), (0.10 * L, H), (0.24 * L, bh)]
    else:  # pickup cabin
        prof = [(-0.05 * L, bh), (-0.05 * L, H - 0.1), (0.02 * L, H), (0.16 * L, H), (0.28 * L, bh)]
    a.side(GLASS(), -W / 2 + 0.1, W / 2 - 0.1, prof) if False else a.side(GLASS(), prof, -W / 2 + 0.08, W / 2 - 0.08)
    a.side(paint, [(z, min(y + 0.0, H)) for z, y in prof][1:-1] and [(prof[1][0], prof[1][1] + 0.0), (prof[2][0], prof[2][1]), (prof[-2][0] if len(prof) > 4 else prof[2][0], prof[-2][1] if len(prof) > 4 else prof[2][1]), (prof[-2][0], prof[-2][1] - 0.06), (prof[1][0], prof[1][1] - 0.06)] if len(prof) > 3 else prof, -W / 2 + 0.12, W / 2 - 0.12) if False else None
    # roof panel
    za = max(p[0] for p in prof if p[1] >= H - 0.01); zb = min(p[0] for p in prof if p[1] >= H - 0.01)
    a.box(paint, 0, H - 0.03, (za + zb) / 2, W - 0.2, 0.06, za - zb + 0.05)
    # pillars
    for sx in (-1, 1):
        for p in prof:
            pass
    if kind == "pickup":
        a.box(paint, 0, bh - 0.05, -L * 0.36, W, 0.05, L * 0.3)      # tray floor
        for sx in (-1, 1): a.box(paint, sx * (W / 2 - 0.05), bh - 0.05, -L * 0.36, 0.1, 0.4, L * 0.3)
        a.box(paint, 0, bh - 0.05, -L * 0.5 + 0.05, W, 0.4, 0.1)
        a.box(trim, 0, 0.55, -L * 0.36, W - 0.3, 0.12, L * 0.28)
    # lights, grille, plate
    a.box(HEAD(), -W * 0.36, bh - 0.22, zf - 0.01, 0.4, 0.14, 0.05); a.box(HEAD(), W * 0.36, bh - 0.22, zf - 0.01, 0.4, 0.14, 0.05)
    a.box(TAIL(), -W * 0.38, bh - 0.2, zr + 0.01, 0.38, 0.14, 0.05); a.box(TAIL(), W * 0.38, bh - 0.2, zr + 0.01, 0.38, 0.14, 0.05)
    a.box(trim, 0, g + 0.2, zf - 0.01, W * 0.5, 0.2, 0.05)
    a.box(mat("Plate_White", "#F4F4F0", 0.5), 0, g + 0.06, zf + 0.02, 0.4, 0.12, 0.02)
    # bumpers, arches, door lines, skirts
    for zz in (zf, zr): a.box(trim, 0, g - 0.02, zz, W + 0.02, 0.22, 0.12)
    a.box(trim, 0, g, 0, W + 0.02, 0.09, L * 0.55)
    for sx in (-1, 1):
        for wz in (zf - (L - wb) / 2, zr + (L - wb) / 2): a.box(trim, sx * (W / 2 + 0.005), r * 1.35, wz, 0.02, 0.12, r * 2.4)
        a.box(trim, sx * (W / 2 + 0.01), bh - 0.45, 0, 0.01, 0.4, 0.02); a.box(trim, sx * (W / 2 + 0.01), bh - 0.45, L * 0.18, 0.01, 0.4, 0.02)
        for p in prof[1:-1]: a.box(trim, sx * (W / 2 - 0.1), bh, p[0], 0.05, max(0.05, p[1] - bh), 0.07)
    # mirrors
    for sx in (-1, 1): a.box(paint, sx * (W / 2 + 0.04), bh + 0.06, zf * 0.38, 0.1, 0.1, 0.16)
    # wheels
    for sx in (-1, 1):
        for wz in (zf - (L - wb) / 2, zr + (L - wb) / 2):
            wheel(a, sx * (W / 2 - 0.1), r, wz, r, 0.22)
    if taxi:
        a.box(mat("Taxi_Sign", "#FFF4C2", 0.4, emit="#FFF4C2", es=0.9), 0, H, (za + zb) / 2, 0.6, 0.14, 0.28)
    return a

def bus_variants():
    pass

def motorbike(a, x=0, z=0, ry=0, color=RED, rider=None, box=False):
    a.push(x, 0, z, ry)
    body = mat("Bike_Body", color, 0.35, 0.2); seat = mat("Seat_Tyres", "#1B1D20", 0.9); metal = HUB()
    # wheels
    for wz in (0.62, -0.62):
        a.cyl(seat, 0, 0.27, wz, 0.27, 0.1, seg=16, rz=90, c=True)
        a.cyl(metal, 0, 0.27, wz, 0.14, 0.12, seg=10, rz=90, c=True)
    # underbone frame/ body
    a.box(body, 0, 0.32, 0.0, 0.22, 0.3, 0.8, rx=0)
    a.box(body, 0, 0.55, 0.32, 0.26, 0.5, 0.18, rx=-22)           # leg shield / front
    a.box(body, 0, 0.5, -0.5, 0.26, 0.18, 0.45, rx=8)             # rear cowl
    a.box(seat, 0, 0.7, -0.1, 0.26, 0.1, 0.72)
    a.link(metal, (0, 0.28, 0.62), (0, 0.9, 0.36), 0.025)         # fork
    a.link(metal, (0, 0.95, 0.36), (0, 0.98, 0.36), 0.02)
    a.box(metal, 0, 0.96, 0.34, 0.66, 0.035, 0.035)               # handlebar
    a.box(HEAD(), 0, 0.88, 0.5, 0.18, 0.14, 0.08)
    a.box(TAIL(), 0, 0.62, -0.74, 0.14, 0.07, 0.04)
    a.link(metal, (0.12, 0.28, -0.1), (0.14, 0.2, -0.62), 0.03)   # exhaust
    for wz, ww in ((0.62, 0.17), (-0.62, 0.17)): a.box(body, 0, 0.5, wz, 0.12, 0.03, 0.42, rx=0)   # fenders
    for sx in (-1, 1):
        a.link(metal, (sx * 0.33, 0.96, 0.34), (sx * 0.36, 1.2, 0.3), 0.01, 4); a.box(metal, sx * 0.36, 1.18, 0.3, 0.1, 0.06, 0.02)   # mirrors
        a.cyl(metal, sx * 0.06, 0.27, 0.62, 0.012, 0.0, seg=4) if False else None
    for k in range(6): a.link(metal, (0.0, 0.27, 0.62), (0.0, 0.27 + 0.23 * math.cos(k * 1.047), 0.62 + 0.23 * math.sin(k * 1.047)), 0.006, 4)
    a.box(metal, 0, 0.66, -0.55, 0.04, 0.04, 0.5)                    # grab rail
    a.box(body, 0.0, 0.2, 0.05, 0.3, 0.12, 0.5)                      # floorboard
    if box:
        a.box(mat("Delivery_Box", EMERALD, 0.5), 0, 0.82, -0.62, 0.48, 0.5, 0.45)
        a.box(mat("Delivery_Lid", "#0A5F44", 0.5), 0, 1.3, -0.62, 0.5, 0.05, 0.47)
    if rider:
        person(a, 0, 0.78, -0.12, shirt=rider.get("shirt", COBALT), helmet=rider.get("helmet", GOLD), lean=1)
    a.pop()

def person(a, x, y, z, shirt=COBALT, helmet=GOLD, skin="#B7835B", lean=0, jeans="#2D3A52"):
    """Seated person: y = seat height, z = hips."""
    cloth = mat("Rider_Clothes", shirt, 0.8); sk = mat("Rider_Skin", skin, 0.7); hm = mat("Helmet", helmet, 0.3, 0.1)
    pants = mat("Rider_Jeans", jeans, 0.85); shoe = mat("Shoes", "#1B1D20", 0.8); visor = mat("Visor", "#18242F", 0.05, 0.5)
    tz = z + 0.1 * lean
    a.sph(cloth, x, y + 0.5, tz, 0.19, 0.3, 0.13, seg=10)                         # torso
    a.sph(cloth, x, y + 0.6, tz - 0.02 * lean, 0.23, 0.12, 0.12, seg=8)           # shoulders
    a.sph(pants, x, y + 0.08, z, 0.2, 0.1, 0.14, seg=8)                            # hips
    a.cyl(sk, x, y + 0.72, tz + 0.02, 0.045, 0.07, seg=8)                          # neck
    a.sph(sk, x, y + 0.84, tz + 0.04, 0.1, 0.12, 0.11, seg=10)                     # head
    a.sph(hm, x, y + 0.88, tz + 0.03, 0.135, 0.12, 0.14, seg=10)                   # helmet
    a.box(visor, x, y + 0.82, tz + 0.15, 0.17, 0.07, 0.03)
    for sx in (-1, 1):
        a.link(pants, (x + sx * 0.12, y + 0.05, z), (x + sx * 0.2, y - 0.08, z + 0.38), 0.07)
        a.link(pants, (x + sx * 0.2, y - 0.08, z + 0.38), (x + sx * 0.19, y - 0.48, z + 0.34), 0.055)
        a.box(shoe, x + sx * 0.19, y - 0.55, z + 0.38, 0.1, 0.07, 0.22)
        a.link(cloth, (x + sx * 0.22, y + 0.62, tz), (x + sx * 0.28, y + 0.42, tz + 0.2), 0.05)
        a.link(cloth, (x + sx * 0.28, y + 0.42, tz + 0.2), (x + sx * 0.25, y + 0.32, tz + 0.42), 0.04)
        a.sph(sk, x + sx * 0.25, y + 0.31, tz + 0.45, 0.04, seg=6)

def parked_motorbikes(n=5):
    a = Asset("KL_Motorbike_Row")
    cols = [RED, COBALT, "#1F2A33", EMERALD, "#E6E1D6", GOLD]
    for i in range(n):
        motorbike(a, i * 0.78, 0, ry=0, color=cols[i % len(cols)])
    return a

def delivery_rider():
    a = Asset("KL_Delivery_Rider")
    motorbike(a, 0, 0, color="#EEE9DD", rider=dict(shirt=EMERALD, helmet=GOLD), box=True)
    return a

def kapcai_family():
    a = Asset("KL_Moto_Family")
    motorbike(a, 0, 0, color=RED, rider=dict(shirt=COBALT, helmet=WHITE))
    # pillion
    person(a, 0, 0.78, -0.42, shirt=GOLD, helmet=RED, lean=0.6)
    return a

def cargo_bike():
    a = Asset("KL_Cargo_Bike")
    frame = mat("Bike_Frame", EMERALD, 0.4, 0.2); tyre = TYRE(); metal = HUB(); wood = mat("Timber_Warm", WOOD, 0.6)
    for wz in (0.95, -0.55):
        a.cyl(tyre, 0, 0.33, wz, 0.33, 0.06, seg=18, rz=90, c=True); a.cyl(metal, 0, 0.33, wz, 0.05, 0.08, seg=8, rz=90, c=True)
    a.link(frame, (0, 0.33, -0.55), (0, 0.75, -0.2), 0.025); a.link(frame, (0, 0.75, -0.2), (0, 0.45, 0.2), 0.03)
    a.link(frame, (0, 0.45, 0.2), (0, 0.33, 0.95), 0.025); a.link(frame, (0, 0.45, 0.2), (0, 0.95, 0.75), 0.025)
    a.box(metal, 0, 0.98, 0.75, 0.6, 0.03, 0.03)
    # cargo box
    a.box(wood, 0, 0.4, 0.55 + 0.55, 0.9, 0.3, 0.9) if False else None
    a.box(wood, 0, 0.35, 0.3 - 0.05, 0.0, 0.0, 0.0) if False else None
    a.box(wood, -0.4, 0.3, 1.2, 0.06, 0.5, 0.95); a.box(wood, 0.4, 0.3, 1.2, 0.06, 0.5, 0.95)
    a.box(wood, 0, 0.3, 1.66, 0.86, 0.5, 0.06); a.box(wood, 0, 0.3, 0.74, 0.86, 0.5, 0.06); a.box(wood, 0, 0.28, 1.2, 0.86, 0.04, 0.95)
    for sx in (-0.42, 0.42): a.cyl(tyre, sx, 0.25, 1.4, 0.25, 0.05, seg=14, rz=90, c=True)
    a.box(mat("Seat", "#1B1D20", 0.9), 0, 0.75, -0.3, 0.14, 0.05, 0.28)
    a.box(mat("Kid_Seat_Gold", GOLD, 0.5), 0, 0.42, 1.1, 0.5, 0.1, 0.5); a.sph(mat("Rider_Skin", "#B7835B", 0.7), 0, 0.8, 1.1, 0.11)
    a.sph(mat("Helmet_Red", RED, 0.3), 0, 0.88, 1.1, 0.12, 0.09, 0.12)
    return a

def e_scooter_rider():
    a = Asset("KL_Kick_Scooter")
    metal = HUB(); tyre = TYRE(); deck = mat("Scooter_Deck", "#1B1D20", 0.6)
    for wz in (0.45, -0.4): a.cyl(tyre, 0, 0.12, wz, 0.12, 0.06, seg=12, rz=90, c=True)
    a.box(deck, 0, 0.13, 0.0, 0.2, 0.04, 0.8); a.link(metal, (0, 0.13, 0.4), (0, 1.0, 0.38), 0.022); a.box(metal, 0, 1.0, 0.38, 0.5, 0.03, 0.03)
    cloth = mat("Rider_Clothes", GOLD, 0.8); sk = mat("Rider_Skin", "#C8956B", 0.7); pants = mat("Rider_Jeans", "#2D3A52", 0.85)
    a.box(cloth, 0, 0.9, 0.12, 0.34, 0.56, 0.2, rx=-6)
    a.sph(sk, 0, 1.58, 0.15, 0.1, 0.12, 0.11); a.sph(mat("Hair", "#1B1411", 0.9), 0, 1.64, 0.13, 0.11, 0.09, 0.12)
    for sx in (-1, 1):
        a.link(pants, (sx * 0.1, 0.9, 0.1), (sx * 0.1, 0.15, 0.1 - 0.15 * (sx > 0)), 0.06)
        a.link(cloth, (sx * 0.17, 1.4, 0.15), (sx * 0.24, 1.0, 0.38), 0.04)
    return a

def bikeshare_dock():
    a = Asset("KL_Bikeshare_Dock")
    conc = mat("Concrete", CONC, 0.9); metal = HUB(); frame = mat("Bike_Frame_Cobalt", COBALT, 0.4, 0.2); tyre = TYRE()
    a.box(conc, 0, 0, 0, 5.0, 0.05, 1.4)
    for i in range(5):
        x = -2.0 + i * 1.0
        a.box(metal, x, 0.05, 0.4, 0.06, 0.8, 0.06)
        # bike seen end-on-ish (parked along z)
        for wz in (-0.6, 0.55):
            a.cyl(tyre, x, 0.33 + 0.05, wz, 0.33, 0.05, seg=16, rz=90, c=True)
        a.link(frame, (x, 0.38, -0.6), (x, 0.8, -0.25), 0.025); a.link(frame, (x, 0.8, -0.25), (x, 0.55, 0.15), 0.025)
        a.link(frame, (x, 0.55, 0.15), (x, 0.38, 0.55), 0.025); a.link(frame, (x, 0.55, 0.15), (x, 1.0, 0.5), 0.025)
        a.box(metal, x, 1.0, 0.5, 0.5, 0.03, 0.03)
    # kiosk totem
    a.box(mat("Paint_Cobalt", COBALT, 0.4, 0.2), 2.6, 0.05, -0.2, 0.3, 1.6, 0.3)
    a.box(mat("Emissive_Amber", GOLD, 0.5, emit=GOLD, es=1.5), 2.6, 1.2, -0.04, 0.22, 0.3, 0.02)
    return a

if __name__ == "__main__":
    out = sys.argv[1]
    build_and_export(out, "kl_cars_pack", [
        lambda: car("KL_Hatch_Cobalt", "hatch", COBALT, at=(-12, 0, 0)),
        lambda: car("KL_Hatch_Red", "hatch", RED, at=(-8, 0, 0)),
        lambda: car("KL_Sedan_White", "sedan", "#ECECE6", at=(-4, 0, 0)),
        lambda: car("KL_Sedan_Taxi", "sedan", "#F2C230", at=(0, 0, 0), taxi=True),
        lambda: car("KL_MPV_Sand", "mpv", SAND, at=(4, 0, 0)),
        lambda: car("KL_Pickup_Emerald", "pickup", EMERALD, at=(8, 0, 0))])
    build_and_export(out, "kl_motorbike_pack", [parked_motorbikes, delivery_rider, kapcai_family])
    build_and_export(out, "kl_active_travel_pack", [cargo_bike, e_scooter_rider, bikeshare_dock])
