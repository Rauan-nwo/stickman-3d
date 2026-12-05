"""30_cover: top cover. Hollow pillow-edged shell with real recessed seam, vent slots, side slots, front step,
chrome-ring logo with glass tiles and an orange core, glowing status icons (decal tex/30_front.png, object coords).
All numbers from parts.json 30_cover (v2). Every piece gets ctx.shared['cut_diff']."""
import math
import os
import bpy
import bmesh

Z0, Z1 = 0.0215, 0.056
HX, HY, RC = 0.15, 0.11, 0.012
RTOP, RBOT, WALL = 0.008, 0.002, 0.0025


def rrect(hx, hy, r, cx=0.0, cy=0.0, seg=12):
    pts = []
    for (sx, sy, a0) in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        ox, oy = cx + sx * (hx - r), cy + sy * (hy - r)
        for i in range(seg + 1):
            a = math.radians(a0 + 90 * i / seg)
            pts.append((ox + r * math.cos(a), oy + r * math.sin(a)))
    return pts


def loft(kit, name, loops, col, mat, cap_bottom=True, cap_top=True):
    """loops: list of (z, [(x,y)...]) bottom to top, same point count."""
    n = len(loops[0][1])
    verts, faces = [], []
    for z, pts in loops:
        verts += [(x, y, z) for x, y in pts]
    for k in range(len(loops) - 1):
        a, b = k * n, (k + 1) * n
        for i in range(n):
            j = (i + 1) % n
            faces.append((a + i, a + j, b + j, b + i))
    if cap_bottom:
        faces.append(tuple(reversed(range(n))))
    if cap_top:
        t = (len(loops) - 1) * n
        faces.append(tuple(range(t, t + n)))
    return kit.mesh(name, verts, faces, col, mat, smooth=True)


def pillow_loops(d, z0, z1, rtop, rbot, seg_top=10, seg_bot=3):
    loops = []
    for i in range(seg_bot + 1):
        t = math.radians(90 * i / seg_bot)
        off = rbot * (1 - math.sin(t))
        loops.append((z0 + rbot * (1 - math.cos(t)), off))
    for i in range(seg_top + 1):
        t = math.radians(90 * i / seg_top)
        off = rtop * (1 - math.cos(t))
        loops.append((z1 - rtop + rtop * math.sin(t), off))
    out = []
    for z, off in loops:
        o = d + off
        out.append((z, rrect(HX - o, HY - o, max(RC - o, 0.0008))))
    return out


def stadium_xy(cx, cy, lx, ly, seg=6):
    """Slot outline, long along x (lx) or y; rounded ends."""
    r = min(lx, ly) / 2
    pts = []
    if lx >= ly:
        for c, a0 in ((cx + lx / 2 - r, -90), (cx - lx / 2 + r, 90)):
            for i in range(seg + 1):
                a = math.radians(a0 + 180 * i / seg)
                pts.append((c + r * math.cos(a), cy + r * math.sin(a)))
    else:
        for c, a0 in ((cy + ly / 2 - r, 0), (cy - ly / 2 + r, 180)):
            for i in range(seg + 1):
                a = math.radians(a0 + 180 * i / seg)
                pts.append((cx + r * math.cos(a), c + r * math.sin(a)))
    return pts


def prism_verts(pts, z0, z1, base, verts, faces):
    n = len(pts)
    verts += [(x, y, z0) for x, y in pts] + [(x, y, z1) for x, y in pts]
    for i in range(n):
        j = (i + 1) % n
        faces.append((base + i, base + j, base + n + j, base + n + i))
    faces.append(tuple(base + i for i in reversed(range(n))))
    faces.append(tuple(base + n + i for i in range(n)))
    return base + 2 * n


def mat_plastic(kit, name, hexc, rough=0.42, coat=0.15):
    m = bpy.data.materials.new(name)
    tree, b, out = kit._bsdf(m)
    b.inputs["Base Color"].default_value = kit.srgb(hexc)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Coat Roughness"].default_value = 0.25
    return m, tree, b


