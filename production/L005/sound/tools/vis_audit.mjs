// sound/tools/vis_audit.mjs — сверка звука с картинкой по кадрам: события в картинке (скачок разницы кадров) и длинное движение без звука.
// Вход: sound/out/vis_<глава>.json (mad по кадрам, делает do_chapter.py), sound/cues.json, animatic/timing.json. Выход: sound/out/VIS_AUDIT.md
//   node sound/tools/vis_audit.mjs [stage_ch0_4 ch5_9 ch10_14]
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const names = process.argv.slice(2).length ? process.argv.slice(2) : ['stage_ch0_4', 'ch5_9', 'ch10_14'];
const C = JSON.parse(readFileSync('sound/cues.json', 'utf8')).cues.slice().sort((a, b) => a.t - b.t);
const SH = JSON.parse(readFileSync('animatic/timing.json', 'utf8')).shots;
const shotAt = t => SH.find(s => t >= s.start && t < s.end);
const cueNear = (t, a, b) => C.some(c => { const e = c.t + (c.dur || 0); return e >= t - a && c.t <= t + b; });
const out = ['# Сверка звука с картинкой (vis_audit)', '', 'Событие = скачок разницы кадров (mad ≥ 6 и ≥ 3× фона), не на склейке; звук ищется в ±0.2 с.',
  'Движение = ≥ 0.8 с подряд mad ≥ 2.5 без единого звука (кроме подложки/музыки).', ''];
let nEv = 0, nMv = 0;
for (const nm of names) {
  const f = `sound/out/vis_${nm}.json`; if (!existsSync(f)) { out.push(`нет ${f}`); continue; }
  const v = JSON.parse(readFileSync(f, 'utf8')), m = v.mad, T = i => v.t0 + i / v.fps;
  const cuts = new Set(SH.map(s => Math.round((s.start - v.t0) * v.fps)));
  const nearCut = i => [-2, -1, 0, 1, 2].some(d => cuts.has(i + d));
  const ev = [], mv = [];
  for (let i = 3; i < m.length; i++) {
    const bg = [m[i - 3], m[i - 2], m[i - 1]].sort((a, b) => a - b)[1];
    if (m[i] >= 6 && m[i] >= 3 * Math.max(bg, .5) && !nearCut(i) && !cueNear(T(i), .2, .2)) { if (!ev.length || i - ev[ev.length - 1] > 6) ev.push(i); }
  }
  for (let i = 0; i < m.length;) {
    if (m[i] < 2.5) { i++; continue; } let j = i; while (j < m.length && m[j] >= 2.5) j++;
    if ((j - i) / v.fps >= .8 && !C.some(c => c.t <= T(j) && c.t + (c.dur || 0) >= T(i) || (c.t >= T(i) && c.t <= T(j)))) mv.push([i, j]);
    i = j;
  }
  out.push(`## ${nm}`, '', '| тип | время | план | mad | событие плана |', '|---|---|---|---|---|');
  const mmss = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
  for (const i of ev) { const s = shotAt(T(i)) || {}; out.push(`| событие | ${mmss(T(i))} | #${s.n} | ${m[i]} | ${(s.event || '').slice(0, 70)} |`); }
  for (const [i, j] of mv) { const s = shotAt(T(i)) || {}; out.push(`| движение ${((j - i) / v.fps).toFixed(1)} с | ${mmss(T(i))} | #${s.n} | ${Math.max(...m.slice(i, j)).toFixed(1)} | ${(s.event || '').slice(0, 70)} |`); }
  out.push(''); nEv += ev.length; nMv += mv.length;
}
out.splice(4, 0, `**Итого: событий без звука ${nEv}, движений без звука ${nMv}.**`, '');
writeFileSync('sound/out/VIS_AUDIT.md', out.join('\n')); console.log(`событий без звука ${nEv}, движений без звука ${nMv} -> sound/out/VIS_AUDIT.md`);

// ---- 3. звук → картинка: точечный звук (onset) не на начале движения. Начало = кадр, где mad ≥ 1.5 и ≥ 2× фона трёх кадров до.
// Для каждого звука kind foley/event/template (не камера/склейки) — ближайшее начало в ±0.5 с; |сдвиг| 4…15 кадров -> в список.
{
  const POINT = c => (c.align || 'onset') === 'onset' && /foley|event|template/.test(c.kind) && !/^(whoosh|snap|beat|hit\.(soft|card|punch|event))/.test(c.snd);
  const rows3 = []; const mmss = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}`;
  for (const nm of names) {
    const f = `sound/out/vis_${nm}.json`; if (!existsSync(f)) continue;
    const v = JSON.parse(readFileSync(f, 'utf8')), m = v.mad, F0 = Math.round(v.t0 * v.fps);
    const on = []; for (let i = 3; i < m.length; i++) { const bg = Math.max(m[i - 1], m[i - 2], m[i - 3]) ; const bgm = [m[i - 1], m[i - 2], m[i - 3]].sort((a, b) => a - b)[1]; if (m[i] >= 1.5 && m[i] >= 2 * Math.max(bgm, .3) && m[i] > bg * .9) on.push(i); }
    const cuts = SH.map(s => Math.round(s.start * v.fps) - F0);
    for (const c of C) {
      if (!POINT(c)) continue; const fc = Math.round((c.vt ?? c.t) * v.fps) - F0; if (fc < 0 || fc >= m.length) continue;
      const s = shotAt(c.t); if (!s) continue; const a = Math.round(s.start * v.fps) - F0, b = Math.round(s.end * v.fps) - F0;
      const cand = on.filter(i => i > a + 2 && i < b - 2 && Math.abs(i - fc) <= 15); if (!cand.length) continue;
      const best = cand.reduce((p, i) => Math.abs(i - fc) < Math.abs(p - fc) ? i : p);
      const dF = best - fc; if (Math.abs(dF) >= 4) rows3.push(`| ${mmss(c.t)} | #${s.n} | ${c.snd} | ${dF > 0 ? '+' : ''}${dF} | ${((best + F0) / v.fps - s.start).toFixed(2)} | ${(c.t - s.start).toFixed(2)} | ${(c.what || '').slice(0, 60)} |`);
    }
  }
  const txt = readFileSync('sound/out/VIS_AUDIT.md', 'utf8') + `\n## Звук не на кадре события (сдвиг ≥ 4 кадров до ближайшего начала движения)\n\nвсего ${rows3.length}\n\n| время | план | звук | сдвиг, кадров | движение (с от начала плана) | звук (с) | что |\n|---|---|---|---|---|---|---|\n` + rows3.join('\n') + '\n';
  writeFileSync('sound/out/VIS_AUDIT.md', txt); console.log('звуков не на кадре:', rows3.length);
}
