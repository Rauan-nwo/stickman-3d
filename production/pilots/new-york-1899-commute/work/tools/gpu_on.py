"""Включить видеокарту для Cycles при рендере готового .blend (настройки устройства в файле не хранятся).
blender -b work/blender/platform-walk.blend --python work/tools/gpu_on.py -o <путь>/f_#### -F PNG -s 1 -e 120 -a"""
import bpy, os
prefs = bpy.context.preferences.addons['cycles'].preferences
for dev in ('OPTIX', 'CUDA'):
    try:
        prefs.compute_device_type = dev
        prefs.get_devices()
        break
    except Exception as e:
        print('[gpu] no', dev, e)
for d in prefs.devices:
    d.use = d.type != 'CPU'
bpy.context.scene.cycles.device = 'GPU'
if os.environ.get('NY_SPP'):
    bpy.context.scene.cycles.samples = int(os.environ['NY_SPP'])
print('[gpu]', prefs.compute_device_type, [(d.name, d.use) for d in prefs.devices])
if os.environ.get('NY_RES'):
    _x, _y = os.environ['NY_RES'].split('x')
    bpy.context.scene.render.resolution_x, bpy.context.scene.render.resolution_y = int(_x), int(_y)
