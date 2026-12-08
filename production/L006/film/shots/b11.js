// film/shots/b11.js — бит 11 «Передышка 2 → решение» (планы 172–176, 12:09.9–12:29.3). Долина: камера медленная.
import { cover, toPlate, BY_NAME, C3, hero, toS, glowSpot, clamp, lerp, E, ev, tx, u01, sm, io, P, cam, view, zoom, fall, headY, label, text, rr, scene, seatAt, standAt, desk, item, sheet, INK, TAU } from './b10_14_lib.js';
import { handsetP, sticksPlateTop, badge } from '../props_L6.js';
import { anon, ANON } from '../chars_L6.js';
import { dinerSign } from '../staging/extras.js';

const PO = 'pizza_office';
const phoneBase = (c, x, y, s, withHandset) => { c.save(); c.translate(x, y); c.scale(s, s); rr(c, -80, -60, 160, 60, 14, '#e2d6ba', INK, 5); c.beginPath(); c.ellipse(0, -30, 30, 14, 0, 0, TAU); c.fillStyle = '#c8b998'; c.fill(); c.stroke(); c.restore();
  if (withHandset) { c.save(); c.translate(x, y - 70 * s); c.rotate(Math.PI / 2 - .5); handsetP(c, 0, 60 * s, s * .9); c.restore(); } };
// телефонный справочник (жёлтый), листается
const book = (c, x, y, s, T, flip) => { c.save(); c.translate(x, y); c.scale(s, s); rr(c, -170, -40, 340, 46, 6, '#c8a030', INK, 5); rr(c, -160, -60, 320, 30, 4, '#f4ead2', INK, 4);
  const a = flip ? (T * 2.2) % 1 : 0; if (flip) { c.save(); c.translate(0, -60); c.scale(Math.cos(a * Math.PI), 1); rr(c, 0, -6, 150, 12, 3, '#fbf4e2', INK, 3); c.restore(); } text(c, 'PAGES', -80, -15, 22, '#3a2a10'); c.restore(); };

// ровно две палочки на тарелке: раздельно, крупно (вид сверху)
// тот же рисунок палочки, что в props_L6.sticksPlateTop (6 и 4), соус красный; две палочки раздвинуты
export function twoSticks(c, x, y, s = 1.5) { c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.beginPath(); c.ellipse(122, -32, 44, 30, 0, 0, TAU); c.fillStyle = '#c4472d'; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(108, -40, 14, 6, -.3, 0, TAU); c.fill();
  for (const [x0, y0, a] of [[-90, -30, -.25], [-10, 50, .2]]) { c.save(); c.translate(x0, y0); c.rotate(a); c.fillStyle = 'rgba(40,14,10,.22)'; c.beginPath(); c.roundRect(-56, -14, 116, 40, 18); c.fill(); rr(c, -58, -19, 116, 38, 18, '#e0a04a', INK, 5); c.fillStyle = '#f0c070'; c.fillRect(-46, -14, 92, 9); c.fillStyle = 'rgba(120,60,20,.5)'; for (let j = 0; j < 8; j++) c.fillRect(-46 + j * 12, -2 + (j * 7) % 11, 4, 3); c.restore(); } c.restore(); }
