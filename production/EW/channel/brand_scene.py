"""Оформление канала Smarter Inside: знак (рентген-куб с шестернями) и обложка (бытовые предметы в рентгене).
blender -b -P brand_scene.py -- avatar|banner"""
import bpy, bmesh, math, os, sys
from mathutils import Vector
MODE = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else "avatar"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "out"); os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.engine = "BLENDER_EEVEE"
S.eevee.taa_render_samples = 64
try: S.eevee.use_raytracing = True
except Exception: pass
S.view_settings.view_transform = "Standard"; S.view_settings.look = "None"; S.view_settings.exposure = -0.3

def mat_glossy(name, hexc, rough=0.25, emit=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    c = tuple(int(hexc[i:i + 2], 16) / 255 for i in (0, 2, 4)); c = tuple(x ** 2.2 for x in c)
    b.inputs["Base Color"].default_value = (*c, 1); b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = 0.0
    if emit:
        b.inputs["Emission Color"].default_value = (*c, 1); b.inputs["Emission Strength"].default_value = emit
    return m

def mat_xray():
    g = bpy.data.materials.new("xray"); g.use_nodes = True; nt = g.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    out = nt.nodes.new("ShaderNodeOutputMaterial"); tr = nt.nodes.new("ShaderNodeBsdfTransparent")
    gl = nt.nodes.new("ShaderNodeBsdfGlossy"); gl.inputs["Roughness"].default_value = 0.05
    em = nt.nodes.new("ShaderNodeEmission"); em.inputs["Color"].default_value = (0.45, 0.85, 1.0, 1); em.inputs["Strength"].default_value = 4.0
    lw = nt.nodes.new("ShaderNodeLayerWeight"); lw.inputs["Blend"].default_value = 0.3
    mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = 0.35; mr.inputs["From Max"].default_value = 0.95
    a1 = nt.nodes.new("ShaderNodeMixShader"); a1.inputs["Fac"].default_value = 0.03
    a2 = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(tr.outputs[0], a1.inputs[1]); nt.links.new(gl.outputs[0], a1.inputs[2])
    nt.links.new(lw.outputs["Facing"], mr.inputs["Value"]); nt.links.new(mr.outputs["Result"], a2.inputs["Fac"])
    nt.links.new(a1.outputs[0], a2.inputs[1]); nt.links.new(em.outputs[0], a2.inputs[2]); nt.links.new(a2.outputs[0], out.inputs["Surface"])
    try: g.surface_render_method = "BLENDED"
    except Exception: pass
    return g

XR = mat_xray(); OR = mat_glossy("orange", "ff7a1a", 0.3); OR_HOT = mat_glossy("orange_hot", "ff7a10", 0.3, emit=3.5)
STEEL = mat_glossy("steel", "c9d3dc", 0.2); STEEL.node_tree.nodes["Principled BSDF"].inputs["Metallic"].default_value = 1.0
BRASS = mat_glossy("brass", "f2b640", 0.25); 

def link(o, m=None):
    if o.name not in S.collection.objects: S.collection.objects.link(o)
    if m: o.data.materials.clear(); o.data.materials.append(m)
    return o

def gear(name, r, teeth, th, m, loc, rot=0.0, axis="Y"):
    bm = bmesh.new(); pts = []
    for i in range(teeth * 4):
        a = 2 * math.pi * i / (teeth * 4); rr = r if (i % 4) in (0, 1) else r * 0.84
        pts.append((rr * math.cos(a + rot), rr * math.sin(a + rot)))
    vb = [bm.verts.new((x, y, -th / 2)) for x, y in pts]; vt = [bm.verts.new((x, y, th / 2)) for x, y in pts]
    bm.faces.new(vb[::-1]); bm.faces.new(vt)
    for i in range(len(pts)): j = (i + 1) % len(pts); bm.faces.new((vb[i], vb[j], vt[j], vt[i]))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); link(o, m)
    o.location = loc
    if axis == "Y": o.rotation_euler = (math.pi / 2, 0, 0)
    hub = bpy.data.objects.new(name + "_hub", bpy.data.meshes.new(name + "_hubm")); link(hub)
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=32, radius1=r * 0.22, radius2=r * 0.22, depth=th * 1.6); bm.to_mesh(hub.data); bm.free()
    hub.data.materials.append(STEEL); hub.location = loc; hub.rotation_euler = o.rotation_euler
    for k in range(5):   # спицы-окна: тёмные кружки
        a = 2 * math.pi * k / 5
        h = bpy.data.objects.new(f"{name}_h{k}", bpy.data.meshes.new(f"{name}_hm{k}")); link(h)
        bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=24, radius1=r * 0.13, radius2=r * 0.13, depth=th * 1.05); bm.to_mesh(h.data); bm.free()
        h.data.materials.append(mat_glossy(f"dk{name}{k}", "b8540c", 0.35))
        off = Vector((math.cos(a) * r * 0.52, 0, math.sin(a) * r * 0.52)) if axis == "Y" else Vector((math.cos(a) * r * 0.52, math.sin(a) * r * 0.52, 0))
        h.location = Vector(loc) + off; h.rotation_euler = o.rotation_euler
    o.data.polygons.foreach_set("use_smooth", [False] * len(o.data.polygons))
    bev = o.modifiers.new("b", "BEVEL"); bev.width = r * 0.02; bev.segments = 2
    return o

