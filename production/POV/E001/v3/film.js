// E001 v3 «−148°F: 12 Hours Locked Inside a Supermarket» — постановка на наборе kit (PovActor, pov.js, qa.js).
// Время — из timeline.json (E — события, LN — реплики). Камера = глаза Рори. Кадр — чистая функция времени.
import * as THREE from 'three';
import { ray as rayPreset, dee as deePreset, tom as tomPreset } from 'engine';
import { buildStore } from '../set_store.js';
import { PovActor, radioProp } from '../../kit/actor.js';
import { createPov } from '../../kit/pov.js';
import { runQA } from '../../kit/qa.js';
import { FIT_LOG } from '../../kit/hud.js';
import TL from './timeline.json';

const E = TL.ev, LN = TL.lines, DUR = TL.dur, FPS = 30;
const ls = n => LN['l' + String(n).padStart(3, '0')].t, le = n => { const l = LN['l' + String(n).padStart(3, '0')]; return l.t + l.dur; };
const WHO = { RORY: ['RORY (YOU)', '#ffcf6b'], RAY: ['RAY', '#8fc3ff'], DEE: ['DEE', '#ff9b6b'], TOM: ['TOM', '#b7e08a'], ALERT: ['ALERT', '#ff6b6b'] };
const CUTS = [E.hook_cut, E.title_end, E.chain_boxes, E.h4, E.h5, E.h7, E.choice2_out, E.in_box8, E.blink1_open, E.blink3, E.blink_morning + 1, E.phone_dark];
const F = createPov({ dur: DUR, fps: FPS, cuts: CUTS, lines: LN, who: WHO }), { scene, cam } = F, ease = F.ease;
const S = buildStore(scene, F.renderer);
const sp = (t, a, b) => ease((t - a) / Math.max(1e-3, b - a));
const step = (t, pts) => { let v = pts[0][1]; for (const [a, b] of pts) if (t >= a) v = b; return v; };            // ступенчатое значение по времени
const lerpKeys = (t, pts) => { let i = 0; while (i < pts.length - 2 && pts[i + 1][0] <= t) i++; const [t0, v0] = pts[i], [t1, v1] = pts[i + 1] || pts[i]; return v0 + (v1 - v0) * ease((t - t0) / Math.max(1e-3, t1 - t0)); };

