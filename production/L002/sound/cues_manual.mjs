// sound/cues_manual.mjs — звук постановки героев L002 (все главы): время — по тем же формулам, по которым film/shots/chNN.js двигают
// героев и вещи (s.snap, s.whip, s.ev — h.EV(часть, запас), слово голоса — h.W('слово', запас) — точное слово, как W_ постановки).
// Записи лежат по частям — как главы у исполнителей постановки: manual/ch00-03_08.mjs, manual/ch04-07.mjs;
// 3D-планы (scenes/colossus) — manual/scenes3d.mjs.
// План ищется по ключу K('глава|начало текста') (как film/keys.js), поэтому переживает перенумерацию. t — секунды от начала плана.
//
// Запись: { m: K('глава|текст'), f: (s, h) => ({ replace, drop, cues }) }; одна запись на план (совпало две — берётся первая).
//   h.W(слово | RegExp, запас) — время слова в плане (как W_ в film/shots/common.js); h.EV(часть, запас) — как EV; s.snap, s.whip.t, s.dur;
//   h.STEPS(t0, t1, n, s.dur) — касания ступней act.walk({ t0, t1 }) с n полушагами (n — из sound/act_events.json, «steps»);
//   h.ACT — действия act.js этого плана, снятые с кадров (sound/tools/act_scan.mjs): для сверки, звук ставится формулой.
// replace — какие общие правила cues.mjs отключить для плана (их заменяет постановка):
//   'foley' (фоли по словам события), 'shake' (толчок без вещи), 'props' (штамп/бирка из события), 'snap', 'beats', 'flash', 'pan', 'cut', 'year', 'doc', 'card', 'whip'.
// drop — классы звука, которые постановка поставила заново (строка — класс, RegExp — по классу, 'extra' — добавки cues_extra.mjs плана):
//   такие звуки общих правил, шаблонов и добавок в этом плане убираются (список — sound/out/dropped_by_manual.json).
// Звук записи: { t, snd, gain, align: 'onset'|'span'|'apex'|'end', dur, pan, what, vt } — vt — кадр события, если звук намеренно сдвинут.
// duck: N — своё приглушение звука под словами (дБ), в том числе у «главных» (хук: колокол и зал −15…−24 под речью, голос ≥ 12 дБ над остальным).
import { PART as P0 } from './manual/ch00-03_08.mjs';
import { PART as P4 } from './manual/ch04-07.mjs';
import { PART as P3D } from './manual/scenes3d.mjs';   // нативные 3D-планы (scenes/colossus)

let TIMING = null; export const setTiming = t => { TIMING = t; };

export const BED_OVERRIDE = [];

export const MANUAL = [...P3D, ...P0, ...P4];
