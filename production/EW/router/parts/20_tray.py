"""20_tray: bottom tray (parts.json 20_tray v2).

Hollow rounded tray swept along a rounded-rect path (soft bottom/top bevels baked into the profile),
4 rubber feet, 4 standoffs, dark recessed seam band (z 0.020-0.0215), 5 rear port openings (dark walls via
boolean material transfer), orange glow lip kept only inside the cut (ctx.shared['cut_keep']).
Deviation: inner floor top at z 0.0035 (not 0.0045) so the 0.0035-0.0040 standoffs stand on it and the
board (bottom 0.0040) clears the floor.
"""
import math

import bpy

W, D = 0.300, 0.220          # plan size
RC = 0.012                   # plan corner radius
Z_BOT, Z_TOP = 0.003, 0.020
WALL = 0.003
FLOOR = 0.0035


def _path(r_off, seg=10):
    """Rounded-rect loop offset by r_off (negative = inward): list of (x, y, nx, ny)."""
    hx, hy, r = W / 2 - RC, D / 2 - RC, RC + r_off
    out = []
    for cx, cy, a0 in ((hx, hy, 0), (-hx, hy, 90), (-hx, -hy, 180), (hx, -hy, 270)):
        for i in range(seg + 1):
            a = math.radians(a0 + 90 * i / seg)
            out.append((cx + r * math.cos(a), cy + r * math.sin(a), math.cos(a), math.sin(a)))
    return out


def _arc(cd, cz, r, a0, a1, n):
    return [(cd + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)),
             cz + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


def _sweep(kit, name, prof, col, mat, cap_first=False, cap_last=False, closed=False, seg=10):
    """Sweep a (d, z) profile round the rounded-rect path; d is offset from the plan outline."""
    path = _path(0.0, seg)
    n = len(path)
    verts, faces = [], []
    hx, hy = W / 2 - RC, D / 2 - RC
    for (x, y, nx, ny) in path:
        cx, cy = x - nx * RC, y - ny * RC
        for d, z in prof:
            verts.append((cx + nx * (RC + d), cy + ny * (RC + d), z))
    m = len(prof)
    rng = m if closed else m - 1
    for i in range(n):
        j = (i + 1) % n
        for k in range(rng):
            k2 = (k + 1) % m
            faces.append((i * m + k, j * m + k, j * m + k2, i * m + k2))
    if cap_first:
        faces.append(tuple(i * m for i in range(n))[::-1])
    if cap_last:
        faces.append(tuple(i * m + m - 1 for i in range(n)))
    return kit.mesh(name, verts, faces, col, mat, smooth=True)


def _plastic(kit, name, hexc, rough, coat=0.25, emis=None, es=0.0):
    m = bpy.data.materials.get(name)
    if m:
        return m
    m = bpy.data.materials.new(name)
    if m.node_tree is None:
        m.use_nodes = True
    T = m.node_tree
    b = next(n for n in T.nodes if n.type == "BSDF_PRINCIPLED")
    srgb = kit.srgb
    b.inputs["Base Color"].default_value = srgb(hexc)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = 0.0
    try:
        b.inputs["Coat Weight"].default_value = coat
        b.inputs["Coat Roughness"].default_value = 0.25
    except Exception:
        pass
    if emis:
        b.inputs["Emission Color"].default_value = srgb(emis)
        b.inputs["Emission Strength"].default_value = es
    else:
        # very fine moulded micro-texture, barely there (new plastic)
        nz = T.nodes.new("ShaderNodeTexNoise")
        nz.inputs["Scale"].default_value = 2500.0
        bump = T.nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = 0.03
        bump.inputs["Distance"].default_value = 0.00005
        T.links.new(nz.outputs["Fac"], bump.inputs["Height"])
        T.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    return m


def _rbox(kit, name, sx, sy, sz, r, col, mat, loc):
    """Small rounded box (feet): swept-free, uses a bevel modifier."""
    ob = kit.box(name, (sx, sy, sz), col, mat, loc=loc)
    md = ob.modifiers.new("bevel", "BEVEL")
    md.width, md.segments = r, 3
    for p in ob.data.polygons:
        p.use_smooth = True
    return ob


