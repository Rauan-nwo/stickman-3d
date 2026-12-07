"""Общие помощники сцен пилота NY 1899: материалы из assets/tex (manifest.json) и сборка мешей.
Импортируется скриптами сцен, запускаемыми в Blender 5.3 (blender -b --factory-startup --python ...)."""
import bpy, bmesh, json, math, os
from mathutils import Vector, Matrix, Euler

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
MAN = json.load(open(os.path.join(ROOT, 'assets', 'tex', 'manifest.json'), encoding='utf-8'))


def tex_path(tid, key):
    return os.path.join(ROOT, MAN[tid]['files'][key])


# ---------- материалы ----------
def _img(nodes, links, vec_out, path, cs, blend=0.2):
    n = nodes.new('ShaderNodeTexImage')
    n.image = bpy.data.images.load(path, check_existing=True)
    n.image.colorspace_settings.name = cs
    n.projection = 'BOX'
    n.projection_blend = blend
    links.new(vec_out, n.inputs['Vector'])
    return n


def tex_mat(name, tid, size, rot=0.0, tint=None, desat=0.0, val=1.0, rough=(1.0, 0.0), bump=0.35,
            metal=None, coords='Object', bump_dist=0.02):
    """PBR-материал из набора текстур без UV: проекция «коробкой» по координатам объекта.
    size — метров на один повтор; tint — цвет-множитель; desat — 0..1 обесцветить перед tint;
    rough=(множитель, сдвиг); metal — None (карта, если есть) или число."""
    f = MAN[tid]['files']
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nodes, links = nt.nodes, nt.links
    bsdf = next(n for n in nodes if n.type == 'BSDF_PRINCIPLED')
    tc = nodes.new('ShaderNodeTexCoord')
    mp = nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (1.0 / size,) * 3
    mp.inputs['Rotation'].default_value = (0, 0, rot)
    links.new(tc.outputs[coords], mp.inputs['Vector'])
    v = mp.outputs['Vector']

    col = _img(nodes, links, v, os.path.join(ROOT, f['diff']), 'sRGB').outputs['Color']
    if desat or val != 1.0:
        hs = nodes.new('ShaderNodeHueSaturation')
        hs.inputs['Saturation'].default_value = 1.0 - desat
        hs.inputs['Value'].default_value = val
        links.new(col, hs.inputs['Color'])
        col = hs.outputs['Color']
    if tint is not None:
        mx = nodes.new('ShaderNodeMix')
        mx.data_type = 'RGBA'
        mx.blend_type = 'MULTIPLY'
        mx.inputs[0].default_value = 1.0
        links.new(col, mx.inputs[6])
        mx.inputs[7].default_value = (*tint, 1.0)
        col = mx.outputs[2]
    links.new(col, bsdf.inputs['Base Color'])

    if 'rough' in f:
        r = _img(nodes, links, v, os.path.join(ROOT, f['rough']), 'Non-Color').outputs['Color']
        ma = nodes.new('ShaderNodeMath')
        ma.operation = 'MULTIPLY_ADD'
        ma.use_clamp = True
        links.new(r, ma.inputs[0])
        ma.inputs[1].default_value = rough[0]
        ma.inputs[2].default_value = rough[1]
        links.new(ma.outputs[0], bsdf.inputs['Roughness'])
    else:
        bsdf.inputs['Roughness'].default_value = min(1.0, 0.5 * rough[0] + rough[1])

    if metal is None and 'metal' in f:
        mt = _img(nodes, links, v, os.path.join(ROOT, f['metal']), 'Non-Color').outputs['Color']
        links.new(mt, bsdf.inputs['Metallic'])
    else:
        bsdf.inputs['Metallic'].default_value = metal or 0.0

    if bump and 'disp' in f:
        d = _img(nodes, links, v, os.path.join(ROOT, f['disp']), 'Non-Color').outputs['Color']
        b = nodes.new('ShaderNodeBump')
        b.inputs['Strength'].default_value = bump
        b.inputs['Distance'].default_value = bump_dist
        links.new(d, b.inputs['Height'])
        links.new(b.outputs['Normal'], bsdf.inputs['Normal'])
    return m


def flat_mat(name, color, rough=0.5, metal=0.0, emit=None, strength=1.0, alpha=1.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*color, 1.0)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if emit is not None:
        b.inputs['Emission Color'].default_value = (*emit, 1.0)
        b.inputs['Emission Strength'].default_value = strength
    if alpha < 1.0:
        b.inputs['Alpha'].default_value = alpha
    return m


# ---------- меши ----------
def xform(loc=(0, 0, 0), rot=None, scale=(1, 1, 1)):
    m = Matrix.Translation(Vector(loc))
    if rot is not None:
        m = m @ (rot.to_matrix().to_4x4() if not isinstance(rot, Matrix) else rot.to_4x4())
    return m @ Matrix.Diagonal((scale[0], scale[1], scale[2], 1.0))


