// make_timing.mjs: шотлист L005 (копия L004) + финальный голос Fish -> timing.json и words.json для аниматика и фильма.
//   node production/L005/animatic/make_timing.mjs [--lines out/lines_fish.json] [--out animatic/timing.json]
// Основа — production/L002/animatic/make_timing.mjs (поиск плана по первым словам, рывки, события по словам, вип-паны, удары).
// Как L003: ШКАЛА ГОЛОСА ЗАМОРОЖЕНА — тишина не вставляется нигде (inserts = []), время фильма = время voice_fish_en.mp3.
//   · План начинается на первом слове своего текста.
//   · Титр главы (T-title) встаёт в паузу 1.0 с перед главой (её заложила сборка голоса): старт = конец предыдущей строки + 0.08 с.
//   · Хвост без голоса после последней строки — подряд по длине из шотлиста (первый — через 0.4 с после голоса).
// Пишет timing.json и words.json (слова голоса на шкале фильма: кто, что, когда — для рта героев).
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const D = dirname(fileURLToPath(import.meta.url)), L = join(D, '..');
const norm = w => w.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]/g, '');
const md = readFileSync(join(L, 'shotlist.md'), 'utf8').split(/\r?\n/);
const LA = process.argv.indexOf('--lines'), LINES_FILE = LA > 0 ? process.argv[LA + 1] : 'out/lines_fish.json';
const OA = process.argv.indexOf('--out'), OUT_FILE = OA > 0 ? process.argv[OA + 1] : 'animatic/timing.json';
const AUDIO_FILE = 'out/voice_fish_en.mp3';
const lines = JSON.parse(readFileSync(join(L, LINES_FILE), 'utf8'));

