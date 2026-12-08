#!/usr/bin/env node
// tools/sheets.mjs — листы утверждения L006 (этап «герои и локации»): герои, реквизит, локации с героями, рамки плеера.
//   node production/L006/film/tools/sheets.mjs [имя ...] [--frame <локация>[:вид]]
// -> production/L006/film/out/sheets/{charsheet_main,charsheet_side,props,locations_1,locations_2,player_frames,gaps_1,walk,gaps_2}.png
// --frame garage:mid — отдельный кадр локации 1920×1080 -> out/sheets/frames/<локация>.png (для приёмки вблизи).
// Страница — tools/sheets_page.js (собирается esbuild, как tools/build_test.mjs; картинки — data-url, поэтому html большой и в git не кладётся).
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const HERE = dirname(fileURLToPath(import.meta.url)), FILM = resolve(HERE, '..'), ROOT = resolve(FILM, '..', '..', '..'), ENGINE = join(ROOT, 'engine');
const req = createRequire(join(ENGINE, 'package.json')); const { build } = req('esbuild'); const { chromium } = req('playwright-core');
const out = join(FILM, 'out', 'sheets'); mkdirSync(join(out, 'frames'), { recursive: true });
const args = process.argv.slice(2), frames = []; for (let i = 0; i < args.length; i++) if (args[i] === '--frame') { frames.push(args[i + 1]); args.splice(i, 2); i--; }
const stub = f => join(HERE, 'animatic_stub', f);
const r = await build({ entryPoints: [join(HERE, 'sheets_page.js')], bundle: true, format: 'iife', write: false, target: 'chrome120',
  alias: { engine: join(ENGINE, 'src') }, nodePaths: [join(ENGINE, 'node_modules')], loader: { '.png': 'dataurl', '.jpg': 'dataurl', '.json': 'json' }, logLevel: 'error',
  plugins: [{ name: 'fallbacks', setup(b) { b.onResolve({ filter: /animatic[\\/](words|timing)\.json$/ }, a => { const f = resolve(a.resolveDir, a.path); return { path: existsSync(f) ? f : stub(a.path.split(/[\\/]/).pop()) }; }); } }] });
const html = join(out, 'sheets.html');
writeFileSync(html, `<!doctype html><meta charset="utf-8"><body style="margin:0;background:#111"><canvas id="c"></canvas><script>${r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')}</script>`);
let browser; try { browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); } catch { browser = await chromium.launch(); }
const page = await browser.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await page.goto(pathToFileURL(html).href); await page.waitForTimeout(1500);
const names = await page.evaluate(() => Object.keys(window.SHEETS)), want = frames.length && !args.length ? [] : args.length ? args : names;
const snap = async (fn, arg) => { for (let k = 0; k < 40; k++) { const ok = await page.evaluate(fn, arg); if (ok) break; await page.waitForTimeout(250); }   // пока плейты и слои грузятся — кадр пустой
  return Buffer.from(await page.evaluate(() => document.getElementById('c').toDataURL('image/png').split(',')[1]), 'base64'); };
for (const n of want) { if (!names.includes(n)) { console.error('нет листа', n); continue; }
  const b = await snap(n => { const c = document.getElementById('c'); return window.SHEETS[n](c); }, n); writeFileSync(join(out, n + '.png'), b);
  const sz = await page.evaluate(() => [document.getElementById('c').width, document.getElementById('c').height]); console.log(n + '.png', sz.join('x'));
  const gi = await page.evaluate(n => (window.GAPS_INFO || {})[n], n); if (gi) console.log('  ' + gi.join('\n  '));
  const info = await page.evaluate(() => [window.LOC_INFO, window.PLAYER_INFO]); if (/^locations/.test(n) && info[0]) console.log('  яркость кадров:', info[0].join(', ')); if (n === 'player_frames' && info[1]) console.log('  ' + info[1].join('\n  ')); }
for (const f of frames) { const [name, view] = f.split(':'); const b = await snap(([n, v]) => window.FRAME(document.getElementById('c'), n, v), [name, view || null]); writeFileSync(join(out, 'frames', name + (view ? '_' + view : '') + '.png'), b); console.log('frames/' + name + (view ? '_' + view : '') + '.png'); }
if (errs.length) { console.error('ошибки страницы:', [...new Set(errs)].slice(0, 12)); process.exitCode = 1; }
await browser.close();
