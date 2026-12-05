# Тест 01: копия открывающего шота Exploded Works (роутер -> разрез -> отъезд -> волны WiFi)
# Запуск: blender -b -P scene.py -- [still FRAME | anim] [out_dir]
import bpy, math, sys, os
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
MODE = argv[0] if argv else "still"
FRAME = int(argv[1]) if MODE == "still" and len(argv) > 1 else 60
OUT = os.path.abspath(argv[2]) if len(argv) > 2 else "C:/dev/projects/youtube-video/production/EW/test01/out"
FPS, END = 24, 360
ROUTER = Vector((1.6, -0.2, 0.80))

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.fps = FPS; S.frame_start = 1; S.frame_end = END

# ---------- материалы ----------
MATS = {}
def mat(name, color, rough=0.5, metal=0.0, emit=None, estr=0.0, alpha=1.0, trans=0.0):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1)
        b.inputs["Emission Strength"].default_value = estr
    if alpha < 1:
        b.inputs["Alpha"].default_value = alpha
    if trans:
        b.inputs["Transmission Weight"].default_value = trans
    MATS[name] = m
    return m

def srgb(h):
    h = h.lstrip("#"); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)

def box(name, loc, size, m, bevel=0.02, seg=3, parent=None):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    o = bpy.context.object; o.name = name
    o.scale = (size[0] / 2, size[1] / 2, size[2] / 2)
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        md = o.modifiers.new("bv", "BEVEL"); md.width = bevel; md.segments = seg; md.limit_method = "ANGLE"
    o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth = True
    if parent: o.parent = parent
    return o

def cyl(name, loc, r, h, m, rot=(0, 0, 0), verts=32, bevel=0.0):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=loc, rotation=rot, vertices=verts)
    o = bpy.context.object; o.name = name; o.data.materials.append(m)
    if bevel:
        md = o.modifiers.new("bv", "BEVEL"); md.width = bevel; md.segments = 3; md.limit_method = "ANGLE"
    bpy.ops.object.shade_smooth()
    return o

# палитра с кадров эталона
C = dict(wall=srgb("e9e1d3"), floor=srgb("a8693a"), wood=srgb("b06a35"), sofa=srgb("2e333b"),
         sofa_back=srgb("b8925a"), white=srgb("eeeeea"), orange=srgb("e0622d"), navy=srgb("1f2a44"),
         pcb=srgb("2f7a3a"), chip=srgb("26292c"), pot=srgb("1c1c1e"), leaf=srgb("3f6b2a"))

M = dict(wall=mat("wall", C["wall"], 0.9), wood=mat("wood", C["wood"], 0.45),
         sofa=mat("sofa", C["sofa"], 0.95), sofa_back=mat("sofaback", C["sofa_back"], 0.9),
         white=mat("plastic", C["white"], 0.35), orange=mat("orange", C["orange"], 0.6),
         navy=mat("navy", C["navy"], 0.5), pcb=mat("pcb", C["pcb"], 0.4), chip=mat("chip", C["chip"], 0.3, 0.2),
         pot=mat("pot", C["pot"], 0.6), leaf=mat("leaf", C["leaf"], 0.5), metal=mat("metal", (0.6, 0.6, 0.6), 0.3, 1),
         glass=mat("glass", (1, 1, 1), 0.05, trans=1.0), black=mat("black", (0.01, 0.01, 0.012), 0.3))

# пол — доски процедурно
def floor_mat():
    m = bpy.data.materials.new("planks"); m.use_nodes = True; nt = m.node_tree
    b = nt.nodes["Principled BSDF"]; b.inputs["Roughness"].default_value = 0.4
    tc = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (1, 6, 1)
    br = nt.nodes.new("ShaderNodeTexBrick"); br.inputs["Scale"].default_value = 1.2
    br.inputs["Color1"].default_value = (*C["floor"], 1)
    br.inputs["Color2"].default_value = (*[c * 0.8 for c in C["floor"]], 1)
    br.inputs["Mortar"].default_value = (*[c * 0.45 for c in C["floor"]], 1)
    br.inputs["Mortar Size"].default_value = 0.006
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"]); nt.links.new(mp.outputs["Vector"], br.inputs["Vector"])
    nt.links.new(br.outputs["Color"], b.inputs["Base Color"])
    return m
