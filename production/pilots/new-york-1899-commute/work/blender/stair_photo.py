"""Проба стиля: 5-секундный подъём по лестнице станции Third Avenue El (кадр 4 раскадровки).
Запуск из корня пилота:
  blender -b --factory-startup --python work/blender/stair_test.py            # собрать и сохранить .blend
  NY_STILLS=1,60,120 blender -b --factory-startup --python work/blender/stair_test.py   # + контрольные кадры
Параметры — переменные окружения NY_* (см. низ файла)."""
import bpy, bmesh, math, os, sys
from mathutils import Vector, Matrix, Euler

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ny_kit as K
import ny_dress as D
from ny_kit import MB, tex_mat, flat_mat, beam_obj, xform, weather

ENV = os.environ.get
ROOT = K.ROOT
UP = Vector((0, 0, 1))
SHOT = ENV('NY_SHOT', 'stair')            # stair — подъём по лестнице; platform — выход на платформу, люди идут

# ---------- размеры ----------
RISE, RUN, NSTEP = 0.18, 0.28, 30
SW = 0.8                      # полуширина марша
ZP = RISE * NSTEP             # уровень платформы 5.40
YT = RUN * NSTEP              # верх марша 8.40
SLOPE = math.atan2(RISE, RUN)
X_PL0, X_PL1 = 1.1, 3.85      # боковая платформа вдоль пути
Y_PL0, Y_PL1 = -6.0, 46.0
X_G1, X_G2 = 1.35, 3.6
Z_RAIL = ZP - 1.12            # головка рельса
Z_GT = Z_RAIL - 0.31          # верх продольных балок

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
C_ST = K.collection('stair')
C_EL = K.collection('el_structure')
C_TR = K.collection('train')
C_BL = K.collection('buildings')
C_GR = K.collection('ground')
C_FX = K.collection('fx')

# ---------- материалы ----------
IRON = tex_mat('iron_paint', 'green_metal_rust', 1.0, desat=1.0, tint=(0.36, 0.52, 0.60), rough=(0.9, 0.05), bump=0.25)
IRON_OLD = tex_mat('iron_worn', 'rusty_metal_04', 2.0, desat=0.55, tint=(0.42, 0.50, 0.54), rough=(1.0, 0.0), bump=0.5, metal=0.0)
TREAD = tex_mat('tread_wood', 'old_planks_02', 2.0, rot=math.pi / 2, val=0.75, bump=0.6)
RAILW = tex_mat('handrail_wood', 'lacquered_cherry_wood', 0.9, rough=(0.55, 0.05), bump=0.15, val=1.15)
PLANK = tex_mat('platform_planks', 'weathered_planks', 2.0, rot=math.pi / 2, bump=0.7)
JOIST = tex_mat('joist_wood', 'dark_wooden_planks', 2.0, val=0.7)
STATION = tex_mat('station_paint', 'stair_planks', 1.2, desat=0.85, tint=(0.62, 0.60, 0.42), bump=0.5)
SLATE = tex_mat('slate', 'roof_slates_03', 3.0, val=0.8)
COBBLE = tex_mat('cobble', 'cobblestone_01', 2.4, bump=1.0, rough=(0.85, 0.0), val=0.9)
WALK = tex_mat('sidewalk', 'granite_tile', 2.3, bump=0.6, val=0.9, desat=0.2)
CURB = tex_mat('curb', 'large_sandstone_blocks', 3.0, desat=0.5, val=0.8)
STONE = tex_mat('trim_stone', 'sandstone_blocks_08', 3.0, val=0.9, desat=0.25)
BROWNSTONE = tex_mat('brownstone', 'stone_block_wall', 2.1, val=1.25, tint=(1.0, 0.82, 0.70))
BRICKS = [tex_mat('brick_red', 'red_brick', 1.4, bump=0.6),
          tex_mat('brick_orange', 'brick_wall_006', 3.0, bump=0.6, val=0.85),
          tex_mat('brick_dark', 'brick_wall_10', 1.9, bump=0.6, val=1.2),
          tex_mat('brick_old', 'brick_wall_001', 3.0, bump=0.6, val=1.1),
          BROWNSTONE,
          tex_mat('limestone', 'white_sandstone_blocks_02', 2.0, val=0.85, tint=(1.0, 0.95, 0.86))]
