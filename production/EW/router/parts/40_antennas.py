"""40_antennas: six paddle antennas on barrel hinges, opaque (cut_diff) + glass twins (cut_keep) + internals.

Numbers from parts.json 40_antennas. Each antenna: hinge barrel (r 0.0105, len 0.028, rounded ends) whose axis is
X (back four) or Y (side two); a paddle 0.024 x 0.011 x 0.205 rising from the hinge centre, 0.016 neck at its base,
rounded-rect section (r 0.004), semicircular tip (r 0.012). Tilt = Rx(back) then Ry(side), see conventions.
Glass twins share the meshes with a frosted transmission + orange rim material. Internals: coax, brass sleeve,
white collar along the paddle axis. ctx.shared['hinges'] = six root-space hinge centres.
Preview the cut with env CUT_X (handled by 12_cutter).
"""
import math

import bmesh
import bpy
from mathutils import Matrix, Vector

HINGES = [  # centre, hinge axis, (back, side) tilt deg, small per-antenna variation
    ((-0.156, -0.060, 0.034), "Y", (0.0, -18.0)),
    ((-0.105, 0.114, 0.034), "X", (-5.0, -6.0)),
    ((-0.010, 0.114, 0.034), "X", (-5.0, -2.0)),
    ((0.045, 0.114, 0.034), "X", (-5.0, 2.0)),
    ((0.115, 0.114, 0.034), "X", (-5.0, 6.0)),
    ((0.156, 0.060, 0.034), "Y", (0.0, 18.0)),
]
JITTER = [(0.4, 0.3), (-0.6, -0.4), (0.5, 0.6), (-0.3, -0.5), (0.7, 0.2), (0.0, -0.4)]

W, D, L = 0.024, 0.011, 0.205
NECK_L, NECK_W, NECK_D = 0.016, 0.016, 0.008
R_TIP, R_SEC = 0.012, 0.004
HR, HL = 0.0105, 0.028


def srgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]


