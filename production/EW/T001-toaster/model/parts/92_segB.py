"""92_segB: segment B (0:35-1:50) - nichrome wire, mica panels, wire guards. World space.
Range: at("so you try electricity") start -> 0.5 s before at("between two red-hot walls") start.
A demo stage on the counter left of the toaster (D) carries the props; the camera travels between the stage and
the toaster's slot. Every prop is built here and hidden outside its beat (hide_render + scale keys).
"""
import math
import os
import sys

import bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(HERE, "tools"))
from anchor import at, frame  # noqa: E402

TOP = 0.92
D = Vector((0.46, -0.06, TOP))          # demo stage centre on the counter
ORANGE, NAVY = "#ff7a1a", "#16213a"


def srgb(h, a=1.0):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c) + (a,)


def F(phrase, n=1, end=False):
    s, e = at(phrase, n)
    return frame(e if end else s)


def mat(name, hexc, metal=0.0, rough=0.35, coat=0.0, emit="#000000", es=0.0, trans=0.0):
    m = bpy.data.materials.new(name)
    if m.node_tree is None:
        m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = srgb(hexc)
    b.inputs["Metallic"].default_value = metal
    b.inputs["Roughness"].default_value = rough
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Transmission Weight"].default_value = trans
    b.inputs["Emission Color"].default_value = srgb(emit)
    b.inputs["Emission Strength"].default_value = es
    if trans > 0:
        try:
            m.surface_render_method = "DITHERED"
            m.use_raytrace_refraction = True
        except Exception:
            pass
    return m, b


def lerp(a, b, u):
    return a + (b - a) * u


def smooth(u):
    u = min(1.0, max(0.0, u))
    return u * u * (3 - 2 * u)


