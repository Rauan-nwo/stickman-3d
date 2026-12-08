// film/shots/ch08.js — постановка гл. 8 «Changing the Rules» L005 (исполнитель гл. 5–9). Ключ плана — 'глава|начало текста' (film/keys.js).
// Рисовальщик: x => {...}, x = { ctx, s, t, d, T, cam, camAt, solo, API }. Время — по словам (tw / EV, x.s.snap), без секунд руками.
// Подача: нарастание — рывок почти в каждом плане; ринг-метафора (#246–#253) — shot/reverse-shot, Банкер всегда слева, рефери в центре/справа.
// Локации: L16 зал правления, L15 зал COMEX, L17 ринг, L18 Bache, L07 хранилище. Шаблоны (T-*) — ядро.
// Крупные планы на ринге и вставки (лист правил, Fortune, перчатка, основание стеллажа): плейт не крупнее 1.48× (D2) и размыт как глубина резкости,
//   герой/предмет — ближе к камере (ступни за нижней кромкой кадра весь план), предметы и руки — код.
import { clamp, lerp, E, W, H, A, hero, txt, INK, RED, FONT, MONO, SERIF, W_, hash01, glowSpot, contact, NOPROP, person,
  loc, vf, c25, shot, st, sit, headP, chestP, waistP, sHead, sChest, nod, sine, u01, ez, pop, tw, tplRect, crt, chartScreen, amberText,
  ingotStack, iouStack, crack, barBoard, signProp, stampTool, STAMP_TIP, stampMark, stampStrike, shoutLines, CREAM, AMBER , wallCalendar, tplCanvas, hangSign } from './lib59.js';
import { calculator } from '../props_L5.js';
const BA8 = loc('L18-bache'), BD8 = loc('L16-comex-board');

const BD = loc('L16-comex-board'), FL = loc('L15-comex-floor'), RG = loc('L17-ring'), BA = loc('L18-bache'), VA = loc('L07-vault');

// ---------- помощники главы ----------
// календарь на стойке жалюзи зала правления (шаблон T-year плана): P — гвоздь (плейт), w — ширина листа (плейт)
function wallCal(x, g, P, w) { const S = g.S(P), ww = w * g.k(P), te = x.s.ev && x.s.ev[0] ? x.s.ev[0].t : 0;   // свой календарь lib59 (без тёмной карточки шаблона)
  wallCalendar(x.ctx, S, ww, x.s.titles || '', x.t - te); }
// монитор котировок над залом COMEX (висит на штангах); draw — содержимое экрана
const hallCrt = (x, g, P, w, draw) => crt(x.ctx, g.S(P), w * g.k(P), draw || chartScreen(x), { mount: 'ceil' });
// терминал на столе Bache (край стола у нижней кромки)
function deskCrt(x, g, P, w) { const c = x.ctx, S = g.S(P), k = g.k(P), ww = w * k, top = S[1] + ww * .5625 / 2 + ww * .07 + ww * .1;
  c.save(); c.fillStyle = '#2a2a30'; c.strokeStyle = INK; c.lineWidth = 4; c.fillRect(S[0] - ww * .12, S[1] + ww * .33, ww * .24, ww * .1); c.strokeRect(S[0] - ww * .12, S[1] + ww * .33, ww * .24, ww * .1);
  const gr = c.createLinearGradient(0, top, 0, H); gr.addColorStop(0, '#9a948a'); gr.addColorStop(1, '#5a564e'); c.fillStyle = gr; c.fillRect(-80, top, W + 160, H - top + 80); c.fillStyle = '#c8c2b4'; c.fillRect(-80, top, W + 160, 10); c.fillStyle = INK; c.fillRect(-80, top + 10, W + 160, 4); c.restore();
  crt(c, S, ww, chartScreen(x), { case: '#c8c0ae', case2: '#8a8272' }); }
// боксёрская перчатка поверх кисти героя (экран): P — кисть, s — пикс. на ед. фигуры, col — цвет, a — куда смотрит кулак
function glove(c, P, s, col = '#c8202a', a = 0, big = 1) { const r = 30 * s * big; c.save(); c.translate(P[0], P[1]); c.rotate(a); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(2, 4.5 * s * big);
  c.fillStyle = '#f2ece0'; c.beginPath(); c.roundRect(-r * 1.25, -r * .5, r * .55, r, r * .2); c.fill(); c.stroke();                                 // манжета
  const g = c.createRadialGradient(-r * .1, -r * .35, r * .1, 0, 0, r * 1.2); g.addColorStop(0, col === '#c8202a' ? '#ff6a5a' : '#6a9aff'); g.addColorStop(1, col);
  c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, r, r * .86, 0, 0, 7); c.fill(); c.stroke();
  c.beginPath(); c.ellipse(-r * .15, r * .55, r * .42, r * .26, -.3, 0, 7); c.fill(); c.stroke();                                                      // большой палец
  c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = Math.max(1.5, 3 * s * big); c.beginPath(); c.arc(-r * .1, -r * .1, r * .6, -2.4, -1.2); c.stroke(); c.restore(); }
const gloves = (c, R, col, big = 1) => { if (!R || !R.hl || !R.hr) return; glove(c, R.hl, R.s, col, Math.PI + .3, big); glove(c, R.hr, R.s, col, -.3, big); };
// свисток во рту рефери (экран): head — центр головы, s, f — куда смотрит
function whistleAt(c, head, s, f, k) { if (k <= 0) return; const P = [head[0] + f * 62 * s, head[1] + 42 * s]; c.save(); c.translate(P[0], P[1]); c.scale(f, 1); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(2, 3 * s);
  c.fillStyle = '#c8ccd4'; c.beginPath(); c.roundRect(-6 * s, -9 * s, 40 * s, 18 * s, 6 * s); c.fill(); c.stroke(); c.beginPath(); c.arc(34 * s, 4 * s, 14 * s, 0, 7); c.fill(); c.stroke(); c.restore(); }
// звук свистка — дуги от свистка
function whistleLines(c, head, s, f, u) { if (u <= 0 || u > .7) return; c.save(); c.strokeStyle = `rgba(255,240,200,${.9 * (1 - u / .7)})`; c.lineWidth = Math.max(3, 5 * s); c.lineCap = 'round';
  for (let k = 0; k < 3; k++) { const r = (90 + k * 34 + u * 60) * s; c.beginPath(); c.arc(head[0] + f * 90 * s, head[1] + 46 * s, r, f > 0 ? -.5 : Math.PI - .5, f > 0 ? .5 : Math.PI + .5); c.stroke(); } c.restore(); }
