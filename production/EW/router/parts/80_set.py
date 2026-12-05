"""80_set: the living room around the router. World space, floor z = 0. Runs only in --mode shot.

Layout (metres): router root at (1.6, -1.62, 0.765) on a honey-oak console (top 2.4 x 0.45 x 0.05, top face z 0.765)
standing right behind a slate sofa whose back faces the camera (-y). Back wall y = 3.4 (bookshelf, poster, TV over a
white low cabinet, framed mountain picture, kitchen at back-right), left wall x = -3.6 with a dusk window.
Ported and upgraded from production/EW/test01/scene.py. Also moves the ROUTER root to its world place (kit.root() is
made at (0, 0, origin_height)). Hands ctx.shared['lamps'] (practical light spots) to 90_shot.
"""
import math
import random

import bmesh
import bpy
from mathutils import Vector

ASSETS = "C:/dev/projects/youtube-video/production/EW/assets"
ROUTER_W = (1.6, -1.62, 0.765)
WALL_Y = 2.9
LEFT_X = -3.6


def srgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


_M = {}


def _tree(m):
    if m.node_tree is None:
        m.use_nodes = True
    nt = m.node_tree
    b = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None)
    out = next((n for n in nt.nodes if n.type == "OUTPUT_MATERIAL"), None)
    if out is None:
        out = nt.nodes.new("ShaderNodeOutputMaterial")
    if b is None:
        b = nt.nodes.new("ShaderNodeBsdfPrincipled")
        nt.links.new(b.outputs[0], out.inputs["Surface"])
    return nt, b


def mat(name, hexc, rough=0.5, metal=0.0, emit=None, estr=0.0, trans=0.0, coat=0.0):
    key = "80_" + name
    if key in _M:
        return _M[key]
    m = bpy.data.materials.new(key)
    nt, b = _tree(m)
    b.inputs["Base Color"].default_value = (*srgb(hexc), 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = (*srgb(emit), 1)
        b.inputs["Emission Strength"].default_value = estr
    if trans:
        b.inputs["Transmission Weight"].default_value = trans
    if coat:
        b.inputs["Coat Weight"].default_value = coat
    _M[key] = m
    return m


def tex_mat(name, folder, tint, scale, rough_mul=1.0, bump=1.0, gain=2.0, sheen=0.0):
    """CC0 texture re-tinted: luminance of the diffuse x reference colour; rough and normal maps kept."""
    m = bpy.data.materials.new("80_" + name)
    nt, b = _tree(m)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (scale,) * 3
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])

    def ti(fn, nc):
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = bpy.data.images.load(f"{ASSETS}/{folder}/{fn}.jpg", check_existing=True)
        if nc:
            t.image.colorspace_settings.name = "Non-Color"
        t.projection, t.projection_blend = "BOX", 0.2
        nt.links.new(mp.outputs["Vector"], t.inputs["Vector"])
        return t
    d, n, r = ti("diff", False), ti("nor", True), ti("rough", True)
    bw = nt.nodes.new("ShaderNodeRGBToBW")
    nt.links.new(d.outputs["Color"], bw.inputs["Color"])
    g = nt.nodes.new("ShaderNodeMath")
    g.operation, g.inputs[1].default_value = "MULTIPLY", gain
    nt.links.new(bw.outputs["Val"], g.inputs[0])
    mul = nt.nodes.new("ShaderNodeMix")
    mul.data_type, mul.blend_type = "RGBA", "MULTIPLY"
    mul.inputs["Factor"].default_value = 1.0
    mul.inputs["B"].default_value = (*tint, 1)
    nt.links.new(g.outputs[0], mul.inputs["A"])
    nt.links.new(mul.outputs["Result"], b.inputs["Base Color"])
    rm = nt.nodes.new("ShaderNodeMath")
    rm.operation, rm.inputs[1].default_value = "MULTIPLY", rough_mul
    nt.links.new(r.outputs["Color"], rm.inputs[0])
    nt.links.new(rm.outputs[0], b.inputs["Roughness"])
    nm = nt.nodes.new("ShaderNodeNormalMap")
    nm.inputs["Strength"].default_value = bump
    nt.links.new(n.outputs["Color"], nm.inputs["Color"])
    nt.links.new(nm.outputs["Normal"], b.inputs["Normal"])
    if sheen:
        b.inputs["Sheen Weight"].default_value = sheen
    return m


# ---------- shapes ----------
COL = None


def _obj(name, bm, m, smooth=True):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    if m is not None:
        me.materials.append(m)
    for p in me.polygons:
        p.use_smooth = smooth
    ob = bpy.data.objects.new(name, me)
    COL.objects.link(ob)
    return ob


def bevel(ob, w, seg=3):
    md = ob.modifiers.new("bevel", "BEVEL")
    md.width, md.segments, md.limit_method, md.angle_limit = w, seg, "ANGLE", math.radians(40)
    try:
        md.harden_normals = False
    except Exception:
        pass
    return ob


