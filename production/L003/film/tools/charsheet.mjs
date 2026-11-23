#!/usr/bin/env node
// charsheet.mjs — лист героев L003 (чистый 2D, без 3D): все герои chars_L3.js CAST через person() фильма (свет noirShade, руки с локтем,
// ходьба act.walk) — то, что пойдёт в кадр.
//   node production/L003/film/tools/charsheet.mjs [--out production/L003/film/out]
// Колонки: анфас · 3/4 говорит · профиль · спина · шаг (профиль) · шаг (3/4) · голова крупно (3/4, свет нуара).
// -> out/charsheet.png (весь лист) + out/charsheet_p<N>.png (страницы по группам для просмотра в полный размер).
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const HERE = dirname(fileURLToPath(import.meta.url)), FILM = resolve(HERE, '..'), ROOT = resolve(FILM, '..', '..', '..'), ENGINE = join(ROOT, 'engine');
const req = createRequire(join(ENGINE, 'package.json')); const { build } = req('esbuild'); const { chromium } = req('playwright-core');
const outArg = process.argv.indexOf('--out'); const out = resolve(outArg > 0 ? process.argv[outArg + 1] : join(FILM, 'out')); mkdirSync(out, { recursive: true });
const P = f => JSON.stringify(join(FILM, f).replace(/\\/g, '/'));

