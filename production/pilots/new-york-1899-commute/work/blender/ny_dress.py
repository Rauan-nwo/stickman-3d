"""Наполнение сцены платформы Third Avenue El: детали вагона, вывеска станции, афиша, фонари,
багаж, скамья, пожарные лестницы и шторы на фасадах, люди из Hunyuan.
Функции получают G — globals() сценария сцены (размеры, материалы, коллекции)."""
import bpy, math, os, random
from mathutils import Vector, Matrix, Euler
from ny_kit import MB, flat_mat

FONT_DIR = 'C:/Windows/Fonts'
_fonts, _mats = {}, {}
RX90 = Matrix.Rotation(math.pi / 2, 4, 'X')


def font(name):
    if name not in _fonts:
        p = os.path.join(FONT_DIR, name)
        _fonts[name] = bpy.data.fonts.load(p) if os.path.exists(p) else None
    return _fonts[name]


def mat(name, color, **kw):
    if name not in _mats:
        _mats[name] = flat_mat(name, color, **kw)
    return _mats[name]


def text(body, mw, size, m, coll, fnt='georgiab.ttf', extrude=0.0015, spacing=1.0, name='txt'):
    """Надпись: лежит в плоскости, заданной матрицей mw (X — вдоль строки, Y — вверх)."""
    cu = bpy.data.curves.new(name, 'FONT')
    cu.body, cu.size, cu.extrude = body, size, extrude
    cu.align_x, cu.align_y = 'CENTER', 'CENTER'
    cu.space_character = spacing
    f = font(fnt)
    if f is not None:
        cu.font = f
    cu.materials.append(m)
    ob = bpy.data.objects.new(name, cu)
    ob.matrix_world = mw
    coll.objects.link(ob)
    return ob


def face(loc, normal):
    """Матрица вертикальной плоскости в мире: normal — куда смотрит лицо ('-Y', '+X', '+Y', '-X')."""
    rz = {'-Y': 0.0, '+X': 90.0, '+Y': 180.0, '-X': -90.0}[normal]
    return Matrix.Translation(loc) @ Matrix.Rotation(math.radians(rz), 4, 'Z') @ RX90


# ---------------------------------------------------------------- фасады
def facade_extra(G, base, idx, W, floors, shop_h, floor_h, bw, nb, fe=None):
    """Шторы и занавески в окнах; пожарная лестница (fe — номер первого пролёта)."""
    rs = random.Random(idx * 13 + 5)
    msh, mcu = MB(base), MB(base)
    w, h, sill = 1.12, 2.0, 0.85
    for f in range(floors):
        zf = shop_h + f * floor_h
        for b in range(nb):
            uc = (b + 0.5) * bw
            top = zf + sill + h
            r = rs.random()
            if r < 0.5:
                sh = h * rs.uniform(0.2, 0.7)
                msh.box((w - 0.12, 0.008, sh), (uc, 0.224, top - sh / 2))
            elif r < 0.78:
                for sx in (-1, 1):
                    mcu.box((w * 0.24, 0.008, h - 0.12), (uc + sx * (w / 2 - w * 0.12 - 0.06), 0.224, zf + sill + h / 2))
    C_BL = G['C_BL']
    msh.done(f'bld{idx}_shades', mat('shade', (0.50, 0.44, 0.30), rough=0.8), C_BL)
    mcu.done(f'bld{idx}_curtains', mat('curtain', (0.66, 0.63, 0.56), rough=0.9), C_BL)
    if fe is None:
        return
    mf = MB(base)
    u0, u1 = fe * bw + 0.3, min(W - 0.3, (fe + 2) * bw - 0.3)
    D = 0.95
    for f in range(floors):
        z = shop_h + f * floor_h + 0.62
        for i in range(11):                                                     # настил из полос
            mf.box((u1 - u0, 0.035, 0.012), ((u0 + u1) / 2, -0.06 - D * i / 10, z))
        for u in (u0, u1):
            mf.box((0.04, D, 0.05), (u, -0.06 - D / 2, z - 0.02))
            mf.beam((u, 0.0, z - 0.75), (u, -D, z - 0.04), 0.03, 0.03)          # кронштейн
            mf.box((0.03, 0.03, 0.9), (u, -D - 0.045, z + 0.45))
            mf.box((0.03, D, 0.03), (u, -0.06 - D / 2, z + 0.9))
            mf.box((0.02, D, 0.02), (u, -0.06 - D / 2, z + 0.45))
        mf.box((u1 - u0, 0.03, 0.03), ((u0 + u1) / 2, -D - 0.045, z + 0.9))
        mf.box((u1 - u0, 0.02, 0.02), ((u0 + u1) / 2, -D - 0.045, z + 0.45))
        n = max(2, round((u1 - u0) / 0.16))
        for i in range(1, n):
            mf.box((0.014, 0.014, 0.9), (u0 + (u1 - u0) * i / n, -D - 0.045, z + 0.45))
        if f < floors - 1:                                                      # марш на следующий ярус
            d = 1 if f % 2 == 0 else -1
            ua = (u0 + 0.45) if d == 1 else (u1 - 0.45)
            a, b_ = Vector((ua, -D * 0.55, z)), Vector((ua + d * 1.5, -D * 0.55, z + floor_h))
            for s in (-0.22, 0.22):
                mf.beam(a + Vector((0, s, 0)), b_ + Vector((0, s, 0)), 0.02, 0.06, ref=(0, 1, 0))
            for i in range(1, 12):
                mf.box((0.16, 0.44, 0.015), a.lerp(b_, i / 12))
    z0 = shop_h + 0.62                                                          # спускная лестница
    for s in (-0.2, 0.2):
        mf.box((0.025, 0.025, 2.2), (u1 - 0.5 + s, -D + 0.1, z0 - 1.1))
    for i in range(8):
        mf.box((0.4, 0.02, 0.02), (u1 - 0.5, -D + 0.1, z0 - 0.15 - i * 0.28))
    mf.done(f'bld{idx}_fire_escape', G['BLACKIRON'], C_BL)


