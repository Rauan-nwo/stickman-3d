"""85_waves: Wi-Fi waves from 8.3 s. World space. Runs only in --mode shot.

1) Rim spheres: thin glowing white-blue fresnel shells, transparent inside, one every 12 frames from the first wave
   frame, centred on the antenna middle (router + (0, 0, 0.10)), radius grows 0.025 m per frame, gone past r 3.0.
2) Contour lines on every surface: emission bands at distance-from-router pingpong 0.15 m, moving outward, only
   behind the front (distance < curve waves_t), fading by 4 m. Added only to materials whose output is fed straight by
   a plain Principled BSDF, so glass / emissive specials keep their look. One shared node group holds the time value.
Ported from production/EW/test01/scene.py (add_wave_lines, shell_mat).
"""
import math

import bmesh
import bpy

ROUTER_W = (1.6, -1.62, 0.765)
CENTRE = (ROUTER_W[0], ROUTER_W[1], ROUTER_W[2] + 0.10)
# measured on refs/reference.mp4 at 24 fps (9.0-11.0 s): a ring born every ~8 frames, rings creep about one
# spacing per birth interval, so spacing = speed x interval = 0.02 x 8 = 0.16 m; first rings at 9.0 s.
# Round 2: at 10.0 s the reference field already fills the room (rings out to ~3 m, stripes on the far floor) only
# 1 s after the first faint rings, yet each ring creeps ~1 spacing per 8 frames. So the field does not grow from the
# router: it fades in (9.0-9.6 s) already full. Shells are pre-rolled (born before 9.0 s) and everything is scaled
# by a global fade value.
START_S, FADE_S, PERIOD, GROW, R_MAX = 9.0, 0.6, 5, 0.03, 3.6   # round 3: spacing 0.15 m (ref floor stripes)
SPACING = GROW * PERIOD
LINE_COL = (0.52, 0.79, 1.0, 1)   # #bfe6ff linear


def _line_group(kit):
    """Node group: in = nothing; out = line factor (0..1) at this shading point. Time lives in node 'wave_t'."""
    ng = bpy.data.node_groups.new("85_wave_lines", "ShaderNodeTree")
    ng.interface.new_socket("Fac", in_out="OUTPUT", socket_type="NodeSocketFloat")
    N, L = ng.nodes, ng.links
    out = N.new("NodeGroupOutput")
    geo = N.new("ShaderNodeNewGeometry")
    d = N.new("ShaderNodeVectorMath")
    d.operation = "DISTANCE"
    d.inputs[1].default_value = CENTRE
    L.new(geo.outputs["Position"], d.inputs[0])
    t = N.new("ShaderNodeValue")
    t.name = "wave_t"

    def m(op, a, b=None, v=None):
        n = N.new("ShaderNodeMath")
        n.operation = op
        for i, x in enumerate((a, b)):
            if x is None:
                continue
            if isinstance(x, (int, float)):
                n.inputs[i].default_value = x
            else:
                L.new(x, n.inputs[i])
        return n.outputs[0]
    dist = d.outputs["Value"]
    rel = m("SUBTRACT", dist, t.outputs[0])
    pp = m("PINGPONG", rel, SPACING / 2)
    # pingpong gives 0 at each band; a thin band = 1 - pp/width
    core = m("MAXIMUM", m("SUBTRACT", 1.0, m("DIVIDE", pp, 0.006)), 0.0)
    halo = m("MAXIMUM", m("SUBTRACT", 1.0, m("DIVIDE", pp, 0.025)), 0.0)
    line = m("MINIMUM", m("ADD", core, m("MULTIPLY", m("MULTIPLY", halo, halo), 0.0)), 1.0)
    behind = m("LESS_THAN", dist, t.outputs[0])
    # soft edge right at the front so lines appear, not pop
    edge = m("MINIMUM", m("DIVIDE", m("SUBTRACT", t.outputs[0], dist), 0.15), 1.0)
    fade = m("MAXIMUM", m("SUBTRACT", 1.0, m("DIVIDE", dist, 5.0)), 0.0)
    near = m("MINIMUM", m("DIVIDE", dist, 0.12), 1.0)      # no lines on the router itself at the centre
    fv = N.new("ShaderNodeValue")
    fv.name = "wave_fade"
    fade_val = [0.0]
    f = m("MULTIPLY", m("MULTIPLY", line, behind), m("MULTIPLY", m("MULTIPLY", fade, edge), near))
    f = m("MULTIPLY", f, fv.outputs[0])
    L.new(f, out.inputs[0])

    def setter(fr):
        # linear in time so lines ride exactly with the rings (same wave): t = radius of the oldest ring
        t.outputs[0].default_value = 10.0 + fr * GROW          # front far away: lines everywhere, moving at ring speed
        fade_val[0] = _fade(kit, fr)
        fv.outputs[0].default_value = fade_val[0]
    kit.key_each_frame(setter, [(ng, 'nodes["wave_t"].outputs[0].default_value'), (ng, 'nodes["wave_fade"].outputs[0].default_value')])
    return ng


