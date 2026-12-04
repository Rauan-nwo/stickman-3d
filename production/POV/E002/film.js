// E002 «You're on the 80th Floor. The Fire Is on the 60th.» — постановка на наборе kit (PovActor, pov.js, qa.js).
// Время — из timeline.json (E — события, LN — реплики). Камера = глаза Сэма. Кадр — чистая функция времени.
// Зоны декорации: этаж (x около 0), лестница (x = SX…SX+2.6, площадки y = −k·FH), улица (x = STX).
import * as THREE from 'three';
import { theo as theoPreset, theoVest, dana as danaPreset, marco as marcoPreset, reyes as reyesPreset, tom as tomPreset, dee as deePreset, rory as roryPreset } from 'engine';
import { buildTower } from './set_tower.js';
import { PovActor } from '../kit/actor.js';
import { createPov } from '../kit/pov.js';
import { runQA } from '../kit/qa.js';
import { FIT_LOG } from '../kit/hud.js';
import TL from './timeline.json';

const E = TL.ev, LN = TL.lines, DUR = TL.dur, FPS = 30;
const ls = n => LN['l' + String(n).padStart(3, '0')].t, le = n => { const l = LN['l' + String(n).padStart(3, '0')]; return l.t + l.dur; };
const WHO = { SAM: ['SAM (YOU)', '#ffcf6b'], THEO: ['THEO', '#8fc3ff'], DANA: ['DANA', '#7fd8c8'], MARCO: ['MARCO', '#ffd27a'], 911: ['911', '#ff8a8a'], REYES: ['REYES', '#ffb36b'] };
const CUTS = [E.hook_cut, E.title_end, E.lobby, E.to_plan, E.choice1_out, E.crowd, E.f72, E.f70, E.stairB, E.choice2_out, E.f65, E.archive, E.room, E.f60, E.see60, E.street, E.end_cards];
const F = createPov({ dur: DUR, fps: FPS, cuts: CUTS, lines: LN, who: WHO, sleeve: '#e8731c', skin: '#f4a868' }), { scene, cam } = F, ease = F.ease;
cam.far = 900; cam.updateProjectionMatrix(); scene.background = new THREE.Color('#070a16');
const S = buildTower(scene, F.renderer), SX = S.SX, FH = S.FH, STX = S.STX, EYE = 1.58;
const sp = (t, a, b) => ease((t - a) / Math.max(1e-3, b - a));
const lerpKeys = (t, pts) => { let i = 0; while (i < pts.length - 2 && pts[i + 1][0] <= t) i++; const [t0, v0] = pts[i], [t1, v1] = pts[i + 1] || pts[i]; return v0 + (v1 - v0) * ease((t - t0) / Math.max(1e-3, t1 - t0)); };
const stepv = (t, pts) => { let v = pts[0][1]; for (const [a, b] of pts) if (t >= a) v = b; return v; };
const Lk = k => -k * FH;                                                         // высота площадки k в зоне лестницы
const stW = k => [SX + .6, .7, Lk(k)], stE = k => [SX + 2.0, .7, Lk(k)];        // западная и восточная половина площадки

// ---------- герои ----------
const THEO = new PovActor(scene, theoPreset(), { name: 'THEO', seed: 3 }), THEOV = new PovActor(scene, theoVest(), { name: 'THEO', seed: 3 }), DANA = new PovActor(scene, danaPreset(), { name: 'DANA', seed: 5 }),
  MARCO = new PovActor(scene, marcoPreset(), { name: 'MARCO', seed: 8 }), REYES = new PovActor(scene, reyesPreset(), { name: 'REYES', seed: 11 }),
  X1 = new PovActor(scene, tomPreset({ top: '#6a4f7a', hair: '#8a5a3a' }), { name: 'X1', seed: 13 }), X2 = new PovActor(scene, deePreset({ top: '#7a8a3f', hair: '#b9b4ac' }), { name: 'X2', seed: 17 }), X3 = new PovActor(scene, roryPreset({ top: '#3f6fb0', hair: '#2e2420' }), { name: 'X3', seed: 19 });
const ALL = [THEO, THEOV, DANA, MARCO, REYES, X1, X2, X3];
const wordsOf = who => Object.values(LN).filter(l => l.who === who).flatMap(l => l.words.length ? l.words.map(w => ({ start: l.t + w[1], end: l.t + w[2] })) : [{ start: l.t, end: l.t + l.dur }]);
THEO.say(wordsOf('THEO')); THEOV.say(wordsOf('THEO')); DANA.say(wordsOf('DANA')); MARCO.say(wordsOf('MARCO')); REYES.say(wordsOf('REYES'));
const DANA_SKIN = '#c98f6a', DANA_SHOE = '#b3262e';
const setShoes = (A, col) => { A.S.shoeCol = col; for (const st of Object.values(A.S.stances)) for (const l of st.limbs) if (l.w === 40) l.col = col; };

