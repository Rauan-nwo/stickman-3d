"""Замер скорости EEVEE: одни кадры в разных настройках.
python tools/bl.py --log logs/speed.log --extra tools/speed_test.py -- --mode shot --quality review"""
import bpy, os, time

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(HERE, "renders", "speed_test")
os.makedirs(OUT, exist_ok=True)
S = bpy.context.scene
E = S.eevee
FRAMES = [int(x) for x in os.environ.get("SP_FRAMES","13,85,312").split(",")] if "-" not in os.environ.get("SP_FRAMES","") else list(range(int(os.environ["SP_FRAMES"].split("-")[0]), int(os.environ["SP_FRAMES"].split("-")[1])+1))
CONFIGS = [  # имя, taa, масштаб трассировки, % разрешения
    ("A_taa64", 64, "1", 100),
    ("B_taa24", 24, "1", 100),
    ("C_taa16_rt2", 16, "2", 100),
    ("D_720p_taa16", 16, "2", 67),
]
ONLY = os.environ.get("SP_ONLY")
for name, taa, rts, pct in CONFIGS:
    if ONLY and name[0] not in ONLY: continue
    E.taa_render_samples = taa
    try:
        E.ray_tracing_options.resolution_scale = rts
    except Exception as e:
        print("[speed] rt", e)
    S.render.resolution_percentage = pct
    for f in FRAMES:
        S.frame_set(f)
        S.render.filepath = os.path.join(OUT, f"{name}_{f:04d}.png")
        t = time.time()
        bpy.ops.render.render(write_still=True)
        print(f"[speed] {name} frame {f}: {time.time() - t:.2f}s")