def _frame(p0, p1, ref=None):
    """Матрица поворота: локальная Z вдоль p0->p1."""
    z = (Vector(p1) - Vector(p0)).normalized()
    ref = Vector(ref) if ref is not None else Vector((1, 0, 0))
    if abs(z.dot(ref)) > 0.98:
        ref = Vector((0, 1, 0))
    y = z.cross(ref).normalized()
    x = y.cross(z).normalized()
    return Matrix((x, y, z)).transposed()


class MB:
    """Копит много простых тел в один меш (мало объектов — быстрее сцена)."""

    def __init__(self, base=None):
        self.bm = bmesh.new()
        self.base = base or Matrix.Identity(4)

    def box(self, size, loc=(0, 0, 0), rot=None):
        bmesh.ops.create_cube(self.bm, size=1.0, matrix=self.base @ xform(loc, rot, size))

    def beam(self, p0, p1, w, h, ref=None):
        p0, p1 = Vector(p0), Vector(p1)
        L = (p1 - p0).length
        if L < 1e-6:
            return
        bmesh.ops.create_cube(self.bm, size=1.0,
                              matrix=self.base @ xform((p0 + p1) / 2, _frame(p0, p1, ref), (w, h, L)))

    def cyl(self, r, p0, p1, seg=16, r2=None):
        p0, p1 = Vector(p0), Vector(p1)
        L = (p1 - p0).length
        res = bmesh.ops.create_cone(self.bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2,
                                    depth=L, matrix=self.base @ xform((p0 + p1) / 2, _frame(p0, p1)))
        fs = {f for v in res['verts'] for f in v.link_faces}
        for f in fs:
            if len(f.verts) == 4:
                f.smooth = True

    def sphere(self, r, loc, seg=8, rings=5, squash=1.0):
        res = bmesh.ops.create_uvsphere(self.bm, u_segments=seg, v_segments=rings, radius=r,
                                        matrix=self.base @ xform(loc, None, (1, 1, squash)))
        for f in {f for v in res['verts'] for f in v.link_faces}:
            f.smooth = True

    def quad(self, pts):
        vs = [self.bm.verts.new(self.base @ Vector(p)) for p in pts]
        self.bm.faces.new(vs)

    def done(self, name, mat, coll=None, bevel=0.0, matrix=None):
        me = bpy.data.meshes.new(name)
        self.bm.normal_update()
        self.bm.to_mesh(me)
        self.bm.free()
        ob = bpy.data.objects.new(name, me)
        if mat is not None:
            me.materials.append(mat)
        (coll or bpy.context.scene.collection).objects.link(ob)
        if matrix is not None:
            ob.matrix_world = matrix
        if bevel:
            md = ob.modifiers.new('bevel', 'BEVEL')
            md.width = bevel
            md.segments = 2
            md.limit_method = 'ANGLE'
            md.angle_limit = math.radians(40)
        return ob


def beam_obj(name, p0, p1, w, h, mat, coll=None, bevel=0.0, round_r=None, ref=None):
    """Отдельный брус с локальной Z вдоль длины (волокна дерева идут по длине)."""
    p0, p1 = Vector(p0), Vector(p1)
    L = (p1 - p0).length
    mb = MB()
    if round_r:
        mb.cyl(round_r, (0, 0, -L / 2), (0, 0, L / 2), seg=20)
    else:
        mb.box((w, h, L))
    return mb.done(name, mat, coll, bevel, matrix=xform((p0 + p1) / 2, _frame(p0, p1, ref)))


def collection(name):
    c = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(c)
    return c


def look_quat(cam_pos, target):
    return (Vector(target) - Vector(cam_pos)).to_track_quat('-Z', 'Y')


