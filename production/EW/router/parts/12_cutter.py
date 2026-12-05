"""12_cutter: the invisible cutaway volume and its helpers.

ctx.shared['cutter']       the cutter mesh (root space, hide_render, wire display). Local left face at x -0.5,
                           so location.x = cut_x + 0.5. Default left face at x +0.25 (no cut, parts.json).
ctx.shared['cut_diff'](ob) BOOLEAN DIFFERENCE with the cutter, EXACT, material TRANSFER (new faces get cut_glow)
ctx.shared['cut_keep'](ob) BOOLEAN INTERSECT with the cutter, EXACT
Both are placed last in the stack, before any Weighted Normal modifier. They return the modifier.
Test: env var CUT_X=-0.034 moves the cutter (only for previews; 90_shot drives location.x in the shot).
"""
import os

import bmesh
import bpy

SIZE = (1.0, 0.6, 0.78)
Z0 = 0.0215
DEFAULT_LEFT = 0.25


def _glow_mat():
    m = bpy.data.materials.get("12_cut_glow")
    if m:
        return m
    m = bpy.data.materials.new("12_cut_glow")
    if m.node_tree is None:
        m.use_nodes = True
    N = m.node_tree.nodes
    bsdf = next(n for n in N if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = (1.0, 0.88, 0.69, 1)
    bsdf.inputs["Roughness"].default_value = 0.5
    bsdf.inputs["Emission Color"].default_value = (1.0, 0.878, 0.686, 1)   # #fff1d8 linear
    bsdf.inputs["Emission Strength"].default_value = 1.5
    return m


def _place(ob, md):
    mods = ob.modifiers
    idx = len(mods) - 1
    target = idx
    for i, x in enumerate(mods):
        if x.type == "WEIGHTED_NORMAL" and x != md:
            target = min(target, i)
    if target != idx:
        mods.move(idx, target)
    return md


def _bool(ob, cutter, op):
    md = ob.modifiers.new("cut_" + op.lower(), "BOOLEAN")
    md.operation = op
    md.operand_type = "OBJECT"
    md.object = cutter
    md.solver = "EXACT"
    try:
        md.material_mode = "TRANSFER"
    except Exception:
        pass
    return _place(ob, md)


def build(ctx):
    kit = ctx.kit
    c = ctx.col()
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, verts=bm.verts, vec=SIZE)
    me = bpy.data.meshes.new("cutter")
    bm.to_mesh(me)
    bm.free()
    me.materials.append(_glow_mat())
    ob = bpy.data.objects.new("cutter", me)
    c.objects.link(ob)
    left = float(os.environ.get("CUT_X", DEFAULT_LEFT))
    ob.location = (left + 0.5, 0.0, Z0 + SIZE[2] / 2)
    ob.hide_render = True
    ob.display_type = "WIRE"
    ob.visible_camera = False
    ob.visible_shadow = False
    kit.adopt([ob])
    ctx.shared["cutter"] = ob
    ctx.shared["cut_diff"] = lambda o: _bool(o, ob, "DIFFERENCE")
    ctx.shared["cut_keep"] = lambda o: _bool(o, ob, "INTERSECT")
    if os.environ.get("CUT_TEST"):
        t = kit.box("12_test_box", (0.2, 0.1, 0.05), c, kit.mat("clay"), loc=(0.0, 0.0, 0.04))
        kit.adopt([t])
        ctx.shared["cut_diff"](t)
    kit.report(ctx.part)
