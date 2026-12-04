// E002 v2 «You're on the 80th Floor. The Fire Is on the 60th.» — сценарий script_v2.md («отец и сын»), постановка на наборе kit.
// Время — из timeline_v2.json (E — события, LN — реплики). Камера = глаза Сэма. Кадр — чистая функция времени.
import * as THREE from 'three';
import { theo as theoPreset, theoVest, dana as danaPreset, mia as miaPreset, rosa as rosaPreset, reyes as reyesPreset, tom as tomPreset, dee as deePreset } from 'engine';
import { buildTower } from './set_tower.js';
import { PovActor } from '../kit/actor.js';
import { createPov } from '../kit/pov.js';
import { runQA } from '../kit/qa.js';
import { FIT_LOG } from '../kit/hud.js';
import TL from './timeline_v2.json';

const E = TL.ev, LN = TL.lines, DUR = TL.dur, FPS = 30;
const ls = n => LN['l' + String(n).padStart(3, '0')].t, le = n => { const l = LN['l' + String(n).padStart(3, '0')]; return l.t + l.dur; };
const WHO = { SAM: ['SAM (YOU)', '#ffcf6b'], THEO: ['DAD', '#8fc3ff'], DANA: ['DANA', '#7fd8c8'], MIA: ['MIA', '#f7a6c4'], 911: ['911', '#ff8a8a'], REYES: ['REYES', '#ffb36b'], ROSA: ['ROSA', '#c9e08a'] };
const CUTS = [E.title_end, E.to_landline, E.doorA, E.descend, E.f72, E.f70, E.stairB, E.f67, E.choice2_end + .6, E.find_theo, E.door65, E.climax + .3, E.f60, E.see60, E.street, E.find_dad, E.end_q];
const F = createPov({ dur: DUR, fps: FPS, cuts: CUTS, lines: LN, who: WHO, sleeve: '#e8731c', skin: '#e9a477' }), { scene, cam } = F, ease = F.ease;
cam.far = 900; cam.updateProjectionMatrix(); scene.background = new THREE.Color('#070a16');
const S = buildTower(scene, F.renderer), SX = S.SX, FH = S.FH, STX = S.STX, EYE = 1.62;
const sp = (t, a, b) => ease((t - a) / Math.max(1e-3, b - a));
const lerpKeys = (t, pts) => { let i = 0; while (i < pts.length - 2 && pts[i + 1][0] <= t) i++; const [t0, v0] = pts[i], [t1, v1] = pts[i + 1] || pts[i]; return v0 + (v1 - v0) * ease((t - t0) / Math.max(1e-3, t1 - t0)); };
const Lk = k => -k * FH;
const R = (t, a, b) => t >= a && t < b;

