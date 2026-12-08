"""91_segA: shot segment A, 0:00-0:35 (hook, frame, fire). World space; toaster root at (0, 0, 0.92).

Range: frame 1 .. frame(at("so you try electricity")) - 1. State contract keyed at both ends (shell visible,
carriage 0, guards 0, heat 0, magnet 0, bimetal hidden, bread popped toast 0.6, props hidden).
Beats: pale pop -> push again -> charcoal pop + smoke -> fresh slices -> one lever -> golden pop (slow) -> orbit round a
slice -> look down the slot -> pull back, hero -> toaster flies up and melts, one slice stays (own copy, own burn
material) -> burner lights -> slice on a fork over the flame -> one corner burns -> flame out -> toaster reassembles.
Props (all 91_*): slice copy + fork, burner + flame + light, smoke puffs. Camera '90_camera' keyed every frame in range.
"""
import math
import os
import sys

import bmesh
import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tools"))
from anchor import at, frame  # noqa: E402

R = Vector((0.0, 0.0, 0.92))
TOP = 0.92


def F(phrase, n=1, end=False):
    s, e = at(phrase, n)
    return frame(e if end else s)


def ss(u):
    u = max(0.0, min(1.0, u))
    return u * u * (3 - 2 * u)


def srgb(h, a=1.0):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c) + (a,)


