// E003 «2,300 Feet Down» — постановка по шот-листу v2 (shotlist_ru.html). Часть 1: хук … выбор 1.
// Время — из timeline.json (E — события, LN — реплики). Камера = глаза Кэла. Кадр — чистая функция времени.
import * as THREE from 'three';
import { hank as hankPreset, dev as devPreset, rory as roryPreset } from 'engine';
import { buildMine, textPlane } from './set_mine.js';
import { PovActor } from '../kit/actor.js';
import { createPov } from '../kit/pov.js';
import { runQA } from '../kit/qa.js';
import { makeArms } from '../kit/arms.js';
import { makeWriting } from '../kit/writer.js';
import TL from './timeline.json';

const E = TL.ev, LN = TL.lines, DUR = TL.dur, FPS = 30, EYE = 1.62;
const L3 = n => LN['l' + String(n).padStart(3, '0')], ls = n => L3(n).t, le = n => L3(n).t + L3(n).dur;
const WHO = { YOU: ['CAL (YOU)', '#ffcf6b'], HANK: ['HANK', '#9fc3e8'], DEV: ['DEV', '#f2a65a'], TOPSIDE: ['TOPSIDE', '#9fe0b8'], RESCUE: ['RESCUE', '#c9e08a'] };
const CUTS = [E.title, E.cage, E.black, E.ring];
const F = createPov({ dur: DUR, fps: FPS, cuts: CUTS, lines: LN, who: WHO, sleeve: '#36434e', skin: '#b98566', realHands: true, handLightK: .45, grade: 1, exposure: window.EXPO || 1.3 }), { scene, cam } = F, ease = F.ease;
cam.far = 200; cam.updateProjectionMatrix();
const S = buildMine(scene, F.renderer), Pp = S.points;
const sp = (t, a, b) => ease((t - a) / Math.max(1e-3, b - a));
const R = (t, a, b) => t >= a && t < b;
const lerpKeys = (t, pts) => { let i = 0; while (i < pts.length - 2 && pts[i + 1][0] <= t) i++; const [t0, v0] = pts[i], [t1, v1] = pts[i + 1] || pts[i]; return v0 + (v1 - v0) * ease((t - t0) / Math.max(1e-3, t1 - t0)); };
const zone = t => (t < E.title ? 'hook' : t < E.fall ? 'shift' : t < E.go ? 'after' : t < E.lamp_dies ? 'rope' : t < E.chem2_snap ? 'dark' : t < E.later3 ? 'green' : t < E.up ? 'chamber' : t < E.months ? 'station' : 'rhyme');
// ---------- часть 2: маршрут по выработкам (D2: P1 → развилка P2 под 45°, D3: вниз к камере 7) ----------
const s2 = (s, off = -1.6) => [.707 * s + .707 * off, -34 - .707 * s + .707 * off];   // точка выработки D2 на расстоянии s, off < 0 — к тросу (влево)
const HOOK_XZ = [7.8, -43.2];

// химсвет в руке (хук)
const chem = new THREE.PointLight(0x3dff6a, 0, 6, 1.6); scene.add(chem);

// ---------- герои ----------
const HK = new PovActor(scene, hankPreset(), { name: 'HANK', seed: 3 }), DV = new PovActor(scene, devPreset(), { name: 'DEV', seed: 5 }),
  KID = new PovActor(scene, roryPreset({ hat: 'P_miner', top: '#3b6f8f', pants: '#2f3942', extra: { helmetCol: '#e8e2d0', lw: 5, toonLw: 4 } }), { name: 'KID', seed: 9 }), ALL = [HK, DV, KID];   // новичок в финале
for (const A of ALL) { A.mesh.material.color.set('#6e6a66'); A.capLamp({ k: 1 }); }
const wordsOf = who => Object.values(LN).filter(l => l.who === who).flatMap(l => l.words.length ? l.words.map(w => ({ start: l.t + w[1], end: l.t + w[2] })) : [{ start: l.t, end: l.t + l.dur }]);
HK.say(wordsOf('HANK')); DV.say(wordsOf('DEV'));
const HID = (a, b) => ({ t0: a, t1: b, hidden: true });
const BOARD = [2.1, 26], CONE = [-1.9, 14], PIPE = [1.75, 13.6], CHALK = [2.1, 3], PHONE = [-2.05, 6.3], SLAB = [.6, 2.2];
HK.track([
  HID(0, E.cage),
  { t0: E.cage, t1: E.cage_open + 1.8, stand: [1.25, 26.4], look: BOARD, cut: true },
  { t0: E.cage_open + 1.8, t1: E.walk2 + .6, walk: [[1.25, 26.4], [.4, 24.5], [-.6, 19], [-1.25, 14.6]] },
  { t0: E.walk2 + .6, t1: ls(6) + 2.2, stand: [-1.25, 14.6], look: CONE },
  { t0: ls(6) + 2.2, t1: E.pipe + .3, stand: [-1.25, 14.6], look: 'camera' },
  { t0: E.pipe + .3, t1: le(7) - 1.0, stand: [-1.25, 14.6], look: PIPE },
  { t0: le(7) - 1.0, t1: E.chalk - 2.2, walk: [[-1.25, 14.6], [-.9, 9], [-.6, 4.6]] },
  { t0: E.chalk - 2.2, t1: E.dust, stand: [-.6, 4.6], look: CHALK },
  { t0: E.dust, t1: E.crack + .3, stand: [-.6, 4.6], look: 'camera' },
  { t0: E.crack + .3, t1: E.fall, stand: [-.6, 4.6], look: 'camera', close: true },
  HID(E.fall, E.ring),
  { t0: E.ring, t1: E.see_dev, stand: [-.1, 2.6], look: 'camera', cut: true, close: true },
  { t0: E.see_dev, t1: E.see_dev + 1.0, walk: [[-.1, 2.6], [-.9, 2.9]] },
  { t0: E.see_dev + 1.0, t1: le(17) + .2, stand: [-.9, 2.9], look: [.6, 3.1] },
  { t0: le(17) + .2, t1: E.phone, walk: [[-.9, 2.9], [-1.6, 6.4]], close: true },
  { t0: E.phone, t1: le(18) + .3, stand: [-1.6, 6.4], look: PHONE, close: true },
  { t0: le(18) + .3, t1: E.count - .6, stand: [-1.6, 6.4], look: [-.4, 4.4], close: true },
  { t0: E.count - .6, t1: E.count + 1.0, walk: [[-1.6, 6.4], [-.75, 3.9]], close: true },
  { t0: E.count + 1.0, t1: E.last_look, stand: [-.75, 3.9], look: 'camera', close: true },
  { t0: E.last_look, t1: E.last_look + 1.4, walk: [[-.75, 3.9], [-1.6, 4.5]], close: true },   // отступает: даёт пройти
  { t0: E.last_look + 1.4, t1: E.fall2, stand: [-1.6, 4.5], look: [-1.2, -10], talk: false },   // смотрит вам вслед   // смотрит вам вслед
  HID(E.fall2, E.up),
  { t0: E.up, t1: E.tag + .2, stand: [1.45, 26.3], look: BOARD, cut: true },
  { t0: E.tag + .2, t1: E.up_turn, stand: [1.45, 26.3], look: BOARD },
  { t0: E.up_turn, t1: E.up_turn + 1.6, walk: [[1.45, 26.3], [.55, 28.4]], close: true },
  { t0: E.up_turn + 1.6, t1: E.hug, stand: [.55, 28.4], look: 'camera', close: true },
  { t0: E.hug, t1: E.hug + .8, walk: [[.55, 28.4], [.3, 28.75]], close: true },
  { t0: E.hug + .8, t1: E.months, stand: [.3, 28.75], look: 'camera', close: true },
  HID(E.months, DUR),
]);
DV.track([
  HID(0, E.cage),
  { t0: E.cage, t1: E.cage_open + .4, stand: [-.75, 27.4], look: 'camera', cut: true },
  { t0: E.cage_open + .4, t1: E.walk2 - 2.5, walk: [[-.75, 27.4], [.9, 24], [1.0, 19], [1.15, 16.4]] },
  { t0: E.walk2 - 2.5, t1: ls(7) + .5, stand: [1.15, 16.4], look: [-1.25, 14.6] },
  { t0: ls(7) + .5, t1: E.chalk, walk: [[1.15, 16.4], [1.0, 9], [1.45, 3.4]] },
  { t0: E.chalk, t1: le(8) + .4, stand: [1.45, 3.4], look: CHALK },
  { t0: le(8) + .4, t1: E.fall, stand: [1.45, 3.4], look: [-.6, 4.6] },
  HID(E.fall, E.ring),
  { t0: E.ring, t1: E.fall2, sit: [.75, 3.0], seatY: .05, look: SLAB, cut: true },
  HID(E.fall2, E.up),
  { t0: E.up, t1: E.months, sit: [-1.25, 27.06], seatY: .45, look: 'camera', cut: true },   // на носилках
  HID(E.months, DUR),
]);
KID.track([
  HID(0, E.months),
  { t0: E.months, t1: E.kid, stand: [.7, 30.75], look: [0, 1.4, 27], cut: true },
  { t0: E.kid, t1: E.walk_kid, stand: [.7, 30.75], look: 'camera' },   // новичок оборачивается: страшно
  { t0: E.walk_kid, t1: E.cone_touch, walk: [[-.2, 20.1], [-.25, 16.05]], cut: true },
  { t0: E.cone_touch, t1: E.final_black, stand: [-.25, 16.05], look: 'camera' },
  HID(E.final_black, DUR),
]);
KID.emote([[0, { eyes: 'wideS', mouth: 'flat', brows: [.6, -.3], breath: .7, sweat: .5 }], [ls(43) + .8, { eyes: 'lid', mouth: 'smile', brows: [.3, 0], breath: .4 }]]);

