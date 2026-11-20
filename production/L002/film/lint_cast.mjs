// film/lint_cast.mjs — массовка не похожа на главных героев (ревью раунда 1, S14: репортёр = Маск, клерк = Альтман).
// Статически по chars*.js: причёска статиста (style + средний цвет волос из hairHat) против главных (Маск, Альтман, Дарио, Даниэла, Бэнкман-Фрид).
// Похоже = тот же стиль (у Маска — зачёс, считается как 'part') и цвет волос ближе 70 по RGB. Вызывается из check.mjs.
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const D = dirname(fileURLToPath(import.meta.url));
const MAIN = { musk: ['part', '#76583a'], altman: ['part', '#6e5638'], dario: ['curly', '#261c16'], daniela: ['bob', '#8a6440'], sbf: ['curly', '#1e1612'] };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), dist = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]));
export function lintCast() {
  const hats = {}, out = [];
  const files = readdirSync(D).filter(f => /^chars.*\.js$/.test(f));
  for (const f of files) { const src = readFileSync(join(D, f), 'utf8');
    for (const m of src.matchAll(/HATS\.(\w+)\s*=\s*(?:hairHat|H)\(\{\s*style:\s*'(\w+)'[^}]*mid:\s*'(#[0-9a-fA-F]{6})'/g)) hats[m[1]] = [m[2], m[3]]; }
  for (const f of files) { const src = readFileSync(join(D, f), 'utf8');
    for (const m of src.matchAll(/make\('(\w+)',\s*'(\w+)'/g)) { const [, name, hat] = m, h = hats[hat]; if (!h || MAIN[name] || /^(sbfPrison)$/.test(name)) continue;
      for (const [hero, [st, col]] of Object.entries(MAIN)) if (h[0] === st && dist(h[1], col) < 70) out.push(`${f}: ${name} (${hat}: ${h[0]} ${h[1]}) похож на ${hero} — другая причёска/цвет/аксессуар`); } }
  return out;
}
