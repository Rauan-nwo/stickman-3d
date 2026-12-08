#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""vis_to_extra.py — L005: события и движения картинки без звука (sound/out/VIS_AUDIT.md, vis_audit.mjs) -> sound/manual/extra_vis.mjs.
Звук ставится в кадр скачка картинки (время из таблицы, секунды плана), класс — по словам события плана (ниже), иначе мягкий толчок.
  python -X utf8 sound/tools/vis_to_extra.py      (из production/L005; затем cues.mjs -> do_chapter / merge_snapped)"""
import json, re
from pathlib import Path
HERE = Path(__file__).resolve().parents[1]; L = HERE.parent
SH = json.load(open(L / 'animatic/timing.json', encoding='utf-8'))['shots']; byN = {s['n']: s for s in SH}
MAP = [(r'листок|листки', 'page.turn', -2), (r'вывеска', 'neon.on', -2), (r'чайник', 'cloth.rustle', -6), (r'столбик', 'ticker.jump', -2),
       (r'коробки', 'box.set', -4), (r'кивают|кивает', 'cloth.rustle', -8), (r'слитк|куб', 'metal.clunk', -2), (r'папка', 'paper.handle', 0),
       (r'впечатывается', 'type.run', 0), (r'маркер', 'marker.hl', -2), (r'штамп', 'stamp', -2), (r'окно «', 'tag.pop', -4), (r'линия', 'ticker.jump', -2),
       (r'табло', 'flip.board', -2), (r'прожектор', 'flood.on', -2), (r'разводит|подмигивает|руки', 'cloth.rustle', -6), (r'бумаг|бланк', 'paper.flap', -2)]
rows = re.findall(r'^\| (событие|движение [\d.]+ с) \| (\d+):([\d.]+) \| #(\d+) \|', (HERE / 'out/VIS_AUDIT.md').read_text(encoding='utf-8'), re.M)
out = {}
for kind, m, s_, n in rows:
    s = byN[int(n)]; t = int(m) * 60 + float(s_) - s['start']
    snd, g = next(((c, g) for r, c, g in MAP if re.search(r, s['event'])), ('hit.event', -6))
    same = [x for x in SH if x['ch'] == s['ch'] and x['text'].startswith(s['text'][:30])]
    key = f"{s['ch']}|{s['text'][:30]}" + (f"#{same.index(s) + 1}" if len(same) > 1 else '')
    o = {'t': round(max(0, t), 3), 'snd': snd, 'gain': g, 'what': f"vis_audit: {kind} без звука — {s['event'][:60]}"}
    if kind != 'событие': o.update(align='span', dur=round(min(1.2, float(kind.split()[1])), 2))
    out.setdefault(key, []).append(o)
js = ['// sound/manual/extra_vis.mjs — L005: события картинки без звука по sound/out/VIS_AUDIT.md (собирает tools/vis_to_extra.py; не править руками)',
      'export const EXTRA = [']
for k, v in out.items(): js.append(f'  [{json.dumps(k, ensure_ascii=False)}, {json.dumps(v, ensure_ascii=False)}],')
js.append('];')
(HERE / 'manual/extra_vis.mjs').write_text('\n'.join(js) + '\n', encoding='utf-8')
print(f'добавок {sum(map(len, out.values()))} на {len(out)} планов -> sound/manual/extra_vis.mjs')
