#!/usr/bin/env node
// make.mjs — группа C L007 (биты 10–13): film.js → ../out/C_silent.mp4; голос (рассказчик + герои, биты 10–13 подряд) → ../out/C_voice.mp4;
// листы QA fps=2 3×3 → out/qa/qa_*.jpg; кропы 1080×1080 говорящих → out/qa/crop_*.png.
//   node production/L007/film/stage_C/make.mjs [--qa-only] [--no-video] [--mids]   (--mids — стиллы середин планов в out/mids/)
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = resolve(HERE, '..', '..', '..', '..'), T = join(ROOT, 'engine', 'tools');
const OUT = resolve(HERE, '..', 'out'), QA = join(HERE, 'out', 'qa'), html = join(HERE, 'out', 'film.html'), SIL = join(OUT, 'C_silent.mp4'), VO = resolve(HERE, '..', '..', 'voice');
const node = (...a) => execFileSync(process.execPath, a, { stdio: 'inherit' }), ff = (...a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a], { stdio: 'inherit' });
mkdirSync(QA, { recursive: true }); mkdirSync(OUT, { recursive: true });
const arg = a => process.argv.includes(a);
if (!arg('--qa-only')) node(join(T, 'build.mjs'), HERE);
if (arg('--mids')) { const { SHOTS } = await import('./shots_mid.mjs'); mkdirSync(join(HERE, 'out', 'mids'), { recursive: true }); node(join(T, 'render.mjs'), html, join(HERE, 'out', 'mids', 'm'), '--stills', SHOTS); process.exit(0); }
if (!arg('--qa-only') && !arg('--no-video')) node(join(T, 'render.mjs'), html, SIL);
// голос: бит = рассказчик + герои; 10–13 подряд
const wav = join(HERE, 'out', 'C_voice.wav'), ins = [];
for (const b of ['10', '11', '12', '13']) ins.push('-i', join(VO, `beat${b}.wav`), '-i', join(VO, `beat${b}_chars.wav`));
ff(...ins, '-filter_complex', '[0][1]amix=inputs=2:normalize=0[a];[2][3]amix=inputs=2:normalize=0[b];[4][5]amix=inputs=2:normalize=0[c];[6][7]amix=inputs=2:normalize=0[d];[a][b][c][d]concat=n=4:v=0:a=1[o]', '-map', '[o]', '-ar', '48000', wav);
if (existsSync(SIL)) ff('-i', SIL, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', join(OUT, 'C_voice.mp4'));
for (const f of readdirSync(QA)) if (/^qa_|^crop_/.test(f)) rmSync(join(QA, f));
ff('-i', SIL, '-vf', 'fps=2,scale=640:360,tile=3x3', join(QA, 'qa_%02d.jpg'));   // лист N = секунды (N−1)·4.5 … N·4.5
const CROPS = [['10_07_spey', 20.8, 420], ['10_09_spey', 23, 420], ['10_10_crowd', 31, 200], ['10_11_spey', 33.2, 420], ['10_14_fisk', 43.2, 840], ['10_34_fisk', 104, 840],
  ['12_07_fisk', 300 - 300 + 158.356 + 23.5, 420], ['12_07_spey', 158.356 + 25.8, 0], ['12_11_garf', 158.356 + 41, 300], ['13_14_broker', 237.406 + 47.8, 840], ['13_15_gould', 237.406 + 49.2, 0], ['13_13_door', 237.406 + 45.6, 420]];
for (const [n, s, x] of CROPS) ff('-ss', String(s), '-i', SIL, '-frames:v', '1', '-vf', `crop=1080:1080:${x}:0`, join(QA, `crop_${n}.png`));
console.log('готово:', OUT);
