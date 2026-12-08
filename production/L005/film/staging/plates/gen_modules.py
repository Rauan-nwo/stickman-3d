# gen_modules.py — тонкие модули локаций staging/<имя>.js и staging/index.js из plates.json (L005; копия L004 + ночной вариант по plates.json night, слои параллакса far/mid/near).
#   python -X utf8 production/L005/film/staging/plates/gen_modules.py
# Руками модули не править — правка разметки в make_plates.py, затем make_plates.py и этот скрипт.
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); ST = os.path.dirname(HERE)
meta = json.load(open(os.path.join(HERE, 'plates.json'), encoding='utf-8'))

EXTRA = {
    'living71': '''
// экран лампового ТВ (quad tv, 4:3 со скруглением): draw(x, w, h) — обращение Никсона 15.08.1971 (ч/б, nixon71)
export const tv = (ctx, v, draw, alpha = 1) => (v && v.rig ? onQuad25(ctx, L, v, 'tv', 203, 167, draw, alpha) : onQuad(ctx, v, L.quad('tv'), 203, 167, draw, alpha));
''',
}
PLANE = '''
// надпись/картинка на плоскости плейта (quads из plates.json): draw(x, w, h) в координатах плоскости w×h (ширина/высота — по сторонам четырёхугольника);
// v — вид {cx, cy, k} или 2,5D-камера (L.move/L.cam25): тогда углы плоскости проецируются по глубине своего слоя
export const plane = (ctx, v, name, draw, alpha = 1) => { const Q = L.quad(name), w = Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), h = Math.hypot(Q[3][0] - Q[0][0], Q[3][1] - Q[0][1]);
  if (v && v.rig) onQuad25(ctx, L, v, name, w, h, draw, alpha); else onQuad(ctx, v, Q, w, h, draw, alpha); };
'''

for n, m in meta.items():
    f = m.get('file', f'bg_{n}.png'); rel = f"./plates/{f}" if not f.startswith('..') else f.replace('../../../../', '../../../')
    notes = ' '.join(m.get('notes', []))
    pts = ', '.join(list(m.get('spots', {})) + [f"{k}(сид.)" for k in m.get('seats', {})])
    nf = m.get('night') or f.replace('.png', '_night.png'); has_n = rel.startswith('./') and os.path.exists(os.path.join(HERE, nf))   # ночной/вечерний вариант того же рисунка: scene(…, { night: true })
    lay = [k for k in ('far', 'mid', 'near') if m.get('layers') and os.path.exists(os.path.join(HERE, f.replace('.png', f'_{k}.png')))]   # слои параллакса (make_layers.py)
    lay_imp = ''.join("import src_" + k + " from './plates/" + f.replace('.png', '_' + k + '.png') + "';\n" for k in lay)
    lay_arg = ('{ ' + ', '.join(f'{k}: src_{k}' for k in lay) + ' }') if lay else ''
    night_imp = f"import srcNight from './plates/{nf}';   // вариант тем же рисунком (gpt/make_variants.py): кадр scene(…, {{ night: true }})" if has_n else ''
    # 2,5D (make_25d.py): plates/25d/<имя>.json + слои; камера L.move(…) / L.cam25(…) -> L.draw рисует слоями в 3D (rig25.js)
    j25 = os.path.join(HERE, '25d', n + '.json'); r25_imp = ''; r25_arg = ''
    if os.path.exists(j25):
        J = json.load(open(j25, encoding='utf-8')); ln = [q['name'] for q in J['layers']]
        r25_imp = f"import R25 from './plates/25d/{n}.json';   // 2,5D: слои с глубиной и движения камеры (plates/make_25d.py)" + chr(10) + ''.join(
            f"import r25_{q}{s} from './plates/25d/{n}_{q}{s}.png';" + chr(10) for q in ln for s in (['', '_t'] + (['_n'] if J.get('night') else [])))
        sets = lambda s: '{ ' + ', '.join(f'{q}: r25_{q}{s}' for q in ln) + ' }'
        r25_arg = f"rig25: {{ meta: R25, tex: {sets('')}, night: {sets('_n') if J.get('night') else 'null'}, trust: {sets('_t')} }}"
    lay_imp += r25_imp
    ex = (['night: srcNight'] if has_n else []) + ([f'layers: {lay_arg}'] if lay else []) + ([r25_arg] if r25_arg else [])
    night_arg = (', { ' + ', '.join(ex) + ' }') if ex else ''
    shown = rel.replace('./', 'staging/', 1) if rel.startswith('./') else 'production/' + rel.replace('../../../', '')
    js = f"""// ГОТОВО: {m['locId']} — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/{n}.js — {m['kind']}. Плейт: {shown}. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// {notes}
// Точки: {pts or '—'}. Кадры: {', '.join(m.get('views', {}))}. Маски: {', '.join(m.get('fg', {})) or '—'}. Плоскости: {', '.join(m.get('quads', {})) or '—'}.
import {{ makeLoc, onQuad, onQuad25, toS }} from './kit.js';
import PL from './plates/plates.json';
import src from '{rel}';
{night_imp}
{lay_imp}export const L = makeLoc(src, PL['{n}']{night_arg}), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
{PLANE if m.get('quads') else ''}{('// 2,5D: движения ' + ', '.join(J['moves']) + ' — L.move(имя, u, {{ amt }}) (staging/README.md «2,5D»)' + chr(10)) if r25_arg else ''}{EXTRA.get(n, '')}"""
    open(os.path.join(ST, f'{n}.js'), 'w', encoding='utf-8').write(js)
    print('js', n)

imp = '\n'.join(f"import * as {n} from './{n}.js';" for n in meta)
ix = f"""// staging/index.js — все локации L005: id локации (для animatic/timing.json loc) -> модуль (L, draw, views, fsAt, plane + помощники локации).
// Сгенерировано plates/gen_modules.py. Новые плейты — staging/plates/bg_*.png (GPT Image); «берём» — по ссылке (L003 конгресс, style-test кабинет ведущего); суд — L002 с правкой эпохи.
{imp}
export const LOC = {{
{chr(10).join(f"  '{m['locId']}': {n}," for n, m in meta.items())}
}};
export const EXTRA_PLATES = {{}};
// L005: ложка → монета → гора слитков (хук/финал) и пролёт над вышками (запас) — новые 3D-сцены движка, делаются на этапе 3D (assets_needed.md)
export const SCENES3D = {{ '3D-spoon': 'production/L005/scenes/spoon', '3D-derricks': 'production/L005/scenes/derricks' }};
"""
open(os.path.join(ST, 'index.js'), 'w', encoding='utf-8').write(ix); print('index.js')
