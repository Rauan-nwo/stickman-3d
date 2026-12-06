// полный список QA без обрезки «+N»: node qa_full.mjs out/film_v2.html
import { chromium } from '../../../engine/node_modules/playwright-core/index.mjs';
import { pathToFileURL } from 'node:url'; import { resolve } from 'node:path';
let b; try { b = await chromium.launch({ channel: 'chrome', args: ['--allow-file-access-from-files'] }); } catch { b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); }
const p = await b.newPage(); await p.goto(pathToFileURL(resolve(process.argv[2])).href + '?render&qa'); await p.evaluate(() => window.READY);
const r = await p.evaluate(() => { const T = window.__TL || null; return window.QA(); }); console.log(r.join('\n')); await b.close();
