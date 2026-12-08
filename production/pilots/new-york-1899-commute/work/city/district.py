"""Детальный квартал Нью-Йорка 1899 года (Park Row, City Hall Park) для низких пролётов — уровень уличных сцен.
Запуск из корня пилота (после python -I work/city/prep_district.py):
  NY_VIEWS=row1,top NY_TAG=v1 blender -b --factory-startup --python work/city/district.py
  NY_SHOT=<имя из shots.json> NY_TAG=<папка> [NY_F0 NY_F1 NY_FSTEP] ...          # пролёт
Кадры — renders/district/<tag>/. Дома: work/city/dhouse.py, вехи: work/city/landmarks.py, сборщик: work/city/dkit.py."""
import bpy, json, math, os, sys, time
import numpy as np
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import dkit as DK
import dhouse as DH
from dkit import Mesh, Fr, prism, uvmat, flat
K = DK.K
ENV = os.environ.get
ROOT = K.ROOT
D = os.path.join(ROOT, 'assets', 'data')
T0 = time.time()
V = DH.V

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
J = json.load(open(os.path.join(D, 'district.json')))
Z = np.load(os.path.join(D, 'district.npz'))
CX, CY = J['center']

# ---------------------------------------------------------------- материалы
m = {
    'brick': [uvmat('brick_red', 'red_brick', 1.2, bump=0.5, val=0.9, desat=0.2, soot=0.4, flatten=0.4),
              uvmat('brick_orange', 'brick_wall_006', 2.3, bump=0.5, val=0.75, desat=0.3, soot=0.4, flatten=0.4),
              uvmat('brick_dark', 'brick_wall_10', 1.4, bump=0.5, val=1.1, desat=0.2, soot=0.4, flatten=0.55),
              uvmat('brick_old', 'brick_wall_001', 2.3, bump=0.5, val=0.95, desat=0.2, soot=0.4, flatten=0.5)],
    'ashlar': uvmat('ashlar', 'white_sandstone_blocks_02', 3.2, val=0.9, tint=(1.0, 0.96, 0.88), soot=0.45, bump=0.15, flatten=0.65),
    'buff': uvmat('buff_brick', 'brick_wall_001', 2.0, val=1.5, desat=0.7, tint=(1.0, 0.86, 0.66), soot=0.45, bump=0.3, flatten=0.6),
    'brown': uvmat('brownstone', 'stone_block_wall', 2.1, val=1.0, desat=0.3, tint=(0.66, 0.47, 0.37), flatten=0.4),
    'lime': uvmat('limestone', 'white_sandstone_blocks_02', 2.0, val=0.85, tint=(1.0, 0.95, 0.86), soot=0.4),
    'stone': uvmat('trim_stone', 'sandstone_blocks_08', 3.0, val=0.9, desat=0.25, soot=0.25, ground=0.2),
    'granite': uvmat('granite', 'white_sandstone_blocks_02', 2.6, val=0.8, desat=0.85, tint=(0.86, 0.88, 0.90), soot=0.45),
    'plaster': uvmat('painted_front', 'painted_plaster_wall', 2.5, desat=1.0, val=1.5, soot=0.45, bump=0.25),
    'slate': uvmat('slate', 'roof_slates_03', 3.0, val=0.75, soot=0.2, ground=0.0),
    'tankwood': uvmat('tank_wood', 'old_planks_02', 2.0, val=0.7, soot=0.3, ground=0.0),
    'paint': flat('paint', rough=0.55, var=0.25, soot=0.25, ground=0.15),
    'gold': flat('letters', rough=0.4),
    'iron': flat('iron', (0.02, 0.02, 0.022), rough=0.6, attr=False),
    'tin': flat('tin', rough=0.45, metal=0.6),
    'tar': flat('roof_tar', (0.075, 0.07, 0.068), rough=0.85, var=0.45),
    'glass': flat('glass', (0.05, 0.06, 0.07), rough=0.08, spec=0.8),
    'skyglass': flat('skylight_glass', (0.16, 0.19, 0.20), rough=0.25, attr=False, spec=0.7),
    'awning': DK.stripes('awning'),
}
M_COBBLE = uvmat('cobble', 'cobblestone_01', 1.3, bump=0.9, val=0.8, soot=0.35, ground=0.0, attr=False)
M_WALK = uvmat('sidewalk', 'granite_tile', 2.3, bump=0.5, val=0.85, desat=0.2, soot=0.25, ground=0.0, attr=False)
M_PIER = uvmat('pier_planks', 'weathered_planks', 2.0, val=0.7, soot=0.2, ground=0.0, attr=False)
M_YARD = flat('yard', (0.10, 0.085, 0.07), rough=0.95, attr=False, var=0.5)
M_GRASS = flat('grass', (0.075, 0.13, 0.04), rough=0.9, attr=False, var=0.45)
M_GRAVEL = uvmat('gravel', 'dirt', 2.5, val=1.25, desat=0.35, tint=(1.0, 0.95, 0.85), soot=0.1, ground=0.0, attr=False, flatten=0.4)
m['gilt'] = flat('gilt', rough=0.32, metal=1.0)
M_FARLAND = flat('far_land', (0.17, 0.15, 0.12), rough=0.95, attr=False, var=0.3)
M_FAR = DK.far_wall('far_wall')

