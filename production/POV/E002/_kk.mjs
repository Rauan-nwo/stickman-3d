import { chromium } from '../../../engine/node_modules/playwright-core/index.mjs';
import { pathToFileURL } from 'node:url'; import { resolve } from 'node:path';
let b; try { b = await chromium.launch({ channel: 'chrome' }); } catch { b = await chromium.launch(); }
const p = await b.newPage(); await p.goto(pathToFileURL(resolve('out/film_v2.html')).href + '?render&qa'); await p.evaluate(() => window.READY);
const [a, z] = process.argv.slice(2).map(Number);
console.log(await p.evaluate(([a, z]) => window.K_.filter(k => k[0] > a && k[0] < z).map(k => k[0].toFixed(2) + ' ' + JSON.stringify(k[1].map(v => +v.toFixed(1))) + (k[3] || '')).join('\n'), [a, z]));
await b.close();
