import bpy, os
p = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "project", "T001-toaster.blend")
bpy.context.scene.frame_set(1); bpy.ops.wm.save_as_mainfile(filepath=p, compress=True); print("[save]", p)
