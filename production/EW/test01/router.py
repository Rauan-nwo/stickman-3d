# Роутер в стиле Exploded Works: корпус-крышка + лоток, 6 антенн-лопаток, логотип, иконки, плата с деталями,
# анимируемый разрез (cutter): снаружи разреза — пластик, внутри — стеклянные антенны с оранжевым контуром.
import bpy, bmesh, math, json, os, random
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
TEX = os.path.join(HERE, "tex")

def srgb(h):
    h = h.lstrip("#"); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)

def img(name, noncolor=False):
    im = bpy.data.images.load(os.path.join(TEX, name), check_existing=True)
    if noncolor: im.colorspace_settings.name = "Non-Color"
    return im

def principled(name, color, rough=0.4, metal=0.0, coat=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1); b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if coat: b.inputs["Coat Weight"].default_value = coat
    return m

def emissive(name, color, strength):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1); b.inputs["Emission Color"].default_value = (*color, 1)
    b.inputs["Emission Strength"].default_value = strength
    return m

def link(o, parent):
    o.parent = parent
    return o

def cube(name, loc, size, m, bevel=0.0, seg=3, parent=None):
    me = bpy.data.meshes.new(name); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts); bm.to_mesh(me); bm.free()
    o.location = loc; me.materials.append(m)
    for p in me.polygons: p.use_smooth = True
    if bevel:
        md = o.modifiers.new("bv", "BEVEL"); md.width = bevel; md.segments = seg; md.limit_method = "ANGLE"
        o.modifiers.new("wn", "WEIGHTED_NORMAL")
    if parent: o.parent = parent
    return o

def cylinder(name, loc, r, h, m, rot=(0, 0, 0), verts=40, parent=None, bevel=0.0):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=loc, rotation=rot, vertices=verts)
    o = bpy.context.object; o.name = name; o.data.materials.append(m); bpy.ops.object.shade_smooth()
    if bevel:
        md = o.modifiers.new("bv", "BEVEL"); md.width = bevel; md.segments = 3; md.limit_method = "ANGLE"
    if parent: o.parent = parent
    return o

def boolean(o, cutter, op):
    md = o.modifiers.new("cut", "BOOLEAN"); md.object = cutter; md.operation = op; md.solver = "EXACT"
    return md

# ---------- материалы ----------
def shell_material(W, D, z_front, h_front):
    """Пластик корпуса; верхняя грань — прорези и шов, передняя — светящиеся иконки (из декалей)."""
    m = bpy.data.materials.new("router_plastic"); m.use_nodes = True; nt = m.node_tree
    b = nt.nodes["Principled BSDF"]; b.inputs["Roughness"].default_value = 0.42; b.inputs["Coat Weight"].default_value = 0.15
    base = srgb("c4bfb4")
    tc = nt.nodes.new("ShaderNodeTexCoord"); sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["Object"], sep.inputs["Vector"])
    geo = nt.nodes.new("ShaderNodeNewGeometry"); nsep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(geo.outputs["Normal"], nsep.inputs["Vector"])
    def mathn(op, a, bv=None):
        n = nt.nodes.new("ShaderNodeMath"); n.operation = op
        (nt.links.new(a, n.inputs[0]) if not isinstance(a, (int, float)) else n.inputs[0].__setattr__("default_value", a))
        if bv is not None:
            (nt.links.new(bv, n.inputs[1]) if not isinstance(bv, (int, float)) else n.inputs[1].__setattr__("default_value", bv))
        return n.outputs[0]
    # верх: u=(x+W/2)/W, v=(y+D/2)/D
    comb = nt.nodes.new("ShaderNodeCombineXYZ")
    nt.links.new(mathn("MULTIPLY_ADD", sep.outputs["X"], 1 / W) if False else mathn("ADD", mathn("MULTIPLY", sep.outputs["X"], 1 / W), 0.5), comb.inputs["X"])
    nt.links.new(mathn("ADD", mathn("MULTIPLY", sep.outputs["Y"], 1 / D), 0.5), comb.inputs["Y"])
    ti = nt.nodes.new("ShaderNodeTexImage"); ti.image = img("router_top.png"); ti.extension = "CLIP"
    nt.links.new(comb.outputs[0], ti.inputs["Vector"])
    is_top = mathn("GREATER_THAN", nsep.outputs["Z"], 0.9)
    top_a = mathn("MULTIPLY", ti.outputs["Alpha"], is_top)
    mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"
    mix.inputs["A"].default_value = (*base, 1)
    nt.links.new(ti.outputs["Color"], mix.inputs["B"]); nt.links.new(top_a, mix.inputs["Factor"])
    nt.links.new(mix.outputs["Result"], b.inputs["Base Color"])
    # перед: декаль иконок 0.17 x 0.017 м, центр x=+0.0
    FW, FH, FX = 0.15, 0.015, 0.04
    comb2 = nt.nodes.new("ShaderNodeCombineXYZ")
    nt.links.new(mathn("ADD", mathn("MULTIPLY", mathn("SUBTRACT", sep.outputs["X"], FX), 1 / FW), 0.5), comb2.inputs["X"])
    nt.links.new(mathn("ADD", mathn("MULTIPLY", mathn("SUBTRACT", sep.outputs["Z"], z_front), 1 / FH), 0.5), comb2.inputs["Y"])
    fi = nt.nodes.new("ShaderNodeTexImage"); fi.image = img("router_front.png"); fi.extension = "CLIP"
    nt.links.new(comb2.outputs[0], fi.inputs["Vector"])
    is_front = mathn("LESS_THAN", nsep.outputs["Y"], -0.9)
    fa = mathn("MULTIPLY", fi.outputs["Alpha"], is_front)
    b.inputs["Emission Color"].default_value = (*srgb("7cc8ff"), 1)
    nt.links.new(mathn("MULTIPLY", fa, 6.0), b.inputs["Emission Strength"])
    return m

