#!/usr/bin/env node
// make.mjs — группа B (биты 6–9): сборка b6..b9/film.js → рендер → склейка ../out/B_silent.mp4 → голос (рассказчик + герои из film_voice_2_13*.wav) → ../out/B_voice.mp4;
// листы QA fps=2 3×3 (../out/qa_B/qa_NNN.jpg) и кропы 1080×1080 говорящих героев (../out/qa_B/crop_*.png).
//   node production/L007/film/stage_B/make.mjs [6 7 8 9] [--no-render] [--stills b:t1,t2]  (по умолчанию все биты)
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, existsSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = resolve(HERE, '..', '..', '..', '..'), T = join(ROOT, 'engine', 'tools');
const OUT = resolve(HERE, '..', 'out'), QA = join(OUT, 'qa_B'), VOICE = resolve(HERE, '..', '..', 'voice');
const node = (...a) => execFileSync(process.execPath, a, { stdio: 'inherit' }), ff = (...a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a], { stdio: 'inherit' });
const arg = process.argv.slice(2), beats = arg.filter(a => /^\d+$/.test(a)).map(Number), ALL = [6, 7, 8, 9], B = beats.length ? beats : ALL;
mkdirSync(QA, { recursive: true });
const st = arg.indexOf('--stills');
if (st >= 0) { const [b, ts] = arg[st + 1].split(':'); for (const f of readdirSync(QA)) if (f.startsWith('st_b' + b)) rmSync(join(QA, f)); const dir = join(HERE, 'b' + b); node(join(T, 'build.mjs'), dir); node(join(T, 'render.mjs'), join(dir, 'out', 'film.html'), join(QA, `st_b${b}`), '--stills', ts.split(',').map(s => s + 's').join(',')); process.exit(0); }
if (!arg.includes('--no-render')) {
  for (const b of B) node(join(T, 'build.mjs'), join(HERE, 'b' + b));
  await Promise.all(B.map(b => new Promise((ok, no) => { const p = spawn(process.execPath, [join(T, 'render.mjs'), join(HERE, 'b' + b, 'out', 'film.html'), join(OUT, `B_b${b}.mp4`)], { stdio: 'inherit' }); p.on('exit', c => (c ? no(new Error('render b' + b)) : ok())); })));
}
if (ALL.every(b => existsSync(join(OUT, `B_b${b}.mp4`)))) {
  const list = join(OUT, 'B_concat.txt'); writeFileSync(list, ALL.map(b => `file 'B_b${b}.mp4'`).join('\n'));
  ff('-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', join(OUT, 'B_silent.mp4'));
  // голос битов 6–9: отрезок film_voice_2_13 (рассказчик) + _chars (герои), film 385.857 … 681.367
  const S = 385.857, D = 295.510;
  ff('-ss', String(S), '-t', String(D), '-i', join(VOICE, 'film_voice_2_13.wav'), '-ss', String(S), '-t', String(D), '-i', join(VOICE, 'film_voice_2_13_chars.wav'),
    '-filter_complex', '[0][1]amix=inputs=2:normalize=0:duration=first[a]', '-map', '[a]', join(OUT, 'B_voice.wav'));
  ff('-i', join(OUT, 'B_silent.mp4'), '-i', join(OUT, 'B_voice.wav'), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', join(OUT, 'B_voice.mp4'));
  for (const f of readdirSync(QA)) if (/^qa_|^crop_/.test(f)) rmSync(join(QA, f));
  ff('-i', join(OUT, 'B_silent.mp4'), '-vf', 'fps=2,scale=640:360,tile=3x3', join(QA, 'qa_%03d.jpg'));   // лист N = секунды (N−1)·4.5 … N·4.5 от начала бита 6
  // кропы 1080×1080 говорящих героев: [имя, секунда от начала B, x левого края]
  const o6 = 0, o7 = 24.179, o8 = o7 + 92.687, o9 = o8 + 47.6;
  const CROPS = [['6_04_gould', o6 + 16, 300], ['7_06_broker', o7 + 22, 700], ['7_06_gould', o7 + 24, 120], ['7_10_fisk', o7 + 36, 420], ['7_14_grant_bout', o7 + 47, 300], ['7_20_grant_julia', o7 + 69, 300],
    ['8_04_fisk', o8 + 16, 420], ['8_05_gould', o8 + 18.2, 600], ['8_10_corbin', o8 + 33, 420], ['8_12_gould', o8 + 39.5, 420],
    ['9_05_gould_corbin', o9 + 16, 420], ['9_07_door', o9 + 24, 840], ['9_14_fisk', o9 + 48, 700], ['9_15_fisk', o9 + 51, 600], ['9_21_broker_gould', o9 + 70, 420], ['9_21_gould_q', o9 + 72.3, 420],
    ['9_26_bout_grant', o9 + 91, 300], ['9_28_gould_fisk', o9 + 97.5, 420], ['9_29_fisk', o9 + 100, 420]];
  for (const [n, s, x] of CROPS) ff('-ss', s.toFixed(3), '-i', join(OUT, 'B_silent.mp4'), '-frames:v', '1', '-vf', `crop=1080:1080:${x}:0`, join(QA, `crop_${n}.png`));
  for (const f of ['B_silent.mp4', 'B_voice.wav']) console.log(f, execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', join(OUT, f)]).toString().trim());
}
console.log('готово:', OUT);