# ---------------------------------------------------------------- дома
NMAX = int(ENV('NY_MAXH', '0'))
FAST = ENV('NY_FAST', '0') == '1'            # быстрый режим для доводки вех: без рядовых домов, дальнего города, моста и жизни улиц
import landmarks as LM
tall = [hs for hs in J['houses'] if hs['k'] == 1 and (hs['h'] >= 38.0 or hs['y'] < 1800)]
houses = [hs for hs in J['houses'] if not (hs['k'] == 1 and (hs['h'] >= 38.0 or hs['y'] < 1800))]
houses = [] if FAST else (houses[:NMAX] if NMAX else houses)
LM.fr_mats.update(m)
X = DH.Ctx(Mesh('towers'), m)
for i, hs in enumerate(tall):
    LM.specials(X, hs, np.random.default_rng(77 + i))
X.M.build()
CH = 700
for c0 in range(0, len(houses), CH):
    X = DH.Ctx(Mesh(f'houses_{c0 // CH}'), m)
    for i, hs in enumerate(houses[c0:c0 + CH]):
        DH.house(X, hs, np.random.default_rng(1000 + c0 + i))
    X.M.build()
print(f'[district] houses {len(houses)} built, {time.time() - T0:.1f} s')

# ---------------------------------------------------------------- дальний город призмами
pts, st_, fh, frnd, fy = Z['far_pts'].astype(np.float64), Z['far_start'], Z['far_h'], Z['far_rnd'], Z['far_y']
if FAST:
    pts, st_, fh, frnd, fy = pts[:0], st_[:1], fh[:0], frnd[:0], fy[:0]
cnt = np.diff(st_)
idx = np.arange(len(pts))
first, last = np.repeat(st_[:-1], cnt), np.repeat(st_[1:] - 1, cnt)
p0, p1 = pts, pts[np.where(idx == last, first, idx + 1)]
h = np.repeat(fh, cnt).astype(np.float64)
Lw = np.hypot(*(p1 - p0).T)
uo = np.repeat(frnd * 37.0, cnt)
z0 = np.zeros(len(pts))
MF = Mesh('far_city')
FCOL = np.array([(0.52, 0.33, 0.27), (0.55, 0.38, 0.30), (0.44, 0.31, 0.26), (0.48, 0.29, 0.24), (0.66, 0.62, 0.54), (0.52, 0.49, 0.45),
                 (0.46, 0.35, 0.29), (0.58, 0.44, 0.35)], dtype=np.float32)
fc = FCOL[(frnd * 7919).astype(np.int64) % len(FCOL)] * (0.75 + 0.35 * ((frnd * 131) % 1.0))[:, None]
MF.quads(np.stack([np.column_stack([p0, z0]), np.column_stack([p1, z0]), np.column_stack([p1, h]), np.column_stack([p0, h])], 1),
         np.stack([np.column_stack([uo, z0]), np.column_stack([uo + Lw, z0]), np.column_stack([uo + Lw, h]), np.column_stack([uo, h])], 1),
         M_FAR, np.repeat(fc, cnt, axis=0))
tarv = (0.55 + 0.6 * ((frnd * 517) % 1.0)).astype(np.float32)
for i in range(len(fh)):
    r = pts[st_[i]:st_[i + 1]]
    MF.ngon(np.column_stack([r, np.full(len(r), fh[i])]), r, m['tar'], (tarv[i],) * 3)
if len(fh):
    MF.build()

# ---------------------------------------------------------------- земля, вода, тротуары, парки
MG = Mesh('ground')


def tris(T, z, mat):
    T = np.asarray(T, dtype=np.float64).reshape(-1, 3, 2)
    for t in T:
        MG.ngon(np.column_stack([t, np.full(3, z)]), t, mat)


