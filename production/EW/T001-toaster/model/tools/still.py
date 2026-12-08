import bpy, os
S = bpy.context.scene; F = int(os.environ["RF"]); S.frame_set(F)
S.render.filepath = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "review", "nodof", f"f{F}.png")
bpy.ops.render.render(write_still=True)
