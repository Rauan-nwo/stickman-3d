"""80_studio: Hidden Mechanic studio as a kitchen counter. World space, floor z = 0, toaster root at (0, 0, 0.92).

Light oak counter 1.6 x 0.8 x 0.04 (top z 0.92, CC0 wood, lightened), a big blue gradient cyclorama behind (emissive,
sky-like: pale near the horizon, deep blue up high), props: white plate + butter knife, loaf on a board, mug,
blue notebook. Lights are in 90_shot.
"""
import math

import bmesh
import bpy
from mathutils import Vector

WOOD = "C:/dev/projects/youtube-video/production/EW/assets/wood/"
TOP = 0.92


def srgb(h, a=1.0):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c) + (a,)


def glossy(name, hexc, rough=0.25, coat=0.0, metallic=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(x for x in m.node_tree.nodes if x.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = srgb(hexc)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metallic
    if coat and "Coat Weight" in b.inputs:
        b.inputs["Coat Weight"].default_value = coat
        b.inputs["Coat Roughness"].default_value = 0.05
    return m


def oak(name, tint="#eccfa2", scale=1.2, rough_mul=0.9):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = next(x for x in nt.nodes if x.type == "BSDF_PRINCIPLED")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (scale, scale, scale)
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])

    def img(fn, colour):
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = bpy.data.images.load(WOOD + fn, check_existing=True)
        if not colour:
            t.image.colorspace_settings.name = "Non-Color"
        t.projection = "BOX"
        t.projection_blend = 0.2
        nt.links.new(mp.outputs["Vector"], t.inputs["Vector"])
        return t
    d, r, n = img("diff.jpg", True), img("rough.jpg", False), img("nor.jpg", False)
    # lighten towards pale oak: mix diffuse with a tint (screen-ish via mix + multiply)
    hsv = nt.nodes.new("ShaderNodeHueSaturation")
    hsv.inputs["Saturation"].default_value = 0.95
    hsv.inputs["Value"].default_value = 1.0
    nt.links.new(d.outputs["Color"], hsv.inputs["Color"])
    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type, mix.blend_type = "RGBA", "MIX"
    mix.inputs["Factor"].default_value = 0.3
    nt.links.new(hsv.outputs["Color"], mix.inputs["A"])
    mix.inputs["B"].default_value = srgb(tint)
    mul = nt.nodes.new("ShaderNodeMix")
    mul.data_type, mul.blend_type = "RGBA", "MULTIPLY"
    mul.inputs["Factor"].default_value = 0.5
    nt.links.new(mix.outputs["Result"], mul.inputs["A"])
    nt.links.new(d.outputs["Color"], mul.inputs["B"])
    nt.links.new(mul.outputs["Result"], b.inputs["Base Color"])
    rm = nt.nodes.new("ShaderNodeMath")
    rm.operation = "MULTIPLY_ADD"
    rm.inputs[1].default_value = 0.35 * rough_mul
    rm.inputs[2].default_value = 0.22
    nt.links.new(r.outputs["Color"], rm.inputs[0])
    nt.links.new(rm.outputs[0], b.inputs["Roughness"])
    nm = nt.nodes.new("ShaderNodeNormalMap")
    nm.inputs["Strength"].default_value = 0.35
    nt.links.new(n.outputs["Color"], nm.inputs["Color"])
    nt.links.new(nm.outputs["Normal"], b.inputs["Normal"])
    if "Coat Weight" in b.inputs:
        b.inputs["Coat Weight"].default_value = 0.25
        b.inputs["Coat Roughness"].default_value = 0.15
    return m