tris(Z['land'], 0.0, M_COBBLE)
tris(Z['piers'], -0.25, M_PIER)
tris(Z['other'], -0.3, M_FARLAND)
tris(Z['walk'], 0.16, M_WALK)
tris(Z['yard'], 0.18, M_YARD)
for r in J['blocks']:                                                      # бортовой камень
    r = np.array(r)
    n = len(r)
    r1 = np.roll(r, -1, 0)
    L = np.hypot(*(r1 - r).T)
    cu = np.cumsum(L) - L
    zz = lambda p, q: np.column_stack([p, np.full(n, q)])
    MG.quads(np.stack([zz(r, 0.0), zz(r1, 0.0), zz(r1, 0.16), zz(r, 0.16)], 1),
             np.stack([np.column_stack([cu, np.zeros(n)]), np.column_stack([cu + L, np.zeros(n)]),
                       np.column_stack([cu + L, np.full(n, 0.16)]), np.column_stack([cu, np.full(n, 0.16)])], 1), M_WALK)
for pk in J['parks']:
    if not pk['near']:
        tris(pk['t'], 0.2, M_GRASS)
tris(Z['paths'], 0.2, M_GRAVEL)
tris(Z['lawn'], 0.26, M_GRASS)
MG.build()

wm_, wnt, wb = DK._new('water')
wpos, _ = DK._pos(wnt)
wb.inputs['Base Color'].default_value = (0.012, 0.03, 0.035, 1)
wb.inputs['Roughness'].default_value = 0.12
wbump = wnt.nodes.new('ShaderNodeBump')
wbump.inputs['Strength'].default_value, wbump.inputs['Distance'].default_value = 0.35, 0.5
wnt.links.new(DK._noise(wnt, wpos, 0.35, 6.0), wbump.inputs['Height'])
wnt.links.new(wbump.outputs['Normal'], wb.inputs['Normal'])
MW = Mesh('water')
S = 30000.0
MW.quads([[(-S, -S, -1.6), (S, -S, -1.6), (S, S, -1.6), (-S, S, -1.6)]], [[(-S, -S), (S, -S), (S, S), (-S, S)]], wm_)
MW.build()

# ---------------------------------------------------------------- вехи
if ENV('NY_LANDMARKS', '1') == '1':
    try:
        import landmarks as LM
    except ImportError:
        LM = None
    if LM is not None:
        LM.build_all(m, J, globals())
        import bridge as BR
        if not FAST or ENV('NY_BRIDGE') == '1':
            BR.build_all(m, J, globals())
        if ENV('NY_LIFE', '1') == '1' and not FAST:
            import life as LF
            LF.build_all(m, J, Z, globals())

# ---------------------------------------------------------------- небо, солнце, дымка
world = bpy.data.worlds.new('sky')
scene.world = world
world.use_nodes = True
wn, wl = world.node_tree.nodes, world.node_tree.links
bg = next(n for n in wn if n.type == 'BACKGROUND')
env = wn.new('ShaderNodeTexEnvironment')
HDRI = ENV('NY_HDRI', 'kloofendal_48d_partly_cloudy_puresky')
env.image = bpy.data.images.load(os.path.join(ROOT, K.MAN[HDRI]['files']['hdr']))
tcw, mpw = wn.new('ShaderNodeTexCoord'), wn.new('ShaderNodeMapping')
wl.new(tcw.outputs['Generated'], mpw.inputs['Vector'])
wl.new(mpw.outputs['Vector'], env.inputs['Vector'])
wl.new(env.outputs['Color'], bg.inputs['Color'])
bg.inputs['Strength'].default_value = float(ENV('NY_SKY', '1.0'))
tmp = env.image.copy()
tmp.scale(512, 256)
px = np.empty(512 * 256 * 4, dtype=np.float32)
tmp.pixels.foreach_get(px)
lum = px.reshape(256, 512, 4)[..., :3] @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
r_, c_ = np.unravel_index(np.argmax(lum), lum.shape)
bpy.data.images.remove(tmp)
alpha = 2 * math.pi * ((c_ + 0.5) / 512 - 0.5)
az_h = math.atan2(math.sin(alpha), -math.cos(alpha))
# солнце: азимут по компасу (от севера по часовой) и высота; утро — с востока-юго-востока, длинные тени
SUN_AZ = math.radians(90.0 - float(ENV('NY_SUN_COMPASS', '112')))
SUN_EL = math.radians(float(ENV('NY_SUN_EL', '27')))
mpw.inputs['Rotation'].default_value = (0, 0, az_h - SUN_AZ)
sun_dir = Vector((math.cos(SUN_EL) * math.cos(SUN_AZ), math.cos(SUN_EL) * math.sin(SUN_AZ), math.sin(SUN_EL)))
sd = bpy.data.lights.new('sun', 'SUN')
sd.energy, sd.color, sd.angle = float(ENV('NY_SUN', '7.0')), (1.0, 0.86, 0.70), math.radians(1.2)
so = bpy.data.objects.new('sun', sd)
so.rotation_euler = sun_dir.to_track_quat('Z', 'Y').to_euler()
scene.collection.objects.link(so)
try:
    world.use_sun_shadow, world.sun_threshold = False, 1e6
