"""50_pcb: main board inside the tray (parts.json 50_pcb v2). Root space.

Board 0.270 x 0.190, z 0.004-0.0056, textured from tex/50_pcb_* (tools/pcb_tex_50.py: darker mask, jack footprints
from v2). Components batched by material: 1356 SMD (r/c/sot with tinned ends), 2 BGA, CPU EW8800 on substrate,
~30 medium ICs (soic/qfn/qfp) with two pin rows, 5 RF shields, 4 inductors, 5 jacks (+Y openings, gold contacts, back face y 0.100),
7 emissive LEDs, 3 coax cables to hinges A2-A4, 4 mounting holes. No cutter booleans: nothing of 50 is cut.
"""
import json
import math
import os

import bmesh
import bpy

TEX = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tex")
BX0, BY1, BW, BD = -0.135, 0.095, 0.270, 0.190
Z0, ZT = 0.004, 0.0056


def _img(name, noncolor=False):
    im = bpy.data.images.load(os.path.join(TEX, name), check_existing=True)
    if noncolor:
        im.colorspace_settings.name = "Non-Color"
    return im


def _mat(kit, name, hexc, rough=0.4, metal=0.0, coat=0.0, emit=None, strength=0.0, image=None, spec=0.5):
    m = bpy.data.materials.new("50_" + name)
    m.use_nodes = True
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = kit.srgb(hexc)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Coat Roughness"].default_value = 0.08
    b.inputs["Specular IOR Level"].default_value = spec
    if emit:
        b.inputs["Emission Color"].default_value = kit.srgb(emit)
        b.inputs["Emission Strength"].default_value = strength
    if image:
        tc = nt.nodes.new("ShaderNodeTexCoord")
        ti = nt.nodes.new("ShaderNodeTexImage")
        ti.image = _img(image)
        nt.links.new(tc.outputs["Generated"], ti.inputs["Vector"])
        nt.links.new(ti.outputs["Color"], b.inputs["Base Color"])
    return m