def B(name, c, s, m, bev=0.0, seg=3, rot=None):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, verts=bm.verts, vec=s)
    ob = _obj(name, bm, m, smooth=bev > 0)
    ob.location = c
    if rot:
        ob.rotation_euler = rot
    if bev:
        bevel(ob, bev, seg)
    return ob


def C(name, c, r, h, m, seg=32, rot=None, r2=None, bev=0.0):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h)
    ob = _obj(name, bm, m)
    ob.location = c
    if rot:
        ob.rotation_euler = rot
    if bev:
        bevel(ob, bev, 2)
    return ob


def plane(name, c, w, h, m, rot=(math.pi / 2, 0, 0)):
    """A flat w x h card facing -y (default), with UVs 0..1."""
    me = bpy.data.meshes.new(name)
    me.from_pydata([(-w / 2, 0, -h / 2), (w / 2, 0, -h / 2), (w / 2, 0, h / 2), (-w / 2, 0, h / 2)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new()
    for i, l in enumerate(me.loops):
        uv.data[i].uv = [(0, 0), (1, 0), (1, 1), (0, 1)][l.vertex_index]
    me.materials.append(m)
    ob = bpy.data.objects.new(name, me)
    COL.objects.link(ob)
    ob.location = c
    return ob


def text(name, body, c, size, m, align="CENTER", rot=(math.pi / 2, 0, 0), extrude=0.0, bold=True):
    cu = bpy.data.curves.new(name, "FONT")
    cu.body, cu.size, cu.align_x, cu.extrude = body, size, align, extrude
    ob = bpy.data.objects.new(name, cu)
    cu.materials.append(m)
    COL.objects.link(ob)
    ob.location, ob.rotation_euler = c, rot
    return ob


# ---------- special shaders ----------
def _sep_uv(nt):
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sp = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["UV"], sp.inputs["Vector"])
    return sp


def _math(nt, op, a, b=None, c=None):
    n = nt.nodes.new("ShaderNodeMath")
    n.operation = op
    for i, v in enumerate((a, b, c)):
        if v is None:
            continue
        if isinstance(v, (int, float)):
            n.inputs[i].default_value = v
        else:
            nt.links.new(v, n.inputs[i])
    return n.outputs[0]


def _mixc(nt, fac, a, b):
    n = nt.nodes.new("ShaderNodeMix")
    n.data_type = "RGBA"
    nt.links.new(fac, n.inputs["Factor"])
    for sock, v in (("A", a), ("B", b)):
        if isinstance(v, tuple):
            n.inputs[sock].default_value = (*v, 1) if len(v) == 3 else v
        else:
            nt.links.new(v, n.inputs[sock])
    return n.outputs["Result"]


def tv_screen_mat():
    """Landscape: blue gradient sky, soft green hill, pale sun, red/white progress bar. Emissive."""
    m = bpy.data.materials.new("80_tv_screen")
    nt, b = _tree(m)
    sp = _sep_uv(nt)
    x, y = sp.outputs["X"], sp.outputs["Y"]
    sky = _mixc(nt, y, srgb("8fb4dc"), srgb("1f4f9a"))
    hill_y = _math(nt, "MULTIPLY_ADD", _math(nt, "SINE", _math(nt, "MULTIPLY_ADD", x, 4.2, 0.6)), 0.055, 0.33)
    hill = _math(nt, "LESS_THAN", y, hill_y)
    hill_col = _mixc(nt, y, srgb("1c4a24"), srgb("2d6a33"))
    col = _mixc(nt, hill, sky, hill_col)
    dx = _math(nt, "MULTIPLY", _math(nt, "SUBTRACT", x, 0.74), 1.78)
    dy = _math(nt, "SUBTRACT", y, 0.62)
    dist = _math(nt, "SQRT", _math(nt, "ADD", _math(nt, "MULTIPLY", dx, dx), _math(nt, "MULTIPLY", dy, dy)))
    sun = _math(nt, "LESS_THAN", dist, 0.095)
    col = _mixc(nt, sun, col, srgb("f6ecc0"))
    bar = _math(nt, "MULTIPLY", _math(nt, "LESS_THAN", _math(nt, "ABSOLUTE", _math(nt, "SUBTRACT", y, 0.06)), 0.006),
                _math(nt, "MULTIPLY", _math(nt, "GREATER_THAN", x, 0.04), _math(nt, "LESS_THAN", x, 0.96)))
    red = _math(nt, "LESS_THAN", x, 0.45)
    col = _mixc(nt, bar, col, _mixc(nt, red, srgb("f2f2f2"), srgb("e04a2a")))
    b.inputs["Base Color"].default_value = (0, 0, 0, 1)
    b.inputs["Roughness"].default_value = 0.15
    nt.links.new(col, b.inputs["Emission Color"])
    b.inputs["Emission Strength"].default_value = 1.6
    return m


def picture_mat():
    """Framed print: dusk sky (peach to navy), two navy mountains, pale moon."""
    m = bpy.data.materials.new("80_picture")
    nt, b = _tree(m)
    sp = _sep_uv(nt)
    x, y = sp.outputs["X"], sp.outputs["Y"]
    sky = _mixc(nt, y, srgb("d99a5a"), srgb("3c4f78"))
    m1 = _math(nt, "SUBTRACT", 0.62, _math(nt, "MULTIPLY", _math(nt, "ABSOLUTE", _math(nt, "SUBTRACT", x, 0.38)), 1.6))
    m2 = _math(nt, "SUBTRACT", 0.48, _math(nt, "MULTIPLY", _math(nt, "ABSOLUTE", _math(nt, "SUBTRACT", x, 0.74)), 1.4))
    mt = _math(nt, "LESS_THAN", y, _math(nt, "MAXIMUM", m1, m2))
    col = _mixc(nt, mt, sky, srgb("1e2a4a"))
    dx = _math(nt, "MULTIPLY", _math(nt, "SUBTRACT", x, 0.72), 1.3)
    dy = _math(nt, "SUBTRACT", y, 0.72)
    moon = _math(nt, "LESS_THAN", _math(nt, "ADD", _math(nt, "MULTIPLY", dx, dx), _math(nt, "MULTIPLY", dy, dy)), 0.004)
    col = _mixc(nt, moon, col, srgb("ece2c8"))
    nt.links.new(col, b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.6
    return m


def dusk_mat():
    m = bpy.data.materials.new("80_dusk")
    nt, b = _tree(m)
    sp = _sep_uv(nt)
    col = _mixc(nt, sp.outputs["Y"], srgb("e8955a"), srgb("2b3a6e"))
    b.inputs["Base Color"].default_value = (0, 0, 0, 1)
    nt.links.new(col, b.inputs["Emission Color"])
    b.inputs["Emission Strength"].default_value = 1.2
    return m


def leaf_mat():
    """Snake-plant: wavy dark/light green cross bands, yellow-green edge tint by object z."""
    m = bpy.data.materials.new("80_leaf")
    nt, b = _tree(m)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    wv = nt.nodes.new("ShaderNodeTexWave")
    wv.bands_direction = "Z"
    wv.inputs["Scale"].default_value = 14
    wv.inputs["Distortion"].default_value = 3.5
    wv.inputs["Detail"].default_value = 2
    nt.links.new(tc.outputs["Object"], wv.inputs["Vector"])
    cr = nt.nodes.new("ShaderNodeValToRGB")
    cr.color_ramp.elements[0].position, cr.color_ramp.elements[1].position = 0.35, 0.65
    cr.color_ramp.elements[0].color = (*srgb("1d3a16"), 1)
    cr.color_ramp.elements[1].color = (*srgb("4f8236"), 1)
    nt.links.new(wv.outputs["Fac"], cr.inputs["Fac"])
    nt.links.new(cr.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.4
    b.inputs["Coat Weight"].default_value = 0.3
    return m


def tile_mat():
    m = bpy.data.materials.new("80_tiles")
    nt, b = _tree(m)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    br = nt.nodes.new("ShaderNodeTexBrick")
    br.offset = 0.0
    br.inputs["Scale"].default_value = 14
    br.inputs["Mortar Size"].default_value = 0.01
    br.inputs["Brick Width"].default_value = 0.5
    br.inputs["Row Height"].default_value = 0.25
    br.inputs["Color1"].default_value = (*srgb("f1efe8"), 1)
    br.inputs["Color2"].default_value = (*srgb("e9e6de"), 1)
    br.inputs["Mortar"].default_value = (*srgb("b9b4aa"), 1)
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Rotation"].default_value = (math.pi / 2, 0, 0)
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    nt.links.new(mp.outputs["Vector"], br.inputs["Vector"])
    nt.links.new(br.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.15
    return m


def wall_mat():
    """Cream smooth wall: flat cream with a whisper of noise (the reference wall is smooth paint)."""
    m = bpy.data.materials.new("80_wall")
    nt, b = _tree(m)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    ns = nt.nodes.new("ShaderNodeTexNoise")
    ns.inputs["Scale"].default_value = 3.0
    nt.links.new(tc.outputs["Object"], ns.inputs["Vector"])
    col = _mixc(nt, ns.outputs["Fac"], srgb("c9b9a0"), srgb("d2c3ab"))
    nt.links.new(col, b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.85
    return m


# ---------- the room ----------
def build(ctx):
    global COL
    kit = ctx.kit
    COL = ctx.col()
    rnd = random.Random(7)
    root = kit.root()
    root.location = ROUTER_W                         # kit.root() is created at (0, 0, origin_height)
    lamps = {}

    M = dict(
        wood=tex_mat("console_oak", "wood", srgb("b07a3c"), 1.2, 0.85, 0.6, gain=1.7),
        floor=tex_mat("planks", "floor", srgb("a8743e"), 0.45, 0.7, 0.6, gain=2.0),
        sofa=tex_mat("sofa_linen", "linen", srgb("33383f"), 2.5, 1.0, 0.5, gain=1.6),
        knit=tex_mat("sofa_knit", "knit", srgb("c8962e"), 5.0, 1.0, 1.0, gain=2.8),
        rust=tex_mat("sofa_rust", "linen", srgb("33383f"), 2.5, 1.0, 0.5, gain=1.6),  # dark slate, as the refs
        wall=wall_mat(),
        white=mat("white_lacquer", "d8d2c6", 0.3, coat=0.2),
        black=mat("black", "141416", 0.35),
        blackm=mat("black_metal", "1a1b1e", 0.3, 0.8),
        navy=mat("navy", "1d2a48", 0.4, coat=0.2),
        pot=mat("pot", "121418", 0.45),
        steel=mat("steel", "b8b8b8", 0.25, 1.0),
        glass=mat("glass", "ffffff", 0.02, trans=1.0),
        rug=tex_mat("rug", "linen", srgb("2f3a52"), 1.2, 1.0, 0.6, gain=1.7),
        poster=mat("poster", "1b1d22", 0.7),
        orange=mat("orange", "e0622d", 0.6),
        cream=mat("cream", "e9e1d0", 0.5),
        frame=mat("frame_wood", "b07a3c", 0.5),
        leaf=leaf_mat(),
    )

    # floor, walls, ceiling
    B("floor", (0, 0, -0.05), (12, 12, 0.1), M["floor"])
    B("wall_back", (0, WALL_Y + 0.1, 1.5), (12, 0.2, 3.2), M["wall"])
    B("wall_right", (5.2, 0, 1.5), (0.2, 12, 3.2), M["wall"])
    B("ceiling", (0, 0, 2.85), (12, 12, 0.1), M["wall"])
    B("cornice", (0, WALL_Y - 0.02, 2.77), (12, 0.04, 0.06), M["white"])
    B("skirting", (0, WALL_Y - 0.01, 0.05), (12, 0.02, 0.1), M["white"])
    # left wall with a window (four pieces around the opening), dusk outside
    wy0, wy1, wz0, wz1 = -0.4, 1.4, 0.9, 2.3
    B("wall_left_a", (LEFT_X - 0.1, (wy0 - 6) / 2, 1.5), (0.2, wy0 + 6, 3.2), M["wall"])
    B("wall_left_b", (LEFT_X - 0.1, (wy1 + 6) / 2, 1.5), (0.2, 6 - wy1, 3.2), M["wall"])
    B("wall_left_c", (LEFT_X - 0.1, (wy0 + wy1) / 2, wz0 / 2), (0.2, wy1 - wy0, wz0), M["wall"])
    B("wall_left_d", (LEFT_X - 0.1, (wy0 + wy1) / 2, (wz1 + 3.1) / 2), (0.2, wy1 - wy0, 3.1 - wz1), M["wall"])
    for i, (c, s) in enumerate((((LEFT_X, (wy0 + wy1) / 2, wz0), (0.08, wy1 - wy0 + 0.08, 0.04)),
                                ((LEFT_X, (wy0 + wy1) / 2, wz1), (0.08, wy1 - wy0 + 0.08, 0.04)),
                                ((LEFT_X, wy0, (wz0 + wz1) / 2), (0.08, 0.04, wz1 - wz0)),
                                ((LEFT_X, wy1, (wz0 + wz1) / 2), (0.08, 0.04, wz1 - wz0)),
                                ((LEFT_X, (wy0 + wy1) / 2, (wz0 + wz1) / 2), (0.05, 0.03, wz1 - wz0)))):
        B(f"window_frame{i}", c, s, M["white"], 0.005)
    sky = plane("dusk_sky", (LEFT_X - 1.5, (wy0 + wy1) / 2, 1.6), 5.0, 3.0, dusk_mat(), rot=(math.pi / 2, 0, math.pi / 2))
    sky.visible_shadow = False
    lamps["window"] = (LEFT_X - 0.3, (wy0 + wy1) / 2, (wz0 + wz1) / 2)

    # ---- console behind the sofa (top face z 0.765) ----
    cx, cy = 2.3, ROUTER_W[1]          # console runs from just left of the router to the right (as in refs)
    B("console_top", (cx, cy, 0.74), (2.4, 0.45, 0.05), M["wood"], 0.006, 3)
    B("console_apron", (cx, cy, 0.69), (2.3, 0.4, 0.05), M["blackm"], 0.003)
    for x in (cx - 1.13, cx + 1.13):
        for y in (cy - 0.18, cy + 0.18):
            B("console_leg", (x, y, 0.345), (0.035, 0.035, 0.69), M["blackm"], 0.004)
        B("console_rail", (x, cy, 0.06), (0.035, 0.4, 0.03), M["blackm"], 0.004)
    B("console_shelf", (cx, cy, 0.08), (2.3, 0.4, 0.02), M["blackm"], 0.003)
    # black pot with snake plant, right of the router
    px, py = 2.12, cy + 0.02
    C("pot", (px, py, 0.765 + 0.13), 0.115, 0.26, M["pot"], 40, r2=0.135, bev=0.006)
    C("soil", (px, py, 0.765 + 0.245), 0.125, 0.01, mat("soil", "2a1d14", 0.95), 32)
    leaves = []
    for i in range(11):
        a = i / 11 * math.tau + rnd.uniform(-0.3, 0.3)
        h = rnd.uniform(0.45, 0.8)
        w = rnd.uniform(0.035, 0.05)
        r0 = rnd.uniform(0.0, 0.06)
        tilt = rnd.uniform(0.05, 0.22)
        bm = bmesh.new()
        rows = []
        for k in range(9):
            t = k / 8
            ww = w * (1 - t ** 2.2) * (0.6 + 0.4 * math.sin(math.pi * min(1, t * 1.6 + 0.2)))
            off = tilt * h * t * t
            rows.append([bm.verts.new((-ww, off, h * t)), bm.verts.new((0, off - 0.006, h * t)), bm.verts.new((ww, off, h * t))])
        for k in range(8):
            for j in range(2):
                bm.faces.new((rows[k][j], rows[k][j + 1], rows[k + 1][j + 1], rows[k + 1][j]))
        ob = _obj("leaf", bm, M["leaf"])
        ob.location = (px + r0 * math.cos(a), py + r0 * math.sin(a), 0.765 + 0.24)
        ob.rotation_euler = (0, 0, a + math.pi / 2 + rnd.uniform(-0.6, 0.6))
        sol = ob.modifiers.new("solid", "SOLIDIFY")
        sol.thickness = 0.003
        leaves.append(ob)
    # stack of 3 books right of the plant, on the console
    for i, (c, s) in enumerate((("c43a2a", (0.30, 0.22, 0.045)), ("e2b638", (0.28, 0.21, 0.04)), ("24356e", (0.29, 0.23, 0.04)))):
        z = 0.765 + 0.002 + sum([0.045, 0.04, 0.04][:i]) + s[2] / 2
        B(f"console_book{i}", (2.55 + 0.01 * i, cy - 0.01 * i, z), s, mat("book_" + c, c, 0.55), 0.004)
    # a black cable down the back of the console
    try:
        kit.pipe("router_cable", [(1.6, cy + 0.12, 0.768), (1.7, cy + 0.2, 0.76), (1.8, cy + 0.23, 0.6), (1.85, cy + 0.24, 0.0)],
                 0.004, COL, M["black"])
    except Exception as e:
        print("[80] cable skipped", e)

    # ---- sofa: back to the camera, slate linen body, mustard knit back panel ----
    sx, sy = 0.35, -0.75            # centre of the seat
    sw = 2.9
    B("sofa_base", (sx, sy, 0.25), (sw, 0.95, 0.36), M["sofa"], 0.07, 5)
    B("sofa_backrest", (sx, sy - 0.36, 0.62), (sw - 0.1, 0.26, 0.56), M["sofa"], 0.11, 6)
    B("sofa_backpanel", (sx, -1.31, 0.42), (sw + 0.04, 0.12, 0.80), M["knit"], 0.05, 5)
    B("sofa_panel_roll", (sx, -1.28, 0.82), (sw + 0.06, 0.2, 0.14), M["knit"], 0.065, 6)
    for x in (sx - sw / 2 - 0.12, sx + sw / 2 + 0.12):
        B("sofa_arm", (x, sy - 0.02, 0.36), (0.26, 1.02, 0.56), M["sofa"], 0.11, 6)
    for x in (sx - 0.7, sx + 0.7):
        B("sofa_cushion", (x, sy + 0.08, 0.5), (1.36, 0.8, 0.16), M["sofa"], 0.07, 6)
        B("sofa_backcushion", (x, sy - 0.18, 0.75), (1.32, 0.22, 0.48), M["sofa"], 0.1, 6, rot=(-0.18, 0, 0))
    B("pillow_orange", (sx - 1.15, sy - 0.05, 0.75), (0.45, 0.15, 0.4), mat("pillow", "d9602c", 0.85), 0.07, 5, rot=(-0.3, 0, 0.3))
    B("phone", (sx - 1.35, sy + 0.1, 0.585), (0.08, 0.16, 0.008), M["black"], 0.003)
    for x in (sx - sw / 2, sx + sw / 2):
        for y in (sy - 0.42, sy + 0.42):
            C("sofa_foot", (x, y, 0.04), 0.02, 0.08, M["blackm"], 12)

    # second sofa, rust, at the right, facing -x
    rx, ry = 3.6, 0.6
    B("sofa2_base", (rx, ry, 0.25), (0.95, 2.2, 0.36), M["rust"], 0.07, 5)
    B("sofa2_back", (rx + 0.36, ry, 0.62), (0.26, 2.1, 0.5), M["rust"], 0.11, 6)
    for y in (ry - 0.55, ry + 0.55):
        B("sofa2_cushion", (rx - 0.05, y, 0.5), (0.8, 1.05, 0.16), M["rust"], 0.07, 6)
    for y in (ry - 1.22, ry + 1.22):
        B("sofa2_arm", (rx, y, 0.36), (1.0, 0.24, 0.56), M["rust"], 0.11, 6)

    # coffee table, mug, candle, rug
    B("rug", (0.3, 0.6, 0.006), (3.6, 3.4, 0.012), M["rug"], 0.004)
    B("rug_field", (0.3, 0.6, 0.0125), (3.3, 3.1, 0.002), tex_mat("rug_in", "linen", srgb("9a958c"), 1.5, 1.0, 0.5, gain=1.8))
    B("ctable_top", (0.3, 0.75, 0.42), (1.2, 0.6, 0.04), mat("ctable", "e9e3d6", 0.35), 0.006)
    for x in (-0.25, 0.85):
        for y in (0.5, 1.0):
            C("ctable_leg", (x, y, 0.2), 0.016, 0.4, M["blackm"], 12)
    mug = C("mug", (0.55, 0.65, 0.49), 0.042, 0.1, M["cream"], 24, bev=0.004)
    C("coffee", (0.55, 0.65, 0.535), 0.038, 0.005, mat("coffee", "2a160c", 0.1), 24)
    C("candle", (0.1, 0.85, 0.49), 0.04, 0.1, mat("wax", "f2e8d4", 0.6), 24, bev=0.004)
    C("flame", (0.1, 0.85, 0.565), 0.008, 0.03, mat("flame", "ffb050", 0.5, emit="ffb050", estr=40), 12, r2=0.001)
    lamps["candle"] = (0.1, 0.85, 0.58)
    B("ctable_book", (0.0, 0.65, 0.452), (0.24, 0.17, 0.025), mat("book_c", "33507a", 0.6), 0.003)
    B("remote", (0.75, 0.9, 0.448), (0.05, 0.17, 0.016), M["black"], 0.006)

    # ---- back wall: bookshelf, poster, TV + cabinet, picture ----
    shx, shw, shd = -2.6, 1.7, 0.34
    shy = WALL_Y - shd / 2
    B("shelf_back", (shx, WALL_Y - 0.01, 1.05), (shw, 0.02, 2.1), M["white"])
    for x in (shx - shw / 2 + 0.015, shx, shx + shw / 2 - 0.015):
        B("shelf_side", (x, shy, 1.05), (0.03, shd, 2.1), M["white"], 0.004)
    pal = ["c23b2b", "e0b43a", "2a4fa0", "3a8a4a", "e0622d", "6a3a8a", "ece6d8", "1f2a44", "d8a43a", "8a2a2a", "2a2d33"]
    books = []
    for row in range(5):
        z = 0.06 + row * 0.42
        B("shelf_plank", (shx, shy, z), (shw - 0.03, shd, 0.025), M["white"], 0.003)
        for half in (-1, 1):
            x0 = shx + (half - 1) * shw / 4 + 0.03 if half < 0 else shx + 0.03
            x1 = x0 + shw / 2 - 0.07
            x = x0
            gap_at = rnd.uniform(x0 + 0.2, x1 - 0.2) if rnd.random() < 0.5 else None
            while x < x1 - 0.03:
                if gap_at and abs(x - gap_at) < 0.02:
                    x += 0.12
                    continue
                w = rnd.uniform(0.022, 0.05)
                h = rnd.uniform(0.24, 0.34)
                c = rnd.choice(pal)
                books.append(B("bk", (x + w / 2, shy + 0.02, z + 0.0125 + h / 2), (w, shd - 0.08, h), mat("book_" + c, c, 0.6), 0.002, 1))
                x += w + 0.002
    B("shelf_top", (shx, shy, 2.11), (shw, shd, 0.025), M["white"], 0.003)
    B("box_on_shelf", (shx - 0.5, shy, 2.2), (0.4, 0.3, 0.16), mat("cardboard", "a87a46", 0.8), 0.006)
    try:
        kit.join(books, "shelf_books")
    except Exception as e:
        print("[80] book join skipped", e)
    # poster EXPLODED WORKS with hex-cube logo
    pcx, pcz = -1.05, 1.62
    B("poster_frame", (pcx, WALL_Y - 0.012, pcz), (0.62, 0.02, 0.86), M["black"], 0.003)
    plane("poster_face", (pcx, WALL_Y - 0.023, pcz), 0.58, 0.82, M["poster"])
    hexblue = mat("hex_blue", "6d9fc4", 0.5, emit="6d9fc4", estr=0.15)
    for i in range(7):
        if i == 6:
            hx, hz, m = 0, 0, mat("hex_red", "e0502a", 0.5)
        else:
            a = math.radians(90 + 60 * i)
            hx, hz, m = 0.075 * math.cos(a), 0.075 * math.sin(a), hexblue
        ob = C("hex", (pcx + hx, WALL_Y - 0.026, pcz + 0.17 + hz), 0.036, 0.004, m, 6, rot=(math.pi / 2, 0, 0))
        if i < 6:
            C("hex_in", (pcx + hx, WALL_Y - 0.0285, pcz + 0.17 + hz), 0.026, 0.002, M["poster"], 6, rot=(math.pi / 2, 0, 0))
    white_txt = mat("poster_text", "e8e8e4", 0.5)
    text("poster_t1", "EXPLODED", (pcx, WALL_Y - 0.026, pcz - 0.09), 0.085, white_txt)
    text("poster_t2", "WORKS", (pcx, WALL_Y - 0.026, pcz - 0.17), 0.085, white_txt)
    B("poster_rule", (pcx, WALL_Y - 0.026, pcz - 0.205), (0.24, 0.002, 0.008), M["orange"])
    text("poster_t3", "Engineering, taken apart.", (pcx, WALL_Y - 0.026, pcz - 0.25), 0.026, white_txt)
    # TV on the wall, low white cabinet below
    tvx, tvz = 0.45, 1.5
    B("tv_body", (tvx, WALL_Y - 0.04, tvz), (1.5, 0.04, 0.86), M["black"], 0.006)
    plane("tv_screen", (tvx, WALL_Y - 0.0605, tvz), 1.46, 0.82, tv_screen_mat())
    B("tv_cable", (tvx, WALL_Y - 0.01, 0.9), (0.04, 0.015, 0.38), M["white"])
    walnut = tex_mat("walnut", "wood", srgb("6a4026"), 1.5, 0.6, 0.4, gain=1.8)
    B("cab_body", (tvx, WALL_Y - 0.24, 0.35), (2.24, 0.44, 0.5), walnut, 0.006)
    B("soundbar", (tvx - 0.15, WALL_Y - 0.3, 0.635), (0.9, 0.09, 0.07), M["black"], 0.02)
    for i in range(4):
        x = tvx - 0.825 + i * 0.55
        B("cab_drawer", (x, WALL_Y - 0.465, 0.35), (0.53, 0.02, 0.44), M["white"], 0.004)
        B("cab_handle", (x, WALL_Y - 0.475, 0.48), (0.16, 0.012, 0.012), M["black"], 0.003)
    for x in (tvx - 1.05, tvx + 1.05):
        C("cab_leg", (x, WALL_Y - 0.24, 0.055), 0.014, 0.11, M["steel"], 12)
    for i, c in enumerate(("c23b2b", "2a2d33", "2a4fa0", "e0b43a")):
        B("cab_book", (tvx - 0.75 + i * 0.035, WALL_Y - 0.25, 0.613 + 0.12), (0.03, 0.2, 0.24), mat("book_" + c, c, 0.6), 0.002)
    B("cab_router_box", (tvx + 0.65, WALL_Y - 0.25, 0.64), (0.3, 0.2, 0.05), M["white"], 0.006)
    C("cab_pot", (tvx - 1.25, WALL_Y - 0.25, 0.13), 0.1, 0.26, M["navy"], 24, r2=0.12)
    for i in range(6):
        a = i / 6 * math.tau
        ob = C("cab_leaf", (tvx - 1.25 + 0.03 * math.cos(a), WALL_Y - 0.25 + 0.03 * math.sin(a), 0.5), 0.022, 0.5, M["leaf"], 4,
               rot=(0.1 * math.sin(a), 0.1 * math.cos(a), a), r2=0.002)
        ob.scale = (1, 0.15, 1)
    # framed mountain picture
    B("pic_frame", (1.85, WALL_Y - 0.015, 1.72), (0.62, 0.03, 0.5), M["frame"], 0.004)
    plane("pic_face", (1.85, WALL_Y - 0.031, 1.72), 0.54, 0.42, picture_mat())

    # ---- kitchen, back-right ----
    kx0, kx1 = 2.35, 5.1
    kmid = (kx0 + kx1) / 2
    B("k_lower", (kmid, WALL_Y - 0.31, 0.45), (kx1 - kx0, 0.6, 0.86), M["navy"], 0.004)
    for i in range(5):
        x = kx0 + 0.28 + i * 0.55
        B("k_door_line", (x + 0.27, WALL_Y - 0.612, 0.45), (0.006, 0.004, 0.8), M["black"])
        B("k_knob", (x + 0.2, WALL_Y - 0.62, 0.78), (0.1, 0.014, 0.012), M["steel"], 0.003)
    # peninsula toward the room (navy body, white top) like the reference
    B("k_pen", (2.75, WALL_Y - 1.3, 0.45), (0.6, 1.4, 0.86), M["navy"], 0.004)
    B("k_pen_top", (2.75, WALL_Y - 1.3, 0.92), (0.66, 1.46, 0.04), M["white"], 0.004)
    B("k_top", (kmid, WALL_Y - 0.31, 0.9), (kx1 - kx0 + 0.04, 0.64, 0.04), M["white"], 0.004)
    B("k_tiles", (kmid, WALL_Y - 0.005, 1.25), (kx1 - kx0, 0.01, 0.66), tile_mat())
    B("k_upper", (2.75, WALL_Y - 0.18, 2.0), (0.8, 0.36, 0.75), M["white"], 0.006)
    B("k_upper_handle", (3.1, WALL_Y - 0.37, 1.75), (0.012, 0.012, 0.16), mat("brass", "c8a050", 0.3, 1.0), 0.003)
    B("k_upper2", (4.55, WALL_Y - 0.18, 2.0), (1.1, 0.36, 0.75), M["white"], 0.006)
    B("k_hood", (3.6, WALL_Y - 0.25, 1.75), (0.7, 0.5, 0.12), M["blackm"], 0.005)
    B("k_chimney", (3.6, WALL_Y - 0.15, 2.2), (0.28, 0.28, 0.8), M["blackm"], 0.005)
    strip = mat("k_strip", "fff1d8", 0.5, emit="ffe4b8", estr=12)
    B("k_strip", (2.75, WALL_Y - 0.25, 1.618), (0.6, 0.02, 0.006), strip)
    lamps["strip"] = (2.75, WALL_Y - 0.25, 1.6)
    # microwave, kettle, toaster, utensils, jars
    mw = (2.95, WALL_Y - 0.3, 1.09)
    B("microwave", mw, (0.56, 0.38, 0.32), M["blackm"], 0.012)
    plane("microwave_door", (mw[0] - 0.06, mw[1] - 0.192, mw[2]), 0.38, 0.24, mat("mw_glass", "050608", 0.08))
    plane("microwave_clock", (mw[0] + 0.2, mw[1] - 0.193, mw[2] + 0.08), 0.07, 0.025, mat("mw_clock", "000000", 0.3, emit="8fd0ff", estr=3))
    C("kettle", (3.55, WALL_Y - 0.25, 1.03), 0.08, 0.2, M["black"], 32, r2=0.06, bev=0.01)
    B("toaster", (4.05, WALL_Y - 0.28, 1.01), (0.26, 0.16, 0.18), mat("toaster", "c8302a", 0.3, coat=0.5), 0.03, 4)
    C("utensil_pot", (3.85, WALL_Y - 0.15, 1.0), 0.05, 0.16, M["cream"], 20)
    for i in range(4):
        C("utensil", (3.85 + 0.015 * (i - 1.5), WALL_Y - 0.15, 1.13), 0.006, 0.24, mat("spoon", "9a6a3a", 0.5), 8,
          rot=(0.12 * (i - 1.5), 0.1, 0))
    for i in range(4):
        C("jar", (4.4 + i * 0.13, WALL_Y - 0.14, 1.0), 0.04, 0.16, M["glass"], 20)
        C("jar_fill", (4.4 + i * 0.13, WALL_Y - 0.14, 0.97), 0.036, 0.1, mat("fill" + str(i), ["d8a040", "6a3a20", "e8e0c8", "3a5a2a"][i], 0.8), 20)
        C("jar_lid", (4.4 + i * 0.13, WALL_Y - 0.14, 1.085), 0.041, 0.012, M["steel"], 20)
    B("bottle", (4.3, WALL_Y - 0.12, 1.06), (0.06, 0.06, 0.28), mat("bottle", "2a5a2a", 0.05, trans=0.6), 0.025)
    # tea towel (red/white check) on the oven handle
    tm = bpy.data.materials.new("80_towel")
    nt, b = _tree(tm)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    ck = nt.nodes.new("ShaderNodeTexChecker")
    ck.inputs["Scale"].default_value = 30
    ck.inputs["Color1"].default_value = (*srgb("c8302a"), 1)
    ck.inputs["Color2"].default_value = (*srgb("f0ece4"), 1)
    nt.links.new(tc.outputs["Object"], ck.inputs["Vector"])
    nt.links.new(ck.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.9
    B("towel", (3.25, WALL_Y - 0.625, 0.62), (0.26, 0.012, 0.36), tm, 0.004)
    B("fridge", (5.0, WALL_Y - 0.45, 1.0), (0.8, 0.7, 2.0), mat("fridge", "2a2c30", 0.25, 0.6), 0.02)
    # pendant lamp over the kitchen counter / sofa end
    pend = (3.3, 1.2, 2.2)
    B("pendant_cord", (pend[0], pend[1], 2.55), (0.006, 0.006, 0.6), M["black"])
    C("pendant_shade", (pend[0], pend[1], pend[2]), 0.17, 0.2, M["blackm"], 32, r2=0.03)
    C("pendant_bulb", (pend[0], pend[1], pend[2] - 0.1), 0.04, 0.03, mat("bulb", "fff3d0", 0.2, emit="ffd9a0", estr=25), 16)
    lamps["pendant"] = (pend[0], pend[1], pend[2] - 0.14)

    # floor lamp left of the sofa (white fabric shade)
    fl = (-1.75, -1.25)
    C("flamp_base", (fl[0], fl[1], 0.015), 0.16, 0.03, M["blackm"], 32)
    C("flamp_pole", (fl[0], fl[1], 0.8), 0.012, 1.6, M["blackm"], 12)
    shade = mat("flamp_shade", "f2e6cc", 0.8, emit="ffcf8a", estr=1.5, trans=0.3)
    C("flamp_shade", (fl[0], fl[1], 1.65), 0.24, 0.3, shade, 40, r2=0.16)
    lamps["floor"] = (fl[0], fl[1], 1.6)

    # wall socket, small framed photo near shelf (density)
    B("socket", (-1.6, WALL_Y - 0.005, 0.35), (0.08, 0.01, 0.12), M["white"], 0.003)

    ctx.shared["lamps"] = lamps
    ctx.shared["set_root_world"] = ROUTER_W
    kit.report(ctx.part)
