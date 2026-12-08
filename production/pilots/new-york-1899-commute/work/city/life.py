"""Жизнь квартала: деревья, фонтан, ограды газонов, фонари, рельсы, повозки с лошадьми, вагоны, прохожие, поезда эстакады.
Всё, что движется, лежит в одном меше с атрибутом скорости «vel» (м/с на вершину) и сдвигается узлами геометрии
по времени сцены — фигуры едут и идут ровно, без пересборки сцены на каждый кадр.
Облик, число и расстановка — ИЛЛЮСТРАТИВНО (по фотографиям эпохи в общих чертах)."""
import bpy, bmesh, math
import dkit as DK
import numpy as np
from dkit import Mesh, Fr, prism, flat
import dhouse as DH
import landmarks as LM
import sites as S
import bridge as BR

V = DH.V
TAU = 2 * math.pi


class Movers:
    def __init__(self, name):
        self.M, self.seg = Mesh(name), []

    def begin(self):
        self._q, self._g = self.M.nq, len(self.M.NG)

    def end(self, vel):
        self.seg.append((self._q, self.M.nq, self._g, len(self.M.NG), (float(vel[0]), float(vel[1]), float(vel[2]) if len(vel) > 2 else 0.0)))

    def build(self):
        M = self.M
        ngl = np.array([len(g[0]) for g in M.NG], dtype=np.int64)
        ngo = M.nq * 4 + np.concatenate([[0], np.cumsum(ngl)])
        vel = np.zeros((int(ngo[-1]), 3), np.float32)
        for q0, q1, g0, g1, v in self.seg:
            vel[q0 * 4:q1 * 4] = v
            vel[ngo[g0]:ngo[g1]] = v
        ob = M.build()
        ob.data.attributes.new('vel', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', vel.ravel())
        ng = bpy.data.node_groups.new('move_by_time', 'GeometryNodeTree')
        ng.interface.new_socket('Geometry', in_out='INPUT', socket_type='NodeSocketGeometry')
        ng.interface.new_socket('Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry')
        nin, nout = ng.nodes.new('NodeGroupInput'), ng.nodes.new('NodeGroupOutput')
        sp = ng.nodes.new('GeometryNodeSetPosition')
        na = ng.nodes.new('GeometryNodeInputNamedAttribute')
        na.data_type = 'FLOAT_VECTOR'
        na.inputs['Name'].default_value = 'vel'
        tm = ng.nodes.new('GeometryNodeInputSceneTime')
        vm = ng.nodes.new('ShaderNodeVectorMath')
        vm.operation = 'SCALE'
        ng.links.new(na.outputs[0], vm.inputs[0])
        ng.links.new(tm.outputs['Seconds'], vm.inputs['Scale'])
        ng.links.new(vm.outputs['Vector'], sp.inputs['Offset'])
        ng.links.new(nin.outputs[0], sp.inputs['Geometry'])
        ng.links.new(sp.outputs['Geometry'], nout.inputs[0])
        ob.modifiers.new('move', 'NODES').node_group = ng
        return ob


def sbox(fr, prof, y0, y1, mat, col=None):
    """Профиль (u, z) против часовой, вытянутый поперёк от y0 до y1."""
    p = np.asarray(prof, dtype=np.float64)
    n = len(p)
    fr.M.ngon(fr.W(p[:, 0], y1, p[:, 1]), p, mat, col)
    fr.M.ngon(fr.W(p[::-1, 0], y0, p[::-1, 1]), p[::-1], mat, col)
    q = np.roll(p, -1, 0)
    c = lambda a, y: np.column_stack([a[:, 0], np.full(n, y), a[:, 1]])
    fr.quad(np.stack([c(p, y0), c(q, y0), c(q, y1), c(p, y1)], 1), mat, col)


# ---------------------------------------------------------------- люди
COAT = [V(0.12, 0.12, 0.13), V(0.16, 0.14, 0.12), V(0.22, 0.20, 0.18), V(0.26, 0.22, 0.17), V(0.14, 0.16, 0.20), V(0.30, 0.29, 0.27),
        V(0.20, 0.13, 0.11)]
DRESS = [V(0.16, 0.18, 0.26), V(0.30, 0.16, 0.16), V(0.20, 0.24, 0.20), V(0.14, 0.13, 0.13), V(0.42, 0.38, 0.32), V(0.36, 0.28, 0.22),
         V(0.62, 0.60, 0.56)]
SKIN = V(0.72, 0.56, 0.46)
HAT = [V(0.09, 0.09, 0.09), V(0.09, 0.09, 0.09), V(0.20, 0.15, 0.11), V(0.70, 0.66, 0.52), V(0.28, 0.28, 0.27)]


def person(M, m, x, y, hd, rs, z0=0.0, seated=False):
    C = m['cloth']
    s = float(rs.uniform(0.93, 1.06))
    nx, ny = math.sin(hd), -math.cos(hd)                                   # вправо от направления
    woman = rs.random() < 0.28 and not seated
    zb = z0 - (0.45 if seated else 0.0)
    if woman:
        dc = DRESS[int(rs.integers(len(DRESS)))]
        prism(M, x, y, 0.33 * s, z0, z0 + 1.02 * s, 8, C, dc, r1=0.15 * s, cap=False)
        prism(M, x, y, 0.17 * s, z0 + 1.0 * s, z0 + 1.42 * s, 8, C, dc * 1.08 if rs.random() < 0.6 else V(0.75, 0.73, 0.68), r1=0.15 * s)
        hat, brim = HAT[int(rs.integers(len(HAT)))], 0.21
    else:
        cc = COAT[int(rs.integers(len(COAT)))]
        tc = cc * 0.85 if rs.random() < 0.6 else COAT[int(rs.integers(len(COAT)))]
        if not seated:
            for sg in (-1, 1):
                prism(M, x + nx * 0.09 * sg * s, y + ny * 0.09 * sg * s, 0.075 * s, z0, z0 + 0.86 * s, 6, C, tc, cap=False)
        prism(M, x, y, 0.2 * s, zb + 0.74 * s, zb + 1.47 * s, 8, C, cc, r1=0.17 * s)
        for sg in (-1, 1):
            prism(M, x + nx * 0.24 * sg * s, y + ny * 0.24 * sg * s, 0.055 * s, zb + 0.84 * s, zb + 1.42 * s, 5, C, cc, cap=False)
        hat, brim = HAT[int(rs.integers(len(HAT)))], 0.155
    zh = zb + 1.48 * s
    prism(M, x, y, 0.095 * s, zh, zh + 0.23 * s, 8, C, SKIN * float(rs.uniform(0.8, 1.0)))
    prism(M, x, y, brim * s, zh + 0.2 * s, zh + 0.225 * s, 10, C, hat)
    prism(M, x, y, 0.1 * s, zh + 0.225 * s, zh + (0.3 if woman else 0.35) * s, 8, C, hat, r1=0.085 * s)


# ---------------------------------------------------------------- лошади, повозки, вагоны
HORSE = [V(0.30, 0.19, 0.12), V(0.36, 0.23, 0.14), V(0.13, 0.11, 0.10), V(0.24, 0.16, 0.11), V(0.58, 0.56, 0.52), V(0.20, 0.14, 0.10)]
HPROF = [(-0.80, 0.95), (0.55, 0.92), (0.72, 1.05), (0.82, 1.45), (1.10, 1.78), (1.38, 1.62), (1.46, 1.72), (1.18, 2.02), (1.02, 2.08),
         (0.60, 1.62), (-0.10, 1.52), (-0.75, 1.58), (-0.92, 1.40), (-0.90, 1.05)]
WAGON = [V(0.16, 0.24, 0.18), V(0.34, 0.14, 0.12), V(0.52, 0.42, 0.20), V(0.14, 0.17, 0.26), V(0.12, 0.12, 0.12), V(0.62, 0.58, 0.48),
         V(0.30, 0.22, 0.15)]
WHEEL = [V(0.40, 0.16, 0.12), V(0.55, 0.45, 0.20), V(0.14, 0.13, 0.12), V(0.30, 0.22, 0.15)]
WOOD = V(0.42, 0.34, 0.25)


def horse(fr, m, uc, yc, rs):
    C = m['cloth']
    col = HORSE[int(rs.integers(len(HORSE)))]
    sbox(fr, [(uc + a, b) for a, b in HPROF], yc - 0.24, yc + 0.24, C, col)
    lu = np.array([uc - 0.72, uc - 0.72, uc + 0.55, uc + 0.55]) + rs.uniform(-0.12, 0.12, 4)
    ly = np.array([yc - 0.15, yc + 0.15, yc - 0.15, yc + 0.15])
    fr.box(lu - 0.07, lu + 0.07, ly - 0.06, ly + 0.06, 0.0, 1.0, C, col * 0.85, 'fklr')
    fr.box(uc - 1.0, uc - 0.9, yc - 0.06, yc + 0.06, 0.7, 1.42, C, col * 0.5, 'fklrb')
    fr.box(uc + 0.6, uc + 0.72, yc - 0.27, yc + 0.27, 1.05, 1.62, C, V(0.08, 0.07, 0.06), 'fklrt')


def wheel(fr, m, uc, y, r, col):
    """Колесо со спицами: обод, шина, восемь спиц, ступица."""
    C = m['cloth']
    th = np.linspace(0, TAU, 17)
    ri = r - 0.075
    q = lambda rr, yy: np.column_stack([uc + rr * np.cos(th), np.full(17, yy), r + rr * np.sin(th)])
    for yy, flip in ((y + 0.03, False), (y - 0.03, True)):
        i, o = q(ri, yy), q(r, yy)
        c = np.stack([i[:-1], o[:-1], o[1:], i[1:]], 1)
        fr.quad(c[:, ::-1] if flip else c, C, col)
    o1, o0, i1, i0 = q(r, y + 0.03), q(r, y - 0.03), q(ri, y + 0.03), q(ri, y - 0.03)
    fr.quad(np.stack([o0[:-1], o0[1:], o1[1:], o1[:-1]], 1), C, V(0.12, 0.12, 0.12))
    fr.quad(np.stack([i0[1:], i0[:-1], i1[:-1], i1[1:]], 1), C, col * 0.7)
    an = np.arange(8) * TAU / 8 + 0.2
    ca, sa = np.cos(an), np.sin(an)
    px, pz = -sa * 0.028, ca * 0.028
    yy = np.full(8, y)
    P = np.stack([np.column_stack([uc + px, yy, r + pz]), np.column_stack([uc - px, yy, r - pz]),
                  np.column_stack([uc - px + ri * ca, yy, r - pz + ri * sa]), np.column_stack([uc + px + ri * ca, yy, r + pz + ri * sa])], 1)
    fr.quad(P, C, col)
    fr.quad(P[:, ::-1], C, col)
    fr.box(uc - 0.09, uc + 0.09, y - 0.07, y + 0.07, r - 0.09, r + 0.09, m['cloth'], V(0.08, 0.08, 0.08), 'fktblr')


def wagon(fr, m, rs, kind=None):
    """Повозка с лошадью; начало системы — середина кузова, едет вдоль +u."""
    C = m['cloth']
    kind = kind or ('dray', 'dray', 'van', 'van', 'cab')[int(rs.integers(5))]
    wc = WHEEL[int(rs.integers(len(WHEEL)))]
    bc = WAGON[int(rs.integers(len(WAGON)))]
    M = fr.M
    ox, oy = fr.o
    at = lambda u, y: (ox + fr.u[0] * u + fr.n[0] * y, oy + fr.u[1] * u + fr.n[1] * y)
    hd = math.atan2(fr.u[1], fr.u[0])
    if kind == 'cab':
        sbox(fr, [(-1.0, 0.75), (0.55, 0.75), (0.75, 1.25), (0.45, 2.15), (-0.85, 2.2), (-1.05, 1.5)], -0.6, 0.6, C, V(0.09, 0.09, 0.10))
        fr.box(-0.6, 0.2, -0.61, 0.61, 1.45, 1.95, m['glass'], V(0.5, 0.5, 0.5), 'fk')
        fr.box(0.6, 1.05, -0.45, 0.45, 1.55, 1.68, C, V(0.10, 0.10, 0.10), 'fktblr')
        person(M, m, *at(0.85, 0.0), hd, rs, z0=1.68 + fr.z, seated=True)
        for sg in (-1, 1):
            wheel(fr, m, -0.45, sg * 0.72, 0.62, wc)
            wheel(fr, m, 0.75, sg * 0.66, 0.42, wc)
        hu = 2.55
    else:
        fr.box(-2.0, 1.25, -0.85, 0.85, 0.95, 1.12, C, WOOD * float(rs.uniform(0.7, 1.0)), 'fktblr')
        if kind == 'van':
            sbox(fr, [(-2.0, 1.12), (0.75, 1.12), (0.75, 2.62), (-0.6, 2.78), (-2.0, 2.62)], -0.82, 0.82, C, bc)
            sg_c = DH.GOLD[int(rs.integers(len(DH.GOLD)))] if bc.sum() < 1.0 else V(0.12, 0.12, 0.12)
            fr.box(-1.7, 0.45, -0.835, 0.835, 1.95, 2.35, C, sg_c * 0.9, 'fk')
            fr.box(-2.1, 1.45, -0.9, 0.9, 2.74, 2.8, C, bc * 0.6, 'fktblr')
            fr.box(0.8, 1.25, -0.6, 0.6, 1.5, 1.6, C, WOOD * 0.7, 'fktblr')
            person(M, m, *at(1.02, 0.0), hd, rs, z0=1.6 + fr.z, seated=True)
        else:
            fr.box(-2.0, 1.25, -0.87, -0.83, 1.12, 1.45, C, bc, 'fktlr')
            fr.box(-2.0, 1.25, 0.83, 0.87, 1.12, 1.45, C, bc, 'fktlr')
            load = int(rs.integers(3))
            if load == 0:                                                  # бочки
                for bu in np.arange(-1.65, 0.4, 0.66):
                    for by in (-0.38, 0.38):
                        c = at(float(bu), by)
                        prism(M, c[0], c[1], 0.3, 1.12, 1.95, 8, C, V(0.38, 0.28, 0.18) * float(rs.uniform(0.75, 1.0)))
            elif load == 1:                                                # ящики
                bu = np.arange(-1.9, 0.3, 0.75)
                hh = rs.uniform(0.5, 1.3, len(bu))
                fr.box(bu, bu + 0.68, -0.72, 0.72, 1.12, 1.12 + hh, C, WOOD * float(rs.uniform(0.9, 1.3)), 'fktlr')
            else:                                                          # мешки под брезентом
                sbox(fr, [(-1.9, 1.12), (0.5, 1.12), (0.3, 1.65), (-0.6, 1.9), (-1.7, 1.7)], -0.75, 0.75, C, V(0.52, 0.48, 0.38))
            fr.box(0.75, 1.2, -0.6, 0.6, 1.5, 1.6, C, WOOD * 0.7, 'fktblr')
            person(M, m, *at(0.97, 0.0), hd, rs, z0=1.6 + fr.z, seated=True)
        for sg in (-1, 1):
            wheel(fr, m, -1.3, sg * 0.93, 0.62, wc)
            wheel(fr, m, 0.6, sg * 0.93, 0.47, wc)
        hu = 3.05
    team = kind == 'dray' and rs.random() < 0.4
    for hy in ((-0.42, 0.42) if team else (0.0,)):
        horse(fr, m, hu, hy, rs)
    for sy in ((-0.84, 0.0, 0.84) if team else (-0.4, 0.4)):
        fr.box(1.2 if kind != 'cab' else 0.7, hu + 0.6, sy - 0.03, sy + 0.03, 1.02, 1.08, C, WOOD * 0.6, 'fktb')


CARC = [(V(0.50, 0.18, 0.13), V(0.80, 0.74, 0.58)), (V(0.62, 0.50, 0.18), V(0.82, 0.78, 0.66)), (V(0.20, 0.30, 0.22), V(0.80, 0.76, 0.62))]


def streetcar(fr, m, rs):
    C = m['cloth']
    a, b = CARC[int(rs.integers(len(CARC)))]
    fr.box(-4.3, 4.3, -1.1, 1.1, 0.5, 1.4, C, a, 'fkblr')
    fr.box(-4.3, 4.3, -1.08, 1.08, 1.4, 2.12, m['glass'], V(0.45, 0.45, 0.45), 'fklr')
    up = np.arange(-4.3, 4.31, 0.78)
    fr.box(up - 0.05, up + 0.05, -1.1, 1.1, 1.4, 2.12, C, b, 'fklr')
    fr.box(-4.3, 4.3, -1.1, 1.1, 2.12, 2.4, C, b, 'fklr')
    fr.box(-5.0, 5.0, -1.2, 1.2, 2.4, 2.5, C, V(0.30, 0.29, 0.27), 'fktblr')
    fr.box(-3.9, 3.9, -0.55, 0.55, 2.5, 2.78, C, b * 0.9, 'fklr')
    fr.box(-4.05, 4.05, -0.68, 0.68, 2.78, 2.86, C, V(0.30, 0.29, 0.27), 'fktblr')
    for sg in (-1, 1):
        fr.box(min(sg * 4.3, sg * 5.0), max(sg * 4.3, sg * 5.0), -1.05, 1.05, 0.5, 0.6, C, V(0.2, 0.18, 0.15), 'fktblr')
        e = sg * 4.95
        fr.box(e - 0.04, e + 0.04, -1.0, 1.0, 0.6, 1.4, C, a, 'fktlr')
        fr.box(sg * 2.6 - 0.8, sg * 2.6 + 0.8, -0.78, 0.78, 0.08, 0.5, C, V(0.07, 0.07, 0.07), 'fklr')
    ox, oy = fr.o
    hd = math.atan2(fr.u[1], fr.u[0])
    person(fr.M, m, ox + fr.u[0] * 4.6, oy + fr.u[1] * 4.6, hd, rs, z0=0.6)
    for k in range(int(rs.integers(0, 4))):
        t = float(rs.uniform(-4.75, -4.4))
        yy = float(rs.uniform(-0.7, 0.7))
        person(fr.M, m, ox + fr.u[0] * t + fr.n[0] * yy, oy + fr.u[1] * t + fr.n[1] * yy, hd, rs, z0=0.6)


# ---------------------------------------------------------------- неподвижное
def tree(M, m, x, y, s, rs):
    h = 4.6 * s + float(rs.uniform(0.0, 1.5))
    prism(M, x, y, 0.22 * s, 0.2, h + 1.0, 9, m['bark'], V(0.36, 0.31, 0.26), r1=0.1 * s, cap=False)
    for k in range(4):                                                     # сучья
        a = float(rs.uniform(0, TAU))
        BR.tube(M, [(x, y, h - 0.6 + 0.3 * k), (x + 1.6 * s * math.cos(a), y + 1.6 * s * math.sin(a), h + 1.2 + 0.3 * k)], 0.07 * s, 5,
                m['bark'], V(0.34, 0.29, 0.24))
    R = 3.4 * s
    for k in range(22):
        a, d = float(rs.uniform(0, TAU)), float(rs.uniform(0.0, 1.0)) ** 0.6 * R * 0.8
        rr = float(rs.uniform(0.85, 1.6)) * s
        zc = h + (float(rs.uniform(0.2, 3.2)) * (1.0 - 0.45 * d / R) + 0.2) * s
        g = float(rs.uniform(0.75, 1.1)) * (0.8 + 0.2 * min(1.0, (zc - h) / (2.0 * s) + 0.3))
        col = V(0.24, 0.40, 0.15) * g if rs.random() < 0.8 else V(0.33, 0.42, 0.14) * g
        t = np.linspace(0.03, math.pi - 0.03, 7)
        prof = [(float(rr * math.sin(q)), float(zc - rr * 0.8 * math.cos(q))) for q in t]
        LM.lathe(M, x + d * math.cos(a), y + d * math.sin(a), prof, 10, m['leaf'], col, rot=a)


def fountain(M, m, c):
    ST = (m['granite'], V(0.88, 0.86, 0.82))
    x, y = c
    LM.lathe(M, x, y, [(9.4, 0.2), (9.4, 0.95), (9.0, 1.0), (8.7, 0.95), (8.7, 0.6)], 32, *ST)
    th = np.linspace(0, TAU, 33)[:-1]
    M.ngon(np.column_stack([x + 8.7 * np.cos(th), y + 8.7 * np.sin(th), np.full(32, 0.72)]), np.column_stack([np.cos(th), np.sin(th)]),
           m['pond'])
    LM.lathe(M, x, y, [(1.6, 0.6), (1.4, 1.2), (0.7, 1.5), (0.55, 2.6), (2.9, 3.1), (3.0, 3.25), (0.5, 3.2), (0.4, 4.3), (1.5, 4.7),
                       (1.55, 4.82), (0.3, 4.8), (0.2, 5.6), (0.05, 5.9)], 16, *ST)
    prism(M, x, y, 0.07, 5.6, 7.6, 6, m['cloth'], V(0.92, 0.94, 0.96), r1=0.25, cap=False)


def fences(M, m, lawns):
    IR = (m['paint'], V(0.13, 0.15, 0.13))
    for r in lawns:
        for j, o, u, L in LM.edges(LM.ccw(np.asarray(r, dtype=np.float64))):
            if L < 0.6:
                continue
            fr = Fr(M, o, u)
            for z in (0.42, 0.72):
                fr.box(0.0, L, -0.02, 0.02, z, z + 0.04, *IR, 'fktb')
            up = np.arange(0.0, L, 1.9)
            fr.box(up - 0.03, up + 0.03, -0.03, 0.03, 0.2, 0.85, *IR, 'fklrt')


def lamps(M, m, blocks, center, rd):
    IR = (m['paint'], V(0.12, 0.14, 0.12))
    n = 0
    for r in blocks:
        r = LM.ccw(np.asarray(r, dtype=np.float64))
        if np.hypot(*(r.mean(axis=0) - center)) > rd:
            continue
        acc = 12.0
        for j, o, u, L in LM.edges(r):
            nin = np.array((-u[1], u[0]))
            t = 30.0 - acc
            while t < L:
                x, y = o + u * t + nin * 0.45
                prism(M, x, y, 0.1, 0.16, 0.6, 6, *IR, r1=0.065, cap=False)
                prism(M, x, y, 0.055, 0.6, 3.0, 6, *IR, r1=0.045, cap=False)
                prism(M, x, y, 0.13, 3.0, 3.42, 4, m['lampglass'], None, r1=0.21, cap=False, rot=0.785)
                prism(M, x, y, 0.25, 3.42, 3.62, 4, *IR, r1=0.03, rot=0.785)
                t += 30.0
                n += 1
            acc = (acc + L) % 30.0
    return n


def rails(M, m, streets):
    RL = (m['tin'], V(0.33, 0.33, 0.34))
    for s in streets:
        if s['name'] not in S.RAIL:
            continue
        p = np.asarray(s['p'], dtype=np.float64)
        for a, b in zip(p[:-1], p[1:]):
            e = b - a
            L = float(np.hypot(*e))
            if L < 0.5:
                continue
            fr = Fr(M, a, e / L)
            yy = np.array([-2.22, -0.78, 0.78, 2.22])
            fr.box(-0.3, L + 0.3, yy - 0.04, yy + 0.04, 0.0, 0.022, *RL, 't')


def leaf_mat():
    """Листва: пятна света и тени шумом, рельеф шумом — гладкие комья читаются как крона."""
    mt, nt, bsdf = DK._new('leaf')
    pos, _ = DK._pos(nt)
    tint = DK._tint(nt)
    dark = DK._mix(nt, 1.0, tint, (0.30, 0.36, 0.30), 'MULTIPLY')
    lite = DK._mix(nt, 1.0, tint, (1.25, 1.2, 0.95), 'MULTIPLY')
    f = DK._math(nt, 'MULTIPLY_ADD', DK._noise(nt, pos, 2.4, 6.0), 2.4, -0.7, clamp=True)
    nt.links.new(DK._mix(nt, f, dark, lite), bsdf.inputs['Base Color'])
    bsdf.inputs['Roughness'].default_value = 0.8
    b = nt.nodes.new('ShaderNodeBump')
    b.inputs['Strength'].default_value, b.inputs['Distance'].default_value = 1.0, 0.6
    nt.links.new(DK._noise(nt, pos, 3.2, 8.0), b.inputs['Height'])
    nt.links.new(b.outputs['Normal'], bsdf.inputs['Normal'])
    return mt


# ---------------------------------------------------------------- расстановка
def build_all(m, J, Z, G):
    rs = np.random.default_rng(1899)
    for k, mat in (('cloth', flat('cloth', rough=0.85)), ('leaf', leaf_mat()),
                   ('bark', flat('bark', rough=0.95, var=0.3)),
                   ('pond', flat('pond', (0.03, 0.06, 0.06), rough=0.06, attr=False, spec=0.8)),
                   ('lampglass', flat('lamp_glass', (0.55, 0.52, 0.42), rough=0.2, attr=False))):
        m.setdefault(k, mat)
    center = np.array(J['center'], dtype=np.float64)
    RD = float(J['rd'])
    pk = J.get('park', {})
    # --- парк
    MT = Mesh('trees')
    for x, y, s in pk.get('trees', []):
        tree(MT, m, x, y, s, rs)
    ob = MT.build()
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.003)
    bm.to_mesh(ob.data)
    bm.free()
    ob.data.polygons.foreach_set('use_smooth', np.ones(len(ob.data.polygons), dtype=bool))
    ob.data.update()
    MP = Mesh('park')
    if pk.get('fountain'):
        fountain(MP, m, pk['fountain'])
    fences(MP, m, pk.get('lawns', []))
    MP.build()
    # --- улицы: фонари, рельсы
    MS = Mesh('street_fixed')
    nl = lamps(MS, m, J['blocks'], center, RD + 150.0)
    rails(MS, m, J['streets'])
    MS.build()
    # --- движение
    MV = Movers('movers')
    M = MV.M
    nw = nc = npp = 0
    for s in J['streets']:
        p = np.asarray(s['p'], dtype=np.float64)
        w, rail, busy = float(s['w']), s['name'] in S.RAIL, s['name'] in S.BUSY
        for a, b in zip(p[:-1], p[1:]):
            e = b - a
            L = float(np.hypot(*e))
            if L < 12.0 or np.hypot(*((a + b) / 2 - center)) > RD + 200.0:
                continue
            u = e / L
            for dirn in (1.0, -1.0):
                uu = u * dirn
                nr = np.array((uu[1], -uu[0]))
                o0 = a if dirn > 0 else b
                ts, last = [], -99.0
                for t in np.sort(rs.uniform(4.0, L - 4.0, int(rs.poisson(L / (40.0 if busy else 95.0))))):
                    if t - last > 10.0:
                        ts.append(float(t))
                        last = t
                for t in ts:
                    parked = rs.random() < 0.22
                    off = max(1.3, (w / 2 - 1.25) if parked else ((w / 2 - 2.6) if (rail or w > 11.5) else w / 4))
                    if rail and off < 3.6 and not parked:
                        off = min(w / 2 - 1.2, 3.7)
                    MV.begin()
                    wagon(Fr(M, o0 + uu * t + nr * off, uu), m, rs)
                    MV.end((0.0, 0.0) if parked else uu * float(rs.uniform(1.8, 3.0)))
                    nw += 1
                if rail and rs.random() < L / 170.0:
                    MV.begin()
                    streetcar(Fr(M, o0 + uu * float(rs.uniform(5.0, max(5.1, L - 5.0))) + nr * 1.5, uu), m, rs)
                    MV.end(uu * 3.6)
                    nc += 1
    focus = np.array((40.0, -60.0))
    for r in J['blocks']:
        r = LM.ccw(np.asarray(r, dtype=np.float64))
        dc = float(np.hypot(*(r.mean(axis=0) - focus)))
        if dc > RD + 150.0:
            continue
        dens = 1.0 / 6.5 if dc < 330.0 else 1.0 / 20.0
        for j, o, u, L in LM.edges(r):
            nin = np.array((-u[1], u[0]))
            for _ in range(int(rs.poisson(L * dens))):
                q = o + u * float(rs.uniform(0.0, L)) + nin * float(rs.uniform(0.7, 2.8))
                d = u if rs.random() < 0.5 else -u
                MV.begin()
                person(M, m, q[0], q[1], math.atan2(d[1], d[0]), rs, z0=0.16)
                MV.end((0.0, 0.0) if rs.random() < 0.18 else d * float(rs.uniform(1.0, 1.6)))
                npp += 1
    T = np.asarray(Z['paths'], dtype=np.float64).reshape(-1, 3, 2) if 'paths' in Z.files else np.zeros((0, 3, 2))
    if len(T):
        e1, e2 = T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]
        ar = 0.5 * np.abs(e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0]) + 1e-9
        for i in rs.choice(len(T), size=260, p=ar / ar.sum()):
            w0, w1 = rs.random(2)
            if w0 + w1 > 1:
                w0, w1 = 1 - w0, 1 - w1
            q = T[i, 0] + (T[i, 1] - T[i, 0]) * w0 + (T[i, 2] - T[i, 0]) * w1
            if pk.get('fountain') and np.hypot(*(q - np.array(pk['fountain']))) < 10.2:
                continue
            hd = float(rs.uniform(0, TAU))
            MV.begin()
            person(M, m, q[0], q[1], hd, rs, z0=0.22)
            MV.end((0.0, 0.0) if rs.random() < 0.6 else np.array((math.cos(hd), math.sin(hd))) * float(rs.uniform(0.6, 1.1)))
            npp += 1
    # --- поезда эстакады
    P = BR.resample(S.EL_PATH, 1.0)
    d = np.gradient(P, axis=0)
    d /= np.hypot(*d.T)[:, None]
    nrm = np.column_stack([d[:, 1], -d[:, 0]])
    for path, i0 in ((P + nrm * 1.9, 150), ((P - nrm * 1.9)[::-1], len(P) - 620), (P + nrm * 1.9, 760)):
        i0 = int(np.clip(i0, 0, len(path) - 80))
        v = path[i0] - path[i0 + 30]
        MV.begin()
        BR.car(M, m, path, i0)
        MV.end(v / float(np.hypot(*v)) * 6.5)
    # --- Бруклинский мост: повозки по наружным проездам, вагоны канатной дороги, пешеходы на променаде
    BD = np.array(S.BR_D)
    t0b, t1b = S.BR_T_TERM + 100.0, S.BR_T_ANCH2 + 380.0
    sl = lambda t: float(BR.zd(t + 5.0) - BR.zd(t - 5.0)) / 10.0
    for sgn, lane in ((1.0, 10.2), (-1.0, -10.2)):
        t = t0b + float(rs.uniform(0, 25))
        while t < t1b:
            sp = float(rs.uniform(1.8, 2.8))
            MV.begin()
            wagon(Fr(M, S.br(t, lane), BD * sgn, z=float(BR.zd(t))), m, rs)
            MV.end((BD[0] * sgn * sp, BD[1] * sgn * sp, sl(t) * sgn * sp))
            nw += 1
            t += float(rs.uniform(14, 55))
    tb_ = np.arange(t0b, t1b, 1.0)
    for sgn, s_, i0 in ((1.0, 5.2, 260), (-1.0, -5.2, 420), (1.0, 5.2, 1150), (-1.0, -5.2, 90)):
        tt = tb_[::-1] if sgn > 0 else tb_                                  # вагоны идут к началу своего пути
        path = np.array([S.br(float(q), s_) for q in tt])
        MV.begin()
        BR.car(M, m, path, i0, zr=lambda k, tt=tt: float(BR.zd(tt[min(int(k), len(tt) - 1)])) + 0.02, n=4, loco=False)
        MV.end((BD[0] * sgn * 4.5, BD[1] * sgn * 4.5, sl(float(tt[i0])) * sgn * 4.5))
    for _ in range(170):
        t = float(rs.uniform(t0b, S.BR_T_ANCH2 + 300.0))
        q = S.br(t, float(rs.uniform(-1.9, 1.9)))
        sgn = 1.0 if rs.random() < 0.5 else -1.0
        sp = 0.0 if rs.random() < 0.15 else float(rs.uniform(1.0, 1.5))
        zq = float(BR.zd(t)) + (3.6 if S.BR_T_ANCH < t < S.BR_T_ANCH2 else 0.45)
        MV.begin()
        person(M, m, q[0], q[1], math.atan2(BD[1] * sgn, BD[0] * sgn), rs, z0=zq)
        MV.end((BD[0] * sgn * sp, BD[1] * sgn * sp, sl(t) * sgn * sp))
        npp += 1
    MV.build()
    print(f'[life] lamps {nl}, wagons {nw}, streetcars {nc}, people {npp}, trees {len(pk.get("trees", []))}')
