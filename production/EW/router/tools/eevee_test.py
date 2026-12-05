"""Сравнение движков на одних кадрах: Cycles (review) против EEVEE, 1920x1080.
Запуск: python tools/bl.py --log logs/eevee.log --extra tools/eevee_test.py -- --mode shot --quality review"""
import bpy, os, time

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FRAMES = [int(x) for x in os.environ.get("EV_FRAMES", "13,85,121,240,312").split(",")]
OUT = os.path.join(HERE, "renders", "engine_test")
os.makedirs(OUT, exist_ok=True)
S = bpy.context.scene
S.render.resolution_x, S.render.resolution_y, S.render.resolution_percentage = 1920, 1080, 100


def shoot(tag):
    for f in FRAMES:
        S.frame_set(f)
        S.render.filepath = os.path.join(OUT, f"{tag}_{f:04d}.png")
        t = time.time()
        bpy.ops.render.render(write_still=True)
        print(f"[engine] {tag} frame {f}: {time.time() - t:.1f}s")


if os.environ.get("EV_SKIP_CYCLES") != "1":
    S.cycles.samples = 96
    shoot("cycles")

# EEVEE (Blender 5.x: идентификатор читаем, не угадываем)
engines = [i.identifier for i in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items]
print("[engine] available:", engines)
for name in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
    try:
        S.render.engine = name
        break
    except TypeError as e:
        print("[engine]", e)
E = S.eevee
for attr, val in (("use_raytracing", True), ("taa_render_samples", 64), ("use_shadows", True),
                  ("shadow_ray_count", 2), ("shadow_step_count", 8), ("use_fast_gi", False),
                  ("ray_tracing_method", "SCREEN"), ("volumetric_tile_size", "8")):
    try:
        setattr(E, attr, val)
    except Exception as e:
        print("[engine] skip", attr, e)
try:
    ro = E.ray_tracing_options
    ro.resolution_scale = "1"
    ro.trace_max_roughness = 0.5
    ro.use_denoise = True
except Exception as e:
    print("[engine] rt options", e)
# прозрачность стекла/сфер в EEVEE: материалы с передачей света — режим blend/raytraced refraction
for m in bpy.data.materials:
    try:
        m.surface_render_method = "DITHERED"
        bsdf = next((n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None) if m.use_nodes else None
        if bsdf and bsdf.inputs["Transmission Weight"].default_value > 0.5:
            m.use_raytrace_refraction = True
    except Exception:
        pass
shoot("eevee")