# ---------------------------------------------------------------- вагон
def car(G):
    CX0, CX1, CY0, CY1, ZF = G['CX0'], G['CX1'], G['CY0'], G['CY1'], G['ZF']
    C_TR = G['C_TR']
    L = CY1 - CY0
    XC = (CX0 + CX1) / 2
    gold = mat('gold_leaf', (0.80, 0.58, 0.20), rough=0.32, metal=1.0)
    board = mat('letterboard', (0.085, 0.022, 0.018), rough=0.35)
    groove = mat('groove', (0.035, 0.012, 0.010), rough=0.7)
    warm = mat('car_glass_warm', (0.02, 0.02, 0.02), rough=0.08, emit=(1.0, 0.55, 0.22), strength=0.32)
    # борт со стороны платформы: u от CY1 к CY0, наружу — локальный -y
    base = Matrix.Translation((CX0, CY1, 0)) @ Matrix.Rotation(-math.pi / 2, 4, 'Z')
    lb, gr = MB(base), MB(base)
    lb.box((L - 0.5, 0.014, 0.15), (L / 2, -0.032, ZF + 1.96))
    u = 0.12
    while u < L - 0.1:                                                          # вагонка под окнами
        gr.box((0.007, 0.006, 0.52), (u, -0.001, ZF + 0.59))
        u += 0.085
    lb.done('car_letterboard', board, C_TR)
    gr.done('car_grooves', groove, C_TR)
    text('MANHATTAN', base @ Matrix.Translation((L / 2, -0.041, ZF + 1.957)) @ RX90, 0.115, gold, C_TR, spacing=2.4,
         name='car_name')
    for un in (1.05, L - 1.05):
        text('147', base @ Matrix.Translation((un, -0.006, ZF + 0.60)) @ RX90, 0.13, gold, C_TR, spacing=1.3, name='car_no')
    # торец, обращённый к лестнице: дверь, окна, поручни, навес площадки, калитка, тормозной штурвал
    dr, gl, br, hood, ir = MB(), MB(), MB(), MB(), MB()
    dr.box((0.74, 0.03, 1.96), (XC, CY0 - 0.012, ZF + 0.99))
    dr.box((0.60, 0.02, 0.60), (XC, CY0 - 0.03, ZF + 0.42))
    gl.box((0.44, 0.012, 0.72), (XC, CY0 - 0.03, ZF + 1.46))
    for sx in (-1, 1):
        gl.box((0.50, 0.012, 0.82), (XC + sx * 0.86, CY0 - 0.006, ZF + 1.37))
        for dz in (-0.425, 0.425):
            dr.box((0.56, 0.02, 0.035), (XC + sx * 0.86, CY0 - 0.012, ZF + 1.37 + dz))
        for dx in (-0.265, 0.265):
            dr.box((0.035, 0.02, 0.885), (XC + sx * 0.86 + dx, CY0 - 0.012, ZF + 1.37))
        br.cyl(0.012, (XC + sx * 0.44, CY0 - 0.06, ZF + 0.75), (XC + sx * 0.44, CY0 - 0.06, ZF + 1.65), seg=8)
        br.cyl(0.012, (XC + sx * 1.2, CY0 - 0.05, ZF + 0.6), (XC + sx * 1.2, CY0 - 0.05, ZF + 1.7), seg=8)
    br.sphere(0.028, (XC + 0.28, CY0 - 0.05, ZF + 1.02), seg=10, rings=6)       # ручка двери
    hood.box((CX1 - CX0 + 0.06, 0.98, 0.05), (XC, CY0 - 0.47, ZF + 2.19))
    hood.box((CX1 - CX0 + 0.06, 0.03, 0.10), (XC, CY0 - 0.95, ZF + 2.13))
    for gx in (CX0 + 0.16, CX1 - 0.16):                                          # калитки площадки
        ya, yb = CY0 - 0.80, CY0 - 0.02
        for zz in (ZF + 0.12, ZF + 1.0):
            ir.beam((gx, ya, zz), (gx, yb, zz), 0.02, 0.02, ref=(0, 0, 1))
        n = 5
        for i in range(n):
            y0_, y1_ = ya + (yb - ya) * i / n, ya + (yb - ya) * (i + 1) / n
            ir.beam((gx, y0_, ZF + 0.12), (gx, y1_, ZF + 1.0), 0.008, 0.02, ref=(1, 0, 0))
            ir.beam((gx, y1_, ZF + 0.12), (gx, y0_, ZF + 1.0), 0.008, 0.02, ref=(1, 0, 0))
        ir.beam((gx, ya, ZF), (gx, ya, ZF + 2.16), 0.03, 0.03)                   # стойка навеса
    bx, by = XC - 0.75, CY0 - 0.70                                               # штурвал ручного тормоза
    ir.cyl(0.014, (bx, by, ZF), (bx, by, ZF + 1.18), seg=8)
    ir.cyl(0.17, (bx, by, ZF + 1.17), (bx, by, ZF + 1.19), seg=20)
    ir.box((0.12, 0.5, 0.05), (CX0 - 0.0, CY0 - 0.42, ZF - 0.28))                # подножка
    dr.done('car_end_door', board, C_TR)
    gl.done('car_end_glass', G['GLASS'], C_TR)
    br.done('car_end_brass', G['BRASS'], C_TR)
    hood.done('car_hood', G['ROOFCAR'], C_TR)
    ir.done('car_end_iron', G['BLACKIRON'], C_TR)
    # фонарь крыши (клересторий): ряд окошек
    cg, cf = MB(), MB()
    y = CY0 + 0.7
    while y < CY1 - 0.6:
        cg.box((0.012, 0.42, 0.13), (XC - 0.756, y, ZF + 2.38))
        cf.box((0.016, 0.04, 0.19), (XC - 0.757, y + 0.26, ZF + 2.38))
        y += 0.52
    cg.done('car_clerestory_glass', mat('clere_glass', (0.03, 0.025, 0.02), rough=0.1, emit=(1.0, 0.66, 0.32), strength=0.7), C_TR)
    cf.done('car_clerestory_frame', board, C_TR)


