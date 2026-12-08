// film/shots/b01.js — бит 1 «Рамка и обещание» (планы 11–24).
import { clamp, lerp, E, ev, tt, ramp, out, u01, env, player, big, nameTag, heart, strike, hash01, INK, F, TAU, W, H, L, V, fit, vLerp, glide, nudge, draw, sit, onTable, C3, K, toS, stamp } from './b00_lib.js';
import { sticksPlate, sticksPlateTop, cake, card, crt, dealPapers, cappuccino, cup, PAL6 } from '../props_L6.js';
import { promiseList, PROMISE_STAGE } from '../screens_L6x.js';
import { datingPage } from '../screens_L6.js';
import { handShape } from '../act.js';

const BO = () => L('dennys_booth');
// ручка: (x, y) — середина, a — угол, s — масштаб
export function pen(ctx, x, y, a, s = 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.roundRect(-60, -8, 120, 16, 6); ctx.fillStyle = '#2b4f96'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(60, -7); ctx.lineTo(80, 0); ctx.lineTo(60, 7); ctx.closePath(); ctx.fillStyle = '#e8e2d0'; ctx.fill(); ctx.stroke(); ctx.fillStyle = '#c8ccd2'; ctx.fillRect(-48, -12, 30, 5); ctx.restore(); }
// часы закусочной на стене: m — минуты (0 = ровно 3:00)
function clock(ctx, x, y, s, m) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.arc(0, 0, 60, 0, TAU); ctx.fillStyle = '#f4ead2'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = '#7a2414'; ctx.stroke();
  ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(0, 0, 64, 0, TAU); ctx.stroke(); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 46, Math.sin(a) * 46); ctx.lineTo(Math.cos(a) * 54, Math.sin(a) * 54); ctx.stroke(); }
  const hand = (a, l, w) => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(a) * l, -Math.cos(a) * l); ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke(); };
  hand(TAU * (3 + m / 60) / 12, 30, 8); hand(TAU * m / 60, 46, 5); ctx.restore(); }
// кабинка: Чад слева, Стив справа, середина пустая (стакан без хозяина); o.chad / o.steve — опции героя; o.pen(ctx, v) — ручка
function booth(ctx, T, v, o = {}) { const M = BO(), m = M.meta, c = C3(), y = m.hands.L[0][1];
  const items = [onTable(M, v, [(m.seats.L.at[0] + m.seats.C.at[0]) / 2 + 40, y + 46], (cx, x, yy, k) => sticksPlate(cx, x, yy, k * .8, { n: 6 })),
    onTable(M, v, [m.seats.C.at[0] + 60, y + 10], (cx, x, yy, k) => cup(cx, x, yy, k * .8, { t: T }))];
  if (o.pen) items.push(onTable(M, v, [0, 0], (cx) => o.pen(cx, v)));
  draw(ctx, 'dennys_booth', v, T, { items, cast: [
    sit(M, c.chad, 'L', { facing: 1, look: [.6, .2], keys: K('calm'), seed: 3, ...(o.chad || {}) }),
    sit(M, c.steve, 'R', { facing: -1, look: [-.6, .2], keys: K('worried'), seed: 7, R: { k: 1, to: [m.seats.R.at[0] - 40, y - 40] }, heldR: cappuccino({ t: T }), L: { k: 1, to: [m.seats.R.at[0] - 90, y - 30] }, ...(o.steve || {}) })] });
  if (o.clock != null) { const P = toS(v, [1700, 190]); clock(ctx, P[0], P[1], v.k * .9, o.clock); }
}
// сцена в окне списка (rect S): рисовать в координатах 1060×780
const inStage = (ctx, S, fn) => { ctx.save(); ctx.translate(S.x, S.y); fn(ctx, S.w, S.h); ctx.restore(); };
function knife(ctx, x, y, a, s) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.lineTo(10, -170); ctx.quadraticCurveTo(0, -200, -10, -170); ctx.closePath(); ctx.fillStyle = '#d8dce2'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-14, 0, 28, 90, 8); ctx.fillStyle = '#5a3a22'; ctx.fill(); ctx.stroke(); ctx.restore(); }
function paperPlane(ctx, x, y, a, s) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(60, 0); ctx.lineTo(-50, -34); ctx.lineTo(-30, 0); ctx.lineTo(-50, 30); ctx.closePath(); ctx.fillStyle = '#fbf6ea'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.moveTo(60, 0); ctx.lineTo(-30, 0); ctx.stroke(); ctx.restore(); }
function bill(ctx, x, y, a, s) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); ctx.fillStyle = '#9cc48a'; ctx.fillRect(-120, -55, 240, 110); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(-120, -55, 240, 110); ctx.strokeStyle = '#4e7a40'; ctx.lineWidth = 4; ctx.strokeRect(-104, -41, 208, 82);
  ctx.fillStyle = '#24401c'; ctx.font = `bold 40px ${F}`; ctx.textAlign = 'center'; ctx.fillText('$20', 0, 15); ctx.restore(); }
