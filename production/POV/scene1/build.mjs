import { build } from '../../../engine/node_modules/esbuild/lib/main.js';
import { writeFileSync } from 'node:fs';
await build({ entryPoints: ['scene1.js'], bundle: true, outfile: 'out/scene1.bundle.js', format: 'iife', nodePaths: ['../../../engine/node_modules'], logLevel: 'warning', charset: 'utf8' });
writeFileSync('out/scene1.html', '<!doctype html><html><head><meta charset="utf-8"></head><body><script src="scene1.bundle.js"></script></body></html>');
