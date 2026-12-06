#!/usr/bin/env node
// POV kit / patch.mjs — ролик хранится КУСКАМИ по N секунд; правка перерисовывает только затронутые куски, склейка — без перекодирования.
//
//   node kit/patch.mjs <film.html> <dir> --import video.mp4     один раз: разрезать готовый полный рендер на куски и запомнить отпечатки кадров
//   node kit/patch.mjs <film.html> <dir> --only 2:10-2:25,5:00  перерисовать куски, в которые попадают эти отрезки/моменты
//   node kit/patch.mjs <film.html> <dir> --auto                 найти изменившиеся куски самому (6 кадров на кусок сверяются с отпечатками) и перерисовать
//   node kit/patch.mjs <film.html> <dir> --all                  перерисовать всё кусками (вместо engine/tools/render.mjs)
//   ... --sound out/sound.wav --out out/final.mp4               после этого склеить куски и подложить звук (секунды, а не минуты)
//   node kit/patch.mjs <film.html> <dir> --grow                 ролик дописан в конец (новая часть): рисуются только новые куски
//   node kit/patch.mjs <film.html> <dir> --from 1:50          длина изменилась после 1:50: куски до него целы, с него — всё заново
//   ... --dry                                                   только показать, какие куски изменились
//   --chunk 10 — длина куска в секундах (задаётся при первом запуске, хранится в <dir>/chunks.json)
// Перед рендером всегда идёт qa (window.QA) — с ошибками куски не рисуются. Длина ролика изменилась (другой timeline) — нужен --all.
import { chromium } from '../../../engine/node_modules/playwright-core/index.mjs';
import { spawn, execFileSync } from 'node:child_process';
import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'node:fs';
import { resolve, join } from 'node:path'; import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2), [pagePath, dir] = args;
const opt = n => { const i = args.indexOf(n); return i < 0 ? undefined : (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true); };
if (!pagePath || !dir) { console.error('usage: node patch.mjs <film.html> <dir> [--import video.mp4 | --only a-b,… | --auto | --all] [--sound wav --out mp4] [--dry]'); process.exit(2); }
mkdirSync(dir, { recursive: true });
const manPath = join(dir, 'chunks.json'), man = existsSync(manPath) ? JSON.parse(readFileSync(manPath, 'utf8')) : { chunk: Number(opt('--chunk') || 10), hashes: {} };
const sec = v => { const p = String(v).trim().split(':').map(Number); return p.length === 2 ? p[0] * 60 + p[1] : p[0]; };
const tc = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(0).padStart(2, '0')}`;
const name = i => join(dir, `c${String(i).padStart(4, '0')}.mp4`);

let b; try { b = await chromium.launch({ channel: 'chrome', args: ['--allow-file-access-from-files'] }); } catch { b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); }
const page = await b.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
await page.goto(pathToFileURL(resolve(pagePath)).href + '?render', { timeout: 180000 });
await page.evaluate(() => window.READY);
const info = await page.evaluate(() => ({ FRAMES: window.FRAMES, FPS: window.FPS }));
if (!info.FRAMES) { console.error('страница не дала FRAMES/FPS', errs); await b.close(); process.exit(1); }
const per = Math.round(man.chunk * info.FPS), n = Math.ceil(info.FRAMES / per);
const grow = opt('--grow') && man.frames && info.FRAMES > man.frames;   // ролик дописан в конец (следующая часть): старые куски целы, рисуем последний неполный и новые
if (man.frames && man.frames !== info.FRAMES && !opt('--all') && !grow && !opt('--from')) { console.error(`длина ролика изменилась (${man.frames} → ${info.FRAMES} кадров): куски сдвинулись, нужен --all`); await b.close(); process.exit(1); }

// отпечаток кадра: картинка 48×27, цвета огрублены — мелкий шум видеокарты не считается изменением
const finger = f => page.evaluate(f => { window.draw(f); const s = document.querySelector('canvas'), c = document.createElement('canvas'); c.width = 48; c.height = 27; const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(s, 0, 0, 48, 27); const d = x.getImageData(0, 0, 48, 27).data; let out = ''; for (let i = 0; i < d.length; i += 4) out += String.fromCharCode(48 + (d[i] >> 4), 48 + (d[i + 1] >> 4), 48 + (d[i + 2] >> 4)); return out; }, f);
const samples = i => { const a = i * per, len = Math.min(per, info.FRAMES - a); return [.04, .22, .4, .58, .76, .94].map(k => a + Math.min(len - 1, Math.floor(len * k))); };
const prints = async i => { const r = []; for (const f of samples(i)) r.push(await finger(f)); return r; };
const differs = (a, b) => { if (!a || !b || a.length !== b.length) return true; for (let k = 0; k < a.length; k++) { let d = 0; for (let j = 0; j < a[k].length; j++) if (Math.abs(a[k].charCodeAt(j) - b[k].charCodeAt(j)) > 1) d++; if (d > 6) return true; } return false; };

let todo = [];
if (opt('--import')) {
  console.log(`режу ${opt('--import')} на куски по ${man.chunk} с…`);
  // каждый кусок режется отдельно и ровно по кадрам (сегментатор ffmpeg режет по своим ключевым кадрам — границы плывут)
  for (let i = 0; i < n; i++) { const a = i * per, len = Math.min(per, info.FRAMES - a);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', (a / info.FPS).toFixed(4), '-i', String(opt('--import')), '-frames:v', String(len), '-an', '-c:v', 'libx264', '-crf', '19', '-pix_fmt', 'yuv420p', name(i)], { stdio: 'inherit' }); }
  for (let i = 0; i < n; i++) { man.hashes[i] = await prints(i); if (i % 10 === 0) console.log(`отпечатки ${i}/${n}`); }
} else if (opt('--all')) { todo = [...Array(n).keys()]; man.hashes = {}; }
else if (grow || (opt('--from') && man.frames !== info.FRAMES)) { const from = opt('--from') ? Math.floor(parseFloat(String(opt('--from')).split(':').reduce((m, x) => m * 60 + +x, 0)) / man.chunk) : Math.floor(man.frames / per); todo = [...Array(n - from).keys()].map(k => k + from).concat(String(opt('--only') || '') ? [] : []); console.log(`часть дописана: старые куски 0–${from - 1} не трогаю`); }
else {
  if (opt('--only')) for (const r of String(opt('--only')).split(',')) { const [a, z] = r.split('-'), t0 = sec(a), t1 = z === undefined ? t0 : sec(z); for (let i = Math.floor(t0 * info.FPS / per); i <= Math.min(n - 1, Math.floor(t1 * info.FPS / per)); i++) if (!todo.includes(i)) todo.push(i); }
  if (opt('--auto')) for (let i = 0; i < n; i++) { if (todo.includes(i)) continue; if (!existsSync(name(i)) || differs(man.hashes[i], await prints(i))) todo.push(i); }
  for (let i = 0; i < n; i++) if (!existsSync(name(i)) && !todo.includes(i)) todo.push(i);
  todo.sort((a, b) => a - b);
}
if (todo.length) console.log(`к перерисовке ${todo.length} из ${n} кусков: ${todo.map(i => tc(i * man.chunk) + '–' + tc(Math.min((i + 1) * man.chunk, info.FRAMES / info.FPS))).join(', ')}`);
else if (!opt('--import')) console.log('изменившихся кусков нет');

if (todo.length && !opt('--dry')) {
  const qa = await page.evaluate(() => (typeof window.QA === 'function' ? window.QA() : []));
  if (qa.length) { console.error(`QA: ${qa.length} проблем(ы) — рендер запрещён\n  ✗ ` + qa.join('\n  ✗ ')); await b.close(); process.exit(1); }
  const grab = f => page.evaluate(f => { window.draw(f); return document.querySelector('canvas').toDataURL('image/jpeg', .93).split(',')[1]; }, f);
  const t0 = Date.now(); let done = 0;
  for (const i of todo) {
    const a = i * per, z = Math.min(info.FRAMES, a + per);
    await page.evaluate(([a]) => { for (let f = Math.max(0, a - 12); f < a; f++) window.draw(f); }, [a]);   // разгон: состояние героев (смена вида) как при сплошном рендере
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(info.FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '19', name(i)], { stdio: ['pipe', 'inherit', 'inherit'] });
    const closed = new Promise(r => ff.on('close', r)); ff.stdin.on('error', () => {});
    for (let f = a; f < z; f++) if (!ff.stdin.write(Buffer.from(await grab(f), 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    ff.stdin.end(); if (await closed !== 0) { console.error('ffmpeg упал на куске', i); await b.close(); process.exit(1); }
    man.hashes[i] = await prints(i); done++;
    man.frames = info.FRAMES; man.fps = info.FPS; writeFileSync(manPath, JSON.stringify(man));
    if (done % 5 === 0 || done === todo.length) console.log(`кусок ${done}/${todo.length}, прошло ${Math.round((Date.now() - t0) / 1000)} с`);
  }
}
man.frames = info.FRAMES; man.fps = info.FPS; if (!opt('--dry')) writeFileSync(manPath, JSON.stringify(man));
await b.close();

if (opt('--out') && !opt('--dry')) {
  const list = join(dir, 'list.txt'); writeFileSync(list, [...Array(n).keys()].map(i => `file '${resolve(name(i)).replace(/\\/g, '/')}'`).join('\n'));
  const snd = opt('--sound');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, ...(snd ? ['-i', String(snd)] : []), '-map', '0:v', ...(snd ? ['-map', '1:a', '-c:a', 'aac', '-b:a', '320k', '-shortest'] : []), '-c:v', 'copy', '-movflags', '+faststart', String(opt('--out'))], { stdio: 'inherit' });
  console.log(`склеено → ${opt('--out')}`);
}
