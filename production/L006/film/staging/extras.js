// staging/extras.js — помощники локаций L006 и проверочные расстановки (RECIPES): каждая локация с тремя главными героями в масштабе сцены.
// Используют: tools/sheets.mjs (листы locations_*.png), entries/test (проверочная сборка). Постановка фильма берёт отсюда помощники:
//   sit(M, C, seat, o) / stand(M, C, spot, o) — герой в точке разметки (сидящий: кисти на столешнице, корпус за столом);
//   onTable(M, v, P, fn) — предмет на столешнице (между маской стола и руками; в 2,5D — на глубине столешницы);
//   garageLamp, dinerSign, glassRoom (секретари за стеклом), execShadow, inWindows, zooFrame.
// Вид v — плоский {cx, cy, k} или 2,5D-камера (M.L.move(...)): помощники понимают оба.
import { toS, plate, glowSpot, W, H } from './common.js';
import { BY_NAME } from './locs.js';
import { setPerson } from './kit.js';
import { person, chad, steve, javed, javedPack, secretary, camcorder, shadowFig, torsoFig, ratDraw, garageShade, anon, ANON, SUITS } from '../chars_L6.js';
import { cappuccino, crt, keyboard, sticksPlate, sticksPlateTop, cup, dealPapers, letterHeld, PAL6 } from '../props_L6.js';
import { camcorder2005 } from 'engine/templates/ytplayer.js';

setPerson(person);   // герои локаций — person() облика «Garage 2005» (chars_L6.js)
const INK = '#1a1210', TAU = Math.PI * 2;
const memo = new Map(); export const hero = (fn, key) => { const k = key || fn.name; if (!memo.has(k)) memo.set(k, fn()); return memo.get(k); };
export const C3 = () => ({ chad: hero(chad), steve: hero(steve), javed: hero(javed), javedPack: hero(javedPack) });
const tabY = (M, seat) => M.meta.hands[seat][0][1];                       // строка кистей на столешнице
// сидящий за столом: кисти на столешнице (L.hands), ноги скрыты столом
export const sit = (M, C, seat, o = {}) => ({ C, ...M.L.seat(seat), ...(M.meta.hands[seat] ? M.L.hands(seat) : {}), view: 'threeQuarter', facing: 1, pose: { legs: [] }, keys: [[0, 'calm']], sp: '', ...o });
export const stand = (M, C, spot, o = {}) => ({ C, ...M.L.stand(spot), view: 'threeQuarter', facing: 1, keys: [[0, 'calm']], sp: '', ...o });
// предмет на столешнице: fn(ctx, x, y, s) — экранная точка опоры и масштаб
export const onTable = (M, v, P, fn) => ({ y: 5000.5, z: 2.195, draw: (ctx, res, V) => { const vv = V ? V(P, M.L.rig.depthAt('deskTop', P[0], P[1])) : v, S = toS(vv, P); fn(ctx, S[0], S[1], vv.k); } });
// вид для рисования у точки плейта (плоский — как есть; 2,5D — по глубине z)
const at = (M, v, V, P, z) => (V ? V(P, z) : v);

// ---------- гараж: подвесная лампа (на плейте её нет — рисуется кодом, качается 0.19 Гц) ----------
export function garageLamp(ctx, vv, t) { const a = .05 * Math.sin(TAU * t / 5.2), ax = 900, ay = -60, Lh = 190, P = toS(vv, [ax, ay]), k = vv.k;
  ctx.save(); ctx.translate(P[0], P[1]); ctx.scale(k, k); ctx.rotate(a); ctx.lineJoin = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, Lh); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-14, Lh - 6, 28, 22, 5); ctx.fillStyle = '#5a3a2a'; ctx.fill(); ctx.stroke();
  const g = ctx.createLinearGradient(-90, 0, 90, 0); g.addColorStop(0, '#d0683a'); g.addColorStop(.55, PAL6.terracotta); g.addColorStop(1, '#7a321c');
  ctx.beginPath(); ctx.moveTo(-30, Lh + 14); ctx.lineTo(30, Lh + 14); ctx.lineTo(92, Lh + 84); ctx.lineTo(-92, Lh + 84); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, Lh + 84, 92, 12, 0, 0, TAU); ctx.fillStyle = '#ffe6a8'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
  const B = toS(vv, [ax - Math.sin(a) * (Lh + 84), ay + Math.cos(a) * (Lh + 84)]); glowSpot(ctx, B[0], B[1] + 30 * k, 300 * k, '255,196,120', .3); }
