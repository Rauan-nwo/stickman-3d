"""Люди: скелет и походка для цельных моделей Hunyuan (одежда и тело — один меш, без позы «Т»).

Оси арматуры: +X — левая сторона героя, -Y — вперёд, +Z — вверх. Модель после импорта: ступни в нуле,
лицом в -Y, рост в метрах. Руки идут с корпусом (руки в карманах, сумочка).

Походка строится от опоры, как у человека (wiki/craft/human-gait.md):
  1) план следов: где и когда пятка касается земли, когда носок отрывается (опора 62% цикла, перенос 38%);
  2) стопа в опоре стоит на земле: перекат через пятку -> вся стопа -> носок; в переносе носок идёт над землёй;
  3) таз едет над опорной ногой: высота из длины ноги и нормального сгиба колена, боковой ход к опорной ноге,
     поворот вперёд со стороны шагающей ноги, опускание со стороны маховой;
  4) бедро и голень решаются обратной кинематикой от таза к стопе — стопа не скользит;
  5) грудь поворачивается против таза, голова держится ровно.
"""
import bpy, math, os
import numpy as np
from mathutils import Vector, Matrix

BONES = ('hips', 'spine', 'head', 'skirt', 'skirt_F', 'skirt_B', 'thigh_L', 'shin_L', 'foot_L', 'thigh_R', 'shin_R', 'foot_R')
RIGS = {}                       # данные скелета по имени арматуры (общие для копий)
FWD = np.array([0.0, -1.0, 0.0])
D2R = math.pi / 180


def sstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0.0, 1.0)
    return t * t * (3 - 2 * t)


def RX(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])


def RY(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])


def RZ(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])


