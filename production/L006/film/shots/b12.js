// film/shots/b12.js — бит 12 «Кульминация: Denny's» (планы 177–194, 12:29.3–13:48.8). Google/Yahoo — торсы и руки с бейджами, без лиц.
import { cover, BY_NAME, C3, hero, toS, glowSpot, person, clamp, lerp, E, ev, tx, u01, sm, io, P, cam, view, zoom, fall, headY, shPt, label, bigNum, text, rr, bg, camT, whipIn, reenact, scene, seatAt, standAt, desk, item, sheet, INK, TAU, W, H } from './b10_14_lib.js';
import { sticksPlate, sticksPlateTop, dealPapers, trayP } from '../props_L6.js';
import { pancakeMenu, wristWatch, envelope } from '../props_L6x.js';
import { torsoFig, SUITS, anon, ANON, waitress6, camcorder, garageShade } from '../chars_L6.js';
import { boothGuests, dinerSign, barSign } from '../staging/extras.js';
import { calendarLeaves } from '../screens_L6x.js';
import { ytPlayer, camcorder2005 } from 'engine/templates/ytplayer.js';
import { walkLine } from '../walk_L6.js';

const BR = 'dennys_booth_rev', BO = 'dennys_booth';
const guests = (c, v, who, o = {}) => boothGuests(c, v, BY_NAME[BR], { who, ...o });
// стол кабинки с Чадом и Стивом (сторона героев)
const founders = (T, o = {}) => { const ch = C3(); return [seatAt(BO, ch.chad, 'L', { facing: 1, look: [.6, .1], keys: [[0, 'calm']], seed: 3, ...(o.chad || {}) }), seatAt(BO, ch.steve, 'C', { facing: 1, look: [.5, .1], keys: [[0, 'calm']], seed: 7, ...(o.steve || {}) })]; };
// сцена камкордера на улице у ресторана (бар): Чад и Стив
function street(x, T, o = {}) { const M = BY_NAME.bar_street, ch = C3(), hy = headY(ch.chad), cr = o.crown || 0, lb = o.laugh || 0;
  const v = o.v || { cx: 960, cy: 600, k: 1.15 };
  M.draw(x, v, T, T, { back: cc => barSign(cc, v, M), cast: [
    standAt('bar_street', ch.chad, M.L.spot('a'), { facing: 1, keys: [[0, 'happy']], seed: 3, lean: .25 * lb, ...(cr > 0 ? { L: { k: cr, fig: [-150, hy - 210] }, R: { k: cr, fig: [150, hy - 210] } } : {}) }),
    standAt('bar_street', ch.steve, M.L.spot('b'), { facing: -1, keys: [[0, 'happy']], seed: 7, lean: .25 * lb + (o.sway || 0), tilt: o.sway || 0 })] });
  if (cr > .2) for (const sp of ['a', 'b']) { const p = M.L.spot(sp), fs = M.fsAt(p[1]), Q = toS(v, [p[0], p[1] + (hy - 150) * fs]); x.save(); x.globalAlpha = sm((cr - .2) / .5); x.translate(Q[0], Q[1]); x.scale(v.k * fs * 1.6, v.k * fs * 1.6);
    x.beginPath(); x.moveTo(-90, 0); x.lineTo(-90, -70); x.lineTo(-45, -30); x.lineTo(0, -90); x.lineTo(45, -30); x.lineTo(90, -70); x.lineTo(90, 0); x.closePath(); x.fillStyle = '#ffc66e'; x.fill(); x.lineWidth = 8; x.strokeStyle = INK; x.stroke(); x.restore(); } }
const cam43 = (c, T, fn, name) => camcorder2005(c, W, H, T, x => fn(x), { date: 'OCT 9 2006', name, vw: W, vh: H, lw: 427, lh: 240 });