function cursor(ctx, x, y, k = 2) { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 34); ctx.lineTo(9, 26); ctx.lineTo(16, 42); ctx.lineTo(22, 39); ctx.lineTo(15, 24); ctx.lineTo(26, 24); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
const table = (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5a3a2a'); g.addColorStop(.55, '#6a4430'); g.addColorStop(.56, '#b0703c'); g.addColorStop(1, '#8a5530'); c.fillStyle = g; c.fillRect(0, 0, w, h); };
// рука в кадр сбоку: рукав цвета col от края (x0, y0) к кисти (x, y)
export function armIn(ctx, x0, y0, x, y, col, s = 1, grip = 'pinch') { const a = Math.atan2(y - y0, x - x0), L = Math.hypot(x - x0, y - y0), ux = (x - x0) / L, uy = (y - y0) / L, cw = [x - ux * 46 * s, y - uy * 46 * s];
  ctx.save(); ctx.lineCap = 'round'; for (const [w, c] of [[70 * s, INK], [58 * s, col]]) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(cw[0], cw[1]); ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke(); }
  ctx.lineCap = 'butt'; for (const [w, c] of [[60 * s, INK], [48 * s, '#f4f1ea']]) { ctx.beginPath(); ctx.moveTo(cw[0], cw[1]); ctx.lineTo(x - ux * 20 * s, y - uy * 20 * s); ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke(); }
  handShape(ctx, [x, y], 30 * s, a, grip, INK, true); ctx.restore(); }

