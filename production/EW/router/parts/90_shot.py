"""90_shot: camera, lights, cutter animation, render look. World space. Runs only in --mode shot.

Camera: shot.json keys (router-relative offsets for position and look-at), Catmull-Rom through the keys in time (no
stop at every key), keyed every frame; lens 32, f/4, focus on the look-at. Cutter: location.x = cut_x + 0.5.
Light: warm evening interior - practical lamps from 80_set (floor lamp, pendant, under-cabinet strip, candle), a warm
key on the router from camera-left, a cool dusk fill from the window, low studio.hdr world for reflections.
Look: AgX Medium High Contrast; Fog Glow glare through the 5.x compositor node group if the API allows.
"""
import math
import os

import bpy
from mathutils import Vector

HDR = "C:/dev/projects/youtube-video/production/EW/assets/studio.hdr"


def srgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


def _catmull(keys, t):
    """keys: [(time, Vector)]. Centripetal-free uniform Catmull-Rom in time, clamped at the ends."""
    if t <= keys[0][0]:
        return keys[0][1].copy()
    if t >= keys[-1][0]:
        return keys[-1][1].copy()
    i = max(j for j in range(len(keys) - 1) if keys[j][0] <= t)
    t0, p1 = keys[i]
    t1, p2 = keys[i + 1]
    p0 = keys[i - 1][1] if i > 0 else p1 - (p2 - p1)
    p3 = keys[i + 2][1] if i + 2 < len(keys) else p2 + (p2 - p1)
    tm0 = keys[i - 1][0] if i > 0 else t0 - (t1 - t0)
    tm3 = keys[i + 2][0] if i + 2 < len(keys) else t1 + (t1 - t0)
    h = t1 - t0
    # tangents scaled for non-uniform key spacing (finite differences), zero at both ends of the shot
    m1 = (p2 - p0) / (t1 - tm0) * h if i > 0 else Vector((0, 0, 0))
    m2 = (p3 - p1) / (tm3 - t0) * h if i + 2 < len(keys) else Vector((0, 0, 0))
    u = (t - t0) / h
    h00, h10 = 2 * u ** 3 - 3 * u ** 2 + 1, u ** 3 - 2 * u ** 2 + u
    h01, h11 = -2 * u ** 3 + 3 * u ** 2, u ** 3 - u ** 2
    return p1 * h00 + m1 * h10 + p2 * h01 + m2 * h11


def _aim(ob, target):
    ob.rotation_euler = (Vector(target) - ob.location).to_track_quat("-Z", "Y").to_euler()


def _light(c, name, kind, loc, power, colour, size=0.1, target=None, spot=None):
    li = bpy.data.lights.new(name, kind)
    li.energy, li.color = power, colour
    if kind == "AREA":
        li.size = size
    elif kind in ("POINT", "SPOT"):
        li.shadow_soft_size = size
    if spot:
        li.spot_size, li.spot_blend = spot
    ob = bpy.data.objects.new(name, li)
    ob.location = loc
    c.objects.link(ob)
    if target is not None:
        _aim(ob, target)
    return ob


def _compositor(scene):
    """Fog Glow glare. 5.x: scene.compositing_node_group + a Group Output. Reports what worked."""
    try:
        ng = bpy.data.node_groups.new("90_comp", "CompositorNodeTree")
        ng.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
        rl = ng.nodes.new("CompositorNodeRLayers")
        gl = ng.nodes.new("CompositorNodeGlare")
        out = ng.nodes.new("NodeGroupOutput")
        ok_type = False
        try:
            gl.glare_type = "FOG_GLOW"
            ok_type = True
        except Exception:
            pass
        if not ok_type and "Type" in gl.inputs:
            for v in ("Fog Glow", "FOG_GLOW"):
                try:
                    gl.inputs["Type"].default_value = v
                    ok_type = True
                    break
                except Exception:
                    pass
        for k, v in (("Threshold", float(os.environ.get("GLARE_T", 1.0))), ("Strength", float(os.environ.get("GLARE_S", 0.6))), ("Size", 0.7), ("Smoothness", 0.2)):
            if k in gl.inputs:
                try:
                    gl.inputs[k].default_value = v
                except Exception:
                    pass
        ng.links.new(rl.outputs["Image"], gl.inputs["Image"])
        ng.links.new(gl.outputs["Image"], out.inputs[0])
        scene.compositing_node_group = ng
        gl.name = "glare"
        try:
            scene.render.use_compositing = True
        except Exception:
            pass
        print(f"[report] 90_shot compositor: fog glow {'on' if ok_type else 'glare (type unset)'}; inputs {[i.name for i in gl.inputs]}")
    except Exception as e:
        print("[report] 90_shot compositor: none (", e, ")")