// стол крупно (передний план вставки): дерево зала правления от линии y0 до низа кадра, в перспективе
function tableNear(c, y0) { c.save(); const g = c.createLinearGradient(0, y0, 0, H); g.addColorStop(0, '#4a2814'); g.addColorStop(.35, '#7a4624'); g.addColorStop(1, '#5a3218'); c.fillStyle = g;
  c.beginPath(); c.moveTo(-60, y0); c.lineTo(W + 60, y0); c.lineTo(W + 60, H + 60); c.lineTo(-60, H + 60); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(30,14,6,.35)'; c.lineWidth = 3; for (let i = 0; i < 9; i++) { const yy = y0 + (H - y0) * (i / 9) ** 1.6; c.beginPath(); c.moveTo(-60, yy + 6 * Math.sin(i)); c.bezierCurveTo(600, yy - 8, 1300, yy + 10, W + 60, yy - 4); c.stroke(); }
  const gl = c.createRadialGradient(W * .5, y0 + 60, 0, W * .5, y0 + 60, 900); gl.addColorStop(0, 'rgba(255,200,120,.28)'); gl.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = gl; c.fillRect(0, y0, W, H - y0);
  c.fillStyle = INK; c.fillRect(-60, y0 - 3, W + 120, 6); c.restore(); }
const lit = (s) => s;   // (для читаемости: рука-вставка lit:'auto' — светлый рукав на тёмном костюме)

// крупный герой на ринге (камера у канатов): ступни за нижней кромкой весь план; view — кадр плейта, fs — масштаб
const guard = (who, P, fs, f = 1) => (who === 'bunker' || who === 'trader80' ? { L: { k: 1, to: [P[0] + f * 40 * fs, P[1] - 600 * fs] }, R: { k: 1, to: [P[0] + f * 130 * fs, P[1] - 620 * fs] } } : {});   // перчатки в стойке у подбородка, не на животе
const ringCU = (who, P, fs, o = {}) => ({ C: hero(who), at: P, fs, view: 'threeQuarter', facing: 1, keys: [[0, 'calm']], sp: { bunker: 'BUNKER', referee: 'REFEREE' }[who] ?? '', shadow: false, ...guard(who, P, fs, o.facing ?? 1), ...o });
// стоящий на канвасе ринга в своей точке P (масштаб — по точкам ринга spotFs .28 на y 650)
const ringSt = (who, P, o = {}) => { const fs = .28 * (P[1] - 600) / 50; return st(RG, who, P, { fs, ...guard(who, P, fs, o.facing ?? 1), ...o }); };
// прожектор над рингом (лампа плейта): свет конусом на канвас, k — сила
function ringSpot(c, g, k) { if (k <= 0) return; const L0 = g.S([960, 88]), F0 = g.S([960, 640]), kk = g.k([960, 640]); c.save(); c.globalCompositeOperation = 'screen';
  const gr = c.createLinearGradient(L0[0], L0[1], F0[0], F0[1]); gr.addColorStop(0, `rgba(255,230,170,${.35 * k})`); gr.addColorStop(1, `rgba(255,220,150,${.06 * k})`); c.fillStyle = gr;
  c.beginPath(); c.moveTo(L0[0] - 70 * kk, L0[1]); c.lineTo(L0[0] + 70 * kk, L0[1]); c.lineTo(F0[0] + 520 * kk, F0[1] + 30 * kk); c.lineTo(F0[0] - 520 * kk, F0[1] + 30 * kk); c.closePath(); c.fill(); c.restore();
  glowSpot(c, L0[0], L0[1], 260 * kk, '255,236,190', .6 * k); }

// сплит из двух настоящих сцен (ревью ведущего S5: не бежевые панели): каждая половина — свой плейт и герой с табличкой; табличка поднимается на своём слове
function split2(x, panes) { const { ctx, t } = x;
  panes.forEach((p, i) => { const tw0 = p.t, k = ez(t, tw0 - .2, .25), o = st(p.M, p.who, p.at, { face: p.face, facing: i ? -1 : 1, view: 'threeQuarter', sp: '', i: p.i, keys: [[0, p.face], [tw0, p.face2 || p.face]] }), fs = o.fs;
    o.R = { k: 1, to: [o.at[0] + (i ? -1 : 1) * lerp(80, 150, k) * fs, o.at[1] - lerp(430, 720, k) * fs] }; o.heldR = signProp(p.text, 300, { size: p.size || 56, bg: k > .9 ? '#f6eed6' : '#e8dcc0', band: p.band });
    o.look = [(i ? -1 : 1) * .2, -.25 * k];
    ctx.save(); ctx.beginPath(); ctx.rect(i * W / 2, 0, W / 2, H); ctx.clip(); ctx.translate((i ? 1 : -1) * W / 4, 0);
    shot({ ...x, s: { ...x.s, n: x.s.n * 10 + i } }, p.M, vf(x, p.M, p.view, { pan: [0, 0] }), { cast: [o], keepIn: false }); ctx.restore(); });
  ctx.fillStyle = INK; ctx.fillRect(W / 2 - 5, -20, 10, H + 40); }
