// film/shots/ch07.js — постановка гл. 7 «Wall Street in the Corner» L005 (исполнитель гл. 5–9). Ключ плана — 'глава|начало текста' (film/keys.js).
// Нарастание (direction.md): рывок в 2 планах из 3, 2,5D-наезды в Bache и зале правления; весы «металл / обещания» на столе правления.
// Локации: L18 Bache, L15 зал COMEX, L16 зал правления, L07 хранилище, L06 офис Хантов, L17 ринг. Шаблоны (T-title, T-scale, T-doc, T-number) — ядро.
import { clamp, lerp, E, W, H, A, hero, txt, INK, RED, FONT, SERIF, MONO, hash01, glowSpot, contact, NOPROP, bounce, person,
  loc, vf, c25, shot, st, sit, nod, sine, u01, ez, pop, tw, tplRect, crt, chartScreen, scales, ingot, iouSheet, barBoard, phone70, CREAM, AMBER, stampStrike , wallCalendar } from './lib59.js';
import { cigarette, calculator } from '../props_L5.js';
import { handsetHeld, armsOver, fgPlate, stampTool, STAMP_TIP, stampMark } from './lib59a.js';

const BA = loc('L18-bache'), FL = loc('L15-comex-floor'), BD = loc('L16-comex-board'), VA = loc('L07-vault'), HO = loc('L06-hunt-office'), RG = loc('L17-ring');
// телефоны на столах Bache (плейт): центры аппаратов
const BPH = [[573, 607], [700, 587], [1080, 529], [1213, 547], [1433, 620]];
// звонок: дуги у аппарата (экран P, k — масштаб), без мигания яркости
function ringArcs(c, P, k, t, on) { if (on <= 0) return; c.save(); c.strokeStyle = `rgba(255,236,190,${.85 * on})`; c.lineWidth = Math.max(2.5, 4 * k); c.lineCap = 'round';
  for (const sx of [-1, 1]) for (let i = 0; i < 2; i++) { const r = (34 + i * 18 + ((t * 70) % 18)) * k; c.beginPath(); c.arc(P[0], P[1] - 10 * k, r, sx > 0 ? -.8 : Math.PI - .2, sx > 0 ? .2 : Math.PI + .8); c.stroke(); } c.restore(); }
// календарь на стене зала правления (шаблон T-year плана): гвоздь на левой деревянной стене
const CAL = [300, 92], CALW = 180;   // на стене у жалюзи; x 300 — в безопасной зоне кадра и на рывке
function wallCal(x, g, P = CAL, w = CALW) { const S = g.S(P), ww = w * g.k(P), te = x.s.ev && x.s.ev[0] ? x.s.ev[0].t : 0;   // свой календарь lib59 (без тёмной карточки шаблона)
  wallCalendar(x.ctx, S, ww, x.s.titles || '', x.t - te); }
// весы на столе правления (одни на главу): основание на столешнице в [1100, 612]; левая чаша — металл, правая — обещания
const SCP = [1200, 612];   // на месте пустого кресла b4: весы между банкиром (b3) и трейдером (b5), лица не закрыты
function boardScales(c, g, tilt, o = {}) { const P = g.S(SCP), s = .55 * g.k(SCP);
  scales(c, P, s, tilt, { L: o.metal ? (q, pan) => ingot(q, pan, 120 * s) : null, R: o.prom ? (q, pan) => { const n = o.prom; for (let i = 0; i < n; i++) iouSheet(q, [pan[0] + (hash01(i) - .5) * 60 * s, pan[1] - 6 * s - i * 9 * s], 120 * s, (hash01(i + 4) - .5) * .5, .45, 'IOU'); } : null,
    labL: o.labL, labR: o.labR }); return { P, s }; }
// газета с фото братьев (в руке трейдера): (q) в координатах кисти
const huntPaper = A.held((q) => { const w = 170, h = 220; q.save(); q.rotate(Math.PI / 2); q.translate(-w / 2, -20); q.fillStyle = 'rgba(0,0,0,.3)'; q.fillRect(5, 7, w, h); q.fillStyle = '#efe9da'; q.fillRect(0, 0, w, h); q.lineWidth = 3; q.strokeStyle = INK; q.strokeRect(0, 0, w, h);
  txt(q, 'HUNT BROTHERS', w / 2, h * .1, h * .075, INK, { f: SERIF, max: w * .9 }); q.fillStyle = '#c8c0ae'; q.fillRect(w * .08, h * .18, w * .84, h * .42); q.strokeRect(w * .08, h * .18, w * .84, h * .42);
  for (const [nm, cx] of [['bunker', .3], ['herbert', .7]]) { const pw = w * .4, ph = h * .4; q.save(); q.translate(w * cx - pw / 2, h * .19);
    A.portrait(q, pw, ph, (cc, Ap, fs) => person(cc, A.V1, 0, 0, { C: hero(nm), at: Ap, fs, view: 'front', keys: [[0, 'smug']], mouth: 'flat', blinkOff: true, sp: '' }), { head: .42, bg0: '#9a948a', bg1: '#6a645c' }); q.restore(); }
  q.fillStyle = 'rgba(40,40,50,.4)'; for (let i = 0; i < 6; i++) q.fillRect(w * .1, h * (.66 + i * .05), w * (i % 3 === 2 ? .4 : .8), 3); q.restore(); }, { abs: -Math.PI / 2 + .1, id: 'paper' });