// ---------- игра героев: эмоции и действия (ресёрч поз raw/research/2026-12-05-rig-poses-catalog.md) ----------
HK.emote([
  [0, { eyes: 'lid', mouth: 'smile', brows: [.1, 0] }],                                   // последняя смена: спокойная гордость
  [ls(3), { eyes: 'lid', mouth: 'smile', brows: [.3, .1], tilt: -.06, shrug: .8 }],
  [le(3) + .2, { eyes: 'lid', mouth: 'smile', brows: [.2, .1] }],                    // «You weren't supposed to see it» — смущён
  [ls(6), { eyes: 'flat', mouth: 'flat', brows: [.2, 0], lean: .04 }],                     // учит: серьёзен
  [le(7), { eyes: 'lid', mouth: 'smile', brows: [.1, 0] }],
  [E.dust, { eyes: 'wideS', mouth: 'flat', brows: [.6, -.2], headDy: -8, breath: .6, hunch: .5, crouch: .12 }],   // слушает крышу, вжал голову   // слушает крышу
  [ls(13), { eyes: 'wide', mouth: 'shout', brows: [.8, -.4], lean: -.1, breath: 1, crouch: .35, hunch: .6 }],      // «Back! Now!»
  [E.ring, { eyes: 'wideS', mouth: 'O', brows: [.7, -.3], sweat: 1, breath: 1, crouch: .55, hunch: .5 }],   // склонился над вами           // после удара: шок
  [E.see_dev + .8, { eyes: 'wide', mouth: 'frown', brows: [.6, -.5], sweat: 1, breath: .8, crouch: .85, hunch: .4 }],   // присел к Дев   // видит Дев
  [ls(16), { eyes: 'flat', mouth: 'frown', brows: [.2, -.6], lean: .08, breath: .6, crouch: .85 }],
  [le(17) + .1, { eyes: 'flat', mouth: 'frown', brows: [.3, -.5], breath: .6 }],   // встаёт и идёт к телефону     // «Don't touch that rock» — жёстко
  [E.look_up, { eyes: 'lid', mouth: 'flat', brows: [.5, -.2], breath: .5 }],
  [E.give, { eyes: 'lid', mouth: 'flat', brows: [.5, -.4], tilt: .08, breath: .4, hunch: .3 }],      // отдаёт воздух: нежность и тяжесть
  [ls(22), { eyes: 'lid', mouth: 'smile', brows: [.4, -.3], tilt: .06 }],                  // «So walk fast» — подбадривает
  [E.choice1, { eyes: 'flat', mouth: 'flat', brows: [.4, -.3], breath: .5 }],
  [E.mask, { eyes: 'lid', mouth: 'flat', brows: [.5, -.3], tilt: .05, crouch: .1 }],        // надевает вам маску — сосредоточен, по-отцовски
  [ls(28), { eyes: 'lid', mouth: 'smile', brows: [.4, -.2], tilt: .06 }],
  [ls(30), { eyes: 'lid', mouth: 'smile', brows: [.3, 0], tilt: -.05, shrug: .4 }],         // «Four means bring beer» — улыбка сквозь страх
  [E.last_look, { eyes: 'lid', mouth: 'flat', brows: [.6, -.4], breath: .5 }],
  [E.up_see, { eyes: 'lid', mouth: 'flat', brows: [.5, -.2], sweat: .6, hunch: .3 }],          // наверху: усталый, грязный
  [ls(39), { eyes: 'lid', mouth: 'smile', brows: [.4, -.1], tears: .6, tilt: .05 }],             // «and one day» — слёзы, улыбка
  [ls(42), { eyes: 'lid', mouth: 'smile', brows: [.3, 0], tears: .4 }],
  [E.hug, { eyes: 'lid', mouth: 'smile', brows: [.2, .1], tears: .7 }],
]);
DV.emote([
  [0, { eyes: 'wide', mouth: 'smile', brows: [.3, .1] }],
  [ls(4), { eyes: 'lid', mouth: 'laugh', brows: [.3, .2], tilt: .08, hipDx: 18 }],                   // подкалывает Кэла
  [le(4) + .4, { eyes: 'wide', mouth: 'smile', brows: [.2, 0] }],
  [ls(12), { eyes: 'lid', mouth: 'laugh', brows: [.4, .2], tilt: -.08 }],                  // «happy retirement» — шутка перед ударом
  [E.crack, { eyes: 'wide', mouth: 'O', brows: [.9, -.2], lean: -.08, breath: 1 }],
  [E.ring, { eyes: 'lid', mouth: 'frown', brows: [.6, -.6], sweat: 1, flush: .4, breath: 1, lean: .1 }],   // зажат: боль
  [ls(15), { eyes: 'lid', mouth: 'smile', brows: [.6, -.5], sweat: 1, flush: .4, breath: .9 }],             // «I'm fine» — слабая улыбка через боль, без оскала
  [le(15) + .3, { eyes: 'lid', mouth: 'frown', brows: [.6, -.6], sweat: 1, flush: .4, breath: .9, lean: .12 }],
  [E.give, { eyes: 'wideS', mouth: 'flat', brows: [.7, -.4], sweat: 1, breath: .8 }],                       // смотрит, как отдают воздух
  [ls(29), { eyes: 'lid', mouth: 'smile', brows: [.5, -.3], sweat: 1, breath: .8 }],                          // «And four?» — держится
  [E.last_look, { eyes: 'lid', mouth: 'flat', brows: [.7, -.5], sweat: 1, breath: .8 }],
  [E.up_see, { eyes: 'lid', mouth: 'smile', brows: [.3, .1], sweat: .6 }],
  [ls(38), { eyes: 'lid', mouth: 'smile', brows: [.4, .2], tilt: -.08, shrug: .6 }],            // «Told you. Chocolate.»
]);
// действия руками: координаты фигуры (плечи ±92, −587; y вниз). Каждое действие — с подготовкой и удержанием .3–.8 с
const scribble = (a, b) => { const k = []; for (let x = a; x < b; x += .35) k.push([x, x + .35, { R: [175 + 18 * Math.sin(x * 9), -650 + 14 * Math.cos(x * 7)] }]); return k; };
HK.arms([
  [ls(1), le(1) + .4, { R: [150, -700] }],                                  // вешает жетон на доску
  [ls(6) - .2, ls(6) + 1.6, { L: [-200, -520] }],                            // трогает конус на тросе
  [E.pipe - .25, E.pipe + .5, { R: [150, -790] }],                           // хлопает по трубе (замах)
  [E.pipe + .5, ls(7) + 1.2, { R: [120, -740] }],                            // ладонь на трубе
  [ls(13) - .1, le(13) + .4, { L: [-170, -540], R: [170, -540] }],           // «Back! Now!» — отталкивает вас назад
  [E.ring + .4, E.see_dev, { R: [110, -470] }],                              // тянется к вам: «Cal!»
  [ls(16), le(16), { R: [150, -500] }],                                      // «Don't touch» — ладонь вперёд, запрет
  [E.phone - .2, le(18) + .2, { R: [80, -700] }],                            // трубка у уха
  [ls(20), le(20), { L: [-120, -480] }],                                     // считает на пальцах
  [E.give - .3, E.choice1, { L: [-60, -470], R: [60, -470] }],               // вкладывает самоспасатели вам в ладони
  [E.mask - .2, E.mask_on + .3, { L: [-50, -600], R: [50, -600] }],          // надевает вам мундштук и зажим
  [E.chalk_give - .2, E.pocket, { R: [70, -480] }],                          // мел в вашу ладонь
  [ls(28) + .3, le(28), { R: [150, -560] }],                                 // «три стука» — кулак, стучит по воздуху
  [E.last_look + .4, E.fall2, { R: [140, -640] }],                           // поднял руку: иди
  [E.tag - .2, ls(39) + .6, { R: [150, -700] }],                              // снимает свою бирку с доски
  [ls(39) + .6, le(39) + .4, { R: [60, -470] }],                              // смотрит на бирку в ладони
  [E.chalk_give2 - .4, E.chalk_give2 + .7, { R: [70, -480] }],                // протягивает мел
  [E.hug + .4, E.months, { L: [-120, -560], R: [120, -560] }],                // обнимает
]);
DV.arms([
  [ls(2), le(2), { L: [-130, -500] }],
  [E.chalk - .3, E.chalk + .4, { R: [175, -650] }], ...scribble(E.chalk + .4, le(8) - .1),   // рисует мелом смайлик
  [E.ring + .3, E.fall2, { L: [-40, -330], R: [60, -340] }],                    // держится за ногу под плитой
]);
// ---------- камера (глаза Кэла) ----------
const K = [], k = (t, p, l, mode) => K.push([t, p, l, mode]);
function along(t0, t1, pts, { ahead = 2.6, drop = .5, stepM = .7 } = {}) { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const T = L[L.length - 1], at = d => { d = Math.max(0, Math.min(T, d)); let i = 1; while (i < L.length - 1 && L[i] < d) i++; const f = (d - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]); return pts[i - 1].map((v, q) => v + (pts[i][q] - v) * f); };
  const n = Math.max(2, Math.round(T / stepM)); for (let q = 0; q <= n; q++) { const d = T * q / n, p = at(d), a = at(Math.min(T + 3, d + ahead)); const ax = d + ahead <= T ? a : (() => { const e = at(T), b = at(T - .6); return [e[0] + (e[0] - b[0]) * 3, e[1] + (e[1] - b[1]) * 3]; })();
    k(t0 + (t1 - t0) * q / n, [p[0], EYE, p[1]], [ax[0], EYE - drop, ax[1]], q > 0 && q < n ? 'lin' : undefined); } }