def pchip(xs, ys):
    """Гладкая кривая через точки без перелётов (монотонный кубический сплайн). За краями — крайние значения."""
    xs, ys = np.asarray(xs, float), np.asarray(ys, float)
    h = np.diff(xs)
    d = np.diff(ys) / h
    m = np.zeros_like(xs)
    m[0], m[-1] = d[0], d[-1]
    for i in range(1, len(xs) - 1):
        if d[i - 1] * d[i] > 0:
            w1, w2 = 2 * h[i] + h[i - 1], h[i] + 2 * h[i - 1]
            m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i])

    def f(x):
        x = min(max(x, xs[0]), xs[-1])
        i = int(min(max(np.searchsorted(xs, x) - 1, 0), len(xs) - 2))
        t = (x - xs[i]) / h[i]
        t2, t3 = t * t, t * t * t
        return ((2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h[i] * m[i]
                + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h[i] * m[i + 1])
    return f


def _unit(v):
    return v / (np.linalg.norm(v) + 1e-12)


def _frame(u, n=FWD):
    """Оси звена ноги: u — направление звена (вниз по ноге), n — куда смотрит колено."""
    x = _unit(np.cross(n, u))
    z = -u
    return np.column_stack([x, np.cross(z, x), z])


# ======================================================================================= загрузка и скелет
def load(glb, name, height, coll, hip_w=0.055, side_blend=0.07, arm_x=None, cloth_leg=0.65, skirt_comp=0.0,
         hem=None, cloth_mode='split'):
    """Импорт GLB -> один меш + арматура. cloth_leg — доля ног в движении пальто/юбки (остальное висит от таза);
    skirt_comp — насколько подол держится у земли, когда таз опускается (1 для юбки в пол).
    cloth_mode: 'split' — половины одежды идут каждая за своей ногой (пальто); 'envelope' — перед идёт за
    передней ногой, зад за задней, ткань обтягивает обе ноги (юбка в пол)."""
    if not os.path.exists(glb):
        print('[people] no model', glb)
        return None
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=glb)
    new = [o for o in bpy.data.objects if o not in before]
    bpy.context.view_layer.update()
    meshes = [o for o in new if o.type == 'MESH']
    ob = meshes[0]
    if len(meshes) > 1:
        bpy.ops.object.select_all(action='DESELECT')
        for m in meshes:
            m.select_set(True)
        bpy.context.view_layer.objects.active = ob
        bpy.ops.object.join()
    mw = ob.matrix_world.copy()
    ob.parent = None
    ob.data.transform(mw)
    ob.matrix_world = Matrix.Identity(4)
    for o in new:
        if o is not ob and o.name in bpy.data.objects:
            bpy.data.objects.remove(o)
    me = ob.data
    n = len(me.vertices)
    co = np.empty(n * 3, dtype=np.float32)
    me.vertices.foreach_get('co', co)
    co = co.reshape(n, 3)
    lo, hi = co.min(0), co.max(0)
    k = height / (hi[2] - lo[2])
    feet = co[co[:, 2] < lo[2] + 0.03 * (hi[2] - lo[2])]         # центр по подошвам, а не по габариту
    cx, cy = (feet[:, 0].min() + feet[:, 0].max()) / 2, (feet[:, 1].min() + feet[:, 1].max()) / 2
    co = (co - np.array([cx, cy, lo[2]], dtype=np.float32)) * k
    me.vertices.foreach_set('co', co.ravel())
    me.update()
    for p in me.polygons:
        p.use_smooth = True
    ob.name = name + '_mesh'
    for c in list(ob.users_collection):
        c.objects.unlink(ob)
    coll.objects.link(ob)

    H = height
    x, y, zz = co[:, 0].astype(np.float64), co[:, 1].astype(np.float64), co[:, 2].astype(np.float64)
    z = zz / H
    # ---- замеры по мешу: подол, подошвы, ось ног
    if hem is None:
        hem = 0.02
        for z0 in np.arange(0.02, 0.45, 0.01):                   # ниже подола между ног пусто
            if int(((z >= z0) & (z < z0 + 0.01) & (np.abs(x) < 0.008 * H)).sum()) > 12:
                hem = float(z0)
                break
    Z_HIP, Z_KNEE, Z_ANK, Z_NECK = 0.53 * H, 0.285 * H, 0.045 * H, 0.855 * H
    tor = (z > 0.50) & (z < 0.54)
    hip_y = float((y[tor].min() + y[tor].max()) / 2)
    G = dict(H=H, hem=hem, Z_HIP=Z_HIP, cloth_mode=cloth_mode, skirt_comp=skirt_comp, pel=np.array([0.0, hip_y, Z_HIP]),
             hip={}, knee={}, ankle={}, heel={}, toe={}, l1={}, l2={}, hipoff={}, heel_off={}, toe_off={},
             Rr1={}, Rr2={})
    for s, sx in (('L', 1), ('R', -1)):
        side = (x * sx > 0)
        sole = side & (z < 0.03)
        toe_y, heel_y = float(np.percentile(y[sole], 1)), float(np.percentile(y[sole], 99))
        leg = side & (z > 0.04) & (z < min(hem, 0.10)) if hem > 0.07 else sole
        ax = float(np.median(x[leg]))
        ay = heel_y - 0.27 * (heel_y - toe_y)                    # голеностоп в 27% длины стопы от пятки
        hip = np.array([sx * hip_w * H, hip_y, Z_HIP])
        ank = np.array([ax, ay, Z_ANK])
        knee = hip + (ank - hip) * ((Z_HIP - Z_KNEE) / (Z_HIP - Z_ANK))
        G['hip'][s], G['knee'][s], G['ankle'][s] = hip, knee, ank
        G['heel'][s], G['toe'][s] = np.array([ax, heel_y, 0.0]), np.array([ax, toe_y, 0.0])
        G['l1'][s], G['l2'][s] = float(np.linalg.norm(knee - hip)), float(np.linalg.norm(ank - knee))
        G['hipoff'][s] = hip - G['pel']
        G['heel_off'][s], G['toe_off'][s] = G['heel'][s] - ank, G['toe'][s] - ank
        G['Rr1'][s] = _frame(_unit(knee - hip))
        G['Rr2'][s] = _frame(_unit(ank - knee))

    arm = bpy.data.armatures.new(name + '_arm')
    rig = bpy.data.objects.new(name, arm)
    coll.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode='EDIT')
    eb = arm.edit_bones

    def bone(nm, head, tail, parent=None):
        b = eb.new(nm)
        b.head, b.tail = [float(v) for v in head], [float(v) for v in tail]
        b.roll = 0.0
        if parent:
            b.parent = eb[parent]
        return b

    bone('hips', (0, hip_y, Z_HIP), (0, hip_y, Z_HIP + 0.10 * H))
    bone('spine', (0, hip_y, Z_HIP + 0.10 * H), (0, hip_y, Z_NECK), 'hips')
    bone('head', (0, hip_y, Z_NECK), (0, hip_y, H), 'spine')
    for nm in ('skirt', 'skirt_F', 'skirt_B'):
        bone(nm, (0, hip_y, Z_HIP), (0, hip_y, Z_HIP - 0.25 * H), 'hips')
    for s in ('L', 'R'):
        bone('thigh_' + s, G['hip'][s], G['knee'][s], 'hips')
        bone('shin_' + s, G['knee'][s], G['ankle'][s], 'thigh_' + s)
        bone('foot_' + s, G['ankle'][s], G['toe'][s], 'shin_' + s)
    bpy.ops.object.mode_set(mode='OBJECT')
    G['B'] = {b.name: np.array(b.matrix_local.to_3x3()) for b in arm.bones}
    RIGS[arm.name] = G
    rig['H'] = H

    # ---- веса
    w_head = sstep(0.845, 0.875, z)
    w_spine = sstep(0.52, 0.60, z) * (1 - w_head)
    lower = 1 - sstep(0.52, 0.60, z)
    w_hips = lower * sstep(0.44, 0.52, z)
    if arm_x is not None:                                        # кисти и сумка у бёдер идут с корпусом
        armf = sstep(arm_x - 0.01, arm_x + 0.01, np.abs(x) / H) * sstep(0.34, 0.38, z) * (1 - sstep(0.60, 0.64, z))
        w_spine = w_spine + armf * (1 - w_spine - w_head)
        lower = lower * (1 - armf)
        w_hips = w_hips * (1 - armf)
    legz = lower - w_hips

    def axis_dist(s):                                            # расстояние до оси ноги на высоте вершины
        a, b = G['hip'][s], G['ankle'][s]
        t = np.clip((zz - a[2]) / (b[2] - a[2]), 0, 1)
        return np.hypot(x - (a[0] + (b[0] - a[0]) * t), y - (a[1] + (b[1] - a[1]) * t))

    dL, dR = axis_dist('L'), axis_dist('R')
    zs = min(0.075, hem - 0.01)
    below = 1 - sstep(zs - 0.008, zs + 0.008, z)                 # обувь: целиком за стопой
    r0, r1 = (0.028, 0.040) if cloth_mode == 'envelope' else (0.050, 0.068)   # под юбкой нога тоньше зоны ткани
    core = np.maximum(1 - sstep(r0 * H, r1 * H, np.minimum(dL, dR)), below)   # нога внутри одежды — по оси ноги
    cloth = 1 - core
    side_core = np.where(below > 0.5, (x > 0).astype(float), sstep(-0.004 * H, 0.004 * H, dR - dL))
    side_cloth = 1 / (1 + np.exp(-x / (side_blend * H)))
    below_knee = 1 - sstep(0.255, 0.315, z)
    foot = 1 - sstep(0.035, 0.075, z)
    env = cloth_mode == 'envelope'
    if env:
        cloth_leg = 0.0
    front = sstep(-0.05 * H, 0.05 * H, hip_y - y)                 # перед одежды (лицо в -Y)
    hang = legz * cloth * (1 - cloth_leg)
    W = {'head': w_head, 'spine': w_spine, 'hips': w_hips, 'skirt': hang * (0 if env else 1),
         'skirt_F': hang * front * (1 if env else 0), 'skirt_B': hang * (1 - front) * (1 if env else 0)}
    for s, sc, scl in (('L', side_core, side_cloth), ('R', 1 - side_core, 1 - side_cloth)):
        wc, wl = legz * core * sc, legz * cloth * cloth_leg * scl
        W['thigh_' + s] = (wc + wl) * (1 - below_knee)
        W['shin_' + s] = wc * below_knee * (1 - foot) + wl * below_knee          # ткань за стопой не идёт
        W['foot_' + s] = wc * below_knee * foot
    idx = np.arange(n)
    for nm in BONES:
        vg = ob.vertex_groups.new(name=nm)
        q = np.round(W[nm] * 200).astype(np.int32)               # 200 ступеней веса — назначение пачками
        for lev in range(1, 201):
            sel = idx[q == lev]
            if len(sel):
                vg.add(sel.tolist(), lev / 200.0, 'REPLACE')
    md = ob.modifiers.new('rig', 'ARMATURE')
    md.object = rig
    ob.parent = rig
    for pb in rig.pose.bones:
        pb.rotation_mode = 'QUATERNION'
    print(f'[people] {name}: {n} verts, scale {k:.3f}, hem {hem:.2f}H, ankle x {G["ankle"]["L"][0] / H:+.3f}H/'
          f'{G["ankle"]["R"][0] / H:+.3f}H, foot {np.linalg.norm(G["toe"]["L"] - G["heel"]["L"]):.3f} m')
    return rig


