// film/lint_cast.mjs — массовка не похожа на главных героев (ревью раунда 1, S14: репортёр = Маск, клерк = Альтман).
// Статически по chars*.js: причёска статиста (style + средний цвет волос из hairHat) против главных (Маск, Альтман, Дарио, Даниэла, Бэнкман-Фрид).
// Похоже = тот же стиль (у Маска — зачёс, считается как 'part') и цвет волос ближе 70 по RGB. Вызывается из check.mjs.
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const D = dirname(fileURLToPath(import.meta.url));
// L003: главные — Колетт (светлое каре), Лиза Су (чёрное каре), Кук (ёжик), Джобс 2011 (ёжик с проседью), Харви Джонс (белый пробор), Моррис Чанг (белый венчик).
// Дженсен, Трамп, Джобс 1985 — свои «шапки» волос (не hairHat), их сходство проверяется глазами по листу out/charsheet.png
// investor (Thomas Ferguson, гл. 3) — именной, усы и коричневый костюм; с Куком 2011 (гл. 6, пробор) в кадре не встречается — не проверяется
const MAIN = { colette: ['bob', '#d2b06c'], lisaSu: ['bob', '#141016'], cook: ['buzz', '#d4d4d8'], cook11: ['part', '#c2c2c8'], jobs11: ['buzz', '#5c5856'], jones: ['part', '#e2e2e4'], chang: ['fringeBald', '#dcdcde'] };
// только файлы L003 (chars_L3.js) и общая массовка, которая реально идёт в кадр (chars.js); chars_A/B/L2 — библиотека L002
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), dist = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]));
export function lintCast() {
  const hats = {}, out = [];
  const files = readdirSync(D).filter(f => /^chars(_L3)?\.js$/.test(f)), defs = readdirSync(D).filter(f => /^chars.*\.js$/.test(f));
  for (const f of defs) { const src = readFileSync(join(D, f), 'utf8');
    for (const m of src.matchAll(/HATS\.(\w+)\s*=\s*(?:hairHat|H)\(\{\s*style:\s*'(\w+)'[^}]*mid:\s*'(#[0-9a-fA-F]{6})'/g)) hats[m[1]] = [m[2], m[3]]; }
  for (const f of files) { const src = readFileSync(join(D, f), 'utf8');
    for (const m of src.matchAll(/make\('(\w+)',\s*'(\w+)'/g)) { const [, name, hat] = m, h = hats[hat]; if (!h || MAIN[name] || /^(lisaSuRobe|cfoHpF|investor)$/.test(name)) continue;
      for (const [hero, [st, col]] of Object.entries(MAIN)) if (h[0] === st && dist(h[1], col) < 70) out.push(`${f}: ${name} (${hat}: ${h[0]} ${h[1]}) похож на ${hero} — другая причёска/цвет/аксессуар`); } }
  return out;
}