// ---------- парковка: нейтральная вывеска (текст кодом на пустом световом коробе плейта) ----------
export const dinerSign = (ctx, v, M) => M.plane(ctx, v, 'sign', (x, w, h) => { x.fillStyle = '#b03c24'; x.font = `bold ${Math.round(h * .66)}px Verdana, Arial`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('DINER 24h', w / 2, h * .54); });
// ---------- переговорная: секретари за стеклом (обрезаны стеклом и своими столами), блик стекла ----------
export function glassRoom(ctx, v, t, M, secs = [['s0', 0, 'happy'], ['s1', 1, 'smile']]) { const m = M.meta, im = M.L.A()?.plate; if (!im) return;
  const clip = polys => { ctx.beginPath(); for (const P of polys) { P.map(q => toS(v, q)).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); } ctx.clip(); };
  ctx.save(); clip([m.glass]);
  for (const [s, i, face] of secs) person(ctx, v, t, t, { C: hero(() => secretary(i), 'sec' + i), ...m.secs[s], pin: 'seat', view: 'threeQuarter', facing: -1, pose: { legs: [] }, keys: [[0, face]], sp: '', light: [0, -1], warm: '#fff0c8', look: [-.6, .2], seed: 5 + i * 4 });
  ctx.save(); clip(m.secMask); plate(ctx, im, v); ctx.restore();                                   // их столы и мониторы — перед ними
  const A = toS(v, m.glass[0]), B = toS(v, m.glass[2]); ctx.fillStyle = 'rgba(255,236,200,.07)'; ctx.fillRect(A[0], A[1], B[0] - A[0], B[1] - A[1]);
  ctx.globalAlpha = .1; ctx.fillStyle = '#fff'; for (const x0 of [.12, .46, .8]) { const x = A[0] + (B[0] - A[0]) * x0; ctx.beginPath(); ctx.moveTo(x, A[1]); ctx.lineTo(x + 70 * v.k, A[1]); ctx.lineTo(x - 90 * v.k, B[1]); ctx.lineTo(x - 160 * v.k, B[1]); ctx.closePath(); ctx.fill(); }
  ctx.restore(); }
// ---------- лейбл: тёмный силуэт за столом против окна ----------
export const execShadow = (ctx, v, M, arm = 0, s = 1) => { const P = toS(v, M.meta.exec); shadowFig(ctx, P[0], P[1] + 40 * v.k, s * v.k, { arm }); };
// ---------- три окна: герой в своём окне, обрезан рамой ----------
export function inWindows(ctx, v, t, M, who) { for (const [k, C, o] of who) { const w = M.meta.wins[k]; ctx.save(); ctx.beginPath(); w.clip.map(q => toS(v, q)).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.clip();
  person(ctx, v, t, t, { C, at: w.at, fs: w.fs, view: 'threeQuarter', facing: 1, keys: [[0, 'calm']], sp: '', light: [.4, -1], warm: '#ffd9a0', shadow: false, ...o }); ctx.restore(); } }
// ---------- зоопарк: вид камкордера 4:3 (плейт 1440×1080), чёрные поля по бокам; cast(x) рисует героев в координатах плейта ----------
export function zooFrame(ctx, t, M, cast, date = 'APR 23 2005') { const im = M.L.A()?.plate; if (!im) return; ctx.fillStyle = '#0c0a0a'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(240, 0); camcorder2005(ctx, 1440, 1080, t, (x, vw, vh) => { const sx = Math.sin(TAU * .27 * t) * 9, sy = Math.cos(TAU * .21 * t) * 6;
    x.save(); x.translate(vw / 2 + sx, vh / 2 + sy); x.scale(1.05, 1.05); x.translate(-vw / 2, -vh / 2); x.drawImage(im, 0, 0, vw, vh); cast(x); x.restore(); }, { date }); ctx.restore(); }

