import { chromium } from '../../../engine/node_modules/playwright-core/index.mjs';
import { pathToFileURL } from 'node:url'; import { resolve } from 'node:path';
const b = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch());
const p = await b.newPage(); p.on('console', m => console.log('LOG', m.text())); await p.goto(pathToFileURL(resolve('out/film_v2.html')).href + '?render&qa'); await p.evaluate(() => window.READY);
console.log(await p.evaluate(() => { const q = window.ACT_.THEO.pos(58); const c = window.F_.camAt(58); return JSON.stringify({ q: { x: q.x, y: q.y, z: q.z, hid: q.hidden }, c }); }));
await b.close();