def _eevee(scene):
    """EEVEE as in tools/eevee_test.py (owner approved). Engine id read from the enum, not guessed."""
    ok = None
    for name in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
        try:
            scene.render.engine = name
            ok = name
            break
        except TypeError:
            pass
    E = scene.eevee
    for attr, val in (("use_raytracing", True), ("taa_render_samples", 64), ("use_shadows", True),
                      ("shadow_ray_count", 2), ("shadow_step_count", 8), ("use_fast_gi", False),
                      ("ray_tracing_method", "SCREEN")):
        try:
            setattr(E, attr, val)
        except Exception as e:
            print("[report] 90_shot eevee skip", attr, e)
    try:
        ro = E.ray_tracing_options
        ro.resolution_scale, ro.trace_max_roughness, ro.use_denoise = "1", 0.5, True
    except Exception as e:
        print("[report] 90_shot eevee rt options", e)
    n = 0
    for m in bpy.data.materials:
        try:
            if m.name.startswith("40_glass"):
                continue                      # 40_antennas sets its own BLENDED glass
            m.surface_render_method = "DITHERED"
            b = next((x for x in m.node_tree.nodes if x.type == "BSDF_PRINCIPLED"), None) if m.node_tree else None
            if b and b.inputs["Transmission Weight"].default_value > 0.5:
                m.use_raytrace_refraction = True
                n += 1
        except Exception:
            pass
    print(f"[report] 90_shot engine {ok}; raytraced refraction on {n} materials")


