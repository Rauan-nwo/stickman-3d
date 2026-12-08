// film/lint_cast.mjs — второстепенные не похожи на главных и друг на друга (ревью раунда 1 L002, S14: репортёр = Маск, клерк = Альтман).
// Статически по chars_L5.js: причёска (style + средний цвет волос из hairHat) против главных; плюс попарно среди всех героев L005 с причёской H({...}).
// Похоже = тот же стиль и цвет волос ближе 70 по RGB. Своя форма (recede, combOver, wavyBack, bouffant, feather, шляпы, гутра) — уникальна сама по себе
// и сверяется глазами по листу out/charsheet.png. Вызывается из check.mjs; отдельно: node production/L005/film/lint_cast.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const D = dirname(fileURLToPath(import.meta.url));
// L005: главные — Банкер (светлые редеющие назад, recede), Херберт (лысеющий тёмный + очки, combOver), Х. Л. Хант 1930 (федора) / 1960-е (белые назад, recede).
// Их формы — свои функции, поэтому в MAIN — стиль-«псевдоним» по виду: зачёс назад ~ 'part', лысеющий ~ 'fringeBald'.
const MAIN = { bunker: ['part', '#c8a468'], herbert: ['fringeBald', '#3a2a1e'], hl60: ['part', '#e2e2e4'] };
// пары, которые по замыслу один человек (разные эпохи/одежда) — не сравниваются друг с другом
const SAME = [['bunker', 'bunker61'], ['hl30', 'hl60'], ['volcker', 'volckerPj']];
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), dist = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]));
export function lintCast() {
  const hats = {}, out = [];
  for (const f of readdirSync(D).filter(f => /^chars.*\.js$/.test(f))) { const src = readFileSync(join(D, f), 'utf8');
    for (const m of src.matchAll(/HATS\.(\w+)\s*=\s*(?:hairHat|H)\(\{\s*style:\s*'(\w+)'[^}]*mid:\s*'(#[0-9a-fA-F]{6})'[^}]*\}\s*(?:,\s*([^;]+?))?\);/g)) hats[m[1]] = [m[2], m[3], (m[4] || '').trim()]; }
  const src = readFileSync(join(D, 'chars_L5.js'), 'utf8'), heroes = [];
  // аксессуар героя = доп. рисунок шапки (очки, усы-бакенбарды, сигара …) + усы движка (moustache: true в make)
  const stache = new Set(); for (const m of src.matchAll(/make\('(\w+)',\s*'\w+',\s*\{[^}]*moustache: true/g)) stache.add(m[1]);
  for (const m of src.matchAll(/make\('(\w+)'(?:\s*\+\s*\([^)]*\))?,\s*'(\w+)'/g)) heroes.push([m[1], m[2]]);
  // массивы толпы/присяжных/очереди: make('crowd80' + (i % 6), h, …) — шапки берутся из таблиц CR/J88/QU/COW: 'L5_c0'…
  for (const m of src.matchAll(/\['(L5_(?:c|j|q|cowboy)\d)'/g)) heroes.push([m[1].replace('L5_', 'tbl_'), m[1]]);
  const same = (a, b) => SAME.some(([p, q]) => (a === p && b === q) || (a === q && b === p));
  for (const [name, hat] of heroes) { const h = hats[hat]; if (!h || MAIN[name]) continue;
    for (const [hero, [st, col]] of Object.entries(MAIN)) if (!same(name, hero) && h[0] === st && dist(h[1], col) < 70) out.push(`chars_L5.js: ${name} (${hat}: ${h[0]} ${h[1]}) похож на главного ${hero} — другая причёска/цвет/аксессуар`); }
  const list = heroes.filter(([, hat]) => hats[hat]);
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { const [a, ha] = list[i], [b, hb] = list[j]; if (ha === hb || same(a, b)) continue;
    const A = hats[ha], B = hats[hb], accA = A[2] + (stache.has(a) ? '+усы' : ''), accB = B[2] + (stache.has(b) ? '+усы' : '');
    if (accA !== accB) continue;   // разный аксессуар (очки / усы / бакенбарды / сигара) — различимы
    if (A[0] === B[0] && dist(A[1], B[1]) < 70) out.push(`chars_L5.js: ${a} (${ha}) и ${b} (${hb}) — одна причёска ${A[0]} и близкий цвет (${A[1]} / ${B[1]}): развести аксессуаром/цветом или проверить по листу`); }
  return out;
}
if (process.argv[1] && process.argv[1].endsWith('lint_cast.mjs')) { const r = lintCast(); console.log(r.length ? r.join('\n') : 'lint_cast: похожих нет'); }
