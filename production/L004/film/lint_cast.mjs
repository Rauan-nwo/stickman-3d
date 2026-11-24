// film/lint_cast.mjs — массовка не похожа на главных героев (ревью раунда 1, S14: репортёр = Маск, клерк = Альтман).
// Статически по chars*.js: причёска статиста (style + средний цвет волос из hairHat) против главных (Маск, Альтман, Дарио, Даниэла, Бэнкман-Фрид).
// Похоже = тот же стиль (у Маска — зачёс, считается как 'part') и цвет волос ближе 70 по RGB. Вызывается из check.mjs.
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const D = dirname(fileURLToPath(import.meta.url));
// L004: главные — Отеллини (пробор соль-с-перцем), Гелсингер (белый пробор), Тан (чёрный пробор + очки), Свон (лысый + круглые очки).
// Дженсен, Трамп, Маск, Джобс, Кук — рисунки L001–L003 (свои «шапки» или проверены там); сходство остальных — глазами по листу out/charsheet.png
const MAIN = { otellini: ['part', '#86828a'], gelsinger: ['part', '#e8e8ea'], tan: ['part', '#18161c'], swan: ['bald', '#a8a8ae'] };
// photographer (chars.js) в L004 не идёт в кадр — вместо него photographer4 (chars_L4.js)
// только файлы L004 (chars_L4.js) и общая массовка (chars.js); chars_A/B/L2/L3 — библиотека L002/L003
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), dist = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]));
export function lintCast() {
  const hats = {}, out = [];
  const files = readdirSync(D).filter(f => /^chars(_L4)?\.js$/.test(f)), defs = readdirSync(D).filter(f => /^chars.*\.js$/.test(f));
  for (const f of defs) { const src = readFileSync(join(D, f), 'utf8');
    for (const m of src.matchAll(/HATS\.(\w+)\s*=\s*(?:hairHat|H)\(\{\s*style:\s*'(\w+)'[^}]*mid:\s*'(#[0-9a-fA-F]{6})'/g)) hats[m[1]] = [m[2], m[3]]; }
  for (const f of files) { const src = readFileSync(join(D, f), 'utf8');
    for (const m of src.matchAll(/make\('(\w+)',\s*'(\w+)'/g)) { const [, name, hat] = m, h = hats[hat]; if (!h || MAIN[name] || /^(jobs06|photographer)$/.test(name)) continue;
      for (const [hero, [st, col]] of Object.entries(MAIN)) if (h[0] === st && dist(h[1], col) < 70) out.push(`${f}: ${name} (${hat}: ${h[0]} ${h[1]}) похож на ${hero} — другая причёска/цвет/аксессуар`); } }
  return out;
}