def cyc_material():
    """Emissive blue gradient, sky-like: pale near the horizon (low z), deep up high, lighter towards the centre."""
    m = bpy.data.materials.new("80_cyc")
    m.use_nodes = True
    nt = m.node_tree
    for x in list(nt.nodes):
        if x.type != "OUTPUT_MATERIAL":
            nt.nodes.remove(x)
    out = next(x for x in nt.nodes if x.type == "OUTPUT_MATERIAL")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["Object"], sep.inputs[0])
    # vertical factor: z 0.6 .. 3.2 world-ish (object at origin)
    mr = nt.nodes.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value, mr.inputs["From Max"].default_value = 0.7, 3.0
    nt.links.new(sep.outputs["Z"], mr.inputs["Value"])
    # horizontal fall-off from centre
    ab = nt.nodes.new("ShaderNodeMath")
    ab.operation = "ABSOLUTE"
    nt.links.new(sep.outputs["X"], ab.inputs[0])
    mh = nt.nodes.new("ShaderNodeMapRange")
    mh.inputs["From Min"].default_value, mh.inputs["From Max"].default_value = 0.0, 4.5
    nt.links.new(ab.outputs[0], mh.inputs["Value"])
    add = nt.nodes.new("ShaderNodeMath")
    add.operation = "MULTIPLY_ADD"
    add.inputs[1].default_value = 0.45
    nt.links.new(mh.outputs["Result"], add.inputs[0])
    nt.links.new(mr.outputs["Result"], add.inputs[2])
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    e = ramp.color_ramp.elements
    e[0].position, e[0].color = 0.0, srgb("#d8f2ff")
    e[1].position, e[1].color = 1.0, srgb("#1a6fd8")
    mid = e.new(0.4)
    mid.color = srgb("#4aa6f5")
    # radial glow in screen space, centred behind the toaster in the camera view (HM: white-blue halo, vivid edges)
    vs = nt.nodes.new("ShaderNodeVectorMath")
    vs.operation = "SUBTRACT"
    nt.links.new(tc.outputs["Window"], vs.inputs[0])
    vs.inputs[1].default_value = (0.5, 0.66, 0.0)
    vm = nt.nodes.new("ShaderNodeVectorMath")
    vm.operation = "MULTIPLY"
    nt.links.new(vs.outputs["Vector"], vm.inputs[0])
    vm.inputs[1].default_value = (1.778, 1.0, 0.0)
    vl = nt.nodes.new("ShaderNodeVectorMath")
    vl.operation = "LENGTH"
    nt.links.new(vm.outputs["Vector"], vl.inputs[0])
    rr = nt.nodes.new("ShaderNodeMapRange")
    rr.inputs["From Min"].default_value, rr.inputs["From Max"].default_value = 0.05, 0.95
    nt.links.new(vl.outputs["Value"], rr.inputs["Value"])
    nt.links.new(rr.outputs["Result"], ramp.inputs["Fac"])
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Strength"].default_value = 1.2
    nt.links.new(ramp.outputs["Color"], em.inputs["Color"])
    nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    return m


def cyclorama(c):
    """A curved sheet: floor from y 0.6 to 3.0, a 1.2 m cove, wall up to z 6. 14 m wide."""
    bm = bmesh.new()
    prof = []
    for i in range(6):
        prof.append((0.6 + i * (2.4 / 5), 0.0))
    for i in range(1, 13):
        a = i / 12 * math.pi / 2
        prof.append((3.0 + 1.2 * math.sin(a), 1.2 - 1.2 * math.cos(a)))
    for i in range(1, 6):
        prof.append((4.2, 1.2 + i * 1.0))
    xs = [-7 + i * 1.0 for i in range(15)]
    grid = [[bm.verts.new((x, y, z)) for (y, z) in prof] for x in xs]
    for i in range(len(xs) - 1):
        for j in range(len(prof) - 1):
            bm.faces.new((grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1]))
    me = bpy.data.meshes.new("80_cyc")
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    me.materials.append(cyc_material())
    ob = bpy.data.objects.new("80_cyc", me)
    ob.location = (0, -0.6, 0)
    c.objects.link(ob)
    return ob


def rbox(c, name, size, loc, mat, bev=0.004, seg=3, rot=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1.0)
    ob = bpy.context.active_object
    for cc in ob.users_collection:
        cc.objects.unlink(ob)
    c.objects.link(ob)
    ob.name = ob.data.name = name
    ob.scale = size
    bpy.ops.object.select_all(action="DESELECT")
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    ob.location = loc
    ob.rotation_euler = (0, 0, math.radians(rot))
    bv = ob.modifiers.new("bevel", "BEVEL")
    bv.width, bv.segments = bev, seg
    ob.data.materials.append(mat)
    for p in ob.data.polygons:
        p.use_smooth = True
    try:
        ob.data.set_sharp_from_angle(angle=math.radians(40))
    except Exception:
        pass
    return ob


def lathe(kit, c, name, prof, loc, mat, seg=64):
    ob = kit.lathe(name, prof, c, mat, seg=seg)
    ob.location = loc
    return ob