// ---------- проверочные расстановки: трое главных в каждой локации ----------
const K = (n) => [[0, n]];
// трое за столом: Чад (блокнот под левой кистью), Стив (стакан в правой кисти, дно на столешнице), Карим (камера в правой кисти, лежит на столешнице)
function deskTrio(M, v, t, seats = ['L', 'C', 'R'], o = {}) { const c = C3(), m = M.meta, y = tabY(M, seats[0]), fs = m.seats[seats[0]].fs, xs = seats.map(s => m.seats[s].at[0]);
  const cast = [
    sit(M, c.chad, seats[0], { facing: 1, look: [.6, .1], keys: K('smile'), seed: 3, ...(o.chad || {}) }),
    sit(M, c.steve, seats[1], { view: 'front', look: [0, .1], keys: K('calm'), seed: 7, R: { k: 1, to: [xs[1] + 74, y - 46 * fs] }, heldR: cappuccino({ t }), ...(o.steve || {}) }),
    sit(M, c.javed, seats[2], { facing: -1, look: [-.6, .1], keys: K('smile'), seed: 11, R: { k: 1, to: [xs[2] + 70, y - 12 * fs] }, heldR: camcorder(-1, 0), ...(o.javed || {}) })];
  const items = [onTable(M, v, [xs[0] - 62, y + 26], (ctx, x, yy, k) => { ctx.save(); ctx.translate(x, yy); ctx.scale(k * fs, k * fs); ctx.lineJoin = 'round';     // блокнот плашмя (в перспективе столешницы)
    ctx.fillStyle = 'rgba(40,14,10,.3)'; ctx.beginPath(); ctx.ellipse(4, 6, 96, 12, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-70, -52); ctx.lineTo(62, -56); ctx.lineTo(86, 4); ctx.lineTo(-60, 10); ctx.closePath(); ctx.fillStyle = PAL6.cream; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.strokeStyle = 'rgba(60,40,30,.6)'; ctx.lineWidth = 3; ctx.strokeRect(-34, -44, 60, 22); ctx.restore(); }), ...(o.items || [])];
  return { cast, items };
}
const standTrio = (M, spots = ['a', 'c', 'b'], o = {}) => { const c = C3(); return { cast: [
  stand(M, c.chad, spots[0], { facing: 1, keys: K('smile'), seed: 3, ...(o.chad || {}) }),
  stand(M, c.steve, spots[1], { view: 'front', keys: K('calm'), seed: 7, R: { k: 1, fig: [128, -430] }, heldR: cappuccino(), ...(o.steve || {}) }),
  stand(M, c.javed, spots[2], { facing: -1, keys: K('smile'), seed: 11, R: { k: 1, fig: [-96, -400] }, heldR: camcorder(-1, 0), ...(o.javed || {}) })] }; };