# ---------------------------------------------------------------- платформа
def lantern(G, pos, energy, coll, name='gas_lamp'):
    """Газовый фонарь на подвесе: pos — точка крепления сверху."""
    UP = Vector((0, 0, 1))
    P = Vector(pos)
    lm, lg = MB(), MB()
    lm.cyl(0.010, P, P - UP * 0.30, seg=8)
    lm.box((0.24, 0.24, 0.025), P - UP * 0.30)
    lm.cyl(0.05, P - UP * 0.30, P - UP * 0.24, seg=10, r2=0.02)
    lm.box((0.19, 0.19, 0.02), P - UP * 0.62)
    for sx in (-1, 1):
        for sy in (-1, 1):
            lm.beam(P + Vector((sx * 0.11, sy * 0.11, -0.30)), P + Vector((sx * 0.088, sy * 0.088, -0.62)), 0.012, 0.012)
    lg.box((0.15, 0.15, 0.27), P - UP * 0.465)
    lm.done(name + '_frame', G['BLACKIRON'], coll)
    lg.done(name + '_glass', G['LAMP_GLOW'], coll)
    lt = bpy.data.lights.new(name, 'POINT')
    lt.energy, lt.color, lt.shadow_soft_size = energy, (1.0, 0.70, 0.40), 0.10
    lo = bpy.data.objects.new(name, lt)
    lo.location = P - UP * 0.465
    coll.objects.link(lo)


