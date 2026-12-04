#!/usr/bin/env node
// POV kit / qa.mjs — запуск автопроверок серии: открывает страницу серии (?qa — без рендера), вызывает window.QA(),
// печатает ошибки и выходит с кодом 1, если они есть. make.mjs серии не запускает рендер при ненулевом коде.
//   node production/POV/kit/qa.mjs production/POV/E00X/out/film.html
import { chromium } from '../../../engine/node_modules/playwright-core/index.mjs';
import { pathToFileURL } from 'node:url'; import { resolve } from 'node:path';
const page0 = process.argv[2]; if (!page0) { console.error('usage: node qa.mjs <film.html>'); process.exit(2); }
let b; try { b = await chromium.launch({ channel: 'chrome' }); } catch { b = await chromium.launch(); }
const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(pathToFileURL(resolve(page0)).href + '?render&qa', { timeout: 180000 });
await p.evaluate(() => window.READY);
const res = await p.evaluate(() => (typeof window.QA === 'function' ? window.QA() : ['страница не определила window.QA()']));
await b.close();
const all = [...errs.map(e => 'ОШИБКА СТРАНИЦЫ: ' + e), ...res];
if (all.length) { console.log(`QA: ${all.length} проблем(ы) — рендер запрещён`); for (const s of all) console.log('  ✗ ' + s); process.exit(1); }
console.log('QA: чисто — можно рендерить');