// ---------- реквизит фильма ----------
const tie = new THREE.Mesh(new THREE.BoxGeometry(.5, .02, .08), new THREE.MeshToonMaterial({ color: 0x8c2f39 })); tie.rotation.y = .7; scene.add(tie); tie.visible = false;
const bumper = new THREE.Mesh(new THREE.BoxGeometry(.01, .01, .01), new THREE.MeshToonMaterial({ color: 0x9aa3b2 })); bumper.visible = false;   /* сиденье теперь — подножка скорой */ bumper.position.set(STX + 10.4, .22, -6.3); bumper.rotation.y = .5; scene.add(bumper);
const answer = new THREE.Sprite(new THREE.SpriteMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, fog: false })); answer.position.set(39, -59, -81); answer.scale.setScalar(16); { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, '#fff'); gr.addColorStop(.25, 'rgba(255,240,200,.9)'); gr.addColorStop(1, 'rgba(255,220,160,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); answer.material.map = new THREE.CanvasTexture(c); } scene.add(answer);   // ответный фонарь пожарных на крыше соседнего дома, по линии взгляда

// ---------- герои ----------
const THEO = new PovActor(scene, theoPreset(), { name: 'THEO', seed: 3 }), THEOV = new PovActor(scene, theoVest(), { name: 'THEO', seed: 3 }), DANA = new PovActor(scene, danaPreset(), { name: 'DANA', seed: 5 }),
  MIA = new PovActor(scene, miaPreset(), { name: 'MIA', seed: 8 }), ROSA = new PovActor(scene, rosaPreset(), { name: 'ROSA', seed: 9 }), REYES = new PovActor(scene, reyesPreset(), { name: 'REYES', seed: 11 }),
  X1 = new PovActor(scene, tomPreset({ top: '#6a4f7a', hair: '#8a5a3a' }), { name: 'X1', seed: 13 }), X2 = new PovActor(scene, deePreset({ top: '#7a8a3f', hair: '#b9b4ac' }), { name: 'X2', seed: 17 }),
  X3 = new PovActor(scene, tomPreset({ top: '#3f6a8a', hair: '#2a2420' }), { name: 'X3', seed: 19 }), X4 = new PovActor(scene, deePreset({ top: '#a0503a', hair: '#3a2a20' }), { name: 'X4', seed: 23 }), X5 = new PovActor(scene, tomPreset({ top: '#5a5a5a', hair: '#9a9a9a' }), { name: 'X5', seed: 29 });
const ALL = [THEO, THEOV, DANA, MIA, ROSA, REYES, X1, X2, X3, X4, X5];
const wordsOf = who => Object.values(LN).filter(l => l.who === who).flatMap(l => l.words.length ? l.words.map(w => ({ start: l.t + w[1], end: l.t + w[2] })) : [{ start: l.t, end: l.t + l.dur }]);
for (const [A, w] of [[THEO, 'THEO'], [THEOV, 'THEO'], [DANA, 'DANA'], [MIA, 'MIA'], [ROSA, 'ROSA'], [REYES, 'REYES']]) A.say(wordsOf(w));
const HID = (a, b) => ({ t0: a, t1: b, hidden: true });
const A_DOWN = S.stairPath(0, 3), B1 = S.stairPath(0, 1), B2 = S.stairPath(1, 2);
const DOOR_L = k => [SX + 2.8, .7, Lk(k)];                                       // точка у двери площадки k

// ---- ТЕО ----
THEO.track([
  { t0: 0, t1: E.to_desk + 1.6, stand: [-3.0, -8.6], look: [-4.2, -9.6] },
  { t0: E.to_desk + 1.6, t1: E.theo_freeze, stand: [-3.0, -8.6], look: 'camera' },
  { t0: E.theo_freeze, t1: E.card_pocket, stand: [-3.0, -8.6], look: 'camera' },
  { t0: E.card_pocket, t1: E.card_pocket + 1.2, walk: [[-3.0, -8.6], [-2.75, -8.1]] },
  { t0: E.card_pocket + 1.2, t1: E.to_window - 1.2, stand: [-2.75, -8.1], look: 'camera', close: true },
  { t0: E.to_window - 1.2, t1: E.to_window + 1.0, walk: [[-2.75, -8.1], [-2.85, -10.4], [-3.6, -11.15]] },
  { t0: E.to_window + 1.0, t1: E.title_end, stand: [-3.6, -11.15], look: [-3.6, -20] },
  { t0: E.title_end, t1: E.to_landline, stand: [-.6, 1.4], look: 'camera', cut: true },
  { t0: E.to_landline, t1: E.pickup, walk: [[-3.4, -7.0], [-3.0, -8.6]], cut: true },
  { t0: E.pickup, t1: E.to_doorA + 1.0, stand: [-3.0, -8.6], look: 'camera' },
  { t0: E.to_doorA + 1.0, t1: E.doorA, walk: [[-3.0, -8.6], [-2.4, -7.0], [1.2, -6.9], [1.4, -3.6], [3.0, -2.2]], run: true },
  { t0: E.doorA, t1: E.descend - 1.2, stand: [SX + .9, .5, 0], look: 'camera', cut: true, close: true },
  { t0: E.descend - 1.2, t1: E.f72 - .2, walk: [[SX + .9, .5, 0], ...A_DOWN.slice(2, -1)], close: true },   // на полмарша впереди, не на два (пропадал за лестницей, 3:29)
  HID(E.f72 - .2, E.f72),
  { t0: E.f72, t1: E.f70, stand: [SX + 1.9, .45, 0], look: 'camera', cut: true, close: true },
  { t0: E.f70, t1: E.f70 + 2.4, walk: [[4.0, -2.2], [1.0, -2.2]], cut: true },
  { t0: E.f70 + 2.4, t1: E.f70_cross, stand: [1.0, -2.2], look: 'camera' },
  { t0: E.f70_cross, t1: E.stairB, walk: [[1.0, -2.2], [-15, -2.3]], run: true },
  { t0: E.stairB, t1: le(51) + .2, stand: [SX + 1.6, .5, 0], look: 'camera', cut: true, close: true },
  { t0: le(51) + .2, t1: E.theo_turns, walk: [[SX + 1.6, .5, 0], ...S.stairPath(0, 1).slice(1, 6), [SX + 2.8, 4.7, -FH / 2 - .05]], close: true },
  { t0: E.theo_turns, t1: E.f67, stand: [SX + 2.8, 4.7, -FH / 2 - .05], look: 'camera', close: true },
  { t0: E.f67, t1: E.theo_cough, stand: [SX + 1.9, .45, Lk(3)], look: 'camera', cut: true, close: true },
  { t0: E.theo_cough, t1: E.choice2_end + .6, sit: [SX + 1.9, .45, Lk(3)], seatY: .1, look: 'camera', close: true },
    { t0: E.choice2_end + .6, t1: E.tie + .8, stand: [SX + 1.9, .45, 0], look: 'camera', cut: true, close: true },
  { t0: E.tie + .8, t1: E.taps + 1.6, walk: [[SX + 1.9, .45, 0], ...B1.slice(1, 4)], close: true },
  { t0: E.taps + 1.6, t1: E.find_theo, hidden: true },
  { t0: E.find_theo, t1: E.go_down + 2.4, sit: [SX + 1.7, .45, Lk(1)], seatY: .1, look: 'camera', cut: true, close: true },
  { t0: E.go_down + 2.4, t1: E.street, hidden: true },
  { t0: E.street, t1: E.find_dad, hidden: true, cut: true },
  { t0: E.find_dad, t1: E.mask_off + .6, hidden: true },
  { t0: E.mask_off + .6, t1: DUR, hidden: true },
]);
THEOV.track([HID(0, E.find_dad), { t0: E.find_dad, t1: DUR, sit: [STX + 10.4, -6.3], seatY: .45, look: 'camera', cut: true }]);
// ---- ДАНА ----
DANA.track([
  { t0: 0, t1: E.to_window, stand: [-1.3, -8.6], look: 'camera' },
  { t0: E.to_window, t1: E.title_end, stand: [-1.3, -8.6], look: [-1.3, -20] },
  { t0: E.title_end, t1: E.to_landline, stand: [3.3, 2.1], look: 'camera', cut: true },
  { t0: E.to_landline, t1: E.dana_stays + 1.4, stand: [.3, -8.2], look: 'camera', cut: true },
  { t0: E.dana_stays + 1.4, t1: E.dana_pass, hidden: true },
  { t0: E.dana_pass, t1: E.dana_pass + 4.6, walk: [[STX - 3.0, 1.0], [STX + 3.0, 3.6]], cut: true },
  { t0: E.dana_pass + 4.6, t1: E.mia_shows, stand: [STX + 3.0, 3.6], look: 'camera' },
  { t0: E.mia_shows, t1: E.mia_shows + 3.6, walk: [[STX + 3.0, 3.6], [STX + 7.0, 6.0]] },
  HID(E.mia_shows + 3.6, DUR),
]);
// ---- МИА ----
MIA.track([
  HID(0, E.door65),
  { t0: E.door65, t1: E.climax + .3, sit: [-7.0, 2.3], seatY: .04, look: 'camera', cut: true },
  { t0: E.climax + .3, t1: E.room_in + .4, walk: [[10.0, -7.5], [11.5, -8.0], [12.9, -8.0], [13.4, -8.2], [16.6, -8.2], [16.7, -8.9]], cut: true },
  { t0: E.room_in + .4, t1: E.mia_tape - 1.2, stand: [16.7, -8.9], look: 'camera' },
  { t0: E.mia_tape - 1.2, t1: E.mia_tape + 1.4, walk: [[16.7, -8.9], [16.6, -8.1], [12.75, -7.05]], close: true },
  { t0: E.mia_tape + 1.4, t1: E.window + 1.0, stand: [12.75, -7.05], look: [12, -8], close: true },
  { t0: E.window + 1.0, t1: E.window + 3.0, walk: [[12.75, -7.05], [13.2, -9.0], [13.3, -10.3], [14.0, -11.0]] },
  { t0: E.window + 3.0, t1: E.rescued, sit: [14.0, -11.0], seatY: .04, look: 'camera' },
  { t0: E.rescued, t1: E.f60, stand: [14.0, -11.0], look: [12, -8] },
  { t0: E.f60, t1: E.street, hidden: true, cut: true },
  { t0: E.street, t1: E.street + .6, stand: [STX + 1.2, 4.8], look: [STX + 4, 1.0], cut: true },
  { t0: E.street + .6, t1: E.mia_runs, walk: [[STX + 1.2, 4.8], [STX + 3.98, .56]], run: true },
  { t0: E.mia_runs, t1: E.mia_shows, stand: [STX + 3.98, .56], look: [STX + 4.4, .8] },   // обнимает маму за шею
  { t0: E.mia_shows, t1: DUR, stand: [STX + 3.98, .56], look: 'camera' },
]);
ROSA.track([HID(0, E.street), { t0: E.street, t1: E.street + 2.4, walk: [[STX + 8, -4], [STX + 4.4, .8]], cut: true, run: true }, { t0: E.street + 2.4, t1: DUR, sit: [STX + 4.4, .8], seatY: .12, look: [STX + 3.98, .56] }   /* мама на коленях — голова на уровне дочки */]);
// ---- РЕЙЕС ----
REYES.track([
  HID(0, E.f72),
  { t0: E.f72, t1: E.reyes_in + 1.2, walk: [[SX + 2.8, 4.48, -FH / 2], [SX + 2.8, 5.14, -FH / 2], [SX + .6, 5.14, -FH / 2], [SX + .6, 4.48, -FH / 2], [SX + .6, 2.4, -.58]], cut: true },
  { t0: E.reyes_in + 1.2, t1: E.reyes_up, stand: [SX + .6, 2.4, -.58], look: 'camera', close: true },
  { t0: E.reyes_up, t1: E.reyes_up + 3.0, walk: [[SX + .6, 2.4, -.58], [SX + .6, 1.4, 0], [SX + 1.7, 1.0, 0], [SX + 2.8, 1.4, 0], [SX + 2.8, 4.48, FH / 2]], close: true },
  HID(E.reyes_up + 3.0, E.knock - 1.4),
  { t0: E.knock - 1.4, t1: E.knock + 1.0, walk: [[6.5, -8.0], [11.3, -8.0]], cut: true },
  { t0: E.knock + 1.0, t1: E.rescued, stand: [11.3, -8.0], look: [13, -8] },
  { t0: E.rescued, t1: E.rescued + 1.4, walk: [[11.3, -8.0], [12.7, -8.0]] },
  { t0: E.rescued + 1.4, t1: E.f60, stand: [12.7, -8.0], look: 'camera' },
  { t0: E.f60, t1: E.see60, hidden: true, cut: true },
  { t0: E.see60, t1: E.street, stand: [SX + .5, .45, Lk(1)], look: 'camera', cut: true, close: true },
  HID(E.street, DUR),
]);
// ---- встречные на лестнице A (впереди камеры) ----
const crowd = (lead, from) => [HID(0, E.descend), { t0: E.descend, t1: E.silence_steps - lead, walk: A_DOWN.slice(from), cut: true, close: true }, HID(E.silence_steps - lead, DUR)];
X1.track(crowd(2, 6)); X2.track(crowd(1, 5));
// ещё трое соседей: двое ниже по лестнице, один догоняет сверху позже и идёт впереди (видны через перила, разный темп)
const crowd2 = (t0, from, lead) => [HID(0, t0), { t0, t1: E.silence_steps - lead, walk: A_DOWN.slice(from), cut: t0 === E.descend, close: true }, HID(E.silence_steps - lead, DUR)];
X3.track(crowd2(E.descend, 8, 3)); X4.track(crowd2(E.descend, 10, 4)); X5.track(crowd2(E.descend, 4, .5));   // соседи идут впереди, видны через перила (приёмка: «людей на лестнице не видел»)

THEO.emote([[0, { mouth: 'smile', brows: [0, 0] }], [E.theo_freeze, { mouth: 'flat', brows: [-6, .3], eyes: 'lid' }], [E.thump, { eyes: 'wideS', mouth: 'flat', brows: [14, .5] }], [E.theo_relief, { mouth: 'smile', brows: [0, 0] }], [E.pickup, { eyes: 'wideS', mouth: 'O', brows: [16, .5] }],
  [E.theo_stare, { mouth: 'flat', brows: [10, .4], eyes: 'lid' }], [E.doorA, { mouth: 'flat', brows: [6, .2] }], [ls(39), { mouth: 'flat', brows: [-8, .3] }], [E.theo_turns, { mouth: 'smile', brows: [0, 0] }], [ls(56), { mouth: 'smile', eyes: 'lid', brows: [4, .2] }],
  [E.f67, { eyes: 'wideS', mouth: 'O', brows: [16, .5] }], [E.theo_cough, { eyes: 'closed', mouth: 'frown' }], [E.find_theo, { eyes: 'lid', mouth: 'flat', brows: [6, .4] }], [ls(71), { eyes: 'lid', mouth: 'smile' }]]);
THEOV.emote([[0, { eyes: 'lid', mouth: 'smile', brows: [4, .2] }]]);
DANA.emote([[0, { mouth: 'smile', brows: [0, 0] }], [E.thump, { eyes: 'wideS', mouth: 'o', brows: [16, .5] }], [ls(30), { mouth: 'flat', brows: [-8, .4] }], [E.dana_pass, { mouth: 'smile', eyes: 'lid' }]]);
MIA.emote([[0, { mouth: 'smile' }], [E.door65, { mouth: 'frown', eyes: 'lid', brows: [16, .6] }], [E.call_dad, { mouth: 'flat', brows: [10, .5] }], [ls(100), { mouth: 'flat', brows: [8, .4] }], [E.rescued, { mouth: 'smile' }], [E.street, { eyes: 'wideS', mouth: 'O' }], [E.mia_runs, { mouth: 'smile', eyes: 'lid' }]]);
ROSA.emote([[0, { eyes: 'wideS', mouth: 'O', brows: [16, .5] }], [E.mia_runs, { eyes: 'closed', mouth: 'smile' }]]);
REYES.emote([[0, { mouth: 'flat', brows: [8, -.3] }]]);
const HANDSET = (c, S2, h) => { c.save(); c.translate(h[0], h[1]); c.rotate(-.4); c.fillStyle = '#2a2f3d'; c.strokeStyle = S2.colors.ink; c.lineWidth = 6; c.beginPath(); c.roundRect(-26, -140, 52, 180, 20); c.fill(); c.stroke();
  c.strokeStyle = '#2a2f3d'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 40); for (let q = 0; q < 14; q++) c.arc(0 + (q % 2 ? 6 : -6), 50 + q * 14, 9, 0, Math.PI * 1.6); c.stroke(); c.restore(); };   // трубка с витым проводом вниз, к аппарату
const BOX = (c, S2, h) => { c.save(); c.translate(h[0], h[1]); c.lineWidth = 7; c.strokeStyle = S2.colors.ink;   // контейнер с пельменями: открыт, крышка сдвинута, пельмени видны
  c.fillStyle = '#f4f1ea'; c.beginPath(); c.roundRect(-110, -70, 220, 95, 14); c.fill(); c.stroke();
  for (let q = 0; q < 6; q++) { const x = -75 + (q % 3) * 75, y = -40 + Math.floor(q / 3) * 38; c.fillStyle = '#f6e7c4'; c.beginPath(); c.ellipse(x, y, 30, 18, 0, 0, 7); c.fill(); c.lineWidth = 4; c.stroke(); c.beginPath(); c.moveTo(x - 20, y - 6); c.quadraticCurveTo(x, y - 20, x + 20, y - 6); c.stroke(); }
  c.lineWidth = 7; c.fillStyle = 'rgba(143,195,255,.85)'; c.beginPath(); c.roundRect(-130, -98, 150, 26, 10); c.fill(); c.stroke(); c.restore(); };
