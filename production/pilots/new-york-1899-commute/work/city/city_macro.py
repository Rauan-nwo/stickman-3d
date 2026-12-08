"""Макет города с высоты: здания Манхэттена вырастают по году постройки (EEVEE).
  NY_YEARS=1899,2026 blender -b --factory-startup --python work/city/city_macro.py
Данные: assets/data/city.json (готовит work/city/prep_buildings.py), assets/data/borough-boundaries.geojson.
Рост задаёт модификатор геометрических узлов «grow»: вход Year; здание появляется в свой год и за GROW лет
поднимается до полной высоты. Кадры: renders/city/<NY_TAG>/y<год>.png"""
import bpy, json, math, os, random, time
import numpy as np
from mathutils import Vector

import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import FRONT, AXR, BAT, P, true_year, SITES, SPIRES, site_rect

ENV = os.environ.get
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = os.path.join(ROOT, 'assets', 'data')
LAT0, LON0 = 40.7128, -74.0060
KX, KY = 111320.0 * math.cos(math.radians(LAT0)), 110574.0
GROW = float(ENV('NY_GROW', '3.0'))

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
C = scene.collection

def mat(name, col, rough=0.8):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*col, 1)
    b.inputs['Roughness'].default_value = rough
    return m

HAZE_COL = (0.56, 0.64, 0.74)
HAZE_DIST = float(ENV('NY_HAZE_DIST', '26000'))     # м: на этом расстоянии дымка съедает ~63 %
HAZE_MAX = float(ENV('NY_HAZE_MAX', '1.0'))
YEAR_NODES = []                                      # узлы Value «Year» в материалах и узлах геометрии

def fog(m):
    """Воздушная дымка в самом материале: смешивание с цветом неба по расстоянию до камеры."""
    nt = m.node_tree
    out = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL')
    src = out.inputs['Surface'].links[0].from_socket
    cd = nt.nodes.new('ShaderNodeCameraData')
    m1 = nt.nodes.new('ShaderNodeMath'); m1.operation = 'MULTIPLY'; m1.inputs[1].default_value = -1.0 / (HAZE_DIST * HAZE_DIST)
    mq = nt.nodes.new('ShaderNodeMath'); mq.operation = 'MULTIPLY'      # квадрат: вблизи чисто, вдали плотно
    m2 = nt.nodes.new('ShaderNodeMath'); m2.operation = 'EXPONENT'
    m3 = nt.nodes.new('ShaderNodeMath'); m3.operation = 'SUBTRACT'; m3.inputs[0].default_value = 1.0
    m4 = nt.nodes.new('ShaderNodeMath'); m4.operation = 'MULTIPLY'; m4.inputs[1].default_value = HAZE_MAX
    em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (*HAZE_COL, 1)
    em.inputs['Strength'].default_value = float(ENV('NY_HAZE_LUM', '0.55'))
    mx = nt.nodes.new('ShaderNodeMixShader')
    L_ = nt.links.new
    L_(cd.outputs['View Distance'], mq.inputs[0]); L_(cd.outputs['View Distance'], mq.inputs[1])
    L_(mq.outputs[0], m1.inputs[0]); L_(m1.outputs[0], m2.inputs[0]); L_(m2.outputs[0], m3.inputs[1])
    L_(m3.outputs[0], m4.inputs[0]); L_(m4.outputs[0], mx.inputs['Fac'])
    L_(src, mx.inputs[1]); L_(em.outputs[0], mx.inputs[2]); L_(mx.outputs[0], out.inputs['Surface'])
    return m

def mnode(nt, op, a_, b_=None, c_=None):
    """Узел Math: аргументы — числа или выходы узлов."""
    n = nt.nodes.new('ShaderNodeMath'); n.operation = op
    for i, v in enumerate((a_, b_, c_)):
        if v is None:
            continue
        if isinstance(v, (int, float)):
            n.inputs[i].default_value = v
        else:
            nt.links.new(v, n.inputs[i])
    return n.outputs[0]

def noise(nt, vec, scale, detail=4.0, rough=0.55):
    n = nt.nodes.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail
    n.inputs['Roughness'].default_value = rough
    nt.links.new(vec, n.inputs['Vector'])
    return n.outputs['Fac']

def mixc(nt, fac, a_, b_):
    """Смешать два цвета: fac/a/b — числа, кортежи или выходы узлов."""
    n = nt.nodes.new('ShaderNodeMix'); n.data_type = 'RGBA'
    for key, v in (('Factor', fac), ('A', a_), ('B', b_)):
        if isinstance(v, (int, float)):
            n.inputs[key].default_value = v
        elif isinstance(v, tuple):
            n.inputs[key].default_value = (*v, 1)
        else:
            nt.links.new(v, n.inputs[key])
    return n.outputs['Result']

def bump(nt, bsdf, height, strength, dist):
    n = nt.nodes.new('ShaderNodeBump')
    n.inputs['Strength'].default_value = strength; n.inputs['Distance'].default_value = dist
    nt.links.new(height, n.inputs['Height']); nt.links.new(n.outputs['Normal'], bsdf.inputs['Normal'])

# ---------- суша и вода ----------
def simplify(ring, tol):
    out = [ring[0]]
    for p in ring[1:]:
        if abs(p[0] - out[-1][0]) + abs(p[1] - out[-1][1]) >= tol:
            out.append(p)
    return out

def land_mesh(name, rings, z, material):
    import bmesh
    bm = bmesh.new()
    for r in rings:
        if len(r) < 3:
            continue
        vs = [bm.verts.new((x, y, z)) for x, y in r]
        try:
            bm.faces.new(vs)
        except ValueError:
            pass
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    for f_ in bm.faces:                      # все грани лицом вверх, иначе свет и рельеф на них врут
        if f_.normal.z < 0:
            f_.normal_flip()
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(material)
    o = bpy.data.objects.new(name, me)
    C.objects.link(o)
    return o

