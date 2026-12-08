// film/shots/ch06.js — постановка гл. 6 «Breather» L005 (исполнитель гл. 5–9). Ключ плана — 'глава|начало текста' (film/keys.js).
// ПЕРЕДЫШКА 5:40.8–6:20.0 (direction.md п. 4): moneyman посреди фильма, тёплая лампа, медленная плавная камера (ядро: гл. 6 — calm), без рывков;
// выход — #208 «But…» (BUT-акцент ядра, 2,5D-наезд в зал правления COMEX).
// Сквозная ложка: #194 ведущий берёт одну ложку из ящика (финал — 3D spoon/drawer, clips3d/ch06.js), держит её в ЛЕВОЙ руке #195–#206,
// #207 кладёт обратно и задвигает ящик (финал — 3D spoon/put). Серебряный доллар — в ПРАВОЙ руке #196–#197.
// Локации: L14 кабинет ведущего (host), L07 хранилище, L16 зал правления. Шаблоны (T-number) — ядро.
import { clamp, lerp, E, W, H, A, hero, txt, INK, RED, FONT, SERIF, hash01, glowSpot, contact, NOPROP,
  loc, vf, c25, shot, st, sit, nod, sine, u01, ez, pop, tw, tplRect, crt, chartScreen, drawerBox, CREAM, tplCanvas } from './lib59.js';
import { heldSpoon, calculator } from '../props_L5.js';
import { tableBg } from '../../animatic/items.js';

const HS = loc('L14-moneyman'), VA = loc('L07-vault'), BD = loc('L16-comex-board');
// ведущий в точке host (ступни на полу перед столом; ноги-палочки — свои у рисунка engine moneyman)
const MM = (o = {}) => st(HS, 'moneyman', 'host', { view: 'front', facing: 1, face: 'calm', ...o });
// ложка в левой руке у пояса (сквозная, одна): кисть слева у пояса, ложка вверх
const spoonL = (P, fs, lift = 0) => ({ L: { k: 1, to: [P[0] - 135 * fs, P[1] - (430 + lift) * fs] }, heldL: heldSpoon });
// тёплая лампа кабинета (зелёный абажур плейта): мягкий ореол без мерцания
const warm = (c, g, a = .2) => { const P = g.S([725, 395]); glowSpot(c, P[0], P[1], 380 * g.k([725, 395]), '255,200,120', a); };
// серебряный доллар: P — центр, r — радиус (экран), sx — поворот (1 — плашмя к нам, 0 — ребром)
function dollar(c, P, r, sx = 1, o = {}) {
  const k = Math.max(.08, Math.abs(sx)); c.save(); c.translate(P[0], P[1]); c.rotate(o.a || 0); c.scale(k, 1);
  const g = c.createLinearGradient(-r, -r, r, r); g.addColorStop(0, '#f6f8fc'); g.addColorStop(.5, '#b8bec8'); g.addColorStop(1, '#e4e8ee');
  c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = g; c.fill(); c.lineWidth = Math.max(2, r * .09 / k); c.strokeStyle = INK; c.stroke();
  if (k > .35) { c.beginPath(); c.arc(0, 0, r * .8, 0, 7); c.lineWidth = Math.max(1, r * .03 / k); c.strokeStyle = 'rgba(40,40,50,.5)'; c.stroke();
    txt(c, '1', 0, r * .02, r * .78, '#3a3e48', { f: SERIF, wt: 700 }); for (let i = 0; i < 7; i++) { const a = -2.5 + i * .5; c.fillStyle = '#5a5e68'; c.beginPath(); c.arc(Math.cos(a) * r * .66, Math.sin(a) * r * .66, r * .05, 0, 7); c.fill(); } }
  c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-r * .35, -r * .35, r * .18, r * .1, -.6, 0, 7); c.fill(); c.restore();
}
// монета в кисти (для person heldR): r — радиус в ед. фигуры, sx — поворот
const coinHeld = (r, sx = 1, dy = -14) => A.held((x) => dollar(x, [0, dy], r, sx), { abs: 0, id: 'dollar' });
// ложка (экран): P — центр черпала, len — длина, a — угол ручки
function spoonAt(c, P, len, a = 0, glint = 0) { c.save(); c.translate(P[0], P[1]); c.rotate(a); const s = len / 180; c.scale(s, s); heldSpoon(c, [0, 102], 1); c.restore();
  if (glint > 0) { c.save(); c.globalAlpha = glint; c.fillStyle = '#fff'; c.translate(P[0] - 6 * len / 180, P[1] - 8 * len / 180); c.beginPath(); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4, r = (i % 2 ? .22 : 1) * len * .12; c.lineTo(Math.cos(q) * r, Math.sin(q) * r); } c.closePath(); c.fill(); c.restore(); } }
