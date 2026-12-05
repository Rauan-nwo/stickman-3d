// E003 «2,300 Feet Down» — постановка по шот-листу v2 (shotlist_ru.html). Часть 1: хук … выбор 1.
// Время — из timeline.json (E — события, LN — реплики). Камера = глаза Кэла. Кадр — чистая функция времени.
import * as THREE from 'three';
import { hank as hankPreset, dev as devPreset } from 'engine';
import { buildMine } from './set_mine.js';
import { PovActor } from '../kit/actor.js';
import { createPov } from '../kit/pov.js';
import { runQA } from '../kit/qa.js';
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
const zone = t => (t < E.title ? 'hook' : t < E.fall ? 'shift' : 'after');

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
  { t0: E.count + 1.0, t1: DUR, stand: [-.75, 3.9], look: 'camera', close: true },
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
  { t0: E.ring, t1: DUR, sit: [.75, 3.0], seatY: .05, look: SLAB, cut: true },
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
]);
DV.arms([
  [ls(2), le(2), { L: [-130, -500] }],
  [E.chalk - .3, E.chalk + .4, { R: [175, -650] }], ...scribble(E.chalk + .4, le(8) - .1),   // рисует мелом смайлик
  [E.ring + .3, DUR, { L: [-40, -330], R: [60, -340] }],                    // держится за ногу под плитой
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
k(E.choice1 + .6, STAND, [.75, .8, 3.0]); k(E.choice1 + 2.2, STAND, [-.4, 1.3, -8]); k(E.choice1 + 3.8, STAND, [.75, .8, 3.0]); k(E.choice1_end - .2, STAND, [-.75, 1.35, 3.9]); k(DUR, STAND, [-.75, 1.35, 3.9]);
F.camKeys(K.sort((a, b) => a[0] - b[0]));
for (let i = 1; i < K.length; i++) if (K[i][0] - K[i - 1][0] < .02 && Math.hypot(K[i][1][0] - K[i - 1][1][0], K[i][1][2] - K[i - 1][1][2]) > .5) CUTS.push(K[i][0]);
CUTS.sort((a, b) => a - b); F.camCuts(CUTS);
const lookOK = t => R(t, E.water - .3, E.water + 1.8) || R(t, E.crack, E.ring + 3) || R(t, ls(16) - .3, ls(16) + 1.6) || R(t, E.give, E.give + 1.6) || R(t, E.see_dev - .2, E.see_dev + 2) || R(t, E.choice1, E.choice1_end);
F.downOK(lookOK); F.upOK(t => R(t, E.pipe, ls(7) + 2) || R(t, E.look_up, le(19)) || R(t, E.ring, le(14) + .5));

// ---------- декорация и свет по времени ----------
function setAt(t) {
  const z = zone(t);
  S.setFall(t >= E.fall); Pp.gate.position.y = 2.7 * sp(t, E.cage_open - .6, E.cage_open + 1.0);   // решётка уезжает вверх со звуком, клеть остаётся
  S.setWork(z === 'shift' ? 1 - .25 * sp(t, E.dust, E.crack) * (.5 + .5 * Math.sin(t * 23)) : 0);
  S.setChem(0); chem.intensity = z === 'hook' ? .5 * sp(t, E.chem_snap, E.chem_snap + .25) : 0; const c = F.camAt(t); chem.position.set(c.x + .1, c.y - .3, c.z - .2);
  if (z === 'hook') { S.setFog('#06110a', .08); S.setDust(.25, [c.x, 0, c.z]); }
  else if (z === 'shift') { S.setFog('#0d0906', .035); S.setDust(t > E.dust ? .4 + .6 * sp(t, E.dust, E.crack) : .15, [-.4, 0, 4.4]); }
  else { const d = lerpKeys(t, [[E.fall, 1], [E.ring + 2, 1], [E.part1_end, .55]]); S.setFog('#2a241e', lerpKeys(t, [[E.fall, .32], [E.ring, .2], [E.crawl + 4, .1], [E.part1_end, .07]])); S.setDust(d, [0, 0, 4]); }
  F.torch(z === 'hook' ? 0 : z === 'shift' ? 2.5 : (t < E.ring ? 0 : 3.2 * sp(t, E.ring, E.ring + 1.2)));
  for (const A of ALL) A.glow(z === 'shift' ? .12 : .02);
  { const c2 = F.camAt(t); for (const A of ALL) { const q = A.pos(t); const d = q.hidden ? 9 : Math.hypot(q.x - c2.x, q.z - c2.z); A.lampK(z === 'hook' ? 0 : Math.max(.25, Math.min(1, (d - 1.0) / 2.2))); } }   // лампа в упор не выжигает руки и лицо
}
// ---------- реквизит в руках ----------
const chemStick = new THREE.Mesh(new THREE.CylinderGeometry(.009, .009, .15, 12), new THREE.MeshBasicMaterial({ color: '#8dff9e' }));
const scsrMat = new THREE.MeshStandardMaterial({ color: '#c9661f', roughness: .5, metalness: .2 }), scsrTop = new THREE.MeshStandardMaterial({ color: '#9aa0a2', roughness: .35, metalness: .7 });
const scsr = () => { const g = new THREE.Group(); g.scale.setScalar(.55); const b = new THREE.Mesh(new THREE.BoxGeometry(.1, .14, .07), scsrMat), lid = new THREE.Mesh(new THREE.BoxGeometry(.104, .025, .074), scsrTop); lid.position.y = .08; g.add(b, lid); return g; };
const PROPS = { chem: chemStick, s1: scsr(), s2: scsr() }; let propsOn = false;
function propsAt(t) { const L = F.handGroup('L'), Rg = F.handGroup('R'); if (!L || !Rg) return;
  if (!propsOn) { propsOn = true; chemStick.rotation.z = Math.PI / 2; chemStick.position.set(0, .07, .035); Rg.add(chemStick); PROPS.s1.position.set(0, .07, .06); PROPS.s1.rotation.x = .3; L.add(PROPS.s1); PROPS.s2.position.set(0, .07, .06); PROPS.s2.rotation.x = .3; Rg.add(PROPS.s2); }
  chemStick.visible = zone(t) === 'hook' && t > E.chem_snap - .1; PROPS.s1.visible = PROPS.s2.visible = R(t, E.give, E.choice1); }
// ---------- руки ----------
function handsAt(t) {
  const h = {};
  if (zone(t) === 'hook') { h.L = { pose: 'grip', at: [.2, .52], rot: -.9, tremble: .5 }; if (t > E.chem_snap - .3) h.R = { pose: 'grip', at: [.7, .92 - .1 * sp(t, E.chem_snap - .3, E.chem_snap + .4)], tremble: .3 }; }   // левая держит трос, правая поднимает химсвет
  else if (R(t, E.crawl, E.see_dev)) { h.L = { pose: 'open', at: [.3, 1.0] }; h.R = { pose: 'open', at: [.7, 1.0] }; }
  else if (R(t, ls(16) - .2, ls(17) + .5)) h.R = { pose: 'open', at: [.62 - .05 * sp(t, ls(17), ls(17) + .5), .9 + .08 * sp(t, ls(17), ls(17) + .5)] };
  else if (R(t, E.give, E.choice1)) { h.L = { pose: 'cup', at: [.36, 1.0] }; h.R = { pose: 'cup', at: [.64, 1.0] }; }
  F.hands(h);
}
// ---------- HUD ----------
function hudAt(t) {
  const o = {};
  if (zone(t) === 'hook') o.corner = 'AIR 0:0' + Math.max(1, 4 - Math.floor((t - E.start) / 2.4));
  if (t >= E.cage + .4 && t < E.cage + 4.8) o.plate = { text: 'LEVEL 23 · 700 m · 06:40', k: Math.min(1, (t - E.cage - .4) / .3, (E.cage + 4.8 - t) / .4) };
  if (t >= E.count + 2) o.corner = 'AIR ' + (t < E.give ? '3 × 1:00' : '0:58');
  if (t >= E.title && t < E.morning) o.title = { text: '2,300 FEET DOWN', sub: 'LEVEL 23 · 700 m', k: Math.min(1, (t - E.title) / .3, (E.morning - t) / .3) };
  if (t >= E.morning && t < E.title_end) o.title = { text: 'THAT MORNING', k: Math.min(1, (t - E.morning) / .3, (E.title_end - t) / .3) };
  if (t >= E.title - .3 && t < E.cage) o.black = 1;
  if (t >= E.fall + .1 && t < E.ring) o.black = Math.min(1, (t - E.fall - .1) / .15);
  if (t >= E.ring && t < E.ring + 1.4) o.black = 1 - (t - E.ring) / 1.4;
  if (t >= E.choice1 && t < E.choice1_end + 6) { const a = E.choice1, b = E.choice1 + 6; if (t < b) o.choice = { a: 'A — Stay with them. Wait for rescue.', b: 'B — Go. The phone in Chamber 7.', k: (t - a) / (b - a), pick: t > b - .9 ? 'b' : null }; }
  F.hud(t, o);
}
// ---------- взгляд на говорящего ----------
const SPK = { HANK: HK, DEV: DV }, SKIP = ['l009', 'l011'];
const headOf = (A, t) => { const p = A.pos(t); return p.hidden ? null : [p.x, (p.y || 0) + (p.sitting || p.sit ? .75 : 1.35), p.z]; };
const TALK = Object.entries(LN).filter(([id]) => !SKIP.includes(id)).map(([id, l]) => [l.t - .3, l.t + l.dur, l.who]);
F.lookHook((t, P) => { if (zone(t) !== 'shift' && t < E.ring + 2) return null; if (R(t, E.pipe, ls(7) + 2) || R(t, ls(6), le(6)) || R(t, E.look_up, le(19)) || R(t, E.give, E.give + 1.6) || R(t, E.choice1, E.choice1_end + .2)) return null;
  for (const [a, b, who] of TALK) if (t > a - .6 && t < b + .6) { const w = sp(t, a - .6, a) * (1 - sp(t, b, b + .6)) * .85; const A = who === 'YOU' ? null : SPK[who]; let best = null;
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
window.QA = () => { for (const f of [30, 900]) frame(f); return runQA({ dur: DUR, cuts: CUTS, obstacles: [], camAt: F.camAt, actors: ALL, looseDown: lookOK, upOK: t => R(t, E.pipe, ls(7) + 2) || R(t, E.look_up - .5, le(19) + .5) || R(t, E.ring, le(14) + .5) }); };
if (!location.search.includes('render')) frame(Number(new URLSearchParams(location.search).get('f') || 600));