// ---- шотлист
const shots = []; let ch = null, chTitle = '';
for (const s of md) {
  const h = s.match(/^### Гл\. (\d+)\. (.+?) —/); if (h) { ch = +h[1]; chTitle = h[2]; continue; }
  // L004: 11 колонок (+ герои, титр, к#)
  const m = s.match(/^\| (\d+) \| ([\d:.]+) \| (.*?) \| (\S+) \| (.*?) \| ([\d.]+) \| (.*?) \| (.*?) \| (.*?) \| (.*?) \| (.*?) \|$/);
  if (m && ch != null) shots.push({ n: +m[1], ch, chTitle, listStart: m[2], text: m[3], loc: m[4], framing: m[5], listDur: +m[6], event: m[7], camera: m[8], heroes: m[9], titles: m[10], comp: m[11] });
}
if (shots.some((s, i) => s.n !== i + 1)) throw new Error('номера планов не по порядку');

// ---- слова голоса
const words = [];
lines.forEach((l, li) => l.words.forEach(w => w.w.split(/\s+/).forEach((part, pi) => { const k = norm(part); if (k) words.push({ k, w: part, s: w.s, e: w.e, li, sub: pi > 0 }); })));
const voiceEnd = lines[lines.length - 1].end;
const SPK = /^[A-Z][A-Z0-9 ]{1,20}:/;
const toks = txt => txt.replace(/…/g, ' ').replace(/^—.*$/, '').replace(/^[A-Z][A-Z0-9 ]{1,20}:\s*/, '').split(/\s+/).map(norm).filter(Boolean);
let p = 0; const problems = [];
for (const s of shots) {
  const tk = toks(s.text); s.toks = tk; const spk = SPK.test(s.text);
  if (!tk.length) { s.wi = null; continue; }
  let found = -1;
  for (const n of [Math.min(4, tk.length), 3, 2, 1]) {
    if (n > tk.length) continue;
    for (let i = p; i < Math.min(words.length, p + 80); i++) if ((!spk || i === 0 || words[i - 1].li !== words[i].li) && tk.slice(0, n).every((t, j) => words[i + j] && words[i + j].k === t)) { found = i; break; }
    if (found >= 0) { if (n < Math.min(3, tk.length)) problems.push(`#${s.n}: совпало только ${n} слов(а) из "${s.text}"`); break; }
  }
  if (found < 0) { problems.push(`#${s.n}: НЕ НАЙДЕН "${s.text}"`); s.wi = null; continue; }
  if (found - p > 60) problems.push(`#${s.n}: пропущено ${found - p} слов`);
  s.wi = found; p = found + 1;
}
if (problems.some(x => /НЕ НАЙДЕН/.test(x))) { problems.forEach(x => console.log('!', x)); process.exit(1); }

// ---- времена (без вставок)
const tail = shots.findIndex((x, k) => shots.slice(k).every(y => y.wi == null));
shots.forEach((s, ti) => {
  if (tail >= 0 && ti >= tail) { s.start = ti === tail ? voiceEnd + .4 : shots[ti - 1].start + shots[ti - 1].listDur; return; }
  // L005: план без голоса в середине (пауза гл. 10) — встаёт в паузу голоса сразу после последнего слова предыдущего плана (тишину не вставляем)
  if (s.wi == null) { const pw = shots.slice(0, ti).reverse().find(y => y.wi != null), nx = shots.slice(ti + 1).find(y => y.wi != null);
    if (!pw || !nx) throw new Error(`#${s.n}: план без голоса без соседей`);
    let k = nx.wi - 1; s.start = words[k].e + .08; if (words[nx.wi].s - s.start < s.listDur * .6) throw new Error(`#${s.n}: пауза короче плана`); return; }
  if (s.n === 1) { s.start = 0; return; }
  if (s.loc === 'T-title' && ti > 0 && shots[ti - 1].wi == null) { s.start = words[s.wi].s - 1.0; return; }   // L005: титр после тихого плана — за 1.0 с до голоса главы
  if (s.loc === 'T-title') { s.start = words[s.wi - 1].e + .08; return; }   // титр — в паузе перед главой
  s.start = words[s.wi].s;
});
const last = shots[shots.length - 1], total = last.start + (last.listDur || 2.0);
shots.forEach((s, i) => { s.end = i + 1 < shots.length ? shots[i + 1].start : total; s.dur = s.end - s.start; });
for (let i = 0; i < shots.length; i++) {
  const s = shots[i]; if (s.wi == null) { s.spoken = ''; continue; }
  let j = i + 1; while (j < shots.length && shots[j].wi == null) j++;
  s.to = j < shots.length ? shots[j].wi : words.length;
  s.spoken = words.slice(s.wi, s.to).map(w => w.w).join(' ');
}
const absW = k => words[k].s;
const clean = w => w.replace(/^[^A-Za-z0-9$]+|[^A-Za-z0-9%]+$/g, '');
// ---- грамматика камеры (как L002): рывок на ударном слове «…», вип-пан — на первом слове второго говорящего, события по словам, удары
for (const s of shots) {
  if (s.wi == null) { s.ev = []; continue; }
  const to = s.to;
  const m = s.camera.match(/«([^»]+)»/);
  if (m && /рывок/.test(s.camera)) {
    const key = norm(m[1].split(/\s+/)[0]); let k = -1;
    for (let q = s.wi; q < to; q++) if (words[q].k === key) { k = q; break; }
    let t = k >= 0 ? absW(k) - s.start : s.dur * .55;
    if (t < s.dur * .3) {
      for (let q = s.wi; q < to; q++) if (clean(words[q].w).length >= 4 && absW(q) - s.start >= s.dur * .4 && absW(q) - s.start <= s.dur - .3) { k = q; t = absW(q) - s.start; break; }
    }
    s.snap = +Math.min(Math.max(t, .25), s.dur - .2).toFixed(3);
    if (k >= 0) s.snapWord = clean(words[k].w);
    const more = [...s.camera.matchAll(/ и «([^»]+)»/g)].map(x => norm(x[1].split(/\s+/)[0])); let prevT = s.snap;
    for (const key2 of more) { for (let q = s.wi; q < to; q++) if (words[q].k === key2) { const t2 = absW(q) - s.start;
      if (t2 > prevT + .45 && t2 < s.dur - .2) { (s.snaps ||= []).push({ t: +t2.toFixed(3), w: clean(words[q].w) }); prevT = t2; break; } } }
  }
  s.ev = [];
  s.event.split(/;\s*/).forEach((part, pi) => {
    const m2 = part.match(/(?:^|\s)на (?:каждое |втором |)«([^»]+)»/); if (!m2) return;
    const key = norm(m2[1].split(/\s+/)[0]); let k = -1;
    for (let q = s.wi; q < to; q++) if (words[q].k === key || (key.length >= 5 && words[q].k.startsWith(key))) { k = q; break; }
    if (k >= 0) s.ev.push({ p: pi, t: +(absW(k) - s.start).toFixed(3) });
  });
  if (/вип-пан/.test(s.camera)) {
    const sp0 = lines[words[s.wi].li].speaker;
    for (let q = s.wi + 1; q < to; q++) if (lines[words[q].li].speaker !== sp0) { s.whip = { t: +(absW(q) - s.start).toFixed(3), from: sp0, to: lines[words[q].li].speaker }; break; }
    if (!s.whip) problems.push(`#${s.n}: вип-пан без второго говорящего`);
  }
  const bm = !/статично/.test(s.camera) && s.camera.match(/удары (по словам|×(\d+))/);
  if (bm) {
    const STOP = new Set('the and was are him her his hers who one but for its our you has had not all can did get got how out say see she too two way why yes any off own that this with from they them their there then than have were what when where which while your into been just also only some more most like over very about after before because could would should every those these other'.split(' '));
    const busy = [s.snap, ...(s.snaps || []).map(x => x.t), ...s.ev.map(e => e.t), s.whip && s.whip.t].filter(x => x != null);
    const cand = [];
    for (let q = s.wi; q < to; q++) {
      const w = clean(words[q].w), t = absW(q) - s.start;
      if (t < .25 || t > s.dur - .3 || (w.length < (bm[2] ? 4 : 3) && !/\d/.test(w)) || STOP.has(w.toLowerCase())) continue;
      cand.push({ t, w, sc: w.length + (/\d|\$/.test(w) ? 4 : 0) + (/^[A-Z]/.test(w) && q > s.wi ? 2 : 0) });
    }
    const N = bm[2] ? +bm[2] : 99, gap = bm[2] ? .6 : .3, near = bm[2] ? .35 : .15, pick = [];
    for (const c of bm[2] ? [...cand].sort((a, b) => b.sc - a.sc) : cand) {
      if (pick.length >= N) break;
      if (busy.some(x => Math.abs(x - c.t) < near) || pick.some(q => Math.abs(q.t - c.t) < gap)) continue;
      pick.push(c);
    }
    if (pick.length) s.beats = pick.sort((a, b) => a.t - b.t).map(q => ({ t: +q.t.toFixed(3), w: q.w }));
  }
}

const fq = words.findIndex((w, i) => w.k === 'so' && words[i + 1] && words[i + 1].k === 'were' && words[i + 2] && words[i + 2].k === 'they');
const out = {
  finalQ: fq >= 0 ? words[fq].s : null,   // L005: начало финального вопроса гл. 14 — зона вне порога динамики
  fps: 30, voiceDuration: voiceEnd, total: +total.toFixed(3), inserts: [], frozen: true, linesFile: LINES_FILE, audioFile: AUDIO_FILE,
  note: 'start/end — секунды фильма = секунды voice_fish_en.mp3 (шкала заморожена, вставок тишины нет)',
  shots: shots.map(s => ({ n: s.n, ch: s.ch, chTitle: s.chTitle, start: +s.start.toFixed(3), end: +s.end.toFixed(3), dur: +s.dur.toFixed(3),
    listDur: s.listDur, loc: s.loc, framing: s.framing, text: s.text, spoken: s.spoken, event: s.event, camera: s.camera, heroes: s.heroes, titles: s.titles, ...(s.comp ? { comp: s.comp } : {}),
    ...(s.snap != null ? { snap: s.snap, snapWord: s.snapWord } : {}), ...(s.snaps ? { snaps: s.snaps } : {}), ...(s.beats ? { beats: s.beats } : {}),
    ...(s.whip ? { whip: s.whip } : {}), ...(s.ev && s.ev.length ? { ev: s.ev } : {}) })),
};
writeFileSync(join(L, OUT_FILE), JSON.stringify(out, null, 1));
const wordsOut = { lines: LINES_FILE, total: out.total, words: lines.flatMap((l, li) => l.words.map(w => ({ w: w.w, s: w.s, e: w.e, sp: l.speaker, line: li + 1 }))) };
writeFileSync(join(L, OUT_FILE.replace(/timing/, 'words')), JSON.stringify(wordsOut));

const r = x => x.toFixed(1);
console.log('voice', r(voiceEnd), 'total', r(total), 'вставок тишины 0 (шкала заморожена)');
problems.forEach(x => console.log('!', x));
console.log('ch | shots | sec | shots/min | avg | min(#) | max(#) | <1s | >6s');
for (const c of [...new Set(shots.map(s => s.ch))]) {
  const a = shots.filter(s => s.ch === c), d = a[a.length - 1].end - a[0].start;
  const mn = a.reduce((x, y) => (y.dur < x.dur ? y : x)), mx = a.reduce((x, y) => (y.dur > x.dur ? y : x));
  console.log(`${c} | ${a.length} | ${r(d)} | ${r(a.length / d * 60)} | ${(d / a.length).toFixed(2)} | ${mn.dur.toFixed(2)} (#${mn.n}) | ${r(mx.dur)} (#${mx.n}) | ${a.filter(s => s.dur < 1).map(s => s.n).join(',')} | ${a.filter(s => s.dur > 6).map(s => s.n).join(',')}`);
}
console.log('<1s:', shots.filter(s => s.dur < 1).length, ' >5s:', shots.filter(s => s.dur > 5).map(s => `#${s.n} ${s.dur.toFixed(1)}`).join(', '), ' >6s:', shots.filter(s => s.dur > 6).map(s => `#${s.n} ${s.dur.toFixed(1)}`).join(', '));