// кухонный ящик со столовым серебром (вставка на тёмном столе под лампой): open 0..1, glint — блеск ложек, taken — ложка взята (одной нет)
function cutleryDrawer(c, open, t, glint = 0, taken = -1) {
  // кухня: тёмная стена, столешница, фасад шкафа; ящик выдвигается к нам (передняя стенка опускается и растёт), сверху видно дно с ложками
  const g0 = c.createLinearGradient(0, 0, 0, 430); g0.addColorStop(0, '#1a1210'); g0.addColorStop(1, '#3a281c'); c.fillStyle = g0; c.fillRect(-40, -40, W + 80, 300);
  glowSpot(c, 960, 60, 900, '255,206,140', .3);
  c.fillStyle = '#5a4030'; c.fillRect(-40, 230, W + 80, 60); c.fillStyle = '#7a5a40'; c.fillRect(-40, 230, W + 80, 14); c.fillStyle = INK; c.fillRect(-40, 286, W + 80, 6);   // столешница
  const gc = c.createLinearGradient(0, 290, 0, H); gc.addColorStop(0, '#e8dcc6'); gc.addColorStop(1, '#b8aa92'); c.fillStyle = gc; c.fillRect(-40, 292, W + 80, H);              // фасад шкафа
  c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(300, 330, 1320, 230); c.strokeRect(300, 590, 640, 600); c.strokeRect(980, 590, 640, 600);                             // ниша ящика и дверцы
  const k = clamp(open), y0 = 330, fy = lerp(330, 760, k), fh = lerp(230, 290, k), fw = lerp(1320, 1520, k), dd = fy - y0;
  if (dd > 2) { c.fillStyle = '#1a100a'; c.fillRect(300, 330, 1320, 230);                                                                                               // тёмная ниша
    c.save(); c.beginPath(); c.moveTo(310, y0); c.lineTo(1610, y0); c.lineTo(960 + fw / 2 - 20, fy); c.lineTo(960 - fw / 2 + 20, fy); c.closePath(); c.fillStyle = '#6a2e26'; c.fill(); c.lineWidth = 5; c.stroke(); c.clip();
    for (let i = 1; i < 6; i++) { const xa = lerp(310, 1610, i / 6), xb = lerp(960 - fw / 2 + 20, 960 + fw / 2 - 20, i / 6); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 8; c.beginPath(); c.moveTo(xa, y0); c.lineTo(xb, fy); c.stroke(); }
    for (let i = 0; i < 6; i++) { if (i === taken) continue; const xa = lerp(310, 1610, (i + .5) / 6), xb = lerp(960 - fw / 2 + 20, 960 + fw / 2 - 20, (i + .5) / 6);
      spoonAt(c, [lerp(xa, xb, .25), y0 + dd * .25 + 10], Math.max(60, dd * .95), (xb - xa) / Math.max(1, dd) * -.6, glint * clamp(Math.sin(t * 6 + i * 1.7) * .5 + .6)); }
    c.restore(); }
  const gf = c.createLinearGradient(0, fy, 0, fy + fh); gf.addColorStop(0, '#f2e8d4'); gf.addColorStop(1, '#c8bca6'); c.fillStyle = gf; c.fillRect(960 - fw / 2, fy, fw, fh); c.lineWidth = 6; c.strokeStyle = INK; c.strokeRect(960 - fw / 2, fy, fw, fh);
  c.fillStyle = '#c8a040'; c.beginPath(); c.roundRect(900, fy + fh * .42, 120, 30, 12); c.fill(); c.lineWidth = 4; c.stroke();
  return { P: [960, fy + fh * .42 + 15], inside: i => [lerp(lerp(310, 1610, (i + .5) / 6), lerp(960 - fw / 2 + 20, 960 + fw / 2 - 20, (i + .5) / 6), .25), y0 + dd * .25 + 10] };
}