def build(ctx):
    kit = ctx.kit
    c = ctx.col()
    tray_m = _plastic(kit, "20_tray_plastic", "#958f85", 0.5, coat=0.15)
    seam_m = _plastic(kit, "20_seam", "#1a1a1a", 0.6, coat=0.0)
    port_m = _plastic(kit, "20_port_dark", "#0d0d0d", 0.7, coat=0.0)
    lip_m = _plastic(kit, "20_glow_lip", "#ff4a10", 0.5, coat=0.0, emis="#ff3300", es=1.2)
    foot_m = _plastic(kit, "20_rubber", "#141414", 0.85, coat=0.0)
    made = []

    # --- tray body: open profile, inner floor ring -> wall -> bottom ring, capped both ends
    rb, rt = 0.003, 0.0015
    prof = [(-WALL - 0.004, FLOOR)]
    prof += _arc(-WALL - 0.0006, FLOOR + 0.0006, 0.0006, 270, 360, 3)[::1]        # inner floor fillet
    prof += _arc(-WALL + 0.0004, Z_TOP - 0.0004, 0.0004, 180, 90, 3)               # inner top edge
    prof += _arc(-rt, Z_TOP - rt, rt, 90, 0, 4)                                    # outer top bevel
    prof += _arc(-rb, Z_BOT + rb, rb, 0, -90, 5)                                   # outer bottom bevel
    prof += [(-WALL - 0.004, Z_BOT)]
    body = _sweep(kit, "tray_body", prof, c, tray_m, cap_first=True, cap_last=True)
    made.append(body)

    # --- rear ports: 5 openings in the back wall, dark walls via material transfer
    cutters = []
    for k in range(5):
        x = -0.110 + 0.032 * k
        pc = kit.box(f"tray_portcut_{k}", (0.016, 0.007, 0.012), c, port_m, loc=(x, 0.1075, 0.0121))
        pc.hide_render = True
        pc.display_type = "WIRE"
        cutters.append(pc)
    pj = kit.join(cutters, "tray_portcuts")
    pj.hide_render = True
    pj.display_type = "WIRE"
    pj.visible_camera = False
    pj.visible_shadow = False
    md = body.modifiers.new("ports", "BOOLEAN")
    md.operation, md.object, md.solver = "DIFFERENCE", pj, "EXACT"
    try:
        md.material_mode = "TRANSFER"
    except Exception:
        pass
    # --- second cut volume (parts.json v3 tray_cut): lowers the tray wall to z 0.0075 inside the cut.
    # Child of the main cutter, so it follows cutter.location.x in every rendered frame. Same x span
    # (left face = cut_x), bottom z 0.0075. Lives in the cutter's collection so it stays out of our envelope.
    main = ctx.shared["cutter"]
    cz = 0.0075 + 0.3
    cut2 = kit.box("tray_cut2", (1.0, 0.6, 0.6), c, tray_m)
    for cc in list(cut2.users_collection):
        cc.objects.unlink(cut2)
    for cc in main.users_collection:
        cc.objects.link(cut2)
    cut2.parent = main
    cut2.location = (0.0, 0.0, cz - (0.0215 + 0.39))
    cut2.hide_render = True
    cut2.display_type = "WIRE"
    cut2.visible_camera = False
    cut2.visible_shadow = False

    def _cut(ob, op):
        m2 = ob.modifiers.new("tray_cut_" + op.lower(), "BOOLEAN")
        m2.operation, m2.object, m2.solver = op, cut2, "EXACT"
        try:
            m2.material_mode = "INDEX"
        except Exception:
            pass
        return m2
    _cut(body, "DIFFERENCE")
    wn = body.modifiers.new("wn", "WEIGHTED_NORMAL")
    wn.keep_sharp = True
    made.append(pj)

    # --- inner ledge (lead round 1): flat plate from the wall to just outside the board edge, top z 0.0055,
    # so the board (top 0.0056) reads flush with the tray surface instead of sunk in a tall well
    ledge = _sweep(kit, "tray_ledge", [(-0.0145, FLOOR), (-0.0145, 0.0052), (-0.0142, 0.0055),
                                        (-0.0029, 0.0055), (-0.0029, FLOOR)], c, tray_m, closed=True)
    made.append(ledge)

    # --- dark recessed seam band z 0.020-0.0215 (inset 0.001 from the outline)
    seam = _sweep(kit, "tray_seam", [(-0.001, Z_TOP - 0.0002), (-0.001, 0.0215), (-0.0028, 0.0215),
                                       (-0.0028, Z_TOP - 0.0002)], c, seam_m, closed=True)
    _cut(seam, "DIFFERENCE")
    made.append(seam)

    # --- glow lip: 0.003-wide frame on the tray top edge, visible only inside the cut
    lip = _sweep(kit, "tray_glow_lip", [(-0.0005, 0.0075), (-0.0005, 0.0095), (-0.0035, 0.0095),
                                          (-0.0035, 0.0075)], c, lip_m, closed=True)
    _cut(lip, "INTERSECT")   # lip on the lowered edge, only inside the cut
    made.append(lip)

    # --- feet (4) under the tray, z 0..0.003
    for i, (x, y) in enumerate([(-0.115, -0.08), (0.115, -0.08), (-0.115, 0.08), (0.115, 0.08)]):
        made.append(_rbox(kit, f"tray_foot_{i}", 0.03, 0.02, 0.003, 0.0012, c, foot_m, (x, y, 0.0015)))

    # --- standoffs (4) r 0.003, z 0.0035-0.0040 under board corners inset 0.008
    for i, (sx, sy) in enumerate([(-1, -1), (1, -1), (-1, 1), (1, 1)]):
        s = kit.cyl(f"tray_standoff_{i}", 0.003, 0.0005, c, tray_m, seg=24)
        s.location = (sx * (0.135 - 0.008), sy * (0.095 - 0.008), FLOOR)
        made.append(s)

    kit.adopt(made)
    print(f"[report] 20_tray counts: feet 4, standoffs 4, ports 5, lip cut_keep=1")
    kit.report(ctx.part)
