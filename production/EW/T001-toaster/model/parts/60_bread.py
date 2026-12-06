"""60_bread: two slices of white sandwich bread + a hidden bagel half. Root space.

Slices: 0.110 (x) x 0.115 (z) x 0.013 (y), square-loaf outline with a domed top, crust ring 0.003 on both faces and
all round the edge. They stand upright at slot centres y = +-0.032, parented to the empty '60_bread_lift' whose z is
the bread bottom (default 0.120 = popped up). 30_internals may move that empty (ctx.shared['bread_lift']).

One shared toast value drives both materials (crumb and crust): ctx.shared['toast'](v), v 0..1
(0 pale #f1e4c6, ~0.6 golden #c98a3c, 1 charcoal #2a1a10). ctx.shared['toast_key'](frame) keys it.
Bagel half: ctx.shared['bagel'] (object), hidden by default.
"""
import math

import bmesh
import bpy

W, HGT, T, CRUST = 0.110, 0.115, 0.013, 0.003
SLOT_Y = 0.032
BOTTOM = 0.120


def srgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c) + (1.0,)


def outline(n_dome=24):
    """Square-loaf slice outline in x-z, bottom at z 0: straight sides, small shoulder 'ears', a soft domed top."""
    hw = W / 2
    side_top = 0.082                 # straight sides up to here
    pts = [(-hw + 0.004, 0.0), (hw - 0.004, 0.0)]
    # bottom corners rounded r 0.004
    for i in range(1, 4):
        a = -math.pi / 2 + i * (math.pi / 2) / 4
        pts.append((hw - 0.004 + 0.004 * math.cos(a), 0.004 + 0.004 * math.sin(a)))
    pts.append((hw, side_top))
    # the dome: a squashed super-ellipse from the right shoulder over to the left, slightly wider than the sides
    for i in range(n_dome + 1):
        a = i / n_dome * math.pi
        ca, sa = math.cos(a), math.sin(a)
        x = math.copysign(abs(ca) ** 0.7, ca) * (hw + 0.003)
        z = side_top + (HGT - side_top) * (abs(sa) ** 0.8)
        pts.append((x, z))
    pts.append((-hw, side_top))
    for i in range(1, 4):
        a = math.pi + i * (math.pi / 2) / 4
        pts.append((-hw + 0.004 + 0.004 * math.cos(a), 0.004 + 0.004 * math.sin(a)))
    return pts


def slice_mesh(name, col, crumb, crust):
    bm = bmesh.new()
    pts = outline()
    front = [bm.verts.new((x, -T / 2, z)) for x, z in pts]
    back = [bm.verts.new((x, T / 2, z)) for x, z in pts]
    n = len(pts)
    f_front = bm.faces.new(list(reversed(front)))
    f_back = bm.faces.new(back)
    for i in range(n):
        j = (i + 1) % n
        f = bm.faces.new((front[i], front[j], back[j], back[i]))
        f.material_index = 1
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    # crust ring on both faces: inset, the ring keeps crust, the middle becomes crumb
    for cap in (f_front, f_back):
        res = bmesh.ops.inset_region(bm, faces=[cap], thickness=CRUST, depth=-0.0004)
        for f in res["faces"]:
            f.material_index = 1
        cap.material_index = 0
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(crumb)
    me.materials.append(crust)
    ob = bpy.data.objects.new(name, me)
    col.objects.link(ob)
    bv = ob.modifiers.new("bevel", "BEVEL")
    bv.width, bv.segments, bv.limit_method = 0.0015, 3, "ANGLE"
    bv.angle_limit = math.radians(50)
    bv.harden_normals = False
    for p in me.polygons:
        p.use_smooth = True
    return ob