export const S = {
  // 172 утро: Стив поднимает голову; звонит телефон (дуги); берёт трубку
  172: (c, T, s) => { const v0 = zoom(view(PO, 'mid'), 1.35, 0, 40), v = cam(s, T, v0, zoom(v0, 1.06)), e = ev(s), ch = C3(), lift = sm((T - s.start) / 1.1), grab = sm((T - (e - .45)) / .45), ear = sm((T - e) / .5);
    const PH = [1080, 880], C = ch.steve, st0 = BY_NAME[PO].L.seat('C'), Hd = C.spec.head, EAR = toPlate(C.spec, st0.at, st0.fs, [Hd.rx * .95 + 18, Hd.y + 70], 'seat'), HS = [PH[0] - 10, PH[1] - 70];
    // кисть тянется к трубке (до e), поднимает её к уху за 0.5 с (трубка в кисти), дальше — трубка у уха (handset)
    const up = sm((T - e) / .5), drawHS = (cc, Pt, sc) => { cc.save(); cc.translate(Pt[0], Pt[1]); cc.rotate(lerp(Math.PI / 2 - .5, 0, up)); handsetP(cc, 0, 50 * sc, sc * .9); cc.restore(); };
    const hand = T < e ? { R: { k: grab, to: HS } } : up < 1 ? { R: { k: 1, to: [lerp(HS[0], EAR[0], up), lerp(HS[1], EAR[1], up)] }, heldR: drawHS } : { handset: 'R', handsetK: 1 };
    scene(c, PO, v, T, { cast: [seatAt(PO, ch.steve, 'C', { facing: 1, look: [lerp(0, .5, lift), lerp(.6, .1, lift)], keys: [[0, 'sad'], [s.start + 1, 'calm'], [e + .4, 'surprised']], seed: 7, ...hand })],
      items: [desk(v, PH, (cc, x, y, k) => phoneBase(cc, x, y, k * .9, T < e))] });
    if (T < e) { const S0 = toS(v, [PH[0], PH[1] - 90]), a = .5 + .5 * Math.sin((T - s.start) * 6); c.strokeStyle = `rgba(255,214,140,${.7 * a})`; c.lineWidth = 6; for (let i = 1; i <= 3; i++) for (const sd of [-1, 1]) { c.beginPath(); c.arc(S0[0], S0[1], 30 * i * v.k, sd > 0 ? -.8 : Math.PI - .2 + 0, sd > 0 ? .2 : Math.PI + .8); c.stroke(); } } },

  // 173 подножие лестницы: силуэты в костюмах с бейджами VISITOR; тилт вниз; снизу разлетаются газеты (только дата)
  173: (c, T, s) => { const M = BY_NAME.pizza_stairs, v = cam(s, T, { cx: 900, cy: 520, k: 1.25 }, { cx: 900, cy: 700, k: 1.3 }), e = ev(s);
    const cast = [['a', 0, 1], ['b', 1, -1], ['c', 2, -1]].map(([sp, i, f]) => ({ ...standAt('pizza_stairs', hero(() => anon(i), 'anon' + i), M.L.spot(sp), { facing: f, seed: 3 + i, ...ANON, dim: .85, dimCol: 'rgba(30,20,24,.9)' }) }));
    scene(c, 'pizza_stairs', v, T, { cast, over: () => { for (const [sp, i] of [['a', 0], ['b', 1], ['c', 2]]) { const p = M.L.spot(sp), fs = M.fsAt(p[1]), Q = toS(v, [p[0] + 40 * fs, p[1] - 560 * fs]); badge(c, Q[0], Q[1], v.k * fs * 1.3, { label: 'VISITOR' }); } } });
    for (let i = 0; i < 6; i++) { const u = (T - e - i * .07) / 1.4; if (u <= 0) continue; const x = 960 + (i - 2.5) * 260 * u + (i - 2.5) * 40, y = 1150 - 900 * E.outCubic(clamp(u)) + 600 * Math.max(0, u - .8) ** 2;
      sheet(c, x, y, .55, { rot: (i - 2.5) * .3 * u + Math.sin(u * 5 + i) * .2, w: 360, h: 260, head: 'DAILY', headCol: '#3a3436', big: 'OCT 2006', bigSize: 48, lines: 3 }); } },

  // 174 Стив листает справочник с трубкой у уха, улыбается
  174: (c, T, s) => { const v0 = zoom(view(PO, 'mid'), 1.4 * 1.15, -10, 70), v = cam(s, T, v0, zoom(v0, 1.07)), e = ev(s), ch = C3(), m = BY_NAME[PO].meta.hands.C;
    scene(c, PO, v, T, { cast: [seatAt(PO, ch.steve, 'C', { facing: 1, look: [.3, .55], keys: [[0, 'calm'], [e, 'smile']], seed: 7, handset: 'R', handsetK: 1, L: { k: 1, to: [m[0][0] + 40 + 30 * Math.sin(T * 4.4), m[0][1] - 20] } })],
      items: [desk(v, [870, 890], (cc, x, y, k) => book(cc, x, y, k, T, T < e))] }); },

  // 175 вывеска DINER 24h загорается (плавно 0.45 с); цитата
  175: (c, T, s) => { const M = BY_NAME.dennys_parking, v = cover(cam(s, T, { cx: 1150, cy: 430, k: 1.25 }, { cx: 1150, cy: 430, k: 1.32 })), e = ev(s), on = sm((T - e) / .45);
    scene(c, 'dennys_parking', v, T, { back: cc => { cc.save(); cc.globalAlpha = .25 + .75 * on; dinerSign(cc, v, M); cc.restore(); const Q = M.meta.quads.sign, A = toS(v, Q[0]), B = toS(v, Q[2]); cc.fillStyle = `rgba(20,12,16,${.55 * (1 - on)})`; cc.fillRect(A[0], A[1], B[0] - A[0], B[1] - A[1]); glowSpot(cc, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (B[0] - A[0]) * .7, '255,140,90', .35 * on); } });
    label(c, '“…it will be Denny\'s.”', T, tx(s), { y: 960 }); },

  // 176 тарелка, 2 палочки; наклейка «2»
  176: (c, T, s) => { const M = BY_NAME.dennys_table_cu, v = view('dennys_table_cu', 'wide');
    scene(c, 'dennys_table_cu', v, T, { over: () => { const p = toS(v, M.meta.spots.plate); sticksPlateTop(c, p[0], p[1], 1.5, { n: 0 }); twoSticks(c, p[0], p[1]); const a = sm((T - tx(s)) / .2);
      c.save(); c.globalAlpha = a; c.translate(1480, 300); c.rotate(.08); rr(c, -90, -90, 180, 180, 20, '#ffc66e', INK, 7); text(c, '2', 0, 6, 130, INK); c.restore(); } }); },
};
