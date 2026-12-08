"""90_shot: EEVEE look-pass shot. World space, toaster root at (0, 0, 0.92).

Render config D: 1920x1080 at 67 %, TAA 16, raytracing on with resolution scale '2'. AgX - Punchy, subtle fog glow.
Camera: parts.json views.hero direction (3/4 front-right, low), lens 50, f/4 on the toaster front.
Light: big soft key from front-left above, soft fill front-right, warm-white rim from behind, a blue sky world for
reflections and bounce (HM: bright, cheerful, soft shadows).
Placeholder: if no object named '10_*' exists, a rounded stainless box 0.28 x 0.17 x 0.17 with two slots
(ob['placeholder'] = True) stands in for framing.
"""
import math
import os

import bmesh
import bpy
from mathutils import Vector

HDR = "C:/dev/projects/youtube-video/production/EW/assets/studio.hdr"


def srgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


def _aim(ob, target):
    ob.rotation_euler = (Vector(target) - ob.location).to_track_quat("-Z", "Y").to_euler()


def _light(c, name, kind, loc, power, colour, size=0.1, target=None, spot=None):
    li = bpy.data.lights.new(name, kind)
    li.energy, li.color = power, colour
    if kind == "AREA":
        li.shape, li.size, li.size_y = "RECTANGLE", size, size * 0.7
    else:
        li.shadow_soft_size = size
    ob = bpy.data.objects.new(name, li)
    ob.location = loc
    c.objects.link(ob)
    if target is not None:
        _aim(ob, target)
    return ob


def placeholder(ctx):
    kit = ctx.kit
    c = ctx.col()
    m = bpy.data.materials.new("90_placeholder_steel")
    m.use_nodes = True
    b = next(x for x in m.node_tree.nodes if x.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*srgb("#d6d9dc"), 1)
    b.inputs["Metallic"].default_value = 1.0
    b.inputs["Roughness"].default_value = 0.22
    body = kit.box("90_placeholder_body", (0.28, 0.17, 0.17), c, m, loc=(0, 0, 0.085 + 0.012))
    feet = kit.box("90_placeholder_base", (0.27, 0.16, 0.012), c, kit.mat("clay") if hasattr(kit, "mat") else None, loc=(0, 0, 0.006))
    for y in (-0.032, 0.032):
        cut = kit.box("90_placeholder_cut", (0.13, 0.036, 0.16), c, None, loc=(0, y, 0.18))
        mod = body.modifiers.new("slot", "BOOLEAN")
        mod.object, mod.operation = cut, "DIFFERENCE"
        try:
            mod.solver = "EXACT"
        except Exception:
            pass
        cut.hide_render = cut.hide_viewport = True
    bv = body.modifiers.new("bevel", "BEVEL")
    bv.width, bv.segments, bv.limit_method = 0.02, 6, "ANGLE"
    for ob in (body, feet):
        ob["placeholder"] = True
        ob["keep_material"] = True
    kit.adopt([body, feet])
    print("[report] 90_shot: no 10_* object, placeholder toaster built")


def _compositor(scene, strength):
    try:
        ng = bpy.data.node_groups.new("90_comp", "CompositorNodeTree")
        ng.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
        rl = ng.nodes.new("CompositorNodeRLayers")
        gl = ng.nodes.new("CompositorNodeGlare")
        out = ng.nodes.new("NodeGroupOutput")
        ok = False
        try:
            gl.glare_type = "FOG_GLOW"
            ok = True
        except Exception:
            for v in ("Fog Glow", "FOG_GLOW"):
                try:
                    gl.inputs["Type"].default_value = v
                    ok = True
                    break
                except Exception:
                    pass
        for k, v in (("Threshold", 1.0), ("Strength", strength), ("Size", 0.6), ("Smoothness", 0.2)):
            if k in gl.inputs:
                try:
                    gl.inputs[k].default_value = v
                except Exception:
                    pass
        ng.links.new(rl.outputs["Image"], gl.inputs["Image"])
        ng.links.new(gl.outputs["Image"], out.inputs[0])
        scene.compositing_node_group = ng
        scene.render.use_compositing = True
        print(f"[report] 90_shot glare: fog glow {'on' if ok else 'type unset'}, strength {strength}")
    except Exception as e:
        print("[report] 90_shot glare: none (", e, ")")


Q = os.environ.get("EW_QUALITY", "high").lower()
HIGH = Q != "d"