def instance(rig, name, coll):
    """Копия фигуры со своей арматурой (меш общий) — для людей вдали."""
    src_mesh = next(c for c in rig.children if c.type == 'MESH')
    r2 = rig.copy()
    r2.data = rig.data
    r2.name = name
    r2.animation_data_clear()
    coll.objects.link(r2)
    m2 = src_mesh.copy()
    m2.name = name + '_mesh'
    coll.objects.link(m2)
    m2.parent = r2
    for md in m2.modifiers:
        if md.type == 'ARMATURE':
            md.object = r2
    for pb in r2.pose.bones:
        pb.rotation_mode = 'QUATERNION'
    return r2


def face_yaw(dx, dy):
    """Угол поворота, при котором модель (лицом в -Y) смотрит вдоль (dx, dy)."""
    return math.atan2(dy, dx) + math.pi / 2


# ======================================================================================= поза -> кости
def _leg(G, s, pel, Dh, A, n):
    """Обратная кинематика ноги: тазобедренный сустав -> голеностоп A, колено смотрит в n."""
    J = pel + Dh @ G['hipoff'][s]
    l1, l2 = G['l1'][s], G['l2'][s]
    v = A - J
    d = float(np.linalg.norm(v))
    dmax = (l1 + l2) * 0.9997
    if d > dmax:
        v, d = v * (dmax / d), dmax
    u = v / d
    nn = _unit(n - u * float(n @ u))
    a = (l1 * l1 - l2 * l2 + d * d) / (2 * d)
    h = math.sqrt(max(l1 * l1 - a * a, 0.0))
    K = J + a * u + h * nn
    t1, t2 = (K - J) / l1, _unit(J + v - K)
    D1 = _frame(t1, nn) @ G['Rr1'][s].T
    D2 = _frame(t2, nn) @ G['Rr2'][s].T
    flex = math.degrees(math.acos(max(-1.0, min(1.0, float(t1 @ t2)))))
    return D1, D2, flex, J + v, J, K


