import { chromium } from '../../../../engine/node_modules/playwright-core/index.mjs';
import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';
const T = JSON.parse(readFileSync('timeline.json', 'utf8'));
const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage();
await p.goto(pathToFileURL(process.cwd() + '/out/film.html').href); await p.waitForTimeout(4000);
const S = await p.evaluate(d => { const o = []; for (let t = 0; t < d; t += .25) { const c = window.F_.camAt(t); o.push([t, c.x, c.y, c.z, Math.atan2(c.lx - c.x, c.lz - c.z), c.ly ?? c.y]); } return o; }, T.dur);
const talk = t => Object.values(T.lines).some(l => t >= l.t - .3 && t <= l.t + l.dur + .3);
let run = null; const out = [];
for (let i = 1; i < S.length; i++) { const [t, x, y, z, a, ly] = S[i], q = S[i - 1]; const mv = Math.hypot(x - q[1], z - q[3]) / .25, rot = Math.abs(a - q[4]) / .25 + Math.abs(ly - q[5]) / .25;
  const still = mv < .08 && rot < .12 && !talk(t);
  if (still && !run) run = t; if (!still && run) { if (t - run >= 2.5) out.push([run, t]); run = null; } }
const ev = Object.entries(T.ev);
for (const [a, z] of out) console.log(`${Math.floor(a / 60)}:${(a % 60).toFixed(1).padStart(4, '0')} – ${(z - a).toFixed(1)} с  события: ${ev.filter(([k, v]) => v >= a - .5 && v <= z).map(([k]) => k).join(', ')}`);
await b.close();
