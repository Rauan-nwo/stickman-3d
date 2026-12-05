# Router study: rules for builders

The object is a white home Wi-Fi router with six paddle antennas, shown in a 15-second opening shot: close-up on a wooden console, the cover is cut away to reveal a dense circuit board while the right antennas turn into glass x-rays, then the camera pulls back into a living room and Wi-Fi waves pour out. **This is a study copy: the design deliberately matches the reference frames in `refs/` (owner's explicit request).** The bar: put beside the reference frame by frame, a viewer cannot tell which is the professional's. `SCORE.md` decides a pass.

This file is called RULES.md, not CLAUDE.md or AGENTS.md, on purpose.

## Files
- `parts.json`: **the source of truth**. Where a picture or brief disagrees, it wins.
- `shot.json`: timing, camera keys, cut curve.
- `refs/`: reference frames r_<seconds>.png (1080p) and reference.mp4. Use them for design AND finish. They stay on this machine.
- `tex/`: images made by our own scripts (`tools/pcb_tex.py`, `tools/decals.py`): pcb_diff/pcb_rough/pcb_layout.json, router_top/router_front, cpu, bga. You MAY regenerate improved versions by editing ONLY a copy named after your part (e.g. `tools/decals_30.py` writing `tex/30_*.png`).
- CC0 textures (allowed): `C:/dev/projects/youtube-video/production/EW/assets/{wood,knit,floor,linen,plaster}/{diff,nor,rough}.jpg`, HDRI `assets/studio.hdr`.
- `kit.py`, `build.py`: shared, read both docstrings first, never edit.
- `parts/NN_name.py`: one file per section with `build(ctx)`. **Write only your own file.**
- Prior single-file attempt (useful code to borrow, but its quality is NOT the bar): `C:/dev/projects/youtube-video/production/EW/test01/router.py` and `scene.py`.

## Run
```
python tools/bl.py --log logs/<NN>_r1.log -- --parts 12,<NN> --views hero,front_close --out previews/<NN>/r1
python tools/bl.py --log logs/<NN>_ctx.log -- --parts 12,20,30,40,50 --views hero --out previews/<NN>/ctx
```
Always include 12 (the cutter) in --parts: other parts need ctx.shared['cutter']. To see the cut state in preview, add `--pose 4` (seconds) once 90_shot exists; until then the cutter rests at no-cut.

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
12. **Names other parts rely on:** root empty `ROUTER` (kit.root()); `ctx.shared['cutter']` (12_cutter: the cutter object), `ctx.shared['cut_diff'](ob)` and `ctx.shared['cut_keep'](ob)` (add DIFFERENCE / INTERSECT boolean with the cutter, EXACT solver), `ctx.shared['hinges']` (40_antennas: list of 6 world-space-independent root-space hinge centres, for 50_pcb cables). 90_shot drives `cutter.location.x` from curve cut_x (left face x = cut_x, so location.x = cut_x + 0.5).

## Report back (to the lead)
Your file; the [report] lines; counts vs parts.json; preview paths per round and what changed; seconds per preview; deviations and why; what is weakest.