def _set(rig, G, bone, frame, R, prev, loc=None):
    B = G['B'][bone]
    q = Matrix((B.T @ R @ B).tolist()).to_quaternion()
    key = (rig.name, bone)
    if key in prev:
        q.make_compatible(prev[key])                              # без перескока знака между кадрами
    prev[key] = q.copy()
    pb = rig.pose.bones[bone]
    pb.rotation_quaternion = q
    pb.keyframe_insert('rotation_quaternion', frame=frame)
    if loc is not None:
        pb.location = [float(v) for v in loc]
        pb.keyframe_insert('location', frame=frame)


def _apply(rig, G, frame, P, prev):
    """P: pel, Dh, Dsp, Dhd, Dsk, sk_off и по ногам A (голеностоп), Df (стопа), n (куда колено)."""
    Dh = P['Dh']
    B = G['B']
    _set(rig, G, 'hips', frame, Dh, prev, loc=B['hips'].T @ (P['pel'] - G['pel']))
    _set(rig, G, 'spine', frame, Dh.T @ P['Dsp'], prev)
    _set(rig, G, 'head', frame, P['Dsp'].T @ P['Dhd'], prev)
    out, fr, bk = {}, [], []
    for s in ('L', 'R'):
        D1, D2, flex, A, J, K = _leg(G, s, P['pel'], Dh, P['A' + s], P['n' + s])
        ta = math.atan2(-(A - J)[1], -(A - J)[2])                 # угол ноги вперёд: до голеностопа и до колена
        tk = math.atan2(-(K - J)[1], -(K - J)[2])
        fr.append(max(ta, 0.75 * tk))
        bk.append(min(ta, tk))
        _set(rig, G, 'thigh_' + s, frame, Dh.T @ D1, prev)
        _set(rig, G, 'shin_' + s, frame, D1.T @ D2, prev)
        _set(rig, G, 'foot_' + s, frame, D2.T @ P['Df' + s], prev)
        out[s] = (flex, A, D1)
    kq = 1 / (4 * D2R)                                            # мягкий максимум: без излома, когда ноги меняются
    eF, eB = np.exp(kq * (np.array(fr) - max(fr))), np.exp(-kq * (np.array(bk) - min(bk)))
    phF = max(0.0, float((np.array(fr) * eF).sum() / eF.sum()) - 2 * D2R) * 0.85
    phB = min(0.0, float((np.array(bk) * eB).sum() / eB.sum()) + 2 * D2R) * 0.9
    off = Dh.T @ P['sk_off']
    _set(rig, G, 'skirt', frame, Dh.T @ P['Dsk'], prev, loc=B['skirt'].T @ off)
    _set(rig, G, 'skirt_F', frame, Dh.T @ P['Dsk'] @ RX(-phF), prev, loc=B['skirt_F'].T @ off)
    _set(rig, G, 'skirt_B', frame, Dh.T @ P['Dsk'] @ RX(-phB), prev, loc=B['skirt_B'].T @ off)
    return out


