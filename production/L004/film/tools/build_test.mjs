#!/usr/bin/env node
// tools/build_test.mjs — сборка как engine/tools/build.mjs, но: staging/common.js — копия L002 (помощники плейта), пока своей нет;
// animatic/{words,timing}.json — пустые заглушки tools/animatic_stub, пока аниматика L004 нет (раскадровка — после озвучки).
//   node production/L004/film/tools/build_test.mjs production/L004/film/entries/test      (проверочная сборка: локации + герои)
import { build } from '../../../../engine/node_modules/esbuild/lib/main.js';
import { writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { resolve, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..'), ENGINE = join(ROOT, 'engine'), dir = resolve(process.argv[2]);
const entry = `import film from ${JSON.stringify(join(dir, 'film.js').split('\\').join('/'))};\nimport { runFilm } from 'engine';\nrunFilm(film);\n`;
const r = await build({ stdin: { contents: entry, resolveDir: dir, sourcefile: 'entry.js', loader: 'js' }, bundle: true, format: 'iife', minify: true, write: false, target: 'chrome120', legalComments: 'none',
  alias: { engine: join(ENGINE, 'src') }, nodePaths: [join(ENGINE, 'node_modules')], loader: { '.json': 'json', '.png': 'dataurl', '.jpg': 'dataurl' }, logLevel: 'warning',
  plugins: [{ name: 'staging-fallback', setup(b) { b.onResolve({ filter: /staging[\\/]common\.js$/ }, a => { const f = resolve(a.resolveDir, a.path); return { path: existsSync(f) ? f : join(ROOT, 'production/L002/film/staging/common.js') }; });
    b.onResolve({ filter: /animatic[\/](words|timing)\.json$/ }, a => { const f = resolve(a.resolveDir, a.path); return { path: existsSync(f) ? f : join(dirname(fileURLToPath(import.meta.url)), 'animatic_stub', a.path.split(/[\/]/).pop()) }; }); } }] });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script'); mkdirSync(join(dir, 'out'), { recursive: true });
const html = join(dir, 'out', 'film.html');
writeFileSync(html, `<!doctype html><html><head><meta charset="utf-8"><title>L004</title>
<style>html,body{margin:0;background:#000;display:grid;place-items:center;height:100vh}canvas{height:100vh;width:auto}</style></head>
<body><canvas id="c" width="1920" height="1080"></canvas><script>${js}</script></body></html>`);
console.log(html, Math.round(js.length / 1024), 'KB');