except Exception as e:
    print('[district] world sun', e)

HAZE = float(ENV('NY_HAZE', '0.00012'))
if HAZE > 0:
    hm = bpy.data.materials.new('haze')
    hm.use_nodes = True
    hnt = hm.node_tree
    for n in list(hnt.nodes):
        if n.type != 'OUTPUT_MATERIAL':
            hnt.nodes.remove(n)
    vsn = hnt.nodes.new('ShaderNodeVolumeScatter')
    vsn.inputs['Density'].default_value = HAZE
    vsn.inputs['Anisotropy'].default_value = 0.5
    vsn.inputs['Color'].default_value = (0.90, 0.92, 1.0, 1)
    hnt.links.new(vsn.outputs[0], next(n for n in hnt.nodes if n.type == 'OUTPUT_MATERIAL').inputs['Volume'])
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(CX, CY, 345.0))
    hb = bpy.context.object
    hb.name, hb.scale = 'haze_box', (24000.0, 24000.0, 700.0)
    hb.data.materials.append(hm)

# ---------------------------------------------------------------- камера и рендер
cd = bpy.data.cameras.new('cam')
cam = bpy.data.objects.new('cam', cd)
scene.collection.objects.link(cam)
scene.camera = cam
cd.clip_start, cd.clip_end, cd.sensor_width = 0.5, 40000.0, 36.0

for name in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
    try:
        scene.render.engine = name
        break
    except TypeError:
        pass
E = scene.eevee
for attr, v in (('use_raytracing', True), ('taa_render_samples', int(ENV('NY_TAA', '32'))), ('use_shadows', True),
                ('shadow_ray_count', 2), ('shadow_step_count', 8), ('ray_tracing_method', 'SCREEN'),
                ('use_fast_gi', True), ('fast_gi_method', 'GLOBAL_ILLUMINATION'), ('fast_gi_distance', 12.0),
                ('volumetric_tile_size', ENV('NY_VTILE', '8')), ('volumetric_samples', int(ENV('NY_VSAMPLES', '96'))),
                ('volumetric_start', 2.0), ('volumetric_end', float(ENV('NY_VEND', '9000'))),
                ('volumetric_sample_distribution', 0.9), ('use_volumetric_shadows', ENV('NY_VSHADOW', '1') == '1'),
                ('volumetric_shadow_samples', 16), ('volumetric_ray_depth', 8)):
    try:
        setattr(E, attr, v)
    except Exception as e:
        print('[district] eevee skip', attr, e)
try:
    ro = E.ray_tracing_options
    ro.resolution_scale, ro.trace_max_roughness, ro.use_denoise = '1', 0.5, True
    E.shadow_pool_size = ENV('NY_SHADOW_POOL', '2048')
    sd.shadow_maximum_resolution = float(ENV('NY_SHADOW_RES', '0.05'))
    sd.use_shadow_jitter = True
except Exception as e:
    print('[district] rt/shadow', e)
vs = scene.view_settings
vs.view_transform = 'AgX'
try:
    vs.look = ENV('NY_LOOK', 'AgX - Medium High Contrast')
except Exception as e:
    print('[district] look', e)
vs.exposure = float(ENV('NY_EXPOSURE', '0.0'))
_rx, _ry = ENV('NY_RES', '1920x1080').split('x')
scene.render.resolution_x, scene.render.resolution_y = int(_rx), int(_ry)
scene.render.image_settings.file_format = 'PNG'
scene.render.fps = 24
scene.render.use_motion_blur = ENV('NY_MBLUR', '0') == '1'

