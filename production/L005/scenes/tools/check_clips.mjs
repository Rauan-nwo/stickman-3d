// check_clips.mjs — проверка записей 3D-агента (film/clips3d/scenes3d.js): каждый ключ находит ровно один план, setFn находит слова.
//   node production/L005/scenes/tools/check_clips.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
const F = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'film');
const T = JSON.parse(readFileSync(join(F, '..', 'animatic', 'timing.json'), 'utf8')), W = JSON.parse(readFileSync(join(F, '..', 'animatic', 'words.json'), 'utf8'));
const { byChapter } = await import(pathToFileURL(join(F, 'clips3d', 'scenes3d.js')).href);
const { CLIPS3D_KEYS, frame0, frames } = await import(pathToFileURL(join(F, 'clips3d.js')).href);
let bad = 0;
for (const [ch, m] of Object.entries(byChapter)) for (const [key, c] of Object.entries(m)) {
  const i = key.indexOf('|'), chn = +key.slice(0, i), pre = key.slice(i + 1), hits = T.shots.filter(s => s.ch === chn && String(s.text).startsWith(pre));
  if (hits.length !== 1) { console.log(`✗ ${key}: планов ${hits.length}`); bad++; continue; }
  const s = hits[0], over = CLIPS3D_KEYS[key] !== c ? ' (ПЕРЕКРЫТ записью главы)' : '';
  try { const set = { ...c.set, ...(c.setFn ? c.setFn({ words: W.words, t0: frame0(s) / 30 }) : {}) }; const N = frames(s);
    const late = Object.entries(set).filter(([k, v]) => /^t[A-Z]/.test(k) && +v > N / 30 + .01);
    console.log(`#${s.n} ${c.scene} ${JSON.stringify(set)} N=${N}${over}${late.length ? ' ✗ событие после конца: ' + late.map(x => x[0]).join(',') : ''}`); if (late.length) bad++; }
  catch (e) { console.log(`✗ #${s.n} ${key}: ${e.message}`); bad++; }
}
console.log(bad ? `ошибок: ${bad}` : 'OK'); process.exit(bad ? 1 : 0);