def _fade(kit, fr):
    u = (kit.time_of(fr) - START_S) / FADE_S
    u = min(1.0, max(0.0, u))
    return u * u * (3 - 2 * u)


def _plain_principled(m):
    if not m.use_nodes or m.node_tree is None:
        return None
    nt = m.node_tree
    out = next((n for n in nt.nodes if n.type == "OUTPUT_MATERIAL" and n.is_active_output), None) \
        or next((n for n in nt.nodes if n.type == "OUTPUT_MATERIAL"), None)
    if out is None or not out.inputs["Surface"].is_linked:
        return None
    src = out.inputs["Surface"].links[0].from_node
    if src.type != "BSDF_PRINCIPLED":
        return None
    if src.inputs["Transmission Weight"].default_value > 0.05 or src.inputs["Alpha"].default_value < 0.99:
        return None
    if src.inputs["Emission Strength"].default_value > 0.0 and not src.inputs["Emission Strength"].is_linked:
        es = src.inputs["Emission Color"].default_value
        if src.inputs["Emission Strength"].default_value * max(es[0], es[1], es[2]) > 0.05:
            return None
    if src.inputs["Emission Color"].is_linked and src.inputs["Emission Strength"].default_value > 0.0:
        return None
    return nt, out, src


def _add_lines(m, ng):
    got = _plain_principled(m)
    if not got:
        return False
    nt, out, b = got
    g = nt.nodes.new("ShaderNodeGroup")
    g.node_tree = ng
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = LINE_COL
    em.inputs["Strength"].default_value = 3.0
    mx = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(g.outputs[0], mx.inputs["Fac"])
    nt.links.new(b.outputs[0], mx.inputs[1])
    nt.links.new(em.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], out.inputs["Surface"])
    return True