def principled(name, hexc, rough=0.5, metal=0.0, emit=None, es=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = srgb(hexc)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = srgb(emit)
        b.inputs["Emission Strength"].default_value = es
    return m, b


def key_hide(ob, frame_, hidden):
    ob.hide_render = hidden
    ob.keyframe_insert("hide_render", frame=frame_)


def build(ctx):
    kit, scene, S = ctx.kit, ctx.scene, ctx.shared
    c = ctx.col()
    root = kit.root()
    if scene.frame_end < 5670:
        scene.frame_end = 5670
    A0 = 1
    A1 = F("so you try electricity") - 1

    # ---------------- anchors ----------------
    f_pale = F("pale")
    f_push = F("you push it down again")
    f_char = F("charcoal")
    f_this = F("this one doesn't do that")
    f_press = F("press one lever")
    f_these = F("these")
    f_gold = F("golden both sides")
    f_edge_end = F("edge to edge", end=True)
    f_watch = F("as if it was watching the bread")
    f_nowin = F("no window")
    f_noeyes_end = F("no eyes", end=True)
    f_how = F("so how does it know")
    f_inv = F("you're going to invent it")
    f_fire = F("and a fire")
    f_hold = F("hold the bread over the flame")
    f_burn = F("one corner burns")
    f_white_end = F("the middle stays white", end=True)
    f_even = F("even and the same every single time")

    carriage, key_car = S["key_carriage"], S["key_carriage"]
    toast, toast_key = S["toast"], S["toast_key"]
    key_heat, key_guard = S["key_heat"], S["key_guard_close"]
    key_mag, key_bend = S["key_magnet"], S["key_bimetal_bend"]
    lift = S["bread_lift"]
    slices = S["bread_slices"]

    def tkey(f, v):
        toast(v)
        toast_key(f)

    def contract(f):
        key_car(f, 0.0)
        key_guard(f, 0.0)
        key_heat(f, 0.0)
        key_mag(f, 0.0)
        key_bend(f, 0.0)
        tkey(f, 0.6)
        bp = S.get("bimetal")
        if bp is not None:
            for ob in [bp] + list(bp.children_recursive):
                key_hide(ob, f, True)

    # ---------------- own slice copy with a corner-burn material (made before any toast keys) ----------------
    src = slices[0]
    burn_nodes = []
    copy_mats = []
    for m in src.data.materials:
        mc = m.copy()
        mc.name = "91_" + m.name
        if mc.node_tree.animation_data:
            mc.node_tree.animation_data_clear()
        nt = mc.node_tree
        for n in nt.nodes:
            if n.type == "VALUE":
                n.outputs[0].default_value = 0.08
        b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
        tc = nt.nodes.new("ShaderNodeTexCoord")
        sep = nt.nodes.new("ShaderNodeSeparateXYZ")
        nt.links.new(tc.outputs["Object"], sep.inputs[0])
        # distance from the bottom +x corner in the slice plane (x, z)
        dx = nt.nodes.new("ShaderNodeMath"); dx.operation = "SUBTRACT"; dx.inputs[1].default_value = 0.055
        nt.links.new(sep.outputs["X"], dx.inputs[0])
        cv = nt.nodes.new("ShaderNodeCombineXYZ")
        nt.links.new(dx.outputs[0], cv.inputs["X"]); nt.links.new(sep.outputs["Z"], cv.inputs["Z"])
        ln = nt.nodes.new("ShaderNodeVectorMath"); ln.operation = "LENGTH"
        nt.links.new(cv.outputs[0], ln.inputs[0])
        rad = nt.nodes.new("ShaderNodeValue"); rad.name = "91_burn"; rad.outputs[0].default_value = 0.0
        burn_nodes.append((mc, rad))
        sub = nt.nodes.new("ShaderNodeMath"); sub.operation = "SUBTRACT"
        nt.links.new(rad.outputs[0], sub.inputs[0]); nt.links.new(ln.outputs["Value"], sub.inputs[1])
        mul = nt.nodes.new("ShaderNodeMath"); mul.operation = "MULTIPLY"; mul.use_clamp = True
        mul.inputs[1].default_value = 1.0 / 0.018
        nt.links.new(sub.outputs[0], mul.inputs[0])
        old = b.inputs["Base Color"].links[0].from_socket if b.inputs["Base Color"].is_linked else None
        mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"
        if old is not None:
            nt.links.new(old, mix.inputs["A"])
        else:
            mix.inputs["A"].default_value = b.inputs["Base Color"].default_value
        mix.inputs["B"].default_value = srgb("#1c120b")
        nt.links.new(mul.outputs[0], mix.inputs["Factor"])
        nt.links.new(mix.outputs["Result"], b.inputs["Base Color"])
        copy_mats.append(mc)
    me = src.data.copy()
    me.name = "91_slice"
    for i, mc in enumerate(copy_mats):
        me.materials[i] = mc
    sl = bpy.data.objects.new("91_slice", me)
    c.objects.link(sl)
    sl["keep_material"] = True
    sl.rotation_mode = "XYZ"
    SL_UP = Vector((0.0, -0.032, TOP + 0.120))          # world pose of slice_0 when popped up
    SL_FLAT = Vector((-0.12, -0.03, TOP + 0.0065))
    SL_HOLD = Vector((-0.095, -0.02, TOP + 0.098))

    # fork, parented to the slice: tines enter its left edge at mid height, handle along -x
    steel, _ = principled("91_fork_steel", "#c9ccd0", 0.18, 1.0)
    wood, _ = principled("91_fork_wood", "#7a4a26", 0.55)
    parts = []
    for dy in (-0.004, 0.0, 0.004):
        t = kit.cyl("91_tine", 0.0011, 0.052, c, steel, seg=10, axis="X")
        t.location = (-0.095, 0.0, 0.06 + dy * 2.2)
        parts.append(t)
    bar = kit.cyl("91_fork_bar", 0.0016, 0.30, c, steel, seg=12, axis="X")
    bar.location = (-0.395, 0, 0.06)
    hnd = kit.cyl("91_fork_handle", 0.0075, 0.12, c, wood, seg=20, axis="X")
    hnd.location = (-0.515, 0, 0.06)
    yoke = kit.box("91_fork_yoke", (0.004, 0.003, 0.020), c, steel, (-0.095, 0, 0.06))
    fork = kit.join(parts + [bar, hnd, yoke], "91_fork")
    fork.parent = sl
    fork["keep_material"] = True

    # ---------------- burner + flame ----------------
    BX, BY = -0.05, -0.02
    dark, _ = principled("91_burner_metal", "#2b2e33", 0.35, 1.0)
    brass, _ = principled("91_burner_ring", "#b48a3c", 0.3, 1.0)
    burner = kit.lathe("91_burner", [(0.0, 0.0), (0.0, 0.038), (0.022, 0.036), (0.030, 0.022), (0.031, 0.0)], c, dark, seg=48)
    burner.location = (BX, BY, TOP)
    ringo = kit.lathe("91_burner_cap", [(0.0, 0.0), (0.0, 0.016), (0.006, 0.015), (0.007, 0.0)], c, brass, seg=32)
    ringo.location = (BX, BY, TOP + 0.031)
    burner = kit.join([burner, ringo], "91_burner")
    burner["keep_material"] = True
    flame_root = bpy.data.objects.new("91_flame_root", None)
    c.objects.link(flame_root)
    flame_root.location = (BX, BY, TOP + 0.038)
    fo, fob = principled("91_flame_outer", "#ff6a00", 0.5, 0.0, "#ff4a00", 0.9)
    fi, fib = principled("91_flame_inner", "#ffc400", 0.5, 0.0, "#ffb000", 1.6)
    for m, b in ((fo, fob), (fi, fib)):
        b.inputs["Alpha"].default_value = 0.9
        try:
            m.surface_render_method = "BLENDED"
        except Exception:
            pass
    def tear(name, h, r, mat):
        prof = [(0.0, 0.0), (0.0, r * 0.7), (h * 0.18, r), (h * 0.45, r * 0.8), (h * 0.75, r * 0.38), (h, 0.0)]
        ob = kit.lathe(name, prof, c, mat, seg=32)
        ob.parent = flame_root
        ob["keep_material"] = True
        return ob
    flames = [tear("91_flame_a", 0.075, 0.018, fo), tear("91_flame_b", 0.05, 0.010, fi)]
    for k, (dx, dy) in enumerate(((0.012, 0.006), (-0.011, -0.004))):
        f2 = tear(f"91_flame_s{k}", 0.05, 0.011, fo)
        f2.location = (dx, dy, 0.0)
        flames.append(f2)
    li = bpy.data.lights.new("91_fire_light", "POINT")
    li.color = srgb("#ff8a30")[:3]
    li.shadow_soft_size = 0.02
    lio = bpy.data.objects.new("91_fire_light", li)
    c.objects.link(lio)
    lio.parent = flame_root
    lio.location = (0, 0, 0.03)

    # ---------------- smoke puffs ----------------
    sm = bpy.data.materials.new("91_smoke")
    sm.use_nodes = True
    nt = sm.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = srgb("#8d9096")
    b.inputs["Roughness"].default_value = 1.0
    b.inputs["Emission Color"].default_value = srgb("#c9ccd2")
    b.inputs["Emission Strength"].default_value = 0.25
    oi = nt.nodes.new("ShaderNodeObjectInfo")
    nt.links.new(oi.outputs["Alpha"], b.inputs["Alpha"])
    try:
        sm.surface_render_method = "BLENDED"
    except Exception:
        pass

    def puff(name):
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=5, radius=1.0)
        mm = bpy.data.meshes.new(name)
        bm.to_mesh(mm)
        bm.free()
        for p in mm.polygons:
            p.use_smooth = True
        mm.materials.append(sm)
        ob = bpy.data.objects.new(name, mm)
        c.objects.link(ob)
        ob["keep_material"] = True
        return ob

    def rnd(i, k):
        return (math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1.0

    puffs = []   # (ob, start, life, origin, drift, size)
    for i in range(14):
        y = -0.032 if i % 2 == 0 else 0.032
        o = Vector((-0.04 + 0.08 * rnd(i, 1), y, TOP + 0.19))
        puffs.append((puff(f"91_smoke_{i}"), f_char + 2 + i * 4, 44, o,
                      Vector((0.03 * (rnd(i, 2) - 0.5), 0.02 * (rnd(i, 3) - 0.3), 0.20)), 0.016 + 0.012 * rnd(i, 4)))
    f_out = f_even + 8
    for i in range(6):
        o = Vector((BX + 0.01 * (rnd(i, 5) - 0.5), BY, TOP + 0.06))
        puffs.append((puff(f"91_smoke_out_{i}"), f_out + 6 + i * 5, 40, o,
                      Vector((0.02 * (rnd(i, 6) - 0.5), 0.01, 0.16)), 0.010 + 0.008 * rnd(i, 7)))

    props = [sl, fork, burner, lio] + flames + [p[0] for p in puffs]

    # ================= keys =================
    contract(A0)

    # pale: lever already going down at the open, fresh bread swapped while inside
    key_car(A0 + 11, 1.0)
    tkey(A0 + 11, 0.6); tkey(A0 + 12, 0.15)
    key_heat(A0 + 13, 0.9); key_heat(f_pale - 1, 0.9)
    key_car(f_pale - 1, 1.0); key_car(f_pale + 4, 0.0)
    key_heat(f_pale + 6, 0.0)
    # push down again -> charcoal
    key_car(f_push, 0.0); key_car(f_push + 10, 1.0)
    tkey(f_push + 11, 0.15); tkey(f_push + 12, 1.0)
    key_heat(f_push + 10, 0.0); key_heat(f_push + 18, 1.0); key_heat(f_char - 1, 1.0)
    key_car(f_char - 1, 1.0); key_car(f_char + 4, 0.0)
    key_heat(f_char + 8, 0.0)
    # this one doesn't do that: slices shrink away, fresh ones grow back
    lift.delta_scale = (1, 1, 1); lift.keyframe_insert("delta_scale", frame=f_this)
    lift.delta_scale = (0.001, 0.001, 0.001); lift.keyframe_insert("delta_scale", frame=f_this + 7)
    tkey(f_this + 7, 1.0); tkey(f_this + 8, 0.0)
    lift.keyframe_insert("delta_scale", frame=f_this + 8)
    lift.delta_scale = (1, 1, 1); lift.keyframe_insert("delta_scale", frame=f_this + 18)
    # press one lever -> golden, slower pop
    key_car(f_press, 0.0); key_car(f_press + 10, 1.0)
    tkey(f_press + 11, 0.0); tkey(f_press + 12, 0.6)
    key_heat(f_press + 10, 0.0); key_heat(f_press + 16, 1.0); key_heat(f_these - 1, 1.0)
    key_car(f_these - 1, 1.0); key_car(f_these + 12, 0.0)
    key_heat(f_these + 10, 0.0)

    # toaster flies up and melts; slice_0 handed over to the copy
    kids = [o for o in root.children if o is not lift]
    kids += [s for s in slices if s is not slices[0]]
    gone0, back0 = f_inv + 2, f_even + 20
    for i, ob in enumerate(sorted(kids, key=lambda o: o.name)):
        s0 = gone0 + int(26 * rnd(i, 9))
        b0 = back0 + int(16 * rnd(i, 10))
        for f, dz, sc in ((s0, 0.0, 1.0), (s0 + 26, 0.32 + 0.1 * rnd(i, 11), 0.001),
                          (b0, 0.30, 0.001), (b0 + 20, 0.0, 1.0)):
            ob.delta_location = (0, 0, dz)
            ob.delta_scale = (sc, sc, sc)
            ob.keyframe_insert("delta_location", index=2, frame=f)
            ob.keyframe_insert("delta_scale", frame=f)
    s0b = slices[0]
    key_hide(s0b, A0, False); key_hide(s0b, gone0, True); key_hide(s0b, back0 + 18, False)
    s0b.delta_scale = (1, 1, 1); s0b.keyframe_insert("delta_scale", frame=back0 + 18)
    s0b.delta_scale = (0.001,) * 3; s0b.keyframe_insert("delta_scale", frame=back0 + 17)
    s0b.delta_scale = (1, 1, 1); s0b.keyframe_insert("delta_scale", frame=back0 + 34)
    s0b.keyframe_insert("delta_scale", frame=A0)
    s0b.delta_scale = (1, 1, 1)

    # slice copy: takes over, settles flat on the counter, then up on the fork over the flame
    for ob in props:
        key_hide(ob, A0, True)
    key_hide(sl, gone0, False); key_hide(sl, back0 + 18, True)
    rot_up = (0.0, 0.0, math.radians(-0.5))
    rot_flat = (math.radians(-90), 0.0, math.radians(8))
    rot_hold = (0.0, 0.0, math.radians(-4))
    for f, loc, rot in ((gone0, SL_UP, rot_up), (gone0 + 8, SL_UP + Vector((0, 0, 0.02)), rot_up),
                        (f_fire - 18, SL_FLAT, rot_flat), (f_hold, SL_FLAT, rot_flat),
                        (f_hold + 26, SL_HOLD, rot_hold), (f_even + 8, SL_HOLD + Vector((0, 0, 0.004)), rot_hold),
                        (back0 + 4, SL_HOLD + Vector((0, 0.0, 0.12)), rot_hold)):
        sl.location, sl.rotation_euler = loc, rot
        sl.keyframe_insert("location", frame=f)
        sl.keyframe_insert("rotation_euler", frame=f)
    sl.scale = (1, 1, 1); sl.keyframe_insert("scale", frame=back0 + 4)
    sl.scale = (0.001,) * 3; sl.keyframe_insert("scale", frame=back0 + 17)
    sl.scale = (1, 1, 1)
    # fork appears on the slice
    key_hide(fork, f_hold + 10, False); key_hide(fork, back0 + 18, True)
    fork.scale = (0.001,) * 3; fork.keyframe_insert("scale", frame=f_hold + 10)
    fork.scale = (1, 1, 1); fork.keyframe_insert("scale", frame=f_hold + 22)
    # burn the corner
    for f, v in ((f_burn, 0.0), (f_white_end, 0.042), (f_even, 0.048)):
        for mc, node in burn_nodes:
            node.outputs[0].default_value = v
            mc.node_tree.keyframe_insert(f'nodes["{node.name}"].outputs[0].default_value', frame=f)

    # burner + flame
    key_hide(burner, f_fire - 10, False); key_hide(burner, back0 + 12, True)
    for f, sc in ((f_fire - 10, 0.001), (f_fire, 1.0), (back0 - 2, 1.0), (back0 + 11, 0.001)):
        burner.scale = (sc,) * 3
        burner.keyframe_insert("scale", frame=f)
    for ob in flames + [lio]:
        key_hide(ob, f_fire, False); key_hide(ob, f_out + 10, True)
    for f in range(f_fire, f_out + 11):
        u = ss((f - f_fire) / 8.0) * (1.0 - ss((f - f_out) / 10.0))
        fl = 1.0 + 0.10 * math.sin(f * 1.7) + 0.06 * math.sin(f * 4.3 + 1.0)
        flame_root.scale = (max(u, 0.001) * (1.0 + 0.04 * math.sin(f * 2.9)), max(u, 0.001), max(u * fl, 0.001))
        flame_root.rotation_euler = (0.06 * math.sin(f * 0.9), 0.08 * math.sin(f * 1.3 + 2), 0)
        flame_root.keyframe_insert("scale", frame=f)
        flame_root.keyframe_insert("rotation_euler", frame=f)
        li.energy = 6.0 * u * fl
        li.keyframe_insert("energy", frame=f)

    # smoke puffs
    for ob, st, life, o, drift, size in puffs:
        key_hide(ob, st, False); key_hide(ob, st + life, True)
        for f in range(st, st + life + 1, 2):
            u = (f - st) / life
            ob.location = o + drift * u + Vector((0.006 * math.sin(f * 0.4 + st), 0, 0))
            s = size * (0.5 + 2.2 * math.sqrt(u))
            ob.scale = (s, s, s * 0.9)
            ob.color = (1, 1, 1, 0.24 * ss(u / 0.25) * (1 - ss(u)))
            ob.keyframe_insert("location", frame=f)
            ob.keyframe_insert("scale", frame=f)
            ob.keyframe_insert("color", frame=f)

    # ---------------- camera: waypoints (frame, target, azimuth deg, elevation deg, dist, lens) ----------------
    cam = scene.camera
    HERO_T = Vector((0.01, 0.0, TOP + 0.10))
    hd = Vector((0.9, -1.2, 0.55))
    HAZ = math.degrees(math.atan2(hd.y, hd.x))
    HEL = math.degrees(math.atan2(hd.z, Vector((hd.x, hd.y)).length))
    T_TOP = Vector((0.0, 0.0, TOP + 0.14))
    T_TST = Vector((0.0, -0.01, TOP + 0.20))
    T_SL = Vector((0.0, -0.032, TOP + 0.20))
    T_SLOT = Vector((0.03, 0.0, TOP + 0.17))
    T_GONE = Vector((-0.06, -0.02, TOP + 0.10))
    T_FIRE = Vector((-0.08, -0.02, TOP + 0.08))
    T_HOLD = Vector((-0.08, -0.02, TOP + 0.11))
    W = [
        (A0, T_TOP, HAZ + 6, 24, 0.62, 45),
        (f_pale - 2, T_TOP, HAZ + 3, 24, 0.58, 45),
        (f_char - 1, T_TOP + Vector((0, 0, 0.01)), HAZ, 23, 0.56, 45),
        (f_char + 9, T_TOP + Vector((0, 0, 0.02)), HAZ - 2, 22, 0.74, 45),
        (f_this, T_TOP + Vector((0, 0, 0.02)), HAZ - 3, 22, 0.74, 45),
        (f_these - 1, T_TOP + Vector((0, 0, 0.02)), HAZ - 6, 24, 0.58, 48),
        (f_gold - 2, T_TST, HAZ - 4, 30, 0.40, 50),
        (f_edge_end + 30, T_SL, HAZ + 95, 52, 0.36, 50),
        (f_watch - 4, T_SL, HAZ + 102, 54, 0.36, 50),
        (f_watch + 30, T_SLOT, HAZ + 150, 70, 0.30, 45),
        (f_nowin - 2, T_SLOT, HAZ + 158, 72, 0.29, 45),
        (f_noeyes_end + 10, HERO_T, HAZ + 360, HEL + 2, 0.95, 50),
        (f_inv, HERO_T, HAZ + 362, HEL + 1, 0.92, 50),
        (f_inv + 50, T_GONE + Vector((0, 0, 0.06)), HAZ + 360, HEL + 6, 0.90, 50),
        (f_fire, T_FIRE, HAZ + 364, 18, 0.62, 50),
        (f_hold + 26, T_HOLD, HAZ + 368, 14, 0.60, 50),
        (f_even, T_HOLD, HAZ + 370, 14, 0.54, 50),
        (back0 + 30, HERO_T, HAZ + 360, HEL, 0.95, 50),
        (A1, HERO_T, HAZ + 360, HEL, 0.95, 50),
    ]

    def cam_at(f):
        for (fa, ta, aa, ea, da, la), (fb, tb, ab, eb, db, lb) in zip(W, W[1:]):
            if f <= fb:
                u = ss((f - fa) / max(fb - fa, 1))
                break
        else:
            fa, ta, aa, ea, da, la = W[-1]
            fb, tb, ab, eb, db, lb = W[-1]
            u = 0.0
        t = ta.lerp(tb, u)
        az = math.radians(aa + (ab - aa) * u)
        el = math.radians(ea + (eb - ea) * u)
        d = da + (db - da) * u
        drift = 1.0 if A0 + 2 < f < A1 - 30 else 0.0
        az += drift * math.radians(0.6 * math.sin(f / 37.0))
        el += drift * math.radians(0.4 * math.sin(f / 53.0 + 1.0))
        loc = t + Vector((math.cos(az) * math.cos(el), math.sin(az) * math.cos(el), math.sin(el))) * d
        return loc, t, la + (lb - la) * u

    # make sure the hero end matches 90_shot's own camera placement at the segment end
    cam.rotation_mode = "XYZ"
    for f in range(A0, A1 + 1):
        loc, t, lens = cam_at(f)
        cam.location = loc
        cam.rotation_euler = (t - loc).to_track_quat("-Z", "Y").to_euler()
        cam.data.lens = lens
        cam.data.dof.focus_distance = (t - loc).length
        cam.keyframe_insert("location", frame=f)
        cam.keyframe_insert("rotation_euler", frame=f)
        cam.data.keyframe_insert("lens", frame=f)
        cam.data.dof.keyframe_insert("focus_distance", frame=f)

    # ---------------- end contract ----------------
    contract(A1)
    for ob in props:
        key_hide(ob, A1, True)
    for ob in kids:
        ob.delta_location = (0, 0, 0); ob.delta_scale = (1, 1, 1)
        ob.keyframe_insert("delta_location", index=2, frame=A1)
        ob.keyframe_insert("delta_scale", frame=A1)
    lift.delta_scale = (1, 1, 1); lift.keyframe_insert("delta_scale", frame=A1)
    key_hide(s0b, A1, False)
    s0b.keyframe_insert("delta_scale", frame=A1)
    scene.frame_set(A0)
    print(f"[report] 91_segA: frames {A0}-{A1}; anchors pale {f_pale} push {f_push} charcoal {f_char} this {f_this} "
          f"press {f_press} these {f_these} golden {f_gold} watch {f_watch} no-window {f_nowin} how {f_how} invent {f_inv} "
          f"fire {f_fire} hold {f_hold} burn {f_burn} even {f_even}; props {len(props)}; toaster kids {len(kids)}")
    kit.report(ctx.part)
