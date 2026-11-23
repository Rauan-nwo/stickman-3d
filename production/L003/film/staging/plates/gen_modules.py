# gen_modules.py — тонкие модули локаций staging/<имя>.js из plates.json (+ особые помощники локаций из EXTRA).
#   python production/L003/film/staging/plates/gen_modules.py
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); ST = os.path.dirname(HERE)
meta = json.load(open(os.path.join(HERE, 'plates.json'), encoding='utf-8'))

TITLE = {'boardroom': 'совет директоров Nvidia', 'ceo_office': 'кабинет Дженсена', 'ceo_office_rev': 'кабинет Дженсена, обратная точка', 'two_desks': 'кабинет Колетт: два стола',
         'congress': 'зал слушаний Конгресса', 'newsroom': 'редакция NYT', 'megaspeed': 'офис Megaspeed, Сингапур', 'dennys': "Denny's 1993", 'dennys_top': "стол Denny's сверху",
         'sega': 'кабинет Sega, Токио 1993', 'nvidia90s': 'ранний офис Nvidia (1993–2006)', 'toronto': 'зал конкурса 2012', 'trading': 'биржевой зал', 'kitchen': 'кухня зрителя',
         'court': 'суд (иск акционеров)', 'hp': 'HP 2010: коридор и переговорная', 'intel': 'Intel 2018: совет над цехом', 'burger': 'бургерная', 'michelin': 'кухня ресторана ★★★',
         'google': 'сцена Google', 'ship': 'палуба в шторм', 'press': 'пресс-конференция, пустое кресло', 'apple85': 'совет Apple 1985', 'apple11': 'кабинет Apple 2011/2026',
         'podcast': 'подкаст-студия', 'ring': 'ринг кандидатов', 'oval': 'Овальный кабинет', 'doj': 'трибуна Минюста', 'tsmc': 'кабинет TSMC 2013', 'hp_board': 'совет HP 2010', 'michelin_rev': 'кухня Мишлен, окно (обратная)'}

EXTRA = {
    'ship': '''
// колесо штурвала поверх героя (то же, что на плейте: центр/радиус — meta.wheel); rot — поворот (рад), 0 — как на плейте
export function wheel(ctx, v, rot = 0) {
  const { c, r } = L.meta.wheel, P = toS(v, c), R = r * v.k; ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(rot); ctx.lineCap = 'round';
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, x = Math.cos(a) * (R + 40 * v.k), y = Math.sin(a) * (R + 40 * v.k);
    ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 13 * v.k; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(x, y); ctx.stroke();
    ctx.strokeStyle = '#8a5a30'; ctx.lineWidth = 7 * v.k; ctx.stroke();
    ctx.fillStyle = '#8a5a30'; ctx.strokeStyle = '#120c14'; ctx.lineWidth = 2.5 * v.k; ctx.beginPath(); ctx.arc(Math.cos(a) * (R + 46 * v.k), Math.sin(a) * (R + 46 * v.k), 11 * v.k, 0, 7); ctx.fill(); ctx.stroke(); }
  ctx.strokeStyle = '#2a1a0c'; ctx.lineWidth = 22 * v.k; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#9a6a38'; ctx.lineWidth = 12 * v.k; ctx.stroke();
  ctx.fillStyle = '#b08040'; ctx.strokeStyle = '#120c14'; ctx.lineWidth = 3 * v.k; ctx.beginPath(); ctx.arc(0, 0, 34 * v.k, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
}
// точки хвата на ободе (пиксели плейта): угол a (рад) — 0 справа, −π/2 сверху
export const grip = (a, rot = 0) => { const { c, r } = L.meta.wheel; return [c[0] + Math.cos(a + rot) * r, c[1] + Math.sin(a + rot) * r]; };
''',
    'kitchen': '''
// экран ТВ на стене (quad tv): draw(x, w, h) — содержимое выпуска 16:9
export const tv = (ctx, v, draw, alpha = 1) => onQuad(ctx, v, L.quad('tv'), 352, 192, draw, alpha);
''',
    'toronto': '''
// большой экран зала (quad screen, замер по яркости плейта): draw(x, w, h) — CAT / DOG и т. п.
export const screen = (ctx, v, draw, alpha = 1) => { const Q = L.quad('screen'); onQuad(ctx, v, Q, Q[1][0] - Q[0][0], Q[2][1] - Q[1][1], draw, alpha); };
''',
    'nvidia90s': '''
// доска (quad board, 492×252) и лист календаря (quad calendar, 200×160): draw(x, w, h)
export const board = (ctx, v, draw, alpha = 1) => onQuad(ctx, v, L.quad('board'), 492, 252, draw, alpha);
export const calendar = (ctx, v, draw, alpha = 1) => onQuad(ctx, v, L.quad('calendar'), 200, 160, draw, alpha);
''',
    'boardroom': '''
// доска на левой стене (quad board, перспектива): draw(x, w, h) в координатах 600×260 — NEXT CUDA и т. п.
export const board = (ctx, v, draw, alpha = 1) => onQuad(ctx, v, L.quad('board'), 600, 260, draw, alpha);
''',
    'two_desks': '''
// крючок вешалки (пиксели плейта) — точка, на которой висит кожанка
export const coatHook = L.meta.coatHook;
''',
}