def _shell_mat():
    m = bpy.data.materials.new("85_wave_shell")
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    lw = nt.nodes.new("ShaderNodeLayerWeight")
    lw.inputs["Blend"].default_value = 0.5
    rng = nt.nodes.new("ShaderNodeMapRange")
    rng.interpolation_type = "SMOOTHSTEP"
    rng.inputs["From Min"].default_value = 0.90
    rng.inputs["From Max"].default_value = 0.99
    nt.links.new(lw.outputs["Facing"], rng.inputs["Value"])
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (0.52, 0.79, 1.0, 1)
    em.inputs["Strength"].default_value = 3.0
    tr = nt.nodes.new("ShaderNodeBsdfTransparent")
    mx = nt.nodes.new("ShaderNodeMixShader")
    # fade each shell by its own radius: in near the antennas, out toward R_MAX
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    oi = nt.nodes.new("ShaderNodeObjectInfo")
    dv = nt.nodes.new("ShaderNodeVectorMath")
    dv.operation = "DISTANCE"
    nt.links.new(geo.outputs["Position"], dv.inputs[0])
    nt.links.new(oi.outputs["Location"], dv.inputs[1])
    fo = nt.nodes.new("ShaderNodeMapRange")
    fo.inputs["From Min"].default_value, fo.inputs["From Max"].default_value = 1.5, R_MAX
    fo.inputs["To Min"].default_value, fo.inputs["To Max"].default_value = 1.0, 0.0
    nt.links.new(dv.outputs["Value"], fo.inputs["Value"])
    fi = nt.nodes.new("ShaderNodeMapRange")
    fi.inputs["From Min"].default_value, fi.inputs["From Max"].default_value = 0.0, 0.12
    nt.links.new(dv.outputs["Value"], fi.inputs["Value"])
    a = nt.nodes.new("ShaderNodeMath")
    a.operation = "MULTIPLY"
    nt.links.new(fo.outputs["Result"], a.inputs[0])
    nt.links.new(fi.outputs["Result"], a.inputs[1])
    b2 = nt.nodes.new("ShaderNodeMath")
    b2.operation = "MULTIPLY"
    nt.links.new(rng.outputs["Result"], b2.inputs[0])
    nt.links.new(a.outputs[0], b2.inputs[1])
    gv = nt.nodes.new("ShaderNodeValue")
    gv.name = "wave_fade"
    b3 = nt.nodes.new("ShaderNodeMath")
    b3.operation = "MULTIPLY"
    # soft halo: a wider, faint band below the rim core
    hr = nt.nodes.new("ShaderNodeMapRange")
    hr.interpolation_type = "SMOOTHSTEP"
    hr.inputs["From Min"].default_value, hr.inputs["From Max"].default_value = 0.70, 0.90
    hr.inputs["To Max"].default_value = 0.0   # halo now from compositor glare
    nt.links.new(lw.outputs["Facing"], hr.inputs["Value"])
    hx = nt.nodes.new("ShaderNodeMath")
    hx.operation = "MAXIMUM"
    nt.links.new(hr.outputs["Result"], hx.inputs[0])
    nt.links.new(rng.outputs["Result"], hx.inputs[1])
    nt.links.new(hx.outputs[0], b2.inputs[0])
    # white-hot core, #bfe6ff around it
    cm = nt.nodes.new("ShaderNodeMix")
    cm.data_type = "RGBA"
    cm.inputs["A"].default_value = (0.52, 0.79, 1.0, 1)
    cm.inputs["B"].default_value = (0.92, 0.97, 1.0, 1)
    nt.links.new(rng.outputs["Result"], cm.inputs["Factor"])
    nt.links.new(cm.outputs["Result"], em.inputs["Color"])
    nt.links.new(b2.outputs[0], b3.inputs[0])
    nt.links.new(gv.outputs[0], b3.inputs[1])
    nt.links.new(b3.outputs[0], mx.inputs["Fac"])
    nt.links.new(tr.outputs[0], mx.inputs[1])
    nt.links.new(em.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], out.inputs["Surface"])
    try:
        m.surface_render_method = "BLENDED"
    except Exception:
        pass
    return m


def build(ctx):
    kit, scene = ctx.kit, ctx.scene
    c = ctx.col()
    scene.cycles.transparent_max_bounces = 64
    ng = _line_group(kit)
    done = skipped = 0
    for m in list(bpy.data.materials):
        if m.name.startswith("85_"):
            continue
        if _add_lines(m, ng):
            done += 1
        else:
            skipped += 1
    print(f"[report] 85_waves lines on {done} materials, {skipped} left alone")

    start = kit.frame_of(START_S)
    nf = kit.NF
    life = int(math.ceil(R_MAX / GROW))
    sm = _shell_mat()
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=96, v_segments=48, radius=1.0)
    me = bpy.data.meshes.new("85_shell")
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    me.materials.append(sm)
    shells = 0
    def fset(fr):
        sm.node_tree.nodes["wave_fade"].outputs[0].default_value = _fade(kit, fr)
    kit.key_each_frame(fset, [(sm.node_tree, 'nodes["wave_fade"].outputs[0].default_value')])
    f0 = start - life                     # pre-roll: the field is already full when it fades in
    while f0 <= nf:
        ob = bpy.data.objects.new(f"85_shell_{shells:02d}", me)
        c.objects.link(ob)
        ob.location = CENTRE
        ob.visible_shadow = False
        ob["keep_material"] = True
        try:
            ob.visible_diffuse = False         # rings light nothing; keeps the room clean
        except Exception:
            pass
        born = f0

        def setter(fr, born=born, ob=ob):
            age = fr - born
            alive = 0 <= age <= life and fr >= start
            r = max(0.005, GROW * age) if alive else 0.005
            ob.scale = (r, r, r)
            ob.hide_render = not alive
        frames = range(max(1, min(born - 1, start)), min(nf, born + life + 1) + 1)
        kit.key_each_frame(setter, [(ob, "scale"), (ob, "hide_render")], frames=frames)
        shells += 1
        f0 += PERIOD
    print(f"[report] 85_waves shells {shells} from frame {start}, every {PERIOD}, life {life} frames")
    kit.report(ctx.part)
