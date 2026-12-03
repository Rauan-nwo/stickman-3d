import { build } from '../../../engine/node_modules/esbuild/lib/main.js';
import { writeFileSync } from 'node:fs';
await build({ entryPoints: ['e001.js'], bundle: true, outfile: 'out/e001.bundle.js', format: 'iife', nodePaths: ['../../../engine/node_modules'], logLevel: 'warning', charset: 'utf8' });
writeFileSync('out/e001.html', '<!doctype html><html><head><meta charset="utf-8"></head><body><script src="e001.bundle.js"></script></body></html>');
