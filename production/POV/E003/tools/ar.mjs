import { chromium } from '../../../../engine/node_modules/playwright-core/index.mjs';
import { pathToFileURL } from 'node:url';
const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage();
await p.goto(pathToFileURL(process.cwd() + '/out/film.html').href); await p.waitForTimeout(4000);
for (const t of process.argv.slice(2).map(Number)) console.log(t, await p.evaluate(t => { window.F_.render(t); const a = window.ARMS_.eval(t, window.F_.cam); const f = v => v ? v.toArray().map(x => x.toFixed(2)).join(',') : '-'; return ['L', 'R'].map(s => s + ':' + (a[s] ? f(a[s].w) : 'none')).join('  ') + '  cam ' + f(window.F_.cam.position); }, t));
await b.close();