def build(ctx):
    kit, scene = ctx.kit, ctx.scene
    c = ctx.col()
    S = ctx.shared
    if scene.frame_end < 5670:
        scene.frame_end = 5670

    f0 = F("so you try electricity")
    f_end = 2632                                       # lead: C owns 2633+

    # ---------------- anchors ----------------
    A = dict(
        push=F("push current through"), fights=F("the wire fights back"), heat=F("turns into heat"),
        glows=F("the wire glows"), oxy=F("the oxygen eats"), snap=F("snaps"), y1905=F("in 1905"),
        nicr=F("nickel and chromium"), cool=F("cool down and glow again"), why=F("that's why the wires"),
        floppy=F("a hot wire is floppy"), sags=F("sags"), live=F("now the whole toaster is live"),
        flat=F("flatten it into a ribbon"), wind=F("wind it around"), panel=F("one panel on each side"),
        peek=F("when you peek inside"), fall=F("bread can fall"), two=F("no two slices"), cage=F("a cage of wire"),
        squeeze=F("swing in and squeeze"), bagel=F("thin slice or fat bagel"), closes=F("closes in on your bagel"))

    # ---------------- materials ----------------
    m_term, _ = mat("92_terminal_base", "#2a2d33", 0.0, 0.3, coat=0.6)
    m_brass, _ = mat("92_brass", "#d4a94e", 1.0, 0.2)
    m_wire1, b_wire1 = mat("92_wire_old", "#9a9a96", 0.9, 0.35, emit="#ff5a00")
    m_wire2, b_wire2 = mat("92_nichrome", "#a7a9ab", 0.9, 0.3, emit="#ff5a00")
    m_rib, b_rib = mat("92_ribbon", "#b0b2b4", 0.9, 0.28, emit="#ff5a00")
    m_rib2, b_rib2 = mat("92_ribbon2", "#b0b2b4", 0.9, 0.28, emit="#ff5a00")
    m_mica, b_mica = mat("92_mica", "#e8d6b0", 0.0, 0.12, coat=0.7, trans=0.92, emit="#ff7a2a")
    m_flake, _ = mat("92_flake", "#2b2420", 0.2, 0.8)
    m_spark, _ = mat("92_spark", "#ffd27a", emit="#ffcf6a", es=40.0)
    m_or, _ = mat("92_arrow", ORANGE, 0.0, 0.18, coat=1.0, emit=ORANGE, es=0.6)
    m_navy, _ = mat("92_plaque", NAVY, 0.0, 0.35, coat=0.5)
    m_white, _ = mat("92_text", "#ffffff", 0.0, 0.4, emit="#ffffff", es=0.4)
    m_plate, b_plate = mat("92_plate", "#bfc3c8", 1.0, 0.22, emit="#ff1a1a")
    m_bolt, _ = mat("92_bolt", "#ffd21a", 0.0, 0.25, coat=1.0, emit="#ffb000", es=3.0)
    m_guard, _ = mat("92_guard", "#f2f4f6", 1.0, 0.1, emit="#ffffff", es=0.15)
    for m in (m_spark, m_bolt, m_or, m_white):
        pass

    allprops = []

    def grp(name, loc):
        e = bpy.data.objects.new(name, None)
        e.empty_display_size = 0.02
        e.location = loc
        c.objects.link(e)
        return e

    def adopt(ob, parent):
        ob.parent = parent
        allprops.append(ob)
        return ob

    # visibility: group empty scales in/out with ease, children hide_render keyed
    def show(g, f_in, f_out, grow=12, shrink=10, s1=(1, 1, 1)):
        g.scale = (0.001,) * 3
        for f in (f0, f_in):
            g.keyframe_insert("scale", frame=f)
        g.scale = s1
        g.keyframe_insert("scale", frame=f_in + grow)
        g.keyframe_insert("scale", frame=f_out - shrink)
        g.scale = (0.001,) * 3
        g.keyframe_insert("scale", frame=f_out)
        g.keyframe_insert("scale", frame=f_end)
        kids = [g] + list(g.children_recursive)
        for ob in kids:
            for f, h in ((f0, True), (f_in - 1, True), (f_in, False), (f_out, False), (f_out + 1, True), (f_end, True)):
                ob.hide_render = h
                ob.keyframe_insert("hide_render", frame=f)

    def arrow(name, length=0.05, w=0.010, head=0.018, depth=0.006):
        # flat arrow along +X (tip at x=length), extruded along Y, centred at origin's tail
        hw, hh = w / 2, w * 1.1
        pts = [(0, -hw), (length - head, -hw), (length - head, -hh - hw), (length, 0), (length - head, hh + hw),
               (length - head, hw), (0, hw)]
        n = len(pts)
        vs = [(x, -depth / 2, z) for x, z in pts] + [(x, depth / 2, z) for x, z in pts]
        faces = [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
        ob = kit.mesh(name, vs, faces, c, m_or)
        kit.bevel(ob, 0.0012, 2)
        return ob

    def chevron(name, s=0.010):
        pts = [(-s, -s), (0, 0), (-s, s), (-s * 0.55, s), (s * 0.45, 0), (-s * 0.55, -s)]
        n = len(pts)
        d = 0.003
        vs = [(x, -d, z) for x, z in pts] + [(x, d, z) for x, z in pts]
        faces = [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
        return kit.mesh(name, vs, faces, c, m_or)

    FONT = None
    for p in ("C:/Windows/Fonts/arialbd.ttf", "C:/Windows/Fonts/segoeuib.ttf"):
        if os.path.exists(p):
            FONT = bpy.data.fonts.load(p, check_existing=True)
            break

    def plaque(name, text, loc, width, f_in, f_out):
        g = grp(name, loc)
        LIFT = 0.06
        slab = kit.box(name + "_slab", (width, 0.016, 0.062), c, m_navy, loc=(0, 0, 0.031 + LIFT))
        for lx in (-width * 0.35, width * 0.35):
            adopt(kit.box(name + "_leg", (0.012, 0.012, LIFT + 0.002), c, m_navy, loc=(lx, 0, LIFT / 2)), g)
        kit.bevel(slab, 0.006, 4)
        adopt(slab, g)
        cu = bpy.data.curves.new(name + "_txt", "FONT")
        cu.body = text
        if FONT:
            cu.font = FONT
        cu.size = 0.022
        cu.extrude = 0.0008
        cu.align_x, cu.align_y = "CENTER", "CENTER"
        t = bpy.data.objects.new(name + "_txt", cu)
        t.data.materials.append(m_white)
        c.objects.link(t)
        t.location = (0, -0.0085, 0.036 + LIFT)
        t.rotation_euler = (math.radians(90), 0, 0)
        adopt(t, g)
        ul = kit.box(name + "_ul", (width * 0.55, 0.002, 0.0022), c, m_or, loc=(0, -0.0085, 0.018 + LIFT))
        adopt(ul, g)
        g.rotation_euler = (math.radians(-6), 0, 0)
        show(g, f_in, f_out, grow=10)
        return g

    # ---------------- 1. terminals + first wire ----------------
    XL, XR, ZW = -0.08, 0.08, 0.075
    g_term = grp("92_terminals", D.copy())
    for x in (XL, XR):
        base = kit.cyl("92_term_base", 0.016, 0.012, c, m_term, seg=32)
        base.location = (x, 0, 0)
        post = kit.cyl("92_term_post", 0.0055, ZW - 0.004, c, m_brass, seg=24)
        post.location = (x, 0, 0.012)
        cap = kit.cyl("92_term_cap", 0.009, 0.007, c, m_brass, seg=24)
        cap.location = (x, 0, ZW - 0.0035)
        tob = kit.join([base, post, cap], "92_terminal")
        kit.bevel(tob, 0.0012, 2)
        adopt(tob, g_term)
    show(g_term, f0, A["flat"] + 20)

    # old wire as two halves pivoting at the terminals (they snap)
    g_w1 = grp("92_wire1", D.copy())
    halves = []
    for x, sgn in ((XL, 1), (XR, -1)):
        piv = grp("92_w1_piv", Vector((x, 0, ZW)))
        piv.parent = g_w1
        h = kit.cyl("92_w1_half", 0.0016, 0.08, c, m_wire1, seg=12, axis="X")
        if sgn < 0:
            h.rotation_euler = (0, 0, math.pi)
        adopt(h, piv)
        allprops.append(piv)
        halves.append((piv, sgn))
    show(g_w1, f0 + 8, A["nicr"] - 4, grow=14)

    def wire1_state(f):
        # 0 grey .. heats red .. glows orange .. darkens (oxidises) .. snaps
        if f < A["fights"]:
            hv = 0.0
        elif f < A["glows"]:
            hv = 0.55 * smooth((f - A["fights"]) / (A["glows"] - A["fights"]))
        elif f < A["oxy"]:
            hv = lerp(0.55, 1.0, smooth((f - A["glows"]) / 14))
        else:
            hv = lerp(1.0, 0.25, smooth((f - A["oxy"]) / max(1, A["snap"] - A["oxy"])))
        if f > A["snap"]:
            hv = max(0.0, 0.25 - (f - A["snap"]) / 30)
        dark = smooth((f - A["oxy"]) / max(1, A["snap"] - A["oxy"]))
        base = [lerp(a, b, hv) for a, b in zip(srgb("#9a9a96"), srgb("#ff5a00"))]
        base = [lerp(a, b, dark) for a, b in zip(base, srgb("#3a2a22"))]
        b_wire1.inputs["Base Color"].default_value = base
        b_wire1.inputs["Emission Strength"].default_value = 3.0 * hv ** 1.6
        b_wire1.inputs["Roughness"].default_value = lerp(0.35, 0.85, dark)
        for piv, sgn in halves:
            a = math.radians(38) * smooth((f - A["snap"]) / 6) if f >= A["snap"] else 0.0
            piv.rotation_euler = (0, sgn * a, 0)

    kit.key_each_frame(wire1_state, [(b_wire1.inputs["Base Color"], "default_value"),
                                     (b_wire1.inputs["Emission Strength"], "default_value"),
                                     (b_wire1.inputs["Roughness"], "default_value")]
                       + [(p, "rotation_euler") for p, _ in halves], frames=range(f0, A["nicr"] + 1, 2))

    # current chevrons running along the wire
    g_ch = grp("92_current", D + Vector((0, 0, ZW)))
    chev = []
    for i in range(5):
        ch = chevron(f"92_chev_{i}")
        adopt(ch, g_ch)
        chev.append(ch)
    show(g_ch, A["push"], A["heat"] + 30, grow=6, shrink=8)

    def chev_state(f):
        for i, ch in enumerate(chev):
            u = ((f - A["push"]) * 0.0045 + i * 0.032) % 0.16
            ch.location = (XL + u, 0, 0.013)

    kit.key_each_frame(chev_state, [(ch, "location") for ch in chev], frames=range(f0, A["heat"] + 31))

    # oxide flakes peel and fall
    g_fl = grp("92_flakes", D.copy())
    flakes = []
    for i in range(10):
        fl = kit.box(f"92_flake_{i}", (0.003, 0.0025, 0.0008), c, m_flake)
        adopt(fl, g_fl)
        flakes.append((fl, -0.07 + i * 0.0155, (i * 37 % 11) / 11.0))
    show(g_fl, A["oxy"] + 4, A["snap"] + 30, grow=4, shrink=4)

    def flake_state(f):
        for fl, x, r in flakes:
            t0 = A["oxy"] + 10 + r * 30
            u = max(0.0, (f - t0) / 24.0)
            fl.location = (x + 0.004 * u, -0.002 - 0.006 * u, ZW + 0.0018 - 0.07 * u * u if u < 1 else ZW - 0.07)
            fl.rotation_euler = (u * 4 * (1 + r), u * 3, 0)

    kit.key_each_frame(flake_state, [(fl, "location") for fl, _, _ in flakes] + [(fl, "rotation_euler") for fl, _, _ in flakes],
                       frames=range(A["oxy"], A["snap"] + 31, 2))

    # spark at the snap
    g_sp = grp("92_spark", D + Vector((0, 0, ZW)))
    core = kit.lathe("92_spark_core", [(0, -0.006), (0.006, 0), (0, 0.006)], c, m_spark, seg=12)
    adopt(core, g_sp)
    for k in range(6):
        ray = kit.box(f"92_spark_ray_{k}", (0.03, 0.0012, 0.0012), c, m_spark)
        ray.rotation_euler = (0, math.radians(k * 30 + 15), math.radians(k * 50))
        adopt(ray, g_sp)
    show(g_sp, A["snap"], A["snap"] + 10, grow=2, shrink=6, s1=(1.4, 1.4, 1.4))
    sp_l = bpy.data.lights.new("92_spark_light", "POINT")
    sp_l.color, sp_l.shadow_soft_size = (1.0, 0.75, 0.4), 0.01
    sp_lo = bpy.data.objects.new("92_spark_light", sp_l)
    sp_lo.location = D + Vector((0, -0.02, ZW))
    c.objects.link(sp_lo)
    for f, e in ((f0, 0), (A["snap"] - 1, 0), (A["snap"] + 1, 30), (A["snap"] + 10, 0), (f_end, 0)):
        sp_l.energy = e
        sp_l.keyframe_insert("energy", frame=f)

    # ---------------- 2. plaques ----------------
    plaque("92_plaque_1905", "1905 · ALBERT MARSH", D + Vector((0, 0.13, 0)), 0.36, A["y1905"], A["nicr"] - 2)
    plaque("92_plaque_nicr", "Ni + Cr = NICHROME", D + Vector((0, 0.13, 0)), 0.36, A["nicr"], A["why"] - 6)

    # ---------------- 3. nichrome wire (glow cycles, sag, ribbon) ----------------
    g_w2 = grp("92_wire2", D + Vector((0, 0, ZW)))
    pts = [(-0.08 + 0.16 * i / 40, 0, 0) for i in range(41)]
    w2 = kit.pipe("92_nichrome_wire", pts, 0.0017, c, m_wire2, seg=12, smooth=False)
    w2.shape_key_add(name="Basis")
    sag = w2.shape_key_add(name="sag")
    for v in sag.data:
        u = v.co.x / 0.08
        v.co.z -= 0.0385 * (1 - u * u)
    adopt(w2, g_w2)
    show(g_w2, A["nicr"] - 2, A["wind"] + 10, grow=12, shrink=8)
    # glow: cool -> glow, two cycles, then hot for the sag beat
    hv_keys = [(f0, 0), (A["cool"], 0), (A["cool"] + 10, 1), (A["cool"] + 22, 1), (A["cool"] + 34, 0), (A["cool"] + 44, 0),
               (A["cool"] + 54, 1), (A["cool"] + 66, 1), (A["cool"] + 78, 0), (A["cool"] + 88, 0), (A["floppy"] - 6, 0),
               (A["floppy"] + 8, 1), (A["live"] + 30, 1), (A["flat"] + 10, 0.2), (f_end, 0)]
    for f, hv in hv_keys:
        b_wire2.inputs["Emission Strength"].default_value = 3.0 * hv
        b_wire2.inputs["Base Color"].default_value = [lerp(a, b, hv) for a, b in zip(srgb("#a7a9ab"), srgb("#ff5a00"))]
        b_wire2.inputs["Emission Strength"].keyframe_insert("default_value", frame=f)
        b_wire2.inputs["Base Color"].keyframe_insert("default_value", frame=f)
    for f, v in ((f0, 0), (A["sags"] - 4, 0), (A["sags"] + 14, 1), (A["live"] + 30, 1), (A["flat"] - 2, 0), (f_end, 0)):
        sag.value = v
        sag.keyframe_insert("value", frame=f)
    # flatten: wire object scale (x, y wide, z thin)
    for f, s in ((A["flat"], (1, 1, 1)), (A["flat"] + 22, (1, 3.6, 0.35))):
        w2.scale = s
        w2.keyframe_insert("scale", frame=f)

    # metal wall under the wire, live flash, lightning bolt
    g_pl = grp("92_wall", D + Vector((0, 0, 0)))
    plate = kit.box("92_wall_plate", (0.20, 0.06, 0.006), c, m_plate, loc=(0, 0, 0.033))
    kit.bevel(plate, 0.0015, 2)
    adopt(plate, g_pl)
    for x in (-0.085, 0.085):
        leg = kit.box("92_wall_leg", (0.008, 0.05, 0.030), c, m_plate, loc=(x, 0, 0.015))
        adopt(leg, g_pl)
    show(g_pl, A["floppy"] - 10, A["flat"] + 14, grow=14)
    for f, e in ((f0, 0), (A["live"], 0), (A["live"] + 3, 8), (A["live"] + 9, 2), (A["live"] + 13, 8),
                 (A["live"] + 22, 3), (A["live"] + 40, 0), (f_end, 0)):
        b_plate.inputs["Emission Strength"].default_value = e
        b_plate.inputs["Emission Strength"].keyframe_insert("default_value", frame=f)
    fl_l = bpy.data.lights.new("92_live_flash", "POINT")
    fl_l.color, fl_l.shadow_soft_size = (1.0, 0.1, 0.08), 0.1
    fl_lo = bpy.data.objects.new("92_live_flash", fl_l)
    fl_lo.location = D + Vector((0, -0.10, 0.10))
    c.objects.link(fl_lo)
    for f, e in ((f0, 0), (A["live"], 0), (A["live"] + 3, 60), (A["live"] + 9, 10), (A["live"] + 13, 60),
                 (A["live"] + 40, 0), (f_end, 0)):
        fl_l.energy = e
        fl_l.keyframe_insert("energy", frame=f)
    bolt_pts = [(-0.004, 0.030), (0.012, 0.030), (0.003, 0.008), (0.013, 0.008), (-0.010, -0.030), (-0.002, -0.004),
                (-0.012, -0.004)]
    n = len(bolt_pts)
    bv = [(x, -0.003, z) for x, z in bolt_pts] + [(x, 0.003, z) for x, z in bolt_pts]
    bf = [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    g_bolt = grp("92_bolt", D + Vector((0.0, -0.035, 0.105)))
    bolt = kit.mesh("92_bolt_icon", bv, bf, c, m_bolt)
    kit.bevel(bolt, 0.001, 2)
    bolt.scale = (0.9, 0.9, 0.9)
    adopt(bolt, g_bolt)
    show(g_bolt, A["live"] + 2, A["flat"] - 2, grow=8)

    # ---------------- 4. mica panel + zigzag ribbon winding ----------------
    PW, PH, PZ0 = 0.15, 0.125, 0.012

    def panel(name, parent, rib_mat, staged=False):
        sh = kit.box(name + "_mica", (PW, 0.0016, PH), c, m_mica, loc=(0, 0, PZ0 + PH / 2))
        kit.bevel(sh, 0.0006, 1)
        adopt(sh, parent)
        ft = kit.box(name + "_foot", (PW + 0.01, 0.012, 0.012), c, m_term, loc=(0, 0, 0.006))
        kit.bevel(ft, 0.002, 2)
        adopt(ft, parent)
        zz = []
        nrun = 9
        for i in range(nrun + 1):
            x = -PW / 2 + 0.008 + (PW - 0.016) * i / nrun
            zz.append((x, PZ0 + 0.010 if i % 2 == 0 else PZ0 + PH - 0.010))
        segs = []
        for i in range(nrun):
            (x0, z0), (x1, z1) = zz[i], zz[i + 1]
            yy = -0.0016 if i % 2 == 0 else 0.0016          # alternates faces: wound round the sheet
            Lg = math.hypot(x1 - x0, z1 - z0)
            s = kit.box(f"{name}_rib_{i}", (Lg, 0.0009, 0.0055), c, rib_mat, loc=(Lg / 2, 0, 0))
            e = grp(f"{name}_ribpiv_{i}", Vector((x0, yy, z0)))
            e.rotation_euler = (0, -math.atan2(z1 - z0, x1 - x0), 0)
            e.parent = parent
            allprops.append(e)
            adopt(s, e)
            segs.append(e)
        return segs

    g_p1 = grp("92_panel1", D.copy())
    segs1 = panel("92_p1", g_p1, m_rib, staged=True)
    show(g_p1, A["wind"] - 6, f_end - 4, grow=12)
    t0, t1 = A["wind"] + 6, A["panel"] - 12
    for i, e in enumerate(segs1):
        a = t0 + (t1 - t0) * i / len(segs1)
        b = a + (t1 - t0) / len(segs1)
        for f, s in ((f0, 0.001), (int(a), 0.001), (int(b) + 1, 1.0)):
            e.scale = (s, 1, 1)
            e.keyframe_insert("scale", frame=f)

    g_p2 = grp("92_panel2", D + Vector((0, 0.052, 0)))
    panel("92_p2", g_p2, m_rib2)
    show(g_p2, A["panel"], f_end - 4, grow=1)
    for f, z in ((A["panel"], 0.22), (A["panel"] + 18, 0.0)):
        g_p2.location.z = D.z + z
        g_p2.keyframe_insert("location", index=2, frame=f)
    for bb, keys in ((b_rib, ((f0, 0), (A["panel"] + 12, 0), (A["panel"] + 26, 1), (A["peek"] - 10, 1), (A["peek"], 0.3),
                              (A["fall"], 0.3), (A["fall"] + 10, 1), (f_end - 14, 1), (f_end - 4, 0), (f_end, 0))),
                     (b_rib2, ((f0, 0), (A["panel"] + 18, 0), (A["panel"] + 30, 1), (A["peek"] - 10, 1), (A["peek"], 0.3),
                               (A["fall"], 0.3), (A["fall"] + 10, 1), (f_end - 14, 1), (f_end - 4, 0), (f_end, 0)))):
        for f, hv in keys:
            bb.inputs["Emission Strength"].default_value = 3.0 * hv
            bb.inputs["Base Color"].default_value = [lerp(a, b, hv) for a, b in zip(srgb("#b0b2b4"), srgb("#ff5a00"))]
            bb.inputs["Emission Strength"].keyframe_insert("default_value", frame=f)
            bb.inputs["Base Color"].keyframe_insert("default_value", frame=f)
    for f, hv in ((f0, 0), (A["panel"] + 12, 0), (A["panel"] + 30, 1), (f_end - 14, 1), (f_end - 4, 0), (f_end, 0)):
        b_mica.inputs["Emission Strength"].default_value = 0.15 * hv
        b_mica.inputs["Emission Strength"].keyframe_insert("default_value", frame=f)
    pl = bpy.data.lights.new("92_panel_glow", "POINT")
    pl.color, pl.shadow_soft_size = (1.0, 0.4, 0.1), 0.04
    plo = bpy.data.objects.new("92_panel_glow", pl)
    plo.location = D + Vector((0, 0.026, 0.07))
    c.objects.link(plo)
    for f, e in ((f0, 0), (A["panel"] + 12, 0), (A["panel"] + 30, 3), (f_end - 14, 3), (f_end - 4, 0), (f_end, 0)):
        pl.energy = e
        pl.keyframe_insert("energy", frame=f)

    # ---------------- 5. bread on the stage ----------------
    src = bpy.data.objects.get("60_slice_0")
    bsrc = bpy.data.objects.get("60_bagel_half")
    SY = 0.026                                         # slice centre y (between the panels)
    g_sl = grp("92_slice_piv", D + Vector((0, SY, 0.012)))
    if src is not None:
        sl = bpy.data.objects.new("92_slice", src.data)
        c.objects.link(sl)
    else:
        sl = kit.box("92_slice", (0.11, 0.013, 0.115), c, m_flake, loc=(0, 0, 0.0575))
    adopt(sl, g_sl)
    show(g_sl, A["panel"] - 14, A["bagel"] + 14, grow=12)
    for f, a in ((f0, 0), (A["fall"], 0), (A["fall"] + 14, 9.0), (A["cage"] - 20, 9.0), (A["cage"] - 4, 0), (f_end, 0)):
        g_sl.rotation_euler = (math.radians(a), 0, 0)
        g_sl.keyframe_insert("rotation_euler", frame=f)

    # heat arrows: from each panel into the slice
    for k, (xx, y0, y1) in enumerate(((0.03, -0.012, SY - 0.009), (-0.03, 0.064, SY + 0.009))):
        tail, tip = Vector((xx, y0, 0.175)), Vector((xx, y1, 0.128))
        g_a = grp(f"92_heat_arrow_{k}", D + tail)
        ar = arrow(f"92_heat_arrow_{k}", length=(tip - tail).length, w=0.006, head=0.014, depth=0.004)
        ar.rotation_euler = (tip - tail).to_track_quat("X", "Z").to_euler()
        adopt(ar, g_a)
        show(g_a, A["panel"] + 24, A["peek"] - 6, grow=8)

    # warning arrow: slice leaning onto the glowing ribbon
    g_wa = grp("92_warn_arrow", D + Vector((0.0, -0.01, 0.175)))
    wa = arrow("92_warn_arrow", length=0.045, w=0.009, head=0.016)
    wa.rotation_euler = (0, math.radians(55), math.radians(-90))
    adopt(wa, g_wa)
    show(g_wa, A["fall"] + 10, A["two"] + 12, grow=8)

    # thin slice + bagel half beside the stage
    g_thin = grp("92_thin_slice", D + Vector((-0.17, SY, 0.0)))
    if src is not None:
        th = bpy.data.objects.new("92_thin", src.data)
        c.objects.link(th)
        th.scale = (0.95, 0.45, 0.95)
    else:
        th = kit.box("92_thin", (0.11, 0.006, 0.11), c, m_flake, loc=(0, 0, 0.055))
    adopt(th, g_thin)
    show(g_thin, A["two"], A["squeeze"] - 10, grow=12)
    g_bag = grp("92_bagel", D + Vector((0.18, SY, 0.012)))
    if bsrc is not None:
        bg = bpy.data.objects.new("92_bagel_half", bsrc.data)
        c.objects.link(bg)
        bg.rotation_euler = (math.radians(90), 0, 0)
        bg.location = (0, 0, 0.047)
    else:
        bg = kit.box("92_bagel_half", (0.09, 0.022, 0.09), c, m_flake, loc=(0, 0, 0.047))
    adopt(bg, g_bag)
    show(g_bag, A["two"] + 6, f_end - 4, grow=12)
    # bagel walks into the slot while the slice leaves
    for f, x in ((A["two"], 0.18), (A["bagel"] + 8, 0.18), (A["bagel"] + 30, 0.0)):
        g_bag.location.x = D.x + x
        g_bag.keyframe_insert("location", index=0, frame=f)
    for f, z in ((A["two"], 0.012), (A["bagel"] + 8, 0.012), (A["bagel"] + 19, 0.16), (A["bagel"] + 30, 0.012)):
        g_bag.location.z = D.z + z
        g_bag.keyframe_insert("location", index=2, frame=f)

    # ---------------- 6. wire guards (cage) ----------------
    guards = []
    for k, (gy, sgn) in enumerate(((0.009, -1), (0.043, 1))):
        g_g = grp(f"92_guard_{k}", D + Vector((0, gy, 0.014)))
        rods = []
        for i in range(5):
            x = -0.05 + 0.025 * i
            rods.append(kit.pipe("r", [(x, 0, 0.004), (x, 0, 0.100), (x * 0.8, 0, 0.112)], 0.0015, c, m_guard, seg=8))
        for z in (0.035, 0.085):
            rods.append(kit.pipe("h", [(-0.055, 0, z), (0.055, 0, z)], 0.0015, c, m_guard, seg=8, smooth=False))
        rods.append(kit.pipe("hinge", [(-0.06, 0, 0.004), (0.06, 0, 0.004)], 0.0016, c, m_guard, seg=8, smooth=False))
        gob = kit.join(rods, f"92_guard_wire_{k}")
        adopt(gob, g_g)
        show(g_g, A["cage"], f_end - 4, grow=1)
        for f, z in ((A["cage"] + k * 6, 0.20), (A["cage"] + k * 6 + 20, 0.014)):
            g_g.location.z = D.z + z
            g_g.keyframe_insert("location", index=2, frame=f)
        guards.append((g_g, sgn))
    a_sl = math.degrees(math.atan((0.017 - 0.0075) / 0.11))
    a_bg = math.degrees(math.atan((0.017 - 0.0125) / 0.11))
    for g_g, sgn in guards:
        for f, a in ((f0, 0), (A["squeeze"], 0), (A["squeeze"] + 16, a_sl), (A["bagel"], a_sl), (A["bagel"] + 8, 0),
                     (A["bagel"] + 30, 0), (A["bagel"] + 46, a_bg), (f_end - 14, a_bg), (f_end - 4, 0), (f_end, 0)):
            g_g.rotation_euler = (math.radians(sgn * a), 0, 0)
            g_g.keyframe_insert("rotation_euler", frame=f)

    # ---------------- 7. toaster state + toaster glow beats ----------------
    def toaster_rest(f):
        for k in ("key_carriage", "key_guard_close", "key_magnet", "key_bimetal_bend"):
            if k in S:
                S[k](f, 0.0)
        if "toast" in S:
            S["toast"](0.6)
            S["toast_key"](f)
        piv = S.get("bimetal")
        for ob in ([piv] + list(piv.children_recursive)) if piv else []:
            ob.hide_render = True
            ob.keyframe_insert("hide_render", frame=f)
        for ob in S.get("shell_objects", []):
            ob.hide_render = False
            ob.keyframe_insert("hide_render", frame=f)

    toaster_rest(f0)
    toaster_rest(f_end)
    if "key_heat" in S:
        for f, v in ((f0, 0), (A["why"] - 4, 0), (A["why"] + 14, 1), (A["floppy"] - 16, 1), (A["floppy"] - 6, 0),
                     (A["peek"] - 4, 0), (A["peek"] + 14, 1), (A["fall"] - 12, 1), (A["fall"] - 2, 0), (f_end, 0)):
            S["key_heat"](f, v)
    if "key_carriage" in S:
        for f, v in ((f0, 0), (A["why"] - 4, 0), (A["why"] + 10, 1), (A["floppy"] - 16, 1), (A["floppy"] - 6, 0),
                     (A["peek"] - 4, 0), (A["peek"] + 10, 1), (A["fall"] - 12, 1), (A["fall"] - 2, 0), (f_end, 0)):
            S["key_carriage"](f, v)

    # ---------------- 8. camera ----------------
    cam = scene.camera
    hv = ctx.P["views"]["hero"]
    rw = Vector((0, 0, TOP))
    HFOC = rw + Vector(hv["focus"])
    HPOS = HFOC + Vector(hv["dir"]).normalized() * 0.95
    SLOT = Vector((0.0, -0.032, TOP + 0.10))

    def dv(x, y, z):
        return D + Vector((x, y, z))

    K = [
        (f0, HPOS, HFOC + Vector((0, 0, 0.015)), 50),
        (f0 + 34, dv(0.10, -0.40, 0.17), dv(0, 0, 0.07), 45),
        (A["snap"] + 4, dv(0.06, -0.35, 0.14), dv(0, 0, 0.068), 45),
        (A["y1905"] + 6, dv(0.04, -0.58, 0.20), dv(0, 0.07, 0.09), 45),
        (A["cool"] - 8, dv(0.03, -0.55, 0.19), dv(0, 0.07, 0.088), 45),
        (A["cool"] + 6, dv(0.02, -0.36, 0.13), dv(0, 0, 0.07), 45),
        (A["why"] - 2, dv(0.03, -0.34, 0.12), dv(0, 0, 0.07), 45),
        (A["why"] + 20, Vector((0.05, -0.20, TOP + 0.44)), SLOT, 40),
        (A["floppy"] - 20, Vector((0.03, -0.17, TOP + 0.41)), SLOT, 40),
        (A["floppy"] + 4, dv(0.07, -0.36, 0.13), dv(0, 0, 0.055), 45),
        (A["live"] + 30, dv(0.04, -0.33, 0.12), dv(0, 0, 0.06), 45),
        (A["wind"] - 4, dv(0.12, -0.38, 0.17), dv(0, 0, 0.075), 45),
        (A["panel"] - 6, dv(0.08, -0.34, 0.15), dv(0, 0, 0.075), 45),
        (A["panel"] + 24, dv(0.34, -0.14, 0.22), dv(0, 0.026, 0.10), 38),
        (A["peek"] - 8, dv(0.32, -0.12, 0.21), dv(0, 0.026, 0.10), 38),
        (A["peek"] + 18, Vector((-0.04, -0.17, TOP + 0.43)), SLOT, 40),
        (A["fall"] - 14, Vector((-0.02, -0.15, TOP + 0.40)), SLOT, 40),
        (A["fall"] + 8, dv(0.33, -0.10, 0.17), dv(0, 0.02, 0.075), 45),
        (A["two"] - 2, dv(0.31, -0.09, 0.16), dv(0, 0.02, 0.075), 45),
        (A["two"] + 20, dv(0.0, -0.62, 0.26), dv(0, 0.02, 0.07), 40),
        (A["cage"] - 2, dv(0.0, -0.60, 0.25), dv(0, 0.02, 0.07), 40),
        (A["cage"] + 22, dv(0.32, -0.16, 0.18), dv(0, 0.026, 0.07), 45),
        (A["bagel"] - 4, dv(0.30, -0.14, 0.17), dv(0, 0.026, 0.07), 45),
        (A["bagel"] + 10, dv(0.30, -0.36, 0.22), dv(0.08, 0.026, 0.07), 42),
        (f_end - 30, dv(0.30, -0.16, 0.17), dv(0, 0.026, 0.07), 45),
        (f_end, HPOS, HFOC + Vector((0, 0, 0.015)), 50),
    ]

    def cam_state(f):
        for (fa, pa, ta, la), (fb, pb, tb, lb) in zip(K, K[1:]):
            if fa <= f <= fb:
                u = smooth((f - fa) / max(1, fb - fa))
                p, t, ln = pa.lerp(pb, u), ta.lerp(tb, u), lerp(la, lb, u)
                break
        else:
            p, t, ln = K[-1][1], K[-1][2], K[-1][3]
        cam.location = p
        cam.rotation_euler = (t - p).to_track_quat("-Z", "Y").to_euler()
        cam.data.lens = ln
        cam.data.dof.focus_distance = (t - p).length

    for cn in list(cam.constraints):
        cam.constraints.remove(cn)
    kit.key_each_frame(cam_state, [(cam, "location"), (cam, "rotation_euler"), (cam.data, "lens"),
                                   (cam.data.dof, "focus_distance")], frames=range(f0, f_end + 1))
    cam.data.dof.aperture_fstop = 4.0

    print(f"[report] 92_segB frames {f0}-{f_end}; anchors {len(A)}; props {len(allprops)}; "
          f"camera keys {len(K)}; bread src {'60' if src else 'stand-in'}")
    kit.report(ctx.part)
