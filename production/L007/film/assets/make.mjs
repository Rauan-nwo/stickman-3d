#!/usr/bin/env node
// make.mjs — проверка ассетов фильма L007: плейты raw → plates/bg_*.png (Lanczos 1920×1080), сборка film.js, стилл на каждый ассет (середина его секунды),
// кропы 1080×1080 героев (ch_*), полные кадры плейтов (plate_*) и графики/реквизита (gr_*, pr_*), сводные листы out/sheet_plates.jpg, sheet_chars.jpg, sheet_props.jpg.
//   node production/L007/film/assets/make.mjs            (около минуты)
//   node production/L007/film/assets/make.mjs --plates   заново растянуть плейты из plates/gpt/raw/
import { execFileSync } from 'node:child_process';
import { renameSync, rmSync, existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = resolve(HERE, '..', '..', '..', '..'), T = join(ROOT, 'engine', 'tools'), OUT = join(HERE, 'out'), html = join(OUT, 'film.html');
const node = (...a) => execFileSync(process.execPath, a, { stdio: 'inherit' }), ff = (...a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a], { stdio: 'inherit' });
for (const f of readdirSync(join(HERE, 'plates', 'gpt', 'raw'))) { const n = f.replace(/\.png$/, ''), to = join(HERE, 'plates', `bg_${n}.png`);
  if (!existsSync(to) || process.argv.includes('--plates')) ff('-i', join(HERE, 'plates', 'gpt', 'raw', f), '-vf', 'scale=1920:1080:flags=lanczos', to); }
// порядок = SHOTS в film.js (строки «  ['имя'»; сгенерированные группы — по маркерам)
const NAMES = []; for (const l of readFileSync(join(HERE, 'film.js'), 'utf8').split('\n')) { const m = l.match(/^\s{2}\['(\w+)'/); if (m) NAMES.push(m[1]);
  else if (l.includes("'ch_extras_'")) for (let i = 1; i <= 5; i++) NAMES.push('ch_extras_' + i); else if (l.includes("'gr_chapter_'")) for (let i = 2; i <= 5; i++) NAMES.push('gr_chapter_' + i); }
node(join(T, 'build.mjs'), HERE);
node(join(T, 'render.mjs'), html, join(OUT, 'st'), '--stills', NAMES.map((_, i) => (i + .5) + 's').join(','), '--png');
NAMES.forEach((name, i) => { const f = join(OUT, `st-${String(Math.round((i + .5) * 30)).padStart(4, '0')}.png`), to = join(OUT, name + '.png'); if (existsSync(to)) rmSync(to);
  if (name.startsWith('ch_')) { ff('-i', f, '-vf', 'crop=1080:1080:420:0', to); rmSync(f); } else renameSync(f, to); });
const sheet = (names, out, tw, th, cols) => ff(...names.flatMap(n => ['-i', join(OUT, n + '.png')]), '-filter_complex', names.map((_, i) => `[${i}]scale=${tw}:${th}[c${i}]`).join(';') + ';' + names.map((_, i) => `[c${i}]`).join('') +
  `xstack=inputs=${names.length}:layout=` + names.map((_, i) => `${(i % cols) * tw}_${Math.floor(i / cols) * th}`).join('|') + ':fill=black', '-frames:v', '1', '-q:v', '3', join(OUT, out));
sheet(NAMES.filter(n => n.startsWith('plate_')), 'sheet_plates.jpg', 640, 360, 4);
sheet(NAMES.filter(n => n.startsWith('ch_')), 'sheet_chars.jpg', 360, 360, 8);
sheet(NAMES.filter(n => /^(gr|pr)_/.test(n)), 'sheet_props.jpg', 480, 270, 6);
console.log('готово:', OUT, NAMES.length, 'стиллов');