def _eevee(scene):
    ok = None
    for name in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
        try:
            scene.render.engine = name
            ok = name
            break
        except TypeError:
            pass
    E = scene.eevee
    for attr, val in (("use_raytracing", True), ("taa_render_samples", 64 if HIGH else 16), ("use_shadows", True),
                      ("shadow_ray_count", 2), ("shadow_step_count", 12 if HIGH else 8), ("use_fast_gi", False),
                      ("ray_tracing_method", "SCREEN")):
        try:
            setattr(E, attr, val)
        except Exception as e:
            print("[report] 90_shot eevee skip", attr, e)
    try:
        ro = E.ray_tracing_options
        ro.resolution_scale, ro.trace_max_roughness, ro.use_denoise = ("1" if HIGH else "2"), 0.5, True
    except Exception as e:
        print("[report] 90_shot eevee rt options", e)
    for m in bpy.data.materials:
        try:
            b = next((x for x in m.node_tree.nodes if x.type == "BSDF_PRINCIPLED"), None) if m.node_tree else None
            if b and b.inputs["Transmission Weight"].default_value > 0.5:
                m.use_raytrace_refraction = True
        except Exception:
            pass
    print(f"[report] 90_shot engine {ok}")


def build(ctx):
    kit, scene = ctx.kit, ctx.scene
    c = ctx.col()
    root = kit.root()
    rw = root.matrix_world.translation.copy()
    if not any(o.name.startswith("10_") for o in bpy.data.objects):
        placeholder(ctx)
    bpy.context.view_layer.update()
    rw = root.matrix_world.translation.copy()

    # ---- world: blue sky gradient for reflections + low HDRI detail ----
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
    tint.inputs["B"].default_value = (*srgb("#bcd6f5"), 1)
    nt.links.new(env.outputs["Color"], tint.inputs["A"])
    nt.links.new(tint.outputs["Result"], bg.inputs["Color"])
    bg.inputs["Strength"].default_value = 0.7
    # camera rays that miss the cyclorama see the backdrop blue, never a dark corner
    lp = nt.nodes.new("ShaderNodeLightPath")
    sky = nt.nodes.new("ShaderNodeBackground")
    sky.inputs["Color"].default_value = (*srgb("#1a6fd8"), 1)
    sky.inputs["Strength"].default_value = 2.4
    ms = nt.nodes.new("ShaderNodeMixShader")
    wout = next(n for n in nt.nodes if n.type == "OUTPUT_WORLD")
    nt.links.new(lp.outputs["Is Camera Ray"], ms.inputs[0])
    nt.links.new(bg.outputs["Background"], ms.inputs[1])
    nt.links.new(sky.outputs["Background"], ms.inputs[2])
    nt.links.new(ms.outputs["Shader"], wout.inputs["Surface"])

    # ---- lights: bright, soft, cheerful ----
    tgt = rw + Vector((0, 0, 0.09))
    _light(c, "90_key", "AREA", rw + Vector((0.95, -0.35, 1.0)), 260.0, srgb("#fff6ea"), 0.7, target=tgt)
    _light(c, "90_fill", "AREA", rw + Vector((-1.1, -1.0, 0.6)), 40.0, srgb("#eaf2ff"), 1.4, target=tgt)
    _light(c, "90_rim", "AREA", rw + Vector((0.4, 1.0, 0.8)), 60.0, srgb("#fff2e0"), 0.8, target=tgt)
    _light(c, "90_top", "AREA", rw + Vector((0.0, 0.1, 1.6)), 20.0, srgb("#ffffff"), 2.5, target=rw)

    # ---- camera: hero, 3/4 front-right low ----
    v = ctx.P["views"]["hero"]
    focus = rw + Vector(v["focus"])
    d = Vector(v["dir"]).normalized()
    cam = bpy.data.cameras.new("90_camera")
    cam.lens = 50
    cam.sensor_width = 36
    cam.clip_start = 0.01
    cam.dof.use_dof = os.environ.get("EW_DOF", "0") == "1"   # 07.12 Рауан: без размытия фона
    cam.dof.aperture_fstop = 5.6 if HIGH else 4.0
    cam_ob = bpy.data.objects.new("90_camera", cam)
    c.objects.link(cam_ob)
    dist = float(os.environ.get("EW_CAM_DIST", 0.95))
    cam_ob.location = focus + d * dist
    _aim(cam_ob, focus + Vector((0, 0, 0.015)))
    cam.dof.focus_distance = (focus + Vector((0.07, -0.085, 0)) - cam_ob.location).length   # toaster front face
    scene.camera = cam_ob

    # ---- look ----
    vs = scene.view_settings
    try:
        vs.view_transform = "AgX"
    except Exception:
        pass
    try:
        vs.look = "AgX - Punchy"
    except Exception as e:
        print("[report] 90_shot look not set:", e)
    vs.exposure = float(os.environ.get("EW_EXPOSURE", -1.0))
    scene.render.use_motion_blur = False
    _compositor(scene, 0.15)
    _eevee(scene)
    scene.render.resolution_x, scene.render.resolution_y = 1920, 1080
    scene.render.resolution_percentage = 100 if HIGH else 67
    if HIGH:
        scene.render.filter_size = 1.2
    print(f"[report] 90_shot quality {'high' if HIGH else 'd'}: {scene.render.resolution_percentage}% TAA {scene.eevee.taa_render_samples}")
    print(f"[report] 90_shot look {vs.view_transform}/{vs.look}; camera at {tuple(round(x, 3) for x in cam_ob.location)} lens 50 f/4")
    kit.report(ctx.part)
