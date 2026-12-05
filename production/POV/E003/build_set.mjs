import { build } from '../../../engine/node_modules/esbuild/lib/main.js';
import { writeFileSync } from 'node:fs'; import { resolve } from 'node:path';
await build({ entryPoints: ['set_preview.js'], bundle: true, outfile: 'out/set_preview.bundle.js', format: 'iife', alias: { engine: resolve('../../../engine/src') }, nodePaths: [resolve('../../../engine/node_modules')], logLevel: 'warning', charset: 'utf8', loader: { '.glb': 'binary' } });
writeFileSync('out/set_preview.html', '<!doctype html><html><head><meta charset="utf-8"></head><body><script src="set_preview.bundle.js"></script></body></html>');