// пути по лестнице со сдвигом по времени: ведущий раньше камеры, замыкающий позже
const cut3 = (pts, a, b) => pts.slice(a, b);
const A_DOWN = S.stairPath(0, 3);                                                // три этажа вниз: 79→76 / 70→67
// ---- ТЕО ----
const ARCH_T = [-5.6, -2.6], ARCH_D = [-4.7, -1.9], ARCH_CAM = [-7.0, -2.1];
THEO.track([
  { t0: 0, t1: E.hook_cut, stand: ARCH_T, look: [-7, -1] },
  { t0: E.hook_cut, t1: E.theo_walks, stand: [-5.4, -7.6], look: [-9, -7.6], cut: true },
  { t0: E.theo_walks, t1: E.theo_walks + 1.4, walk: [[-5.4, -7.6], [-2.4, -7.6]] },
  { t0: E.theo_walks + 1.4, t1: E.to_window, stand: [-2.4, -7.6], look: 'camera' },
  { t0: E.to_window, t1: E.to_window + 2.2, walk: [[-2.4, -7.6], [-2.4, -11.1]] },
  { t0: E.to_window + 2.2, t1: E.lobby, stand: [-2.4, -11.1], look: [-2.4, -20] },
  { t0: E.lobby, t1: E.to_plan, stand: [-.6, 1.3], look: 'camera', cut: true },
  { t0: E.to_plan, t1: E.to_doorA, stand: [3.7, -1.9], look: [5, -1], cut: true },
  { t0: E.to_doorA, t1: E.to_doorA + 1.4, walk: [[3.7, -1.9], [5.4, -1.9]] },
  { t0: E.to_doorA + 1.4, t1: E.choice1_out, stand: [5.4, -1.9], look: 'camera', close: true },
  { t0: E.choice1_out, t1: E.crowd, stand: [SX + .6, 2.4, -.53], look: 'camera', cut: true, close: true },                 // на ступенях ниже, оглянулся
  { t0: E.crowd, t1: E.crowd + 1.6, stand: [SX + 2.0, .7, 0], look: [SX + .6, .7], cut: true, close: true },                // замыкающий: стартует позже камеры
  { t0: E.crowd + 1.6, t1: E.f72, walk: A_DOWN, run: true, close: true },
  { t0: E.f72, t1: E.f70, stand: [SX + 2.3, .35, 0], look: 'camera', cut: true, close: true },
  { t0: E.f70, t1: E.dana_chair, stand: [5.0, -3.3], look: [0, -2.4], cut: true },
  { t0: E.dana_chair, t1: ls(52) + .8, stand: [5.0, -3.3], look: [1.2, -11] },
  { t0: ls(52) + .8, t1: E.stairB, walk: [[5.0, -3.3], [3.9, -2.3], [-9, -2.3]], run: true },
  { t0: E.stairB, t1: E.down_fast + 1.5, stand: [SX + 2.3, .35, 0], look: 'camera', cut: true, close: true },
  { t0: E.down_fast + 1.5, t1: E.f67 + .5, walk: [[SX + 2.3, .35, 0], ...A_DOWN.slice(0, -2), [SX + 2.0, 2.0, Lk(3) + .35]], close: true },
  { t0: E.f67 + .5, t1: E.choice2_out, stand: [SX + 2.0, 2.0, Lk(3) + .35], look: 'camera', close: true },
  { t0: E.choice2_out, t1: E.steps1 + 1.6, stand: [SX + 2.0, 2.0, .35], look: 'camera', cut: true, close: true },
  { t0: E.steps1 + 1.6, t1: E.landing66 + 2.2, walk: [[SX + 2.0, 2.0, .35], [SX + 2.0, .7, 0], [SX + .6, .7, 0], [SX + .6, 1.4, 0], [SX + .6, 4.48, -FH / 2], [SX + .6, 5.14, -FH / 2], [SX + 2.0, 5.14, -FH / 2], [SX + 2.0, 3.0, -FH / 2 - .86]], close: true },
  { t0: E.landing66 + 2.2, t1: ls(75) + .6, stand: [SX + 2.0, 3.0, -FH / 2 - .86], look: 'camera', close: true },
  { t0: ls(75) + .6, t1: E.f65, walk: [[SX + 2.0, 3.0, -FH / 2 - .86], [SX + 2.0, 1.4, -FH], [SX + 2.0, .7, -FH], [SX + .6, .7, -FH], [SX + .6, 1.4, -FH], [SX + .6, 4.48, -FH * 1.5], [SX + .6, 5.14, -FH * 1.5]], close: true },
  { t0: E.f65, t1: ls(81) + .4, sit: [-15.2, -2.7], seatY: .1, look: 'camera', cut: true },
  { t0: ls(81) + .4, t1: E.archive, walk: [[-15.2, -2.7], ARCH_T] },
  { t0: E.archive, t1: ls(85), stand: ARCH_T, look: [-7, -1], cut: true },
  { t0: ls(85), t1: ls(85) + 1.3, walk: [ARCH_T, [-6.0, -1.75]], close: true },
  { t0: ls(85) + 1.3, t1: E.pull_out, sit: [-6.0, -1.75], seatY: .1, look: [-7, -1], close: true },
  { t0: E.pull_out, t1: E.room, stand: [-6.0, -1.75], look: 'camera', close: true },
  { t0: E.room, t1: E.into_room + 2.9, stand: [11.3, -6.9], look: 'camera', cut: true, close: true },
  { t0: E.into_room + 2.9, t1: E.into_room + 4.5, walk: [[11.3, -6.9], [11.4, -8.0], [12.6, -8.0], [13.2, -7.45], [14.9, -6.6]], run: true, close: true },
  { t0: E.into_room + 4.5, t1: E.window + 3.4, stand: [14.9, -6.6], look: 'camera', close: true },
  { t0: E.window + 3.4, t1: E.window + 5.4, walk: [[14.9, -6.6], [13.25, -7.9], [12.7, -9.9]] },
  { t0: E.window + 5.4, t1: E.rescued, sit: [12.7, -9.9], seatY: .1, look: [12, -8] },
  { t0: E.rescued, t1: E.f60, stand: [12.7, -9.9], look: [12, -8] },
  { t0: E.f60, t1: E.see60, hidden: true, cut: true },
  { t0: E.see60, t1: E.street, stand: [SX + 2.0, 2.3, Lk(1) + .52], look: 'camera', cut: true, close: true },
  { t0: E.street, t1: E.vest + 1.1, stand: [STX - .9, 4.3], look: 'camera', cut: true },
  { t0: E.vest + 1.1, t1: DUR, hidden: true },
]);
THEOV.track([{ t0: 0, t1: E.vest + 1.1, hidden: true }, { t0: E.vest + 1.1, t1: DUR, stand: [STX - .9, 4.3], look: 'camera' }]);
// ---- ДАНА ----
DANA.track([
  { t0: 0, t1: E.hook_cut, stand: ARCH_D, look: [-7, -1] },
  { t0: E.hook_cut, t1: E.to_window + .8, stand: [1.75, -8.2], look: 'camera', cut: true },
  { t0: E.to_window + .8, t1: E.to_window + 2.6, walk: [[1.75, -8.2], [1.8, -11.0]] },
  { t0: E.to_window + 2.6, t1: E.lobby, stand: [1.8, -11.0], look: [1.8, -20] },
  { t0: E.lobby, t1: ls(16), stand: [3.3, 2.1], look: [3.9, 2.1], cut: true },
  { t0: ls(16), t1: E.to_plan, stand: [3.3, 2.1], look: 'camera' },
  { t0: E.to_plan, t1: E.choice1_out, stand: [2.6, -3.7], look: 'camera', cut: true },
  { t0: E.choice1_out, t1: E.crowd, stand: [SX + 2.0, .4, 0], look: [SX + 2.0, -1], cut: true, close: true },                // у двери: дёргает ручку
  { t0: E.crowd, t1: E.stairA_end - 1.2, walk: [...A_DOWN.slice(4), [SX + .45, .4, Lk(3)]], cut: true, run: true, close: true },   // ведущая: на полмарша впереди камеры
  { t0: E.stairA_end - 1.2, t1: E.f72, stand: [SX + .45, .4, Lk(3)], look: 'camera', close: true },
  { t0: E.f72, t1: E.f70, stand: [SX + 1.35, .3, 0], look: [SX + .6, 2.3], cut: true, close: true },
  { t0: E.f70, t1: E.f70 + 1.2, stand: [2.6, -2.7], look: [0, -3], cut: true },
  { t0: E.f70 + 1.2, t1: E.dana_chair, walk: [[2.6, -2.7], [1.2, -3.7], [1.2, -11.0]], run: true },
  { t0: E.dana_chair, t1: ls(50), stand: [1.2, -11.0], look: [1.2, -20] },
  { t0: ls(50), t1: ls(51), stand: [1.2, -11.0], look: 'camera' },
  { t0: ls(51), t1: ls(52), walk: [[1.2, -11.0], [1.2, -3.7], [1.0, -2.5], [-.6, -2.5]], run: true },
  { t0: ls(52), t1: E.stairB, walk: [[-.6, -2.5], [-15, -2.5]], run: true },
  { t0: E.stairB, t1: E.down_fast - 1.5, stand: [SX + .6, 2.3, -.52], look: 'camera', cut: true, close: true },
  { t0: E.down_fast - 1.5, t1: E.valley_end - 1.5, walk: [[SX + .6, 2.3, -.52], ...A_DOWN.slice(3), [SX + .5, .45, Lk(3)]], close: true },
  { t0: E.valley_end - 1.5, t1: E.choice2_out, stand: [SX + .5, .45, Lk(3)], look: 'camera', close: true },
  { t0: E.choice2_out, t1: E.steps1 + 3.2, stand: [SX + 2.0, 3.2, 1.05], look: 'camera', cut: true, close: true },
  { t0: E.steps1 + 3.2, t1: E.landing66 + 2.6, walk: [[SX + 2.0, 3.2, 1.05], [SX + 2.0, 1.4, 0], [SX + 2.0, .7, 0], [SX + .6, .7, 0], [SX + .6, 1.4, 0], [SX + .6, 4.48, -FH / 2], [SX + 1.3, 5.2, -FH / 2]], close: true },
  { t0: E.landing66 + 2.6, t1: ls(75) + 2.4, stand: [SX + 1.3, 5.2, -FH / 2], look: 'camera', close: true },
  { t0: ls(75) + 2.4, t1: E.f65, walk: [[SX + 1.3, 5.2, -FH / 2], [SX + 2.0, 5.14, -FH / 2], [SX + 2.0, 4.48, -FH / 2], [SX + 2.0, 1.4, -FH], [SX + 2.0, .7, -FH]], close: true },
  { t0: E.f65, t1: ls(81), sit: [-14.3, -1.7], seatY: .1, look: 'camera', cut: true },
  { t0: ls(81), t1: E.archive, walk: [[-14.3, -1.7], ARCH_D] },
  { t0: E.archive, t1: ls(85) + .6, stand: ARCH_D, look: [-7, -1], cut: true },
  { t0: ls(85) + .6, t1: ls(85) + 2.0, walk: [ARCH_D, [-5.4, -1.6]] },
  { t0: ls(85) + 2.0, t1: E.room, stand: [-5.4, -1.6], look: [-7, -1] },
  { t0: E.room, t1: E.into_room + .2, stand: [10.9, -8.6], look: [11.3, -7], cut: true },
  { t0: E.into_room + .2, t1: E.into_room + 1.6, walk: [[10.9, -8.6], [11.4, -8.0], [12.6, -8.0], [13.3, -6.7]], run: true },
  { t0: E.into_room + 1.6, t1: E.under_door, stand: [13.3, -6.7], look: 'camera', close: true },
  { t0: E.under_door, t1: E.under_door + 1.4, walk: [[13.3, -6.7], [12.75, -6.95]] },
  { t0: E.under_door + 1.4, t1: E.window + 2.2, stand: [12.75, -6.95], look: [12, -8], close: true },
  { t0: E.window + 2.2, t1: E.window + 4.4, walk: [[12.75, -6.95], [13.1, -8.2], [13.1, -10.9], [13.4, -11.3]] },
  { t0: E.window + 4.4, t1: E.rescued, sit: [13.4, -11.3], seatY: .1, look: [12, -8] },
  { t0: E.rescued, t1: E.f60, stand: [13.4, -11.3], look: [12, -8] },
  { t0: E.f60, t1: E.see60, hidden: true, cut: true },
  { t0: E.see60, t1: E.street, stand: [SX + 2.0, 3.5, Lk(1) + 1.22], look: 'camera', cut: true, close: true },
  { t0: E.street, t1: DUR, stand: [STX + .5, 3.2], look: 'camera', cut: true },
]);
// ---- МАРКО ----
MARCO.track([
  { t0: 0, t1: E.gap, hidden: true },
  { t0: E.gap, t1: E.pull_out + .9, stand: [-7.0, -.25], look: 'camera', close: true },
  { t0: E.pull_out + .9, t1: E.pull_out + 2.4, walk: [[-7.0, -.25], [-7.0, -1.45], [-7.6, -2.75]], close: true },
  { t0: E.pull_out + 2.4, t1: E.room, stand: [-7.6, -2.75], look: 'camera', close: true },
  { t0: E.room, t1: E.into_room + .5, stand: [10.6, -9.5], look: [11.3, -7], cut: true },
  { t0: E.into_room + .5, t1: E.into_room + 3.4, walk: [[10.6, -9.5], [11.2, -8.0], [12.6, -8.0], [13.2, -7.75], [16.4, -7.75], [16.7, -8.3]], run: true, close: true },
  { t0: E.into_room + 3.4, t1: E.phone_dies, stand: [16.7, -8.3], look: 'camera' },
  { t0: E.phone_dies, t1: E.rescued, sit: [16.7, -8.3], seatY: .1, look: [12, -8] },
  { t0: E.rescued, t1: E.f60, stand: [16.7, -8.3], look: [12, -8] },
  { t0: E.f60, t1: E.see60, hidden: true, cut: true },
  { t0: E.see60, t1: E.street, stand: [SX + 1.3, 5.2, Lk(1) + FH / 2], look: 'camera', cut: true },
  { t0: E.street, t1: DUR, stand: [STX + 2.6, 4.5], look: 'camera', cut: true },
]);
// ---- РЕЙЕС ----
REYES.track([
  { t0: 0, t1: E.reyes_steps + 1.0, hidden: true },
  { t0: E.reyes_steps + 1.0, t1: E.reyes_in + 1.2, walk: [[SX + 2.0, 4.48, -FH / 2], [SX + 2.0, 5.14, -FH / 2], [SX + .6, 5.14, -FH / 2], [SX + .6, 4.48, -FH / 2], [SX + .6, 2.4, -.58]], cut: true },
  { t0: E.reyes_in + 1.2, t1: E.reyes_up, stand: [SX + .6, 2.4, -.58], look: 'camera', close: true },
  { t0: E.reyes_up, t1: E.reyes_up + 3.4, walk: [[SX + .6, 2.4, -.58], [SX + .6, 1.4, 0], [SX + 1.2, 1.02, 0], [SX + 2.0, 1.4, 0], [SX + 2.0, 4.48, FH / 2], [SX + 2.0, 5.14, FH / 2]], close: true },
  { t0: E.reyes_up + 3.4, t1: E.knock + 1.0, hidden: true },
  { t0: E.knock + 1.0, t1: E.rescued, stand: [11.3, -8.0], look: [13, -8], cut: true },
  { t0: E.rescued, t1: E.rescued + 1.6, walk: [[11.3, -8.0], [12.75, -8.0]] },
  { t0: E.rescued + 1.6, t1: E.f60, stand: [12.75, -8.0], look: 'camera' },
  { t0: E.f60, t1: E.street, stand: [SX + .4, .4, Lk(1)], look: 'camera', cut: true, close: true },
  { t0: E.street, t1: DUR, hidden: true },
]);
// ---- встречные люди с верхних этажей (лестница A): идут впереди камеры ----
const crowdTrack = (lead, from) => [{ t0: 0, t1: E.crowd, hidden: true }, { t0: E.crowd, t1: E.stairA_end - lead, walk: A_DOWN.slice(from), cut: true, run: true, close: true }, { t0: E.stairA_end - lead, t1: E.f72, stand: A_DOWN[A_DOWN.length - 1], hidden: true }, { t0: E.f72, t1: DUR, hidden: true }];
X1.track(crowdTrack(5.4, 8)); X2.track(crowdTrack(3.6, 6)); X3.track([{ t0: 0, t1: DUR, hidden: true }]);

