import { build } from '../../../engine/node_modules/esbuild/lib/main.js';
import { writeFileSync } from 'node:fs';
await build({ entryPoints: ['scene.js'], bundle: true, outfile: 'out/scene.bundle.js', format: 'iife', nodePaths: ['../../../engine/node_modules'], logLevel: 'warning' });
writeFileSync('out/page.html', '<!doctype html><html><body><script src="scene.bundle.js"></script></body></html>');
