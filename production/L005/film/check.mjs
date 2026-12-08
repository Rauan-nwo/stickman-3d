// film/check.mjs — сверка постановки с текущим шотлистом (после каждого перетайминга и перенумерации):
//   node production/L005/film/check.mjs [--ch 0,1]   (копия L001 film/check.mjs)
// 1) каждый ключ 'глава|начало текста' (shots/chNN.js SHOTS / OVER / SKIP_PROPS, clips3d.js) находит ровно один план, ключи не повторяются;
// 2) в заданных главах у каждого плана с героями или реквизитом (локации L…, T-desk) есть постановка, у 3D-планов — нативная сцена.
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { matchKey } from './keys.js';
import { CLIPS3D_KEYS } from './clips3d.js';
const D = dirname(fileURLToPath(import.meta.url)), timing = JSON.parse(readFileSync(join(D, '../animatic/timing.json'), 'utf8'));
const a = process.argv.indexOf('--ch'), CH = (a > 0 ? process.argv[a + 1] : '0,1').split(',').map(Number);
import { allKeys } from './shots/keys_src.mjs';
const tables = { SHOTS: allKeys('SHOTS').map(r => r.key), OVER: allKeys('OVER').map(r => r.key), SKIP_PROPS: allKeys('SKIP_PROPS').map(r => r.key), FLASH: allKeys('FLASH').map(r => r.key), CLIPS3D: Object.keys(CLIPS3D_KEYS) };
const dup = Object.entries(tables).flatMap(([n, ks]) => ks.filter((k, i) => ks.indexOf(k) !== i).map(k => `${n} «${k}»`));
// 3) общие имена без импорта в модулях глав (lint_shots.mjs)
import { lintShots } from './lint_shots.mjs';
const undef = lintShots(); undef.forEach(u => console.log('! не импортировано:', u));
// 4) массовка не похожа на главных (lint_cast.mjs) — предупреждение
import { lintCast } from './lint_cast.mjs';
lintCast().forEach(u => console.log('~ массовка:', u));
let bad = dup.length + undef.length; dup.forEach(d => console.log('! повтор ключа', d)); const staged = new Set(), clip = new Set();
for (const [name, keys] of Object.entries(tables)) for (const k of keys) { const m = matchKey(k, timing.shots);
  if (m.length !== 1) { bad++; console.log(`! ${name} «${k}»: планов ${m.length}${m.length ? ' (#' + m.map(s => s.n).join(', #') + ')' : ''}`); }
  else { if (name === 'SHOTS') staged.add(m[0].n); if (name === 'CLIPS3D') clip.add(m[0].n); } }
for (const s of timing.shots.filter(s => CH.includes(s.ch))) {
  if ((/^L\d/.test(s.loc) || s.loc === 'T-desk') && !staged.has(s.n)) { bad++; console.log(`! #${s.n} ${s.loc} «${s.framing}» — нет постановки (будет заглушка аниматика): ${s.text}`); }
  if (s.loc.startsWith('3D-') && !clip.has(s.n)) { bad++; console.log(`! #${s.n} ${s.loc} «${s.framing}» — нет нативной 3D-сцены (будет прокси аниматика)`); }
}
// 5) заглушки ядра в финале (ревью раунда 1): окно сплита с героем-табличкой без рисунка (pane.who без pane.hero) и фото на доске без лица
//    (photo без who/draw) — ошибка, если план не поставлен в SHOTS целиком. Данные шаблонов — animatic/conf.js (собирается esbuild'ом).
{
  const { build } = await import('../../../engine/node_modules/esbuild/lib/main.js');
  const r = await build({ entryPoints: [join(D, '../animatic/conf.js')], bundle: true, write: false, format: 'esm', platform: 'node', loader: { '.json': 'json' }, logLevel: 'silent' });
  const conf = await import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
  // герои окон сплитов: BASE_HEROES film_core.js (L003) + HEROES глав; фото на доске без who — лицо по подписи (film_core TITLE_WHO)
  const core = readFileSync(join(D, 'film_core.js'), 'utf8'), bh = core.match(/export const BASE_HEROES = \{([\s\S]*?)\};/);
  const heroesKnown = new Set(['grok', ...(bh ? [...bh[1].matchAll(/(\w+):/g)].map(m => m[1]) : [])]);
  const tw = core.match(/export const TITLE_WHO = \[([\s\S]*?)\];\n/), TITLE_RE = tw ? [...tw[1].matchAll(/\[\/(.*?)\/,/g)].map(m => new RegExp(m[1])) : [];
  for (const f of readdirSync(join(D, 'shots')).filter(f => /^ch\d\d\.js$/.test(f))) { const src = readFileSync(join(D, 'shots', f), 'utf8'), m = src.match(/export const HEROES = \{([^}]*)\}/);
    if (m) for (const k of m[1].split(',').map(x => x.split(':')[0].trim()).filter(Boolean)) heroesKnown.add(k); }
  for (const s of timing.shots.filter(s => CH.includes(s.ch) && !staged.has(s.n))) {
    if (s.loc === 'T-split' && conf.SPLITS[s.n]) { const P = conf.SPLITS[s.n](s.dur, s, s.dur * .5).panes || [];
      P.forEach((p, i) => { if (p.who && !p.hero) { bad++; console.log(`! #${s.n} T-split окно ${i + 1} «${p.who}» — заглушка-табличка: нужен pane.hero (conf.js) или постановка плана в SHOTS`); }
        else if (p.hero && !heroesKnown.has(p.hero.who)) { bad++; console.log(`! #${s.n} T-split окно ${i + 1}: герой «${p.hero.who}» не заведён — HEROES в главе (shots/chNN.js: export const HEROES = { ${p.hero.who} })`); } }); }
    if (s.loc === 'T-board' && conf.BOARDS[s.n]) for (const it of conf.BOARDS[s.n](s.dur, s, s.dur).items || [])
      if (it.kind === 'photo' && !it.who && !it.draw && !TITLE_RE.some(re => re.test(it.title || ''))) { bad++; console.log(`! #${s.n} T-board фото «${it.title || it.id}» без лица (who в conf.js)`); }
  }
}
console.log(`ключей: постановка ${tables.SHOTS.length}, поверх ${tables.OVER.length}, без табличек ${tables.SKIP_PROPS.length}, 3D ${tables.CLIPS3D.length}; главы ${CH}: планов ${timing.shots.filter(s => CH.includes(s.ch)).length}; проблем ${bad}`);
process.exit(bad ? 1 : 0);
