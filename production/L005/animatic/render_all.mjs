// render_all.mjs: рендер аниматика L005 кусками параллельно -> склейка -> голос Fish (шкала заморожена) -> mux; контактные листы.
//   node production/L005/animatic/render_all.mjs [--clean-only] [--nodebug] [--sheets] [--sheets-only] [--jobs 2] [--mux-only] [--chapters 0,5]
//   (--clean-only: только animatic_nodebug.mp4 — по нему меряет energy.py; --nodebug: обе версии)
//   Листы (--sheets): на каждый план ТРИ кадра — начало (0.15 с), событие (слово первого события / рывок / 60 %), конец: out/sheet_chN.jpg
// Перед этим: pwsh prep_assets.ps1, node production/L005/animatic/build.mjs. Слоты браузера — production/L001/film/slots.mjs (не больше 2 рендеров на машине).
import { spawn, execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const D = dirname(fileURLToPath(import.meta.url)), ROOT = resolve(D, '../../..'), OUT = join(D, 'out'), TMP = join(D, 'tmp');
const args = process.argv.slice(2), has = a => args.includes(a), arg = a => (has(a) ? args[args.indexOf(a) + 1] : null), JOBS = Math.min(2, +(arg('--jobs') || 2));
const { acquire } = await import(pathToFileURL(resolve(D, '../../L001/film/slots.mjs')).href);
const timing = JSON.parse(readFileSync(join(D, 'timing.json'), 'utf8')), FPS = 30, FR = Math.round(timing.total * FPS);
const html = join(OUT, 'film.html'), render = join(ROOT, 'engine/tools/render.mjs');
const run = (cmd, a) => new Promise((ok, no) => { const p = spawn(cmd, a, { stdio: ['ignore', 'ignore', 'inherit'] }); p.on('close', c => (c ? no(new Error(cmd + ' ' + c)) : ok())); });
mkdirSync(TMP, { recursive: true });

async function video(debug) {
  const tag = debug ? 'dbg' : 'clean';
  if (has('--mux-only')) return { v: join(TMP, `video_${tag}.mp4`), sec: 0 };
  const parts = [], t0 = Date.now(), n = JOBS * 4, step = Math.ceil(FR / n);
  const todo = []; for (let i = 0; i < n; i++) { const f0 = i * step, f1 = Math.min(FR, f0 + step); if (f0 < f1) todo.push({ i, f0, f1, out: join(TMP, `part_${tag}_${i}.mp4`) }); }
  let k = 0; await Promise.all(Array.from({ length: JOBS }, async () => { while (k < todo.length) { const c = todo[k++];
    if (has('--resume') && existsSync(c.out)) { console.log(tag, 'part', c.i, 'есть'); continue; }
    const rel = await acquire(`L005 animatic ${tag} ${c.i}`); try { await run('node', [render, html, c.out, '--set', `f0=${c.f0}`, '--set', `f1=${c.f1}`, '--set', `debug=${debug ? 1 : 0}`]); } finally { rel(); }
    console.log(tag, 'part', c.i, 'done', ((Date.now() - t0) / 1000).toFixed(0), 's'); } }));
  const list = join(TMP, `parts_${tag}.txt`); writeFileSync(list, todo.map(c => `file '${c.out.split('\\').join('/')}'`).join('\n'));
  const v = join(TMP, `video_${tag}.mp4`); execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', v]);
  return { v, sec: (Date.now() - t0) / 1000 };
}
function audio() {     // голос Fish как есть (шкала заморожена, вставок тишины нет) + тишина до конца хвоста
  const a = join(TMP, 'voice_animatic.wav'), src = join(ROOT, 'production/L005', timing.audioFile);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', src, '-af', 'aresample=48000,apad', '-t', String(FR / FPS), '-ac', '1', a]);
  return a;
}
function mux(v, a, out) { execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', v, '-i', a, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', out]); }

async function sheets() {      // два кадра на план: начало и событие; подпись — опция sheet=1 (узкая полоса сверху)
  const chs = arg('--chapters') ? arg('--chapters').split(',').map(Number) : null;
  const shots = timing.shots.filter(s => !chs || chs.includes(s.ch));
  const fr = s => { const a = Math.round((s.start + Math.min(.15, s.dur * .2)) * FPS), evt = s.ev && s.ev.length ? s.ev[0].t + .3 : s.snap != null ? s.snap + .25 : s.dur * .6;
    const b = Math.min(Math.round((s.start + Math.min(evt, s.dur - .1)) * FPS), Math.round(s.end * FPS) - 2), c = Math.round(s.end * FPS) - 2;   // FIX_1: начало, событие, конец
    return [a, Math.max(a + 1, b), Math.max(a + 2, c)]; };
  const frames = [...new Set(shots.flatMap(fr))].sort((a, b) => a - b);
  const sd = join(TMP, 'sheet'); rmSync(sd, { recursive: true, force: true }); mkdirSync(sd, { recursive: true });
  const half = Math.ceil(frames.length / JOBS), groups = Array.from({ length: JOBS }, (_, i) => frames.slice(i * half, (i + 1) * half)).filter(g => g.length);
  await Promise.all(groups.map(async (g, i) => { const rel = await acquire('L005 animatic sheets ' + i); try { await run('node', [render, html, join(sd, 's'), '--stills', g.join(','), '--set', 'debug=0', '--set', 'sheet=1']); } finally { rel(); } }));
  for (const ch of [...new Set(shots.map(s => s.ch))]) {
    const cd = join(sd, 'ch' + ch); mkdirSync(cd, { recursive: true });
    const sh = shots.filter(s => s.ch === ch); let j = 0;
    for (const s of sh) for (const f of fr(s)) copyFileSync(join(sd, `s-${String(f).padStart(4, '0')}.jpg`), join(cd, `c${String(j++).padStart(3, '0')}.jpg`));
    const cols = 6, rows = Math.ceil(j / cols);   // по два плана в ряд (3 + 3 кадра)
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', join(cd, 'c%03d.jpg'), '-vf', `scale=480:270,pad=488:278:4:4:black,tile=${cols}x${rows}`, '-frames:v', '1', '-q:v', '3', join(OUT, `sheet_ch${ch}.jpg`)]);
  }
  console.log('sheets done', frames.length, 'кадров');
}

const T0 = Date.now();
if (has('--sheets') || has('--sheets-only')) await sheets();
if (!has('--sheets-only')) {
  const a = audio(); console.log('audio', a);
  if (!has('--clean-only')) { const r1 = await video(true); mux(r1.v, a, join(OUT, 'animatic.mp4')); console.log('debug mp4', r1.sec.toFixed(0), 's'); }
  if (has('--nodebug') || has('--clean-only')) { const r2 = await video(false); mux(r2.v, a, join(OUT, 'animatic_nodebug.mp4')); console.log('clean mp4', r2.sec.toFixed(0), 's'); }
}
console.log('всего', ((Date.now() - T0) / 1000).toFixed(0), 's');
