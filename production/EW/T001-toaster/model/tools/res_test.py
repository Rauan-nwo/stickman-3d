import bpy, os, time
S = bpy.context.scene; S.render.resolution_x, S.render.resolution_y, S.render.resolution_percentage = 3840, 2160, 100
F = int(os.environ.get("RF", "2900")); S.frame_set(F); S.render.filepath = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "review", "4k", f"native4k_{F}.png")
t = time.time(); bpy.ops.render.render(write_still=True); print(f"[res] native 4k {time.time()-t:.1f}s")