CARWOOD = tex_mat('car_wood', 'wood_table_001', 1.5, tint=(0.62, 0.24, 0.16), rough=(0.7, 0.05), bump=0.1)
BRASS = tex_mat('brass', 'Metal048C', 0.6, bump=0.1)
BLACKIRON = tex_mat('black_iron', 'Metal046B', 1.0, bump=0.2, metal=0.6, rough=(1.0, 0.1))
STEEL = tex_mat('steel', 'Metal055A', 1.0, bump=0.1)
GLASS = flat_mat('glass', (0.015, 0.02, 0.025), rough=0.12)
next(n for n in GLASS.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Specular IOR Level'].default_value = 0.3
GLASS_WARM = flat_mat('glass_warm', (0.02, 0.02, 0.02), rough=0.08, emit=(1.0, 0.66, 0.36), strength=1.0)
CAR_GLASS = flat_mat('car_glass', (0.03, 0.03, 0.03), rough=0.05, alpha=0.22)
SEAT = flat_mat('seat_rattan', (0.42, 0.30, 0.14), rough=0.6)
CEIL = flat_mat('car_ceiling', (0.62, 0.52, 0.34), rough=0.5)
COAT = flat_mat('coat', (0.035, 0.035, 0.04), rough=0.8)
SKIN = flat_mat('skin', (0.55, 0.36, 0.27), rough=0.6)
SASH = flat_mat('sash', (0.10, 0.085, 0.07), rough=0.45)
SASH_L = flat_mat('sash_light', (0.55, 0.50, 0.40), rough=0.5)
SHOPWOOD = flat_mat('shop_wood', (0.05, 0.065, 0.055), rough=0.4)
ROOFCAR = flat_mat('car_roof', (0.10, 0.10, 0.105), rough=0.75)
DARK = flat_mat('dark', (0.012, 0.012, 0.012), rough=0.9)
LAMP_GLOW = flat_mat('lamp_glow', (1, 0.8, 0.5), rough=0.3, emit=(1.0, 0.60, 0.26), strength=0.55)


def awning_mat(name, c1, c2, axis='Y'):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sx = nt.nodes.new('ShaderNodeSeparateXYZ')
    ma = nt.nodes.new('ShaderNodeMath'); ma.operation = 'MULTIPLY'; ma.inputs[1].default_value = 3.2
    fr = nt.nodes.new('ShaderNodeMath'); fr.operation = 'FRACT'
    gt = nt.nodes.new('ShaderNodeMath'); gt.operation = 'GREATER_THAN'; gt.inputs[1].default_value = 0.5
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'
    mx.inputs[6].default_value = (*c1, 1); mx.inputs[7].default_value = (*c2, 1)
    nt.links.new(tc.outputs['Object'], sx.inputs[0]); nt.links.new(sx.outputs[axis], ma.inputs[0])
    nt.links.new(ma.outputs[0], fr.inputs[0]); nt.links.new(fr.outputs[0], gt.inputs[0])
    nt.links.new(gt.outputs[0], mx.inputs[0]); nt.links.new(mx.outputs[2], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.85
    return m


AWN = [awning_mat('awn_red', (0.75, 0.70, 0.60), (0.45, 0.13, 0.10)),
       awning_mat('awn_green', (0.75, 0.72, 0.62), (0.16, 0.27, 0.20)),
       awning_mat('awn_ochre', (0.78, 0.74, 0.62), (0.55, 0.36, 0.14))]


# ---------- износ и сырость: утро после дождя ----------
weather(IRON, var=0.3, dirt=0.75, streak=0.35, wet=0.25, rust='rusty_metal_04', rust_amt=0.55, bevel=0.004)
weather(TREAD, var=0.3, dirt=0.6, wet=0.6, puddle=0.55, bevel=0.003, scale=2.0)
weather(RAILW, var=0.15, dirt=0.25, wet=0.3)
weather(PLANK, var=0.3, dirt=0.5, wet=0.35, puddle=0.3)
weather(JOIST, var=0.3, dirt=0.6)
weather(STATION, var=0.25, dirt=0.6, streak=0.3)
weather(SLATE, var=0.3, dirt=0.3, wet=0.7)
weather(COBBLE, var=0.3, dirt=0.4, wet=0.75, puddle=0.75)
weather(WALK, var=0.3, dirt=0.5, wet=0.7, puddle=0.6)
weather(CURB, var=0.3, dirt=0.6, wet=0.5)
weather(STONE, var=0.2, dirt=0.7, streak=0.45, bevel=0.006)
for _b in BRICKS:
    weather(_b, var=0.22, dirt=0.55, streak=0.3, ao_dist=0.4)
weather(CARWOOD, var=0.2, dirt=0.4, streak=0.2)
weather(BLACKIRON, var=0.2, dirt=0.5, wet=0.3, bevel=0.004)
weather(ROOFCAR, var=0.3, dirt=0.4, wet=0.6)
weather(SHOPWOOD, var=0.3, dirt=0.6, streak=0.3)
_g = next(n for n in GLASS.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
_g.inputs['Roughness'].default_value, _g.inputs['Specular IOR Level'].default_value = 0.03, 0.5

# ---------- детали ----------
def rivet_row(mb, p0, p1, step=0.11, r=0.013, n=None):
    p0, p1 = Vector(p0), Vector(p1)
    L = (p1 - p0).length
    cnt = max(1, int(L / step))
    for i in range(cnt + 1):
        mb.sphere(r, p0 + (p1 - p0) * (i / cnt), seg=6, rings=4)


def railing(iron, A, B, name, h=0.95, post_every=1.15, coll=None, lattice=True):
    """Перила: стойки, две полосы, ромбическая решётка, деревянный поручень. A,B — линия основания."""
    A, B = Vector(A), Vector(B)
    L = (B - A).length
    u = (B - A) / L
    nrm = u.cross(UP).normalized()
    n = max(1, round(L / post_every))
    for k in range(n + 1):
        p = A + u * (L * k / n)
        iron.beam(p - UP * 0.06, p + UP * (h - 0.03), 0.045, 0.045)
        iron.sphere(0.03, p + UP * (h - 0.0), seg=8, rings=5)
    v0, v1 = 0.11, h - 0.08
    iron.beam(A + UP * v0, B + UP * v0, 0.012, 0.045, ref=nrm)
    iron.beam(A + UP * v1, B + UP * v1, 0.012, 0.045, ref=nrm)
    iron.beam(A + UP * (h - 0.035), B + UP * (h - 0.035), 0.03, 0.012, ref=nrm)
    if lattice:
        hh = v1 - v0
        d, sp = hh * 0.9, 0.17
        s0 = -d
        while s0 < L:
            for sa, sb in ((s0, s0 + d), (s0 + d, s0)):
                t0, t1 = 0.0, 1.0
                ds = sb - sa
                for lim, sign in ((0.0, 1), (L, -1)):
                    # обрезка отрезка по s в [0, L]
                    fa, fb = sign * (sa - lim), sign * (sb - lim)
                    if fa < 0 and fb < 0:
                        t0, t1 = 1.0, 0.0
                    elif fa < 0:
                        t0 = max(t0, fa / (fa - fb))
                    elif fb < 0:
                        t1 = min(t1, fa / (fa - fb))
                if t1 - t0 > 0.05:
                    p0 = A + u * (sa + ds * t0) + UP * (v0 + hh * t0)
                    p1 = A + u * (sa + ds * t1) + UP * (v0 + hh * t1)
                    iron.beam(p0, p1, 0.006, 0.026, ref=nrm)
            s0 += sp
    beam_obj(name + '_handrail', A + UP * h - u * 0.05, B + UP * h + u * 0.05, 0, 0, RAILW, coll, round_r=0.032)


def girder(mb, p0, p1, depth, flange=0.26, stiff=1.3, rivets=True, riv_range=None):
    """Клёпаная двутавровая балка: верхняя кромка по линии p0->p1 (горизонтальная)."""
    p0, p1 = Vector(p0), Vector(p1)
    L = (p1 - p0).length
    ang = math.atan2((p1 - p0).y, (p1 - p0).x) - math.pi / 2
    old = mb.base
    mb.base = old @ Matrix.Translation(p0) @ Matrix.Rotation(ang, 4, 'Z')   # локальная Y вдоль балки
    mb.box((0.014, L, depth), (0, L / 2, -depth / 2))
    for z in (-0.015, -depth + 0.015):
        mb.box((flange, L, 0.03), (0, L / 2, z))
    for sx in (-1, 1):
        for z in (-0.075, -depth + 0.075):
            mb.box((0.012, L, 0.09), (sx * 0.013, L / 2, z))
    k = max(1, round(L / stiff))
    for i in range(k + 1):
        y = L * i / k
        for sx in (-1, 1):
            mb.box((0.085, 0.014, depth - 0.06), (sx * 0.05, y, -depth / 2))
            if rivets and (riv_range is None or riv_range[0] <= y <= riv_range[1]):
                rivet_row(mb, (sx * 0.062, y, -0.14), (sx * 0.062, y, -depth + 0.14), step=0.13, r=0.012)
    if rivets:
        a, b = riv_range if riv_range else (0, L)
        for sx in (-1, 1):
            for z in (-0.075, -depth + 0.075):
                rivet_row(mb, (sx * 0.021, a, z), (sx * 0.021, b, z), step=0.11, r=0.012)
    mb.base = old


def column(mb, x, y, z1, s=0.36, rivets=True):
    mb.box((0.62, 0.62, 0.10), (x, y, 0.05))
    mb.box((0.50, 0.50, 0.16), (x, y, 0.18))
    mb.box((0.50, 0.50, 0.08), (x, y, z1 - 0.04))
    z0 = 0.26
    h = z1 - 0.08 - z0
    zm = z0 + h / 2
    for sx in (-1, 1):
        for sy in (-1, 1):
            mb.box((0.075, 0.075, h), (x + sx * (s / 2 - 0.0375), y + sy * (s / 2 - 0.0375), zm))
    for sy in (-1, 1):
        mb.box((s - 0.02, 0.012, h), (x, y + sy * (s / 2 + 0.004), zm))
        if rivets:
            for sx in (-1, 1):
                rivet_row(mb, (x + sx * (s / 2 - 0.04), y + sy * (s / 2 + 0.012), z0 + 0.06),
                          (x + sx * (s / 2 - 0.04), y + sy * (s / 2 + 0.012), z1 - 0.14), step=0.10)
    z, flip = z0 + 0.05, 1
    while z + 0.36 < z1 - 0.1:
        for sx in (-1, 1):
            xx = x + sx * (s / 2 + 0.004)
            mb.beam((xx, y - flip * (s / 2 - 0.04), z), (xx, y + flip * (s / 2 - 0.04), z + 0.36), 0.008, 0.05,
                    ref=(1, 0, 0))
        z += 0.36
        flip = -flip


def wall(mb, u0, u1, z0, z1, y0, th, openings):
    us = sorted({u0, u1, *[o[0] for o in openings], *[o[1] for o in openings]})
    zs = sorted({z0, z1, *[o[2] for o in openings], *[o[3] for o in openings]})
    us = [u for u in us if u0 - 1e-6 <= u <= u1 + 1e-6]
    zs = [z for z in zs if z0 - 1e-6 <= z <= z1 + 1e-6]
    for i in range(len(us) - 1):
        run = None
        for j in range(len(zs) - 1):
            cu, cz = (us[i] + us[i + 1]) / 2, (zs[j] + zs[j + 1]) / 2
            hole = any(o[0] < cu < o[1] and o[2] < cz < o[3] for o in openings)
            if not hole:
                run = [zs[j], zs[j + 1]] if run is None else [run[0], zs[j + 1]]
            if run and (hole or j == len(zs) - 2):
                mb.box((us[i + 1] - us[i], th, run[1] - run[0]), ((us[i] + us[i + 1]) / 2, y0 + th / 2, (run[0] + run[1]) / 2))
                run = None


def building(idx, base, W, floors, wall_mat, shop_h=4.3, floor_h=3.45, awn=None, sash=SASH, depth=11.0, lit=(), fe=None):
    """Фасад в локальных координатах: u вдоль X, лицевая плоскость y=0 смотрит в -Y."""
    mw, mt, mg, ms, mshop, mgl = MB(base), MB(base), MB(base), MB(base), MB(base), MB(base)
    H = shop_h + floors * floor_h
    nb = max(2, round(W / 2.45))
    bw = W / nb
    ops = []
    for f in range(floors):
        zf = shop_h + f * floor_h
        for b in range(nb):
            uc = (b + 0.5) * bw
            w, h, sill = 1.12, 2.0, 0.85
            o = (uc - w / 2, uc + w / 2, zf + sill, zf + sill + h)
            ops.append(o)
            mt.box((w + 0.34, 0.16, 0.30), (uc, 0.0, o[3] + 0.15))            # перемычка
            mt.box((w + 0.26, 0.20, 0.10), (uc, -0.02, o[2] - 0.05))           # подоконник
            (mgl if (idx * 7 + f * 3 + b) % 11 in lit else mg).box((w, 0.02, h), (uc, 0.24, (o[2] + o[3]) / 2))
            ms.box((w, 0.05, 0.06), (uc, 0.20, (o[2] + o[3]) / 2))             # средник
            ms.box((0.05, 0.05, h), (uc, 0.205, (o[2] + o[3]) / 2))
            for sx in (-1, 1):
                ms.box((0.06, 0.07, h), (uc + sx * (w / 2 - 0.03), 0.19, (o[2] + o[3]) / 2))
            ms.box((w, 0.07, 0.06), (uc, 0.19, o[3] - 0.03))
    wall(mw, 0, W, shop_h, H, 0.0, 0.40, ops)
    mw.box((W, depth, H), (W / 2, 0.40 + depth / 2, H / 2))                    # тело дома
    # первый этаж: пилоны, витрины, вывесочный пояс
    for b in range(nb + 1):
        mt.box((0.46, 0.5, shop_h - 0.5), (min(max(b * bw, 0.23), W - 0.23), 0.17, (shop_h - 0.5) / 2))
    for b in range(nb):
        uc = (b + 0.5) * bw
        mshop.box((bw - 0.46, 0.12, 0.62), (uc, 0.16, 0.31))
        mg.box((bw - 0.46, 0.02, shop_h - 1.6), (uc, 0.22, 0.62 + (shop_h - 1.6) / 2))
        mshop.box((bw - 0.46, 0.06, 0.07), (uc, 0.19, 2.75))
        mshop.box((0.06, 0.06, shop_h - 1.6), (uc, 0.19, 0.62 + (shop_h - 1.6) / 2))
    mshop.box((W, 0.16, 0.72), (W / 2, 0.02, shop_h - 0.62))                   # пояс вывески
    mt.box((W, 0.34, 0.18), (W / 2, -0.03, shop_h - 0.14))                     # карниз первого этажа
    # венчающий карниз
    mt.box((W + 0.1, 0.42, 0.34), (W / 2, -0.07, H - 0.72))
    mt.box((W + 0.3, 0.80, 0.22), (W / 2, -0.26, H - 0.45))
    mt.box((W + 0.4, 0.95, 0.12), (W / 2, -0.33, H - 0.28))
    mt.box((W, 0.30, 0.50), (W / 2, 0.25, H + 0.03))
    k = max(2, round(W / 0.8))
    for i in range(k + 1):
        mt.box((0.13, 0.42, 0.36), (0.1 + (W - 0.2) * i / k, -0.2, H - 0.72))
    if awn is not None:
        ma = MB(base)
        for b in awn[1]:
            u0, u1 = b * bw + 0.3, (b + 1) * bw - 0.3
            za, zb, yb = shop_h - 1.05, 2.45, -1.55
            ma.quad([(u0, 0.0, za), (u1, 0.0, za), (u1, yb, zb), (u0, yb, zb)])
            ma.quad([(u0, yb, zb), (u1, yb, zb), (u1, yb, zb - 0.22), (u0, yb, zb - 0.22)])
            ma.quad([(u0, 0.0, za), (u0, yb, zb), (u0, yb, zb - 0.22)])
            ma.quad([(u1, 0.0, za), (u1, yb, zb - 0.22), (u1, yb, zb)])
        ma.done(f'bld{idx}_awning', AWN[awn[0]], C_BL)
    mw.done(f'bld{idx}_wall', wall_mat, C_BL)
    mt.done(f'bld{idx}_trim', STONE if wall_mat is not BROWNSTONE else BROWNSTONE, C_BL)
    mg.done(f'bld{idx}_glass', GLASS, C_BL)
    mgl.done(f'bld{idx}_glass_lit', GLASS_WARM, C_BL)
    ms.done(f'bld{idx}_sash', sash, C_BL)
    mshop.done(f'bld{idx}_shop', SHOPWOOD, C_BL)
    D.facade_extra(globals(), base, idx, W, floors, shop_h, floor_h, bw, nb, fe)


# ==================== ЛЕСТНИЦА ====================
tr, ir = MB(), MB()
for i in range(NSTEP):
    tr.box((2 * SW, RUN + 0.035, 0.045), (0, i * RUN + RUN / 2 - 0.0175, (i + 1) * RISE - 0.0225))
    ir.box((2 * SW, 0.008, RISE - 0.045), (0, i * RUN + 0.004, i * RISE + (RISE - 0.045) / 2))
    for sx in (-1, 1):                                                  # уголки под проступью
        ir.box((0.04, RUN, 0.04), (sx * (SW - 0.02), i * RUN + RUN / 2, (i + 1) * RISE - 0.065))
tr.done('stair_treads', TREAD, C_ST, bevel=0.006)
sl = Vector((0, math.cos(SLOPE), math.sin(SLOPE)))
P0 = Vector((0, -0.25, -0.16))
P1 = Vector((0, YT + 0.05, ZP + 0.035))
for sx in (-1, 1):
    X = Vector((sx * (SW + 0.02), 0, 0))
    ir.beam(P0 + X - UP * 0.10, P1 + X - UP * 0.10, 0.02, 0.40, ref=(1, 0, 0))            # косоур
    for off in (0.085, -0.285):
        ir.beam(P0 + X + UP * off + Vector((sx * 0.03, 0, 0)), P1 + X + UP * off + Vector((sx * 0.03, 0, 0)), 0.07, 0.014,
                ref=(1, 0, 0))
        for side in (sx * 0.012, -sx * 0.012):
            rivet_row(ir, P0 + X + UP * (off - 0.03 if off > 0 else off + 0.03) + Vector((side, 0, 0)) + sl * 0.3,
                      P1 + X + UP * (off - 0.03 if off > 0 else off + 0.03) + Vector((side, 0, 0)), step=0.12, r=0.011)
    A = Vector((sx * (SW - 0.035), 0.0, RISE))
    B = Vector((sx * (SW - 0.035), YT - RUN, ZP))
    railing(ir, A, B, f'stair_rail_{"L" if sx < 0 else "R"}', h=0.92, post_every=1.12, coll=C_ST)
    # нижняя тумба
    ir.box((0.11, 0.11, 1.12), (sx * (SW - 0.035), -0.08, 0.56))
    ir.sphere(0.075, (sx * (SW - 0.035), -0.08, 1.17), seg=12, rings=8)
# опоры марша
for y in (2.8, 5.6):
    z = y / RUN * RISE - 0.5
    for sx in (-1, 1):
        ir.box((0.12, 0.12, z), (sx * (SW - 0.05), y, z / 2))
    ir.beam((-SW, y, z - 0.1), (SW, y, z - 0.1), 0.10, 0.16, ref=(0, 0, 1))
    ir.beam((-SW + 0.05, y, 0.3), (SW - 0.05, y, z - 0.3), 0.012, 0.06, ref=(0, 1, 0))
    ir.beam((SW - 0.05, y, 0.3), (-SW + 0.05, y, z - 0.3), 0.012, 0.06, ref=(0, 1, 0))
ir.done('stair_iron', IRON, C_ST, bevel=0.0)

# ==================== ПЛАТФОРМА, НАВЕС ====================
pl, jo, el = MB(), MB(), MB()
pl.box((X_PL1 - X_PL0, Y_PL1 - Y_PL0, 0.06), ((X_PL0 + X_PL1) / 2, (Y_PL0 + Y_PL1) / 2, ZP - 0.03))
pl.box((X_PL0 + 0.95, 13.0 - YT, 0.06), ((X_PL0 - 0.95) / 2, (YT + 13.0) / 2, ZP - 0.03))       # площадка у марша
pl.done('platform_planks', PLANK, C_EL, bevel=0.004)
y = Y_PL0 + 0.2
while y < Y_PL1:
    jo.box((X_PL1 - X_PL0 - 0.1, 0.075, 0.22), ((X_PL0 + X_PL1) / 2, y, ZP - 0.17))
    if YT < y < 13.0:
        jo.box((X_PL0 + 0.9, 0.075, 0.22), ((X_PL0 - 0.9) / 2, y, ZP - 0.17))
    y += 0.52
jo.done('platform_joists', JOIST, C_EL)
ZG = ZP - 0.28
girder(el, (X_G1, Y_PL0, ZG), (X_G1, Y_PL1, ZG), 0.62, riv_range=(0.5, 26.0))
girder(el, (X_G2, Y_PL0, ZG), (X_G2, Y_PL1, ZG), 0.62, rivets=False)
girder(el, (-0.9, YT + 0.05, ZG), (-0.9, 13.0, ZG), 0.5, rivets=False)
girder(el, (-0.9, 12.95, ZG), (X_G1, 12.95, ZG), 0.5, rivets=False)
girder(el, (-0.9, YT + 0.1, ZG), (X_G1, YT + 0.1, ZG), 0.5, rivets=False)
COLS_Y = [-10.4, 2.6, 15.6, 28.6, 41.6]
for cy in COLS_Y:
    column(el, X_G1, cy, ZG - 0.62, rivets=(cy == 2.6))
    for d in (-1, 1):                                                     # подкосы
        el.beam((X_G1, cy + d * 0.25, ZG - 1.75), (X_G1, cy + d * 1.5, ZG - 0.62), 0.07, 0.07)
for cy in (YT + 0.3, 12.8):
    column(el, -0.9, cy, ZG - 0.5, s=0.26, rivets=False)
# путевая эстакада: продольные балки, ригели, колонны
for gx in (4.45, 5.95, 8.25, 9.75):
    girder(el, (gx, -14, Z_GT), (gx, 60, Z_GT), 0.9, rivets=False, stiff=1.6)
for cy in COLS_Y:
    girder(el, (3.2, cy, Z_GT - 0.02), (11.0, cy, Z_GT - 0.02), 1.0, rivets=False, stiff=1.2)
    for cx in (3.3, 10.9):
        column(el, cx, cy, Z_GT - 1.02, s=0.44, rivets=False)
        el.beam((cx + (0.2 if cx < 5 else -0.2), cy, Z_GT - 2.4), (cx + (1.5 if cx < 5 else -1.5), cy, Z_GT - 1.02), 0.08, 0.08)
    el.beam((X_G2, cy, Z_GT), (X_G2, cy, ZG - 0.62), 0.14, 0.14)          # стойка под платформенную балку
for cy in [c + 6.5 for c in COLS_Y]:
    el.beam((X_G2, cy, Z_GT - 0.9), (X_G2, cy, ZG - 0.62), 0.12, 0.12)
    el.beam((X_G2, cy, Z_GT - 0.5), (4.45, cy, Z_GT - 0.5), 0.10, 0.10)
# перила платформы
railing(el, (X_PL0 + 0.03, Y_PL0, ZP), (X_PL0 + 0.03, YT - 0.6, ZP), 'plat_rail_a', h=1.05, coll=C_EL)
railing(el, (-0.92, YT + 0.1, ZP), (-0.92, 12.95, ZP), 'plat_rail_b', h=1.05, coll=C_EL)
railing(el, (-0.92, 12.97, ZP), (X_PL0, 12.97, ZP), 'plat_rail_c', h=1.05, coll=C_EL)
el.done('el_iron', IRON, C_EL)

ties, rails = MB(), MB()
for cx in (5.2, 9.0):
    y = -14.0
    while y < 60:
        ties.box((2.5, 0.2, 0.17), (cx, y, Z_GT + 0.085))
        y += 0.5
    for sx in (-0.72, 0.72):
        rails.box((0.065, 74, 0.13), (cx + sx, 23, Z_RAIL - 0.065))
    ties.box((0.3, 74, 0.12), (cx - 1.05, 23, Z_GT + 0.23))                # отбойный брус
    ties.box((0.3, 74, 0.12), (cx + 1.05, 23, Z_GT + 0.23))
ties.done('ties', JOIST, C_EL)
rails.done('rails', STEEL, C_EL)

# навес: стойки, фермочки, кровля, подзор
can, roof, val, rund = MB(), MB(), MB(), MB()
EAVE, RIDGE = ZP + 2.62, ZP + 3.18
XR0, XR1 = 0.95, 3.8
XM = (XR0 + XR1) / 2
y = 1.6
posts_y = []
while y < Y_PL1 - 1:
    posts_y.append(y)
    y += 4.3
for py in posts_y:
    for px in (X_G1 - 0.02, X_G2 - 0.25):
        can.cyl(0.055, (px, py, ZP), (px, py, EAVE - 0.05), seg=12)
        can.cyl(0.085, (px, py, ZP), (px, py, ZP + 0.35), seg=12, r2=0.06)
        can.cyl(0.06, (px, py, EAVE - 0.5), (px, py, EAVE - 0.05), seg=12, r2=0.10)
        for d in (-1, 1):
            can.beam((px, py, EAVE - 0.75), (px, py + d * 0.7, EAVE - 0.06), 0.03, 0.045)
    can.beam((XR0 + 0.05, py, EAVE - 0.03), (XR1 - 0.05, py, EAVE - 0.03), 0.07, 0.10, ref=(0, 1, 0))
    can.beam((XR0 + 0.1, py, EAVE), (XM, py, RIDGE - 0.02), 0.06, 0.09, ref=(0, 1, 0))
    can.beam((XR1 - 0.1, py, EAVE), (XM, py, RIDGE - 0.02), 0.06, 0.09, ref=(0, 1, 0))
    can.beam((XM, py, EAVE), (XM, py, RIDGE - 0.05), 0.04, 0.04)
for px in (XR0 + 0.05, XR1 - 0.05, XM):
    can.beam((px, 1.0, EAVE - 0.03 if px != XM else RIDGE - 0.06), (px, Y_PL1, EAVE - 0.03 if px != XM else RIDGE - 0.06),
             0.07, 0.10, ref=(1, 0, 0))
YR0, YR1 = 1.0, Y_PL1
for xa, xb in ((XR0 - 0.15, XM), (XR1 + 0.15, XM)):
    za = EAVE - 0.03 + (0.0)
    roof.quad([(xa, YR0, za + 0.06), (xa, YR1, za + 0.06), (xb, YR1, RIDGE + 0.06), (xb, YR0, RIDGE + 0.06)])
    rund.quad([(xa, YR0, za), (xb, YR0, RIDGE), (xb, YR1, RIDGE), (xa, YR1, za)])
# навес-пристройка над площадкой марша
LX0, LX1, LY0, LY1 = -1.1, XR0 - 0.15, YT - 1.0, 13.2
LZ0, LZ1 = EAVE - 0.55, EAVE - 0.06
roof.quad([(LX0, LY0, LZ0 + 0.05), (LX0, LY1, LZ0 + 0.05), (LX1, LY1, LZ1 + 0.05), (LX1, LY0, LZ1 + 0.05)])
rund.quad([(LX0, LY0, LZ0), (LX1, LY0, LZ1), (LX1, LY1, LZ1), (LX0, LY1, LZ0)])
for py in (YT + 0.3, 12.8):
    can.cyl(0.05, (-0.9, py, ZP), (-0.9, py, LZ0 + 0.05), seg=12)
    can.beam((-0.95, py, LZ0 + 0.02), (LX1, py, LZ1 - 0.02), 0.06, 0.08, ref=(0, 1, 0))
    can.beam((-0.9, py, LZ0 - 0.6), (-0.3, py, LZ0 + 0.1), 0.03, 0.045, ref=(0, 1, 0))
can.beam((-0.9, LY0, LZ0), (-0.9, LY1, LZ0), 0.06, 0.09, ref=(1, 0, 0))
roof.done('canopy_roof', SLATE, C_EL)
rund.done('canopy_underside', STATION, C_EL)
can.done('canopy_iron', IRON, C_EL)
# подзор — доски вертикально с фигурным низом
def valance(p0, p1, drop=0.34):
    p0, p1 = Vector(p0), Vector(p1)
    L = (p1 - p0).length
    n = max(1, round(L / 0.14))
    for i in range(n):
        a = p0 + (p1 - p0) * (i / n)
        b = p0 + (p1 - p0) * ((i + 1) / n)
        m = (a + b) / 2
        d = (b - a).normalized()
        nrm = d.cross(UP)
        val.beam(m, m - UP * (drop - 0.05), (b - a).length - 0.012, 0.02, ref=nrm)
        val.beam(m - UP * (drop - 0.05), m - UP * drop, (b - a).length * 0.55, 0.02, ref=nrm)
valance((XR0 - 0.15, YR0, EAVE), (XR0 - 0.15, LY0, EAVE))
valance((XR1 + 0.15, YR0, EAVE), (XR1 + 0.15, YR1, EAVE))
valance((XR0 - 0.15, YR0, EAVE), (XM, YR0, RIDGE))
valance((XM, YR0, RIDGE), (XR1 + 0.15, YR0, EAVE))
valance((LX0, LY0, LZ0 + 0.02), (LX0, LY1, LZ0 + 0.02))
valance((LX0, LY0, LZ0 + 0.02), (LX1, LY0, LZ1 + 0.02))
val.done('canopy_valance', STATION, C_EL)
# газовый фонарь под навесом у верха марша
lm, lg = MB(), MB()
LP = Vector((-0.72, YT + 0.55, LZ0 + 0.02))
lm.cyl(0.012, LP + UP * 0.25, LP - UP * 0.25, seg=8)
lm.box((0.24, 0.24, 0.03), LP - UP * 0.25)
lm.box((0.20, 0.20, 0.02), LP - UP * 0.58)
for sx in (-1, 1):
    for sy in (-1, 1):
        lm.beam(LP + Vector((sx * 0.11, sy * 0.11, -0.25)), LP + Vector((sx * 0.09, sy * 0.09, -0.58)), 0.012, 0.012)
lg.box((0.15, 0.15, 0.26), LP - UP * 0.42)
lm.done('lantern_frame', BLACKIRON, C_EL)
lg.done('lantern_glass', LAMP_GLOW, C_EL)
lt = bpy.data.lights.new('lantern', 'POINT')
lt.energy, lt.color, lt.shadow_soft_size = 120, (1.0, 0.72, 0.42), 0.12
lo = bpy.data.objects.new('lantern', lt)
lo.location = LP - UP * 0.42
C_EL.objects.link(lo)

# ==================== ПОЕЗД ====================
CX0, CX1, CY0, CY1 = 3.94, 6.46, 14.5, 28.3
ZF = ZP + 0.02
body, trim, cgl, croof, under = MB(), MB(), MB(), MB(), MB()
NW = 15
wsp = (CY1 - CY0 - 1.2) / NW
for side, xf, nx in ((0, CX0, -1), (1, CX1, 1)):
    base = Matrix.Translation((xf, CY0 if nx == 1 else CY1, 0)) @ Matrix.Rotation(math.pi / 2 * nx, 4, 'Z')
    b2, t2, g2 = MB(base), MB(base), MB(base)
    L = CY1 - CY0
    ops = []
    for i in range(NW):
        uc = 0.6 + (i + 0.5) * wsp
        o = (uc - 0.31, uc + 0.31, ZF + 0.92, ZF + 1.78)
        ops.append(o)
        g2.box((0.62, 0.012, 0.86), (uc, 0.05, (o[2] + o[3]) / 2))
        t2.box((0.70, 0.03, 0.035), (uc, -0.008, o[3] + 0.017))
        t2.box((0.62, 0.03, 0.03), (uc, 0.03, (o[2] + o[3]) / 2 + 0.1))
    wall(b2, 0, L, ZF - 0.12, ZF + 2.16, 0.0, 0.07, ops)
    t2.box((L, 0.035, 0.05), (L / 2, -0.012, ZF + 0.88))                   # пояс под окнами
    t2.box((L, 0.03, 0.03), (L / 2, -0.01, ZF + 0.30))
    t2.box((L, 0.03, 0.16), (L / 2, -0.01, ZF + 1.96))                     # надоконная доска
    for o in (b2, t2, g2):
        pass
    b2.done(f'car_side{side}', CARWOOD, C_TR)
    t2.done(f'car_trim{side}', BRASS, C_TR)
    g2.done(f'car_glass{side}', CAR_GLASS, C_TR)
body.box((CX1 - CX0 - 0.1, 0.07, 2.28), ((CX0 + CX1) / 2, CY0 + 0.035, ZF + 1.02))
body.box((CX1 - CX0 - 0.1, 0.07, 2.28), ((CX0 + CX1) / 2, CY1 - 0.035, ZF + 1.02))
body.box((CX1 - CX0, CY1 - CY0, 0.10), ((CX0 + CX1) / 2, (CY0 + CY1) / 2, ZF - 0.07))
body.done('car_body', CARWOOD, C_TR)
# салон: потолок, продольные скамьи, пассажиры, лампы
inter, seats, ppl, heads = MB(), MB(), MB(), MB()
inter.box((CX1 - CX0 - 0.16, CY1 - CY0 - 0.2, 0.04), ((CX0 + CX1) / 2, (CY0 + CY1) / 2, ZF + 2.12))
for sx in (-1, 1):
    seats.box((0.48, CY1 - CY0 - 1.6, 0.42), ((CX0 + CX1) / 2 + sx * 0.95, (CY0 + CY1) / 2, ZF + 0.21))
    seats.box((0.07, CY1 - CY0 - 1.6, 0.45), ((CX0 + CX1) / 2 + sx * 1.16, (CY0 + CY1) / 2, ZF + 0.62))
import random
rnd = random.Random(7)
for sx in (-1, 1):
    yy = CY0 + 1.2
    while yy < CY1 - 1.2:
        if rnd.random() < 0.62:
            px = (CX0 + CX1) / 2 + sx * 0.92
            ppl.box((0.34, 0.46, 0.62), (px, yy, ZF + 0.73))
            heads.sphere(0.105, (px, yy, ZF + 1.17), seg=10, rings=6)
            if rnd.random() < 0.8:                                  # котелок / шляпа
                ppl.cyl(0.115, (px, yy, ZF + 1.24), (px, yy, ZF + 1.36), seg=12)
                ppl.cyl(0.16, (px, yy, ZF + 1.235), (px, yy, ZF + 1.25), seg=12)
        yy += rnd.uniform(0.55, 0.95)
inter.done('car_ceiling', CEIL, C_TR)
seats.done('car_seats', SEAT, C_TR)
ppl.done('car_people', COAT, C_TR)
heads.done('car_heads', SKIN, C_TR)
for ly in (CY0 + 2.5, (CY0 + CY1) / 2, CY1 - 2.5):
    cl = bpy.data.lights.new('car_lamp', 'POINT')
    cl.energy, cl.color, cl.shadow_soft_size = 60, (1.0, 0.70, 0.40), 0.2
    clo = bpy.data.objects.new('car_lamp', cl)
    clo.location = ((CX0 + CX1) / 2, ly, ZF + 1.9)
    C_TR.objects.link(clo)
under.box((2.2, CY1 - CY0 - 1.0, 0.35), ((CX0 + CX1) / 2, (CY0 + CY1) / 2, ZF - 0.3))
for ty in (CY0 + 2.4, CY1 - 2.4):
    under.box((2.0, 2.6, 0.5), (5.2, ty, Z_RAIL + 0.55))
    for wy in (-0.8, 0.8):
        for sx in (-0.72, 0.72):
            under.cyl(0.42, (5.2 + sx - 0.05, ty + wy, Z_RAIL + 0.42), (5.2 + sx + 0.05, ty + wy, Z_RAIL + 0.42), seg=20)
under.done('car_under', DARK, C_TR)
croof.box((CX1 - CX0 + 0.14, CY1 - CY0 + 0.5, 0.10), ((CX0 + CX1) / 2, (CY0 + CY1) / 2, ZF + 2.21))
croof.box((1.5, CY1 - CY0 - 0.8, 0.30), (5.2, (CY0 + CY1) / 2, ZF + 2.38))
croof.box((1.7, CY1 - CY0 - 0.5, 0.07), (5.2, (CY0 + CY1) / 2, ZF + 2.56))
croof.done('car_roof', ROOFCAR, C_TR, bevel=0.03)
# площадки вагона с перилами
pf = MB()
for py, d in ((CY0, -1), (CY1, 1)):
    pf.box((2.3, 0.85, 0.08), (5.2, py + d * 0.42, ZF - 0.06))
    for sx in (-1.1, 1.1):
        pf.beam((5.2 + sx, py + d * 0.8, ZF), (5.2 + sx, py + d * 0.8, ZF + 1.0), 0.03, 0.03)
    pf.beam((4.1, py + d * 0.8, ZF + 1.0), (6.3, py + d * 0.8, ZF + 1.0), 0.03, 0.03, ref=(0, 0, 1))
    pf.beam((4.1, py + d * 0.8, ZF + 0.5), (6.3, py + d * 0.8, ZF + 0.5), 0.02, 0.02, ref=(0, 0, 1))
pf.done('car_platforms', BLACKIRON, C_TR)
# паровоз (силуэт впереди состава)
lk = MB()
LY = CY1 + 1.4
lk.cyl(0.72, (5.2, LY + 1.9, Z_RAIL + 1.75), (5.2, LY + 5.6, Z_RAIL + 1.75), seg=24)
lk.box((2.3, 2.0, 2.3), (5.2, LY + 0.95, Z_RAIL + 1.95))
lk.box((2.5, 2.3, 0.08), (5.2, LY + 0.95, Z_RAIL + 3.12))
lk.cyl(0.20, (5.2, LY + 4.9, Z_RAIL + 2.3), (5.2, LY + 4.9, Z_RAIL + 3.35), seg=16, r2=0.27)
lk.cyl(0.30, (5.2, LY + 3.4, Z_RAIL + 2.3), (5.2, LY + 3.4, Z_RAIL + 2.85), seg=16)
lk.sphere(0.30, (5.2, LY + 3.4, Z_RAIL + 2.85), seg=16, rings=8)
lk.box((2.2, 5.4, 0.5), (5.2, LY + 2.9, Z_RAIL + 0.75))
for wy in (1.6, 2.9, 4.6):
    for sx in (-0.72, 0.72):
        lk.cyl(0.50, (5.2 + sx - 0.06, LY + wy, Z_RAIL + 0.5), (5.2 + sx + 0.06, LY + wy, Z_RAIL + 0.5), seg=20)
lk.done('locomotive', BLACKIRON, C_TR)
STACK = Vector((5.2, LY + 4.9, Z_RAIL + 3.4))

# ==================== УЛИЦА ====================
g1, g2, g3 = MB(), MB(), MB()
g1.box((5.2, 110, 0.3), (-1.0, 25, -0.15))
g1.box((4.2, 110, 0.3), (15.4, 25, -0.15))
g3.box((0.22, 110, 0.3), (1.71, 25, -0.15))
g3.box((0.22, 110, 0.3), (13.19, 25, -0.15))
g2.box((11.4, 110, 0.3), (7.5, 25, -0.31))
g1.done('sidewalks', WALK, C_GR)
g2.done('roadway', COBBLE, C_GR)
g3.done('curbs', CURB, C_GR, bevel=0.02)

# дома: левая сторона (лицом к +X) и дальняя правая (лицом к -X)
LEFT = [(7.5, 4, 0, (0, [0, 2])), (6.0, 5, 4, None), (8.4, 4, 1, (1, [0, 1, 2])), (7.4, 5, 2, (2, [1])), (6.6, 6, 5, None),
        (9.0, 4, 3, (0, [1, 2])), (7.5, 5, 0, None), (8.0, 5, 1, (1, [0])), (7.0, 4, 2, None)]
y = -16.0
for i, (W, fl, bi, aw) in enumerate(LEFT):
    base = Matrix.Translation((-3.6, y, 0)) @ Matrix.Rotation(math.pi / 2, 4, 'Z')
    building(i, base, W, fl, BRICKS[bi], awn=aw, sash=SASH if i % 3 else SASH_L, lit=(3,) if i % 2 else (),
             fe={3: 0, 5: 1, 7: 0}.get(i))
    y += W
RIGHT = [(8.0, 4, 2, None), (7.0, 3, 0, (2, [0, 1])), (9.0, 4, 5, None), (6.5, 3, 1, (0, [1])), (8.5, 4, 3, None),
         (7.5, 3, 4, (1, [0, 2])), (8.0, 4, 0, None), (7.0, 4, 2, None), (9.0, 3, 1, None)]
y = -16.0
for i, (W, fl, bi, aw) in enumerate(RIGHT):
    base = Matrix.Translation((17.5, y + W, 0)) @ Matrix.Rotation(-math.pi / 2, 4, 'Z')
    building(100 + i, base, W, fl, BRICKS[bi], awn=aw, sash=SASH, fe={2: 1, 3: 0, 4: 1, 5: 0, 6: 1}.get(i))
    y += W
# торцевые дома в глубине улицы (закрывают горизонт)
for i, (x0, W, fl, bi) in enumerate(((-3.6, 9.0, 5, 1), (5.5, 8.0, 4, 0), (13.5, 9.0, 5, 5))):
    base = Matrix.Translation((x0, 96.0, 0))
    building(200 + i, base, W, fl, BRICKS[bi], sash=SASH)

# уличный фонарь (модель Poly Haven) — у левого края, для параллакса
try:
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(ROOT, K.MAN['street_lamp_01']['files']['gltf']))
    new = [o for o in bpy.data.objects if o not in before]
    roots = [o for o in new if o.parent is None]
    zs = [(o.matrix_world @ Vector(c)).z for o in new if o.type == 'MESH' for c in o.bound_box]
    hgt = max(zs) - min(zs)
    for r in roots:
        r.scale *= 3.3 / hgt
        r.location = Vector((-1.75, 2.4, 0)) + r.location * (3.3 / hgt)
    for o in new:
        for c in list(o.users_collection):
            c.objects.unlink(o)
        C_GR.objects.link(o)
    print('[stair] street lamp imported, height was', round(hgt, 2))
except Exception as e:
    print('[stair] street lamp import failed:', e)

# ==================== НАПОЛНЕНИЕ ====================
if ENV('NY_DRESS', '1') == '1':
    D.car(globals())
    D.platform(globals())

# ==================== СВЕТ, НЕБО, ДЫМКА ====================
world = bpy.data.worlds.new('sky')
scene.world = world
world.use_nodes = True
wn, wl = world.node_tree.nodes, world.node_tree.links
bg = next(n for n in wn if n.type == 'BACKGROUND')
out = next(n for n in wn if n.type == 'OUTPUT_WORLD')
env = wn.new('ShaderNodeTexEnvironment')
HDRI = ENV('NY_HDRI', 'kloofendal_48d_partly_cloudy_puresky')
env.image = bpy.data.images.load(os.path.join(ROOT, K.MAN[HDRI]['files']['hdr']))
tcw = wn.new('ShaderNodeTexCoord')
mpw = wn.new('ShaderNodeMapping')
wl.new(tcw.outputs['Generated'], mpw.inputs['Vector'])
wl.new(mpw.outputs['Vector'], env.inputs['Vector'])
wl.new(env.outputs['Color'], bg.inputs['Color'])
bg.inputs['Strength'].default_value = float(ENV('NY_SKY', '2.0'))

# где солнце в HDRI
import numpy as np
tmp = env.image.copy()
tmp.scale(512, 256)
px = np.empty(512 * 256 * 4, dtype=np.float32)
tmp.pixels.foreach_get(px)
px = px.reshape(256, 512, 4)
lum = px[..., 0] * 0.2126 + px[..., 1] * 0.7152 + px[..., 2] * 0.0722
r_, c_ = np.unravel_index(np.argmax(lum), lum.shape)
bpy.data.images.remove(tmp)
alpha = 2 * math.pi * ((c_ + 0.5) / 512 - 0.5)
elev_h = math.pi * ((r_ + 0.5) / 256 - 0.5)
az_h = math.atan2(math.sin(alpha), -math.cos(alpha))
SUN_AZ = math.radians(float(ENV('NY_SUN_AZ', '66')))       # азимут НА солнце от +X к +Y
mpw.inputs['Rotation'].default_value = (0, 0, az_h - SUN_AZ)
SUN_EL = math.radians(float(ENV('NY_SUN_EL', '32'))) or elev_h
print(f'[stair] HDRI sun: az {math.degrees(az_h):.1f} el {math.degrees(elev_h):.1f}; scene sun az {math.degrees(SUN_AZ):.1f} el {math.degrees(SUN_EL):.1f}')
sun_dir = Vector((math.cos(SUN_EL) * math.cos(SUN_AZ), math.cos(SUN_EL) * math.sin(SUN_AZ), math.sin(SUN_EL)))
SUN_E = float(ENV('NY_SUN', '7'))
if SUN_E > 0:
    sd = bpy.data.lights.new('sun', 'SUN')
    sd.energy, sd.color, sd.angle = SUN_E, (1.0, 0.86, 0.70), math.radians(1.2)
    so = bpy.data.objects.new('sun', sd)
    so.rotation_euler = sun_dir.to_track_quat('Z', 'Y').to_euler()
    C_FX.objects.link(so)
for attr, v in (('use_sun_shadow', SUN_E <= 0), ('sun_threshold', 10.0 if SUN_E <= 0 else 1e6)):
    try:
        setattr(world, attr, v)
    except Exception as e:
        print('[stair] world attr skip', attr, e)

HAZE = float(ENV('NY_HAZE', '0.002' if ENV('NY_ENGINE', 'CYCLES') == 'EEVEE' else '0.005'))  # в EEVEE дымка светится сильнее
if HAZE > 0:
    # дымка — в ограниченном объёме над улицей (объём на весь мир гасит небо и солнце)
    hm = bpy.data.materials.new('haze')
    hm.use_nodes = True
    hnt = hm.node_tree
    for n in list(hnt.nodes):
        if n.type != 'OUTPUT_MATERIAL':
            hnt.nodes.remove(n)
    vs_ = hnt.nodes.new('ShaderNodeVolumeScatter')
    vs_.inputs['Density'].default_value = HAZE
    vs_.inputs['Anisotropy'].default_value = 0.55
    vs_.inputs['Color'].default_value = (0.86, 0.90, 1.0, 1)
    hnt.links.new(vs_.outputs[0], next(n for n in hnt.nodes if n.type == 'OUTPUT_MATERIAL').inputs['Volume'])
    hb = MB()
    hb.box((60, 130, 34), (7, 25, 16.5))
    hb.done('haze_box', hm, C_FX)

# пар паровоза: объём с шумом
def steam_mat():
    m = bpy.data.materials.new('steam')
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        if n.type != 'OUTPUT_MATERIAL':
            nt.nodes.remove(n)
    o = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL')
    pv = nt.nodes.new('ShaderNodeVolumePrincipled')
    pv.inputs['Color'].default_value = (0.93, 0.93, 0.95, 1)
    pv.inputs['Anisotropy'].default_value = 0.3
    tc = nt.nodes.new('ShaderNodeTexCoord')
    ln = nt.nodes.new('ShaderNodeVectorMath'); ln.operation = 'LENGTH'
    fall = nt.nodes.new('ShaderNodeMapRange')
    fall.inputs['From Min'].default_value, fall.inputs['From Max'].default_value = 0.95, 0.25
    nz = nt.nodes.new('ShaderNodeTexNoise')
    nz.noise_dimensions = '4D'
    nz.inputs['Scale'].default_value = 1.6
    nz.inputs['Detail'].default_value = 5.0
    nz.inputs['Roughness'].default_value = 0.6
    cut = nt.nodes.new('ShaderNodeMapRange')
    cut.inputs['From Min'].default_value, cut.inputs['From Max'].default_value = 0.42, 0.75
    mul = nt.nodes.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'
    den = nt.nodes.new('ShaderNodeMath'); den.operation = 'MULTIPLY'; den.inputs[1].default_value = float(ENV('NY_STEAM', '1.4'))
    nt.links.new(tc.outputs['Object'], ln.inputs[0]); nt.links.new(ln.outputs['Value'], fall.inputs['Value'])
    nt.links.new(tc.outputs['Object'], nz.inputs['Vector']); nt.links.new(nz.outputs['Fac'], cut.inputs['Value'])
    nt.links.new(fall.outputs['Result'], mul.inputs[0]); nt.links.new(cut.outputs['Result'], mul.inputs[1])
    nt.links.new(mul.outputs[0], den.inputs[0]); nt.links.new(den.outputs[0], pv.inputs['Density'])
    nt.links.new(pv.outputs[0], o.inputs['Volume'])
    return m, nz


if float(ENV('NY_STEAM', '1.4')) > 0:
    SM, SNZ = steam_mat()
    for i, (off, sc) in enumerate((((0, -0.4, 1.3), (1.5, 2.0, 1.5)), ((-0.5, -3.2, 2.6), (2.4, 3.4, 2.0)),
                                   ((-1.2, -7.5, 3.6), (3.2, 4.6, 2.4)), ((-2.6, -15.0, 3.8), (3.6, 5.5, 2.3)),
                                   ((-4.0, -21.5, 3.4), (3.4, 5.0, 2.0)),
                                   ((-5.7, -10.6, 0.2), (3.0, 6.0, 2.5)), ((-4.7, -1.6, 0.7), (3.5, 6.0, 3.0)))):
        sb = MB()
        sb.sphere(1.0, (0, 0, 0), seg=16, rings=8)
        so_ = sb.done(f'steam{i}', SM, C_FX)
        so_.location = STACK + Vector(off)
        so_.scale = sc
    SNZ.inputs['W'].default_value = 0.0
    SNZ.inputs['W'].keyframe_insert('default_value', frame=1)
    SNZ.inputs['W'].default_value = 0.55
    SNZ.inputs['W'].keyframe_insert('default_value', frame=120)

# ==================== КАМЕРА ====================
cam = bpy.data.cameras.new('cam')
cam.lens, cam.sensor_width = float(ENV('NY_LENS', '28')), 36.0
cam.clip_start, cam.clip_end = 0.05, 400
co = bpy.data.objects.new('cam', cam)
scene.collection.objects.link(co)
scene.camera = co
if float(ENV('NY_FSTOP', '2.8')) > 0:
    cam.dof.use_dof = True
    cam.dof.focus_distance = float(ENV('NY_FOCUS', '4.5' if SHOT == 'platform' else '6.5'))
    cam.dof.aperture_fstop = float(ENV('NY_FSTOP', '2.8'))
co.rotation_mode = 'QUATERNION'
F0, F1 = 1, 120
scene.frame_start, scene.frame_end = F0, F1
scene.render.fps = 24
Y_A, Y_B = float(ENV('NY_CAM_Y0', '-0.9')), float(ENV('NY_CAM_Y1', '6.9'))
EYE = 1.62


def stair_z(y):
    return RISE / RUN * 0.5 * (y + math.sqrt(y * y + 0.35 ** 2))


def cam_platform(f):
    u = (f - 1) / 119
    a = 12 / 119
    v = 1 / (1 - a / 2)
    s_ = v * u * u / (2 * a) if u < a else v * (u - a / 2)
    y = 6.9 + 4.7 * s_
    x = -0.10 + 1.35 * K.smooth((y - 8.5) / 3.1)
    ph = y / 0.56 * 2 * math.pi
    sp = min(1.0, s_ * 8)
    pos = Vector((x + 0.014 * math.sin(ph / 2) * sp, y, EYE + min(stair_z(y), ZP) + 0.016 * math.sin(ph) * sp))
    w = K.smooth((f - 1) / 100)
    return pos, Vector((3.4, 16.0, ZP + 1.55)).lerp(Vector((3.95, 15.3, ZP + 1.45)), w)


def cam_at(f):
    if SHOT == 'platform':
        return cam_platform(f)
    u = K.smoother((f - 14) / (112 - 14))
    y = Y_A + (Y_B - Y_A) * u
    du = K.smoother((f - 13) / (112 - 14))
    speed = min(1.0, abs(u - du) * 60)
    ph = y / 0.56 * 2 * math.pi
    pos = Vector((-0.10 + 0.012 * math.sin(ph / 2) * speed, y, EYE + stair_z(y) + 0.014 * math.sin(ph) * speed))
    w = K.smooth((f - 70) / (118 - 70))
    ta = Vector((0.15, y + 5.2, EYE + stair_z(y + 5.2) - 0.55))
    ta.z = min(ta.z, ZP + 1.5)
    tb = Vector((3.4, 16.0, ZP + 1.55))
    return pos, ta.lerp(tb, w)


prev = None
for f in range(F0, F1 + 1):
    p, t = cam_at(f)
    q = K.look_quat(p, t)
    if prev is not None and prev.dot(q) < 0:
        q.negate()
    prev = q
    co.location, co.rotation_quaternion = p, q
    co.keyframe_insert('location', frame=f)
    co.keyframe_insert('rotation_quaternion', frame=f)

# ==================== ЛИСТЬЯ, ПРОХОЖИЙ ====================
import random
rl = random.Random(11)
LEAF = [flat_mat(f'leaf{i}', c, rough=0.35) for i, c in enumerate(((0.42, 0.22, 0.04), (0.30, 0.10, 0.03), (0.48, 0.33, 0.07), (0.20, 0.11, 0.04)))]
lmb = [MB() for _ in LEAF]
SHAPE = [(0, -0.045), (0.022, -0.02), (0.03, 0.01), (0.016, 0.035), (0, 0.05), (-0.016, 0.035), (-0.03, 0.01), (-0.022, -0.02)]


def leaf(mb, p, sc=1.0):
    yaw, tilt = rl.uniform(0, 6.28), rl.uniform(-0.12, 0.12)
    R = Matrix.Rotation(yaw, 4, 'Z') @ Matrix.Rotation(tilt, 4, 'X')
    mb.quad([Vector(p) + (R @ Vector((x * sc, y * sc, 0))) for x, y in SHAPE])


for _ in range(70):                                   # на ступенях, гуще у краёв
    i = rl.randrange(NSTEP)
    x = rl.choice((-1, 1)) * (SW - 0.06 - abs(rl.gauss(0, 0.22)))
    leaf(rl.choice(lmb), (max(-SW + 0.05, min(SW - 0.05, x)), i * RUN + rl.uniform(0.03, RUN - 0.03), (i + 1) * RISE + 0.003), rl.uniform(0.8, 1.3))
for _ in range(150):                                  # тротуар у подножия
    leaf(rl.choice(lmb), (rl.uniform(-3.4, 1.5), rl.uniform(-3.5, 9.0), 0.004), rl.uniform(0.8, 1.4))
for _ in range(45):                                   # площадка и платформа
    leaf(rl.choice(lmb), (rl.uniform(-0.8, 3.6), rl.uniform(YT + 0.2, 16.0), ZP + 0.004), rl.uniform(0.8, 1.3))
for mb_, mt_ in zip(lmb, LEAF):
    mb_.done('leaves_' + mt_.name, mt_, C_GR)

HUN = os.path.join(ROOT, 'assets', 'tex', 'models', 'hunyuan')
if SHOT == 'platform':
    import ny_people as PP
    wom = PP.load(os.path.join(HUN, 'woman.glb'), 'woman', 1.63, C_GR, side_blend=0.11, arm_x=0.125,
                  skirt_comp=0.6, cloth_mode='envelope')
    man = PP.load(os.path.join(HUN, 'gentleman.glb'), 'gentleman', 1.74, C_GR, side_blend=0.08)
    PP.walk(wom, 1, 120, (0.55, 10.3), (3.45, 14.05), ZP, step=0.55, stop=True)
    PP.idle(man, 1, 120, 2.9, 17.2, ZP, PP.face_yaw(1, 0.15), seed=1.3, head=lambda f: -0.55 * K.smooth((f - 35) / 40))
    far1 = PP.instance(man, 'man_far1', C_GR)
    PP.walk(far1, 1, 120, (2.3, 34.0), (2.2, 28.3), ZP, step=0.62, phase0=0.4)
    far2 = PP.instance(man, 'man_far2', C_GR)
    PP.idle(far2, 1, 120, 3.1, 24.5, ZP, PP.face_yaw(1, -0.2), seed=4.0)
    far3 = PP.instance(wom, 'wom_far1', C_GR)
    PP.idle(far3, 1, 120, 1.75, 22.4, ZP, PP.face_yaw(1, 0.4), seed=2.2)
else:
    # Подъём — это 5 секунд ПЕРЕД выходом на платформу: те же люди на тех же местах, часы сдвинуты на -120 кадров,
    # чтобы на склейке с кадром platform никто не прыгал. Женщина стоит там, откуда в следующем кадре пойдёт.
    import ny_people as PP
    wom = PP.load(os.path.join(HUN, 'woman.glb'), 'woman', 1.63, C_GR, side_blend=0.11, arm_x=0.125,
                  skirt_comp=0.6, cloth_mode='envelope')
    man = PP.load(os.path.join(HUN, 'gentleman.glb'), 'gentleman', 1.74, C_GR, side_blend=0.08)
    # тот же вызов, что в кадре platform, но со сдвигом на 120 кадров: до 121-го кадра ключей нет, и женщина стоит
    # ровно в той позе, с которой начинается её шаг в следующем кадре (иначе на склейке дёргается юбка)
    PP.walk(wom, 121, 240, (0.55, 10.3), (3.45, 14.05), ZP, step=0.55, stop=True)
    PP.idle(man, 1, 120, 2.9, 17.2, ZP, PP.face_yaw(1, 0.15), seed=1.3, head=lambda f: -0.55 * K.smooth((f - 35) / 40), t_off=-120)
    far1 = PP.instance(man, 'man_far1', C_GR)
    PP.walk(far1, 1, 120, (2.4, 39.7), (2.3, 34.0), ZP, step=0.62, phase0=0.4)
    far2 = PP.instance(man, 'man_far2', C_GR)
    PP.idle(far2, 1, 120, 3.1, 24.5, ZP, PP.face_yaw(1, -0.2), seed=4.0, t_off=-120)
    far3 = PP.instance(wom, 'wom_far1', C_GR)
    PP.idle(far3, 1, 120, 1.75, 22.4, ZP, PP.face_yaw(1, 0.4), seed=2.2, t_off=-120)

# ==================== РЕНДЕР (Cycles) ====================
scene.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
for dev in ('OPTIX', 'CUDA'):
    try:
        prefs.compute_device_type = dev
        prefs.get_devices()
        break
    except Exception as e:
        print('[stair] no', dev, e)
for d in prefs.devices:
    d.use = d.type != 'CPU'
cy = scene.cycles
cy.device = 'GPU'
cy.samples = int(ENV('NY_SPP', '160'))
cy.use_adaptive_sampling, cy.adaptive_threshold = True, 0.02
cy.use_denoising = True
try:
    cy.denoiser = 'OPTIX'
except Exception:
    cy.denoiser = 'OPENIMAGEDENOISE'
cy.max_bounces, cy.diffuse_bounces, cy.glossy_bounces, cy.volume_bounces, cy.transparent_max_bounces = 7, 3, 4, 1, 8
cy.filter_width = 1.5
scene.render.use_motion_blur = ENV('NY_MBLUR', '1') == '1'
scene.render.motion_blur_shutter = 0.3
scene.render.use_persistent_data = True
vs = scene.view_settings
vs.view_transform = 'AgX'
try:
    vs.look = ENV('NY_LOOK', 'AgX - Medium High Contrast')
except Exception as e:
    print('[stair] look', e)
vs.exposure = float(ENV('NY_EXPOSURE', '2.1' if ENV('NY_ENGINE', 'CYCLES') == 'EEVEE' else '1.3'))
scene.render.resolution_x, scene.render.resolution_y = 1280, 720
scene.render.resolution_percentage = int(ENV('NY_PCT', '100'))
scene.render.image_settings.file_format = 'PNG'

if ENV('NY_ENGINE', 'CYCLES') == 'EEVEE':
    for name in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
        try:
            scene.render.engine = name
            break
        except TypeError:
            pass
    E = scene.eevee
    for attr, v in (('use_raytracing', True), ('taa_render_samples', int(ENV('NY_TAA', '32'))), ('use_shadows', True),
                    ('shadow_ray_count', 2), ('shadow_step_count', 8), ('ray_tracing_method', 'SCREEN'),
                    ('use_fast_gi', True), ('fast_gi_method', 'GLOBAL_ILLUMINATION'),
                    ('volumetric_tile_size', ENV('NY_VTILE', '4')), ('volumetric_samples', int(ENV('NY_VSAMPLES', '96'))), ('volumetric_end', 160.0),
                    ('use_volumetric_shadows', True), ('volumetric_shadow_samples', 16), ('volumetric_ray_depth', 8)):
        try:
            setattr(E, attr, v)
        except Exception as e:
            print('[stair] eevee skip', attr, e)
    try:
        ro = E.ray_tracing_options
        ro.resolution_scale, ro.trace_max_roughness, ro.use_denoise = '1', 0.5, True
    except Exception as e:
        print('[stair] rt options', e)
    # тени EEVEE: при шаге 1 мм на тексель буфер переполняется («Shadow buffer full») и часть теней пропадает
    try:
        E.shadow_pool_size = ENV('NY_SHADOW_POOL', '2048')
    except Exception as e:
        print('[stair] shadow pool', e)
    for _l in bpy.data.lights:
        try:
            _l.shadow_maximum_resolution = float(ENV('NY_SHADOW_RES_SUN', '0.02')) if _l.type == 'SUN' \
                else float(ENV('NY_SHADOW_RES', '0.008'))
            _l.use_shadow_jitter = True
        except Exception as e:
            print('[stair] light shadow', _l.name, e)
_rx, _ry = ENV('NY_RES', '1280x720').split('x')
scene.render.resolution_x, scene.render.resolution_y = int(_rx), int(_ry)

# EEVEE: свет неба сам по себе не затеняется навесом — запекаем объём освещённости над платформой
if scene.render.engine.startswith('BLENDER_EEVEE') and ENV('NY_PROBE', '1') == '1':
    try:
        _lp = bpy.data.lightprobes.new('gi_vol', 'VOLUME')
        _lp.resolution_x, _lp.resolution_y, _lp.resolution_z = 8, 30, 6
        _po = bpy.data.objects.new('gi_vol', _lp)
        _po.location, _po.scale = (3.0, 20.0, ZP + 2.2), (6.5, 27.0, 3.4)
        scene.collection.objects.link(_po)
        bpy.context.view_layer.update()
        with bpy.context.temp_override(active_object=_po, object=_po, selected_objects=[_po]):
            print('[stair] probe bake', bpy.ops.object.lightprobe_cache_bake(subset='ACTIVE'))
        if SHOT == 'stair':
            # подъём начинается на улице: второй объём от мостовой до навеса, иначе у земли кадр плоский и белёсый
            _lp2 = bpy.data.lightprobes.new('gi_vol_street', 'VOLUME')
            _lp2.resolution_x, _lp2.resolution_y, _lp2.resolution_z = 10, 12, 6
            _po2 = bpy.data.objects.new('gi_vol_street', _lp2)
            _po2.location, _po2.scale = (1.0, 2.0, 3.2), (7.5, 9.0, 3.6)
            scene.collection.objects.link(_po2)
            bpy.context.view_layer.update()
            with bpy.context.temp_override(active_object=_po2, object=_po2, selected_objects=[_po2]):
                print('[stair] street probe bake', bpy.ops.object.lightprobe_cache_bake(subset='ACTIVE'))
            # глаз привыкает: на улице экспозиция ниже, под навесом — как на платформе
            _e0, _e1 = float(ENV('NY_EXPOSURE0', '1.4')), vs.exposure
            for _f, _e in ((1, _e0), (58, _e0), (104, _e1), (120, _e1)):
                vs.exposure = _e
                vs.keyframe_insert('exposure', frame=_f)
    except Exception as e:
        print('[stair] probe', e)

blend = os.path.join(ROOT, 'work', 'blender', ENV('NY_BLEND', 'stair-photo') + '.blend')
bpy.ops.wm.save_as_mainfile(filepath=blend)
print('[stair] saved', blend, '| objects', len(bpy.data.objects),
      '| tris ~', sum(len(o.data.polygons) for o in bpy.data.objects if o.type == 'MESH') * 2)

stills = ENV('NY_STILLS', '')
if stills:
    outd = os.path.join(ROOT, 'renders', 'stair-photo', ENV('NY_TAG', 'check'))
    os.makedirs(outd, exist_ok=True)
    for f in [int(s) for s in stills.split(',')]:
        scene.frame_set(f)
        scene.render.filepath = os.path.join(outd, f'f{f:04d}.png')
        bpy.ops.render.render(write_still=True)
        print('[stair] still', scene.render.filepath)