// хук: вода по пояс в выработке к развилке, рука на тросе, химсвет
const HOOKP = [7.42, 1.25, -43.58];   // у самого троса — рука на нём
k(0, HOOKP, [12.8, .9, -49.4]); k(E.water, HOOKP, [10.2, .3, -45.6]); k(E.water + 1.6, HOOKP, [12.8, 1.0, -49.4]); k(E.knocks + .2, HOOKP, [6.4, 1.6, -41.6]); k(E.title - .001, HOOKP, [6.4, 1.7, -41.6]);
// клеть → доска жетонов → выход
const CAGE = [0, EYE, 30.9];
k(E.title, CAGE, [0, 1.5, 20]); k(E.cage, CAGE, [1.3, 1.45, 26.6]); k(ls(1) + 1.0, CAGE, [2.0, 1.45, 26.1]); k(le(1) + .3, CAGE, [1.3, 1.45, 26.6]);
along(E.cage_open + 1.8, E.walk2 + .4, [[0, 30.9], [0, 27.5], [.1, 22], [.2, 18.2]], { drop: .15, ahead: 3 });
// шутки на ходу: держим говорящего (lookHook), конус крупно, труба
const W2 = [.2, EYE, 18.2];
k(E.walk2 + 1.0, W2, [-1.4, 1.3, 14.6]); k(ls(6) + .3, W2, [-1.85, 1.25, 14.05]); k(le(6), W2, [-1.85, 1.25, 14.05]); k(E.pipe + .4, W2, [1.75, 2.55, 14.6]); k(ls(7) + 1.4, W2, [.2, 1.85, 14.0]);   // от трубы — обратно к Хэнку: он говорит
k(le(7) - 1.2, W2, [-1.25, 1.4, 14.6]);
along(le(7) - .6, E.chalk - .8, [[.2, 18.2], [0, 11], [-.1, 6.6]], { drop: .15 });
const FACE = [-.1, EYE, 6.6];
k(E.chalk + .9, FACE, [1.9, 1.5, 3.2]); k(le(8) + .4, FACE, [1.9, 1.5, 3.2]); k(E.work + .8, FACE, [.4, 1.3, 3.6]);
// крыша говорит: смотрим на Хэнка, не на потолок
k(E.dust + .6, FACE, [-.6, 1.4, 4.6]); k(le(11), FACE, [-.6, 1.4, 4.6]); k(ls(12) + .2, FACE, [1.45, 1.3, 3.4]); k(E.crack + .2, FACE, [-.5, 1.5, 4.8]);
// рывок назад: камера теряет контроль, кувырок к полу, взгляд на волну пыли
k(E.crack + .55, [.25, 1.5, 6.0], [-.6, .9, 4.0]); k(E.fall - .2, [.4, .9, 4.4], [0, .3, 3.0]); k(E.fall + .25, [.4, .55, 4.0], [0, 1.6, 9.5]); k(E.black - .001, [.4, .5, 3.9], [0, 1.4, 9.5]);
// после удара: на полу, свет Хэнка над тобой
const FLOOR = [.3, .45, 4.0];
k(E.ring, FLOOR, [-.1, 1.9, 2.4]); k(le(14) + .2, FLOOR, [-.1, 1.8, 2.6]);
k(E.crawl + 1.2, [-.25, 1.1, 4.5], [-.4, 1.2, 2.6]);
const KNEEL = [-.25, 1.15, 4.6];
k(E.see_dev + .4, KNEEL, [.7, .5, 2.8]); k(ls(15) + 1.4, KNEEL, [.75, .9, 3.0]); k(ls(16) + .2, KNEEL, [.6, .35, 2.4]); k(ls(17) + .6, KNEEL, [-.9, 1.3, 2.9]); k(le(17), KNEEL, [-.9, 1.3, 2.9]);
k(E.phone + .2, KNEEL, [-1.8, 1.4, 5.7]); k(le(18) + .4, KNEEL, [-1.6, 1.5, 5.6]);
k(E.look_up + .3, KNEEL, [-.4, 2.9, 3.2]); k(le(19) - .4, KNEEL, [-.5, 2.8, 3.2]);
const STAND = [-.2, EYE, 5.3];
k(E.count + .4, STAND, [-.75, 1.35, 3.9]); k(le(20), STAND, [-.75, 1.35, 3.9]); k(E.give + .4, STAND, [-.5, .8, 4.6]); k(ls(22) + .4, STAND, [-.75, 1.35, 3.9]); k(le(23), STAND, [-.75, 1.35, 3.9]);
// выбор 1: взгляд Дев ↔ темнота тоннеля к камере 7
k(E.choice1 + .6, STAND, [.75, .8, 3.0]); k(E.choice1 + 2.2, STAND, [-.4, 1.3, -8]); k(E.choice1 + 3.8, STAND, [.75, .8, 3.0]); k(E.choice1_end - .2, STAND, [-.75, 1.35, 3.9]); k(E.part1_end, STAND, [-.75, 1.35, 3.9]);
// ===== ЧАСТЬ 2 =====
// 4 · уход: Хэнк надевает маску (взгляд на него), мел в ладонь (вниз), Дев, последний взгляд, поворот в темноту
k(E.mask, STAND, [-.75, 1.45, 3.9]); k(le(26), STAND, [-.75, 1.45, 3.9]); k(E.chalk_give + .4, STAND, [-.4, .7, 4.5]); k(E.pocket + .5, STAND, [-.75, 1.4, 3.9]);
k(ls(29), STAND, [.75, .8, 3.0]); k(ls(30) + .2, STAND, [-.75, 1.4, 3.9]); k(E.last_look + 1.6, STAND, [.1, 1.0, 3.4]);
k(E.go, STAND, [-.6, 1.4, 0]); k(E.go + .3, [-.2, EYE, 5.3], [-.5, 1.45, 0]); k(E.go + 1.9, [-.1, EYE, 3.0], [-.9, 1.45, -3]); k(E.go + 3.2, [-.9, EYE, 1.0], [-1.4, 1.45, -6]);   // разворот от Хэнка — плавно, взгляд вперёд
along(E.go + 3.3, E.look_back - .2, [[-.9, 1.0], [-1.6, -2], [-1.6, -8]], { drop: .25 });
// 5 · трос: оглянуться на две лампы, вперёд, удар сзади — второй обвал
k(E.look_back + .9, [-1.6, EYE, -8], [-.5, 1.3, 3.5]); k(E.rope2 - .4, [-1.6, EYE, -8], [-.5, 1.3, 3.5]); k(E.rope2 + .3, [-1.6, EYE, -8], [-1.2, 1.4, -14]);
along(E.rope2 + .4, E.fall2, [[-1.6, -8], [-1.6, -16]], { drop: .25 });
k(E.fall2 + .15, [-1.5, EYE - .15, -16.1], [-1.2, 1.2, -20]); k(E.fall2 + 1.4, [-1.5, 1.35, -16.2], [-.6, 1.0, -11]); k(E.later1 - .001, [-1.5, 1.35, -16.2], [-.6, 1.2, -11]);
along(E.later1, E.water_in, [[-1.45, -31], [-1.4, -33.3], s2(1), s2(2)], { drop: .2 });
along(E.water_in, E.flicker, [s2(2), s2(3.5)], { drop: .45 });                                     // в воде — смотрит под ноги
along(E.flicker, E.lamp_dies, [s2(3.5), s2(5)], { drop: .2 });
// 6 · темнота: стоит, крутит головой, идёт не туда, конус говорит «обратно», назад, вагонетка на ощупь, обход
const DK = [...s2(5)]; k(E.dark_still + 1.5, [DK[0], EYE, DK[1]], [s2(9)[0] - 1, 1.6, s2(9)[1] + 1]); k(E.dark_still + 4, [DK[0], EYE, DK[1]], [s2(9)[0] + 1, 1.4, s2(9)[1] - 1]); k(E.turn_wrong, [DK[0], EYE, DK[1]], [s2(9)[0], 1.5, s2(9)[1]]);
k(E.turn_wrong + 1.6, [DK[0], EYE, DK[1]], [s2(0)[0], 1.4, s2(0)[1]]); along(E.turn_wrong + 1.7, E.feel_wrong, [s2(5), s2(2.6)], { drop: .3, ahead: 1.5 });
const FW = s2(2.6); k(E.feel_wrong + 1, [FW[0], EYE, FW[1]], [s2(2, -1.9)[0], 1.3, s2(2, -1.9)[1]]); k(E.turn_back - .2, [FW[0], EYE, FW[1]], [s2(2, -1.9)[0], 1.3, s2(2, -1.9)[1]]);
k(E.turn_back + 1.4, [FW[0], EYE, FW[1]], [s2(8)[0], 1.5, s2(8)[1]]); along(E.turn_back + 1.5, E.dark_walk + 4.5, [s2(2.6), s2(5), s2(7.6)], { drop: .2, ahead: 1.5 });
const CARTW = (() => { scene.updateMatrixWorld(true); const v = new THREE.Vector3(); Pp.cartG.children[0].getWorldPosition(v); return v; })();
const CT = [CARTW.x - .5, CARTW.z + .55];   // вплотную к тележке, со стороны троса
k(E.cart + .6, [CT[0], 1.35, CT[1]], [s2(9, 0)[0], .8, s2(9, 0)[1]]); k(E.cart + 1.5, [CT[0], 1.3, CT[1]], [s2(9, .7)[0], .85, s2(9, .7)[1]]); k(E.cart_past - .6, [CT[0], 1.35, CT[1]], [s2(9, -.4)[0], .9, s2(9, 0)[1]]);   // голова идёт за руками по тележке
along(E.cart_past, E.search, [CT, [CARTW.x - .95, CARTW.z + .35], [CARTW.x - .6, CARTW.z - 1.0], s2(11)], { drop: .25, ahead: 1.4 });   /* обход тележки у стены, обратно к тросу */
along(E.search, E.chem2, [s2(11), HOOK_XZ], { drop: .2 });
// химсвет: кадр хука повторяется
k(E.chem2_snap, HOOKP, [12.38, .9, -49.4]); k(E.hook2 + .6, HOOKP, [12.38, 1.0, -49.4]); k(E.fork, HOOKP, [12.38, 1.2, -49.4]);   // кадр хука — и сразу дальше
// развилка: табличка OLD WORKINGS слева, трос уходит вправо в D3
along(E.fork, E.choice2, [HOOK_XZ, [11.2, -46.0], [12.4, -47.0]], { drop: .1 });
const FK = [12.6, EYE, -47.0]; k(E.choice2 + .6, FK, [11.0, 1.9, -50.7]); k(E.choice2 + 2.4, FK, [11.0, 1.9, -50.7]); k(E.choice2 + 3.6, FK, [12.4, 1.3, -56]); k(E.choice2 + 5.2, FK, [11.0, 1.9, -50.7]); k(E.memory + .4, FK, [12.1, 1.3, -50]); k(E.take_rope, FK, [12.4, 1.3, -56]);
along(E.take_rope + .1, E.later2 + .2, [[12.4, -47.0], [12.38, -50], [12.38, -57]], { drop: .2 });
k(E.later2 + .599, [12.38, EYE, -57], [12.38, 1.4, -64]);
along(E.later2 + .6, E.diamond, [[12.38, -93.2], [12.38, -94.4]], { drop: .25, ahead: 2 });
const CA = [12.38, EYE, -94.4]; k(E.diamond + 1.0, CA, [12.1, 1.25, -96]); k(E.cache, CA, [12.1, 1.25, -96]);
const SW = [12.38, 1.2, -95.6]; k(E.swap, SW, [12.6, .7, -96.4]); k(E.swap + 1.4, SW, [12.2, .85, -96.9]); k(E.swap + 2.6, SW, [12.6, .65, -96.3]);   // взгляд: ящик → руки
k(E.swap_end, SW, [12.6, .9, -96.4]);
k(E.see_mark + .8, [12.38, EYE, -95.4], [11.9, 1.75, -94.6]); k(E.mark_read + 1.2, [12.4, EYE - .08, -95.25], [11.9, 1.55, -94.6]);   // тянется к надписи — шаг ближе
k(le(31) + .2, [12.4, EYE - .08, -95.25], [11.9, 1.55, -94.6]);
k(E.chamber_light + 1.6, [12.4, EYE - .08, -95.25], [13.6, 1.4, -128]); k(E.part2_end, [12.4, EYE - .08, -95.25], [13.6, 1.4, -128]);
// ===== ЧАСТЬ 3 =====
// 8 · камера 7: подойти, открыть дверь, войти, закрыть, маску долой, телефон
k(E.later3 - .01, [12.6, EYE, -96.4], [13.6, 1.4, -128]);   // шаг к свету — и затемнение
k(E.later3, [13.9, EYE, -121.5], [14, 1.3, -126.3]); k(E.door, [14.15, EYE, -125.6], [14.3, 1.25, -126.3]);   // идёт к двери, глаза на ручке
k(E.door + .4, [14.15, EYE, -125.6], [14.4, 1.1, -126.3]); k(E.inside - .1, [14.15, EYE, -125.6], [14, 1.5, -130]);
along(E.inside, E.door_close - .2, [[14.15, -125.6], [14.0, -127.0]], { drop: .05 });
const IN = [14.0, EYE, -127.0]; k(E.door_close + .5, IN, [14.2, 1.3, -126.3]); k(E.mask_off - .1, IN, [14.2, 1.35, -126.3]);
k(E.mask_off + 1.0, IN, [14.0, 2.4, -130]); k(E.see_phone, IN, [14.0, 1.7, -131]); k(E.see_phone + .7, IN, [12.3, 1.5, -129]);
k(E.handset + .3, [12.75, EYE, -128.95], [12.55, 1.5, -129.3]);   // подходит к телефону, глаза на аппарате
const PHC = [12.75, EYE, -128.95]; k(E.handset + .7, PHC, [12.6, 1.5, -129.6]); k(ls(33) + 1, PHC, [12.4, 1.25, -130.5]); k(ls(33) + 4, PHC, [13.5, 1.45, -131.5]); k(ls(33) + 7, PHC, [12.6, 1.3, -130]);
k(le(34), PHC, [12.3, 1.45, -129]); k(E.static + .6, PHC, [12.3, 1.5, -129]); k(E.hang + .8, PHC, [13.8, 1.6, -133.4]); k(E.see_gauge, PHC, [13.8, 1.6, -133.4]);
// 9 · манометр, труба уходит назад к 23-4, выбор, клапан
along(E.see_gauge, E.pipe_look - .6, [[12.85, -128.9], [13.6, -131.9]], { drop: .05, ahead: .8 });
const GA = [13.6, EYE, -131.9]; k(E.pipe_look - .3, GA, [13.8, 1.6, -133.45]); k(E.pipe_look + 1.2, GA, [14.5, 2.2, -130]); k(E.choice3, GA, [14.5, 2.15, -127]);
k(E.choice3 + 2.5, GA, [13.8, 1.6, -133.45]); k(E.choice3 + 4.5, GA, [14.5, 2.15, -127.5]); k(E.choice3 + 5.2, GA, [14.5, 1.3, -133.4]);
const VA = [14.42, 1.5, -132.8]; k(E.valve + .3, VA, [14.5, 1.25, -133.4]); k(E.hiss + .5, VA, [13.8, 1.6, -133.45]); k(E.hiss + 1.2, VA, [14.5, 2.15, -130]);
// 10 · стук по трубе, ухо к трубе, ответ
const KN = [14.42, EYE, -131.45]; k(E.knock3, KN, [14.5, 2.1, -131.6]); k(E.wait, KN, [14.5, 2.1, -131.6]); k(E.wait + 1.6, [14.4, 1.95, -131.5], [14.5, 2.15, -128]); k(E.answer, [14.42, 1.98, -131.55], [14.5, 2.15, -127.5]); k(E.answer + 1.2, [14.44, 2.0, -131.6], [14.5, 2.12, -127.8]);
k(E.fourth + .4, [14.44, 2.0, -131.6], [14.5, 2.1, -128]); k(le(36), [14.35, EYE - .05, -131.5], [14.3, 1.9, -127]); k(E.part3_end, [14.35, EYE - .05, -131.5], [14.3, 1.85, -127]);
// ===== ЧАСТЬ 4 =====
// 11 · дни (камера 7). Каждый день — с чёрного титра
const SEAT = [12.95, 1.12, -129.5], KN2 = [14.42, EYE, -131.45], TAL = [15.2, EYE, -131.5];
k(E.day2, SEAT, [12.55, .75, -130.3]); k(E.d2_water - .2, SEAT, [12.6, .8, -130.2]); k(E.d2_water + 1.6, SEAT, [14.2, 1.3, -131]);                    // вода из запаса
k(E.d2_knock - .2, KN2, [14.5, 2.1, -131.6]); k(E.d2_knock + 1.3, [14.36, EYE - .06, -131.3], [14.5, 2.08, -131.6]); k(E.d2_evening, [14.42, EYE, -131.45], [14.5, 2.1, -131.6]);   // откидывается между ударами
k(E.d2_evening + .99, [14.3, EYE - .05, -131.2], [14.5, 2.1, -131.6]); k(E.d2_wait, KN2, [14.5, 2.1, -131.6]);   // подходит к трубе снова
k(E.d2_wait + 1.2, [14.42, 1.97, -131.55], [13.3, 1.35, -128]); k(E.d2_answer + .3, [14.44, 2.0, -131.6], [13.2, 1.3, -128.2]);
k(le(58) + .3, [14.4, EYE - .05, -131.5], [14.4, 1.9, -128]);
k(E.day3, [14.6, EYE, -131.0], [15.78, 1.45, -131.6]); k(E.d3_tally + .8, TAL, [15.78, 1.45, -131.6]); k(E.d3_tally + 3.2, [15.08, EYE - .05, -131.65], [15.78, 1.42, -131.6]); k(E.d3_gauge + .6, [14.1, EYE, -132.4], [13.8, 1.6, -133.45]); k(E.d3_gauge + 2.2, [14.1, EYE, -132.4], [13.8, 1.58, -133.45]);
k(E.d3_breathe + 1.2, [15.1, 1.1, -129.6], [13.6, 1.25, -131.5]); k(le(59), [15.1, 1.06, -129.6], [13.6, 1.2, -131.3]);            // сел на скамью, дышит медленно
k(E.day4, [14.6, EYE, -131.0], [15.78, 1.3, -131.6]); k(E.d4_mark + .8, TAL, [15.78, 1.3, -131.6]); k(E.d4_mark + 3.0, [15.1, EYE - .08, -131.7], [15.78, 1.2, -131.6]);
k(E.d4_hum + 1.6, [13.5, EYE, -132.7], [13.2, 2.4, -133.3]); k(le(60), [13.45, EYE, -132.85], [13.3, 1.8, -133.5]); k(E.d4_wall + 1.0, [13.45, EYE, -132.85], [13.3, 1.75, -133.5]);
k(E.day5, [13.80, 1.15, -131.00], [13.00, 2.0, -132.20]); k(E.drill_shake + 1.2, [13.75, 1.3, -130.90], [13.00, 2.6, -132.20]); k(E.drill_shake + 3.4, [13.65, 1.5, -130.70], [13.00, 2.6, -132.20]); k(E.drill + 1.2, [13.55, EYE, -130.85], [13.00, 2.4, -132.20]); k(E.drill + 2.4, [13.40, EYE, -131.20], [13.00, 2.3, -132.20]);   // проснулся от гула, встаёт, пятится от пыли
k(E.drill_through + 1.4, [13.30, EYE, -131.60], [13.00, 2.6, -132.20]); k(le(61) + .2, [13.30, EYE, -131.60], [13.00, 2.7, -132.20]);
k(E.note + 1.1, [13.1, 1.32, -131.95], [12.72, .95, -132.3]); k(E.note + 1.299, [13.1, 1.32, -131.95], [12.72, .95, -132.3]);
// вставка (как в «Стикман Нуар»): лист сверху на весь кадр — видно каждую букву под карандашом
k(E.note + 1.3, [12.88, 1.4, -132.3], [12.72, .952, -132.3]); k(E.note + 8.6, [12.87, 1.37, -132.3], [12.72, .952, -132.3]); k(E.note + 8.699, [12.87, 1.37, -132.3], [12.72, .952, -132.3]);
k(E.note + 8.7, [13.07, 1.3, -132.0], [12.72, .95, -132.3]); k(E.tug - 1.0, [13.07, 1.3, -132.0], [12.72, .95, -132.3]);   // над листом: видно каждую букву
k(E.tug - .4, [13.25, EYE, -131.75], [13.0, 1.7, -132.2]);
k(E.wait_up + 1.2, [13.25, EYE, -131.80], [13.00, 2.75, -132.20]); k(le(37), [13.25, EYE, -131.80], [13.00, 2.75, -132.20]); k(E.relief + 1.6, [13.40, 1.0, -131.60], [13.10, .6, -132.80]);   // съехал по стене — облегчение
// 12 · наверх: клеть идёт к свету, решётка открывается — станция, свет спасателей
const CG = [.1, EYE, 31.3];
k(E.up, [.25, EYE, 31.5], [0, 1.75, 27]); k(E.ride_up + 2.0, [-.05, EYE - .05, 31.2], [0, 2.2, 27]); k(E.ride_up + 3.8, CG, [0, 1.8, 27]);   // смотрит вверх, на свет ствола
k(E.up_see + .6, CG, [-.6, 1.3, 27.2]); k(E.up_see + 2.0, [.05, EYE, 29.4], [-1.25, 1.0, 27.06]);
k(le(38) + .3, [.05, EYE, 29.4], [-1.25, 1.05, 27.06]); k(E.tag + .8, [.05, EYE, 29.4], [1.6, 1.7, 26.2]); k(le(39) + .2, [.05, EYE, 29.4], [1.45, 1.6, 26.3]);
k(E.up_turn + 1.6, [.05, EYE, 29.4], [.55, 1.65, 28.4]); k(E.chalk_give2 + .2, [.05, EYE, 29.4], [.4, 1.2, 28.8]); k(E.chalk_give2 + 1.0, [.05, EYE, 29.4], [.25, 1.0, 29.0]);
k(E.hug + .3, [.05, EYE, 29.6], [.4, 1.65, 28.6]); k(E.hug + 1.2, [.12, 1.52, 29.8], [.3, 1.5, 28.75]); k(E.up_end + .7, [.1, 1.5, 29.85], [.3, 1.48, 28.75]);
// 13 · рифма: клеть вниз, рядом новичок; проход вдоль троса; конус
const CG2 = [-.85, EYE, 32.3];   /* дальний угол клети: новичок и решётка — в кадре */
k(E.months, [-.85, EYE, 32.35], [.4, 1.55, 27]); k(E.months + 1.2, [-.8, EYE - .04, 32.3], [.2, 1.65, 27]); k(E.cage2 + 1.3, [-.88, EYE + .02, 32.33], [.35, 1.4, 27]); k(E.cage2 + 2.6, CG2, [.3, 1.35, 27]);   /* клеть едет вниз — покачивает */ k(E.kid + .9, CG2, [.7, 1.55, 30.75]); k(E.kid + 2.2, CG2, [.7, 1.5, 30.75]);
k(E.walk_kid - 2.1, CG2, [.6, 1.5, 30.6]); k(E.walk_kid - .01, CG2, [0, 1.5, 27]); /* оборачивается к решётке — она поднимается */
k(E.walk_kid, [-1.55, EYE, 19.6], [-1.6, 1.5, 15]); k(E.cone_touch, [-1.55, EYE, 14.85], [-1.9, 1.35, 14.2]);
k(E.cone_touch + 1.4, [-1.55, EYE, 14.85], [-1.9, 1.3, 14.1]); k(ls(43) + .8, [-1.5, EYE, 14.9], [-.25, 1.55, 16.05]); k(DUR, [-1.5, EYE, 14.9], [-.25, 1.55, 16.05]);
for (const ev of [E.day2, E.day3, E.day4, E.day5, E.up, E.months, E.walk_kid]) { const pr = K.filter(x => x[0] < ev - .02).sort((a, b) => a[0] - b[0]).pop(); if (pr) K.push([ev - .01, pr[1], pr[2], pr[3]]); }   // держать кадр до склейки
F.camKeys(K.sort((a, b) => a[0] - b[0]));
for (let i = 1; i < K.length; i++) if (K[i][0] - K[i - 1][0] < .02 && Math.hypot(K[i][1][0] - K[i - 1][1][0], K[i][1][2] - K[i - 1][1][2]) > .5) CUTS.push(K[i][0]);
CUTS.push(E.note + 1.3, E.note + 8.7, E.up, E.months, E.walk_kid, E.day2, E.day3, E.day4, E.day5, E.later3, E.later1, E.later2 + .1, E.later2 + .6);   // под чёрным   // переходы «позже» — под чёрным
CUTS.sort((a, b) => a - b); F.camCuts(CUTS);
const lookOK = t => R(t, E.note, E.tug) || R(t, E.day2, E.d2_water + 1.6) || R(t, E.note, E.tug) || R(t, E.relief, E.up) || R(t, E.chalk_give2, E.hug) || R(t, E.valve - .3, E.hiss + .6) || R(t, E.mask_off + .9, E.see_phone + .2) || R(t, E.chalk_give, E.pocket + .4) || R(t, E.water_in, E.flicker) || R(t, E.feel_wrong, E.turn_back) || R(t, E.cart, E.cart_past + 2) || R(t, E.diamond, E.see_mark) || R(t, E.fall2, E.later1) || R(t, E.water - .3, E.water + 1.8) || R(t, E.crack, E.ring + 3) || R(t, ls(16) - .3, ls(16) + 1.6) || R(t, E.give, E.give + 1.6) || R(t, E.see_dev - .2, E.see_dev + 2) || R(t, E.choice1, E.choice1_end);
F.downOK(lookOK); F.upOK(t => R(t, E.d2_wait, E.day3) || R(t, E.d4_hum, E.relief) || R(t, E.mask_off, E.see_phone + .4) || R(t, E.pipe_look, E.choice3 + 6) || R(t, E.hiss + 1, DUR) || R(t, E.see_mark, le(31) + .5) || R(t, E.choice2, E.choice2_end + 6) || R(t, E.pipe, ls(7) + 2) || R(t, E.look_up, le(19)) || R(t, E.ring, le(14) + .5));

