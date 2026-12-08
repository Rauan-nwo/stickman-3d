#!/usr/bin/env node
// make.mjs — сцена 1 L007: сборка film.js → ../out/scene1_silent.mp4 → сведение с ../sound/scene1_mix.wav → ../out/scene1_v2.mp4;
// листы QA fps=2 3×3 (../out/qa/qa_*.jpg) и кропы 1080×1080 героев (../out/qa/crop_*.png).
//   node production/L007/scene1/film/make.mjs [--qa-only] [--no-video]
import { execFileSync } from 'node:child_process';
import { mkdirSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = resolve(HERE, '..', '..', '..', '..'), T = join(ROOT, 'engine', 'tools');
const OUT = resolve(HERE, '..', 'out'), QA = join(OUT, 'qa'), html = join(HERE, 'out', 'film.html'), SIL = join(OUT, 'scene1_silent.mp4'), MIX = resolve(HERE, '..', 'sound', 'scene1_mix.wav');
const node = (...a) => execFileSync(process.execPath, a, { stdio: 'inherit' }), ff = (...a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a], { stdio: 'inherit' });
mkdirSync(QA, { recursive: true });
const qaOnly = process.argv.includes('--qa-only');
if (!qaOnly) { node(join(T, 'build.mjs'), HERE); if (!process.argv.includes('--no-video')) node(join(T, 'render.mjs'), html, SIL); }
if (existsSync(MIX) && existsSync(SIL)) ff('-i', SIL, '-i', MIX, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', join(OUT, 'scene1_v2.mp4'));
// листы: 2 кадра/с, 3×3 (4.5 с на лист)
for (const f of readdirSync(QA)) if (/^qa_|^crop_/.test(f)) rmSync(join(QA, f));
ff('-i', SIL, '-vf', 'fps=2,scale=640:360,tile=3x3', join(QA, 'qa_%02d.jpg'));   // лист N = секунды (N−1)·4.5 … N·4.5
// кропы 1080×1080: [имя, секунда, x левого края]
const CROPS = [['p01_fisk', 3.5, 840], ['p02_shouters', 7.4, 0], ['p03a_fisk', 9.8, 840], ['p03b_hand', 10.9, 500], ['p04_door', 15.8, 420],
  ['p05_gould', 18.0, 300], ['p05_broker', 18.0, 840], ['p06_gould_sell', 24.6, 120], ['p06_broker_take', 24.1, 700], ['p06_broker_ask', 25.7, 700], ['p06_gould_quiet', 26.8, 120],
  ['p07a_split', 28.4, 420], ['p07b_grant', 31.3, 840], ['p08a_gould', 34.2, 400], ['p08b_door', 35.6, 420], ['p09_clock', 38.6, 840], ['p09_wide', 41.5, 420], ['p10_board', 43.8, 420],
  ['p11_boy', 47.0, 420], ['p11_boy_look', 50.2, 600], ['p11_adults', 47.0, 0], ['p12a_money', 53.5, 840], ['p12a_turn', 58.0, 700], ['p12a_any', 59.5, 700], ['p12b_ledger', 61.5, 420],
  ['p12c_dinner', 64.6, 420], ['p12d_julia', 66.7, 420], ['p12e_key', 68.4, 420], ['p12f_thugs', 70.8, 420], ['p13_gould', 74.9, 300], ['p13_title', 76.5, 420]];
for (const [n, s, x] of CROPS) ff('-ss', String(s), '-i', SIL, '-frames:v', '1', '-vf', `crop=1080:1080:${x}:0`, join(QA, `crop_${n}.png`));
console.log('готово:', OUT);
