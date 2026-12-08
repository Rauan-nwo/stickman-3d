"""Набор детальной городской сцены: быстрый сборщик мешей (numpy) и материалы по UV.
Дома строятся из тысяч брусков и четырёхугольников; всё копится массивами и уходит в один меш на слой.
UV у каждой грани свои (вдоль стены и по высоте, в метрах), поэтому кирпич ложится ровно на стену под любым углом."""
import bpy, math, os, sys
import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'blender'))
import ny_kit as K


def A(v):
    return np.atleast_1d(np.asarray(v, dtype=np.float64))


class Mesh:
    def __init__(self, name):
        self.name, self.P, self.UV, self.MI, self.C, self.NG, self.mats, self._ix = name, [], [], [], [], [], [], {}
        self.nq = 0

    def mi(self, mat):
        if mat.name not in self._ix:
            self._ix[mat.name] = len(self.mats)
            self.mats.append(mat)
        return self._ix[mat.name]

    def quads(self, P, UV, mat, col=None):
        P = np.asarray(P, np.float32).reshape(-1, 4, 3)
        n = len(P)
        if n == 0:
            return
        self.P.append(P)
        self.UV.append(np.asarray(UV, np.float32).reshape(-1, 4, 2))
        self.MI.append(np.full(n, self.mi(mat), np.int32))
        if col is None:
            self.C.append(np.ones((n, 3), np.float32))
        else:
            col = np.asarray(col, np.float32)
            self.C.append(np.broadcast_to(col if col.ndim == 1 or len(col) == n else np.repeat(col, n // len(col), axis=0), (n, 3)))
        self.nq += n

    def ngon(self, pts, uv, mat, col=None):
        self.NG.append((np.asarray(pts, np.float32), np.asarray(uv, np.float32), self.mi(mat), (1, 1, 1) if col is None else col))

    def build(self, coll=None):
        nq, ng = self.nq, len(self.NG)
        nv = nq * 4 + sum(len(g[0]) for g in self.NG)
        co = np.empty((nv, 3), np.float32)
        uv = np.empty((nv, 2), np.float32)
        col = np.ones((nv, 4), np.float32)
        mi = np.empty(nq + ng, np.int32)
        ls = np.empty(nq + ng, np.int32)
        if nq:
            co[:nq * 4] = np.concatenate(self.P).reshape(-1, 3)
            uv[:nq * 4] = np.concatenate(self.UV).reshape(-1, 2)
            col[:nq * 4, :3] = np.repeat(np.concatenate(self.C), 4, axis=0) ** 2.2
            mi[:nq] = np.concatenate(self.MI)
            ls[:nq] = np.arange(nq) * 4
        k = nq * 4
        for i, (p, u, m, c) in enumerate(self.NG):
            n = len(p)
            co[k:k + n], uv[k:k + n], col[k:k + n, :3], mi[nq + i], ls[nq + i] = p, u, np.asarray(c, np.float32) ** 2.2, m, k
            k += n
        me = bpy.data.meshes.new(self.name)
        me.vertices.add(nv)
        me.loops.add(nv)
        me.polygons.add(nq + ng)
        me.vertices.foreach_set('co', co.ravel())
        me.loops.foreach_set('vertex_index', np.arange(nv, dtype=np.int32))
        me.polygons.foreach_set('loop_start', ls)
        me.polygons.foreach_set('material_index', mi)
        for m in self.mats:
            me.materials.append(m)
        me.uv_layers.new(name='uv').data.foreach_set('uv', uv.ravel())
        me.color_attributes.new('tint', 'BYTE_COLOR', 'CORNER').data.foreach_set('color', col.ravel())
        me.update(calc_edges=True)
        ob = bpy.data.objects.new(self.name, me)
        (coll or bpy.context.scene.collection).objects.link(ob)
        self.P = self.UV = self.MI = self.C = self.NG = None
        print(f'[dkit] {self.name}: {nq} quads, {ng} ngons, {len(self.mats)} materials')
        return ob


class Fr:
    """Местная система стены: u — вдоль стены, y — наружу от стены, z — вверх. Начало — левый нижний угол."""

    def __init__(self, M, o, u, z=0.0, uo=0.0):
        self.M, self.z, self.uo = M, z, uo
        self.o = np.array(o[:2], dtype=np.float64)
        self.u = np.array(u[:2], dtype=np.float64)
        self.n = np.array((self.u[1], -self.u[0]))

    def W(self, U, Y, Z):
        U, Y, Z = np.broadcast_arrays(U, Y, Z)
        return np.stack([self.o[0] + self.u[0] * U + self.n[0] * Y, self.o[1] + self.u[1] * U + self.n[1] * Y, Z + self.z], -1)

    def box(self, u0, u1, y0, y1, z0, z1, mat, col=None, faces='ftblr'):
        """Бруски (любое число сразу). Грани: f — лицо (наружу), k — тыл, t — верх, b — низ, l/r — бока."""
        u0, u1, y0, y1, z0, z1 = [q.ravel() for q in np.broadcast_arrays(A(u0), A(u1), A(y0), A(y1), A(z0), A(z1))]
        if u0.size == 0:
            return
        for f in faces:
            if f == 'f':
                U, Y, Z, a, b = (u0, u1, u1, u0), (y1,) * 4, (z0, z0, z1, z1), 0, 2
            elif f == 'k':
                U, Y, Z, a, b = (u1, u0, u0, u1), (y0,) * 4, (z0, z0, z1, z1), 0, 2
            elif f == 't':
                U, Y, Z, a, b = (u0, u0, u1, u1), (y0, y1, y1, y0), (z1,) * 4, 0, 1
            elif f == 'b':
                U, Y, Z, a, b = (u0, u1, u1, u0), (y0, y0, y1, y1), (z0,) * 4, 0, 1
            elif f == 'r':
                U, Y, Z, a, b = (u1,) * 4, (y0, y0, y1, y1), (z0, z1, z1, z0), 1, 2
            else:
                U, Y, Z, a, b = (u0,) * 4, (y0, y1, y1, y0), (z0, z0, z1, z1), 1, 2
            L = (np.stack(U, 1), np.stack(Y, 1), np.stack(Z, 1))
            uv = np.stack([L[a] + (self.uo if a == 0 else 0.0), L[b]], -1)
            self.M.quads(self.W(*L), uv, mat, col)

    def quad(self, c, mat, col=None, uv=None):
        """Произвольные четырёхугольники: c — (N,4,3) местных (u, y, z), обход против часовой, если смотреть на лицо."""
        c = np.asarray(c, dtype=np.float64).reshape(-1, 4, 3)
        if uv is None:
            uv = np.stack([c[..., 0] + self.uo, c[..., 2]], -1)
        self.M.quads(self.W(c[..., 0], c[..., 1], c[..., 2]), uv, mat, col)

    def tri(self, c, mat, col=None):
        c = np.asarray(c, dtype=np.float64).reshape(3, 3)
        self.M.ngon(self.W(c[:, 0], c[:, 1], c[:, 2]), np.stack([c[:, 0], c[:, 2]], -1), mat, col)


def prism(M, cx, cy, r, z0, z1, n, mat, col=None, r1=None, cap=True, rot=0.0):
    """Многогранный цилиндр или усечённый конус (r1 — радиус верха; 0 — конус)."""
    a = rot + np.arange(n + 1) * 2 * math.pi / n
    r1 = r if r1 is None else r1
    x0, y0, x1, y1 = cx + r * np.cos(a), cy + r * np.sin(a), cx + r1 * np.cos(a), cy + r1 * np.sin(a)
    P = np.stack([np.stack([x0[:-1], y0[:-1], np.full(n, z0)], 1), np.stack([x0[1:], y0[1:], np.full(n, z0)], 1),
                  np.stack([x1[1:], y1[1:], np.full(n, z1)], 1), np.stack([x1[:-1], y1[:-1], np.full(n, z1)], 1)], 1)
    s = a * r
    UV = np.stack([np.stack([s[:-1], np.full(n, z0)], 1), np.stack([s[1:], np.full(n, z0)], 1),
                   np.stack([s[1:], np.full(n, z1)], 1), np.stack([s[:-1], np.full(n, z1)], 1)], 1)
    M.quads(P, UV, mat, col)
    if cap and r1 > 1e-3:
        M.ngon(np.stack([x1[:-1], y1[:-1], np.full(n, z1)], 1), np.stack([x1[:-1], y1[:-1]], 1), mat, col)


def inset(r, d):
    """Сдвиг контура (против часовой) внутрь на d со срезанными углами."""
    r = np.asarray(r, dtype=np.float64)
    e = np.roll(r, -1, 0) - r
    L = np.maximum(np.hypot(e[:, 0], e[:, 1]), 1e-6)
    n1 = np.stack([e[:, 1], -e[:, 0]], 1) / L[:, None]
    n0 = np.roll(n1, 1, 0)
    den = np.maximum(1.0 + (n1 * n0).sum(1), 0.35)
    return r - d * (n1 + n0) / den[:, None]


def inside(r, x, y):
    """Точки (x, y) внутри многоугольника r — лучом."""
    r = np.asarray(r)
    x, y = np.asarray(x, dtype=np.float64), np.asarray(y, dtype=np.float64)
    c = np.zeros(x.shape, dtype=bool)
    n = len(r)
    for i in range(n):
        x0, y0 = r[i]
        x1, y1 = r[(i + 1) % n]
        if y0 == y1:
            continue
        hit = ((y0 > y) != (y1 > y)) & (x < (x1 - x0) * (y - y0) / (y1 - y0) + x0)
        c ^= hit
    return c


# ---------------------------------------------------------------- материалы
def _new(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    return m, nt, next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')


def _math(nt, op, a, b=None, c=None, clamp=False):
    n = nt.nodes.new('ShaderNodeMath')
    n.operation, n.use_clamp = op, clamp
    for i, v in enumerate((a, b, c)):
        if v is None:
            continue
        if hasattr(v, 'is_output'):
            nt.links.new(v, n.inputs[i])
        else:
            n.inputs[i].default_value = v
    return n.outputs[0]


def _mix(nt, fac, a, b, blend='MIX'):
    n = nt.nodes.new('ShaderNodeMix')
    n.data_type, n.blend_type = 'RGBA', blend
    for inp, v in ((n.inputs[0], fac), (n.inputs[6], a), (n.inputs[7], b)):
        if hasattr(v, 'is_output'):
            nt.links.new(v, inp)
        elif isinstance(v, (tuple, list)):
            inp.default_value = (*v[:3], 1.0)
        else:
            inp.default_value = v
    return n.outputs[2]


def _tint(nt):
    n = nt.nodes.new('ShaderNodeVertexColor')
    n.layer_name = 'tint'
    return n.outputs['Color']


def _pos(nt):
    g = nt.nodes.new('ShaderNodeNewGeometry')
    s = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(g.outputs['Position'], s.inputs[0])
    return g.outputs['Position'], s.outputs


def _noise(nt, vec, scale, detail=3.0):
    n = nt.nodes.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value, n.inputs['Detail'].default_value = scale, detail
    nt.links.new(vec, n.inputs['Vector'])
    return n.outputs[0]


def _soot(nt, col, amount, ground=0.5, col2=(0.035, 0.03, 0.027)):
    """Копоть пятнами и тёмный низ стены."""
    pos, xyz = _pos(nt)
    nz = _noise(nt, pos, 0.13, 4.0)
    mr = nt.nodes.new('ShaderNodeMapRange')
    mr.interpolation_type = 'SMOOTHSTEP'
    mr.inputs[1].default_value, mr.inputs[2].default_value, mr.inputs[3].default_value, mr.inputs[4].default_value = 0.0, 9.0, 1.0, 0.0
    nt.links.new(xyz[2], mr.inputs[0])
    f = _math(nt, 'ADD', _math(nt, 'MULTIPLY', _math(nt, 'SUBTRACT', nz, 0.35), amount * 1.6),
              _math(nt, 'MULTIPLY', mr.outputs[0], ground), clamp=True)
    return _mix(nt, f, col, col2)


def uvmat(name, tid, size, val=1.0, desat=0.0, tint=None, rough=(1.0, 0.0), bump=0.4, bump_dist=0.03, soot=0.3,
          ground=0.45, metal=None, attr=True, flatten=0.0):
    """PBR-материал из набора assets/tex по UV (в метрах); цвет множится на атрибут «tint» грани."""
    f = K.MAN[tid]['files']
    m, nt, bsdf = _new(name)
    uvn = nt.nodes.new('ShaderNodeUVMap')
    uvn.uv_map = 'uv'
    mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (1.0 / size,) * 3
    nt.links.new(uvn.outputs[0], mp.inputs['Vector'])

    def img(key, cs):
        n = nt.nodes.new('ShaderNodeTexImage')
        n.image = bpy.data.images.load(os.path.join(K.ROOT, f[key]), check_existing=True)
        n.image.colorspace_settings.name = cs
        nt.links.new(mp.outputs[0], n.inputs['Vector'])
        return n.outputs['Color']

    col = img('diff', 'sRGB')
    if flatten:                                                            # приглушить пестроту: подмешать средний цвет
        im = bpy.data.images.load(os.path.join(K.ROOT, f['diff']), check_existing=True)
        t = im.copy()
        t.scale(8, 8)
        px = np.empty(256, np.float32)
        t.pixels.foreach_get(px)
        bpy.data.images.remove(t)
        mean = px.reshape(-1, 4)[:, :3].mean(axis=0) ** 2.2             # пиксели в sRGB, смешиваем в линейном
        if mean.max() > 0:
            col = _mix(nt, flatten, col, tuple(float(q) for q in mean))
    if desat or val != 1.0:
        hs = nt.nodes.new('ShaderNodeHueSaturation')
        hs.inputs['Saturation'].default_value, hs.inputs['Value'].default_value = 1.0 - desat, val
        nt.links.new(col, hs.inputs['Color'])
        col = hs.outputs['Color']
    if tint is not None:
        col = _mix(nt, 1.0, col, tint, 'MULTIPLY')
    if attr:
        col = _mix(nt, 1.0, col, _tint(nt), 'MULTIPLY')
    if soot or ground:
        col = _soot(nt, col, soot, ground)
    nt.links.new(col, bsdf.inputs['Base Color'])
    if 'rough' in f:
        nt.links.new(_math(nt, 'MULTIPLY_ADD', img('rough', 'Non-Color'), rough[0], rough[1], clamp=True), bsdf.inputs['Roughness'])
    else:
        bsdf.inputs['Roughness'].default_value = min(1.0, 0.5 * rough[0] + rough[1])
    bsdf.inputs['Metallic'].default_value = metal or 0.0
    if bump and 'disp' in f:
        b = nt.nodes.new('ShaderNodeBump')
        b.inputs['Strength'].default_value, b.inputs['Distance'].default_value = bump, bump_dist
        nt.links.new(img('disp', 'Non-Color'), b.inputs['Height'])
        nt.links.new(b.outputs['Normal'], bsdf.inputs['Normal'])
    return m


def flat(name, color=(1, 1, 1), rough=0.6, metal=0.0, attr=True, soot=0.0, ground=0.0, spec=None, var=0.0):
    """Ровная краска: цвет × атрибут «tint»; var — неровность тона пятнами."""
    m, nt, bsdf = _new(name)
    col = None
    if attr:
        col = _mix(nt, 1.0, color, _tint(nt), 'MULTIPLY')
    if var:
        pos, _ = _pos(nt)
        base = col if col is not None else (*color, 1.0)
        dark = _mix(nt, 1.0, base, (1.0 - var,) * 3, 'MULTIPLY')
        col = _mix(nt, _noise(nt, pos, 0.9, 5.0), dark, base)
    if soot or ground:
        col = _soot(nt, col if col is not None else (*color, 1.0), soot, ground)
    if col is not None and hasattr(col, 'is_output'):
        nt.links.new(col, bsdf.inputs['Base Color'])
    else:
        bsdf.inputs['Base Color'].default_value = (*color, 1.0)
    bsdf.inputs['Roughness'].default_value, bsdf.inputs['Metallic'].default_value = rough, metal
    if spec is not None:
        bsdf.inputs['Specular IOR Level'].default_value = spec
    return m


def stripes(name, pitch=0.32):
    """Маркиза: полосы цвета «tint» и белёного холста вдоль u."""
    m, nt, bsdf = _new(name)
    uvn = nt.nodes.new('ShaderNodeUVMap')
    uvn.uv_map = 'uv'
    s = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(uvn.outputs[0], s.inputs[0])
    fr = _math(nt, 'FRACT', _math(nt, 'DIVIDE', s.outputs[0], pitch))
    col = _mix(nt, _math(nt, 'GREATER_THAN', fr, 0.5), _tint(nt), (0.74, 0.70, 0.60))
    pos, _ = _pos(nt)
    col = _mix(nt, _math(nt, 'MULTIPLY', _noise(nt, pos, 1.5, 4.0), 0.45), col, (0.25, 0.22, 0.18))
    nt.links.new(col, bsdf.inputs['Base Color'])
    bsdf.inputs['Roughness'].default_value = 0.9
    return m


def far_wall(name):
    """Дальние дома-призмы: стена цвета «tint» и окна сеткой по UV (2,5 м по стене, 3,3 м этаж)."""
    m, nt, bsdf = _new(name)
    uvn = nt.nodes.new('ShaderNodeUVMap')
    uvn.uv_map = 'uv'
    s = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(uvn.outputs[0], s.inputs[0])
    u, v = s.outputs[0], s.outputs[1]
    fu = _math(nt, 'FRACT', _math(nt, 'DIVIDE', u, 2.5))
    fv = _math(nt, 'FRACT', _math(nt, 'DIVIDE', _math(nt, 'SUBTRACT', v, 4.2), 3.3))
    mk = _math(nt, 'MULTIPLY', _math(nt, 'GREATER_THAN', fu, 0.30), _math(nt, 'LESS_THAN', fu, 0.70))
    mk = _math(nt, 'MULTIPLY', mk, _math(nt, 'MULTIPLY', _math(nt, 'GREATER_THAN', fv, 0.22), _math(nt, 'LESS_THAN', fv, 0.80)))
    mk = _math(nt, 'MULTIPLY', mk, _math(nt, 'GREATER_THAN', v, 4.2))
    pos, _ = _pos(nt)
    wall = _mix(nt, _math(nt, 'MULTIPLY', _noise(nt, pos, 0.06, 4.0), 0.55), _tint(nt), (0.05, 0.043, 0.038))
    nt.links.new(_mix(nt, _math(nt, 'MULTIPLY', mk, 0.88), wall, (0.02, 0.024, 0.028)), bsdf.inputs['Base Color'])
    nt.links.new(_math(nt, 'SUBTRACT', 0.9, _math(nt, 'MULTIPLY', mk, 0.7)), bsdf.inputs['Roughness'])
    return m