def rbox(name, size, loc, m, bev=0.05):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o = bpy.context.active_object; o.name = name; o.scale = size
    bpy.ops.object.transform_apply(scale=True); b = o.modifiers.new("b", "BEVEL"); b.width = bev; b.segments = 6
    o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o

def glass_cube(center, s):
    rbox("glass", (s, s, s), center, XR, bev=s * 0.12)
    c = Vector(center)
    gear("g1", s * 0.30, 12, s * 0.12, OR, c + Vector((-s * 0.13, 0, s * 0.10)), 0.0)
    gear("g2", s * 0.20, 8, s * 0.12, OR, c + Vector((s * 0.22, 0, -s * 0.13)), 0.2)
    gear("g3", s * 0.13, 6, s * 0.10, BRASS, c + Vector((-s * 0.17, -s * 0.02, -s * 0.30)), 0.1)

def bulb(center, s):
    c = Vector(center)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=s * 0.5, location=c + Vector((0, 0, s * 0.2)), segments=64, ring_count=32)
    o = bpy.context.active_object; o.data.materials.append(XR); bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_cylinder_add(radius=s * 0.24, depth=s * 0.5, location=c + Vector((0, 0, -s * 0.38)), vertices=48)
    o = bpy.context.active_object; o.data.materials.append(XR); bpy.ops.object.shade_smooth()
    for k in range(5):
        bpy.ops.mesh.primitive_torus_add(major_radius=s * 0.245, minor_radius=s * 0.018, location=c + Vector((0, 0, -s * (0.25 + k * 0.08))))
        bpy.context.active_object.data.materials.append(STEEL)
    pts = [c + Vector((x * s, 0, z * s)) for x, z in ((-0.12, -0.15), (-0.12, 0.12), (-0.07, 0.28), (-0.035, 0.18), (0.0, 0.28), (0.035, 0.18), (0.07, 0.28), (0.12, 0.12), (0.12, -0.15))]
    cu = bpy.data.curves.new("fil", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = s * 0.024; sp = cu.splines.new("POLY"); sp.points.add(len(pts) - 1)
    for p, v in zip(sp.points, pts): p.co = (*v, 1)
    link(bpy.data.objects.new("fil", cu), OR_HOT)

def padlock(center, s):
    c = Vector(center)
    rbox("lock_body", (s, s * 0.45, s * 0.8), c, XR, bev=s * 0.1)
    bpy.ops.mesh.primitive_torus_add(major_radius=s * 0.3, minor_radius=s * 0.06, location=c + Vector((0, 0, s * 0.4)), rotation=(math.pi / 2, 0, 0), major_segments=64)
    t = bpy.context.active_object; t.data.materials.append(STEEL)
    bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="DESELECT"); bpy.ops.object.mode_set(mode="OBJECT")
    for v in t.data.vertices: v.select = v.co.y < -0.0001 if False else False
    bm = bmesh.new(); bm.from_mesh(t.data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.y < -0.001], context="VERTS"); bm.to_mesh(t.data); bm.free()
    for k in range(5):   # штифты замка: пары разной длины (оранжевый / латунь)
        x = c.x + (k - 2) * s * 0.17; h1 = s * (0.10 + 0.05 * ((k * 3) % 4)); h2 = s * 0.12
        rbox(f"pinA{k}", (s * 0.09, s * 0.09, h1), (x, c.y, c.z - s * 0.05 + h1 / 2), BRASS, bev=s * 0.02)
        rbox(f"pinB{k}", (s * 0.09, s * 0.09, h2), (x, c.y, c.z - s * 0.05 + h1 + h2 / 2 + s * 0.01), OR, bev=s * 0.02)
    rbox("plug", (s * 0.85, s * 0.2, s * 0.12), (c.x, c.y, c.z - s * 0.12), STEEL, bev=s * 0.04)

