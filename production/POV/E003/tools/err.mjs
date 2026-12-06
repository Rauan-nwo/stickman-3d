import { chromium } from '../../../../engine/node_modules/playwright-core/index.mjs';
import { pathToFileURL } from 'node:url';
const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage(); const errs = [];
p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 3).join(' | '))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await p.goto(pathToFileURL(process.cwd() + '/out/film.html').href); await p.waitForTimeout(4000); console.log(errs.join('\n') || 'no errors'); await b.close();