// стол крупно (передний план вставки): дерево зала правления от линии y0 до низа кадра
function tableNear7(c, y0) { c.save(); const g = c.createLinearGradient(0, y0, 0, H); g.addColorStop(0, '#4a2814'); g.addColorStop(.35, '#7a4624'); g.addColorStop(1, '#5a3218'); c.fillStyle = g;
  c.fillRect(-60, y0, W + 120, H - y0 + 60); c.strokeStyle = 'rgba(30,14,6,.35)'; c.lineWidth = 3; for (let i = 0; i < 9; i++) { const yy = y0 + (H - y0) * (i / 9) ** 1.6; c.beginPath(); c.moveTo(-60, yy); c.bezierCurveTo(600, yy - 8, 1300, yy + 10, W + 60, yy - 4); c.stroke(); }
  const gl = c.createRadialGradient(W * .5, y0 + 60, 0, W * .5, y0 + 60, 900); gl.addColorStop(0, 'rgba(255,200,120,.26)'); gl.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = gl; c.fillRect(0, y0, W, H - y0);
  c.fillStyle = INK; c.fillRect(-60, y0 - 3, W + 120, 6); c.restore(); }
// документ лежит на столе в перспективе (экранный четырёхугольник DQ, страница DW×DH); рядом герой «через плечо» (затылок и плечо в углу кадра — чья рука, видно)
const DQ = [[600, 420], [1290, 420], [1430, 1010], [470, 1010]], DW = 600, DH = 760;
const docPt = (u, v) => A.homography(DQ)(u / DW, v / DH);
function docPage(c, page) { c.save(); c.fillStyle = 'rgba(0,0,0,.32)'; c.beginPath(); DQ.forEach(([a, b], i) => (i ? c.lineTo(a + 14, b + 12) : c.moveTo(a + 14, b + 12))); c.closePath(); c.fill(); c.restore();
  A.quad(c, null, DQ, DW, DH, (q, w, h) => { q.fillStyle = '#f4efe2'; q.fillRect(0, 0, w, h); q.strokeStyle = INK; q.lineWidth = 4; q.strokeRect(2, 2, w - 4, h - 4); page(q, w, h); }, { n: 10 }); }