// имя -> (M, v, t) => опции M.draw (+ post(ctx) — после кадра). v — вид кадра (плоский или 2,5D)
export const RECIPES = {
  garage: (M, v, t) => { const m = M.meta, y = tabY(M, 'C'), r = deskTrio(M, v, t);
    r.cast[1] = sit(M, C3().steve, 'C', { view: 'threeQuarter', facing: 1, look: [.5, .4], keys: K('calm'), seed: 7, L: { k: 1, to: [m.seats.C.at[0] - 52, y - 4] }, R: { k: 1, to: [m.seats.C.at[0] + 52, y - 4] } });   // печатает: кисти на клавиатуре
    r.items.push(onTable(M, v, [m.seats.C.at[0], y + 14], (c, x, yy, k) => keyboard(c, x, yy, k * .9)), onTable(M, v, [1215, y + 30], (c, x, yy, k) => crt(c, x, yy, k * .9, { back: true })),
      onTable(M, v, [m.seats.C.at[0] + 170, y + 22], (c, x, yy, k) => cup(c, x, yy, k * .9, { t })));
    return { ...r, over: (ctx, res, V) => garageLamp(ctx, at(M, v, V, [900, 214], 2.6), t) }; },
  dennys_booth: (M, v, t) => { const m = M.meta, y = tabY(M, 'L'); return deskTrio(M, v, t, ['L', 'C', 'R'], { items: [onTable(M, v, [(m.seats.L.at[0] + m.seats.C.at[0]) / 2 + 10, y + 46], (c, x, yy, k) => sticksPlate(c, x, yy, k * .8, { n: 6 }))] }); },
  pizza_office: (M, v, t) => { const m = M.meta, y = tabY(M, 'C'), r = deskTrio(M, v, t);
    r.items.push(onTable(M, v, [1090, y + 40], (c, x, yy, k) => ratDraw(c, x, yy, k * .62, { f: -1, t })));
    return r; },
  pizza_office_night: (M, v, t) => { const c = C3(); return { night: true, cast: [sit(M, c.steve, 'R', { facing: 1, look: [.7, 0], keys: K('worried'), seed: 7, light: [1, -.3] }), sit(M, c.chad, 'C', { facing: 1, look: [.5, .2], keys: K('sad'), seed: 3 })] }; },
  paypal_office: (M, v, t) => standTrio(M, ['left', 'center', 'right']),
  paypal_office_night: (M, v, t) => ({ night: true, cast: [stand(M, C3().javed, 'right', { facing: 1, look: [.7, -.1], keys: K('worried'), seed: 11 })] }),
  dorm_pa: (M, v, t) => deskTrio(M, v, t),
  illinois: (M, v, t) => deskTrio(M, v, t, ['L', 'C', 'R'], { javed: { heldR: letterHeld(), R: { k: 1, to: [M.meta.seats.R.at[0] + 70, tabY(M, 'R') - 70] } } }),
  paypal_kitchen: (M, v, t) => { const m = M.meta, y = tabY(M, 'C'), c = C3(), cups = ['L', 'C', 'R'].map(s => m.seats[s].at[0] + 70);
    return { cast: [sit(M, c.chad, 'L', { facing: 1, look: [.6, 0], keys: K('smile'), seed: 3, R: { k: 1, to: [cups[0], y - 42] } }), sit(M, c.steve, 'C', { view: 'front', keys: K('calm'), seed: 7, R: { k: 1, to: [cups[1], y - 42] } }),
      sit(M, c.javed, 'R', { facing: -1, look: [-.6, 0], keys: K('smile'), seed: 11, R: { k: 1, to: [cups[2], y - 42] } })], items: cups.map(x => onTable(M, v, [x, y + 2], (cx, px, py, k) => cup(cx, px, py, k * .92, { t }))) }; },
  sequoia: (M, v, t) => ({ ...deskTrio(M, v, t), back: ctx => glassRoom(ctx, v, t, M) }),
  label: (M, v, t) => ({ ...deskTrio(M, v, t), back: ctx => execShadow(ctx, v, M, 1) }),
  ohio: (M, v, t) => deskTrio(M, v, t),
  stanford_dorm: (M, v, t) => deskTrio(M, v, t, ['L', 'R', 'C']),
  dennys_parking: (M, v, t) => ({ ...standTrio(M, ['c', 'a', 'b']), back: ctx => dinerSign(ctx, v, M), items: [{ y: 2000, draw: ctx => { const P = toS(v, M.meta.spots.hood); dealPapers(ctx, P[0], P[1] + 30 * v.k, v.k * .9, { signed: 1 }); } }] }),
  pizza_stairs: (M, v, t) => standTrio(M, ['a', 'b', 'c']),
  plane: (M, v, t) => { const c = C3(); return { cast: [sit(M, c.chad, 'window', { facing: 1, look: [.5, 0], keys: K('smile'), seed: 3, pose: {} }), sit(M, c.steve, 'aisle', { view: 'front', keys: K('calm'), seed: 7, pose: {} }),   // ноги видны: бёдра на подушке, голени уходят за спинку переднего ряда
    stand(M, c.javed, 'aisle', { facing: -1, keys: K('smile'), seed: 11, R: { k: 1, fig: [-96, -400] }, heldR: camcorder(-1, 0) })] }; },
  server: (M, v, t) => standTrio(M, ['a', 'c', 'b']),
  windows3: (M, v, t) => ({ over: ctx => inWindows(ctx, v, t, M, [['chad', C3().chad, { keys: K('smile'), seed: 3 }], ['steve', C3().steve, { keys: K('worried'), seed: 7, facing: -1 }], ['javed', C3().javed, { keys: K('calm'), seed: 11, facing: -1 }]]) }),
};
// ---------- доделка перед постановкой (2026-11-30) ----------
// кабинка с обратной точки: двое посетителей напротив — торсы с руками и бейджами VISITOR (torsoFig), между ними бумаги.
// who — приметы из SUITS; head — рисовать голову тёмным силуэтом (по умолчанию: на общем плане да, на крупном «руки и бейджи» головы выше кадра)
export function boothGuests(ctx, v, M, { who = ['googleA', 'googleB'], head = v.k < 1.4, papers = 1, s = 1 } = {}) { const G = M.meta.guests;
  G.forEach((P, i) => { const Q = toS(v, P); torsoFig(ctx, Q[0], Q[1] + 2 * v.k, v.k * s, { ...SUITS[who[i]], head, hands: i ? [[-150, 64], [120, 58]] : [[-120, 58], [150, 64]] }); });
  if (papers) { const Q = toS(v, [(G[0][0] + G[1][0]) / 2, G[0][1] + 104]); dealPapers(ctx, Q[0], Q[1], v.k * 1.05, { signed: papers > 1 ? 1 : 0 }); } }
