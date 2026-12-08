// film/shots/ch12.js — постановка гл. 12 «The Fall» L005 (исполнитель гл. 10–14). Ключ — 'глава|начало текста'.
// Подача (direction.md): спад, грустная долина — плавная камера, медленные наезды; рывки — где шотлист ставит «наезд → стоп → рывок».
// Правило 3: дело гражданское — никаких тюремных образов; вердикт — только как решение присяжных (LIABLE) на листе вердикта.
// Локации: L21 конгресс (2,5D), L22 суд 1988, L06 офис Хантов, L23 аукцион Кинленд.
import { LOC } from '../staging/index.js';
import { heldBox } from '../props_L5.js';
import { armSh, scene, hero, txt, stampMark, stampStrike, stampTool, NOPROP, A, E, clamp, lerp, W, H, toS, glowSpot, INK, RED, FONT, SERIF, MONO, u01, ease, oBack, sine, S, tw, VF, VD, C25, sit, st, pt, nodK, label, tableTop, topDoc, sheetAt, deskMic, gavel, dark, FM, detail, sitD, stD, quoteLower, numberCard, barsCard, hash01 } from './lib1014.js';
import { armsOver } from './lib.js';
import { EASE25 } from '../staging/rig25.js';

const CG = LOC['L21-congress80'], CO = LOC['L22-court88'], HOX = LOC['L06-hunt-office'], AU = LOC['L23-auction'];
const cgL = CG.L, coL = CO.L, hoL = HOX.L, auL = AU.L;
const CHAIR = { at: [1150, 470], fs: .32, pin: 'seat', seat: 'chair' };                       // конгрессмен — боковое кресло президиума (Волкер/свидетель закрывает центральное)
const cong = (o = {}) => ({ C: hero('congress80', 1), ...CHAIR, view: 'front', facing: 1, pose: { legs: [] }, keys: [[0, 'stone']], look: [-.3, .45], sp: '', seed: 3.3, ...o });
const wit = (who, o = {}) => ({ C: hero(who), ...cgL.seat('witness'), view: 'back', facing: 1, pose: { legs: [] }, keys: [[0, 'calm']], sp: '', ...o });
const JS = coL.seat('judge'), JH = { L: { k: 1, to: [1018, 436] }, R: { k: 1, to: [1102, 436] } };   // судья: кисти на столешнице судейского стола (маска bench — ниже y 440)
// вертикальный вип (смаз) между двумя кадрами: u 0..1 — A уезжает вверх, B приходит снизу, размытие в движении
function whipDown(ctx, u, drawA, drawB) { if (u <= 0) return drawA(); if (u >= 1) return drawB(); const e = E.inOutExpo ? E.inOutExpo(u) : ease(u), bl = Math.round(18 * Math.sin(Math.PI * u));
  ctx.save(); ctx.filter = `blur(${bl}px)`; ctx.save(); ctx.translate(0, -H * e); drawA(); ctx.restore(); ctx.save(); ctx.translate(0, H * (1 - e)); drawB(); ctx.restore(); ctx.restore(); }
// лист в руке героя (лицом к зрителю): кисти на боковых краях. P — центр листа (плейт), w, h — ед. фигуры героя
const sheetHands = (P, fs, w) => ({ L: { k: 1, to: [P[0] - w / 2 * fs, P[1]] }, R: { k: 1, to: [P[0] + w / 2 * fs, P[1]] } });

// ---- кадры-детали гл. 12 (ревью ведущего S1/S8, ревью 1 S2/S4/S10): свидетель лицом к нам за столом с сукном, президиум, судейский стол — кодом ----
// свидетель: o = { fs, hx, hy, v (вид плейта конгресса, размыт), keys, look, lean, plate — табличка, mic: [x, сторона] — один микрофон у лица, tableY, L/R, over }
function witness(x, who, o) { const fs = o.fs, ty = o.tableY ?? o.hy + 300 * fs, v = VF(x, o.v, .2, .4);
  return detail(x, cgL, v, { table: { kind: 'green', y: ty, d: 80 },
    cast: [sitD(who, o.hx, o.hy, fs, { keys: o.keys, look: o.look || [0, 0], lean: o.lean || 0, seed: who === 'bunker' ? 5.9 : who === 'herbert' ? 3.1 : 8.1, L: o.L || { k: 1, to: [o.hx - 150 * fs, ty + 40] }, R: o.R || { k: 1, to: [o.hx + 150 * fs, ty + 40] }, armL: o.armL, armR: o.armR })],
    onTable: c => { if (o.mic) deskMic(c, [o.mic[0], ty + 52], 1.5 * fs, -.45 * o.mic[1]); else { deskMic(c, [o.hx - 330 * fs, ty + 52], 1.25 * fs, .4); deskMic(c, [o.hx + 330 * fs, ty + 52], 1.25 * fs, -.4); }
      if (o.plate) { c.save(); c.fillStyle = '#f0e8d6'; c.fillRect(o.hx - 120, ty + 28, 240, 46); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(o.hx - 120, ty + 28, 240, 46); txt(c, o.plate, o.hx, ty + 52, 26, INK, { wt: 900 }); c.restore(); } },
    over: o.over }); }
// президиум (обратная точка): трое конгрессменов за деревянным столом, микрофоны; lean — средний наклоняется к микрофону, glance — переглядываются
function panel(x, o = {}) { const { t } = x, v = VF(x, { cx: 960, cy: 300, k: 1.6 }, .2, .4), ty = 590, lean = o.lean || 0, gl = o.glance ? ease(u01(t, .3, .3)) : 0;
  const M = (i, hx, f) => sitD('congress80', hx, 330 + (i === 1 ? 40 * lean : 0), .82, { i, view: i === 1 ? 'front' : 'threeQuarter', facing: f, keys: i === 1 && o.keys1 ? o.keys1 : [[0, i === 2 && gl > .5 ? 'annoyed' : 'stone']], seed: 2 + i * 1.4,
    look: [i === 1 ? 0 : f * .3 * (1 + gl), i === 1 ? .3 + .3 * lean : 0], lean: i === 1 ? .1 * lean : 0, L: { k: 1, to: [hx - 120, ty + 34] }, R: { k: 1, to: [hx + 120, ty + 34] } });
  return detail(x, cgL, v, { table: { kind: 'wood', y: ty, d: 60 }, cast: [M(0, 420, 1), M(1, 960, 1), M(2, 1500, -1)],
    onTable: c => { for (const [mx, a] of [[600, .4], [1110, -.4], [1680, -.4]]) deskMic(c, [mx, ty + 44], 1.1, a); c.save(); c.fillStyle = 'rgba(30,40,70,.9)'; c.fillRect(-FM, ty + 60, W + 2 * FM, 50); txt(c, 'U.S. HOUSE OF REPRESENTATIVES · 1980', W / 2, ty + 86, 30, '#e8dcc0', { wt: 800 }); c.restore(); },
    over: o.over }); }