THEO.emote([[0, { brows: [8, .3], mouth: 'flat' }], [E.hook_cut, { mouth: 'flat', brows: [0, 0] }], [E.thump, { brows: [10, .4], mouth: 'flat' }], [E.stairB, { brows: [4, 0], mouth: 'flat' }], [E.f67, { brows: [14, .5], mouth: 'flat' }], [E.f60, { brows: [6, .2], mouth: 'flat' }]]);
DANA.emote([[0, { eyes: 'wideS', mouth: 'o', brows: [18, .5] }], [E.hook_cut, { mouth: 'smile', brows: [0, 0] }], [E.thump, { eyes: 'wideS', mouth: 'o', brows: [16, .5] }], [E.lobby, { brows: [12, .5], mouth: 'flat' }], [E.stairB, { mouth: 'flat', brows: [6, .2] }], [ls(59), { mouth: 'smile', brows: [0, 0] }], [E.f67, { eyes: 'wideS', mouth: 'o', brows: [18, .5] }], [E.f65, { mouth: 'smile', brows: [4, 0] }], [E.vent_wisp, { eyes: 'wideS', mouth: 'flat', brows: [14, .5] }], [E.f60, { mouth: 'flat', brows: [6, .2] }], [E.street, { mouth: 'smile', brows: [0, 0] }]]);
MARCO.emote([[0, { eyes: 'lid', mouth: 'flat', brows: [8, .3] }], [E.street, { eyes: 'rest', mouth: 'smile', brows: [0, 0] }]]);
REYES.emote([[0, { mouth: 'flat', brows: [8, -.3] }]]);
THEO.arms([[ls(24), le(24), { R: [250, -640] }], [ls(27), le(27), { R: [220, -520] }], [ls(33), le(33), { R: [230, -520] }], [ls(49), le(49), { L: [-200, -720], R: [200, -720] }], [ls(97), le(97), { R: [260, -660] }], [ls(106), le(106), { R: [240, -620] }]]);
DANA.arms([[E.dana_button, le(14), { R: [240, -560] }], [E.dana_handle, le(34), { L: [-150, -520], R: [150, -520] }], [E.dana_chair, le(48) + .6, { L: [-190, -830], R: [190, -830] }], [E.under_door + 1.4, E.tape + 3.8, { L: [-170, -800], R: [170, -800] }]]);
MARCO.arms([[E.tape + .6, E.vent + 1.6, { L: [-150, -900], R: [150, -900] }], [E.marco_bag, le(116), { R: [250, -560] }]]);
REYES.arms([[ls(43), le(43), { R: [240, -700] }]]);

