import { build } from '../../../../engine/node_modules/esbuild/lib/main.js';
import { writeFileSync } from 'node:fs'; import { resolve } from 'node:path';
await build({ entryPoints: ['film.js'], bundle: true, outfile: 'out/film.bundle.js', format: 'iife', alias: { engine: resolve('../../../../engine/src') }, nodePaths: [resolve('../../../../engine/node_modules')], logLevel: 'warning', charset: 'utf8', loader: { '.json': 'json', '.glb': 'binary' } });
writeFileSync('out/film.html', '<!doctype html><html><head><meta charset="utf-8"></head><body><script src="film.bundle.js"></script></body></html>');
console.log('build ok');