LAND = json.load(open(os.path.join(D, 'land.json')))
MARKS = json.load(open(os.path.join(D, 'marks.json')))
def land_material():
    """Земля: лес и фермы, пока застройка не дошла; потом городской грунт. Год — узел Value «Year»."""
    m = bpy.data.materials.new('land')
    m.use_nodes = True
    nt = m.node_tree
    L_ = nt.links.new
    bs_ = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    bs_.inputs['Roughness'].default_value = 0.95
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ'); L_(geo.outputs['Position'], sep.inputs[0])
    def m_(op, a_, b_=None):
        n = nt.nodes.new('ShaderNodeMath'); n.operation = op
        for i, v in enumerate((a_, b_)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                n.inputs[i].default_value = v
            else:
                L_(v, n.inputs[i])
        return n.outputs[0]
    s_km = m_('DIVIDE', m_('ADD', m_('MULTIPLY', m_('SUBTRACT', sep.outputs['X'], BAT[0]), math.sin(AXR)),
                           m_('MULTIPLY', m_('SUBTRACT', sep.outputs['Y'], BAT[1]), math.cos(AXR))), 22.0 * 1000.0)
    fr = nt.nodes.new('ShaderNodeValToRGB')                      # s/22 км -> (год-1600)/400
    e = fr.color_ramp.elements
    v0, v1 = (FRONT[0][1] - 1600) / 400.0, (FRONT[-1][1] - 1600) / 400.0
    e[0].position, e[0].color = 0.0, (v0, v0, v0, 1)
    e[1].position, e[1].color = 1.0, (v1, v1, v1, 1)
    for s0, y0 in FRONT[1:-1]:
        el = e.new(s0 / 22.0); vv = (y0 - 1600) / 400.0; el.color = (vv, vv, vv, 1)
    L_(s_km, fr.inputs['Fac'])
    yn = nt.nodes.new('ShaderNodeValue'); yn.name = 'Year'; YEAR_NODES.append(yn)
    settled_ = m_('ADD', m_('MULTIPLY', fr.outputs['Color'], 400.0), 1600.0)
    # ColorRamp отдаёт цвет в линейном пространстве сцены — значения серого проходят без искажения
    ns = nt.nodes.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 0.004; ns.inputs['Detail'].default_value = 6.0
    L_(geo.outputs['Position'], ns.inputs['Vector'])
    built = nt.nodes.new('ShaderNodeClamp')
    L_(m_('DIVIDE', m_('SUBTRACT', m_('ADD', yn.outputs[0], m_('MULTIPLY', m_('SUBTRACT', ns.outputs['Fac'], 0.5), 30.0)),
                       settled_), 18.0), built.inputs['Value'])
    wild = nt.nodes.new('ShaderNodeValToRGB')                    # лес / луг / пашня пятнами
    w = wild.color_ramp.elements
    w[0].position, w[0].color = 0.30, (0.050, 0.085, 0.035, 1)
    w[1].position, w[1].color = 0.70, (0.13, 0.15, 0.065, 1)
    ns2 = nt.nodes.new('ShaderNodeTexNoise'); ns2.inputs['Scale'].default_value = 0.0015; ns2.inputs['Detail'].default_value = 8.0
    L_(geo.outputs['Position'], ns2.inputs['Vector']); L_(ns2.outputs['Fac'], wild.inputs['Fac'])
    mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'
    L_(built.outputs[0], mix.inputs['Factor']); L_(wild.outputs['Color'], mix.inputs['A'])
    # улицы и дворы — с лёгким разбросом тона
    ground = mixc(nt, noise(nt, geo.outputs['Position'], 0.02, 5.0), (0.085, 0.078, 0.070), (0.135, 0.122, 0.105))
    L_(ground, mix.inputs['B'])
    # за 70–0 лет до прихода города лес сменяют поля: лоскуты пашни и лугов
    vor = nt.nodes.new('ShaderNodeTexVoronoi'); vor.inputs['Scale'].default_value = 0.0065
    L_(geo.outputs['Position'], vor.inputs['Vector'])
    fcol = nt.nodes.new('ShaderNodeValToRGB')
    fe = fcol.color_ramp.elements
    fe[0].position, fe[0].color = 0.0, (0.20, 0.17, 0.08, 1)        # жнивьё
    fe[1].position, fe[1].color = 1.0, (0.10, 0.17, 0.05, 1)        # луг
    for pos_, c_ in ((0.35, (0.16, 0.19, 0.06, 1)), (0.6, (0.24, 0.20, 0.10, 1)), (0.8, (0.07, 0.12, 0.04, 1))):
        x_ = fe.new(pos_); x_.color = c_
    vsep = nt.nodes.new('ShaderNodeSeparateColor'); L_(vor.outputs['Color'], vsep.inputs[0])
    L_(vsep.outputs[0], fcol.inputs['Fac'])
    farm = nt.nodes.new('ShaderNodeClamp')
    L_(m_('DIVIDE', m_('SUBTRACT', m_('ADD', yn.outputs[0], m_('MULTIPLY', m_('SUBTRACT', ns2.outputs['Fac'], 0.5), 60.0)),
                       m_('SUBTRACT', settled_, 75.0)), 25.0), farm.inputs['Value'])
    wild2 = mixc(nt, farm.outputs[0], wild.outputs['Color'], fcol.outputs['Color'])
    L_(wild2, mix.inputs['A'])
    L_(mix.outputs['Result'], bs_.inputs['Base Color'])
    # холмы и кроны: рельефная тень только там, где ещё не город
    hgt = m_('MULTIPLY', m_('ADD', noise(nt, geo.outputs['Position'], 0.0012, 6.0), m_('MULTIPLY', noise(nt, geo.outputs['Position'], 0.03, 3.0), 0.25)),
             m_('SUBTRACT', 1.0, built.outputs[0]))
    bump(nt, bs_, hgt, 0.9, 60.0)
    return fog(m)

LM = land_material()
LAND_OBJS = []                                                   # (год появления, объект)
for i, lay in enumerate(LAND['layers']):
    o = land_mesh('land_%d' % lay['y'], lay['rings'], -0.6 + 0.1 * i, LM)
    LAND_OBJS.append((lay['y'] if i else -1e9, o))
PM = fog(mat('pier', (0.10, 0.09, 0.08), 0.9))
LAND_OBJS.append((LAND['piers']['y'], land_mesh('piers', LAND['piers']['rings'], -0.3, PM)))
if LAND['islands']:
    pass    # мелкие острова рисуются ниже общим материалом дальних берегов
def far_material():
    """Другие берега не моделируются: лес до XIX века, потом ровный нейтральный тон застроенной земли."""
    m = bpy.data.materials.new('land_far')
    m.use_nodes = True
    nt = m.node_tree
    bs_ = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); bs_.inputs['Roughness'].default_value = 0.95
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    yn = nt.nodes.new('ShaderNodeValue'); yn.name = 'Year'; YEAR_NODES.append(yn)
    n1 = noise(nt, geo.outputs['Position'], 0.0010, 7.0)
    wildc = mixc(nt, n1, (0.045, 0.080, 0.032), (0.115, 0.135, 0.058))
    townc = mixc(nt, noise(nt, geo.outputs['Position'], 0.004, 5.0), (0.080, 0.078, 0.070), (0.115, 0.108, 0.094))
    t_ = nt.nodes.new('ShaderNodeClamp')
    nt.links.new(mnode(nt, 'DIVIDE', mnode(nt, 'SUBTRACT', mnode(nt, 'ADD', yn.outputs[0], mnode(nt, 'MULTIPLY', n1, 80.0)), 1850.0), 70.0), t_.inputs['Value'])
    nt.links.new(mixc(nt, t_.outputs[0], wildc, townc), bs_.inputs['Base Color'])
    bump(nt, bs_, mnode(nt, 'MULTIPLY', n1, mnode(nt, 'SUBTRACT', 1.0, t_.outputs[0])), 0.9, 60.0)
    return fog(m)