Object.assign(RECIPES, {
  dennys_booth_rev: (M, v, t) => ({ over: ctx => boothGuests(ctx, v, M) }),
  dennys_table_cu: (M, v, t, o = {}) => ({ over: ctx => { const P = toS(v, M.meta.spots.plate); sticksPlateTop(ctx, P[0], P[1], v.k * 1.5, { n: o.n ?? 6 }); } }),
  courtroom: (M, v, t) => ({ cast: [stand(M, hero(() => anon(0), 'anon0'), 'a', { view: 'back', facing: 1, seed: 3, ...ANON, dim: .82, dimCol: 'rgba(40,20,14,.82)' }), stand(M, hero(() => anon(1), 'anon1'), 'b', { view: 'back', facing: -1, seed: 5, ...ANON, dim: .82, dimCol: 'rgba(40,20,14,.82)' })] }),
  pizza_office_web: (M, v, t) => ({}),
  stairs_steps: (M, v, t) => { const c = C3(); return { cast: [stand(M, c.chad, 'step4', { facing: -1, keys: K('smile'), seed: 3 }), { ...stand(M, c.steve, 'step1'), at: M.L.spot('step1', -170, 0), view: 'threeQuarter', facing: 1, sp: '', keys: K('calm'), seed: 7, R: { k: 1, fig: [128, -430] }, heldR: cappuccino() },
    { ...stand(M, c.javed, 'foot', { facing: 1, keys: K('smile'), seed: 11, R: { k: 1, fig: [96, -400] }, heldR: camcorder(1, 0), look: [.5, -.4] }), at: M.L.spot('foot', -330, 20) }] }; },
});
// кадр локации по расстановке: name — плейт (…_night — ночной вариант), v — вид (по умолчанию mid) или 2,5D-камера
export function drawRecipe(ctx, name, t, v, opt) {
  const base = name.replace(/_night$/, ''), M = BY_NAME[base];
  if (base === 'zoo') { const c = C3(); zooFrame(ctx, t, M, x => { const V1 = { cx: 960, cy: 540, k: 1 }, sh = garageShade([-.6, -1], { warm: '#fff2c8' });
    for (const [C, P, fs, o] of [[c.steve, [190, 1240], .98, { facing: 1, keys: K('calm'), seed: 7 }], [c.chad, [1262, 1246], .98, { facing: -1, keys: K('smile'), seed: 3 }], [c.javedPack, [520, 1236], 1.1, { view: 'front', keys: K('smile'), seed: 9 }]])
      person(x, V1, t, t, { C, at: P, fs, view: 'threeQuarter', facing: 1, sp: '', shadow: false, shade: sh, ...o }); }); return true; }
  v ||= M.views.mid || M.views.wide; const o = RECIPES[name](M, v, t, opt); if (!M.L.A(!!o.night)) return false;
  M.draw(ctx, v, t, t, o); return true;
}
export const RECIPE_LIST = ['zoo', 'dennys_booth', 'dennys_parking', 'dorm_pa', 'illinois', 'paypal_office', 'paypal_office_night', 'paypal_kitchen', 'plane', 'garage',
  'pizza_office', 'pizza_office_night', 'pizza_stairs', 'sequoia', 'server', 'label', 'ohio', 'windows3', 'stanford_dorm'];
