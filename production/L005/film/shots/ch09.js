// film/shots/ch09.js — постановка гл. 9 «Silver Thursday» L005 (исполнитель гл. 5–9). Ключ плана — 'глава|начало текста' (film/keys.js).
// Рисовальщик: x => {...}, x = { ctx, s, t, d, T, cam, camAt, solo, API }. Время — по словам (tw / EV, x.s.snap), без секунд руками.
// Подача: ГЛАВНЫЙ ПИК — рывок в каждом плане, 2,5D-наезды (Bache, офис Хантов ночью), действие героя на слове.
// Локации: L18 Bache, L15 зал COMEX, L06 офис Хантов (ночь 25.03 / утро 26.03), L19 Tiffany. Шаблоны (T-*) — ядро.
// Сквозное: весы залога на столе Bache (#264, #268), газета NYT с объявлением Tiffany в руках Банкера (#277–#281), лента телетайпа (#284–#288).
// #295/#296 — в финале нативная 3D-сцена comex «crash» (clips3d/ch09.js, ведущий исполнитель); здесь 2D-запасной вариант: тот же зал проездом обратно.
import { clamp, lerp, E, W, H, A, hero, txt, INK, RED, FONT, MONO, SERIF, hash01, glowSpot, contact, NOPROP, stampStrike, handsetHeld,
  loc, vf, c25, shot, st, sit, headP, chestP, sine, u01, ez, pop, tw, tplRect, crt, chartScreen, amberText, scales, ingot,
  paperInHands, nytPage, phone70, tape, drawerBox, flash3, flashFrame, shoutLines, CREAM, AMBER , wallCalendar, stampTool, STAMP_TIP, stampMark, onQuad } from './lib59.js';
import { cigarette, newspaper } from '../props_L5.js';

const BA = loc('L18-bache'), FL = loc('L15-comex-floor'), HU = loc('L06-hunt-office'), TF = loc('L19-tiffany'), HL = loc('L03-hl-office');
// ---------- помощники главы ----------
// весы залога на столе Bache (перед телефоном, у ближней кромки): база плейта, масштаб плейта и глубина столешницы (2,5D)
const SC_P = [1480, 674], SC_S = .58, SC_Z = 7.4;
const panL = tilt => [SC_P[0] - 210 * SC_S * Math.cos(tilt), SC_P[1] - 300 * SC_S - 210 * SC_S * Math.sin(tilt) + 142 * SC_S];   // дно левой чаши (плейт)
// слиток в кисти (координаты кисти: +x — по предплечью; abs 0 — горизонтально)
const ingotHeld = A.held(q => ingot(q, [0, 34], 118), { abs: 0, id: 'ingot' });
// трубка у уха (плейт): голова героя ± ухо, кисть — середина трубки
const earAt = (P, fs, f, seat = false) => [P[0] + f * 96 * fs, P[1] - (seat ? 430 : 672) * fs];
// ярлык над чашей (между цепочками): P — база весов (экран), s — масштаб весов, tilt; не под чашей — там основание и герой
function panLabel(c, P, s, tilt, text, k, col = INK) { if (k <= 0) return; const a = clamp(tilt, -.32, .32), qx = P[0] - 210 * s * Math.cos(a), qy = P[1] - 300 * s - 210 * s * Math.sin(a) + 150 * s - 40 * s;
  const px = P[0] - 40 * s, py = P[1] - 300 * s - 150 * s;   // над коромыслом, правее чаши (не на лице героя слева); указатель — к чаше
  c.save(); c.globalAlpha = clamp(k * 3); c.strokeStyle = 'rgba(242,232,208,.9)'; c.lineWidth = 4; c.setLineDash([10, 8]); c.beginPath(); c.moveTo(px - 60, py + 26); c.lineTo(qx, qy); c.stroke(); c.restore();
  const e = E.outBack(clamp(k)); c.save(); c.translate(px, py); c.scale(e, e); c.font = `900 44px ${FONT}`; const w = c.measureText(text).width + 34;
  c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-w / 2 + 4, -28 + 5, w, 56); c.fillStyle = '#f2e8d0'; c.beginPath(); c.roundRect(-w / 2, -28, w, 56, 8); c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
  c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 0, 2); c.restore(); }
// облачко реплики (знак разговора, F «Знак разговора — облачко»): хвост к P (экран), текст text, k 0..1 появление
function bubble(c, P, text, size, k, o = {}) {
  if (k <= 0) return; const s = E.outBack(clamp(k)); c.save(); c.font = `900 ${Math.round(size)}px ${FONT}`; const w = c.measureText(text).width + size * 1.4, h = size * 1.9;
  const cx = P[0] + (o.dx ?? -w * .1), cy = P[1] - (o.up ?? h * 1.15); c.translate(P[0], P[1]); c.scale(s, s); c.translate(-P[0], -P[1]);
  c.fillStyle = o.bg || '#f6f0e0'; c.strokeStyle = INK; c.lineWidth = Math.max(3, size * .09); c.lineJoin = 'round';
  const body = () => { c.beginPath(); c.roundRect(cx - w / 2, cy - h / 2, w, h, h * .45); }, tail = () => { c.beginPath(); c.moveTo(cx - w * .08, cy + h * .3); c.lineTo(P[0], P[1]); c.lineTo(cx + w * .06, cy + h * .3); c.closePath(); };
  tail(); c.stroke(); body(); c.stroke(); tail(); c.fill(); body(); c.fill();   // контур — снаружи, заливки поверх: хвост слит с облачком без шва
  txt(c, text, cx, cy + size * .04, size, o.col || RED, { max: w * .92 }); c.restore();
}
// календарь на стене (шаблон T-year плана): P — гвоздь (плейт), w — ширина листа (плейт)
function wallCal(x, g, P, w) { const S = g.S(P), ww = w * g.k(P), te = x.s.ev && x.s.ev[0] ? x.s.ev[0].t : 0;   // свой календарь lib59 (без тёмной карточки шаблона)
  wallCalendar(x.ctx, S, ww, x.s.titles || '', x.t - te); }
// монитор котировок над залом COMEX (график серебра этого плана — шаблон ядра)
const hallCrt = (x, g, P, w) => crt(x.ctx, g.S(P), w * g.k(P), chartScreen(x), { mount: 'ceil' });
// стол-вставка (столешница у нижней кромки кадра): y — верх столешницы (экран), col — дерево
function deskStrip(c, y, col = ['#6a4426', '#3a2414']) { const g = c.createLinearGradient(0, y, 0, H); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]); c.fillStyle = g; c.fillRect(-80, y, W + 160, H - y + 80);
  c.fillStyle = 'rgba(255,220,170,.18)'; c.fillRect(-80, y, W + 160, 8); c.fillStyle = INK; c.fillRect(-80, y + 8, W + 160, 3); }
// бумажная лента телетайпа на столе (вставка): лежит наискосок, строка текста
function tapeOnDesk(c, x0, y0, len, w, a, text) { c.save(); c.translate(x0, y0); c.rotate(a); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(6, -w / 2 + 10, len, w);
  c.fillStyle = '#f2ecda'; c.fillRect(0, -w / 2, len, w); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(0, -w / 2, len, w);
  c.fillStyle = 'rgba(40,40,60,.35)'; for (let i = 0; i * w * .32 < len; i++) { c.beginPath(); c.arc(i * w * .32 + 8, -w * .38, 3, 0, 7); c.fill(); c.beginPath(); c.arc(i * w * .32 + 8, w * .38, 3, 0, 7); c.fill(); }
  c.font = `800 ${Math.round(w * .42)}px 'Courier New', monospace`; c.textBaseline = 'middle'; c.fillStyle = '#1a1a2a'; c.fillText(text, w * .5, 2, len - w); c.restore(); }