FARM = far_material()
land_mesh('land_other', LAND['other'], -0.8, FARM)
if LAND['islands']:
    land_mesh('land_islands', LAND['islands'], -0.4, FARM)

def water_material():
    """Вода: пятна ветра, рябь (блик солнца ложится дорожкой), у берега не моделируется."""
    m = bpy.data.materials.new('water')
    m.use_nodes = True
    nt = m.node_tree
    bs_ = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    wind = noise(nt, geo.outputs['Position'], 0.00045, 5.0, 0.6)
    nt.links.new(mixc(nt, wind, (0.008, 0.026, 0.040), (0.020, 0.052, 0.068)), bs_.inputs['Base Color'])
    rg = nt.nodes.new('ShaderNodeMapRange')
    rg.inputs['To Min'].default_value, rg.inputs['To Max'].default_value = 0.10, 0.34
    nt.links.new(wind, rg.inputs['Value']); nt.links.new(rg.outputs['Result'], bs_.inputs['Roughness'])
    for k_ in ('Specular IOR Level',):
        if k_ in bs_.inputs:
            bs_.inputs[k_].default_value = 0.7
    waves = mnode(nt, 'ADD', noise(nt, geo.outputs['Position'], 0.012, 4.0, 0.6), mnode(nt, 'MULTIPLY', noise(nt, geo.outputs['Position'], 0.07, 3.0, 0.6), 0.5))
    bump(nt, bs_, waves, float(ENV('NY_WAVES', '0.35')), 4.0)
    return fog(m)

wm = water_material()
bpy.ops.mesh.primitive_plane_add(size=160000, location=(2000, 6000, -2.0))
bpy.context.object.name = 'water'
bpy.context.object.data.materials.append(wm)

# ---------- здания одним мешем ----------
city = json.load(open(os.path.join(D, 'city.json')))
B = city['buildings']
co, loops, lstart, ltotal = [], [], [], []
a_yr, a_hh, a_top, a_rnd, a_end = [], [], [], [], []
random.seed(7)
nv = 0

def prism(r, n, h, yr, end, rnd):
    global nv
    for x, y in r:
        co.append((x, y, 0.0))
    for x, y in r:
        co.append((x, y, h))
    a_yr.extend([yr] * (2 * n)); a_hh.extend([h] * (2 * n)); a_rnd.extend([rnd] * (2 * n))
    a_end.extend([end] * (2 * n))
    a_top.extend([0.0] * n + [1.0] * n)
    for i in range(n):
        j = (i + 1) % n
        lstart.append(len(loops)); ltotal.append(4)
        loops.extend([nv + i, nv + j, nv + n + j, nv + n + i])
    lstart.append(len(loops)); ltotal.append(n)
    loops.extend([nv + n + i for i in range(n)])
    nv += 2 * n

LY = MARKS['land_year']
SPIRE_OBJS = []
for bi, b in enumerate(B):
    r = b['r']
    n = len(r)
    if n < 3:
        continue
    area = sum(r[i][0] * r[(i + 1) % n][1] - r[(i + 1) % n][0] * r[i][1] for i in range(n))
    if area < 0:
        r = r[::-1]
    h, yr = b['h'], b['y'] or 1900
    yr = true_year(yr, h, sum(q[0] for q in r) / n, sum(q[1] for q in r) / n)
    yr = max(yr, LY[bi])                     # дом не раньше суши под ним
    _cx, _cy = sum(q[0] for q in r) / n, sum(q[1] for q in r) / n
    for sp in SPIRES:                        # церковь: неф своей высоты, башня со шпилем — отдельной вехой
        _px, _py = P(sp[0], sp[1])
        if abs(_cx - _px) < 35.0 and abs(_cy - _py) < 35.0 and h > 50.0:
            _a = np.array(r, dtype=float)
            _c = _a.mean(axis=0)
            _w, _v = np.linalg.eigh(np.cov((_a - _c).T))
            _ax = _v[:, int(np.argmax(_w))]
            if (_ax[0] < 0) == (sp[3] == 'E'):
                _ax = -_ax
            _t = ((_a - _c) @ _ax).max() - sp[4] / 2
            SPIRE_OBJS.append((_c + _ax * _t, sp, yr))
            h = sp[2]
            break
    prism(r, n, h, yr, 9999.0, random.random())
n_real = len(lstart)
# рядовая застройка эпохи на месте нынешних домов (work/city/prep_fabric.py) — ИЛЛЮСТРАТИВНО
FAB = np.load(os.path.join(D, 'fabric.npz'))
for r4, (y0_, y1_, h_, rnd_, *_) in zip(FAB['rects'].tolist(), FAB['meta'].tolist()):
    prism(r4, 4, h_, y0_, y1_, rnd_)
print('[city] faces: real', n_real, 'fabric', len(lstart) - n_real)
me = bpy.data.meshes.new('city')
me.vertices.add(nv)
me.loops.add(len(loops))
me.polygons.add(len(lstart))
me.vertices.foreach_set('co', np.array(co, dtype=np.float32).ravel())
me.loops.foreach_set('vertex_index', np.array(loops, dtype=np.int32))
me.polygons.foreach_set('loop_start', np.array(lstart, dtype=np.int32))
me.polygons.foreach_set('loop_total', np.array(ltotal, dtype=np.int32))
me.update(calc_edges=True)
me.validate()
for nm, arr in (('yr', a_yr), ('hh', a_hh), ('top', a_top), ('rnd', a_rnd), ('end', a_end)):
    at = me.attributes.new(nm, 'FLOAT', 'POINT')
    at.data.foreach_set('value', np.array(arr, dtype=np.float32))
print('[city] verts', nv, 'faces', len(lstart))

cm = bpy.data.materials.new('city')
cm.use_nodes = True
nt = cm.node_tree
bs = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
ay = nt.nodes.new('ShaderNodeAttribute'); ay.attribute_name = 'yr'
ar = nt.nodes.new('ShaderNodeAttribute'); ar.attribute_name = 'rnd'
mr = nt.nodes.new('ShaderNodeMapRange')
mr.inputs['From Min'].default_value, mr.inputs['From Max'].default_value = 1600.0, 2026.0
nt.links.new(ay.outputs['Fac'], mr.inputs['Value'])
YP = lambda y: (y - 1600.0) / 426.0
def ramp_(stops):
    r_ = nt.nodes.new('ShaderNodeValToRGB')
    e_ = r_.color_ramp.elements
    e_[0].position, e_[0].color = YP(stops[0][0]), (*stops[0][1], 1)
    e_[1].position, e_[1].color = YP(stops[-1][0]), (*stops[-1][1], 1)
    for y_, c_ in stops[1:-1]:
        x_ = e_.new(YP(y_)); x_.color = (*c_, 1)
    nt.links.new(mr.outputs['Result'], r_.inputs['Fac'])
    return r_