M["floor"] = floor_mat()
def wood_mat(name, base):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree
    b = nt.nodes["Principled BSDF"]; b.inputs["Roughness"].default_value = 0.35
    tc = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1, 12, 1)
    wv = nt.nodes.new("ShaderNodeTexWave"); wv.inputs["Scale"].default_value = 3; wv.inputs["Distortion"].default_value = 6
    wv.inputs["Detail"].default_value = 3
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"]); nt.links.new(mp.outputs["Vector"], wv.inputs["Vector"])
    cr = nt.nodes.new("ShaderNodeValToRGB")
    cr.color_ramp.elements[0].color = (*[c * 0.72 for c in base], 1); cr.color_ramp.elements[1].color = (*base, 1)
    nt.links.new(wv.outputs["Fac"], cr.inputs["Fac"]); nt.links.new(cr.outputs["Color"], b.inputs["Base Color"])
    return m
def fabric_mat(name, base):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree
    b = nt.nodes["Principled BSDF"]; b.inputs["Roughness"].default_value = 0.95; b.inputs["Base Color"].default_value = (*base, 1)
    b.inputs["Sheen Weight"].default_value = 0.4
    tc = nt.nodes.new("ShaderNodeTexCoord"); ns = nt.nodes.new("ShaderNodeTexNoise"); ns.inputs["Scale"].default_value = 180
    nt.links.new(tc.outputs["Object"], ns.inputs["Vector"])
    bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.15
    nt.links.new(ns.outputs["Fac"], bp.inputs["Height"]); nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    return m
