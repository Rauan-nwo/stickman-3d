"""93_segC: segment C (1:50-2:40) - tray, spring, lever, hook, Strite 1919, bimetal. World space.

Range: 0.5 s before at("now the toast is done") .. last frame before at("today's toaster does it differently").
Story inside an x-ray toaster: the mechanism parts that are "not invented yet" are hidden and fly in on their words
(racks -> slider/rod/spring -> lever -> hook); burnt-toast smoke; 1919 plaque + cafeteria tray of burnt toast;
big bimetal demo on the counter (BRASS/STEEL, length arrows, bend); then 30's bimetal strip moved next to the hook
inside the toaster bends, knocks the hook, the toast pops. Boundary state keyed at the first and last frame.
Every animated value is keyed per frame in the range (function of the frame only).
"""
import math
import os
import sys

import bmesh
import bpy
from mathutils import Vector

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tools"))
from anchor import at, frame as fr  # noqa: E402

RW = Vector((0.0, 0.0, 0.92))      # toaster root in world


def srgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


def A(phrase, n=1):
    return fr(at(phrase, n)[0])


# ---------------- easing ----------------
def sm(f, f0, f1):
    if f <= f0:
        return 0.0
    if f >= f1:
        return 1.0
    u = (f - f0) / (f1 - f0)
    return u * u * (3 - 2 * u)


def back(f, f0, f1):
    """0..1 ease-out with a small overshoot."""
    if f <= f0:
        return 0.0
    if f >= f1:
        return 1.0
    u = (f - f0) / (f1 - f0)
    s = 1.70158
    u -= 1
    return u * u * ((s + 1) * u + s) + 1


def env(f, f_in, f_out, d=8):
    """Pop-in/out envelope for props: back-ease in, smooth out."""
    if f < f_in or f > f_out:
        return 0.0
    return back(f, f_in, f_in + d) * (1 - sm(f, f_out - d, f_out))


def pop(f, f0, dur=6):
    """Carriage release 1 -> 0 with a small bounce (stays inside 0..1)."""
    if f <= f0:
        return 1.0
    t = f - f0
    if t < dur:
        return 1 - (t / dur) ** 2
    t -= dur
    return 0.10 * abs(math.sin(t * math.pi / 7)) * math.exp(-t / 6) if t < 20 else 0.0