export const S = {
  177: (c, T, s) => { const v = cam(s, T, view(BR, 'wide'), zoom(view(BR, 'wide'), 1.07, 0, 30)); scene(c, BR, v, T, { over: () => guests(c, v, ['yahooA', 'yahooB'], { head: true }) }); label(c, 'YAHOO', T, tx(s), { y: 980 }); },
  178: (c, T, s) => { const v = cam(s, T, view(BR, 'hands'), zoom(view(BR, 'hands'), 1.1, 0, 20)); scene(c, BR, v, T, { over: () => guests(c, v, ['googleA', 'googleB'], { head: false }) });
    const a = ev(s, 0), f = fall(T, a + .35, .35); if (f.vis) sheet(c, 300, lerp(-200, 220, f.k), .7, { rot: -.08, w: 380, h: 220, big: 'ANOTHER DAY', bigSize: 48 }); label(c, 'GOOGLE', T, tx(s), { y: 980 }); },
  // 179 кабинка целиком: двое и двое; проезд над столом; бейджи поблёскивают
  179: (c, T, s) => { const M = BY_NAME[BO], v = cam(s, T, { cx: 820, cy: 600, k: 1.25 }, { cx: 1080, cy: 600, k: 1.25 }), ch = C3(), g = sm((T - ev(s)) / .3) * (1 - sm((T - ev(s) - .5) / .4));
    scene(c, BO, v, T, { cast: [seatAt(BO, ch.chad, 'L', { at: [380, 913], facing: 1, look: [.7, .1], seed: 3 }), seatAt(BO, ch.steve, 'L', { at: [700, 913], facing: 1, look: [.7, .1], seed: 7 })],
      over: () => { for (const [x, w] of [[1130, 'googleA'], [1470, 'googleB']]) { const Q = toS(v, [x, 821]); torsoFig(c, Q[0], Q[1], v.k * .98, { ...SUITS[w], head: true, hands: [[-140, 60], [140, 60]] }); const B = toS(v, [x + 112 * .98, 821 - 160]); glowSpot(c, B[0], B[1], 90 * v.k, '255,240,200', .6 * g); } } }); },
  // 180 меню с блинами, наезд в картинку
  180: (c, T, s) => { const M = BY_NAME.dennys_table_cu, v = cam(s, T, view('dennys_table_cu', 'mid'), { cx: 900, cy: 520, k: 1.9 }); scene(c, 'dennys_table_cu', v, T, { over: () => { const p = toS(v, [900, 780]); pancakeMenu(c, p[0], p[1], v.k * 1.3, { open: 1 }); } }); },
  // 181 ПРЕДСТАВИМ: официантка у стола, вип на Стива; рты по своим голосам
  181: (c, T, s) => { const e = ev(s), w = sm((T - (e - .2)) / .4), v = { cx: lerp(1450, 760, E.inOutCubic ? E.inOutCubic(w) : w), cy: 600, k: 1.45 }, ch = C3();
    const bl = Math.round(20 * Math.sin(Math.PI * w)); if (bl > 1) c.filter = `blur(${bl}px)`;
    scene(c, BO, v, T, { cast: [...founders(T, { steve: { sp: undefined, look: [.7, -.1] }, chad: { look: [.7, -.1] } }), standAt(BO, hero(waitress6), [1600, 1080], { facing: -1, fsK: 1, seed: 5, keys: [[0, 'smile']], sp: undefined, R: { k: 1, fig: [150, -420] }, heldR: (cc, Pt, sc) => trayP(cc, Pt[0], Pt[1], sc) })] });
    c.filter = 'none'; reenact(c, T); },
  // 182 ПРЕДСТАВИМ: официантка с тарелкой; рука GOOGLE поднимает палец; рука пододвигает всю тарелку
  182: (c, T, s) => { const v = cam(s, T, view(BR, 'mid'), zoom(view(BR, 'mid'), 1.08, 0, 40)), M = BY_NAME[BR], a = ev(s, 0), b = ev(s, 1), fin = sm((T - (a - .3)) / .3), pull = sm((T - (b - .5)) / .6);
    scene(c, BR, v, T, { cast: [standAt(BR, hero(waitress6), [1640, 1180], { facing: -1, seed: 5, keys: [[0, 'smile']], sp: undefined })],
      over: () => { guests(c, v, ['googleA', 'googleB'], { head: true, papers: 1 }); const pP = toS(v, [lerp(960, 1220, pull), lerp(960, 900, pull)]); sticksPlate(c, pP[0], pP[1], v.k * .9, { n: 6 });
        const G = toS(v, M.meta.guests[0]); c.save(); c.translate(G[0] + 150 * v.k, G[1] - lerp(-60, 170, fin) * v.k); c.scale(v.k, v.k); rr(c, -30, -30, 60, 60, 22, '#f4ece4', INK, 5); if (fin > .3) { rr(c, -10, -100 * fin, 22, 90 * fin, 10, '#f4ece4', INK, 5); } c.restore(); } });
    reenact(c, T); },
  // 183 лист с одной строкой скользит по столу; строка появляется
  183: (c, T, s) => { const v = cam(s, T, view(BR, 'hands'), zoom(view(BR, 'hands'), 1.1, 0, 40)), u = io((T - s.start) / 1.6), ln = sm((T - ev(s) + .4) / .4);
    scene(c, BR, v, T, { over: () => { guests(c, v, ['googleA', 'googleB'], { head: false, papers: 0 }); sheet(c, 960, lerp(700, 860, u), v.k * .95, { rot: lerp(.2, 0, u), w: 420, h: 300, draw: (cc, w, h) => { cc.save(); cc.beginPath(); cc.rect(-w / 2, -40, 40 + (w - 40) * ln, 80); cc.clip(); text(cc, 'OFFER:', -w / 2 + 90, 0, 32, '#2b2a3a'); cc.fillStyle = '#2b2a3a'; cc.fillRect(-w / 2 + 160, -6, w - 210, 12); cc.restore(); } }); } }); },
  // 184 цитата AS REPORTED; плитки-смайлы размножаются
  184: (c, T, s) => { bg(c); const n = Math.floor(1 + 60 * sm((T - ev(s, 1)) / 1.2)); camT(c, 1 + .05 * io(P(s, T)), 960, 540, () => {
      for (let i = 0; i < n; i++) { const x = 120 + (i % 12) * 152, y = 640 + Math.floor(i / 12) * 90; rr(c, x, y, 130, 76, 10, '#e8c890', INK, 4); text(c, '☺', x + 65, y + 40, 50, '#3a2a10'); }
      rr(c, 260, 170, 1400, 360, 18, '#f4ead2', INK, 7); text(c, 'AS REPORTED', 960, 230, 34, '#8a6a4a'); c.save(); c.globalAlpha = sm((T - tx(s)) / .3); text(c, '“unlimited resources”', 960, 380, 96, '#b03c24', { max: 1300 }); c.restore(); }); },
  // 185 кабель, счёт, конверты уезжают в коробку; крышка закрывается
  185: (c, T, s) => { bg(c, '#3a2c28', '#1e1614'); const es = [0, 1, 2, 3].map(i => ev(s, i)), lid = sm((T - (es[3] - .4)) / .4);
    c.fillStyle = '#5a3a24'; c.fillRect(0, 860, W, 220); c.save(); c.translate(960, 640); c.scale(1.6, 1.6); c.translate(-960, -760);
    const into = (i, draw) => { const u = sm((T - (es[i] - .6)) / .6), dn = sm((T - es[i]) / .3); const x0 = [560, 1360, 520][i], y0 = [700, 600, 640][i], x = lerp(x0, 960, u), y = lerp(y0, 700, u) - Math.sin(u * Math.PI) * 160 + 90 * dn; c.save(); c.globalAlpha = 1; draw(x, y, 1 - .3 * u); c.restore(); };
    rr(c, 700, 560, 520, 320, 8, '#b07a48', INK, 7);           // задняя стенка коробки
    into(0, (x, y, k) => { c.save(); c.translate(x, y); c.scale(k, k); c.lineWidth = 22; c.strokeStyle = INK; c.beginPath(); c.moveTo(-160, 40); c.bezierCurveTo(-60, -80, 40, 120, 160, 0); c.stroke(); c.lineWidth = 12; c.strokeStyle = '#3a6ea8'; c.stroke(); rr(c, 150, -26, 60, 52, 6, '#d8ceb8', INK, 5); c.fillStyle = '#c8a040'; c.fillRect(208, -16, 26, 8); c.fillRect(208, 8, 26, 8); c.restore(); });
    into(1, (x, y, k) => sheet(c, x, y, k * .8, { w: 260, h: 340, head: 'BILL', lines: 5 }));
    into(2, (x, y, k) => envelope(c, x, y + 80, k * .9, { label: 'LAWYERS', air: true }));
    rr(c, 680, 700, 560, 220, 8, '#c8905a', INK, 7); text(c, 'GOOGLE', 960, 810, 48, 'rgba(60,30,10,.55)');
    if (lid > .01) { c.save(); c.translate(680, 700); c.rotate(-(1 - lid) * 1.9); rr(c, 0, -24, 560, 30, 6, '#d8a068', INK, 6); c.restore(); } c.restore(); },
  // 186 семь листков, седьмой — ≈ 1 WEEK
  186: (c, T, s) => { const e = ev(s), t0 = s.start + .2, leaves = [...Array(7)].map((_, i) => ({ text: i < 6 ? 'DAY ' + (i + 1) : '≈ 1 WEEK', at: i ? lerp(t0, e - .35, i / 6) : s.start - 1 })); const k = 1 + .04 * leaves.filter(L => T > L.at).length / 7;
    camT(c, k, 960, 540, () => calendarLeaves(c, T, { leaves })); },
  // 187 ночь, парковка: у капота Чад, Стив и двое силуэтов; бумаги ложатся на капот; наезд: рука подписывает, часы 3:00
  187: (c, T, s) => { const M = BY_NAME.dennys_parking, a = ev(s, 0), b = ev(s, 1), z = io((T - b + .3) / 1.1), ch = C3();
    const v = cover({ cx: lerp(1000, 1450, z), cy: lerp(600, 690, z), k: lerp(1.12, 2.0, z) }), f = fall(T, a, .5), hood = M.meta.spots.hood;
    scene(c, 'dennys_parking', v, T, { back: cc => dinerSign(cc, v, M), cast: [standAt('dennys_parking', ch.chad, [1140, 1000], { facing: 1, seed: 3, look: [.5, .3], ...(T < a ? { R: { k: 1, fig: [150, -420] }, heldR: (cc, Pt, sc) => dealPapers(cc, Pt[0], Pt[1], sc * .8) } : {}) }), standAt('dennys_parking', ch.steve, [880, 1010], { facing: 1, seed: 7, look: [.6, .2] }),
      ...(z < .01 ? [standAt('dennys_parking', hero(() => anon(0), 'anon0'), [1800, 980], { facing: -1, seed: 4, ...ANON, dim: .8, dimCol: 'rgba(46,24,20,.8)' }), standAt('dennys_parking', hero(() => anon(1), 'anon1'), [1640, 1060], { facing: -1, seed: 5, ...ANON, dim: .8, dimCol: 'rgba(46,24,20,.8)' })] : [])],
      items: [{ y: 990, draw: () => { if (T >= a - .01) { const p = toS(v, [hood[0], lerp(hood[1] - 120, hood[1], f.k)]); dealPapers(c, p[0], p[1] + 30 * v.k, v.k * .9, { signed: sm((T - b - .4) / 1) * 2 }); } } }] });
    const wu = E.outCubic(clamp((T - b - .5) / .5)); if (wu > 0) wristWatch(c, 1150 + 30 * Math.sin(T * 6), lerp(1300, 820, wu), 1.4, { h: 3, m: 0, glint: .5 });
    label(c, '3:00 AM', T, tx(s), { y: 980 }); },
  // 188 пустая тарелка, крошки; $1.65B встаёт; IN GOOGLE STOCK
  188: (c, T, s) => { const M = BY_NAME.dennys_table_cu, v = view('dennys_table_cu', 'wide'); scene(c, 'dennys_table_cu', v, T, { over: () => { const p = toS(v, M.meta.spots.plate); sticksPlateTop(c, p[0], p[1] + 140, 1.4, { n: 'crumbs' }); } });
    const e = ev(s), up = E.outCubic(clamp((T - e) / .35)); if (T > e) { c.save(); c.translate(0, (1 - up) * 160); bigNum(c, '$1.65B', T, e, { y: 330, size: 230 }); c.restore(); } label(c, 'IN GOOGLE STOCK', T, ev(s, 1), { y: 520, size: 56 }); },
  // 189 листок OCT 9, 2006; Чад рядом хлопает себя по лбу
  189: (c, T, s) => { const e = ev(s), ch = C3(), hy = headY(ch.chad), k = sm((T - (e - .25)) / .25) * (1 - sm((T - e - .5) / .4));
    bg(c); camT(c, 1 + .05 * io(P(s, T)), 900, 540, () => { calendarLeaves(c, T, { leaves: [{ text: 'OCT 9, 2006', at: tx(s) - .4 }], rect: { x: -260, y: 0, w: 1440, h: 1080 } });
      person(c, { cx: 960, cy: 540, k: 1 }, T, T, { C: ch.chad, at: [1420, 1160], fs: 1.0, facing: -1, view: 'threeQuarter', sp: '', keys: [[0, 'calm'], [e - .1, 'jawDrop']], seed: 3, shadow: false, shade: garageShade([.5, -1]), R: { k: Math.max(k, .001), fig: [40, hy - 60] } }); }); },
  // 190 Чад и Стив выбегают на улицу с камерой; вывеска ресторана за спиной
  190: (c, T, s) => { const M = BY_NAME.dennys_parking, v = cover(cam(s, T, { cx: 760, cy: 640, k: 1.2 }, { cx: 1180, cy: 640, k: 1.2 })), ch = C3();
    const wC = walkLine(T, { C: ch.chad, from: [260, 1040], to: [1500, 1040], t0: s.start - .3, t1: s.end + .3, fs: y => M.fsAt(y), view: 'side', facing: 1, stride: 300, lift: 1.6 });
    const wS = walkLine(T, { C: ch.steve, from: [-120, 1060], to: [1120, 1060], t0: s.start - .3, t1: s.end + .3, fs: y => M.fsAt(y), view: 'side', facing: 1, stride: 300, lift: 1.6, ph0: .5 });
    scene(c, 'dennys_parking', v, T, { back: cc => { const r = sm((T - (ev(s) - .5)) / .5); const Q = toS(v, [1700, 300]); cc.save(); cc.globalAlpha = r; cc.translate(Q[0], Q[1]); cc.scale(v.k, v.k); cc.fillStyle = '#3a2a22'; cc.fillRect(-12, 0, 24, 600); rr(cc, -240, -70, 480, 120, 12, '#f4ead2', INK, 6); text(cc, 'BAR & GRILL', 0, -8, 60, '#7a2414', { f: 'Georgia, serif' }); cc.restore(); },
      cast: [{ C: ch.steve, ...wS, keys: [[0, 'happy']], sp: '', seed: 7 }, { C: ch.chad, ...wC, keys: [[0, 'happy']], sp: '', seed: 3, R: { k: 1, fig: [170, -470] }, heldR: camcorder(1, 1) }] }); },
  191: (c, T, s) => cam43(c, T, x => street(x, T, { crown: sm((T - (ev(s) - .6)) / .6) }), 'b191'),
  192: (c, T, s) => { const v = cam(s, T, { cx: 900, cy: 520, k: 1.6 }, { cx: 900, cy: 500, k: 1.8 }); cam43(c, T, x => street(x, T, { v, sway: .12 * Math.sin((T - ev(s, 0)) * 5) * sm((T - ev(s, 0)) / .3), laugh: sm((T - ev(s, 1)) / .4) }), 'b192'); },
  // 193 это видео в плеере; счётчик растёт; звёздочка
  193: (c, T, s) => { const e = ev(s); camT(c, lerp(1, 1.08, io(P(s, T))), 960, 540, () => ytPlayer(c, T, { theme: 'warm', title: 'Two kings', counter: { label: 'Views', from: 1200, to: 2400000, at: s.start, dur: 3.8 },
      video: (x, w, h) => { x.save(); x.scale(w / 1920, h / 1080); street(x, T, {}); x.restore(); } }));
    const a = sm((T - e) / .3); if (a > 0) { c.save(); c.globalAlpha = a; c.translate(1640, 330); c.rotate(T * .5); text(c, '★', 0, 0, 120 * (1 + .2 * (1 - a)), '#ffc66e', { stroke: 8 }); c.restore(); } },
  // 194 шкала FEB 14, 2005 -> OCT 2006; бегунок у домена, упирается в значок парковки
  194: (c, T, s) => { bg(c, '#2e2428', '#161012'); const a = ev(s, 0), b = ev(s, 1), run = T < a ? lerp(0, .12, sm((T - s.start) / (a - s.start))) : lerp(.12, 1, sm((T - a) / (b - a))), x0 = 160, x1 = 3200;
    const pan = lerp(0, 1500, io(P(s, T)));
    c.save(); c.translate(-pan, 0); c.fillStyle = '#857b69'; c.fillRect(x0, 600, x1 - x0, 24); c.fillStyle = '#ffc66e'; c.fillRect(x0, 600, (x1 - x0) * run, 24);
    text(c, 'FEB 14, 2005', x0 + 40, 700, 40, '#f4ead2', { al: 'left' }); text(c, 'OCT 2006', x1 - 40, 700, 40, '#f4ead2', { al: 'right' });
    rr(c, x0 + 230, 460, 220, 90, 10, '#f4ead2', INK, 5); text(c, 'www.', x0 + 340, 506, 40, '#2b4f96');
    rr(c, x1 - 110, 450, 110, 110, 14, '#2b4f96', INK, 6); text(c, 'P', x1 - 55, 506, 74, '#fff');
    const rx = x0 + (x1 - x0) * run; c.beginPath(); c.arc(rx, 612, 34, 0, TAU); c.fillStyle = '#e0503a'; c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.restore();
    label(c, '20 MONTHS', T, tx(s), { y: 260, size: 80 }); },
};