// дым из ЭЛТ: клубы поднимаются от (x, y) после t0
function smoke(ctx, T, t0, x, y, k) { const d = T - t0; if (d < 0) return; for (let i = 0; i < 7; i++) { const u = ((d * .5 + i / 7) % 1), a = clamp(d / .4) * (1 - u); ctx.fillStyle = `rgba(196,186,176,${.85 * a})`; ctx.beginPath(); ctx.arc(x + Math.sin(i * 2.1 + u * 3) * 40 * k, y - u * 420 * k, (60 + u * 120) * k, 0, TAU); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = `rgba(26,18,16,${.5 * a})`; ctx.stroke(); } }
export const SHOTS = {
  // 11 · DENNY'S, 3 ночи: медленный наезд; часы над стойкой встают на 3:00
  11: (ctx, T, s) => { const M = BO(), e = ev(s, 0), v = glide(s, T, V(M, 'wide', 1.18, 0, 40), V(M, 'wide', 1.34, 60, 60)); booth(ctx, T, v, { clock: lerp(-3, 0, out(T, e - .3, .3)) });
    big(ctx, T, '3:00 AM', tt(s, 0), { x: 300, y: 140, size: 80 }); },
  // 12 · двое напротив: Стив греет руки о стакан, Чад поднимает глаза на Стива
  12: (ctx, T, s) => { const M = BO(), e = ev(s, 0), v = glide(s, T, V(M, 'two', 1.2, 185, -20), V(M, 'two', 1.24, 165, -20)); const u = ramp(T, e - .1, .25);
    booth(ctx, T, v, { chad: { look: [lerp(.2, .9, u), lerp(.6, -.05, u)], keys: K('calm') } }); },
  // 13 · стол крупно: тарелка 6 палочек, рука Стива тянется и замирает
  13: (ctx, T, s) => { const M = L('dennys_table_cu'), e = ev(s, 0), v = glide(s, T, V(M, 'wide', 1.02), V(M, 'mid', 1.08)); draw(ctx, 'dennys_table_cu', v, T, {});
    const P = toS(v, M.meta.spots.plate); sticksPlateTop(ctx, P[0], P[1], v.k * 1.5, { n: 6 }); const r = out(T, s.start + .1, e - s.start - .1), hx = lerp(1700, P[0] + 300 * v.k, r), hy = lerp(1150, P[1] + 80 * v.k, r) + Math.sin(T * 9) * 3 * (T > e ? 1 : 0);
    armIn(ctx, Math.min(2000, hx + 520), hy + 360, hx, hy, '#62708a', 1.6); big(ctx, T, '6', tt(s, 0), { x: P[0] - 150 * v.k, y: P[1] - 120 * v.k, size: 110 }); },
  // 14 · Чад вертит ручку в пальцах; на «plan» ручка ложится на салфетку
  14: (ctx, T, s) => { const M = BO(), m = M.meta, e = ev(s, 0), v = glide(s, T, V(M, 'mid', 1.35, -300, 20), V(M, 'mid', 1.45, -330, 30)), y = m.hands.L[0][1], hx = m.hands.L[1][0] + 20;
    const lay = ramp(T, e - .25, .3), hand = [hx + 10 * Math.sin(T * 3), y - lerp(70, 6, lay)];
    booth(ctx, T, v, { chad: { look: [.3, .7], R: { k: 1, to: hand }, keys: K('calm') }, }); { const P = toS(v, [hand[0], hand[1] - 4]); pen(ctx, P[0], P[1], T * 2.4 * (1 - lay) + lay * .2, v.k * 1.1); } },
  // 15 · крупно Стив: сглатывает, взгляд на дверь (рывок на «terrified»)
  15: (ctx, T, s) => { const M = BO(), m = M.meta, e = ev(s, 0), base = V(M, 'mid', 1.5, m.seats.R.at[0] - 900 + 0, -40), v = fit({ ...base, k: base.k * (1 + .08 * out(T, s.start, .25)) });
    const u = ramp(T, e, .2); booth(ctx, T, v, { steve: { keys: K('scared'), look: [lerp(-.5, 1, u), lerp(.1, -.1, u)] } }); },
  // 16 · пан вправо: третье место в кабинке пустое, стакан без хозяина; «?»
  16: (ctx, T, s) => { const M = BO(), e = ev(s, 0), v = glide(s, T, V(M, 'wide', 1.25, -260, 30), V(M, 'wide', 1.3, 0, 30)); booth(ctx, T, v, {});
    const P = toS(v, [900, 640]), Cq = toS(v, [960, BO().meta.hands.L[0][1] - 40]), g = out(T, e - .3, .3); if (g > 0) { ctx.save(); ctx.globalAlpha = g; ctx.lineWidth = 8; ctx.strokeStyle = '#ffc66e'; ctx.setLineDash([18, 12]); ctx.beginPath(); ctx.ellipse(Cq[0], Cq[1], 120 * v.k, 110 * v.k, 0, 0, TAU); ctx.stroke(); ctx.restore(); } big(ctx, T, '?', e, { x: P[0], y: P[1] - 120, size: 160 }); },
  // 17 · полоса плеера = шкала 14 глав, бегунок пролетает её; «15:00»
  17: (ctx, T, s) => { const e = ev(s, 0), z = lerp(1.85, 2.1, E.inOutSine(u01(T, s))); ctx.save(); ctx.translate(560, 722); ctx.scale(z, z); ctx.translate(-560, -722);
    player(ctx, T, { title: 'Three guys, one plate', added: '3:00 AM', from: 'chad', total: 900, progress: E.inOutCubic(clamp((T - e + .3) / .9)), video: (c, w, h) => { const M = BO(); c.save(); c.scale(w / 1920, h / 1080); booth(c, T, V(M, 'wide')); c.restore(); } }); ctx.restore();
    big(ctx, T, '15:00', tt(s, 0), { x: 1450, y: 260, size: 120 }); },
  // 18 · 1/6: торт «DIE, X.COM, DIE», нож втыкается
  18: (ctx, T, s) => { const e = ev(s, 0); const S = promiseList(ctx, T, { n: 1, t0: tt(s, 0) - .25, draw: (c, S2) => inStage(c, S2, (x, w, h) => { table(x, w, h); cake(x, w / 2, h * .82, 2.4, {}); const d = out(T, e - .25, .25); knife(x, lerp(w / 2 + 380, w / 2 + 60, d), lerp(-200, h * .52, d), lerp(-.8, .25, d), 1.6); }) }); },
  // 19 · 2/6: розовая страница с сердечком, в неё влетают бумажные самолётики, один пробивает сердечко
  19: (ctx, T, s) => { const e = ev(s, 0); promiseList(ctx, T, { n: 2, t0: tt(s, 0) - .25, draw: (c, S2) => inStage(c, S2, (x, w, h) => { datingPage(x, T, { state: 'empty', rect: { x: 0, y: 0, w, h } });
    const hk = 1 + .25 * out(T, e, .2) * (1 - out(T, e + .2, .4)); heart(x, w * .5, h * .55, 2.2 * hk, '#c4384e'); if (T > e) { x.save(); x.strokeStyle = INK; x.lineWidth = 8; x.beginPath(); x.moveTo(w * .5 - 40, h * .5); x.lineTo(w * .5 + 10, h * .58); x.lineTo(w * .5 - 20, h * .64); x.stroke(); x.restore(); }
    for (let i = 0; i < 3; i++) { const t0 = e - .9 + i * .45, u = clamp((T - t0) / .9); if (u <= 0) continue; paperPlane(x, lerp(-100, w * .5 + (i - 1) * 140, u) + (u >= 1 ? 0 : 0), lerp(h * .2 + i * 80, h * .55 + (i - 1) * 60, u), .25, 1.1); } }) }); },
  // 20 · 3/6: купюра $20 на столе, курсор не трогает её, ветер сдувает её из кадра
  20: (ctx, T, s) => { const e = ev(s, 0); promiseList(ctx, T, { n: 3, t0: tt(s, 0) - .25, draw: (c, S2) => inStage(c, S2, (x, w, h) => { table(x, w, h); const d = clamp((T - e) / .7);
    bill(x, w / 2 + d * d * 900, h * .72 - Math.sin(d * 3) * 160 * d, .05 + d * 2.2, 1.6); for (let i = 0; i < 4; i++) { const u = clamp((T - e + .2 - i * .08) / .6); if (u > 0 && u < 1) { x.strokeStyle = `rgba(255,255,255,${.6 * (1 - u)})`; x.lineWidth = 6; x.beginPath(); x.moveTo(u * w - 200, h * (.4 + i * .1)); x.lineTo(u * w, h * (.4 + i * .1) - 20); x.stroke(); } }
    cursor(x, w * .3 + Math.sin(T * 1.5) * 30, h * .4 + Math.cos(T * 1.2) * 20, 2.4); }) }); },
  // 21 · 4/6: кредитка, шкала лимита прыгает ×1 -> ×3, карта краснеет
  21: (ctx, T, s) => { const e = ev(s, 0); promiseList(ctx, T, { n: 4, t0: tt(s, 0) - .25, draw: (c, S2) => inStage(c, S2, (x, w, h) => { x.fillStyle = '#3a2a24'; x.fillRect(0, 0, w, h); const hot = ramp(T, e, .5);
    card(x, w * .36, h * .66, 3.4, { hot, held: true }); const lv = lerp(1, 3, out(T, e, .35)); x.save(); x.translate(w * .78, h * .85); x.fillStyle = '#221c1a'; x.fillRect(-60, -560, 120, 560); x.fillStyle = hot > .5 ? '#d8482c' : '#ffc66e'; x.fillRect(-50, -186 * lv + 10, 100, 186 * lv - 20);
      x.lineWidth = 6; x.strokeStyle = INK; x.strokeRect(-60, -560, 120, 560); x.fillStyle = '#fff0cc'; x.font = `bold 64px ${F}`; x.textAlign = 'center'; x.fillText('×' + Math.round(lv), 0, -580); x.restore(); }) }); },
  // 22 · 5/6: цех в Огайо, старый ЭЛТ на столе пускает дым
  22: (ctx, T, s) => { const M = L('ohio'), e = ev(s, 0), v = glide(s, T, V(M, 'pc', 1), V(M, 'pc', 1.06)); draw(ctx, 'ohio', v, T, {});
    const P = toS(v, [1500, 860]); crt(ctx, P[0], P[1], v.k * 1.1, { on: .5 }); smoke(ctx, T, e, P[0] + 60 * v.k, P[1] - 330 * v.k, v.k); big(ctx, T, '5/6', tt(s, 0), { x: 1620, y: 130, size: 100 }); },
  // 23 · 6/6: бумаги на капоте, рука с ручкой ставит подпись
  23: (ctx, T, s) => { const M = L('dennys_parking'), e = ev(s, 0), v = glide(s, T, V(M, 'hood', 1), V(M, 'hood', 1.15, 40, 20)); draw(ctx, 'dennys_parking', v, T, {});
    const P = toS(v, M.meta.spots.hood), sg = clamp((T - e + .4) / .8); dealPapers(ctx, P[0], P[1] + 30 * v.k, v.k * 1.3, { signed: sg });
    const hx = P[0] - 60 * v.k + sg * 120 * v.k + Math.sin(sg * 20) * 10 * v.k, hy = P[1] - 20 * v.k + Math.cos(sg * 17) * 6 * v.k; pen(ctx, hx + 50 * v.k, hy - 30 * v.k, -.9, v.k * 1.1); armIn(ctx, hx + 420, hy + 380, hx, hy, '#c0623a', 1.4);
    big(ctx, T, '6/6', tt(s, 0), { x: 300, y: 130, size: 100 }); },
  // 24 · BUT: бегунок едет назад к «1999»; засвет 3 кадра -> титр «2 · PAYPAL»
  24: (ctx, T, s) => { const a = ev(s, 0), b = ev(s, 1), t0 = tt(s, 0);
    if (T < b + .1) { const z = lerp(1.2, 1.5, E.inOutSine(clamp((T - s.start) / (b - s.start)))); ctx.save(); ctx.translate(560, 722); ctx.scale(z, z); ctx.translate(-560, -722);
      player(ctx, T, { title: 'Three guys, one plate', added: '1999', from: 'chad', total: 900, progress: lerp(.05, 0, E.inOutCubic(clamp((T - a) / .9))), video: (c, w, h) => { const M = BO(); c.save(); c.scale(w / 1920, h / 1080); booth(c, T, V(M, 'wide')); c.restore(); const k = out(T, a, .4); c.fillStyle = `rgba(42,28,24,${.85 * k})`; c.fillRect(0, 0, w, h); c.fillStyle = '#ffc66e'; c.font = `bold 160px ${F}`; c.textAlign = 'center'; c.globalAlpha = k; c.fillText('1999', w / 2, h / 2 + 50); } }); ctx.restore(); }
    else { const g = ctx.createRadialGradient(960, 540, 100, 960, 540, 1100); g.addColorStop(0, '#5a4034'); g.addColorStop(1, '#2a1c18'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); big(ctx, T, '2 · PAYPAL', b + .1, { x: 960, y: 540, size: 140 }); }
    const f = T - b; if (f >= 0 && f < .1) { ctx.fillStyle = `rgba(255,240,210,${.85 * (1 - f / .1)})`; ctx.fillRect(0, 0, W, H); } },
};
