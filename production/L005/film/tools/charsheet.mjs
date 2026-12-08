#!/usr/bin/env node
// charsheet.mjs — лист героев L005 (копия L004; в колонке «анфас» — реквизит героя в правой руке, CAST[..][2])
// было: лист героев L004 (чистый 2D, без 3D): все герои chars_L4.js CAST через person() фильма (свет noirShade, руки с локтем,
// ходьба act.walk) — то, что пойдёт в кадр. Копия L003 + лист выражений и проверка ключей выражений.
//   node production/L005/film/tools/charsheet.mjs [--out production/L005/film/out]
// Колонки: анфас · 3/4 говорит · профиль · спина · шаг (профиль) · шаг (3/4) · голова крупно (3/4, свет нуара).
// -> out/charsheet.png (весь лист) + out/charsheet_p<N>.png (страницы по 10 героев) + out/charsheet_faces.png (новые герои × выражения).
// Проверка выражений (баг L003: неизвестный ключ act() молча заменял на neutral = улыбку): каждый ключ FACE_KEYS должен быть в EMO,
// его рот — в MOUTHS/EXTRA_MOUTHS движка, глаза — известного вида; иначе выход с ошибкой.
// Пока нет animatic/ L005 (раскадровка — после озвучки), words.json/timing.json берутся пустыми из tools/animatic_stub.
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const HERE = dirname(fileURLToPath(import.meta.url)), FILM = resolve(HERE, '..'), ROOT = resolve(FILM, '..', '..', '..'), ENGINE = join(ROOT, 'engine');
const req = createRequire(join(ENGINE, 'package.json')); const { build } = req('esbuild'); const { chromium } = req('playwright-core');
const outArg = process.argv.indexOf('--out'); const out = resolve(outArg > 0 ? process.argv[outArg + 1] : join(FILM, 'out')); mkdirSync(out, { recursive: true });
const P = f => JSON.stringify(join(FILM, f).replace(/\\/g, '/'));
// ключи выражений, которыми ставят героев L005 (лицо по смыслу реплики: плохие новости — не улыбка)
const FACE_KEYS = ['neutral', 'talk', 'stone', 'calm', 'smile', 'happy', 'worried', 'sad', 'surprised', 'annoyed', 'shock', 'nervous', 'smug', 'question', 'jawDrop', 'delight'];
const FACE_SHOW = ['stone', 'calm', 'smile', 'happy', 'worried', 'sad', 'surprised', 'annoyed', 'shock', 'smug'];