def _place(rig, x, y, z, yaw):
    rig.location = (x, y, z)
    rig.rotation_euler = (0, 0, yaw)


# ======================================================================================= походка
def _plan(G, D, T, L0, stop, phase0, first):
    """Следы: список шагов {k, side, t — касание пяткой, x — пятка вдоль пути, lat, L — длина шага, tau}."""
    H = G['H']
    c_stand = float(np.mean([G['heel'][s][1] for s in 'LR'])) - G['pel'][1]     # таз впереди пятки
    foot_len = float(np.mean([np.linalg.norm(G['toe'][s] - G['heel'][s]) for s in 'LR']))
    c_mid = 0.27 * foot_len + 0.012 * H                           # в двойной опоре таз посередине между голеностопами
    w_stand = float(np.mean([abs(G['ankle'][s][0]) for s in 'LR']))
    w_walk = max(0.028 * H, 0.55 * w_stand)                       # ширина шага ~8-10 см между пятками
    f0 = phase0 % 1.0
    if stop:
        n = max(1, int(round(D / L0 - 1.3 + f0)))
        L = (D - (c_stand - c_mid)) / (n - f0 + 1.3)
        tau = T / (n - f0 + 2.85)
        lens = [L] * n + [0.8 * L, 0.0]
        durs = [tau] * n + [1.08 * tau, 1.22 * tau]
    else:
        L = L0
        tau = L / (D / T)
        n = int(math.ceil(T / tau + f0)) + 3
        lens, durs = [L] * n, [tau] * n
    E, t, x = [], -f0 * tau, -f0 * L + L / 2 - c_mid              # шаг k=0: таз в S=-f0*L, пятка впереди
    for k in range(-3, 1):
        E.append(dict(k=k, t=t + k * tau, x=x + k * L, L=L, tau=tau, w=w_walk))
    for i, (Lk, tk) in enumerate(zip(lens, durs)):
        t, x = t + tk, x + Lk
        tail = stop and i >= len(lens) - 2
        E.append(dict(k=i + 1, t=t, x=x, L=Lk, tau=tk, w=(w_stand if (stop and i == len(lens) - 1) else
                                                         (0.5 * (w_walk + w_stand) if tail else w_walk))))
    sgn0 = 1 if first == 'L' else -1
    for e in E:
        e['side'] = 'L' if (sgn0 if e['k'] % 2 else -sgn0) > 0 else 'R'
        e['lat'] = e['w'] * (1 if e['side'] == 'L' else -1)
    for i, e in enumerate(E):                                     # отрыв носка: после касания другой ноги
        e['t_to'] = E[i + 1]['t'] + 0.24 * E[i + 1]['tau'] if i + 2 < len(E) else None
        e['swing'] = (e['x'] - E[i - 2]['x']) / 2 if i >= 2 else L   # половина пути стопы до этого следа
    # ход таза вдоль пути: в момент касания таз посередине между стопами
    kt = [e['t'] for e in E]
    ks = [e['x'] - e['L'] / 2 + c_mid for e in E]
    if stop:
        ks[-1] = E[-1]['x'] + c_stand - 0.012 * H
        kt.append(E[-1]['t'] + 0.5 * tau)
        ks.append(E[-1]['x'] + c_stand)
    env_k = [min(1.15, e['L'] / (0.40 * H)) for e in E] + ([0.0] if stop else [])
    if stop:
        env_k[-2] = 0.3 * env_k[-3]
    return dict(E=E, S=pchip(kt, ks), env=pchip(kt, env_k), phase=pchip([e['t'] for e in E], [e['k'] / 2 for e in E]),
                L=L, tau=tau, sgn0=sgn0, w_stand=w_stand, t_end=kt[-1])


