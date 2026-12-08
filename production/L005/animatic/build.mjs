#!/usr/bin/env node
// animatic/build.mjs — сборка аниматика L005 в одну HTML-страницу (как engine/tools/build.mjs / film/tools/build_test.mjs), но плейты staging
// без альфы (bg_*.png, кроме слоёв параллакса *_far/_mid/_near) подменяются JPG-копиями из animatic/tmp (prep_assets.ps1) — страница в разы легче.
//   node production/L005/animatic/build.mjs   -> production/L005/animatic/out/film.html
import { build } from '../../../engine/node_modules/esbuild/lib/main.js';
import { writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { resolve, join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
const D = dirname(fileURLToPath(import.meta.url)), ROOT = resolve(D, '../../..'), ENGINE = join(ROOT, 'engine');
const entry = `import film from ${JSON.stringify(join(D, 'film.js').split('\\').join('/'))};\nimport { runFilm } from 'engine';\nrunFilm(film);\n`;
let jpg = 0;
const r = await build({ stdin: { contents: entry, resolveDir: D, sourcefile: 'entry.js', loader: 'js' }, bundle: true, format: 'iife', minify: true, write: false, target: 'chrome120', legalComments: 'none',
  alias: { engine: join(ENGINE, 'src') }, nodePaths: [join(ENGINE, 'node_modules')], loader: { '.json': 'json', '.png': 'dataurl', '.jpg': 'dataurl' }, logLevel: 'warning',
  plugins: [{ name: 'l5', setup(b) {
    b.onResolve({ filter: /\.png$/ }, a => { const f = resolve(a.resolveDir, a.path), n = basename(f, '.png');
      if (/_(far|mid|near)$/.test(n) || !/^(bg_|plate_)/.test(n)) return null; const j = join(D, 'tmp', 'pl_' + n + '.jpg'); if (existsSync(j)) { jpg++; return { path: j }; } return null; });
  } }] });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script'); mkdirSync(join(D, 'out'), { recursive: true });
const html = join(D, 'out', 'film.html');
writeFileSync(html, `<!doctype html><html><head><meta charset="utf-8"><title>L005 animatic</title>
<style>html,body{margin:0;background:#000;display:grid;place-items:center;height:100vh}canvas{height:100vh;width:auto}</style></head>
<body><canvas id="c" width="1920" height="1080"></canvas><script>${js}</script></body></html>`);
console.log(html, Math.round(js.length / 1024), 'KB; плейтов JPG', jpg);
