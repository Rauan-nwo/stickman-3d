import { chromium } from '../../../../engine/node_modules/playwright-core/index.mjs';
import { pathToFileURL } from 'node:url';
const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage();
await p.goto(pathToFileURL(process.cwd() + '/out/film.html').href); await p.waitForTimeout(4000);
const r = await p.evaluate(() => window.CONTACTS()); await b.close();
const tc = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
for (const x of r) console.log(`РУКА ${x.sd} не достаёт (${x.kind}, до ${(x.max * 100).toFixed(0)} см): ${tc(x.a)}–${tc(x.b)}`);
if (!r.length) console.log('касания: все руки достают до целей');
process.exit(r.length ? 1 : 0);