def _foot(G, plan, s, t, toe_out):
    """Стопа в момент t: голеностоп, поворот стопы, режим ('st', доля опоры) или ('sw', доля переноса)."""
    H = G['H']
    evs = [e for e in plan['E'] if e['side'] == s]
    j = max([i for i, e in enumerate(evs) if e['t'] <= t] or [0])
    e = evs[j]
    nxt = evs[j + 1] if j + 1 < len(evs) else None
    sx = 1 if s == 'L' else -1
    yaw = sx * toe_out
    ho, to = G['heel_off'][s], G['toe_off'][s]
    Hpt = np.array([e['lat'], -e['x'], 0.0])
    rk = min(1.1, max(0.2, e['swing'] / (0.42 * H)))
    p_hs = 17 * D2R * rk
    rkn = min(1.1, max(0.2, nxt['swing'] / (0.42 * H))) if nxt else 0.0
    p_to = 55 * D2R * rkn
    if e['t_to'] is None or nxt is None or t <= e['t_to']:
        if e['t_to'] is not None and nxt is not None:
            a = (t - e['t']) / (e['t_to'] - e['t'])
            p = pchip([0, 0.13, 0.60, 0.82, 1.0], [p_hs, 0, 0, -0.38 * p_to, -p_to])(a)
        else:
            a = None
            p = p_hs * (1 - float(sstep(0.0, 0.16 * e['tau'], t - e['t'])))
        Df = RZ(yaw) @ RX(-p)
        if p >= 0:
            A = Hpt - Df @ ho                                     # перекат через пятку
        else:
            A = Hpt + RZ(yaw) @ (to - ho) - Df @ to               # перекат через носок
        return A, Df, ('st', a)
    u = (t - e['t_to']) / (nxt['t'] - e['t_to'])
    p_hs2 = 17 * D2R * rkn
    p = pchip([0, 0.12, 0.40, 0.70, 1.0], [-p_to, -1.15 * p_to, -0.35 * p_to, 0.2 * p_hs2, p_hs2])(u)
    Df = RZ(yaw) @ RX(-p)
    T0 = Hpt + RZ(yaw) @ (to - ho)
    H1 = np.array([nxt['lat'], -nxt['x'], 0.0])
    T1 = H1 + (RZ(yaw) @ RX(-p_hs2)) @ (to - ho)
    sm = u - 0.5 * math.sin(2 * math.pi * u) / (2 * math.pi)     # скорость стопы: пик в середине переноса, ~1.5 от средней
    T = T0 + (T1 - T0) * sm
    T[2] = T1[2] * float(sstep(0.5, 1.0, u)) + 0.024 * (H / 1.75) * max(rkn, 0.5) * math.sin(math.pi * u)
    A = T - Df @ to
    heel_z = (A + Df @ ho)[2]
    lift = 0.004 * (1 - float(sstep(0.85, 1.0, u))) - heel_z
    if lift > 0:
        A[2] += lift
    return A, Df, ('sw', u)