def _board_mat(kit):
    m = bpy.data.materials.new("50_board")
    m.use_nodes = True
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    ims = {}
    for key, fn, nc in (("d", "50_pcb_diff.png", False), ("r", "50_pcb_rough.png", True), ("m", "50_pcb_metal.png", True)):
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = _img(fn, nc)
        t.interpolation = "Closest" if key == "d" else "Linear"
        nt.links.new(tc.outputs["Generated"], t.inputs["Vector"])
        ims[key] = t
    nt.links.new(ims["d"].outputs["Color"], b.inputs["Base Color"])
    rm = nt.nodes.new("ShaderNodeMapRange")          # tex 0.24..0.59 -> 0.30..0.62
    rm.inputs["From Min"].default_value, rm.inputs["From Max"].default_value = 0.2, 0.6
    rm.inputs["To Min"].default_value, rm.inputs["To Max"].default_value = 0.3, 0.62
    nt.links.new(ims["r"].outputs["Color"], rm.inputs["Value"])
    nt.links.new(rm.outputs["Result"], b.inputs["Roughness"])
    nt.links.new(ims["m"].outputs["Color"], b.inputs["Metallic"])
    b.inputs["Coat Weight"].default_value = 0.12
    b.inputs["Coat Roughness"].default_value = 0.25
    b.inputs["Specular IOR Level"].default_value = 0.08
    b.inputs["Coat IOR"].default_value = 1.5
    # slight bump from the copper/trace relief
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.25
    bump.inputs["Distance"].default_value = 0.00004
    bw = nt.nodes.new("ShaderNodeRGBToBW")
    nt.links.new(ims["d"].outputs["Color"], bw.inputs["Color"])
    nt.links.new(bw.outputs["Val"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    return m


class Batch:
    """Many boxes in one mesh. add(centre, size, rotz_deg, z_bottom)."""

    def __init__(self):
        self.bm = bmesh.new()
        self.n = 0

    def add(self, x, y, zb, sx, sy, sz, rot=0):
        g = bmesh.ops.create_cube(self.bm, size=1.0)
        bmesh.ops.scale(self.bm, vec=(sx, sy, sz), verts=g["verts"])
        if rot:
            bmesh.ops.rotate(self.bm, verts=g["verts"], cent=(0, 0, 0),
                             matrix=__import__("mathutils").Matrix.Rotation(math.radians(rot), 3, "Z"))
        bmesh.ops.translate(self.bm, vec=(x, y, zb + sz / 2), verts=g["verts"])
        self.n += 1

    def obj(self, name, col, mat):
        me = bpy.data.meshes.new(name)
        self.bm.to_mesh(me)
        self.bm.free()
        me.materials.append(mat)
        ob = bpy.data.objects.new(name, me)
        col.objects.link(ob)
        return ob


def uv(u, v):
    return BX0 + u * BW, BY1 - v * BD


def build(ctx):
    kit, P = ctx.kit, ctx.P
    col = ctx.col()
    spec = {it["id"]: it for it in P["parts"]["50_pcb"]["items"]}
    lay = json.load(open(os.path.join(TEX, "50_pcb_layout.json")))
    objs = []
    counts = {}

    M = dict(
        black=_mat(kit, "epoxy", "#0e0f10", 0.5, spec=0.2),
        tan=_mat(kit, "cap_tan", "#8c6438", 0.4, spec=0.35),
        tin=_mat(kit, "tin", "#c9c6bc", 0.25, metal=1.0),
        gold=_mat(kit, "gold", "#d4a752", 0.22, metal=1.0),
        shield=_mat(kit, "shield", "#121316", 0.22, coat=0.6),
        jack=_mat(kit, "jack", "#101114", 0.25, coat=0.6),
        hole=_mat(kit, "hole", "#050505", 0.8),
        led=_mat(kit, "led", "#bfe4ff", 0.2, emit="#7cc8ff", strength=8.0),
        sub=_mat(kit, "cpu_sub", "#1d4a2a", 0.35, coat=0.5),
        bga=_mat(kit, "bga", "#9a9da2", 0.35, metal=0.5, image="50_bga.png"),
        bga_dark=_mat(kit, "bga_dark", "#555555", 0.4, metal=0.4, image="50_bga_dark.png"),
        cpu=_mat(kit, "cpu", "#c4c7cb", 0.38, metal=0.45, image="cpu.png"),
        ind=_mat(kit, "inductor", "#1e1f21", 0.6, spec=0.3),
        white=_mat(kit, "coax_white", "#e9e7e0", 0.45),
        coax=_mat(kit, "coax_black", "#111213", 0.4),
    )

    # ---- board with 4 real mounting holes
    b = spec["board"]
    board = kit.box("pcb_board", (b["x"][1] - b["x"][0], b["y"][1] - b["y"][0], ZT - Z0), col, _board_mat(kit),
                    ((b["x"][0] + b["x"][1]) / 2, 0.0, (Z0 + ZT) / 2))
    holes = []
    for sx in (-1, 1):
        for sy in (-1, 1):
            h = kit.cyl("pcb_holecut", 0.003, 0.004, col, None, seg=24)
            h.location = (sx * 0.127, sy * 0.087, Z0 - 0.001)
            holes.append(h)
    hc = kit.join(holes, "pcb_holecut")
    mod = board.modifiers.new("holes", "BOOLEAN")
    mod.operation, mod.solver, mod.object = "DIFFERENCE", "EXACT", hc
    board = kit.join([board], "pcb_board")
    bpy.data.objects.remove(hc)
    kit.bevel(board, 0.0004, 1)
    objs.append(board)
    counts["mount_holes"] = 4

    # ---- footprints of big parts (for the SMD skip rule)
    big = []                       # (x0, y0, x1, y1)

    def keep(x, y, hx, hy):
        big.append((x - hx, y - hy, x + hx, y + hy))

    # BGA
    for i, (u, v, s) in enumerate(lay["bga"]):
        x, y = uv(u, v)
        a = s * BW
        o = kit.box("pcb_bga%d" % i, (a, a, 0.0016), col, M["bga_dark"] if i == 0 else M["bga"], (x, y, ZT + 0.0003 + 0.0008))
        kit.bevel(o, 0.0003, 2); objs.append(o)
        keep(x, y, a / 2, a / 2)
    bga_balls = Batch()            # the substrate edge under the lid (dark rim)
    for (u, v, s) in lay["bga"]:
        x, y = uv(u, v)
        bga_balls.add(x, y, ZT, s * BW * 1.04, s * BW * 1.04, 0.0003)
    objs.append(bga_balls.obj("pcb_bga_sub", col, M["sub"]))
    counts["bga"] = len(lay["bga"])

    # CPU: substrate 1.25x + lid
    for (u, v, s) in lay["cpu"]:
        x, y = uv(u, v)
        a = s * BW
        sub = kit.box("pcb_cpu_sub", (a * 1.25, a * 1.25, 0.0008), col, M["sub"], (x, y, ZT + 0.0004))
        lid = kit.box("pcb_cpu_lid", (a, a, 0.0012), col, M["cpu"], (x, y, ZT + 0.0008 + 0.0006))
        kit.bevel(sub, 0.0002, 1); kit.bevel(lid, 0.0004, 2)
        objs += [sub, lid]
        keep(x, y, a * 0.625, a * 0.625)
    counts["cpu"] = len(lay["cpu"])

    # medium ICs (layout "ics": u, v, sx, sy, rot, kind): soic = pins on the two long sides, qfp = four sides,
    # qfn = no legs (pads are in the texture)
    ics, pins = Batch(), Batch()
    for (u, v, sx, sy, rot, kind) in lay["ics"]:
        x, y = uv(u, v)
        th = 0.0009 if kind == "qfn" else (0.0014 if kind == "qfp" else 0.0016)
        ics.add(x, y, ZT + (0.0 if kind == "qfn" else 0.0002), sx, sy, th)
        keep(x, y, sx / 2, sy / 2)
        sides = []
        if kind == "qfp":
            sides = [(0, 1), (0, -1), (1, 0), (-1, 0)]
        elif kind == "soic":
            sides = [(0, 1), (0, -1)] if sx >= sy else [(1, 0), (-1, 0)]
        pitch = 0.00065 if kind == "qfp" else 0.00127
        for (ax, ay) in sides:
            L = sx if ay else sy
            n = max(2, int((L - 0.0012) / pitch))
            for i in range(n):
                t = -(n - 1) * pitch / 2 + i * pitch
                if ay:
                    pins.add(x + t, y + ay * (sy / 2 + 0.0004), ZT, 0.0003 if kind == "qfp" else 0.0004, 0.0010, 0.0003)
                else:
                    pins.add(x + ax * (sx / 2 + 0.0004), y + t, ZT, 0.0010, 0.0003 if kind == "qfp" else 0.0004, 0.0003)
    o = ics.obj("pcb_ics", col, M["black"]); kit.bevel(o, 0.0002, 1); objs.append(o)
    objs.append(pins.obj("pcb_ic_pins", col, M["tin"]))
    counts["ics"] = len(lay["ics"])
    counts["ic_pins"] = pins.n

    # RF shields 0.015 x 0.012 x 0.008
    sh = Batch()
    for (x, y) in lay["shields"]:            # lead round 5: row of 6 moved right of the cut
        sh.add(x, y, ZT, 0.011, 0.012, 0.012)
        keep(x, y, 0.0055, 0.006)
    o = sh.obj("pcb_shields", col, M["shield"]); kit.bevel(o, 0.0009, 3); objs.append(o)
    counts["shields"] = len(lay["shields"])

    # inductors 0.0085 square, 0.006 tall, with a tinned base band
    ind, indb = Batch(), Batch()
    for (u, v) in lay["inductors"]:
        x, y = uv(u, v)
        ind.add(x, y, ZT + 0.0008, 0.0085, 0.0085, 0.0052)
        indb.add(x, y, ZT, 0.0088, 0.0088, 0.0008)
        keep(x, y, 0.0044, 0.0044)
    o = ind.obj("pcb_inductors", col, M["ind"]); kit.bevel(o, 0.0012, 3); objs.append(o)
    objs.append(indb.obj("pcb_inductor_base", col, M["tin"]))
    counts["inductors"] = len(lay["inductors"])

    # jacks 0.016 x 0.020 x 0.013, centres x = -0.110 + 0.032k, y 0.090 -> back face y 0.100, opening +Y
    jk, sock, cont = Batch(), Batch(), Batch()
    for k in range(5):
        x = -0.110 + 0.032 * k
        jk.add(x, 0.090, ZT, 0.016, 0.020, 0.013)
        sock.add(x, 0.0996, ZT + 0.0022, 0.0118, 0.0010, 0.0088)          # dark socket mouth on the +Y face
        for i in range(8):
            cont.add(x - 0.0042 + i * 0.0012, 0.0999, ZT + 0.0086, 0.0005, 0.0006, 0.0014)
        keep(x, 0.090, 0.008, 0.010)
    o = jk.obj("pcb_jacks", col, M["jack"]); kit.bevel(o, 0.0009, 3); objs.append(o)
    objs.append(sock.obj("pcb_jack_mouths", col, M["hole"]))
    objs.append(cont.obj("pcb_jack_contacts", col, M["gold"]))
    counts["jacks"] = 5

    # LEDs: front row y -0.088
    led = Batch()
    for k in range(7):
        led.add(-0.090 + 0.030 * k, -0.088, ZT, 0.003, 0.0018, 0.0012)
    o = led.obj("pcb_leds", col, M["led"]); objs.append(o)
    counts["leds"] = 7

    # SMD: body + tinned ends; skip any that overlap a bigger part
    body_k = {"r": Batch(), "c": Batch(), "sot": Batch(), "cl": Batch()}
    ends, legs = Batch(), Batch()
    K = 1.4                                  # lead authorised up to 1.5x
    SZ = {k: (a * K, b * K, c * K) for k, (a, b, c) in {"r": (0.0019, 0.0010, 0.0007), "c": (0.0021, 0.0012, 0.0011),
          "sot": (0.0026, 0.0018, 0.0010), "cl": (0.0032, 0.0016, 0.0014)}.items()}
    skipped = 0
    for (u, v, rot, kind) in lay["smd"]:
        x, y = uv(u, v)
        sx, sy, sz = SZ[kind]
        hx, hy = (sx / 2, sy / 2) if not rot else (sy / 2, sx / 2)
        if any(x + hx > a and x - hx < c and y + hy > b_ and y - hy < e for (a, b_, c, e) in big):
            skipped += 1
            continue
        if kind == "sot":
            body_k["sot"].add(x, y, ZT + 0.0002, sx, sy, sz - 0.0002, rot)
            for (dx, dy) in ((-0.00085, -1), (0.00085, -1), (0.0, 1)):
                lx, ly = dx, dy * (sy / 2 + 0.0002)
                if rot:
                    lx, ly = -ly, lx
                legs.add(x + lx, y + ly, ZT, 0.0004 if not rot else 0.0006, 0.0006 if not rot else 0.0004, 0.0003)
        else:
            body_k[kind].add(x, y, ZT, sx * 0.72, sy, sz, rot)
            for s in (-1, 1):
                ex, ey = (s * sx * 0.43, 0.0) if not rot else (0.0, s * sx * 0.43)
                ends.add(x + ex, y + ey, ZT, sx * 0.16, sy * 1.02, sz * 1.02, rot)
    objs.append(body_k["r"].obj("pcb_smd_r", col, M["black"]))
    objs.append(body_k["c"].obj("pcb_smd_c", col, M["tan"]))
    objs.append(body_k["sot"].obj("pcb_smd_sot", col, M["black"]))
    objs.append(body_k["cl"].obj("pcb_smd_cl", col, M["ind"]))
    objs.append(ends.obj("pcb_smd_ends", col, M["tin"]))
    objs.append(legs.obj("pcb_smd_legs", col, M["tin"]))
    counts["smd"] = sum(bk.n for bk in body_k.values())
    counts["smd_skipped"] = skipped

    # ---- coax cables (v2 routing) with U.FL connectors at the board end
    hinges = ctx.shared.get("hinges")
    routes = [
        ("A2", M["white"], [(0.002, 0.0705, 0.009), (0.002, 0.0745, 0.0165), (0.002, 0.082, 0.0212),
                            (0.001, 0.094, 0.0222), (-0.005, 0.1025, 0.0275), (-0.010, 0.106, 0.034)]),
        ("A3", M["coax"], [(0.052, 0.030, 0.009), (0.0515, 0.036, 0.0145), (0.050, 0.060, 0.019),
                           (0.047, 0.092, 0.024), (0.045, 0.106, 0.034)]),
        ("A4", M["coax"], [(0.110, 0.020, 0.009), (0.1105, 0.026, 0.0145), (0.113, 0.055, 0.019),
                           (0.115, 0.092, 0.024), (0.115, 0.106, 0.034)]),
    ]
    ufl = Batch()
    for name, m, pts in routes:
        objs.append(kit.pipe("pcb_cable_" + name, pts, 0.0012, col, m, seg=12))
        x, y = pts[0][0], pts[0][1]
        ufl.add(x, y, ZT, 0.0030, 0.0030, 0.0022)
    o = ufl.obj("pcb_ufl", col, M["gold"]); kit.bevel(o, 0.0003, 1); objs.append(o)
    counts["cables"] = len(routes)
    counts["hinges_shared"] = bool(hinges)

    kit.adopt(objs)
    print("[report] 50_pcb counts:", json.dumps(counts))
    kit.report(ctx.part)