ASSETS = "C:/dev/projects/youtube-video/production/EW/assets"
def tex_mat(name, folder, tint, scale, rough_mul=1.0, bump=1.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (scale,) * 3
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    def ti(fn, nc):
        t = nt.nodes.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(f"{ASSETS}/{folder}/{fn}.jpg", check_existing=True)
        if nc: t.image.colorspace_settings.name = "Non-Color"
        t.projection = "BOX"; t.projection_blend = 0.2; nt.links.new(mp.outputs["Vector"], t.inputs["Vector"]); return t
    d, n, r = ti("diff", False), ti("nor", True), ti("rough", True)
    # перекраска: яркость текстуры x цвет-эталон
    bw = nt.nodes.new("ShaderNodeRGBToBW"); nt.links.new(d.outputs["Color"], bw.inputs["Color"])
    mul = nt.nodes.new("ShaderNodeMix"); mul.data_type = "RGBA"; mul.blend_type = "MULTIPLY"; mul.inputs["Factor"].default_value = 1.0
    mul.inputs["B"].default_value = (*tint, 1)
    gain = nt.nodes.new("ShaderNodeMath"); gain.operation = "MULTIPLY"; gain.inputs[1].default_value = 2.0
    nt.links.new(bw.outputs["Val"], gain.inputs[0]); nt.links.new(gain.outputs[0], mul.inputs["A"])
    nt.links.new(mul.outputs["Result"], b.inputs["Base Color"])
    rm = nt.nodes.new("ShaderNodeMath"); rm.operation = "MULTIPLY"; rm.inputs[1].default_value = rough_mul
    nt.links.new(r.outputs["Color"], rm.inputs[0]); nt.links.new(rm.outputs[0], b.inputs["Roughness"])
    nm = nt.nodes.new("ShaderNodeNormalMap"); nm.inputs["Strength"].default_value = bump
    nt.links.new(n.outputs["Color"], nm.inputs["Color"]); nt.links.new(nm.outputs["Normal"], b.inputs["Normal"])
    return m
M["wood"] = tex_mat("wood", "wood", srgb("b0662e"), 1.5, 0.7)
M["sofa"] = tex_mat("sofa", "linen", srgb("2e333b"), 3.0, 1.0, 0.6)
M["sofa_back"] = tex_mat("sofaback", "knit", srgb("b38a45"), 6.0, 1.0, 1.0)
M["floor"] = tex_mat("planks", "floor", srgb("a0602f"), 0.5, 0.8)


# ---------- комната ----------
box("floor", (0, 0, -0.05), (14, 12, 0.1), M["floor"], 0)
box("wall_back", (0, 5, 1.5), (14, 0.2, 3.2), M["wall"], 0)
box("wall_left", (-6, 0, 1.5), (0.2, 12, 3.2), M["wall"], 0)
bpy.ops.mesh.primitive_cube_add(location=(-6, 1.5, 1.6)); win = bpy.context.object; win.scale = (0.3, 0.9, 0.8); win.hide_render = True; win.display_type = "WIRE"
wb = bpy.data.objects["wall_left"].modifiers.new("win", "BOOLEAN"); wb.object = win
box("wall_right", (6, 0, 1.5), (0.2, 12, 3.2), M["wall"], 0)
box("ceiling", (0, 0, 3.1), (14, 12, 0.1), M["wall"], 0)
# ковёр
box("rug", (0, 0.6, 0.005), (4.5, 3.2, 0.01), mat("rug", srgb("2b3550"), 0.95), 0)

# диван (спинкой к камере, как в эталоне): серый, задняя панель горчичная
sofa = bpy.data.objects.new("sofa", None); bpy.context.collection.objects.link(sofa)
box("sofa_base", (0, -0.6, 0.25), (3.0, 1.0, 0.4), M["sofa"], 0.08, 4)
box("sofa_backrest", (0, -1.05, 0.62), (3.0, 0.3, 0.55), M["sofa"], 0.12, 5)
box("sofa_backpanel", (0, -1.22, 0.42), (3.0, 0.06, 0.62), M["sofa_back"], 0.03, 3)
for x in (-1.55, 1.55):
    box("sofa_arm", (x, -0.6, 0.45), (0.28, 1.05, 0.6), M["sofa"], 0.12, 5)
for x in (-0.75, 0.75):
    box("cushion", (x, -0.55, 0.5), (1.45, 0.85, 0.16), M["sofa"], 0.07, 5)
box("pillow", (-1.25, -0.85, 0.75), (0.45, 0.16, 0.38), M["orange"], 0.07, 5)

# консоль за диваном, на ней роутер, растение, книги
box("console_top", (1.2, -0.2 - 1.45 + 0.0, 0.74), (2.4, 0.45, 0.05), M["wood"], 0.01)
for x in (0.05, 2.35):
    box("console_leg", (x, -1.65, 0.37), (0.05, 0.4, 0.72), M["black"], 0.005)
ROUTER = Vector((1.6, -1.62, 0.765))
# растение
def leaf_mat():
    m = bpy.data.materials.new("leafband"); m.use_nodes = True; nt = m.node_tree
    b = nt.nodes["Principled BSDF"]; b.inputs["Roughness"].default_value = 0.45
    tc = nt.nodes.new("ShaderNodeTexCoord"); wv = nt.nodes.new("ShaderNodeTexWave"); wv.inputs["Scale"].default_value = 18
    wv.inputs["Distortion"].default_value = 2; wv.bands_direction = "Z"
    nt.links.new(tc.outputs["Object"], wv.inputs["Vector"])
    cr = nt.nodes.new("ShaderNodeValToRGB"); cr.color_ramp.elements[0].color = (*srgb("2c4f1c"), 1); cr.color_ramp.elements[1].color = (*srgb("5f8a3a"), 1)
    nt.links.new(wv.outputs["Fac"], cr.inputs["Fac"]); nt.links.new(cr.outputs["Color"], b.inputs["Base Color"])
    return m
LEAF = leaf_mat()
cyl("pot", (2.15, -1.62, 0.92), 0.14, 0.3, M["pot"], bevel=0.02)
for i in range(9):
    a = i / 9 * math.tau
    h = 0.55 + 0.12 * (i % 3)
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.045, radius2=0.004, depth=h, location=(2.15 + 0.05 * math.cos(a), -1.62 + 0.05 * math.sin(a), 1.06 + h / 2),
                                    rotation=(0.12 * math.sin(a), 0.12 * math.cos(a), a))
    o = bpy.context.object; o.scale = (0.6, 0.08, 1); o.data.materials.append(LEAF)
# стопка книг
for i, col in enumerate(("c23b2b", "e0b43a", "2a4fa0")):
    box("book", (2.45, -1.62, 0.79 + i * 0.045), (0.28, 0.2, 0.04), mat("b" + col, srgb(col), 0.6), 0.004)

