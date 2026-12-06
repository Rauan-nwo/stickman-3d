"""10_body: outer shell and controls of the 2-slot toaster. Root space, numbers from parts.json 10_body (v2).

Hollow open-bottom shell tube x +-0.140 (wall 0.0012, top radius 0.025) with two slots + chrome lips, black glossy
cup-shaped end caps x +-(0.140..0.150), black base plinth z 0.006..0.018 with a tray pocket, crumb tray with notched
lip, 4 rubber feet, cord from rear-left. +X cap: lever slot + knob, knurled dial with pointer, 3 buttons with LED
rings, printed numerals/labels (tex/10_cap.png from tools/tex_10.py).

Finish: brushed stainless, or glossy enamel via env var BODY_COLOR (hex, e.g. #c8202a, #efe6d2).
ctx.shared: 'lever_slider' (knob object, location.z = knob centre, 0.120 up .. 0.045 down),
'shell_objects' (every exterior object, each tagged ob['shell']=True), plus extras 'lever'(v) (0 up..1 down),
'crumb_tray'(v) (0 in..1 out 0.10 m), 'dial'(v) (0 -> 1 .. 1 -> 6), 'leds'(v) (LED ring glow 0..1).
"""
import math
import os

import bpy
from mathutils import Matrix

SX, SY, Z0, ZT = 0.140, 0.085, 0.018, 0.190
RT, WALL = 0.025, 0.0012
CAP_O, CAP_X, CAP_T = 0.0015, 0.150, 0.003
SLOT_X, SLOT_HY, SLOT_Y, LIP = 0.065, 0.018, 0.032, 0.004
DIAL = (0.030, 0.090)
LEVER_Y, LEVER_UP, LEVER_DN = -0.020, 0.120, 0.045


# ---------- 2D helpers ----------
def arc(cx, cy, r, a0, a1, n):
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / n)))
            for i in range(n + 1)]


def rrect(hx, hy, r, cx=0.0, cy=0.0, seg=8):
    r = max(min(r, hx, hy), 1e-5)
    pts = []
    for sx, sy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        pts += arc(cx + sx * (hx - r), cy + sy * (hy - r), r, a0, a0 + 90, seg)
    return pts


def end_profile(off, seg=10):
    """Closed y-z outline of the end cap (shell outline + CAP_O), inset by off. Top radius RT, bottom 0.004."""
    hy = SY + CAP_O - off
    zt, zb = ZT + CAP_O - off, Z0 + off * 0.5
    rt, rb = max(RT + CAP_O - off, 0.002), max(0.004 - off * 0.5, 0.001)
    pts = []
    pts += arc(hy - rt, zt - rt, rt, 0, 90, seg)
    pts += arc(-hy + rt, zt - rt, rt, 90, 180, seg)
    pts += arc(-hy + rb, zb + rb, rb, 180, 270, 3)
    pts += arc(hy - rb, zb + rb, rb, 270, 360, 3)
    return pts


def shell_path(off, seg=14):
    """Open n-shaped y-z path of the shell wall, front bottom -> over the top -> back bottom."""
    hy, zt, r = SY - off, ZT - off, RT - off
    pts = [(-hy, Z0)]
    pts += arc(-hy + r, zt - r, r, 180, 90, seg)
    pts += arc(hy - r, zt - r, r, 90, 0, seg)
    pts.append((hy, Z0))
    return pts


# ---------- mesh helpers ----------
def loft(kit, name, loops, col, mat, cap0=True, cap1=True):
    """loops: [[(x,y,z),...], ...] same count, closed rings."""
    n = len(loops[0])
    verts, faces = [], []
    for L in loops:
        verts += L
    for k in range(len(loops) - 1):
        a, b = k * n, (k + 1) * n
        for i in range(n):
            j = (i + 1) % n
            faces.append((a + i, a + j, b + j, b + i))
    if cap0:
        faces.append(tuple(reversed(range(n))))
    if cap1:
        t = (len(loops) - 1) * n
        faces.append(tuple(range(t, t + n)))
    return kit.mesh(name, verts, faces, col, mat, smooth=True)


def apply_bool(ob, cutter, op="DIFFERENCE"):
    md = ob.modifiers.new("b", "BOOLEAN")
    md.operation, md.object, md.solver = op, cutter, "EXACT"
    dg = bpy.context.evaluated_depsgraph_get()
    dg.update()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    old = ob.data
    ob.modifiers.remove(md)
    ob.data = me
    bpy.data.meshes.remove(old)
    bpy.data.objects.remove(cutter)


