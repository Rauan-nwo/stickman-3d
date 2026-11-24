// sound/cues_manual.mjs — звук постановки героев L004 (все главы): время — по тем же формулам, по которым film/shots/chNN.js двигают
// героев и вещи (s.snap, s.whip, s.ev — h.EV(часть, запас), слово голоса — h.W('слово', запас) — точное слово, как W_ постановки).
// Части — как куски рендера: manual/ch00-03.mjs (ch0_3), manual/ch04-06.mjs (ch4_6), manual/ch07-10.mjs (ch7_10). Образец формата — L003 (production/L003/sound/manual/).
//
// Запись: { m: K('глава|текст'), f: (s, h) => ({ replace, drop, cues }) }; одна запись на план (совпало две — берётся первая).
//   h.W(слово | RegExp, запас) — время слова в плане (как W_ в film/shots/common.js); h.EV(часть, запас) — как EV; s.snap, s.whip.t, s.dur;
//   h.STEPS(t0, t1, n, s.dur) — касания ступней act.walk({ t0, t1 }) с n полушагами.
// replace — какие общие правила cues.mjs отключить для плана: 'foley', 'shake', 'props', 'snap', 'beats', 'flash', 'pan', 'cut', 'year', 'doc', 'card', 'whip'.
// drop — классы звука, которые постановка поставила заново (строка — класс, RegExp, 'extra').
// Звук: { t, snd, gain, align: 'onset'|'span'|'apex'|'end', dur, pan, what, vt, duck }.
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url));
const part = async f => existsSync(join(HERE, 'manual', f)) ? (await import(pathToFileURL(join(HERE, 'manual', f)).href)).PART : [];

let TIMING = null; export const setTiming = t => { TIMING = t; };

export const BED_OVERRIDE = [];

export const MANUAL = [...await part('ch00-03.mjs'), ...await part('ch04-06.mjs'), ...await part('ch07-10.mjs')];
