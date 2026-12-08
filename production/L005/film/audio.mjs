// film/audio.mjs — звук финала L005 (копия L004) (копия production/L001/film/audio.mjs без подложки), всё считается из timing.json / words.json:
//   voiceTrack — голос + тишина в точках timing.inserts, вырезка [T0, T1];
//   mixFinal   — голос + «удар» под название ролика (низкий бум + короткий нарастающий шум) и глухой стук печати EVIL, спад звука в конце.
//                Синтетической подложки (шум «дождя»/гула из L001) НЕТ — замечание Рауана 2026-11-20: в превью только голос и удары.
//                Полный звук делает звуковой агент (production/L002/sound/) по тому же таймингу.
//   pilotEnd   — конец экспорта по границе фразы: последнее слово последнего плана + 0.6 с хвоста (не дальше конца главы).
import { execFileSync } from 'node:child_process';

export function voiceTrack(timing, voice, T0, T1, out) {
  const f = [], lbl = []; let prev = 0;
  timing.inserts.forEach((x, i) => { f.push(`[0:a]atrim=${prev}:${x.at},asetpts=PTS-STARTPTS[v${i}]`, `aevalsrc=0:d=${x.dur}:s=48000[s${i}]`); lbl.push(`[v${i}]`, `[s${i}]`); prev = x.at; });
  f.push(`[0:a]atrim=start=${prev},asetpts=PTS-STARTPTS[vl]`); lbl.push('[vl]');
  const norm = lbl.map((l, i) => `${l}aresample=48000,aformat=channel_layouts=mono[n${i}]`);   // голос и тишина к одним параметрам до склейки
  f.push(...norm, `${lbl.map((_, i) => `[n${i}]`).join('')}concat=n=${lbl.length}:v=0:a=1,apad,atrim=${T0}:${T1},asetpts=PTS-STARTPTS[out]`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', voice, '-filter_complex', f.join(';'), '-map', '[out]', '-ac', '1', out]);
  return out;
}
// голос — тот, по которому сделан тайминг L002 (animatic/words.json.lines = out/lines_fish.json)
export const defaultVoice = () => 'out/voice_fish_en.mp3';

// конец экспорта главы (секунды фильма): конец последнего слова, начатого до конца главы, + tail; не дальше конца главы
export function pilotEnd(shots, words, tail = .6) {
  const last = shots[shots.length - 1], chEnd = last.end;
  const w = words.filter(x => x.s < chEnd - .05 && x.s >= shots[0].start);
  return Math.min(chEnd, (w.length ? Math.max(...w.map(x => x.e)) : chEnd) + tail);
}

// голос (wav) + удары под название -> out (wav 48 кГц моно); T0, T1 — секунды фильма; fadeOut — спад в конце (с)
export function mixFinal({ timing, shots, voiceWav, T0, T1, out, fadeOut = .4 }) {
  const rel = t => Math.max(0, t - T0);
  // название ролика (animatic/core.js: T-title «шаблон название ролика» встаёт с начала плана, печать EVIL — на половине):
  // бум на появлении, шум-нарастание до него (на засвете в белое), второй бум тише — печать
  const tShot = shots.find(s => /название ролика/.test(s.framing)), stings = [];
  if (tShot) { const tb = rel(tShot.start + .03); stings.push({ boom: tb, riserFrom: Math.max(0, tb - .55) }, { boom: rel(tShot.start + tShot.dur * .5), riserFrom: null, soft: true }); }
  const f = [], mix = ['[0:a]'];
  stings.forEach((g, i) => {
    f.push(`aevalsrc='${g.soft ? 0.12 : 0.25}*sin(2*PI*(${g.soft ? 60 : 38}+46*exp(-7*t))*t)*exp(-${g.soft ? 6 : 1.6}*t)':s=48000:d=${g.soft ? 0.8 : 2.4},adelay=${Math.round(g.boom * 1000)}:all=1[boom${i}]`); mix.push(`[boom${i}]`);
    if (g.riserFrom != null) { f.push(`anoisesrc=d=0.6:c=white:r=48000:a=0.5:s=5,highpass=f=1800,afade=t=in:d=0.55:curve=exp,afade=t=out:st=0.52:d=0.08,volume=0.08,adelay=${Math.round(g.riserFrom * 1000)}:all=1[ris${i}]`); mix.push(`[ris${i}]`); }
  });
  f.push(`${mix.join('')}amix=inputs=${mix.length}:normalize=0:duration=first,afade=t=out:st=${(T1 - T0 - fadeOut).toFixed(3)}:d=${fadeOut},alimiter=limit=0.95[out]`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', voiceWav, '-filter_complex', f.join(';'), '-map', '[out]', '-ac', '1', '-ar', '48000', out]);
  return out;
}