// цифра на мониторе кабинета (ревью ведущего S8: не тёмная карточка, а экран в кадре с ведущим): шаблон ядра T-number этого плана — на экран монитора на стене
const numScreen = x => (c, x0, y0, w, h) => { const [cv] = tplCanvas(x, 'T-number', 'num'); c.drawImage(cv, 160, 110, 1600, 900, x0, y0, w, h); };
const wallMon = (x, c, g) => crt(c, g.S([720, 205]), 380 * g.k([720, 205]), numScreen(x), { mount: 'wall' });
export const SHOTS = {
  '6|was worth about thirty-eight dollars.': x => { const { t } = x, tn = tw(x, 'thirty-eight', .88);   // СРЕДНИЙ ведущий у монитора: держит доллар у экрана, на «thirty» на экране встаёт $38 (шаблон ядра на мониторе), ложка в левой
    const v = vf(x, HS, [820, 360, 1.46]), M = MM({ face: 'smile', view: 'threeQuarter', facing: -1 }), fs = M.fs, up = ez(t, .1, .5);
    Object.assign(M, spoonL([M.at[0] + 250 * fs, M.at[1]], fs), { R: { k: 1, to: [M.at[0] - lerp(120, 170, up) * fs, M.at[1] - lerp(520, 640, up) * fs] }, heldR: coinHeld(44, 1), look: [-.5, -.4], keys: [[0, 'smile'], [tn, 'delight']] });
    M.L = { k: 1, to: [M.at[0] + 90 * fs, M.at[1] - 430 * fs] };
    shot(x, HS, v, { cast: [M], back: (c, g) => wallMon(x, c, g), over: (c, r, g) => warm(c, g, .12) }); },
  "6|MONEYMAN: In today's money": x => { const { t } = x, tt = tw(x, 'two', 2.12);   // КРУПНО монитор на стене и ведущий справа: на «two» на экране $215+ · IN TODAY'S MONEY (шаблон ядра); ведущий разводит руками (smug)
    const v = vf(x, HS, [790, 300, 1.48]), M = MM({ face: 'smile', view: 'threeQuarter', facing: -1 }), fs = M.fs, k = ez(t, tt - .2, .35);
    Object.assign(M, spoonL([M.at[0] + 250 * fs, M.at[1]], fs), { R: { k: 1, to: [M.at[0] - lerp(110, 230, k) * fs, M.at[1] - lerp(470, 560, k) * fs] }, look: [-.55, -.45], keys: [[0, 'smile'], [tt, 'smug']] });
    M.L = { k: 1, to: [M.at[0] + lerp(90, 160, k) * fs, M.at[1] - lerp(430, 520, k) * fs] };
    shot(x, HS, v, { cast: [M], back: (c, g) => wallMon(x, c, g), over: (c, r, g) => warm(c, g, .12) }); },
  "6|MONEYMAN: You're up billions.": x => { const { t } = x, tb = tw(x, 'billions', .32);   // СРЕДНИЙ ведущий на фоне монитора: на «billions» на экране + $ BILLIONS (шаблон ядра), ведущий вскидывает свободную руку (delight)
    const v = vf(x, HS, [900, 390, 1.4]), M = MM({ face: 'smile' }), fs = M.fs, k = ez(t, tb - .15, .3);
    Object.assign(M, spoonL(M.at, fs), { R: { k, to: [M.at[0] + 170 * fs, M.at[1] - 700 * fs] }, look: [0, -.2], keys: [[0, 'smile'], [tb, 'delight']] });
    shot(x, HS, v, { cast: [M], back: (c, g) => wallMon(x, c, g), over: (c, r, g) => warm(c, g, .12) }); },
  '6|MONEYMAN: Okay.': x => { const { t } = x, tb = tw(x, 'breath', 2.28);   // ОБЩИЙ кабинет ведущего, тёплая лампа: «Okay» — ладонь к нам, на «breath» выдыхает (плечи опускаются, глаза прикрыты), медленный наезд
    const v = vf(x, HS, [1020, 500, 1.3], { to: [1030, 470, 1.46], tu: 1 }), M = MM({ face: 'smile' }), fs = M.fs, ex = Math.sin(Math.PI * clamp((t - tb + .1) / .9));
    M.keys = [[0, 'smile'], [tb - .05, 'calm']]; M.R = A.hand(t, [[0, null], [.15, [M.at[0] + 170 * fs, M.at[1] - 560 * fs]], [1.1, [M.at[0] + 170 * fs, M.at[1] - 560 * fs]], [1.6, null]]);
    M.pose = { dy: 9 * ex }; M.look = [0, .15 * ex];
    shot(x, HS, v, { cast: [M], over: (c, r, g) => warm(c, g, .16) }); },
  '6|MONEYMAN: Go to your kitchen.': x => { const { t } = x, tk = tw(x, 'kitchen', .44);   // СРЕДНИЙ ведущий: на «kitchen» кивает в сторону (за кадр вправо) и показывает большим пальцем (smile)
    const v = vf(x, HS, [900, 470, 1.42]), M = MM({ face: 'smile' }), fs = M.fs, n = nod(t, tk - .05, 1, 8), k = ez(t, tk - .2, .3);
    M.look = [.55 * k + n.look[0] * 0, n.look[1]]; M.pose = { dy: n.dy }; M.R = { k, to: [M.at[0] + 230 * fs, M.at[1] - 600 * fs] }; M.turn = .15 * k;
    shot(x, HS, v, { cast: [M], over: (c, r, g) => warm(c, g, .14) }); },
  '6|MONEYMAN: Open the drawer': x => { const { ctx, t } = x, td = tw(x, 'drawer', .48), tsp = tw(x, 'spoons', 1.58);   // ВСТАВКА кухонный ящик со столовым серебром (финал — 3D spoon/drawer): на «drawer» рука ведущего выдвигает ящик, на «spoons» ложки блестят; в конце берёт одну ложку
    const op = ez(t, td - .1, .55), tk = Math.min(x.d - .9, tsp + .7), took = t >= tk;
    const D = cutleryDrawer(ctx, op, t, clamp((t - tsp + .05) / .2), took ? 2 : -1), knob = [960, D.P[1]], S2 = D.inside(2), hp = A.hand(t, [[0, [1500, 1300]], [Math.max(.1, td - .2), knob], [td + .6, knob], [tk - .05, [S2[0], S2[1] - 40]], [tk + .1, [S2[0], S2[1] - 40]], [x.d, [1600, -200]]]);
    if (took) spoonAt(ctx, [hp.to[0] - 10, hp.to[1] + 60], 190, -.1);
    A.insertArm(ctx, { C: hero('moneyman'), sh: [hp.to[0] + 330, hp.to[1] + 470], hand: hp.to, k: 2.6, side: 1, rod: true, grip: took ? 'pinch' : t > td - .25 && t < td + .7 ? 'fist' : 'open' });
    A.track(ctx, 'spoon', took ? hp.to : S2, took ? 'held' : 'lying'); },
  '6|MONEYMAN: You know the one.': x => { const { t } = x, to = tw(x, 'one', .54);   // КРУПНО ведущий с ложкой у груди: на «one» подмигивает (wink)
    const v = vf(x, HS, [1030, 430, 1.56], { kmax: 1.56 }), M = MM({ face: 'smile' }), fs = M.fs, up = ez(t, .1, .4);
    Object.assign(M, { L: { k: 1, to: [M.at[0] - 120 * fs, M.at[1] - lerp(430, 540, up) * fs] }, heldL: heldSpoon, keys: [[0, 'smile'], [to - .03, 'wink'], [to + .55, 'smug']], look: [-.1, 0] });
    shot(x, HS, v, { cast: [M], over: (c, r, g) => warm(c, g, .12) }); },
  '6|MONEYMAN: Got an old silver dollar in there?': x => { const { t } = x, td = tw(x, 'dollar', 1.04);   // СРЕДНИЙ ведущий достаёт серебряный доллар: на «dollar» монета в пальцах встаёт на ребро и крутится
    const v = vf(x, HS, [1010, 470, 1.45]), M = MM({ face: 'smile' }), fs = M.fs, up = ez(t, .15, .5), sp = t > td ? (t - td) * 11 : 0;
    Object.assign(M, spoonL(M.at, fs), { R: { k: up, to: [M.at[0] + 150 * fs, M.at[1] - lerp(430, 540, up) * fs] }, heldR: up > .4 ? coinHeld(44, Math.cos(sp) * (t > td ? 1 : 1)) : null, look: [.35, -.1 * up], keys: [[0, 'smile'], [td, 'question']] });
    shot(x, HS, v, { cast: [M], over: (c, r, g) => warm(c, g, .14) }); },
  '6|MONEYMAN: In January 1980, the metal in it': x => { const { ctx, t } = x, tj = tw(x, 'January', .14);   // СРЕДНИЙ ведущий подбрасывает монету на «January» и ловит (smile); ложка в левой
    const v = vf(x, HS, [1000, 450, 1.38]), M = MM({ face: 'smile' }), fs = M.fs, H0 = [M.at[0] + 160 * fs, M.at[1] - 520 * fs], u = (t - tj) / .8, air = u > 0 && u < 1;
    Object.assign(M, spoonL(M.at, fs), { keys: [[0, 'smile'], [tj, 'delight'], [tj + 1, 'smile']], look: [.3, air ? -.6 * Math.sin(Math.PI * u) : -.1] });
    M.R = { k: 1, to: [H0[0], H0[1] + (air ? -30 * fs * Math.sin(Math.PI * clamp(u * 3)) : 0)] }; M.heldR = air ? null : coinHeld(44, 1);
    shot(x, HS, v, { cast: [M], over: (c, r, g) => { warm(c, g, .14); const R = r[0]; if (!air || !R || !R.hr) return; const hy = 330 * Math.sin(Math.PI * u) * R.s / fs * fs; const P = [R.hr[0], R.hr[1] - 14 * R.s - hy];
      dollar(c, P, 44 * R.s, Math.cos(u * 18)); A.track(c, 'dollar', P, 'air'); } }); },
  '6|MONEYMAN: And that peak almost fifty an ounce?': x => { const { t } = x, tp = tw(x, 'peak', .28);   // ОБЩИЙ кабинет: на стене монитор с графиком серебра (пик $50); ведущий показывает на пик, на «peak» табличка $50 · 1980 (шаблон ядра)
    const v = vf(x, HS, [880, 420, 1.3]), M = MM({ face: 'question', view: 'threeQuarter', facing: -1 }), fs = M.fs, k = ez(t, tp - .25, .3);
    Object.assign(M, spoonL([M.at[0] + 250 * fs, M.at[1]], fs), { R: { k, to: [M.at[0] - 125 * fs, M.at[1] - 650 * fs] }, look: [-.5, -.5 * k], keys: [[0, 'smile'], [tp, 'question']] });
    M.L = { k: 1, to: [M.at[0] + 90 * fs, M.at[1] - 430 * fs] };
    shot(x, HS, v, { cast: [M], back: (c, g) => crt(c, g.S([720, 205]), 380 * g.k([720, 205]), chartScreen(x), { mount: 'wall' }), over: (c, r, g) => warm(c, g, .12) }); },
  "6|MONEYMAN: You're Bunker Hunt.": x => { const { t } = x, tb = tw(x, 'Bunker', .16);   // ОБЩИЙ Банкер в хранилище среди слитков: на «Bunker» поднимает руки (delight); медленный наезд
    const v = vf(x, VA, 'aisle', { to: [960, 600, 1.42], tu: 1 }), B = st(VA, 'bunker', [960, 850], { view: 'front', face: 'smug' }), fs = B.fs, k = ez(t, tb - .1, .35);
    B.keys = [[0, 'smug'], [tb, 'delight']]; B.L = { k, to: [B.at[0] - 150 * fs, B.at[1] - 820 * fs] }; B.R = { k, to: [B.at[0] + 150 * fs, B.at[1] - 820 * fs] }; B.look = [0, -.2 * k];
    shot(x, VA, v, { flat: true, cast: [B] }); },   // flat: дальний слой хранилища вне центра двоит контур ворот
  '6|MONEYMAN: So here': x => { const { t } = x, tq = tw(x, 'question', .76);   // СРЕДНИЙ ведущий: на «question» делает шаг к нам и наклоняется (question); ложка в левой
    const v = vf(x, HS, [1010, 480, 1.4]), M0 = MM({ face: 'smile' }), wk = A.walk(t, { C: M0.C, path: [M0.at, [M0.at[0], M0.at[1] + 45]], t0: tq - .3, t1: tq + .25, fs: y => HS.L.fsAt(y), view: 'front' }), fs = wk.fs;
    const M = { ...M0, at: wk.at, fs, pose: { ...wk.pose, dy: (wk.pose.dy || 0) + 10 * ez(t, tq - .1, .3) }, ...spoonL(wk.at, fs), keys: [[0, 'smile'], [tq, 'question']], look: [0, .12 * ez(t, tq - .1, .3)] };
    M.R = { k: ez(t, tq - .15, .3), to: [wk.at[0] + 160 * fs, wk.at[1] - 520 * fs] };
    shot(x, HS, v, { cast: [M], over: (c, r, g) => warm(c, g, .14) }); },
  '6|MONEYMAN: Do you sell?': x => { const { t } = x, ts = tw(x, 'sell', .3);   // КРУПНО ведущий: рука с ладонью к нам, на «sell» замирает (question), бровь вверх
    const v = vf(x, HS, [1030, 430, 1.56], { kmax: 1.56 }), M = MM({ face: 'smile' }), fs = M.fs, mv = t < ts ? Math.sin(t * 9) * 20 : 0;
    Object.assign(M, spoonL(M.at, fs), { R: { k: 1, to: [M.at[0] + 170 * fs + mv * fs, M.at[1] - 560 * fs] }, keys: [[0, 'smile'], [ts, 'question']], look: [0, 0] });
    shot(x, HS, v, { cast: [M], over: (c, r, g) => warm(c, g, .12) }); },
  '6|MONEYMAN: Tell me in the comments.': x => { const { t } = x, tc = tw(x, 'comments', .6);   // СРЕДНИЙ ведущий: поднимает карточку и переворачивает её на «comments» — COMMENTS ↓ (smile)
    const v = vf(x, HS, [1010, 470, 1.42]), M = MM({ face: 'smile' }), fs = M.fs, up = ez(t, .05, .4), fl = ez(t, tc - .1, .16), sx = Math.cos(fl * Math.PI);
    Object.assign(M, spoonL(M.at, fs), { R: { k: 1, to: [M.at[0] + 235 * fs, M.at[1] - lerp(400, 480, up) * fs] }, keys: [[0, 'smile'], [tc, 'happy']], look: [0, .05] });
    M.heldR = A.held((q) => { const w = 300, h = 190; q.save(); q.scale(Math.max(.06, Math.abs(sx)), 1); q.translate(0, -10); q.fillStyle = 'rgba(0,0,0,.3)'; q.fillRect(-w / 2 + 6, -h / 2 + 8, w, h);
      q.fillStyle = fl > .5 ? '#f4ecd8' : '#c8a060'; q.beginPath(); q.roundRect(-w / 2, -h / 2, w, h, 10); q.fill(); q.lineWidth = 5; q.strokeStyle = INK; q.stroke();
      if (fl > .5) { txt(q, 'COMMENTS', 0, -h * .14, h * .3, '#1a1418', { max: w * .9 }); txt(q, '↓', 0, h * .26, h * .36, RED); } else { q.strokeStyle = 'rgba(80,50,20,.5)'; q.lineWidth = 3; q.strokeRect(-w * .4, -h * .36, w * .8, h * .72); } q.restore(); }, { abs: 0, id: 'card' });
    shot(x, HS, v, { cast: [M], over: (c, r, g) => warm(c, g, .14) }); },
  '6|MONEYMAN: Honestly.': x => { const { t } = x;   // КРУПНО ведущий: «Honestly» — бровь вверх (smug), поправляет лацкан жилета, лёгкий наклон головы
    const v = vf(x, HS, [1030, 425, 1.56], { kmax: 1.56 }), M = MM({ face: 'smug' }), fs = M.fs, k = ez(t, .25, .35) * (1 - ez(t, 1.05, .35));
    Object.assign(M, spoonL(M.at, fs), { R: { k, to: [M.at[0] + 40 * fs, M.at[1] - 600 * fs] }, keys: [[0, 'smug']], look: [.1, .05], turn: .12 * ez(t, 0, .4) });
    shot(x, HS, v, { cast: [M], over: (c, r, g) => warm(c, g, .12) }); },
  "6|MONEYMAN: Because the Hunts didn't.": x => { const { ctx, t } = x, tdn = tw(x, 'didn', .68);   // ВСТАВКА ящик (финал — 3D spoon/put): рука ведущего кладёт ложку на место, на «didn't» задвигает ящик (calm)
    const tput = Math.max(.25, tdn - .38), cl = ez(t, tdn, .32), D0 = cutleryDrawer(ctx, 1 - cl, t, .35, t < tput ? 2 : -1), S2 = D0.inside(2), knob = [960, D0.P[1]];
    if (t < tput) { /* ложка ещё в кисти */ }
    const hp = A.hand(t, [[0, [1560, 260]], [tput, [S2[0], S2[1] - 40]], [tput + .1, [S2[0], S2[1] - 40]], [tdn - .02, knob], [tdn + .34, [960, 900]], [tdn + .7, [1600, 1300]]]);
    if (t < tput) spoonAt(ctx, [hp.to[0] - 10, hp.to[1] + 60], 190, -.1);
    A.insertArm(ctx, { C: hero('moneyman'), sh: [hp.to[0] + 330, hp.to[1] + 470], hand: hp.to, k: 2.6, side: 1, rod: true, grip: t < tput ? 'pinch' : 'open' });
    A.track(ctx, 'spoon', t < tput ? hp.to : S2, t < tput ? 'held' : 'lying'); },
  '6|But somebody else was doing the math, too.': x => { const { ctx, t } = x, tm = tw(x, 'math', 1.4);   // ОБЩИЙ тёмный зал правления (2,5D наезд, BUT-акцент ядра): дым над столом; на «math» Бриммер поднимает калькулятор
    const c3 = vf(x, BD, [1150, 500, 1.3], { to: [1330, 520, 1.48], tu: 1 }), k = ez(t, tm - .2, .3);   // плоско: 2,5D-наезд уводил Бриммера к краю мелким
    const Br = sit(BD, 'brimmer', 'head', { face: 'stone', view: 'threeQuarter', facing: -1 }), hb = Br.R.to;
    Br.R = { k: 1, to: [lerp(hb[0], Br.at[0] - 60 * Br.fs, k), lerp(hb[1], Br.at[1] - 420 * Br.fs, k)] }; Br.heldR = calculator; Br.look = [-.2, .3 * k]; Br.keys = [[0, 'stone'], [tm, 'smirk']];
    const Bk = sit(BD, 'banker', 'b3', { face: 'stone', look: [.4, 0] }), Tr = sit(BD, 'trader80', 'b4', { face: 'worried', look: [.5, 0] });
    shot(x, BD, c3, { cast: [Bk, Tr, Br], over: (c, r, g) => { c.save(); c.globalCompositeOperation = 'screen'; for (let i = 0; i < 4; i++) { const P = g.S([700 + i * 260, 360 - 30 * Math.sin(t * .9 + i)]), R = 160 * g.k([960, 600]);
      const gr = c.createRadialGradient(P[0], P[1], 0, P[0], P[1], R); gr.addColorStop(0, 'rgba(160,180,190,.10)'); gr.addColorStop(1, 'rgba(160,180,190,0)'); c.fillStyle = gr; c.fillRect(P[0] - R, P[1] - R, 2 * R, 2 * R); } c.restore(); } }); },
};
export const SKIP_PROPS = Object.fromEntries(Object.keys(SHOTS).map(k => [k, NOPROP]));
export const OVER = {};
export const FLASH = {};
