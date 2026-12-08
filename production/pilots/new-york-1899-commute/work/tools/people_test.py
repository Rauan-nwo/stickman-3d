"""Проверка скелета и походки: замеры против норм ходьбы + ленты кадров и ролик сбоку/спереди.
blender -b --factory-startup --python work/tools/people_test.py -- <glb без расширения> <рост> <папка> [шаг] [stop]"""
import bpy, sys, os, math
import numpy as np
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'work', 'blender'))
import ny_people as P
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]
who, height, outd = a[0], float(a[1]), a[2]
step = float(a[3]) if len(a) > 3 else 0.40 * height
stop = len(a) > 4 and a[4] == 'stop'
KW = dict(woman=dict(side_blend=0.11, arm_x=0.125, skirt_comp=0.6, cloth_mode='envelope'), gentleman=dict(side_blend=0.08))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.fps = 24
rig = P.load(os.path.join(ROOT, 'assets', 'tex', 'models', 'hunyuan', who + '.glb'), who, height, sc.collection, **KW.get(who, {}))
G = P.RIGS[rig.data.name]
speed = step * (112 / 60.0) if who != 'woman' else step * (116 / 60.0)
F1 = 97
dist = speed * (F1 - 1) / 24
log = P.walk(rig, 1, F1, (0, 0), (0, -dist), 0.0, step=step, stop=stop, hold=24 if stop else 0)

# ---- замеры: стопа в опоре не должна ехать; колено, таз — против норм
def gp(bone, local):
    pb = rig.pose.bones[bone]
    return rig.matrix_world @ pb.matrix @ local
rest = {}
for s in 'LR':
    b = rig.data.bones['foot_' + s]
    inv = b.matrix_local.inverted()
    rest[s] = (inv @ Vector(G['heel'][s]), inv @ Vector(G['toe'][s]))
slip, pen, rows = 0.0, 0.0, []
prevp = {}
for r in log:
    sc.frame_set(r['f'])
    bpy.context.view_layer.update()
    for s in 'LR':
        mode, aa = r['mode' + s]
        heel, toe = gp('foot_' + s, rest[s][0]), gp('foot_' + s, rest[s][1])
        pen = max(pen, -min(heel.z, toe.z))
        if mode == 'st':
            pt = heel if (aa is None or aa < 0.5) else toe          # опорная точка: пятка, потом носок
            key = (s, 'h' if (aa is None or aa < 0.5) else 't')
            if key in prevp and prevp[key][0] == r['f'] - 1:
                slip = max(slip, (pt - prevp[key][1]).length)
            prevp[key] = (r['f'], pt.copy())
steady = [r for r in log if 8 <= r['f'] <= (60 if stop else F1)]
kn = np.array([r['kneeL'] for r in steady]); ph = np.array([r['phL'] for r in steady])
hp = np.array([r['hipL'] for r in steady]); pz = np.array([r['pel'][2] for r in steady]); px = np.array([r['pel'][0] for r in steady])
st = np.array([r['modeL'][0] == 'st' for r in steady])
def at(lo, hi, arr, fn):
    m = (ph >= lo) & (ph < hi)
    return fn(arr[m]) if m.any() else float('nan')
print('[check] --- %s, шаг %.2f м ---' % (who, step))
print('[check] скольжение опорной стопы, макс за кадр: %.1f мм (норма < 2)' % (slip * 1000))
print('[check] стопа ниже пола, макс: %.1f мм (норма < 5)' % (pen * 1000))
print('[check] колено: касание %.0f° (норма 0-8), пик в опоре %.0f° (10-20), перед отрывом %.0f° (30-45), пик в переносе %.0f° (55-70)'
      % (at(0.0, 0.03, kn, np.mean), at(0.06, 0.22, kn, np.max), at(0.58, 0.64, kn, np.mean), at(0.62, 0.9, kn, np.max)))
print('[check] бедро: вперёд %.0f° (норма 25-35), назад %.0f° (-5..-15)' % (hp.max(), hp.min()))
print('[check] таз: ход по высоте %.1f см (норма 3-6), вбок %.1f см (3-6)' % ((pz.max() - pz.min()) * 100, (px.max() - px.min()) * 100))
print('[check] опора %.0f%% цикла (норма 58-64)' % (100 * st.mean()))
print('[check] колено по фазам (каждые 5%%): ' + ' '.join('%.0f' % at(i / 20, (i + 1) / 20, kn, np.mean) for i in range(20)))

if os.environ.get('NY_NORENDER'):
    sys.exit(0)
# ---- картинки
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND')
bg.inputs[0].default_value = (0.55, 0.57, 0.6, 1); bg.inputs[1].default_value = 1.0
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sun.data.energy = 3
sun.rotation_euler = (math.radians(50), 0, math.radians(35)); sc.collection.objects.link(sun)
bpy.ops.mesh.primitive_plane_add(size=60)
gm = bpy.data.materials.new('g'); gm.use_nodes = True
bs = next(n for n in gm.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
ck = gm.node_tree.nodes.new('ShaderNodeTexChecker'); ck.inputs['Scale'].default_value = 120
ck.inputs['Color1'].default_value = (0.62, 0.63, 0.64, 1); ck.inputs['Color2'].default_value = (0.5, 0.51, 0.52, 1)
gm.node_tree.links.new(ck.outputs['Color'], bs.inputs['Base Color'])
bpy.context.object.data.materials.append(gm)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = 'ORTHO'; cam.data.ortho_scale = 2.3
for nm in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
    try:
        sc.render.engine = nm; break
    except TypeError:
        pass
sc.eevee.taa_render_samples = 8
sc.render.resolution_x, sc.render.resolution_y = 360, 480
os.makedirs(outd, exist_ok=True)
last = F1 + (24 if stop else 0)
for view, off in (('side', Vector((6, 0, 0))), ('front', Vector((0, -6, 0))), ('q', Vector((4.2, -4.2, 0)))):
    for f in range(1, last + 1):
        sc.frame_set(f)
        r = log[f - 1]
        c = Vector((0, -dist * 0 + r['pel'][1] * 0 + (-(P.RIGS[rig.data.name]['pel'][1]) * 0), 0.9))
        c.y = float(r['pel'][1]) if not stop else float(log[min(f, len(log)) - 1]['pel'][1])
        if view == 'side':
            c.y = round(c.y / 0.02) * 0.02
        cam.location = c + off + Vector((0, 0, 0.25))
        cam.rotation_euler = (c - cam.location).to_track_quat('-Z', 'Y').to_euler()
        sc.render.filepath = os.path.join(outd, f'{who}_{view}_{f:03d}.png')
        bpy.ops.render.render(write_still=True)
