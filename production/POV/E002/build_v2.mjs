import { build } from '../../../engine/node_modules/esbuild/lib/main.js';
import { writeFileSync } from 'node:fs'; import { resolve } from 'node:path';
await build({ entryPoints: ['film_v2.js'], bundle: true, outfile: 'out/film_v2.bundle.js', format: 'iife', alias: { engine: resolve('../../../engine/src') }, nodePaths: [resolve('../../../engine/node_modules')], logLevel: 'warning', charset: 'utf8', loader: { '.json': 'json', '.glb': 'binary' } });
writeFileSync('out/film_v2.html', '<!doctype html><html><head><meta charset="utf-8"></head><body><script src="film_v2.bundle.js"></script></body></html>');
console.log('build ok');
