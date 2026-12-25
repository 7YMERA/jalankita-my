"""A drop-off wall beside a mall and station entrance, with the walkway running past it.
  MODELS=<unpacked glbs> python recycling.py OUT.png [scale] [samples]
"""
import bpy, math, sys
from mathutils import Vector
from kit import *

box(0, 0, 34, 20, '#6e5a45', top=-.12, h=1.4)
box(0, -1.5, 34, 17, '#e9dcc3', top=0, h=.14)
box(0, 8.5, 34, 3, '#39414a', top=-.06, h=.1)
box(0, 6.3, 34, .5, '#f5b518', top=.03, h=.04)
# the wall: a white panel under a deep canopy, one coloured opening per material
box(-1.5, -6, 19, 3, '#f4f5f5', top=4.3, h=4.3)
box(-1.5, -4.2, 20, 7, '#11875f', top=4.62, h=.32)
box(-1.5, -.75, 20, .16, '#0b55c4', top=4.75, h=.95)
text('KITAR SEMULA', -1.5, -.64, 4.27, .72, '#ffffff', 'south')
for x in (-11, 8): box(x, -.95, .22, .22, '#f4f5f5', top=4.3, h=4.3)
BINS = [('KERTAS', '#0b55c4'), ('PLASTIK', '#d92332'), ('TIN', '#8d969e'), ('KACA', '#11875f'), ('BAJU', '#f5b518')]
for i, (name, c) in enumerate(BINS):
    x = -9 + i * 3.75
    box(x, -4.46, 2.7, .12, c, top=1.95, h=1.35); box(x, -4.38, 2.2, .06, '#1b2127', top=1.72, h=.9)
    box(x, -4.44, 1.1, .1, '#1b2127', top=2.75, h=.6); box(x, -4.37, .94, .04, '#dbe8f4', top=2.67, h=.44, glow=.6)
    text(name, x, -4.4, .3, .46, '#14191f', 'south')
# clothes someone has just dropped in
for dx, c in ((-.6, '#d92332'), (0, '#e9dcc3'), (.55, '#0b55c4')): box(-9 + 4 * 3.75 + dx, -4.25, .5, .3, c, top=1.15, h=.3)
# the station or mall door beside it
box(12.6, -6, 8, 3, '#2f3a44', top=5.4, h=5.4); box(12.6, -4.42, 6.4, .1, '#7fb6d9', top=3.3, h=3.3, glow=.25)
for i in range(4): box(9.4 + i * 2.13, -4.34, .12, .12, '#f4f5f5', top=3.3, h=3.3)
text('MASUK', 12.6, -4.4, 4.2, .8, '#ffffff', 'south')
put('malaysian_rain_tree', -14.6, -5.4, only='Rain_Tree', size=.55); put('roadside_flower_planter', -12.4, 4.6, rot=90, size=.7); put('roadside_flower_planter', 11.5, 4.6, rot=90, size=.7)
for n, x, z, r in (('Ped_Grandmother', 5.4, -2.9, 180), ('Ped_Child', 6.5, -2.5, 180), ('Ped_Wheelchair', -5.2, -2.7, 180), ('Ped_Parent_Stroller', 1.2, 1.6, 90), ('Ped_Student', -8.4, 1.2, 90), ('Ped_Worker', 10.8, -1.2, 180)): put('kl_pedestrians', x, z, rot=r, only=n)
for x, c in ((4.4, '#d92332'), (-4.3, '#0b55c4')): box(x, -2.9, .5, .35, c, top=.62, h=.6)

sc = bpy.context.scene
w = bpy.data.worlds.new('w'); w.use_nodes = True; sc.world = w; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = lin('#dbe8f4'); bg.inputs[1].default_value = .95
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sun.data.energy = 2.6; sun.data.angle = .02; sun.data.color = (1, .95, .87); sun.rotation_euler = (math.radians(58), 0, math.radians(-28)); sc.collection.objects.link(sun)
r = sc.render; r.engine = 'CYCLES'; r.film_transparent = True; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 4
sc.cycles.samples = int(sys.argv[3]) if len(sys.argv) > 3 else 32
sc.view_settings.view_transform = 'Standard'; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'
r.resolution_x, r.resolution_y, r.resolution_percentage = 1600, 900, int(sys.argv[2]) if len(sys.argv) > 2 else 100
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.lens = 58
tgt = Vector((-.2, 1.6, 1.7)); a, e = math.radians(20), math.radians(19)
cam.location = tgt + 41 * Vector((-math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))); cam.rotation_euler = (tgt - cam.location).to_track_quat('-Z', 'Y').to_euler()
r.filepath = sys.argv[1]; bpy.ops.render.render(write_still=True)