THEO.arms([[E.card_pocket, E.card_pocket + 1.6, { R: [230, -560] }], [E.pickup, E.theo_stare + 2, { R: [200, -760], prop: HANDSET }], [ls(35), le(35), { R: [240, -640] }], [ls(37), le(37), { R: [220, -560] }],
  [E.theo_turns, E.sam_eats + 2.4, { R: [180, -520], prop: BOX }], [ls(51), le(51), { L: [-220, -640], R: [220, -640] }], [E.f67 + .5, E.theo_cough, { R: [150, -380] }], [E.descend + .4, E.silence_steps - .4, { R: [40, -560] }]]);   // Тео прикрывает рот рукой на спуске
THEOV.arms([[E.container, E.eat + 1.4, { R: [170, -430], prop: BOX }]]);
DANA.arms([[E.dana_button, le(10), { R: [240, -560] }], [ls(33), le(33), { L: [-160, -520], R: [160, -520] }]]);
MIA.arms([[E.door65, E.call_dad, { L: [120, -330], R: [175, -345] }], [E.mia_tape + 1.4, E.mia_tape + 3.8, { L: [-150, -760], R: [150, -760] }], [ls(99), le(99) + .6, { L: [-160, -860], R: [160, -860] }], [E.mia_runs, E.mia_shows, { L: [150, -790], R: [230, -770] }], [E.mia_shows, E.mia_shows + 3.6, { R: [230, -640] }]]);   // руки вокруг маминой шеи
ROSA.arms([[E.street + 2.4, E.mia_runs - .3, { L: [-240, -560], R: [-120, -600] }], [E.mia_runs - .3, E.mia_shows, { L: [-190, -470], R: [-140, -520] }], [E.mia_shows, DUR, { L: [80, -500], R: [180, -540] }]]);   // раскрыла руки → обняла за спину → придерживает
REYES.arms([[ls(44), le(44), { R: [240, -700] }]]);

// ---------- камера-глаза ----------
const K = [], k = (t, p, l, mode) => K.push([t, p, l, mode]);
function along(t0, t1, pts, { ahead = 2.6, drop = .5, stepM = .7 } = {}) { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
  const T = L[L.length - 1], at = d => { d = Math.max(0, Math.min(T, d)); let i = 1; while (i < L.length - 1 && L[i] < d) i++; const f = (d - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]); return pts[i - 1].map((v, q) => v + (pts[i][q] - v) * f); };
  const n = Math.max(2, Math.round(T / stepM)); for (let q = 0; q <= n; q++) { const d = T * q / n, p = at(d), a = d + ahead <= T ? at(d + ahead) : (() => { const e = at(T), b = at(T - .6); return [e[0] + (e[0] - b[0]) * 2, e[1] + (e[1] - b[1]) * 2, e[2]]; })();
    k(t0 + (t1 - t0) * q / n, [p[0], p[2] + EYE, p[1]], [a[0], a[2] + EYE - drop, a[1]], q > 0 && q < n ? 'lin' : undefined); } }
// 0:00 — из лифтового холла к столу отца
k(0, [1.2, EYE, 2.2], [1.1, 1.5, -6]); k(E.walk_in + 2.2, [1.0, EYE, -2.4], [-2.6, 1.5, -8.2]); k(E.text_friend + .4, [1.0, EYE, -3.0], [.9, .9, -3.7]); k(ls(1) + 1.0, [1.0, EYE, -3.0], [.9, .9, -3.7]); along(le(1) + .3, E.to_desk + 3.8, [[1.0, -3.0, 0], [1.2, -6.6, 0], [-1.9, -6.9, 0]], { drop: .05 }); k(E.to_desk + 4.0, [-1.9, EYE, -6.9], [-3.0, 1.55, -8.6]); k(ls(4), [-1.9, EYE, -6.9], [-1.3, 1.5, -8.6]); k(ls(5), [-1.9, EYE, -6.9], [-3.0, 1.55, -8.6]); k(ls(6), [-1.9, EYE, -6.9], [-1.3, 1.5, -8.6]); k(ls(7), [-1.9, EYE, -6.9], [-3.0, 1.55, -8.6]);
k(E.card_pocket + 1.0, [-1.9, EYE, -6.9], [-2.75, 1.5, -8.1]); k(E.card_pocket + 1.6, [-1.9, EYE, -6.9], [-2.4, .95, -7.3]); k(le(8), [-1.9, EYE, -6.9], [-2.75, 1.5, -8.1]);
k(E.thump + .6, [-1.9, EYE, -6.9], [-1.9, 1.9, -9]); k(E.coffee + .4, [-1.9, EYE, -6.9], [-.6, .79, -9.6]); k(E.pa + .6, [-1.9, EYE, -6.9], [-3, 2.9, -7]); k(E.pa + 2.6, [-1.9, EYE, -6.9], [-2.3, 1.5, -10]);
k(E.to_window + 1.0, [-2.5, EYE, -8.0], [-2.4, 1.3, -12]); k(E.to_window + 2.6, [-2.35, EYE, -10.95], [-2.3, 1.2, -14]); k(E.look_down + 2.0, [-2.35, EYE, -11.35], [-1.0, -2.4, -16]); k(E.title_end - .001, [-2.35, EYE, -11.35], [-1.0, -2.4, -16]);
// лифтовый холл и 911
const LOB = [1.2, EYE, -.4];
k(E.title_end, LOB, [3.6, 1.6, 2.1]); k(E.dana_button + 1.2, LOB, [3.7, 2.2, 3.3]); k(ls(10), LOB, [-.6, 1.55, 1.4]); k(E.dial, LOB, [1.4, 1.0, 1.0]); k(le(15), LOB, [1.4, 1.0, 1.0]); k(E.theo_relief + .4, LOB, [-.6, 1.55, 1.4]); k(ls(17), LOB, [3.3, 1.5, 2.1]); k(ls(18), LOB, [-.6, 1.55, 1.4]);
k(E.to_plan + 1.6, [4.7, EYE, -3.4], [5, 1.55, -1.09]); k(E.photo_plan + .8, [4.7, EYE, -3.4], [4.9, 1.0, -2.6]); k(E.plan_tower + 2.0, [4.7, EYE, -3.4], [4.9, 1.0, -2.6]); k(E.to_landline - .001, [4.7, EYE, -3.4], [4.9, 1.0, -2.6]);
// звонок с 65-го: у стола отца
const DSK = [-1.6, EYE, -8.0];
k(E.to_landline, [-2.0, EYE, -6.9], [-3.4, 1.3, -9]); k(E.to_landline + 2.4, DSK, [-3.55, .9, -9.5]); k(ls(19) + 1.0, DSK, [.3, 1.5, -8.2]); k(E.pickup + .6, DSK, [-3.0, 1.55, -8.6]); k(E.mia_dot + .2, DSK, [-1.4, 1.0, -8.6]); k(ls(24), DSK, [-3.0, 1.55, -8.6]);
k(ls(26), DSK, [-1.4, 1.0, -8.6]); k(E.theo_stare + .3, DSK, [-3.0, 1.55, -8.6]); 
// выбор 1: взгляд мечется — отец / дверь лестницы
    
