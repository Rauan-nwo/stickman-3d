"""30_internals: the toaster mechanism. Root space (origin = footprint centre on the counter, +X lever end, -Y front).

Builds: chassis frame, 3 mica element panels with zigzag nichrome (glow), 4 hinged wire guards with torsion springs,
2 wire bread racks on one sheet-steel slider + guide rod + compression return spring, lever stem, latch hook,
electromagnet + steel plate, brass leaf main contacts, timer PCB (chip, cap, resistors, potentiometer, cancel switch),
thermal fuse, wiring, and the hidden bimetal demo strip.

ctx.shared (each value 0..1 sets the pose; key_<name>(frame, v) keyframes it, Blender 5.3 safe):
  carriage(v)      0 = popped up (slider/tines z 0.120), 1 = pressed down (z 0.045). Moves racks, slider, spring,
                   leaf contact (closes in the last 4 mm), lever_slider (10_body knob) and 60_bread_lift.
  guard_close(v)   0..10 deg inward, clamped 9.8 (slice) / 7.7 (bagel visible).
  heat(v)          nichrome grey -> orange-red emission, mica faint glow, 4 small orange lights.
  bimetal_bend(v)  demo strip curls up to 25 deg (steel on top, brass below: brass expands more).
  bimetal_show(b)  show/hide the demo prop (hidden by default).   magnet(v): faint blue glow on the coil.
  carriage_height  float read by 60_bread at build time.
Preview env vars (this file only): T30_CARRIAGE, T30_GUARD, T30_HEAT, T30_BEND, T30_BIMETAL=1, HIDE_SHELL=1.
"""
import math
import os

import bmesh
import bpy
from mathutils import Matrix, Vector

UP, DOWN = 0.120, 0.045
SLOT_Y = 0.032
PANEL_Y = (-0.064, 0.0, 0.064)
PX, PZ = (-0.065, 0.065), (0.035, 0.150)
MICA_T = 0.0006
HINGE_Z = 0.030
GUARD_Y = (-0.060, -0.004, 0.004, 0.060)
ROD = (0.120, 0.0)
BASE = 0.0195


def srgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c) + (1.0,)


def pm(name, hexc, metal=0.0, rough=0.4, coat=0.0, trans=0.0, emit=None, es=0.0):
    m = bpy.data.materials.get(name)
    if m:
        return m
    m = bpy.data.materials.new(name)
    if m.node_tree is None:
        m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = srgb(hexc)
    b.inputs["Metallic"].default_value = metal
    b.inputs["Roughness"].default_value = rough
    for k, v in (("Coat Weight", coat), ("Transmission Weight", trans)):
        if k in b.inputs:
            b.inputs[k].default_value = v
    if emit:
        b.inputs["Emission Color"].default_value = srgb(emit)
        b.inputs["Emission Strength"].default_value = es
    m.diffuse_color = srgb(hexc)
    return m


def bsdf(m):
    return next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")


# ---------- small bmesh helpers ----------
def add_box(bm, lo, hi):
    vs = [bm.verts.new((x, y, z)) for z in (lo[2], hi[2]) for y in (lo[1], hi[1]) for x in (lo[0], hi[0])]
    for f in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)):
        bm.faces.new([vs[i] for i in f])


def boxes(name, col, mat, spans, bev=0.0):
    """One object from many boxes, spans = [(lo, hi), ...] in the object's own space."""
    bm = bmesh.new()
    for lo, hi in spans:
        add_box(bm, lo, hi)
    me = bpy.data.meshes.new(name)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    col.objects.link(ob)
    if bev:
        m = ob.modifiers.new("bevel", "BEVEL")
        m.width, m.segments, m.limit_method = bev, 2, "ANGLE"
        m.angle_limit = math.radians(40)
    return ob


def helix(c0, r, z0, z1, turns, axis="Z", n_per=24):
    pts = []
    n = int(turns * n_per)
    for i in range(n + 1):
        a = i / n_per * math.tau
        t = z0 + (z1 - z0) * i / n
        if axis == "Z":
            pts.append((c0[0] + r * math.cos(a), c0[1] + r * math.sin(a), t))
        else:  # along X
            pts.append((t, c0[1] + r * math.cos(a), c0[2] + r * math.sin(a)))
    return pts


