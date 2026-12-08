#!/usr/bin/env node
// make.mjs — проверочные стиллы ассетов сцены 1: плейты raw → bg_*.png (Lanczos 1920×1080), сборка film.js,
// стилл на каждый ассет (середина его секунды), кропы 1080×1080 героев/реквизита, лист out/sheet_assets.jpg.
//   node production/L007/scene1/assets/make.mjs
import { execFileSync } from 'node:child_process';
import { renameSync, rmSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = resolve(HERE, '..', '..', '..', '..'), T = join(ROOT, 'engine', 'tools'), OUT = join(HERE, 'out'), html = join(OUT, 'film.html');
const node = (...a) => execFileSync(process.execPath, a, { stdio: 'inherit' }), ff = (...a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a], { stdio: 'inherit' });
for (const n of ['golddoor', 'studydoor', 'farm', 'opera']) { const src = join(HERE, 'plates', 'gpt', 'raw', n + '.png'), to = join(HERE, 'plates', `bg_${n}.png`);
  if (!existsSync(to) || process.argv.includes('--plates')) ff('-i', src, '-vf', 'scale=1920:1080:flags=lanczos', to); }
const NAMES = ['plate_golddoor', 'plate_studydoor', 'plate_farm', 'plate_opera', 'crop_broker_side', 'crop_broker_back', 'crop_boy', 'crop_thug', 'crop_farm_adults',
  'crop_ledger', 'crop_telegraph', 'crop_envelope', 'crop_greenbacks', 'crop_counter', 'crop_date_title', 'crop_chapter_title'];   // порядок = SHOTS в film.js
node(join(T, 'build.mjs'), HERE);
node(join(T, 'render.mjs'), html, join(OUT, 'st'), '--stills', NAMES.map((_, i) => (i + .5) + 's').join(','), '--png');
NAMES.forEach((name, i) => { const f = join(OUT, `st-${String(Math.round((i + .5) * 30)).padStart(4, '0')}.png`), to = join(OUT, name + '.png'); if (existsSync(to)) rmSync(to);
  if (name.startsWith('crop_')) { ff('-i', f, '-vf', 'crop=1080:1080:420:0', to); rmSync(f); } else renameSync(f, to); });
const crops = NAMES.filter(n => n.startsWith('crop_'));
ff(...crops.flatMap(n => ['-i', join(OUT, n + '.png')]), '-filter_complex', crops.map((_, i) => `[${i}]scale=360:360[c${i}]`).join(';') + ';' + crops.map((_, i) => `[c${i}]`).join('') + `xstack=inputs=${crops.length}:layout=` +
  crops.map((_, i) => `${(i % 4) * 360}_${Math.floor(i / 4) * 360}`).join('|') + ':fill=black', '-frames:v', '1', '-q:v', '3', join(OUT, 'sheet_assets.jpg'));
console.log('готово:', OUT);