const BACK = [-1.3, EYE, -7.1];   // шаг назад: отец и Дана оба в кадре, без поворотов на 180° туда-сюда
k(ls(29) - .6, BACK, [-3.0, 1.55, -8.6]); k(ls(30), BACK, [.3, 1.5, -8.2]); k(E.choice1 + .4, BACK, [-1.35, 1.45, -8.4]); k(E.choice1 + 3.0, BACK, [-1.35, 1.45, -8.4]); k(E.choice1 + 5.2, BACK, [6.6, 1.4, -1.0]); k(E.choice1_end, BACK, [6.6, 1.4, -1.0]);
k(E.to_doorA - .2, BACK, [6.6, 1.4, -1.0]); along(E.to_doorA, E.to_doorA + 1.8, [[-1.3, -7.1, 0], [1.2, -6.9, 0], [1.6, -3.4, 0]], { drop: .1 }); k(ls(32) + 1.3, [2.4, EYE, -2.6], [-1.0, 1.5, -5.5]);
k(ls(33), [2.4, EYE, -2.6], [.3, 1.5, -8.2]); k(E.doorA - .001, [5.8, EYE, -2.4], [6.6, 1.3, -1.0], 'lin');
// лестница A: площадка 80, замок, колодец
const SA = [SX + 2.8, EYE, 1.0];
k(E.doorA, SA, [SX + .9, 1.4, .5]); k(E.lock_click + .6, SA, [SX + 2.8, 1.25, -.2]); k(ls(34) + .3, SA, [SX + .9, 1.5, .5]); k(ls(35) + .3, SA, [SX + 1.75, 1.75, 0]);
k(E.lean + 1.0, [SX + 1.75, EYE, 1.25], [SX + 1.7, -2, 4.0]); k(E.look_down_well + 1.0, [SX + 1.72, EYE - .1, 1.3], [SX + 1.72, -9, 6.5]); k(le(37), [SX + 1.72, EYE - .1, 1.3], [SX + 1.72, -9, 6.5]); k(E.descend - .001, [SX + 1.72, EYE - .1, 1.3], [SX + 1.0, -2, 3.0]);
along(E.descend, E.f72 - .001, [[SX + 1.8, .9, 0], ...A_DOWN.slice(1, -2)]);
// 72: пожарный
const C72 = [SX + .4, EYE, .42];
k(E.f72, C72, [SX + .6, .2, 3.2]); k(E.reyes_in + 1.2, C72, [SX + .6, .9, 2.4]); k(ls(45), C72, [SX + 1.9, 1.5, .45]); k(ls(46), C72, [SX + .6, .95, 2.4]); k(E.reyes_up + 1.4, C72, [SX + 2.8, 1.9, 2.2]); k(ls(47), C72, [SX + 2.8, 3.6, 4.4]); k(ls(48), C72, [SX + 1.9, 1.5, .45]); k(E.f70 - .001, C72, [SX + 1.9, 1.5, .45]);
// 70: тёмный этаж, двери
k(E.f70, [5.8, EYE, -1.9], [0, 1.4, -3]); k(E.f70_walk + 2.4, [3.6, EYE, -1.9], [-6, 1.5, -2.2]); k(E.theo_doors + .4, [3.6, EYE, -1.9], [1.0, 1.5, -2.2]); k(ls(50), [3.6, EYE, -1.9], [1.0, 1.5, -2.2]);
k(E.f70_cross + .9, [3.6, EYE, -1.9], [-10, 1.5, -2.2]); along(E.f70_cross + 1.0, E.stairB - .001, [[3.6, -1.9, 0], [-12.5, -2.05, 0]], { drop: .1 });
// лестница B: чистая, пельмени, удар
k(E.stairB, [SX + 2.8, EYE, 1.0], [SX + 2.8, 1.3, -.1]); k(E.doorB_pull + 1.4, [SX + 2.8, EYE, 1.0], [SX + 1.6, 1.5, .5]); k(le(51), [SX + 2.8, EYE, 1.0], [SX + 1.6, 1.5, .5]); k(E.down_fast + .6, [SX + 2.8, EYE, 1.0], [SX + .6, .8, 2.6]);
along(E.down_fast + .8, E.theo_turns + .6, [[SX + 2.8, 1.0, 0], [SX + .6, .7, 0], ...B1.slice(2, 4)]);
const CT = [SX + .6, -FH / 2 + .55 + EYE, 3.3];
k(E.theo_turns + 1.2, CT, [SX + 2.8, -FH / 2 - .2 + 1.4, 4.7]); // Сэм подходит к отцу и берёт пельмень из контейнера
const NEAR = [SX + 1.95, -FH / 2 - .05 + EYE, 4.72]; along(E.sam_eats - 3.2 + .001, E.sam_eats - .8, [[SX + .6, 3.3, -FH / 2 + .55], [SX + .6, 4.0, -FH / 2 + .1], [SX + .6, 4.7, -FH / 2 - .05], [SX + 1.4, 4.75, -FH / 2 - .05], [SX + 1.95, 4.72, -FH / 2 - .05]], { ahead: 1.0, drop: .2 });   // шагом по ступеням и площадке
k(E.sam_eats + .6, NEAR, [SX + 2.8, -FH / 2 + 1.0, 4.62]); k(E.sam_eats + 1.8, NEAR, [SX + 2.8, -FH / 2 + 1.0, 4.62]); k(ls(55) + .6, NEAR, [SX + 2.8, -FH / 2 - .05 + 1.35, 4.7]); k(E.dana_text + .3, NEAR, [SX + 2.6, -FH / 2 + .9, 4.3]); k(E.dana_text_end, NEAR, [SX + 2.6, -FH / 2 + .9, 4.3]);   /* остаётся там, где взял пельмень */
const C67 = [SX + 2.8, Lk(3) + EYE, 1.1];
k(E.f67, C67, [SX + 1.9, Lk(3) + 1.3, .45]);
k(E.glass + .4, C67, [SX + 1.7, Lk(3) - 1.5, 3.0]); k(E.heat + 1.6, C67, [SX + 1.7, Lk(3) - 2, 3.2]); k(ls(58) + .4, C67, [SX + 1.9, Lk(3) + 1.3, .45]); k(E.door_slam + .4, C67, [SX + 1.7, Lk(3) - 1.5, 3.6]); k(E.smoke_rises + 1.8, C67, [SX + 1.7, Lk(3) - 1, 3.4]);
k(E.try67 + .5, C67, [SX + 2.8, Lk(3) + 1.2, -.2]); k(E.theo_cough + .5, C67, [SX + 1.9, Lk(3) + .9, .45]); k(ls(60), C67, [SX + 1.9, Lk(3) + .9, .45]);
// выбор 2: вверх (чистый воздух) / вниз (девочка)
k(E.choice2 + .4, C67, [SX + .6, Lk(3) + 2.6, 4.0]); k(E.choice2 + 2.0, C67, [SX + 2.8, Lk(3) - 1.4, 4.2]); k(E.choice2 + 3.6, C67, [SX + .6, Lk(3) + 2.6, 4.0]); k(E.choice2 + 5.2, C67, [SX + 2.8, Lk(3) - 1.4, 4.2]); k(E.choice2_end + .6 - .001, C67, [SX + 1.9, Lk(3) + .9, .45]);
// вслепую: 67 → 66 (стоп-кадр лестницы новый: верх — 67)
k(E.choice2_end + .6, [SX + 2.8, EYE, 1.0], [SX + 1.9, .9, .45]); k(E.tie + 1.0, [SX + 2.8, EYE, 1.0], [SX + 1.9, 1.1, .45]); k(E.taps, [SX + 2.6, EYE, .9], [SX + .6, .6, 2.2]);
along(E.taps + .4, E.taps_stop, [[SX + 2.6, .9, 0], ...B1.slice(1, 6)], { drop: .9 });
k(ls(64), [SX + .6, -FH / 2 + .1 + EYE, 5.0], [SX + 2.8, -FH / 2 - 1, 4.2]); k(E.nothing + 1.4, [SX + .6, -FH / 2 + .1 + EYE, 5.0], [SX + 2.8, -FH, 2.6]);
along(E.tap_near, E.find_theo - .001, [[SX + .6, 5.14, -FH / 2], [SX + 2.8, 5.14, -FH / 2], [SX + 2.8, 4.48, -FH / 2], [SX + 2.7, 1.3, -FH + .25]], { drop: 1.2 });
const C66 = [SX + 2.6, Lk(1) + 1.1, .55];                                       // присел рядом с отцом
k(E.find_theo, C66, [SX + 1.7, Lk(1) + .7, .45]); k(ls(70), C66, [SX + 1.7, Lk(1) + .75, .45]); k(E.card_give + .5, C66, [SX + 1.8, Lk(1) + .65, .45]); k(ls(69), C66, [SX + 1.7, Lk(1) + .75, .45]); k(le(73), C66, [SX + 1.7, Lk(1) + .75, .45]);
// выбор 3: отец / вниз в дым
k(E.choice3 + .6, C66, [SX + 1.7, Lk(1) + .75, .45]); k(E.choice3 + 2.2, C66, [SX + .6, Lk(1) - 1.6, 2.6]); k(E.choice3 + 3.8, C66, [SX + 1.7, Lk(1) + .75, .45]); k(E.choice3 + 5.2, C66, [SX + .6, Lk(1) - 1.6, 2.6]);
k(E.stand_up + .7, [SX + 2.6, Lk(1) + EYE, 1.2], [SX + 1.7, Lk(1) + .8, .45]); k(le(74), [SX + 2.6, Lk(1) + EYE, 1.2], [SX + 1.7, Lk(1) + .8, .45]);
along(E.go_down, E.door65 - .001, [[SX + 2.4, 1.0, Lk(1)], [SX + .6, 1.0, Lk(1)], ...B2.slice(2)], { drop: .9 });
// 65: один
k(E.door65, [-16.4, .95, -2.2], [-16.2, .5, -1.6]); k(E.kneel + 1.8, [-16.4, .95, -2.2], [-12, 1.0, -2.2]); k(E.look_back + 1.2, [-16.4, .95, -2.2], [-18, 1.2, -2.0]); k(E.f65 + .6, [-16.3, EYE, -2.1], [-10, 1.5, -2.2]);
k(E.vent_wisp + .8, [-16.3, EYE, -2.1], [-13, 2.95, -2]); along(E.to_break, E.to_break + 3.4, [[-16.3, -2.1, 0], [-7.6, -2.4, 0]], { drop: .1 }); k(E.to_break + 3.5, [-7.6, EYE, -2.4], [-7.0, 1.4, -1.0]); k(E.hand_door + 1.2, [-7.3, EYE, -2.0], [-7.0, 1.4, -1.0]); k(E.open_break + .9, [-7.3, EYE, -2.0], [-7.0, 1.3, -.5]); k(E.open_break + 2.0, [-7.0, EYE, -1.6], [-7.0, .9, 1.0]);
k(E.see_mia + 2.0, [-7.0, .72, 1.0], [-7.0, .45, 2.3]); k(le(79), [-7.0, .72, 1.0], [-7.0, .45, 2.3]); k(E.call_dad + .4, [-7.0, .72, 1.0], [-7.0, .6, 1.5]); k(le(86), [-7.0, .72, 1.0], [-7.0, .6, 1.5]); k(E.look_card + 1.0, [-7.0, .72, 1.0], [-7.0, .4, 1.1]); k(E.climax + .3 - .001, [-7.0, .72, 1.0], [-7.0, .4, 1.1]);
// кульминация одним куском (переговорка 6512)
k(E.climax + .3, [8.4, EYE, -7.3], [11.3, 1.5, -7.6]); k(E.to_room + 2.2, [11.2, EYE, -8.0], [13.5, 1.4, -8.0]); k(E.room_in + 1.2, [13.4, EYE, -8.4], [12.1, 1.2, -8.0]); k(ls(88) + .2, [13.4, EYE, -8.4], [17.2, 1.1, -6.6]);
k(E.cooler + .8, [16.55, EYE, -7.05], [17.3, 1.05, -6.5]); k(E.cooler + 1.8, [16.6, EYE - .15, -6.95], [17.08, .78, -6.5]); k(E.cooler + 3.2, [16.6, EYE - .15, -6.95], [17.08, .78, -6.5]); k(ls(89), [16.55, EYE, -7.05], [16.7, 1.0, -8.9]); k(le(90), [16.55, EYE, -7.05], [16.7, 1.0, -8.9]); along(le(90) + .2, E.under_door + 2.4, [[16.55, -7.05, 0], [13.0, -7.6, 0]], { drop: .4 });
k(E.under_door + 3.5, [13.0, .8, -8.0], [12.15, .1, -8.0]); k(E.mia_tape + .3, [13.0, .9, -8.0], [12.15, 1.5, -7.6]); k(E.mia_tape + 2.6, [13.2, 1.3, -8.2], [12.6, 1.4, -7.1]); k(E.dial911 + .4, [13.4, EYE, -8.6], [13.0, 1.1, -8.4]); k(le(97), [13.4, EYE, -8.6], [13.0, 1.1, -8.4]);
k(E.window + 1.0, [13.3, EYE, -10.4], [15, 1.3, -12]); k(E.window + 2.6, [15.0, EYE, -11.25], [16, -.5, -14]); k(E.answer_light + .4, [15.0, EYE, -11.25], [18, -6, -20]); k(le(99) + .3, [15.0, EYE, -11.25], [14.0, .7, -11.0]); k(E.no_answer + .6, [15.0, EYE, -11.25], [15.1, 1.0, -11.8]);
k(E.silence + 1.2, [15.0, .95, -11.2], [12.1, 1.6, -8.0]); k(ls(100), [15.0, .95, -11.2], [14.0, .55, -11.0]); k(le(101), [15.0, .95, -11.2], [14.0, .55, -11.0]); k(E.song + 2.4, [15.0, .95, -11.2], [12.1, 2.05, -8.0]);
k(E.knock + .6, [15.0, 1.1, -11.2], [12.1, 1.5, -8.0]); k(E.rescued + .4, [15.0, EYE, -11.1], [12.7, 1.6, -8.0]); k(E.sam_shock, [15.0, EYE, -11.1], [12.7, 1.6, -8.0]); k(ls(201) + 1.0, [14.9, EYE, -10.1], [10.5, 1.5, -7.4]); k(E.beat2, [14.9, EYE, -10.1], [10.5, 1.5, -7.4]);   /* «No… DAD!» — шаг к двери, взгляд мимо Рейеса в коридор, к лестнице */ k(E.f60 - .001, [15.3, EYE, -10.3], [12.6, 1.5, -8.0]);
// лестница B: 65 → взгляд на пустую 66 → вниз к 60
k(E.f60, [SX + 1.0, Lk(1) + EYE, 1.0], [SX + 2.8, Lk(0) + .4, 4.2]); k(E.landing66 + .3, [SX + 1.0, Lk(1) + EYE, 1.0], [SX + 1.8, Lk(1) + EYE + 2.6, 2.8]); k(le(202) + .2, [SX + 1.0, Lk(1) + EYE, 1.0], [SX + 1.8, Lk(1) + EYE + 2.6, 2.8]); k(le(202) + 1.4, [SX + 1.0, Lk(1) + EYE, 1.0], [SX + 2.3, Lk(0) + .2, .9]);   /* кричит вверх в пролёт: «Daaad! If you can hear us…» */ k(E.tie_floor + 1.6, [SX + 1.0, Lk(1) + EYE, 1.0], [SX + 2.3, Lk(0) + .05, .9]); k(E.see60 - .001, [SX + 1.0, Lk(1) + EYE, 1.0], [SX + 1.0, Lk(1) + .8, 3.0]);
const C60 = [SX + 2.0, Lk(1) + EYE, 1.1];
k(E.see60, C60, [SX + 2.8, Lk(1) + 1.1, -3]); k(ls(106), C60, [SX + .5, Lk(1) + .8, .45]); k(le(107), C60, [SX + 2.8, Lk(1) + 1.1, -3]); k(ls(108), C60, [SX + .5, Lk(1) + 1.5, .45]); k(E.count_landings + 2.4, C60, [SX + .6, Lk(1) - .6, 2.6]); k(E.street - .001, C60, [SX + .6, Lk(1) - .6, 2.6]);
// улица
const STC = [STX + 1.0, EYE, 6.4];
k(E.street, STC, [STX + 3.6, 1.0, 1.4]); k(E.mia_runs + .4, STC, [STX + 4.2, .8, 1.0]); along(E.mia_runs + .4 + .001, E.mia_runs + 2.4, [[STX + 1.0, 6.4, 0], [STX + 2.3, 4.0, 0]], { ahead: 1.0 }); k(E.mia_runs + 3.0, [STX + 2.3, EYE, 4.0], [STX + 4.2, 1.0, .7]); k(E.alone + 1.8, [STX + 2.3, EYE, 4.0], [STX + 4.2, 1.0, .7]);   /* подойти ближе к объятию */
along(E.search, E.search + 5.0, [[STX + 2.3, 4.0, 0], [STX + 5.8, 3.4, 0], [STX + 7.4, -2.6, 0]], { drop: .2 }); k(E.find_dad - .001, [STX + 7.4, EYE, -2.6], [STX + 13, 1.2, -5]);
const SD = [STX + 8.4, EYE, -4.2];
k(E.find_dad, SD, [STX + 10.4, 1.0, -6.3]); k(E.sit + 1.0, [STX + 8.7, 1.15, -4.5], [STX + 10.4, .95, -6.3]); k(E.container + .6, [STX + 8.7, 1.15, -4.5], [STX + 9.8, .55, -5.8]); k(le(114), [STX + 8.7, 1.15, -4.5], [STX + 10.4, .95, -6.3]);
k(E.dana_pass + 1.0, [STX + 8.7, 1.15, -4.5], [STX + 2.0, 1.3, 3.0]); k(le(115), [STX + 8.7, 1.15, -4.5], [STX + 3.0, 1.3, 3.6]); k(ls(116), [STX + 8.7, 1.15, -4.5], [STX + 10.4, .95, -6.3]); k(E.mia_shows + .8, [STX + 8.7, 1.15, -4.5], [STX + 3.6, .8, 1.4]);
k(ls(118), [STX + 8.7, 1.15, -4.5], [STX + 10.4, .95, -6.3]); k(E.pocket + .6, [STX + 8.7, 1.15, -4.5], [STX + 9.7, .7, -5.6]); k(E.street_end + 1.2, [STX + 8.7, 1.15, -4.5], [STX, 60, -18]); k(DUR, [STX + 8.7, 1.15, -4.5], [STX, 60, -18]);
F.camKeys(K.sort((a, b) => a[0] - b[0]));
const ACTS = [THEO, DANA, MIA, ROSA, REYES];
// взгляд оправдан (правило 2026-12-04, по «Hardcore Henry»): в направлении взгляда человек, или руки что-то делают, или сценарий (пролёт, стекло)
const lookAtPerson = (t, below) => { const r = F.camKeyRaw(t), g = r.l.clone().sub(r.p).normalize(); return ACTS.some(a => { const q = a.pos(t); if (q.hidden) return false; const v = new THREE.Vector3(q.x - r.p.x, (q.y || 0) + (q.sit ? .6 : 1.1) - r.p.y, q.z - r.p.z), dd = v.length(); return dd < 9 && (below ? v.y < 0 : v.y > 0) && v.normalize().dot(g) > .95; }); };
const HANDS_BUSY = [[E.sam_eats + .5, E.sam_eats + 2], [E.hand_door - .3, E.open_break + .8], [E.cooler + 1.5, E.cooler + 3.4], [E.under_door + 2.5, E.mia_tape], [E.look_card - .3, E.look_card + 2], [E.card_pocket + .4, E.card_pocket + 2], [E.eat - .3, E.eat + 1.5], [E.pocket - .3, E.pocket + 1.5], [E.tie - .3, E.tie + 1.5]];
const DOWN_OK = t => (t > E.look_down_well - 1 && t < E.descend) || (t > E.glass && t < E.heat + 2) || HANDS_BUSY.some(([a, b]) => t > a && t < b) || lookAtPerson(t, true);
const UP_OK = t => lookAtPerson(t, false) || (t > E.landing66 && t < le(202) + 1);   /* кричит вверх отцу */   // сценарий: смотрит в пролёт; вспышка стекла внизу
for (let i = 1; i < K.length; i++) if (K[i][0] - K[i - 1][0] < .02 && Math.hypot(K[i][1][0] - K[i - 1][1][0], K[i][1][2] - K[i - 1][1][2]) > .5) CUTS.push(K[i][0]);   // ключи «-.001» = задуманная склейка
CUTS.sort((a, b) => a - b);
F.upOK(UP_OK); F.camCuts(CUTS); window.F_ = F; window.K_ = K; window.ACT_ = { THEO, DANA, MIA, REYES }; F.downOK(DOWN_OK);

