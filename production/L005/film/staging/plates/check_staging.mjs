// check_staging.mjs — проверка модулей локаций без браузера: сборка staging/index.js (esbuild, движок — заглушка),
// каждая локация из animatic/timing.json есть в LOC; точки и кадры в пределах плейта; масштаб героя в разумных пределах.
//   node production/L005/film/staging/plates/check_staging.mjs     (пока нет animatic/timing.json — проверяются все локации LOC)
import { build } from '../../../../../engine/node_modules/esbuild/lib/main.js';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import os from 'node:os';
const HERE = dirname(fileURLToPath(import.meta.url)), ST = dirname(HERE);
const stub = join(os.tmpdir(), 'l005_engine_stub.js');
writeFileSync(stub, 'export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,unUpper=()=>[0,0],chairBack=()=>{},drawLit=()=>{};');
const r = await build({ entryPoints: [join(ST, 'index.js')], bundle: true, format: 'esm', platform: 'node', write: false, alias: { engine: stub }, nodePaths: [join(HERE, '../../../../../engine/node_modules')],   // three — для 2,5D (rig25.js)
  loader: { '.png': 'file', '.json': 'json' }, outdir: join(os.tmpdir(), 'l005_staging'), logLevel: 'warning' });
const out = join(os.tmpdir(), 'l005_staging'); mkdirSync(out, { recursive: true });
for (const f of r.outputFiles) writeFileSync(f.path, f.contents);
const js = r.outputFiles.find(f => f.path.endsWith('.js'));
const M = await import(pathToFileURL(js.path).href);
const TJ = join(ST, '../../animatic/timing.json'), timing = existsSync(TJ) ? JSON.parse(readFileSync(TJ, 'utf8')) : { shots: [] };
const locs = timing.shots.length ? [...new Set(timing.shots.map(s => s.loc).filter(l => /^L\d/.test(l)))] : Object.keys(M.LOC);
let bad = 0; const err = s => { bad++; console.log('  ОШИБКА', s); };
for (const id of locs) {
  const m = M.LOC[id]; if (!m) { err(`${id}: нет модуля`); continue; }
  const { L } = m, C = L.CFG, n = L.meta.name;
  const shots = timing.shots.filter(s => s.loc === id).map(s => s.n);
  for (const [k, v] of Object.entries(C.views)) { if (!(v.k >= 1) || v.cx < 0 || v.cx > 1920 || v.cy < 0 || v.cy > 1080) err(`${n}: кадр ${k} ${JSON.stringify(v)}`); }
  const fsl = [];
  for (const k of Object.keys(C.spots)) { const s = L.stand(k); fsl.push(`${k} ${s.fs.toFixed(2)}`); if (s.at[0] < -50 || s.at[0] > 1970) err(`${n}: точка ${k} вне плейта`); if (!(s.fs > .08 && s.fs < 1.3)) err(`${n}: масштаб ${k} = ${s.fs}`); }   // L005: .08 — дальние точки глубоких плейтов (хранилище, зал COMEX)
  for (const [k, s] of Object.entries(C.seats)) { fsl.push(`${k}(сид.) ${s.fs}`); if (!(s.fs > .15 && s.fs < 1.3)) err(`${n}: масштаб сиденья ${k} = ${s.fs}`); }
  console.log(`${id.padEnd(15)} ${n.padEnd(11)} планов ${String(shots.length).padStart(2)}  кадры: ${Object.keys(C.views).join(',')}  fs: ${fsl.join('; ') || '—'}`);
}
for (const [k, m] of Object.entries(M.EXTRA_PLATES)) if (!m.L) err(`доп. плейт ${k}`);
console.log(bad ? `ошибок: ${bad}` : 'OK: все локации шотлиста есть, точки и кадры в порядке');
process.exit(bad ? 1 : 0);