def backdrop():
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 8, 0), rotation=(math.pi / 2, 0, 0))
    o = bpy.context.active_object; m = bpy.data.materials.new("bg"); m.use_nodes = True; nt = m.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    out = nt.nodes.new("ShaderNodeOutputMaterial"); em = nt.nodes.new("ShaderNodeEmission"); em.inputs["Strength"].default_value = 1.0
    tc = nt.nodes.new("ShaderNodeTexCoord"); gr = nt.nodes.new("ShaderNodeTexGradient"); gr.gradient_type = "SPHERICAL"
    mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (0.09, 0.09, 1); mp.inputs["Location"].default_value = (0, 0, 0)
    cr = nt.nodes.new("ShaderNodeValToRGB"); cr.color_ramp.elements[0].color = (0.002, 0.025, 0.16, 1); cr.color_ramp.elements[1].color = (0.10, 0.38, 0.95, 1)
    cr.color_ramp.elements[0].position = 0.0; cr.color_ramp.elements[1].position = 0.9
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"]); nt.links.new(mp.outputs[0], gr.inputs["Vector"]); nt.links.new(gr.outputs["Color"], cr.inputs["Fac"])
    nt.links.new(cr.outputs["Color"], em.inputs["Color"]); nt.links.new(em.outputs[0], out.inputs["Surface"]); o.data.materials.append(m)
    w = bpy.data.worlds.new("w"); S.world = w; w.use_nodes = True
    w.node_tree.nodes["Background"].inputs["Color"].default_value = (0.25, 0.4, 0.6, 1); w.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.6

def lights():
    for loc, e, sz in (((-3, -4, 4), 900, 3), ((4, -2, 2), 400, 2), ((0, 3, 4), 600, 3)):
        l = bpy.data.lights.new("l", "AREA"); l.energy = e; l.size = sz; o = bpy.data.objects.new("l", l); link(o); o.location = loc
        o.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()

def camera(loc, tgt, lens):
    c = bpy.data.cameras.new("c"); c.lens = lens; o = bpy.data.objects.new("c", c); link(o); S.camera = o
    o.location = loc; o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()

backdrop(); lights()
if MODE == "avatar":
    bulb((0, 0, 0.0), 1.0)
    camera((0.0, -4.2, 0.5), (0, 0, -0.04), 80)
    S.render.resolution_x = S.render.resolution_y = 1600
else:
    bulb((1.0, 0, 0.05), 0.8)
    camera((-0.05, -9.0, 0.9), (-0.05, 0, 0.02), 50)
    S.render.resolution_x, S.render.resolution_y = 2560, 1440
    S.camera.data.shift_x = 0.0
S.render.filepath = os.path.join(OUT, MODE + "_raw.png"); bpy.ops.render.render(write_still=True); print("[brand]", MODE)
