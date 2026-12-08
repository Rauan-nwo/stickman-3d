// film/shots/b10.js — бит 10 «Всё потеряно» (планы 164–171, 11:32.7–12:09.9). Ночь в офисе над пиццерией, серверная, шаблоны.
// Подача: спад; камера медленная; 12:05–12:10 — тишина одним медленным кадром (№171).
import { SH, BY_NAME, C3, hero, toS, glowSpot, person, clamp, lerp, E, ev, tx, u01, sm, io, P, cam, view, zoom, fall, headY, shPt, label, bigNum, text, rr, bg, camT, scene, seatAt, standAt, item, desk, sheet, toPlate, INK, TAU, F, W, H } from './b10_14_lib.js';
import { crt, keyboard, cup, PAL6 } from '../props_L6.js';
import { envelope } from '../props_L6x.js';
import { playButton } from '../screens_L6x.js';
import { walkLine } from '../walk_L6.js';

const PO = 'pizza_office';
// монитор с банковским счётом: красная строка ровным цветом (без мигания)
export const bankScreen = (c, w, h) => { c.fillStyle = '#1e2a2c'; c.fillRect(0, 0, w, h); text(c, 'BANK', w / 2, 52, 44, '#cfe8e0'); c.fillStyle = '#3a4a4c'; c.fillRect(30, 92, w - 60, 4);
  rr(c, 30, 120, w - 60, 88, 6, '#7a1c14', '#e0503a', 4); text(c, '– $ – – –', w / 2, 166, 46, '#ffb0a0'); };
const monitor = (v, T, P0 = [1110, 878], k = 1) => desk(v, P0, (c, x, y, s) => { crt(c, x, y, s * .95 * k, { screen: bankScreen }); glowSpot(c, x, y - 150 * s * k, 330 * s * k, '120,200,210', .22); });