KNEE_ST = pchip([0, 0.2, 0.45, 0.66, 0.8], [5, 16, 8, 4, 5])    # сгиб колена в опоре, градусы


def walk(rig, f0, f1, p0, p1, z, step=None, stop=False, phase0=0.0, first='L', sway=1.0, toe_out=3.0,
         head_turn=None, fps=24, hold=0):
    """Идёт по прямой p0 -> p1 за кадры f0..f1. step — длина шага (м); stop — в конце останавливается и
    приставляет ногу; hold — сколько кадров после f1 стоять; head_turn: кадр -> угол головы (рад).
    Возвращает замеры по кадрам (для проверок)."""
    G = RIGS[rig.data.name]
    H = G['H']
    p0, p1 = np.array(p0[:2], float), np.array(p1[:2], float)
    d = p1 - p0
    D = float(np.linalg.norm(d))
    _place(rig, p0[0], p0[1], z, face_yaw(d[0], d[1]))
    T = (f1 - f0) / fps
    plan = _plan(G, D, T, step or 0.40 * H, stop, phase0, first)
    A_lat, A_yaw, A_list = 0.012 * H * sway, 4.5 * D2R * sway, 4.0 * D2R * sway
    tout = toe_out * D2R

    def body(t):
        env = max(0.0, plan['env'](t))
        ph = plan['phase'](t)                                     # +0.5 за каждый шаг; шаг k=1 делает first
        phL = ph + 0.5 if plan['sgn0'] > 0 else ph                # фаза левой ноги: целое — её касание пяткой
        lat = env * A_lat * math.sin(2 * math.pi * (phL - 0.05))
        yaw = -env * A_yaw * math.cos(2 * math.pi * phL)
        lst = -env * A_list * math.sin(2 * math.pi * (phL + 0.07))
        return env, phL, lat, yaw, lst

    def state(t):
        env, phL, lat, yaw, lst = body(t)
        Dh = RZ(yaw) @ RY(lst)
        pel = np.array([lat, -plan['S'](t), 0.0])
        feet = {s: _foot(G, plan, s, t, tout) for s in 'LR'}
        return env, phL, lat, yaw, lst, Dh, pel, feet

    def zlimit(st, strict=False):
        env, phL, lat, yaw, lst, Dh, pel, feet = st
        best = 1e9
        for s in 'LR':
            A, Df, (mode, a) = feet[s]
            if mode == 'sw' and a < 0.8:
                continue
            if strict:
                kk = 1.5
            elif mode == 'sw':
                kk = 2.0
            elif a is None:
                kk = 3.0
            else:
                kk = float(KNEE_ST(a)) * (0.6 + 0.4 * min(1.0, env)) if a < 0.8 else 3.0
            l1, l2 = G['l1'][s], G['l2'][s]
            dk2 = l1 * l1 + l2 * l2 + 2 * l1 * l2 * math.cos(kk * D2R)
            off = Dh @ G['hipoff'][s]
            r2 = (pel[0] + off[0] - A[0]) ** 2 + (pel[1] + off[1] - A[1]) ** 2
            best = min(best, A[2] + math.sqrt(max(dk2 - r2, 1e-6)) - off[2])
        return best

    sub = 4
    ts = np.arange(-8, (f1 - f0 + hold) * sub + 9) / (fps * sub)
    states = [state(t) for t in ts]
    zs = np.array([zlimit(s) for s in states])
    g = np.exp(-0.5 * (np.arange(-12, 13) / (0.03 * fps * sub)) ** 2)
    zs = np.convolve(np.pad(zs, 12, mode='edge'), g / g.sum(), mode='valid')
    zs = np.minimum(zs, np.array([zlimit(s, True) for s in states]))

    prev, log = {}, []
    for f in range(f0, f1 + hold + 1):
        i = 8 + (f - f0) * sub
        env, phL, lat, yaw, lst, Dh, pel, feet = states[i]
        pel = pel.copy()
        pel[2] = zs[i]
        t = ts[i]
        beta = 1.2 * D2R * env * sway * math.sin(2 * math.pi * (phL - 0.05))      # грудь к опорной ноге
        Dsp = RZ(-0.45 * yaw) @ RY(beta) @ RX(1.5 * D2R * env)
        Dhd = RZ((head_turn(f) if head_turn else 0.0) - 0.05 * yaw)
        yaw_lag = body(t - 0.08)[3]
        P = dict(pel=pel, Dh=Dh, Dsp=Dsp, Dhd=Dhd, Dsk=RZ(0.6 * yaw_lag),
                 sk_off=np.array([0.0, 0.0, (G['Z_HIP'] - pel[2]) * G['skirt_comp']]))
        for s in 'LR':
            A, Df, mode = feet[s]
            P['A' + s], P['Df' + s] = A, Df
            P['n' + s] = RZ(0.5 * yaw + (1 if s == 'L' else -1) * 0.5 * tout) @ FWD
        out = _apply(rig, G, f, P, prev)
        log.append(dict(f=f, t=t, phL=phL % 1.0, pel=pel, modeL=feet['L'][2], modeR=feet['R'][2],
                        kneeL=out['L'][0], kneeR=out['R'][0],
                        hipL=math.degrees(math.atan2(-(out['L'][2] @ np.array([0, 0, -1.0]))[1],
                                                     -(out['L'][2] @ np.array([0, 0, -1.0]))[2]))))
    cad = 60.0 / plan['tau']
    print(f'[walk] {rig.name}: путь {D:.2f} м за {T:.2f} с, шаг {plan["L"]:.2f} м, {cad:.0f} шаг/мин, '
          f'скорость {plan["L"] / plan["tau"]:.2f} м/с')
    if not (80 <= cad <= 135):
        print(f'[walk] ВНИМАНИЕ: темп {cad:.0f} шаг/мин вне обычных 80-135 — поправить путь, время или длину шага')
    return log


