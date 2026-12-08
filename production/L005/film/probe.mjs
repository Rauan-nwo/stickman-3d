// film/probe.mjs — кадры и телеметрия для QA движений (qa.py strips / qa.py motion). Рендер — в браузере, через общие слоты (slots.mjs).
//   node production/L005/film/probe.mjs <film.html> <папка> --shots 34,37,70 [--around] [--img jpg|png|none] [--set k=v ...]
//   node production/L005/film/probe.mjs <film.html> <папка> --frames 2467-2480,2500
// --around — по 10 кадров вокруг каждого события плана (s.ev, рывок, вип-пан: −4…+5), иначе — все кадры плана.
// Пишет <папка>/F-<кадр>.jpg и <папка>/tl.json { frames: { F: [записи] }, shots: { F: n } }. Записи телеметрии (window.__TL):
//   { k: 'p' } герой: голова, ступни, кисти, цели кистей (reqL/reqR — дальше длины руки => кисть не дотянулась), вид, рот;
//   { k: 'h' } предмет в кисти (act.held): кисть и точка хвата; { k: 'i' } предмет (act.track/plane.item): точка и состояние;
//   { k: 'arm' } рука во вставке; { k: 's' } заглушка ядра (figure, split, prop, lamp, plate, 3d, board-photo, lower-third).
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from '../../../engine/node_modules/playwright-core/index.mjs';
import { acquire } from '../../L001/film/slots.mjs';

const D = dirname(fileURLToPath(import.meta.url)), timing = JSON.parse(readFileSync(join(D, '../animatic/timing.json'), 'utf8'));
const args = process.argv.slice(2), [html, out] = args, opt = k => { const i = args.indexOf(k); return i < 0 ? null : args[i + 1]; };
const sets = args.map((a, i) => (a === '--set' ? args[i + 1] : null)).filter(Boolean), img = opt('--img') || 'jpg';
if (!html || !out) { console.error('usage: probe.mjs <film.html> <dir> --shots 34,37 [--around] | --frames a-b,c'); process.exit(1); }
const f0 = s => Math.ceil(s.start * 30 - 1e-6), f1 = s => Math.ceil(s.end * 30 - 1e-6);
const list = new Set(), shotOf = {};
if (opt('--shots')) for (const n of opt('--shots').split(',').map(Number)) {
  const s = timing.shots.find(q => q.n === n); if (!s) { console.error('нет плана', n); continue; }
  if (args.includes('--around')) {
    const ev = [...(s.ev || []).map(e => e.t), ...(s.snap != null ? [s.snap] : []), ...(s.whip ? [s.whip.t] : [])];
    if (!ev.length) ev.push(s.dur * .5);
    for (const t of ev) { const F = Math.round((s.start + t) * 30); for (let k = -4; k <= 5; k++) if (F + k >= f0(s) && F + k < f1(s)) list.add(F + k); }
  } else for (let F = f0(s); F < f1(s); F++) list.add(F);
}
if (opt('--frames')) for (const part of opt('--frames').split(',')) { const [a, b] = part.split('-').map(Number); for (let F = a; F <= (b ?? a); F++) list.add(F); }
const frames = [...list].sort((a, b) => a - b);
for (const F of frames) { const s = timing.shots.find(q => F >= f0(q) && F < f1(q)); if (s) shotOf[F] = s.n; }
mkdirSync(out, { recursive: true });
const rel = await acquire('probe ' + out);
let browser; try { browser = await chromium.launch({ channel: 'chrome', args: ['--allow-file-access-from-files'] }); } catch { browser = await chromium.launch({ args: ['--allow-file-access-from-files'] }); }
const page = await browser.newPage(), errs = [];
page.on('pageerror', e => errs.push(e.message));
await page.goto(pathToFileURL(resolve(html)).href + '?render&tl=1' + sets.map(s => '&' + s).join(''), { timeout: 180000 });
const TL = {};
for (const F of frames) {
  const r = await page.evaluate(async ([F, img]) => { window.__TLON = true; window.__TL = []; window.draw(F); const c = document.querySelector('canvas');
    return { tl: window.__TL, b64: img === 'none' ? null : c.toDataURL(img === 'png' ? 'image/png' : 'image/jpeg', .92).split(',')[1] }; }, [F, img]);
  TL[F] = r.tl; if (r.b64) writeFileSync(join(out, `F-${String(F).padStart(5, '0')}.${img === 'png' ? 'png' : 'jpg'}`), Buffer.from(r.b64, 'base64'));
}
await browser.close(); rel();
writeFileSync(join(out, 'tl.json'), JSON.stringify({ html, frames: TL, shots: shotOf }));
if (errs.length) console.error('ошибки страницы:', [...new Set(errs)].slice(0, 5));
console.log(`кадров ${frames.length} -> ${out}`);
