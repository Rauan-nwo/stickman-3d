import { chromium } from '../../../../engine/node_modules/playwright-core/index.mjs';
import { pathToFileURL } from 'node:url';
const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage();
await p.goto(pathToFileURL(process.cwd() + '/out/film.html').href); await p.waitForTimeout(4000);
const [a, z, st] = process.argv.slice(2).map(Number);
for (let t = a; t <= z; t += st) console.log(t.toFixed(2), await p.evaluate(t => { const c = window.F_.camAt(t); return [c.x, c.y, c.z, c.lx, c.ly, c.lz].map(v => v.toFixed(2)).join(' '); }, t));
await b.close();