def _principled(name, hexc, rough, metal=0.0, coat=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*srgb(hexc), 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if coat:
        b.inputs["Coat Weight"].default_value = coat
        b.inputs["Coat Roughness"].default_value = 0.15
    return m


def glass_mat(name, rough=0.28, rim_lo=0.62, rim_hi=0.82, strength=6.0, tint="#f3ece4"):
    """Frosted glass (transmission 1, IOR 1.2) mixed with an orange fresnel rim emission #ff5a14."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    out = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*srgb(tint), 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Transmission Weight"].default_value = 0.0
    b.inputs["IOR"].default_value = 1.2
    lw = nt.nodes.new("ShaderNodeLayerWeight")
    lw.inputs["Blend"].default_value = 0.5
    mr = nt.nodes.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value = rim_lo
    mr.inputs["From Max"].default_value = rim_hi
    nt.links.new(lw.outputs["Facing"], mr.inputs["Value"])
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (*srgb("ff3c00"), 1)
    em.inputs["Strength"].default_value = strength
    # EEVEE-robust body: mostly a light transparent layer, some frosted principled on top
    tr = nt.nodes.new("ShaderNodeBsdfTransparent")
    tr.inputs["Color"].default_value = (1, 1, 1, 1)
    body = nt.nodes.new("ShaderNodeMixShader")
    body.inputs["Fac"].default_value = 0.1
    gl = nt.nodes.new("ShaderNodeBsdfGlossy")
    gl.inputs["Color"].default_value = (1, 1, 1, 1)
    gl.inputs["Roughness"].default_value = 0.1
    fr = nt.nodes.new("ShaderNodeLayerWeight")
    fr.inputs["Blend"].default_value = 0.3
    nt.links.new(fr.outputs["Fresnel"], body.inputs["Fac"])
    milk = nt.nodes.new("ShaderNodeEmission")
    milk.inputs["Color"].default_value = (*srgb("f0ede8"), 1)
    milk.inputs["Strength"].default_value = 1.0
    tm = nt.nodes.new("ShaderNodeMixShader")
    tm.inputs["Fac"].default_value = 0.08
    nt.links.new(tr.outputs[0], tm.inputs[1])
    nt.links.new(milk.outputs[0], tm.inputs[2])
    nt.links.new(tm.outputs[0], body.inputs[1])
    nt.links.new(gl.outputs[0], body.inputs[2])
    for k, v in (("surface_render_method", "BLENDED"), ("use_transparency_overlap", True),
                 ("use_raytrace_refraction", False), ("use_backface_culling", False)):
        try:
            setattr(m, k, v)
        except Exception as e:
            print(f"[part] 40 glass setting {k} failed: {e}")
    print(f"[part] 40 {name} surface_render_method = {getattr(m, 'surface_render_method', '?')}")
    mx = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(mr.outputs["Result"], mx.inputs["Fac"])
    nt.links.new(body.outputs[0], mx.inputs[1])
    nt.links.new(em.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], out.inputs["Surface"])
    return m


def _outline():
    """Paddle silhouette in local (x, z): neck, a short shoulder, body, semicircular tip. CCW."""
    nw, w = NECK_W / 2, W / 2
    sh = 0.006  # shoulder taper length
    right = [(nw, 0.0), (nw, NECK_L)]
    for i in range(1, 7):  # smooth shoulder
        t = i / 6
        s = 0.5 - 0.5 * math.cos(math.pi * t)
        right.append((nw + (w - nw) * s, NECK_L + sh * t))
    zc = L - R_TIP
    tip = [(R_TIP * math.cos(a), zc + R_TIP * math.sin(a))
           for a in [math.pi * i / 24 for i in range(0, 25)]]
    left = [(-x, z) for x, z in reversed(right)]
    return right + tip[1:-1] + left


def paddle_mesh(name):
    """Extruded outline, body depth D; neck thinner (NECK_D) via per-vertex depth. Bevel gives the round section."""
    pts = _outline()
    bm = bmesh.new()
    front, back = [], []
    for x, z in pts:
        t = min(1.0, max(0.0, (z - NECK_L) / 0.006))
        d = (NECK_D + (D - NECK_D) * (0.5 - 0.5 * math.cos(math.pi * t))) / 2
        front.append(bm.verts.new((x, -d, z)))
        back.append(bm.verts.new((x, d, z)))
    n = len(pts)
    bm.faces.new(back)
    bm.faces.new(list(reversed(front)))
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((front[i], front[j], back[j], back[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    return me


def hinge_mesh(name):
    """Barrel along local X, rounded ends (lathe with spherical-ish end caps)."""
    bm = bmesh.new()
    seg, rings = 40, 6
    rc = 0.004  # end rounding
    prof = []
    for i in range(rings + 1):
        a = math.pi / 2 * (1 - i / rings)
        prof.append((-HL / 2 + rc - rc * math.sin(a), HR - rc + rc * math.cos(a)))
    prof += [(-x, r) for x, r in reversed(prof)]
    prof = [(-HL / 2, 0.0)] + prof + [(HL / 2, 0.0)]
    grid = []
    for x, r in prof:
        row = []
        for k in range(seg):
            a = math.tau * k / seg
            row.append(bm.verts.new((x, r * math.cos(a), r * math.sin(a))))
        grid.append(row)
    for i in range(len(grid) - 1):
        for k in range(seg):
            kk = (k + 1) % seg
            bm.faces.new((grid[i][k], grid[i][kk], grid[i + 1][kk], grid[i + 1][k]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-7)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    for p in me.polygons:
        p.use_smooth = True
    bm.free()
    return me


def _obj(name, me, mat, col, mw):
    ob = bpy.data.objects.new(name, me)
    col.objects.link(ob)
    if mat and not ob.data.materials:
        ob.data.materials.append(mat)
    ob.matrix_world = mw
    return ob


def _smooth_bevel(ob, width, seg):
    m = ob.modifiers.new("round", "BEVEL")
    m.width, m.segments, m.limit_method, m.angle_limit = width, seg, "ANGLE", math.radians(30)
    m.profile = 0.5
    for p in ob.data.polygons:
        p.use_smooth = True
    try:
        ob.modifiers.new("wn", "WEIGHTED_NORMAL").keep_sharp = False
    except Exception:
        pass


def build(ctx):
    kit = ctx.kit
    col = ctx.col()
    sh = ctx.shared
    cut_diff = sh.get("cut_diff", lambda o: None)
    cut_keep = sh.get("cut_keep", lambda o: None)

    white = _principled("40_white", "#cdc8bd", 0.4, coat=0.3)
    glass = glass_mat("40_glass", rough=0.2, rim_lo=0.7, rim_hi=0.8, strength=3.0, tint="#f6f2ec")
    glass_h = glass_mat("40_glass_hinge", rough=0.6, rim_lo=0.75, rim_hi=0.95, strength=2.0, tint="#f6f2ea")
    brass = _principled("40_brass", "#b88a3c", 0.3, metal=1.0)
    collar = _principled("40_collar", "#f8f7f2", 0.35, coat=0.3)
    cb = next(n for n in collar.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    cb.inputs["Emission Color"].default_value = (1, 1, 1, 1)
    cb.inputs["Emission Strength"].default_value = 0.3
    coax = _principled("40_coax", "#0d0d0e", 0.5)

    pme = paddle_mesh("40_paddle")
    hme_x = hinge_mesh("40_hinge")
    made, hinges = [], []
    for i, ((cx, cy, cz), ax, (back, side)) in enumerate(HINGES):
        jb, js = JITTER[i]
        c = Vector((cx, cy, cz))
        hinges.append((cx, cy, cz))
        spin = Matrix.Rotation(math.radians(90), 4, "Z") if ax == "Y" else Matrix.Identity(4)
        tilt = (Matrix.Rotation(math.radians(side + js), 4, "Y") @
                Matrix.Rotation(math.radians(back + (jb if back else 0.0)), 4, "X"))
        mp = Matrix.Translation(c) @ tilt @ spin
        mh = Matrix.Translation(c) @ spin  # barrel stays on the case axis

        for tag, mat_p, mat_h, fn in (("", white, white, cut_diff), ("_glass", glass, white, cut_keep)):
            p = _obj(f"40_paddle{i}{tag}", pme, mat_p, col, mp)
            p.data = pme.copy() if tag else pme
            p.data.materials.clear()
            p.data.materials.append(mat_p)
            _smooth_bevel(p, R_SEC, 4)
            h = _obj(f"40_hinge{i}{tag}", hme_x.copy() if tag else hme_x, None, col, mh)
            h.data.materials.clear()
            h.data.materials.append(mat_h)
            fn(p)
            fn(h)
            made += [p, h]

        # internals along local +Z of the paddle
        def along(z0, z1, r, mat, name, seg=16):
            ob = kit.cyl(name, r, z1 - z0, col, mat, seg=seg, axis="Z")
            ob.matrix_world = mp @ Matrix.Translation((0, 0, z0))
            for pl in ob.data.polygons:
                pl.use_smooth = True
            return ob
        made.append(along(0.0, 0.13, 0.0011, coax, f"40_coax{i}", 12))
        made.append(along(0.115 - 0.0275, 0.115 + 0.0275, 0.0022, brass, f"40_sleeve{i}"))
        made.append(along(0.143 - 0.003, 0.143 + 0.003, 0.0032, collar, f"40_collar{i}"))

    kit.adopt(made)
    sh["hinges"] = hinges
    print(f"[part] 40_antennas objects {len(made)} paddles 6+6 hinges 6+6 internals {3 * 6}")
    kit.report(ctx.part)