export const SHOTS = {
  '7|For years, banks and traders': x => { const { t } = x, tb = tw(x, 'banks', .62);   // ОБЩИЙ Bache (2,5D наезд): на «banks» все телефоны звонят разом, брокеры снимают трубки
    const c3 = vf(x, BA, [1000, 560, 1.32]), on = t >= tb ? 1 : 0, pick = ez(t, tb + .25, .3);   // плоско: 2,5D-наезд Bache двоит абажур слева (шов слоёв)
    const Tr = st(BA, 'trader80', 'aisle', { face: 'calm', facing: -1, handset: 'R', handsetK: pick, keys: [[0, 'calm'], [tb + .2, 'smile']], sp: '' });
    const Bb = st(BA, 'bacheBoss', [1330, 980], { face: 'calm', facing: -1, handset: 'R', handsetK: ez(t, tb + .4, .3), keys: [[0, 'calm'], [tb + .3, 'smile']] });
    shot(x, BA, c3, { cast: [Tr, Bb], back: (c, g) => BPH.forEach((P, i) => ringArcs(c, g.S(P), g.k(P) * 2.4, t + i * .13, on * (1 - (i === 2 ? pick : 0)))) }); },   // дуги звонка — за героями (не на лицах)
  "7|had sold silver they didn't have": x => { const { ctx, t } = x, th = tw(x, 'have', 1.4);   // ВСТАВКА договор в руках трейдера (рукава в полоску), зал размыт: PROMISE TO DELIVER · 5,000 OZ; на «have» рука клерка бьёт штамп NO METAL
    const v = vf(x, FL, [900, 560, 1.3]);
    shot(x, FL, v, { blur: 6, over: (c, r, g) => {
      const C0 = [880, 560], w = 780, h = 600, a = -.04 + .015 * Math.sin(t * 2);
      c.save(); c.translate(C0[0], C0[1]); c.rotate(a); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-w / 2 + 14, -h / 2 + 18, w, h); c.fillStyle = '#f2ecda'; c.fillRect(-w / 2, -h / 2, w, h); c.lineWidth = 5; c.strokeStyle = INK; c.strokeRect(-w / 2, -h / 2, w, h);
      txt(c, 'PROMISE TO DELIVER', 0, -h * .36, 62, INK, { f: SERIF, wt: 700, max: w * .9 }); c.fillStyle = INK; c.fillRect(-w * .42, -h * .27, w * .84, 4);
      txt(c, '5,000 OZ · SILVER', 0, -h * .14, 76, '#1a3a7a', { max: w * .86 }); txt(c, 'DELIVERY: LATER', 0, h * .02, 44, '#3a3434', { wt: 800, max: w * .8 });
      c.fillStyle = 'rgba(40,40,50,.35)'; for (let i = 0; i < 3; i++) c.fillRect(-w * .4, h * (.12 + i * .06), w * (i === 2 ? .4 : .8), 5);
      c.strokeStyle = '#1a3a7a'; c.lineWidth = 4; c.beginPath(); c.moveTo(-w * .4, h * .4); c.bezierCurveTo(-w * .3, h * .3, -w * .2, h * .46, -w * .08, h * .38); c.stroke(); c.restore();
      const Tc = hero('trader80');   // кисти трейдера держат лист за боковые края (рукава в полоску снизу)
      A.insertArm(c, { C: Tc, sh: [C0[0] - w / 2 - 200, H + 260], hand: [C0[0] - w / 2 + 8, C0[1] + h * .22], k: 2.6, side: -1, grip: 'pinch' });
      A.insertArm(c, { C: Tc, sh: [C0[0] + w / 2 + 200, H + 260], hand: [C0[0] + w / 2 - 8, C0[1] + h * .22], k: 2.6, side: 1, grip: 'pinch' });
      stampStrike(c, t, { C: hero('clerk80'), at: [C0[0] + 120, C0[1] + h * .3], t0: th, k: 2.6, side: 1, text: 'NO METAL', w: 330, a: -.1, pad: true }); } }); },
  '7|promises to deliver later.': x => { const { t } = x;   // ВСТАВКА пол у ямы: брокер высыпает из рук пачку бланков — IOU · IOU · IOU разлетаются и ложатся на пол
    const v = vf(x, FL, [1080, 760, 1.42]), Br = st(FL, 'broker80', [1300, 920], { face: 'smug', facing: -1, view: 'threeQuarter', look: [-.3, .4] }), fs = Br.fs;
    const rel = .12, H0 = [Br.at[0] - 140 * fs, Br.at[1] - 560 * fs];
    Br.R = { k: 1, to: [H0[0], H0[1] + 60 * fs * ez(t, rel, .25)] }; Br.L = { k: 1, to: [H0[0] + 60 * fs, H0[1] + 40 * fs] };
    const N = 11, land = i => [820 + (hash01(i * 3) * 520), 880 + hash01(i * 7 + 1) * 160];
    Br.heldR = t < rel ? A.held((q) => { for (let i = 0; i < 5; i++) iouSheet(q, [10 + i * 2, -10 - i * 4], 106, .1 * i, 1); }, { abs: 0, id: 'iou' }) : null;
    shot(x, FL, v, { cast: [Br], items: [{ y: 1060, draw: (c, r, g) => { for (let i = 0; i < N; i++) { const t0 = rel + i * .06, u = clamp((t - t0) / .75); if (t < rel) { if (i < 4) A.track(c, 'iou' + i, g.S(H0), 'held'); continue; }
      const L0 = land(i), from = H0, ee = E.inCubic(u), P = [lerp(from[0], L0[0], u) + Math.sin(u * 9 + i) * 40 * (1 - u), lerp(from[1], L0[1], ee)], S = g.S(P), k = g.k(P);
      iouSheet(c, S, 52 * k, (hash01(i + 2) - .5) * 1.2 + (1 - u) * Math.sin(u * 8 + i), lerp(1, .42, u), 'IOU'); if (i < 4) A.track(c, 'iou' + i, S, u >= 1 ? 'lying' : 'air'); } } }] }); },
  '7|On one side of the scale real metal.': x => { const { t } = x, tm = tw(x, 'metal', 1.84);   // ОБЩИЙ стол правления: весы металл / обещания; банкир кладёт слиток на левую чашу — на «metal» REAL METAL, правая чаша пустая
    const v = vf(x, BD, [1170, 500, 1.42]), Bk = sit(BD, 'banker', 'b3', { face: 'stone', view: 'threeQuarter', facing: 1 }), Tr = sit(BD, 'trader80', 'b5', { face: 'worried', look: [-.4, .2] });
    const tl = tm - .12, put = t >= tl, pan = [SCP[0] - 112, SCP[1] - 165 + 82 + 20];   // левая чаша на плейте (примерно; кисть приходит к ней)
    const tilt = -.18 * ez(t, tl, .35), hb = Bk.R.to;
    Bk.R = A.hand(t, [[0, hb], [Math.max(.2, tl - .55), [hb[0] + 10, hb[1] - 30]], [tl, pan], [tl + .3, pan], [tl + .7, hb]]); Bk.heldR = put ? null : A.held((q) => ingot(q, [0, 10], 120), { abs: 0, id: 'ingot' }); Bk.look = [.4, .2]; Bk.keys = [[0, 'stone'], [tm, 'smirk']];
    shot(x, BD, v, { cast: [Bk, Tr], over: (c, r, g) => { boardScales(c, g, tilt, { metal: put, labL: { text: 'REAL METAL', k: clamp((t - tm) / .25), size: 62 } }); armsOver(c, r[0], { L: false, heldR: Bk.heldR }); } }); },
  '7|A lot more promises.': x => { const { t } = x, tl = tw(x, 'lot', .1);   // КРУПНО весы: трейдер (за весами) держит над правой чашей пачку бланков, на «lot» роняет — гора PROMISES ×10, чаша вниз; банкир (shock)
    const v = vf(x, BD, [1200, 500, 1.56], { kmax: 1.56 }), Bk = sit(BD, 'banker', 'b3', { face: 'stone', keys: [[0, 'smirk'], [tl + .25, 'shock']], look: [.4, .2] });
    const Tr = sit(BD, 'trader80', 'b5', { face: 'worried', look: [-.3, .3] }), dropT = tl + .03, tilt = lerp(-.18, .3, ez(t, dropT + .15, .3)), n = t > dropT + .15 ? 14 : 0, HP = [1322, 470];
    Tr.L = { k: 1, to: t < dropT ? HP : [lerp(HP[0], Tr.L.to[0], ez(t, dropT + .2, .4)), lerp(HP[1] - 8, Tr.L.to[1], ez(t, dropT + .2, .4))] };
    const stackH = A.held((q) => { for (let i = 0; i < 8; i++) iouSheet(q, [(hash01(i) - .5) * 20, 34 - i * 6], 120, (hash01(i + 3) - .5) * .4, .8, 'IOU'); }, { abs: 0, id: 'ious' });
    Tr.heldL = t < dropT ? stackH : null;
    shot(x, BD, v, { cast: [Bk, Tr], over: (c, r, g) => { const { P, s } = boardScales(c, g, tilt, { metal: true, prom: n, labL: { text: 'REAL METAL', k: 1, size: 50 }, labR: { text: 'PROMISES ×10', k: clamp((t - dropT - .1) / .25), size: 50 } });
      const panR = [P[0] + 210 * s * Math.cos(tilt), P[1] - 300 * s + 210 * s * Math.sin(tilt) + 150 * s], u = clamp((t - dropT) / .16), Hs = g.S(HP);
      if (t >= dropT && t < dropT + .16) for (let i = 0; i < 8; i++) iouSheet(c, [lerp(Hs[0], panR[0], u) + (hash01(i) - .5) * 40 * s, lerp(Hs[1] + 30 * s, panR[1] - 10 * s, E.inCubic(u)) - i * 9 * s], 120 * s, (hash01(i + 3) - .5) * .5, lerp(.8, .45, u), 'IOU');
      armsOver(c, r[1], { R: false, heldL: Tr.heldL }); } }); },
  "7|Normally, that's fine.": x => { const { t } = x, tf = tw(x, 'fine', 1.18);   // ОБЩИЙ спокойный зал: брокеры в ямах стоят, клерк у кабинки на «fine» зевает (рука ко рту, потягивается)
    const v = vf(x, FL, 'hall'), Cl = st(FL, 'clerk80', [1250, 905], { face: 'calm', facing: -1 }), fs = Cl.fs, y = ez(t, tf - .15, .3) * (1 - ez(t, tf + .7, .3));
    Cl.R = { k: y, to: [Cl.at[0] - 40 * fs, Cl.at[1] - 690 * fs] }; Cl.L = { k: y, to: [Cl.at[0] - 150 * fs, Cl.at[1] - 780 * fs] }; Cl.keys = [[0, 'calm'], [tf - .05, 'shock'], [tf + .75, 'calm']]; Cl.look = [0, -.3 * y];
    const crowd = [[[430, 890], 0, 1, 'calm'], [[1520, 900], 3, -1, 'smile']].map(([sp, i, f, fc]) => st(FL, 'crowd80', sp, { i, facing: f, face: fc }));   // на полу у ямы (в яме видны только макушки над бортом)
    shot(x, FL, v, { cast: [...crowd, Cl] }); },
  '7|Nobody asks for the metal.': x => { const { t } = x, tm = tw(x, 'metal', .94);   // ОБЩИЙ пустой проход хранилища (финал — 3D vault/aisle): проезд к воротам; на «metal» лампа над проходом гудит — мягкий всплеск света
    const v = vf(x, VA, 'aisle', { to: 'door', tu: .8, kmax: 1.48 }), hum = Math.sin(Math.PI * clamp((t - tm) / .5));
    shot(x, VA, v, { flat: true, over: (c, r, g) => { for (const [P, R] of [[[957, 95], 260], [[957, 290], 150], [[957, 390], 80]]) { const S = g.S(P); glowSpot(c, S[0], S[1], R * g.k(P), '200,225,255', .18 + .32 * hum); } } }); },
  '7|But the Hunts asked.': x => { const { ctx, t } = x, ta = tw(x, 'asked', .84);   // КРУПНО Банкер за столом: телефон перед ним звонит, на «asked» Банкер снимает трубку и подносит к уху (smug)
    const v = vf(x, HO, [925, 480, 1.48]), B = sit(HO, 'bunker', 'desk', { face: 'smug' }), fs = B.fs, PH = [918, 582], cr = [918, 562], ear = [B.at[0] + 118 * fs, B.at[1] - 455 * fs];
    const up = t >= ta, hb = B.R.to;
    B.R = A.hand(t, [[0, hb], [Math.max(.2, ta - .3), cr], [ta, cr], [ta + .35, ear], [x.d + 1, ear]]); B.heldR = up ? handsetHeld() : null; B.keys = [[0, 'calm'], [ta, 'smug']]; B.look = [up ? .2 : .05, up ? 0 : .5];
    shot(x, HO, v, { cast: [B], over: (c, r, g) => { const P = g.S(PH), k = g.k(PH); phone70(c, P, .3 * k, t, { ring: up ? 0 : 1, off: up }); if (!up || t < ta + .2) armsOver(c, r[0], { L: false, heldR: B.heldR }); } }); },
  '7|by the end of 1979 the Hunts and their allies': x => { const { t } = x;   // ОБЩИЙ зал правления: календарь на стене, на «1979» листок DEC 1979 падает на гвоздь (шаблон T-year); Бриммер во главе, банкир
    const v = vf(x, BD, [720, 400, 1.25], { drift: 0, zk: .25 }), Br = sit(BD, 'brimmer', 'head', { face: 'stone', view: 'threeQuarter', facing: -1, look: [-.3, .1] }), Bk = sit(BD, 'banker', 'b3', { face: 'stone', look: [.4, 0] });
    const C2 = sit(BD, 'congress80', 'b1', { i: 0, face: 'calm', look: [.3, 0] });
    shot(x, BD, v, { cast: [C2, Bk, Br], back: (c, g) => wallCal(x, g) }); },
  "7|held over half the silver in the exchange": x => { const { t } = x, th = tw(x, 'half', .72);   // ОБЩИЙ хранилище: на цепях над проходом щит «склады COMEX» — на «half» столбик HUNTS + ALLIES перерастает остальные (> 50%)
    const v = vf(x, VA, 'aisle', { to: [960, 520, 1.4], tu: 1 }), gr = ez(t, th - .1, .5);
    shot(x, VA, v, { flat: true, over: (c, r, g) => { const P = g.S([960, 292]), k = g.k([960, 292]), w = 520 * k, h = 270 * k, x0 = P[0] - w / 2, y0 = P[1] - h / 2;
      c.save(); c.strokeStyle = '#2a2a30'; c.lineWidth = Math.max(2, 4 * k); c.beginPath(); c.moveTo(x0 + w * .15, y0); c.lineTo(x0 + w * .15, -100); c.moveTo(x0 + w * .85, y0); c.lineTo(x0 + w * .85, -100); c.stroke(); c.restore();
      barBoard(c, [x0, y0, w, h], [{ v: .42, col: '#7a8aa6', lab: 'OTHERS' }, { v: lerp(.3, .95, gr), col: '#e8c050', lab: 'HUNTS + ALLIES', top: '> 50%', topCol: '#ffd36a', k: 1 }],
        { title: 'SILVER IN COMEX WAREHOUSES', line: .5, lineLab: '50%', lineCol: '#ff6a4a' }); } }); },
  '7|TRADER: We have to buy back silver.': x => { const { t } = x;   // СРЕДНИЙ трейдер с сигаретой у стойки (worried) и помощник напротив; говорит трейдер
    const v = vf(x, FL, [1080, 600, 1.45]), Tr = st(FL, 'trader80', [880, 1000], { face: 'worried', facing: 1, look: [.35, 0] }), fs = Tr.fs;
    Tr.R = { k: 1, to: [Tr.at[0] + 120 * fs, Tr.at[1] - 520 * fs + 10 * Math.sin(t * 3) * fs] }; Tr.heldR = cigarette; Tr.L = { k: ez(t, .3, .4), to: [Tr.at[0] + 115 * fs, Tr.at[1] - 470 * fs] };
    const Ai = st(FL, 'aide80', [1300, 905], { face: 'question', facing: -1, look: [-.35, .05] });
    shot(x, FL, v, { cast: [Ai, Tr] }); },
  '7|AIDE: From who?': x => { const { t } = x;   // КРУПНО помощник с блокнотом (question), трейдер плечом у края; говорит помощник
    const v = vf(x, FL, [1210, 560, 1.56], { kmax: 1.56 }), Ai = st(FL, 'aide80', [1300, 905], { face: 'question', facing: -1, look: [-.35, 0] }), fs = Ai.fs;
    Ai.L = { k: 1, to: [Ai.at[0] - 110 * fs, Ai.at[1] - 470 * fs] }; Ai.heldL = A.held(A.PROP.sheet(null, 90, 120), { abs: Math.PI / 2 - .2, id: 'pad' }); Ai.R = { k: ez(t, .15, .3), to: [Ai.at[0] - 60 * fs, Ai.at[1] - 520 * fs] }; Ai.heldR = A.held(A.PROP.pen(), { a: -.6, id: 'pen' });
    const Tr = st(FL, 'trader80', [880, 1000], { face: 'worried', facing: 1, view: 'threeQuarter', look: [.35, 0] }); Tr.R = { k: 1, to: [Tr.at[0] + 120 * Tr.fs, Tr.at[1] - 520 * Tr.fs] }; Tr.heldR = cigarette;
    shot(x, FL, v, { cast: [Ai, Tr] }); },
  '7|TRADER: From them.': x => { const { t } = x, tt = tw(x, 'them', .22);   // КРУПНО трейдер: держит газету с братьями Хант, на «them» кивает на неё (worried); помощник у края
    const v = vf(x, FL, [990, 560, 1.56], { kmax: 1.56 }), Tr = st(FL, 'trader80', [880, 1000], { face: 'worried', facing: 1 }), fs = Tr.fs, n = nod(t, tt - .05, 1, 14);
    Tr.L = { k: 1, to: [Tr.at[0] + 118 * fs, Tr.at[1] - 480 * fs] }; Tr.heldL = huntPaper; Tr.look = [.35, .3 + n.look[1]]; Tr.pose = { dy: n.dy }; Tr.R = { k: ez(t, tt - .15, .2), to: [Tr.at[0] + 230 * fs, Tr.at[1] - 520 * fs] };
    const Ai = st(FL, 'aide80', [1310, 905], { face: 'question', facing: -1, look: [-.4, .2] });
    shot(x, FL, v, { cast: [Ai, Tr] }); },
  '7|According to the regulators,': x => { const { t, T } = x, tr = tw(x, 'regulators', .54);   // ВСТАВКА зал правления: отчёт CFTC лежит на столе; член комитета (через плечо, затылок справа) на «regulators» ставит штамп ACCORDING TO THE CFTC
    const v = vf(x, BD, [960, 380, 1.45]);
    shot(x, BD, v, { blur: 6, over: c => { tableNear7(c, 470);
      docPage(c, (q, w, h) => { q.fillStyle = '#1a2a5a'; q.fillRect(0, 0, w, 150); txt(q, 'CFTC', w / 2, 62, 74, '#f4efe2', { f: SERIF, ls: 8 }); txt(q, 'COMMODITY FUTURES TRADING COMMISSION', w / 2, 122, 22, '#d8dce8', { wt: 800, max: w - 40 });
        txt(q, 'REPORT ON THE', w / 2, 210, 40, INK, { f: SERIF }); txt(q, 'SILVER MARKET', w / 2, 262, 54, INK, { f: SERIF }); txt(q, '1979 – 1980', w / 2, 320, 34, '#4a4450', { wt: 800 });
        q.fillStyle = 'rgba(40,40,50,.3)'; for (let i = 0; i < 4; i++) q.fillRect(60, 370 + i * 34, (w - 120) * (i === 3 ? .5 : 1), 8); });
      const SP = docPt(300, 600), F = 2.2, pad = 200, pr = A.press(t, { t0: tr, at: SP, fs: F, tip: [0, STAMP_TIP], come: .36, lift: 70, from: [1560, 1000], to: [1560, 1000] });
      if (pr.mark) stampMark(c, SP, pad * F * .98, 'ACCORDING TO THE CFTC', 1, -.06, RED, { pad: true });
      A.overShoulder(c, t, T, { C: hero('congress80', 0), side: 'R', fs: F, hand: pr.to || [1700, 1150], held: stampTool({ pad, a: -.06 }), grip: 'fist', dark: .45 });
      A.track(c, 'stamp', pr.to || [1700, 1150], pr.to ? 'held' : 'gone'); } }); },
  '7|a former governor of the Federal Reserve.': x => { const { t, T } = x, tg = tw(x, 'governor', .44);   // ВСТАВКА зал правления: на столе карточка FEDERAL RESERVE BOARD; Бриммер (через плечо, затылок слева) на «governor» кладёт на неё латунную табличку FORMER GOVERNOR
    const v = vf(x, BD, [1300, 380, 1.45]);
    shot(x, BD, v, { blur: 6, over: c => { tableNear7(c, 470);
      docPage(c, (q, w, h) => { q.fillStyle = '#0e2a20'; q.fillRect(0, 0, w, 140); txt(q, 'FEDERAL RESERVE', w / 2, 56, 54, '#e8d8a0', { f: SERIF, ls: 4 }); txt(q, 'BOARD OF GOVERNORS', w / 2, 112, 28, '#c8d8c8', { wt: 800, ls: 4 });
        q.strokeStyle = '#8a6a24'; q.lineWidth = 6; q.beginPath(); q.arc(w / 2, 250, 72, 0, 7); q.stroke(); q.beginPath(); q.arc(w / 2, 250, 56, 0, 7); q.stroke(); txt(q, 'FRB', w / 2, 252, 40, '#8a6a24', { f: SERIF });
        txt(q, 'ANDREW F. BRIMMER', w / 2, 370, 46, INK, { f: SERIF, max: w - 60 }); txt(q, 'MEMBER OF THE BOARD', w / 2, 420, 28, '#4a4450', { wt: 800 }); txt(q, '1966 – 1974', w / 2, 462, 30, '#4a4450', { wt: 800 }); });
      const PL = docPt(300, 610), tp = tg - .05, u = clamp((t - (tp - .4)) / .4), at = u >= 1, F = 2.2, P0 = [260, 1180];
      const HP = at ? (t < tp + .25 ? PL : A.hand(t, [[tp + .25, PL], [tp + .6, P0]]).to) : [lerp(P0[0], PL[0], E.inOutCubic(u)), lerp(P0[1], PL[1], E.inOutCubic(u))];
      const plaque = (q, P) => { const w = 440, h = 92; q.save(); q.translate(P[0], P[1]); q.rotate(-.05); q.fillStyle = 'rgba(0,0,0,.35)'; q.fillRect(-w / 2 + 8, -h / 2 + 10, w, h);
        const gr = q.createLinearGradient(0, -h / 2, 0, h / 2); gr.addColorStop(0, '#f2d27a'); gr.addColorStop(1, '#9a7428'); q.fillStyle = gr; q.beginPath(); q.roundRect(-w / 2, -h / 2, w, h, 8); q.fill(); q.lineWidth = 4; q.strokeStyle = INK; q.stroke();
        txt(q, 'FORMER GOVERNOR', 0, 3, 46, '#2a1a08', { f: SERIF, wt: 700, max: w * .9 }); q.restore(); };
      if (t >= tp - .4) plaque(c, at ? PL : [HP[0] + 60, HP[1] - 20]);
      if (t < tp + .6) A.overShoulder(c, t, T, { C: hero('brimmer'), side: 'L', fs: F, hand: HP, grip: at ? 'open' : 'pinch', dark: .45 });
      else A.overShoulder(c, t, T, { C: hero('brimmer'), side: 'L', fs: F, noArm: true, dark: .45 });
      A.track(c, 'plaque', at ? PL : HP, at ? 'lying' : 'held'); } }); },
  '7|So in October 1979,': x => {   // ВСТАВКА календарь в зале правления: на «October» листок OCT 4, 1979 падает на гвоздь (шаблон T-year); бра рядом
    const { t } = x, v = vf(x, BD, [600, 330, 1.48]), te = x.s.ev && x.s.ev[0] ? x.s.ev[0].t : .28, up = ez(t, te + .1, .3);   // ОБЩИЙ угол зала: календарь на стене и члены комитета за столом — на «October» поднимают головы к листку
    const cast = [sit(BD, 'congress80', 'b0', { i: 0, face: 'stone', look: [-.3 * up, -.5 * up] }), sit(BD, 'banker', 'b1', { face: 'calm', look: [-.4 * up, -.45 * up], keys: [[0, 'calm'], [te + .2, 'worried']] }),
      sit(BD, 'trader80', 'b2', { face: 'worried', look: [-.5 * up, -.4 * up] })];
    shot(x, BD, v, { cast, back: (c, g) => wallCal(x, g) }); },
  '7|the New York exchange, COMEX,': x => { const { t } = x, tc = tw(x, 'COMEX', 1.58);   // ОБЩИЙ зал правления (2,5D проезд вправо): на «COMEX» над столом загорается подсветка латунной таблички COMEX · BOARD ROOM
    const c3 = c25(x, BD, 'travelR', { at: tc, pre: .5 }), on = ez(t, tc - .05, .2);
    const cast = [sit(BD, 'congress80', 'b1', { i: 0, face: 'stone', look: [.3, 0] }), sit(BD, 'banker', 'b3', { face: 'smile', look: [.2, 0] }), sit(BD, 'trader80', 'b4', { face: 'worried', look: [.3, 0] }),
      sit(BD, 'brimmer', 'head', { face: 'stone', view: 'threeQuarter', facing: -1, look: [-.3, 0] })];
    const R = BD.L.rig, PQ = [600, 262];
    shot(x, BD, c3, { cast, back: (c, g) => { const z = R ? R.depthAt('room', PQ[0], PQ[1]) : undefined, P = g.S(PQ, z), k = g.k(PQ, z), w = 330 * k, h = 96 * k;
      c.save(); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(P[0] - w / 2 + 6, P[1] - h / 2 + 8, w, h); const gr = c.createLinearGradient(0, P[1] - h / 2, 0, P[1] + h / 2); gr.addColorStop(0, '#e8c870'); gr.addColorStop(1, '#8a6a24');
      c.fillStyle = gr; c.beginPath(); c.roundRect(P[0] - w / 2, P[1] - h / 2, w, h, 8 * k); c.fill(); c.lineWidth = Math.max(2, 4 * k); c.strokeStyle = INK; c.stroke();
      c.globalAlpha = .35 + .65 * on; txt(c, 'COMEX', P[0], P[1] - h * .16, h * .44, '#2a1a08', { f: SERIF, wt: 700 }); txt(c, 'BOARD ROOM', P[0], P[1] + h * .26, h * .24, '#2a1a08', { wt: 800, ls: 3 }); c.globalAlpha = 1;
      c.fillStyle = '#2a2a30'; c.fillRect(P[0] - 40 * k, P[1] - h / 2 - 30 * k, 80 * k, 14 * k); if (on > 0) { glowSpot(c, P[0], P[1] - h * .2, w * .7, '255,220,150', .45 * on); } c.restore(); } }); },
  '7|set up a special silver committee.': x => { const { ctx, t } = x, tc = tw(x, 'committee', 1.04);   // ВСТАВКА столешница (зал правления размыт): на «committee» рука Бриммера кладёт папку SILVER COMMITTEE
    const v = vf(x, BD, [1180, 520, 1.42]);
    shot(x, BD, v, { blur: 6, over: (c) => { const g0 = c.createLinearGradient(0, 640, 0, H); g0.addColorStop(0, '#6a3c20'); g0.addColorStop(1, '#3a2010'); c.fillStyle = g0; c.beginPath(); c.moveTo(-60, 660); c.lineTo(W + 60, 640); c.lineTo(W + 60, H + 60); c.lineTo(-60, H + 60); c.fill();
      c.fillStyle = INK; c.fillRect(-60, 650, W + 120, 6); c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 3; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-60, 700 + i * 60); c.lineTo(W + 60, 690 + i * 62); c.stroke(); }
      const u = ez(t, tc - .42, .42), P = [lerp(2250, 940, u), lerp(60, 840, u)],   /* папка входит из-за кадра справа-сверху: надпись не читается до слова */ a = lerp(.28, -.05, u), sy = lerp(.95, .55, u), w = 620, h = 440;
      c.save(); c.translate(P[0], P[1]); c.rotate(a); c.scale(1, sy); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-w / 2 + 16, -h / 2 + 22, w, h);
      c.fillStyle = '#b8402c'; c.beginPath(); c.moveTo(-w / 2, -h / 2 - 34); c.lineTo(-w * .12, -h / 2 - 34); c.lineTo(-w * .04, -h / 2); c.lineTo(w / 2, -h / 2); c.lineTo(w / 2, h / 2); c.lineTo(-w / 2, h / 2); c.closePath(); c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
      c.fillStyle = '#f4ecd8'; c.fillRect(-w * .38, -h * .2, w * .76, h * .4); c.strokeRect(-w * .38, -h * .2, w * .76, h * .4); txt(c, 'SILVER', 0, -h * .07, 64, INK, { max: w * .7 }); txt(c, 'COMMITTEE', 0, h * .1, 50, INK, { max: w * .7 }); c.restore();
      const edge = [P[0] + Math.cos(a) * (w / 2 - 20), P[1] + Math.sin(a) * (w / 2 - 20) * sy], rel = tc + .08;   // кисть держит папку за правый край, после касания стола — уходит вправо-вверх
      const hh = t < rel ? edge : A.hand(t, [[rel, edge], [rel + .45, [1500, 1000]]]).to;   // рука Бриммера через плечо (затылок и плечо справа внизу), не «с неба»
      A.overShoulder(c, t, x.T, { C: hero('brimmer'), side: 'R', fs: 2.2, hand: hh, grip: t < rel ? 'pinch' : 'open', dark: .45 });
      A.track(c, 'folder', P, t < rel ? 'held' : 'lying'); } }); },
  '7|Its chairman Andrew Brimmer,': x => { const { t } = x;   // СРЕДНИЙ Бриммер во главе стола (stone), кладёт ладонь на папку и поворачивает голову к залу; подпись — ядро
    const v = BD.L.cam25({ cx: 1320, cy: 520, k: 1.5 }, { x: .9, yaw: -2 })   /* 2,5D: камера сдвинута к торцу стола — Бриммер ближе к центру */, Br = sit(BD, 'brimmer', 'head', { face: 'stone', view: 'threeQuarter', facing: -1 }), k = ez(t, .5, .5);
    Br.look = [lerp(.1, -.45, k), .05]; Br.turn = -.1 * k;
    shot(x, BD, v, { cast: [Br] }); },
  '7|Meeting after meeting.': x => { const { t } = x;   // ОБЩИЙ заседание в дыму (2,5D наезд): на «Meeting» часы на стене прыгают вперёд (стрелки бегут), члены меняют позы
    const c3 = c25(x, BD, 'pushIn', { pre: .4 }), R = BD.L.rig, CK = [1690, 205], spin = 1 + (t * 6), ph = Math.floor(t / .34);
    const cast = [sit(BD, 'congress80', 'b2', { i: 0, face: ph % 2 ? 'worried' : 'stone', look: [.3, ph % 2 ? .3 : 0] }), sit(BD, 'banker', 'b3', { face: ph > 1 ? 'annoyed' : 'worried', look: [.3, 0] }),
      sit(BD, 'trader80', 'b4', { face: 'worried', look: [.3, ph % 2 ? .4 : 0] }), sit(BD, 'brimmer', 'head', { face: 'annoyed', view: 'threeQuarter', facing: -1, look: [-.3, 0] })];
    shot(x, BD, c3, { cast, back: (c, g) => { const z = R ? R.depthAt('room', CK[0], CK[1]) : undefined, P = g.S(CK, z), r = 52 * g.k(CK, z);
      c.save(); c.translate(P[0], P[1]); c.fillStyle = '#efe6cc'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = Math.max(2, r * .1); c.stroke();
      for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; c.lineWidth = Math.max(1, r * .05); c.beginPath(); c.moveTo(Math.sin(a) * r * .8, -Math.cos(a) * r * .8); c.lineTo(Math.sin(a) * r * .92, -Math.cos(a) * r * .92); c.stroke(); }
      c.lineCap = 'round'; const mA = spin * 6.283 - 1.5708, hA = spin * 6.283 / 12 + .4; c.lineWidth = Math.max(2, r * .09); c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(hA) * r * .5, Math.sin(hA) * r * .5); c.stroke();
      c.lineWidth = Math.max(1.5, r * .06); c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(mA) * r * .78, Math.sin(mA) * r * .78); c.stroke(); c.restore(); } }); },
  '7|Behind closed doors.': x => { const { t } = x, tc = tw(x, 'closed', .3);   // ВСТАВКА лампа над столом: на «closed» жалюзи захлопываются (полосы света в окне гаснут), зал уходит в темноту — остаётся лампа
    const v = vf(x, BD, [960, 300, 1.48]), sh = ez(t, tc - .05, .3), dk = ez(t, tc, .45), lk = ez(t, tc, .3);   // члены комитета за столом поднимают глаза, когда жалюзи захлопываются
    const cast = [sit(BD, 'congress80', 'b2', { i: 0, face: 'stone', look: [0, -.3 * lk] }), sit(BD, 'banker', 'b3', { face: 'stone', look: [0, -.35 * lk] }), sit(BD, 'trader80', 'b4', { face: 'worried', look: [.1, -.35 * lk], keys: [[0, 'worried'], [tc + .1, 'scared']] })];
    shot(x, BD, v, { cast, over: (c, r, g) => { const A0 = g.S([290, 200]), B0 = g.S([1625, 560]), k = g.k(), LA = g.S([775, 0]), LB = g.S([1145, 292]);
      c.save(); c.beginPath(); c.rect(A0[0], A0[1], B0[0] - A0[0], B0[1] - A0[1]); c.clip(); c.fillStyle = `rgba(10,14,20,${.25 + .55 * sh})`; for (let y = A0[1]; y < B0[1]; y += 18 * k) c.fillRect(A0[0], y, B0[0] - A0[0], (5 + 11 * sh) * k); c.restore(); fgPlate(c, BD.L, v, [[938, 0], [987, 0], [990, 175], [1050, 200], [1125, 262], [1122, 290], [795, 290], [792, 262], [870, 200], [932, 175]]);   // лампа плейта поверх полос жалюзи
      const L0 = g.S([960, 190]), R1 = 900 * k, gr = c.createRadialGradient(L0[0], L0[1] + 220 * k, 320 * k, L0[0], L0[1] + 220 * k, 760 * k); gr.addColorStop(0, 'rgba(4,6,12,0)'); gr.addColorStop(1, `rgba(4,6,12,${.66 * dk})`);
      c.fillStyle = gr; c.fillRect(-100, -100, W + 200, H + 200); glowSpot(c, L0[0], L0[1], 360 * k, '255,214,140', .28); } }); },
  '7|And they came to one conclusion:': x => { const { t } = x, tc = tw(x, 'conclusion', .76);   // КРУПНО Бриммер во главе стола: на «conclusion» захлопывает папку перед собой ладонью (stone) — решение принято
    const v = BD.L.cam25({ cx: 1320, cy: 540, k: 1.5 }, { x: .9, yaw: -2 })   /* 2,5D: Бриммер ближе к центру */, Br = sit(BD, 'brimmer', 'head', { face: 'stone', view: 'threeQuarter', facing: -1 }), FP = [1672, 612], cl = ez(t, tc - .12, .14), hb = Br.L.to;
    Br.L = A.hand(t, [[0, hb], [Math.max(.2, tc - .35), [FP[0] - 70, FP[1] - 40]], [tc, [FP[0] - 10, FP[1] - 4]], [tc + .5, [FP[0] - 10, FP[1] - 4]]]); Br.keys = [[0, 'calm'], [tc, 'stone']]; Br.look = [-.2, .5 * (1 - cl)];
    shot(x, BD, v, { cast: [Br], over: (c, r, g) => { const P = g.S(FP), k = g.k(FP), w = 70 * k, h = 90 * k; c.save(); c.translate(P[0], P[1]); c.scale(1, .42); c.lineJoin = 'round';
      const sx0 = Math.cos(Math.PI * cl), xl = Math.min(0, -w * sx0); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(xl + 6, -h / 2 + 8, w - xl, h);   // тень — только под папкой (открытой/закрытой)
      c.fillStyle = '#f4efe2'; c.fillRect(0, -h / 2, w, h); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(0, -h / 2, w, h); c.fillStyle = 'rgba(40,40,50,.4)'; for (let i = 0; i < 5; i++) c.fillRect(w * .12, -h * .36 + i * h * .16, w * .7, Math.max(1, h * .04));
      const sx = Math.cos(Math.PI * cl);   // обложка: слева раскрыта (sx = 1 — лежит слева), на слове перелетает через корешок и ложится на лист
      c.fillStyle = sx > 0 ? '#c8a050' : '#a8823a'; c.fillRect(Math.min(0, -w * sx), -h / 2, Math.abs(w * sx), h); c.strokeRect(Math.min(0, -w * sx), -h / 2, Math.abs(w * sx), h);
      c.restore(); armsOver(c, r[0], { R: false }); } }); },
  '7|the game had to change.': x => { const { t } = x, tc = tw(x, 'change', .78);   // ОБЩИЙ пустой ринг под прожектором: на «change» прожектор вспыхивает над рингом (BUT-акцент — ядро)
    const v = vf(x, RG, 'ring'), f = ez(t, tc - .03, .1), fl = Math.exp(-Math.max(0, t - tc) * 5) * (t >= tc ? 1 : 0);
    shot(x, RG, v, { over: (c, r, g) => { const L0 = g.S([960, 90]), k = g.k(); glowSpot(c, L0[0], L0[1], 520 * k, '255,236,190', .25 + .4 * f + .3 * fl);
      c.save(); c.globalCompositeOperation = 'screen'; const F0 = g.S([960, 600]), gr = c.createLinearGradient(L0[0], L0[1], F0[0], F0[1]); gr.addColorStop(0, `rgba(255,236,190,${.22 * f + .2 * fl})`); gr.addColorStop(1, `rgba(255,226,170,${.06 * f})`);
      c.fillStyle = gr; c.beginPath(); c.moveTo(L0[0] - 90 * k, L0[1]); c.lineTo(L0[0] + 90 * k, L0[1]); c.lineTo(F0[0] + 520 * k, F0[1]); c.lineTo(F0[0] - 520 * k, F0[1]); c.closePath(); c.fill(); c.restore(); } }); },
};
export const SKIP_PROPS = Object.fromEntries(Object.keys(SHOTS).map(k => [k, NOPROP]));
export const OVER = {};
export const FLASH = {};
export const LAMP = { '7|Behind closed doors.': true };
