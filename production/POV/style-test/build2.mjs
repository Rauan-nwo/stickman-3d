import { build } from '../../../engine/node_modules/esbuild/lib/main.js';
import { writeFileSync } from 'node:fs';
await build({ entryPoints: ['concepts.js'], bundle: true, outfile: 'out/concepts.bundle.js', format: 'iife', nodePaths: ['../../../engine/node_modules'], logLevel: 'warning' });
writeFileSync('out/concepts.html', '<!doctype html><html><body><script src="concepts.bundle.js"></script></body></html>');