# задняя стена: книжный шкаф, ТВ, постер, картина, кухня
shelf_x = -4.2
box("shelf", (shelf_x, 4.7, 1.1), (1.6, 0.35, 2.2), M["white"], 0.01)
import random; random.seed(3)
pal = ["c23b2b", "e0b43a", "2a4fa0", "3a8a4a", "e0622d", "6a3a8a", "e8e0d0", "1f2a44"]
for row in range(5):
    z = 0.12 + row * 0.42
    box("plank", (shelf_x, 4.55, z), (1.5, 0.32, 0.02), M["white"], 0)
    x = shelf_x - 0.72
    while x < shelf_x + 0.7:
        w = random.uniform(0.03, 0.06); h = random.uniform(0.25, 0.34)
        box("bk", (x + w / 2, 4.5, z + 0.01 + h / 2), (w, 0.24, h), mat("b" + random.choice(pal), srgb(random.choice(pal)), 0.6), 0.003)
        x += w + 0.004
# тумба и ТВ
box("tv_stand", (-0.8, 4.65, 0.3), (2.4, 0.45, 0.6), M["white"], 0.01)
box("tv", (-0.8, 4.87, 1.6), (1.6, 0.06, 0.92), M["black"], 0.01)
def tv_screen():
    m = bpy.data.materials.new("tvscreen"); m.use_nodes = True; nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord"); sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["Generated"], sep.inputs["Vector"])
    # небо сверху, зелёный холм снизу (волна), солнце кругом
    wave = nt.nodes.new("ShaderNodeMath"); wave.operation = "SINE"
    mx = nt.nodes.new("ShaderNodeMath"); mx.operation = "MULTIPLY"; mx.inputs[1].default_value = 4.0
    nt.links.new(sep.outputs["X"], mx.inputs[0]); nt.links.new(mx.outputs[0], wave.inputs[0])
    amp = nt.nodes.new("ShaderNodeMath"); amp.operation = "MULTIPLY_ADD"; amp.inputs[1].default_value = 0.06; amp.inputs[2].default_value = 0.42
    nt.links.new(wave.outputs[0], amp.inputs[0])
    cmp_ = nt.nodes.new("ShaderNodeMath"); cmp_.operation = "LESS_THAN"
    nt.links.new(sep.outputs["Z"], cmp_.inputs[0]); nt.links.new(amp.outputs[0], cmp_.inputs[1])
    mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"
    mix.inputs["A"].default_value = (*srgb("4a8fd8"), 1); mix.inputs["B"].default_value = (*srgb("1f6a2a"), 1)
    nt.links.new(cmp_.outputs[0], mix.inputs["Factor"])
    nt.links.new(mix.outputs["Result"], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = 1.2
    b.inputs["Base Color"].default_value = (0, 0, 0, 1)
    return m
box("tv_screen", (-0.8, 4.835, 1.6), (1.52, 0.01, 0.84), tv_screen(), 0)
cyl("sun", (-0.35, 4.82, 1.86), 0.07, 0.01, mat("sunm", (1, 1, 1), emit=srgb("f5e6b0"), estr=2), rot=(math.pi / 2, 0, 0))
# постер EXPLODED WORKS
box("poster", (-2.35, 4.88, 1.65), (0.6, 0.02, 0.85), M["navy"], 0)
cyl("poster_logo", (-2.35, 4.86, 1.8), 0.16, 0.01, M["orange"], rot=(math.pi / 2, 0, 0), verts=6)
box("frame", (0.75, 4.88, 1.75), (0.6, 0.03, 0.45), mat("frame", srgb("c99a3a"), 0.4), 0.005)
box("frame_in", (0.75, 4.865, 1.75), (0.52, 0.01, 0.37), mat("pic", srgb("3c5f8a"), 0.6), 0)
# кухня справа сзади
box("k_lower", (3.6, 4.6, 0.45), (3.2, 0.6, 0.9), M["navy"], 0.01)
box("k_top", (3.6, 4.6, 0.92), (3.25, 0.65, 0.04), M["white"], 0.005)
box("k_upper", (3.0, 4.75, 2.15), (1.2, 0.35, 0.7), M["white"], 0.01)
for i in range(4):
    box("k_up", (2.25 + i * 0.62, 4.75, 2.15), (0.6, 0.35, 0.7), M["white"], 0.01)
box("fridge", (5.5, 4.55, 1.0), (0.8, 0.7, 2.0), M["black"], 0.02)
box("kettle", (3.2, 4.6, 1.05), (0.18, 0.15, 0.22), M["black"], 0.04)
for i in range(6):
    box("jar", (2.4 + i * 0.12, 4.75, 1.0), (0.08, 0.08, 0.14), mat("j" + pal[i], srgb(pal[i]), 0.5), 0.02)
box("microwave", (3.9, 4.6, 1.1), (0.55, 0.38, 0.32), M["black"], 0.02)
box("hood", (4.3, 4.7, 2.2), (0.55, 0.4, 0.5), M["black"], 0.01)
# торшер с тёплым светом
cyl("lamp_pole", (-2.2, 0.8, 0.8), 0.015, 1.6, M["black"])
bpy.ops.mesh.primitive_cone_add(radius1=0.25, radius2=0.15, depth=0.3, location=(-2.2, 0.8, 1.65))
o = bpy.context.object; o.data.materials.append(mat("shade", srgb("f2e6cc"), 0.8, trans=0.4))
# подвес над кухней
cyl("pendant", (3.6, 3.6, 2.5), 0.15, 0.2, M["black"])

# ---------- роутер (детальный, модуль router.py) ----------
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib, router as RT; importlib.reload(RT)
ROUTER_OBJ, cutter = RT.build(ROUTER)
ROUTER = ROUTER + Vector((0, 0, 0.06))  # источник волн — середина антенн


def linearize(idb):
    ad = idb.animation_data
    if not ad or not ad.action: return
    act = ad.action
    curves = []
    if hasattr(act, "fcurves"): curves = list(act.fcurves)
    else:
        for l in act.layers:
            for st in l.strips:
                for cb in st.channelbags: curves += list(cb.fcurves)
    for fc in curves:
        for k in fc.keyframe_points: k.interpolation = "LINEAR"
# ---------- волны WiFi ----------
# 1) светящиеся линии на всех поверхностях: полосы по расстоянию до роутера, бегут наружу
WAVE_START = 200
def add_wave_lines(m):
    if not m.use_nodes: return
    nt = m.node_tree; b = nt.nodes.get("Principled BSDF")
    if b is None: return
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    d = nt.nodes.new("ShaderNodeVectorMath"); d.operation = "DISTANCE"; d.inputs[1].default_value = ROUTER
    nt.links.new(geo.outputs["Position"], d.inputs[0])
    t = nt.nodes.new("ShaderNodeValue"); t.name = "wave_t"
    t.outputs[0].default_value = 0; t.outputs[0].keyframe_insert("default_value", frame=WAVE_START)
    t.outputs[0].default_value = (END - WAVE_START) / FPS * 0.6; t.outputs[0].keyframe_insert("default_value", frame=END); linearize(nt)
    sub = nt.nodes.new("ShaderNodeMath"); sub.operation = "SUBTRACT"
    nt.links.new(d.outputs["Value"], sub.inputs[0]); nt.links.new(t.outputs[0], sub.inputs[1])
    # фронт: линии только позади фронта (d < t)
    front = nt.nodes.new("ShaderNodeMath"); front.operation = "LESS_THAN"
    nt.links.new(d.outputs["Value"], front.inputs[0]); nt.links.new(t.outputs[0], front.inputs[1])
    fr = nt.nodes.new("ShaderNodeMath"); fr.operation = "PINGPONG"; fr.inputs[1].default_value = 0.15
    nt.links.new(sub.outputs[0], fr.inputs[0])
    sharp = nt.nodes.new("ShaderNodeMapRange"); sharp.inputs["From Min"].default_value = 0.007; sharp.inputs["From Max"].default_value = 0.0
    nt.links.new(fr.outputs[0], sharp.inputs["Value"])
    fade = nt.nodes.new("ShaderNodeMapRange"); fade.inputs["From Min"].default_value = 0.0; fade.inputs["From Max"].default_value = 4.0
    fade.inputs["To Min"].default_value = 1.0; fade.inputs["To Max"].default_value = 0.25
    nt.links.new(d.outputs["Value"], fade.inputs["Value"])
    m1 = nt.nodes.new("ShaderNodeMath"); m1.operation = "MULTIPLY"
    nt.links.new(sharp.outputs["Result"], m1.inputs[0]); nt.links.new(front.outputs[0], m1.inputs[1])
    m2 = nt.nodes.new("ShaderNodeMath"); m2.operation = "MULTIPLY"
    nt.links.new(m1.outputs[0], m2.inputs[0]); nt.links.new(fade.outputs["Result"], m2.inputs[1])
    em = nt.nodes.new("ShaderNodeEmission"); em.inputs["Color"].default_value = (0.7, 0.9, 1.0, 1); em.inputs["Strength"].default_value = 4
    add = nt.nodes.new("ShaderNodeMixShader")
    out = nt.nodes["Material Output"]
    nt.links.new(m2.outputs[0], add.inputs["Fac"]); nt.links.new(b.outputs[0], add.inputs[1]); nt.links.new(em.outputs[0], add.inputs[2])
    nt.links.new(add.outputs[0], out.inputs["Surface"])

for m in list(bpy.data.materials):
    if m.name not in ("tvscreen", "led", "sunm", "glass", "antenna_glass", "rim_orange", "cut_glow", "pcb_led", "logo_red"):
        add_wave_lines(m)

# 2) полупрозрачные сферы-оболочки со светящимся краем (френель), растут из роутера
def shell_mat():
    m = bpy.data.materials.new("wave_shell"); m.use_nodes = True; nt = m.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    out = nt.nodes.new("ShaderNodeOutputMaterial"); lw = nt.nodes.new("ShaderNodeLayerWeight"); lw.inputs["Blend"].default_value = 0.5
    pw = nt.nodes.new("ShaderNodeMapRange"); pw.inputs["From Min"].default_value = 0.9; pw.inputs["From Max"].default_value = 0.985
    pw.interpolation_type = "SMOOTHSTEP"
    nt.links.new(lw.outputs["Facing"], pw.inputs["Value"])
    em = nt.nodes.new("ShaderNodeEmission"); em.inputs["Color"].default_value = (0.75, 0.92, 1, 1); em.inputs["Strength"].default_value = 6
    tr = nt.nodes.new("ShaderNodeBsdfTransparent"); mx = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(pw.outputs["Result"], mx.inputs["Fac"]); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(em.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], out.inputs["Surface"])
    return m