// ---------- герои ----------
const RAY = new PovActor(scene, rayPreset(), { name: 'RAY', seed: 3 }), DEE = new PovActor(scene, deePreset(), { name: 'DEE', seed: 5 }), TOM = new PovActor(scene, tomPreset(), { name: 'TOM', seed: 8 });
const wordsOf = who => Object.values(LN).filter(l => l.who === who).flatMap(l => l.words.length ? l.words.map(w => ({ start: l.t + w[1], end: l.t + w[2] })) : [{ start: l.t, end: l.t + l.dur }]);
RAY.say(wordsOf('RAY')); DEE.say(wordsOf('DEE')); TOM.say(wordsOf('TOM'));
// точки
const FZ = { seat: [9.4, -35.3], rory: [9.75, -32.75], door: [7.3, -32.4], bed1: [7.38, -33.5], bed3: [8.48, -33.5], handle: [7.7, -31.84] };
const HOOK0 = 0, HOOK1 = E.hook_cut;
RAY.track([
  { t0: 0, t1: HOOK1, sit: FZ.seat, seatY: .5, front: .36, look: [7.9, -32.6] },
  { t0: HOOK1, t1: E.h0 - 2, hidden: true, cut: true },
  { t0: E.h0 - 2, t1: E.h0 + 3.5, walk: [[-3.6, -8.5], [-3.6, -5.0], [-4.25, -4.3], [-4.25, -2.0], [-1.4, -1.7]], cut: true },
  { t0: E.h0 + 3.5, t1: E.frost_sound, stand: [-1.4, -1.7], look: 'camera' },
  { t0: E.frost_sound, t1: E.frost_sound + 2.6, walk: [[-1.4, -1.7], [-3.6, -1.7], [-3.6, -.5]] },
  { t0: E.frost_sound + 2.6, t1: E.alert, stand: [-3.6, -.5], look: [-3.6, 6] },
  { t0: E.alert, t1: E.to_door, stand: [-3.6, -.5], look: 'camera' },
  { t0: E.to_door, t1: E.to_door + 2.0, walk: [[-3.6, -.5], [-3.6, -1.7], [-2.2, -1.75], [-1.25, -.55]], close: true, run: true },
  { t0: E.to_door + 2.0, t1: E.run_out, stand: [-1.25, -.55], look: 'camera', close: true },
  { t0: E.run_out, t1: E.run_out + 4.6, walk: [[-1.25, -.55], [-.35, -.4], [-.35, 2.6], [.2, 5.6]] },
  { t0: E.run_out + 4.6, t1: E.glove, stand: [.2, 5.6], look: [-1.5, 6.3], close: true },
  { t0: E.glove, t1: E.drag_back + 1.5, walk: [[.2, 5.6], [-.3, 2.6], [-.35, -.4], [-1.6, -1.6]], close: true },
  { t0: E.drag_back + 1.5, t1: E.ray_nods_freezer, stand: [-1.6, -1.6], look: 'camera' },
  { t0: E.ray_nods_freezer, t1: E.walk_freezer + 3, walk: [[-1.6, -1.6], [-.5, -2.2], [-.5, -6.6], [1.0, -7.1]], close: true },
  { t0: E.walk_freezer + 3, t1: E.chain_boxes, stand: [1.0, -7.1], look: 'camera' },
  { t0: E.chain_boxes, t1: E.chain_boxes + .1, hidden: true },
  { t0: E.chain_boxes + .1, t1: E.h4, stand: [9.4, -29.6], look: 'camera', cut: true },
  { t0: E.h4, t1: E.h5, stand: [1.9, -12.6], look: 'camera', cut: true },
  { t0: E.h5, t1: E.pop + .6, sit: FZ.seat, seatY: .5, front: .36, look: FZ.rory, cut: true },
  { t0: E.pop + .6, t1: E.slip, walk: [[8.2, -32.9], [7.3, -32.3], [7.3, -31.0], [6.0, -27.0], [6.0, -23.0], [3.0, -20.6], [1.9, -19.6], [1.9, -10.2]], cut: true, run: true },
  { t0: E.slip, t1: E.h7, stand: [1.9, -10.2], look: [0, -2] },
  { t0: E.h7, t1: E.choice2_out, stand: [5.4, -27.2], look: 'camera', cut: true },
  { t0: E.choice2_out, t1: E.knock1, sit: FZ.seat, seatY: .5, front: .36, look: FZ.rory, cut: true },
  { t0: E.knock1, t1: E.choice3_out, sit: FZ.seat, seatY: .5, front: .36, look: [7.9, -32.6] },
  { t0: E.choice3_out, t1: E.pulled_in, sit: FZ.seat, seatY: .5, front: .36, look: [7.3, -31.6] },
  { t0: E.pulled_in, t1: E.ray_opens, sit: FZ.seat, seatY: .5, front: .36, look: FZ.rory },
  { t0: E.ray_opens, t1: E.ray_opens + 1.6, walk: [[9.1, -34.4], [8.9, -33.0], [7.85, -32.3]], cut: true, close: true },
  { t0: E.ray_opens + 1.6, t1: E.tom_sits, stand: [7.85, -32.3], look: 'camera' },
  { t0: E.tom_sits, t1: DUR, sit: FZ.seat, seatY: .5, front: .36, look: FZ.rory, cut: true },
]);
DEE.track([
  { t0: 0, t1: HOOK1, lie: FZ.bed3, head: 0, len: 1.8 },
  { t0: HOOK1, t1: E.h0 - 3, hidden: true, cut: true },
  { t0: E.h0 - 3, t1: E.h0, walk: [[-.5, -5.5], [-.5, -2.0], [1.75, -2.05]], cut: true },
  { t0: E.h0, t1: E.go_window, stand: [1.75, -2.05], look: 'camera' },
  { t0: E.go_window, t1: E.go_window + 2.0, walk: [[1.75, -2.05], [1.3, -.7]] },
  { t0: E.go_window + 2.0, t1: E.chain_boxes, stand: [1.3, -.7], look: 'camera' },
  { t0: E.chain_boxes, t1: E.h4, stand: [6.5, -29.0], look: 'camera', cut: true },
  { t0: E.h4, t1: E.h5, stand: [.3, -12.2], look: 'camera', cut: true },
  { t0: E.h5, t1: E.pop + .6, sit: [8.48, -34.4], seatY: .12, look: FZ.rory, cut: true },
  { t0: E.pop + .6, t1: E.pop + 1.6, stand: [8.9, -33.4], look: [7.3, -31.6], cut: true },
  { t0: E.pop + 1.6, t1: E.slip + 1.4, walk: [[8.9, -33.4], [7.3, -32.4], [7.3, -31.0], [6.2, -27.5], [6.0, -23.2], [5.0, -20.4], [5.0, -7.2], [3.9, -6.95]], run: true },
  { t0: E.slip + 1.4, t1: E.h7, stand: [3.9, -6.95], look: [0, -2] },
  { t0: E.h7, t1: E.dee_tank + 2.2, walk: [[10.0, -24.6], [8.5, -26.0], [7.0, -27.6]], cut: true },
  { t0: E.dee_tank + 2.2, t1: E.dee_charcoal, stand: [7.0, -27.6], look: 'camera' },
  { t0: E.dee_charcoal, t1: E.dee_charcoal + 1.4, walk: [[7.0, -27.6], [7.6, -28.6]] },
  { t0: E.dee_charcoal + 1.4, t1: E.choice2_out, stand: [7.6, -28.6], look: 'camera' },
  { t0: E.choice2_out, t1: E.dee_leaves, sit: [8.48, -34.4], seatY: .12, look: FZ.rory, cut: true },
  { t0: E.dee_leaves, t1: E.dee_leaves + 2.2, walk: [[8.48, -34.3], [8.2, -33.0], [7.3, -32.2]], cut: true },
  { t0: E.dee_leaves + 2.2, t1: E.blink3, hidden: true },
  { t0: E.blink3, t1: E.dee_coughs + 1.4, lie: FZ.bed3, head: 0, len: 1.8, cut: true },
  { t0: E.dee_coughs + 1.4, t1: E.choice3_out, lie: FZ.bed3, head: 0, len: 1.8, awake: true },
  { t0: E.choice3_out, t1: E.pulled_in, sit: [8.48, -34.4], seatY: .12, look: [7.3, -31.6], cut: true },
  { t0: E.pulled_in, t1: E.pulled_in + .01, hidden: true },
  { t0: E.pulled_in + .01, t1: E.blink_morning, sit: [8.48, -34.4], seatY: .12, look: FZ.rory, cut: true },
  { t0: E.blink_morning, t1: DUR, sit: [8.48, -34.4], seatY: .12, look: FZ.rory, cut: true },
]);
const sledAt = t => { const k = sp(t, E.drag_back + .9, E.drag_back + 5.3), P = [[-1.5, 6.3], [-.4, 2.6], [-.35, -.9]], n = P.length - 1, u = Math.min(n - 1e-4, k * n), i = Math.floor(u), f = u - i; return [P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f]; };
// санки едут носом вперёд по пути; Том лежит вдоль них головой к носу
const sledDir = t => { const a0 = E.drag_back + .9, b0 = E.drag_back + 5.3, tt = Math.max(a0 + .3, Math.min(b0 - .3, t)), a = sledAt(tt - .3), b = sledAt(tt + .3); return [b[0] - a[0], b[1] - a[1]]; };
const sledHead = t => { const d = sledDir(t); return Math.atan2(-d[0], -d[1]); };
TOM.track([
  { t0: 0, t1: HOOK1, sit: [7.38, -33.5], seatY: .12, look: FZ.handle },
  { t0: HOOK1, t1: E.tom_enters, hidden: true, cut: true },
  { t0: E.tom_enters, t1: E.tom_walk, walk: [[-.35, .1], [-.5, -1.6]], cut: true },
  { t0: E.tom_walk, t1: E.frost_sound, walk: [[-.5, -1.6], [-.5, -5.6], [1.0, -6.4], [4.6, -6.9]] },
  { t0: E.frost_sound, t1: ls(27), hidden: true },
  { t0: ls(27), t1: E.call_failed, walk: [[4.6, -6.9], [1.0, -6.4], [-.5, -5.6], [-.5, -2.6], [.1, -1.5], [-.3, -.7], [-.3, .1]], cut: true },
  { t0: E.call_failed, t1: E.tom_out, hidden: true },
  { t0: E.tom_out, t1: E.tom_handle, walk: [[-5.15, 7.4], [-5.2, 4.55], [-1.5, 4.55]], cut: true },
  { t0: E.tom_handle, t1: E.tom_runs, stand: [-1.5, 4.55], look: [-1.9, 6] },
  { t0: E.tom_runs, t1: E.tom_falls, walk: [[-1.5, 4.55], [-1.2, 5.3], [-1.5, 6.3]], stride: 250, run: true },
  { t0: E.tom_falls, t1: E.to_door + .5, sit: [-1.5, 6.3], seatY: .08, look: [-.3, 0] },                                             // сел в снег («Why is he just sitting down?»)
  { t0: E.to_door + .5, t1: E.tom_in, lie: sledAt, head: sledHead, len: 1.7, y: t => .07 + .1 * sp(t, E.syrup - .3, E.syrup + .2) },   // повалился (вне кадра); Рори приподнимает его, санки заходят под него
  { t0: E.tom_in, t1: E.knock1, lie: FZ.bed1, head: 0, len: 1.8, cut: true },
  { t0: E.knock1, t1: E.tom_sits, sit: [7.38, -33.5], seatY: .12, look: FZ.handle, cut: true },
  { t0: E.tom_sits, t1: DUR, sit: [7.38, -33.4], seatY: .12, look: FZ.rory, cut: true },
]);
TOM.emote([[0, { mouth: 'flat', brows: [10, .4] }], [E.tom_falls, { eyes: 'closed', mouth: 'frown' }], [E.knock1, { eyes: 'wide', mouth: 'O', brows: [18, .5] }], [E.tom_sits, { mouth: 'flat', brows: [4, 0] }]]);
RAY.emote([[0, { mouth: 'flat', brows: [6, .3] }], [E.h0, { mouth: 'flat' }], [E.frost_look, { brows: [8, .3] }], [E.h5, { brows: [0, 0], mouth: 'smile' }], [E.pop, { brows: [10, .3], mouth: 'flat' }], [E.knock1, { eyes: 'lid', brows: [0, -.2], mouth: 'flat' }], [E.wind_in, { eyes: 'rest', brows: [8, .2] }], [E.blink_morning, { mouth: 'smile', brows: [0, 0] }]]);
DEE.emote([[0, {}], [E.h1, { brows: [6, .2], mouth: 'flat' }], [E.tom_falls, { eyes: 'wideS', mouth: 'o', brows: [16, .5] }], [E.h3, { eyes: 'rest', brows: [8, .3], mouth: 'flat' }], [E.h5, { mouth: 'smile', brows: [0, 0] }], [E.pop, { brows: [12, .4], mouth: 'flat' }], [E.dee_coughs, { eyes: 'lid', mouth: 'o' }], [E.blink_morning, { eyes: 'rest', mouth: 'smile', brows: [0, 0] }]]);
// руки: рация у Рэя (вызывает Ди до смены — нет в v3), жесты
RAY.arms([[ls(49), le(50), { R: [240, -560] }], [E.ray_nods_freezer, E.ray_nods_freezer + 1.4, { R: [250, -640] }], [E.ray_looks_up, le(68), { R: [200, -900] }], [E.scarf, le(39), { L: [-150, -700], R: [150, -700] }], [ls(118), le(118), { R: [220, -500] }]]);
DEE.arms([[ls(51), le(51), { R: [250, -600] }], [ls(96), le(96), { L: [-230, -520], R: [230, -520] }], [ls(103), le(103), { L: [-170, -640], R: [170, -640] }]]);
TOM.arms([[E.tom_points, E.see_pan + 2.2, { L: [-260, -620] }], [E.knock1, E.tom_points, { R: [220, -700] }]]);

