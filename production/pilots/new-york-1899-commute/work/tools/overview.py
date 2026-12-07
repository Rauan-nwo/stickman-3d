"""Диагностика: вид сцены снаружи. blender -b work/blender/stair-test.blend --python work/tools/overview.py -- x y z tx ty tz out.png"""
import bpy, sys
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]
p, t, out = Vector(map(float, a[0:3])), Vector(map(float, a[3:6])), a[6]
s = bpy.context.scene
cam = bpy.data.cameras.new('ov'); cam.lens = 24; cam.clip_end = 500
o = bpy.data.objects.new('ov', cam); s.collection.objects.link(o)
o.location = p; o.rotation_euler = (t - p).to_track_quat('-Z', 'Y').to_euler()
s.camera = o; s.frame_set(60)
s.render.resolution_percentage = 60; s.eevee.taa_render_samples = 8
for ob in bpy.data.objects:
    if ob.name.startswith('haze') and len(a) > 7: ob.hide_render = True
s.render.filepath = out
bpy.ops.render.render(write_still=True)
sun = bpy.data.objects.get('sun')
print('[ov] sun rot', tuple(round(x, 2) for x in sun.rotation_euler), 'energy', sun.data.energy, 'dir to sun', tuple(round(x, 2) for x in (sun.matrix_world.to_3x3() @ Vector((0, 0, 1)))))