# два тона стен на эпоху (дом берёт смесь по своему случайному числу) и тон крыши
wall_a = ramp_([(1620, (0.30, 0.19, 0.10)), (1760, (0.33, 0.13, 0.08)), (1850, (0.30, 0.11, 0.07)), (1895, (0.34, 0.15, 0.09)),
                (1915, (0.52, 0.42, 0.30)), (1935, (0.55, 0.50, 0.42)), (1965, (0.42, 0.42, 0.40)), (2000, (0.20, 0.30, 0.38)),
                (2026, (0.24, 0.36, 0.46))])
wall_b = ramp_([(1620, (0.46, 0.38, 0.24)), (1760, (0.45, 0.30, 0.18)), (1850, (0.24, 0.15, 0.11)), (1895, (0.44, 0.33, 0.24)),
                (1915, (0.36, 0.17, 0.11)), (1935, (0.40, 0.24, 0.16)), (1965, (0.62, 0.60, 0.56)), (2000, (0.46, 0.47, 0.47)),
                (2026, (0.36, 0.44, 0.50))])
roof = ramp_([(1620, (0.26, 0.10, 0.06)), (1760, (0.12, 0.085, 0.07)), (1850, (0.055, 0.052, 0.050)), (1900, (0.050, 0.048, 0.046)),
              (1960, (0.085, 0.082, 0.078)), (2026, (0.20, 0.20, 0.19))])
m1 = nt.nodes.new('ShaderNodeMath'); m1.operation = 'MULTIPLY'; m1.inputs[1].default_value = 7.13
m2 = nt.nodes.new('ShaderNodeMath'); m2.operation = 'FRACT'
nt.links.new(ar.outputs['Fac'], m1.inputs[0]); nt.links.new(m1.outputs[0], m2.inputs[0])
mixw = nt.nodes.new('ShaderNodeMix'); mixw.data_type = 'RGBA'
nt.links.new(m2.outputs[0], mixw.inputs['Factor']); nt.links.new(wall_a.outputs['Color'], mixw.inputs['A'])
nt.links.new(wall_b.outputs['Color'], mixw.inputs['B'])
geo_ = nt.nodes.new('ShaderNodeNewGeometry')
sepn = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(geo_.outputs['True Normal'], sepn.inputs[0])
isroof = nt.nodes.new('ShaderNodeMath'); isroof.operation = 'GREATER_THAN'; isroof.inputs[1].default_value = 0.6
nt.links.new(sepn.outputs['Z'], isroof.inputs[0])
mixr = nt.nodes.new('ShaderNodeMix'); mixr.data_type = 'RGBA'
nt.links.new(isroof.outputs[0], mixr.inputs['Factor']); nt.links.new(mixw.outputs['Result'], mixr.inputs['A'])
nt.links.new(roof.outputs['Color'], mixr.inputs['B'])
hsv = nt.nodes.new('ShaderNodeHueSaturation')
mv = nt.nodes.new('ShaderNodeMapRange')
mv.inputs['To Min'].default_value, mv.inputs['To Max'].default_value = 0.72, 1.22
nt.links.new(ar.outputs['Fac'], mv.inputs['Value'])
nt.links.new(mv.outputs['Result'], hsv.inputs['Value'])
nt.links.new(mixr.outputs['Result'], hsv.inputs['Color'])
# --- окна: сетка по стене (вдоль стены — проекция на касательную, по высоте — этаж 3,3 м) ---
pos_ = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(geo_.outputs['Position'], pos_.inputs[0])
u_ = mnode(nt, 'SUBTRACT', mnode(nt, 'MULTIPLY', pos_.outputs['Y'], sepn.outputs['X']), mnode(nt, 'MULTIPLY', pos_.outputs['X'], sepn.outputs['Y']))
wu = mnode(nt, 'FRACT', mnode(nt, 'DIVIDE', u_, float(ENV('NY_WIN_U', '2.1'))))
wz = mnode(nt, 'FRACT', mnode(nt, 'DIVIDE', pos_.outputs['Z'], 3.3))
band = lambda v, lo, hi: mnode(nt, 'MULTIPLY', mnode(nt, 'GREATER_THAN', v, lo), mnode(nt, 'LESS_THAN', v, hi))
win_old = mnode(nt, 'MULTIPLY', band(wu, 0.30, 0.70), band(wz, 0.32, 0.80))        # окно в кирпичной стене
win_new = mnode(nt, 'MULTIPLY', mnode(nt, 'GREATER_THAN', wu, 0.10), mnode(nt, 'GREATER_THAN', wz, 0.16))   # стекло в переплёте
modern = nt.nodes.new('ShaderNodeMapRange')
modern.inputs['From Min'].default_value, modern.inputs['From Max'].default_value = 1948.0, 1972.0
nt.links.new(ay.outputs['Fac'], modern.inputs['Value'])
win = mnode(nt, 'ADD', mnode(nt, 'MULTIPLY', win_old, mnode(nt, 'SUBTRACT', 1.0, modern.outputs['Result'])),
            mnode(nt, 'MULTIPLY', win_new, modern.outputs['Result']))
cdist = nt.nodes.new('ShaderNodeCameraData')                                          # вдали сетка рябит — гасим
near = nt.nodes.new('ShaderNodeClamp')
nt.links.new(mnode(nt, 'SUBTRACT', 1.0, mnode(nt, 'DIVIDE', mnode(nt, 'SUBTRACT', cdist.outputs['View Distance'], float(ENV('NY_WIN_NEAR', '2200'))),
                                                float(ENV('NY_WIN_FADE', '5000')))), near.inputs['Value'])
