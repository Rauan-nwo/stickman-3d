#!/usr/bin/env node
// аудит слоёв: node production/L007/film/assets/audit_layers/make.mjs <before|after> [герой,герой] → out/<метка>/<герой>__<фаза>.png (1080×1080), sheet_<герой>.jpg (4 в ряд по 540)
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = resolve(HERE, '..', '..', '..', '..', '..'), T = join(ROOT, 'engine', 'tools'), label = process.argv[2] || 'after', OUT = join(HERE, 'out', label);
const only = process.argv[3] ? process.argv[3].split(',') : null;
const node = (...a) => execFileSync(process.execPath, a, { stdio: 'inherit' }), ff = (...a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a], { stdio: 'inherit' });
mkdirSync(OUT, { recursive: true });
node(join(T, 'build.mjs'), HERE, '--no-minify');
const src = readFileSync(join(HERE, 'film.js'), 'utf8');
const heroes = [...src.matchAll(/\['(\w+)', CH\.\w+\([^)]*\), /g)].map(m => m[1]);
const PH = ['stand_tq', 'stand_back', 'walk_side_0', 'walk_side_25', 'walk_side_50', 'walk_side_75', 'walk_back_25', 'walk_back_75', 'walk_front_25', 'seat_back_desk', 'back_reach_front', 'back_hand_hat', 'tilt_turn'];
const misc = [...src.matchAll(/^  \['(\w+)', \(c, t\) =>/gm)].map(m => 'misc__' + m[1]);
const NAMES = [...heroes.flatMap(n => PH.map(p => n + '__' + p)), ...misc];
const idx = NAMES.map((n, i) => [n, i]).filter(([n]) => !only || only.includes(n.split('__')[0]));
node(join(T, 'render.mjs'), join(HERE, 'out', 'film.html'), join(OUT, 'st'), '--stills', idx.map(([, i]) => (i + .5) + 's').join(','), '--png');
for (const [name, i] of idx) { const f = join(OUT, `st-${String(Math.round((i + .5) * 30)).padStart(4, '0')}.png`); ff('-i', f, '-vf', 'crop=1080:1080:420:0', join(OUT, name + '.png')); rmSync(f); }
const groups = {}; for (const [n] of idx) (groups[n.split('__')[0]] ||= []).push(n);
for (const [g, ns] of Object.entries(groups)) { const cols = g === 'misc' ? 3 : 5, tw = g === 'misc' ? 640 : 400; ff(...ns.flatMap(n => ['-i', join(OUT, n + '.png')]), '-filter_complex', ns.map((_, i) => `[${i}]scale=${tw}:${tw}[c${i}]`).join(';') + ';' + ns.map((_, i) => `[c${i}]`).join('') + `xstack=inputs=${ns.length}:layout=` + ns.map((_, i) => `${(i % cols) * tw}_${Math.floor(i / cols) * tw}`).join('|') + ':fill=black', '-frames:v', '1', '-q:v', '2', join(OUT, `sheet_${g}.jpg`)); }
console.log('готово', OUT, idx.length);