SM = shell_mat()
N_SHELLS, PERIOD = 14, 12
for i in range(N_SHELLS):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=1, location=ROUTER)
    s = bpy.context.object; s.name = f"shell{i}"; s.data.materials.append(SM); bpy.ops.object.shade_smooth()
    s.visible_shadow = False
    f0 = WAVE_START + i * PERIOD
    s.scale = (0.01,) * 3; s.keyframe_insert("scale", frame=f0)
    s.scale = (3.0,) * 3; s.keyframe_insert("scale", frame=f0 + 120)
    s.hide_render = True; s.keyframe_insert("hide_render", frame=f0 + 121)
    s.hide_render = True; s.keyframe_insert("hide_render", frame=f0 - 1)
    s.hide_render = False; s.keyframe_insert("hide_render", frame=f0)
    linearize(s)

# ---------- свет ----------
w = S.world or bpy.data.worlds.new("w"); S.world = w; w.use_nodes = True
w.node_tree.nodes["Background"].inputs["Color"].default_value = (*srgb("c9b79a"), 1)
w.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.12
env = w.node_tree.nodes.new("ShaderNodeTexEnvironment"); env.image = bpy.data.images.load("C:/dev/projects/youtube-video/production/EW/assets/studio.hdr")
w.node_tree.links.new(env.outputs["Color"], w.node_tree.nodes["Background"].inputs["Color"])
def light(kind, loc, energy, color, size=1.0, rot=(0, 0, 0)):
    bpy.ops.object.light_add(type=kind, location=loc, rotation=rot)
    l = bpy.context.object.data; l.energy = energy; l.color = color
    if kind == "AREA": l.size = size
    if kind == "POINT": l.shadow_soft_size = size
    return bpy.context.object