def shell_material(kit):
    m, nt, b = mat_plastic(kit, "30_cover_plastic", "#bdb8ad")
    N = nt.nodes
    tc = N.new("ShaderNodeTexCoord")
    sep = N.new("ShaderNodeSeparateXYZ"); nt.links.new(tc.outputs["Object"], sep.inputs[0])
    sepn = N.new("ShaderNodeSeparateXYZ"); nt.links.new(tc.outputs["Normal"], sepn.inputs[0])

    def m_(op, a, bv):
        n = N.new("ShaderNodeMath"); n.operation = op
        for k, v in enumerate((a, bv)):
            if isinstance(v, (int, float)):
                n.inputs[k].default_value = v
            else:
                nt.links.new(v, n.inputs[k])
        return n.outputs[0]
    u = m_("DIVIDE", m_("ADD", sep.outputs[0], 0.06), 0.16)
    v = m_("DIVIDE", m_("SUBTRACT", sep.outputs[2], 0.040), 0.009)
    comb = N.new("ShaderNodeCombineXYZ")
    nt.links.new(u, comb.inputs[0]); nt.links.new(v, comb.inputs[1])
    ti = N.new("ShaderNodeTexImage")
    ti.image = bpy.data.images.load(os.path.join(os.path.dirname(kit.__file__), "tex", "30_front.png"), check_existing=True)
    ti.image.colorspace_settings.name = "Non-Color"
    ti.extension = "CLIP"; ti.interpolation = "Cubic"
    nt.links.new(comb.outputs[0], ti.inputs[0])
    front = m_("LESS_THAN", sepn.outputs[1], -0.8)            # outward front faces only
    mask = m_("MULTIPLY", ti.outputs["Color"], front)
    mix = N.new("ShaderNodeMix"); mix.data_type = "RGBA"
    nt.links.new(mask, mix.inputs["Factor"])
    mix.inputs["A"].default_value = kit.srgb("#bdb8ad"); mix.inputs["B"].default_value = kit.srgb("#bfe6ff")
    nt.links.new(mix.outputs["Result"], b.inputs["Base Color"])
    b.inputs["Emission Color"].default_value = kit.srgb("#7cc8ff")
    nt.links.new(m_("MULTIPLY", mask, 3.0), b.inputs["Emission Strength"])
    return m


def simple(kit, name, hexc, rough=0.5, metal=0.0, coat=0.0, trans=0.0, emit=None, es=0.0, ior=1.45):
    m = bpy.data.materials.new(name)
    tree, b, out = kit._bsdf(m)
    b.inputs["Base Color"].default_value = kit.srgb(hexc)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Transmission Weight"].default_value = trans
    b.inputs["IOR"].default_value = ior
    if emit:
        b.inputs["Emission Color"].default_value = kit.srgb(emit)
        b.inputs["Emission Strength"].default_value = es
    return m


def apply_bool(ob, cutter, op="DIFFERENCE"):
    md = ob.modifiers.new("b_" + cutter.name, "BOOLEAN")
    md.operation, md.object, md.solver = op, cutter, "EXACT"
    try:
        md.material_mode = "TRANSFER"
    except Exception:
        pass
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    old = ob.data
    ob.modifiers.remove(md)
    ob.data = me
    bpy.data.meshes.remove(old)
    bpy.data.objects.remove(cutter)