// второй завал позади (часть 2): груда камней поперёк выработки
const fall2G = new THREE.Group(); { const m = new THREE.MeshStandardMaterial({ color: '#5a5148', roughness: 1 }); let sd = 7; const rr = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 90; i++) { const r = .15 + rr() * .45, g = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), m); const h = rr(); g.position.set((rr() - .5) * 4.2, r * .6 + (1 - Math.abs(rr() - .5) * 2) * 2.4 * h, -11.5 + (rr() - .5) * 2.2); g.rotation.set(rr() * 3, rr() * 3, 0); g.castShadow = true; fall2G.add(g); } }
fall2G.visible = false; scene.add(fall2G);
const capFill = new THREE.PointLight(0xffd9a8, 0, 9, 1.2); scene.add(capFill);
const nearL = new THREE.PointLight(0x7f93b8, 0, 1.6, 1.6); scene.add(nearL);   // глаз привык к темноте: свои руки едва видно
const touchL = new THREE.PointLight(0x8fa6c8, 0, 2.4, 1.6); scene.add(touchL);   // в темноте: едва видно то, что под руками (глаз привык)   // рассеянный свет своей лампы: стены и кровля рядом видны
// свет камеры 7 вдали: белое пятно в проёме (сквозь туман)
const doorGlow = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,250,1)'); gr.addColorStop(.25, 'rgba(230,240,255,.55)'); gr.addColorStop(1, 'rgba(200,220,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), fog: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sp.position.set(13.6, 1.3, -124); sp.scale.set(1.2, 2.3, 1); sp.visible = false; scene.add(sp); return sp; })();
// ---------- часть 4: бур, луч сверху, записка, метки мелом, носилки, прожектор станции ----------
const drillG = new THREE.Group(); { const st = new THREE.MeshStandardMaterial({ color: '#8b8f94', roughness: .35, metalness: .85 }); const thr = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#7d8186'; g.fillRect(0, 0, 64, 256); g.strokeStyle = '#3d4044'; g.lineWidth = 5; for (let y = -64; y < 320; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(64, y + 18); g.stroke(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 3); return t; })();
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(.055, .055, 1.6, 16), new THREE.MeshStandardMaterial({ map: thr, roughness: .4, metalness: .8 }));
  const bit = new THREE.Mesh(new THREE.CylinderGeometry(.085, .085, .16, 16), new THREE.MeshStandardMaterial({ color: '#b08d3a', roughness: .35, metalness: .9 })); bit.position.y = .05; drillG.add(bit); rod.position.y = .8; const tip = new THREE.Mesh(new THREE.ConeGeometry(.09, .22, 16), st); tip.rotation.x = Math.PI; tip.position.y = -.1; drillG.add(rod, tip); }
drillG.position.set(13.0, 3.4, -132.2); drillG.visible = false; scene.add(drillG);
// бур: сыплется земля и мелкая порода из потолка; при проходке — куски падают и остаются на полу (кадр = функция времени)
const DEB = (() => { const N = 140, im = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: '#5e554b', roughness: 1 }), N); im.castShadow = true; scene.add(im);
  const hs = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  const P = [...Array(N)].map((_, i) => { const big = i < 18; return { big, t0: big ? (E.drill_through - .05 + hs(i) * .5) : (E.drill_shake + .6 + hs(i + 9) * (E.drill_through + 1.2 - E.drill_shake - .6)),
    x: 13.0 + (hs(i + 3) - .5) * (big ? .5 : .35), z: -132.2 + (hs(i + 5) - .5) * (big ? .5 : .35), vx: (hs(i + 7) - .5) * (big ? 1.4 : .3), vz: (hs(i + 11) - .5) * (big ? 1.4 : .3), r: big ? .03 + hs(i + 13) * .05 : .006 + hs(i + 13) * .012, rot: hs(i + 17) * 6 }; });
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3();
  return t => { const on = R(t, E.drill_shake, E.up); im.visible = on; if (!on) return;
    P.forEach((p, i) => { const u = t - p.t0; if (u < 0) { S.set(0, 0, 0); M.compose(V.set(0, -9, 0), Q, S); im.setMatrixAt(i, M); return; }
      const tf = Math.sqrt(2 * 2.55 / 9.8), uu = Math.min(u, tf), y = Math.max(p.r * .6, 2.57 - .5 * 9.8 * uu * uu);
      V.set(p.x + p.vx * uu, y, p.z + p.vz * uu); Q.setFromEuler(new THREE.Euler(p.rot + uu * 8, p.rot * 2 + uu * 6, 0)); S.set(p.r, p.r * .8, p.r); M.compose(V, Q, S); im.setMatrixAt(i, M); });
    im.instanceMatrix.needsUpdate = true; }; })();
const hole = new THREE.Mesh(new THREE.CircleGeometry(.12, 20), new THREE.MeshBasicMaterial({ color: '#050505' })); hole.rotation.x = Math.PI / 2; hole.position.set(13.0, 2.585, -132.2); hole.visible = false; scene.add(hole);
const beamL = new THREE.SpotLight(0xf4f0e6, 0, 9, .25, .6, 1.2); beamL.position.set(13.0, 5.5, -132.2); beamL.target.position.set(13.0, 0, -132.2); scene.add(beamL, beamL.target);
const beam = new THREE.Mesh(new THREE.CylinderGeometry(.06, .16, 2.6, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#fff8e8', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); beam.position.set(13.0, 1.3, -132.2); scene.add(beam);
const noteM = new THREE.Mesh(new THREE.PlaneGeometry(.12, .085), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .9, side: THREE.DoubleSide })), noteW = noteM.clone(); scene.add(noteW);
// записка: лист на ящике; буквы — под кончиком карандаша (kit/writer.js)
const NOTE = makeWriting(THREE, { w: .3, h: .21, px: 1024, bg: '#efe9da', ink: '#16161c', items: [
  { type: 'text', text: '3 ALIVE', u: .07, v: .27, size: .17, t0: E.note + 1.5, t1: E.note + 3.0 },
  { type: 'text', text: '2 AT 23-4', u: .07, v: .48, size: .15, t0: E.note + 3.3, t1: E.note + 4.7 },
  { type: 'text', text: "DON'T LIFT ROCK", u: .07, v: .68, size: .13, t0: E.note + 5.0, t1: E.note + 6.9 },
  { type: 'text', text: 'CAL IN C7', u: .07, v: .87, size: .14, t0: E.note + 7.2, t1: E.note + 8.4 }] });
{ const r = new THREE.Vector3(0, 0, -1), u = new THREE.Vector3(-1, 0, 0), n = new THREE.Vector3().crossVectors(r, u); NOTE.mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(r, u, n)); NOTE.mesh.position.set(12.72, .952, -132.3); scene.add(NOTE.mesh); }
const pencilP = (() => { const g = new THREE.Group(); const body = new THREE.Mesh(new THREE.CylinderGeometry(.0045, .0045, .13, 6), new THREE.MeshStandardMaterial({ color: '#d9a62a', roughness: .6 })); const tip = new THREE.Mesh(new THREE.ConeGeometry(.0045, .016, 6), new THREE.MeshStandardMaterial({ color: '#e8cfa4' })); tip.position.y = -.073; tip.rotation.x = Math.PI; body.add(tip); g.add(body); return g; })();
// мел на стене: черты по дням и своя метка — тоже под кончиком мела
const WALL = makeWriting(THREE, { w: .9, h: .6, px: 1024, ink: '#e9e6dc', chalk: true, font: '"Ink Free", "Segoe Print", cursive', items: [
  { type: 'stroke', pts: [[.12, .12], [.135, .42]], width: .025, t0: -2, t1: -1 },
  { type: 'stroke', pts: [[.2, .11], [.215, .43]], width: .025, t0: E.d3_tally + .5, t1: E.d3_tally + 1.4 },
  { type: 'stroke', pts: [[.28, .12], [.29, .42]], width: .025, t0: E.d4_mark + .3, t1: E.d4_mark + 1.1 },
  { type: 'text', text: 'C.M.  23-4', u: .1, v: .72, size: .2, t0: E.d4_mark + 1.4, t1: E.d4_mark + 3.0 }] });