export const S = {
  // 164 пустой офис ночью; один монитор (счёт красным), стойка гудит; листок FALL 2006 падает на стол
  164: (c, T, s) => { const v = cam(s, T, { cx: 960, cy: 600, k: 1.15 }, { cx: 900, cy: 700, k: 1.6 }), e = ev(s), f = fall(T, e, .6);
    scene(c, PO, v, T, { night: true, items: [monitor(v, T), desk(v, [700, 880], (cc, x, y, k) => cup(cc, x, y, k * .9, { t: T }))] });
    if (f.vis) { const y = lerp(-260, 860, f.k), x = lerp(620, 520, f.k), S0 = toS(v, [x, y]); sheet(c, S0[0], S0[1] - 60 * v.k, v.k * .8, { rot: lerp(.5, -.08, f.k) + (f.air ? .12 * Math.sin(T * 9) : 0), w: 340, h: 260, head: '', big: 'FALL 2006', bigSize: 62, lines: 0 }); } },

  // 165 палец жмёт play — счёт растёт
  165: (c, T, s) => { const e = ev(s), press = u01(T, e - .25, .5), bill = .22 + .5 * sm((T - e) / 1.2);
    camT(c, 1 + .03 * io(P(s, T)), 960, 540, () => playButton(c, T, { press: T < e - .25 ? 0 : press >= 1 ? 0 : press, bill, plus: '+$' })); },

  // 166 на стол ко Стиву падают конверты COMPLAINT: TV, MUSIC, PIPES; он смотрит на каждый
  166: (c, T, s) => { const v0 = zoom(view(PO, 'mid'), 1.5, 40, 120), v = cam(s, T, v0, zoom(v0, 1.06, 0, 20)), es = [0, 1, 2].map(i => ev(s, i)), labs = ['TV', 'MUSIC', 'PIPES'];
    const spots = [[780, 900], [930, 908], [1070, 898]], n = es.filter(e => T > e - .3).length;
    const look = n ? [(spots[n - 1][0] - 880) / 300, .55] : [.2, .4];
    const ch = C3();
    const items = es.map((e, i) => { const f = fall(T, e, .45); if (!f.vis) return null; const P0 = spots[i];
      return { y: 5000.7 + i, z: 2.19 - i * .001, draw: () => { const yy = lerp(P0[1] - 900, P0[1], f.k), S0 = toS(v, [P0[0], yy]); envelope(c, S0[0], S0[1], v.k * .62, { label: labs[i], air: f.air }); } }; });
    scene(c, PO, v, T, { night: true, cast: [seatAt(PO, ch.steve, 'C', { view: 'front', look, keys: [[0, 'worried'], [es[2] + .3, 'sad']], seed: 7, lean: .06 })], items });
  },

  // 167 пустая банка, одна монетка звякает о дно
  167: (c, T, s) => { const e = ev(s), f = fall(T, e, .35); bg(c, '#3a2c28', '#1a1210');
    camT(c, 1 + .02 * io(P(s, T)), 960, 560, () => { c.fillStyle = '#5a3a24'; c.fillRect(0, 820, W, 260); c.fillStyle = INK; c.fillRect(0, 816, W, 8);
      c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(980, 830, 260, 40, 0, 0, TAU); c.fill();
      // монетка: падает внутрь банки, приземляется в e, после — лёгкий отскок
      if (f.vis) { const y = lerp(120, 790, f.k), sq = f.air ? 1 : .9; c.save(); c.translate(960, y); c.scale(1, f.air ? 1 : .55); c.beginPath(); c.ellipse(0, 0, 46, 46 * sq, f.air ? T * 6 : 0, 0, TAU); c.fillStyle = '#e0b860'; c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); text(c, '¢', 0, 2, 44, '#7a5a14'); c.restore(); }
      // банка (стекло): контур поверх монетки, блики
      c.save(); c.globalAlpha = .9; c.beginPath(); c.roundRect(760, 380, 400, 440, [40, 40, 60, 60]); c.fillStyle = 'rgba(200,230,230,.16)'; c.fill(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke();
      rr(c, 800, 330, 320, 64, 14, '#8a8e96', INK, 8); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(800, 450); c.lineTo(800, 740); c.stroke(); c.restore();
      text(c, 'INCOME', 960, 610, 52, 'rgba(244,234,210,.55)');
      if (T > e && T < e + .5) { const a = 1 - (T - e) / .5; c.strokeStyle = `rgba(255,230,160,${a})`; c.lineWidth = 6; for (const sd of [-1, 1]) { c.beginPath(); c.arc(960, 790, 80 + 60 * (1 - a), sd > 0 ? -.9 : Math.PI + .3, sd > 0 ? -.3 : Math.PI + .9); c.stroke(); } } }); },

  // 168 холодные стойки; Стив идёт вдоль них, камера плывёт за ним — стойки уходят за край
  168: (c, T, s) => { const M = BY_NAME.server, a = { cx: 820, cy: 680, k: 1.32 }, b = { cx: 1100, cy: 680, k: 1.36 }, v = cam(s, T, a, b), ch = C3();
    const w = walkLine(T, { C: ch.steve, from: [640, 1040], to: [1240, 1040], t0: s.start, t1: s.end + .6, fs: y => M.fsAt(y), view: 'side', facing: 1 });
    scene(c, 'server', v, T, { cast: [{ C: ch.steve, ...w, keys: [[0, 'sad']], look: [.3, .1], sp: '', seed: 7 }] }); },

  // 169 карта сети: большой сектор подсвечен, подпись BY STEVE'S ACCOUNT
  169: (c, T, s) => { const e = ev(s), hi = sm((T - e) / .6), k = lerp(1.18, 1, io(P(s, T)));
    bg(c, '#2a2026', '#141014');
    camT(c, k, 960, 520, () => { const N = []; for (let i = 0; i < 46; i++) { const a = i * 2.39996, r = 120 + 34 * Math.sqrt(i) * 11; N.push([960 + Math.cos(a) * r * .9, 520 + Math.sin(a) * r * .5]); }
      // сектор (клин) — «доля интернета»
      c.save(); c.globalAlpha = .25 + .55 * hi; c.beginPath(); c.moveTo(960, 520); c.arc(960, 520, 900, -1.25, -.2); c.closePath(); c.fillStyle = '#e0503a'; c.fill(); c.restore();
      c.strokeStyle = 'rgba(255,214,150,.3)'; c.lineWidth = 3; for (let i = 1; i < N.length; i++) { const j = (i * 7) % i; c.beginPath(); c.moveTo(...N[i]); c.lineTo(...N[j]); c.stroke(); }
      for (const [x, y] of N) { c.beginPath(); c.arc(x, y, 12, 0, TAU); c.fillStyle = '#ffc66e'; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); }
      c.beginPath(); c.arc(960, 520, 46, 0, TAU); c.fillStyle = '#e0503a'; c.fill(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); text(c, '▶', 964, 522, 40, '#fff4de'); });
    label(c, "BY STEVE'S ACCOUNT", T, tx(s), { y: 950 }); },

  // 170 Стив за монитором: медленный наезд; закрывает лицо руками к 12:04.4
  170: (c, T, s) => { const v0 = zoom(view(PO, 'mid'), 1.45, 60, 20), v = cam(s, T, v0, zoom(v0, 1.1, 20, -20)), e = ev(s), ch = C3(), C = ch.steve, hy = headY(C), k = sm((T - (e - .9)) / .9);
    const hands = k > 0 ? { L: { k: 1, fig: [lerp(-150, -62, k), lerp(hy + 330, hy - 10, k)] }, R: { k: 1, fig: [lerp(150, 62, k), lerp(hy + 330, hy - 10, k)] } } : {};
    scene(c, PO, v, T, { night: true, items: [monitor(v, T, [1180, 878])], cast: [seatAt(PO, C, 'C', { facing: 1, look: [lerp(.6, .1, k), lerp(.1, .5, k)], keys: [[0, 'worried'], [e - .6, 'sad']], seed: 7, lean: .1 * k, ...hands })] }); },

  // 171 тишина: Чад и Стив вдвоём, третий стул пуст; Чад кладёт руку Стиву на плечо (12:07.4)
  171: (c, T, s) => { const v0 = { cx: 980, cy: 560, k: 1.25 }, v = cam(s, T, v0, zoom(v0, 1.05, 0, 10)), e = ev(s), ch = C3(), br = Math.sin(TAU * (T - s.start) / 3.4);
    // Стив сидит, голова опущена, медленно дышит; Чад стоит справа за столом, кладёт левую руку ему на плечо (12:07.4)
    const st = seatAt(PO, ch.steve, 'C', { view: 'threeQuarter', facing: 1, look: [.1, .7], keys: [[0, 'sad']], seed: 7, lean: .1 + .015 * br, pose: { legs: [], bob: 6 * br } });
    const shP = toPlate(ch.steve.spec, st.at, st.fs, shPt(ch.steve, 1), 'seat'), k = sm((T - (e - 1)) / 1);
    const cs = { at: [1175, 1000], fs: .98 }, chad = { C: ch.chad, ...cs, view: 'threeQuarter', facing: -1, look: [-.6, lerp(.2, .45, k)], keys: [[0, 'sad']], sp: '', seed: 3, lean: .05 * k, tilt: -.04 * k + .01 * br, y: 1300,   // рисуется после Стива: кисть поверх его плеча
      };
    scene(c, PO, v, T, { night: true, cast: [st, chad],
      items: [item(v, [480, 908], 1000, (cc, x, y, kk) => chairEmpty(cc, x, y, kk * .92), 3.15), monitor(v, T, [1640, 878], .8)],
      // рука Чада как у рига: тонкая линия плечо -> локоть -> кисть-варежка; поднимается от бедра и ложится на плечо Стива к 12:07.4
      over: () => { const A = toS(v, toPlate(ch.chad.spec, cs.at, cs.fs, shPt(ch.chad, -1), 'feet')), Bt = toS(v, [shP[0] + 25, shP[1] - 25]), L = 330 * v.k * cs.fs,
          R0 = [A[0] + 10 * v.k, A[1] + L * .95], B = [lerp(R0[0], Bt[0], k), lerp(R0[1], Bt[1], k) + 1.5 * br], dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy), h = Math.sqrt(Math.max(0, (L / 2) ** 2 - (d / 2) ** 2)),
          El = [(A[0] + B[0]) / 2 - dy / d * h * -1, (A[1] + B[1]) / 2 + dx / d * h * -1];
        c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 7 * v.k; c.strokeStyle = INK; c.beginPath(); c.moveTo(...A); c.lineTo(...(El[1] > Math.max(A[1], B[1]) - 999 ? El : El)); c.lineTo(...B); c.stroke();
        c.beginPath(); c.ellipse(B[0], B[1], 17 * v.k, 13 * v.k, -.3, 0, TAU); c.fillStyle = '#f7f4ef'; c.fill(); c.lineWidth = 4; c.stroke(); c.restore(); } }); },
};
// пустой стул (спинка и сиденье) — третий из троих
function chairEmpty(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; rr(c, -130, -280 - 40, 260, 330, 40, '#3a2228', INK, 6.5); rr(c, -112, -262 - 40, 224, 300, 26, '#4c2c30'); rr(c, -150, -10, 300, 40, 14, '#3a2228', INK, 6); c.restore(); }
