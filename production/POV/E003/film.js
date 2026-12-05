// E003 «2,300 Feet Down» — постановка по шот-листу v2 (shotlist_ru.html). Часть 1: хук … выбор 1.
// Время — из timeline.json (E — события, LN — реплики). Камера = глаза Кэла. Кадр — чистая функция времени.
import * as THREE from 'three';
import { hank as hankPreset, dev as devPreset } from 'engine';
import { buildMine } from './set_mine.js';
import { PovActor } from '../kit/actor.js';
import { createPov } from '../kit/pov.js';
import { runQA } from '../kit/qa.js';
import { makeArms } from '../kit/arms.js';
import TL from './timeline.json';

const E = TL.ev, LN = TL.lines, DUR = TL.dur, FPS = 30, EYE = 1.62;
const L3 = n => LN['l' + String(n).padStart(3, '0')], ls = n => L3(n).t, le = n => L3(n).t + L3(n).dur;
const WHO = { YOU: ['CAL (YOU)', '#ffcf6b'], HANK: ['HANK', '#9fc3e8'], DEV: ['DEV', '#f2a65a'], TOPSIDE: ['TOPSIDE', '#9fe0b8'], RESCUE: ['RESCUE', '#c9e08a'] };
const CUTS = [E.title, E.cage, E.black, E.ring];
const F = createPov({ dur: DUR, fps: FPS, cuts: CUTS, lines: LN, who: WHO, sleeve: '#36434e', skin: '#b98566', realHands: true, handLightK: .45 }), { scene, cam } = F, ease = F.ease;
cam.far = 200; cam.updateProjectionMatrix();
const S = buildMine(scene, F.renderer), Pp = S.points;
const sp = (t, a, b) => ease((t - a) / Math.max(1e-3, b - a));
const R = (t, a, b) => t >= a && t < b;
const lerpKeys = (t, pts) => { let i = 0; while (i < pts.length - 2 && pts[i + 1][0] <= t) i++; const [t0, v0] = pts[i], [t1, v1] = pts[i + 1] || pts[i]; return v0 + (v1 - v0) * ease((t - t0) / Math.max(1e-3, t1 - t0)); };
const zone = t => (t < E.title ? 'hook' : t < E.fall ? 'shift' : t < E.go ? 'after' : t < E.lamp_dies ? 'rope' : t < E.chem2_snap ? 'dark' : t < E.later3 ? 'green' : 'chamber');
// ---------- часть 2: маршрут по выработкам (D2: P1 → развилка P2 под 45°, D3: вниз к камере 7) ----------
const s2 = (s, off = -1.45) => [.707 * s + .707 * off, -34 - .707 * s + .707 * off];   // точка выработки D2 на расстоянии s, off < 0 — к тросу (влево)
const HOOK_XZ = [7.8, -43.2];

// химсвет в руке (хук)
const chem = new THREE.PointLight(0x3dff6a, 0, 6, 1.6); scene.add(chem);