const code = `
import { CAST } from ${P('chars_L3.js')};
import { person } from ${P('chars_L2.js')};
import { walk } from ${P('act.js')};
const V = { cx: 960, cy: 540, k: 1 };                 // экран = «плейт» 1:1
const LIGHT = [-1, -.45];
const COLS = [['анфас', { view: 'front', facing: 1 }], ['3/4, говорит', { view: 'threeQuarter', facing: 1, mouth: 'open', keys: [[0, 'talk']] }], ['профиль', { view: 'side', facing: -1 }],
  ['спина', { view: 'back', facing: 1 }], ['шаг, профиль', { walk: 'side' }], ['шаг, 3/4', { walk: 'threeQuarter' }]];
function label(x, s, px, py, size, col, align = 'left') { x.font = '700 ' + size + 'px Arial'; x.textAlign = align; x.lineWidth = 6; x.strokeStyle = 'rgba(0,0,0,.75)'; x.strokeText(s, px, py); x.fillStyle = col; x.fillText(s, px, py); }
const ROWS = []; for (const [grp, m] of Object.entries(CAST)) for (const [id, [name, mk]] of Object.entries(m)) ROWS.push({ grp, id, name, mk });
window.ROWS_N = ROWS.length;
window.draw = (canvas, r0, r1) => {
  const CW = 250, CH = 360, LEFT = 250, TOP = 70, HEADW = 300, rows = ROWS.slice(r0, r1), fs = (CH - 50) / 900;
  const W = LEFT + COLS.length * CW + HEADW + 20, H = TOP + rows.length * CH + 10;
  canvas.width = W; canvas.height = H; const x = canvas.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a2530'); g.addColorStop(1, '#17141c'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  label(x, 'L003 — герои «Стикман Нуар» (' + (r0 + 1) + '–' + Math.min(r1, ROWS.length) + ' из ' + ROWS.length + ')', 16, 44, 30, '#FFE9B8');
  COLS.forEach(([n], i) => label(x, n, LEFT + i * CW + CW / 2, TOP - 6, 20, '#d9c79a', 'center'));
  label(x, 'голова, свет нуара', LEFT + COLS.length * CW + HEADW / 2, TOP - 6, 20, '#d9c79a', 'center');
  rows.forEach((R, r) => {
    const y0 = TOP + r * CH, floor = y0 + CH - 24; if (r % 2) { x.fillStyle = 'rgba(255,255,255,.035)'; x.fillRect(0, y0, W, CH); }
    label(x, R.name, 12, y0 + CH / 2 - 12, 21, '#FFE9B8'); label(x, '[' + R.grp + '] ' + R.id, 12, y0 + CH / 2 + 16, 15, '#a89a7a');
    COLS.forEach(([, o], i) => { const C = R.mk(), cx = LEFT + i * CW + CW / 2;
      x.save(); x.beginPath(); x.rect(LEFT + i * CW, y0, CW, CH); x.clip();
      if (o.walk) { const wk = walk(.5, { C, path: [[cx - 110, floor], [cx + 110, floor]], t0: 0, t1: 1, fs, view: o.walk, facing: 1 });
        person(x, V, .5, 0, { C, at: wk.at, fs: wk.fs, view: wk.view, facing: wk.facing, pose: wk.pose, swing: wk.swing, light: LIGHT, shadow: true, sp: '', blinkOff: true }); }
      else person(x, V, .4, 0, { C, at: [cx, floor], fs, light: LIGHT, shadow: true, sp: '', blinkOff: true, keys: o.keys || [[0, 'neutral']], ...o });
      x.restore(); });
    const C = R.mk(), cx = LEFT + COLS.length * CW + HEADW / 2, k = 2.1;
    x.save(); x.beginPath(); x.rect(cx - HEADW / 2 + 8, y0 + 8, HEADW - 16, CH - 16); x.clip(); x.fillStyle = '#3a2c20'; x.fillRect(cx - HEADW / 2, y0, HEADW, CH);
    person(x, V, .4, 0, { C, at: [cx + 20, y0 + CH / 2 + 712 * fs * k - 10], fs: fs * k, view: 'threeQuarter', facing: -1, light: [1, -.4], sp: '', blinkOff: true, keys: [[0, 'smile']] });
    x.restore();
  });
  return [W, H];
};`;
const r = await build({ stdin: { contents: code, resolveDir: FILM, loader: 'js' }, bundle: true, format: 'iife', write: false, target: 'chrome120',
  alias: { engine: join(ENGINE, 'src') }, nodePaths: [join(ENGINE, 'node_modules')], loader: { '.png': 'dataurl', '.jpg': 'dataurl', '.json': 'json' }, logLevel: 'error',
  // staging/ — зона агента локаций: пока там нет common.js, берётся та же копия из L002 (помощники плейта; герои от неё не зависят)
  plugins: [{ name: 'staging-fallback', setup(b) { b.onResolve({ filter: /staging[\/]common\.js$/ }, a => { const f = resolve(a.resolveDir, a.path); return existsSync(f) ? { path: f } : { path: join(ROOT, 'production/L002/film/staging/common.js') }; }); } }] });
const html = join(out, 'charsheet.html');
writeFileSync(html, `<!doctype html><meta charset="utf-8"><body style="margin:0;background:#111"><canvas id="c"></canvas><script>${r.outputFiles[0].text}</script>`);
let browser; try { browser = await chromium.launch({ channel: 'chrome' }); } catch { browser = await chromium.launch(); }
const page = await browser.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
await page.goto(pathToFileURL(html).href);
const N = await page.evaluate(() => window.ROWS_N), PER = 10;
const shot = (a, b) => page.evaluate(([a, b]) => { const c = document.getElementById('c'); const s = window.draw(c, a, b); return [c.toDataURL('image/png').split(',')[1], s]; }, [a, b]);
for (let i = 0, p = 1; i < N; i += PER, p++) { const [d, s] = await shot(i, i + PER); writeFileSync(join(out, `charsheet_p${p}.png`), Buffer.from(d, 'base64')); console.log(`charsheet_p${p}.png`, s.join('x')); }
const [all, size] = await shot(0, N); const file = join(out, 'charsheet.png'); writeFileSync(file, Buffer.from(all, 'base64')); console.log(file, size.join('x'), 'героев', N);
if (errs.length) { console.error('ошибки страницы:', errs); process.exitCode = 1; }
await browser.close();