noteM.material.map = NOTE.mesh.material.map; noteW.material = noteM.material;   // в руке и на штанге — тот же исписанный лист
const GRIPN = t => { const q = NOTE.tipHold(t, .045); return q ? [q.x + .045, q.y, q.z - .035] : [12.72, 1.0, -132.35]; };   /* пальцы у грифеля: правее и ниже буквы */
const GRIPW = t => { const q = WALL.tipHold(t, .065); return q ? [q.x, q.y - .03, q.z + .035] : [15.72, 1.4, -131.6]; };
const stick = (len, r, col, tipCol) => { const g = new THREE.Group(), b = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8), new THREE.MeshStandardMaterial({ color: col, roughness: .6 })); b.position.y = len / 2 + .012; const tp = new THREE.Mesh(new THREE.ConeGeometry(r, .024, 8), new THREE.MeshStandardMaterial({ color: tipCol, roughness: .7 })); tp.position.y = .012; tp.rotation.x = Math.PI; g.add(b, tp); scene.add(g); return g; };
const PENW = stick(.15, .0045, '#d9a62a', '#3a3a3a'), CHALKW = stick(.1, .0075, '#eeeae0', '#eeeae0');
/*TOOLCFG*/ const TOOLCFG = { pen: {"fwd": [-0.5, -0.55, 0.45], "palm": [0, -0.45, 0.9], "tip": [0.06, 0.16, 0.045], "axis": [0.104, -0.847, -0.521]}, chalk: {"fwd": [0.3, -0.1, -0.95], "palm": [0.95, -0.2, 0.2], "tip": [0.02, 0.19, 0.03], "axis": [0.107, -0.994, -0.027]} };
const UPV = new THREE.Vector3(0, 1, 0);
const TIPS = {};   /* кончик инструмента в осях кисти: настоящая щепоть пальцев модели + вынос вперёд */
function mountTool(o, c, hand, name, pose, out) { const ax = new THREE.Vector3(...c.axis).normalize(), pin = F.pinchLocal('R', pose) || new THREE.Vector3(...c.tip);
  const tip = pin.clone().addScaledVector(ax, -out); TIPS[name] = tip.toArray(); hand.add(o); o.position.copy(tip); o.quaternion.setFromUnitVectors(UPV, ax); }   /* кончик в точке хвата, тело — назад через щепоть */
const PENH = stick(.15, .0045, '#d9a62a', '#3a3a3a'), CHALKH = stick(.075, .0075, '#eeeae0', '#eeeae0'); PENH.visible = CHALKH.visible = false;
function stickAt(o, tip, grip, back = [0, 0, 0]) { if (!tip || !grip) { o.visible = false; return; } o.visible = true; o.position.copy(tip); const d = new THREE.Vector3(...grip).add(new THREE.Vector3(...back)).sub(tip).normalize(); o.quaternion.setFromUnitVectors(UPV, d); }   /* back: куда уходит верх карандаша за кистью */
WALL.mesh.rotation.y = -Math.PI / 2; window.WALL_ = WALL; window.NOTE_ = NOTE; WALL.mesh.position.set(15.775, 1.35, -131.6); scene.add(WALL.mesh);
const stretcher = (() => { const g = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: '#7a5a3a', roughness: .85 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(.7, .45, .5), wood); box.position.y = .225; box.castShadow = box.receiveShadow = true; g.add(box);   /* ящик у стены: Дев сидит на краю, ноги свешиваются перед передней стенкой */
  for (const y of [.12, .33]) { const sl = new THREE.Mesh(new THREE.BoxGeometry(.72, .03, .02), new THREE.MeshStandardMaterial({ color: '#4d3824', roughness: .9 })); sl.position.set(0, y, .26); g.add(sl); }
  g.position.set(-1.25, 0, 26.75); g.visible = false; scene.add(g); return g; })();
const flood = new THREE.SpotLight(0xeef2ff, 0, 30, 1.1, .5, 1.0); flood.position.set(.2, 3.2, 24.5); flood.target.position.set(0, 1.1, 27.0); scene.add(flood, flood.target);
const passL = new THREE.PointLight(0xffe2b8, 0, 5, 1.5); scene.add(passL);   // огни шахтного ствола проходят мимо клети
let JUG = null; scene.traverse(o => { if (!JUG && o.isMesh && o.geometry?.type === 'CylinderGeometry' && o.geometry.parameters.radiusTop === .13 && Math.abs(o.position.z - -130.2) < .05) JUG = o; });
// ---------- декорация и свет по времени ----------
function setAt(t) {
  const z = zone(t);
  S.setFall(t >= E.fall && t < E.months); Pp.slab.visible = t >= E.fall && t < E.months;   /* плита — с обвалом; через месяцы завал разобран */
  Pp.gate.position.y = t < E.up ? 2.7 * sp(t, E.cage_open - .6, E.cage_open + 1.0) : t < E.months ? 2.7 * sp(t, E.up_see - .3, E.up_see + .7) : 2.7 * sp(t, E.walk_kid - 2.0, E.walk_kid - .7);   /* приехали — решётка поднимается в кадре */   // решётка уезжает вверх со звуком, клеть остаётся
  if (z !== 'station' && z !== 'rhyme') S.setWork(z === 'shift' ? 1 - .25 * sp(t, E.dust, E.crack) * (.5 + .5 * Math.sin(t * 23)) : 0);
  S.setChem(0); chem.intensity = z === 'hook' ? .5 * sp(t, E.chem_snap, E.chem_snap + .25) : 0; const c = F.camAt(t); chem.position.set(c.x + .1, c.y - .3, c.z - .2);
  fall2G.visible = t >= E.fall2 + .3;
  if (z === 'hook') { S.setFog('#06110a', .08); S.setDust(.25, [c.x, 0, c.z]); }
  else if (z === 'shift') { S.setFog('#0d0906', .035); S.setDust(t > E.dust ? .4 + .6 * sp(t, E.dust, E.crack) : .15, [-.4, 0, 4.4]); }
  else if (z === 'after') { const d = lerpKeys(t, [[E.fall, 1], [E.ring + 2, 1], [E.part1_end, .55]]); S.setFog('#2a241e', lerpKeys(t, [[E.fall, .32], [E.ring, .2], [E.crawl + 4, .1], [E.part1_end, .07]])); S.setDust(d, [0, 0, 4]); }
  else if (z === 'rope') { S.setFog(t > E.fall2 && t < E.later1 ? '#3a3128' : '#14110e', t > E.fall2 && t < E.later1 ? .12 : .035); S.setDust(t > E.fall2 && t < E.later1 ? 1 : .2, t > E.fall2 && t < E.later1 ? [-.5, 0, -12.5] : [c.x, 0, c.z]); }
  else if (z === 'dark') { S.setFog('#000000', .2); S.setDust(0, [c.x, 0, c.z]); }
  else if (z === 'green') { S.setFog('#03100a', t > E.chamber_light ? .03 : .07); S.setDust(.2, [c.x, 0, c.z]); }
  if (z === 'green') { chem.intensity = 1.1 * sp(t, E.chem2_snap, E.chem2_snap + .3) * (1 - .7 * sp(t, le(31), le(31) + 1)); chem.distance = 9; }
  S.setChamber(t >= E.chamber_light ? sp(t, E.chamber_light, E.chamber_light + 2) : 0);
  doorGlow.visible = t >= E.chamber_light && t < E.later3;
  S.setDoor(t < E.later3 ? 0 : sp(t, E.door + .3, E.door + 1.4) * (1 - sp(t, E.door_close + .2, E.door_close + 1.0))); S.setNeedle(t < E.hiss ? .95 : t < E.day2 ? .95 - .25 * sp(t, E.hiss, E.part3_end + 4) : .7 - .55 * sp(t, E.day2, E.day4));   // к 4-му дню у красной зоны
  { const dO = sp(t, E.drill, E.drill_through); drillG.visible = t > E.drill - .2 && t < E.up; drillG.position.y = 3.4 - 1.3 * dO + 1.7 * sp(t, E.tug + .9, E.wait_up + 1.0); drillG.rotation.y = t < E.drill_through ? t * 25 : 0; hole.visible = t > E.drill + .6 && t < E.up;
    const bk = t > E.drill_through && t < E.up ? sp(t, E.drill_through, E.drill_through + .8) : 0; beamL.intensity = 4 * bk; beam.material.opacity = 0;   // столб света — только свет, без «твёрдого» конуса
    noteW.visible = R(t, E.tug + .2, E.wait_up + 1.0); noteW.position.set(13.0, drillG.position.y - .02, -132.12); noteW.rotation.set(0, 0, .2);   // примотана к коронке — уходит с ней
    WALL.mesh.visible = t >= E.day2 && t < E.up; WALL.update(t);
    { const wr = R(t, E.note + 1.2, E.note + 8.6); PENW.visible = false; PENH.visible = wr;
      const cw = R(t, E.d3_tally + .3, E.d3_tally + 1.6) || R(t, E.d4_mark + .1, E.d4_mark + 3.2); CHALKW.visible = false; CHALKH.visible = cw; } NOTE.mesh.visible = R(t, E.note - .6, E.tug - .55); NOTE.update(t);   // видна только последняя запись 
    stretcher.visible = R(t, E.up, E.months); flood.intensity = R(t, E.up - .2, E.months) ? 18 * sp(t, E.up_see - .2, E.up_see + .8) : 0;
    const ride = R(t, E.ride_up, E.up_see) || R(t, E.cage2, E.walk_kid); passL.intensity = ride ? 2.5 * Math.max(0, Math.sin((t * (t < E.months ? 1.3 : -1.3)) * Math.PI)) ** 4 : 0; passL.position.set(0, 1.6 + ((t * 2.2) % 4) * (t < E.months ? -1 : 1), 29.3);
    if (JUG) JUG.visible = !R(t, E.d2_water - .5, E.d2_water + 2.6); }
  DEB(t); Pp.valve.rotation.z = VROT(t);
  if (z === 'station' || z === 'rhyme') { S.setWork(z === 'station' ? 1.6 : 1); S.setFog('#0d0906', .03); S.setDust(.15, [c.x, 0, c.z]); }
  if (z === 'chamber') { S.setFog('#0c0e10', .02); S.setDust(.12, [c.x, 0, c.z]); S.setChamber(t < E.inside ? 2.2 : 2.6 * (R(t, E.drill_shake, E.drill) ? (Math.sin(t * 31) > -.6 ? 1 : .35) : 1)); if (R(t, E.drill_shake, E.up)) S.setDust(1.0, [13.0, 0, -132.2]); }   /* внутри — ровный белый свет */
  doorGlow.material.opacity = sp(t, E.chamber_light, E.chamber_light + 2);
  // своя лампа: тёплый свет; в части 2 мигает и гаснет — дальше только руки и звук
  const flick = R(t, E.flicker, E.lamp_dies) ? (Math.sin(t * 37) > .3 - (t - E.flicker) * .25 ? 1 : .08) * (1 - .4 * sp(t, E.flicker, E.lamp_dies)) : 1;
  { const c3 = F.camAt(t); capFill.position.set(c3.x, c3.y + .25, c3.z); capFill.intensity = z === 'rope' ? 3.2 * flick : 0; }
  touchL.position.set(Pp.cart.x, 1.6, Pp.cart.z + .3); touchL.intensity = R(t, E.cart, E.cart_past + 1) ? 1.6 * sp(t, E.cart, E.cart + 1.2) * (1 - sp(t, E.cart_past, E.cart_past + 1)) : 0;
  { const c4 = F.camAt(t); nearL.position.set(c4.x, c4.y - .2, c4.z); nearL.intensity = z === 'dark' ? 1.3 : 0; }
  F.torch(z === 'hook' || z === 'dark' || z === 'green' || z === 'chamber' ? 0 : z === 'shift' ? 2.5 : z === 'rope' ? 16 * flick : (t < E.ring ? 0 : 3.2 * sp(t, E.ring, E.ring + 1.2) * flick));
  for (const A of ALL) A.glow(z === 'shift' || z === 'station' || z === 'rhyme' ? .14 : z === 'after' ? .1 : .02);
  { const c2 = F.camAt(t); for (const A of ALL) { const q = A.pos(t); const d = q.hidden ? 9 : Math.hypot(q.x - c2.x, q.z - c2.z); A.lampK(z === 'hook' || z === 'dark' || z === 'green' ? 0 : Math.max(.25, Math.min(1, (d - 1.0) / 2.2))); } }   // лампа в упор не выжигает руки и лицо
}
// ---------- реквизит в руках ----------
const chemStick = new THREE.Mesh(new THREE.CylinderGeometry(.009, .009, .15, 12), new THREE.MeshBasicMaterial({ color: '#8dff9e' }));
const scsrMat = new THREE.MeshStandardMaterial({ color: '#c9661f', roughness: .5, metalness: .2 }), scsrTop = new THREE.MeshStandardMaterial({ color: '#9aa0a2', roughness: .35, metalness: .7 });
const scsr = () => { const g = new THREE.Group(); g.scale.setScalar(.55); const b = new THREE.Mesh(new THREE.BoxGeometry(.1, .14, .07), scsrMat), lid = new THREE.Mesh(new THREE.BoxGeometry(.104, .025, .074), scsrTop); lid.position.y = .08; g.add(b, lid); return g; };
const PROPS = { chem: chemStick, s1: scsr(), s2: scsr() }; let propsOn = false;
const chalkP = new THREE.Mesh(new THREE.CylinderGeometry(.007, .007, .06, 10), new THREE.MeshStandardMaterial({ color: '#eeeae0', roughness: .9 }));
const HW1 = scsr(), HW2 = scsr(), HWC = chalkP.clone(); scene.add(HW1, HW2, HWC);   // в руке у Хэнка — до передачи
const jugP = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .4, 14), new THREE.MeshStandardMaterial({ color: '#9fc6e6', roughness: .15, transparent: true, opacity: .75 })); jugP.scale.setScalar(.38);
const phoneG = (() => { const g = new THREE.Group(), y = new THREE.MeshStandardMaterial({ color: '#d4a11a', roughness: .5 }), k = new THREE.MeshStandardMaterial({ color: '#222', roughness: .5 });
  const cradle = new THREE.Mesh(new THREE.BoxGeometry(.03, .04, .2), k); cradle.position.set(.12, .13, 0); g.add(cradle);
  for (let i = 0; i < 12; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.012, .03, .03), new THREE.MeshStandardMaterial({ color: '#eee' })); b.position.set(.08, -.02 - Math.floor(i / 3) * .045, -.05 + (i % 3) * .045); g.add(b); }
  const cord = new THREE.Mesh(new THREE.TorusGeometry(.05, .008, 6, 24, Math.PI * 3), k); cord.rotation.y = Math.PI / 2; cord.position.set(.1, -.16, .08); g.add(cord);
  const lab = textPlane(['EMERGENCY'], { w: .22, h: .06, bg: '#c21d1d', fg: '#fff', font: 'bold 60px Arial' }); lab.rotation.y = Math.PI / 2; lab.position.set(.08, .26, 0); g.add(lab);
  g.position.set(12.3, 1.5, -129); scene.add(g); return g; })();
