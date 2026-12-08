#!/usr/bin/env node
// аудит героев: node production/L007/film/assets/audit/make.mjs <метка: before|after>  → out/<метка>/<герой>__<фаза>.png (1080×1080) и sheet_<герой>.jpg (3×3)
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = resolve(HERE, '..', '..', '..', '..', '..'), T = join(ROOT, 'engine', 'tools'), label = process.argv[2] || 'after', OUT = join(HERE, 'out', label);
const only = process.argv[3] ? process.argv[3].split(',') : null;
const node = (...a) => execFileSync(process.execPath, a, { stdio: 'inherit' }), ff = (...a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a], { stdio: 'inherit' });
mkdirSync(OUT, { recursive: true });
node(join(T, 'build.mjs'), HERE, '--no-minify');
const src = readFileSync(join(HERE, 'film.js'), 'utf8');
// имена — тем же порядком, что SHOTS
const heroes = [...src.matchAll(/\['(\w+)', CH\.\w+\(\), [^\]]*?, (\d)(?:, (\d))?\]/g)].map(m => [m[1], +m[2], +(m[3] || 0)]);
const PH = s => ['front', 'talk_open', s ? 'shout' : 'talk_O', 'tq_left', 'tq_right', 'side', 'turn_pose', 'side_left', 'back'];
const arms = [...src.matchAll(/^  \['(\w+)', \(c, t\) =>/gm)].map(m => 'arms__' + m[1]);
const NAMES = [...heroes.flatMap(([n, b, s]) => PH(s).filter(p => b || p !== 'back').map(p => n + '__' + p)), ...arms];
const idx = NAMES.map((n, i) => [n, i]).filter(([n]) => !only || only.includes(n.split('__')[0]));
node(join(T, 'render.mjs'), join(HERE, 'out', 'film.html'), join(OUT, 'st'), '--stills', idx.map(([, i]) => (i + .5) + 's').join(','), '--png');
for (const [name, i] of idx) { const f = join(OUT, `st-${String(Math.round((i + .5) * 30)).padStart(4, '0')}.png`); ff('-i', f, '-vf', 'crop=1080:1080:420:0', join(OUT, name + '.png')); rmSync(f); }
const groups = {}; for (const [n] of idx) (groups[n.split('__')[0]] ||= []).push(n);
for (const [g, ns] of Object.entries(groups)) ff(...ns.flatMap(n => ['-i', join(OUT, n + '.png')]), '-filter_complex', ns.map((_, i) => `[${i}]scale=640:640[c${i}]`).join(';') + ';' + ns.map((_, i) => `[c${i}]`).join('') + `xstack=inputs=${ns.length}:layout=` + ns.map((_, i) => `${(i % 3) * 640}_${Math.floor(i / 3) * 640}`).join('|') + ':fill=black', '-frames:v', '1', '-q:v', '2', join(OUT, `sheet_${g}.jpg`));
console.log('готово', OUT, idx.length);