export const RECIPE_GAPS = ['dennys_booth_rev', 'dennys_table_cu', 'courtroom', 'pizza_office_web'];   // доделка 2026-11-30 (листы gaps_*.png)
// ---------- недостающее по шотлисту (2026-11-30): новые плейты, вывеска бара, очереди, карточка гадалки ----------
import { laptopWoman } from '../chars_L6.js';
import { laptop } from '../props_L6.js';
import { littleSteve, KID_FS, passerby, lawyerAnon } from '../chars_L6x.js';
import { trashBin, crystalBall, tellerHand, partyGlassHeld, briefcaseHeld, lemonCupHeld } from '../props_L6x.js';
// улица у бара: нейтральная вывеска кодом на пустой доске плейта (ресторан победного ролика; чужого названия нет)
export const barSign = (ctx, v, M, text = 'BAR & GRILL') => M.plane(ctx, v, 'sign', (x, w, h) => { x.fillStyle = '#7a2414'; x.font = `bold ${Math.round(h * .62)}px Georgia, 'Times New Roman', serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h * .54); });
// очередь фигур, уходящая вдаль: from — ближний (экранные точки плейта), to — дальний; who(i) -> герой; fs0 -> fs1; extra(i) — опции person (силуэт: ...ANON; предмет: heldR)
export function queueLine(ctx, v, t, { from, to, n = 8, who = i => hero(() => passerby(i), 'pass' + (i % 6)), fs0 = .8, fs1 = .3, extra = () => ({}), facing = -1, pow = 1.6 } = {}) {
  for (let i = n - 1; i >= 0; i--) { const u = n > 1 ? Math.pow(i / (n - 1), 1 / pow) : 0, at = [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u];
    person(ctx, v, t, t, { C: who(i), at, fs: fs0 + (fs1 - fs0) * u, view: 'threeQuarter', facing, keys: [[0, 'calm']], sp: '', seed: 3 + i * 4, light: [.5, -1], warm: '#ffc070', shadow: true, ...extra(i) }); } }
export const lawyerQueue = (ctx, v, t, o = {}) => queueLine(ctx, v, t, { who: i => hero(() => lawyerAnon(i), 'anon' + (i % 4)), extra: i => ({ ...ANON, R: { k: 1, fig: [-120, -330] }, heldR: briefcaseHeld({ col: '#1c1418' }) }), ...o });
// «фото» карточки NEVER RICH (screens_L6x.fortuneCard({ photo })): маленький Стив слева, справа шар и рука гадалки (лица нет)
export function fortunePhoto(ctx, w, h, t = 0) { const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5a3a6a'); g.addColorStop(1, '#2e1c3a'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 14; i++) { ctx.fillStyle = 'rgba(255,214,150,.5)'; ctx.beginPath(); ctx.arc((i * 137) % w, 30 + (i * 71) % (h * .45), 3 + (i % 3), 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#7a3a4a'; ctx.fillRect(0, h * .78, w, h * .22); ctx.fillStyle = INK; ctx.fillRect(0, h * .78 - 3, w, 6);
  person(ctx, { cx: 960, cy: 540, k: 1 }, t, t, { C: hero(littleSteve), at: [w * .22, h * 1.22], fs: .62, view: 'threeQuarter', facing: 1, keys: [[0, 'surprised']], look: [.7, .1], sp: '', seed: 7, shadow: false, light: [1, -.4], warm: '#e8c8ff' });
  ctx.fillStyle = '#7a3a4a'; ctx.fillRect(0, h * .78, w, h * .22); ctx.fillStyle = INK; ctx.fillRect(0, h * .78 - 3, w, 6);                                             // стол перед мальчиком
  crystalBall(ctx, w * .6, h * .8, 1.25); tellerHand(ctx, w * .6 - 4, h * .8 - 300, 1.05, { f: -1 }); }
Object.assign(RECIPES, {
  // квартира женщины: она стоит у стола с ноутбуком (№81); вариант o.toBin — несёт закрытый ноутбук к баку (№82)
  woman_apt: (M, v, t, o = {}) => { const W6 = hero(laptopWoman), bin = { y: M.meta.spots.binAt[1], draw: ctx => { const P = toS(v, M.meta.spots.binAt); trashBin(ctx, P[0], P[1], v.k * M.fsAt(M.meta.spots.binAt[1]) * 1.05, { lid: o.toBin ? 1 : 0 }); } };
    if (o.toBin) return { items: [bin], cast: [stand(M, W6, 'bin', { facing: 1, keys: K('annoyed'), seed: 5, R: { k: 1, fig: [150, -470] }, heldR: laptop(1, 1) })] };
    const lp = { y: 0, draw: ctx => { const P = toS(v, M.meta.spots.laptop); ctx.save(); ctx.translate(P[0], P[1]); ctx.scale(v.k * .62, v.k * .62); ctx.translate(-P[0], -P[1]); laptop(1)(ctx, P, 1); ctx.restore(); } };
    return { items: [bin], back: ctx => lp.draw(ctx), cast: [stand(M, W6, 'desk', { facing: -1, look: [-.7, .1], keys: K('annoyed'), seed: 5 })] }; },
  // квартира Стива, версия «вечеринка»: трое с бокалами, у Карима камера
  steve_apt: (M, v, t) => { const c = C3(); return { cast: [
    stand(M, c.chad, 'a', { facing: 1, keys: K('happy'), seed: 3, R: { k: 1, fig: [150, -520] }, heldR: partyGlassHeld() }),
    stand(M, c.steve, 'b', { view: 'front', keys: K('smile'), seed: 7, R: { k: 1, fig: [140, -520] }, heldR: partyGlassHeld({ col: '#c4472d' }) }),
    stand(M, c.javed, 'c', { facing: -1, keys: K('smile'), seed: 11, R: { k: 1, fig: [-110, -420] }, heldR: camcorder(-1, 1), L: { k: 1, fig: [130, -500] }, heldL: partyGlassHeld() })] }; },
  // улица у бара: Чад и Стив перед вывеской, Чад с камерой на вытянутой руке
  bar_street: (M, v, t) => { const c = C3(); return { back: ctx => barSign(ctx, v, M), cast: [
    stand(M, c.chad, 'a', { facing: 1, keys: K('happy'), seed: 3, R: { k: 1, fig: [170, -470] }, heldR: camcorder(1, 1) }), stand(M, c.steve, 'b', { facing: -1, keys: K('happy'), seed: 7 })] }; },
  // ночной гараж настоящим плейтом (и слоями 2,5D): Карим один, свет ЭЛТ справа
  garage_night: (M, v, t) => ({ night: true, cast: [sit(M, C3().javed, 'R', { facing: 1, look: [.7, .1], keys: K('worried'), seed: 11 })] }),
});
export const RECIPE_EXTRA = ['woman_apt', 'steve_apt', 'bar_street', 'garage_night'];   // листы extra_plates.png