// ---------- герои ----------
const HK = new PovActor(scene, hankPreset(), { name: 'HANK', seed: 3 }), DV = new PovActor(scene, devPreset(), { name: 'DEV', seed: 5 }), ALL = [HK, DV];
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
  HID(E.fall2, DUR),
]);
DV.track([
  HID(0, E.cage),
  { t0: E.cage, t1: E.cage_open + .4, stand: [-.75, 27.4], look: 'camera', cut: true },
  { t0: E.cage_open + .4, t1: E.walk2 - 2.5, walk: [[-.75, 27.4], [.9, 24], [1.0, 19], [.7, 15.6]] },
  { t0: E.walk2 - 2.5, t1: ls(7) + .5, stand: [.7, 15.6], look: [-1.25, 14.6] },
  { t0: ls(7) + .5, t1: E.chalk, walk: [[.7, 15.6], [1.0, 9], [1.45, 3.4]] },
  { t0: E.chalk, t1: le(8) + .4, stand: [1.45, 3.4], look: CHALK },
  { t0: le(8) + .4, t1: E.fall, stand: [1.45, 3.4], look: [-.6, 4.6] },
  HID(E.fall, E.ring),
  { t0: E.ring, t1: E.fall2, sit: [.75, 3.0], seatY: .05, look: SLAB, cut: true },
  HID(E.fall2, DUR),
]);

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
const HOOKP = [7.8, 1.25, -43.2];
k(0, HOOKP, [12.8, .9, -49.4]); k(E.water, HOOKP, [10.2, .3, -45.6]); k(E.water + 1.6, HOOKP, [12.8, 1.0, -49.4]); k(E.knocks + .2, HOOKP, [6.4, 1.6, -41.6]); k(E.title - .001, HOOKP, [6.4, 1.7, -41.6]);
// клеть → доска жетонов → выход
const CAGE = [0, EYE, 30.9];
k(E.title, CAGE, [0, 1.5, 20]); k(E.cage, CAGE, [1.3, 1.45, 26.6]); k(ls(1) + 1.0, CAGE, [2.0, 1.45, 26.1]); k(le(1) + .3, CAGE, [1.3, 1.45, 26.6]);
along(E.cage_open + 1.8, E.walk2 + .4, [[0, 30.9], [0, 27.5], [.1, 22], [.2, 18.2]], { drop: .15, ahead: 3 });
// шутки на ходу: держим говорящего (lookHook), конус крупно, труба
const W2 = [.2, EYE, 18.2];
k(E.walk2 + 1.0, W2, [-1.4, 1.3, 14.6]); k(ls(6) + .3, W2, [-1.85, 1.25, 14.05]); k(le(6), W2, [-1.85, 1.25, 14.05]); k(E.pipe + .4, W2, [1.75, 2.55, 14.6]); k(ls(7) + 1.4, W2, [1.75, 2.55, 13.0]); k(le(7) - 1.2, W2, [-1.25, 1.4, 14.6]);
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
along(E.go + 3.3, E.look_back - .2, [[-.9, 1.0], [-1.5, -2], [-1.5, -8]], { drop: .25 });
// 5 · трос: оглянуться на две лампы, вперёд, удар сзади — второй обвал
k(E.look_back + .9, [-1.5, EYE, -8], [-.5, 1.3, 3.5]); k(E.rope2 - .4, [-1.5, EYE, -8], [-.5, 1.3, 3.5]); k(E.rope2 + .3, [-1.5, EYE, -8], [-1.2, 1.4, -14]);
along(E.rope2 + .4, E.fall2, [[-1.5, -8], [-1.5, -16]], { drop: .25 });
k(E.fall2 + .15, [-1.5, EYE - .15, -16.1], [-1.2, 1.2, -20]); k(E.fall2 + 1.4, [-1.5, 1.35, -16.2], [-.6, 1.0, -11]); k(E.later1 - .001, [-1.5, 1.35, -16.2], [-.6, 1.2, -11]);
along(E.later1, E.water_in, [[-1.45, -31], [-1.4, -33.3], s2(1), s2(2)], { drop: .2 });
along(E.water_in, E.flicker, [s2(2), s2(3.5)], { drop: .45 });                                     // в воде — смотрит под ноги
along(E.flicker, E.lamp_dies, [s2(3.5), s2(5)], { drop: .2 });
// 6 · темнота: стоит, крутит головой, идёт не туда, конус говорит «обратно», назад, вагонетка на ощупь, обход
const DK = [...s2(5)]; k(E.dark_still + 1.5, [DK[0], EYE, DK[1]], [s2(9)[0] - 1, 1.6, s2(9)[1] + 1]); k(E.dark_still + 4, [DK[0], EYE, DK[1]], [s2(9)[0] + 1, 1.4, s2(9)[1] - 1]); k(E.turn_wrong, [DK[0], EYE, DK[1]], [s2(9)[0], 1.5, s2(9)[1]]);
k(E.turn_wrong + 1.6, [DK[0], EYE, DK[1]], [s2(0)[0], 1.4, s2(0)[1]]); along(E.turn_wrong + 1.7, E.feel_wrong, [s2(5), s2(2.6)], { drop: .3, ahead: 1.5 });
const FW = s2(2.6); k(E.feel_wrong + 1, [FW[0], EYE, FW[1]], [s2(2, -1.9)[0], 1.3, s2(2, -1.9)[1]]); k(E.turn_back - .2, [FW[0], EYE, FW[1]], [s2(2, -1.9)[0], 1.3, s2(2, -1.9)[1]]);
k(E.turn_back + 1.4, [FW[0], EYE, FW[1]], [s2(8)[0], 1.5, s2(8)[1]]); along(E.turn_back + 1.5, E.dark_walk + 4.5, [s2(2.6), s2(5), s2(7.6)], { drop: .2, ahead: 1.5 });
const CT = s2(7.6); k(E.cart + .6, [CT[0], 1.35, CT[1]], [s2(9, 0)[0], .8, s2(9, 0)[1]]); k(E.cart + 1.5, [CT[0], 1.3, CT[1]], [s2(9, .7)[0], .85, s2(9, .7)[1]]); k(E.cart_past - .6, [CT[0], 1.35, CT[1]], [s2(9, -.4)[0], .9, s2(9, 0)[1]]);   // голова идёт за руками по тележке
along(E.cart_past, E.search, [s2(7.6), s2(8.2, .4), s2(9.8, .3), s2(11)], { drop: .25, ahead: 1.4 });   // обход тележки, обратно к тросу
along(E.search, E.chem2, [s2(11), HOOK_XZ], { drop: .2 });
// химсвет: кадр хука повторяется
k(E.chem2_snap, HOOKP, [12.5, .9, -49.4]); k(E.hook2 + .6, HOOKP, [12.5, 1.0, -49.4]); k(E.fork, HOOKP, [12.5, 1.2, -49.4]);   // кадр хука — и сразу дальше
// развилка: табличка OLD WORKINGS слева, трос уходит вправо в D3
along(E.fork, E.choice2, [HOOK_XZ, [11.2, -46.0], [12.4, -47.0]], { drop: .1 });
const FK = [12.6, EYE, -47.0]; k(E.choice2 + .6, FK, [11.0, 1.9, -50.7]); k(E.choice2 + 2.4, FK, [11.0, 1.9, -50.7]); k(E.choice2 + 3.6, FK, [12.4, 1.3, -56]); k(E.choice2 + 5.2, FK, [11.0, 1.9, -50.7]); k(E.memory + .4, FK, [12.1, 1.3, -50]); k(E.take_rope, FK, [12.4, 1.3, -56]);
along(E.take_rope + .1, E.later2 + .2, [[12.4, -47.0], [12.5, -50], [12.5, -57]], { drop: .2 });
k(E.later2 + .599, [12.5, EYE, -57], [12.5, 1.4, -64]);
along(E.later2 + .6, E.diamond, [[12.5, -93.2], [12.5, -94.4]], { drop: .25, ahead: 2 });
const CA = [12.5, EYE, -94.4]; k(E.diamond + 1.0, CA, [12.1, 1.25, -96]); k(E.cache, CA, [12.1, 1.25, -96]);
const SW = [12.5, 1.2, -95.6]; k(E.swap, SW, [12.6, .7, -96.4]); k(E.swap + 1.4, SW, [12.2, .85, -96.9]); k(E.swap + 2.6, SW, [12.6, .65, -96.3]);   // взгляд: ящик → руки
k(E.swap_end, SW, [12.6, .9, -96.4]);
k(E.see_mark + .8, [12.5, EYE, -95.4], [11.9, 1.75, -94.6]); k(E.mark_read + 1.2, [12.4, EYE - .08, -95.25], [11.9, 1.55, -94.6]);   // тянется к надписи — шаг ближе k(le(31) + .2, [12.4, EYE - .08, -95.25], [11.9, 1.55, -94.6]);
k(E.chamber_light + 1.6, [12.4, EYE - .08, -95.25], [13.6, 1.4, -128]); k(E.part2_end, [12.4, EYE - .08, -95.25], [13.6, 1.4, -128]);
// ===== ЧАСТЬ 3 =====
// 8 · камера 7: подойти, открыть дверь, войти, закрыть, маску долой, телефон
k(E.later3 - .01, [12.6, EYE, -96.4], [13.6, 1.4, -128]);   // шаг к свету — и затемнение
k(E.later3, [13.9, EYE, -121.5], [14, 1.3, -126.3]); k(E.door, [14.1, EYE, -125.2], [14.3, 1.25, -126.3]);   // идёт к двери, глаза на ручке
k(E.door + .4, [14.1, EYE, -125.2], [14.4, 1.1, -126.3]); k(E.inside - .1, [14.1, EYE, -125.2], [14, 1.5, -130]);
along(E.inside, E.door_close - .2, [[14.1, -125.2], [14.0, -127.4]], { drop: .05 });
const IN = [14.0, EYE, -127.4]; k(E.door_close + .5, IN, [14.2, 1.3, -126.3]); k(E.mask_off - .1, IN, [14.2, 1.35, -126.3]);
k(E.mask_off + 1.0, IN, [14.0, 2.4, -130]); k(E.see_phone, IN, [14.0, 1.7, -131]); k(E.see_phone + .7, IN, [12.3, 1.5, -129]);
along(E.see_phone + .75, E.handset + .4, [[14.0, -127.4], [12.85, -128.9]], { drop: .05, ahead: .8 });
const PHC = [12.85, EYE, -128.9]; k(E.handset + .7, PHC, [12.3, 1.5, -129]); k(ls(33) + 1, PHC, [12.4, 1.25, -130.5]); k(ls(33) + 4, PHC, [13.5, 1.45, -131.5]); k(ls(33) + 7, PHC, [12.6, 1.3, -130]);
k(le(34), PHC, [12.3, 1.45, -129]); k(E.static + .6, PHC, [12.3, 1.5, -129]); k(E.hang + .8, PHC, [13.8, 1.6, -133.4]); k(E.see_gauge, PHC, [13.8, 1.6, -133.4]);
// 9 · манометр, труба уходит назад к 23-4, выбор, клапан
along(E.see_gauge, E.pipe_look - .6, [[12.85, -128.9], [13.6, -131.9]], { drop: .05, ahead: .8 });
const GA = [13.6, EYE, -131.9]; k(E.pipe_look - .3, GA, [13.8, 1.6, -133.45]); k(E.pipe_look + 1.2, GA, [14.5, 2.2, -130]); k(E.choice3, GA, [14.5, 2.15, -127]);
k(E.choice3 + 2.5, GA, [13.8, 1.6, -133.45]); k(E.choice3 + 4.5, GA, [14.5, 2.15, -127.5]); k(E.choice3 + 5.2, GA, [14.5, 1.3, -133.4]);
const VA = [14.42, 1.5, -132.8]; k(E.valve + .3, VA, [14.5, 1.25, -133.4]); k(E.hiss + .5, VA, [13.8, 1.6, -133.45]); k(E.hiss + 1.2, VA, [14.5, 2.15, -130]);
// 10 · стук по трубе, ухо к трубе, ответ
const KN = [14.42, EYE, -131.45]; k(E.knock3, KN, [14.5, 2.1, -131.6]); k(E.wait, KN, [14.5, 2.1, -131.6]); k(E.wait + 1.6, [14.4, 1.95, -131.5], [14.5, 2.15, -128]); k(E.answer, [14.42, 1.98, -131.55], [14.5, 2.15, -127.5]); k(E.answer + 1.2, [14.44, 2.0, -131.6], [14.5, 2.12, -127.8]);
k(E.fourth + .4, [14.44, 2.0, -131.6], [14.5, 2.1, -128]); k(le(36), [14.35, EYE - .05, -131.5], [14.3, 1.9, -127]); k(DUR, [14.35, EYE - .05, -131.5], [14.3, 1.85, -127]);
F.camKeys(K.sort((a, b) => a[0] - b[0]));
for (let i = 1; i < K.length; i++) if (K[i][0] - K[i - 1][0] < .02 && Math.hypot(K[i][1][0] - K[i - 1][1][0], K[i][1][2] - K[i - 1][1][2]) > .5) CUTS.push(K[i][0]);
CUTS.push(E.later3, E.later1, E.later2 + .1, E.later2 + .6);   // под чёрным   // переходы «позже» — под чёрным
CUTS.sort((a, b) => a - b); F.camCuts(CUTS);
const lookOK = t => R(t, E.valve - .3, E.hiss + .6) || R(t, E.mask_off + .9, E.see_phone + .2) || R(t, E.chalk_give, E.pocket + .4) || R(t, E.water_in, E.flicker) || R(t, E.feel_wrong, E.turn_back) || R(t, E.cart, E.cart_past + 2) || R(t, E.diamond, E.see_mark) || R(t, E.fall2, E.later1) || R(t, E.water - .3, E.water + 1.8) || R(t, E.crack, E.ring + 3) || R(t, ls(16) - .3, ls(16) + 1.6) || R(t, E.give, E.give + 1.6) || R(t, E.see_dev - .2, E.see_dev + 2) || R(t, E.choice1, E.choice1_end);
F.downOK(lookOK); F.upOK(t => R(t, E.mask_off, E.see_phone + .4) || R(t, E.pipe_look, E.choice3 + 6) || R(t, E.hiss + 1, DUR) || R(t, E.see_mark, le(31) + .5) || R(t, E.choice2, E.choice2_end + 6) || R(t, E.pipe, ls(7) + 2) || R(t, E.look_up, le(19)) || R(t, E.ring, le(14) + .5));