const handsetP = new THREE.Mesh(new THREE.CapsuleGeometry(.03, .16, 4, 10), new THREE.MeshStandardMaterial({ color: '#141414', roughness: .45 })), HWH = handsetP.clone(); HWH.position.set(12.4, 1.6, -128.95); scene.add(HWH);
const TAKE = E.give + .1, TAKEC = E.chalk_give + .2;   // миг, когда пальцы сомкнулись на предмете
const VROT = t => -1.9 * sp(t, E.valve + .3, E.hiss + .2);   /* поворот маховика (по часовой — открыть) */
function hankHand(t, dx = 0) { const q = HK.pos(t), c = F.camAt(t), d = new THREE.Vector3(c.x - q.x, 0, c.z - q.z).normalize(), sd = new THREE.Vector3(-d.z, 0, d.x); return [q.x + d.x * .75 + sd.x * dx, 1.12, q.z + d.z * .75 + sd.z * dx]; }
function propsAt(t) { const L = F.handGroup('L'), Rg = F.handGroup('R'); if (!L || !Rg) return;
  if (!propsOn) { propsOn = true; chemStick.rotation.z = Math.PI / 2; chemStick.position.set(0, .07, .035); Rg.add(chemStick); PROPS.s1.position.set(0, .07, .06); PROPS.s1.rotation.x = .3; L.add(PROPS.s1); PROPS.s2.position.set(0, .07, .06); PROPS.s2.rotation.x = .3; Rg.add(PROPS.s2); chalkP.position.set(0, .07, .03); chalkP.rotation.z = Math.PI / 2; Rg.add(chalkP); mountTool(PENH, TOOLCFG.pen, Rg, 'pen', 'write', .035); mountTool(CHALKH, TOOLCFG.chalk, Rg, 'chalk', 'chalk', .065); noteM.position.set(0, .09, .04); noteM.rotation.x = -1.2; Rg.add(noteM); pencilP.position.set(0, .085, .05); pencilP.rotation.x = 1.15; Rg.add(pencilP); jugP.position.set(0, .06, .09); Rg.add(jugP); handsetP.position.set(0, .07, .04); handsetP.rotation.z = Math.PI / 2; Rg.add(handsetP); }
  chalkP.visible = R(t, TAKEC, E.pocket + .5) || R(t, E.d3_tally - .3, E.d3_tally + .3) || R(t, E.d3_tally + 1.6, E.d3_gauge) || R(t, E.d4_mark - .3, E.d4_mark + .1) || R(t, E.d4_mark + 3.2, E.d4_hum) || R(t, E.chalk_give2 + .25, E.hug);   /* на стене мел — отдельным предметом от кончика к пальцам */ noteM.visible = R(t, E.tug - .55, E.tug + .2); pencilP.visible = R(t, E.note - .4, E.note + 1.2) || R(t, E.note + 8.6, E.note_read + .6); jugP.visible = R(t, E.d2_water - .5, E.d2_water + 2.6); handsetP.visible = R(t, E.handset + .15, E.hang + .25); HWH.visible = !handsetP.visible;
  { const a = hankHand(t, .12), b = hankHand(t, -.12), c = hankHand(t, 0); HW1.position.set(...a); HW2.position.set(...b); HWC.position.set(...c); HW1.visible = HW2.visible = R(t, E.give - 1.2, TAKE); HWC.visible = R(t, E.chalk_give - .8, TAKEC) || R(t, E.chalk_give2 - .8, E.chalk_give2 + .25); }
  chemStick.visible = (zone(t) === 'hook' && t > E.chem_snap - .4) || R(t, E.chem2, E.chem2_snap) || (t > E.chem2_snap - .1 && t < le(31) + .5 && !R(t, E.swap, E.swap_end)); PROPS.s1.visible = R(t, TAKE, E.choice1) || R(t, E.swap + .6, E.swap_end - .4); PROPS.s2.visible = R(t, TAKE, E.choice1); }