winf = mnode(nt, 'MULTIPLY', mnode(nt, 'MULTIPLY', win, near.outputs[0]), mnode(nt, 'SUBTRACT', 1.0, isroof.outputs[0]))
# тон стекла: старые окна тёмные, новые — отражают небо
glass = mixc(nt, modern.outputs['Result'], (0.020, 0.024, 0.030), (0.10, 0.17, 0.24))
# стены темнее у земли (копоть), крыши с пятнами
soot = nt.nodes.new('ShaderNodeMapRange')
soot.inputs['From Min'].default_value, soot.inputs['From Max'].default_value = 0.0, 14.0
soot.inputs['To Min'].default_value, soot.inputs['To Max'].default_value = 0.72, 1.0
nt.links.new(pos_.outputs['Z'], soot.inputs['Value'])
rn = noise(nt, geo_.outputs['Position'], 0.06, 4.0)
shade = mnode(nt, 'ADD', mnode(nt, 'MULTIPLY', soot.outputs['Result'], mnode(nt, 'SUBTRACT', 1.0, isroof.outputs[0])),
              mnode(nt, 'MULTIPLY', mnode(nt, 'ADD', 0.7, mnode(nt, 'MULTIPLY', rn, 0.6)), isroof.outputs[0]))
vmul = nt.nodes.new('ShaderNodeHueSaturation'); nt.links.new(shade, vmul.inputs['Value'])
nt.links.new(hsv.outputs['Color'], vmul.inputs['Color'])
nt.links.new(mixc(nt, winf, vmul.outputs['Color'], glass), bs.inputs['Base Color'])
# стекло новых башен блестит, кирпич — нет
rr = nt.nodes.new('ShaderNodeMapRange')
rr.inputs['From Min'].default_value, rr.inputs['From Max'].default_value = 1950.0, 2010.0
rr.inputs['To Min'].default_value, rr.inputs['To Max'].default_value = 0.75, 0.28
nt.links.new(ay.outputs['Fac'], rr.inputs['Value'])
mixro = nt.nodes.new('ShaderNodeMix'); mixro.data_type = 'FLOAT'
nt.links.new(isroof.outputs[0], mixro.inputs['Factor']); nt.links.new(rr.outputs['Result'], mixro.inputs['A'])
mixro.inputs['B'].default_value = 0.85
wr = nt.nodes.new('ShaderNodeMix'); wr.data_type = 'FLOAT'
nt.links.new(winf, wr.inputs['Factor']); nt.links.new(mixro.outputs['Result'], wr.inputs['A']); wr.inputs['B'].default_value = 0.16
nt.links.new(wr.outputs['Result'], bs.inputs['Roughness'])
fog(cm)
me.materials.append(cm)
ob = bpy.data.objects.new('city', me)
C.objects.link(ob)

# ---------- узлы роста ----------
ng = bpy.data.node_groups.new('grow', 'GeometryNodeTree')
ng.interface.new_socket('Geometry', in_out='INPUT', socket_type='NodeSocketGeometry')
ng.interface.new_socket('Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry')
N, L = ng.nodes, ng.links
gi, go = N.new('NodeGroupInput'), N.new('NodeGroupOutput')
yv = N.new('ShaderNodeValue'); yv.name = 'Year'   # год: анимировать ng.nodes['Year'].outputs[0].default_value
YEAR = yv.outputs[0]
def attr(name):
    n = N.new('GeometryNodeInputNamedAttribute'); n.data_type = 'FLOAT'; n.inputs['Name'].default_value = name
    return n.outputs['Attribute']
def math_(op, a, b=None):
    n = N.new('ShaderNodeMath'); n.operation = op
    for i, v in enumerate((a, b)):
        if v is None:
            continue
        if isinstance(v, (int, float)):
            n.inputs[i].default_value = v
        else:
            L.new(v, n.inputs[i])
    return n.outputs[0]
yr, hh, top, end_ = attr('yr'), attr('hh'), attr('top'), attr('end')
t = math_('DIVIDE', math_('SUBTRACT', YEAR, yr), GROW)
f = N.new('ShaderNodeClamp'); L.new(t, f.inputs['Value'])
f2 = N.new('ShaderNodeClamp'); L.new(math_('DIVIDE', math_('SUBTRACT', end_, YEAR), 1.5), f2.inputs['Value'])
ease = math_('MULTIPLY', f.outputs[0], f2.outputs[0])
dz = math_('MULTIPLY', math_('MULTIPLY', hh, top), math_('SUBTRACT', ease, 1.0))
cx = N.new('ShaderNodeCombineXYZ'); L.new(dz, cx.inputs['Z'])
sp = N.new('GeometryNodeSetPosition')
L.new(gi.outputs['Geometry'], sp.inputs['Geometry']); L.new(cx.outputs[0], sp.inputs['Offset'])
cmp_ = N.new('FunctionNodeCompare'); cmp_.data_type = 'FLOAT'; cmp_.operation = 'LESS_THAN'
L.new(YEAR, cmp_.inputs['A']); L.new(yr, cmp_.inputs['B'])
dg = N.new('GeometryNodeDeleteGeometry'); dg.domain = 'FACE'
cmp2 = N.new('FunctionNodeCompare'); cmp2.data_type = 'FLOAT'; cmp2.operation = 'GREATER_EQUAL'
L.new(YEAR, cmp2.inputs['A']); L.new(end_, cmp2.inputs['B'])
or_ = N.new('FunctionNodeBooleanMath'); or_.operation = 'OR'
L.new(cmp_.outputs['Result'], or_.inputs[0]); L.new(cmp2.outputs['Result'], or_.inputs[1])
L.new(sp.outputs['Geometry'], dg.inputs['Geometry']); L.new(or_.outputs[0], dg.inputs['Selection'])
L.new(dg.outputs['Geometry'], go.inputs['Geometry'])
mod = ob.modifiers.new('grow', 'NODES')
mod.node_group = ng
YEAR.default_value = 2026.0
YEAR_NODES.append(yv)

# ---------- вехи ----------
# Формы упрощённые, места и трассы ИЛЛЮСТРАТИВНЫЕ (см. work/city/prep_marks.py). Годы — из файла сверки.
P = lambda lat, lon: ((lon - LON0) * KX, (lat - LAT0) * KY)
MARK_OBJS = []                                 # (объект, y0, y1, grow_лет или 0)

def mark(o, y0, y1=9999.0, grow=0.0):
    o['_h'] = o.scale.z
    MARK_OBJS.append((o, y0, y1, grow))
    return o

def box_obj(name, cx, cy, sx, sy, z0, z1, rot, material, parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1.0)
    o = bpy.context.object
    o.name = name
    o.data.transform(__import__('mathutils').Matrix.Translation((0, 0, 0.5)))    # основание в нуле — рост от земли
    o.scale = (sx, sy, z1 - z0)
    o.location = (cx, cy, z0)
    o.rotation_euler = (0, 0, rot)
    o.data.materials.append(material)
    return o

