#!/usr/bin/env node
// make.mjs — группа A L007 (биты 2–5): сборка beatNN/film.js → рендер → склейка ../out/A_silent.mp4, сведение голоса (рассказчик + герои) → ../out/A_voice.mp4;
// листы QA fps=2 3×3 (../out/qa_A/qa_NN.jpg) и кропы 1080×1080 говорящих героев (../out/qa_A/crop_*.png).
//   node production/L007/film/stage_A/make.mjs [--beats 02,03] [--stills] [--no-render] [--no-join] [--qa]
import { execFileSync } from 'node:child_process';
import { mkdirSync, existsSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = resolve(HERE, '..', '..', '..', '..'), T = join(ROOT, 'engine', 'tools');
const OUT = resolve(HERE, '..', 'out'), QA = join(OUT, 'qa_A'), VOICE = resolve(HERE, '..', '..', 'voice');
const node = (...a) => execFileSync(process.execPath, a, { stdio: 'inherit' }), ff = (...a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a], { stdio: 'inherit' });
const arg = n => { const i = process.argv.indexOf(n); return i < 0 ? null : process.argv[i + 1]; }, has = n => process.argv.includes(n);
const ALL = ['02', '03', '04', '05'], BEATS = (arg('--beats') || ALL.join(',')).split(',');
mkdirSync(QA, { recursive: true });
for (const b of BEATS) { const dir = join(HERE, 'beat' + b), html = join(dir, 'out', 'film.html'), mp4 = join(OUT, `A_beat${b}_silent.mp4`);
  node(join(T, 'build.mjs'), dir);
  if (has('--stills')) { const secs = (arg('--at') || '').split(',').filter(Boolean); const st = join(OUT, 'stills_A', 'b' + b); rmSync(st, { recursive: true, force: true }); mkdirSync(st, { recursive: true });
    node(join(T, 'render.mjs'), html, join(st, 's'), '--stills', secs.join(',')); }
  if (!has('--no-render') && !has('--stills')) node(join(T, 'render.mjs'), html, mp4); }
if (!has('--no-join') && !has('--stills') && !has('--no-render')) {
  const parts = ALL.map(b => join(OUT, `A_beat${b}_silent.mp4`)); if (parts.every(existsSync)) {
    const list = join(OUT, 'A_list.txt'); writeFileSync(list, parts.map(p => `file '${p.replace(/\\/g, '/')}'`).join('\n'));
    ff('-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', join(OUT, 'A_silent.mp4'));
    // голос: рассказчик + герои по битам, подряд
    const ins = ALL.flatMap(b => ['-i', join(VOICE, `beat${b}.wav`), '-i', join(VOICE, `beat${b}_chars.wav`)]);
    const fc = ALL.map((b, i) => `[${2 * i}][${2 * i + 1}]amix=inputs=2:normalize=0[m${i}]`).join(';') + ';' + ALL.map((b, i) => `[m${i}]`).join('') + `concat=n=${ALL.length}:v=0:a=1[a]`;
    ff(...ins, '-filter_complex', fc, '-map', '[a]', '-c:a', 'pcm_s16le', join(OUT, 'A_voice.wav'));
    ff('-i', join(OUT, 'A_silent.mp4'), '-i', join(OUT, 'A_voice.wav'), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', join(OUT, 'A_voice.mp4')); } }
if (has('--qa')) { const SIL = join(OUT, 'A_silent.mp4');
  for (const f of readdirSync(QA)) if (/^qa_|^crop_/.test(f)) rmSync(join(QA, f));
  ff('-i', SIL, '-vf', 'fps=2,scale=640:360,tile=3x3', join(QA, 'qa_%02d.jpg'));   // лист N = секунды (N−1)·4.5 … N·4.5 от начала A
  const { CROPS } = await import(pathToFileURL(join(HERE, 'crops.mjs')).href);
  for (const [n, s, x] of CROPS) ff('-ss', String(s), '-i', SIL, '-frames:v', '1', '-vf', `crop=1080:1080:${x}:0`, join(QA, `crop_${n}.png`)); }
console.log('готово:', OUT);