// ---------- трос на экране: куда класть ладонь ----------
let ROPES = null; const _cc = F.cam.clone();
function ropeAt(t) {
  if (!ROPES) { ROPES = []; scene.updateMatrixWorld(true); scene.traverse(o => { if (o.isMesh && o.geometry?.type === 'CylinderGeometry' && o.geometry.parameters.radiusTop === .012) { const h = o.geometry.parameters.height / 2; ROPES.push([new THREE.Vector3(0, -h, 0).applyMatrix4(o.matrixWorld), new THREE.Vector3(0, h, 0).applyMatrix4(o.matrixWorld)]); } }); }
  const c = F.camAt(t), P = new THREE.Vector3(c.x, c.y, c.z), fw = new THREE.Vector3(c.lx - c.x, 0, c.lz - c.z).normalize(); let best = null, bd = 9;
  for (const [a, b] of ROPES) { const ab = b.clone().sub(a), L = ab.length(); ab.normalize(); const s0 = THREE.MathUtils.clamp(P.clone().sub(a).dot(ab), 0, L); const q = a.clone().addScaledVector(ab, s0); const d = Math.hypot(q.x - P.x, q.z - P.z); if (d < bd) { bd = d; const dir = ab.clone().multiplyScalar(Math.sign(ab.dot(fw)) || 1); best = a.clone().addScaledVector(ab, s0).addScaledVector(dir, 1.0); } }
  if (!best || bd > 1.6) return null;
  _cc.position.copy(P); _cc.lookAt(c.lx, c.ly ?? c.y, c.lz); _cc.updateMatrixWorld(); const v = best.project(_cc);
  if (v.z > 1) return null; return [THREE.MathUtils.clamp((v.x + 1) / 2, .04, .5), THREE.MathUtils.clamp((1 - v.y) / 2 + .1, .3, 1.02)];
}
window.ropeAt = t => ropeAt(t);
// ---------- руки ----------
function handsAt(t) {
  const h = {};
  if (zone(t) === 'hook') { h.L = { pose: 'grip', at: [.2, .52], rot: -.9, tremble: .5 }; if (t > E.chem_snap - .3) h.R = { pose: 'grip', at: [.7, .92 - .1 * sp(t, E.chem_snap - .3, E.chem_snap + .4)], tremble: .3 }; }   // левая держит трос, правая поднимает химсвет
  else if (R(t, E.crawl, E.see_dev)) { h.L = { pose: 'open', at: [.3, 1.0] }; h.R = { pose: 'open', at: [.7, 1.0] }; }
  else if (R(t, ls(16) - .2, ls(17) + .5)) h.R = { pose: 'open', at: [.62 - .05 * sp(t, ls(17), ls(17) + .5), .9 + .08 * sp(t, ls(17), ls(17) + .5)] };
  else if (R(t, E.give, E.choice1)) { h.L = { pose: 'cup', at: [.36, 1.0] }; h.R = { pose: 'cup', at: [.64, 1.0] }; }
  // часть 2
  else if (R(t, E.mask + .2, E.mask_on + .4)) { h.L = { pose: 'grip', at: [.4, .97] }; h.R = { pose: 'grip', at: [.6, .98] }; }                      // мундштук в рот, зажим на нос
  else if (R(t, E.chalk_give, E.pocket + .6)) h.R = { pose: t < E.pocket ? 'cup' : 'grip', at: [.6 + .25 * sp(t, E.pocket, E.pocket + .6), .92 + .12 * sp(t, E.pocket, E.pocket + .6)] };   // мел в ладонь → в карман
  else if (R(t, E.go + .4, E.fall2) || R(t, E.fall2 + 1.4, E.lamp_dies + 1) || R(t, E.turn_back + 1.5, E.cart) || R(t, E.take_rope, E.later2) || R(t, E.later2 + 1, E.diamond + 2.5)) { const ra = ropeAt(t); if (ra) h.L = { pose: R(t, E.diamond, E.diamond + 2.5) ? 'open' : 'grip', at: [ra[0], ra[1] + .006 * Math.sin(t * 6)], rot: -.6, tremble: zone(t) === 'dark' ? .6 : .2 }; }   // ладонь на тросе — там, где он в кадре
  if (R(t, E.flicker, E.lamp_dies + .6)) h.R = { pose: 'grip', at: [.66, .44 + .03 * Math.abs(Math.sin(t * 9))], tremble: .5 };   // стучит по лампе на каске
  if (R(t, E.search, E.chem2)) h.R = { pose: 'open', at: [.72 + .06 * Math.sin(t * 3), .98 + .04 * Math.sin(t * 5)], tremble: .6 };   // шарит по карманам
  else if (R(t, E.feel_wrong, E.turn_back)) h.R = { pose: 'open', at: [.8, .72], rot: .5, tremble: .7 };                                           // пальцы читают конус: широкий конец смотрит назад
  else if (R(t, E.cart, E.cart_past)) { h.L = { pose: 'open', at: [.38, .8 - .05 * sp(t, E.cart, E.cart + .8)], tremble: .8 }; h.R = { pose: 'open', at: [.62, .8], tremble: .8 }; }   // наткнулся на холодное железо
  else if (R(t, E.cart_past, E.dark_walk2)) h.R = { pose: 'grip', at: [.62, .86], tremble: .5 };
  if (R(t, E.chem2, E.swap)) { h.R = { pose: 'grip', at: [.7, .92 - .1 * sp(t, E.chem2_snap - .3, E.chem2_snap + .4)], tremble: .3 }; if (t < E.fork) h.L = { pose: 'grip', at: [.2, .52], rot: -.9, tremble: .5 }; }
  if (R(t, E.swap, E.swap_end)) { h.L = { pose: 'cup', at: [.4, .95 - .25 * sp(t, E.swap + 2.5, E.swap + 4)] }; h.R = { pose: 'grip', at: [.6, .72 + .2 * sp(t, E.swap, E.swap + 1.2)] }; }   // снять пустой, новый — к лицу
  if (R(t, E.see_mark, le(31) + .5)) { h.R = { pose: 'grip', at: [.72, .8] }; h.L = { pose: 'open', at: [.3, .6], tremble: .3 }; }                // ладонь к меловой надписи
  if (!h.R && t > E.chem2_snap - .1 && t < le(31) + .5 && !R(t, E.swap, E.swap_end)) h.R = { pose: 'grip', at: [.74, .97], tremble: .2 };   // химсвет всегда в руке
  F.hands(h);
}
// ---------- руки как у человека (kit/arms.js): держит трос, берёт, ощупывает, шарит ----------
const ARMS = (() => {
  const ropes = []; scene.updateMatrixWorld(true); scene.traverse(o => { if (o.isMesh && o.geometry?.type === 'CylinderGeometry' && o.geometry.parameters.radiusTop === .012) { const h = o.geometry.parameters.height / 2; ropes.push([new THREE.Vector3(0, -h, 0).applyMatrix4(o.matrixWorld), new THREE.Vector3(0, h, 0).applyMatrix4(o.matrixWorld)]); } });
  const A = makeArms({ ropes, camAt: F.camAt });
  const ropeNear = (t, ahead = .45) => { const c = F.camAt(t), P = new THREE.Vector3(c.x, 0, c.z); let b = null, bd = 9; for (const [a, z] of ropes) { const ab = z.clone().sub(a), L = ab.length(); ab.normalize(); const u = THREE.MathUtils.clamp(P.clone().sub(a).dot(ab), 0, L), q = a.clone().addScaledVector(ab, u), d = Math.hypot(q.x - P.x, q.z - P.z); if (d < bd) { bd = d; const fw = new THREE.Vector3(c.lx - c.x, 0, c.lz - c.z).normalize(); b = q.addScaledVector(ab, ahead * (Math.sign(ab.dot(fw)) || 1)); } } return b; };
  const CHEM = { kind: 'at', p: [.13, -.13, -.38], palm: [-.6, .2, -.5], pose: 'grip' };
  const MOUTH = sd => ({ kind: 'at', p: [sd * .07, -.25, -.13], palm: [-sd * .85, 0, -.3], pose: 'grip' });
  const cart = CARTW, CR = [[cart.x - .3, 1.16, cart.z + .12], [cart.x - .12, 1.18, cart.z + .3], [cart.x + .12, 1.16, cart.z + .38]];   // край кузова со стороны Кэла
  const CN = () => { const c = ropeNear(E.feel_wrong + .6, .2); return [[c.x, c.y + .02, c.z], [c.x, c.y + .05, c.z]]; };   // считается при первом кадре — камера уже настроена
  const MARK = [11.88, 1.72, -94.7];
  const handle = t => { const d = Pp.chDoor; d.updateMatrixWorld(true); return d.localToWorld(new THREE.Vector3(.95, 0, .07)).toArray(); };
  const VALV = (t, ph = 0) => { const c = Pp.valve.position, a = ph + VROT(t); return [c.x + .12 * Math.cos(a), c.y + .12 * Math.sin(a), c.z + .05]; };
  const KNOCK = t => { const u = t - E.knock3; const k = u > 0 && u < 1.7 ? Math.max(0, 1 - Math.abs(((u % .55) - .18) / .18)) : 0; return [14.48, 2.0 + .06 * (1 - k), -131.55]; };
  const knockAt = t0 => t => { const u = t - t0; const k = u > 0 && u < 1.7 ? Math.max(0, 1 - Math.abs(((u % .55) - .18) / .18)) : 0; return [14.48, 2.0 + .06 * (1 - k), -131.55]; };
  const scrib = (t0, x0) => t => { const u = Math.max(0, t - t0); return [15.74, 1.47 - .03 * Math.abs(Math.sin(u * 7)) + (x0 < 0 ? -.34 : 0), -131.6 + x0 * 0 + .06 * Math.sin(u * 2.3)]; };   // мел по стене
  const hankBack = sd => t => { const q = HK.pos(t); return [q.x + sd * .3, 1.0, q.z - .08]; };   // за спину, на уровне лопаток
  const coneP = [[-1.88, 1.33, 14.12], [-1.88, 1.36, 13.95]];
  const tapHelmet = t => [.12, .15 + .025 * Math.abs(Math.sin(t * 9)), -.12];
  A.track('L', [
    { t0: 0, kind: 'rope', lead: .3, tremble: .15 },   // в воде: трос на уровне глаз, хват у себя
    { t0: E.title - .3, kind: 'off', tr: .3 },
    { t0: E.crawl, kind: 'at', p: [-.17, -.42, -.44], palm: [0, -1, .1], pose: 'open', tr: .5 },
    { t0: E.see_dev, kind: 'off' },
    { t0: E.give - .45, kind: 'world', p: t => hankHand(t, .12), palm: [0, 1, 0], pose: 'grip', grab: true, tr: .55 },
    { t0: E.give + 1.0, kind: 'at', p: [-.1, -.29, -.36], palm: [.3, .7, -.2], pose: 'grip', tr: .6 },
    { t0: E.give + 2.4, kind: 'off', tr: .7 },
    { t0: E.choice1, kind: 'off', tr: .6 },
    // часть 2
    { t0: E.mask, ...MOUTH(-1), tr: .6 },
    { t0: E.mask_on + .4, kind: 'off', tr: .5 },
    { t0: E.go + .4, kind: 'low', tr: .5 },
    { t0: E.go + 3.2, kind: 'rope', tr: .7 },   // дошёл до троса — взялся
    { t0: E.fall2, kind: 'at', p: [-.11, -.06, -.28], palm: [0, 0, -1], pose: 'open', tr: .16 },     // вздрогнул: руки к лицу
    { t0: E.fall2 + 1.4, kind: 'rope', tr: .7 },
    { t0: E.lamp_dies + .4, kind: 'search', tremble: .12, tr: .8 },
    { t0: E.turn_wrong + 1.6, kind: 'rope', tremble: .15, tr: .7 },
    { t0: E.turn_back + .2, kind: 'search', tremble: .12, tr: .5 },
    { t0: E.turn_back + 1.5, kind: 'rope', tremble: .15, tr: .7 },
    { t0: E.cart, kind: 'feel', pts: CR, palm: [0, 1, 0], dur: 1.8, tremble: .15, tr: .4 },
    { t0: E.cart_past, kind: 'search', tremble: .12, tr: .6 },   // обходит тележку — рука впереди в темноте
    { t0: E.search + .6, kind: 'rope', tremble: .15, tr: .8 },
    { t0: E.chem2 - .1, kind: 'at', p: [-.02, -.14, -.34], palm: [1, 0, -.2], pose: 'grip', tr: .3 },   // обе руки гнут химсвет
    { t0: E.chem2_snap + .4, kind: 'rope', lead: .3, tr: .7 },
    { t0: E.fork, kind: 'low', tr: .6 },   // на развилке — смотрит на табличку
    { t0: E.take_rope, kind: 'rope', tr: .7 },
    { t0: E.swap, ...MOUTH(-1), tr: .5 },
    { t0: E.swap + 2.0, kind: 'off', tr: .5 },
    { t0: E.swap_end, kind: 'rope', tr: .8 },
    { t0: E.see_mark + .3, kind: 'world', p: MARK, palm: [-1, 0, 0], pose: 'open', tr: .9 },                // ладонь к меловой надписи Хэнка
    { t0: le(31) + .8, kind: 'rope', tr: .9 },
    // часть 3
    { t0: E.later3, kind: 'off', tr: .3 },
    { t0: E.mask_off - .2, ...MOUTH(-1), tr: .45 },
    { t0: E.mask_off + .9, kind: 'off', tr: .5 },
    { t0: E.static, kind: 'world', p: [12.36, 1.38, -128.9], palm: [-1, 0, 0], pose: 'open', tremble: 1, tr: .35 },
    { t0: E.hang + .4, kind: 'off', tr: .5 },
    { t0: E.valve - .5, kind: 'world', p: t => VALV(t, 2.5), palm: [0, 0, -1], pose: 'grip', grab: true, tr: .5 },
    { t0: E.hiss + .3, kind: 'off', tr: .6 },
    { t0: E.fourth + .4, ...MOUTH(-1), pose: 'open', tr: .4 },
    { t0: le(36) + .3, kind: 'off', tr: .6 },
    // часть 4
    { t0: E.note - .3, kind: 'world', p: [12.79, .975, -132.13], palm: [0, -1, 0], pose: 'open', tr: .6 },          // ладонью прижимает лист к ящику
    { t0: E.note_read + .6, kind: 'off', tr: .5 },
    { t0: E.relief, kind: 'at', p: [-.13, -.36, -.3], palm: [0, -1, 0], pose: 'relax', tr: .6 },
    { t0: E.up - .3, kind: 'off', tr: .3 },
    { t0: E.hug + .3, kind: 'off', tr: .5 },
    { t0: E.up_end + 1.2, kind: 'off', tr: .3 },
    { t0: E.walk_kid, kind: 'rope', tr: .4 },
    { t0: E.cone_touch - .2, kind: 'feel', pts: coneP, palm: [0, 1, 0], pose: 'cup', dur: 1.6, tr: .5 },           // касается конуса, как Хэнк
    { t0: le(43) + .3, kind: 'rope', tr: .6 },
    { t0: E.final_black, kind: 'off', tr: .3 },
  ]);
  A.track('R', [
    { t0: 0, kind: 'off' },
    { t0: E.chem_snap - 1.0, kind: 'pocket', tr: .3 },
    { t0: E.chem_snap - .45, ...CHEM, tr: .4 },
    { t0: E.title - .3, kind: 'off', tr: .3 },
    { t0: E.crawl + .25, kind: 'at', p: [.17, -.42, -.48], palm: [0, -1, .1], pose: 'open', tr: .5 },
    { t0: E.see_dev, kind: 'off' },
    { t0: ls(16) - .2, kind: 'at', p: [.12, -.2, -.5], palm: [0, -.6, -.6], pose: 'claw', tr: .35 },   // тянется к камню — Хэнк останавливает
    { t0: ls(17) + .15, kind: 'low', tr: .45 },                                                                // отдёрнул
    { t0: ls(17) + 1.4, kind: 'off' },
    { t0: E.give - .45, kind: 'world', p: t => hankHand(t, -.12), palm: [0, 1, 0], pose: 'grip', grab: true, tr: .55 },
    { t0: E.give + 1.0, kind: 'at', p: [.1, -.29, -.36], palm: [-.3, .7, -.2], pose: 'grip', tr: .6 },
    { t0: E.give + 2.4, kind: 'off', tr: .7 },
    { t0: E.choice1, kind: 'off', tr: .6 },
    // часть 2
    { t0: E.mask, ...MOUTH(1), tr: .6 },
    { t0: E.mask_on + .4, kind: 'off', tr: .5 },
    { t0: E.chalk_give - .45, kind: 'world', p: t => hankHand(t, 0), palm: [0, 1, 0], pose: 'cup', grab: true, tr: .55 },
    { t0: E.pocket, kind: 'pocket', tr: .5 },
    { t0: E.pocket + .9, kind: 'off', tr: .3 },
    { t0: E.fall2, kind: 'at', p: [.12, -.05, -.29], palm: [0, 0, -1], pose: 'open', tr: .16 },
    { t0: E.fall2 + 1.4, kind: 'off', tr: .5 },
    { t0: E.flicker, kind: 'at', p: tapHelmet, palm: [0, 1, 0], pose: 'grip', tr: .4 },                       // стучит по лампе на каске
    { t0: E.lamp_dies + .4, kind: 'search', tremble: .12, tr: .7 },
    { t0: E.turn_wrong + 1.6, kind: 'low', tremble: .15 },
    { t0: E.feel_wrong, kind: 'feel', pts: CN, palm: [0, 1, 0], pose: 'cup', dur: 1.4, tremble: .15, tr: .5 },   // пальцы читают конус
    { t0: E.turn_back + .2, kind: 'search', tremble: .12, tr: .5 },
    { t0: E.turn_back + 1.5, kind: 'low', tremble: .15 },
    { t0: E.cart + .3, kind: 'feel', pts: CR.slice().reverse().map(p => [p[0] + .3, p[1], p[2] - .1]), palm: [0, 1, 0], dur: 1.6, tremble: .15, tr: .4 },
    { t0: E.cart_past - .2, kind: 'low', tremble: .15, tr: .4 },
    { t0: E.search, kind: 'at', p: t => [.15 + .03 * Math.sin(t * 4.3), -.3 + .03 * Math.sin(t * 6.1), -.32], palm: [-.6, -.3, -.4], pose: t => (Math.sin(t * 5) > 0 ? 'claw' : 'grip'), tremble: .15, tr: .5 },   // хлопает по карманам куртки                                                                   // шарит: где химсвет
    { t0: E.chem2, kind: 'at', p: [.06, -.14, -.34], palm: [-1, 0, -.2], pose: 'grip', tr: .35 },
    { t0: E.chem2_snap + .35, ...CHEM, tr: .6 },
    { t0: E.swap, kind: 'pocket', tr: .4 },
    { t0: E.swap + 1.3, ...MOUTH(1), tr: .6 },
    { t0: E.swap_end - .3, ...CHEM, tr: .6 },
    // часть 3
    { t0: E.later3, kind: 'low', tr: .3 },
    { t0: E.door - .1, kind: 'world', p: handle, palm: [0, 0, -1], pose: 'grip', grab: true, tr: .45 },
    { t0: E.inside - .2, kind: 'low', tr: .45 },
    { t0: E.door_close, kind: 'world', p: handle, palm: [0, 0, 1], pose: 'open', tr: .45 },
    { t0: E.mask_off - .2, ...MOUTH(1), tr: .45 },
    { t0: E.mask_off + .9, kind: 'at', p: [.11, -.3, -.36], palm: [-.3, .6, -.3], pose: 'grip', tr: .5 },
    { t0: E.see_phone, kind: 'low', tr: .5 },
    { t0: E.handset + .2, kind: 'world', p: [12.53, 1.6, -128.95], palm: [-1, 0, 0], pose: 'grip', grab: true, tr: .45 },
    { t0: E.handset + .5, kind: 'at', p: [.23, -.04, .01], palm: [-1, 0, 0], pose: 'grip', tr: .5 },   // трубка у уха — рука за краем кадра
    { t0: E.hang, kind: 'world', p: [12.53, 1.6, -128.95], palm: [-1, 0, 0], pose: 'grip', tr: .5 },
    { t0: E.hang + .7, kind: 'low', tr: .4 },
    { t0: E.valve - .5, kind: 'world', p: t => VALV(t, .64), palm: [0, 0, -1], pose: 'grip', grab: true, tr: .5 },
    { t0: E.hiss + .3, kind: 'low', tr: .5 },
    { t0: E.knock3 - .4, kind: 'world', p: KNOCK, palm: [0, 1, 0], pose: 'fist', tr: .4 },
    { t0: E.wait, kind: 'world', p: [14.48, 2.06, -130.95], palm: [0, 1, 0], pose: 'open', tr: .7 },
    { t0: E.fourth + 2.4, kind: 'low', tr: .6 },   // отошёл от трубы — рука опустилась
    // часть 4
    { t0: E.day2, kind: 'low', tr: .3 },
    { t0: E.d2_water - .5, kind: 'world', p: [12.6, .75, -130.2], palm: [-1, 0, 0], pose: 'grip', grab: true, tr: .45 },
    { t0: E.d2_water + .3, kind: 'at', p: [.07, -.22, -.3], palm: [-.85, 0, -.3], pose: 'grip', tr: .55 },                                                                  // пьёт — экономно, глоток
    { t0: E.d2_water + 1.7, kind: 'low', tr: .5 },
    { t0: E.d2_knock - .35, kind: 'world', p: knockAt(E.d2_knock), palm: [0, 1, 0], pose: 'fist', tr: .35 },
    { t0: E.d2_evening, kind: 'off', tr: .3 },
    { t0: E.d2_knock2 - .35, kind: 'world', p: knockAt(E.d2_knock2), palm: [0, 1, 0], pose: 'fist', tr: .35 },
    { t0: E.d2_wait, kind: 'world', p: [14.48, 2.06, -131.75], palm: [0, 1, 0], pose: 'open', tr: .6 },   // ладонь на трубе, подальше от лампы
    { t0: E.day3, kind: 'off', tr: .3 },
    { t0: E.d3_tally - .3, kind: 'tool', tip: t => WALL.tipHold(t, 0), fwdW: [.3, -.1, -.95], palmW: [.95, -.2, .2], tipLocal: () => TIPS.chalk || TOOLCFG.chalk.tip, pose: 'chalk', tr: .45 },   /* черта мелом */
    { t0: E.d3_gauge, kind: 'low', tr: .5 },
    { t0: E.d3_breathe, kind: 'off', tr: .5 },
    { t0: E.day4, kind: 'off', tr: .3 },
    { t0: E.d4_mark - .3, kind: 'tool', tip: t => WALL.tipHold(t, 0), fwdW: [.3, -.1, -.95], palmW: [.95, -.2, .2], tipLocal: () => TIPS.chalk || TOOLCFG.chalk.tip, pose: 'chalk', tr: .45 },   /* своя метка мелом */
    { t0: E.d4_hum, kind: 'low', tr: .5 },
    { t0: ls(60) + .5, kind: 'world', p: [13.3, 1.78, -133.5], palm: [0, 0, -1], pose: 'open', tr: .6 },            // ладонь к стене: гул идёт сквозь породу
    { t0: E.day5, kind: 'off', tr: .3 },
    { t0: E.drill_shake + .4, kind: 'at', p: [.16, -.02, -.18], palm: [-.3, -.6, -.6], pose: 'relax', tremble: .15, tr: .3 },   // прикрывает глаза от пыли   // пыль сверху — закрывается
    { t0: E.drill, kind: 'low', tr: .5 },
    { t0: E.note - .4, kind: 'tool', tip: t => NOTE.tipHold(t, 0), fwdW: [-0.5, -0.55, 0.45], palmW: [0, -0.45, 0.9], tipLocal: () => TIPS.pen || TOOLCFG.pen.tip, pose: 'write', tr: .6 },   /* пишет: грифель на букве, карандаш в щепоти */
    { t0: E.tug - .9, kind: 'world', p: [12.72, .97, -132.3], palm: [0, -1, 0], pose: 'grip', grab: true, tr: .4 },          // берёт записку
    { t0: E.tug - .2, kind: 'world', p: [13.02, 2.12, -132.12], palm: [-1, 0, 0], pose: 'grip', grab: true, tr: .45 },   // приматывает записку к коронке
    { t0: E.tug + .35, kind: 'world', p: t => { const u = t - E.tug - .35, k = u > 0 && u < 1.0 ? Math.max(0, 1 - Math.abs(((u % .3) - .1) / .1)) : 0; return [13.09 - .05 * k, 1.75, -132.1]; }, palm: [-1, 0, 0], pose: 'fist', tr: .25 },   // три удара по штанге: тяните   // цепляет записку на штангу
    { t0: E.wait_up, kind: 'low', tr: .5 },
    { t0: E.relief, kind: 'at', p: [.13, -.36, -.3], palm: [0, -1, 0], pose: 'relax', tr: .6 },                       // руки на коленях
    { t0: E.up - .3, kind: 'off', tr: .3 },
    { t0: E.chalk_give2 - .45, kind: 'world', p: t => hankHand(t, 0), palm: [0, 1, 0], pose: 'cup', grab: true, tr: .5 },
    { t0: E.chalk_give2 + .7, kind: 'at', p: [.08, -.29, -.36], palm: [-.3, .7, -.2], pose: 'cup', tr: .5 },         // мел Хэнка в ладони
    { t0: E.hug + .3, kind: 'off', tr: .5 },   // обнимает — руки за спиной Хэнка, вне кадра
    { t0: E.up_end + 1.2, kind: 'off', tr: .3 },
    { t0: E.walk_kid, kind: 'low' },
    { t0: E.final_black, kind: 'off', tr: .3 },
  ]);
  return A;
})();
F.arms((t, c) => ARMS.eval(t, c), (t, c) => (R(t, E.note + 1.25, E.note + 8.75) ? new THREE.Vector3() : ARMS.lean(t, c))); /* на вставке камера стоит */ window.ARMS_ = ARMS; window.F_ = F;
window.CONTACTS = () => { const cc = F.cam.clone(); return ARMS.contacts(DUR, t => { const c = F.camAt(t); cc.position.set(c.x, c.y, c.z); cc.lookAt(c.lx, c.ly ?? c.y, c.lz); cc.updateMatrixWorld(true); return cc; }); };   // рука не дотягивается до цели — ошибка   // окно — для проверки рук (out/ar.mjs)
// ---------- HUD ----------
function hudAt(t) {
  const o = {};
  if (zone(t) === 'hook') o.corner = 'AIR 0:0' + Math.max(1, 4 - Math.floor((t - E.start) / 2.4));
  if (t >= E.cage + .4 && t < E.cage + 4.8) o.plate = { text: 'LEVEL 23 · 700 m · 06:40', k: Math.min(1, (t - E.cage - .4) / .3, (E.cage + 4.8 - t) / .4) };
  if (t >= E.count + 2) o.corner = 'AIR ' + (t < E.give ? '3 × 1:00' : '0:58');
  if (t >= E.mask_on) { const m = Math.round(t < E.later1 ? lerpKeys(t, [[E.mask_on, 58], [E.later1, 49]]) : t < E.lamp_dies ? lerpKeys(t, [[E.later1 + 1.6, 41], [E.lamp_dies, 33]]) : t < E.chem2_snap ? lerpKeys(t, [[E.lamp_dies, 33], [E.chem2_snap, 5]]) : t < E.swap_end ? lerpKeys(t, [[E.chem2_snap, 4], [E.swap_end - .1, 1]]) : 59); o.corner = 'AIR 0:' + String(m).padStart(2, '0'); }
  if (t >= E.mask_off + .5) delete o.corner;
  for (const [ev, tx] of [['day2', 'DAY 2'], ['d2_evening', 'EVENING'], ['day3', 'DAY 3'], ['day4', 'DAY 4'], ['day5', 'DAY 5'], ['up', 'DAY 6'], ['months', 'FOUR MONTHS LATER']]) {
    const a = E[ev], b = a + (ev === 'months' ? 1.4 : ev === 'd2_evening' ? 1.0 : 1.0); if (t >= a - .3 && t < b) { o.black = Math.min(1, (t - a + .3) / .3, (b - t) / .25); o.title = { text: tx, k: Math.min(1, (t - a) / .2, (b - t) / .2) }; } }
  if (t >= E.drill_through + .4 && t < E.drill_through + 3.6) o.plate = { text: 'BOREHOLE FROM THE SURFACE', k: Math.min(1, (t - E.drill_through - .4) / .3, (E.drill_through + 3.6 - t) / .4) };
  if (t >= E.final_black) o.black = 1;
  if (t >= E.end_card) o.title = { text: 'WOULD YOU SEND YOUR AIR?', sub: 'Comment KEEP or SEND', k: Math.min(1, (t - E.end_card) / .5) };
  if (t >= E.later3 - .5 && t < E.later3 + .6) o.black = Math.min(1, (t - E.later3 + .5) / .4, (E.later3 + .6 - t) / .4);
  if (t >= E.choice3 && t < E.choice3 + 6) o.choice = { a: 'A — Keep the air. Close the valve.', b: 'B — Send it to them.', k: (t - E.choice3) / 6, pick: t > E.choice3 + 5.1 ? 'b' : null };
  if (t >= E.later1 - .4 && t < E.later1 + .8) o.black = Math.min(1, (t - E.later1 + .4) / .4, (E.later1 + .8 - t) / .4);
  if (t >= E.later2 - .5 && t < E.later2 + 1.6) o.black = Math.min(1, (t - E.later2 + .5) / .5, (E.later2 + 1.6 - t) / .6);
  if (t >= E.choice2 && t < E.choice2 + 6) o.choice = { a: 'A — Shortcut. Old workings, through the water.', b: 'B — Follow the rope.', k: (t - E.choice2) / 6, pick: t > E.choice2 + 5.1 ? 'b' : null };
  if (t >= E.title && t < E.morning) o.title = { text: '2,300 FEET DOWN', sub: 'LEVEL 23 · 700 m', k: Math.min(1, (t - E.title) / .3, (E.morning - t) / .3) };
  if (t >= E.morning && t < E.title_end) o.title = { text: 'THAT MORNING', k: Math.min(1, (t - E.morning) / .3, (E.title_end - t) / .3) };
  if (t >= E.title - .3 && t < E.cage) o.black = 1;
  if (t >= E.fall + .1 && t < E.ring) o.black = Math.min(1, (t - E.fall - .1) / .15);
  if (t >= E.ring && t < E.ring + 1.4) o.black = 1 - (t - E.ring) / 1.4;
  if (t >= E.choice1 && t < E.choice1_end + 6) { const a = E.choice1, b = E.choice1 + 6; if (t < b) o.choice = { a: 'A — Stay with them. Wait for rescue.', b: 'B — Go. The phone in Chamber 7.', k: (t - a) / (b - a), pick: t > b - .9 ? 'b' : null }; }
  F.hud(t, o);
}
// ---------- взгляд на говорящего ----------
const SPK = { HANK: HK, DEV: DV }, SKIP = ['l009', 'l011', 'l031', 'm025', 'l032', 'l033', 'l034', 'l035', 'l036', 'l037', 'l057', 'l058', 'l059', 'l060', 'l061'];
const headOf = (A, t) => { const p = A.pos(t); return p.hidden ? null : [p.x, (p.y || 0) + (p.sitting || p.sit ? .75 : 1.35), p.z]; };
const TALK = Object.entries(LN).filter(([id]) => !SKIP.includes(id)).map(([id, l]) => [l.t - .3, l.t + l.dur, l.who]);
F.lookHook((t, P) => { if (zone(t) !== 'shift' && t < E.ring + 2) return null; if (R(t, E.pipe, ls(7) + 2) || R(t, ls(6), le(6)) || R(t, E.look_up, le(19)) || R(t, E.give, E.give + 1.6) || R(t, E.choice1, E.choice1_end + .2)) return null;
  for (const [a, b, who] of TALK) if (t > a - .6 && t < b + .6 && !(who === 'YOU' && a > E.go)) { /* сам с собой и в трубку — ни на кого не смотрит */ const w = sp(t, a - .6, a) * (1 - sp(t, b, b + .6)) * .85; const A = who === 'YOU' ? null : SPK[who]; let best = null;
    if (A) best = headOf(A, t); else { let bd = 4.5; for (const B of ALL) { const h = headOf(B, t); if (!h) continue; const d = Math.hypot(h[0] - P.x, h[2] - P.z); if (d < bd && d > 1.0) { bd = d; best = h; } } }
    return best ? [...best, w] : null; }
  return null; });