def platform(G):
    ZP, YT, EAVE = G['ZP'], G['YT'], G['EAVE']
    X_PL0, X_PL1, Y_PL1, XM = G['X_PL0'], G['X_PL1'], G['Y_PL1'], G['XM']
    C_EL = G['C_EL']
    UP = Vector((0, 0, 1))
    rs = random.Random(3)
    # ограждение платформы со стороны улицы (за площадкой марша)
    ri = MB()
    G['railing'](ri, (X_PL0 + 0.03, 13.0, ZP), (X_PL0 + 0.03, Y_PL1, ZP), 'plat_rail_d', h=1.05, coll=C_EL)
    ri.done('plat_rail_d_iron', G['IRON'], C_EL)
    # вывеска станции под навесом
    enamel = mat('enamel_blue', (0.012, 0.035, 0.11), rough=0.22)
    white = mat('paint_white', (0.80, 0.78, 0.70), rough=0.55)
    black = mat('paint_black', (0.015, 0.015, 0.015), rough=0.5)
    red = mat('paint_red', (0.42, 0.045, 0.03), rough=0.5)
    cream = mat('poster_paper', (0.52, 0.47, 0.34), rough=0.75)
    SY, SZ = 14.5, EAVE - 0.42
    sb, sf = MB(), MB()
    sb.box((1.50, 0.03, 0.30), (XM, SY, SZ))
    for dz in (-0.16, 0.16):
        sf.box((1.56, 0.045, 0.025), (XM, SY, SZ + dz))
    for dx in (-0.77, 0.77):
        sf.box((0.025, 0.045, 0.345), (XM + dx, SY, SZ))
        sf.cyl(0.008, (XM + dx * 0.8, SY, SZ + 0.17), (XM + dx * 0.8, SY, EAVE - 0.05), seg=6)
    sb.done('station_sign', enamel, C_EL)
    sf.done('station_sign_frame', G['BLACKIRON'], C_EL)
    text('14TH STREET', face((XM, SY - 0.017, SZ - 0.005), '-Y'), 0.15, white, C_EL, fnt='georgiab.ttf', spacing=1.25,
         name='station_sign_text')
    text('14TH STREET', face((XM, SY + 0.017, SZ - 0.005), '+Y'), 0.15, white, C_EL, fnt='georgiab.ttf', spacing=1.25,
         name='station_sign_text_b')
    # газовые фонари под коньком навеса
    for i, ly in enumerate((18.8, 27.4, 36.0)):
        lantern(G, (XM, ly, EAVE + 0.30), 110, C_EL, name=f'gas_lamp{i}')
    # афиша на перилах площадки, лицом к лестнице
    PX, PY, PZ = -0.42, 12.97 - 0.045, ZP + 0.60
    pb, pfm = MB(), MB()
    pb.box((0.86, 0.018, 0.62), (PX, PY, PZ))
    for dz in (-0.325, 0.325):
        pfm.box((0.92, 0.03, 0.035), (PX, PY, PZ + dz))
    for dx in (-0.445, 0.445):
        pfm.box((0.035, 0.03, 0.685), (PX + dx, PY, PZ))
    pb.done('poster_board', cream, C_EL)
    pfm.done('poster_frame', G['SHOPWOOD'], C_EL)
    text('THE WORLD', face((PX, PY - 0.011, PZ + 0.16), '-Y'), 0.125, black, C_EL, fnt='timesbd.ttf', spacing=1.05, name='poster_t1')
    text('ONE CENT', face((PX, PY - 0.011, PZ - 0.005), '-Y'), 0.10, red, C_EL, fnt='impact.ttf', spacing=1.25, name='poster_t2')
    text('ALL THE NEWS  EVERY MORNING', face((PX, PY - 0.011, PZ - 0.15), '-Y'), 0.038, black, C_EL, fnt='georgiab.ttf',
         spacing=1.15, name='poster_t3')
    text('PARK ROW', face((PX, PY - 0.011, PZ - 0.235), '-Y'), 0.045, black, C_EL, fnt='georgiab.ttf', spacing=1.8, name='poster_t4')
    # связка газет у афиши
    nb_, tw = MB(), MB()
    for i in range(7):
        nb_.box((0.30 + rs.uniform(-0.01, 0.01), 0.42 + rs.uniform(-0.01, 0.01), 0.034),
                (-0.55 + rs.uniform(-0.008, 0.008), 12.45 + rs.uniform(-0.008, 0.008), ZP + 0.017 + i * 0.034),
                Euler((0, 0, rs.uniform(-0.05, 0.05))))
    tw.box((0.006, 0.44, 0.245), (-0.55, 12.45, ZP + 0.12))
    tw.box((0.32, 0.006, 0.245), (-0.55, 12.45, ZP + 0.12))
    nb_.done('newspapers', mat('newsprint', (0.17, 0.155, 0.125), rough=0.9), C_EL)
    tw.done('newspaper_twine', mat('twine', (0.30, 0.22, 0.12), rough=0.9), C_EL)
    # багаж у стойки навеса: сундук, ящики, бочонок, бидоны
    crate, strap, lea, can_ = MB(), MB(), MB(), MB()
    for (cx, cy, s, hz, rz) in ((1.72, 14.9, 0.62, 0.50, 0.12), (1.66, 15.62, 0.55, 0.44, -0.2), (1.70, 15.0, 0.46, 0.36, 0.5)):
        z0 = ZP if hz != 0.36 else ZP + 0.50
        crate.box((s, s * 1.15, hz), (cx, cy, z0 + hz / 2), Euler((0, 0, rz)))
        for dz in (0.06, hz - 0.06):
            strap.box((s + 0.03, s * 1.15 + 0.03, 0.07), (cx, cy, z0 + dz), Euler((0, 0, rz)))
    lea.box((0.52, 0.86, 0.46), (2.05, 16.6, ZP + 0.23), Euler((0, 0, 0.3)))            # дорожный сундук
    for dy in (-0.25, 0.25):
        strap.box((0.545, 0.05, 0.475), (2.05 - math.sin(0.3) * dy, 16.6 + math.cos(0.3) * dy, ZP + 0.235), Euler((0, 0, 0.3)))
    for (cx, cy) in ((1.50, 17.6), (1.78, 17.85)):                               # молочные бидоны
        can_.cyl(0.155, (cx, cy, ZP), (cx, cy, ZP + 0.48), seg=18)
        can_.cyl(0.155, (cx, cy, ZP + 0.48), (cx, cy, ZP + 0.60), seg=18, r2=0.085)
        can_.cyl(0.085, (cx, cy, ZP + 0.60), (cx, cy, ZP + 0.70), seg=18)
        can_.cyl(0.10, (cx, cy, ZP + 0.70), (cx, cy, ZP + 0.72), seg=18)
    crate.done('crates', G['JOIST'], C_EL, bevel=0.006)
    strap.done('crate_straps', G['STATION'], C_EL, bevel=0.004)
    lea.done('trunk', mat('trunk_leather', (0.09, 0.045, 0.025), rough=0.5), C_EL, bevel=0.02)
    can_.done('milk_cans', G['STEEL'], C_EL)
    # скамья вдоль ограждения
    bw_, bi_ = MB(), MB()
    BX, BY0, BY1 = X_PL0 + 0.36, 19.4, 21.3
    for i in range(4):
        bw_.box((0.085, BY1 - BY0, 0.025), (BX - 0.16 + i * 0.105, (BY0 + BY1) / 2, ZP + 0.44))
    for i in range(3):
        bw_.box((0.025, BY1 - BY0, 0.085), (BX - 0.235, (BY0 + BY1) / 2, ZP + 0.58 + i * 0.115))
    for by in (BY0 + 0.12, (BY0 + BY1) / 2, BY1 - 0.12):
        bi_.box((0.44, 0.035, 0.035), (BX - 0.02, by, ZP + 0.41))
        bi_.box((0.035, 0.035, 0.42), (BX + 0.18, by, ZP + 0.21))
        bi_.box((0.035, 0.035, 0.90), (BX - 0.22, by, ZP + 0.45))
    bw_.done('bench_wood', G['RAILW'], C_EL, bevel=0.004)
    bi_.done('bench_iron', G['BLACKIRON'], C_EL)
    # обрывки газет на настиле
    pp = MB()
    for (x, y, s, a) in ((2.3, 15.6, 0.24, 1.2), (3.2, 18.2, 0.3, 0.2)):
        R = Matrix.Rotation(a, 4, 'Z')
        pp.quad([Vector((x, y, ZP + 0.004)) + R @ Vector(c) for c in ((-s / 2, -s * 0.7, 0), (s / 2, -s * 0.7, 0.003),
                                                                     (s / 2, s * 0.7, 0), (-s / 2, s * 0.7, 0.004))])
    pp.done('paper_scraps', mat('newsprint', (0.17, 0.155, 0.125), rough=0.9), C_EL)


