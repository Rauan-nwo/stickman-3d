"""T001 обложка по образцу Hidden Mechanic (карандаш): без текста, «плохо vs хорошо» лицом друг к другу,
синий фон со свечением в центре. Слева угольный тост, справа золотой.  blender -b -P thumb_scene.py"""
import bpy, bmesh, math, os
from mathutils import Vector
OUT = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.engine = "CYCLES"; S.cycles.samples = 128; S.cycles.use_denoising = True
try:
    S.cycles.device = "GPU"; bpy.context.preferences.addons["cycles"].preferences.compute_device_type = "OPTIX"
    bpy.context.preferences.addons["cycles"].preferences.get_devices()
    for d in bpy.context.preferences.addons["cycles"].preferences.devices: d.use = True
except Exception: pass
S.view_settings.view_transform = "Standard"; S.view_settings.exposure = 0.0
S.render.resolution_x, S.render.resolution_y = 1920, 1080

def lin(h): return tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4))

def bread_mat(name, c_center, c_edge, c_spot, rough=0.85, bump=0.6):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 60; nz.inputs["Detail"].default_value = 12
    nz2 = nt.nodes.new("ShaderNodeTexNoise"); nz2.inputs["Scale"].default_value = 4; nz2.inputs["Detail"].default_value = 4
    vo = nt.nodes.new("ShaderNodeTexVoronoi"); vo.inputs["Scale"].default_value = 90
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"]); nt.links.new(tc.outputs["Object"], nz2.inputs["Vector"]); nt.links.new(tc.outputs["Object"], vo.inputs["Vector"])
    # к центру светлее (радиальный градиент по объекту)
    gr = nt.nodes.new("ShaderNodeTexGradient"); gr.gradient_type = "SPHERICAL"
    mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1.9, 1.9, 1.9)
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"]); nt.links.new(mp.outputs[0], gr.inputs["Vector"])
    r1 = nt.nodes.new("ShaderNodeValToRGB"); r1.color_ramp.elements[0].color = (*lin(c_edge), 1); r1.color_ramp.elements[1].color = (*lin(c_center), 1)
    r1.color_ramp.elements[1].position = 0.55
    mx = nt.nodes.new("ShaderNodeMath"); mx.operation = "ADD"; nt.links.new(gr.outputs["Fac"], mx.inputs[0])
    sh = nt.nodes.new("ShaderNodeMath"); sh.operation = "MULTIPLY"; sh.inputs[1].default_value = 0.35; nt.links.new(nz2.outputs["Fac"], sh.inputs[0])
    sb = nt.nodes.new("ShaderNodeMath"); sb.operation = "SUBTRACT"; sb.inputs[1].default_value = 0.17; nt.links.new(sh.outputs[0], sb.inputs[0])
    nt.links.new(sb.outputs[0], mx.inputs[1]); nt.links.new(mx.outputs[0], r1.inputs["Fac"])
    # тёмные поры
    r2 = nt.nodes.new("ShaderNodeValToRGB"); r2.color_ramp.elements[0].position = 0.0; r2.color_ramp.elements[1].position = 0.18
    nt.links.new(vo.outputs["Distance"], r2.inputs["Fac"])
    mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"; mix.blend_type = "MULTIPLY"; mix.inputs["Factor"].default_value = 0.55
    nt.links.new(r1.outputs["Color"], mix.inputs[6]); nt.links.new(r2.outputs["Color"], mix.inputs[7])
    sp = nt.nodes.new("ShaderNodeMix"); sp.data_type = "RGBA"; sp.inputs[7].default_value = (*lin(c_spot), 1)
    rs = nt.nodes.new("ShaderNodeValToRGB"); rs.color_ramp.elements[0].position = 0.55; rs.color_ramp.elements[1].position = 0.75
    nt.links.new(nz.outputs["Fac"], rs.inputs["Fac"]); nt.links.new(rs.outputs["Color"], sp.inputs["Factor"])
    nt.links.new(mix.outputs[2], sp.inputs[6]); nt.links.new(sp.outputs[2], b.inputs["Base Color"])
    bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump; bp.inputs["Distance"].default_value = 0.02
    nt.links.new(vo.outputs["Distance"], bp.inputs["Height"]); nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    b.inputs["Roughness"].default_value = rough
    return m

def plain(name, hexc, rough=0.7):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*lin(hexc), 1); b.inputs["Roughness"].default_value = rough
    nt = m.node_tree; nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 40; nz.inputs["Detail"].default_value = 10
    bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.5
    nt.links.new(nz.outputs["Fac"], bp.inputs["Height"]); nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    return m