def build(ctx):
    kit, scene = ctx.kit, ctx.scene
    c = ctx.col()
    S = ctx.SHOT
    rw = Vector(S.get("router_world", (1.6, -1.62, 0.765)))
    fps = S.get("fps", 24)
    nf = S.get("frames", 360)
    scene.render.fps = fps
    scene.frame_start, scene.frame_end = 1, nf
    scene.render.resolution_x, scene.render.resolution_y = S.get("width", 1280), S.get("height", 720)
    lamps = ctx.shared.get("lamps", {})

    # ---- world: low HDRI, warm ----
    world = bpy.data.worlds.new("90_world")
    scene.world = world
    try:
        world.use_nodes = True
    except Exception:
        pass
    nt = world.node_tree
    bg = next(n for n in nt.nodes if n.type == "BACKGROUND")
    env = nt.nodes.new("ShaderNodeTexEnvironment")
    env.image = bpy.data.images.load(HDR, check_existing=True)
    tint = nt.nodes.new("ShaderNodeMix")
    tint.data_type, tint.blend_type = "RGBA", "MULTIPLY"
    tint.inputs["Factor"].default_value = 1.0
    tint.inputs["B"].default_value = (*srgb("fff0e0"), 1)
    nt.links.new(env.outputs["Color"], tint.inputs["A"])
    nt.links.new(tint.outputs["Result"], bg.inputs["Color"])
    bg.inputs["Strength"].default_value = 0.04

    # ---- lights ----
    warm, warmer = srgb("ffe6cc"), srgb("ffc890")
    _light(c, "90_key_router", "AREA", rw + Vector((-0.9, -0.7, 0.75)), 30.0, srgb("fff0e0"), 1.2, target=rw + Vector((0, 0, 0.03)))
    _light(c, "90_rim_router", "AREA", rw + Vector((0.6, 0.6, 0.5)), 8.0, warm, 0.4, target=rw)
    _light(c, "90_room_fill", "AREA", (0.5, 0.5, 2.75), 15.0, srgb("fff0dc"), 3.5, target=(0.5, 0.5, 0))
    _light(c, "90_wall_wash", "AREA", (0.0, 1.2, 2.7), 15.0, srgb("fff0dc"), 2.5, target=(0.5, 2.9, 1.0))
    if "floor" in lamps:
        _light(c, "90_floorlamp", "POINT", lamps["floor"], 160.0, warmer, 0.12)
    if "pendant" in lamps:
        _light(c, "90_pendant", "SPOT", lamps["pendant"], 140.0, warmer, 0.05, target=Vector(lamps["pendant"]) - Vector((0, 0, 1)), spot=(math.radians(110), 0.6))
    if "strip" in lamps:
        p = Vector(lamps["strip"])
        _light(c, "90_cabinet_strip", "AREA", p, 45.0, warmer, 0.6, target=p - Vector((0, 0.15, 1)))
    if "candle" in lamps:
        _light(c, "90_candle", "POINT", lamps["candle"], 1.5, srgb("ff9a40"), 0.01)
    if "window" in lamps:
        p = Vector(lamps["window"])
        _light(c, "90_window_dusk", "AREA", p, 80.0, srgb("9fb4e0"), 1.6, target=p + Vector((3, 0, -0.6)))

    # ---- camera ----
    cs = S["camera"]
    cam = bpy.data.cameras.new("90_camera")
    cam.lens = cs.get("lens_mm", 32)
    cam.clip_start = 0.01
    cam.dof.use_dof = True
    cam.dof.aperture_fstop = 11.0
    cam_ob = bpy.data.objects.new("90_camera", cam)
    c.objects.link(cam_ob)
    scene.camera = cam_ob
    pos_keys = [(k[0], rw + Vector(k[1])) for k in cs["keys"]]
    look_keys = [(k[0], rw + Vector(k[2])) for k in cs["keys"]]

    cutter = ctx.shared.get("cutter")

    def setter(f):
        t = kit.time_of(f)
        p, l = _catmull(pos_keys, t), _catmull(look_keys, t)
        cam_ob.location = p
        _aim(cam_ob, l)
        cam.dof.focus_distance = (l - p).length
        if cutter is not None:
            cutter.location.x = kit.curve("cut_x", f) + 0.5
    targets = [(cam_ob, "location"), (cam_ob, "rotation_euler"), (cam, "dof.focus_distance")]
    if cutter is not None:
        targets.append((cutter, "location"))
    kit.key_each_frame(setter, targets, frames=range(1, nf + 1))
    if cutter is None:
        print("[report] 90_shot: no cutter in ctx.shared, cut skipped")
    sc = bpy.data.objects.get("standin_12_cutter")       # the stand-in's cutter box is not a visible part
    if sc is not None:
        sc.hide_render = True

    # ---- look ----
    vs = scene.view_settings
    try:
        vs.view_transform = os.environ.get("EW_VIEW", "AgX")
    except Exception:
        pass
    print("[report] 90_shot view transforms:", [i.identifier for i in vs.bl_rna.properties["view_transform"].enum_items])
    for want in ([os.environ["EW_LOOK"]] if os.environ.get("EW_LOOK") else []) + ["AgX - Punchy", "AgX - Medium High Contrast", "None"]:
        try:
            vs.look = want
            break
        except Exception as e:
            err = e
    else:
        print("[report] 90_shot look not set:", err)
    vs.exposure = -0.1
    scene.render.use_motion_blur = False
    scene.cycles.transparent_max_bounces = 64
    scene.cycles.max_bounces = 8
    _compositor(scene)
    _eevee(scene)
    ng = scene.compositing_node_group
    gl = ng.nodes.get("glare") if ng else None
    if gl is not None and "Strength" in gl.inputs:
        idx = list(gl.inputs).index(gl.inputs["Strength"])
        base = float(os.environ.get("GLARE_S", 0.25))      # close-ups: icons/LEDs barely bloom

        def gset(f):
            u = min(1.0, max(0.0, (kit.time_of(f) - 8.8) / 0.8))
            s = u * u * (3 - 2 * u)
            gl.inputs["Strength"].default_value = base + (1.0 - base) * s
            gl.inputs["Threshold"].default_value = 1.0 - 0.6 * s      # rings: lower threshold, wider halo
            gl.inputs["Size"].default_value = 0.7 + 0.25 * s
        try:
            kit.key_each_frame(gset, [(ng, f'nodes["glare"].inputs[{idx}].default_value'),
                                         (ng, f'nodes["glare"].inputs[{list(gl.inputs).index(gl.inputs["Threshold"])}].default_value'),
                                         (ng, f'nodes["glare"].inputs[{list(gl.inputs).index(gl.inputs["Size"])}].default_value')], frames=range(1, nf + 1))
            print("[report] 90_shot glare strength keyed per frame", base, "-> 1.0 from 8.8 s")
        except Exception as e:
            print("[report] 90_shot glare keying failed", e)
    scene.render.resolution_x, scene.render.resolution_y = 1920, 1080
    print(f"[report] 90_shot look {vs.view_transform}/{vs.look}; camera keys {len(pos_keys)}; frames {nf}")
    scene.frame_set(1)
    kit.report(ctx.part)