// настольный перекидной календарь (экран): P — основание, s, prev/cur — [месяц, год], fl 0..1 — листок перекинут
function deskCal(c, P, s, prev, cur, fl) { c.save(); c.translate(P[0], P[1]); c.scale(s, s); c.lineJoin = 'round';
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(4, 4, 96, 14, 0, 0, 7); c.fill(); c.fillStyle = '#3a2a1c'; c.beginPath(); c.moveTo(-90, 0); c.lineTo(90, 0); c.lineTo(70, -150); c.lineTo(-70, -150); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
  const page = (m, y, sy) => { c.save(); c.translate(0, -146); c.scale(1, sy); c.fillStyle = '#f2ead6'; c.fillRect(-64, 0, 128, 138); c.fillStyle = '#b8322a'; c.fillRect(-64, 0, 128, 30); c.strokeStyle = INK; c.lineWidth = 2.5; c.strokeRect(-64, 0, 128, 138);
    txt(c, m[0], 0, 70, 44, '#231a14', { f: SERIF, wt: 900, max: 118 }); txt(c, m[1], 0, 112, 30, '#231a14', { wt: 800 }); c.restore(); };
  page(cur, 0, 1); if (fl < 1) { const k = Math.cos(Math.PI * fl); if (k > 0) page(prev, 0, k); else { c.save(); c.translate(0, -146); c.scale(1, k); c.fillStyle = '#e8e0cc'; c.fillRect(-64, 0, 128, 138); c.strokeStyle = INK; c.strokeRect(-64, 0, 128, 138); c.restore(); } }
  c.fillStyle = '#c8c8d0'; for (const dx of [-40, 0, 40]) { c.beginPath(); c.arc(dx, -146, 7, 0, 7); c.fill(); c.stroke(); } c.restore(); }
// лошадь (экран): P — копыта (середина), s — масштаб (пикс. на ед. фигуры), f — направление, t — шаг
function horse(c, P, s, f, t) { c.save(); c.translate(P[0], P[1]); c.scale(f * s, s); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 6;
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(0, 6, 300, 26, 0, 0, 7); c.fill();
  const leg = (x, ph) => { const sw = Math.sin(t * 7 + ph) * 26; c.beginPath(); c.moveTo(x, -330); c.quadraticCurveTo(x + sw * .5, -160, x + sw, 0); c.lineWidth = 26; c.strokeStyle = '#5a3418'; c.stroke(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.fillStyle = '#1a1210'; c.fillRect(x + sw - 16, -18, 32, 20); };
  leg(-170, 0); leg(150, Math.PI);
  c.fillStyle = '#8a5428'; c.beginPath(); c.ellipse(0, -400, 250, 110, 0, 0, 7); c.fill(); c.stroke();                                            // туловище
  c.beginPath(); c.moveTo(180, -460); c.quadraticCurveTo(260, -560, 300, -660); c.lineTo(380, -640); c.quadraticCurveTo(330, -540, 250, -360); c.closePath(); c.fill(); c.stroke();   // шея
  c.beginPath(); c.ellipse(350, -650, 95, 48, .5, 0, 7); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(340, -675, 9, 0, 7); c.fill();              // голова, глаз
  c.fillStyle = '#3a2010'; c.beginPath(); c.moveTo(190, -470); c.quadraticCurveTo(240, -580, 290, -680); c.lineTo(260, -690); c.quadraticCurveTo(200, -580, 160, -470); c.closePath(); c.fill();   // грива
  c.beginPath(); c.moveTo(-240, -430); c.quadraticCurveTo(-330, -380 + 10 * Math.sin(t * 5), -320, -250); c.lineWidth = 22; c.strokeStyle = '#3a2010'; c.stroke();   // хвост
  leg(-110, Math.PI); leg(210, 0);
  c.restore(); }
// дисковый телефон 70-х на столе (экран): P — низ, s
function phone70(c, P, s) { c.save(); c.translate(P[0], P[1]); c.scale(s, s); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3; c.fillStyle = '#d8ccb0';
  c.beginPath(); c.moveTo(-70, 0); c.lineTo(70, 0); c.lineTo(52, -56); c.lineTo(-52, -56); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#f0e6cc'; c.beginPath(); c.ellipse(0, -30, 28, 14, 0, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#2a2a30'; c.beginPath(); c.roundRect(-76, -84, 152, 26, 12); c.fill(); c.stroke(); c.restore(); }
// монеты сыплются: древние монеты (неровный край, профиль) из бархатного мешочка в руке на зелёное сукно; карточка «SOTHEBY'S · 1990»
function coinsPour(x) { const { ctx: c, t, d } = x, tc = tw(x, 'coins', 0, .6);
  c.save(); const g = c.createRadialGradient(W / 2, H * .55, 80, W / 2, H * .55, W * .75); g.addColorStop(0, '#2f6a3c'); g.addColorStop(1, '#0e2214'); c.fillStyle = g; c.fillRect(-FM, -FM, W + 2 * FM, H + 2 * FM);
  c.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 60; i++) c.fillRect(-FM, i * 20, W + 2 * FM, 2);
  const coin = (P, r, a, tone) => { c.save(); c.translate(...P); c.rotate(a); c.scale(1, .55); c.beginPath(); for (let k = 0; k <= 20; k++) { const aa = k / 20 * 6.283, rr = r * (1 + .05 * Math.sin(k * 3.1 + r)); c.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); } c.closePath();
    c.fillStyle = tone; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.arc(0, 0, r * .74, 0, 7); c.strokeStyle = 'rgba(60,40,10,.6)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = 'rgba(60,40,10,.55)'; c.beginPath(); c.arc(-r * .08, -r * .08, r * .34, 0, 7); c.fill(); c.beginPath(); c.moveTo(r * .2, -r * .1); c.lineTo(r * .36, 0); c.lineTo(r * .2, r * .08); c.fill(); c.restore(); };
  const PILE = [W * .52, H * .7], tones = ['#c8a050', '#b8b8c0', '#a8783a', '#d8b860'];
  for (let i = 0; i < 9; i++) coin([PILE[0] + (hash01(i) - .5) * 420, PILE[1] + (hash01(i + 9) - .5) * 90], 66, hash01(i + 3) * 6, tones[i % 4]);   // уже лежат
  const mouth = [W * .62, H * .32], tilt = ease(u01(t, tc - .35, .3));
  for (let i = 0; i < 14; i++) { const t0 = tc - .05 + i * .06, u = t - t0; if (u < 0) continue; const tar = [PILE[0] + (hash01(i + 30) - .5) * 360, PILE[1] + (hash01(i + 50) - .5) * 80 - 10], q = clamp(u / .4);
    const P = q < 1 ? [lerp(mouth[0], tar[0], q), mouth[1] + (tar[1] - mouth[1]) * q * q] : tar; coin(P, 66, u * 8 + i, tones[(i + 1) % 4]); }
  // мешочек в руке
  c.save(); c.translate(mouth[0] + 60, mouth[1] - 70); c.rotate(-.2 - 1.1 * tilt); c.fillStyle = '#6a1a2a'; c.beginPath(); c.moveTo(-70, -20); c.quadraticCurveTo(-110, 120, 0, 150); c.quadraticCurveTo(110, 120, 70, -20); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
  c.strokeStyle = '#d8b048'; c.lineWidth = 6; c.beginPath(); c.moveTo(-60, -10); c.lineTo(60, -10); c.stroke(); c.restore();
  A.insertArm(c, { C: hero('auctioneer'), sh: armSh([mouth[0] + 120, mouth[1] - 40], [1, -.6], 3.0), hand: [mouth[0] + 120, mouth[1] - 40], k: 3.0, grip: 'fist', lit: 'auto' });
  // карточка аукциона на сукне
  const k = u01(t, .25, .3); if (k > 0) { c.save(); c.globalAlpha = clamp(k * 3); c.translate(W * .22, H * .78); c.rotate(-.06); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-196, -60, 400, 130); c.fillStyle = '#f4ecd8'; c.fillRect(-200, -66, 400, 130); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(-200, -66, 400, 130);
    txt(c, "SOTHEBY'S", 0, -22, 52, '#1c2a4a', { f: SERIF, wt: 900 }); txt(c, 'ANCIENT COINS · 1990', 0, 34, 30, INK, { wt: 800 }); c.restore(); }
  c.restore(); }

