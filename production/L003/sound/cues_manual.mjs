// sound/cues_manual.mjs — звук постановки героев L003 (все главы): время — по тем же формулам, по которым film/shots/chNN.js двигают
// героев и вещи (s.snap, s.whip, s.ev — h.EV(часть, запас), слово голоса — h.W('слово', запас) — точное слово, как W_ постановки).
// Части — как куски рендера: manual/ch00-02.mjs (ch0_2), manual/ch03-04.mjs (ch3_4), manual/ch05-08.mjs (ch5_8). Образец формата L002 — manual/_l002/.
//
// Запись: { m: K('глава|текст'), f: (s, h) => ({ replace, drop, cues }) }; одна запись на план (совпало две — берётся первая).
//   h.W(слово | RegExp, запас) — время слова в плане (как W_ в film/shots/common.js); h.EV(часть, запас) — как EV; s.snap, s.whip.t, s.dur;
//   h.STEPS(t0, t1, n, s.dur) — касания ступней act.walk({ t0, t1 }) с n полушагами;
//   h.ACT — действия act.js этого плана, снятые с кадров (sound/tools/act_scan.mjs): для сверки, звук ставится формулой.
// replace — какие общие правила cues.mjs отключить для плана: 'foley', 'shake', 'props', 'snap', 'beats', 'flash', 'pan', 'cut', 'year', 'doc', 'card', 'whip'.
// drop — классы звука, которые постановка поставила заново (строка — класс, RegExp, 'extra').
// Звук: { t, snd, gain, align: 'onset'|'span'|'apex'|'end', dur, pan, what, vt, duck }.
import { PART as P02 } from './manual/ch00-02.mjs';
import { PART as P34 } from './manual/ch03-04.mjs';
import { PART as P58 } from './manual/ch05-08.mjs';

let TIMING = null; export const setTiming = t => { TIMING = t; };

export const BED_OVERRIDE = [];

export const MANUAL = [...P02, ...P34, ...P58];
