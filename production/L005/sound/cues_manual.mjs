// sound/cues_manual.mjs — звук постановки героев L005 (все главы): время — по тем же формулам, по которым film/shots/chNN.js двигают
// героев и вещи (s.snap, s.whip, s.ev — h.EV(часть, запас), слово голоса — h.W('слово', запас) — точное слово, как W_ постановки).
// Части — как куски рендера: manual/ch00-04.mjs, ch05-09.mjs, ch10-14.mjs (в L005 пусто — постановка из событий шотлиста). Образец формата — L003 (production/L003/sound/manual/).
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

// L005: передышка (гл. 6, moneyman 340.8–380.0 с) — почти тишина, тёплый тон комнаты; пауза после краха (гл. 10, #297) — пустой зал биржи
export const BED_OVERRIDE = [[s => s.ch === 6 && s.loc === 'L14-moneyman', 'breather'], [s => s.ch === 10, 'hall_empty']];

// L005: ручной постановки по формулам нет — действия героев берутся из событий шотлиста (ev: время части события) и подгоняются к картинке snap_cues.py
export const MANUAL = [...await part('ch00-04.mjs'), ...await part('ch05-09.mjs'), ...await part('ch10-14.mjs')];
