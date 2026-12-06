import { build } from '../../../engine/node_modules/esbuild/lib/main.js';
import { writeFileSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
// проверка: комментарий не должен закрывать код на той же строке (так «пропадали» ключи камеры и шаги рук, E003 2026-12-06)
{
  const bad = [];
  for (const f of ['film.js', '../kit/arms.js', '../kit/pov.js', '../kit/actor.js', '../kit/writer.js'])
    readFileSync(f, 'utf8').split(/\r?\n/).forEach((ln, i) => {
      const c = ln.indexOf('// ');
      const tail = c > 0 && ln.slice(0, c).trim() ? ln.slice(c) : '';   /* только если перед комментарием есть код */
      if (tail && (/\b(k\((E\.|ls\(|le\()|along\(E\.|const [A-Za-z]\w* = |\{ t0: )/.test(tail) || /;\s*(window\.|[A-Za-z_$][\w$.]*\s*(=[^=>]|\())/.test(tail) || /[A-Za-z_$][\w$]*(\.[A-Za-z_$][\w$]*)+\s*=[^=>]/.test(tail))) bad.push(`${f}:${i + 1}`);
    });
  if (bad.length) { console.error('КОД ЗАКРЫТ КОММЕНТАРИЕМ:', bad.join(', ')); process.exit(1); }
}
await build({ entryPoints: ['film.js'], bundle: true, outfile: 'out/film.bundle.js', format: 'iife', alias: { engine: resolve('../../../engine/src') }, nodePaths: [resolve('../../../engine/node_modules')], logLevel: 'warning', charset: 'utf8', loader: { '.json': 'json', '.glb': 'binary' } });
writeFileSync('out/film.html', '<!doctype html><html><head><meta charset="utf-8"></head><body><script src="film.bundle.js"></script></body></html>');
console.log('build ok');