def ribbon(name, pts, width, z, thick, material):
    """Лента вдоль ломаной (эстакада, настил моста, стена)."""
    import bmesh
    bm = bmesh.new()
    n = len(pts)
    rows = []
    for i, (x, y) in enumerate(pts):
        ax, ay = pts[max(i - 1, 0)]; bx, by = pts[min(i + 1, n - 1)]
        dx, dy = bx - ax, by - ay
        ln = math.hypot(dx, dy) or 1.0
        nx, ny = -dy / ln * width / 2, dx / ln * width / 2
        zz = z[i] if isinstance(z, (list, tuple)) else z
        rows.append([bm.verts.new((x + nx, y + ny, zz)), bm.verts.new((x - nx, y - ny, zz)),
                     bm.verts.new((x - nx, y - ny, zz - thick)), bm.verts.new((x + nx, y + ny, zz - thick))])
    for a_, b_ in zip(rows, rows[1:]):
        for k in range(4):
            bm.faces.new((a_[k], a_[(k + 1) % 4], b_[(k + 1) % 4], b_[k]))
    me_ = bpy.data.meshes.new(name)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.to_mesh(me_); bm.free()
    me_.materials.append(material)
    o = bpy.data.objects.new(name, me_)
    C.objects.link(o)
    return o

IRON = fog(mat('el_iron', (0.030, 0.026, 0.024), 0.7))
STONE = fog(mat('granite', (0.34, 0.29, 0.23), 0.9))
STEEL = fog(mat('steel', (0.10, 0.13, 0.17), 0.6))
DECK = fog(mat('deck', (0.13, 0.11, 0.09), 0.9))
WOOD = fog(mat('palisade', (0.36, 0.25, 0.13), 0.95))
GOLD = fog(mat('dome', (0.75, 0.48, 0.12), 0.35))
BRICK = fog(mat('world_bld', (0.40, 0.20, 0.12), 0.8))
WTC = fog(mat('wtc', (0.50, 0.52, 0.54), 0.35))
PARK = fog(mat('park', (0.045, 0.11, 0.035), 0.95))

# эстакады: настил на высоте ~9 м (для вида сверху шире настоящего)
for k_, e_ in MARKS['els'].items():
    mark(ribbon(k_, e_['pts'], float(ENV('NY_EL_W', '13')), 10.0, 3.0, IRON), e_['y0'], e_['y1'])

# стена вдоль Wall Street, 1653–1699 (частокол от East River до Hudson)
mark(ribbon('wall_1653', [P(40.70545, -74.00800), P(40.70660, -74.00930), P(40.70760, -74.01120), P(40.70800, -74.01290)],
            6.0, 5.0, 5.0, WOOD), 1653, 1699)
# форт на мысу, 1625 – ок. 1790
mark(box_obj('fort_amsterdam', *P(40.7040, -74.0137), 60, 60, 0.0, 5.0, AXR, fog(mat('earthwork', (0.17, 0.14, 0.10), 0.95))), 1625, 1790)
# Central Park, 1858
for pk in LAND['parks']:
    mark(land_mesh('park_' + pk['name'].replace(' ', '_'), pk['rings'], 0.4, PARK), pk['y'])

def bridge(name, a_ll, b_ll, mid_ll, span, tower_h, deck_h, y0, material_tower, tw=(18, 42), grow=4.0):
    """Висячий мост: две башни, настил с подходами, два каната параболой."""
    ax, ay = P(*a_ll); bx, by = P(*b_ll); mx, my = P(*mid_ll)
    dx, dy = bx - ax, by - ay
    ln = math.hypot(dx, dy); ux, uy = dx / ln, dy / ln
    rot = math.atan2(uy, ux)
    t1 = (mx - ux * span / 2, my - uy * span / 2); t2 = (mx + ux * span / 2, my + uy * span / 2)
    objs = [box_obj(name + '_t1', t1[0], t1[1], tw[0], tw[1], 0.0, tower_h, rot, material_tower),
            box_obj(name + '_t2', t2[0], t2[1], tw[0], tw[1], 0.0, tower_h, rot, material_tower)]
    dpts, dz = [], []
    for i in range(41):
        q = i / 40.0
        x, y = ax + dx * q, ay + dy * q
        d_mid = abs((x - mx) * ux + (y - my) * uy)
        dpts.append((x, y))
        dz.append(deck_h if d_mid < span / 2 + 60 else max(6.0, deck_h * (1.0 - (d_mid - span / 2 - 60) / (ln / 2 - span / 2 - 60 + 1e-6))))
    objs.append(ribbon(name + '_deck', dpts, 26.0, dz, 4.0, DECK))
    for side in (-1, 1):
        cpts, cz = [], []
        for i in range(-34, 35):
            d = i / 20.0 * span / 2                              # вдоль оси от середины, до 1.7 полупролёта
            if abs(d) <= span / 2:
                zz = deck_h + 3 + (tower_h - deck_h - 3) * (d / (span / 2)) ** 2
            else:
                zz = tower_h - (tower_h - deck_h) * (abs(d) - span / 2) / (0.7 * span / 2)
            cpts.append((mx + ux * d - uy * side * 12, my + uy * d + ux * side * 12)); cz.append(zz)
        objs.append(ribbon(name + '_cable%d' % side, cpts, 2.5, cz, 2.5, IRON))
    for o in objs:
        mark(o, y0, 9999.0, grow if '_t' in o.name[-3:] else 0.0)

# Brooklyn Bridge, открыт 24 мая 1883: главный пролёт 486 м, башни ~84 м, настил ~41 м над водой
bridge('brooklyn_bridge', (40.7127, -74.0050), (40.7003, -73.9897), (40.7061, -73.9969), 486.0, 84.0, 41.0, 1883, STONE)
# Williamsburg Bridge (1903) и Manhattan Bridge (1909) — стальные башни; места приблизительные
bridge('williamsburg_bridge', (40.7172, -73.9870), (40.7098, -73.9590), (40.7136, -73.9724), 488.0, 94.0, 41.0, 1903, STEEL, (14, 36))
bridge('manhattan_bridge', (40.7155, -73.9950), (40.6992, -73.9868), (40.7075, -73.9908), 448.0, 98.0, 41.0, 1909, STEEL, (12, 36))

def cone_obj(name, x, y, r, z0, z1, material, verts=8):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=0.0, depth=1.0)
    o = bpy.context.object
    o.name = name
    o.data.transform(__import__('mathutils').Matrix.Translation((0, 0, 0.5)))
    o.scale = (1, 1, z1 - z0)
    o.location = (x, y, z0)
    o.rotation_euler = (0, 0, -AXR + math.radians(22.5))
    o.data.materials.append(material)
    return o

def off(lat, lon, dc=0.0, da=0.0):
    """Точка со сдвигом по сетке острова: dc — вдоль поперечной улицы (восток +), da — вдоль авеню (север +)."""
    x, y = P(lat, lon)
    return (x + math.cos(AXR) * dc + math.sin(AXR) * da, y - math.sin(AXR) * dc + math.cos(AXR) * da)