// ---------- камера-глаза: [t, позиция, взгляд] ----------
const K = [], k = (t, p, l) => K.push([t, p, l]);
// ключи вдоль пути по лестнице: камера идёт по точкам [x, z, y] от t0 до t1 и смотрит вперёд-вниз
function along(t0, t1, pts, { ahead = 2.6, drop = .5, stepM = .7 } = {}) { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
  const T = L[L.length - 1], at = d => { d = Math.max(0, Math.min(T, d)); let i = 1; while (i < L.length - 1 && L[i] < d) i++; const f = (d - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]); return pts[i - 1].map((v, q) => v + (pts[i][q] - v) * f); };
  const n = Math.max(2, Math.round(T / stepM)); for (let q = 0; q <= n; q++) { const d = T * q / n, p = at(d), a = d + ahead <= T ? at(d + ahead) : (() => { const e = at(T), b = at(T - .6); return [e[0] + (e[0] - b[0]) * 2, e[1] + (e[1] - b[1]) * 2, e[2]]; })();
    k(t0 + (t1 - t0) * q / n, [p[0], p[2] + EYE, p[1]], [a[0], a[2] + EYE - drop, a[1]]); } }
// хук: дверь архива на 65-м
k(0, [ARCH_CAM[0], 1.5, ARCH_CAM[1]], [-7, 1.25, -1]); k(E.hook_hand, [ARCH_CAM[0], 1.5, ARCH_CAM[1]], [-7, 1.2, -1]); k(ls(2), [ARCH_CAM[0], 1.5, ARCH_CAM[1]], [-4.7, 1.5, -1.9]); k(ls(3), [ARCH_CAM[0], 1.5, ARCH_CAM[1]], [-5.6, 1.5, -2.6]); k(ls(4) - .2, [ARCH_CAM[0], 1.5, ARCH_CAM[1]], [-7, 1.2, -1]); k(E.hook_cut - .001, [ARCH_CAM[0], 1.5, ARCH_CAM[1]], [-7, 1.2, -1]);
k(E.hook_cut, [-.6, 1.22, -8.72], [1.75, 1.4, -8.2]); k(E.title_end, [-.6, 1.22, -8.72], [1.75, 1.4, -8.2]);
// 80-й: за столом, Дана рядом, Тео идёт мимо
const DESK = [-.6, 1.22, -8.72];
k(E.f80, DESK, [1.75, 1.4, -8.2]); k(le(7), DESK, [1.75, 1.4, -8.2]); k(E.theo_walks + 1.0, DESK, [-3.0, 1.45, -7.6]); k(le(8), DESK, [-2.4, 1.45, -7.6]); k(ls(9) + .3, DESK, [1.75, 1.4, -8.2]); k(ls(10) + .3, DESK, [-2.4, 1.45, -7.6]);
k(E.marco_text + .5, DESK, [-.3, .95, -9.6]); k(E.thump, DESK, [-.3, .95, -9.6]); k(E.coffee + .3, DESK, [-.35, .78, -9.5]); k(E.chirp + .2, DESK, [-.35, .78, -9.5]); k(E.pa + .7, DESK, [-3, 3.0, -7]); k(ls(11), DESK, [-3, 3.0, -7]); k(E.to_window, DESK, [-2.4, 1.45, -7.6]);
k(E.to_window + .9, [.7, EYE, -8.6], [.7, 1.3, -12]); k(E.to_window + 2.6, [.7, EYE, -11.1], [.7, 1.2, -14]); k(E.look_down + 1.6, [.7, EYE, -11.45], [2.4, -2.2, -16]); k(ls(12), [.7, EYE, -11.2], [2.4, -2.2, -16]); k(le(12), [.7, EYE, -11.2], [-2.4, 1.4, -11.1]); k(E.lobby - .001, [.7, EYE, -11.2], [-2.4, 1.4, -11.1]);
// лифтовый холл
const LOB = [1.2, EYE, -.4];
k(E.lobby, LOB, [3.6, 1.6, 2.1]); k(E.dana_button + 1.4, LOB, [3.7, 2.2, 3.3]); k(ls(13), LOB, [-.6, 1.5, 1.3]); k(ls(14) + .2, LOB, [3.3, 1.5, 2.1]); k(ls(15) + .2, LOB, [-.6, 1.5, 1.3]); k(E.dial + .4, LOB, [1.4, 1.1, 1.2]); k(le(21), LOB, [1.4, 1.1, 1.2]); k(ls(22) + .3, LOB, [3.3, 1.5, 2.1]); k(ls(23) + .3, LOB, [-.6, 1.5, 1.3]); k(E.to_plan - .001, LOB, [-.6, 1.5, 1.3]);
// план эвакуации и дверь лестницы A
const PLAN = [4.7, EYE, -3.4], DA = [6.6, EYE, -2.3];
k(E.to_plan, PLAN, [5, 1.55, -1.09]); k(le(24), PLAN, [5, 1.55, -1.09]); k(ls(25) + .2, PLAN, [3.7, 1.5, -1.9]); k(E.to_doorA, PLAN, [3.7, 1.5, -1.9]); k(E.to_doorA + 1.5, DA, [6.6, 1.3, -1]); k(E.smell, DA, [6.75, 1.2, -.6]); k(E.marco_text2, DA, [6.75, 1.2, -.6]); k(E.marco_text2 + .6, DA, [6.9, 1.0, -1.2]); k(ls(28), DA, [6.9, 1.0, -1.2]); k(ls(29), DA, [2.6, 1.5, -3.7]); k(ls(30) + .2, DA, [5.4, 1.5, -1.9]); k(ls(31), DA, [6.9, 1.0, -1.2]); k(E.choice1_out - .001, DA, [6.6, 1.3, -1]);
// лестница A: площадка 80, замок за спиной
const SA = [SX + .75, EYE, .95];
k(E.choice1_out, SA, [SX + .6, 1.1, 2.4]); k(le(33), SA, [SX + .6, 1.1, 2.4]); k(E.lock_click + .5, SA, [SX + 2.0, 1.2, -.1]); k(le(34), SA, [SX + 2.0, 1.3, .1]); k(ls(35) + .3, SA, [SX + .6, 1.1, 2.4]); k(ls(36) + .8, SA, [SX + .75, 1.75, 0]); k(E.crowd - .001, SA, [SX + .75, 1.75, 0]);
along(E.crowd, E.stairA_end, [[SX + .6, .7, 0], ...A_DOWN.slice(2)]);
// 72-й: пожарный снизу
const C72 = [SX + .4, EYE, .42];
k(E.f72, C72, [SX + .6, .2, 3.2]); k(E.reyes_in + 1.2, C72, [SX + .6, .9, 2.4]); k(le(40), C72, [SX + .6, .95, 2.4]); k(ls(41) + .2, C72, [SX + 2.3, 1.5, .35]); k(ls(42), C72, [SX + .6, .95, 2.4]); k(le(45), C72, [SX + .6, .95, 2.4]); k(E.reyes_up + 1.6, C72, [SX + 2.0, 1.9, 2.2]); k(E.reyes_up + 3.2, C72, [SX + 2.0, 3.6, 4.4]); k(E.call_drop + .4, C72, [SX + 1.0, 1.0, 1.4]); k(ls(46), C72, [SX + 1.0, 1.0, 1.4]); k(ls(46) + .5, C72, [SX + 1.35, 1.5, .3]); k(ls(47), C72, [SX + 2.3, 1.5, .35]); k(E.f70 - .001, C72, [SX + 2.3, 1.5, .35]);
// 70-й: тёмный этаж
k(E.f70, [6.6, EYE, -1.9], [0, 1.4, -3]); k(E.f70 + 3.0, [3.6, EYE, -1.9], [-6, 1.5, -2.2]); k(E.text_marco + .5, [3.6, EYE, -1.9], [2.2, 1.0, -3.4]); k(E.dana_chair, [3.6, EYE, -1.9], [2.2, 1.0, -3.4]); k(E.dana_chair + .8, [3.6, EYE, -1.9], [1.2, 1.5, -11]); k(le(48), [3.6, EYE, -1.9], [1.2, 1.5, -11]); k(ls(49) + .3, [3.6, EYE, -1.9], [5.0, 1.5, -3.3]); k(ls(50) + .2, [3.6, EYE, -1.9], [1.2, 1.5, -11]); k(ls(51) + .3, [3.6, EYE, -1.9], [5.0, 1.5, -3.3]); k(E.theo_doors + 1.2, [3.6, EYE, -1.9], [6.3, 1.3, -1.2]); k(ls(52), [3.6, EYE, -1.9], [5.0, 1.5, -3.3]);
k(ls(52) + 1.2, [2.6, EYE, -1.95], [-10, 1.5, -2.2]); k(E.stairB - .001, [-12.5, EYE, -2.05], [-18, 1.5, -2.0]);
// лестница B: чистая, под давлением
k(E.stairB, [SX + .75, EYE, .95], [SX + 2.0, 1.3, -.1]); k(E.doorB_pull + 1.4, [SX + .75, EYE, .95], [SX + 2.3, 1.5, .35]); k(le(54), [SX + .75, EYE, .95], [SX + 2.3, 1.5, .35]); k(ls(55) + .2, [SX + .75, EYE, .95], [SX + .6, 1.0, 2.3]); k(ls(56) + .2, [SX + .75, EYE, .95], [SX + 2.3, 1.5, .35]); k(E.down_fast - .1, [SX + .6, EYE, .7], [SX + .6, .8, 2.6]);
along(E.down_fast, E.valley_end, A_DOWN.slice(1));
// 67-й: удар, дым снизу, дверь заперта
const C67 = [SX + 2.0, Lk(3) + EYE, .72];
k(E.f67, C67, [SX + .9, Lk(3) + 1.2, 2.2]); k(E.glass + .5, C67, [SX + 1.3, Lk(3) - 2.5, 3.0]); k(E.heat + 1.2, C67, [SX + 1.3, Lk(3) - 3.5, 3.4]); k(ls(63) + .4, C67, [SX + 2.0, Lk(3) + 1.9, 2.0]); k(E.door_slam + .4, C67, [SX + 1.3, Lk(3) - 3.0, 4.2]); k(le(64), C67, [SX + .5, Lk(3) + 1.5, .45]); k(ls(65) + .3, C67, [SX + 2.0, Lk(3) + 1.9, 2.0]); k(E.try67 + .5, C67, [SX + 2.0, Lk(3) + 1.25, -.1]); k(ls(66) + .2, C67, [SX + .75, Lk(3) + 1.75, 0]); k(ls(67), C67, [SX + 2.0, Lk(3) + 1.9, 2.0]); k(ls(68) + .3, C67, [SX + .5, Lk(3) + 1.5, .45]); k(E.choice2_in + .5, C67, [SX + 1.3, Lk(3) - 2.6, 3.6]); k(E.choice2_out - .001, C67, [SX + 1.3, Lk(3) - 2.6, 3.6]);
// спуск вслепую 67 → 65 одним куском
const B1 = S.stairPath(0, 1), B2 = S.stairPath(1, 2);
k(E.choice2_out, [SX + 2.0, EYE, .72], [SX + .8, .9, 1.6]); k(E.steps1 - .1, [SX + 2.0, EYE, .72], [SX + .6, .8, 2.0]);
along(E.steps1, E.landing66 + 1.0, B1, { drop: .9 });
k(E.landing66 + 1.6, [SX + 2.0, Lk(1) + EYE - .1, .62], [SX + 2.0, Lk(1) + 1.3, -.1]); k(E.woozy + .6, [SX + 2.0, Lk(1) + EYE - .25, .62], [SX + .75, Lk(1) + 1.7, 0]); along(ls(74) + .6, E.slap, B2, { drop: .9 });
k(E.slap + .5, [SX + 1.9, Lk(2) + EYE - .2, .52], [SX + .75, Lk(2) + 1.75, 0]); k(E.door65 + .6, [SX + 1.95, Lk(2) + EYE - .1, .5], [SX + 2.0, Lk(2) + 1.3, -.3]); k(E.f65 - .001, [SX + 1.95, Lk(2) + EYE - .1, .42], [SX + 2.0, Lk(2) + 1.3, -1]);
// 65-й: сидим на полу, чисто; потом дым из решётки
const SIT65 = [-16.4, .95, -2.0];
k(E.f65, SIT65, [-10, .9, -2.3]); k(E.breathe + 2, SIT65, [-13, 2.4, -2.2]); k(ls(77), SIT65, [-14.3, .9, -1.7]); k(ls(78) + .2, SIT65, [-15.2, .9, -2.7]); k(E.dana_feet + .5, SIT65, [-13.6, .15, -1.7]); k(le(79), SIT65, [-14.3, .9, -1.7]); k(ls(80) + .3, [-16.3, EYE, -2.0], [0, 1.5, -2.2]); k(E.silence65 + 1, [-16.3, EYE, -2.0], [0, 1.5, -2.2]); k(E.vent_wisp + .9, [-16.3, EYE, -2.0], [-13, 2.95, -2]); k(ls(81) + .5, [-16.3, EYE, -2.0], [-13, 2.95, -2]); k(ls(81) + 2.4, [-16.3, EYE, -2.0], [-10, 1.5, -2.2]);
k(ls(82) + 1.2, [-12.5, EYE, -2.0], [-4, 1.7, -2.0]); k(E.archive - .001, [-7.6, EYE, -2.1], [-7, 1.6, -1]);
// дверь архива (кадр из хука)
const AC = [ARCH_CAM[0], 1.5, ARCH_CAM[1]];
k(E.archive, AC, [-7, 1.25, -1]); k(le(83), AC, [-7, 1.2, -1]); k(le(84), AC, [-7, 1.2, -1]); k(E.handle + .6, AC, [-6.6, 1.0, -1]); k(E.stuck + .8, AC, [-7, .5, -.8]); k(ls(85) + .5, AC, [-6.0, .9, -1.75]); k(E.push + .4, AC, [-7, .7, -1]); k(E.gap + .6, AC, [-6.95, 1.0, -.6]); k(le(87), AC, [-6.95, 1.2, -.4]);
k(E.pull_out + .8, [-6.7, 1.5, -3.7], [-7, 1.2, -1.2]); k(E.pull_out + 2.5, [-6.7, 1.5, -3.7], [-7.6, 1.4, -2.75]); k(le(88), [-6.7, 1.5, -3.7], [-7.6, 1.4, -2.75]); k(ls(89) + .3, [-6.7, 1.5, -3.7], [-6.0, 1.5, -1.75]); k(E.thump2 + .4, [-6.7, 1.5, -3.7], [-10, 2.7, -2]); k(E.lost + .8, [-6.7, 1.5, -3.7], [-12, 2.2, -2.2]); k(E.dial2 + .5, [-6.7, 1.5, -3.7], [-6.6, 1.0, -2.0]); k(le(94), [-6.7, 1.5, -3.7], [-6.6, 1.0, -2.0]); k(ls(95) + .3, [-6.7, 1.5, -3.7], [-5.4, 1.5, -1.6]); k(ls(96) + .3, [-6.7, 1.5, -3.7], [-7.6, 1.5, -2.75]); k(E.choice3_in + .5, [-6.7, 1.5, -3.7], [0, 2.2, -2.2]); k(E.room - .001, [-6.7, 1.5, -3.7], [0, 2.2, -2.2]);
// переговорка 6512: одним куском
k(E.room, [7.0, EYE, -6.6], [11.3, 1.5, -7.0]); k(E.into_room, [8.6, EYE, -7.2], [11.6, 1.5, -7.6]); k(E.into_room + 2.0, [11.2, EYE, -8.0], [13.5, 1.4, -8.0]); k(E.into_room + 3.0, [13.4, EYE, -8.6], [15, 1.3, -8.4]); k(E.door_close + .6, [13.4, EYE, -8.6], [12.1, 1.2, -8.0]); k(ls(98) + .2, [13.4, EYE, -8.6], [14.9, 1.5, -6.6]);
k(E.cooler + .6, [13.5, EYE, -7.9], [17.3, 1.05, -6.5]); k(E.cooler + 2.3, [16.55, EYE, -7.05], [17.3, 1.05, -6.5]); k(E.cooler + 3.3, [16.55, EYE, -7.05], [17.3, .95, -6.5]); k(E.under_door + 1.6, [13.0, .8, -8.0], [12.15, .1, -8.0]); k(ls(100) - .1, [13.0, .8, -8.0], [12.15, .1, -8.0]); k(ls(100) + .4, [13.45, 1.4, -8.35], [12.1, 1.75, -7.8]); k(E.tape + 2.6, [13.45, 1.45, -8.35], [12.1, 1.6, -7.5]); k(E.vent + .6, [13.1, EYE, -8.9], [17.2, 2.9, -8.3]); k(E.vent + 1.4, [13.1, EYE, -8.9], [17.2, 2.9, -8.3]);
k(ls(102) + .3, [13.1, EYE, -8.9], [12.9, 1.0, -8.3]); k(le(105), [13.1, EYE, -8.9], [12.9, 1.0, -8.3]); k(ls(106) + .3, [13.1, EYE, -8.9], [14.9, 1.5, -6.6]); k(E.window + 1.0, [13.1, EYE, -10.6], [15, 1.4, -12]); k(E.window + 2.2, [15.0, EYE, -11.25], [15.4, .6, -13]); k(E.phone_dies, [15.0, EYE, -11.25], [15.6, -2.5, -14]); k(E.phone_dies + 1.3, [15.0, EYE, -11.25], [15.2, 1.0, -11.9]);
k(E.silence + 1.4, [15.0, .95, -11.2], [12.1, 1.6, -8.0]); k(E.silence + 4.2, [15.0, .95, -11.2], [12.1, 2.05, -8.0]); k(E.knock, [15.0, .95, -11.2], [12.1, 2.05, -8.0]); k(E.knock + .5, [15.0, 1.1, -11.2], [12.1, 1.5, -8.0]); k(ls(108), [15.0, EYE, -11.1], [12.1, 1.5, -8.0]); k(E.f60 - .001, [14.6, EYE, -10.6], [12.6, 1.5, -8.0]);
// мимо 60-го
along(E.f60, E.see60 - .001, [...S.stairPath(0, 1).slice(1, -1), [SX + 2.0, 1.4, Lk(1)], [SX + 1.25, 1.0, Lk(1)]]);
const C60 = [SX + 1.25, Lk(1) + EYE, 1.0];
k(E.see60, C60, [SX + 2.0, Lk(1) + 1.1, -3]); k(E.see60 + .8, C60, [SX + 2.0, Lk(1) + 1.1, -3]); k(E.see_shoe, C60, [SX + 2.0, Lk(1) + 1.1, -3]); k(E.see_shoe + .8, C60, [SX + 2.05, Lk(1) + .05, .45]); k(le(109), C60, [SX + 2.0, Lk(1) + 2.6, 3.5]); k(ls(110) + .4, C60, [SX + .4, Lk(1) + 1.5, .4]); k(E.pause60, C60, [SX + .4, Lk(1) + 1.5, .4]); k(ls(112), C60, [SX + 2.0, Lk(1) + 2.0, 2.3]); k(le(113), C60, [SX + 2.0, Lk(1) + 2.0, 2.3]); k(ls(114) + .3, C60, [SX + .4, Lk(1) + 1.5, .4]); k(le(115), C60, [SX + 2.0, Lk(1) + 1.1, -3]); k(E.street - .001, C60, [SX + 2.0, Lk(1) + 1.1, -3]);
// улица
const STC = [STX + 1.0, EYE, 6.2];
k(E.street, STC, [STX + 3, 1.6, -8]); k(E.look_up + 2.4, STC, [STX, 62, -18]); k(E.marco_bag + .8, STC, [STX + 2.6, 1.2, 4.5]); k(le(116), STC, [STX + 2.6, 1.3, 4.5]); k(E.vest + .8, STC, [STX - .9, 1.4, 4.3]); k(le(117) - .6, STC, [STX + .5, 1.45, 3.2]); k(ls(118) + .2, STC, [STX - .9, 1.45, 4.3]); k(E.street_end, STC, [STX - .9, 1.45, 4.3]); k(E.street_end + 2.2, STC, [STX, 62, -18]); k(DUR, STC, [STX, 62, -18]);
F.camKeys(K);