light("AREA", (-5.5, 1, 2.0), 600, srgb("ffd9a8"), 2.5, (0, -math.pi / 2, 0))  # окно слева, тёплое
light("AREA", (0, 0, 2.95), 60, srgb("fff1dc"), 4)  # потолок мягко
sun = light("SUN", (0, 0, 5), 2.0, srgb("ffc98a"), rot=(math.radians(60), 0, math.radians(-70))); sun.data.angle = math.radians(2)
light("POINT", (-2.2, 0.8, 1.6), 90, srgb("ffb96a"), 0.15)  # торшер
light("POINT", (3.6, 3.6, 2.35), 40, srgb("ffc27a"), 0.1)  # подвес
light("AREA", (1.6, -3.5, 2.2), 120, srgb("fff4e6"), 1.5, (math.radians(55), 0, 0))  # ключ на роутер

bpy.context.preferences.edit.keyframe_new_interpolation_type = 'BEZIER'
# ---------- камера: крупно роутер -> отъезд -> облёт над диваном ----------
bpy.ops.object.camera_add(); cam = bpy.context.object; S.camera = cam
cam.data.lens = 32; cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = 4.0
tgt = bpy.data.objects.new("cam_tgt", None); bpy.context.collection.objects.link(tgt)
tc = cam.constraints.new("TRACK_TO"); tc.target = tgt; tc.track_axis = "TRACK_NEGATIVE_Z"; tc.up_axis = "UP_Y"
cam.data.dof.focus_object = tgt
B0 = Vector((1.6, -1.62, 0.765))
keys = [  # кадр, позиция камеры, точка взгляда (подогнано по кадрам эталона 0.5 / 3.5 / 5 / 7 / 10 с)
    (1, B0 + Vector((-0.30, -0.42, 0.20)), B0 + Vector((0.03, 0.0, 0.03))),
    (60, B0 + Vector((-0.24, -0.38, 0.17)), B0 + Vector((0.04, 0.0, 0.03))),
    (84, B0 + Vector((-0.12, -0.40, 0.16)), B0 + Vector((0.02, 0.02, 0.04))),
    (120, B0 + Vector((-0.05, -0.62, 0.28)), B0 + Vector((0.0, 0.8, 0.25))),
    (168, B0 + Vector((0.10, -1.60, 0.55)), B0 + Vector((-0.5, 3.0, 0.4))),
    (215, B0 + Vector((0.35, -0.75, 0.55)), B0 + Vector((-1.0, 3.0, -0.2))),
    (360, B0 + Vector((0.20, -0.85, 0.60)), B0 + Vector((-1.2, 3.0, -0.2))),
]
for f, p, t in keys:
    cam.location = p; cam.keyframe_insert("location", frame=f)
    tgt.location = t; tgt.keyframe_insert("location", frame=f)

