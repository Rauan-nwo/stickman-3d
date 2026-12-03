import { chromium } from '../../../../engine/node_modules/playwright-core/index.mjs';
import { pathToFileURL } from 'node:url'; import { resolve } from 'node:path';
const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage();
await p.exposeFunction('noop', () => 0);
await p.goto(pathToFileURL(resolve('out/film.html')).href + '?render');
const o = await p.evaluate(() => window.OBST);
await b.close(); for (const x of o) console.log(x.name.padEnd(26), x.min.map(v => v.toFixed(2)).join(','), '→', x.max.map(v => v.toFixed(2)).join(','));