BROWNSTONE = fog(mat('brownstone', (0.16, 0.10, 0.07), 0.9))
SLATE = fog(mat('slate', (0.06, 0.07, 0.08), 0.6))
YBRICK = fog(mat('yellow_brick', (0.50, 0.40, 0.24), 0.85))
COPPER = fog(mat('copper_green', (0.22, 0.42, 0.34), 0.6))
GLASSIRON = fog(mat('glass_iron', (0.07, 0.085, 0.095), 0.35))
RESWATER = fog(mat('reservoir_water', (0.02, 0.06, 0.08), 0.15))
ROT = -AXR                                     # ось x коробки — вдоль поперечной улицы

# церковные башни со шпилями (места и годы — из данных о зданиях, размеры — common.SPIRES)
for (c_, sp, yr_) in SPIRE_OBJS:
    mark(box_obj('spire_tower', c_[0], c_[1], sp[4], sp[4], 0.0, sp[5], ROT, BROWNSTONE), yr_, 9999.0, 3.0)
    mark(cone_obj('spire', c_[0], c_[1], sp[4] * 0.62, sp[5], sp[6], BROWNSTONE), yr_ + 3)
print('[city] spires', len(SPIRE_OBJS))

# The World (Pulitzer) Building, 1890–1955: 309 футов = 94 м, золочёный купол
_wx, _wy = P(40.7122, -74.0049)
mark(box_obj('world_body', _wx, _wy, 35, 38, 0.0, 68.0, ROT, BRICK), 1890, 1955, 3.0)
bpy.ops.mesh.primitive_cylinder_add(radius=11.0, depth=12.0, location=(_wx, _wy, 74.0)); _d = bpy.context.object
_d.data.materials.append(BRICK); mark(_d, 1890, 1955)
bpy.ops.mesh.primitive_uv_sphere_add(radius=11.0, location=(_wx, _wy, 80.0), segments=24, ring_count=12); _d = bpy.context.object
_d.scale = (1, 1, 1.25); _d.data.materials.append(GOLD); mark(_d, 1890, 1955)
bpy.ops.object.shade_smooth()

# башни-близнецы, 1973–2001: 63,4 × 63,4 м, 417 и 415 м; места — по бассейнам мемориала (пустоты в контурах зданий)
mark(box_obj('wtc_north', -625.0, -65.0, 63.4, 63.4, 0.0, 417.0, ROT, WTC), 1971, 2001, 3.0)
mark(box_obj('wtc_south', -610.0, -205.0, 63.4, 63.4, 0.0, 415.0, ROT, WTC), 1972, 2001, 3.0)

# Croton Distributing Reservoir, 1842–1900: стены ~15 м, сторона ~128 м, вода наверху
_x, _y = P(40.7534, -73.9819)
mark(box_obj('croton_walls', _x, _y, 128, 128, 0.0, 14.5, ROT, STONE), 1842, 1900, 2.0)
mark(box_obj('croton_water', _x, _y, 110, 110, 14.3, 14.9, ROT, RESWATER), 1843, 1900)

# Grand Central Depot, 1871–1903: головное здание по 42-й и вдоль Vanderbilt Ave, дебаркадер ~200 × 60 м, высота ~30 м
_gl, _go = 40.7537, -73.9770
mark(box_obj('gcd_head', *off(_gl, _go, 0, -112), 80, 28, 0.0, 24.0, ROT, BRICK), 1871, 1903, 2.0)
mark(box_obj('gcd_wing', *off(_gl, _go, -42, 0), 22, 215, 0.0, 20.0, ROT, BRICK), 1871, 1903, 2.0)
for _dc in (-34, 0, 34):
    mark(box_obj('gcd_mansard', *off(_gl, _go, _dc, -112), 16, 18, 24.0, 34.0, ROT, SLATE), 1871, 1903)
bpy.ops.mesh.primitive_cylinder_add(radius=30.0, depth=195.0, vertices=40, location=(*off(_gl, _go, 6, 4), 0.0))
_d = bpy.context.object; _d.name = 'gcd_shed'; _d.rotation_euler = (math.radians(90), 0, -AXR)
_d.data.materials.append(GLASSIRON); mark(_d, 1871, 1903)

# Madison Square Garden II, 1890–1926: зал ~142 × 61 м и башня ~93 м у 26-й улицы
_ml, _mo = 40.7428, -73.9862
mark(box_obj('msg2_hall', *P(_ml, _mo), 142, 61, 0.0, 20.0, ROT, YBRICK), 1890, 1926, 2.0)
mark(box_obj('msg2_tower', *off(_ml, _mo, -56, -22), 11, 11, 0.0, 78.0, ROT, YBRICK), 1890, 1926, 3.0)
mark(cone_obj('msg2_top', *off(_ml, _mo, -56, -22), 6.0, 78.0, 93.0, GOLD), 1891, 1926)

# Singer Building, 1908–1968: 187 м, узкая башня над основанием
_sl, _so = 40.7096, -74.0103
mark(box_obj('singer_base', *P(_sl, _so), 44, 38, 0.0, 48.0, ROT, BRICK), 1899, 1968, 2.0)
mark(box_obj('singer_tower', *off(_sl, _so, 6, 0), 20, 20, 0.0, 170.0, ROT, BRICK), 1906, 1968, 2.5)
mark(cone_obj('singer_top', *off(_sl, _so, 6, 0), 13.0, 170.0, 187.0, COPPER, 16), 1908, 1968)

# Statue of Liberty, 1886: пьедестал ~47 м, фигура до 93 м
_lx, _ly = P(40.6892, -74.0445)
mark(box_obj('liberty_fort', _lx, _ly, 70, 70, 0.0, 9.0, 0.6, STONE), 1811, 9999.0)
mark(box_obj('liberty_pedestal', _lx, _ly, 19, 19, 9.0, 47.0, 0.6, STONE), 1884, 9999.0, 2.0)
mark(cone_obj('liberty_figure', _lx, _ly, 5.5, 47.0, 93.0, COPPER, 12), 1886, 9999.0)

def set_year(y):
    for n_ in YEAR_NODES:
        n_.outputs[0].default_value = y
    for y0, o in LAND_OBJS:
        o.hide_render = o.hide_viewport = y < y0
    for o, y0, y1, grow in MARK_OBJS:
        vis = y0 <= y < y1
        o.hide_render = o.hide_viewport = not vis
        if grow and vis:
            o.scale.z = o['_h'] * max(0.02, min(1.0, (y - y0) / grow))
    ob.update_tag()