def empty(name, col, loc, parent):
    e = bpy.data.objects.new(name, None)
    e.empty_display_size = 0.01
    e.location = loc
    col.objects.link(e)
    e.parent = parent
    return e


def build(ctx):
    kit, col = ctx.kit, ctx.col()
    root = kit.root()
    made = []

    def keep(ob):
        made.append(ob)
        return ob

    # ---------- materials ----------
    M = dict(
        steel=pm("30_steel", "#c9ccd0", 1.0, 0.18),
        frame=pm("30_frame", "#9fa3a8", 1.0, 0.32),
        dark=pm("30_dark_steel", "#3a3d42", 1.0, 0.35),
        mica=pm("30_mica", "#d9c7a0", 0.0, 0.22, coat=0.6, trans=0.35, emit="#ff7a2a", es=0.0),
        nichrome=pm("30_nichrome", "#8a8a88", 0.85, 0.45, emit="#ff7a14", es=0.0),
        copper=pm("30_copper", "#b8733a", 1.0, 0.25),
        black=pm("30_black", "#141416", 0.0, 0.3, coat=0.5),
        brass=pm("30_brass", "#c9a04a", 1.0, 0.22),
        silver=pm("30_silver", "#e4e6e8", 1.0, 0.12),
        pcb=pm("30_pcb", "#1f7a3a", 0.0, 0.35, coat=0.8),
        trace=pm("30_trace", "#d6b55a", 1.0, 0.25),
        ceramic=pm("30_ceramic", "#f2efe8", 0.0, 0.3, coat=0.4),
        wire_w=pm("30_wire_white", "#ece9e2", 0.0, 0.45),
        wire_k=pm("30_wire_black", "#1b1b1d", 0.0, 0.4),
        cap=pm("30_cap_blue", "#2a5fae", 0.0, 0.3, coat=0.6),
        res=pm("30_resistor", "#d9c49a", 0.0, 0.4),
        pot=pm("30_pot_blue", "#3a6fd0", 0.0, 0.3, coat=0.5),
        coil=pm("30_coil_copper", "#b8733a", 1.0, 0.25, emit="#5fb4ff", es=0.0),
    )

    # ---------- chassis frame (static) ----------
    sp = []
    for sx in (-1, 1):
        x = 0.069 * sx
        sp.append(((x - 0.002, -0.076, 0.018), (x + 0.002, 0.076, 0.021)))          # bottom rail along y
        sp.append(((x - 0.002, -0.072, 0.155), (x + 0.002, 0.072, 0.158)))          # top tie along y
        for py in PANEL_Y:
            sp.append(((x - 0.002, py - 0.003, 0.021), (x + 0.002, py + 0.003, 0.155)))   # post
            for z in (0.050, 0.135):                                                  # panel clips
                sp.append(((x - 0.0055 if sx > 0 else x - 0.0005, py - 0.0016, z - 0.004),
                           (x + 0.0005 if sx > 0 else x + 0.0055, py + 0.0016, z + 0.004)))
        for gy in GUARD_Y:                                                              # hinge brackets
            sp.append(((x - 0.002, gy - 0.0015, 0.021), (x + 0.002, gy + 0.0015, 0.0325)))
    for sy in (-1, 1):
        sp.append(((-0.071, 0.078 * sy - 0.002, 0.018), (0.090, 0.078 * sy + 0.002, 0.021)))   # long rails
    sp.append(((0.085, -0.080, 0.018), (0.138, 0.080, BASE)))                            # mechanism plate
    sp.append(((0.133, -0.008, BASE), (0.137, -0.004, 0.168)))                           # rod post
    sp.append(((0.117, -0.004, 0.163), (0.137, 0.004, 0.167)))                           # rod top strap
    keep(boxes("30_chassis", col, M["frame"], sp, bev=0.0006))

    # ---------- mica panels + nichrome ----------
    pan = []
    for py in PANEL_Y:
        pan.append(((PX[0], py - MICA_T / 2, PZ[0]), (PX[1], py + MICA_T / 2, PZ[1])))
    keep(boxes("30_mica_panels", col, M["mica"], pan))
    rib = []
    rw, rt, z0, z1 = 0.0025, 0.0003, 0.040, 0.145
    for py in PANEL_Y:
        for s in (1, -1):   # ribbon wound through edge notches: visible on both faces
            yc = py + s * (MICA_T / 2 + rt / 2 + 0.00005)
            ylo, yhi = yc - rt / 2, yc + rt / 2
            xs = [0.05 - 0.010 * i for i in range(11)]
            for i, x in enumerate(xs):
                rib.append(((x - rw / 2, ylo, z0 - rw / 2), (x + rw / 2, yhi, z1 + rw / 2)))
                if i < 10:
                    z = z1 if i % 2 == 0 else z0
                    rib.append(((xs[i + 1] - rw / 2, ylo, z - rw / 2), (x + rw / 2, yhi, z + rw / 2)))
            # leads to terminals: top-right (start) and bottom-left (end)
            rib.append(((0.05, ylo, z1 - rw / 2), (0.061, yhi, z1 + rw / 2)))
            rib.append(((-0.061, ylo, z0 - rw / 2), (-0.05, yhi, z0 + rw / 2)))
            # wrap-over tabs at the top/bottom edge notches
            for x in xs:
                for z in (PZ[1] - 0.0015, PZ[0] + 0.0015):
                    rib.append(((x - rw / 2, ylo, z - 0.0015), (x + rw / 2, yhi, z + 0.0015)))
    keep(boxes("30_nichrome", col, M["nichrome"], rib))
    term = []
    for py in PANEL_Y:
        for x, z in ((0.061, 0.145), (-0.061, 0.040)):
            t = kit.cyl("30_term", 0.0022, 0.004, col, M["silver"], seg=16, axis="Y")
            t.location = (x, py - 0.002, z)
            term.append(t)
    keep(kit.join(term, "30_terminals"))

    # ---------- wire guards (each on its own hinge pivot) ----------
    guards = []
    for gy in GUARD_Y:
        piv = empty(f"30_guard_pivot_{gy:+.3f}", col, (0.0, gy, HINGE_Z), root)
        parts = []
        for i in range(5):
            x = -0.060 + 0.030 * i
            parts.append(kit.pipe("g", [(x, 0, 0), (x, 0, 0.120)], 0.0007, col, M["steel"], seg=8, smooth=False))
        parts.append(kit.pipe("g", [(-0.066, 0, 0), (0.066, 0, 0)], 0.0011, col, M["steel"], seg=8, smooth=False))
        parts.append(kit.pipe("g", [(-0.062, 0, 0.120), (0.062, 0, 0.120)], 0.0009, col, M["steel"], seg=8, smooth=False))
        parts.append(kit.pipe("g", [(-0.062, 0, 0.060), (0.062, 0, 0.060)], 0.0006, col, M["steel"], seg=8, smooth=False))
        for sx in (-1, 1):   # hinge loops round the bar ends
            h = kit.cyl("g", 0.0018, 0.003, col, M["frame"], seg=16, axis="X")
            h.location = (0.0625 * sx - 0.0015, 0, 0)
            parts.append(h)
        sprg = kit.pipe("g", helix((0, 0, 0), 0.0019, 0.052, 0.057, 4, axis="X") +
                        [(0.057, 0.0, 0.006), (0.057, 0.0, 0.010)], 0.00035, col, M["steel"], seg=6, smooth=False)
        parts.append(sprg)
        g = kit.join(parts, f"30_guard_{gy:+.3f}")
        g.parent = piv
        g.location = (0, 0, 0)
        guards.append((piv, gy))
        made.append(g)

    # ---------- carriage assembly (moves in z; built at the UP pose) ----------
    car = empty("30_carriage_pivot", col, (0, 0, 0), root)
    cz = UP
    cparts = []
    rack = []
    for sy in (-1, 1):
        y = SLOT_Y * sy
        for i in range(7):
            x = -0.054 + 0.018 * i
            rack.append(kit.pipe("r", [(x, y - 0.015, cz + 0.004), (x, y - 0.015, cz - 0.0012),
                                       (x, y + 0.015, cz - 0.0012), (x, y + 0.015, cz + 0.004)],
                                 0.0012, col, M["steel"], seg=8, smooth=False))
        for side in (-1, 1):
            yr = y + 0.015 * side
            rack.append(kit.pipe("r", [(-0.058, yr, cz - 0.0012), (0.062, yr, cz - 0.0012),
                                       (0.086, 0.022 * sy + 0.002 * side, cz - 0.0012),
                                       (0.1045, 0.022 * sy + 0.002 * side, cz - 0.0012)],
                                 0.0014, col, M["steel"], seg=8, smooth=False))
    cparts.append(kit.join(rack, "30_racks"))
    sl = [((0.104, -0.025, cz - 0.006), (0.116, 0.025, cz + 0.034)),            # slider plate
          ((0.104, -0.025, cz - 0.006), (0.128, 0.028, cz - 0.0045)),           # foot tab
          ((0.115, -0.003, cz - 0.006), (0.1175, 0.003, cz + 0.034)),           # web to sleeve
          ((0.116, -0.023, cz + 0.009), (0.1395, -0.017, cz + 0.015)),          # lever stem
          ((0.110, -0.062, cz + 0.018), (0.119, -0.025, cz + 0.021)),           # latch arm
          ((0.116, -0.062, cz - 0.004), (0.119, -0.058, cz + 0.021)),           # latch leg
          ((0.116, -0.0615, cz - 0.0045), (0.1255, -0.0585, cz - 0.002))]       # latch toe
    cparts.append(boxes("30_slider", col, M["steel"], sl, bev=0.0005))
    sleeve = kit.cyl("30_sleeve", 0.0048, 0.040, col, M["steel"], seg=24)
    sleeve.location = (ROD[0], ROD[1], cz - 0.006)
    cparts.append(sleeve)
    cparts.append(boxes("30_steel_plate", col, M["dark"], [((0.112, 0.0125, cz - 0.008), (0.132, 0.0275, cz - 0.006))], bev=0.0004))
    cparts.append(boxes("30_contact_pusher", col, M["black"], [((0.109, -0.044, cz - 0.0025), (0.115, -0.025, cz + 0.004))], bev=0.0005))
    for ob in cparts:
        ob.parent = car
        made.append(ob)

    # guide rod + return spring (shape key: compressed)
    rod = kit.cyl("30_guide_rod", 0.003, 0.165 - BASE, col, M["silver"], seg=24)
    rod.location = (ROD[0], ROD[1], BASE)
    keep(rod)
    spr = kit.pipe("30_return_spring", helix((0, 0), 0.0052, 0.0006, UP - 0.006 - BASE - 0.0006, 14),
                   0.0005, col, M["steel"], seg=8, smooth=False)
    spr.location = (ROD[0], ROD[1], BASE)
    keep(spr)
    spr.shape_key_add(name="Basis")
    kd = spr.shape_key_add(name="down")
    L_up, L_dn = UP - 0.006 - BASE, DOWN - 0.006 - BASE
    for v in kd.data:
        v.co.z = v.co.z * L_dn / L_up
    spring_key = kd

    # ---------- latch hook ----------
    hk = [((0.126, -0.064, BASE), (0.134, -0.056, 0.026)),          # bracket
          ((0.1265, -0.0615, 0.027), (0.1305, -0.0585, 0.050)),     # hook body
          ((0.1215, -0.0615, 0.0435), (0.1305, -0.0585, 0.047))]    # hook lip
    keep(boxes("30_latch_hook", col, M["dark"], hk, bev=0.0004))
    pin = kit.cyl("30_latch_pin", 0.0012, 0.012, col, M["silver"], seg=12, axis="Y")
    pin.location = (0.130, -0.066, 0.029)
    keep(pin)
    keep(kit.pipe("30_latch_spring", helix((0, -0.060, 0.034), 0.0015, 0.131, 0.1365, 4, axis="X"),
                  0.0003, col, M["steel"], seg=6, smooth=False))

    # ---------- electromagnet ----------
    mx, my = 0.122, 0.020
    core = kit.cyl("30_magnet_core", 0.0045, 0.037 - BASE, col, M["black"], seg=24)
    core.location = (mx, my, BASE)
    keep(core)
    for z in (BASE, 0.0355):
        f = kit.cyl("30_bobbin", 0.0095, 0.001, col, M["black"], seg=32)
        f.location = (mx, my, z)
        keep(f)
    prof = []
    n = 60
    for i in range(n + 1):
        z = 0.0205 + 0.015 * i / n
        prof.append((z, 0.0078 + 0.00025 * abs(math.sin(i / n * 18 * math.pi))))
    coil = kit.lathe("30_magnet_coil", [(0.0205, 0.0046)] + prof + [(0.0355, 0.0046)], col, M["coil"], seg=40)
    coil.location = (mx, my, 0)
    keep(coil)
    pole = kit.cyl("30_pole_face", 0.0046, 0.0006, col, M["silver"], seg=24)
    pole.location = (mx, my, 0.0364)
    keep(pole)
    keep(boxes("30_magnet_mount", col, M["frame"], [((mx - 0.011, my - 0.011, BASE - 0.0005), (mx + 0.008, my + 0.011, BASE + 0.0003))]))

    # ---------- main contacts ----------
    keep(boxes("30_contact_block", col, M["ceramic"], [((0.130, -0.046, BASE), (0.138, -0.034, 0.050))], bev=0.0008))
    keep(boxes("30_leaf_lower", col, M["brass"], [((0.111, -0.043, 0.0397), (0.131, -0.037, 0.0403))]))
    r1 = kit.cyl("30_rivet_lo", 0.0015, 0.0008, col, M["silver"], seg=16)
    r1.location = (0.1125, -0.040, 0.0403)
    keep(r1)
    leaf_piv = empty("30_leaf_pivot", col, (0.130, -0.040, 0.0462), root)
    up_leaf = boxes("30_leaf_upper", col, M["brass"], [((-0.019, -0.003, -0.0003), (0.001, 0.003, 0.0003))])
    r2 = kit.cyl("r", 0.0015, 0.0008, col, M["silver"], seg=16)
    r2.location = (-0.0175, 0, -0.0011)
    up_leaf = kit.join([up_leaf, r2], "30_leaf_upper")
    up_leaf.parent = leaf_piv
    made.append(up_leaf)

    # ---------- timer PCB ----------
    PXc, PYc, PZc = 0.134, 0.030, 0.080
    pcb = []
    pcb.append(boxes("30_pcb", col, M["pcb"], [((PXc - 0.0008, PYc - 0.025, PZc - 0.030), (PXc + 0.0008, PYc + 0.025, PZc + 0.030))], bev=0.0004))
    xi = PXc - 0.0008   # inner face (components facing the slots)
    pcb.append(boxes("30_chip", col, M["black"], [((xi - 0.0016, 0.026, 0.070), (xi, 0.031, 0.077))], bev=0.0002))
    pins = []
    for k in range(4):
        z = 0.0710 + 0.0016 * k
        for y0, y1 in ((0.0248, 0.0262), (0.0308, 0.0322)):
            pins.append(((xi - 0.0006, y0, z - 0.0003), (xi, y1, z + 0.0003)))
    tr = [((xi - 0.00005, 0.020, 0.0735), (xi, 0.0255, 0.0740)), ((xi - 0.00005, 0.0315, 0.0720), (xi, 0.045, 0.0725)),
          ((xi - 0.00005, 0.045, 0.058), (xi, 0.0455, 0.0725)), ((xi - 0.00005, 0.012, 0.058), (xi, 0.0125, 0.100)),
          ((xi - 0.00005, 0.012, 0.0995), (xi, 0.040, 0.100)), ((xi - 0.00005, 0.020, 0.062), (xi, 0.0205, 0.0740))]
    pcb.append(boxes("30_pins", col, M["silver"], pins))
    pcb.append(boxes("30_traces", col, M["trace"], tr))
    cap = kit.cyl("30_capacitor", 0.003, 0.007, col, M["cap"], seg=20, axis="X")
    cap.rotation_euler = (0, math.pi, 0)
    cap.location = (xi, 0.044, 0.092)
    pcb.append(cap)
    for k, (y, z) in enumerate(((0.016, 0.088), (0.016, 0.082), (0.040, 0.064))):
        rr = kit.cyl("30_res", 0.0009, 0.005, col, M["res"], seg=12, axis="Y")
        rr.location = (xi - 0.0014, y - 0.0025, z)
        pcb.append(rr)
    pcb.append(boxes("30_res_leads", col, M["silver"], [((xi - 0.0016, 0.0125, z - 0.0002), (xi, 0.0135, z + 0.0002)) for z in (0.088, 0.082)]))
    xo = PXc + 0.0008   # outer face: pot to the dial, cancel switch behind CANCEL
    pot = kit.cyl("30_pot_body", 0.008, 0.0028, col, M["pot"], seg=32, axis="X")
    pot.location = (xo, 0.030, 0.090)
    pcb.append(pot)
    sh = kit.cyl("30_pot_shaft", 0.003, 0.150 - xo - 0.0028, col, M["silver"], seg=20, axis="X")
    sh.location = (xo + 0.0028, 0.030, 0.090)
    pcb.append(sh)
    pcb.append(boxes("30_cancel_switch", col, M["black"], [((xo, 0.009, 0.052), (xo + 0.0025, 0.015, 0.058))], bev=0.0003))
    bt = kit.cyl("30_cancel_btn", 0.0015, 0.0012, col, M["silver"], seg=12, axis="X")
    bt.location = (xo + 0.0025, 0.012, 0.055)
    pcb.append(bt)
    for y in (0.008, 0.052):
        p = kit.cyl("30_pcb_post", 0.0022, 0.106 - BASE, col, M["frame"], seg=16)
        p.location = (0.131, y, BASE)
        pcb.append(p)
    for ob in pcb:
        made.append(ob)

    # ---------- thermal fuse ----------
    fz = kit.cyl("30_thermal_fuse", 0.002, 0.012, col, M["ceramic"], seg=16, axis="X")
    fz.location = (0.074, 0.0, 0.160)
    keep(fz)
    keep(boxes("30_fuse_clip", col, M["frame"], [((0.071, -0.0025, 0.155), (0.075, 0.0025, 0.1615))]))
    keep(kit.pipe("30_fuse_lead", [(0.086, 0, 0.160), (0.090, 0, 0.160), (0.090, 0, 0.024), (0.090, 0.072, 0.024),
                                   (0.1365, 0.072, 0.024), (0.1365, 0.050, 0.050)], 0.0007, col, M["silver"], seg=8, smooth=False))

    # ---------- wiring ----------
    W = [("w", [(0.064, -0.064, 0.145), (0.073, -0.058, 0.140), (0.073, -0.058, 0.026), (0.095, -0.072, 0.024),
                (0.133, -0.072, 0.024), (0.134, -0.046, 0.032)]),
         ("k", [(0.064, 0.0, 0.145), (0.073, 0.006, 0.140), (0.073, 0.006, 0.026), (0.080, 0.012, 0.024),
                (0.085, 0.040, 0.024), (0.100, 0.068, 0.024), (0.1365, 0.060, 0.030), (0.1365, 0.045, 0.050)]),
         ("w", [(0.064, 0.064, 0.145), (0.073, 0.058, 0.140), (0.073, 0.058, 0.026), (0.095, 0.072, 0.0235),
                (0.130, 0.074, 0.0235), (0.1365, 0.030, 0.0235), (0.1365, 0.020, 0.050)]),
         ("k", [(0.1365, 0.040, 0.050), (0.1372, 0.036, 0.026), (0.131, 0.030, 0.0225), (0.124, 0.030, 0.022)]),
         ("k", [(0.1365, 0.006, 0.050), (0.1374, -0.012, 0.030), (0.1374, -0.030, 0.026), (0.136, -0.036, 0.030)])]
    for i, (c, pts) in enumerate(W):
        keep(kit.pipe(f"30_wire_{i}", pts, 0.0012, col, M["wire_w" if c == "w" else "wire_k"], seg=10, smooth=False))

    # ---------- heat lights ----------
    lights = []
    for py in PANEL_Y:
        for s in ([1, -1] if py == 0 else ([1] if py < 0 else [-1])):
            ld = bpy.data.lights.new(f"30_heat_{py:+.3f}_{s}", "POINT")
            ld.color = (1.0, 0.36, 0.06)
            ld.energy = 0.0
            ld.shadow_soft_size = 0.05
            lo = bpy.data.objects.new(ld.name, ld)
            lo.location = (0.0, py + s * 0.010, 0.028)
            col.objects.link(lo)
            lights.append(ld)
            made.append(lo)

    # ---------- bimetal demo (hidden prop) ----------
    bpiv = empty("30_bimetal_pivot", col, (-0.100, -0.072, 0.1655), root)
    bm = bmesh.new()
    n, L, w = 40, 0.080, 0.008
    ang = math.radians(25)
    R = L / ang

    def strip(z0, z1, mi):
        vs = []
        for i in range(n + 1):
            s = L * i / n
            for y in (-w / 2, w / 2):
                for z in (z0, z1):
                    vs.append(bm.verts.new((s, y, z)))
        for i in range(n):
            a = i * 4
            b = a + 4
            # vertex order per station: (y-,z0),(y-,z1),(y+,z0),(y+,z1)
            for q in ((a + 0, a + 2, b + 2, b + 0), (a + 1, b + 1, b + 3, a + 3),
                      (a + 0, b + 0, b + 1, a + 1), (a + 2, a + 3, b + 3, b + 2)):
                f = bm.faces.new([vs[k] for k in q])
                f.material_index = mi
        for q, a in (((0, 1, 3, 2), 0), ((0, 2, 3, 1), n * 4)):
            f = bm.faces.new([vs[a + k] for k in q])
            f.material_index = mi
    strip(0.0, 0.0008, 0)        # brass below (expands more)
    strip(0.0008, 0.0016, 1)     # steel on top -> curls up
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new("30_bimetal_strip")
    bm.to_mesh(me)
    bm.free()
    me.materials.append(M["brass"])
    me.materials.append(pm("30_bimetal_steel", "#8e9296", 1.0, 0.3))
    bstrip = bpy.data.objects.new("30_bimetal_strip", me)
    col.objects.link(bstrip)
    bstrip.parent = bpiv
    bstrip.shape_key_add(name="Basis")
    bk = bstrip.shape_key_add(name="bend")
    for v in bk.data:
        s, zz = v.co.x, v.co.z
        v.co.x = (R - zz) * math.sin(s / R)
        v.co.z = R - (R - zz) * math.cos(s / R)
    clamp = boxes("30_bimetal_clamp", col, M["dark"], [((-0.010, -0.007, -0.004), (0.004, 0.007, 0.0002)),
                                                         ((-0.010, -0.007, 0.0014), (0.004, 0.007, 0.0045))], bev=0.0006)
    scr = kit.cyl("s", 0.0022, 0.002, col, M["silver"], seg=16)
    scr.location = (-0.004, 0, 0.0045)
    clamp = kit.join([clamp, scr], "30_bimetal_clamp")
    clamp.parent = bpiv
    bim = [bstrip, clamp]
    made += bim

    kit.adopt(made)

    # ---------- pose functions ----------
    nich, mica, coilb = bsdf(M["nichrome"]), bsdf(M["mica"]), bsdf(M["coil"])
    lever = ctx.shared.get("lever_slider")
    lever_z0 = lever.location.z if lever is not None else None

    def bread_lift():
        return ctx.shared.get("bread_lift") or bpy.data.objects.get("60_bread_lift")

    def carriage(v):
        v = min(1.0, max(0.0, float(v)))
        h = UP + (DOWN - UP) * v
        car.location.z = h - UP
        kd.value = v
        d = min(0.004, max(0.0, 0.0465 - (h - 0.0025)))
        leaf_piv.rotation_euler.y = -math.asin(d / 0.0175)
        if lever is not None:
            lever.location.z = lever_z0 + (h - UP)
        bl = bread_lift()
        if bl is not None:
            bl.location.z = h
        ctx.shared["carriage_height"] = h

    def key_carriage(frame, v):
        carriage(v)
        car.keyframe_insert("location", index=2, frame=frame)
        leaf_piv.keyframe_insert("rotation_euler", index=1, frame=frame)
        kd.keyframe_insert("value", frame=frame)
        if lever is not None:
            lever.keyframe_insert("location", index=2, frame=frame)
        bl = bread_lift()
        if bl is not None:
            bl.keyframe_insert("location", index=2, frame=frame)

    def guard_close(v):
        v = min(1.0, max(0.0, float(v)))
        bag = ctx.shared.get("bagel")
        lim = 7.7 if (bag is not None and not bag.hide_render) else 9.8
        a = math.radians(min(10.0 * v, lim))
        for piv, gy in guards:
            centre = -SLOT_Y if gy < 0 else SLOT_Y
            s = 1 if centre > gy else -1
            piv.rotation_euler.x = -s * a

    def key_guard_close(frame, v):
        guard_close(v)
        for piv, _ in guards:
            piv.keyframe_insert("rotation_euler", index=0, frame=frame)

    cold, hot = srgb("#8a8a88"), srgb("#c2410c")

    def heat(v):
        v = min(1.0, max(0.0, float(v)))
        nich.inputs["Base Color"].default_value = tuple(c0 + (c1 - c0) * v for c0, c1 in zip(cold, hot))
        nich.inputs["Emission Color"].default_value = tuple(a + (b - a) * v for a, b in zip(srgb("#ff5a00"), srgb("#ff7a00")))
        nich.inputs["Emission Strength"].default_value = 2.5 * v ** 1.5
        mica.inputs["Emission Strength"].default_value = 0.04 * v ** 2
        for ld in lights:
            ld.energy = 2.5 * v

    def key_heat(frame, v):
        heat(v)
        nich.inputs["Base Color"].keyframe_insert("default_value", frame=frame)
        nich.inputs["Emission Strength"].keyframe_insert("default_value", frame=frame)
        nich.inputs["Emission Color"].keyframe_insert("default_value", frame=frame)
        mica.inputs["Emission Strength"].keyframe_insert("default_value", frame=frame)
        for ld in lights:
            ld.keyframe_insert("energy", frame=frame)

    def magnet(v):
        coilb.inputs["Emission Strength"].default_value = 1.5 * min(1.0, max(0.0, float(v)))

    def key_magnet(frame, v):
        magnet(v)
        coilb.inputs["Emission Strength"].keyframe_insert("default_value", frame=frame)

    def bimetal_bend(v):
        bk.value = min(1.0, max(0.0, float(v)))

    def key_bimetal_bend(frame, v):
        bimetal_bend(v)
        bk.keyframe_insert("value", frame=frame)

    def bimetal_show(on=True):
        for ob in bim:
            ob.hide_render = not on

    S = ctx.shared
    S.update(carriage=carriage, key_carriage=key_carriage, guard_close=guard_close, key_guard_close=key_guard_close,
             heat=heat, key_heat=key_heat, magnet=magnet, key_magnet=key_magnet, bimetal_bend=bimetal_bend,
             key_bimetal_bend=key_bimetal_bend, bimetal_show=bimetal_show, bimetal=bpiv, carriage_pivot=car,
             guard_pivots=[g for g, _ in guards])

    # ---------- preview pose (env, this part only) ----------
    env = os.environ.get
    carriage(float(env("T30_CARRIAGE", "0")))
    guard_close(float(env("T30_GUARD", "0")))
    heat(float(env("T30_HEAT", "0")))
    bimetal_bend(float(env("T30_BEND", "0")))
    bimetal_show(env("T30_BIMETAL", "0") == "1")
    if env("HIDE_SHELL", "0") == "1":
        for ob in list(S.get("shell_objects", [])) + [o for o in bpy.data.objects if o.get("shell")]:
            ob.hide_render = ob.hide_viewport = True

    print(f"[report] 30_internals: panels 3, ribbon faces 4 x 11 runs, guards {len(guards)}, racks 2 x 7 tines, "
          f"spring 14 turns, lights {len(lights)}, carriage h {S['carriage_height']:.3f}, objects {len(made)}")
    kit.report(ctx.part)