// ---------- камера-глаза: [t, позиция, взгляд] ----------
const REG = [1.6, 1.58, -4.3], EYE = 1.58;
const K = [];
const k = (t, p, l) => K.push([t, p, l]);
// хук: рука на ручке, взгляд вниз на Ди и Тома
k(0, [8.05, 1.5, -32.75], [7.7, 1.15, -31.84]); k(le(2), [8.05, 1.5, -32.75], [7.7, 1.15, -31.84]); k(E.hook_look_down + 1.1, [8.05, 1.5, -32.75], [8.3, .15, -33.6]); k(le(3), [8.05, 1.5, -32.75], [8.3, .15, -33.6]);
k(ls(4) + .8, [8.05, 1.5, -32.75], [7.38, .8, -33.5]); k(E.hook_cut, [8.05, 1.5, -32.75], [7.38, .8, -33.5]);
k(E.hook_cut + .01, REG, [1.9, 1.45, -3.47]); k(E.title_end, REG, [1.9, 1.45, -3.47]);
// HOUR 0: касса; отражение в экране, Ди у ленты, телефон, Рэй, вход Тома
k(E.h0, REG, [1.95, 1.48, -3.47]); k(E.h0 + 1.6, REG, [1.75, 1.45, -2.25]); k(E.scan, REG, [1.4, 1.0, -3.4]); k(ls(7), REG, [1.75, 1.45, -2.25]); k(le(12), REG, [.4, 1.5, -2.0]);
k(E.mom_text + .8, REG, [1.75, .75, -3.3]); k(E.typing + 3.0, REG, [1.75, .75, -3.3]); k(ls(13) + .6, REG, [-1.4, 1.5, -1.7]); k(le(14), REG, [-1.4, 1.5, -1.7]);
k(E.tom_enters + 1.0, REG, [-.4, 1.4, -.4]); k(E.tom_walk, REG, [-.5, 1.4, -1.6]); k(E.tom_walk + 1.6, REG, [-.5, 1.1, -4.6]); k(E.tom_walk + 3.2, REG, [3.9, 1.2, -1.95]); k(E.h1, REG, [3.9, 1.2, -1.95]);
// HOUR 1: иней (сначала слышно), к витрине, дыхание, палец, приложение, оповещение
k(E.frost_sound + 1.5, REG, [3.9, 1.2, -1.95]); k(E.frost_look + 1.0, REG, [-2.5, 2.0, 0]); k(E.go_window, REG, [-2.5, 2.0, 0]);
k(E.go_window + 1.0, [3.1, EYE, -4.6], [2.0, 1.6, -1.5]); k(E.go_window + 2.4, [3.1, EYE, -2.2], [-1.0, 1.6, -1.0]); k(E.go_window + 5.0, [-1.4, EYE, -1.1], [-1.25, 1.5, 0]);
k(E.finger + 1.4, [-1.4, EYE, -1.1], [-1.25, 1.33, 0]); k(E.app + .6, [-1.4, EYE, -1.1], [-1.1, .8, -.1]); k(le(17), [-1.4, EYE, -1.1], [-1.1, .8, -.1]); k(ls(18) + .5, [-1.4, EYE, -1.1], [-3.6, 1.5, -.5]);
k(ls(19) + .4, [-1.4, EYE, -1.1], [1.3, 1.5, -.7]); k(ls(20) + .4, [-1.4, EYE, -1.1], [-3.6, 1.5, -.5]); k(ls(21) + .3, [-1.4, EYE, -1.1], [1.3, 1.5, -.7]); k(ls(22) + .4, [-1.4, EYE, -1.1], [-3.6, 1.5, -.5]);
k(E.alert + .7, [-1.4, EYE, -1.1], [-1.1, .8, -.1]); k(le(24), [-1.4, EYE, -1.1], [-1.1, .8, -.1]); k(ls(26) + .4, [-1.4, EYE, -1.1], [-3.6, 1.5, -.5]); k(ls(27) + .4, [-1.4, EYE, -1.1], [1.3, 1.5, -.7]); k(ls(28) + .3, [-1.4, EYE, -1.1], [-3.6, 1.5, -.5]); k(ls(29) + .3, [-1.4, EYE, -1.1], [1.3, 1.5, -.7]);
k(E.tom_leaves + .8, [-1.4, EYE, -1.1], [.6, 1.3, -2.6]); k(E.call, [-1.4, EYE, -1.1], [-.35, 1.3, .1]); k(E.call + .8, [-1.4, EYE, -1.1], [-1.1, .8, -.1]); k(le(30), [-1.4, EYE, -1.1], [-1.1, .8, -.1]);
// HOUR 1.5: стартер (слышно), пикап, бег, падение, к двери
k(E.starter2 + 1.0, [-1.4, EYE, -1.1], [-1.1, .8, -.1]); k(E.look_truck + .8, [-1.4, EYE, -1.1], [-3.4, 1.3, 7]); k(E.tom_out + 1.2, [-1.4, EYE, -1.1], [-5.1, 1.2, 6.5]); k(E.tom_handle, [-1.4, EYE, -1.1], [-1.6, 1.1, 4.6]);
k(E.tom_runs + 2.4, [-1.4, EYE, -1.1], [-1.4, .9, 5.8]); k(E.tom_falls + 1.6, [-1.4, EYE, -1.1], [-1.5, .4, 6.3]); k(ls(34), [-1.4, EYE, -1.1], [-1.5, .4, 6.3]); k(ls(34) + .8, [-1.4, EYE, -1.1], [-3.6, 1.5, -.5]); k(E.to_door, [-1.4, EYE, -1.1], [-3.6, 1.5, -.5]);
k(E.to_door + 1.1, [-.45, EYE, -1.25], [-.35, 1.2, .1]); k(E.ray_hand + .5, [-.45, EYE, -1.25], [-1.25, 1.3, -.55]); k(ls(36) + .5, [-.45, EYE, -1.25], [1.3, 1.5, -.7]); k(ls(37) + .5, [-.45, EYE, -1.25], [-1.25, 1.5, -.55]); k(E.choice1_in + .6, [-.45, EYE, -1.25], [-.35, 1.15, .1]); k(E.choice1_out, [-.45, EYE, -1.25], [-.35, 1.15, .1]);
// HOUR 2: шарф, рычаг, дверь, пробежка одним куском, Том, санки, назад
k(E.h2, [-.45, EYE, -1.25], [-1.25, 1.5, -.55]); k(E.lever, [-.45, EYE, -1.25], [-1.25, 1.5, -.55]); k(E.lever + .8, [-.45, EYE, -1.25], [-.95, 2.31, -.12]); k(E.door_open + 1.2, [-.4, EYE, -.75], [-.35, 1.3, 1.5]);
k(E.wind + .6, [-.35, EYE, -.25], [-.4, 1.2, 4]); k(E.run_out, [-.35, EYE, .35], [-.4, 1.1, 5]); k(E.run_out + 3.0, [-.9, EYE, 4.9], [-1.5, .5, 6.3]); k(E.phone_dies + .6, [-.9, EYE, 4.9], [-.7, .9, 5.6]); k(le(42), [-.9, 1.3, 5.2], [-1.5, .4, 6.3]);
k(E.at_tom + 2.0, [-1.0, 1.0, 5.6], [-1.5, .3, 6.3]); k(E.syrup + 1.2, [-1.0, 1.0, 5.6], [-1.1, .1, 6.0]); k(E.load_sled + 2.0, [-1.0, 1.1, 5.5], [-1.5, .25, 6.3]); k(E.glove + .8, [-1.0, 1.3, 5.4], [-.6, 1.0, 5.2]); k(le(43), [-1.0, 1.3, 5.4], [-.6, 1.0, 5.2]);
k(E.drag_back, [-.7, EYE, 4.6], [-.35, 1.2, 0]); k(E.drag_back + 3.2, [-.35, EYE, .2], [-.35, 1.3, -2]); k(E.drag_back + 4.5, [.7, EYE, -1.9], [-.4, 1.2, -4]); k(E.door_shut + .8, [.7, EYE, -1.9], [-.35, 1.2, .1]);
k(E.exhale1 + 2.5, [.7, 1.2, -1.9], [-.35, .2, -.9]); k(E.exhale1 + 7.5, [.7, 1.35, -1.9], [-.35, .2, -.9]); k(E.lights_half + .8, [.7, EYE, -1.9], [0, 3.6, -8]); k(ls(45) + .5, [.7, EYE, -1.9], [1.3, 1.5, -.7]); k(ls(46) + .5, [.7, EYE, -1.9], [-1.6, 1.5, -1.6]);
// HOUR 3: термометр, спор, морозилка, цепочка коробок, отражение, монитор, Том внутрь
k(E.h3, [.7, EYE, -1.9], [-1.6, 1.5, -1.6]); k(E.thermo_52 + .4, [.7, EYE, -1.9], [-.5, 1.4, -8]); k(ls(48) + .4, [.7, EYE, -1.9], [-1.6, 1.5, -1.6]); k(ls(51) + .4, [.7, EYE, -1.9], [1.3, 1.5, -.7]); k(ls(52) + .3, [.7, EYE, -1.9], [-1.6, 1.5, -1.6]); k(ls(53), [.7, EYE, -1.9], [1.3, 1.5, -.7]); k(ls(54) + .3, [.7, EYE, -1.9], [-1.6, 1.5, -1.6]); k(ls(55) + .2, [.7, EYE, -1.9], [1.3, 1.5, -.7]);
k(E.ray_nods_freezer + .8, [.7, EYE, -1.9], [-1.6, 1.5, -1.6]); k(E.walk_freezer, [.7, EYE, -1.9], [-.5, 1.4, -5]); k(E.walk_freezer + .9, [-.5, EYE, -2.4], [-.5, 1.4, -6]); k(E.walk_freezer + 2.2, [-.5, EYE, -5.0], [.6, 1.4, -7]); k(E.walk_freezer + 2.9, [.1, EYE, -5.8], [1.0, 1.4, -7.1]); k(le(58), [.1, EYE, -5.8], [1.0, 1.4, -7.1]);
k(E.chain_boxes, [.1, EYE, -5.8], [1.0, 1.4, -7.1]); k(E.chain_boxes + .01, [7.9, EYE, -30.0], [7.3, 1.1, -31.6]); k(E.chain_boxes + 2.5, [7.9, EYE, -30.0], [9.4, 1.3, -29.6]); k(E.chain_boxes + 5, [7.9, EYE, -30.0], [6.5, 1.3, -29.0]); k(E.reflect_door + 1.2, [7.6, EYE, -30.6], [8.9, 1.3, -31.5]);
k(E.monitor + 1.4, [7.6, EYE, -30.6], [7.3, 1.4, -31.6]); k(E.tom_in + 2.2, [7.5, EYE, -32.4], [7.38, .2, -33.5]); k(E.shelter0 + 1.2, [7.5, EYE, -32.4], [8.5, 1.2, -35]); k(E.h4, [7.5, EYE, -32.4], [8.5, 1.2, -35]);
// HOUR 4: вода — идём с тележкой, бутылка со льдом, трубы
k(E.h4 + .01, [1.05, EYE, -19.8], [1.3, 1.3, -14]); k(E.walk_water + 3.4, [1.05, EYE, -15.2], [1.9, 1.3, -12.6]); k(le(61), [1.05, EYE, -15.2], [1.9, 1.4, -12.6]);
k(E.bottle_ice + 1.0, [1.05, EYE, -15.2], [2.6, .35, -14.6]); k(ls(62) + .3, [1.05, EYE, -15.2], [.3, 1.5, -12.2]); k(ls(63) + .3, [1.05, EYE, -15.2], [1.9, 1.5, -12.6]); k(ls(64) + .3, [1.05, EYE, -15.2], [.3, 1.5, -12.2]); k(ls(65) + .2, [1.05, EYE, -15.2], [1.9, 1.5, -12.6]);
k(E.load_water + 1.4, [1.05, EYE, -15.2], [2.6, .9, -15.4]); k(E.ray_looks_up + .8, [1.05, EYE, -15.2], [1.9, 1.5, -12.6]); k(ls(67) + .8, [1.05, EYE, -15.2], [1.4, 3.6, -13]); k(ls(69), [1.05, EYE, -15.2], [1.4, 3.6, -13]); k(ls(69) + .6, [1.05, EYE, -15.2], [1.9, 1.5, -12.6]);
k(E.push_cart, [1.05, EYE, -15.2], [1.9, 1.5, -12.6]); k(E.push_cart + 3.0, [1.05, EYE, -19.6], [3, 1.2, -21.5]); k(E.h5 - .02, [1.05, EYE, -19.6], [3, 1.2, -21.5]);
// HOUR 5: долина в морозилке
const SIT = [9.75, 1.0, -32.75];
k(E.h5, SIT, [8.2, .5, -35.4]); k(E.candles + 2.2, SIT, [8.2, .55, -35.4]); k(ls(71) + .4, SIT, [8.48, .9, -34.4]); k(ls(73) + .3, SIT, [8.48, .9, -34.4]); k(E.ray_jacket + .8, SIT, [7.38, .2, -33.5]); k(E.kid_text + 1.4, SIT, [7.38, .2, -33.4]);
k(ls(77) + .4, SIT, [9.4, 1.1, -35.3]); k(ls(78) + .6, SIT, [8.2, .6, -35.5]); k(ls(79) + .3, SIT, [8.48, .9, -34.4]); k(ls(80) + .3, SIT, [9.4, 1.1, -35.3]); k(E.mom_msg + .7, SIT, [9.9, .35, -32.5]); k(E.not_delivered + 2.2, SIT, [9.9, .35, -32.5]); k(ls(82) + .4, SIT, [9.4, 1.1, -35.3]); k(E.valley_end + 2.4, SIT, [9.4, 1.1, -35.3]);
// HOUR 6: хлопок сквозь стену, выходим, спринклер, скольжение
k(E.pop + .5, SIT, [7.3, 1.4, -31.6]); k(E.h6, SIT, [7.3, 1.4, -31.6]); k(E.door_out6 + .8, [7.6, EYE, -32.4], [7.3, 1.4, -30]); k(E.door_out6 + 1.6, [7.3, EYE, -31.0], [6.0, 1.4, -26]); k(E.see_sprinkler, [6.0, EYE, -24.6], [3, 1.6, -15]); k(E.see_sprinkler + 2.2, [1.2, EYE, -20.4], [1.0, 1.6, -10]); k(E.run_front + 2.8, [1.0, EYE, -9.0], [.5, 2.4, -3]);
k(E.slip + .5, [1.05, 1.25, -7.9], [1.9, .9, -7.2]); k(E.slip + 1.4, [1.1, EYE, -7.5], [0, 3.0, -1.5]); k(le(87), [1.1, EYE, -7.5], [0, 3.0, -1.5]); k(ls(88) + .6, [1.1, EYE, -7.5], [1.9, 1.5, -10.2]); k(ls(89) + .3, [1.1, EYE, -7.5], [3.9, 1.5, -6.95]); k(ls(90) + .3, [1.1, EYE, -7.5], [1.9, 1.5, -10.2]);
k(E.thermo_36 + .9, [1.1, EYE, -7.5], [0, 1.2, -3]); k(ls(91) + .5, [1.1, EYE, -7.5], [3.9, 1.5, -6.95]); k(ls(92) + .4, [1.1, EYE, -7.5], [1.9, 1.5, -10.2]); k(E.exhale6 + 2, [1.1, EYE, -7.5], [0, 2.6, -1.5]); k(E.h7 - .02, [1.1, EYE, -7.5], [0, 2.6, -1.5]);
// HOUR 7: подсобка, баллон, уголь
k(E.h7, [6.1, EYE, -29.4], [8.5, 1.2, -26.0]); k(E.dee_tank + 2.2, [6.1, EYE, -29.4], [7.0, 1.3, -27.6]); k(E.valve + .5, [6.1, EYE, -29.4], [6.3, .5, -28.2]); k(le(97), [6.1, EYE, -29.4], [6.3, .5, -28.2]); k(ls(98) + .4, [6.1, EYE, -29.4], [5.4, 1.5, -27.2]);
k(E.dee_charcoal + 1.2, [6.1, EYE, -29.4], [7.6, 1.2, -28.6]); k(ls(101) + .3, [6.1, EYE, -29.4], [5.4, 1.5, -27.2]); k(ls(103) + .2, [6.1, EYE, -29.4], [7.6, 1.3, -28.6]); k(E.choice2_out, [6.1, EYE, -29.4], [7.6, 1.0, -28.6]);
// HOUR 8–9: ожидание в морозилке с морганиями
k(E.choice2_out + .01, [6.4, EYE, -29.2], [7.6, 1.0, -28.6]); k(E.take_bag + 2.2, [7.3, EYE, -31.1], [8.35, .3, -31.9]); k(E.in_box8, [7.3, EYE, -31.1], [8.35, .3, -31.9]); k(E.in_box8 + .01, SIT, [8.48, .9, -34.4]);
k(ls(105) + .3, SIT, [9.4, 1.1, -35.3]); k(ls(110) + .4, SIT, [9.4, 1.1, -35.3]); k(ls(112) + .4, SIT, [8.48, .9, -34.4]); k(E.dee_leaves + 2.0, SIT, [7.3, 1.3, -31.9]); k(E.thud + .5, SIT, [8.5, .1, -34]); k(ls(115) + .4, SIT, [9.4, 1.1, -35.3]); k(E.h9 + 1.5, SIT, [8.48, .25, -33.5]); k(E.knock1, SIT, [8.2, .6, -35.4]);
// HOUR 9: стук, плывёт, противень, Ди, Рэй, ручка, тишина, дверь
k(E.woozy_open + 1.2, SIT, [7.38, .8, -33.5]); k(E.tom_points + 1.4, SIT, [7.38, .8, -33.5]); k(E.see_pan + 1.4, SIT, [7.22, .1, -35.8]); k(le(116), SIT, [7.22, .1, -35.8]); k(E.shake_dee + .9, [9.1, .8, -33.3], [8.48, .15, -33.5]); k(le(117), [9.1, .8, -33.3], [8.48, .15, -33.5]);
k(E.look_ray + .8, [9.1, .9, -33.3], [9.4, 1.1, -35.3]); k(le(120), [9.1, .9, -33.3], [9.4, 1.1, -35.3]); k(E.hand_on_handle + 1.5, [8.05, 1.5, -32.75], [7.7, 1.15, -31.84]); k(le(122), [8.05, 1.5, -32.75], [7.7, 1.15, -31.84]); k(ls(123) + .5, [8.05, 1.5, -32.75], [9.2, 1.0, -35.0]);
k(ls(124) + .9, [8.05, 1.5, -32.75], [7.38, .8, -33.5]); k(le(125) + .6, [8.05, 1.5, -32.75], [7.38, .8, -33.5]); k(E.silence + 1.5, [8.05, 1.5, -32.75], [7.7, 1.15, -31.84]); k(E.door_rip, [8.05, 1.5, -32.75], [7.7, 1.15, -31.84]); k(E.door_rip + .9, [7.6, 1.5, -32.3], [7.0, 1.2, -29]);
k(E.wind_in + 1.5, [7.6, 1.5, -32.3], [8.48, .2, -33.5]); k(E.dee_coughs + 1.5, [7.6, 1.3, -32.6], [8.48, .2, -33.5]); k(ls(128) + .5, [7.6, 1.4, -32.6], [9.4, 1.1, -35.3]); k(E.choice3_in + .8, [7.6, 1.5, -32.5], [7.2, 1.3, -28]); k(E.choice3_out, [7.6, 1.5, -32.5], [7.2, 1.3, -28]);
// HOUR 10: кульминация одним куском — по льду к ряду 9 и обратно на голос
k(E.h10, [7.3, EYE, -31.9], [6.6, 1.3, -28]); k(E.step_out + 1.2, [7.0, EYE, -30.6], [6.0, 1.3, -26]); k(E.cross_ice, [6.0, EYE, -25.6], [6.0, 1.3, -22]); k(E.cross_ice + 2.4, [5.6, EYE, -22.3], [3.5, 1.2, -20.5]); k(E.cross_ice + 5, [4.6, EYE, -20.5], [4.9, 1.2, -16]);
k(E.water_aisle + 1.5, [4.9, EYE, -19.4], [3.6, .7, -16]); k(E.slip2 + .5, [4.9, 1.25, -18.9], [5.6, .8, -17.5]); k(E.slip2 + 1.2, [4.9, EYE, -18.7], [5.2, 1.3, -15]); k(E.run_mid + 3.6, [5.2, EYE, -17.2], [5.4, 1.4, -14]); k(E.crack + .5, [5.2, EYE, -17.1], [0, 2.0, 0]); k(le(132), [5.2, EYE, -17.1], [0, 2.0, 0]);
k(E.to_aisle9 + 3.6, [5.5, EYE, -16.1], [6.6, 1.53, -15.9]); k(E.grab_bags + 5.4, [5.5, EYE, -16.1], [6.6, 1.4, -15.6]); k(E.phone_off + 1.0, [5.5, EYE, -16.1], [5.3, .8, -15.6]); k(le(133), [5.5, EYE, -16.3], [5.4, 1.3, -19]);
k(E.blind_walk + 6, [5.3, EYE, -19.6], [5.6, 1.3, -22.5]); k(E.blind_walk + 12, [5.9, EYE, -23.4], [6.0, 1.3, -26]); k(E.blind_walk + 20, [6.5, EYE, -28.4], [7.2, 1.3, -31]); k(E.see_candle + 3.6, [7.2, EYE, -30.8], [7.4, 1.2, -32.4]); k(E.pulled_in + 2.0, [7.9, EYE, -32.6], [8.4, 1.0, -34.4]);
k(E.door_shut10 + 1.2, [8.3, 1.3, -32.9], [7.3, 1.3, -31.7]); k(ls(136) + .4, [8.6, 1.1, -32.9], [9.4, 1.1, -35.3]); k(ls(138) + .4, [8.6, 1.1, -32.9], [8.48, .9, -34.4]); k(E.exhale10 + 2.6, [9.3, 1.0, -32.8], [8.2, .5, -35.3]); k(E.blink_morning + .99, [9.3, 1.0, -32.8], [8.2, .5, -35.3]);
// HOUR 12: утро
k(E.blink_morning + 1, SIT, [7.3, 1.4, -31.7]); k(E.grey_light + 2.0, SIT, [7.3, 1.4, -31.7]); k(E.phone_alive + .8, SIT, [9.9, .35, -32.5]); k(le(140), SIT, [9.9, .35, -32.5]); k(ls(141) + .4, SIT, [8.48, .9, -34.4]); k(ls(142) + .3, SIT, [8.9, 1.2, -34.6]);
k(E.ray_opens + 1.8, SIT, [7.5, 1.4, -32.3]); k(le(144), SIT, [7.5, 1.4, -32.3]); k(ls(145) + .5, SIT, [8.48, .9, -34.4]); k(E.dee_laughs + 1.8, SIT, [8.48, .9, -34.4]);
k(E.tom_sits + 1.0, SIT, [7.38, .8, -33.4]); k(le(150), SIT, [7.38, .8, -33.4]); k(ls(152) + .3, SIT, [9.4, 1.1, -35.3]); k(E.tom_types + 2.2, SIT, [7.38, .5, -33.3]); k(ls(153) + .4, SIT, [9.4, 1.1, -35.3]); k(ls(156) + .4, SIT, [7.38, .8, -33.4]);
k(E.delivered + .8, SIT, [9.9, .35, -32.5]); k(DUR, SIT, [9.9, .35, -32.5]);
F.camKeys(K);

