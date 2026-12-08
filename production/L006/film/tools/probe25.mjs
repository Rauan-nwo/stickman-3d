#!/usr/bin/env node
// tools/probe25.mjs — проверка 2,5D-движений L006: на 5 точках хода каждого движения считает «красные» пиксели (дыра/край плейта, кадр шире на 24 px —
// запас на тряску) и наибольшее увеличение плейта (норма ≤ 1.6). Нужна сборка entries/test (tools/build_test.mjs).
//   node production/L006/film/tools/probe25.mjs
import { join, resolve, dirname } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const HERE = dirname(fileURLToPath(import.meta.url)), FILM = resolve(HERE, '..'), ROOT = resolve(FILM, '..', '..', '..');
const { chromium } = createRequire(join(ROOT, 'engine', 'package.json'))('playwright-core');
let browser; try { browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); } catch { browser = await chromium.launch(); }
const page = await browser.newPage(); page.on('pageerror', e => console.error('ошибка страницы:', e.message));
await page.goto(pathToFileURL(join(FILM, 'entries/test/out/film.html')).href); await page.waitForFunction(() => window.__KEY25, null, { timeout: 60000 });
let bad = 0;
for (const n of await page.evaluate(() => window.__KEY25)) { let r = null;
  for (const mv of await page.evaluate(n => window.__MOVES25[n], n)) { for (let k = 0; k < 60 && !(r = await page.evaluate(([n, mv]) => window.__probe25(n, mv, [0, .25, .5, .75, 1]), [n, mv])); k++) await page.waitForTimeout(250);
    const red = Math.max(...r.map(q => q.red)), sc = Math.max(...r.map(q => q.scale)); if (red > 0 || sc > 1.6) bad++; console.log(`${n} · ${mv}: красных ${red}, увеличение ${sc}${red > 0 || sc > 1.6 ? '  <-- НЕ В ПРЕДЕЛАХ' : ''}`); } }
console.log(bad ? `нарушений: ${bad}` : 'все движения в пределах'); await browser.close(); process.exitCode = bad ? 1 : 0;
