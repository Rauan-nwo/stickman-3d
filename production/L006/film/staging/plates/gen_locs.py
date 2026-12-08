# -*- coding: utf-8 -*-
"""gen_locs.py — staging/locs.js из plates.json и plates/25d/*.json (руками locs.js не править).
  python -X utf8 production/L006/film/staging/plates/gen_locs.py"""
import json, os
D = os.path.dirname(os.path.abspath(__file__)); PL = json.load(open(os.path.join(D, 'plates.json'), encoding='utf-8'))
imp, body = [], []
for n, p in PL.items():
    imp.append(f"import bg_{n} from './plates/bg_{n}.png';"); extra = []
    if p.get('night'): imp.append(f"import bgn_{n} from './plates/bg_{p['night']}.png';"); extra.append(f"night: bgn_{n}")
    jf = os.path.join(D, '25d', n + '.json')
    if 'r25' in p and os.path.exists(jf):
        R = json.load(open(jf, encoding='utf-8')); imp.append(f"import R_{n} from './plates/25d/{n}.json';"); tex, ngt = [], []
        for l in R['layers']:
            imp.append(f"import r_{n}_{l['name']} from './plates/25d/{n}_{l['name']}.png';"); tex.append(f"{l['name']}: r_{n}_{l['name']}")
            if R.get('night'): imp.append(f"import rn_{n}_{l['name']} from './plates/25d/{n}_{l['name']}_n.png';"); ngt.append(f"{l['name']}: rn_{n}_{l['name']}")
        extra.append(f"rig25: {{ meta: R_{n}, tex: {{ {', '.join(tex)} }}, night: {('{ ' + ', '.join(ngt) + ' }') if ngt else 'null'}, trust: null }}")
    body.append(f"  '{p['id']}': mk('{n}', bg_{n}, {{ {', '.join(extra)} }}),   // {p['title']}")
src = f"""// staging/locs.js — все локации L006: id -> {{ L, draw, views, plane, meta }}. СГЕНЕРИРОВАНО plates/gen_locs.py из plates/plates.json — руками не править
// (разметка — plates/make_plates.py, 2,5D-слои — plates/make_25d.py). Помощники локаций (вывеска, лампа, окна, стекло) — staging/extras.js.
import {{ makeLoc, onQuad, onQuad25 }} from './kit.js';
import PL from './plates/plates.json';
{chr(10).join(imp)}
const mk = (name, src, extra) => {{ const L = makeLoc(src, PL[name], extra);
  const plane = (ctx, v, q, draw, alpha = 1) => {{ const Q = L.quad(q), w = Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), h = Math.hypot(Q[3][0] - Q[0][0], Q[3][1] - Q[0][1]);
    if (v && v.rig) onQuad25(ctx, L, v, q, w, h, draw, alpha); else onQuad(ctx, v, Q, w, h, draw, alpha); }};
  return {{ L, name, meta: PL[name], views: L.views, fsAt: L.fsAt, plane, draw: (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o) }}; }};
export const LOC = {{
{chr(10).join(body)}
}};
export const BY_NAME = Object.fromEntries(Object.values(LOC).map(m => [m.name, m]));
"""
open(os.path.join(D, '..', 'locs.js'), 'w', encoding='utf-8', newline='\n').write(src); print('locs.js:', len(PL), 'локаций')