// ---------- экраны телефона ----------
const battOf = t => Math.round(lerpKeys(t, [[E.h0, 71], [E.h2, 64], [E.shelter0, 58], [E.h4, 49], [E.h5, 44], [E.h7, 31], [E.blink1_open, 18], [E.h9, 11], [E.h10, 9], [E.phone_off, 3], [E.phone_alive, 2], [E.delivered, 1]]));
const clockOf = t => { const h = lerpKeys(t, [[E.h0, 19.67], [E.h1, 20.67], [E.h2, 21.67], [E.h3, 22.67], [E.h4, 23.67], [E.h5, 24.67], [E.h6, 25.67], [E.h7, 26.67], [E.h8, 27.67], [E.h9, 28.67], [E.h10, 29.67], [E.h12, 31.67]]) % 24; return `${Math.floor(h)}:${String(Math.floor(h % 1 * 60)).padStart(2, '0')}`; };
const outF = t => Math.round(lerpKeys(t, [[E.h0, -4], [E.app, -19], [E.app + 1.4, -27], [E.starter1, -41], [E.to_door, -58], [E.choice1_in, -61], [E.h3, -80], [E.h4, -92], [E.h5, -100], [E.h6, -112], [E.h7, -128], [E.h8, -133], [E.h9, -139], [E.h10, -143], [E.h12, -148]]));
function bar(g, x, y, w, t, sig = 1) { g.fillStyle = '#cfd6e4'; g.font = '600 22px "Segoe UI", Arial'; g.textAlign = 'left'; g.fillText(clockOf(t), x + 22, y + 34); g.textAlign = 'right'; g.fillText(sig ? '▂▄▆' : 'No service', x + w - 76, y + 34); const b = battOf(t); g.fillStyle = b < 15 ? '#ff7a6a' : '#cfd6e4'; g.fillText(b + '%', x + w - 16, y + 34); }
const SCR = {
  weather: (t) => (g, x, y, w, h) => { g.fillStyle = '#101624'; g.fillRect(x, y, w, h); bar(g, x, y, w, t); g.textAlign = 'center'; g.fillStyle = '#8fb5ff'; g.font = '600 26px "Segoe UI"'; g.fillText('Hollis · now', x + w / 2, y + 150); g.fillStyle = '#fff'; g.font = 'bold 118px "Segoe UI"'; g.fillText(outF(t) + '°', x + w / 2, y + 300); g.font = '26px "Segoe UI"'; g.fillStyle = '#9fb0c8'; g.fillText('Feels like ' + (outF(t) - 14) + '°', x + w / 2, y + 350); },
  mom: (t, typed, status, reply) => (g, x, y, w, h) => { g.fillStyle = '#101624'; g.fillRect(x, y, w, h); bar(g, x, y, w, t, status !== 'Not delivered'); g.textAlign = 'center'; g.fillStyle = '#e6e9f0'; g.font = 'bold 26px "Segoe UI"'; g.fillText('Mom', x + w / 2, y + 90);
    g.fillStyle = '#2b3242'; g.beginPath(); g.roundRect(x + 18, y + 130, 262, 88, 22); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'left'; g.font = '23px "Segoe UI"'; g.fillText('home by 8?', x + 38, y + 168); g.fillText('pancakes 🥞', x + 38, y + 200);
    if (typed) { g.fillStyle = '#2f7cf6'; g.beginPath(); g.roundRect(x + 60, y + 250, 262, 88, 22); g.fill(); g.fillStyle = '#fff'; g.fillText(typed.slice(0, 17), x + 80, y + 288); g.fillText(typed.slice(17), x + 80, y + 320); }
    if (status) { g.fillStyle = status === 'Delivered' ? '#9fe0b8' : '#ff8a8a'; g.font = '20px "Segoe UI"'; g.textAlign = 'right'; g.fillText(status, x + 322, y + 368); }
    if (reply) { g.fillStyle = '#2b3242'; g.beginPath(); g.roundRect(x + 18, y + 400, 290, 118, 22); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'left'; g.font = '22px "Segoe UI"'; ['pancakes are frozen.', 'so am I.', 'come home ♥'].forEach((s, i) => g.fillText(s, x + 38, y + 436 + i * 30)); } },
  alert: (t) => (g, x, y, w, h) => { g.fillStyle = '#3a0f14'; g.fillRect(x, y, w, h); bar(g, x, y, w, t); g.textAlign = 'center'; g.fillStyle = '#ffdede'; g.font = 'bold 27px "Segoe UI"'; g.fillText('⚠ EMERGENCY ALERT', x + w / 2, y + 130); g.fillStyle = '#ffb0b0'; g.font = '600 22px "Segoe UI"'; g.fillText('Hollis County', x + w / 2, y + 170);
    g.fillStyle = '#fff'; g.font = '24px "Segoe UI"'; ['Extreme cold.', 'Temperatures may reach', '', 'by morning.', 'Shelter now, or stay', 'indoors. Do not travel.'].forEach((s, i) => g.fillText(s, x + w / 2, y + 230 + i * 44)); g.font = 'bold 64px "Segoe UI"'; g.fillStyle = '#ffd24a'; g.fillText('−148°F', x + w / 2, y + 338); },
  call: (t, failed) => (g, x, y, w, h) => { g.fillStyle = '#13261d'; g.fillRect(x, y, w, h); bar(g, x, y, w, t); g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = 'bold 50px "Segoe UI"'; g.fillText('Mom', x + w / 2, y + 230); g.font = '28px "Segoe UI"'; g.fillStyle = failed ? '#ff8a8a' : '#9fe0b8'; g.fillText(failed ? 'Call Failed' : 'Calling…', x + w / 2, y + 285); },
  dead: () => (g, x, y, w, h) => { g.fillStyle = '#050608'; g.fillRect(x, y, w, h); },
  torch: (t) => (g, x, y, w, h) => { g.fillStyle = '#0c0f16'; g.fillRect(x, y, w, h); bar(g, x, y, w, t, 0); g.textAlign = 'center'; g.fillStyle = '#ffe9b0'; g.font = 'bold 30px "Segoe UI"'; g.fillText('🔦 Flashlight', x + w / 2, y + 300); },
  morning: (t) => (g, x, y, w, h) => { g.fillStyle = '#101624'; g.fillRect(x, y, w, h); bar(g, x, y, w, t, 0); g.textAlign = 'center'; g.fillStyle = '#8fb5ff'; g.font = '600 26px "Segoe UI"'; g.fillText('Hollis · now', x + w / 2, y + 150); g.fillStyle = '#ffd24a'; g.font = 'bold 110px "Segoe UI"'; g.fillText('−148°', x + w / 2, y + 300); },
};
function phoneAt(t) {
  const P = F.phone, glove = t >= E.scarf && t < E.h3; const sc = (key, fn, pose = 'up') => { P.screen(key + (glove ? 'g' : ''), fn, { glove }); P.pose(pose); };
  if (t < E.hook_cut) return sc('hk' + battOf(t), SCR.torch(t), 'down');
  if (t < E.mom_text) return P.pose('hidden');
  if (t < E.typing + 3.2) return sc('mom' + Math.floor(Math.max(0, t - E.typing) * 9), SCR.mom(t, 'save me the burnt ones'.slice(0, Math.max(0, Math.floor((t - E.typing) * 9)))));
  if (t < E.app) return P.pose('hidden');
  if (t < E.alert) return sc('w' + outF(t), SCR.weather(t), t < ls(18) ? 'up' : 'down');
  if (t < ls(25)) return sc('al', SCR.alert(t));
  if (t < E.call) return sc('al', SCR.alert(t), 'down');
  if (t < E.starter2 + 1) return sc('c' + (t >= E.call_failed), SCR.call(t, t >= E.call_failed));
  if (t < E.to_door) return sc('w' + outF(t), SCR.weather(t), 'down');
  if (t < E.choice1_out) return sc('w' + outF(t), SCR.weather(t), t > E.choice1_in - 1.5 ? 'up' : 'down');
  if (t < E.run_out) return P.pose('hidden');
  if (t < E.phone_dies) return sc('w' + outF(t), SCR.weather(t), 'down');
  if (t < le(42)) return sc('dead', SCR.dead(), 'up');
  if (t < E.shelter0) return P.pose('hidden');
  if (t < E.h4) return sc('w' + outF(t) + battOf(t), SCR.weather(t), 'up');
  if (t < E.mom_msg) return P.pose('hidden');
  if (t < ls(81)) return sc('mm' + (t >= E.not_delivered), SCR.mom(t, "I'm okay. Staying at work", t >= E.not_delivered ? 'Not delivered' : ''));
  if (t < E.h7) return P.pose('hidden');
  if (t < E.choice2_in) return sc('tr' + battOf(t), SCR.torch(t), 'torch');
  if (t < E.h9) return P.pose('hidden');
  if (t < E.knock1) return sc('w' + battOf(t), SCR.weather(t), 'up');
  if (t < E.h10) return P.pose('hidden');
  if (t < E.phone_off) return sc('tr' + battOf(t), SCR.torch(t), 'torch');
  if (t < E.dark) return sc('dead', SCR.dead(), 'up');
  if (t < E.phone_alive) return P.pose('hidden');
  if (t < ls(141)) return sc('mo' + battOf(t), SCR.morning(t));
  if (t < E.delivered) return P.pose('hidden');
  return sc('fin' + (t >= E.mom_reply) + battOf(t), SCR.mom(t, "I'm okay. Staying at work", 'Delivered', t >= E.mom_reply));
}