const evT = (x, p, fb) => { const e = (x.s.ev || []).find(e => e.p === p); return e ? e.t : fb; };
export const SHOTS = {
  '8|You can sell.': x => split2(x, [   // СПЛИТ: трейдер Bache с табличкой SELL ✓ | брокер с табличкой BUY (ещё без креста — крест на «buy» в следующем плане)
    { M: BA8, who: 'trader80', at: 'aisle', view: [960, 560, 1.4], text: 'SELL ✓', face: 'calm', face2: 'smile', t: evT(x, 0, .26), size: 80 },
    { M: BD8, who: 'banker', at: [1100, 900], view: [1100, 560, 1.3], text: 'BUY', face: 'worried', t: .05, size: 80 }]),
  '8|Was that saving the market': x => split2(x, [   // СПЛИТ: директор в правлении «SAVING THE MARKET?» на «market» | трейдер Bache «SAVING THE PLAYERS?» на «players»
    { M: BD8, who: 'congress80', i: 1, at: [900, 900], view: [900, 560, 1.3], text: 'SAVING THE MARKET?', face: 'stone', t: evT(x, 0, 1), size: 40 },
    { M: BA8, who: 'trader80', at: 'aisle', view: [960, 560, 1.4], text: 'SAVING THE PLAYERS?', face: 'worried', face2: 'smug', t: evT(x, 1, 2.38), size: 40 }]),
  "8|on the other side of the Hunts' bets.": x => split2(x, [   // СПЛИТ: директор биржи (табличка EXCHANGE DIRECTORS) на «side» | банкир с папкой SHORT SILVER на «bets»
    { M: BD8, who: 'congress80', i: 2, at: [800, 900], view: [800, 560, 1.3], text: 'EXCHANGE DIRECTORS', face: 'stone', t: evT(x, 0, .56), size: 40 },
    { M: BA8, who: 'banker', at: 'aisle', view: [960, 560, 1.4], text: 'SHORT SILVER', face: 'smug', t: evT(x, 1, 1.32), size: 56, band: '#c22a24' }]),
  '8|And in March, Washington tightened credit': x => { const { t, T } = x, tt = tw(x, 'tightened', 1.08);   // ВСТАВКА указ ФРС лежит на столе Bache (плейт размыт); трейдер через плечо ставит штамп CREDIT CONTROLS на «tightened»
    const v = vf(x, BA8, [960, 420, 1.4]);
    shot(x, BA8, v, { blur: 6, over: c => { const y0 = 520, g = c.createLinearGradient(0, y0, 0, H); g.addColorStop(0, '#8a8478'); g.addColorStop(1, '#4a463e'); c.fillStyle = g; c.fillRect(-60, y0, W + 120, H); c.fillStyle = INK; c.fillRect(-60, y0, W + 120, 6);
      const [cv] = tplCanvas(x, 'T-doc', 'd'), pw = 560, ph = 728; c.save(); c.translate(900, 300); c.rotate(-.04); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-pw / 2 + 14, -ph * .2 + 16, pw, ph * .9);
      c.drawImage(cv, 636, 140, 648, 842, -pw / 2, -ph * .2, pw, ph); c.restore();
      const SP = [1040, 760], pr = A.press(t, { t0: tt, at: SP, fs: 2.2, tip: [0, STAMP_TIP], come: .36, lift: 70, from: [1600, 1000], to: [1600, 1000] });
      A.overShoulder(c, t, T, { C: hero('trader80'), side: 'R', fs: 2.2, hand: pr.to || [1700, 1150], held: stampTool({ pad: 200, a: -.06 }), grip: 'fist', dark: .45 }); } }); },
  '8|January seventh, 1980:': x => { const { t } = x, tj = tw(x, 'January', 0);   // ОБЩИЙ зал правления: на «January» на гвоздь стойки жалюзи падает листок JAN 7, 1980 (шаблон T-year); Бриммер и трейдер поднимают глаза
    const v = vf(x, BD, [1250, 520, 1.42]), up = ez(t, tj + .15, .35);
    const Br = sit(BD, 'brimmer', 'head', { face: 'stone', look: [lerp(0, -.6, up), lerp(.1, -.35, up)] });
    const Tr = sit(BD, 'trader80', 'b4', { face: 'worried', look: [lerp(0, .2, up), lerp(.1, -.6, up)], keys: [[0, 'worried'], [tj + .4, 'scared']] });
    const Bk = sit(BD, 'banker', 'b3', { face: 'stone', look: [.3, -.3 * up] });
    shot(x, BD, v, { cast: [Bk, Tr, Br], back: (c, g) => wallCal(x, g, [1267, 236], 150) }); },
  '8|no one may hold more than ten million ounces': x => { const { ctx, t } = x, tt = tw(x, 'ten', 1.1), tm = tw(x, 'ounces', 1.6);   // ВСТАВКА лист правил на столе: на «ten» маркер в руке Бриммера подсвечивает NO MORE THAN 10,000,000 OZ
    const v = vf(x, BD, [980, 400, 1.48]);
    shot(x, BD, v, { blur: 6, over: (c, r, g) => { const y0 = 470; tableNear(c, y0);
      const Q = [[640, 540], [1300, 540], [1500, 1010], [430, 1010]], DW = 600, DH = 760, map = A.homography(Q), dp = (u, q) => map(u / DW, q / DH);
      const hl1 = clamp((t - (tt - .12)) / .32), hl2 = clamp((t - (tt + .34)) / .3), mv = clamp((t - (tt + .2)) / .14);
      A.quad(c, null, Q, DW, DH, (q, w, h) => { q.fillStyle = '#f4efe2'; q.fillRect(0, 0, w, h); q.strokeStyle = INK; q.lineWidth = 4; q.strokeRect(2, 2, w - 4, h - 4);
        txt(q, 'COMEX', w / 2, 70, 70, INK, { f: SERIF }); txt(q, 'POSITION LIMIT', w / 2, 140, 46, INK); q.fillStyle = INK; q.fillRect(40, 180, w - 80, 4); txt(q, 'RULE · JAN 7, 1980', w / 2, 215, 28, '#4a4450', { wt: 700 });
        q.save(); q.globalCompositeOperation = 'multiply'; q.fillStyle = 'rgba(255,226,40,.9)'; if (hl1 > 0) q.fillRect(36, 270, (w - 72) * hl1, 64); if (hl2 > 0) q.fillRect(36, 352, (w - 72) * hl2, 64); q.restore();
        txt(q, 'NO MORE THAN', w / 2, 304, 52, INK, { max: w - 90 }); txt(q, '10,000,000 OZ', w / 2, 386, 60, INK, { max: w - 90 });
        q.fillStyle = 'rgba(40,40,50,.32)'; for (let i = 0; i < 7; i++) q.fillRect(60, 470 + i * 38, (w - 120) * (i % 3 === 2 ? .55 : 1), 8); }, { n: 10 });
      // рука Бриммера с маркером: кончик ведёт подсветку (строка 1, затем строка 2), до и после — в покое у края листа
      const tipD = hl2 > 0 ? [36 + 528 * hl2, 384] : mv > 0 ? [lerp(564, 36, E.inOutCubic(mv)), lerp(302, 384, E.inOutCubic(mv))] : [36 + 528 * hl1, 302], lift = mv > 0 && hl2 <= 0 ? -40 * Math.sin(Math.PI * mv) : 0;
      const tip = dp(tipD[0], tipD[1] + lift), K = 2.3, ang = -2.25, ln = 64 * K, hp = [tip[0] - Math.cos(ang) * ln, tip[1] - Math.sin(ang) * ln];
      const come = ez(t, Math.max(0, tt - .55), .4), away = ez(t, tm + .15, .35), HP = [lerp(1900, hp[0], come * (1 - away)) + away * 0, lerp(1250, hp[1], come * (1 - away))];
      if (come > 0 && away < 1) armIn8(c, { C: hero('brimmer'), sh: [HP[0] + 330, HP[1] + 380], hand: HP, k: K, held: A.held(A.PROP.marker('#e8c820'), { abs: ang, id: 'marker' }), grip: 'fist', side: -1 });
      A.track(c, 'marker', tip, come > 0 && away < 1 ? 'held' : 'gone'); } }); },
  '8|The Hunts held many times that.': x => { const { t } = x, tm = tw(x, 'many', .52);   // ВСТАВКА монитор котировок зала: столбики LIMIT / HUNTS — на «many» столбик HUNTS перерастает черту лимита в разы
    const v = vf(x, FL, [1020, 440, 1.45]), gr = ez(t, tm - .08, .55);
    shot(x, FL, v, { blur: 6, over: (c, r, g) => hallCrt(x, g, [1020, 410], 620, (q, x0, y0, w, h) => { q.fillStyle = '#0a1210'; q.fillRect(x0, y0, w, h);
      txt(q, 'SILVER CONTRACTS · JAN 1980', x0 + w / 2, y0 + h * .1, h * .085, CREAM, { max: w * .9 });
      const base = y0 + h * .82, top = y0 + h * .2, Y = vv => base - (base - top) * vv, bw = w * .2;
      const bar = (bx, vv, col, lab) => { q.fillStyle = col; q.fillRect(bx, Y(vv), bw, base - Y(vv)); q.strokeStyle = INK; q.lineWidth = 3; q.strokeRect(bx, Y(vv), bw, base - Y(vv)); txt(q, lab, bx + bw / 2, base + h * .09, h * .085, CREAM, { max: bw * 1.4 }); };
      q.strokeStyle = 'rgba(240,230,210,.6)'; q.lineWidth = 3; q.beginPath(); q.moveTo(x0 + w * .08, base); q.lineTo(x0 + w * .92, base); q.stroke();
      bar(x0 + w * .22, .14, '#7a8a9a', 'LIMIT'); bar(x0 + w * .58, lerp(.14, .96, gr), '#e0a030', 'HUNTS');
      q.setLineDash([w * .02, w * .015]); q.strokeStyle = '#ff6a4a'; q.lineWidth = 4; q.beginPath(); q.moveTo(x0 + w * .1, Y(.14)); q.lineTo(x0 + w * .9, Y(.14)); q.stroke(); q.setLineDash([]);
      txt(q, '10M OZ', x0 + w * .09, Y(.14) - h * .06, h * .065, '#ff8a6a', { al: 'left' });
      if (gr > .6) txt(q, '× MANY', x0 + w * .58 + bw / 2, Y(lerp(.14, .96, gr)) - h * .06, h * .08, '#ffd070', { wt: 900 }); }) }); },
  '8|the big one.': x => { const { t } = x, tb = tw(x, 'big', .06);   // ОБЩИЙ совет (2,5D кран вниз): на «big» Бриммер встаёт во главе стола (stone) — плавно за ~0.45 с; члены оборачиваются к нему
    const c3 = c25(x, BD, 'craneDown', { pre: .25 }), up = ez(t, Math.max(0, tb - .12), .45);
    const Br = sit(BD, 'brimmer', 'head', { face: 'stone', look: [-.2, -.1 * up] }); Br.pose = { legs: [], dy: -175 * up };
    if (up > .05) { Br.L = { k: 1, to: [lerp(Br.L.to[0], Br.at[0] - 80 * Br.fs, up), lerp(Br.L.to[1], Br.at[1] - 230 * Br.fs, up)] }; Br.R = { k: 1, to: [lerp(Br.R.to[0], Br.at[0] + 70 * Br.fs, up), lerp(Br.R.to[1], Br.at[1] - 220 * Br.fs, up)] }; }
    const turn = ez(t, tb + .08, .3);
    const cast = [sit(BD, 'congress80', 'b2', { i: 0, face: 'stone', look: [.6 * turn, -.25 * turn] }), sit(BD, 'banker', 'b3', { face: 'stone', look: [.6 * turn, -.3 * turn] }),
      sit(BD, 'trader80', 'b4', { face: 'worried', look: [.6 * turn, -.3 * turn], keys: [[0, 'worried'], [tb + .12, 'shock']] }), Br];
    shot(x, BD, c3, { cast }); },
  "8|You can't buy.": x => { const { t } = x, tb = tw(x, 'buy', .58);   // КРУПНО брокер держит бланк BUY; клерк рядом сверху опускает печать: на «buy» оттиск BUY ✗ на бланке (брокер — shock)
    const v = vf(x, FL, [1000, 680, 1.45]);
    const Bk = st(FL, 'broker80', [860, 1000], { face: 'worried', facing: 1, keys: [[0, 'worried'], [tb + .04, 'shock']], look: [.35, .3] }), bf = Bk.fs, SL = [Bk.at[0] + 190 * bf, Bk.at[1] - 640 * bf];
    const dip = t > tb && t < tb + .2 ? Math.sin(Math.PI * (t - tb) / .2) * 10 * bf : 0, SW = 190, SH = 240;
    Bk.R = { k: 1, to: [SL[0], SL[1] + dip] }; Bk.L = { k: 1, to: [Bk.at[0] - 60 * bf, Bk.at[1] - 400 * bf] };
    const sheetDraw = (q, w, h) => { q.fillStyle = '#e8f0ff'; q.fillRect(0, 0, w, h); q.strokeStyle = INK; q.lineWidth = 2.5; q.strokeRect(0, 0, w, h); txt(q, 'BUY', w / 2, h * .16, h * .17, '#1a4a9a');
      txt(q, '5,000 OZ · SILVER', w / 2, h * .32, h * .075, INK, { max: w * .9, wt: 800 }); q.fillStyle = 'rgba(40,40,50,.35)'; for (let i = 0; i < 2; i++) q.fillRect(w * .12, h * (.42 + i * .07), w * .76, 2);
      if (t >= tb) stampMark(q, [w / 2, h * .72], w * .9, 'BUY ✗', 1, -.1, RED, { pad: true }); };
    Bk.heldR = A.held(A.PROP.sheet(sheetDraw, SW, SH), { abs: -Math.PI / 2, id: 'slip' });
    const Ck = st(FL, 'clerk80', [1090, 1012], { face: 'stone', facing: -1, look: [-.4, .25] }), cf = Ck.fs;
    const ST = [SL[0], SL[1] + dip + (SH * .72 - 6) * bf];   // точка оттиска на бланке (плейт): там же, где оттиск в рисунке бланка
    const pr = A.press(t, { t0: tb, at: ST, fs: cf, tip: [0, STAMP_TIP], come: .4, lift: 40, from: [Ck.at[0] - 30 * cf, Ck.at[1] - 460 * cf], to: [Ck.at[0] - 30 * cf, Ck.at[1] - 460 * cf] });
    Ck.L = { k: pr.k, to: pr.to }; Ck.heldL = stampTool({ pad: 150 });
    shot(x, FL, v, { cast: [Bk, Ck] }); },
  '8|Imagine a boxing match.': x => { const { t } = x, tb = tw(x, 'boxing', .46);   // ОБЩИЙ ринг: на «boxing» прожектор вспыхивает над рингом, боксёры встают в стойку (перчатки к лицу)
    const v = vf(x, RG, [960, 570, 1.48]), k = ez(t, tb - .1, .3), on = .35 + .65 * ez(t, tb - .03, .12);
    const pose = (o, f) => { const fs = o.fs, sh = [o.at[0] + f * 20 * fs, o.at[1] - 640 * fs]; o.L = { k: 1, to: [lerp(o.at[0] - f * 60 * fs, sh[0] + f * 55 * fs, k), lerp(o.at[1] - 420 * fs, sh[1] + 50 * fs, k)] };
      o.R = { k: 1, to: [lerp(o.at[0] + f * 90 * fs, sh[0] + f * 125 * fs, k), lerp(o.at[1] - 420 * fs, sh[1] + 10 * fs, k)] }; return o; };
    const Bn = pose(st(RG, 'bunker', 'refL', { face: 'smug', facing: 1 }), 1), Tr = pose(st(RG, 'trader80', 'refR', { face: 'worried', facing: -1, sp: '' }), -1);
    shot(x, RG, v, { cast: [Bn, Tr], back: (c, g) => ringSpot(c, g, on), over: (c, r) => { gloves(c, r[0], '#c8202a', 1.6); gloves(c, r[1], '#2a4ac8', 1.6); } }); },
  '8|One guy is winning.': x => { const { t } = x, tw8 = tw(x, 'winning', .86);   // СРЕДНИЙ (камера у канатов) Банкер теснит соперника: шаг вперёд и удар на «winning», соперник пятится к канатам (Банкер smug → delight)
    const v = vf(x, RG, [960, 560, 1.4]), fB = .62, fT = .6;
    const wB = A.walk(t, { C: hero('bunker'), path: [[600, 1000], [860, 1000]], t0: .1, t1: tw8 + .05, fs: fB, view: 'threeQuarter', facing: 1 });
    const wT = A.walk(t, { C: hero('trader80'), path: [[1150, 990], [1330, 990]], t0: .25, t1: tw8 + .3, fs: fT, view: 'threeQuarter', facing: -1, backward: true });
    const jab = u01(t, tw8 - .12, .12) * (1 - u01(t, tw8 + .18, .2));
    const Bn = ringCU('bunker', wB.at, fB, { facing: 1, keys: [[0, 'smug'], [tw8, 'delight']], pose: wB.pose, look: [.3, 0] });
    Bn.L = { k: 1, to: [wB.at[0] + 75 * fB, wB.at[1] - 590 * fB] }; Bn.R = { k: 1, to: [wB.at[0] + lerp(140, 225, jab) * fB, wB.at[1] - lerp(560, 610, jab) * fB] };
    const Tr = ringCU('trader80', wT.at, fT, { facing: -1, pose: { ...wT.pose, lean: .06 * jab }, keys: [[0, 'worried'], [tw8 + .05, 'scared']], look: [-.3, 0] });
    Tr.L = { k: 1, to: [wT.at[0] - 75 * fT, wT.at[1] - 630 * fT] }; Tr.R = { k: 1, to: [wT.at[0] - 115 * fT, wT.at[1] - 650 * fT] };
    shot(x, RG, v, { blur: 3, cast: [Tr, Bn], back: (c, g) => ringSpot(c, g, 1), over: (c, r) => { gloves(c, r[1], '#c8202a'); gloves(c, r[0], '#2a4ac8'); } }); },
  '8|And the referee says:': x => { const { t } = x, tr = tw(x, 'referee', .16);   // СРЕДНИЙ (камера у канатов) рефери входит между боксёрами на «referee» и разводит их руками; боксёры замирают (Банкер surprised)
    const v = vf(x, RG, [960, 560, 1.4]), fB = .62, fT = .6, fR = .56;
    const wR = A.walk(t, { C: hero('referee'), path: [[985, 800], [985, 950]], t0: 0, t1: Math.max(.4, tr + .22), fs: yy => fR * (yy - 640) / 310, view: 'front', facing: 1 });
    const sp = ez(t, tr + .17, .25), R0 = ringCU('referee', wR.at, wR.fs, { view: 'front', facing: 1, pose: wR.pose, swing: wR.swing, keys: [[0, 'smug']], sp: '' });
    if (sp > 0) { const f2 = wR.fs; R0.L = { k: sp, to: [wR.at[0] - 200 * f2, wR.at[1] - 560 * f2] }; R0.R = { k: sp, to: [wR.at[0] + 200 * f2, wR.at[1] - 560 * f2] }; R0.swing = null; }
    const Bn = ringCU('bunker', [700, 1000], fB, { facing: 1, keys: [[0, 'delight'], [tr + .05, 'surprised']], look: [.3, 0] }); Bn.L = { k: 1, to: [Bn.at[0] + 75 * fB, Bn.at[1] - 590 * fB] }; Bn.R = { k: 1, to: [Bn.at[0] + 160 * fB, Bn.at[1] - 570 * fB] };
    const Tr = ringCU('trader80', [1300, 990], fT, { facing: -1, keys: [[0, 'scared'], [tr + .1, 'smile']], look: [-.3, 0] }); Tr.L = { k: 1, to: [Tr.at[0] - 75 * fT, Tr.at[1] - 630 * fT] }; Tr.R = { k: 1, to: [Tr.at[0] - 115 * fT, Tr.at[1] - 650 * fT] };
    shot(x, RG, v, { blur: 3, cast: [R0, Tr, Bn], back: (c, g) => ringSpot(c, g, 1), over: (c, r) => { gloves(c, r[2], '#c8202a'); gloves(c, r[1], '#2a4ac8'); } }); },
  '8|"New rule.': x => { const { t } = x, tr = tw(x, 'rule', .28);   // КРУПНО рефери (камера у канатов): на «rule» поднимает табличку NEW RULE над головой (smug); соперник в глубине
    const v = vf(x, RG, [980, 450, 1.4]), Rf = ringCU('referee', [880, 940], .72, { facing: 1, face: 'smug', look: [.2, -.1] }), fs = Rf.fs, k = ez(t, Math.max(0, tr - .22), .3);
    Rf.R = { k: 1, to: [Rf.at[0] + lerp(170, 90, k) * fs, Rf.at[1] - lerp(420, 770, k) * fs] }; Rf.heldR = signProp('NEW RULE', 300, { size: 62 });
    Rf.L = { k: 1, to: [Rf.at[0] - 120 * fs, Rf.at[1] - 400 * fs] };
    const Tr = ringSt('trader80', [1240, 655], { facing: -1, face: 'smug', sp: '' }); Tr.L = { k: 1, to: [Tr.at[0] - 75 * Tr.fs, Tr.at[1] - 630 * Tr.fs] }; Tr.R = { k: 1, to: [Tr.at[0] - 115 * Tr.fs, Tr.at[1] - 650 * Tr.fs] };
    shot(x, RG, v, { blur: 3, cast: [Tr, Rf], back: (c, g) => ringSpot(c, g, 1), over: (c, r) => gloves(c, r[0], '#2a4ac8', 1.4) }); },
  '8|No more punching.': x => { const { ctx, t } = x, tp = tw(x, 'punching', .48);   // ВСТАВКА перчатка Банкера крупно (рука через плечо слева); рука рефери ставит штамп NO PUNCHING на перчатку на «punching»
    const v = vf(x, RG, [900, 430, 1.42]);
    shot(x, RG, v, { blur: 6, back: (c, g) => ringSpot(c, g, 1), over: (c, r, g) => { const K = 3.2, sway = Math.sin(t * 3) * 6, push = t > tp && t < tp + .2 ? Math.sin(Math.PI * (t - tp) / .2) * 14 : 0;
      const HP = [860, 700 + sway + push], ar = armIn8(c, { C: hero('bunker'), sh: [HP[0] - 470, HP[1] + 470], hand: HP, k: K, grip: 'fist', side: 1 });
      glove(c, ar.hand, K / 1.15, '#c8202a', -.55, 1.7);
      { const SP = [HP[0] + 10, HP[1] - 6], pr = A.press(t, { t0: tp, at: SP, fs: 2.4, tip: [0, STAMP_TIP], come: .3, lift: 70, from: [1700, 1150], to: [1700, 1150] });   // рука рефери через его плечо (затылок, белая рубашка справа внизу), не «с неба»
        if (pr.mark) stampMark(c, SP, 260, 'NO PUNCHING', 1, -.14, RED, { pad: true });
        A.overShoulder(c, t, x.T, { C: hero('referee'), side: 'R', fs: 2.4, hand: pr.to || [1750, 1200], held: stampTool({ pad: 110, a: -.14 }), grip: 'fist', dark: .4 }); }
      A.track(c, 'glove', ar.hand, 'held'); } }); },
  '8|Only blocking."': x => { const { t } = x, tb = tw(x, 'blocking', .26);   // СРЕДНИЙ Банкер закрывается перчатками (worried), рефери держит табличку ONLY BLOCKING на «blocking», соперник ухмыляется
    const v = vf(x, RG, [940, 470, 1.4]), k = ez(t, Math.max(0, tb - .25), .25);
    const Bn = ringCU('bunker', [640, 990], .66, { facing: 1, face: 'shock', keys: [[0, 'shock'], [tb, 'worried']], look: [.3, .1] }), bf = Bn.fs;
    Bn.L = { k: 1, to: [Bn.at[0] + lerp(70, 60, k) * bf, Bn.at[1] - lerp(500, 650, k) * bf] }; Bn.R = { k: 1, to: [Bn.at[0] + lerp(170, 150, k) * bf, Bn.at[1] - lerp(480, 640, k) * bf] };
    const Rf = ringCU('referee', [1180, 860], .42, { facing: -1, keys: [[0, 'smug']], sp: '', look: [-.3, 0] }), rf = Rf.fs, ks = ez(t, Math.max(0, tb - .2), .25);
    Rf.L = { k: 1, to: [Rf.at[0] - lerp(150, 50, ks) * rf, Rf.at[1] - lerp(430, 640, ks) * rf] }; Rf.heldL = flipSign('ONLY BLOCKING', 520, ez(t, tb - .1, .14), { size: 80, h: .34 });
    const Tr = ringSt('trader80', [1380, 650], { facing: -1, face: 'smug', sp: '' }); Tr.L = { k: 1, to: [Tr.at[0] - 75 * Tr.fs, Tr.at[1] - 630 * Tr.fs] }; Tr.R = { k: 1, to: [Tr.at[0] - 115 * Tr.fs, Tr.at[1] - 650 * Tr.fs] };
    shot(x, RG, v, { blur: 3, cast: [Tr, Rf, Bn], back: (c, g) => ringSpot(c, g, 1), over: (c, r) => { gloves(c, r[0], '#2a4ac8'); gloves(c, r[2], '#c8202a', 1.05); } }); },
  '8|BUNKER: Since when?': x => { const { t } = x;   // СРЕДНИЙ Банкер (говорит) разводит перчатками (annoyed), рефери справа слушает
    const v = vf(x, RG, [960, 470, 1.4]), k = ez(t, .05, .35), Bn = ringCU('bunker', [780, 1010], .68, { facing: 1, face: 'annoyed', look: [.35, -.05] }), bf = Bn.fs;
    Bn.L = { k: 1, to: [Bn.at[0] - lerp(60, 250, k) * bf, Bn.at[1] - lerp(620, 600, k) * bf] }; Bn.R = { k: 1, to: [Bn.at[0] + lerp(120, 270, k) * bf, Bn.at[1] - lerp(640, 610, k) * bf] }; Bn.pose = { dy: -8 * k };
    const Rf = ringCU('referee', [1330, 1000], .66, { facing: -1, face: 'smug', look: [-.35, 0], sp: '' }); Rf.L = { k: 1, to: [Rf.at[0] - 60 * Rf.fs, Rf.at[1] - 430 * Rf.fs] };
    shot(x, RG, v, { blur: 3, cast: [Rf, Bn], back: (c, g) => ringSpot(c, g, 1), over: (c, r) => gloves(c, r[1], '#c8202a', 1.05) }); },
  '8|REFEREE: Since you started winning.': x => { const { t } = x, tw9 = tw(x, 'winning', .64);   // КРУПНО рефери (говорит), Банкер плечом слева: на «winning» свисток ко рту и свисток (whistle → smug)
    const v = vf(x, RG, [1000, 450, 1.4]), Rf = ringCU('referee', [1120, 960], .74, { facing: -1, face: 'smug', look: [-.3, 0] }), rf = Rf.fs, k = ez(t, tw9 - .05, .2);
    Rf.R = A.hand(t, [[0, null], [Math.max(.1, tw9 - .05), null], [tw9 + .15, [Rf.at[0] - 40 * rf, Rf.at[1] - 640 * rf]], [x.d, [Rf.at[0] - 40 * rf, Rf.at[1] - 640 * rf]]]);
    Rf.keys = [[0, 'smug'], [tw9 + .2, 'whistle']];
    const Bn = ringCU('bunker', [560, 1060], .72, { facing: 1, face: 'shock', look: [.4, 0], view: 'threeQuarter' }); Bn.L = { k: 1, to: [Bn.at[0] + 75 * Bn.fs, Bn.at[1] - 580 * Bn.fs] }; Bn.R = { k: 1, to: [Bn.at[0] + 150 * Bn.fs, Bn.at[1] - 550 * Bn.fs] };
    shot(x, RG, v, { blur: 3, cast: [Bn, Rf], back: (c, g) => ringSpot(c, g, 1), over: (c, r) => { gloves(c, r[0], '#c8202a', 1.05); const R = r[1]; if (R && R.head) { whistleAt(c, R.head, R.s, -1, u01(t, tw9 + .12, .05)); whistleLines(c, R.head, R.s, -1, t - tw9 - .2); } } }); },
  '8|People still argue.': x => { const { t } = x, ta = tw(x, 'argue', .48);   // СРЕДНИЙ два брокера у ямы тычут друг в друга (annoyed) на «argue»; яма в глубине
    const v = vf(x, FL, [920, 700, 1.42]);
    const poke = (o, f, ph) => { const fs = o.fs, k = ez(t, ta - .25 + ph, .2), j = t > ta ? Math.max(0, Math.sin((t - ta) * 14 + ph * 9)) * 18 * fs : 0;
      const near = f > 0 ? 'R' : 'L', far = f > 0 ? 'L' : 'R';   // тычет ближней к собеседнику рукой (не через грудь)
      o[near] = { k, to: [o.at[0] + f * (200 * fs + j), o.at[1] - 560 * fs] }; o[far] = { k: 1, to: [o.at[0] - f * 60 * fs, o.at[1] - 400 * fs] }; o.pose = { lean: f * .04 * k }; return o; };
    const A1 = poke(st(FL, 'broker80', [740, 995], { facing: 1, face: 'annoyed', sp: '', keys: [[0, 'stone'], [ta, 'annoyed']] }), 1, 0);
    const A2 = poke(st(FL, 'crowd80', [1110, 985], { i: 1, facing: -1, face: 'annoyed', keys: [[0, 'worried'], [ta + .05, 'fury']] }), -1, .08);
    shot(x, FL, v, { cast: [A1, A2] }); },
  '8|Critics pointed out': x => { const { t } = x;   // ВСТАВКА директор держит журнал Fortune обеими руками: FORTUNE · JULY 28, 1980, строка WHO GUARDS WHOM… подсвечена (на «Critics» — с первого кадра)
    const v = vf(x, BD, [980, 420, 1.45]);
    shot(x, BD, v, { blur: 6, over: (c, r, g) => { const K = 2.5, br = Math.sin(t * 2) * 4, hl = [560, 760 + br], hr = [1360, 770 + br];
      const w = 860, h = 900, cx = 960, top = 300 + br; c.save(); c.translate(cx, top); c.rotate(.012); c.translate(-w / 2, 0);
      c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(14, 16, w, h); c.fillStyle = '#f2ecdc'; c.fillRect(0, 0, w, h); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(0, 0, w, h);
      c.fillStyle = '#c8202a'; c.fillRect(0, 0, w, 120); txt(c, 'FORTUNE', w / 2, 64, 92, '#ffffff', { f: SERIF, ls: 6 });
      txt(c, 'JULY 28, 1980', w / 2, 158, 40, INK, { wt: 800, ls: 3 }); c.fillStyle = INK; c.fillRect(40, 188, w - 80, 4);
      const lines = ['WHO GUARDS WHOM', 'AT THE COMMODITY', 'EXCHANGE'], hk = clamp(t / .18);
      c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgba(255,226,40,.92)'; lines.forEach((s, i) => c.fillRect(48, 222 + i * 84, (w - 96) * clamp(hk * 3 - i), 70)); c.restore();
      lines.forEach((s, i) => txt(c, s, w / 2, 258 + i * 84, 62, INK, { f: SERIF, max: w - 110 }));
      c.fillStyle = 'rgba(40,40,50,.33)'; for (let i = 0; i < 6; i++) c.fillRect(60, 500 + i * 40, (w - 120) * (i % 3 === 2 ? .5 : 1), 9); c.restore();
      A.overShoulder(c, t, x.T, { C: hero('banker'), side: 'R', fs: 2.4, hand: hr, grip: 'pinch', dark: .45 }); armIn8(c, { C: hero('banker'), sh: [hl[0] - 200, H + 400], hand: hl, k: 2.4, grip: 'pinch', side: -1 });   // через плечо банкира: затылок и плечо справа
      A.track(c, 'fortune', [cx, top + 200], 'held'); } }); },
  '8|that some exchange directors came from firms': x => { const { t } = x, tf = tw(x, 'firms', 1.7);   // СРЕДНИЙ директора за столом: камера подползает к банкиру; на «firms» он поднимает из-под локтя папку SHORT SILVER (smug), соседи косятся
    const cr = sine(t / Math.max(.3, tf - .1)), v = { cx: lerp(1000, 985, cr), cy: lerp(520, 545, cr), k: lerp(1.4, 1.6, cr) };
    const vv = { ...v, cx: clamp(v.cx, W / 2 / v.k, 1920 - W / 2 / v.k), cy: clamp(v.cy, H / 2 / v.k, 1080 - H / 2 / v.k) };
    const Bk = sit(BD, 'banker', 'b3', { face: 'smug' }), bf = Bk.fs;
    const lay = [Bk.L.to[0] + 8, Bk.L.to[1] + 6], up = ez(t, tf - .42, .4), side = ez(t, tf - .05, .3);
    const HP = [lerp(lay[0], Bk.at[0] - 230 * bf, up), lerp(lay[1], Bk.at[1] - 320 * bf, up)];
    Bk.L = { k: 1, to: HP }; Bk.keys = [[0, 'calm'], [tf - .1, 'smug']]; Bk.look = [-.15 * up, .15 - .2 * up];
    const fw = 300, fh = 220, fold = (q) => { q.save(); q.rotate(Math.PI / 2); q.translate(-fw / 2, -8); q.scale(1, lerp(.3, 1, up)); q.fillStyle = 'rgba(0,0,0,.3)'; q.fillRect(5, 7, fw, fh); q.fillStyle = '#c8302a'; q.beginPath(); q.roundRect(0, 0, fw, fh, 7); q.fill();
      q.lineWidth = 4; q.strokeStyle = INK; q.stroke(); q.fillStyle = '#f4ecd8'; q.fillRect(fw * .07, fh * .16, fw * .86, fh * .68); q.strokeRect(fw * .07, fh * .16, fw * .86, fh * .68);
      txt(q, 'SHORT', fw / 2, fh * .36, fh * .26, INK, { max: fw * .8 }); txt(q, 'SILVER', fw / 2, fh * .64, fh * .26, INK, { max: fw * .8 }); q.restore(); };
    Bk.heldL = A.held(fold, { abs: lerp(Math.PI / 2, -Math.PI / 2, up), id: 'folder' });
    const Tr = sit(BD, 'trader80', 'b4', { face: 'worried', look: [-.5 * side, .05], keys: [[0, 'worried'], [tf + .05, 'annoyed']] });
    const Cg = sit(BD, 'congress80', 'b2', { i: 0, face: 'stone', look: [.5 * side, .05] });
    shot(x, BD, vv, { cast: [Cg, Bk, Tr] }); },
  '8|The price started sliding.': x => {   // КРУПНО терминал котировок на столе Bache: график серебра — на «sliding» линия сползает от $50 вниз (шаблон ядра)
    const v = vf(x, BA, [1300, 520, 1.45]);
    shot(x, BA, v, { blur: 6, over: (c, r, g) => deskCrt(x, g, [1300, 470], 560) }); },
  "8|And the Hunts' mountain had a weak spot:": x => { const { t } = x, twk = tw(x, 'weak', 1.2);   // ОБЩИЙ хранилище (проезд): Херберт с калькулятором у стеллажа; на «weak» по стойке и балке ближнего стеллажа ползёт трещина (worried)
    const v = vf(x, VA, [760, 600, 1.36], { to: [640, 620, 1.46] }), Hb = st(VA, 'herbert', [800, 880], { face: 'calm', facing: -1, look: [-.5, -.15] }), hf = Hb.fs, ck = ez(t, twk - .05, .7);
    Hb.keys = [[0, 'calm'], [twk + .1, 'worried']]; Hb.heldR = calculator; Hb.R = { k: 1, to: [Hb.at[0] - 40 * hf, Hb.at[1] - 470 * hf] }; Hb.L = { k: ez(t, twk + .2, .3), to: [Hb.at[0] - 150 * hf, Hb.at[1] - 600 * hf] };
    shot(x, VA, v, { flat: true, cast: [Hb], over: (c, r, g) => { const k = v.k, NS = g.S;
      crack(c, NS([412, 1000]), NS([412, 700]), clamp(ck * 2), 6 * k, 3); crack(c, NS([412, 700]), NS([150, 690]), clamp(ck * 2 - .6), 5.5 * k, 7); crack(c, NS([412, 700]), NS([414, 420]), clamp(ck * 2 - 1), 5 * k, 11);
      if (t > twk && t < twk + .5) { c.save(); c.fillStyle = `rgba(210,215,225,${.6 * (1 - (t - twk) / .5)})`; for (let i = 0; i < 6; i++) { const P = NS([412 + (hash01(i) - .5) * 40, 1000 - (t - twk) * 600 * hash01(i + 3)]); c.beginPath(); c.arc(P[0], P[1], 5 * k, 0, 7); c.fill(); } c.restore(); } } }); },
  '8|it was built on borrowed money.': x => { const { t } = x, tb = tw(x, 'borrowed', .76);   // ВСТАВКА основание стеллажа: камера с поддона слитков резко вниз — на «borrowed» под поддоном пачка расписок BORROWED (BUT-акцент)
    const tilt = ez(t, tb - .14, .2), v = vf(x, VA, [960, lerp(380, 715, tilt), 1.48], { drift: 0 });
    shot(x, VA, v, { blur: 6, flat: true, over: (c, r, g) => { const base = g.S([960, 990]), k = g.k([960, 990]);
      c.save(); const bg = c.createLinearGradient(0, base[1] + 30, 0, base[1] + 30 + 80 * k); bg.addColorStop(0, '#3a4a6a'); bg.addColorStop(1, '#22304a'); c.fillStyle = bg; c.fillRect(-60, base[1] + 30, W + 120, 80 * k);
      c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(-60, base[1] + 30, W + 120, 80 * k); c.fillStyle = '#141c2c'; for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(60 + i * 140, base[1] + 30 + 40 * k, 9, 0, 7); c.fill(); } c.restore();
      const top = [base[0], base[1] + 30]; ingotStack(c, top, 760, 3);   // поддон слитков на полке; на «borrowed» — бирка на шнурке с поддона
      hangSign(c, [base[0] + 230, base[1] - 60], 300, 'BORROWED', ez(t, tb - .05, .3), { col: RED, t, sway: 1 });
      const S2 = g.S([960, 640]); ingotStack(c, S2, 700, 3); } }); },
};
// табличка на палке, повёрнутая ребром (обратная сторона), на слове рука поворачивает её лицом: u 0..1 — поворот
const flipSign = (text, w, u, o = {}) => A.held((x) => { const h = w * (o.h ?? .42), sx = Math.cos((1 - u) * Math.PI * .5); x.save(); x.rotate(Math.PI / 2); x.lineJoin = 'round';
  x.fillStyle = '#6a4a2a'; x.fillRect(-5, -30, 10, 40); x.strokeStyle = INK; x.lineWidth = 3; x.strokeRect(-5, -30, 10, 40);
  x.scale(Math.max(.06, sx), 1); x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(-w / 2 + 6, -h - 30 + 8, w, h); x.fillStyle = u > .5 ? '#f4ecd8' : '#8a6a44'; x.beginPath(); x.roundRect(-w / 2, -h - 30, w, h, 8); x.fill(); x.lineWidth = 5; x.stroke();
  if (u > .5) txt(x, text, 0, -h * .5 - 30 + 4, o.size || h * .42, '#1a1418', { max: w * .88 }); x.restore(); }, { abs: -Math.PI / 2, id: 'sign' });
// рука-вставка с рукавом героя (act.insertArm, светлый рукав на тёмном костюме)
function armIn8(c, o) { return A.insertArm(c, { lit: 'auto', ...o }); }
// надписи событий рисует постановка (лист, табличка, штамп, журнал, папка, расписки); подписи мест и нижние трети — ядро
export const SKIP_PROPS = Object.fromEntries(Object.keys(SHOTS).map(k => [k, NOPROP]));
export const OVER = {};
export const FLASH = {};