# ---------- свет, небо, камера ----------
world = bpy.data.worlds.new('w'); scene.world = world; world.use_nodes = True
bg = next(n for n in world.node_tree.nodes if n.type == 'BACKGROUND')
bg.inputs['Color'].default_value = (0.55, 0.68, 0.90, 1); bg.inputs['Strength'].default_value = float(ENV('NY_SKY', '0.30'))
# камера видит небо цвета дымки (горизонт без шва), свет идёт от голубого неба
_wt = world.node_tree
_bg2 = _wt.nodes.new('ShaderNodeBackground'); _bg2.inputs['Color'].default_value = (*HAZE_COL, 1)
_bg2.inputs['Strength'].default_value = float(ENV('NY_HAZE_LUM', '0.55'))
_lp = _wt.nodes.new('ShaderNodeLightPath'); _mx = _wt.nodes.new('ShaderNodeMixShader')
_wo = next(n for n in _wt.nodes if n.type == 'OUTPUT_WORLD')
_wt.links.new(_lp.outputs['Is Camera Ray'], _mx.inputs['Fac']); _wt.links.new(bg.outputs[0], _mx.inputs[1])
_wt.links.new(_bg2.outputs[0], _mx.inputs[2]); _wt.links.new(_mx.outputs[0], _wo.inputs['Surface'])
sd = bpy.data.lights.new('sun', 'SUN'); sd.energy = float(ENV('NY_SUN', '8.0')); sd.color = (1.0, 0.90, 0.76); sd.angle = math.radians(1.5)
so = bpy.data.objects.new('sun', sd); C.objects.link(so)
so.rotation_euler = (math.radians(float(ENV('NY_SUN_ZEN', '64'))), 0, math.radians(float(ENV('NY_SUN_AZ', '250'))))
for k, v in (('shadow_maximum_resolution', float(ENV('NY_SHADOW_RES', '0.8'))), ('shadow_cascade_max_distance', 30000.0), ('use_shadow_jitter', True)):
    try:
        setattr(sd, k, v)
    except Exception as e:
        print('[city] sun', k, e)
cam = bpy.data.cameras.new('cam'); cam.lens = float(ENV('NY_LENS', '32')); cam.clip_start, cam.clip_end = 5.0, 90000.0
co_ = bpy.data.objects.new('cam', cam); C.objects.link(co_); scene.camera = co_
cx_, cy_, cz_ = [float(v) for v in ENV('NY_CAM', '-2600,-4800,2300').split(',')]
tx, ty, tz = [float(v) for v in ENV('NY_AIM', '900,2600,0').split(',')]
co_.location = (cx_, cy_, cz_)
co_.rotation_euler = (Vector((tx, ty, tz)) - Vector((cx_, cy_, cz_))).to_track_quat('-Z', 'Y').to_euler()

for name in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
    try:
        scene.render.engine = name
        break
    except TypeError:
        pass
E = scene.eevee
for k, v in (('taa_render_samples', int(ENV('NY_TAA', '32'))), ('use_shadows', True), ('shadow_pool_size', '2048'),
             ('use_fast_gi', True), ('use_raytracing', False)):
    try:
        setattr(E, k, v)
    except Exception as e:
        print('[city] eevee', k, e)
vs = scene.view_settings
vs.view_transform = 'AgX'
try:
    vs.look = 'AgX - Medium High Contrast'
except Exception as e:
    print('[city] look', e)
vs.exposure = float(ENV('NY_EXPOSURE', '-0.2'))
_x, _y = ENV('NY_RES', '1280x720').split('x')
scene.render.resolution_x, scene.render.resolution_y = int(_x), int(_y)
scene.render.image_settings.file_format = 'PNG'

outd = os.path.join(ROOT, 'renders', 'city', ENV('NY_TAG', 'test'))

def shot_state(keys, t):
    """Год, камера, цель, объектив в момент t: год линейно, остальное — сплайн Катмулла—Рома по ключам."""
    ts = [k['t'] for k in keys]
    t = min(max(t, ts[0]), ts[-1])
    i = max(j for j in range(len(ts) - 1) if ts[j] <= t) if t < ts[-1] else len(ts) - 2
    u = (t - ts[i]) / (ts[i + 1] - ts[i])
    k0, k1, k2, k3 = keys[max(i - 1, 0)], keys[i], keys[i + 1], keys[min(i + 2, len(keys) - 1)]
    def cr(name):
        out = []
        p0, p1, p2, p3 = (np.array(k[name], dtype=float).reshape(-1) for k in (k0, k1, k2, k3))
        # касательные с учётом неравных промежутков времени
        d1 = (p2 - p0) / max(k2['t'] - k0['t'], 1e-6) * (k2['t'] - k1['t'])
        d2 = (p3 - p1) / max(k3['t'] - k1['t'], 1e-6) * (k2['t'] - k1['t'])
        h00, h10, h01, h11 = 2 * u**3 - 3 * u**2 + 1, u**3 - 2 * u**2 + u, -2 * u**3 + 3 * u**2, u**3 - u**2
        return h00 * p1 + h10 * d1 + h01 * p2 + h11 * d2
    return k1['year'] + (k2['year'] - k1['year']) * u, cr('cam'), cr('aim'), float(cr('lens')[0])
os.makedirs(outd, exist_ok=True)
SHOT = ENV('NY_SHOT', '')
if SHOT:
    spec = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'shots.json'), encoding='utf-8'))[SHOT]
    fps = spec['fps']
    nfr = int(round(spec['keys'][-1]['t'] * fps))
    f0, f1 = int(ENV('NY_F0', '1')), int(ENV('NY_F1', str(nfr)))
    step = int(ENV('NY_FSTEP', '1'))
    outd = os.path.join(ROOT, 'renders', 'city', ENV('NY_TAG', SHOT))
    os.makedirs(outd, exist_ok=True)
    t00 = time.time()
    for fr in range(f0, f1 + 1, step):
        y, cp, ap, ln = shot_state(spec['keys'], (fr - 1) / fps)
        set_year(y)
        cam.lens = ln
        co_.location = cp
        co_.rotation_euler = (Vector(ap) - Vector(cp)).to_track_quat('-Z', 'Y').to_euler()
        bpy.context.view_layer.update()
        scene.render.filepath = os.path.join(outd, f'f{fr:04d}.png')
        bpy.ops.render.render(write_still=True)
        if fr % 24 == 0:
            print(f'[city] frame {fr}/{f1} year {y:.1f} {time.time() - t00:.0f}s', flush=True)
for y in ([] if SHOT else [float(s) for s in ENV('NY_YEARS', '1899,2026').split(',')]):
    set_year(y)
    bpy.context.view_layer.update()
    scene.render.filepath = os.path.join(outd, f'y{int(y)}.png')
    t0 = time.time()
    bpy.ops.render.render(write_still=True)
    print(f'[city] year {y:.0f} -> {scene.render.filepath} {time.time() - t0:.1f}s')