// второй завал позади (часть 2): груда камней поперёк выработки
const fall2G = new THREE.Group(); { const m = new THREE.MeshStandardMaterial({ color: '#5a5148', roughness: 1 }); let sd = 7; const rr = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 90; i++) { const r = .15 + rr() * .45, g = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), m); const h = rr(); g.position.set((rr() - .5) * 4.2, r * .6 + (1 - Math.abs(rr() - .5) * 2) * 2.4 * h, -11.5 + (rr() - .5) * 2.2); g.rotation.set(rr() * 3, rr() * 3, 0); g.castShadow = true; fall2G.add(g); } }
fall2G.visible = false; scene.add(fall2G);
const capFill = new THREE.PointLight(0xffd9a8, 0, 9, 1.2); scene.add(capFill);
const touchL = new THREE.PointLight(0x8fa6c8, 0, 1.6, 2); scene.add(touchL);   // в темноте: едва видно то, что под руками (глаз привык)   // рассеянный свет своей лампы: стены и кровля рядом видны
// свет камеры 7 вдали: белое пятно в проёме (сквозь туман)
const doorGlow = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,250,1)'); gr.addColorStop(.25, 'rgba(230,240,255,.55)'); gr.addColorStop(1, 'rgba(200,220,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), fog: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sp.position.set(13.6, 1.3, -124); sp.scale.set(1.2, 2.3, 1); sp.visible = false; scene.add(sp); return sp; })();
// ---------- декорация и свет по времени ----------
function setAt(t) {
  const z = zone(t);
  S.setFall(t >= E.fall); Pp.gate.position.y = 2.7 * sp(t, E.cage_open - .6, E.cage_open + 1.0);   // решётка уезжает вверх со звуком, клеть остаётся
  S.setWork(z === 'shift' ? 1 - .25 * sp(t, E.dust, E.crack) * (.5 + .5 * Math.sin(t * 23)) : 0);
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
  S.setDoor(t < E.later3 ? 0 : sp(t, E.door + .3, E.door + 1.4) * (1 - sp(t, E.door_close + .2, E.door_close + 1.0))); S.setNeedle(t < E.hiss ? .95 : .95 - .25 * sp(t, E.hiss, DUR));
  if (z === 'chamber') { S.setFog('#0c0e10', .02); S.setDust(.12, [c.x, 0, c.z]); S.setChamber(t < E.inside ? 2.2 : 4.5); }   // внутри — ровный белый свет doorGlow.material.opacity = sp(t, E.chamber_light, E.chamber_light + 2);
  // своя лампа: тёплый свет; в части 2 мигает и гаснет — дальше только руки и звук
  const flick = R(t, E.flicker, E.lamp_dies) ? (Math.sin(t * 37) > .3 - (t - E.flicker) * .25 ? 1 : .08) * (1 - .4 * sp(t, E.flicker, E.lamp_dies)) : 1;
  { const c3 = F.camAt(t); capFill.position.set(c3.x, c3.y + .25, c3.z); capFill.intensity = z === 'rope' ? 3.2 * flick : 0; }
  touchL.position.set(Pp.cart.x, 1.6, Pp.cart.z + .3); touchL.intensity = R(t, E.cart, E.cart_past + 1) ? .9 * sp(t, E.cart, E.cart + 1.2) * (1 - sp(t, E.cart_past, E.cart_past + 1)) : 0;
  F.torch(z === 'hook' || z === 'dark' || z === 'green' || z === 'chamber' ? 0 : z === 'shift' ? 2.5 : z === 'rope' ? 16 * flick : (t < E.ring ? 0 : 3.2 * sp(t, E.ring, E.ring + 1.2) * flick));
  for (const A of ALL) A.glow(z === 'shift' ? .12 : .02);
  { const c2 = F.camAt(t); for (const A of ALL) { const q = A.pos(t); const d = q.hidden ? 9 : Math.hypot(q.x - c2.x, q.z - c2.z); A.lampK(z === 'hook' || z === 'dark' || z === 'green' ? 0 : Math.max(.25, Math.min(1, (d - 1.0) / 2.2))); } }   // лампа в упор не выжигает руки и лицо
}
// ---------- реквизит в руках ----------
const chemStick = new THREE.Mesh(new THREE.CylinderGeometry(.009, .009, .15, 12), new THREE.MeshBasicMaterial({ color: '#8dff9e' }));
const scsrMat = new THREE.MeshStandardMaterial({ color: '#c9661f', roughness: .5, metalness: .2 }), scsrTop = new THREE.MeshStandardMaterial({ color: '#9aa0a2', roughness: .35, metalness: .7 });
const scsr = () => { const g = new THREE.Group(); g.scale.setScalar(.55); const b = new THREE.Mesh(new THREE.BoxGeometry(.1, .14, .07), scsrMat), lid = new THREE.Mesh(new THREE.BoxGeometry(.104, .025, .074), scsrTop); lid.position.y = .08; g.add(b, lid); return g; };
const PROPS = { chem: chemStick, s1: scsr(), s2: scsr() }; let propsOn = false;
const chalkP = new THREE.Mesh(new THREE.CylinderGeometry(.007, .007, .06, 10), new THREE.MeshStandardMaterial({ color: '#eeeae0', roughness: .9 }));
const HW1 = scsr(), HW2 = scsr(), HWC = chalkP.clone(); scene.add(HW1, HW2, HWC);   // в руке у Хэнка — до передачи
const handsetP = new THREE.Mesh(new THREE.CapsuleGeometry(.03, .16, 4, 10), new THREE.MeshStandardMaterial({ color: '#141414', roughness: .45 })), HWH = handsetP.clone(); HWH.position.set(12.4, 1.6, -128.95); scene.add(HWH);
const TAKE = E.give + .1, TAKEC = E.chalk_give + .2;   // миг, когда пальцы сомкнулись на предмете
function hankHand(t, dx = 0) { const q = HK.pos(t), c = F.camAt(t), d = new THREE.Vector3(c.x - q.x, 0, c.z - q.z).normalize(), sd = new THREE.Vector3(-d.z, 0, d.x); return [q.x + d.x * .42 + sd.x * dx, 1.08, q.z + d.z * .42 + sd.z * dx]; }
function propsAt(t) { const L = F.handGroup('L'), Rg = F.handGroup('R'); if (!L || !Rg) return;
  if (!propsOn) { propsOn = true; chemStick.rotation.z = Math.PI / 2; chemStick.position.set(0, .07, .035); Rg.add(chemStick); PROPS.s1.position.set(0, .07, .06); PROPS.s1.rotation.x = .3; L.add(PROPS.s1); PROPS.s2.position.set(0, .07, .06); PROPS.s2.rotation.x = .3; Rg.add(PROPS.s2); chalkP.position.set(0, .07, .03); chalkP.rotation.z = Math.PI / 2; Rg.add(chalkP); handsetP.position.set(0, .07, .04); handsetP.rotation.z = Math.PI / 2; Rg.add(handsetP); }
  chalkP.visible = R(t, TAKEC, E.pocket + .5); handsetP.visible = R(t, E.handset + .15, E.hang + .25); HWH.visible = !handsetP.visible;
  { const a = hankHand(t, -.1), b = hankHand(t, .1), c = hankHand(t, 0); HW1.position.set(...a); HW2.position.set(...b); HWC.position.set(...c); HW1.visible = HW2.visible = R(t, E.give - 1.2, TAKE); HWC.visible = R(t, E.chalk_give - .8, TAKEC); }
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
  const A = makeArms({ ropes });
  const ropeNear = (t, ahead = .45) => { const c = F.camAt(t), P = new THREE.Vector3(c.x, 0, c.z); let b = null, bd = 9; for (const [a, z] of ropes) { const ab = z.clone().sub(a), L = ab.length(); ab.normalize(); const u = THREE.MathUtils.clamp(P.clone().sub(a).dot(ab), 0, L), q = a.clone().addScaledVector(ab, u), d = Math.hypot(q.x - P.x, q.z - P.z); if (d < bd) { bd = d; const fw = new THREE.Vector3(c.lx - c.x, 0, c.lz - c.z).normalize(); b = q.addScaledVector(ab, ahead * (Math.sign(ab.dot(fw)) || 1)); } } return b; };
  const CHEM = { kind: 'at', p: [.13, -.13, -.38], palm: [-.6, .2, -.5], pose: 'grip' };
  const MOUTH = sd => ({ kind: 'at', p: [sd * .045, -.15, -.21], palm: [-sd * .85, 0, -.3], pose: 'grip' });
  const cart = Pp.cart, CR = [[cart.x - .35, 1.12, cart.z + .2], [cart.x - .1, 1.15, cart.z + .35], [cart.x + .25, 1.12, cart.z + .3]];
  const CN = () => { const c = ropeNear(E.feel_wrong + .6, .2); return [[c.x, c.y + .02, c.z], [c.x, c.y + .05, c.z]]; };   // считается при первом кадре — камера уже настроена
  const MARK = [11.88, 1.72, -94.7];
  const handle = t => { const d = Pp.chDoor; d.updateMatrixWorld(true); return d.localToWorld(new THREE.Vector3(.95, 0, .07)).toArray(); };
  const VALV = (t, ph = 0) => { const c = Pp.valve.position, a = ph + 1.2 - 2.4 * sp(t, E.valve + .3, E.hiss + .2); return [c.x + .12 * Math.cos(a), c.y + .12 * Math.sin(a), c.z + .05]; };
  const KNOCK = t => { const u = t - E.knock3; const k = u > 0 && u < 1.7 ? Math.max(0, 1 - Math.abs(((u % .55) - .18) / .18)) : 0; return [14.48, 2.0 + .06 * (1 - k), -131.55]; };
  const tapHelmet = t => [.12, .15 + .025 * Math.abs(Math.sin(t * 9)), -.12];
  A.track('L', [
    { t0: 0, kind: 'rope', tremble: .5 },
    { t0: E.title - .3, kind: 'off', tr: .3 },
    { t0: E.crawl, kind: 'at', p: [-.17, -.42, -.44], palm: [0, -1, .1], pose: 'open', tr: .5 },
    { t0: E.see_dev, kind: 'off' },
    { t0: E.give - .45, kind: 'world', p: t => hankHand(t, -.1), palm: [0, 1, 0], pose: 'grip', grab: true, tr: .55 },
    { t0: E.give + 1.0, kind: 'at', p: [-.1, -.29, -.36], palm: [.3, .7, -.2], pose: 'grip', tr: .6 },
    { t0: E.choice1, kind: 'off', tr: .6 },
    // часть 2
    { t0: E.mask, ...MOUTH(-1), tr: .6 },
    { t0: E.mask_on + .4, kind: 'off', tr: .5 },
    { t0: E.go + .4, kind: 'rope', tr: .7 },
    { t0: E.fall2, kind: 'at', p: [-.11, -.06, -.28], palm: [0, 0, -1], pose: 'open', tr: .16 },     // вздрогнул: руки к лицу
    { t0: E.fall2 + 1.4, kind: 'rope', tr: .7 },
    { t0: E.lamp_dies + .4, kind: 'search', tremble: .6, tr: .8 },
    { t0: E.turn_wrong + 1.6, kind: 'rope', tremble: .5, tr: .7 },
    { t0: E.turn_back + .2, kind: 'search', tremble: .6, tr: .5 },
    { t0: E.turn_back + 1.5, kind: 'rope', tremble: .5, tr: .7 },
    { t0: E.cart, kind: 'feel', pts: CR, palm: [0, 1, 0], dur: 1.8, tremble: .6, tr: .4 },
    { t0: E.cart_past, kind: 'rope', tremble: .4, tr: .8 },
    { t0: E.chem2 - .1, kind: 'at', p: [-.02, -.14, -.34], palm: [1, 0, -.2], pose: 'grip', tr: .3 },   // обе руки гнут химсвет
    { t0: E.chem2_snap + .4, kind: 'rope', tr: .7 },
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
    { t0: E.valve - .5, kind: 'world', p: t => VALV(t, Math.PI), palm: [0, 0, -1], pose: 'grip', grab: true, tr: .5 },
    { t0: E.hiss + .3, kind: 'off', tr: .6 },
    { t0: E.fourth + .4, ...MOUTH(-1), pose: 'open', tr: .4 },
    { t0: le(36) + .3, kind: 'off', tr: .6 },
  ]);
  A.track('R', [
    { t0: 0, kind: 'off' },
    { t0: E.chem_snap - 1.0, kind: 'pocket', tr: .3 },
    { t0: E.chem_snap - .45, ...CHEM, tr: .4 },
    { t0: E.title - .3, kind: 'off', tr: .3 },
    { t0: E.crawl + .25, kind: 'at', p: [.17, -.42, -.48], palm: [0, -1, .1], pose: 'open', tr: .5 },
    { t0: E.see_dev, kind: 'off' },
    { t0: ls(16) - .2, kind: 'world', p: [SLAB[0], .55, SLAB[1]], palm: [0, -1, 0], pose: 'claw', tr: .35 },   // хватается за камень
    { t0: ls(17) + .15, kind: 'low', tr: .45 },                                                                // отдёрнул
    { t0: ls(17) + 1.4, kind: 'off' },
    { t0: E.give - .45, kind: 'world', p: t => hankHand(t, .1), palm: [0, 1, 0], pose: 'grip', grab: true, tr: .55 },
    { t0: E.give + 1.0, kind: 'at', p: [.1, -.29, -.36], palm: [-.3, .7, -.2], pose: 'grip', tr: .6 },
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
    { t0: E.lamp_dies + .4, kind: 'search', tremble: .6, tr: .7 },
    { t0: E.turn_wrong + 1.6, kind: 'low', tremble: .5 },
    { t0: E.feel_wrong, kind: 'feel', pts: CN, palm: [0, 1, 0], pose: 'cup', dur: 1.4, tremble: .7, tr: .5 },   // пальцы читают конус
    { t0: E.turn_back + .2, kind: 'search', tremble: .6, tr: .5 },
    { t0: E.turn_back + 1.5, kind: 'low', tremble: .4 },
    { t0: E.cart + .3, kind: 'feel', pts: CR.slice().reverse().map(p => [p[0] + .3, p[1], p[2] - .1]), palm: [0, 1, 0], dur: 1.6, tremble: .6, tr: .4 },
    { t0: E.cart_past + .6, kind: 'low', tremble: .4 },
    { t0: E.search, kind: 'pocket', tr: .5 },                                                                   // шарит: где химсвет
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
    { t0: E.handset - .3, kind: 'world', p: [12.4, 1.6, -128.95], palm: [-1, 0, 0], pose: 'grip', grab: true, tr: .45 },
    { t0: E.handset + .5, kind: 'at', p: [.23, -.04, .01], palm: [-1, 0, 0], pose: 'grip', tr: .5 },   // трубка у уха — рука за краем кадра
    { t0: E.hang, kind: 'world', p: [12.4, 1.6, -128.95], palm: [-1, 0, 0], pose: 'grip', tr: .5 },
    { t0: E.hang + .7, kind: 'low', tr: .4 },
    { t0: E.valve - .5, kind: 'world', p: t => VALV(t, 0), palm: [0, 0, -1], pose: 'grip', grab: true, tr: .5 },
    { t0: E.hiss + .3, kind: 'low', tr: .5 },
    { t0: E.knock3 - .4, kind: 'world', p: KNOCK, palm: [0, 1, 0], pose: 'fist', tr: .4 },
    { t0: E.wait, kind: 'world', p: [14.48, 2.06, -130.95], palm: [0, 1, 0], pose: 'open', tr: .7 },
  ]);
  return A;
})();
F.arms((t, c) => ARMS.eval(t, c)); window.ARMS_ = ARMS; window.F_ = F;   // окно — для проверки рук (out/ar.mjs)
// ---------- HUD ----------
function hudAt(t) {
  const o = {};
  if (zone(t) === 'hook') o.corner = 'AIR 0:0' + Math.max(1, 4 - Math.floor((t - E.start) / 2.4));
  if (t >= E.cage + .4 && t < E.cage + 4.8) o.plate = { text: 'LEVEL 23 · 700 m · 06:40', k: Math.min(1, (t - E.cage - .4) / .3, (E.cage + 4.8 - t) / .4) };
  if (t >= E.count + 2) o.corner = 'AIR ' + (t < E.give ? '3 × 1:00' : '0:58');
  if (t >= E.mask_on) { const m = Math.round(t < E.later1 ? lerpKeys(t, [[E.mask_on, 58], [E.later1, 49]]) : t < E.lamp_dies ? lerpKeys(t, [[E.later1 + 1.6, 41], [E.lamp_dies, 33]]) : t < E.chem2_snap ? lerpKeys(t, [[E.lamp_dies, 33], [E.chem2_snap, 5]]) : t < E.swap_end ? lerpKeys(t, [[E.chem2_snap, 4], [E.swap_end - .1, 1]]) : 59); o.corner = 'AIR 0:' + String(m).padStart(2, '0'); }
  if (t >= E.mask_off + .5) delete o.corner;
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
const SPK = { HANK: HK, DEV: DV }, SKIP = ['l009', 'l011', 'l031', 'm025', 'l032', 'l033', 'l034', 'l035', 'l036'];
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
window.QA = () => { for (const f of [30, 900]) frame(f); return runQA({ dur: DUR, cuts: CUTS, obstacles: [], camAt: F.camAt, actors: ALL, looseDown: lookOK, upOK: t => R(t, E.pipe, ls(7) + 2) || R(t, E.look_up - .5, le(19) + .5) || R(t, E.ring, le(14) + .5) || R(t, E.see_mark, le(31) + .5) || R(t, E.mask_off, E.see_phone + .4) || R(t, E.pipe_look, E.choice3 + 6) || R(t, E.hiss + 1, DUR) }); };
if (!location.search.includes('render')) frame(Number(new URLSearchParams(location.search).get('f') || 600));