const code = `
import { CAST } from ${P('chars_L5.js')};
import { person } from ${P('chars_L2.js')};
import { walk } from ${P('act.js')};
import { EMO, MOUTHS, EXTRA_MOUTHS } from 'engine/chars/stickman.js';
const V = { cx: 960, cy: 540, k: 1 };                 // экран = «плейт» 1:1
const LIGHT = [-1, -.45];
const COLS = [['анфас', { view: 'front', facing: 1 }], ['3/4, говорит', { view: 'threeQuarter', facing: 1, mouth: 'open', keys: [[0, 'talk']] }], ['профиль', { view: 'side', facing: -1 }],
  ['спина', { view: 'back', facing: 1 }], ['шаг, профиль', { walk: 'side' }], ['шаг, 3/4', { walk: 'threeQuarter' }]];
function label(x, s, px, py, size, col, align = 'left') { x.font = '700 ' + size + 'px Arial'; x.textAlign = align; x.lineWidth = 6; x.strokeStyle = 'rgba(0,0,0,.75)'; x.strokeText(s, px, py); x.fillStyle = col; x.fillText(s, px, py); }
const ROWS = []; for (const [grp, m] of Object.entries(CAST)) for (const [id, [name, mk, held]] of Object.entries(m)) ROWS.push({ grp, id, name, mk, held });
window.ROWS_N = ROWS.length;
// проверка ключей выражений
const EYES = new Set(['rest', 'lid', 'dot', 'wide', 'wideS', 'closed', 'shut', 'flat', 'down']);
window.faceCheck = keys => keys.map(k => { const e = EMO[k]; if (!e) return k + ': нет в EMO (act() даст neutral — улыбку)';
  const m = e.mouth, ey = Array.isArray(e.eyes) ? e.eyes : [e.eyes];
  if (!e.talk && m && !MOUTHS.includes(m) && !EXTRA_MOUTHS.includes(m)) return k + ': рот ' + m + ' движок не рисует';
  if (ey.some(v => v && !EYES.has(v))) return k + ': глаза ' + e.eyes + ' неизвестны';
  return null; }).filter(Boolean);
window.draw = (canvas, r0, r1) => {
  const CW = 250, CH = 360, LEFT = 250, TOP = 70, HEADW = 300, rows = ROWS.slice(r0, r1), fs = (CH - 50) / 900;
  const W = LEFT + COLS.length * CW + HEADW + 20, H = TOP + rows.length * CH + 10;
  canvas.width = W; canvas.height = H; const x = canvas.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a2530'); g.addColorStop(1, '#17141c'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  label(x, 'L005 — герои «Стикман Нуар» (' + (r0 + 1) + '–' + Math.min(r1, ROWS.length) + ' из ' + ROWS.length + ')', 16, 44, 30, '#FFE9B8');
  COLS.forEach(([n], i) => label(x, n, LEFT + i * CW + CW / 2, TOP - 6, 20, '#d9c79a', 'center'));
  label(x, 'голова, свет нуара', LEFT + COLS.length * CW + HEADW / 2, TOP - 6, 20, '#d9c79a', 'center');
  rows.forEach((R, r) => {
    const y0 = TOP + r * CH, floor = y0 + CH - 24; if (r % 2) { x.fillStyle = 'rgba(255,255,255,.035)'; x.fillRect(0, y0, W, CH); }
    label(x, R.name, 12, y0 + CH / 2 - 12, 21, '#FFE9B8'); label(x, '[' + R.grp + '] ' + R.id, 12, y0 + CH / 2 + 16, 15, '#a89a7a');
    COLS.forEach(([, o], i) => { const C = R.mk(), cx = LEFT + i * CW + CW / 2;
      x.save(); x.beginPath(); x.rect(LEFT + i * CW, y0, CW, CH); x.clip();
      if (o.walk) { const wk = walk(.5, { C, path: [[cx - 110, floor], [cx + 110, floor]], t0: 0, t1: 1, fs, view: o.walk, facing: 1 });
        person(x, V, .5, 0, { C, at: wk.at, fs: wk.fs, view: wk.view, facing: wk.facing, pose: wk.pose, swing: wk.swing, light: LIGHT, shadow: true, sp: '', blinkOff: true }); }
      else person(x, V, .4, 0, { C, at: [cx, floor], fs, light: LIGHT, shadow: true, sp: '', blinkOff: true, keys: o.keys || [[0, 'stone']], ...(i === 0 && R.held ? { heldR: R.held } : {}), ...o });
      x.restore(); });
    const C = R.mk(), cx = LEFT + COLS.length * CW + HEADW / 2, k = 2.1;
    x.save(); x.beginPath(); x.rect(cx - HEADW / 2 + 8, y0 + 8, HEADW - 16, CH - 16); x.clip(); x.fillStyle = '#3a2c20'; x.fillRect(cx - HEADW / 2, y0, HEADW, CH);
    person(x, V, .4, 0, { C, at: [cx + 20, y0 + CH / 2 + 712 * fs * k - 10], fs: fs * k, view: 'threeQuarter', facing: -1, light: [1, -.4], sp: '', blinkOff: true, keys: [[0, 'smile']] });
    x.restore();
  });
  return [W, H];
};
// лист выражений: строки — герои группы grp, колонки — ключи (головы 3/4 крупно, свет нуара)
window.faces = (canvas, grp, keys) => {
  const rows = ROWS.filter(R => R.grp === grp), CW = 200, CH = 230, LEFT = 230, TOP = 64, fs = .42;
  const W = LEFT + keys.length * CW + 10, H = TOP + rows.length * CH + 10; canvas.width = W; canvas.height = H; const x = canvas.getContext('2d');
  x.fillStyle = '#1c1820'; x.fillRect(0, 0, W, H); label(x, 'L005 — выражения новых героев (ключи act(): каждый — в EMO)', 16, 40, 28, '#FFE9B8');
  keys.forEach((k, i) => label(x, k, LEFT + i * CW + CW / 2, TOP - 4, 19, '#d9c79a', 'center'));
  rows.forEach((R, r) => { const y0 = TOP + r * CH; label(x, R.name, 10, y0 + CH / 2, 18, '#FFE9B8');
    keys.forEach((k, i) => { const cx = LEFT + i * CW + CW / 2; x.save(); x.beginPath(); x.rect(LEFT + i * CW + 4, y0 + 4, CW - 8, CH - 8); x.clip();
      x.fillStyle = r % 2 ? '#3a2c20' : '#34281e'; x.fillRect(LEFT + i * CW, y0, CW, CH);
      person(x, V, .6, 0, { C: R.mk(), at: [cx + 10, y0 + CH * .5 + 712 * fs - 20], fs, view: 'threeQuarter', facing: -1, light: [1, -.4], sp: '', blinkOff: true, keys: [[0, k]] });
      x.restore(); }); });
  return [W, H];
};`;
const stub = f => join(HERE, 'animatic_stub', f);
const r = await build({ stdin: { contents: code, resolveDir: FILM, loader: 'js' }, bundle: true, format: 'iife', write: false, target: 'chrome120',
  alias: { engine: join(ENGINE, 'src') }, nodePaths: [join(ENGINE, 'node_modules')], loader: { '.png': 'dataurl', '.jpg': 'dataurl', '.json': 'json' }, logLevel: 'error',
  plugins: [{ name: 'fallbacks', setup(b) {
    // staging/common.js — копия L002 (помощники плейта); animatic/{words,timing}.json — пустые, пока аниматика L005 нет
    b.onResolve({ filter: /staging[\/]common\.js$/ }, a => { const f = resolve(a.resolveDir, a.path); return existsSync(f) ? { path: f } : { path: join(ROOT, 'production/L002/film/staging/common.js') }; });
    b.onResolve({ filter: /animatic[\/](words|timing)\.json$/ }, a => { const f = resolve(a.resolveDir, a.path); return { path: existsSync(f) ? f : stub(a.path.split(/[\/]/).pop()) }; });
  } }] });
