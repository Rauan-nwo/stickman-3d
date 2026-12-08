"""Кадры для оформления канала: env W,H,CAMDIR,CAMDIST,TGTZ,F,TAG,LENS. Без размытия, своя камера."""
import bpy, os
from mathutils import Vector
S = bpy.context.scene; S.frame_set(int(os.environ.get("F", "1")))
S.render.resolution_x, S.render.resolution_y, S.render.resolution_percentage = int(os.environ["W"]), int(os.environ["H"]), 100
cam = S.camera
for c in list(cam.constraints): cam.constraints.remove(c)
cam.animation_data_clear(); cam.data.animation_data_clear(); cam.data.dof.use_dof = False
cam.data.shift_x = float(os.environ.get("SHIFTX", "0")); cam.data.shift_y = float(os.environ.get("SHIFTY", "0"))
for o in bpy.data.objects:
    if any(o.name.startswith(h) for h in os.environ.get("HIDE", "").split(",") if h): o.animation_data_clear(); o.hide_render = True
cam.data.lens = float(os.environ.get("LENS", "50"))
d = Vector([float(x) for x in os.environ["CAMDIR"].split(",")]).normalized()
tgt = Vector((float(os.environ.get("TGTX", "0")), 0, float(os.environ.get("TGTZ", "1.0"))))
cam.location = tgt + d * float(os.environ.get("CAMDIST", "0.8"))
cam.rotation_euler = (tgt - cam.location).to_track_quat("-Z", "Y").to_euler()
out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "..", "brand"); os.makedirs(out, exist_ok=True)
S.render.filepath = os.path.join(out, os.environ.get("TAG", "x") + ".png"); bpy.ops.render.render(write_still=True); print("[brand] ok")
