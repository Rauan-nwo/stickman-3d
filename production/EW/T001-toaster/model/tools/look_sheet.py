"""Кадры на утверждение вида. Режим LOOK=hero|inside|xray (env). Запуск через bl.py --extra после --mode shot (без --frames)."""
import bpy, os, math
from mathutils import Vector
S = bpy.context.scene
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "review", "look")
os.makedirs(OUT, exist_ok=True)
mode = os.environ.get("LOOK", "hero"); tag = os.environ.get("TAG", mode)
shell = [o for o in bpy.data.objects if o.get("shell")]
S.frame_set(1)
if mode in ("inside", "xray"):
    # тост внизу, решётки сжаты, спирали горят
    import importlib
    pose = {"carriage": 1.0, "guard_close": 1.0, "heat": 1.0}
    for o in bpy.data.objects:
        pass
    ns = bpy.app.driver_namespace.get("toaster_shared")
    if ns:
        for k, v in pose.items():
            if k in ns: ns[k](v)
    if mode == "inside":
        for o in shell: o.hide_render = True
    else:
        g = bpy.data.materials.new("xray_glass"); g.use_nodes = True; nt = g.node_tree
        for n in list(nt.nodes): nt.nodes.remove(n)
        out = nt.nodes.new("ShaderNodeOutputMaterial"); tr = nt.nodes.new("ShaderNodeBsdfTransparent")
        em = nt.nodes.new("ShaderNodeEmission"); em.inputs["Color"].default_value = (0.55, 0.85, 1.0, 1); em.inputs["Strength"].default_value = 5.0
        lw = nt.nodes.new("ShaderNodeLayerWeight"); lw.inputs["Blend"].default_value = 0.35
        mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = 0.4; mr.inputs["From Max"].default_value = 0.95
        mx = nt.nodes.new("ShaderNodeMixShader")
        nt.links.new(lw.outputs["Facing"], mr.inputs["Value"]); nt.links.new(mr.outputs["Result"], mx.inputs["Fac"])
        nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(em.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs["Surface"])
        try: g.surface_render_method = "BLENDED"
        except Exception: pass
        for o in shell:
            if o.type == "MESH" and o.data:
                o.data.materials.clear(); o.data.materials.append(g)
cam = S.camera
if os.environ.get("CAMDIR"):
    d = Vector([float(x) for x in os.environ["CAMDIR"].split(",")]).normalized()
    tgt = Vector((0, 0, 0.92 + 0.09)); dist = float(os.environ.get("CAMDIST", "0.75"))
    for c in list(cam.constraints): cam.constraints.remove(c)
    cam.animation_data_clear(); cam.location = tgt + d * dist
    cam.rotation_euler = (tgt - cam.location).to_track_quat("-Z", "Y").to_euler()
    cam.data.dof.focus_distance = dist
S.render.filepath = os.path.join(OUT, tag + ".png")
bpy.ops.render.render(write_still=True)
print("[look]", tag, "saved")