// лампы Bache: настольные (абажуры) и потолочные панели — мигание 2 кадра (не весь кадр); P — плейт, on 0|1
const BA_LAMPS = [[1733, 478, 150], [307, 500, 120]], BA_PANELS = [[600, 26, 252, 22], [1070, 26, 345, 22], [608, 133, 186, 14], [1043, 133, 172, 14]];
function bacheLamps(c, g, off) {
  for (const [x0, y0, w, h] of BA_PANELS) { const A0 = g.S([x0, y0]), B0 = g.S([x0 + w, y0 + h]); c.fillStyle = `rgba(10,16,22,${(.85 * off).toFixed(3)})`; c.fillRect(A0[0] - 6, A0[1] - 6, B0[0] - A0[0] + 12, B0[1] - A0[1] + 12); }
  for (const [lx, ly, r] of BA_LAMPS) { const P = g.S([lx, ly]); if (off > .5) { c.save(); c.globalCompositeOperation = 'multiply'; const gr = c.createRadialGradient(P[0], P[1], 0, P[0], P[1], r * g.k([lx, ly]));
    gr.addColorStop(0, 'rgba(40,40,60,.75)'); gr.addColorStop(1, 'rgba(40,40,60,0)'); c.fillStyle = gr; c.fillRect(P[0] - r * 2 * g.k(), P[1] - r * 2 * g.k(), r * 4 * g.k(), r * 4 * g.k()); c.restore(); } else glowSpot(c, P[0], P[1], r * g.k([lx, ly]), '255,210,140', .25); }
}
// мигание ламп: 3 провала по 2 кадра после t0
const blink = (t, t0) => { const u = t - t0; return u >= 0 && (u < .067 || (u >= .2 && u < .267) || (u >= .4 && u < .467)) ? 1 : 0; };
// газета в руках Банкера: полоса — первая (front) или объявление Tiffany (ad); box — рамка «FULL-PAGE AD · TIFFANY & CO.» на первой полосе

// ---------- ревью ведущего (S4, S5, S8): вставки с рукой узнаваемого героя «через плечо», цифры и документы — в сцене ----------
// камера вставки: рисунок в экранных координатах базового кадра b движется вместе с камерой плана (наезд, рывок, дрейф) — не «наклейка»
function camXf(c, v, b) { const z = v.k / b.k; c.translate(W / 2 + (b.cx - v.cx) * v.k, H / 2 + (b.cy - v.cy) * v.k); c.scale(z, z); c.translate(-W / 2, -H / 2); }
// рука со штампом героя «через плечо» (затылок и плечо в углу кадра, рукав с манжетой, кисть со штампом): приходит из-под кадра, бьёт на t0 в AT, уходит
function stampOS(c, x, o) { const { t } = x, k = o.fs ?? 2.2, pad = o.pad ?? 120, tip = STAMP_TIP * k, AT = o.at, UP = [AT[0] + 30, AT[1] - 160], R0 = o.rest || [AT[0] + 260, H + 260];
  const hk = A.hand(t, [[0, R0], [Math.max(.02, o.t0 - .38), [UP[0], UP[1] - tip]], [o.t0, [AT[0], AT[1] - tip]], [o.t0 + .14, [AT[0], AT[1] - tip]], [o.t0 + .32, [UP[0], UP[1] - tip]], [o.t0 + .8, R0]]);
  if (t >= o.t0) stampMark(c, AT, pad * k, o.text, 1, o.a ?? -.06, RED, { pad: true });
  if (t >= o.t0 && t < o.t0 + .14) { c.save(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 4; for (let i = 0; i < 6; i++) { const a = -Math.PI * (.1 + .16 * i), r0 = pad * k * .45, r1 = pad * k * .62; c.beginPath(); c.moveTo(AT[0] + Math.cos(a) * r0, AT[1] + Math.sin(a) * r0 * .5); c.lineTo(AT[0] + Math.cos(a) * r1, AT[1] + Math.sin(a) * r1 * .5); c.stroke(); } c.restore(); }
  return A.overShoulder(c, t, x.T, { C: hero(o.who), side: o.side || 'R', hand: hk.to, fs: k, held: stampTool({ pad, a: o.a ?? -.06 }), grip: 'fist', dx: o.dx, dy: o.dy, keys: [[0, 'calm']] }); }
// телетайп 70-х на столе (вставка, экран): P — центр низа корпуса, s — масштаб (1 ≈ 620 px ширины); лента выходит из щели справа (возвращает щель)
function teletype(c, P, s, t) { c.save(); c.translate(P[0], P[1]); c.scale(s, s); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 6;
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 6, 340, 40, 0, 0, 7); c.fill();
  const g = c.createLinearGradient(0, -420, 0, 0); g.addColorStop(0, '#d8d0bc'); g.addColorStop(1, '#a49a84'); c.fillStyle = g;
  c.beginPath(); c.moveTo(-310, 0); c.lineTo(-280, -260); c.lineTo(280, -260); c.lineTo(310, 0); c.closePath(); c.fill(); c.stroke();             // корпус
  c.fillStyle = '#8a826e'; c.beginPath(); c.roundRect(-230, -420, 460, 170, 18); c.fill(); c.stroke();                                         // колпак
  c.fillStyle = '#f4efe0'; c.fillRect(-170, -470, 340, 90); c.strokeRect(-170, -470, 340, 90);                                                 // бумага на валике
  c.fillStyle = 'rgba(40,40,60,.45)'; for (let i = 0; i < 4; i++) c.fillRect(-150, -455 + i * 20, 200 + 80 * hash01(i + Math.floor(t * 6)), 6);
  c.fillStyle = '#2a2a30'; c.beginPath(); c.ellipse(-200, -420, 28, 28, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.ellipse(200, -420, 28, 28, 0, 0, 7); c.fill(); c.stroke();
  for (let r = 0; r < 4; r++) for (let i = 0; i < 11 - r; i++) { c.fillStyle = '#3a3a40'; c.beginPath(); c.roundRect(-230 + r * 18 + i * 42, -200 + r * 46, 34, 34, 6); c.fill(); c.lineWidth = 3; c.stroke(); }
  c.fillStyle = '#1a1a20'; c.fillRect(250, -150, 50, 26); c.lineWidth = 4; c.strokeRect(250, -150, 50, 26);                                    // щель ленты
  c.restore(); return [P[0] + 300 * s, P[1] - 137 * s]; }
// разделитель сплита и полка-подпись (табличка на столе/двери — в своём кадре)
function splitHalf(x, side, fn) { const c = x.ctx; c.save(); c.beginPath(); c.rect(side < 0 ? 0 : W / 2, 0, W / 2, H); c.clip(); c.translate(side * W / 4, 0); fn(); c.restore(); }
function deskPlaque(c, P, w, text, k = 1) { if (k <= 0) return; const h = w * .2; c.save(); c.translate(P[0], P[1]); c.globalAlpha = clamp(k * 3);
  const g = c.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#e8c870'); g.addColorStop(1, '#a8823a'); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-w / 2 + 6, -h / 2 + 8, w, h);
  c.fillStyle = g; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, h * .15); c.fill(); c.lineWidth = Math.max(2, h * .07); c.strokeStyle = INK; c.stroke();
  txt(c, text, 0, h * .04, h * .56, '#2a1a08', { f: SERIF, wt: 700, max: w * .9 }); c.restore(); }
const nytFront = nytPage({});
const nytWithBox = (q, w, h) => { nytFront(q, w, h); const y0 = h * .22, bh = h * .2; q.fillStyle = '#efe9da'; q.fillRect(w * .08, y0, w * .84, bh); q.strokeStyle = RED; q.lineWidth = Math.max(3, w * .012); q.strokeRect(w * .08, y0, w * .84, bh);
  txt(q, 'FULL-PAGE AD', w / 2, y0 + bh * .32, w * .075, '#141014', { max: w * .78 }); txt(q, 'TIFFANY & CO.', w / 2, y0 + bh * .7, w * .085, RED, { f: SERIF, wt: 700, max: w * .78 }); };