def profile(scale=1.0, n=160):
    """контур ломтика тостового хлеба в XZ: прямоугольный низ со скруглёнными углами + широкая шапка сверху"""
    C = [(-0.44, -0.50), (-0.30, -0.53), (0.0, -0.535), (0.30, -0.53), (0.44, -0.50), (0.47, -0.30), (0.46, 0.0), (0.45, 0.14),
         (0.53, 0.22), (0.55, 0.34), (0.47, 0.47), (0.25, 0.54), (0.0, 0.555), (-0.25, 0.54), (-0.47, 0.47), (-0.55, 0.34),
         (-0.53, 0.22), (-0.45, 0.14), (-0.46, 0.0), (-0.47, -0.30)]
    m = len(C); pts = []
    for i in range(n):
        u = i / n * m; k = int(u); t = u - k
        p0, p1, p2, p3 = (C[(k - 1) % m], C[k % m], C[(k + 1) % m], C[(k + 2) % m])
        f = lambda a, b, c, d: 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t ** 3)
        pts.append((f(p0[0], p1[0], p2[0], p3[0]) * scale, f(p0[1], p1[1], p2[1], p3[1]) * scale))
    return pts
def slab(name, pts, th, m, loc, rot):
    bm = bmesh.new(); vb = [bm.verts.new((x, -th / 2, z)) for x, z in pts]; vt = [bm.verts.new((x, th / 2, z)) for x, z in pts]
    bm.faces.new(vb); bm.faces.new(vt[::-1])
    for i in range(len(pts)): j = (i + 1) % len(pts); bm.faces.new((vb[j], vb[i], vt[i], vt[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); S.collection.objects.link(o)
    bv = o.modifiers.new("b", "BEVEL"); bv.width = 0.03; bv.segments = 4; bv.limit_method = "ANGLE"
    o.data.materials.append(m); o.location = loc; o.rotation_euler = rot
    for p in o.data.polygons: p.use_smooth = True
    return o

def toast(tag, loc, rot, crumb, crust):
    slab(tag + "_crust", profile(1.0), 0.16, crust, loc, rot)
    slab(tag + "_crumb", profile(0.9), 0.17, crumb, loc, rot)

BURNT = bread_mat("burnt", "1c120d", "060404", "020202", rough=0.55, bump=1.2)
GOLD = bread_mat("gold", "e8a24a", "a85a1c", "8a4512", rough=0.75, bump=0.7)
CR_B = plain("crust_b", "020202", 0.92); CR_G = plain("crust_g", "7a3c0e", 0.7)
# слева — уголь, справа — золото; повёрнуты друг к другу, как карандаши
toast("L", (-0.78, 0, 0), (0, 0, math.radians(-30)), BURNT, CR_B)
toast("R", (0.78, 0, 0), (0, 0, math.radians(30)), GOLD, CR_G)

# фон: синий со светлым пятном в центре (как у карандаша)
bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 6, 0), rotation=(math.pi / 2, 0, 0))
o = bpy.context.active_object; m = bpy.data.materials.new("bg"); m.use_nodes = True; nt = m.node_tree
for n in list(nt.nodes): nt.nodes.remove(n)
out = nt.nodes.new("ShaderNodeOutputMaterial"); em = nt.nodes.new("ShaderNodeEmission")
tc = nt.nodes.new("ShaderNodeTexCoord"); gr = nt.nodes.new("ShaderNodeTexGradient"); gr.gradient_type = "SPHERICAL"
mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (0.30, 0.42, 1)
cr = nt.nodes.new("ShaderNodeValToRGB"); e = cr.color_ramp.elements
e[0].color = (0.004, 0.06, 0.40, 1); e[1].color = (0.85, 0.97, 1.0, 1); e[1].position = 0.95
e.new(0.55).color = (0.03, 0.30, 0.95, 1)
nt.links.new(tc.outputs["Object"], mp.inputs["Vector"]); nt.links.new(mp.outputs[0], gr.inputs["Vector"]); nt.links.new(gr.outputs["Color"], cr.inputs["Fac"])
nt.links.new(cr.outputs["Color"], em.inputs["Color"]); nt.links.new(em.outputs[0], out.inputs["Surface"]); o.data.materials.append(m)
w = bpy.data.worlds.new("w"); S.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs["Color"].default_value = (0.3, 0.45, 0.7, 1)
w.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.5

for loc, en, sz in (((-2.5, -4, 3), 700, 3), ((2.5, -4, 3), 700, 3), ((0, -3, -2), 200, 4), ((0, 2, 3), 500, 2)):
    l = bpy.data.lights.new("l", "AREA"); l.energy = en; l.size = sz; ob = bpy.data.objects.new("l", l); S.collection.objects.link(ob); ob.location = loc
    ob.rotation_euler = (Vector((0, 0, 0.1)) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()

c = bpy.data.cameras.new("c"); c.lens = 50; co = bpy.data.objects.new("c", c); S.collection.objects.link(co); S.camera = co
co.location = (0, -3.95, 0.3); co.rotation_euler = (Vector((0, 0, 0.12)) - Vector(co.location)).to_track_quat("-Z", "Y").to_euler()
S.render.filepath = os.path.join(OUT, "thumb_raw.png"); bpy.ops.render.render(write_still=True); print("[thumb] ok")
