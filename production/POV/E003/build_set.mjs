import { build } from '../../../engine/node_modules/esbuild/lib/main.js';
import { writeFileSync } from 'node:fs';
await build({ entryPoints: ['set_preview.js'], bundle: true, outfile: 'out/set_preview.bundle.js', format: 'iife', nodePaths: ['../../../engine/node_modules'], logLevel: 'warning', charset: 'utf8' });
writeFileSync('out/set_preview.html', '<!doctype html><html><head><meta charset="utf-8"></head><body><script src="set_preview.bundle.js"></script></body></html>');