// ---------- состояние магазина ----------
const HALLF = t => Math.round(lerpKeys(t, [[E.h0, 68], [E.lights_half, 64], [E.thermo_52, 52], [E.h4, 44], [E.bottle_ice, 41], [E.pop, 38], [E.thermo_36, 36], [E.h7, 30], [E.h9, 14], [E.h10, 6], [E.h12, -4]]));
const SHELTER = t => (t < E.hook_cut ? 45 : t < E.shelter0 ? null : Math.round(lerpKeys(t, [[E.shelter0, 0], [E.candles, 2], [E.candles + 2, 28], [E.shelter_rise + 2.6, 45], [E.take_bag, 45], [E.h8 + 3, 41], [E.blink1_open, 38], [E.h9, 43], [E.door_rip, 45], [E.door_rip + 2.5, 15], [E.pulled_in, 12], [E.exhale10, 22], [E.blink_morning + 1, 34]])));
function setAt(t) {
  const hook = t < E.hook_cut, powerOff = t >= E.lights_half, emerg = t >= E.pop + .9;
  S.setLights({ hall: hook ? 0 : emerg ? 0 : powerOff ? .42 : 1, fridges: hook || powerOff ? 0 : 1, freezer: 0, outside: t >= E.h9 && !hook ? .5 : 1 });
  S.setEmergency(emerg && !hook && t < E.blink_morning + 1 ? 1 : 0);
  S.setFrost(hook ? 1 : lerpKeys(t, [[E.frost_sound, 0], [E.app, .22], [E.to_door, .4], [E.h3, .65], [E.h5, .85], [E.h9, 1]]), 0);
  S.setFrostBreath(sp(t, E.breath_glass, E.breath_glass + .8) * (1 - sp(t, E.app + 3, E.alert))); S.setFrostFinger(sp(t, E.finger, E.finger + 1.2) * (1 - sp(t, ls(19), E.alert + 4)), 1);
  S.setTruckTemp(t >= E.starter1 && t < E.h3 ? '−41°F' : ''); S.setPharmacyTemp(outF(t) + '°F'); S.setHallTemp(hook ? 14 : HALLF(t));
  S.setDoorsGrind(0); S.setDoorLever(sp(t, E.lever + .6, E.lever + 1.2)); S.setDoorOpen(Math.max(sp(t, E.door_open, E.door_open + 1.6) * (1 - sp(t, E.door_shut + .8, E.door_shut + 1.4)), sp(t, E.tom_enters - .5, E.tom_enters) * (1 - sp(t, E.tom_enters + 1.2, E.tom_enters + 1.9)), sp(t, E.call_failed - 1.8, E.call_failed - 1.2) * (1 - sp(t, E.call_failed + .1, E.call_failed + .8))));
  S.setPipeFrost(sp(t, E.h3, E.pop)); S.setSprinkler(hook ? 1 : t < E.pop ? 0 : lerpKeys(t, [[E.pop, .1], [E.see_sprinkler + 2, .5], [E.h7, 1]])); S.setIce(hook ? 1 : sp(t, E.pop + 1, E.thermo_36)); S.setWaterFrozen(hook ? 1 : lerpKeys(t, [[E.h3, 0], [E.bottle_ice, .35], [E.h7, .7], [E.h10, 1]]));
  S.takeCharcoal(t >= E.dee_charcoal + 1.2); S.takePropaneFromCage(t >= E.h7); S.propaneTank.visible = t >= E.h7 && !hook; S.takeSleepingBags(t >= E.grab_bags + 5 ? 4 : t >= E.grab_bags ? Math.floor((t - E.grab_bags) / 1.3) : 0); S.takeFilmRoll(t >= E.grab_bags + 5.4);
  const inBox = hook || t >= E.tom_in;
  S.setCandles(hook ? 1 : t < E.lighter + 1.2 ? 0 : t < E.candles + 2 ? Math.min(3, 1 + Math.floor((t - E.lighter - 1.2) / .9)) : t < E.blink1_open ? 3 : t < E.blink_morning + 1 ? 2 : 1, 3);
  S.setBedding(hook ? 4 : t < E.tom_in ? 0 : t < E.pulled_in + 2 ? 3 : 4, t >= E.pulled_in + 2 && !hook ? 4 : 0);
  S.setCharcoalBagAtDoor(!hook && t >= E.take_bag + 2 && t < E.blink3); S.setCharcoalPan(hook ? .9 : t >= E.blink3 && t < E.door_rip + .6 ? .9 : 0);
  S.setFreezerDoor(hook ? 0 : t < E.chain_boxes ? 0 : t < E.shelter0 + 1 ? 1 : t >= E.h4 && t < E.h4 + 2 ? 1 : t >= E.door_out6 && t < E.door_out6 + 3 ? 1 : (t >= E.take_bag + 1 && t < E.in_box8) ? 1 : (t >= E.dee_leaves + 1.2 && t < E.dee_leaves + 2.6) ? 1 : (t >= E.door_rip && t < E.pulled_in + 1.4) ? 1 : (t >= E.ray_opens + 1.2 ? .35 : 0));
  // движимое: санки, тележка Ди, тележка с водой
  const sl = t < E.h2 ? [8.4, -24.8] : t < E.glove + 2.6 ? (k => [cam.position.x + .5 + (-1.5 - cam.position.x - .5) * k, cam.position.z + .9 + (6.3 - cam.position.z - .9) * k])(sp(t, E.syrup, E.load_sled)) : t < E.tom_in ? sledAt(t) : [9.9, -30.8]; S.sled.position.set(sl[0], 0, sl[1]); { const d = sledDir(t); S.sled.rotation.y = t >= E.syrup && t < E.tom_in ? Math.PI / 2 + (Math.atan2(d[0], d[1]) - Math.PI / 2) * sp(t, E.syrup, E.load_sled) : t >= E.h2 && t < E.tom_in ? Math.PI / 2 : 0; }
  S.setBedBodies([...(TOM.pos(t).lying && t >= E.tom_in ? [0] : []), ...(DEE.pos(t).lying ? [2] : [])]);
  const dl = DEE.pos(t); S.dolly.position.set(t < E.go_window ? (t < E.h0 ? dl.x + .0 : 2.5) : 11.4, 0, t < E.go_window ? (t < E.h0 ? dl.z + .9 : -2.2) : -25); S.dolly.visible = !hook;
  const cz = t >= E.h4 && t < E.h5; S.cart.position.set(cz ? cam.position.x + .0 : 10.3, 0, cz ? cam.position.z - .95 : -25); S.cart.rotation.y = 0;
  // монитор охраны: мы со стороны
  if (t >= E.monitor - 1 && t < E.tom_in) { const c = S.securityScreen, g = c.ctx; g.fillStyle = '#0d1a14'; g.fillRect(0, 0, 512, 320); g.strokeStyle = '#2f6b4a'; g.lineWidth = 2; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(0, i * 40); g.lineTo(512, i * 40); g.stroke(); }
    g.fillStyle = '#7fd4a0'; for (const [x, h2] of [[150, 90], [230, 110], [310, 96], [390, 60]]) { g.beginPath(); g.arc(x, 200 - h2, 18, 0, 7); g.fill(); g.fillRect(x - 14, 200 - h2 + 16, 28, h2 - 16); } g.font = 'bold 22px monospace'; g.fillText('CAM 04 · BACKROOM · REC', 16, 30); g.fillText(clockOf(t), 430, 30); c.texture.needsUpdate = true; }
}
// ---------- взгляд: веки, плывёт, иней, шарф, пар, холод ----------
let TORCH = false;
function eyesAt(t) {
  const bl = (a, d = .5, hold = .0) => Math.max(0, Math.min(1, (t - a) / d * 2)) * (1 - sp(t, a + d / 2 + hold, a + d + hold));
  const blink = Math.max(bl(E.blink1, 1.6, .6), bl(E.blink2, 1.5, .5), bl(E.blink3, 1.6, .6), sp(t, E.eyes_heavy, E.eyes_heavy + 2.2) * (1 - sp(t, E.woozy_open, E.woozy_open + 1.6)), bl(E.blink_morning, 2.0, .8),
    t >= E.silence && t < E.door_rip ? .12 + .1 * Math.sin((t - E.silence) * 1.3) : 0);
  const outside = sp(t, E.wind, E.wind + 1.5) * (1 - sp(t, E.door_shut, E.exhale1 + 6));
  const hallCold = t < E.hook_cut ? .9 : sp(t, E.h3, E.h6);
  F.eyes({ blink, woozy: sp(t, E.knock1, E.woozy_open + 2) * (1 - sp(t, E.wind_in, E.dee_coughs + 2)) * .9, frost: Math.max(outside * .8, t >= E.h10 && t < E.pulled_in ? .35 + .3 * sp(t, E.h10, E.blind_walk) : 0),
    scarf: sp(t, E.scarf, E.scarf + 1.2) * (1 - sp(t, E.exhale1 + 5, E.exhale1 + 7.5)) + (t >= E.h10 && t < E.pulled_in ? .8 : 0), breath: Math.max(outside, hallCold * (t >= E.h5 && t < E.pop ? .5 : 1)), cold: Math.min(1, .2 + .7 * sp(t, E.frost_sound, E.h6)) });
  const torchOn = (t < E.hook_cut ? 0 : t >= E.h7 && t < E.choice2_in ? 7 : t >= E.h10 && t < E.phone_off ? 9 : 0); F.torch(torchOn); TORCH = torchOn > 0;
}
// ---------- плашки и карточки ----------
const HOURS = [[E.h0, 0, -4], [E.h1, 1, -27], [E.h2, 2, -61], [E.h3, 3, -80, 'coldest ever measured in this country'], [E.h4, 4, -92], [E.h5, 5, -100], [E.h6, 6, -112], [E.h7, 7, -128, 'coldest ever measured on Earth'], [E.h8, 8, -133], [E.h9, 9, -139], [E.h10, 10, -143], [E.h12, 12, -148]];
function hudAt(t) {
  const o = {};
  if (t < E.hook_cut) { o.plate = { hour: 9, temp: -139 }; o.shelter = '+45°F'; }
  for (const [a, h, f, note] of HOURS) if (t >= a && t < a + 4.6) o.plate = { hour: h, temp: f, note, k: Math.min(1, (t - a) / .3, (a + 4.6 - t) / .4) };
  const sh = SHELTER(t); if (t >= E.shelter0 && sh !== null && (inFreezer(t))) { o.shelter = (sh > 0 ? '+' : '') + sh + '°F'; o.shelterColor = sh < 20 ? '#ff9a8a' : '#ffd9a0'; }
  if (t >= E.hook_cut && t < E.title_end) { o.black = 1; o.title = { text: '−148°F · 12 HOURS', sub: 'LOCKED INSIDE A SUPERMARKET', k: Math.min(1, (t - E.hook_cut) / .25, (E.title_end - t) / .4) }; o.noSubs = true; }
  const card = (a, title, A, B) => { if (t >= a - .5 && t < a + 5.5) o.card = { title, a: A, b: B, k: (t - a) / 5 }; };
  card(E.choice1, 'WHAT WOULD YOU DO?', 'A — Go get him. Forty seconds, two of you.', 'B — Seal the door. Save the heat for three.');
  card(E.choice2, 'WHAT WOULD YOU DO?', 'A — Light it. Ten minutes of real heat.', 'B — No fire. Four bodies and three candles.');
  card(E.choice3, 'WHAT WOULD YOU DO?', 'A — Shut the door. Wait three hours at fifteen degrees.', 'B — Ninety seconds across the ice. Sleeping bags, aisle nine.');
  if (t >= E.dark && t < E.see_candle) o.black = t < E.see_candle - 3 ? .88 : .88 - .5 * sp(t, E.see_candle - 3, E.see_candle);
  if (t >= E.phone_dark) { o.black = 1; o.noSubs = true; }
  if (t >= E.end_cards) o.endCards = { title: 'WHICH ONE DO WE SURVIVE NEXT?', items: ['1 — 80th floor. The fire is on the 60th.', '2 — Seat 23A. Both engines just died.', '3 — The alert is real. Thirty minutes.'] };
  F.hud(t, o);
}
const inFreezer = t => { const c = F.camAt(t); return c.x > 6.2 && c.x < 10.9 && c.z < -31.6; };

