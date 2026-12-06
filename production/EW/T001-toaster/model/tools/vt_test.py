"""Сравнение цветовых режимов на кадрах шота. env VT=AgX|Standard, LOOKN=..., FR=..."""
import bpy, os
S = bpy.context.scene; vs = S.view_settings
vs.view_transform = os.environ.get("VT", "AgX")
lk = os.environ.get("LOOKN")
try: vs.look = lk if lk else "None"
except Exception as e: print("[vt] look", e)
vs.exposure = float(os.environ.get("EXPO", "0"))
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "review", "vt"); os.makedirs(OUT, exist_ok=True)
for f in [int(x) for x in os.environ.get("FR", "300").split(",")]:
    S.frame_set(f); vs.exposure = float(os.environ.get("EXPO", "0")); S.render.filepath = os.path.join(OUT, f"{os.environ.get('TAG','x')}_{f:04d}.png"); bpy.ops.render.render(write_still=True)
print("[vt] done", vs.view_transform, vs.look)