export const SHOTS = {
  // ---------------------------------------------------------------- L21 конгресс
  '12|"At no time did I attempt': x => { const { t } = x, ta = tw(x, 'attempt', 0, .78);   // СРЕДНИЙ Херберт — свидетель лицом к нам (деталь: сукно стола, микрофоны, табличка): на «attempt» поднимает ладонь; подпись — ядро
    witness(x, 'herbert', { fs: .9, hx: 960, hy: 360, v: { cx: 960, cy: 440, k: 1.5 }, keys: [[0, 'stone']], plate: 'MR. HUNT', R: A.hand(t, [[0, null], [ta - .3, null], [ta - .02, [1160, 470]]], { over: .05 }), armR: t < ta - .3 }); },
  '12|Asked how much he was worth': x => { const { t } = x, tw0 = tw(x, 'worth', 0, .31), u = ease(u01(t, tw0 - .12, .35));   // ОБРАТНАЯ ТОЧКА: президиум — трое конгрессменов за столом (деталь); на «worth» средний наклоняется к микрофону
    panel(x, { lean: u, keys1: [[0, 'stone'], [tw0, 'annoyed']] }); },
  '12|And he reportedly added:': x => { const { t } = x, ta = tw(x, 'added', 0, .34), u = ease(u01(t, ta - .15, .35));   // КРУПНО Банкер (деталь, ближе): на «added» наклоняется к микрофону (smug)
    witness(x, 'bunker', { fs: 1.25, hx: 1000, hy: 300 + 40 * u, v: { cx: 1000, cy: 430, k: 1.6 }, keys: [[0, 'calm'], [ta - .05, 'smug']], lean: .1 * u, look: [-.2 * u, .25 * u], plate: null, mic: [820, -1], tableY: 790 }); },
  // ---------------------------------------------------------------- L22 суд 1988
  '12|Then came the lawsuits.': x => { const { t } = x, tl = tw(x, 'lawsuits', 0, .44), op = ease(u01(t, tl - .06, .28)), FP = [1060, 444];   // ОБЩИЙ суд 1988 (наезд): на «lawsuits» судья раскрывает папку; у стола — юрист с портфелем
    const v = VD(x, { cx: 1010, cy: 560, k: 1.35 }, 0, -10, .07);
    scene(x, coL, v, { cast: [{ C: hero('judge'), ...JS, view: 'front', facing: 1, pose: { legs: [] }, keys: [[0, 'stone']], look: [0, .5], sp: '', seed: 2.4, L: { k: 1, to: [FP[0] - 46 + 30 * op, FP[1]] }, R: { k: 1, to: [FP[0] + 46 - 30 * op, FP[1]] } },
      (() => { const wk = A.walk(t, { C: hero('lawyer5'), path: [[1480, 965], [1190, 930]], t0: 0, t1: tl + .2, fs: coL.fsAt, view: 'side' }); return { C: hero('lawyer5'), at: wk.at, fs: wk.fs, facing: -1, view: wk.view, pose: wk.pose, swing: wk.swing, keys: [[0, 'calm']], look: [-.3, -.4], sp: '', seed: 4.2, shadow: true }; })()],
      items: [{ y: 735, draw: c => { const Q = toS(v, FP), w = 46 * v.k, h = 14 * v.k; c.save(); c.translate(Q[0], Q[1]); c.fillStyle = '#f4efe2'; c.fillRect(-w * op, -h / 2, w * 2 * op, h); c.fillStyle = '#7a5a2a';
        c.fillRect(-w, -h / 2, w, h); c.save(); c.scale(1 - 2 * op, 1); c.fillRect(0, -h / 2, w, h); c.restore(); c.strokeStyle = INK; c.lineWidth = 1.5; c.strokeRect(-w, -h / 2, w * 2, h); c.restore(); A.track(c, 'folder', Q, 'lying'); } }] }); },
  '12|1988.': x => { const { t } = x, ty = tw(x, '1988', 0, 0), fl = u01(t, ty + .02, .22);   // СРЕДНИЙ судья за судейским столом (деталь): на «1988» он перекидывает листок настольного календаря — «AUG 1988»
    const v = VF(x, { cx: 1060, cy: 400, k: 1.6 }, .2, .4), fs = 1.0, hx = 900, hy = 330, ty0 = hy + 300 * fs, CP = [1180, ty0 + 10];
    detail(x, coL, v, { table: { kind: 'bench', y: ty0, d: 60 },
      cast: [sitD('judge', hx, hy, fs, { keys: [[0, 'stone']], look: [.5, .3], seed: 2.4, view: 'threeQuarter', facing: 1, L: { k: 1, to: [hx - 120, ty0 + 30] },
        R: A.hand(t, [[0, [hx + 140, ty0 + 30]], [ty - .1, [CP[0] - 40, CP[1] - 150]], [ty + .2, [CP[0] - 20, CP[1] - 60]], [ty + .5, [hx + 140, ty0 + 30]]]) })],
      onTable: c => deskCal(c, CP, 1.15, ['JUL', '1988'], ['AUG', '1988'], fl), over: c => A.track(c, 'calendar', CP, 'lying') }); },
  '12|A Peruvian state metals company sued.': x => { const { t } = x, ts = tw(x, 'sued', 1, .67), down = ease(u01(t, ts - .7, .4)), P = [980, 860];   // СРЕДНИЙ юрист (деталь, зал суда за ним): кладёт иск «MINPECO S.A. v. HUNT» на стойку секретаря; на «sued» рука секретаря бьёт штампом «LAWSUIT»
    const v = VF(x, { cx: 990, cy: 520, k: 1.5 }, .2, .4), LH = [lerp(760, 820, down), lerp(620, 800, down)], RH = [lerp(1200, 1140, down), lerp(620, 800, down)], away = ease(u01(t, ts - .25, .3));
    detail(x, coL, v, { table: { kind: 'wood', y: 760, d: 220 },
      cast: [stD('lawyer5', [980, 1290], 1.05, { view: 'front', facing: 1, keys: [[0, 'calm']], look: [0, down > .5 ? .5 : .1], seed: 4.2, noShadow: true, L: { k: 1, to: away < 1 ? [lerp(LH[0], 760, away), lerp(LH[1], 820, away)] : [760, 820] }, R: { k: 1, to: away < 1 ? [lerp(RH[0], 1200, away), lerp(RH[1], 820, away)] : [1200, 820] } })],
      onTable: c => { const sy = lerp(1, .5, down), cy = lerp(620, P[1], down); c.save(); c.translate(P[0], cy); c.scale(1, sy); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-196, -196, 400, 400);
          c.fillStyle = '#f4efe2'; c.fillRect(-200, -200, 400, 400); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(-200, -200, 400, 400); c.fillStyle = '#1c2a4a'; c.fillRect(-200, -200, 400, 40);
          txt(c, 'SUPREME COURT · STATE OF N.Y.', 0, -180, 22, '#f4ecd8', { wt: 800 }); txt(c, 'MINPECO S.A.', 0, -110, 52, INK, { f: SERIF, wt: 900 }); txt(c, 'v. HUNT', 0, -50, 52, INK, { f: SERIF, wt: 900 });
          c.fillStyle = 'rgba(40,40,50,.35)'; for (let i = 0; i < 4; i++) c.fillRect(-150, 10 + i * 30, 300, 7); c.restore(); A.track(c, 'complaint', [P[0], cy], 'lying');
        stampStrike(c, t, { C: hero('aide80'), at: [P[0] + 30, P[1] + 60], t0: ts, k: 2.2, w: 330, text: 'LAWSUIT', side: 1, a: -.08, pad: true, from: [W + 200, P[1] - 120] }); } }); },
  '12|A New York jury found the brothers liable': x => { const { t } = x, tl = tw(x, 'liable', 0, .77);   // ЛОЖА ПРИСЯЖНЫХ (деталь: деревянное ограждение ложи, присяжные сидят за ним): на «liable» кивают по очереди (stone)
    const v = VF(x, { cx: 300, cy: 470, k: 1.5 }, .25, .4), J = (i, hx, hy, fs) => sitD('juror88', hx, hy, fs, { i, view: 'threeQuarter', facing: hx < 960 ? 1 : -1, keys: [[0, 'stone']], seed: 1.7 + i * 1.3, look: [.1, .5 * nodK(t, tl - .05 + i * .1)], pose: { legs: [], dy: 10 * nodK(t, tl - .05 + i * .1) }, armL: false, armR: false });
    detail(x, coL, v, { table: { kind: 'rail', y: 800, d: 40 }, cast: [J(0, 360, 330, .85), J(2, 760, 350, .85), J(3, 1160, 340, .85), J(1, 1560, 330, .85)] }); },
  '12|for conspiring to manipulate': x => { const { t } = x, tm = tw(x, 'manipulate', 1, .39), P = [1060, 700];   // СУДЬЯ за столом (деталь, ближе): перед ним вердикт «JURY VERDICT · AUG 20, 1988»; на «manipulate» он сам бьёт штампом «LIABLE»
    const v = VF(x, { cx: 1060, cy: 380, k: 1.6 }, .2, .4), fs = 1.0, hx = 1000, hy = 260, ty0 = 560, pr = A.press(t, { t0: tm, at: [P[0] + 60, P[1] - 10], fs: 1.4, tip: [0, 38], hold: .14, come: .4, lift: 120 });
    detail(x, coL, v, { table: { kind: 'bench', y: ty0, d: 380 },
      cast: [sitD('judge', hx, hy, fs, { keys: [[0, 'stone']], look: [0, .6], seed: 2.4, L: { k: 1, to: [hx - 140, ty0 + 40] }, R: { k: pr.k, to: pr.to || [hx + 150, ty0 + 40] }, heldR: stampTool({ pad: 90, a: -.06 }) })],
      onTable: c => { c.save(); c.translate(P[0], P[1]); c.scale(1, .62); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-286, -226, 580, 460); c.fillStyle = '#f4efe2'; c.fillRect(-290, -230, 580, 460); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(-290, -230, 580, 460);
        c.fillStyle = '#1c2a4a'; c.fillRect(-290, -230, 580, 46); txt(c, 'MINPECO S.A. v. HUNT · CIVIL', 0, -207, 26, '#f4ecd8', { wt: 800 }); txt(c, 'JURY VERDICT', 0, -140, 58, INK, { f: SERIF, wt: 900 }); txt(c, 'AUG 20, 1988', 0, -82, 40, INK, { f: MONO, wt: 800 });
        c.fillStyle = 'rgba(40,40,50,.35)'; for (let i = 0; i < 3; i++) c.fillRect(-220, -30 + i * 30, 440, 7); if (pr.mark) stampMark(c, [60, 120], 330, 'LIABLE', 1, -.08, RED, { pad: true }); c.restore(); A.track(c, 'verdict', P, 'lying'); } }); },
  '12|Nobody went to prison.': x => { const { t } = x, tp = tw(x, 'prison', 0, .53);   // ВСТАВКА пустой стол защиты (стулья пусты): на «prison» ярлык «NO PRISON»
    const v = VD(x, { cx: 1330, cy: 680, k: 1.55 }, 25, -5, .04);
    scene(x, coL, v, { over: c => { const Q = toS(v, [1640, 640]); c.save(); c.fillStyle = '#1a1418'; c.fillRect(Q[0] - 95, Q[1] - 22, 190, 44); c.strokeStyle = '#c8a050'; c.lineWidth = 3; c.strokeRect(Q[0] - 95, Q[1] - 22, 190, 44); txt(c, 'DEFENDANTS', Q[0], Q[1] + 1, 26, '#e8dcc0', { f: FONT, wt: 800 }); c.restore();
      label(c, [W * .5, H * .17], 'NO PRISON', 72, u01(t, tp, .25), { edge: '#8ad0ff' }); } }); },
  // ---------------------------------------------------------------- L06 офис: банкротство (средний → вип вниз → вставка со штампом)
  '12|A month later, Bunker and Herbert filed': x => { const { ctx, t, d } = x, tf = tw(x, 'filed', 0, .54), tb = tw(x, 'bankruptcy', 1, .73), uw = clamp((t - (tf - .02)) / .24);   // СРЕДНИЙ Банкер за столом читает (sad) → на «filed» кадр уходит вниз на стол → на «bankruptcy» его рука бьёт штампом «BANKRUPTCY» по заявлению
    const v = VD(x, { cx: 925, cy: 470, k: 1.5 }, 0, 20, .04), ds = hoL.seat('desk');
    const A1 = () => scene(x, hoL, v, { cast: [sit(hoL, 'bunker', 'desk', 'sad', { seed: 5.9, look: [0, .55], L: { k: 1, to: [890, 628] }, R: { k: 1, to: [960, 628] } })],
      items: [{ y: 860, draw: c => { const Q = toS(v, [925, 632]); c.save(); c.translate(Q[0], Q[1]); c.scale(1, .32); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-58 * v.k + 6, -40 * v.k + 6, 116 * v.k, 80 * v.k); c.fillStyle = '#f4efe2'; c.fillRect(-58 * v.k, -40 * v.k, 116 * v.k, 80 * v.k); c.restore(); A.track(c, 'filing', Q, 'lying'); } }] });
    const P = [W * .5, H * .55], w = 900, vb = VF(x, { cx: 925, cy: 560, k: 1.3 });
    const B = () => scene(x, hoL, vb, { blur: 6, over: c => { tableTop(c, { warm: .2 }); topDoc(c, P, w, 'U.S. BANKRUPTCY COURT · N.D. TEXAS', 'VOLUNTARY PETITION · SEPT 1988', { ratio: .78, rows: 5, tsize: 50, draw: (q, ww, hh) => { q.save(); q.translate(-ww / 2, -hh / 2); txt(q, 'DEBTOR: NELSON BUNKER HUNT', ww * .1, hh * .3, 34, '#3a3030', { al: 'left', f: MONO, wt: 800 }); q.restore(); } });
      stampStrike(c, t, { C: hero('bunker'), at: [P[0] + 20, P[1] + 140], t0: tb, k: 2.2, w: 520, text: 'BANKRUPTCY', side: 1, a: -.1, pad: true, come: .3 }); } });
    whipDown(ctx, uw, A1, B); },
  // ---------------------------------------------------------------- L23 аукцион Кинленд
  '12|Five hundred eighty racehorses': x => { const { t, d } = x, tr = tw(x, 'racehorses', 0, .23), on = clamp((t - tr) / .08);   // ОБЩИЙ аукцион: конюх ведёт по рингу лошадь; на «racehorses» табло «580 HORSES»; Банкер у ограждения (sad); аукционист ведёт торг
    const v = VD(x, { cx: 900, cy: 590, k: 1.35 }, 70, 0, .03), rs = auL.stand('rostrum'), hp = [lerp(700, 1080, t / d), 800], hf = auL.fsAt(800);
    scene(x, auL, v, { back: c => AU.plane(c, v, 'board', (q, w, h) => { if (on <= 0) return; q.save(); q.globalAlpha = on; q.fillStyle = 'rgba(8,14,8,.85)'; q.fillRect(w * .06, h * .12, w * .88, h * .76); q.shadowColor = '#ffb84a'; q.shadowBlur = 24;
        q.font = `900 ${Math.round(h * .46)}px 'Courier New', monospace`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#ffc860'; q.fillText('580 HORSES', w / 2, h * .52, w * .84); q.restore(); }),
      items: [{ y: 801, draw: c => horse(c, toS(v, hp), hf * v.k * 1.05, 1, t) }],
      cast: [{ C: hero('auctioneer'), ...rs, view: 'front', facing: 1, keys: [[0, 'smile']], sp: '', seed: 3.8, look: [.2 * Math.sin(t * 2), 0], R: { k: 1, to: pt(rs.at, rs.fs, 170, -560 + 30 * Math.sin(t * 9)) }, heldR: gavel(), L: { k: 1, to: pt(rs.at, rs.fs, -190, -600 - 40 * Math.abs(Math.sin(t * 4))) } },
        st(auL, 'juror88', [hp[0] + 230, 805], 'side', 1, 'calm', { i: 2, seed: 2.2, L: { k: 1, to: pt([hp[0] + 230, 805], hf, -150, -470) } }),
        st(auL, 'bunker', [380, 900], 'threeQuarter', 1, 'sad', { seed: 5.9, look: [.5, -.2] })] }); },
  '12|went under the hammer': x => { const { t } = x, th = tw(x, 'hammer', 0, .53), fs = 1.0, hx = 960, hy = 300, ty0 = 600;   // АУКЦИОНИСТ за кафедрой (деталь, крупно): на «hammer» молоток в его руке бьёт по кафедре; ярлык «SOLD!»
    const v = VF(x, { cx: 960, cy: 420, k: 1.6 }, .3, .6), up = [hx + 250, hy + 60], dn = [hx + 290, ty0 + 30], kd = clamp((t - th + .07) / .07);
    const hp = t < th - .07 ? [lerp(hx + 200, up[0], ease(u01(t, 0, th - .12))), lerp(ty0 + 30, up[1], ease(u01(t, 0, th - .12)))] : t < th + .2 ? [lerp(up[0], dn[0], kd), lerp(up[1], dn[1], kd)] : dn;
    detail(x, auL, v, { table: { kind: 'wood', y: ty0, d: 70, x0: 520, x1: 1400 },
      cast: [sitD('auctioneer', hx, hy, fs, { keys: [[0, 'smile'], [th, 'delight']], look: [.3, .2], seed: 3.8, L: { k: 1, to: [hx - 180, ty0 + 36] }, R: { k: 1, to: hp }, heldR: gavel(), armR: t > th - .07 })],
      onTable: c => { c.save(); c.fillStyle = '#5a341a'; c.beginPath(); c.ellipse(dn[0] + 60, ty0 + 44, 70, 16, 0, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.restore();
        if (t >= th && t < th + .3) { const k = 1 - (t - th) / .3; c.save(); c.strokeStyle = `rgba(255,240,200,${k.toFixed(3)})`; c.lineWidth = 6; c.lineCap = 'round'; for (let i = 0; i < 5; i++) { const a = -Math.PI * (.12 + .19 * i); c.beginPath(); c.moveTo(dn[0] + 60 + Math.cos(a) * 80, ty0 + 40 + Math.sin(a) * 30); c.lineTo(dn[0] + 60 + Math.cos(a) * 150, ty0 + 40 + Math.sin(a) * 70); c.stroke(); } c.restore(); } },
      over: c => label(c, [W * .26, H * .2], 'SOLD!', 96, u01(t, th + .02, .22), { edge: '#ff5a3a', col: '#ffe0c0' }) }); },
  // ---------------------------------------------------------------- L06 офис: CFTC, коробки, «still a billion»
  '12|And in 1989, regulators fined them': x => { const { t } = x, tf = tw(x, 'fined', 1, .75), fl = clamp((t - tf + .12) / .2);   // ДВА братья читают решение CFTC (sad): лист у груди Херберта, кисти на краях листа; на «fined» он переворачивает страницу — на второй штамп регулятора «FINED»
    const v = VD(x, { cx: 960, cy: 580, k: 1.5 }, 0, -10, .05), bp = [740, 945], hp = [1160, 945], hf = hoL.fsAt(945), SP = pt(hp, hf, -130, -400), sw = 250, sh2 = 300;
    scene(x, hoL, v, { cast: [st(hoL, 'bunker', bp, 'threeQuarter', 1, 'sad', { seed: 5.9, look: [.5, .3], keys: [[0, 'sad'], [tf + .1, 'worried']] }),
      st(hoL, 'herbert', hp, 'threeQuarter', -1, 'sad', { seed: 3.1, look: [-.3, .35], ...sheetHands(SP, hf, sw) })],
      over: (c, res) => { const Q = toS(v, SP), s = hf * v.k;
        sheetAt(c, Q, s, sw, sh2, (q, w, h) => { q.fillStyle = '#1c2a4a'; q.fillRect(0, 0, w, h * .16); txt(q, 'CFTC', w / 2, h * .085, h * .11, '#f4ecd8', { wt: 900 }); txt(q, 'DEC 1989', w / 2, h * .26, h * .1, INK, { f: MONO, wt: 900 });
          if (fl > .5) stampMark(q, [w / 2, h * .62], w * .84, 'FINED', 1, -.12, RED, { pad: true }); else { q.fillStyle = 'rgba(40,40,50,.35)'; for (let i = 0; i < 5; i++) q.fillRect(w * .1, h * (.4 + i * .1), w * .8, 3); } });
        if (fl > 0 && fl < 1) { c.save(); c.translate(Q[0], Q[1] - sh2 * s / 2); c.scale(1, Math.cos(Math.PI * fl)); c.fillStyle = fl < .5 ? '#f4f0e4' : '#e8e2d2'; c.fillRect(-sw * s / 2, 0, sw * s, sh2 * s); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(-sw * s / 2, 0, sw * s, sh2 * s);
          if (fl < .5) { c.fillStyle = '#1c2a4a'; c.fillRect(-sw * s / 2, 0, sw * s, sh2 * s * .16); } c.restore(); }
        armsOver(c, res[1], {}); A.track(c, 'cftc', Q, 'held'); } }); },
  '12|and banned them from trading': x => { const { t } = x, tb = tw(x, 'banned', 0, .18), sp = [1460, 705], sf = hoL.fsAt(705), SIGN = [1430, 448];   // ОБЩИЙ: братья с коробками (sad); на «banned» служащий за столом клеит на стекло окна табличку «BANNED FOR LIFE»
    const v = VF(x, { cx: 1040, cy: 590, k: 1.25 }, .3, .5), pr = A.press(t, { t0: tb, at: SIGN, from: pt(sp, sf, -40, -500), to: pt(sp, sf, -30, -440), fs: sf, tip: [0, 0], hold: .22, lift: 20, come: .3 });
    const signDraw = (c, Q, s) => { c.save(); c.translate(Q[0], Q[1]); const w = 300 * s, h = 120 * s; c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-w / 2 + 4, -h / 2 + 5, w, h); c.fillStyle = '#f2e8cc'; c.fillRect(-w / 2, -h / 2, w, h); c.strokeStyle = INK; c.lineWidth = Math.max(2, 3 * s); c.strokeRect(-w / 2, -h / 2, w, h);
      c.fillStyle = 'rgba(220,210,180,.8)'; c.fillRect(-w * .44, -h * .62, w * .2, h * .2); c.fillRect(w * .24, -h * .62, w * .2, h * .2); txt(c, 'BANNED', 0, -h * .14, h * .36, RED, { wt: 900, max: w * .9 }); txt(c, 'FOR LIFE', 0, h * .26, h * .26, RED, { wt: 900, max: w * .9 }); c.restore(); };
    const box = (P, fs) => ({ L: { k: 1, to: pt(P, fs, -80, -440) }, R: { k: 1, to: pt(P, fs, 80, -440) } });
    scene(x, hoL, v, { cast: [st(hoL, 'bunker', [700, 965], 'threeQuarter', 1, 'sad', { seed: 5.9, ...box([700, 965], hoL.fsAt(965)), look: [.5, -.2] }),
        st(hoL, 'herbert', [990, 955], 'threeQuarter', 1, 'sad', { seed: 3.1, ...box([990, 955], hoL.fsAt(955)), look: [.5, -.2], keys: [[0, 'sad'], [tb + .1, 'worried']] }),
        st(hoL, 'aide80', sp, 'back', 1, 'stone', { seed: 6.6, L: { k: pr.k, to: pr.to || pt(sp, sf, -40, -500) } })],
      items: [{ y: 690, draw: c => { if (pr.mark) { signDraw(c, toS(v, SIGN), v.k * sf * 1.25); A.track(c, 'sign', toS(v, SIGN), 'placed'); } } },
        { y: 1100, draw: (c, res) => { for (const i of [0, 1]) { const r = res[i]; if (!r || !r.hl) continue; const s = r.s, cx = (r.hl[0] + r.hr[0]) / 2, cy = r.hl[1]; c.save(); c.fillStyle = '#b88a52'; c.fillRect(cx - 130 * s, cy - 150 * s, 260 * s, 150 * s); c.strokeStyle = INK; c.lineWidth = 4 * s; c.strokeRect(cx - 130 * s, cy - 150 * s, 260 * s, 150 * s);
          c.fillStyle = '#9a6e3a'; c.fillRect(cx - 130 * s, cy - 150 * s, 260 * s, 26 * s); c.fillStyle = '#e8dcc0'; c.fillRect(cx - 60 * s, cy - 110 * s, 120 * s, 44 * s); c.restore(); armsOver(c, r, {}); A.track(c, 'box' + i, [cx, cy], 'held'); } } },
        { y: 1101, draw: (c, res) => { if (pr.mark) return; const r = res[2]; if (r && r.hl) { signDraw(c, [r.hl[0], r.hl[1] + 30], v.k * sf * 1.25); A.track(c, 'sign', r.hl, 'held'); } } }] }); },

  '12|Which, to be fair,': x => { const { t } = x, tf = tw(x, 'fair', 0, .36), u = ease(u01(t, tf - .2, .3)), back = ease(u01(t, tf + .55, .4)), k = u * (1 - back);   // КРУПНО Банкер за столом (деталь: стол кодом, кабинет размыт): на «fair» пожимает плечами (worried)
    const v = VF(x, { cx: 925, cy: 430, k: 1.6 }, .2, .4), fs = 1.05, hx = 960, hy = 360, ty0 = hy + 300 * fs;
    detail(x, hoL, v, { table: { kind: 'wood', y: ty0, d: 80 },
      cast: [sitD('bunker', hx, hy - 12 * k, fs, { keys: [[0, 'worried']], look: [.1 * k, -.15 * k], seed: 5.9,
        L: { k: 1, to: [lerp(hx - 130, hx - 330, k), lerp(ty0 + 36, hy + 230, k)] }, R: { k: 1, to: [lerp(hx + 130, hx + 330, k), lerp(ty0 + 36, hy + 230, k)] }, armL: k < .05, armR: k < .05 })],
      onTable: c => { phone70(c, [hx - 420, ty0 + 30], 1.3); c.save(); c.fillStyle = '#efe6d2'; c.beginPath(); c.moveTo(hx + 300, ty0 + 14); c.lineTo(hx + 520, ty0 + 14); c.lineTo(hx + 540, ty0 + 64); c.lineTo(hx + 290, ty0 + 64); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.restore(); } }); },
  '12|is still a billion.': x => { const { t } = x, tb = tw(x, 'still', 0, .08);   // BUT-акцент: Банкер smug разводит руками, Херберт annoyed; ярлык «STILL $1,000,000,000» на «still» (успевает до засвета титра)
    const v = VF(x, { cx: 960, cy: 600, k: 1.45 }, .3, .7), bp = [760, 945], hp = [1160, 945], bf = hoL.fsAt(945);
    scene(x, hoL, v, { cast: [st(hoL, 'bunker', bp, 'threeQuarter', 1, 'smug', { seed: 5.9, look: [.4, 0], L: { k: 1, to: pt(bp, bf, -190, -440) }, R: { k: 1, to: pt(bp, bf, 200, -450) } }),
      st(hoL, 'herbert', hp, 'threeQuarter', -1, 'annoyed', { seed: 3.1, look: [-.5, .05] })],
      over: c => label(c, [W * .5, H * .16], 'STILL $1,000,000,000', 76, u01(t, tb, .16), { edge: '#5dff9a' }) }); },
  '12|to corner, squeeze or manipulate': x => { const { t, d } = x;   // КРУПНО Херберт у микрофона (деталь, ближе и левее, чем #321) + цитата титром внизу (вместо чёрной карточки, ревью S8)
    witness(x, 'herbert', { fs: 1.15, hx: 780, hy: 300, v: { cx: 900, cy: 430, k: 1.6 }, keys: [[0, 'calm']], look: [.25, 0], plate: null, mic: [1080, 1], tableY: 760,
      over: c => quoteLower(c, '"At no time did I attempt to corner, squeeze or manipulate the silver market."', 'HERBERT HUNT, TESTIMONY, 1980', t, .05, Math.min(d - 1.3, 1.4), { size: 52 }) }); },
  '12|"People who know how much': x => { const { t, d } = x;   // СРЕДНИЙ Банкер — свидетель (деталь) + цитата титром внизу
    witness(x, 'bunker', { fs: .95, hx: 960, hy: 330, v: { cx: 960, cy: 440, k: 1.5 }, keys: [[0, 'smug']], plate: 'MR. HUNT',
      over: c => quoteLower(c, '"People who know how much they\'re worth aren\'t usually worth that much."', 'BUNKER HUNT, TESTIMONY, 1980', t, .05, Math.min(d - 1.3, 1.4), { size: 52 }) }); },
  '12|"A billion dollars': x => { const { t, d } = x;   // ОБРАТНАЯ ТОЧКА президиум (деталь): конгрессмены переглядываются + цитата Банкера титром (REPORTEDLY)
    panel(x, { glance: true, over: c => quoteLower(c, '"A billion dollars isn\'t what it used to be."', 'BUNKER HUNT · REPORTEDLY', t, .05, Math.min(d - 1.2, 1.0), { size: 56, h: 200 }) }); },
  '12|The bill about one hundred thirty-four': x => numberCard(x, { to: 134e6, from: 8e6, at: tw(x, 'million', 0, 1.78), pre: '$', sub: 'MINPECO VERDICT · 1988' }),   // ЦИФРА: счёт с разгоном, $134,000,000 встаёт на «million»
  '12|To be clear: this was a civil case.': x => { const { t } = x, tc = tw(x, 'civil', 1, .5), P = [1060, 710];   // СЕКРЕТАРЬ СУДА за столом (деталь): папка дела «CIVIL CASE»; на «civil» он сам бьёт штампом «CIVIL — NOT CRIMINAL»
    const v = VF(x, { cx: 1000, cy: 560, k: 1.55 }, .2, .4), fs = 1.0, hx = 1240, hy = 260, ty0 = 560, pr = A.press(t, { t0: tc, at: [P[0] + 20, P[1] + 30], fs: 1.4, tip: [0, 38], hold: .14, come: .4, lift: 120 });
    detail(x, coL, v, { table: { kind: 'wood', y: ty0, d: 380 },
      cast: [sitD('aide80', hx, hy, fs, { keys: [[0, 'calm']], look: [-.5, .6], seed: 6.6, view: 'threeQuarter', facing: -1, R: { k: 1, to: [hx + 140, ty0 + 40] }, L: { k: pr.k, to: pr.to || [hx - 150, ty0 + 40] }, heldL: stampTool({ pad: 90, a: -.06 }) })],
      onTable: c => { c.save(); c.translate(P[0], P[1]); c.scale(1, .62); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-296, -236, 600, 480); c.fillStyle = '#d8b878'; c.fillRect(-300, -240, 600, 480); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(-300, -240, 600, 480);
        c.fillStyle = '#f4efe2'; c.fillRect(-220, -200, 440, 130); c.strokeRect(-220, -200, 440, 130); txt(c, 'CIVIL CASE', 0, -158, 54, INK, { f: SERIF, wt: 900 }); txt(c, 'MINPECO S.A. v. HUNT · 1988', 0, -102, 28, INK, { f: MONO, wt: 800 });
        if (pr.mark) stampMark(c, [-20, 80], 460, 'CIVIL — NOT CRIMINAL', 1, -.06, RED, { pad: true }); c.restore(); A.track(c, 'casefile', P, 'lying'); } }); },
  '12|for almost forty-seven million dollars.': x => numberCard(x, { to: 46.9e6, from: 2e6, at: tw(x, 'million', 0, 1.12), pre: '$', sub: 'KEENELAND · 1988' }),   // ЦИФРА: счёт к $46,900,000 на «million»
  '12|Then the ancient coins.': x => coinsPour(x),   // ВСТАВКА: рука сыплет древние монеты из бархатного мешочка на зелёное сукно аукциона; карточка «SOTHEBY'S · 1990»
  '12|From more than five billion dollars': x => { const { ctx: c, t, d } = x, tb = tw(x, 'billion', 1, .7), u = ease(u01(t, tb - .05, .5));   // СТОЛБИК (нарисованный): «$5 BILLION+» с первого кадра, на «billion» оседает; подписи на столбике
    barsCard(c, t, d, [{ v: lerp(.82, .18, u), lab: '1980', top: '$5 BILLION+', col: u > .3 ? '#c8a050' : '#e8c060' }], { title: 'HUNT FAMILY FORTUNE' }); },
  '12|to about a billion, or less.': x => numberCard(x, { to: 1e9, from: 5e9, down: true, at: tw(x, 'billion', 0, 1.42), fmt: (n, done) => done ? '$1 BILLION' : '$' + (n / 1e9).toFixed(1) + ' BILLION', sub: 'OR LESS · TIME, 1988' }),   // ЦИФРА: счёт вниз от $5B, «$1 BILLION» на «billion»
};
export const OVER = {};
export const SKIP_PROPS = Object.fromEntries(Object.keys(SHOTS).map(k => [k, NOPROP]));