def toast_material(name, ramp_stops, bump_scale, rough, value_node_holder, crumb=True):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = next(x for x in nt.nodes if x.type == "BSDF_PRINCIPLED")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    # toast value: one Value node per material, all set together by ctx.shared['toast']
    val = nt.nodes.new("ShaderNodeValue")
    val.name = "toast"
    val.outputs[0].default_value = 0.0
    value_node_holder.append((m, val))
    # pores: fine voronoi + noise in object space
    vor = nt.nodes.new("ShaderNodeTexVoronoi")
    vor.inputs["Scale"].default_value = 1400.0 if crumb else 500.0
    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 220.0
    nz.inputs["Detail"].default_value = 6.0
    nt.links.new(tc.outputs["Object"], vor.inputs["Vector"])
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
    # uneven browning: toast + (noise-0.5)*0.18*toast*(1-toast)*4, edges brown first (distance from slice centre)
    big = nt.nodes.new("ShaderNodeTexNoise")
    big.inputs["Scale"].default_value = 45.0
    nt.links.new(tc.outputs["Object"], big.inputs["Vector"])
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["Object"], sep.inputs[0])

    def op(kind, a, bb=None, c=None):
        mth = nt.nodes.new("ShaderNodeMath")
        mth.operation = kind
        for k, x in enumerate((a, bb, c)):
            if x is None:
                continue
            if isinstance(x, (int, float)):
                mth.inputs[k].default_value = x
            else:
                nt.links.new(x, mth.inputs[k])
        return mth.outputs[0]

    t = val.outputs[0]
    hump = op("MULTIPLY", op("MULTIPLY", t, op("SUBTRACT", 1.0, t)), 4.0)            # 0 at ends, 1 at 0.5
    edge = op("MULTIPLY", op("ADD", op("ABSOLUTE", sep.outputs["X"]), op("ABSOLUTE", op("SUBTRACT", sep.outputs["Z"], 0.057))), 2.2)
    var = op("MULTIPLY", op("ADD", op("SUBTRACT", big.outputs["Fac"], 0.5), op("MULTIPLY", edge, 0.6)), 0.22)
    tt = op("MULTIPLY_ADD", var, hump, t)
    tt = op("ADD", tt, op("MULTIPLY", op("SUBTRACT", nz.outputs["Fac"], 0.5), 0.06))
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    els = ramp.color_ramp.elements
    els[0].position, els[0].color = ramp_stops[0][0], srgb(ramp_stops[0][1])
    els[1].position, els[1].color = ramp_stops[-1][0], srgb(ramp_stops[-1][1])
    for pos, col in ramp_stops[1:-1]:
        e = els.new(pos)
        e.color = srgb(col)
    nt.links.new(tt, ramp.inputs["Fac"])
    # pores darken slightly (shadowed cells)
    pore = nt.nodes.new("ShaderNodeMix")
    pore.data_type, pore.blend_type = "RGBA", "MULTIPLY"
    nt.links.new(op("MULTIPLY", op("LESS_THAN", vor.outputs["Distance"], 0.22), 0.5), pore.inputs["Factor"])
    nt.links.new(ramp.outputs["Color"], pore.inputs["A"])
    pore.inputs["B"].default_value = (0.72, 0.68, 0.62, 1)
    nt.links.new(pore.outputs["Result"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rough
    if "Subsurface Weight" in b.inputs and crumb:
        b.inputs["Subsurface Weight"].default_value = 0.15
        b.inputs["Subsurface Radius"].default_value = (0.004, 0.003, 0.002)
        b.inputs["Subsurface Scale"].default_value = 0.01
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = bump_scale
    bump.inputs["Distance"].default_value = 0.0006
    nt.links.new(op("ADD", op("MULTIPLY", vor.outputs["Distance"], 1.0), op("MULTIPLY", nz.outputs["Fac"], 0.5)), bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    return m


def build(ctx):
    kit = ctx.kit
    c = ctx.col()
    holder = []
    crumb = toast_material("60_crumb", [(0.0, "#f1e4c6"), (0.3, "#efd9a6"), (0.6, "#d79a4c"), (0.82, "#6e3e18"), (1.0, "#2a1a10")],
                           0.55, 0.78, holder, crumb=True)
    crust = toast_material("60_crust", [(0.0, "#a86a30"), (0.6, "#5e3212"), (0.85, "#2e180a"), (1.0, "#1a110b")],
                           0.3, 0.6, holder, crumb=False)

    lift = bpy.data.objects.new("60_bread_lift", None)
    lift.empty_display_size = 0.03
    c.objects.link(lift)
    car = ctx.shared.get("carriage_height")
    lift.location = (0.0, 0.0, float(car) if isinstance(car, (int, float)) else BOTTOM)
    kit.adopt([lift])

    slices = []
    for k, y in enumerate((-SLOT_Y, SLOT_Y)):
        ob = slice_mesh(f"60_slice_{k}", c, crumb, crust)
        ob.location = (0.0, y, 0.0)
        ob.rotation_euler = (0, 0, math.radians(0.6 if k else -0.5))      # not perfectly machine-straight
        ob.parent = lift
        slices.append(ob)

    # bagel half: a ring cut flat, standing upright in the -y slot, hidden by default
    bag = kit.ring("60_bagel_half", -0.011, 0.011, 0.012, 0.045, c, crumb, seg=48)
    kit.bevel(bag, width=0.008, segments=4)
    bag.rotation_euler = (math.radians(90), 0, 0)
    bag.location = (0.0, -SLOT_Y, 0.045)
    bag.parent = lift
    bag.hide_render = True              # hide_viewport would keep it out of the depsgraph (stale matrix)

    def toast(v):
        v = max(0.0, min(1.0, float(v)))
        for _, node in holder:
            node.outputs[0].default_value = v

    def toast_key(frame):
        for m, node in holder:
            m.node_tree.keyframe_insert(f'nodes["{node.name}"].outputs[0].default_value', frame=frame)

    ctx.shared["toast"] = toast
    ctx.shared["toast_key"] = toast_key
    ctx.shared["bread_lift"] = lift
    ctx.shared["bread_slices"] = slices
    ctx.shared["bagel"] = bag
    toast(0.6)                       # the look pass shows golden toast
    print(f"[report] 60_bread: slices {len(slices)} ({W}x{HGT}x{T}, crust {CRUST}); bagel hidden; bottom z {lift.location.z:.3f}; toast 0.6")
    bpy.context.view_layer.update()
    kit.report(ctx.part)