# ---------------------------------------------------------------- люди
def person(G, glb, name, x, y, z, yaw_deg, height, coll):
    if not os.path.exists(glb):
        print('[dress] no model', glb)
        return None
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=glb)
    new = [o for o in bpy.data.objects if o not in before]
    bpy.context.view_layer.update()
    pts = [o.matrix_world @ Vector(c) for o in new if o.type == 'MESH' for c in o.bound_box]
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    k = height / (hi.z - lo.z)
    root = bpy.data.objects.new(name, None)
    coll.objects.link(root)
    for o in new:
        for c in list(o.users_collection):
            c.objects.unlink(o)
        coll.objects.link(o)
        if o.parent is None:
            o.parent = root
        if o.type == 'MESH':
            for p in o.data.polygons:
                p.use_smooth = True
    yaw = math.radians(yaw_deg)
    root.scale = (k, k, k)
    root.rotation_euler = (0, 0, yaw)
    off = Matrix.Rotation(yaw, 4, 'Z') @ Vector(((lo.x + hi.x) / 2 * k, (lo.y + hi.y) / 2 * k, lo.z * k))
    root.location = Vector((x, y, z)) - off
    root['k'], root['c'] = k, ((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, lo.z)
    print(f'[dress] {name}: height was {hi.z - lo.z:.2f}, tris',
          sum(len(o.data.polygons) for o in new if o.type == 'MESH'))
    return root


def clone(root, name, x, y, z, yaw_deg, coll, scale=1.0):
    """Ещё одна фигура с теми же мешами (экземпляр): для людей вдали."""
    if root is None:
        return None
    r2 = bpy.data.objects.new(name, None)
    coll.objects.link(r2)
    mp = {root: r2}
    todo = list(root.children)
    while todo:
        o = todo.pop(0)
        c = o.copy()
        coll.objects.link(c)
        c.parent = mp[o.parent]
        c.matrix_parent_inverse = o.matrix_parent_inverse.copy()
        mp[o] = c
        todo.extend(o.children)
    k = root['k'] * scale
    cx, cy, lz = root['c']
    yaw = math.radians(yaw_deg)
    r2.scale = (k, k, k)
    r2.rotation_euler = (0, 0, yaw)
    r2.location = Vector((x, y, z)) - Matrix.Rotation(yaw, 4, 'Z') @ Vector((cx * k, cy * k, lz * k))
    return r2
