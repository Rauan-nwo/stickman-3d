// render_shots.mjs — проверочный рендер планов 3D-агента (film/clips3d/scenes3d.js) ровно как в финале: длина плана, --set из setFn.
//   node production/L005/scenes/tools/render_shots.mjs [номера через запятую]  -> scenes/<scene>/out/shots/<n>.mp4 + <n>_sheet.jpg (каждый 3-й кадр)
import { readFileSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
const S = join(dirname(fileURLToPath(import.meta.url)), '..'), F = join(S, '..', 'film'), ROOT = join(S, '..', '..', '..');
const T = JSON.parse(readFileSync(join(F, '..', 'animatic', 'timing.json'), 'utf8')), W = JSON.parse(readFileSync(join(F, '..', 'animatic', 'words.json'), 'utf8'));
const { clips3d, frame0, frames } = await import(pathToFileURL(join(F, 'clips3d.js')).href);
const { default: mine } = await import(pathToFileURL(join(F, 'clips3d', 'scenes3d.js')).href);
const C = clips3d(T.shots), only = process.argv[2] ? process.argv[2].split(',').map(Number) : null, built = new Set();
for (const s of T.shots) {
  const c = C[s.n]; if (!c || !Object.values(mine).includes(c) || (only && !only.includes(s.n))) continue;
  const N = frames(s), set = { ...c.set, dur: (N / 30).toFixed(6), ...(c.setFn ? c.setFn({ words: W.words, t0: frame0(s) / 30 }) : {}) };
  const dir = join(S, c.scene, 'out', 'shots'); mkdirSync(dir, { recursive: true });
  if (!built.has(c.scene)) { const b = spawnSync('node', [join(ROOT, 'engine/tools/build.mjs'), join(S, c.scene)], { encoding: 'utf8' }); if (b.status) { console.log(`✗ сборка ${c.scene}:
${b.stderr.slice(0, 600)}`); process.exit(1); } built.add(c.scene); }
  const args = [join(ROOT, 'production/L001/film/slots.mjs'), '--', 'node', join(ROOT, 'engine/tools/render.mjs'), join(S, c.scene, 'out', 'film.html'), join(dir, `${s.n}.mp4`), ...Object.entries(set).flatMap(([k, v]) => ['--set', `${k}=${v}`])];
  const r = spawnSync('node', args, { encoding: 'utf8' }); const err = (r.stdout + r.stderr).split('\n').filter(l => /error|должна/i.test(l));
  spawnSync('python', [join(S, 'tools', 'sheet.py'), 'contact', join(dir, `${s.n}.mp4`), join(dir, `${s.n}_sheet.jpg`), '--every', '3', '--w', '320', '--cols', '8'], { stdio: 'ignore' });
  console.log(`#${s.n} ${c.scene} N=${N} ${err.length ? '✗ ' + err.join(' | ') : 'ok'}`);
}