def prism_x(kit, name, pts_yz, x0, x1, col, mat=None):
    v = [(x0, y, z) for y, z in pts_yz] + [(x1, y, z) for y, z in pts_yz]
    n = len(pts_yz)
    f = [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    f += [tuple(reversed(range(n))), tuple(range(n, 2 * n))]
    return kit.mesh(name, v, f, col, mat)


def prism_z(kit, name, pts_xy, z0, z1, col, mat=None):
    v = [(x, y, z0) for x, y in pts_xy] + [(x, y, z1) for x, y in pts_xy]
    n = len(pts_xy)
    f = [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    f += [tuple(reversed(range(n))), tuple(range(n, 2 * n))]
    return kit.mesh(name, v, f, col, mat)


def disc_x(kit, name, profile, col, mat, seg=48, radial=None):
    """Lathe about the X axis at the origin. profile [(x, r)]; radial(i) multiplies r per segment (knurl)."""
    rings = []
    profile = [(x, r) for x, r in profile if r > 1e-6]
    for x, r in profile:
        rings.append([(x, r * (radial(i) if radial else 1.0) * math.cos(2 * math.pi * i / seg),
                       r * (radial(i) if radial else 1.0) * math.sin(2 * math.pi * i / seg)) for i in range(seg)])
    ob = loft(kit, name, rings, col, mat, cap0=True, cap1=True)
    return ob


# ---------- materials ----------
def principled(kit, name, hexc, rough=0.3, metal=0.0, coat=0.0, emit=None, es=0.0):
    m = bpy.data.materials.new(name)
    tree, b, out = kit._bsdf(m)
    b.inputs["Base Color"].default_value = kit.srgb(hexc)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Coat Roughness"].default_value = 0.08
    if emit:
        b.inputs["Emission Color"].default_value = kit.srgb(emit)
        b.inputs["Emission Strength"].default_value = es
    return m, tree, b


def body_material(kit):
    col = os.environ.get("BODY_COLOR")
    if col:
        m, t, b = principled(kit, "10_enamel", col, rough=0.22, coat=1.0)
        return m
    m, t, b = principled(kit, "10_stainless", "#e2e5e8", rough=0.26, metal=1.0)
    N = t.nodes
    try:
        b.inputs["Anisotropic"].default_value = 0.65
        cx = N.new("ShaderNodeCombineXYZ")
        cx.inputs[0].default_value = 1.0
        vt = N.new("ShaderNodeVectorTransform")
        vt.vector_type, vt.convert_from, vt.convert_to = "VECTOR", "OBJECT", "WORLD"
        t.links.new(cx.outputs[0], vt.inputs[0])
        t.links.new(vt.outputs[0], b.inputs["Tangent"])
    except Exception as e:
        print("[10_body] anisotropy skipped:", e)
    # fine brushed streaks: noise stretched along X into roughness
    tc = N.new("ShaderNodeTexCoord")
    mp = N.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (2.0, 400.0, 400.0)
    nz = N.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 3.0
    nz.inputs["Detail"].default_value = 4.0
    mr = N.new("ShaderNodeMapRange")
    mr.inputs["To Min"].default_value = 0.30
    mr.inputs["To Max"].default_value = 0.40
    t.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    t.links.new(mp.outputs["Vector"], nz.inputs["Vector"])
    t.links.new(nz.outputs["Fac"], mr.inputs["Value"])
    t.links.new(mr.outputs["Result"], b.inputs["Roughness"])
    return m


def cap_material(kit, printed):
    m, t, b = principled(kit, "10_cap_black" + ("_print" if printed else ""), "#0c0d0f", rough=0.18, coat=0.8)
    if not printed:
        return m
    N = t.nodes
    tc = N.new("ShaderNodeTexCoord")
    sep = N.new("ShaderNodeSeparateXYZ")
    t.links.new(tc.outputs["Object"], sep.inputs[0])
    sepn = N.new("ShaderNodeSeparateXYZ")
    t.links.new(tc.outputs["Normal"], sepn.inputs[0])

    def op(o, a, c):
        n = N.new("ShaderNodeMath")
        n.operation = o
        for k, v in enumerate((a, c)):
            if isinstance(v, (int, float)):
                n.inputs[k].default_value = v
            else:
                t.links.new(v, n.inputs[k])
        return n.outputs[0]
    u = op("DIVIDE", op("ADD", sep.outputs[1], 0.0865), 0.173)
    v = op("DIVIDE", op("SUBTRACT", sep.outputs[2], 0.018), 0.1735)
    comb = N.new("ShaderNodeCombineXYZ")
    t.links.new(u, comb.inputs[0])
    t.links.new(v, comb.inputs[1])
    ti = N.new("ShaderNodeTexImage")
    ti.image = bpy.data.images.load(os.path.join(os.path.dirname(kit.__file__), "tex", "10_cap.png"), check_existing=True)
    ti.extension, ti.interpolation = "CLIP", "Cubic"
    t.links.new(comb.outputs[0], ti.inputs[0])
    face = op("GREATER_THAN", sepn.outputs[0], 0.8)
    mask = op("MULTIPLY", ti.outputs["Alpha"], face)
    mix = N.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    t.links.new(mask, mix.inputs["Factor"])
    mix.inputs["A"].default_value = kit.srgb("#0c0d0f")
    mix.inputs["B"].default_value = kit.srgb("#f4f4f2")
    t.links.new(mix.outputs["Result"], b.inputs["Base Color"])
    t.links.new(op("ADD", op("MULTIPLY", mask, 0.3), 0.18), b.inputs["Roughness"])
    return m


# ---------- build ----------
def build(ctx):
    kit = ctx.kit
    c = ctx.col()
    M_body = body_material(kit)
    M_cap = cap_material(kit, False)
    M_capp = cap_material(kit, True)
    M_chrome, _, _ = principled(kit, "10_chrome", "#e8eaec", rough=0.05, metal=1.0)
    M_plin, _, _ = principled(kit, "10_plinth", "#121315", rough=0.35, coat=0.3)
    M_rub, _, _ = principled(kit, "10_rubber", "#141414", rough=0.75)
    M_btn, _, _ = principled(kit, "10_button", "#33363a", rough=0.3, coat=0.6)
    M_white, _, _ = principled(kit, "10_white", "#f4f4f2", rough=0.3)
    M_led, _, led_b = principled(kit, "10_led", "#cfeaff", rough=0.2, emit="#7cc8ff", es=0.0)
    M_tray, _, _ = principled(kit, "10_tray", "#c8cbce", rough=0.3, metal=1.0)
    M_dark, _, _ = principled(kit, "10_slot_dark", "#050505", rough=0.6)
    objs = []

    # --- shell tube with slots ---
    outer, inner = shell_path(0.0), shell_path(WALL)
    prof = outer + list(reversed(inner))           # thin closed n-section
    shell = prism_x(kit, "10_shell", [(y, z) for y, z in prof], -SX, SX, c, M_body)
    for p in shell.data.polygons:
        p.use_smooth = True
    for s in (-1, 1):
        cut = prism_z(kit, "cut", rrect(SLOT_X, SLOT_HY, 0.006, 0.0, s * SLOT_Y), ZT - 0.03, ZT + 0.02, c)
        apply_bool(shell, cut)
    try:
        shell.data.set_sharp_from_angle(angle=math.radians(35))
    except Exception:
        pass
    objs.append(shell)

    # --- chrome slot lips (outside the 0.036 opening) ---
    for s, nm in ((-1, "front"), (1, "back")):
        cy = s * SLOT_Y
        L = []
        for z, ex, rr in ((ZT - 0.0004, LIP, 0.010), (ZT + 0.0012, LIP - 0.0006, 0.0095), (ZT + 0.0022, LIP - 0.0018, 0.0085),
                          (ZT + 0.0022, 0.0010, 0.0068), (ZT + 0.0012, 0.0, 0.006), (ZT - 0.006, 0.0, 0.006),
                          (ZT - 0.0062, -0.0003, 0.0058)):
            L.append([(x, y, z) for x, y in rrect(SLOT_X + ex, SLOT_HY + ex, rr, 0.0, cy)])
        objs.append(loft(kit, f"10_slot_lip_{nm}", L, c, M_chrome, cap0=False, cap1=False))

    # --- end caps (cups) ---
    pill = 0.007
    for sx in (1, -1):
        loops = []
        def ring_at(x, off):
            return [(sx * x, y, z) for y, z in end_profile(off)]
        loops.append(ring_at(CAP_X - CAP_T, 0.0025))     # inner floor
        loops.append(ring_at(SX - 0.0005, 0.0025))       # inner rim
        loops.append(ring_at(SX - 0.0005, 0.0))          # outer rim
        for i in range(7):
            t = math.radians(90 * i / 6)
            loops.append(ring_at(CAP_X - pill + pill * math.sin(t), pill * (1 - math.cos(t))))
        cap = loft(kit, "10_cap_" + ("right" if sx > 0 else "left"), loops, c, M_capp if sx > 0 else M_cap)
        if sx > 0:
            sl = []
            sl += arc(LEVER_Y, LEVER_DN - 0.002, 0.004, 180, 360, 6)
            sl += arc(LEVER_Y, LEVER_UP + 0.002, 0.004, 0, 180, 6)
            cut = prism_x(kit, "cut", sl, 0.135, 0.16, c)
            apply_bool(cap, cut)
            cap.data.materials.append(M_dark)
        objs.append(cap)
    # dark liner behind the lever slot so it reads as a slot, not a see-through
    liner = kit.box("10_lever_slot_liner", (0.0015, 0.016, 0.092), c, M_dark, (CAP_X - CAP_T - 0.0012, LEVER_Y, (LEVER_UP + LEVER_DN) / 2))
    objs.append(liner)

    # --- base plinth with tray pocket ---
    L = []
    for z, off in ((0.006, 0.0015), (0.0064, 0.0004), (0.007, 0.0), (0.0172, 0.0), (0.018, 0.0008)):
        L.append([(x, y, z) for x, y in rrect(0.146 - off, 0.081 - off, 0.008, 0.0, 0.0)])
    plinth = loft(kit, "10_base_plinth", L, c, M_plin)
    cut = kit.box("cut", (0.243, 0.1665, 0.0094), c, None, (0.0, (-0.095 + 0.0715) / 2, 0.0121))
    apply_bool(plinth, cut)
    objs.append(plinth)

    # --- crumb tray (one object, slides along -Y) ---
    parts = []
    parts.append(kit.box("t_floor", (0.240, 0.153, 0.0008), c, M_tray, (0.0, (-0.083 + 0.070) / 2, 0.0084)))
    for sx in (-1, 1):
        parts.append(kit.box("t_side", (0.0008, 0.153, 0.004), c, M_tray, (sx * 0.1196, (-0.083 + 0.070) / 2, 0.010)))
    parts.append(kit.box("t_back", (0.240, 0.0008, 0.004), c, M_tray, (0.0, 0.0696, 0.010)))
    lip = loft(kit, "t_lip", [[(x, y, z) for x, z in rrect(0.121, 0.0047, 0.0015, 0.0, 0.0121)] for y in (-0.0835, -0.0870)], c, M_tray)
    for p in lip.data.polygons:
        p.use_smooth = False
    notch = kit.cyl("cut", 0.0065, 0.02, c, None, seg=32, axis="Y")
    notch.location = (0.0, -0.095, 0.0168)
    apply_bool(lip, notch)
    kit.bevel(lip, 0.0006, 2)
    parts.append(lip)
    tray = kit.join(parts, "10_crumb_tray")
    objs.append(tray)

    # --- feet ---
    for fx in (-1, 1):
        for fy in (-1, 1):
            f = kit.cyl(f"10_foot", 0.008, 0.006, c, M_rub, seg=32)
            f.location = (fx * 0.120, fy * 0.065, 0.0)
            kit.bevel(f, 0.0012, 2)
            objs.append(f)

    # --- cord + strain relief ---
    relief = disc_x(kit, "10_cord_relief", [(0.0, 0.0), (0.0, 0.0058), (0.006, 0.0050), (0.016, 0.0040), (0.016, 0.0)], c, M_rub, seg=24)
    relief.rotation_euler = (0.0, 0.0, math.pi / 2)
    relief.location = (-0.130, SY - 0.001, 0.0235)
    objs.append(relief)
    pts = [(-0.130, SY + 0.012, 0.0235), (-0.131, SY + 0.024, 0.020), (-0.134, 0.122, 0.009), (-0.140, 0.140, 0.0035),
           (-0.160, 0.185, 0.0037), (-0.205, 0.240, 0.0037), (-0.275, 0.280, 0.0037), (-0.350, 0.300, 0.0037),
           (-0.430, 0.335, 0.0037), (-0.480, 0.390, 0.0037)]
    objs.append(kit.pipe("10_cord", pts, 0.0035, c, M_rub, seg=12))

    # --- lever: stem + paddle knob, one object, origin at knob centre ---
    stem = kit.box("l_stem", (0.026, 0.006, 0.008), c, M_cap, (0.1405 - 0.004, 0.0, 0.0))
    knob_pts = []
    L = []
    for x, off in ((0.1515, 0.0018), (0.1525, 0.0004), (0.1535, 0.0), (0.1690, 0.0), (0.1710, 0.0010), (0.1720, 0.0030)):
        L.append([(x, y, z) for y, z in rrect(0.020 - off, 0.007 - off, 0.0055 - off * 0.6)])
    knob = loft(kit, "l_knob", L, c, M_cap)
    lever = kit.join([stem, knob], "10_lever_knob")
    lever.location = (0.0, LEVER_Y, LEVER_UP)
    objs.append(lever)

    def lever_set(v):
        lever.location.z = LEVER_UP + (LEVER_DN - LEVER_UP) * max(0.0, min(1.0, v))

    # --- dial: knurled knob + pointer, rotates about X ---
    dial = disc_x(kit, "d_knob", [(0.0, 0.0), (0.0, 0.0155), (0.0015, 0.016), (0.0085, 0.016), (0.0095, 0.0150),
                                  (0.0100, 0.0135), (0.0100, 0.0)], c, M_cap, seg=72,
                  radial=lambda i: 1.0 if i % 2 == 0 else 0.955)
    for p in dial.data.polygons:
        p.use_smooth = True
    cap_disc = disc_x(kit, "d_face", [(0.0098, 0.0), (0.0098, 0.0128), (0.0102, 0.0128), (0.0102, 0.0)], c, M_chrome, seg=48)
    ptr = kit.box("d_ptr", (0.0006, 0.0012, 0.008), c, M_white, (0.0137, 0.0, 0.0062))
    grip = kit.box("d_grip", (0.004, 0.0035, 0.022), c, M_cap, (0.0115, 0.0, 0.0))
    kit.bevel(grip, 0.0012, 3)
    dialo = kit.join([dial, cap_disc, ptr, grip], "10_dial")
    dialo.location = (CAP_X, DIAL[0], DIAL[1])
    objs.append(dialo)
    A0, A1 = math.radians(225.0 - 90.0), math.radians(225.0 - 54.0 * 5 - 90.0)

    def dial_set(v):
        # pointer drawn along +Z (90 deg); numeral k at 225 - 54k deg in the (y, z) plane
        a = A0 + (A1 - A0) * max(0.0, min(1.0, v))
        dialo.rotation_euler = (a, 0.0, 0.0)
    dial_set(0.4)

    # --- buttons + LED rings ---
    leds = []
    for i, by in enumerate((0.012, 0.032, 0.052)):
        b = disc_x(kit, f"10_button_{i}", [(0.0, 0.0), (0.0, 0.0052), (0.0022, 0.0052), (0.0034, 0.0046), (0.0040, 0.0030),
                                          (0.0042, 0.0)], c, M_btn, seg=40)
        b.location = (CAP_X, by, 0.055)
        objs.append(b)
        r = disc_x(kit, f"10_led_ring_{i}", [(0.0, 0.0056), (0.0, 0.0068), (0.0006, 0.0066), (0.0006, 0.0058)], c, M_led, seg=40)
        r.location = (CAP_X, by, 0.055)
        objs.append(r)
        leds.append(r)

    def leds_set(v):
        led_b.inputs["Emission Strength"].default_value = 6.0 * max(0.0, min(1.0, v))

    def tray_set(v):
        tray.location.y = -0.10 * max(0.0, min(1.0, v))

    for ob in objs:
        ob["shell"] = True
    kit.adopt(objs)
    ctx.shared["lever_slider"] = lever
    ctx.shared["shell_objects"] = objs
    ctx.shared["lever"] = lever_set
    ctx.shared["dial"] = dial_set
    ctx.shared["leds"] = leds_set
    ctx.shared["crumb_tray"] = tray_set
    print(f"[report] 10_body counts: slots 2 lips 2 end_caps 2 lever 1 dial 1 (numerals 6 printed) buttons 3 led_rings 3 "
          f"tray 1 feet 4 cord 1 shell_objects {len(objs)} finish {'enamel ' + os.environ['BODY_COLOR'] if os.environ.get('BODY_COLOR') else 'stainless'}")
    kit.report(ctx.part)
