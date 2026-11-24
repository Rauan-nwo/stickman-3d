# gen_modules.py — тонкие модули локаций staging/<имя>.js и staging/index.js из plates.json (L004; копия L003 с общим помощником plane()).
#   python -X utf8 production/L004/film/staging/plates/gen_modules.py
# Руками модули не править — правка разметки в make_plates.py, затем make_plates.py и этот скрипт.
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); ST = os.path.dirname(HERE)
meta = json.load(open(os.path.join(HERE, 'plates.json'), encoding='utf-8'))

EXTRA = {
    'kitchen': '''
// экран ТВ на стене (quad tv): draw(x, w, h) — содержимое выпуска 16:9
export const tv = (ctx, v, draw, alpha = 1) => onQuad(ctx, v, L.quad('tv'), 352, 192, draw, alpha);
''',
}
PLANE = '''
// надпись/картинка на плоскости плейта (quads из plates.json): draw(x, w, h) в координатах плоскости w×h (ширина/высота — по сторонам четырёхугольника)
export const plane = (ctx, v, name, draw, alpha = 1) => { const Q = L.quad(name); onQuad(ctx, v, Q, Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), Math.hypot(Q[3][0] - Q[0][0], Q[3][1] - Q[0][1]), draw, alpha); };
'''

for n, m in meta.items():
    f = m.get('file', f'bg_{n}.png'); rel = f"./plates/{f}" if not f.startswith('..') else f.replace('../../../../', '../../../')
    notes = ' '.join(m.get('notes', []))
    pts = ', '.join(list(m.get('spots', {})) + [f"{k}(сид.)" for k in m.get('seats', {})])
    nf = f.replace('.png', '_night.png'); has_n = rel.startswith('./') and os.path.exists(os.path.join(HERE, nf))   # ночной вариант (make_night.py): scene(…, { night: true })
    night_imp = f"import srcNight from './plates/{nf}';   // ночной вариант (plates/make_night.py): кадр scene(…, {{ night: true }})" if has_n else ''
    night_arg = ', { night: srcNight }' if has_n else ''
    shown = rel.replace('./', 'staging/', 1) if rel.startswith('./') else 'production/' + rel.replace('../../../', '')
    js = f"""// ГОТОВО: {m['locId']} — плейт, точки, масштаб, маски, базовые кадры (лист staging/locations_marks.jpg).
// staging/{n}.js — {m['kind']}. Плейт: {shown}. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py и перегенерировать.
// {notes}
// Точки: {pts or '—'}. Кадры: {', '.join(m.get('views', {}))}. Маски: {', '.join(m.get('fg', {})) or '—'}. Плоскости: {', '.join(m.get('quads', {})) or '—'}.
import {{ makeLoc, onQuad, toS }} from './kit.js';
import PL from './plates/plates.json';
import src from '{rel}';
{night_imp}
export const L = makeLoc(src, PL['{n}']{night_arg}), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
{PLANE if m.get('quads') else ''}{EXTRA.get(n, '')}"""
    open(os.path.join(ST, f'{n}.js'), 'w', encoding='utf-8').write(js)
    print('js', n)

imp = '\n'.join(f"import * as {n} from './{n}.js';" for n in meta)
ix = f"""// staging/index.js — все локации L004: id локации (для animatic/timing.json loc) -> модуль (L, draw, views, fsAt, plane + помощники локации).
// Сгенерировано plates/gen_modules.py. Новые плейты — staging/plates/bg_*.png (GPT Image); «берём» — по ссылке на L001/L002/L003.
{imp}
export const LOC = {{
{chr(10).join(f"  '{m['locId']}': {n}," for n, m in meta.items())}
}};
export const EXTRA_PLATES = {{}};
// 3D-сцены (не плейты): берутся готовые сцены движка (ИИ-агенты, дата-центр; конвейер чипов)
export const SCENES3D = {{ '3D-dc': 'production/L002/scenes/colossus', '3D-conveyor': 'production/L001/scenes/conveyor' }};
"""
open(os.path.join(ST, 'index.js'), 'w', encoding='utf-8').write(ix); print('index.js')