def smooth(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


def smoother(t):
    t = max(0.0, min(1.0, t))
    return t * t * t * (t * (6 * t - 15) + 10)


# ---------- износ, грязь, сырость (для Cycles) ----------
def weather(m, var=0.25, dirt=0.5, streak=0.0, wet=0.0, puddle=0.0, rust=None, rust_amt=0.0, bevel=0.0,
            scale=1.0, dirt_col=(0.045, 0.036, 0.028), ao_dist=0.25):
    """Достраивает материал: неровный тон, грязь в углах (AO), потёки, ржавчина, сырость и лужи, скруглённые кромки."""
    nt = m.node_tree
    N, L = nt.nodes, nt.links
    bsdf = next(n for n in N if n.type == 'BSDF_PRINCIPLED')

    def src(name):
        inp = bsdf.inputs[name]
        if inp.is_linked:
            s = inp.links[0].from_socket
            L.remove(inp.links[0])
            return s
        if name == 'Base Color':
            n = N.new('ShaderNodeRGB')
            n.outputs[0].default_value = inp.default_value[:]
        else:
            n = N.new('ShaderNodeValue')
            n.outputs[0].default_value = inp.default_value
        return n.outputs[0]

    col, rough = src('Base Color'), src('Roughness')
    tc = N.new('ShaderNodeTexCoord')
    obj = tc.outputs['Object']

    def noise(sc, detail=4.0, stretch=None, offs=0.0):
        n = N.new('ShaderNodeTexNoise')
        n.inputs['Scale'].default_value = sc
        n.inputs['Detail'].default_value = detail
        mp = N.new('ShaderNodeMapping')
        mp.inputs['Location'].default_value = (offs, offs * 1.7, offs * 0.6)
        if stretch:
            mp.inputs['Scale'].default_value = stretch
        L.new(obj, mp.inputs['Vector'])
        L.new(mp.outputs[0], n.inputs['Vector'])
        return n.outputs[0]

    def ramp(sock, lo, hi):
        mr = N.new('ShaderNodeMapRange')
        mr.interpolation_type = 'SMOOTHSTEP'
        mr.inputs[1].default_value, mr.inputs[2].default_value = lo, hi
        L.new(sock, mr.inputs[0])
        return mr.outputs[0]

    def put(inp, v):
        if hasattr(v, 'is_output'):
            L.new(v, inp)
        elif isinstance(v, (tuple, list)):
            inp.default_value = (*v, 1.0) if len(v) == 3 else v
        else:
            inp.default_value = v

    def mixc(fac, a, b, mode='MIX'):
        mx = N.new('ShaderNodeMix')
        mx.data_type, mx.blend_type = 'RGBA', mode
        put(mx.inputs[0], fac); put(mx.inputs[6], a); put(mx.inputs[7], b)
        return mx.outputs[2]

    def mixf(fac, a, b):
        mx = N.new('ShaderNodeMix')
        mx.data_type = 'FLOAT'
        put(mx.inputs[0], fac); put(mx.inputs[2], a); put(mx.inputs[3], b)
        return mx.outputs[0]

    def math(op, a, b=None, clamp=False):
        n = N.new('ShaderNodeMath')
        n.operation, n.use_clamp = op, clamp
        put(n.inputs[0], a)
        if b is not None:
            put(n.inputs[1], b)
        return n.outputs[0]

    if var:
        g = 1.0 - var
        col = mixc(ramp(noise(0.35 * scale, 3.0, offs=3.1), 0.3, 0.7), col, (g, g, g), 'MULTIPLY')
    crev = None
    if dirt or rust:
        ao = N.new('ShaderNodeAmbientOcclusion')
        ao.samples = 6
        ao.inputs['Distance'].default_value = ao_dist
        crev = ramp(ao.outputs['AO'], 0.92, 0.45)
    if dirt:
        dm = math('MULTIPLY', crev, dirt, clamp=True)
        dm = math('MULTIPLY', dm, ramp(noise(2.2 * scale, 5.0, offs=7.7), 0.15, 0.75))
        if streak:
            st = math('MULTIPLY', ramp(noise(3.0 * scale, 5.0, stretch=(7.0, 7.0, 0.22), offs=1.3), 0.52, 0.8), streak)
            dm = math('MAXIMUM', dm, st)
        col = mixc(dm, col, dirt_col)
        rough = mixf(math('MULTIPLY', dm, 0.7), rough, 0.92)
    if rust and rust_amt:
        f = MAN[rust]['files']
        mp = N.new('ShaderNodeMapping')
        mp.inputs['Scale'].default_value = (0.7,) * 3
        L.new(obj, mp.inputs['Vector'])
        rc = _img(N, L, mp.outputs[0], os.path.join(ROOT, f['diff']), 'sRGB').outputs['Color']
        thr = 0.78 - 0.3 * rust_amt
        rm = ramp(math('ADD', noise(1.3 * scale, 6.0, offs=5.5), math('MULTIPLY', crev, 0.3)), thr, thr + 0.07)
        col = mixc(rm, col, rc)
        rough = mixf(rm, rough, 0.88)
    bump = next((n for n in N if n.type == 'BUMP'), None)
    if wet:
        d = 1.0 - 0.38 * wet
        col = mixc(1.0, col, (d, d, d), 'MULTIPLY')
        rough = math('MULTIPLY', rough, 1.0 - 0.55 * wet)
    if puddle:
        geo = N.new('ShaderNodeNewGeometry')
        sx = N.new('ShaderNodeSeparateXYZ')
        L.new(geo.outputs['Normal'], sx.inputs[0])
        upm = ramp(sx.outputs['Z'], 0.85, 0.97)
        thr = 0.60 - 0.22 * puddle
        pm = math('MULTIPLY', ramp(noise(0.55 * scale, 3.0, offs=9.2), thr, thr + 0.05), upm)
        col = mixc(pm, col, mixc(1.0, col, (0.45, 0.45, 0.47), 'MULTIPLY'))
        rough = mixf(pm, rough, 0.015)
        if bump is not None:
            put(bump.inputs['Strength'], math('MULTIPLY', math('SUBTRACT', 1.0, pm), bump.inputs['Strength'].default_value))
    if bevel:
        bv = N.new('ShaderNodeBevel')
        bv.samples = 4
        bv.inputs['Radius'].default_value = bevel
        if bump is not None:
            L.new(bv.outputs[0], bump.inputs['Normal'])
        else:
            L.new(bv.outputs[0], bsdf.inputs['Normal'])
    L.new(col, bsdf.inputs['Base Color'])
    L.new(rough, bsdf.inputs['Roughness'])
    return m