// ---------- телефон ----------
const clockMin = t => lerpKeys(t, [[0, 0], [E.lobby, 1.5], [E.landline_ring, 2.6], [E.doorA, 4], [E.f72, 7.3], [E.f70, 9], [E.stairB, 10.5], [E.f67, 14.2], [E.choice2_end, 15], [E.door65, 18], [E.climax, 20], [E.silence, 23], [E.rescued, 24.5], [E.f60, 31], [E.street, 38]]);
const tStamp = t => { const s = Math.floor(clockMin(t) * 60); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
const wall = t => { const m = 19 * 60 + 2 + clockMin(t); return Math.floor(m / 60) + ':' + String(Math.floor(m % 60)).padStart(2, '0'); };
const batt = t => Math.round(lerpKeys(t, [[0, 31], [E.f72, 24], [E.f67, 17], [E.door65, 11], [E.climax, 7], [E.window, 4], [E.phone_dies - .2, 1]]));
function bar(g, x, y, w, t, sig = 1) { g.fillStyle = '#cfd6e4'; g.font = '600 22px "Segoe UI", Arial'; g.textAlign = 'left'; g.fillText(wall(t), x + 22, y + 34); g.textAlign = 'right'; g.fillText(sig ? '▂▄▆' : 'No service', x + w - 76, y + 34); const b = batt(t); g.fillStyle = b < 15 ? '#ff7a6a' : '#cfd6e4'; g.fillText(b + '%', x + w - 16, y + 34); }
const bubble = (g, x, y, lines, mine) => { const h = 26 + lines.length * 30; g.fillStyle = mine ? '#2f7cf6' : '#2b3242'; g.beginPath(); g.roundRect(x, y, 270, h, 20); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'left'; g.font = '22px "Segoe UI", Arial'; lines.forEach((s, i) => g.fillText(s, x + 18, y + 36 + i * 30)); return y + h + 14; };
// разрез башни: этажи 58–90, «YOU», очаг, дым, лестницы, точки
function tower(g, x, y, w, h, t, o = {}) { g.fillStyle = '#0d1424'; g.fillRect(x, y, w, h); bar(g, x, y, w, t); g.textAlign = 'center'; g.fillStyle = '#9fb8d8'; g.font = '600 22px "Segoe UI", Arial'; g.fillText('CALDER TOWER', x + w / 2, y + 80);
  const top = 90, bot = 58, fy = f => y + 110 + (top - f) / (top - bot) * (h - 170), bx = x + 60, bw = w - 120;
  g.strokeStyle = '#5d6b85'; g.lineWidth = 3; g.strokeRect(bx, fy(top), bw, fy(bot) - fy(top));
  for (let f = bot; f <= top; f++) { g.strokeStyle = f % 5 === 0 ? '#5d6b85' : 'rgba(93,107,133,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(bx, fy(f)); g.lineTo(bx + bw, fy(f)); g.stroke(); if (f % 5 === 0) { g.fillStyle = '#7f8ca6'; g.font = '16px "Segoe UI"'; g.textAlign = 'right'; g.fillText(String(f), bx - 6, fy(f) + 5); } }
  const smoke = o.smoke ?? 0; if (smoke > 0) { g.fillStyle = 'rgba(150,140,130,.45)'; g.fillRect(bx + 4, fy(60 + smoke), 26, fy(60) - fy(60 + smoke)); }
  g.fillStyle = '#ff5a3c'; g.fillRect(bx + 2, fy(o.fire || 60) - 2, bw - 4, fy(59) - fy(60) + 4); g.fillStyle = '#ffb36b'; g.font = 'bold 18px "Segoe UI"'; g.textAlign = 'left'; g.fillText('FIRE', bx + bw - 54, fy(o.fire || 60) - 6);
  g.fillStyle = '#8fc3ff'; g.fillRect(bx + 4, fy(top), 26, fy(bot) - fy(top)); g.fillStyle = '#0d1424'; g.fillRect(bx + 8, fy(top) + 4, 18, fy(bot) - fy(top) - 8); g.fillStyle = '#8fc3ff'; g.font = 'bold 16px "Segoe UI"'; g.fillText('A', bx + 10, fy(bot) + 22);
  g.fillStyle = '#7fd8c8'; g.fillRect(bx + bw - 30, fy(top), 26, fy(bot) - fy(top)); g.fillStyle = '#0d1424'; g.fillRect(bx + bw - 26, fy(top) + 4, 18, fy(bot) - fy(top) - 8); g.fillStyle = '#7fd8c8'; g.fillText('B', bx + bw - 24, fy(bot) + 22);
  if (o.smokeA) { g.fillStyle = 'rgba(160,150,140,.75)'; g.fillRect(bx + 8, fy(o.smokeA), 18, fy(bot) - fy(o.smokeA)); }
  const dot = (f, col, label) => { const yy = fy(f) - 8; g.fillStyle = col; g.beginPath(); g.arc(x + w / 2, yy, 11, 0, 7); g.fill(); g.font = 'bold 20px "Segoe UI"'; g.textAlign = 'left'; g.fillText(label, x + w / 2 + 18, yy + 7); };
  dot(o.you || 80, '#ffcf6b', 'YOU · ' + (o.you || 80)); if (o.mia) dot(65, '#f7a6c4', 'KID · 65'); }
const SCR = {
  friend: (t, n) => (g, x, y, w, h) => { g.fillStyle = '#101624'; g.fillRect(x, y, w, h); bar(g, x, y, w, t); g.textAlign = 'center'; g.fillStyle = '#e6e9f0'; g.font = 'bold 26px "Segoe UI", Arial'; g.fillText('Jordan', x + w / 2, y + 90);
    let yy = bubble(g, x + 16, y + 122, ['u coming or what'], 0); const msg = '5 min. dropping food at my dad\'s work', s = msg.slice(0, n); if (n > 0) bubble(g, x + 56, yy, [s.slice(0, 20), s.slice(20)].filter(Boolean), 1); },
  call: (t, state) => (g, x, y, w, h) => { g.fillStyle = state === 'dad' ? '#1c2233' : '#13261d'; g.fillRect(x, y, w, h); bar(g, x, y, w, t); g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = 'bold 70px "Segoe UI", Arial';
    g.fillText(state === 'dad' || state === 'dadring' || state === 'dadnone' ? 'Dad' : '911', x + w / 2, y + 230); g.font = '28px "Segoe UI", Arial'; g.fillStyle = state === 'dadnone' ? '#ff8a8a' : '#9fe0b8';
    g.fillText(state === 'dial' || state === 'dadring' ? 'Calling…' : state === 'dadnone' ? 'No answer' : 'Speaker', x + w / 2, y + 285); },
  tower: (t, o) => (g, x, y, w, h) => tower(g, x, y, w, h, t, o),
  dana: (t) => (g, x, y, w, h) => { g.fillStyle = '#101624'; g.fillRect(x, y, w, h); bar(g, x, y, w, t); g.textAlign = 'center'; g.fillStyle = '#e6e9f0'; g.font = 'bold 26px "Segoe UI", Arial'; g.fillText('Dana', x + w / 2, y + 90);
    g.fillStyle = '#2b3242'; g.beginPath(); g.roundRect(x + 16, y + 120, 270, 200, 20); g.fill(); g.fillStyle = '#3a4a6a'; g.fillRect(x + 30, y + 134, 242, 150); g.fillStyle = '#f0c7a8'; g.beginPath(); g.ellipse(x + 150, y + 240, 60, 26, -.3, 0, 7); g.fill();
    g.fillStyle = '#b3262e'; g.fillRect(x + 196, y + 226, 34, 18); g.fillStyle = '#fff'; g.font = '22px "Segoe UI"'; g.textAlign = 'left'; g.fillText('still on 80. no smoke.', x + 30, y + 310); bubble(g, x + 16, y + 336, ['bored'], 0); },
  torch: (t) => (g, x, y, w, h) => { g.fillStyle = '#0c0f16'; g.fillRect(x, y, w, h); bar(g, x, y, w, t); g.textAlign = 'center'; g.fillStyle = '#ffe9b0'; g.font = 'bold 30px "Segoe UI", Arial'; g.fillText('🔦 Flashlight', x + w / 2, y + 300); },
  dead: () => (g, x, y, w, h) => { g.fillStyle = '#050608'; g.fillRect(x, y, w, h); },
};
function phoneAt(t) {
  const P = F.phone, sc = (key, fn, pose = 'up') => { P.screen(key + batt(t) + wall(t), fn, {}); P.pose(pose); };
  if (t < E.text_friend) return P.pose('hidden');
  if (t < E.to_desk + .6) { const n = Math.floor(Math.max(0, t - E.text_friend - .3) * 18); return sc('fr' + Math.min(40, n), SCR.friend(t, n), t < E.to_desk ? 'up' : 'down'); }
  if (t < E.dial) return P.pose('hidden');
  if (t < E.to_plan) return sc('c' + (t < ls(11) ? 'd' : 'o'), SCR.call(t, t < ls(11) ? 'dial' : 'on'), t < le(15) ? 'up' : 'down');
  if (t < E.photo_plan) return P.pose('hidden');
  if (t < E.to_landline) return sc('tw0', SCR.tower(t, { you: 80 }));
  if (t < E.mia_dot) return P.pose('hidden');
  if (t < ls(24)) return sc('tw1', SCR.tower(t, { you: 80, mia: 1 }));
  if (t < E.doorA) return P.pose('hidden');
  if (t >= E.reyes_up + 1.6 && t < E.f70) return sc('tw2', SCR.tower(t, { you: 72, mia: 1, smokeA: 66 }), 'up');
  if (t >= E.dana_text && t < E.dana_text_end + .4) return sc('dn', SCR.dana(t));
  if (t >= E.call_dad && t < le(86) + .4) return sc('cd' + (t < ls(80) ? 'r' : 'o'), SCR.call(t, t < ls(80) ? 'dadring' : 'dad'), t < ls(82) ? 'up' : 'down');
  if (t >= E.dial911 && t < le(97) + .3) return sc('c9', SCR.call(t, 'on'), 'up');
  if (t >= E.window - .2 && t < E.call_theo) return sc('tr', SCR.torch(t), 'torch');
  if (t >= E.call_theo && t < E.phone_dies) return sc('cn' + (t < E.no_answer + 2 ? 'r' : 'n'), SCR.call(t, t < E.no_answer + 2 ? 'dadring' : 'dadnone'), 'up');
  if (t >= E.phone_dies && t < E.phone_dies + 1.6) return sc('dd', SCR.dead(), 'down');
  return P.pose('hidden');
}

// ---------- декорация по времени ----------
const zone = t => (t < E.doorA ? 80 : t < E.f70 ? 'sA' : t < E.stairB ? 70 : t < E.door65 ? 'sB' : t < E.f60 ? 65 : t < E.street ? 's60' : 'st');
const blindT = t => t >= E.tie && t < E.door65;
function setAt(t) {
  const z = zone(t);
  if (typeof z === 'number') S.setFloor(z, { elevators: z === 80 && t >= E.title_end ? 'OUT OF SERVICE' : null });
  S.setStairTop(z === 'sA' ? (t < E.descend ? 80 : t < E.f72 ? 77 : 72) : z === 'sB' ? (t < E.choice2_end + .6 ? 70 : 67) : z === 's60' ? (t < E.see60 ? 66 : 61) : 80);
  S.setPower(z === 70 ? 0 : z === 80 ? (t >= E.pa ? .82 : 1) : z === 65 ? lerpKeys(t, [[E.door65, 1], [E.climax, .8], [E.silence, .45]]) : 1);
  S.setPlume(z === 80 && t >= E.thump ? sp(t, E.thump + .5, E.look_down) : z === 65 && t >= E.climax ? .7 : 0);
  const src65 = [[-13, 2.9, -2], [-7, 2.9, -2], [1, 2.9, -2], [-1.85, 1.4, .9, 1, .5], [3.85, 1.4, 3.3, 1, -.5]];
  if (z === 70) S.setSmoke(.3, 2.45);
  else if (z === 65) { const kk = lerpKeys(t, [[E.door65, 0], [E.vent_wisp, .03], [E.climax, .45], [E.silence, .85]]), yy = lerpKeys(t, [[E.vent_wisp, 2.75], [E.climax, 2.2], [E.silence, 1.75]]);
    S.setSmoke(kk, yy, t >= E.silence - 1 ? [[12.15, 2.08, -8.3, .2, 0], [12.15, 2.08, -7.7, .2, 0], ...src65] : src65); }
  else S.setSmoke(0);
  const inB = z === 'sB', blind = blindT(t), afterStrike = t >= E.door_slam;
  S.setStairSmoke(z === 'sA' ? (t >= E.f72 ? .2 : t >= E.look_down_well ? .12 : 0) : inB ? (blind ? 0 : afterStrike ? sp(t, E.door_slam, E.choice2) : 0) : z === 's60' ? .25 : 0,
    z === 'sA' ? (t < E.descend ? -14 : -2.5) : blind ? lerpKeys(t, [[E.tie, -2], [E.deep_smoke, 1.5]]) : Lk(3) - 4 + 3.4 * sp(t, E.door_slam, E.choice2));
  S.setWellGlow(z === 'sA' && t < E.descend ? .8 : inB && t >= E.glass && !blind ? .6 + .4 * Math.sin(t * 7) * .2 : inB && blind ? .3 : 0);
  S.setStairLight(blind ? .7 : z === 's60' ? .8 : 1); S.setBurnt(z === 's60' && t >= E.see60 ? 1 : null); S.setStairWater(z === 's60' ? 1 : 0, 1);
  S.doors.stair.forEach((d, i) => { d.piv.visible = !(z === 's60' && t >= E.see60 && i === 1); d.set(0); });
  if (z === 'sA' && t < E.lock_click) S.doors.stair[0].set(.9 * (1 - sp(t, E.lock_click - .5, E.lock_click)));
  if (inB && t < E.down_fast) S.doors.stair[0].set(.9 * (1 - sp(t, E.doorB_pull, E.doorB_pull + 1.2)));
  if (inB && t >= E.go_down) S.doors.stair[2].set(sp(t, E.door65 - .8, E.door65 - .1));
  tie.visible = z === 's60' && t < E.see60; tie.position.set(SX + 2.3, Lk(0) + .02, .9);
  if (inB && blind) S.setFog('#6a625a', lerpKeys(t, [[E.tie, .08], [E.deep_smoke, .32], [E.find_theo, .26], [E.go_down, .3], [E.door65 - .4, .18]]));   // мягкий серо-бурый дым, без чёрных плоскостей
  else if (inB) S.setFog('#22201f', .02 + .1 * sp(t, E.door_slam, E.choice2)); else if (z === 'sA') S.setFog('#1a1a1c', t >= E.f72 ? .05 : .02);
  else if (z === 's60') S.setFog('#151312', .05); else if (z === 'st') S.setFog('#0a0e1a', .012); else if (z === 70) S.setFog('#0e0f14', .035);
  else if (z === 65) S.setFog('#2a2826', lerpKeys(t, [[E.door65, .012], [E.climax, .03], [E.silence, .05]])); else S.setFog('#0c1020', .012);
  S.doors.A.set(z === 80 ? .3 * sp(t, E.to_doorA + 1.0, E.doorA) : z === 70 ? .85 * (1 - sp(t, E.theo_doors, E.theo_doors + 1.3)) : 0);
  S.doors.B.set(z === 65 ? .8 * (1 - sp(t, E.door65 + .3, E.door65 + 1.4)) : 0);
  S.setArchiveBlocked(false); S.doors.archive.set(z === 65 ? .92 * sp(t, E.open_break, E.open_break + .9) : 0);
  S.doors.room.set(z === 65 && t >= E.climax ? (t < E.door_close + .2 ? .92 : t < E.rescued - .4 ? .92 * (1 - sp(t, E.door_close + .2, E.door_close + .9)) : .92 * sp(t, E.rescued - .4, E.rescued + .5)) : 0, -1);
  S.setSeal(z === 65 && t < E.rescued - .4 ? sp(t, E.under_door + 3.0, E.under_door + 4.4) : 0, z === 65 && t < E.rescued - .4 ? sp(t, E.mia_tape + .4, E.mia_tape + 2.8) : 0, false);
  S.coolerBottle.scale.y = 1 - .35 * sp(t, E.cooler + 2.0, E.cooler + 3.0);
  S.coolerStream.visible = t > E.cooler + 2.0 && t < E.cooler + 3.0; S.cloth.visible = t > E.cooler + 1.4 && t < E.cooler + 3.4; { const k = sp(t, E.cooler + 1.4, E.cooler + 2.0); S.cloth.position.set(16.8 + .26 * k, .62 + .12 * k, -6.62 + .12 * k); }
  S.mug.position.y = .765 + (t >= E.thump && t < E.thump + 1.4 ? .004 * Math.sin((t - E.thump) * 40) * (1 - (t - E.thump) / 1.4) : 0);
  S.handset.visible = !(t >= E.pickup && t < E.theo_stare + 2);
  const ringing = t >= E.landline_ring && t < E.pickup; S.landline.position.y = .765 + (ringing ? .003 * Math.sin(t * 60) : 0);
  answer.material.opacity = t >= E.answer_light && t < le(99) + 1.5 ? ((Math.floor((t - E.answer_light) / .4) % 2) === 0 ? 1 : .15) : 0;
}
function eyesAt(t) {
  const z = zone(t), blind = blindT(t);
  const sm = blind ? lerpKeys(t, [[E.tie, .2], [E.taps, .4], [E.deep_smoke, .6], [E.find_theo, .5], [E.go_down, .55], [E.door65 - .3, .35]]) : z === 'sB' && t >= E.smoke_rises ? .12 * sp(t, E.smoke_rises, E.choice2) : 0;
  F.eyes({ smoke: sm, scarf: blind ? sp(t, E.tie + .6, E.tie + 1.4) * (1 - .45 * sp(t, E.tie + 2.6, E.tie + 3.6)) * (1 + .06 * Math.sin(t * 5.2)) * (1 - sp(t, E.door65 - .8, E.door65 - .1)) : 0,   /* повязка остаётся у лица до 65-го (приёмка 5:52), узкой полосой */ scarfColor: '#8c2f39', woozy: blind ? .35 * sp(t, E.deep_smoke, E.taps_stop) * (1 - sp(t, E.find_theo, E.find_theo + 2)) : 0,
    blink: t >= E.silence && t < E.knock ? .1 + .08 * Math.sin((t - E.silence) * 1.2) : 0, frost: 0, breath: z === 'st' ? .6 : 0, cold: z === 'st' ? .4 : 0, exert: z === 'sA' || (z === 'sB' && t > E.choice2) ? .8 : 0 });
  F.torch(z === 70 ? 6 : z === 65 && t >= E.window - .2 && t < E.call_theo ? 5 : 0);
  for (const A of ALL) A.glow(z === 70 ? .22 : blind ? .2 : z === 'sA' || z === 'sB' || z === 's60' ? .42 : z === 'st' ? .4 : z === 65 ? .5 : .62);
}
// ---------- HUD ----------
const PLATES = [[E.walk_in, 80], [E.title_end, 80], [E.doorA, 80], [E.descend + 1, 77], [E.f72, 72], [E.f70, 70], [E.stairB, 70], [E.f67, 67], [E.choice2_end + .6, 67], [E.find_theo, 66], [E.door65 + 1.2, 65], [E.climax + .3, 65], [E.f60, 65], [E.see60, 60]];
const RULES = [[E.rule1, "THEO'S RULE 1", 'Never the elevator.'], [E.rule2, 'RULE 2', 'A closed door buys time.'], [E.rule3, 'RULE 3', 'Stair doors lock. Re-entry every fifth floor.'], [E.rule4, 'RULE 4', 'Stair B is pressurized — while every door stays shut.'],
  [E.rule5, 'ONE · RULE 5', 'One room. A door and a window.'], [ls(88), 'TWO · RULE 6', 'Wet cloth. Every gap.'], [ls(91), 'THREE · RULE 7', 'Tell them exactly where you are.'], [ls(98), 'FOUR · RULE 8', 'Light in the window.']];
function hudAt(t) {
  const o = {};
  for (const [a, f] of PLATES) if (t >= a && t < a + 4.4) o.plate = { text: `FLOOR ${f} · ${tStamp(t)}`, k: Math.min(1, (t - a) / .3, (a + 4.4 - t) / .4) };
  if (t >= E.thump && t < E.street) o.corner = 'FIRE: ' + (t >= E.heat ? 61 : 60);
  if (t >= E.heat && t < E.heat + 4) o.shelterColor = '#ff8a6a';
  for (const [a, head, text] of RULES) if (t >= a && t < a + 4.2) o.rule = { head, text, k: Math.min(1, (t - a) / .45, (a + 4.2 - t) / .45) };
  if (t >= E.title && t < E.title_end) o.title = { text: '80TH FLOOR', sub: 'THE FIRE IS ON 60', k: Math.min(1, (t - E.title) / .3, (E.title_end - t) / .4) };
  const ch = (a, b, A, Bt, pick) => { if (t >= a && t < b) o.choice = { a: A, b: Bt, k: (t - a) / (b - a), pick: t > b - .9 ? pick : null }; };
  ch(E.choice1, E.choice1_end, 'A — Stay. 911 said stay.', 'B — Go. Fifteen floors down. Get the kid.', 'b');
  ch(E.choice2, E.choice2_end, 'A — Down. Two flights through the smoke.', 'B — Up. Back to seventy. Clean air.', 'a');
  ch(E.choice3, E.choice3_end, 'A — Stay with him. Both or nobody.', 'B — Go. The kid is alone.', 'b');
  if (t >= E.end_q) { o.endQ = { q: 'WOULD YOU HAVE STAYED ON 80?', foot: 'Comment STAY or GO', next: 'NEXT: Seat 23A. Both engines just died.' }; o.noSubs = true; delete o.corner; }
  if (t >= E.phone_dies + 1.6 && t < E.silence + 6) o.black = .35;
  // переход на 67-й: затемнение, титр «позже», выход из чёрного
  if (t >= E.f67 - 2.6 && t < E.f67 + .7) { const kin = Math.min(1, (t - (E.f67 - 2.6)) / .6), kout = Math.min(1, (E.f67 + .7 - t) / .7); o.black = Math.max(o.black || 0, Math.min(kin, kout));
    if (t >= E.f67 - 2.0 && t < E.f67 - .3) o.title = { text: 'TWO MINUTES LATER', sub: 'STAIR B · FLOOR 67', k: Math.min(1, (t - E.f67 + 2.0) / .3, (E.f67 - .3 - t) / .3) }; }
  F.hud(t, o);
}
// ---------- руки героя-зрителя ----------
function handsAt(t) {
  const h = {};
  if (R(t, E.card_pocket + .6, E.card_pocket + 2.0)) h.L = { pose: 'open', at: [.42, .98] };
  else if (R(t, E.coffee, E.coffee + 1.4)) h.L = { pose: 'relax', at: [.36, 1.0] };
  else if (R(t, E.lean, E.look_down_well + 2.8)) { h.L = { pose: 'grip', at: [.3, .96] }; h.R = { pose: 'grip', at: [.7, .96] }; }
  else if (R(t, E.catch, E.catch + 1.6)) h.L = { pose: 'grip', at: [.45, .82] };
  else if (R(t, E.descend, E.silence_steps)) { h.L = { pose: 'grip', at: [.18, .96] }; if (t > E.descend + .6 && t < E.silence_steps - .5) h.R = { pose: 'edge', rot: -1.45, s: 1.35, at: [.66 + .006 * Math.sin(t * 3), 1.0 + .01 * Math.sin(t * 7.3)] }; }   /* Сэм прикрывает рот ладонью и покашливает */   // левая на перилах; рот Сэм прикрывает вне кадра — видно по Тео
  else if (R(t, E.down_fast, E.theo_turns)) h.L = { pose: 'grip', at: [.18, .96] };
  else if (R(t, E.sam_eats + .7, E.sam_eats + 1.9)) h.R = { pose: 'pinch', at: [.72 - .18 * sp(t, E.sam_eats + 1.4, E.sam_eats + 1.9), 1.15 - .3 * sp(t, E.sam_eats + .7, E.sam_eats + 1.1) + .3 * sp(t, E.sam_eats + 1.4, E.sam_eats + 1.9)]   /* снизу к контейнеру, взял, ко рту */ };   // рука тянется в контейнер и несёт пельмень ко рту
  else if (R(t, E.try67, le(59) + 1.4)) h.L = { pose: 'grip', at: [.47, .84], tremble: .6 };
  else if (R(t, E.tie, E.tie + 1.4)) h.L = { pose: 'grip', at: [.52, .86] };
  else if (blindT(t) && R(t, E.taps, E.find_theo)) h.L = { pose: 'grip', at: [.16, .95], tremble: .4 };
  else if (R(t, E.find_theo, E.find_theo + 1.6)) h.L = { pose: 'grip', at: [.4, .86] };
  else if (R(t, E.card_give, ls(70) + 1)) h.L = { pose: 'cup', at: [.46, .86] };
  else if (R(t, E.door65, E.kneel + 2.0)) { h.L = { pose: 'open', at: [.36, .98] }; h.R = { pose: 'open', at: [.64, .98] }; }
  else if (R(t, E.hand_door, E.open_break + .8)) h.L = { pose: 'palm', at: [.48, .86] };
  else if (R(t, E.look_card, E.climax + .3)) h.L = { pose: 'pinch', at: [.5, .8] };
  else if (R(t, E.cooler + 1.4, E.cooler + 3.4)) { h.L = { pose: 'grip', at: [.43, .76] }; if (t > E.cooler + 1.9 && t < E.cooler + 3.1) h.R = { pose: 'pinch', at: [.6, .4] }; }   /* левая держит ткань под краном, правая жмёт кран */
  else if (R(t, E.under_door + 2.8, E.mia_tape)) { h.L = { pose: 'open', at: [.4 + .03 * Math.sin(t * 6), .9] }; h.R = { pose: 'grip', at: [.6, .92] }; }
  else if (R(t, E.headphone, E.song + 1)) h.L = { pose: 'relax', at: [.32, .98] };
  else if (R(t, E.eat, E.eat + 1.4)) h.L = { pose: 'pinch', at: [.46, .86] };
  else if (R(t, E.pocket, E.pocket + 1.4)) h.L = { pose: 'pinch', at: [.4, .9] };
  F.hands(h);
}
const CLEAN = location.search.includes('clean');
function frame(f) {
  const t = Math.min(DUR - 1e-3, f / FPS);
  phoneAt(t); eyesAt(t); setAt(t); S.update(t);
  const c = F.camAt(t); cam.position.set(c.x, c.y, c.z);
  for (const A of ALL) A.update(t, cam);
  handsAt(t);
  if (CLEAN) { F.phone.pose('hidden'); F.hands({}); F.hud(t, { noSubs: true }); } else hudAt(t);
  F.render(t);
}
window.FPS = FPS; window.FRAMES = Math.round(DUR * FPS); window.CUES = CUTS; window.draw = frame;
// взгляд на говорящего там, где камера смотрела мимо (QA п. 10); сознательные исключения: l009 окно, l037 «не смотри вниз», l058 огонь по фасаду, l099 свет в окне
const FACE = [10, 16, 19, 29, 30, 35, 39, 41, 44, 45, 54, 56, 57, 59, 60, 109].map(n => { const l = LN['l' + String(n).padStart(3, '0')]; return [l.t - .3, l.t + l.dur, ({ THEO: THEO, DANA: DANA, REYES: REYES })[l.who]]; }).concat([[E.reyes_up + .2, E.reyes_up + 2.8, REYES]]);   // проводить взглядом Рейеса вверх по маршу
// разговор (правило 2026-12-04): кто говорит рядом — на того и смотрим; Сэм говорит — смотрит на ближайшего собеседника (до 4.5 м, перед собой). Исключения — задуманные взгляды мимо.
const TALK_SKIP = ['l009', 'l032', 'l037', 'l058', 'l099', 'l201', 'l202'], TALK = Object.entries(LN).filter(([id]) => !TALK_SKIP.includes(id)).map(([id, l]) => [l.t - .3, l.t + l.dur, l.who]);
const headOf = (A, t) => { const p = A.pos(t); return p.hidden ? null : [p.x, (p.y || 0) + (p.sitting || p.sit ? .9 : 1.4), p.z]; };
F.lookHook((t, P) => { for (const [a, b, A] of FACE) if (t > a - .6 && t < b + .6) { const h = headOf(A, t); if (!h) return null; return [...h, sp(t, a - .6, a) * (1 - sp(t, b, b + .6))]; }
  if (blindT(t) || (t > E.lean - .5 && t < E.descend)) return null;
  for (const [a, b, who] of TALK) if (t > a - .6 && t < b + .6) { const w = sp(t, a - .6, a) * (1 - sp(t, b, b + .6)) * .85; let best = null, bd = who === 'SAM' ? 4.5 : 7;
    const cand = who === 'SAM' ? ACTS : SPK[who] ? [SPK[who](t)] : []; for (const A of cand) { const h = headOf(A, t); if (!h) continue; const d = Math.hypot(h[0] - P.x, h[2] - P.z); if (d < bd && d > 1.3) { bd = d; best = h; } }
    return best ? [...best, w] : null; }
  return null; });
const SPK = { THEO: t => (t >= E.street ? THEOV : THEO), DANA: () => DANA, MIA: () => MIA, ROSA: () => ROSA, REYES: () => REYES };
F.speakerPos((who, t) => { if (!SPK[who] || (blindT(t) && who === 'THEO')) return null; const A = SPK[who](t), p = A.pos(t); if (p.hidden) return null; const top = (who === 'MIA' ? 1.18 : 1.8) * (p.sitting || p.sit ? (p.floor ? .45 : .7) : 1), h = [p.x, (p.y || 0) + top, p.z]; return Math.hypot(h[0] - F.camAt(t).x, h[2] - F.camAt(t).z) < 12 ? h : null; });   // плашка имени над головой говорящего
window.QA = () => { for (const f of [30, 900, 3000]) frame(f); return runQA({ dur: DUR, cuts: CUTS, camRun: [[E.choice1_end, E.doorA], [E.descend, E.f72], [E.f70_cross, E.stairB], [E.search, E.find_dad], [E.taps, E.find_theo], [E.go_down, E.door65], [E.to_break, E.hand_door]], obstacles: S.obstacles, camAt: F.camAt, actors: [THEO, THEOV, DANA, MIA, ROSA, REYES, X1, X2], looseDown: DOWN_OK, upOK: UP_OK, appearOK: [['REYES', E.knock - 1.6, E.knock - 1.2]] /* за закрытой дверью переговорки, стену QA не видит */, speakers: Object.entries(LN).filter(([id, l]) => SPK[l.who] && !['l009', 'l032', 'l037', 'l058', 'l099'].includes(id)).map(([, l]) => l).map(l => ({ t0: l.t, t1: l.t + l.dur, who: l.who, actor: SPK[l.who](l.t) })), texts: [...FIT_LOG, ...S.fitLog.map(q => ({ ok: q.ok, text: q.t, where: 'декорация', w: q.w, max: q.max }))] }); };
if (!location.search.includes('render')) frame(Number(new URLSearchParams(location.search).get('f') || 600));