def build(ctx):
    kit = ctx.kit
    c = ctx.col()
    cut = ctx.shared.get("cut_diff") or (lambda ob: None)

    plastic = shell_material(kit)
    lower = simple(kit, "30_cover_lower", "#b2ada3", rough=0.45, coat=0.12)
    slot_dark = simple(kit, "30_slot_dark", "#0c0c0d", rough=0.7)
    seam_m = simple(kit, "30_seam", "#5a5750", rough=0.6)
    chrome = simple(kit, "30_chrome", "#e8e8ea", rough=0.08, metal=1.0)
    navy = simple(kit, "30_navy", "#141c2e", rough=0.35, coat=1.0)
    _t, _b, _o = kit._bsdf(navy); _b.inputs["Coat Roughness"].default_value = 0.12; _b.inputs["Specular IOR Level"].default_value = 0.2; _b.inputs["Coat IOR"].default_value = 1.2
    glass = simple(kit, "30_glass", "#1f4a50", rough=0.05, trans=0.15, emit="#2a6a70", es=0.15)
    edge = simple(kit, "30_tile_edge", "#9ff4ff", rough=0.2, emit="#7ff0ff", es=3.0)
    core = simple(kit, "30_core", "#e8401c", rough=0.3, emit="#e8401c", es=0.8)
    line = simple(kit, "30_line", "#9fe8e0", rough=0.3, emit="#9fe8e0", es=2.0)

    # ---- shell: outer pillow solid minus inner offset solid (open bottom, wall 0.0025)
    shell = loft(kit, "30_shell", pillow_loops(0.0, Z0, Z1, RTOP, RBOT), c, plastic)
    shell.data.materials.append(lower); shell.data.materials.append(slot_dark); shell.data.materials.append(seam_m)
    inner_loops = [(Z0 - 0.005, rrect(HX - WALL, HY - WALL, RC - WALL))] + [
        (z, pts) for z, pts in pillow_loops(WALL, Z0 + 0.001, Z1 - WALL, RTOP - WALL, 0.0, seg_bot=1)[1:]]
    inner = loft(kit, "30_inner", inner_loops, c, plastic)

    # front step-in 0.0015 below z 0.040 (lower band), rounded into the corners
    st_v, st_f = [], []
    sx = HX - RC  # straight front span; corners blend through a cut that follows the corner arc offset inward
    band = []
    for i in range(13):
        a = math.radians(180 + 90 * i / 12)
        band.append((-sx + (RC - 0.0015) * math.cos(a), -HY + RC + (RC - 0.0015) * math.sin(a)))
    for i in range(13):
        a = math.radians(270 + 90 * i / 12)
        band.append((sx + (RC - 0.0015) * math.cos(a), -HY + RC + (RC - 0.0015) * math.sin(a)))
    # band runs left corner -> right corner; then go out round the front and back to the start
    poly = band + [(HX + 0.01, -HY + RC), (HX + 0.01, -HY - 0.01), (-HX - 0.01, -HY - 0.01), (-HX - 0.01, -HY + RC)]
    prism_verts(poly, Z0 - 0.002, 0.040, 0, st_v, st_f)
    step = kit.mesh("30_step_cut", st_v, st_f, c, lower)

    # ---- top recess cutters (one object): grid, long slots, logo recess; seam separate (own material)
    sv, sf, base = [], [], 0
    for i in range(9):
        for j in range(7):
            base = prism_verts(stadium_xy(0.019 + 0.0135 * i, 0.032 + 0.007 * j, 0.010, 0.004), Z1 - 0.0015, Z1 + 0.003, base, sv, sf)
    for k in range(5):
        base = prism_verts(stadium_xy(-0.118 + 0.018 * k, 0.0955, 0.014, 0.0035), Z1 - 0.0015, Z1 + 0.003, base, sv, sf)
    slots = kit.mesh("30_slot_cut", sv, sf, c, slot_dark)
    # side slots: right wall, 0.002 (y) x 0.008 (z), pitch 0.006 in y, centred y 0, z 0.044
    yv, yf, base = [], [], 0
    for k in range(12):
        y = (k - 5.5) * 0.006
        pts = stadium_xy(y, 0.044, 0.002, 0.008)  # (y,z) outline
        n = len(pts)
        for xx in (HX - 0.0015, HX + 0.004):
            yv += [(xx, py, pz) for py, pz in pts]
        for i in range(n):
            j = (i + 1) % n
            yf.append((base + i, base + j, base + n + j, base + n + i))
        yf.append(tuple(base + i for i in reversed(range(n)))); yf.append(tuple(base + n + i for i in range(n)))
        base += 2 * n
    sides = kit.mesh("30_side_cut", yv, yf, c, slot_dark)
    # seam groove: 0.0012 wide ring, 0.0006 deep; centre line inset 0.011 L/R/front, 0.030 back, r 0.006
    cx0, cx1, cy0, cy1 = -HX + 0.011, HX - 0.011, -HY + 0.011, HY - 0.030
    hx, hy, cxm, cym = (cx1 - cx0) / 2, (cy1 - cy0) / 2, (cx0 + cx1) / 2, (cy0 + cy1) / 2
    o = rrect(hx + 0.0006, hy + 0.0006, 0.0066, cxm, cym, 8)
    ii = rrect(hx - 0.0006, hy - 0.0006, 0.0054, cxm, cym, 8)
    n = len(o); gv, gf = [], []
    for z in (Z1 - 0.0006, Z1 + 0.003):
        gv += [(x, y, z) for x, y in o] + [(x, y, z) for x, y in ii]
    for i in range(n):
        j = (i + 1) % n
        B, T = 0, 2 * n
        gf += [(B + i, B + j, T + j, T + i), (B + n + j, B + n + i, T + n + i, T + n + j),
               (B + j, B + i, B + n + i, B + n + j), (T + i, T + j, T + n + j, T + n + i)]
    seam = kit.mesh("30_seam_cut", gv, gf, c, seam_m)
    LX, LY = -0.082, -0.035
    rec = kit.cyl("30_logo_rec", 0.0428, 0.004, c, seam_m, seg=96)
    rec.location = (LX, LY, Z1 - 0.0008)

    for cutter in (inner, step, slots, sides, seam, rec):
        apply_bool(shell, cutter)
    me = shell.data
    for p in me.polygons:
        p.use_smooth = True
    try:
        me.set_sharp_from_angle(angle=math.radians(40))
    except Exception:
        pass
    # recess floors of the logo recess come out seam-coloured: put them back to plastic/navy-dark is fine;
    # logo recess floor sits under the disc. Recolour non-slot faces from the logo cutter to plastic.
    mi = {m.name: i for i, m in enumerate(me.materials)}
    for p in me.polygons:
        if me.materials[p.material_index] == seam_m:
            cx, cy = p.center.x - LX, p.center.y - LY
            if cx * cx + cy * cy < 0.045 ** 2:
                p.material_index = mi["30_cover_plastic"]

    # ---- logo
    zr = Z1 - 0.0008
    tv, tfc = [], []
    SEG, SS = 128, 16
    for i in range(SEG):
        a = 2 * math.pi * i / SEG
        for k in range(SS):
            b = 2 * math.pi * k / SS
            rr = 0.040 + 0.0025 * math.cos(b)
            tv.append((LX + rr * math.cos(a), LY + rr * math.sin(a), 0.0565 + 0.0025 * math.sin(b)))
    for i in range(SEG):
        for k in range(SS):
            i2, k2 = (i + 1) % SEG, (k + 1) % SS
            tfc.append((i * SS + k, i2 * SS + k, i2 * SS + k2, i * SS + k2))
    ring = kit.mesh("30_logo_ring", tv, tfc, c, chrome, smooth=True)
    for p in ring.data.polygons:
        p.use_smooth = True
    disc = kit.cyl("30_logo_disc", 0.039, 0.0568 - zr, c, navy, seg=96)
    disc.location = (LX, LY, zr)
    kit.bevel(disc, 0.0003, 2)
    tiles, edges = [], []
    for k in range(6):
        a = math.radians(90 + 60 * k)
        t = kit.box("30_tile_%d" % k, (0.008, 0.012, 0.001), c, glass, loc=(0, 0, 0))
        t.location = (LX + 0.022 * math.cos(a), LY + 0.022 * math.sin(a), 0.0568 + 0.0005)
        t.rotation_euler = (0, 0, a)
        kit.bevel(t, 0.0002, 1)
        e = kit.box("30_tile_edge_%d" % k, (0.008, 0.012, 0.001), c, edge)
        e.location, e.rotation_euler = t.location.copy(), t.rotation_euler.copy()
        w = e.modifiers.new("wire", "WIREFRAME"); w.thickness = 0.0004; w.use_even_offset = True
        tiles.append(t); edges.append(e)
    tiles = kit.join(tiles, "30_logo_tiles")
    edges = kit.join(edges, "30_logo_tile_edges")
    cube = kit.box("30_logo_core", (0.009, 0.009, 0.0035), c, core)
    cube.location = (LX, LY, 0.0568 + 0.00175)
    cube.rotation_euler = (0, 0, math.radians(30))
    kit.bevel(cube, 0.0003, 2)
    ls = []
    for k in range(6):
        a = math.radians(90 + 60 * k)
        L = kit.box("30_line_%d" % k, (0.0115, 0.0005, 0.0002), c, line)
        rm = 0.0045 + 0.0115 / 2 + 0.0005
        L.location = (LX + rm * math.cos(a), LY + rm * math.sin(a), 0.0568 + 0.0001)
        L.rotation_euler = (0, 0, a)
        ls.append(L)
    lines = kit.join(ls, "30_logo_lines")

    objs = [shell, ring, disc, tiles, edges, cube, lines]
    for ob in objs:
        cut(ob)
    kit.adopt(objs)
    n_grid, n_long, n_side = 63, 5, 12
    print(f"[report] 30_cover counts: grid {n_grid} long {n_long} side {n_side} tiles 6 icons 6 (decal tex/30_front.png); "
          f"shell faces {len(shell.data.polygons)}")
    kit.report(ctx.part)