const nytAd = nytPage({ ad: true });

export const SHOTS = {
  // ===== ревью ведущего S8: цифры и документы — в сцене (было: тёмные карточки шаблона) =====
  '9|a margin call.': x => { const { t } = x, tm = tw(x, 'margin', .14);   // ВСТАВКА ночью через плечо Херберта: он поднимает в кадр телекс — MARGIN CALL на «margin»
    const b = { cx: 925, cy: 470, k: 1.45 }, v = vf(x, HU, [b.cx, b.cy, b.k]), Hb = hero('herbert');
    shot(x, HU, v, { night: true, blur: 6, over: c => { c.save(); camXf(c, v, b); const up = E.outCubic(clamp((t - tm + .2) / .26)), cx = 1010, top = lerp(1150, 150, up), pw = 700, ph = 820, a = .03;
      c.save(); c.translate(cx, top); c.rotate(a); c.translate(-pw / 2, 0); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(16, 18, pw, ph); c.fillStyle = '#efe8d2'; c.fillRect(0, 0, pw, ph); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(0, 0, pw, ph);
      c.fillStyle = 'rgba(40,40,60,.35)'; for (let i = 0; i < 4; i++) c.fillRect(pw * .08, ph * (.08 + i * .045), pw * (i % 2 ? .5 : .7), 7);
      txt(c, 'TELEX · BACHE & CO. · NEW YORK', pw / 2, ph * .3, 34, '#3a3434', { f: "'Courier New', monospace", wt: 800, max: pw * .9 });
      txt(c, 'MARGIN', pw / 2, ph * .46, 132, RED, { f: "'Courier New', monospace", wt: 900, max: pw * .9 }); txt(c, 'CALL', pw / 2, ph * .61, 132, RED, { f: "'Courier New', monospace", wt: 900, max: pw * .9 });
      c.fillStyle = 'rgba(40,40,60,.35)'; for (let i = 0; i < 5; i++) c.fillRect(pw * .08, ph * (.72 + i * .045), pw * (i % 3 === 2 ? .45 : .78), 7); c.restore();
      const HLp = [cx - pw / 2 + 40, top + ph * .66], HRp = [cx + pw / 2 - 30, top + ph * .7];
      const os = A.overShoulder(c, t, x.T, { C: Hb, side: 'L', hand: HRp, fs: 2.2, grip: 'pinch', keys: [[0, 'worried']] });
      if (os.body && os.body.sh) A.insertArm(c, { C: Hb, sh: os.body.sh[0], hand: HLp, k: 2.2, grip: 'pinch', side: 1, noExt: true, lit: 'auto' });
      c.restore(); A.track(c, 'telex', [cx, top + ph / 2], 'held'); } }); },
  '9|Silver Thursday.': x => { const { t } = x, th = tw(x, 'Thursday', .46);   // СРЕДНИЙ Bache: трейдер у терминала котировок на столе; на «Thursday» по экрану бежит SILVER THURSDAY, трейдер хватается за голову (shock)
    const b = { cx: 880, cy: 560, k: 1.4 }, v = vf(x, BA, [b.cx, b.cy, b.k]), Tr = st(BA, 'trader80', [820, 880], { face: 'worried', facing: 1, look: [.45, .3] }), fs = Tr.fs, k = ez(t, th - .05, .22);
    Tr.keys = [[0, 'worried'], [th + .03, 'shock']]; Tr.L = { k, to: [Tr.at[0] - 120 * fs, Tr.at[1] - 760 * fs] }; Tr.R = { k, to: [Tr.at[0] + 110 * fs, Tr.at[1] - 770 * fs] };
    shot(x, BA, v, { cast: [Tr], over: c => { c.save(); camXf(c, v, b);
      const y0 = 860; c.fillStyle = '#8a8478'; c.fillRect(-120, y0, W + 240, H - y0 + 200); c.fillStyle = '#c8c2b4'; c.fillRect(-120, y0, W + 240, 12); c.fillStyle = INK; c.fillRect(-120, y0 + 12, W + 240, 4);   // ближняя кромка стола
      crt(c, [1380, 640], 760, (q, x0, y0q, w, h) => { q.fillStyle = '#04100a'; q.fillRect(x0, y0q, w, h);
        txt(q, 'SILVER  $/OZ', x0 + w * .5, y0q + h * .2, h * .12, '#5dff9a', { f: "'Courier New', monospace", wt: 900 }); txt(q, '▼ FALLING', x0 + w * .5, y0q + h * .38, h * .12, '#ff6a4a', { f: "'Courier New', monospace", wt: 900 });
        if (t >= th) { const n = Math.min(15, Math.floor((t - th) / .018) + 1), str = 'SILVER THURSDAY'.slice(0, n); q.save(); q.shadowColor = '#ffb84a'; q.shadowBlur = 16; txt(q, str, x0 + w * .5, y0q + h * .7, h * .17, AMBER, { f: "'Courier New', monospace", wt: 900, max: w * .92 }); q.restore(); } }, { case: '#c8c0ae', case2: '#8a8272' });
      c.restore(); } }); },
  '9|about one hundred twenty-two million dollars': x => { const { t } = x, tm = tw(x, 'million', 1.56);   // ВСТАВКА через плечо главы Bache: арифмометр на столе; он пробивает долг Хантов — на «million» итог $122,000,000 · OWED TO BACHE на ленте
    const b = { cx: 1300, cy: 520, k: 1.45 }, v = vf(x, BA, [b.cx, b.cy, b.k]), Bb = hero('bacheBoss'), entries = ['31,400,000', '28,750,000', '33,100,000', '28,750,000'];
    const press = t < tm ? [.25, .62, .95, 1.28].filter(q => q < t).length : 4, tot = t >= tm;
    shot(x, BA, v, { blur: 6, over: c => { c.save(); camXf(c, v, b); c.fillStyle = '#6a5a4a'; c.fillRect(-120, 720, W + 240, 600); c.fillStyle = '#9a8a72'; c.fillRect(-120, 720, W + 240, 12); c.fillStyle = INK; c.fillRect(-120, 732, W + 240, 4);
      const M = [840, 960]; c.save(); c.translate(M[0], M[1]); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 6; c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 10, 360, 40, 0, 0, 7); c.fill();
      c.fillStyle = '#4a5058'; c.beginPath(); c.moveTo(-330, 0); c.lineTo(-290, -250); c.lineTo(290, -250); c.lineTo(330, 0); c.closePath(); c.fill(); c.stroke();
      for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { c.fillStyle = i === 8 ? '#c87a2a' : '#e8e4da'; c.beginPath(); c.roundRect(-250 + i * 56 + r * 10, -205 + r * 62, 44, 44, 8); c.fill(); c.lineWidth = 3; c.stroke(); }
      c.restore();
      const tw0 = 380, lines = press + (tot ? 2 : 0), th0 = 150 + lines * 72, X0 = M[0] - tw0 / 2, Y1 = M[1] - 250;
      c.fillStyle = '#f6f0dc'; c.fillRect(X0, Y1 - th0, tw0, th0); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(X0, Y1 - th0, tw0, th0);
      for (let i = 0; i < press; i++) txt(c, entries[i] + ' +', X0 + tw0 - 24, Y1 - 40 - (lines - 1 - i) * 72, 44, '#2a2a3a', { f: "'Courier New', monospace", wt: 800, al: 'right' });
      if (tot) { const u = E.outBack(clamp((t - tm) / .2)); c.save(); c.translate(X0 + tw0 / 2, Y1 - 112); c.scale(u, u); txt(c, '$122,000,000', 0, 0, 66, RED, { f: "'Courier New', monospace", wt: 900, max: tw0 - 20 }); c.restore();
        txt(c, 'OWED TO BACHE', X0 + tw0 / 2, Y1 - 40, 40, '#2a2a3a', { f: "'Courier New', monospace", wt: 900, max: tw0 - 20 }); c.fillStyle = RED; c.fillRect(X0 + 20, Y1 - 152, tw0 - 40, 5); }
      txt(c, 'SOURCE: SEC', X0 + tw0 + 150, Y1 - 60, 34, CREAM, { wt: 800, stroke: 5, sc: INK });
      const keyAt = i => [M[0] - 250 + ((i * 3) % 8) * 56 + 22 + (i % 3) * 10, M[1] - 205 + (i % 3) * 62 + 22], KT = [M[0] - 250 + 8 * 56 + 22, M[1] - 205 + 22];
      const ks = [[0, [keyAt(0)[0] + 40, keyAt(0)[1] - 90]], [.2, keyAt(0)], [.3, [keyAt(1)[0], keyAt(1)[1] - 50]], [.58, keyAt(1)], [.7, [keyAt(2)[0], keyAt(2)[1] - 50]], [.92, keyAt(2)], [1.05, [keyAt(3)[0], keyAt(3)[1] - 50]], [1.26, keyAt(3)], [Math.max(1.4, tm - .3), [KT[0], KT[1] - 70]], [tm, KT], [tm + .2, KT], [tm + .5, [KT[0] + 40, KT[1] - 110]]];
      A.overShoulder(c, t, x.T, { C: Bb, side: 'R', hand: A.hand(t, ks).to, fs: 2.2, grip: 'point', keys: [[0, 'worried']] });
      c.restore(); } }); },
  "9|In Paul Volcker's telling,": x => { const { t } = x, tt = tw(x, 'telling', .78);   // ВСТАВКА кабинет ФРС: через плечо Волкера — его мемуары раскрыты на столе; на «telling» он ведёт пальцем по строке; подпись IN VOLCKER'S TELLING
    const b = { cx: 940, cy: 470, k: 1.45 }, v = vf(x, HL, [b.cx, b.cy, b.k]), Vk = hero('volcker');
    shot(x, HL, v, { blur: 6, over: c => { c.save(); camXf(c, v, b); c.fillStyle = '#5a3a22'; c.fillRect(-120, 640, W + 240, 700); c.fillStyle = '#7a5232'; c.fillRect(-120, 640, W + 240, 12);
      const C0 = [900, 830], pw = 430, ph = 300; c.save(); c.translate(C0[0], C0[1]); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-pw - 20, -ph / 2 + 20, 2 * pw + 40, ph);
      c.fillStyle = '#2a3a5a'; c.fillRect(-pw - 16, -ph / 2 - 10, 2 * pw + 32, ph + 22); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(-pw - 16, -ph / 2 - 10, 2 * pw + 32, ph + 22);
      for (const sd of [-1, 1]) { c.fillStyle = '#f2ecd8'; c.beginPath(); c.moveTo(0, -ph / 2); c.quadraticCurveTo(sd * pw * .5, -ph / 2 - 16, sd * pw, -ph / 2); c.lineTo(sd * pw, ph / 2); c.quadraticCurveTo(sd * pw * .5, ph / 2 - 12, 0, ph / 2 + 4); c.closePath(); c.fill(); c.lineWidth = 3; c.stroke(); }
      txt(c, 'PAUL VOLCKER', -pw / 2, -ph * .36, 34, '#2a2a3a', { f: SERIF, wt: 700, max: pw * .9 }); txt(c, 'MEMOIRS', pw / 2, -ph * .36, 34, '#2a2a3a', { f: SERIF, wt: 700, max: pw * .9 });
      c.fillStyle = 'rgba(40,40,50,.4)'; for (const sd of [-1, 1]) for (let i = 0; i < 7; i++) c.fillRect(sd < 0 ? -pw * .9 : pw * .1, -ph * .2 + i * ph * .1, pw * (i % 3 === 2 ? .5 : .8), 4); c.restore();
      const y = C0[1] - ph * .2 + 3 * ph * .1 + 12, fx = t < tt ? C0[0] + pw * .14 : lerp(C0[0] + pw * .14, C0[0] + pw * .85, ez(t, tt, .5));
      A.overShoulder(c, t, x.T, { C: Vk, side: 'R', hand: A.hand(t, [[0, [C0[0] + pw * .5, C0[1] + 240]], [Math.max(.1, tt - .3), [C0[0] + pw * .14, y + 12]], [tt, [fx, y + 12]]]).to, fs: 2, grip: 'point', keys: [[0, 'stone']] });
      c.restore();
      if (t >= tt - .03) { const u = clamp((t - tt + .03) / .2); c.save(); c.globalAlpha = u; c.font = "800 46px 'Courier New', monospace"; const s0 = "IN VOLCKER'S TELLING", w0 = c.measureText(s0).width + 60;
        c.fillStyle = 'rgba(8,6,12,.78)'; c.beginPath(); c.roundRect(96, 108, w0, 80, 10); c.fill(); c.fillStyle = AMBER; c.fillRect(96, 108, 8, 80); c.fillStyle = '#f1e6cc'; c.textBaseline = 'middle'; c.fillText(s0, 130, 150); c.restore(); } } }); },
  // ===== S5: сплит «звонок Bache → ФРС» — две настоящие сцены вместо бежевых окон =====
  "9|Bache's boss called the head of the Federal": x => { const { t } = x, tb = tw(x, 'boss', .3), tr = tw(x, 'Reserve', 1.52), tsh = tw(x, 'shouted', 2.22);
    splitHalf(x, -1, () => { const v = vf(x, BA, [1230, 560, 1.46], { pan: [0, 0] }), B = st(BA, 'bacheBoss', 'phoneR', { face: 'annoyed', facing: 1, look: [.2, -.1], handset: 'L', handsetK: ez(t, tb - .25, .3), sp: '' });
      if (t >= tsh) { B.keys = [[0, 'shock']]; B.mouth = 'O'; }
      shot(x, BA, v, { cast: [B], keepIn: false, over: (c, r, g) => { deskPlaque(c, g.S([1100, 1000]), 300 * g.k(), 'BACHE & CO.'); const R = r[0]; if (R && R.head && t >= tsh) shoutLines(c, R.head, R.s, 1, t); } }); });
    splitHalf(x, 1, () => { const v = vf(x, HL, [940, 470, 1.4], { pan: [0, 0] }), ring = t > tr - .6 && t < tr ? 1 : 0, up = ez(t, tr - .05, .3);
      const Vk = sit(HL, 'volcker', 'desk', { face: up > .5 ? 'stone' : 'calm', look: [0, .1], sp: '' }); if (up > 0) { Vk.handset = 'R'; Vk.handsetK = up; delete Vk.R; }
      shot(x, HL, v, { cast: [Vk], keepIn: false, back: (c, g) => onQuad(c, v, HL.L.quad('map'), 740, 290, (q, w, h) => { q.fillStyle = '#2a3a30'; q.fillRect(0, 0, w, h); q.strokeStyle = '#c8a040'; q.lineWidth = 10; q.strokeRect(10, 10, w - 20, h - 20);
          q.beginPath(); q.arc(w / 2, h * .46, h * .3, 0, 7); q.lineWidth = 6; q.stroke(); txt(q, 'FEDERAL RESERVE', w / 2, h * .86, h * .12, '#e8d6a0', { f: SERIF, wt: 700, ls: 4 }); txt(q, '$', w / 2, h * .48, h * .3, '#e8d6a0', { f: SERIF, wt: 700 }); }),
        over: (c, r, g) => { deskPlaque(c, g.S([940, 700]), 380 * g.k(), 'FEDERAL RESERVE'); if (ring && up <= 0) { const P = g.S([1150, 600]); c.save(); c.strokeStyle = 'rgba(255,236,190,.8)'; c.lineWidth = 5; for (let k2 = 0; k2 < 3; k2++) { c.beginPath(); c.arc(P[0], P[1], 40 + k2 * 22 + ((t * 120) % 22), -1, .2); c.stroke(); } c.restore(); } } }); });
    const c = x.ctx; c.save(); c.fillStyle = '#0b0910'; c.fillRect(W / 2 - 6, -20, 12, H + 40); c.restore(); },
  '9|You hand the bank silver as a pledge.': x => { const { t } = x, tp = tw(x, 'pledge', 1.38);   // СРЕДНИЙ глава Bache у стола с весами залога: несёт слиток и кладёт его на левую чашу на «pledge», ярлык SILVER · PLEDGE
    const v = vf(x, BA, [1330, 600, 1.42]), tilt = -.24 * E.outBack(clamp((t - tp) / .35)), onPan = t >= tp;
    const B = st(BA, 'bacheBoss', [1205, 975], { face: 'calm', facing: 1, look: [.4, .25] }), fs = B.fs, PL0 = panL(0);
    B.R = A.hand(t, [[0, [B.at[0] + 120 * fs, B.at[1] - 480 * fs]], [Math.max(.3, tp - .4), [PL0[0] - 10, PL0[1] - 60]], [tp, [PL0[0], PL0[1] - 22]], [tp + .15, [PL0[0], PL0[1] - 22]], [tp + .55, null]]);
    B.heldR = onPan ? null : ingotHeld; B.keys = [[0, 'calm'], [tp + .05, 'smile']];
    shot(x, BA, v, { cast: [B], items: [{ y: 680, draw: (c, r, g) => { const P = g.S(SC_P), s = SC_S * g.k(SC_P);
      scales(c, P, s, tilt, { L: onPan ? (q, pan) => ingot(q, pan, 118 * fs * g.k(SC_P)) : null }); A.track(c, 'ingot', g.S(PL0), onPan ? 'placed' : 'held'); } }],
      over: (c, r, g) => panLabel(c, g.S(SC_P), SC_S * g.k(SC_P), tilt, 'SILVER · PLEDGE', (t - tp) / .3) }); },
  '9|If silver falls,': x => {   // ВСТАВКА монитор котировок над залом: график серебра — на «falls» линия падает (шаблон ядра); зал — размыт
    const v = vf(x, FL, [1180, 440, 1.42]);
    shot(x, FL, v, { blur: 6, over: (c, r, g) => hallCrt(x, g, [1180, 400], 620) }); },
  '9|the bank calls:': x => { const { t } = x, tc = tw(x, 'calls', .28);   // СРЕДНИЙ глава Bache у телефона: трубка у уха, на «calls» набирает номер на диске (annoyed)
    const v = vf(x, BA, [1360, 620, 1.46]), B = st(BA, 'bacheBoss', [1330, 975], { face: 'annoyed', facing: 1, look: [.35, .45], handset: 'L', handsetK: 1 }), fs = B.fs;
    const DL = [1452, 622], dial = t > tc - .08 && t < tc + .55 ? Math.PI * 1.6 * clamp((t - tc + .08) / .5) : 0;
    B.R = A.hand(t, [[0, null], [Math.max(.05, tc - .1), [DL[0] + 16, DL[1] - 8]], [tc + .6, [DL[0] + 16, DL[1] - 8]], [tc + .9, null]]);
    if (B.R.to && t > tc - .08 && t < tc + .6) B.R = { ...B.R, to: [DL[0] + 16 * Math.cos(-.5 + dial), DL[1] - 8 + 10 * Math.sin(-.5 + dial)] };
    B.keys = [[0, 'stone'], [tc, 'annoyed']];
    shot(x, BA, v, { cast: [B] }); },
  '9|"Your pledge is worth less.': x => { const { t } = x, tl = tw(x, 'less', .56);   // КРУПНО весы залога на столе Bache: на «less» слиток на чаше худеет, чаша поднимается, ярлык WORTH LESS; глава Bache указывает (annoyed)
    const v = vf(x, BA, [1360, 590, 1.48]), sh = ez(t, tl - .05, .45), tilt = lerp(-.24, -.04, sh);
    const B = st(BA, 'bacheBoss', [1205, 975], { face: 'annoyed', facing: 1, look: [.45, .35] }), fs = B.fs, PL = panL(tilt);
    B.R = A.hand(t, [[0, null], [Math.max(.1, tl - .25), [PL[0] - 46, PL[1] - 20]], [tl + .9, [PL[0] - 46, PL[1] - 20]]]);
    B.keys = [[0, 'stone'], [tl, 'annoyed']];
    shot(x, BA, v, { cast: [B], items: [{ y: 680, draw: (c, r, g) => { const P = g.S(SC_P), s = SC_S * g.k(SC_P);
      scales(c, P, s, tilt, { L: (q, pan) => { q.save(); q.translate(pan[0], pan[1]); q.scale(lerp(1, .5, sh), lerp(1, .55, sh)); ingot(q, [0, 0], 118 * fs * g.k(SC_P)); q.restore(); } }); } }],
      over: (c, r, g) => panLabel(c, g.S(SC_P), SC_S * g.k(SC_P), tilt, 'WORTH LESS', (t - tl) / .3, RED) }); },
  '9|Send money."': x => { const { t } = x, tm = tw(x, 'money', 0);   // ВСТАВКА ночью: дисковый телефон на столе Хантов звонит, трубка подпрыгивает; облачко SEND MONEY
    const v = vf(x, HU, [912, 520, 1.45]);
    shot(x, HU, v, { night: true, blur: 6, over: c => { deskStrip(c, 760, ['#5a3a22', '#2a1a0e']); const P = [980, 760]; phone70(c, P, 1.5, t, { ring: 1, col: '#d8c49a' });
      glowSpot(c, 1500, 300, 520, '255,190,110', .18); bubble(c, [P[0] + 200, P[1] - 210], 'SEND MONEY', 84, (t - tm) / .2, { dx: 120, up: 150 }); } }); },
  '9|That call has a name:': x => { const { t } = x, tn = tw(x, 'name', .74);   // СРЕДНИЙ Херберт за столом ночью (наезд → рывок на «name»), трубка у уха: на «name» бледнеет (worried)
    const v = vf(x, HU, [925, 470, 1.48]), Hb = sit(HU, 'herbert', 'desk', { face: 'calm', handset: 'R', handsetK: 1, look: [.1, .1] }); delete Hb.R;
    Hb.keys = [[0, 'calm'], [tn, 'worried']]; Hb.pose = { legs: [], dy: 6 * ez(t, tn, .3) }; Hb.look = [0, lerp(.1, -.1, ez(t, tn, .25))];
    shot(x, HU, v, { night: true, cast: [Hb] }); },
  '9|March twenty-fifth.': x => {   // ОБЩИЙ офис ночью: на «March» на гвоздь падает листок MARCH 25, 1980 (календарь на стене справа); Херберт за столом (worried)
    const v = vf(x, HU, [1300, 430, 1.4], { zk: .25, drift: 0 }), Hb = sit(HU, 'herbert', 'desk', { face: 'worried', look: [.3, .2] });
    shot(x, HU, v, { night: true, cast: [Hb], back: (c, g) => wallCal(x, g, [1720, 118], 180) }); },
  '9|Herbert tells the lenders:': x => { const { t } = x, tl = tw(x, 'lenders', .78);   // ОБЩИЙ офис ночью (2,5D наезд): Херберт кладёт трубку на рычаг на «lenders» (sad); Банкер стоит у стола (worried)
    const c3 = c25(x, HU, 'pushIn', { pre: .3 }), S0 = HU.L.seat('desk'), fs = S0.fs, PH = [1093, 590], ear = earAt(S0.at, fs, 1, true);
    const Hb = sit(HU, 'herbert', 'desk', { face: 'worried', look: [.25, .2] }), down = t >= tl;
    Hb.R = A.hand(t, [[0, ear], [Math.max(.1, tl - .35), ear], [tl, [PH[0] - 4, PH[1] - 32]], [tl + .25, [PH[0] - 4, PH[1] - 32]], [tl + .6, HU.L.hands('desk').R.to]]);
    Hb.heldR = down ? null : handsetHeld(); Hb.keys = [[0, 'worried'], [tl, 'sad']]; Hb.look = [lerp(.05, .3, ez(t, tl - .3, .3)), lerp(.05, .3, ez(t, tl - .3, .3))];
    const Bk = st(HU, 'bunker', [1500, 800], { face: 'worried', facing: -1, look: [-.45, -.05] });   // у тумбы справа — Херберт в центре кадра
    shot(x, HU, c3, { night: true, cast: [Bk, Hb], items: [{ y: 600, z: 8.105, draw: (c, r, g) => { const P = g.S(PH, 8.105), k = g.k(PH, 8.105); phone70(c, [P[0], P[1] + 10 * k], .42 * k, t, { off: !down, col: '#e2cc9a' }); } }] }); },
  "9|there's no more money.": x => { const { ctx, t } = x, tm = tw(x, 'money', .66);   // ВСТАВКА ночью: рука Херберта выдвигает ящик стола — пусто; на «money» печать $0 рукой на дно ящика
    const v = vf(x, HU, [925, 560, 1.45]), op = ez(t, .02, .4), Hc = hero('herbert');
    shot(x, HU, v, { night: true, blur: 6, over: c => { deskStrip(c, 380, ['#5a3a22', '#2a1a0e']);
      c.save(); c.strokeStyle = 'rgba(10,6,4,.8)'; c.lineWidth = 5; c.strokeRect(120, 450, 1680, 200); c.strokeStyle = 'rgba(255,210,160,.12)'; c.lineWidth = 3; c.strokeRect(140, 470, 1640, 160); c.restore();   // филёнка фасада стола
      const P = [900, 900], w = 1100; drawerBox(c, P, w, op, (q, x0, y0, ww, hh) => { q.fillStyle = '#1a100a'; q.fillRect(x0, y0, ww, hh); q.fillStyle = 'rgba(255,220,170,.06)'; q.fillRect(x0, y0, ww, hh * .2);
        q.fillStyle = 'rgba(200,190,170,.35)'; for (let i = 0; i < 7; i++) { q.beginPath(); q.arc(x0 + ww * hash01(i + 2), y0 + hh * (.3 + .6 * hash01(i + 9)), 3, 0, 7); q.fill(); } }, { wood: '#7a4e2c', wood2: '#4a2e18' });
      const hp = [P[0] - w * .08 + 30, P[1]], pull = t < .55 ? 1 : 1 - ez(t, .55, .3);   // рука держит ручку, тянет на себя и уходит вниз-влево
      const S = [P[0] + 60, P[1] - w * .25 * op + 10], pr = A.press(t, { t0: tm, at: S, fs: 2.4, tip: [0, STAMP_TIP], come: .3, lift: 70, from: [hp[0], hp[1]], to: [1700, 1200] });   // одна рука Херберта через плечо: тянет ящик за ручку, потом ставит $0
      if (pr.mark) stampMark(c, S, 300, '$0', 1, -.08, RED, { pad: true });
      const hand = t < tm - .45 ? hp : (pr.to || [1750, 1200]);
      A.overShoulder(c, t, x.T, { C: Hc, side: 'L', fs: 2.4, hand: t < tm - .45 ? hand : hand, held: t >= tm - .45 ? stampTool({ pad: 120, a: -.08 }) : null, grip: 'fist', dark: .45 }); } }); },
  '9|March twenty-sixth.': x => { const { t } = x;   // ОБЩИЙ офис утром (дневной плейт): на «March» листок MARCH 26, 1980; Банкер за столом с газетой (calm)
    const v = vf(x, HU, [1300, 470, 1.3], { zk: .25, drift: 0 }), B = sit(HU, 'bunker', 'desk', { face: 'calm', look: [0, .45] }), fs = B.fs;
    const hl = [B.at[0] - 70 * fs, B.at[1] - 120 * fs], hr = [B.at[0] + 70 * fs, B.at[1] - 120 * fs]; B.L = { k: 1, to: hl }; B.R = { k: 1, to: hr };
    shot(x, HU, v, { cast: [B], back: (c, g) => wallCal(x, g, [1720, 118], 180),
      over: (c, r) => { const R = r[0]; if (!R || !R.hl) return; paperInHands(c, R.hl, R.hr, nytFront, { wk: 1.5, h: .8, top: .75 }); A.handShape(c, R.hl, 12 * R.s, 0, 'pinch'); A.handShape(c, R.hr, 12 * R.s, Math.PI, 'pinch'); } }); },
  '9|Tiffany runs a full-page ad': x => { const { t } = x;   // ОБЩИЙ витрина на Пятой авеню (панорама вправо): прохожая у витрины, прохожий идёт мимо; подпись FIFTH AVENUE · NEW YORK, 1980 — ядро
    const v = vf(x, TF, [880, 415, 1.3], { to: [1040, 415, 1.32], tu: .8, zk: .5 }), Wn = st(TF, 'queue80', 'winL', { i: 2, face: 'surprised', view: 'back', facing: 1 });
    const Mn = st(TF, 'queue80', [700, 960], { i: 3, face: 'calm', view: 'side', facing: 1 }), wk = A.walk(t, { C: Mn.C, path: [[640, 960], [1180, 960]], t0: 0, t1: x.d + .4, fs: y => TF.L.fsAt(y), view: 'side', facing: 1 });
    Wn.R = { k: 1, to: [Wn.at[0] + 120 * Wn.fs, Wn.at[1] - 640 * Wn.fs] };
    shot(x, TF, v, { cast: [Wn, { ...Mn, at: wk.at, fs: wk.fs, pose: wk.pose, swing: wk.swing }], back: (c, g) => TF.plane(c, v, 'sign', (q, w, h) => { q.fillStyle = 'rgba(40,30,20,.0)'; q.fillRect(0, 0, w, h);
      q.save(); q.font = `700 ${Math.round(h * .5)}px Georgia, serif`; q.letterSpacing = `${Math.round(h * .08)}px`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#e8d6a0'; q.shadowColor = 'rgba(0,0,0,.6)'; q.shadowBlur = 6; q.fillText('TIFFANY & CO.', w / 2, h * .55, w * .8); q.restore(); }) }); },
  '9|in the New York Times.': x => { const { t } = x, tt = tw(x, 'Times', .54);   // СРЕДНИЙ Банкер раскрывает NYT (Херберт рядом): полоса THE NEW YORK TIMES, рамка FULL-PAGE AD · TIFFANY & CO.
    const v = vf(x, HU, [820, 600, 1.42]), B = st(HU, 'bunker', 'frontL', { dx: 80, face: 'calm', view: 'front', facing: 1, look: [0, .35] }), fs = B.fs, k = ez(t, .02, .4);
    B.L = { k: 1, to: [B.at[0] - lerp(40, 150, k) * fs, B.at[1] - 560 * fs] }; B.R = { k: 1, to: [B.at[0] + lerp(40, 150, k) * fs, B.at[1] - 560 * fs] }; B.keys = [[0, 'calm'], [tt, 'surprised']];
    const Hb = st(HU, 'herbert', 'frontR', { dx: -180, face: 'calm', facing: -1, look: [-.4, .1] });
    shot(x, HU, v, { cast: [B, Hb], over: (c, r) => { const R = r[0]; if (!R || !R.hl) return; paperInHands(c, R.hl, R.hr, nytWithBox, { wk: 1.08, h: lerp(.25, 1.25, k), top: .3 }); A.handShape(c, R.hl, 12 * R.s, 0, 'pinch'); A.handShape(c, R.hr, 12 * R.s, Math.PI, 'pinch'); } }); },
  '9|One word in big letters:': x => { const { t } = x, tb = tw(x, 'big', .72);   // КРУПНО газета в руках Банкера (его рукава снизу), полоса объявления Tiffany; на «big» палец Херберта стучит по UNCONSCIONABLE
    const v = vf(x, HU, [700, 520, 1.45]), Bk = hero('bunker'), Hk = hero('herbert');
    shot(x, HU, v, { blur: 6, over: c => { const pw = 760, ph = 950, cx = 900, top = 80 + 10 * Math.sin(t * 2.2), a = -.03;
      const hl = [cx - pw / 2 + 30, top + ph * .72], hr = [cx + pw / 2 - 30, top + ph * .74];
      c.save(); c.translate(cx, top); c.rotate(a); c.translate(-pw / 2, 0); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(14, 16, pw, ph); nytAd(c, pw, ph); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(0, 0, pw, ph); c.restore();
      armIn(c, { C: Bk, sh: [hl[0] - 260, H + 330], hand: hl, k: 3.2, grip: 'pinch', side: 1 }); armIn(c, { C: Bk, sh: [hr[0] + 240, H + 330], hand: hr, k: 3.2, grip: 'pinch', side: -1 });
      const tap = t > tb && t < tb + .5 ? Math.abs(Math.sin((t - tb) * 18)) * 10 : 0, TP = [cx + 230, top + ph * .42 + tap + 62], u = ez(t, tb - .3, .25) * (1 - ez(t, x.d - .25, .2));
      if (u > 0) A.overShoulder(c, t, x.T, { C: Hk, side: 'R', fs: 2.6, hand: [lerp(W + 40, TP[0], u), lerp(900, TP[1], u)], grip: 'point', dark: .45 }); } }); },   // палец Херберта через его плечо (затылок справа)
  '9|BUNKER: Is that… bad?': x => { const { t } = x;   // СРЕДНИЙ Банкер держит газету вверх ногами (question), Херберт рядом (stone); говорит Банкер
    const v = vf(x, HU, [960, 600, 1.36]), B = st(HU, 'bunker', 'frontL', { dx: 80, face: 'question', view: 'threeQuarter', facing: 1, look: [.2, .3] }), fs = B.fs;
    B.L = { k: 1, to: [B.at[0] - 40 * fs, B.at[1] - 560 * fs] }; B.R = { k: 1, to: [B.at[0] + 230 * fs, B.at[1] - 560 * fs] };
    const Hb = st(HU, 'herbert', 'frontR', { dx: -220, face: 'stone', facing: -1, look: [-.4, .1] });
    shot(x, HU, v, { cast: [B, Hb], over: (c, r) => { const R = r[0]; if (!R || !R.hl) return; paperInHands(c, R.hl, R.hr, nytAd, { wk: 1.08, h: 1.25, top: .3, flip: true }); A.handShape(c, R.hl, 12 * R.s, 0, 'pinch'); A.handShape(c, R.hr, 12 * R.s, Math.PI, 'pinch'); } }); },
  "9|HERBERT: It's not a compliment.": x => { const { t } = x, tc = tw(x, 'compliment', .5);   // КРУПНО Херберт (Банкер с газетой у края): на «compliment» поправляет очки за дужку у виска (рот открыт), лицо каменное; говорит Херберт
    const v = vf(x, HU, [1080, 560, 1.48]), Hb = st(HU, 'herbert', 'frontR', { dx: -220, face: 'stone', facing: -1, look: [-.35, .05] }), fs = Hb.fs, G0 = headP(Hb.at, fs, -50);
    const TP0 = [G0[0] + 150 * fs, G0[1] - 10 * fs]; Hb.R = A.hand(t, [[0, null], [Math.max(.05, tc - .25), [TP0[0] + 20 * fs, TP0[1] + 30 * fs]], [tc + .05, TP0], [tc + .45, TP0], [tc + .8, null]]);
    const B = st(HU, 'bunker', 'frontL', { dx: 80, face: 'worried', facing: 1, look: [.4, .1] }), bf = B.fs; B.L = { k: 1, to: [B.at[0] - 40 * bf, B.at[1] - 520 * bf] }; B.R = { k: 1, to: [B.at[0] + 140 * bf, B.at[1] - 470 * bf] };
    shot(x, HU, v, { cast: [B, Hb], over: (c, r) => { const R = r[0]; if (!R || !R.hl) return; paperInHands(c, R.hl, R.hr, nytAd, { wk: 1.05, h: .55, top: .2 }); A.handShape(c, R.hl, 12 * R.s, 0, 'pinch'); A.handShape(c, R.hr, 12 * R.s, Math.PI, 'pinch'); } }); },
  '9|March twenty-seventh.': x => { const { t } = x;   // ОБЩИЙ Bache: на «March» листок MARCH 27, 1980 на стене под часами; трейдер с сигаретой (worried)
    const v = vf(x, BA, [676, 520, 1.46]), Tr = st(BA, 'trader80', 'aisle', { face: 'worried', facing: -1, look: [-.45, -.2], heldR: cigarette });
    Tr.R = { k: 1, to: [Tr.at[0] + 60 * Tr.fs, Tr.at[1] - 560 * Tr.fs] };
    shot(x, BA, v, { cast: [Tr], back: (c, g) => wallCal(x, g, [150, 312], 165) }); },
  '9|The Hunts owe Bache': x => { const { t } = x, to = tw(x, 'owe', .34);   // ОБЩИЙ офис Bache, телетайп: на «owe» телетайп выбрасывает ленту HUNT · MARGIN; трейдер оборачивается (worried)
    const v = vf(x, BA, [560, 600, 1.42]), Tr = st(BA, 'trader80', [900, 900], { face: 'calm', facing: -1, look: [-.5, .1] }), tv = A.turn(t, to, { view: 'threeQuarter', facing: 1 }, { view: 'threeQuarter', facing: -1 }, 5 / 30);
    Tr.view = tv.view; Tr.facing = tv.facing; Tr.turn = tv.turn; Tr.keys = [[0, 'calm'], [to + .08, 'worried']];
    shot(x, BA, v, { cast: [Tr], over: (c, r, g) => { const S = g.S([215, 610]), k = g.k(); tape(c, S, 62 * k, 430 * k, .55, 'HUNT · MARGIN', ez(t, to - .05, .45)); } }); },
  "9|they can't cover.": x => { const { t } = x, tc = tw(x, 'cover', .94);   // ВСТАВКА лента телетайпа на столе: HUNT · MARGIN · $122,000,000; на «cover» рука клерка ставит штамп CAN'T COVER
    const v = vf(x, BA, [680, 560, 1.48]);
    shot(x, BA, v, { blur: 6, over: c => { deskStrip(c, 560, ['#8a8478', '#4a463e']); tapeOnDesk(c, 140, 820, 1700, 120, -.06, 'HUNT · MARGIN · $122,000,000');
      stampStrike(c, t, { C: hero('trader80'), at: [1440, 735], t0: tc, k: 3, side: 1, text: "CAN'T COVER", w: 520, a: -.08, pad: true }); } }); },
  '9|Now Bache itself is in danger.': x => { const { t } = x, td = tw(x, 'danger', 1.24);   // СРЕДНИЙ глава Bache: на «danger» лампы мигают (настольные и потолочные — по 2 кадра), лицо shock
    const v = vf(x, BA, [1300, 600, 1.42]), B = st(BA, 'bacheBoss', 'phoneR', { face: 'calm', facing: 1, look: [.25, -.2] }), bl = blink(t, td);
    B.keys = [[0, 'stone'], [td + .03, 'shock']]; B.look = [lerp(.25, -.1, ez(t, td, .2)), lerp(-.2, -.5, ez(t, td, .2))];
    shot(x, BA, v, { cast: [B], back: (c, g) => bacheLamps(c, g, bl) }); },
  '9|Trading in its own stock is halted.': x => { const { t } = x, th = tw(x, 'halted', 1.24);   // ВСТАВКА лента телетайпа наискосок через кадр (из машины): BACHE GROUP INC.; на «halted» рука ставит штамп TRADING HALTED
    const v = vf(x, BA, [600, 640, 1.48]);
    shot(x, BA, v, { blur: 3, over: c => { c.save(); c.fillStyle = 'rgba(8,10,14,.35)'; c.fillRect(-60, -60, W + 120, H + 120); c.restore();
      deskStrip(c, 600, ['#8a8478', '#4a463e']); tapeOnDesk(c, 90, 690, 2000, 150, .1, 'BACHE GROUP INC.');   // лента лежит на столе (не висит в воздухе)
      stampStrike(c, t, { C: hero('trader80'), at: [1380, 830], t0: th, k: 3, side: 1, text: 'TRADING HALTED', w: 520, a: .1, pad: true }); } }); },
  '9|"Close the market!"': x => { const { t } = x;   // КРУПНО глава Bache кричит в трубку: CLOSE THE MARKET! (облачко с первого слова), линии крика, лицо shock
    const v = vf(x, BA, [1250, 560, 1.48]), B = st(BA, 'bacheBoss', 'phoneR', { face: 'shock', facing: -1, look: [-.25, -.05], handset: 'R', handsetK: 1, mouth: 'O' });
    shot(x, BA, v, { cast: [B], over: (c, r) => { const R = r[0]; if (!R || !R.head) return; shoutLines(c, R.head, R.s, -1, t); bubble(c, [R.head[0] - 160 * R.s, R.head[1] - 40 * R.s], 'CLOSE THE MARKET!', 80, t / .18, { dx: -260, up: 120 }); } }); },
  '9|Silver falls from twenty-one dollars': x => {   // ВСТАВКА монитор котировок крупно (по центру): график серебра обрывается вниз от $21.62 (шаблон ядра)
    const v = vf(x, FL, [960, 420, 1.45]);
    shot(x, FL, v, { blur: 6, over: (c, r, g) => hallCrt(x, g, [960, 395], 700) }); },
  '9|In one day.': x => { const { t } = x, td = tw(x, 'day', .3);   // ВСТАВКА табло зала: на «day» −50% · ONE DAY мигает красным
    const v = vf(x, FL, [1050, 470, 1.48]);
    shot(x, FL, v, { back: (c, g) => FL.plane(c, v, 'board', (q, w, h) => { q.fillStyle = 'rgba(14,8,4,.9)'; q.fillRect(0, 0, w, h); amberText(q, 'SILVER  $10.80', [w * .5, h * .3], h * .26, 1, { max: w * .9 });
      amberText(q, '−50% · ONE DAY', [w / 2, h * .7], h * .32, t - td, { red: true, max: w * .9 }); }) }); },
  '9|Remember that trading floor from the beginning?': x => { const { t } = x;   // ОБЩИЙ зал COMEX — проезд обратно (вправо → влево), паника: брокер бежит, в ямах руки над головой (финал — 3D comex/crash)
    const v = vf(x, FL, 'travelR', { to: 'travelL', tu: .62 });
    const pit = [['pitC', 1, -1], ['pitR', 3, 1], ['pitL', 0, 1]].map(([sp, i, f], j) => { const o = st(FL, 'crowd80', sp, { i, face: 'shock', facing: f }), w = Math.sin(t * 8 + j * 2) * 30 * o.fs;
      return { ...o, keys: [[0, j ? 'worried' : 'shock']], L: { k: 1, to: [o.at[0] - 110 * o.fs + w, o.at[1] - 800 * o.fs] }, R: { k: 1, to: [o.at[0] + 110 * o.fs - w, o.at[1] - 800 * o.fs] } }; });
    const Br = st(FL, 'broker80', [1500, 990], { face: 'shock', view: 'side', facing: -1 }), wk = A.walk(t, { C: Br.C, path: [[1650, 990], [700, 1000]], t0: .1, t1: x.d + .3, fs: y => FL.L.fsAt(y), view: 'side', facing: -1, stride: 210 });
    const Cl = st(FL, 'clerk80', 'aisle', { face: 'stone', facing: -1, look: [-.3, -.2] });
    shot(x, FL, v, { cast: [...pit, Cl, { ...Br, at: wk.at, fs: wk.fs, pose: { ...wk.pose, lean: .1 * -1 }, swing: wk.swing }] }); },
  '9|This is that day.': x => { const { t } = x, td = tw(x, 'day', .66);   // ОБЩИЙ зал, паника: брокеры в ямах с руками над головой, клерк с трубкой; подпись MARCH 27, 1980 — ядро (финал — 3D comex/crash)
    const v = vf(x, FL, 'hall');
    const pit = [['pitL', 0, 1], ['pitC', 1, -1], ['pitR', 5, 1]].map(([sp, i, f], j) => { const o = st(FL, 'crowd80', sp, { i, face: 'shock', facing: f }), w = Math.sin(t * 9 + j) * 26 * o.fs;
      return { ...o, L: { k: 1, to: [o.at[0] - 120 * o.fs, o.at[1] - 700 * o.fs + w] }, R: { k: 1, to: [o.at[0] + 120 * o.fs, o.at[1] - 700 * o.fs - w] } }; });
    const Br = st(FL, 'broker80', 'front', { face: 'shock', facing: 1, look: [.2, -.3] }); Br.L = { k: 1, to: [Br.at[0] - 120 * Br.fs, Br.at[1] - 690 * Br.fs] }; Br.R = { k: 1, to: [Br.at[0] + 130 * Br.fs, Br.at[1] - 700 * Br.fs] };
    const Cl = st(FL, 'clerk80', 'aisle', { face: 'stone', facing: -1, handset: 'L', handsetK: 1 });
    shot(x, FL, v, { cast: [...pit, Cl, Br] }); },
};
// рука-вставка героя (lib59 armIn) — локально, чтобы не тянуть лишний импорт в начало списка
function armIn(c, o) { return A.insertArm(c, { lit: 'auto', ...o }); }
// надписи событий рисует постановка (весы, облачка, ленты, штампы, табло); подписи мест и нижние трети — ядро
export const SKIP_PROPS = Object.fromEntries(Object.keys(SHOTS).map(k => [k, NOPROP]));
// вспышка-отсылка к хуку на «beginning» — поверх кадра (в финале поверх нативного 3D тоже); 3 кадра
export const OVER = {
  '9|Remember that trading floor from the beginning?': (ctx, s, t) => { const x = { s }; const tb = tw(x, 'beginning', 1.62); flashFrame(ctx, t >= tb ? .8 * Math.exp(-(t - tb) / .12) : 0); },   // одна вспышка с плавным спадом (без пилы)
};
export const FLASH = { '9|Remember that trading floor from the beginning?': false };
export const LAMP = { '9|Now Bache itself is in danger.': true };