const CLEAN = location.search.includes('clean');
function frame(f) {
  const t = Math.min(DUR - 1e-3, f / FPS);
  phoneAt(t); eyesAt(t); setAt(t); S.update(t);
  // левая рука: рация не нужна; зажигалка в долине, варежка на пробежке
  for (const A of [RAY, DEE, TOM]) { A.glow(TORCH ? .2 : t < E.hook_cut || t >= E.pop + .9 || (t >= E.lights_half && inFreezer(t)) ? .34 : t >= E.lights_half ? .45 : .62); }
  // камеру нужно выставить до актёров (вид по камере): первый проход рендера ставит камеру
  const c = F.camAt(t); cam.position.set(c.x, c.y, c.z);
  RAY.update(t, cam); DEE.update(t, cam); TOM.update(t, cam);
  // левая рука героя-зрителя: на ручке двери морозилки (хук и 9-й час), палец на стекле, рука на двери тамбура, трясёт Ди, зажигалка
  const glove = t >= E.scarf && t < E.h3;
  if (t < le(2) + .4 || (t >= E.hand_on_handle + .9 && t < E.door_rip + .5)) F.left.reach(-.03, -.03);
  else if (t >= E.finger + .2 && t < E.app) F.left.reach(.0 + .05 * sp(t, E.finger + .3, E.finger + 1.4), .0, { finger: true });
  else if (t >= E.choice1_in && t < E.choice1_out) F.left.reach(.04, -.02);
  else if (t >= E.lever + 1.2 && t < E.wind) F.left.reach(.02, -.02, { glove });
  else if (t >= E.shake_dee + .5 && t < le(117)) F.left.reach(-.02 + .01 * Math.sin(t * 22), -.08);
  else if (t >= E.lighter && t < E.candles + 2.2) F.left.reach(.02, -.1);
  else if (t >= E.syrup + .4 && t < E.load_sled) F.left.reach(.0, -.1, { glove: true });
  else if (t >= E.grab_bags + .5 && t < E.grab_bags + 5.6) F.left.reach(.03 * Math.sin(t * 5), .05, { glove: true });
  else F.left.hide();
  if (CLEAN) { F.phone.pose('hidden'); F.left.hide(); F.eyes({}); F.hud(t, { noSubs: true }); } else hudAt(t);   // ?clean=1 — чистый кадр без плашек, телефона и рук (обложки, баннер)
  F.render(t);
}
window.FPS = FPS; window.FRAMES = Math.round(DUR * FPS); window.CUES = CUTS; window.draw = frame;
window.QA = () => { for (const f of [30, 900, 3000]) frame(f); return runQA({ dur: DUR, cuts: CUTS, camRun: [[E.door_out6, E.slip + 1], [E.h10, E.pulled_in]], obstacles: S.obstacles.filter(o => !o.movable && !/charcoal bag at door|charcoal pan corner|doors \(closed\) L/.test(o.name)), camAt: F.camAt, actors: [RAY, DEE, TOM], texts: FIT_LOG, lieSpots: S.lieSpots.map(q => (q.name === 'sled' ? { ...q, at: sledAt, head: sledHead } : q)) }); };
if (!location.search.includes('render')) frame(Number(new URLSearchParams(location.search).get('f') || 600));
