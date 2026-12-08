"""94_segD: segment D (2:40-3:56) of the shot - x-ray mechanism tour, unplug, dial/cancel, darker batch, crumbs+tray,
final run and the ring-closing golden pop. World space for props off the toaster, root space (adopted) for props on it.

Range: frame(at("today's toaster does it differently") - 0.3 s) .. 5670. State contract keyed at both ends.
Props (all hidden outside the range): x-ray glass copies of the static shell objects, contact spark, current chevrons,
count digits, orange arrows, plug + power strip, timer plaque with growing bar, two loose slices with labels,
"3 2 1" digits, crumbs (ride on the crumb tray), smoke puffs, final count digits. Fade to black by exposure at the end.
"""
import math
import os
import sys

import bmesh
import bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(HERE, "tools"))
from anchor import at, frame  # noqa: E402

FEND = 5670


def A(phrase, n=1):
    return frame(at(phrase, n)[0])


def srgb(h):
    h = h.lstrip("#")
    return tuple((x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)))


def pmat(name, hexc, rough=0.3, metal=0.0, coat=0.0, emit=None, es=0.0, alpha=1.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*srgb(hexc), 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if coat:
        b.inputs["Coat Weight"].default_value = coat
    if emit:
        b.inputs["Emission Color"].default_value = (*srgb(emit), 1)
        b.inputs["Emission Strength"].default_value = es
    if alpha < 1.0:
        b.inputs["Alpha"].default_value = alpha
        try:
            m.surface_render_method = "BLENDED"
        except Exception:
            pass
    return m


def xray_material():
    g = bpy.data.materials.new("94_xray_glass")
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
    nt.links.new(mx.outputs[0], out.inputs["Surface"])
    try:
        g.surface_render_method = "BLENDED"
    except Exception:
        pass
    return g


def text(name, body, size, col, mat, extrude=0.08):
    cu = bpy.data.curves.new(name, "FONT")
    cu.body = body
    cu.size = size
    cu.extrude = size * extrude
    cu.align_x, cu.align_y = "CENTER", "CENTER"
    try:
        cu.bevel_depth = size * 0.012
    except Exception:
        pass
    ob = bpy.data.objects.new(name, cu)
    ob.data.materials.append(mat)
    col.objects.link(ob)
    return ob


def rbox(kit, name, size, col, mat, loc=(0, 0, 0), bev=0.002):
    ob = kit.box(name, size, col, mat, loc)
    if bev:
        kit.bevel(ob, bev, 3)
    return ob


# ---------------- keying helpers ----------------
def key(ob, path, f, val, index=-1):
    if index >= 0:
        getattr(ob, path)[index] = val
        ob.keyframe_insert(path, index=index, frame=f)
    else:
        setattr(ob, path, val)
        ob.keyframe_insert(path, frame=f)


def hide(ob, f, h):
    ob.hide_render = h
    ob.keyframe_insert("hide_render", frame=f)
    ob.hide_viewport = h
    ob.keyframe_insert("hide_viewport", frame=f)


def show_window(ob, f_in, f_out, F0, dur=6, s=None, scale=True):
    """Hidden outside [f_in, f_out]; scales in/out with ease. Keys hidden at F0 and FEND."""
    s = tuple(ob.scale) if s is None else s
    hide(ob, F0, True)
    hide(ob, f_in - 1, True)
    hide(ob, f_in, False)
    hide(ob, f_out, False)
    hide(ob, f_out + 1, True)
    hide(ob, FEND, True)
    if not scale:
        return
    for f, k in ((f_in, 0.0), (f_in + dur, 1.0), (f_out - dur, 1.0), (f_out, 0.0)):
        ob.scale = tuple(max(1e-4, x * k) for x in s)
        ob.keyframe_insert("scale", frame=f)
    ob.scale = s


def build(ctx):
    kit, scene, S = ctx.kit, ctx.scene, ctx.shared
    c = ctx.col()
    root = kit.root()
    R = root.location.copy()
    scene.frame_end = FEND

    # ---------- anchors ----------
    t_today = at("today's toaster does it differently")[0]
    F0 = max(frame(t_today - 0.3), 3859)    # 93_segC keys up to 3858
    f_today = A("today's toaster does it differently")
    f_lever = A("when you push the lever")
    f_contacts = A("two contacts together at the bottom")
    f_power = A("power rushes into the wires")
    f_magnet = A("a small electromagnet")
    f_plate = A("grabs a steel plate")
    f_timer = A("a tiny timer")
    f_count = A("starts to count")
    f_cut = A("cuts the power to the magnet")
    f_spring = A("the spring wins")
    f_upcomes = A("up comes the toast")
    f_unplug = A("when it's unplugged")
    f_nopower = A("no power no magnet")
    f_refuse = A("refuses to toast")
    f_dial = A("that dial with the numbers")
    f_howlong = A("how long to count")
    f_cancel = A("the cancel button")
    f_darker = A("second batch comes out darker")
    f_counts = A("it just counts")
    f_crumbs = A("crumbs")
    f_tray = A("slide a little tray underneath")
    f_try = A("now try it")
    f_slices = A("two slices go in")
    f_cages = A("the cages squeeze in")
    f_holds = A("the magnet holds")
    f_glow = A("the wires glow and the timer counts")
    f_out = A("out they come golden")
    f_end = A("that's how you invented the toaster")
    print(f"[report] 94_segD range {F0}-{FEND}; anchors today {f_today} lever {f_lever} contacts {f_contacts} power {f_power} "
          f"magnet {f_magnet} plate {f_plate} timer {f_timer} count {f_count} cut {f_cut} spring {f_spring} unplug {f_unplug} "
          f"dial {f_dial} cancel {f_cancel} darker {f_darker} counts {f_counts} crumbs {f_crumbs} tray {f_tray} "
          f"slices {f_slices} cages {f_cages} glow {f_glow} out {f_out} end {f_end}")

    kc, kg, kh, km = S["key_carriage"], S["key_guard_close"], S["key_heat"], S["key_magnet"]
    toast, toast_key = S["toast"], S["toast_key"]

    def tk(f, v):
        toast(v)
        toast_key(f)

    # ---------- materials ----------
    M_or = pmat("94_orange", "#ff7a1a", rough=0.18, coat=1.0, emit="#ff7a1a", es=0.25)
    M_navy = pmat("94_navy", "#16213a", rough=0.35, coat=0.6)
    M_white = pmat("94_white_text", "#ffffff", rough=0.4, emit="#ffffff", es=0.6)
    M_blue = pmat("94_current", "#7fd4ff", rough=0.3, emit="#8fdcff", es=8.0)
    M_spark = pmat("94_spark", "#fff4c0", emit="#fff0a0", es=40.0)
    M_digit = pmat("94_digit", "#e8f6ff", rough=0.3, emit="#bfe8ff", es=3.0)
    M_smoke = pmat("94_smoke", "#8f939a", rough=1.0, alpha=0.45)
    M_crumb = pmat("94_crumb", "#7a4a22", rough=0.9)
    M_plastic = pmat("94_strip", "#f2f2ee", rough=0.35, coat=0.4)
    M_dark = pmat("94_strip_hole", "#1a1a1a", rough=0.6)
    M_plug = pmat("94_plug", "#1d1d1f", rough=0.4, coat=0.3)
    M_brass = pmat("94_prong", "#d9b45a", rough=0.25, metal=1.0)
    M_bar = pmat("94_bar", "#ff7a1a", rough=0.2, emit="#ff7a1a", es=1.5)
    M_glass = xray_material()

    made_world, made_root = [], []

    # ---------- x-ray copies of static shell objects ----------
    animated = ("lever", "dial", "button", "tray", "cord", "led")
    shell = [o for o in S.get("shell_objects", []) if o.type == "MESH"]
    swap = [o for o in shell if not any(a in o.name for a in animated)]
    glass, mixed, facs = [], {}, []

    def fade_mat(m0):
        # original look mixed with the x-ray shader by one keyed factor (0 = solid look, 1 = x-ray)
        if m0 is None:
            return M_glass
        if m0.name in mixed:
            return mixed[m0.name]
        m = m0.copy()
        m.name = "94_xfade_" + m0.name
        nt = m.node_tree
        if nt.animation_data:
            nt.animation_data_clear()
        out = next((n for n in nt.nodes if n.type == "OUTPUT_MATERIAL" and n.is_active_output), None) or \
            next((n for n in nt.nodes if n.type == "OUTPUT_MATERIAL"), None)
        if out is None or not out.inputs["Surface"].links:
            mixed[m0.name] = M_glass
            return M_glass
        src = out.inputs["Surface"].links[0].from_socket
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
        fx = nt.nodes.new("ShaderNodeMixShader")
        fx.inputs["Fac"].default_value = 0.0
        nt.links.new(src, fx.inputs[1])
        nt.links.new(mx.outputs[0], fx.inputs[2])
        nt.links.new(fx.outputs[0], out.inputs["Surface"])
        try:
            m.surface_render_method = "BLENDED"
        except Exception:
            pass
        mixed[m0.name] = m
        facs.append(fx.inputs["Fac"])
        return m

    for o in swap:
        g = o.copy()
        g.animation_data_clear()
        g.name = "94_xray_" + o.name
        c.objects.link(g)
        for sl in g.material_slots:
            m0 = sl.material
            sl.link = "OBJECT"
            sl.material = fade_mat(m0)
        g["keep_material"] = True
        glass.append(g)

    def kfac(f, v):
        for fs in facs:
            fs.default_value = v
            fs.keyframe_insert("default_value", frame=f)

    def xray(f, on, fade=True):
        """on: swap to the (identical-looking) fade copies at f, fade to x-ray over 6 frames.
        off: fade back over the 6 frames before f, swap to the solid shell at f."""
        for o in swap:
            hide(o, f, on)
        for g in glass:
            hide(g, f, not on)
        if not fade:
            kfac(f, 0.0)
        elif on:
            kfac(f, 0.0)
            kfac(f + 6, 1.0)
        else:
            kfac(f - 6, 1.0)
            kfac(f, 0.0)

    def declutter(f0, f1, obs):
        for o in obs:
            hide(o, f0 - 1, o.hide_render if False else False)
            hide(o, f0, True)
            hide(o, f1, True)
            hide(o, f1 + 1, False)

    # ---------- camera ----------
    cam = scene.camera
    prev = [None]

    def shot(f, tgt, d, dist, lens=50):
        t = R + Vector(tgt)
        loc = t + Vector(d).normalized() * dist
        cam.location = loc
        q = (t - loc).to_track_quat("-Z", "Y")
        e = q.to_euler("XYZ", prev[0]) if prev[0] is not None else q.to_euler("XYZ")
        prev[0] = e.copy()
        cam.rotation_euler = e
        cam.keyframe_insert("location", frame=f)
        cam.keyframe_insert("rotation_euler", frame=f)
        cam.data.lens = lens
        cam.data.keyframe_insert("lens", frame=f)
        cam.data.dof.focus_distance = dist
        cam.data.dof.keyframe_insert("focus_distance", frame=f)

    HERO = ((0.01, 0.0, 0.10), (0.9, -1.2, 0.55))
    hero_dist = float(os.environ.get("EW_CAM_DIST", 0.95))

    # ---------- state contract at F0 ----------
    def contract(f):
        kc(f, 0.0)
        kg(f, 0.0)
        kh(f, 0.0)
        km(f, 0.0)
        tk(f, 0.6)
        xray(f, False, fade=False)
        for n in ("30_bimetal_strip", "30_bimetal_clamp"):
            ob = bpy.data.objects.get(n)
            if ob:
                hide(ob, f, True)
        bl = S["bread_lift"]
        key(bl, "scale", f, (1, 1, 1))

    contract(F0)

    # 1. today's toaster: hero, then glass
    shot(F0, *HERO, hero_dist)
    shot(f_today + 10, (0.02, 0.0, 0.10), HERO[1], hero_dist * 0.9)
    f_x = f_today + 14
    xray(f_x, True)
    tk(f_x - 1, 0.6)
    tk(f_x, 0.08)                      # fresh bread for the run
    shot(f_lever - 2, (0.05, -0.01, 0.09), (0.9, -1.0, 0.5), 0.62)

    # 2. lever down
    kc(f_lever, 0.0)
    kg(f_lever, 0.0)
    kc(f_lever + 14, 1.0)
    kg(f_lever + 14, 1.0)

    # 3. contacts close-up + spark
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=2, radius=0.0025)
    me = bpy.data.meshes.new("94_spark")
    bm.to_mesh(me)
    bm.free()
    sp = bpy.data.objects.new("94_spark", me)
    sp.data.materials.append(M_spark)
    c.objects.link(sp)
    sp.location = (0.121, -0.040, 0.0435)
    made_root.append(sp)
    shot(f_contacts - 4, (0.12, -0.04, 0.045), (0.2, -1.0, 0.3), 0.26, 50)
    shot(f_contacts + 34, (0.12, -0.04, 0.046), (0.25, -1.0, 0.28), 0.23, 50)
    fs = f_contacts + 12
    show_window(sp, fs, fs + 7, F0, dur=2)

    # 4. current chevrons along the wires, heat 0 -> 1
    WIRES = [[(0.064, -0.064, 0.145), (0.073, -0.058, 0.140), (0.073, -0.058, 0.026), (0.095, -0.072, 0.024),
              (0.133, -0.072, 0.024), (0.134, -0.046, 0.032)],
             [(0.064, 0.0, 0.145), (0.073, 0.006, 0.140), (0.073, 0.006, 0.026), (0.080, 0.012, 0.024),
              (0.085, 0.040, 0.024), (0.100, 0.068, 0.024), (0.1365, 0.060, 0.030), (0.1365, 0.045, 0.050)],
             [(0.064, 0.064, 0.145), (0.073, 0.058, 0.140), (0.073, 0.058, 0.026), (0.095, 0.072, 0.0235),
              (0.130, 0.074, 0.0235), (0.1365, 0.030, 0.0235), (0.1365, 0.020, 0.050)]]
    WIRES = [list(reversed(w)) for w in WIRES]       # from the contacts / board towards the elements

    def along(pts, u):
        segs = [(Vector(a), Vector(b)) for a, b in zip(pts, pts[1:])]
        L = sum((b - a).length for a, b in segs)
        s = (u % 1.0) * L
        for a, b in segs:
            l = (b - a).length
            if s <= l:
                return a + (b - a) * (s / l), (b - a).normalized()
            s -= l
        a, b = segs[-1]
        return b, (b - a).normalized()

    chev = []
    p0, p1 = f_power, f_power + 64
    for wi, w in enumerate(WIRES):
        for k in range(4):
            ob = kit.cyl(f"94_chevron_{wi}_{k}", 0.0032, 0.007, c, M_blue, seg=3, r2=0.0)
            ob.rotation_mode = "QUATERNION"
            made_root.append(ob)
            chev.append((ob, w, k / 4.0))
    for ob, w, ph in chev:
        for f in range(p0, p1 + 1, 2):
            pos, d = along(w, ph + (f - p0) / 40.0)
            ob.location = pos
            ob.rotation_quaternion = d.to_track_quat("Z", "Y")
            ob.keyframe_insert("location", frame=f)
            ob.keyframe_insert("rotation_quaternion", frame=f)
        show_window(ob, p0, p1, F0, dur=5)
    kh(f_power, 0.0)
    kh(f_power + 40, 1.0)
    tk(f_power, 0.08)
    shot(f_power, (0.06, 0.0, 0.08), (0.8, -1.0, 0.55), 0.55, 45)
    shot(f_magnet - 8, (0.08, 0.0, 0.07), (0.8, -1.0, 0.5), 0.5, 45)

    # 5. electromagnet + plate
    km(f_magnet, 0.0)
    km(f_magnet + 12, 1.0)
    shot(f_magnet + 10, (0.122, 0.02, 0.035), (0.35, -1.0, 0.45), 0.26, 50)
    shot(f_plate + 40, (0.122, 0.02, 0.037), (0.4, -1.0, 0.42), 0.24, 50)
    clutter = glass + [o for o in bpy.data.objects if o.name.startswith(
        ("30_racks", "30_slider", "30_sleeve", "30_contact_pusher", "30_guide_rod", "30_return_spring", "30_guard",
         "30_mica", "30_nichrome", "30_contact_block", "30_term", "30_pcb_post", "30_frame", "30_chassis", "30_leaf", "60_slice", "10_lever_knob", "30_latch", "30_wire", "30_fuse", "30_thermal"))
        and o.type == "MESH"]
    declutter(f_magnet + 6, f_cut + 4, clutter)
    plate = bpy.data.objects.get("30_steel_plate")
    if plate:
        z0 = plate.location.z
        key(plate, "location", f_plate - 1, z0 + 0.0025, 2)
        key(plate, "location", F0, z0 + 0.0025, 2)
        key(plate, "location", f_plate + 2, z0, 2)
        key(plate, "location", f_cut, z0, 2)
        key(plate, "location", f_cut + 3, z0 + 0.0025, 2)
        key(plate, "location", f_spring + 2, z0, 2)
    # orange arrow down at the plate
    ar = kit.join([kit.cyl("a1", 0.0018, 0.014, c, M_or, seg=20), _cone(kit, c, M_or, 0.0045, 0.009, 0.014)], "94_arrow_plate")
    ar.location = (0.122, 0.020, 0.068)
    ar.rotation_euler = (math.pi, 0, 0)
    made_root.append(ar)
    show_window(ar, f_plate - 6, f_plate + 30, F0, dur=6)

    # 6. timer chip + counting digits
    shot(f_timer - 4, (0.128, 0.028, 0.08), (-1.0, -0.55, 0.35), 0.22, 50)
    shot(f_cut - 6, (0.128, 0.028, 0.083), (-1.0, -0.45, 0.35), 0.20, 50)
    for i in range(4):
        d = text(f"94_count_{i}", str(i + 1), 0.014, c, M_digit)
        d.location = (0.122, 0.0285, 0.088)
        made_root.append(d)
        fi = f_count + i * 15
        key(d, "location", fi, 0.086, 2)
        key(d, "location", fi + 18, 0.100, 2)
        show_window(d, fi, fi + 18, F0, dur=4)
        _face_cam(d, cam)
    # toast browns while the heat is on
    tk(f_cut, 0.6)

    # 7. power cut, spring wins, toast pops
    km(f_cut, 1.0)
    km(f_cut + 6, 0.0)
    kh(f_cut, 1.0)
    kh(f_cut + 20, 0.0)
    shot(f_cut + 14, (0.122, 0.02, 0.05), (0.2, -1.0, 0.45), 0.36, 50)
    kc(f_spring, 1.0)
    kg(f_spring, 1.0)
    kc(f_spring + 6, 0.0)
    kg(f_spring + 6, 0.0)
    shot(f_spring - 4, (0.08, 0.0, 0.08), (0.8, -1.0, 0.5), 0.5, 45)
    shot(f_upcomes + 4, (0.03, 0.0, 0.12), HERO[1], 0.8, 50)
    ar2 = kit.join([kit.cyl("a2", 0.0022, 0.02, c, M_or, seg=20), _cone(kit, c, M_or, 0.006, 0.012, 0.02)], "94_arrow_up")
    ar2.location = (0.0, -0.032, 0.27)
    made_root.append(ar2)
    show_window(ar2, f_spring + 2, f_upcomes + 20, F0, dur=6)
    xray(f_upcomes + 24, False)

    # 8. unplugged: plug + power strip at the counter's back-left
    tip = Vector((-0.480, 0.390, 0.0037))
    dv = Vector((-0.05, 0.055, 0.0)).normalized()
    yaw = math.atan2(dv.y, dv.x)
    plug = bpy.data.objects.new("94_plug", None)
    c.objects.link(plug)
    pb = rbox(kit, "94_plug_body", (0.030, 0.020, 0.014), c, M_plug, (0.012, 0, 0.007), 0.003)
    pr = [rbox(kit, f"94_prong_{s}", (0.012, 0.0018, 0.0018), c, M_brass, (0.033, s * 0.0055, 0.007), 0) for s in (-1, 1)]
    for o in [pb] + pr:
        o.parent = plug
    plug.location = R + tip
    plug.rotation_euler = (0, 0, yaw)
    strip_e = bpy.data.objects.new("94_strip", None)
    c.objects.link(strip_e)
    sb = rbox(kit, "94_strip_body", (0.05, 0.16, 0.034), c, M_plastic, (0.025, 0, 0.017), 0.006)
    holes = [rbox(kit, f"94_hole_{k}", (0.002, 0.003, 0.003), c, M_dark, (0.0, s * 0.0055 + o, 0.017), 0)
             for k, (s, o) in enumerate([(-1, 0.0), (1, 0.0), (-1, 0.05), (1, 0.05), (-1, -0.05), (1, -0.05)])]
    led = rbox(kit, "94_strip_led", (0.004, 0.004, 0.002), c, pmat("94_led", "#ff3b2f", emit="#ff3b2f", es=6), (0.025, 0.065, 0.0345), 0)
    for o in [sb, led] + holes:
        o.parent = strip_e
    strip_e.location = R + tip + dv * 0.0395 - Vector((0, 0, 0.0037))
    strip_e.rotation_euler = (0, 0, yaw)
    plug.location.z = R.z + 0.0
    made_world += [plug, strip_e]
    for parent in (plug, strip_e):
        for ch in parent.children:
            show_window(ch, f_unplug - 30, f_dial - 10, F0, scale=False)
    base = plug.location.copy()
    key(plug, "location", f_unplug, base)
    key(plug, "location", f_unplug + 10, base - dv * 0.03)
    key(plug, "location", f_refuse + 30, base - dv * 0.03)
    key(plug, "location", f_refuse + 40, base)
    shot(f_upcomes + 30, (-0.2, 0.17, 0.06), (0.6, -1.0, 0.7), 1.3, 40)
    shot(f_unplug - 4, (-0.21, 0.17, 0.06), (0.55, -1.0, 0.7), 1.24, 40)
    shot(f_refuse + 30, (-0.2, 0.16, 0.06), (0.5, -1.0, 0.7), 1.2, 40)
    declutter(f_upcomes + 26, f_dial - 12, [o for o in bpy.data.objects if o.name.startswith(("80_loaf", "80_board", "80_knife"))])
    for fd in (f_unplug + 16, f_nopower + 6):
        kc(fd, 0.0)
        kc(fd + 6, 1.0)
        kc(fd + 8, 1.0)
        kc(fd + 11, 0.0)
    # refuses: a little hop of the whole toaster
    for f, dz in ((F0, 0), (f_refuse, 0), (f_refuse + 4, 0.012), (f_refuse + 8, 0), (f_refuse + 11, 0.005), (f_refuse + 14, 0), (FEND, 0)):
        key(root, "location", f, R.z + dz, 2)

    # 9. dial close-up, time bar plaque, cancel
    shot(f_dial - 6, (0.15, 0.01, 0.07), (1.0, -0.55, 0.35), 0.46, 50)
    shot(f_cancel + 30, (0.15, 0.0, 0.07), (1.0, -0.5, 0.32), 0.43, 50)
    dial = bpy.data.objects.get("10_dial")
    S["dial"](0.4)
    if dial:
        key(dial, "rotation_euler", F0, dial.rotation_euler[0], 0)
        key(dial, "rotation_euler", f_howlong, dial.rotation_euler[0], 0)
        S["dial"](0.9)
        key(dial, "rotation_euler", f_howlong + 18, dial.rotation_euler[0], 0)
        key(dial, "rotation_euler", f_darker, dial.rotation_euler[0], 0)
        S["dial"](0.4)
        key(dial, "rotation_euler", f_darker + 12, dial.rotation_euler[0], 0)
        key(dial, "rotation_euler", FEND, dial.rotation_euler[0], 0)
    kc(f_dial + 30, 0.0)
    kc(f_dial + 42, 1.0)
    kh(f_dial + 42, 0.0)
    kh(f_dial + 70, 0.8)
    kh(f_cancel + 10, 0.8)
    kh(f_cancel + 24, 0.0)
    kc(f_cancel + 10, 1.0)
    kc(f_cancel + 15, 0.0)
    btn = bpy.data.objects.get("10_button_0")
    if btn:
        x0 = btn.location.x
        for f, dx in ((F0, 0), (f_cancel + 4, 0), (f_cancel + 8, -0.0025), (f_cancel + 14, 0), (FEND, 0)):
            key(btn, "location", f, x0 + dx, 0)
    pl, bar = _plaque(kit, c, "94_plaque_time", "TIME", 0.11, 0.06, M_navy, M_white, M_or)
    pl.location = R + Vector((0.25, -0.17, 0.0))
    pl.rotation_euler = (0, 0, math.radians(61))
    bar_ob = rbox(kit, "94_time_bar", (0.08, 0.004, 0.008), c, M_bar, (0, 0, 0), 0.0015)
    bar_ob.parent = pl
    bar_ob.location = (-0.04, -0.0075, 0.018)
    # bar grows from its left end: shift origin by building it offset
    for v in bar_ob.data.vertices:
        v.co.x += 0.04
    for f, s in ((F0, 0.15), (f_howlong, 0.15), (f_howlong + 18, 1.0), (FEND, 1.0)):
        key(bar_ob, "scale", f, s, 0)
    made_world.append(pl)
    for ob in [pl] + list(pl.children):
        if ob is not pl:
            show_window(ob, f_dial + 4, f_darker - 8, F0, scale=False)
    show_window(pl, f_dial + 4, f_darker - 8, F0, dur=8)

    # 10. second batch darker: two loose slices on the counter + labels
    shot(f_darker - 6, (0.0, -0.15, 0.05), (0.3, -1.0, 0.6), 0.6, 45)
    shot(f_counts - 20, (0.0, -0.14, 0.05), (0.35, -1.0, 0.58), 0.56, 45)
    src = S["bread_slices"][0]
    for k, (x, v, lab) in enumerate(((-0.065, 0.6, "1st"), (0.065, 0.86, "2nd"))):
        s2 = src.copy()
        s2.data = src.data.copy()
        s2.animation_data_clear()
        s2.parent = None
        s2.name = f"94_loose_slice_{k}"
        c.objects.link(s2)
        for i, sl in enumerate(s2.material_slots):
            mc = sl.material.copy()
            if mc.node_tree.animation_data:
                mc.node_tree.animation_data_clear()
            for n in mc.node_tree.nodes:
                if n.type == "VALUE":
                    n.outputs[0].default_value = v
            s2.data.materials[i] = mc
        s2.location = R + Vector((x, -0.255, 0.0068))
        s2.rotation_euler = (-math.pi / 2, 0, 0)
        s2.scale = (1, 1, 1)
        made_world.append(s2)
        show_window(s2, f_darker - 4 + k * 12, f_counts - 8, F0, dur=8)
        p2, _ = _plaque(kit, c, f"94_plaque_{lab}", lab, 0.075, 0.04, M_navy, M_white, M_or)
        p2.location = R + Vector((x, -0.11, 0.0))
        p2.rotation_euler = (0, 0, math.radians(18))
        for ob in [p2] + list(p2.children):
            show_window(ob, f_darker + 6 + k * 12, f_counts - 8, F0, dur=6, scale=ob is p2)
        made_world.append(p2)

    # 11. it just counts: slow push to hero, 3 2 1
    shot(f_counts - 4, (0.01, 0.0, 0.12), HERO[1], 1.05, 50)
    shot(f_crumbs - 12, (0.01, 0.0, 0.11), HERO[1], 0.85, 50)
    for i, ch in enumerate("321"):
        d = text(f"94_cd_{ch}", ch, 0.05, c, M_digit)
        d.location = (-0.06 + i * 0.06, 0.0, 0.29)
        _face_cam(d, cam)
        made_root.append(d)
        show_window(d, f_counts + i * 12, f_crumbs - 14, F0, dur=5)

    # 12. crumbs on the red-hot wire, smoke (x-ray)
    xray(f_crumbs - 8, True)
    kc(f_crumbs - 10, 0.0)
    kc(f_crumbs - 4, 1.0)
    kh(f_crumbs - 4, 0.0)
    kh(f_crumbs + 4, 1.0)
    shot(f_crumbs - 2, (0.0, -0.06, 0.05), (0.35, -1.0, 0.45), 0.36, 45)
    shot(f_tray - 10, (0.0, -0.06, 0.055), (0.4, -1.0, 0.45), 0.33, 45)
    tray = next((o for o in shell if "tray" in o.name), None)
    import random
    rnd = random.Random(94)
    for i in range(16):
        cr = rbox(kit, f"94_crumb_{i}", (0.0038 * rnd.uniform(0.6, 1.3),) * 3, c, M_crumb, (0, 0, 0), 0.0004)
        cr.parent = tray
        x, y = rnd.uniform(-0.05, 0.05), rnd.uniform(-0.074, -0.068)
        f1 = f_crumbs + rnd.randint(0, 22)
        cr.rotation_euler = (rnd.random() * 3, rnd.random() * 3, 0)
        key(cr, "location", f1, (x, y, 0.048))
        key(cr, "location", f1 + 9, (x, y, 0.0099))
        show_window(cr, f1, f_tray + 40, F0, dur=1)
    for i in range(7):
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1.0)
        me = bpy.data.meshes.new(f"94_smoke_{i}")
        bm.to_mesh(me)
        bm.free()
        for p in me.polygons:
            p.use_smooth = True
        sm = bpy.data.objects.new(f"94_smoke_{i}", me)
        sm.data.materials.append(M_smoke)
        c.objects.link(sm)
        made_root.append(sm)
        x, y = rnd.uniform(-0.045, 0.045), -0.071
        f1 = f_crumbs + 12 + i * 5
        key(sm, "location", f1, (x, y, 0.035))
        key(sm, "location", f1 + 40, (x + 0.01, y - 0.01, 0.20))
        sm.scale = (0.012,) * 3
        show_window(sm, f1, f1 + 40, F0, dur=10, s=(0.012,) * 3)
        key(sm, "scale", f1 + 30, (0.035,) * 3)
        hide(sm, f1 + 41, True)
    kh(f_tray - 14, 1.0)
    kh(f_tray - 2, 0.0)
    kc(f_tray - 12, 1.0)
    kc(f_tray - 6, 0.0)
    xray(f_tray - 4, False)

    # 13. tray out and back in
    shot(f_tray - 2, (0.0, -0.09, 0.03), (0.55, -1.0, 0.45), 0.55, 45)
    shot(f_try - 6, (0.0, -0.08, 0.05), (0.6, -1.0, 0.5), 0.6, 45)
    if tray:
        for f, v in ((F0, 0), (f_tray, 0), (f_tray + 14, 1), (f_tray + 34, 1), (f_tray + 48, 0), (FEND, 0)):
            key(tray, "location", f, -0.10 * v, 1)

    # 14. final run: fresh slices go in, x-ray flash, glow, count, golden pop
    bl = S["bread_lift"]
    key(bl, "scale", f_try - 10, (1, 1, 1))
    key(bl, "location", f_try - 10, 0.120, 2)
    key(bl, "location", f_try + 6, 0.300, 2)
    key(bl, "scale", f_try + 6, (0.001,) * 3)
    tk(f_try + 6, 0.6)
    tk(f_try + 7, 0.05)
    key(bl, "location", f_slices - 4, 0.300, 2)
    key(bl, "scale", f_slices - 4, (0.001,) * 3)
    key(bl, "scale", f_slices + 2, (1, 1, 1))
    key(bl, "location", f_slices + 14, 0.120, 2)
    shot(f_try, (0.02, 0.0, 0.14), HERO[1], 0.9, 50)
    kc(f_slices + 15, 0.0)
    kg(f_slices + 15, 0.0)
    kc(f_cages + 4, 1.0)
    kg(f_cages + 4, 1.0)
    shot(f_cages, (0.04, 0.0, 0.09), (0.85, -1.05, 0.5), 0.6, 50)
    xray(f_cages + 4, True)
    xray(f_holds + 12, False)
    km(f_holds, 0.0)
    km(f_holds + 6, 1.0)
    kh(f_glow, 0.0)
    kh(f_glow + 24, 1.0)
    tk(f_glow, 0.05)
    tk(f_out - 6, 0.6)
    for i in range(3):
        d = text(f"94_fcount_{i}", str(i + 1), 0.03, c, M_digit)
        d.location = (0.10, 0.0, 0.24)
        _face_cam(d, cam)
        made_root.append(d)
        fi = f_glow + 20 + i * 12
        key(d, "location", fi, 0.22, 2)
        key(d, "location", fi + 14, 0.26, 2)
        show_window(d, fi, fi + 14, F0, dur=3)
    km(f_out - 6, 1.0)
    km(f_out - 2, 0.0)
    kh(f_out - 6, 1.0)
    kh(f_out + 8, 0.0)
    kc(f_out, 1.0)
    kg(f_out, 1.0)
    kc(f_out + 6, 0.0)
    kg(f_out + 6, 0.0)
    shot(f_glow, (0.03, 0.0, 0.11), HERO[1], 0.82, 50)
    # ring: the same frame as the hook (90_shot hero framing)
    hd = Vector(HERO[1])
    haz = math.atan2(hd.y, hd.x) - math.radians(4)
    hel = math.radians(30)
    gold_dir = (math.cos(haz) * math.cos(hel), math.sin(haz) * math.cos(hel), math.sin(hel))
    shot(f_out - 4, (0.0, -0.01, 0.20), gold_dir, 0.40, 50)      # = 91_segA at "golden both sides"
    shot(f_out + 30, (0.0, -0.01, 0.20), gold_dir, 0.39, 50)
    shot(f_end, (0.01, 0.0, 0.10), HERO[1], hero_dist * 1.02)
    shot(FEND, (0.01, 0.0, 0.10), HERO[1], hero_dist * 1.35)

    # fade to black
    vs = scene.view_settings
    base_ev = vs.exposure                     # set by 90_shot (-1.0)
    for f, ev in ((F0, base_ev), (FEND - 28, base_ev), (FEND, base_ev - 10.0)):
        vs.exposure = ev
        vs.keyframe_insert("exposure", frame=f)
    vs.exposure = base_ev
    print(f"[report] 94_segD exposure base {base_ev} keyed at {F0} and {FEND - 28}, fade to {base_ev - 10.0} at {FEND}")

    contract(FEND)
    for ob in made_root:
        if ob.parent is None:
            ob.parent = root
    print(f"[report] 94_segD props: glass copies {len(glass)}, chevrons {len(chev)}, root-props {len(made_root)}, world-props {len(made_world)}")
    kit.report(ctx.part)


def _cone(kit, c, mat, r, h, z0):
    o = kit.cyl("cone", r, h, c, mat, seg=24, r2=0.0)
    o.location.z = z0
    bpy.context.view_layer.update()
    return o


def _face_cam(ob, cam):
    con = ob.constraints.new("TRACK_TO")
    con.target = cam
    con.track_axis, con.up_axis = "TRACK_Z", "UP_Y"


def _plaque(kit, c, name, label, w, h, M_navy, M_white, M_or):
    e = bpy.data.objects.new(name, None)
    c.objects.link(e)
    slab = rbox(kit, name + "_slab", (w, 0.012, h), c, M_navy, (0, 0, h / 2), min(0.006, h * 0.15))
    t = text(name + "_text", label, h * 0.34, c, M_white)
    t.rotation_euler = (math.pi / 2, 0, 0)
    t.location = (0, -0.0062, h * 0.62)
    ul = rbox(kit, name + "_line", (w * 0.6, 0.002, 0.0025), c, M_or, (0, -0.0062, h * 0.36), 0)
    for o in (slab, t, ul):
        o.parent = e
    return e, None