F.speakerPos((who, t) => { const A = SPK[who]; if (!A) return null; const p = A.pos(t); if (p.hidden) return null; return [p.x, (p.y || 0) + (p.sit ? 1.1 : 1.75), p.z]; });

const CLEAN = location.search.includes('clean');
function frame(f) {
  const t = Math.min(DUR - 1e-3, f / FPS);
  setAt(t); S.update(t); F.phone.pose('hidden');
  const c = F.camAt(t); cam.position.set(c.x, c.y, c.z);
  for (const A of ALL) A.update(t, cam);
  handsAt(t); propsAt(t);
  if (CLEAN) { F.hands({}); F.hud(t, { noSubs: true }); } else hudAt(t);
  F.render(t);
}
window.FPS = FPS; window.FRAMES = Math.round(DUR * FPS); window.CUES = CUTS; window.draw = frame;
const rect = (name, x0, z0, x1, z1) => ({ name, min: [Math.min(x0, x1), Math.min(z0, z1)], max: [Math.max(x0, x1), Math.max(z0, z1)] });
window.QA = () => { for (const f of [30, 900]) frame(f); return runQA({ dur: DUR, cuts: CUTS, obstacles: [], camAt: F.camAt, actors: ALL, looseDown: lookOK, upOK: t => R(t, E.d2_wait, E.day3) || R(t, E.d4_hum, E.relief) || R(t, E.pipe, ls(7) + 2) || R(t, E.look_up - .5, le(19) + .5) || R(t, E.ring, le(14) + .5) || R(t, E.see_mark, le(31) + .5) || R(t, E.mask_off, E.see_phone + .4) || R(t, E.pipe_look, E.choice3 + 6) || R(t, E.hiss + 1, DUR) }); };
if (!location.search.includes('render')) frame(Number(new URLSearchParams(location.search).get('f') || 600));
