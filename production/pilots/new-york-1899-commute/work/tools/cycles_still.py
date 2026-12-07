"""Тот же кадр в Cycles (трассировка лучей) для сравнения с EEVEE.
blender -b work/blender/stair-test.blend --python work/tools/cycles_still.py -- <кадры через запятую> <сэмплы> <папка>"""
import bpy, sys, time, os
a = sys.argv[sys.argv.index('--') + 1:]
frames, spp, outd = [int(x) for x in a[0].split(',')], int(a[1]), a[2]
s = bpy.context.scene
s.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
for dev in ('OPTIX', 'CUDA'):
    try:
        prefs.compute_device_type = dev
        prefs.get_devices()
        break
    except Exception as e:
        print('[cy] no', dev, e)
for d in prefs.devices:
    d.use = d.type != 'CPU'
print('[cy] devices', [(d.name, d.type, d.use) for d in prefs.devices])
c = s.cycles
c.device = 'GPU'
c.samples = spp
c.use_adaptive_sampling = True
c.adaptive_threshold = 0.02
c.use_denoising = True
try:
    c.denoiser = 'OPTIX'
except Exception:
    c.denoiser = 'OPENIMAGEDENOISE'
c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.volume_bounces = 6, 3, 4, 1
c.volume_step_rate = 2.0
os.makedirs(outd, exist_ok=True)
for f in frames:
    s.frame_set(f)
    s.render.filepath = os.path.join(outd, f'cy_f{f:04d}.png')
    t = time.time()
    bpy.ops.render.render(write_still=True)
    print(f'[cy] frame {f}: {time.time() - t:.1f} s at {spp} spp')
