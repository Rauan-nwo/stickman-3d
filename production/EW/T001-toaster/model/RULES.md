# T001 Toaster: rules for builders

The object is a generic, instantly recognisable 2-slot pop-up toaster (no brand) with ALL its internals modelled and animatable, for a ~4-minute 3D explainer in the Hidden Mechanic style (refs/hm_*.png: bright blue gradient studio, light wood counter, clean glossy toy-like objects, x-ray glass with light-blue rim, orange arrows). Our own design. Mechanism facts: C:/dev/projects/youtube-video/raw/research/2026-12-06-toaster-research.md. Format: C:/dev/projects/youtube-video/wiki/craft/hidden-mechanic-format.md. `SCORE.md` decides a pass.

This file is called RULES.md, not CLAUDE.md or AGENTS.md, on purpose.

## Files
- `parts.json`: **the source of truth**. Where a picture or brief disagrees, it wins.
- `shot.json`: timing, camera keys, cut curve.
- `refs/`: Hidden Mechanic frames for STYLE and finish only (studio, colours, x-ray look); the toaster design is ours. router_90_shot_example.py = working EEVEE shot code from our previous project (borrow freely).
- `tex/`: images made by our own scripts, named after your part (e.g. tools/tex_10.py -> tex/10_*.png).
- CC0 textures (allowed): `C:/dev/projects/youtube-video/production/EW/assets/{wood,knit,floor,linen,plaster}/{diff,nor,rough}.jpg`, HDRI `assets/studio.hdr`.
- `kit.py`, `build.py`: shared, read both docstrings first, never edit.
- `parts/NN_name.py`: one file per section with `build(ctx)`. **Write only your own file.**
- Previous project with working Blender 5.3 code (cutter booleans, glass, EEVEE shot): `C:/dev/projects/youtube-video/production/EW/router/parts/*.py`.

## Run
```
python tools/bl.py --log logs/<NN>_r1.log -- --parts <NN> --views hero,end_cap --out previews/<NN>/r1
python tools/bl.py --log logs/<NN>_ctx.log -- --parts 10,30,60 --views hero,inside --out previews/<NN>/ctx
```
Shot renders use EEVEE (90_shot sets it); previews use the kit's Cycles studio — judge colours in shot mode once 80/90 exist (`--mode shot --frames 1`).

## Rules
1. **Script-built.** Geometry and procedural shaders, plus image textures ONLY from `tex/` (made by our scripts) and the CC0 assets above. No other downloads.
2. **Numbers first.** Sizes, positions, counts from parts.json. End build(ctx) with `ctx.kit.report(ctx.part)`.
3. **Root space** for 12-79, then `kit.adopt(objs)`. 80-99 world space (floor z=0; router root at world (1.6,-1.62,0.765)).
4. **Blender 5.3 API.** bpy.data and bmesh; find nodes by type; animation actions are layered (use kit.key_each_frame, not action.fcurves).
5. **Detail is the job.** The camera gets as close as ~0.25 m from the router: the logo, vent slots, icons, hinges, chips and SMD parts fill the frame. Soft bevels on every edge (the reference plastic has pillowy rounded edges that catch highlights).
6. **Clean, new, product look.** This router is NEW: clean plastic with subtle coat, no wear or grime (overrides the kit's "used" default). Plastic is warm grey-beige, not pure white.
7. **Nothing floats.**
8. **Look at every preview** next to the matching reference frame. Three fix rounds max after the first complete version.
9. **You do not pass your own work.** Report facts.
10. **Cost.** Preview under ~40 s; one GPU queue shared by all builders.
11. **Frame-only.** Motion = function of frame (kit.curve / kit.key_each_frame).
12. **Names other parts rely on:** root `TOASTER`; ctx.shared keys listed in parts.json interfaces.shared. Expose each as a function taking a value 0..1 that sets the pose, so 90_shot can key them per frame.
13. **Clean new product look** like Hidden Mechanic: crisp bevels, saturated clean colours, no grime.

## Report back (to the lead)
Your file; the [report] lines; counts vs parts.json; preview paths per round and what changed; seconds per preview; deviations and why; what is weakest.