VIEWS = {  # имя: (камера, цель, объектив мм) — метры от City Hall, x восток, y север
    'row1': ((-150, -330, 95), (60, -70, 25), 32),
    'row2': ((-90, -215, 48), (95, -60, 30), 30),
    'hall': ((-60, -250, 120), (0, 0, 10), 35),
    'roofs': ((150, -330, 60), (60, -150, 12), 40),
    'street': ((-128, -120, 6), (20, -105, 16), 28),
    'po': ((-300, -230, 55), (-105, -85, 18), 32),
    'world': ((-70, 20, 40), (95, -80, 45), 28),
    'hall2': ((-95, -120, 22), (0, -5, 14), 32),
    'bridge': ((230, -360, 75), (560, -520, 45), 30),
    'term': ((10, 15, 32), (125, -85, 14), 28),
    'el': ((205, -38, 15), (420, 20, 9), 30),
    'low': ((-10, -70, 3.2), (75, -62, 9), 24),
    'park': ((-120, -75, 14), (-10, -15, 10), 30),
    'pr': ((-95, -150, 26), (70, -75, 22), 28),
    'prb': ((-330, -330, 70), (-155, -188, 85), 30),
    'chapel': ((-180, -260, 40), (-275, -163, 25), 30),
    'top': ((CX, CY, 1500), (CX, CY, 0), 0),
}
SHOTS = {  # пролёты: число кадров, объектив, ключи (камера, цель)
    'fly1': dict(n=240, lens=26, keys=[((300, -250, 60), (110, -95, 30)), ((212, -150, 52), (40, -60, 26)), ((122, -40, 42), (-40, -30, 14))]),
    # вокруг парка: от часовни St. Paul мимо почтамта к City Hall, в конце — The World и Tribune за куполом ратуши
    'fly2': dict(n=240, lens=28, keys=[((-360, -265, 70), (-200, -160, 35)), ((-215, -55, 62), (-90, -85, 24)), ((-75, 30, 46), (45, -95, 36))]),
}


def spline(K_, s):
    """Catmull-Rom по ключам, s от 0 до 1."""
    K_ = np.asarray(K_, dtype=np.float64)
    n = len(K_) - 1
    x = min(max(s, 0.0), 1.0) * n
    i = min(int(x), n - 1)
    t = x - i
    p0, p1, p2, p3 = K_[max(i - 1, 0)], K_[i], K_[i + 1], K_[min(i + 2, n)]
    return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3)
for q in [q for q in ENV('NY_CUSTOM', '').split(';') if q]:               # свои виды: имя:x,y,z:x,y,z:объектив;…
    nm, cp, ca, ln = q.split(':')
    VIEWS[nm] = (tuple(float(v) for v in cp.split(',')), tuple(float(v) for v in ca.split(',')), float(ln))
json.dump(VIEWS, open(os.path.join(HERE, 'district_views.json'), 'w'), indent=1)


def set_cam(p, a, lens):
    cam.location = p
    if lens == 0:
        cd.type, cd.ortho_scale = 'ORTHO', float(ENV('NY_ORTHO', '1300'))
        cam.rotation_euler = (0, 0, 0)
    else:
        cd.type, cd.lens = 'PERSP', lens
        cam.rotation_euler = K.look_quat(p, a).to_euler()


TAG = ENV('NY_TAG', 'test')
OUT = os.path.join(ROOT, 'renders', 'district', TAG)
os.makedirs(OUT, exist_ok=True)
print(f'[district] scene ready, {time.time() - T0:.1f} s')
if ENV('NY_BLEND'):
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, ENV('NY_BLEND') + '.blend'))
for v in [q for q in ENV('NY_VIEWS', '').split(',') if q]:
    if ENV('NY_CAM') and v == 'custom':
        p = tuple(float(q) for q in ENV('NY_CAM').split(','))
        a = tuple(float(q) for q in ENV('NY_AIM').split(','))
        set_cam(p, a, float(ENV('NY_LENS', '35')))
    else:
        set_cam(*VIEWS[v])
    scene.render.filepath = os.path.join(OUT, v + '.png')
    t1 = time.time()
    bpy.ops.render.render(write_still=True)
    print(f'[district] view {v}: {time.time() - t1:.1f} s')
if ENV('NY_SHOT'):
    sh = SHOTS[ENV('NY_SHOT')]
    f0, f1, fs_ = int(ENV('NY_F0', '0')), int(ENV('NY_F1', str(sh['n'] - 1))), int(ENV('NY_FSTEP', '1'))
    for f in range(f0, f1 + 1, fs_):
        t = f / (sh['n'] - 1)
        s = 0.6 * t + 0.4 * (t * t * (3 - 2 * t))
        scene.frame_set(f)
        set_cam(tuple(spline([k[0] for k in sh['keys']], s)), tuple(spline([k[1] for k in sh['keys']], s)), sh['lens'])
        scene.render.filepath = os.path.join(OUT, f"{ENV('NY_SHOT')}_{f:04d}.png")
        t1 = time.time()
        bpy.ops.render.render(write_still=True)
        print(f'[district] frame {f}: {time.time() - t1:.1f} s', flush=True)
print(f'[district] done, {time.time() - T0:.1f} s')