def build(ctx):
    kit = ctx.kit
    c = ctx.col()
    root = kit.root()
    root.location = (0.0, 0.0, TOP)

    wood = oak("80_oak")
    board_wood = oak("80_board_oak", tint="#e2b98a", scale=3.0)
    white = glossy("80_ceramic", "#f7f5f0", 0.12, coat=0.6)
    steel = glossy("80_steel", "#d9dcdf", 0.18, metallic=1.0)
    mugc = glossy("80_mug", "#f29a1a", 0.15, coat=0.7)            # warm yellow mug against the blue
    blue = glossy("80_notebook", "#22409a", 0.35, coat=0.3)
    pages = glossy("80_pages", "#f4f1e8", 0.6)
    loafc = bpy.data.materials.get("60_crust") or glossy("80_loaf", "#c48a45", 0.6)
    crumbm = bpy.data.materials.get("60_crumb") or glossy("80_crumb", "#f1e4c6", 0.8)

    made = []
    # counter: wide enough to run out of frame on the sides, as in HM
    made.append(rbox(c, "80_counter", (1.6, 0.8, 0.04), (0.0, 0.12, TOP - 0.02), wood, bev=0.003))
    made.append(cyclorama(c))

    # plate + butter knife, front-left
    plate = lathe(kit, c, "80_plate", [(0, 0.0), (0, 0.07), (0.004, 0.085), (0.016, 0.115), (0.019, 0.118), (0.017, 0.12),
                                       (0.014, 0.112), (0.008, 0.088), (0.006, 0.0)], (-0.34, -0.1, TOP + 0.0005), white)
    kit.bevel(plate, 0.001)
    made.append(plate)
    blade = rbox(c, "80_knife_blade", (0.11, 0.018, 0.0016), (-0.30, -0.10, TOP + 0.0075), steel, bev=0.0007, rot=28)
    handle = rbox(c, "80_knife_handle", (0.09, 0.014, 0.008), (-0.385, -0.145, TOP + 0.0095), steel, bev=0.003, rot=28)
    made += [blade, handle]

    # loaf on a board, back-left
    made.append(rbox(c, "80_board", (0.34, 0.2, 0.018), (-0.42, 0.24, TOP + 0.009), board_wood, bev=0.005, rot=-12))
    loaf = rbox(c, "80_loaf", (0.22, 0.11, 0.11), (-0.44, 0.245, TOP + 0.018 + 0.055), loafc, bev=0.03, seg=6, rot=-12)
    made.append(loaf)
    cut = rbox(c, "80_loaf_face", (0.004, 0.104, 0.104), (-0.44 + 0.111 * math.cos(math.radians(-12)), 0.245 + 0.111 * math.sin(math.radians(-12)),
                                                          TOP + 0.018 + 0.055), crumbm, bev=0.02, seg=4, rot=-12)
    made.append(cut)

    # mug, right of the toaster
    MX, MY = 0.235, 0.10
    mug = lathe(kit, c, "80_mug", [(0, 0.0), (0, 0.036), (0.004, 0.04), (0.095, 0.041), (0.097, 0.0385), (0.095, 0.036), (0.008, 0.035), (0.008, 0.0)],
                (MX, MY, TOP), mugc)
    made.append(mug)
    hp = [(MX + 0.039, MY, TOP + 0.075), (MX + 0.068, MY, TOP + 0.07), (MX + 0.07, MY, TOP + 0.045), (MX + 0.039, MY, TOP + 0.025)]
    hnd = kit.pipe("80_mug_handle", [Vector(p) for p in hp], 0.0065, c, mugc, seg=16)
    made.append(hnd)
    coffee = lathe(kit, c, "80_coffee", [(0.0, 0.0), (0.0, 0.0355)], (MX, MY, TOP + 0.082), glossy("80_coffee", "#2b170c", 0.08))
    made.append(coffee)

    # blue notebook, back-right behind the toaster, a nod to HM
    made.append(rbox(c, "80_notebook_pages", (0.205, 0.285, 0.016), (0.13, 0.42, TOP + 0.010), pages, bev=0.002, rot=14))
    made.append(rbox(c, "80_notebook_cover_bot", (0.215, 0.295, 0.003), (0.13, 0.42, TOP + 0.0015), blue, bev=0.0012, rot=14))
    made.append(rbox(c, "80_notebook_cover_top", (0.215, 0.295, 0.003), (0.13, 0.42, TOP + 0.0195), blue, bev=0.0012, rot=14))

    for ob in made:
        ob["keep_material"] = True
    ctx.shared["counter_top"] = TOP
    print(f"[report] 80_studio: root at {tuple(round(v, 3) for v in root.location)}; objects {len(made)}; counter 1.6x0.8x0.04 top {TOP}")
    bpy.context.view_layer.update()
    kit.report(ctx.part)