// ---------- телефон ----------
const clockMin = t => lerpKeys(t, [[E.f80, 0], [E.lobby, 1.5], [E.to_plan, 3.17], [E.choice1_out, 4], [E.f72, 7.33], [E.f70, 9], [E.stairB, 10.5], [E.f67, 14.17], [E.choice2_out, 15], [E.f65, 17.5], [E.archive, 19], [E.lost, 21], [E.room, 22], [E.rescued, 24.5], [E.f60, 48], [E.street, 55]]);
const alarmClock = t => { const m = t < E.hook_cut ? 19.1 : clockMin(t), s = Math.floor(m * 60); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
const wall = t => { const m = 19 * 60 + 10 + (t < E.hook_cut ? 19.1 : clockMin(t)); return Math.floor(m / 60) + ':' + String(Math.floor(m % 60)).padStart(2, '0'); };
const batt = t => (t < E.hook_cut ? 12 : Math.round(lerpKeys(t, [[E.f80, 34], [E.f72, 26], [E.delivered, 18], [E.archive, 12], [E.lost, 9], [E.vent, 4], [E.phone_dies - .2, 1]])));
function bar(g, x, y, w, t, sig = 1) { g.fillStyle = '#cfd6e4'; g.font = '600 22px "Segoe UI", Arial'; g.textAlign = 'left'; g.fillText(wall(t), x + 22, y + 34); g.textAlign = 'right'; g.fillText(sig ? '▂▄▆' : 'No service', x + w - 76, y + 34); const b = batt(t); g.fillStyle = b < 15 ? '#ff7a6a' : '#cfd6e4'; g.fillText(b + '%', x + w - 16, y + 34); }
const bubble = (g, x, y, lines, mine) => { const h = 26 + lines.length * 30; g.fillStyle = mine ? '#2f7cf6' : '#2b3242'; g.beginPath(); g.roundRect(x, y, 270, h, 20); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'left'; g.font = '22px "Segoe UI", Arial'; lines.forEach((s, i) => g.fillText(s, x + 18, y + 36 + i * 30)); return y + h + 14; };
const SCR = {
  marco: (t, msgs, typed, status) => (g, x, y, w, h) => { g.fillStyle = '#101624'; g.fillRect(x, y, w, h); bar(g, x, y, w, t); g.textAlign = 'center'; g.fillStyle = '#e6e9f0'; g.font = 'bold 26px "Segoe UI", Arial'; g.fillText('Marco', x + w / 2, y + 90); let yy = y + 122;
    for (const m of msgs) yy = bubble(g, x + (m[1] ? 56 : 16), yy, m[0], m[1]); if (typed) yy = bubble(g, x + 56, yy, [typed.slice(0, 20), typed.slice(20, 40), typed.slice(40)].filter(Boolean), true);
    if (status) { g.fillStyle = status === 'Delivered' ? '#9fe0b8' : '#9fb0c8'; g.font = '20px "Segoe UI", Arial'; g.textAlign = 'right'; g.fillText(status, x + w - 22, yy + 8); } },
  call: (t, state) => (g, x, y, w, h) => { g.fillStyle = state === 'failed' ? '#2a1418' : '#13261d'; g.fillRect(x, y, w, h); bar(g, x, y, w, t, state !== 'failed'); g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = 'bold 76px "Segoe UI", Arial'; g.fillText('911', x + w / 2, y + 230); g.font = '28px "Segoe UI", Arial'; g.fillStyle = state === 'failed' ? '#ff8a8a' : '#9fe0b8'; g.fillText(state === 'failed' ? 'Call failed' : state === 'dial' ? 'Calling…' : 'Emergency call · speaker', x + w / 2, y + 285); },
  torch: (t) => (g, x, y, w, h) => { g.fillStyle = '#0c0f16'; g.fillRect(x, y, w, h); bar(g, x, y, w, t); g.textAlign = 'center'; g.fillStyle = '#ffe9b0'; g.font = 'bold 30px "Segoe UI", Arial'; g.fillText('🔦 Flashlight', x + w / 2, y + 300); },
  dead: () => (g, x, y, w, h) => { g.fillStyle = '#050608'; g.fillRect(x, y, w, h); },
};
const M1 = [[['on 65 getting the', 'archive boxes. this floor', 'smells like a toaster'], 0]], M2 = [...M1, [['bring me a bagel'], 1]], M3 = [...M2, [['door wont open. smoke', 'coming under it'], 0]], M4 = [...M3, [['sam'], 0]];
const MSG70 = 'coming. stay low. knock on the door so we hear you';
function phoneAt(t) {
  const P = F.phone, sc = (key, fn, pose = 'up') => { P.screen(key + batt(t), fn, {}); P.pose(pose); };
  if (t < E.hook_cut) return sc('hk', SCR.torch(t), 'down');
  if (t < E.marco_text) return P.pose('hidden');
  if (t < E.thump) { const n = Math.max(0, Math.floor((t - E.typing) * 9)); return sc('m1' + n, SCR.marco(t, n >= 16 ? M2 : M1, n < 16 && n > 0 ? 'bring me a bagel'.slice(0, n) : '')); }
  if (t < E.dial) return P.pose('hidden');
  if (t < E.to_plan) return sc('c' + (t < ls(16) ? 'd' : 'o'), SCR.call(t, t < ls(16) ? 'dial' : 'on'), t < le(21) ? 'up' : 'down');
  if (t < E.marco_text2) return sc('co', SCR.call(t, 'on'), 'down');
  if (t < ls(29)) return sc('m' + (t >= E.marco_text3 ? 4 : 3), SCR.marco(t, t >= E.marco_text3 ? M4 : M3));
  if (t < E.choice1_out) return sc('co', SCR.call(t, 'on'), 'down');
  if (t < E.call_drop) return P.pose('hidden');
  if (t < E.f70) return sc('cf', SCR.call(t, 'failed'));
  if (t < E.text_marco) return P.pose('hidden');
  if (t < E.dana_chair + .8) { const n = Math.floor((t - E.text_marco - .4) * 22); return sc('t70' + Math.max(0, Math.min(60, n)), SCR.marco(t, [M4[2], M4[3]], MSG70.slice(0, Math.max(0, n)), n > 52 ? 'Sending…' : '')); }
  if (t < E.delivered) return P.pose('hidden');
  if (t < E.valley_end + .6) return sc('dl', SCR.marco(t, [M4[2], M4[3], [[MSG70.slice(0, 20), MSG70.slice(20, 40), MSG70.slice(40)], 1]], '', 'Delivered'));
  if (t < E.dial2) return P.pose('hidden');
  if (t < E.choice3_out) return sc('c2' + (t < ls(90) ? 'd' : 'o'), SCR.call(t, t < ls(90) ? 'dial' : 'on'), t < le(94) ? 'up' : 'down');
  if (t < ls(102)) return P.pose('hidden');
  if (t < le(105) + .3) return sc('c3', SCR.call(t, 'on'));
  if (t < E.window + 1.6) return sc('c3', SCR.call(t, 'on'), 'down');
  if (t < E.phone_dies) return sc('tr', SCR.torch(t), 'torch');
  if (t < E.phone_dies + 2.2) return sc('dd', SCR.dead(), 'down');
  return P.pose('hidden');
}

// ---------- декорация по времени ----------
const zone = t => (t < E.hook_cut ? 65 : t < E.choice1_out ? 80 : t < E.f70 ? 'sA' : t < E.stairB ? 70 : t < E.f65 ? 'sB' : t < E.f60 ? 65 : t < E.street ? 's60' : 'st');
const fireFloor = t => (t < E.hook_cut || t >= E.heat ? 61 : 60);
function setAt(t) {
  const z = zone(t), hook = t < E.hook_cut;
  if (typeof z === 'number') S.setFloor(z);
  S.setStairTop(t < E.crowd ? 80 : t < E.f72 ? 77 : t < E.f70 ? 72 : t < E.choice2_out ? 70 : t < E.f60 ? 67 : 61);
  S.setPower(z === 70 ? 0 : z === 80 ? (t >= E.chirp ? .82 : 1) : hook ? .55 : lerpKeys(t, [[E.f65, 1], [E.lost, 1], [E.room, .7], [E.silence, .45]]));
  S.setPlume(z === 80 ? sp(t, E.thump + .5, E.to_window + 2) : z === 65 && t >= E.room ? .7 : 0);
  // дым на этаже: 70-й — дымка; 65-й — сначала чисто, потом из решёток, в конце слой до пояса в коридоре
  const src65 = [[-13, 2.9, -2], [-7, 2.9, -2], [1, 2.9, -2], [-1.85, 1.4, .9, 1, .5], [3.85, 1.4, 3.3, 1, -.5]];
  if (z === 70) S.setSmoke(.32, 2.45); else if (hook) S.setSmoke(.62, 2.15, src65);
  else if (z === 65) { const kk = lerpKeys(t, [[E.f65, 0], [E.vent_wisp, .02], [E.archive, .5], [E.lost, .72], [E.room, .8], [E.silence, .9]]), yy = lerpKeys(t, [[E.vent_wisp, 2.75], [E.archive, 2.3], [E.lost, 2.0], [E.room, 1.85], [E.silence, 1.7]]);
    S.setSmoke(kk, yy, t >= E.silence - 1 ? [[12.15, 2.08, -8.3, .2, .0], [12.15, 2.08, -7.7, .2, 0], ...src65] : src65); }
  else S.setSmoke(0);
  // дым в шахте: лестница A ниже 72-го — дымка; B: чисто до удара, потом поднимается; на спуске вслепую — выше головы
  const inB = z === 'sB', blind = t >= E.choice2_out && t < E.f65;
  S.setStairSmoke(z === 'sA' ? (t >= E.f72 ? .25 : 0) : inB ? (blind ? 1 : sp(t, E.door_slam, E.smoke_rises + 2)) : 0, z === 'sA' ? -2.5 : blind ? lerpKeys(t, [[E.choice2_out, -.6], [E.steps1 + 2, 1.5]]) : Lk(3) - 4.5 + 3.4 * sp(t, E.door_slam, E.choice2_in));
  S.setStairLight(blind ? .5 : z === 's60' ? .8 : 1); S.setBurnt(z === 's60' ? 1 : null); S.setStairWater(z === 's60' ? 1 : 0, 1);
  S.doors.stair.forEach((d, i) => { d.piv.visible = !(z === 's60' && i === 1); d.set(0); });
  if (z === 'sA' && t < E.crowd) S.doors.stair[0].set(.9 * (1 - sp(t, E.lock_click - .5, E.lock_click)));
  if (inB && !blind && t < E.down_fast) S.doors.stair[0].set(.9 * (1 - sp(t, E.doorB_pull, E.doorB_pull + 1.2)));
  if (blind) S.doors.stair[2].set(sp(t, E.door65, E.door65 + .8));
  S.shoe.visible = z === 's60'; S.shoe.position.set(SX + 2.05, Lk(1) + .02, .45); S.shoe.rotation.y = .6;
  // туман по зонам
  if (z === 'sB' && blind) S.setFog('#3a3632', lerpKeys(t, [[E.choice2_out, .1], [E.steps1 + 2, .5], [E.slap, .55], [E.door65 + .5, .3]]));
  else if (z === 'sB') S.setFog('#22201f', .02 + .1 * sp(t, E.door_slam, E.choice2_in)); else if (z === 'sA') S.setFog('#1a1a1c', t >= E.f72 ? .05 : .025);
  else if (z === 's60') S.setFog('#151312', .06); else if (z === 'st') S.setFog('#0a0e1a', .012); else if (z === 70) S.setFog('#0e0f14', .035);
  else if (z === 65) S.setFog('#2a2826', hook ? .035 : lerpKeys(t, [[E.f65, .012], [E.archive, .03], [E.lost, .045], [E.room, .035], [E.silence, .05]])); else S.setFog('#0c1020', .012);
  // двери этажа
  S.doors.A.set(z === 80 ? .28 * sp(t, E.doorA_open, E.doorA_open + 1.2) : z === 70 ? .85 * (1 - sp(t, E.theo_doors, E.theo_doors + 1.3)) : 0);
  S.doors.B.set(z === 65 && !hook ? .8 * (1 - sp(t, E.f65 + .3, E.f65 + 1.6)) : 0);
  S.setArchiveBlocked(hook || (z === 65 && t < E.pull_out)); S.doors.archive.set(hook ? 0 : z === 65 ? lerpKeys(t, [[E.handle, 0], [E.stuck, .07], [E.push, .07], [E.gap, .2], [E.pull_out, .2], [E.pull_out + .8, .95]]) : 0);
  S.doors.room.set(z === 65 && t >= E.room && t < E.f60 ? (t < E.door_close + .2 ? .92 : t < E.rescued - .4 ? .92 * (1 - sp(t, E.door_close + .2, E.door_close + .9)) : .92 * sp(t, E.rescued - .4, E.rescued + .5)) : 0, -1);
  S.setSeal(z === 65 && !hook ? sp(t, E.under_door + 1.8, E.under_door + 4.4) * (t < E.rescued - .4 ? 1 : 0) : 0, z === 65 && !hook && t < E.rescued - .4 ? sp(t, E.tape + .4, E.tape + 3.6) : 0, z === 65 && !hook && t >= E.vent + .9);
  S.coolerBottle.scale.y = 1 - .35 * sp(t, E.cooler + 2.3, E.cooler + 3.4);
  S.mug.position.y = .765 + (t >= E.thump && t < E.thump + 1.2 ? .004 * Math.sin((t - E.thump) * 40) * (1 - (t - E.thump) / 1.2) : 0);
  S.ext.visible = !(z === 65 && t >= ls(85) + 1.6 && !hook);
  setShoes(DANA, t >= E.heels + 1.0 ? DANA_SKIN : DANA_SHOE);
}
function eyesAt(t) {
  const blind = t >= E.choice2_out && t < E.f65, z = zone(t);
  const sm = blind ? lerpKeys(t, [[E.choice2_out, .12], [E.steps1 + 1.5, .7], [E.landing66, .9], [E.slap, .93], [E.door65 + .6, .45]]) : z === 'sB' && t >= E.smoke_rises ? .1 * sp(t, E.smoke_rises, E.choice2_in) : z === 65 && t >= E.lost && t < E.room ? .1 : 0;
  F.eyes({ smoke: sm, scarf: blind ? sp(t, E.collar, E.collar + .9) * (1 - sp(t, E.door65 + .4, E.door65 + 1.2)) : 0, scarfColor: '#e8731c', woozy: blind ? sp(t, E.landing66 + 1, E.woozy + 1.5) * (1 - sp(t, E.door65, E.door65 + 1)) * .85 : 0,
    blink: t >= E.silence && t < E.knock ? .1 + .08 * Math.sin((t - E.silence) * 1.2) : blind ? .12 * sp(t, E.woozy, E.woozy + 1.5) * (1 - sp(t, E.door65, E.door65 + .6)) : 0, frost: 0, breath: z === 'st' ? .6 : 0, cold: z === 'st' ? .4 : 0 });
  const dark = z === 70 || (z === 'sB' && blind);
  F.torch(z === 70 ? 6 : z === 65 && t >= E.window + 1.6 && t < E.phone_dies ? 5 : 0);
  for (const A of ALL) A.glow(z === 70 ? .22 : blind ? .2 : z === 'sA' || z === 'sB' || z === 's60' ? .42 : z === 'st' ? .4 : z === 65 ? .5 : .62);
}
// плашки этажей: [время, этаж]
const PLATES = [[E.f80, 80], [E.lobby, 80], [E.to_plan, 80], [E.choice1_out + .3, 80], [E.crowd + .6, 77], [E.f72, 72], [E.f70, 70], [E.stairB, 70], [E.f67, 67], [E.choice2_out + .3, 67], [E.landing66, 66], [E.f65, 65], [E.archive, 65], [E.lost, 65], [E.room, 65], [E.f60, 60]];
function hudAt(t) {
  const o = {};
  if (t < E.hook_cut) { o.plate = { text: 'FLOOR 65 · 19:00' }; }
  for (const [a, f] of PLATES) if (t >= a && t < a + 4.6) o.plate = { text: `FLOOR ${f} · ${alarmClock(t)}`, k: Math.min(1, (t - a) / .3, (a + 4.6 - t) / .4) };
  if ((t < E.hook_cut || t >= E.f80) && t < E.street) o.corner = 'FIRE: ' + fireFloor(t);
  if (t >= E.heat && t < E.heat + 4) o.shelterColor = '#ff8a6a';
  if (t >= E.hook_cut && t < E.title_end) { o.black = 1; o.title = { text: '80TH FLOOR', sub: 'THE FIRE IS ON 60', k: Math.min(1, (t - E.hook_cut) / .25, (E.title_end - t) / .4) }; o.noSubs = true; delete o.corner; }
  const card = (a, title, A, B) => { if (t >= a - .5 && t < a + 5.5) o.card = { title, a: A, b: B, k: (t - a) / 5 }; };
  card(E.choice1, 'WHAT WOULD YOU DO?', 'A — Stay. Do what 911 says. Close the doors.', 'B — Go. Fifteen floors down. Get Marco.');
  card(E.choice2, 'WHAT WOULD YOU DO?', 'A — Down. Two flights through the smoke. To Marco.', 'B — Up. Back to seventy. Clean air.');
  card(E.choice3, 'WHAT WOULD YOU DO?', 'A — Shelter. One room. Seal it. Tell them where.', 'B — Move. Back into the stairs. Up or down.');
  if (t >= E.end_cards) { o.black = 1; o.noSubs = true; delete o.corner; o.endCards = { title: 'WHICH ONE DO WE SURVIVE NEXT?', items: ['1 — Seat 23A. Both engines just died.', '2 — The alert is real. Thirty minutes.', '3 — The sea just pulled back. Twenty minutes.'] }; }
  F.hud(t, o);
}
const CLEAN = location.search.includes('clean');
function frame(f) {
  const t = Math.min(DUR - 1e-3, f / FPS);
  phoneAt(t); eyesAt(t); setAt(t); S.update(t);
  const c = F.camAt(t); cam.position.set(c.x, c.y, c.z);                           // камеру выставить до актёров: вид героя зависит от камеры
  for (const A of ALL) A.update(t, cam);
  // левая рука героя-зрителя
  const R = (a, b) => t >= a && t < b;
  if (t < E.hook_cut - .2 && t >= E.hook_hand) F.left.reach(-.02, -.02);
  else if (R(E.to_doorA + 1.6, E.doorA_open + 1.2)) F.left.reach(-.02, -.03);
  else if (R(E.catch, E.catch + 1.5)) F.left.reach(.02, -.1, { pose: 'grip' });
  else if (R(E.try67 + .3, le(66))) F.left.reach(.0, -.04 + .012 * Math.sin(t * 20), { pose: 'grip' });
  else if (R(E.steps1, E.landing66 + .8) || R(ls(74) + .6, E.slap)) F.left.reach(-.2, -.06, { pose: 'grip' });
  else if (R(E.landing66 + 1.2, E.woozy + .8) || R(E.slap, E.door65 + .8)) F.left.reach(.0, .02);
  else if (R(E.hand_door, E.stuck + .9)) F.left.reach(-.02, -.02);
  else if (R(E.push, E.gap + .5)) F.left.reach(-.13, -.02 + .01 * Math.sin(t * 16), { both: true });
  else if (R(E.cooler + 2.3, E.cooler + 3.4)) F.left.reach(-.13, -.05, { pose: 'grip', both: true });
  else if (R(E.under_door + 1.5, ls(100))) F.left.reach(-.13 + .02 * Math.sin(t * 6), -.07, { pose: 'grip', both: true });
  else F.left.hide();
  if (CLEAN) { F.phone.pose('hidden'); F.left.hide(); F.hud(t, { noSubs: true }); } else hudAt(t);
  F.render(t);
}
window.FPS = FPS; window.FRAMES = Math.round(DUR * FPS); window.CUES = CUTS; window.draw = frame;
// лестница узкая: в зоне лестницы препятствий-стен нет (путь задан по ступеням), проверяются близость, скорость, рывки и дорожки
window.QA = () => { for (const f of [30, 900, 3000]) frame(f); return runQA({ dur: DUR, cuts: CUTS, camRun: [[E.crowd, E.f72], [ls(52), E.stairB], [E.room, E.into_room + 3.4], [E.f60, E.see60]], obstacles: S.obstacles, camAt: F.camAt, actors: [THEO, THEOV, DANA, MARCO, REYES, X1, X2], texts: [...FIT_LOG, ...S.fitLog.map(q => ({ ok: q.ok, text: q.t, where: 'декорация', w: q.w, max: q.max }))] }); };
if (!location.search.includes('render')) frame(Number(new URLSearchParams(location.search).get('f') || 600));