# ---------------- materials ----------------
def pmat(name, hexc, rough=0.3, metal=0.0, emit=None, es=0.0, alpha=1.0, coat=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(x for x in m.node_tree.nodes if x.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*srgb(hexc), 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if coat and "Coat Weight" in b.inputs:
        b.inputs["Coat Weight"].default_value = coat
    if emit:
        b.inputs["Emission Color"].default_value = (*srgb(emit), 1)
        b.inputs["Emission Strength"].default_value = es
    if alpha < 1:
        b.inputs["Alpha"].default_value = alpha
        try:
            m.surface_render_method = "BLENDED"
        except Exception:
            pass
    return m, b


def xray_mat():
    g = bpy.data.materials.new("93_xray_glass")
    g.use_nodes = True
    nt = g.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    tr = nt.nodes.new("ShaderNodeBsdfTransparent")
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (0.55, 0.85, 1.0, 1)
    em.inputs["Strength"].default_value = 5.0
    lw = nt.nodes.new("ShaderNodeLayerWeight")
    lw.inputs["Blend"].default_value = 0.35
    mr = nt.nodes.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value = 0.4
    mr.inputs["From Max"].default_value = 0.95
    mx = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(lw.outputs["Facing"], mr.inputs["Value"])
    nt.links.new(mr.outputs["Result"], mx.inputs["Fac"])
    nt.links.new(tr.outputs[0], mx.inputs[1])
    nt.links.new(em.outputs[0], mx.inputs[2])
    red = nt.nodes.new("ShaderNodeBsdfPrincipled")
    red.inputs["Base Color"].default_value = (*srgb("#" + os.environ.get("BODY_COLOR", "a8101c").lstrip("#")), 1)
    red.inputs["Roughness"].default_value = 0.2
    fade = nt.nodes.new("ShaderNodeValue")
    fade.name = "93_xfade"
    mx2 = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(fade.outputs[0], mx2.inputs["Fac"])
    nt.links.new(mx.outputs[0], mx2.inputs[1])
    nt.links.new(red.outputs[0], mx2.inputs[2])
    nt.links.new(mx2.outputs[0], out.inputs["Surface"])
    try:
        g.surface_render_method = "BLENDED"
    except Exception:
        pass
    return g


# ---------------- geometry helpers ----------------
def rbox(kit, name, size, c, m, loc=(0, 0, 0), bev=0.004):
    ob = kit.box(name, size, c, m, loc)
    kit.bevel(ob, bev, 3)
    return ob


def arrow(kit, name, c, m, length, r=0.006):
    """Orange glossy arrow along +Z from its origin (tail) to the tip."""
    head = min(length * 0.4, r * 4.5)
    shaft = kit.cyl(name + "_s", r, length - head, c, m, seg=24)
    shaft.location = (0, 0, 0)
    tip = kit.cyl(name + "_h", r * 2.4, head, c, m, seg=24, r2=0.0)
    tip.location = (0, 0, length - head)
    for o in (shaft, tip):
        bpy.context.view_layer.update()
    ob = kit.join([shaft, tip], name)
    return ob


def text(name, body, c, m, size, extrude=0.0015, font=None):
    cu = bpy.data.curves.new(name, "FONT")
    cu.body = body
    cu.size = size
    cu.extrude = extrude
    cu.align_x, cu.align_y = "CENTER", "CENTER"
    if font:
        cu.font = font
    ob = bpy.data.objects.new(name, cu)
    c.objects.link(ob)
    ob.data.materials.append(m)
    return ob


def aim_z(ob, direction):
    ob.rotation_euler = Vector(direction).normalized().to_track_quat("Z", "Y").to_euler()


# =====================================================================
def build(ctx):
    kit, scene, S = ctx.kit, ctx.scene, ctx.shared
    c = ctx.col()
    if scene.frame_end < 5670:
        scene.frame_end = 5670

    F0 = fr(at("now the toast is done")[0] - 0.5)
    F1 = 3851      # lead: D owns 3852+
    a = {k: A(k) for k in ("now the toast is done", "between two", "reach in", "a little tray",
                           "a spring that always wants to pull it up", "add a lever on the side", "push the lever down",
                           "but let go", "the spring yanks it straight back up", "a hook that catches the tray",
                           "now it stays down", "somebody has to let it out", "and people forget", "in 1919",
                           "factory cafeteria", "let go on its own", "two metals stuck together", "when it heats up",
                           "one metal grows more than the other", "the strip bends", "put it next to the toast",
                           "hot enough", "knock the hook loose", "the spring throws the toast up")}
    print(f"[report] 93_segC range {F0}-{F1}; anchors " + ", ".join(f"{k}={v}" for k, v in a.items()))

    font = None
    for p in ("C:/Windows/Fonts/arialbd.ttf",):
        if os.path.exists(p):
            font = bpy.data.fonts.load(p, check_existing=True)

    M_or, _ = pmat("93_arrow_orange", "#e8480a", 0.35, coat=0.3)
    M_navy, _ = pmat("93_plaque_navy", "#16213a", 0.35, coat=0.6)
    M_white, _ = pmat("93_text_white", "#ffffff", 0.4, emit="#ffffff", es=0.4)
    M_hot, b_hot = pmat("93_hot_red", "#ff3b10", 0.3, emit="#ff4a10", es=4.0)
    M_smoke, _ = pmat("93_smoke", "#8d9296", 1.0, alpha=0.38)
    M_char, _ = pmat("93_char", "#2a1a10", 0.8)
    M_tray, _ = pmat("93_caf_tray", "#b9c0c6", 0.25, metal=1.0)
    M_brass, _ = pmat("93_brass", "#e0a83a", 0.3, metal=0.35, coat=0.6)
    M_steel, _ = pmat("93_steel", "#aeb6be", 0.3, metal=0.35, coat=0.6)
    M_dark, _ = pmat("93_clamp", "#2b2f36", 0.4)
    M_heater, b_heater = pmat("93_heater", "#3a3a3a", 0.5, emit="#ff5a10", es=0.0)
    M_x = xray_mat()

    props = []          # my objects: hidden outside the range

    # ---------- x-ray copies of the shell ----------
    shell = [o for o in bpy.data.objects if o.get("shell") and o.type == "MESH"]
    xcopies = {}
    for o in shell:
        cp = o.copy()
        cp.data = o.data.copy()
        cp.data.materials.clear()
        cp.data.materials.append(M_x)
        for k in list(cp.keys()):
            if k == "shell":
                del cp[k]
        c.objects.link(cp)
        cp.parent = o
        cp.matrix_parent_inverse.identity()
        cp.location, cp.rotation_euler, cp.scale = (0, 0, 0), (0, 0, 0), (1, 1, 1)
        cp.name = "93_x_" + o.name
        cp.animation_data_clear()
        xcopies[o.name] = cp
        props.append(cp)

    # ---------- internals: "not invented yet" ----------
    ob = bpy.data.objects.get
    fly = {}   # name -> (frame_in, delta vector)
    tray_in = a["a little tray"]
    spr = a["a spring that always wants to pull it up"]
    lev = a["add a lever on the side"]
    hook = a["a hook that catches the tray"]
    fly["30_racks"] = (tray_in, Vector((-0.30, 0, 0)))
    for n, k in (("30_slider", 0), ("30_sleeve", 2), ("30_steel_plate", 2), ("30_contact_pusher", 2)):
        fly[n] = (spr + k, Vector((0.25, 0, 0)))
    fly["30_guide_rod"] = (spr + 8, Vector((0, 0, 0.25)))
    fly["30_return_spring"] = (spr + 14, Vector((0, 0, 0.25)))
    for n in ("30_latch_hook", "30_latch_pin", "30_latch_spring"):
        fly[n] = (hook, Vector((0.22, -0.05, 0)))
    never = ["30_magnet_coil", "30_magnet_core", "30_magnet_mount", "30_pole_face", "30_pcb", "30_pcb_post",
             "30_pcb_post.001", "30_chip", "30_pins", "30_res", "30_res.001", "30_res.002", "30_res_leads", "30_traces",
             "30_pot_body", "30_pot_shaft", "30_leaf_lower", "30_leaf_upper.001", "30_rivet_lo", "30_contact_block",
             "30_wire_3", "30_wire_4", "30_thermal_fuse", "30_fuse_clip", "30_fuse_lead"]
    never_x = ["10_dial"] + [f"10_button_{i}" for i in range(3)] + [f"10_led_ring_{i}" for i in range(3)]
    lever_x = xcopies.get("10_lever_knob")

    X_ON = a["between two"] - 6
    X_OFF = F1 - 20

    # ---------- arrows, flash, text ----------
    arrows = {}

    def mk_arrow(name, tail, direction, length, r=0.006):
        o = arrow(kit, "93_arrow_" + name, c, M_or, length, r)
        o.location = Vector(tail)
        aim_z(o, direction)
        props.append(o)
        arrows[name] = o
        return o

    top = RW.z
    mk_arrow("heat_front", (0.0, -0.15, top + 0.25), (0, 1, -0.9), 0.10)
    mk_arrow("heat_back", (0.0, 0.15, top + 0.25), (0, -1, -0.9), 0.10)
    mk_arrow("up", (0.215, -0.03, top + 0.06), (0, 0, 1), 0.10)
    mk_arrow("down", (0.215, -0.03, top + 0.19), (0, 0, -1), 0.10)
    hook_w = RW + Vector((0.128, -0.06, 0.035))
    mk_arrow("hook", hook_w + Vector((0.01, -0.03, 0.13)), Vector((-0.01, 0.02, -1)), 0.105, 0.005)

    hot_txt = text("93_hot_text", "HOT!", c, M_hot, 0.05, 0.006, font)
    hot_txt.location = (0.0, -0.06, top + 0.24)
    hot_txt.rotation_euler = (math.radians(80), 0, math.radians(25))
    flash, _ = pmat("93_flash", "#ff8a30", 0.5, emit="#ff7020", es=3.0, alpha=0.25)
    burst = kit.cyl("93_hot_burst", 0.5, 0.001, c, flash, seg=48)
    bs = bmesh.new()
    bmesh.ops.create_uvsphere(bs, u_segments=32, v_segments=16, radius=1.0)
    me = bpy.data.meshes.new("93_burst")
    bs.to_mesh(me)
    bs.free()
    bpy.data.objects.remove(burst)
    burst = bpy.data.objects.new("93_hot_burst", me)
    c.objects.link(burst)
    burst.data.materials.append(flash)
    for p in burst.data.polygons:
        p.use_smooth = True
    burst.location = (0.0, -0.032, top + 0.11)
    props += [hot_txt, burst]

    # ---------- smoke ----------
    sph = bmesh.new()
    bmesh.ops.create_uvsphere(sph, u_segments=16, v_segments=10, radius=1.0)
    sme = bpy.data.meshes.new("93_puff")
    sph.to_mesh(sme)
    sph.free()
    for p in sme.polygons:
        p.use_smooth = True
    sme.materials.append(M_smoke)
    puffs = []
    NP = 18
    for i in range(NP):
        o = bpy.data.objects.new(f"93_smoke_{i:02d}", sme)
        c.objects.link(o)
        puffs.append(o)
        props.append(o)

    # ---------- 1919 plaque ----------
    pl_loc = Vector((-0.07, -0.205, top))
    plq = rbox(kit, "93_plaque_slab", (0.30, 0.026, 0.085), c, M_navy, (0, 0, 0.0425), 0.008)
    t1 = text("93_plaque_t1", "1919", c, M_white, 0.034, 0.0015, font)
    t1.location = (0, -0.0135, 0.059)
    t1.rotation_euler = (math.radians(90), 0, 0)
    t2 = text("93_plaque_t2", "CHARLES STRITE · MINNESOTA", c, M_white, 0.0165, 0.0012, font)
    t2.location = (0, -0.0135, 0.026)
    t2.rotation_euler = (math.radians(90), 0, 0)
    ul = kit.box("93_plaque_line", (0.10, 0.002, 0.003), c, M_or, (0, -0.0135, 0.041))
    plaque = bpy.data.objects.new("93_plaque", None)
    c.objects.link(plaque)
    plaque.location = pl_loc
    plaque.rotation_euler = (0, 0, math.radians(8))
    for o in (plq, t1, t2, ul):
        o.parent = plaque
    props += [plaque, plq, t1, t2, ul]

    # ---------- cafeteria tray with burnt toast ----------
    caf = bpy.data.objects.new("93_cafeteria", None)
    c.objects.link(caf)
    caf.location = (0.23, -0.17, top)
    caf.rotation_euler = (0, 0, math.radians(-12))
    ctr = rbox(kit, "93_caf_tray", (0.17, 0.11, 0.008), c, M_tray, (0, 0, 0.004), 0.003)
    rim = []
    for sx, sy, lx, ly in ((0.17, 0.006, 0, 0.052), (0.17, 0.006, 0, -0.052), (0.006, 0.11, 0.082, 0), (0.006, 0.11, -0.082, 0)):
        rim.append(rbox(kit, "93_caf_rim", (sx, sy, 0.012), c, M_tray, (lx, ly, 0.010), 0.002))
    toasts = []
    for i, (x, y, rz, z) in enumerate(((-0.040, -0.012, 8, 0.012), (0.035, 0.010, -14, 0.012), (0.000, 0.004, 30, 0.024))):
        t = rbox(kit, f"93_caf_toast_{i}", (0.075, 0.07, 0.011), c, M_char, (x, y, z), 0.006)
        t.rotation_euler = (0, math.radians(3 if i == 2 else 0), math.radians(rz))
        toasts.append(t)
    for o in [ctr] + rim + toasts:
        o.parent = caf
    props += [caf, ctr] + rim + toasts

    # ---------- big bimetal demo on the counter ----------
    bdemo = bpy.data.objects.new("93_bimetal_demo", None)
    c.objects.link(bdemo)
    bdemo.location = (0.255, -0.15, top)
    stand = rbox(kit, "93_bd_stand", (0.03, 0.04, 0.045), c, M_dark, (0, 0, 0.0225), 0.004)
    heater = rbox(kit, "93_bd_heater", (0.13, 0.03, 0.008), c, M_heater, (0.085, 0, 0.004), 0.002)
    L, w, th = 0.13, 0.024, 0.0045
    n = 48
    R = L / math.radians(40)
    bm = bmesh.new()

    def strip(z0, z1, mi):
        vs = []
        for i in range(n + 1):
            s = L * i / n
            for y in (-w / 2, w / 2):
                for z in (z0, z1):
                    vs.append(bm.verts.new((s, y, z)))
        for i in range(n):
            p, q = i * 4, i * 4 + 4
            for quad in ((p + 0, p + 2, q + 2, q + 0), (p + 1, q + 1, q + 3, p + 3), (p + 0, q + 0, q + 1, p + 1),
                         (p + 2, p + 3, q + 3, q + 2)):
                f = bm.faces.new([vs[k] for k in quad])
                f.material_index = mi
        for quad, o in (((0, 1, 3, 2), 0), ((0, 2, 3, 1), n * 4)):
            f = bm.faces.new([vs[o + k] for k in quad])
            f.material_index = mi
    strip(0.0, th, 0)
    strip(th, 2 * th, 1)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new("93_bd_strip")
    bm.to_mesh(me)
    bm.free()
    me.materials.append(M_brass)
    me.materials.append(M_steel)
    bstrip = bpy.data.objects.new("93_bd_strip", me)
    c.objects.link(bstrip)
    bstrip.location = (0.005, 0, 0.036)
    bstrip.shape_key_add(name="Basis")
    bend = bstrip.shape_key_add(name="bend")
    for v in bend.data:
        s, zz = v.co.x, v.co.z
        v.co.x = (R - zz) * math.sin(s / R)
        v.co.z = R - (R - zz) * math.cos(s / R)
    lb = text("93_bd_brass", "BRASS", c, M_white, 0.012, 0.001, font)
    lb.location = (0.07, -w / 2 - 0.004, 0.036 - 0.009)
    lb.rotation_euler = (math.radians(90), 0, 0)
    ls = text("93_bd_steel", "STEEL", c, M_white, 0.012, 0.001, font)
    ls.location = (0.07, -w / 2 - 0.004, 0.036 + 2 * th + 0.010)
    ls.rotation_euler = (math.radians(90), 0, 0)
    for o in (stand, heater, bstrip, lb, ls):
        o.parent = bdemo
    props += [bdemo, stand, heater, bstrip, lb, ls]
    bd_w = Vector(bdemo.location)
    ar_b = mk_arrow("brass_len", bd_w + Vector((0.02, -w / 2 - 0.012, 0.036 - 0.020)), (1, 0, 0), 0.155, 0.0035)
    ar_s = mk_arrow("steel_len", bd_w + Vector((0.02, -w / 2 - 0.012, 0.036 + 2 * th + 0.022)), (1, 0, 0), 0.10, 0.0035)

    # ---------- 30's bimetal strip moved next to the hook ----------
    bpiv = S.get("bimetal")
    bim_objs = list(bpiv.children) if bpiv else []
    for o in bim_objs:          # own brass/steel on the moved strip (object-linked slots, 30's materials untouched)
        if o.type == "MESH" and "strip" in o.name:
            for i, sl in enumerate(o.material_slots):
                sl.link = "OBJECT"
                sl.material = M_brass if i == 0 else M_steel
    BIM_D = Vector((0.065, 0.012, -0.1415))     # 2x strip: tip lands under the hook     # pivot root (-0.100,-0.072,0.1655) -> (0.045,-0.060,0.024)

    # ---------- camera ----------
    cam = scene.camera
    cam0 = cam.location.copy()
    fwd = cam.matrix_world.to_quaternion() @ Vector((0, 0, -1))
    tgt0 = cam0 + fwd * 0.95
    W = lambda x, y, z: Vector((x, y, z))
    keys = [  # frame, location, target, lens
        (F0, cam0, tgt0, 50),
        (a["between two"] - 4, W(0.30, -0.56, 1.30), W(0.0, -0.01, 1.06), 42),
        (a["reach in"] + 30, W(0.27, -0.52, 1.28), W(0.0, -0.01, 1.07), 42),
        (tray_in - 4, W(0.40, -0.40, 1.16), W(0.06, 0.0, 1.00), 42),
        (lev + 30, W(0.44, -0.36, 1.15), W(0.08, 0.0, 1.00), 42),
        (hook - 2, W(0.36, -0.30, 1.06), W(0.11, -0.04, 0.975), 42),
        (a["now it stays down"] + 20, W(0.34, -0.28, 1.05), W(0.11, -0.04, 0.975), 42),
        (a["somebody has to let it out"] + 10, W(0.50, -0.78, 1.36), W(0.0, 0.0, 1.16), 40),
        (a["in 1919"] + 6, W(0.04, -0.84, 1.16), W(0.02, -0.12, 1.00), 40),
        (a["let go on its own"] - 4, W(0.08, -0.80, 1.15), W(0.04, -0.10, 1.00), 40),
        (a["let go on its own"] + 24, W(0.20, -0.62, 1.22), W(0.0, 0.0, 1.04), 42),
        (a["two metals stuck together"] - 6, W(0.37, -0.47, 1.06), W(0.32, -0.15, 0.975), 45),
        (a["the strip bends"] + 26, W(0.38, -0.46, 1.07), W(0.32, -0.15, 0.985), 45),
        (a["put it next to the toast"] + 4, W(0.22, -0.30, 1.02), W(0.07, -0.06, 0.955), 45),
        (a["knock the hook loose"] + 6, W(0.21, -0.28, 1.01), W(0.08, -0.06, 0.955), 45),
        (a["the spring throws the toast up"] + 22, W(0.36, -0.52, 1.24), W(0.0, 0.0, 1.04), 45),
        (F1, cam0, tgt0, 50),
    ]

    def cam_at(f):
        for (fa, la, ta, za), (fb, lb_, tb, zb) in zip(keys, keys[1:]):
            if f <= fb:
                u = sm(f, fa, fb)
                lo, tg, zz = la.lerp(lb_, u), ta.lerp(tb, u), za + (zb - za) * u
                break
        else:
            lo, tg, zz = keys[-1][1], keys[-1][2], keys[-1][3]
        dr = 0.0 if f in (F0, F1) else 1.0
        wob = Vector((math.sin(f * 0.021) * 0.004, math.cos(f * 0.017) * 0.003, math.sin(f * 0.013) * 0.002)) * dr
        if f - F0 < 12 or F1 - f < 12:
            wob *= min(f - F0, F1 - f) / 12
        return lo + wob, tg, zz

    # ---------- the pose ----------
    push = a["push the lever down"]
    let = a["the spring yanks it straight back up"]
    hk_down = hook + 22
    pop1 = a["let go on its own"]
    pop2 = a["the spring throws the toast up"]
    reload = a["one metal grows more than the other"]          # off-screen: bread back down, hook holds
    knock = a["knock the hook loose"]

    def carriage_v(f):
        if f < a["between two"]:
            return 0.0
        if f < spr + 30:
            return sm(f, a["between two"], a["between two"] + 22)
        if f < push:
            return pop(f, spr + 30)
        if f < let:
            return sm(f, push + 2, push + 18)
        if f < hk_down:
            return pop(f, let)
        if f < pop1:
            return sm(f, hk_down, hk_down + 16)
        if f < reload:
            return pop(f, pop1)
        if f < pop2:
            return sm(f, reload, reload + 16)
        return pop(f, pop2)

    def heat_v(f):
        return (sm(f, X_ON, X_ON + 24) * (1 - sm(f, pop1 + 6, pop1 + 30))
                + sm(f, a["put it next to the toast"] - 10, a["put it next to the toast"] + 10) * (1 - sm(f, pop2 + 4, pop2 + 30)))

    def toast_v(f):
        burn = sm(f, a["somebody has to let it out"], a["in 1919"] + 40) * (1 - sm(f, reload - 12, reload - 4))
        return 0.6 + 0.4 * burn

    def bim_v(f):
        return sm(f, a["hot enough"] - 8, knock + 2) * (1 - sm(f, pop2 + 10, pop2 + 40))

    def demo_bend(f):
        return sm(f, a["the strip bends"], a["the strip bends"] + 22)

    smoke_from, smoke_to = a["somebody has to let it out"], pop1 + 30

    # ---------- keying ----------
    cam.rotation_mode = "XYZ"
    prev_eul = None
    toast_set, toast_key = S["toast"], S["toast_key"]
    frames = range(F0, F1 + 1)
    xf = M_x.node_tree.nodes["93_xfade"].outputs[0]
    for f in frames:
        xf.default_value = 1 - sm(f, X_ON - 6, X_ON) + sm(f, X_OFF - 5, X_OFF + 1)
        xf.keyframe_insert("default_value", frame=f)
        # mechanism
        cv = carriage_v(f)
        S["key_carriage"](f, cv)
        S["key_guard_close"](f, cv)
        S["key_heat"](f, heat_v(f))
        toast_set(toast_v(f))
        toast_key(f)
        S["key_bimetal_bend"](f, bim_v(f))
        S["key_magnet"](f, 0.0)

        # camera
        lo, tg, zz = cam_at(f)
        cam.location = lo
        q = (tg - lo).to_track_quat("-Z", "Y")
        eul = q.to_euler("XYZ", prev_eul) if prev_eul is not None else q.to_euler("XYZ")
        prev_eul = eul
        cam.rotation_euler = eul
        cam.data.lens = zz
        cam.data.dof.focus_distance = (tg - lo).length
        cam.keyframe_insert("location", frame=f)
        cam.keyframe_insert("rotation_euler", frame=f)
        cam.data.keyframe_insert("lens", frame=f)
        cam.data.dof.keyframe_insert("focus_distance", frame=f)

        # fly-ins of internals (delta_location, 0 at the boundaries)
        for name, (fi, d) in fly.items():
            o = ob(name)
            if o is None:
                continue
            u = 1 - sm(f, fi, fi + 14) if X_ON <= f < X_OFF else 0.0
            if f in (F0, F1):
                u = 0.0
            o.delta_location = d * u
            o.keyframe_insert("delta_location", frame=f)
        if lever_x is not None:
            u = 1 - sm(f, lev, lev + 14)
            lever_x.delta_location = (0.25 * u, 0, 0.0)
            lever_x.keyframe_insert("delta_location", frame=f)

        # hook knocked loose
        hk = sm(f, knock - 2, knock + 4) * (1 - sm(f, pop2 + 16, pop2 + 34))
        for name in ("30_latch_hook",):
            o = ob(name)
            if o is not None:
                d = fly[name][1] * (1 - sm(f, hook, hook + 14)) if X_ON <= f < X_OFF else Vector()
                o.delta_location = d + Vector((0.007, -0.004, 0.006)) * hk
                o.keyframe_insert("delta_location", frame=f)

        # 30 bimetal moved next to the hook, flies in from above
        if bpiv is not None:
            u = 1 - sm(f, a["put it next to the toast"], a["put it next to the toast"] + 16)
            bpiv.delta_location = (BIM_D + Vector((0, 0, 0.20)) * u) if f not in (F0, F1) else Vector()
            bpiv.keyframe_insert("delta_location", frame=f)
            bpiv.delta_scale = (2, 2, 2) if f not in (F0, F1) else (1, 1, 1)
            bpiv.keyframe_insert("delta_scale", frame=f)

        # arrows
        sc = {
            "heat_front": env(f, a["between two"] + 4, a["reach in"] + 20),
            "heat_back": env(f, a["between two"] + 6, a["reach in"] + 20),
            "up": max(env(f, spr + 26, spr + 60), env(f, let, let + 36), env(f, pop2, pop2 + 34)),
            "down": max(env(f, push, push + 34), env(f, hk_down - 4, hk_down + 30)),
            "hook": max(env(f, hook + 6, a["now it stays down"] + 24), env(f, knock - 6, knock + 26)),
            "brass_len": env(f, a["one metal grows more than the other"], a["the strip bends"] + 2),
            "steel_len": env(f, a["one metal grows more than the other"] + 6, a["the strip bends"] + 2),
        }
        for k, v in sc.items():
            o = arrows[k]
            gl = 1.0
            if k in ("brass_len", "steel_len"):          # grow along their length (the metal "grows")
                gl = 0.4 + 0.6 * sm(f, a["one metal grows more than the other"] + (0 if k == "brass_len" else 6),
                                    a["one metal grows more than the other"] + 24)
            o.scale = (max(v, 1e-4), max(v, 1e-4), max(v * gl, 1e-4))
            o.keyframe_insert("scale", frame=f)

        # HOT flash
        hv = env(f, a["reach in"], a["reach in"] + 34, 6)
        hot_txt.scale = (max(hv, 1e-4),) * 3
        hot_txt.keyframe_insert("scale", frame=f)
        bv = sm(f, a["reach in"], a["reach in"] + 10) * (1 - sm(f, a["reach in"] + 6, a["reach in"] + 18))
        burst.scale = (max(0.01 + 0.05 * sm(f, a["reach in"], a["reach in"] + 16), 1e-4) * (1 if bv > 0 else 1e-3),) * 3
        burst.keyframe_insert("scale", frame=f)

        # smoke
        dens = sm(f, smoke_from, smoke_from + 10) * (0.55 + 0.45 * sm(f, a["and people forget"], a["and people forget"] + 20))
        dens *= 1 - sm(f, smoke_to - 20, smoke_to)
        life = 46
        for i, o in enumerate(puffs):
            ph = ((f - smoke_from) + i * life / NP) % life
            u = ph / life
            spawn_f = f - ph
            alive = smoke_from <= spawn_f and spawn_f <= smoke_to and (i % 2 == 0 or dens > 0.7)
            y = -0.032 if i % 2 == 0 else 0.032
            x = ((i * 37) % 11 - 5) * 0.010
            o.location = RW + Vector((x + 0.02 * math.sin(u * 4 + i), y + 0.01 * math.cos(u * 3 + i), 0.19 + 0.11 * u))
            s = (0.012 + 0.03 * u) * math.sin(math.pi * min(1, u * 1.2)) * dens if alive else 0.0
            o.scale = (max(s, 1e-4),) * 3
            o.keyframe_insert("location", frame=f)
            o.keyframe_insert("scale", frame=f)

        # plaque, cafeteria tray, bimetal demo
        pv = env(f, a["in 1919"], a["two metals stuck together"] - 30, 10)
        plaque.scale = (max(pv, 1e-4),) * 3
        plaque.keyframe_insert("scale", frame=f)
        cv2 = env(f, a["factory cafeteria"], a["two metals stuck together"] - 30, 10)
        caf.scale = (max(cv2, 1e-4),) * 3
        caf.keyframe_insert("scale", frame=f)
        dv = env(f, a["two metals stuck together"] - 10, a["put it next to the toast"] + 14, 10)
        bdemo.scale = (max(dv, 1e-4),) * 3
        bdemo.keyframe_insert("scale", frame=f)
        bend.value = demo_bend(f)
        bend.keyframe_insert("value", frame=f)
        b_heater.inputs["Emission Strength"].default_value = 3.0 * sm(f, a["when it heats up"], a["when it heats up"] + 16)
        b_heater.inputs["Emission Strength"].keyframe_insert("default_value", frame=f)

    # ---------- visibility (discrete keys; bools hold) ----------
    def vis(o, pairs):
        for f, hidden in pairs:
            o.hide_render = hidden
            o.hide_viewport = False
            o.keyframe_insert("hide_render", frame=f)

    for o in shell:
        vis(o, [(F0, False), (X_ON - 6, True), (X_OFF + 1, False), (F1, False)])
    for name, cp in xcopies.items():
        if name in never_x:
            vis(cp, [(F0 - 1, True), (F1 + 1, True)])
        else:
            vis(cp, [(F0 - 1, True), (X_ON - 6, False), (X_OFF + 1, True), (F1 + 1, True)])
    for name, (fi, d) in fly.items():
        o = ob(name)
        if o is not None:
            vis(o, [(F0, False), (X_ON, True), (fi, False), (F1, False)])
    for name in never:
        o = ob(name)
        if o is not None:
            vis(o, [(F0, False), (X_ON, True), (X_OFF, False), (F1, False)])
    for o in bim_objs:
        vis(o, [(F0, True), (a["put it next to the toast"], False), (X_OFF, True), (F1, True)])
    mine = set(xcopies.values())
    for o in props:
        if o in mine:
            continue
        vis(o, [(F0 - 1, True), (F0, False), (F1, True), (F1 + 1, True)])

    # boundary state again (explicit)
    for f in (F0, F1):
        S["key_carriage"](f, 0.0)
        S["key_guard_close"](f, 0.0)
        S["key_heat"](f, 0.0)
        S["key_magnet"](f, 0.0)
        S["key_bimetal_bend"](f, 0.0)
        toast_set(0.6)
        toast_key(f)
    scene.frame_set(F0)
    print(f"[report] 93_segC props {len(props)} (xray copies {len(xcopies)}, puffs {NP}, arrows {len(arrows)}); "
          f"fly-ins {len(fly)}; hidden-not-invented {len(never)}; x-ray {X_ON}-{X_OFF}; camera keys {len(keys)}")
    kit.report(ctx.part)