# ---------- рендер ----------
S.render.engine = "CYCLES"
prefs = bpy.context.preferences.addons["cycles"].preferences
try:
    prefs.compute_device_type = "OPTIX"; prefs.get_devices()
    for d in prefs.devices: d.use = True
    S.cycles.device = "GPU"
except Exception as e:
    print("GPU fail", e)
S.cycles.samples = int(os.environ.get("SAMPLES", 96)); S.cycles.use_denoising = True
S.cycles.denoiser = "OPTIX" if S.cycles.device == "GPU" else "OPENIMAGEDENOISE"
S.cycles.max_bounces = 6; S.cycles.transparent_max_bounces = 64
S.use_nodes = True
try:
    ct = S.compositing_node_group
except AttributeError:
    ct = None
if ct is None:
    try:
        ct = bpy.data.node_groups.new("comp", "CompositorNodeTree"); S.compositing_node_group = ct
        ri = ct.nodes.new("CompositorNodeRLayers"); gl = ct.nodes.new("CompositorNodeGlare")
        out = ct.nodes.new("NodeGroupOutput"); ct.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
        try: gl.glare_type = "FOG_GLOW"
        except Exception: gl.inputs["Type"].default_value = "Fog Glow"
        for k, v in (("Threshold", 0.9), ("Strength", 0.35), ("Size", 0.6)):
            if k in gl.inputs: gl.inputs[k].default_value = v
        ct.links.new(ri.outputs["Image"], gl.inputs["Image"]); ct.links.new(gl.outputs["Image"], out.inputs[0])
    except Exception as e:
        print("COMP fail", e)
S.render.resolution_x, S.render.resolution_y = 1280, 720
S.view_settings.view_transform = "AgX"; S.view_settings.look = "AgX - Medium High Contrast"; S.view_settings.exposure = -0.25
S.render.film_transparent = False
os.makedirs(OUT, exist_ok=True)
if MODE == "still":
    S.frame_set(FRAME); S.render.filepath = os.path.join(OUT, f"still_{FRAME:04d}.png")
    bpy.ops.render.render(write_still=True)
else:
    S.render.image_settings.file_format = "PNG"; S.render.filepath = os.path.join(OUT, "f_")
    bpy.ops.render.render(animation=True)