const html = join(out, 'charsheet.html');
writeFileSync(html, `<!doctype html><meta charset="utf-8"><body style="margin:0;background:#111"><canvas id="c"></canvas><script>${r.outputFiles[0].text}</script>`);
let browser; try { browser = await chromium.launch({ channel: 'chrome' }); } catch { browser = await chromium.launch(); }
const page = await browser.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
await page.goto(pathToFileURL(html).href);
const bad = await page.evaluate(k => window.faceCheck(k), FACE_KEYS);
console.log(bad.length ? 'ВЫРАЖЕНИЯ — ОШИБКИ:\n  ' + bad.join('\n  ') : `выражения: все ${FACE_KEYS.length} ключей есть в EMO, рты и глаза рисуются (${FACE_KEYS.join(', ')})`);
const N = await page.evaluate(() => window.ROWS_N), PER = 10;
const shot = (a, b) => page.evaluate(([a, b]) => { const c = document.getElementById('c'); const s = window.draw(c, a, b); return [c.toDataURL('image/png').split(',')[1], s]; }, [a, b]);
for (let i = 0, p = 1; i < N; i += PER, p++) { const [d, s] = await shot(i, i + PER); writeFileSync(join(out, `charsheet_p${p}.png`), Buffer.from(d, 'base64')); console.log(`charsheet_p${p}.png`, s.join('x')); }
const [all, size] = await shot(0, N); const file = join(out, 'charsheet.png'); writeFileSync(file, Buffer.from(all, 'base64')); console.log(file, size.join('x'), 'героев', N);
const [fd, fsz] = await page.evaluate(k => { const c = document.getElementById('c'); const s = window.faces(c, 'новые', k); return [c.toDataURL('image/png').split(',')[1], s]; }, FACE_SHOW);
writeFileSync(join(out, 'charsheet_faces.png'), Buffer.from(fd, 'base64')); console.log('charsheet_faces.png', fsz.join('x'));
if (errs.length) { console.error('ошибки страницы:', errs); process.exitCode = 1; }
if (bad.length) process.exitCode = 1;
await browser.close();