def idle(rig, f0, f1, x, y, z, yaw, seed=0.0, head=None, fps=24, shift=1.0, t_off=0):
    """Стоит: стопы на месте, вес медленно переходит с ноги на ногу, дыхание, поворот головы.
    t_off — сдвиг часов в кадрах: кадр f считается как f + t_off (чтобы соседний кадр-план продолжал движение без скачка)."""
    G = RIGS[rig.data.name]
    H = G['H']
    _place(rig, x, y, z, yaw)
    prev = {}
    I = np.eye(3)
    for f in range(f0, f1 + 1):
        t = (f + t_off) / fps
        sw = math.sin(t * 0.55 + seed)                            # перенос веса, период ~11 с
        br = math.sin(t * 1.6 + seed * 1.7)                       # дыхание
        lat = 0.014 * H * shift * sw
        lst = -2.0 * D2R * shift * sw                             # таз чуть выше со стороны опорной ноги
        Dh = RY(lst) @ RZ(0.8 * D2R * math.sin(t * 0.31 + seed * 2))
        pel = G['pel'] + np.array([lat, 0.004 * H * math.sin(t * 0.4 + seed), 0.0])
        zl = 1e9
        for s in 'LR':
            l = (G['l1'][s] + G['l2'][s]) * math.cos(1.5 * D2R)
            off = Dh @ G['hipoff'][s]
            A = G['ankle'][s]
            r2 = (pel[0] + off[0] - A[0]) ** 2 + (pel[1] + off[1] - A[1]) ** 2
            zl = min(zl, A[2] + math.sqrt(max(l * l - r2, 1e-6)) - off[2])
        pel[2] = zl
        Dsp = RY(-0.6 * lst + 0.3 * D2R * sw) @ RX(0.5 * D2R * br)
        Dhd = RZ((head(f + t_off) if head else 0.0) + 1.2 * D2R * math.sin(t * 0.47 + seed)) @ RX(0.6 * D2R * math.sin(t * 0.7 + seed))
        P = dict(pel=pel, Dh=Dh, Dsp=Dsp, Dhd=Dhd, Dsk=I, sk_off=np.array([0.0, 0.0, (G['Z_HIP'] - pel[2]) * G['skirt_comp']]))
        for s in 'LR':
            P['A' + s], P['Df' + s], P['n' + s] = G['ankle'][s], I, FWD
        _apply(rig, G, f, P, prev)