for n, m in meta.items():
    f = m.get('file', f'bg_{n}.png'); rel = f"./plates/{f}" if not f.startswith('..') else f.replace('../../../../', '../../../')
    notes = ' '.join(m.get('notes', []))
    kind = 'БЕРЁМ' if n not in ('boardroom', 'two_desks', 'congress', 'sega', 'nvidia90s', 'toronto', 'kitchen', 'hp', 'intel', 'burger', 'michelin', 'google', 'ship', 'press',
                                'apple85', 'apple11', 'podcast', 'oval', 'doj', 'tsmc', 'hp_board', 'michelin_rev') else ('ПРАВКА' if n in ('two_desks', 'toronto', 'burger', 'google', 'podcast', 'doj') else 'НОВОЕ')
    pts = ', '.join(list(m.get('spots', {})) + [f"{k}(сид.)" for k in m.get('seats', {})])
    js = f"""// ГОТОВО: {m.get('id', '')} {TITLE.get(n, n)} — плейт, точки, масштаб, маски, базовые кадры (проверено листом locations_sheet / marks).
// staging/{n}.js — {kind}. Плейт: {rel.replace('./', 'staging/') if rel.startswith('./') else rel}. Сгенерировано plates/gen_modules.py из plates/plates.json — правки разметки
//   делать в plates/make_plates.py (рисунок и точки в одном месте) и перегенерировать.
// {notes}
// Точки: {pts or '—'}. Кадры: {', '.join(m.get('views', {}))}. Маски: {', '.join(m.get('fg', {})) or '—'}. Плоскости: {', '.join(m.get('quads', {})) or '—'}.
import {{ makeLoc, onQuad, toS }} from './kit.js';
import PL from './plates/plates.json';
import src from '{rel}';

export const L = makeLoc(src, PL['{n}']), CFG = L.CFG, views = L.views, fsAt = L.fsAt;
export const draw = (ctx, v, t, T, o) => L.draw(ctx, v, t, T, o);
{EXTRA.get(n, '')}"""
    open(os.path.join(ST, f'{n}.js'), 'w', encoding='utf-8').write(js)
    print('js', n)

# index.js: id локации из timing.json -> модуль
LOCID = {'L01-boardroom': 'boardroom', 'L02-ceo-office': 'ceo_office', 'L03-two-desks': 'two_desks', 'L04-congress': 'congress', 'L05-newsroom': 'newsroom',
         'L06-megaspeed': 'megaspeed', 'L07-dennys': 'dennys', 'L08-sega': 'sega', 'L09-nvidia-90s': 'nvidia90s', 'L10-toronto': 'toronto', 'L11-trading': 'trading',
         'L12-kitchen': 'kitchen', 'L13-court': 'court', 'L14-hp': 'hp', 'L15-intel': 'intel', 'L16-burger': 'burger', 'L17-michelin': 'michelin', 'L18-google': 'google',
         'L19-ship': 'ship', 'L20-press': 'press', 'L21-apple85': 'apple85', 'L22-apple11': 'apple11', 'L23-podcast': 'podcast', 'L24-ring': 'ring', 'L25-oval': 'oval',
         'L26-doj': 'doj', 'L27-tsmc': 'tsmc'}
imp = '\n'.join(f"import * as {n} from './{n}.js';" for n in meta)
ix = f"""// staging/index.js — все локации L003: id из animatic/timing.json (loc) -> модуль (L, draw, views, fsAt + помощники локации).
// Сгенерировано plates/gen_modules.py. Дополнительные плейты (обратные точки, вид сверху) — EXTRA_PLATES.
{imp}
export const LOC = {{
{chr(10).join(f"  '{k}': {v}," for k, v in LOCID.items())}
}};
export const EXTRA_PLATES = {{ 'L02-ceo-office:rev': ceo_office_rev, 'L07-dennys:top': dennys_top, 'L14-hp:board': hp_board, 'L17-michelin:rev': michelin_rev }};
// 3D-сцены (не плейты): берутся готовые сцены движка
export const SCENES3D = {{ '3D-hq': 'production/L001/scenes/hq_corridor', '3D-dc': 'production/L002/scenes/colossus', '3D-conveyor': 'production/L001/scenes/conveyor' }};
"""
open(os.path.join(ST, 'index.js'), 'w', encoding='utf-8').write(ix); print('index.js')