def glass_antenna_material():
    m = bpy.data.materials.new("antenna_glass"); m.use_nodes = True; nt = m.node_tree
    out = nt.nodes["Material Output"]; b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*srgb("f3ece4"), 1); b.inputs["Roughness"].default_value = 0.28
    b.inputs["Transmission Weight"].default_value = 1.0; b.inputs["IOR"].default_value = 1.2
    lw = nt.nodes.new("ShaderNodeLayerWeight"); lw.inputs["Blend"].default_value = 0.5
    mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = 0.72; mr.inputs["From Max"].default_value = 0.9
    nt.links.new(lw.outputs["Facing"], mr.inputs["Value"])
    em = nt.nodes.new("ShaderNodeEmission"); em.inputs["Color"].default_value = (*srgb("ff5a14"), 1); em.inputs["Strength"].default_value = 6
    mx = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(mr.outputs["Result"], mx.inputs["Fac"]); nt.links.new(b.outputs[0], mx.inputs[1]); nt.links.new(em.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], out.inputs["Surface"])
    return m

def image_material(name, image, rough=0.4, metal=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree
    b = nt.nodes["Principled BSDF"]; b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    ti = nt.nodes.new("ShaderNodeTexImage"); ti.image = img(image)
    tc = nt.nodes.new("ShaderNodeTexCoord"); nt.links.new(tc.outputs["Generated"], ti.inputs["Vector"])
    nt.links.new(ti.outputs["Color"], b.inputs["Base Color"])
    return m

def pcb_material():
    m = bpy.data.materials.new("pcb"); m.use_nodes = True; nt = m.node_tree
    b = nt.nodes["Principled BSDF"]; b.inputs["Coat Weight"].default_value = 0.5; b.inputs["Coat Roughness"].default_value = 0.15
    tc = nt.nodes.new("ShaderNodeTexCoord")
    d = nt.nodes.new("ShaderNodeTexImage"); d.image = img("pcb_diff.png")
    r = nt.nodes.new("ShaderNodeTexImage"); r.image = img("pcb_rough.png", True)
    for t in (d, r): nt.links.new(tc.outputs["Generated"], t.inputs["Vector"])
    nt.links.new(d.outputs["Color"], b.inputs["Base Color"])
    rm = nt.nodes.new("ShaderNodeMath"); rm.operation = "MULTIPLY"; rm.inputs[1].default_value = 1.0
    nt.links.new(r.outputs["Color"], rm.inputs[0]); nt.links.new(rm.outputs[0], b.inputs["Roughness"])
    # медь = металл
    mt = nt.nodes.new("ShaderNodeMath"); mt.operation = "LESS_THAN"; mt.inputs[1].default_value = 0.2
    nt.links.new(r.outputs["Color"], mt.inputs[0]); nt.links.new(mt.outputs[0], b.inputs["Metallic"])
    return m

# ---------- сборка ----------
def build(location, cut_keys=((40, 0.22), (80, -0.045)), glass_keys=((70, 0.0), (95, 1.0))):
    """location — центр дна роутера. cut_keys — (кадр, x плоскости разреза в локальных координатах)."""
    W, D = 0.30, 0.22
    TRAY_H, SHELL_Z0, SHELL_H = 0.018, 0.0195, 0.036
    R = bpy.data.objects.new("router", None); bpy.context.collection.objects.link(R); R.location = location

    # разрез: всё, что правее плоскости x=cut и выше лотка
    cutter = cube("cutter", (0, 0, 0), (1, 1, 1), emissive("cut_glow", srgb("fff1d8"), 1.5))
    cutter.parent = R; cutter.scale = (0.5, 0.5, 0.6)
    cutter.display_type = "WIRE"; cutter.hide_render = True
    for f, x in cut_keys:
        cutter.location = (x + 0.25, 0, SHELL_Z0 - 0.0005 + 0.3); cutter.keyframe_insert("location", frame=f)

    plastic = shell_material(W, D, z_front=0.0 + 0.0, h_front=0.017)
    tray_m = principled("tray", srgb("b3aea3"), 0.45)
    # лоток (низ) — цельный; сверху на нём в разрезе оранжевая кромка
    tray = cube("tray", (0, 0, TRAY_H / 2), (W, D, TRAY_H), tray_m, 0.007, 4, R)
    foot = cube("foot", (0, 0, 0.002), (W - 0.03, D - 0.03, 0.004), principled("foot", (0.03, 0.03, 0.03), 0.6), 0.002, 2, R)
    rim = bpy.data.objects.new("rim", bpy.data.meshes.new("rim")); bpy.context.collection.objects.link(rim); rim.parent = R
    bm = bmesh.new()
    for (cx, cy, sx, sy) in ((0, D / 2 - 0.003, W, 0.006), (0, -D / 2 + 0.003, W, 0.006), (W / 2 - 0.003, 0, 0.006, D), (-W / 2 + 0.003, 0, 0.006, D)):
        g = bmesh.ops.create_cube(bm, size=1.0)
        bmesh.ops.scale(bm, vec=(sx, sy, 0.004), verts=g["verts"]); bmesh.ops.translate(bm, vec=(cx, cy, TRAY_H + 0.002), verts=g["verts"])
    bm.to_mesh(rim.data); bm.free(); rim.data.materials.append(emissive("rim_orange", srgb("ff5a14"), 5))
    boolean(rim, cutter, "INTERSECT")

    # крышка: полая (solidify внутрь), разрезается
    zc = SHELL_Z0 + SHELL_H / 2
    shell = cube("shell", (0, 0, zc), (W, D, SHELL_H), plastic, 0.009, 5, R)
    sol = shell.modifiers.new("sol", "SOLIDIFY"); sol.thickness = 0.0025; sol.offset = -1
    shell.modifiers.move(2, 1)  # bevel -> solidify -> wn
    boolean(shell, cutter, "DIFFERENCE")
    # перенести материал декалей: координаты Object с центром крышки, перед на z=0 относительно центра (иконки чуть ниже середины)
    # логотип: хромированное кольцо, тёмный диск, 6 стеклянных кубиков + оранжевый центр
    lx, ly, lz = -0.075, -0.035, SHELL_Z0 + SHELL_H
    chrome = principled("chrome", (0.9, 0.9, 0.92), 0.12, 1.0)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.047, minor_radius=0.0028, location=(lx, ly, lz + 0.0005))
    ring = bpy.context.object; ring.data.materials.append(chrome); bpy.ops.object.shade_smooth(); ring.parent = R
    cylinder("logo_disc", (lx, ly, lz + 0.0006), 0.046, 0.0012, principled("logo_navy", srgb("141c2e"), 0.25, coat=1.0), parent=R, verts=64)
    gl = principled("logo_glass", srgb("7fd6cf"), 0.15); gb = gl.node_tree.nodes["Principled BSDF"]
    gb.inputs["Transmission Weight"].default_value = 0.6; gb.inputs["Emission Color"].default_value = (*srgb("4fb8b0"), 1); gb.inputs["Emission Strength"].default_value = 0.6
    for i in range(6):
        a = math.radians(90 + i * 60)
        c = cube("logo_cube", (lx + 0.026 * math.cos(a), ly + 0.026 * math.sin(a), lz + 0.0025), (0.014, 0.010, 0.003), gl, 0.0006, 2, R)
        c.rotation_euler.z = a + math.pi / 2
    cube("logo_core", (lx, ly, lz + 0.003), (0.010, 0.010, 0.004), emissive("logo_red", srgb("e8401c"), 1.5), 0.0006, 2, R)
    for p in (ring,):
        boolean(p, cutter, "DIFFERENCE")

    # антенны: шарнир + лопатка; непрозрачная копия (вне разреза) и стеклянная (в разрезе)
    white = principled("ant_white", srgb("cdc8bd"), 0.4)
    glass = glass_antenna_material()
    brass = principled("brass", srgb("b88a3c"), 0.3, 1.0)
    collar = principled("collar", srgb("f0efe8"), 0.5)
    wire_m = principled("coax", (0.02, 0.02, 0.02), 0.5)
    # (x, y, z-шарнира, наклон вбок, наклон назад, ось шарнира 'x' — сзади, 'y' — сбоку)
    ANT = [(-W / 2 - 0.006, -0.06, 0.03, -0.32, 0.0, "y"),
           (-0.105, D / 2 + 0.004, 0.032, -0.10, -0.08, "x"),
           (-0.025, D / 2 + 0.004, 0.032, -0.03, -0.08, "x"),
           (0.045, D / 2 + 0.004, 0.032, 0.03, -0.08, "x"),
           (0.115, D / 2 + 0.004, 0.032, 0.10, -0.08, "x"),
           (W / 2 + 0.006, 0.06, 0.03, 0.32, 0.0, "y")]
    L = 0.205
    for i, (x, y, z, side, back, axis) in enumerate(ANT):
        piv = bpy.data.objects.new(f"ant{i}", None); bpy.context.collection.objects.link(piv); piv.parent = R
        piv.location = (x, y, z); piv.rotation_euler = (back, side, 0)
        hinge = cylinder(f"hinge{i}", (0, 0, 0), 0.0105, 0.028, white, rot=(0, math.pi / 2, 0) if axis == "x" else (math.pi / 2, 0, 0), parent=piv, bevel=0.002)
        paddle_o = cube(f"paddle{i}", (0, 0, L / 2 + 0.008), (0.024, 0.011, L), white, 0.0052, 6, piv)
        paddle_g = cube(f"paddle_glass{i}", (0, 0, L / 2 + 0.008), (0.024, 0.011, L), glass, 0.0052, 6, piv)
        cyl_g = cylinder(f"hinge_glass{i}", (0, 0, 0), 0.0105, 0.028, collar, rot=hinge.rotation_euler[:], parent=piv, bevel=0.002)
        cylinder(f"ant_wire{i}", (0, 0, 0.07), 0.0011, 0.13, wire_m, parent=piv, verts=12)
        cylinder(f"ant_brass{i}", (0, 0, 0.115), 0.0022, 0.055, brass, parent=piv, verts=16)
        cylinder(f"ant_collar{i}", (0, 0, 0.143), 0.0032, 0.006, collar, parent=piv, verts=16)
        boolean(paddle_o, cutter, "DIFFERENCE"); boolean(hinge, cutter, "DIFFERENCE")
        boolean(paddle_g, cutter, "INTERSECT"); boolean(cyl_g, cutter, "INTERSECT")

    # плата и детали
    PW, PD = 0.27, 0.19
    pz = TRAY_H + 0.0015
    pcb = cube("pcb", (0.0, 0.0, pz), (PW, PD, 0.0016), pcb_material(), 0.0004, 1, R)
    lay = json.load(open(os.path.join(TEX, "pcb_layout.json")))
    def uv(u, v): return (-PW / 2 + u * PW, PD / 2 - v * PD)
    top = pz + 0.0008
    # мелочь — одним мешем на материал
    def batch(name, items, m):
        me = bpy.data.meshes.new(name); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.parent = R
        bm = bmesh.new()
        for (x, y, sx, sy, sz) in items:
            g = bmesh.ops.create_cube(bm, size=1.0)
            bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=g["verts"]); bmesh.ops.translate(bm, vec=(x, y, top + sz / 2), verts=g["verts"])
        bm.to_mesh(me); bm.free(); me.materials.append(m)
        return o
    random.seed(5)
    tan, dark, ends = [], [], []
    for (u, v, rot, kind) in lay["smd"]:
        x, y = uv(u, v)
        if kind in "rc":
            sx, sy, sz = (0.0019, 0.0010, 0.0007) if kind == "r" else (0.0021, 0.0012, 0.0011)
        else:
            sx, sy, sz = 0.0026, 0.0018, 0.0010
        if rot: sx, sy = sy, sx
        (tan if kind == "c" else dark).append((x, y, sx, sy, sz))
    batch("smd_caps", tan, principled("cap_tan", srgb("b48a52"), 0.45))
    batch("smd_dark", dark, principled("smd_black", srgb("1d1d1f"), 0.35))
    batch("small_ic", [(*uv(u, v), 0.008, 0.008, 0.0014) for (u, v, r) in lay["small_ic"]], principled("ic_black", srgb("232426"), 0.3))
    batch("inductors", [(*uv(u, v), 0.0085, 0.0085, 0.006) for (u, v) in lay["inductors"]], principled("ind", srgb("2a2b2d"), 0.5))
    jacks = batch("jacks", [(*uv(u, v), 0.017, 0.02, 0.013) for (u, v) in lay["jacks"]], principled("jack", srgb("2c3036"), 0.4))
    leds = batch("pcb_leds", [(*uv(u, v), 0.003, 0.0018, 0.0012) for (u, v) in lay["leds"]], emissive("pcb_led", srgb("7cc8ff"), 8))
    bga_m = image_material("bga", "bga.png", 0.35, 0.6)
    for (u, v, s) in lay["bga"]:
        x, y = uv(u, v); size = s * PW
        cube("bga", (x, y, top + 0.0008), (size, size, 0.0016), bga_m, 0.0004, 1, R)
    cpu_m = image_material("cpu", "cpu.png", 0.3, 0.7)
    for (u, v, s) in lay["cpu"]:
        x, y = uv(u, v); size = s * PW
        cube("cpu_sub", (x, y, top + 0.0004), (size * 1.25, size * 1.25, 0.0008), principled("cpu_sub", srgb("1f5a2c"), 0.4), 0.0002, 1, R)
        cube("cpu", (x, y, top + 0.0014), (size, size, 0.0012), cpu_m, 0.0004, 1, R)
    # кабели к антеннам 2..4 (в разрезе)
    for i, (sx_, sy_) in ((2, (-0.02, 0.06)), (3, (0.05, 0.03)), (4, (0.11, 0.02))):
        x, y, z = ANT[i][:3]
        cd = bpy.data.curves.new(f"cable{i}", "CURVE"); cd.dimensions = "3D"; cd.bevel_depth = 0.0012; cd.bevel_resolution = 3
        sp = cd.splines.new("BEZIER"); sp.bezier_points.add(1)
        p0, p1 = sp.bezier_points
        p0.co = (sx_, sy_, top + 0.002); p0.handle_left_type = p0.handle_right_type = "AUTO"
        p1.co = (x, y - 0.008, z); p1.handle_left_type = p1.handle_right_type = "AUTO"
        co = bpy.data.objects.new(f"cable{i}", cd); bpy.context.collection.objects.link(co); co.parent = R
        cd.materials.append(wire_m if i != 2 else collar)
    return R, cutter
