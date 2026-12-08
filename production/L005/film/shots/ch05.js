// film/shots/ch05.js — постановка гл. 5 «The Fever» L005 (исполнитель гл. 5–9). Ключ плана — 'глава|начало текста' (film/keys.js).
// Рисовальщик: x => {...}, x = { ctx, s, t, d, T, cam, camAt, solo, API }. Время — по словам (tw / EV), без секунд руками.
// Подача: пик лихорадки — рывок почти в каждом плане, 2,5D-наезды (town80, офис Хантов), действие героя на слове.
// Локации: L15 зал COMEX, L18 Bache, L07 хранилище, L11 городок, L12 плавильня, L13 цех плёнки, L06 офис Хантов. Шаблоны (T-*) — ядро.
// Графики серебра — шаблон ядра T-chart этого плана (API.tpl) на мониторе-котировках; календарь — шаблон T-year на стене.
import { clamp, lerp, E, W, H, A, hero, txt, INK, RED, FONT, MONO, SERIF, W_, EV, hash01, glowSpot, contact, drawItem, NOPROP,
  loc, vf, c25, shot, st, sit, headP, chestP, waistP, sHead, sChest, nod, sine, u01, ez, pop, tw, tplRect, crt, chartScreen, amberText, hangSign,
  ingotStack, ingot, flash3, CREAM, AMBER , wallCalendar } from './lib59.js';
import { teapot, newspaper, heldBox, calculator, heldSpoon } from '../props_L5.js';
import { stampMark, bounce } from './lib59a.js';

const FL = loc('L15-comex-floor'), BA = loc('L18-bache'), VA = loc('L07-vault'), TN = loc('L11-town80'), SM = loc('L12-smelter'), FF = loc('L13-film-factory'), HO = loc('L06-hunt-office');
// монитор котировок над залом COMEX: график серебра этого плана (шаблон ядра), висит на штангах с потолка (не в воздухе)
const hallCrt = (x, g, P, w) => crt(x.ctx, g.S(P), w * g.k(P), chartScreen(x), { mount: 'ceil' });
// стол-терминал Bache (край стола у нижней кромки): монитор стоит на столешнице
function deskCrt(x, g, P, w) { const c = x.ctx, S = g.S(P), k = g.k(P), ww = w * k, top = S[1] + ww * .5625 / 2 + ww * .07 + ww * .1;
  c.save(); c.fillStyle = '#2a2a30'; c.strokeStyle = INK; c.lineWidth = 4; c.fillRect(S[0] - ww * .12, S[1] + ww * .33, ww * .24, ww * .1); c.strokeRect(S[0] - ww * .12, S[1] + ww * .33, ww * .24, ww * .1);
  const gr = c.createLinearGradient(0, top, 0, H); gr.addColorStop(0, '#9a948a'); gr.addColorStop(1, '#5a564e'); c.fillStyle = gr; c.fillRect(-80, top, W + 160, H - top + 80); c.fillStyle = '#c8c2b4'; c.fillRect(-80, top, W + 160, 10); c.fillStyle = INK; c.fillRect(-80, top + 10, W + 160, 4); c.restore();
  crt(c, S, ww, chartScreen(x), { case: '#c8c0ae', case2: '#8a8272' }); }
// календарь на стене (шаблон T-year плана): P — гвоздь (плейт), w — ширина листа (плейт)
function wallCal(x, g, P, w) { const S = g.S(P), ww = w * g.k(P), te = x.s.ev && x.s.ev[0] ? x.s.ev[0].t : 0;   // свой календарь lib59 (без тёмной карточки шаблона)
  wallCalendar(x.ctx, S, ww, x.s.titles || '', x.t - te); }

// вывеска скупки «WE BUY SILVER» (quad sign плейта): одна и та же во всех планах городка (раккорд); k — подсветка неоном (после «crazy» #174 — горит)
const signWB = (c, v, k = 1) => TN.plane(c, v, 'sign', (q, w, h) => { q.fillStyle = '#f4ead0'; q.fillRect(0, 0, w, h);
  q.save(); q.font = `900 ${Math.round(h * .55)}px Bahnschrift, 'Arial Black', sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle';
  if (k > 0) { q.shadowColor = `rgba(255,80,40,${.9 * k})`; q.shadowBlur = h * .5 * k; } q.fillStyle = k > .5 ? '#e02a1a' : '#8a3a2a'; q.fillText('WE BUY SILVER', w / 2, h * .55, w * .92); q.restore(); });
// серебряная ложка бабушки (тот же рисунок, что props_L5 heldSpoon), экран: P — точка хвата (низ ручки), s — масштаб, a — поворот
const heldSpoonAt = (c, P, s, a = 0) => { c.save(); c.translate(P[0], P[1]); c.rotate(a + .15); heldSpoon(c, [0, 0], s); c.restore(); };
export const SHOTS = {
  '5|Watch.': x => {   // ВСТАВКА монитор котировок зала: график серебра (старт $6), на «Watch» линия вздрагивает у $6 (шаблон ядра); зал — размыт
    const v = vf(x, FL, [1000, 430, 1.45]);
    shot(x, FL, v, { blur: 6, over: (c, r, g) => hallCrt(x, g, [1000, 400], 640) }); },
  '5|January 1979:': x => { const { t } = x;   // ОБЩИЙ Bache: трейдер у стола с трубкой у уха; на «January» на гвоздь падает листок JAN 1979 (шаблон T-year на колонне)
    const v = vf(x, BA, [700, 520, 1.42]), T0 = tw(x, 'January', 0);
    shot(x, BA, v, { back: (c, g) => wallCal(x, g, [402, 300], 108),
      cast: [st(BA, 'trader80', 'aisle', { face: 'smile', facing: -1, handset: 'R', handsetK: 1, look: [-.3, -.15 * ez(t, T0 - .05, .3)], sp: '' })] }); },
  '5|six dollars.': x => {   // КРУПНО терминал котировок на столе Bache: график серебра, табличка $6 (шаблон ядра)
    const v = vf(x, BA, [1350, 520, 1.45]);
    shot(x, BA, v, { blur: 6, over: (c, r, g) => deskCrt(x, g, [1350, 480], 560) }); },
  "5|New Year's Eve: thirty-four.": x => {   // ВСТАВКА монитор котировок (другой ракурс: монитор слева, яма в глубине): на «thirty» линия взлетает к $34 (шаблон)
    const v = vf(x, FL, [820, 520, 1.4]);
    shot(x, FL, v, { blur: 3, over: (c, r, g) => hallCrt(x, g, [700, 420], 560) }); },
  '5|Eight times more in one year.': x => { const { t } = x, t8 = tw(x, 'Eight', 0);   // ОБЩИЙ зал у табло: брокеры в яме ликуют (руки вверх), на «Eight» на табло — ×8 IN ONE YEAR
    const v = vf(x, FL, [820, 600, 1.4]), up = i => { const k = ez(t, t8 + i * .07, .28), b = Math.sin((t - t8) * 9 + i) * 18 * k; return k; };
    const cast = [[[1350, 900], 3, -1]].map(([sp, i, f], j) => { const o = st(FL, 'crowd80', sp, { i, face: j === 1 ? 'jawDrop' : 'delight', facing: f, view: 'threeQuarter' }), k = up(j),
      bob = Math.sin((t - t8) * 10 + j * 2) * 14 * k * o.fs; return { ...o, keys: [[0, 'surprised'], [t8 + .05, j === 1 ? 'jawDrop' : 'delight']], look: [0, -.4],
        L: { k, to: [o.at[0] - 170 * o.fs, o.at[1] - 730 * o.fs + bob] }, R: { k, to: [o.at[0] + 170 * o.fs, o.at[1] - 730 * o.fs - bob] } }; });
    const Bk = st(FL, 'broker80', [430, 1040], { face: 'surprised', facing: 1, view: 'threeQuarter', look: [-.2, -.5] }), kb = ez(t, t8 + .12, .3), bb = Math.sin((t - t8) * 9) * 20 * kb * Bk.fs;
    Bk.keys = [[0, 'surprised'], [t8 + .1, 'delight']]; Bk.L = { k: kb, to: [Bk.at[0] - 170 * Bk.fs, Bk.at[1] - 730 * Bk.fs + bb] }; Bk.R = { k: kb, to: [Bk.at[0] + 170 * Bk.fs, Bk.at[1] - 740 * Bk.fs - bb] };
    cast.push(Bk);
    shot(x, FL, v, { cast, back: (c, g) => FL.plane(c, v, 'board', (q, w, h) => { q.fillStyle = 'rgba(14,8,4,.86)'; q.fillRect(0, 0, w, h); amberText(q, 'SILVER  ×8 IN ONE YEAR', [w / 2, h * .52], h * .36, t - t8, { max: w * .94 }); }) }); },
  "5|On paper, the Hunts' pile was worth": x => { const { t } = x, tp = tw(x, 'paper', .14);   // ОБЩИЙ хранилище (финал — 3D vault/aisle, clips3d/ch05.js): Банкер похлопывает стопку на «paper» (delight)
    const v = vf(x, VA, 'aisle', { to: [960, 600, 1.45] }), B = st(VA, 'bunker', [860, 840], { face: 'smug', facing: -1 }), S0 = [700, 640];
    const pat = Math.max(0, Math.sin((t - tp) * 2 * Math.PI * 2.4)) * (t > tp && t < tp + .8 ? 1 : 0);
    B.keys = [[0, 'smug'], [tp - .05, 'delight']]; B.L = A.hand(t, [[0, null], [Math.max(.05, tp - .3), [S0[0] + 20, S0[1] - 20]], [tp + .9, [S0[0] + 20, S0[1] - 20]], [tp + 1.3, null]]);
    if (B.L.to) B.L = { ...B.L, to: [B.L.to[0], B.L.to[1] - 22 * pat] }; B.look = [-.6, .2];
    shot(x, VA, v, { flat: true, cast: [B] }); },   // flat: дальний слой хранилища вне центра двоит контур ворот
  '5|And America went silver crazy.': x => { const { t } = x, tc = tw(x, 'crazy', 1.02);   // ОБЩИЙ очередь к скупке (2,5D наезд): на «crazy» вывеска WE BUY SILVER загорается, очередь подаётся к двери
    const c3 = vf(x, TN, [1040, 650, 1.46]), on = clamp((t - tc) / .12), fl = t > tc && t < tc + .2 ? (Math.floor((t - tc) * 20) % 2 ? .5 : 1) : 1;
    const cast = [1, 2, 3, 4, 5].map((q, i) => { const o = st(TN, 'queue80', 'q' + q, { i: i % 5, view: 'side', facing: -1, face: i === 3 ? 'happy' : i === 1 ? 'smile' : 'calm' }), t0 = tc - .1 + i * .06;
      const w = A.walk(t, { C: o.C, path: [[o.at[0], o.at[1]], [o.at[0] - 45, o.at[1]]], t0, t1: t0 + .55, fs: o.fs, view: 'side', facing: -1 });
      return { ...o, at: w.at, pose: w.pose, swing: w.swing, look: [-.2, -.35 * ez(t, tc, .25)], keys: [[0, o.keys[0][1]], [tc + .1, 'happy']] }; });
    shot(x, TN, c3, { cast, back: (c, g) => signWB(c, c3, on * fl),
      over: (c, r, g) => { if (on > 0) { const P = g.S([970, 370]); glowSpot(c, P[0], P[1], 520 * g.k([970, 370]), '255,120,60', .22 * on * fl); } } }); },
  "5|Families lined up with grandma's teapots.": x => { const { t } = x, tt = tw(x, 'teapots', 1.32);   // СРЕДНИЙ бабушка с чайником в очереди, внук рядом; на «teapots» прижимает чайник к груди (annoyed)
    const v = vf(x, TN, [800, 660, 1.42]), G = st(TN, 'grandma80', 'nearL', { dx: 60, face: 'calm', facing: 1, sp: '' }), fs = G.fs, k = ez(t, tt - .15, .3);
    G.keys = [[0, 'calm'], [tt - .05, 'annoyed']]; G.R = { k: 1, to: [lerp(G.at[0] + 150 * fs, G.at[0] + 40 * fs, k), lerp(G.at[1] - 380 * fs, G.at[1] - 520 * fs, k)] };
    G.L = { k, to: [G.at[0] + 70 * fs, G.at[1] - 470 * fs] }; G.heldR = teapot; G.look = [.3, .1];
    const S = st(TN, 'grandson80', 'near', { dx: 120, face: 'smug', facing: -1, sp: '', look: [-.4, .1] });
    const Q = [1, 2].map((q, i) => st(TN, 'queue80', 'q' + q, { i, view: 'side', facing: -1, face: 'calm' }));
    shot(x, TN, v, { back: c => signWB(c, v), cast: [...Q, G, S] }); },
  '5|People melted old coins:': x => { const { ctx, t, T } = x, tm = tw(x, 'melted', .2);   // ВСТАВКА тигель плейта (резко): рабочий через плечо держит серебряную ложку над тиглем; на «melted» разжимает пальцы —
    // ложка падает в расплав и тонет, монеты в расплаве оседают и тают, жар и искры (рука — рукав и кисть рабочего от его плеча, не труба)
    const v = vf(x, SM, [1330, 500, 1.45], { pan: [0, 0] }), MO = [1353, 508], fall = clamp((t - tm) / .32);
    shot(x, SM, v, { over: (c, r, g) => { const M = g.S(MO), k = g.k(MO), rx = 80 * k, ry = 15 * k, melt = clamp((t - tm) / 1.1);
      c.save(); c.beginPath(); c.ellipse(M[0], M[1], rx, ry, 0, 0, 7); c.clip();
      const mg = c.createRadialGradient(M[0], M[1], 0, M[0], M[1], rx); mg.addColorStop(0, '#fff2c0'); mg.addColorStop(.6, '#ffc060'); mg.addColorStop(1, '#e87020'); c.fillStyle = mg; c.fillRect(M[0] - rx, M[1] - ry, 2 * rx, 2 * ry);
      for (let i = 0; i < 6; i++) { const a = i * 2.3, cx = M[0] + Math.cos(a) * rx * (.25 + .12 * i), cy = M[1] + Math.sin(a) * ry * .4, sink = E.inCubic(clamp((t - tm - i * .06) / .9));   // монеты тают
        c.save(); c.globalAlpha = 1 - sink; c.translate(cx, cy + 6 * sink * k); c.scale(1, .32); c.beginPath(); c.arc(0, 0, 15 * k * (1 - .5 * sink), 0, 7); c.fillStyle = '#d8dde6'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke(); c.restore(); }
      c.restore();
      glowSpot(c, M[0], M[1], 260 * k, '255,170,70', .25 + .3 * melt);
      const H0 = [M[0] - 40 * k, M[1] - 150 * k];   // кисть над тиглем
      if (fall > 0 && fall < 1.6) { const u = clamp(fall), P = [lerp(H0[0], M[0], u), lerp(H0[1], M[1] + 4, u * u)], sink = clamp(fall - 1);   // ложка падает в расплав и тонет
        c.save(); c.beginPath(); c.rect(-100, -100, W + 200, M[1] + 4 - (-100)); c.clip(); c.globalAlpha = 1 - sink; heldSpoonAt(c, P, k * 1.1, -2.6 + u * .6); c.restore(); A.track(c, 'spoon', P, sink >= 1 ? 'gone' : 'air');
        if (u >= 1) { const sp = clamp((fall - 1) / .5); glowSpot(c, M[0], M[1] - 6, 140 * k, '255,230,150', .7 * (1 - sp)); } }
      if (t > tm) for (let i = 0; i < 10; i++) { const u = ((t - tm) * 1.2 + hash01(i)) % 1, X = M[0] + (hash01(i + 5) - .5) * 160 * k, Y = M[1] - u * 260 * k; c.fillStyle = `rgba(255,${190 + 50 * hash01(i) | 0},90,${((1 - u) * .9).toFixed(3)})`; c.beginPath(); c.arc(X, Y, 3 * k, 0, 7); c.fill(); }
      const hold = t < tm, Hh = hold ? [H0[0] + 6 * Math.sin(t * 3), H0[1]] : [H0[0] - 30 * k * ez(t, tm, .4), H0[1] - 40 * k * ez(t, tm, .4)];
      A.overShoulder(c, t, T, { C: hero('worker5', 0), side: 'L', hand: Hh, fs: 2.1, dx: -60, dy: 40, grip: hold ? 'fist' : 'open', held: hold ? (q, P, s) => heldSpoonAt(q, P, k * 1.1, -2.6) : null, keys: [[0, 'calm']] }); } }); },
  "5|GRANDMA: That's my wedding silver!": x => { const { t } = x;   // СРЕДНИЙ бабушка и внук: бабушка тянет чайник к себе, отворачивая от внука (annoyed); говорит бабушка
    const v = vf(x, TN, [780, 680, 1.45]), G = st(TN, 'grandma80', 'nearL', { dx: 60, face: 'annoyed', facing: 1 }), fs = G.fs, k = ez(t, .1, .45);
    G.R = { k: 1, to: [lerp(G.at[0] + 170 * fs, G.at[0] + 20 * fs, k), lerp(G.at[1] - 420 * fs, G.at[1] - 500 * fs, k)] }; G.L = { k, to: [G.at[0] + 60 * fs, G.at[1] - 460 * fs] };
    G.heldR = teapot; G.look = [.35, 0]; G.pose = { lean: -.04 * k };
    const S = st(TN, 'grandson80', 'near', { dx: 80, face: 'smug', facing: -1, look: [-.35, .05], R: A.hand(t, [[0, null], [.5, [st(TN, 'grandson80', 'near', { dx: 80 }).at[0] - 140 * fs, st(TN, 'grandson80', 'near', { dx: 80 }).at[1] - 470 * fs]], [1.4, null]]) });
    shot(x, TN, v, { back: c => signWB(c, v), cast: [G, S] }); },
  "5|GRANDSON: That's my new car, Grandma.": x => { const { t } = x, tc = tw(x, 'car', .6);   // КРУПНО внук (бабушка у края в кадре): на «car» крутит ключи на пальце (smug); говорит внук
    const v = vf(x, TN, [1010, 700, 1.48]), S = st(TN, 'grandson80', 'near', { dx: 80, face: 'smug', facing: -1 }), fs = S.fs, k = ez(t, tc - .25, .25), spin = t > tc ? (t - tc) * 14 : 0;
    S.L = { k: 1, to: [S.at[0] - lerp(130, 250, k) * fs, S.at[1] - lerp(420, 560, k) * fs] }; S.heldL = A.held(A.PROP.keys(), { a: -.6 + spin, id: 'keys' }); S.look = [-.25, -.1 * k];
    const G = st(TN, 'grandma80', 'nearL', { dx: 60, face: 'shock', facing: 1, look: [.35, 0] }); G.R = { k: 1, to: [G.at[0] + 20 * G.fs, G.at[1] - 500 * G.fs] }; G.L = { k: 1, to: [G.at[0] + 60 * G.fs, G.at[1] - 460 * G.fs] }; G.heldR = teapot;
    shot(x, TN, v, { back: c => signWB(c, v), cast: [G, S] }); },
  '5|In one New York suburb,': x => { const { t } = x;   // ОБЩИЙ улица пригорода (2,5D проезд вправо): прохожие в очереди; подпись WESTCHESTER, N.Y. — ядро
    const c3 = c25(x, TN, 'travelR', { pre: .45 });
    const cast = [1, 3].map((q, i) => st(TN, 'queue80', 'q' + q, { i: i * 2, view: 'side', facing: -1, face: 'calm' }));
    const Wq = st(TN, 'queue80', [1500, 990], { i: 4, view: 'side', facing: -1, face: 'calm' }), wk = A.walk(t, { C: Wq.C, path: [[1640, 990], [1240, 990]], t0: 0, t1: x.d + .3, fs: Wq.fs, view: 'side', facing: -1 });
    shot(x, TN, c3, { cast: [...cast, { ...Wq, at: wk.at, pose: wk.pose, swing: wk.swing }], back: (c, g) => signWB(c, c3) }); },
  '5|home break-ins for silver shot up.': x => { const { t } = x, ts = tw(x, 'shot', 1.12);   // СРЕДНИЙ внук разворачивает газету: на «shot» полоса — BREAK-INS ▲ и столбики; бабушка рядом заглядывает
    const v = vf(x, TN, [900, 650, 1.45]), S = st(TN, 'grandson80', 'near', { dx: -20, face: 'smug', view: 'front', facing: 1 }), fs = S.fs, k = ez(t, ts - .3, .3);
    const hl = [S.at[0] - lerp(60, 170, k) * fs, S.at[1] - 520 * fs], hr = [S.at[0] + lerp(60, 170, k) * fs, S.at[1] - 520 * fs];
    S.L = { k: 1, to: hl }; S.R = { k: 1, to: hr }; S.keys = [[0, 'calm'], [ts, 'surprised']]; S.look = [0, .25];
    const G = st(TN, 'grandma80', 'nearL', { dx: 60, face: 'worried', facing: 1, look: [.4, .1] }); G.R = { k: 1, to: [G.at[0] + 20 * G.fs, G.at[1] - 500 * G.fs] }; G.heldR = teapot;
    shot(x, TN, v, { back: c => signWB(c, v), cast: [G, S], over: (c, r) => { const R = r[1]; if (!R || !R.hl || !R.hr) return; const a = R.hl, b = R.hr, wpx = Math.max(40, b[0] - a[0]) * 1.05, hpx = wpx * (1.15 - .2 * (1 - k));
      c.save(); c.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - hpx * .3); c.fillStyle = '#efe9da'; c.strokeStyle = INK; c.lineWidth = 3; c.fillRect(-wpx / 2, 0, wpx, hpx); c.strokeRect(-wpx / 2, 0, wpx, hpx);
      if (k > .6) { const u = clamp((k - .6) / .4); c.globalAlpha = u; txt(c, 'SILVER', 0, hpx * .14, wpx * .1, INK, { f: SERIF, max: wpx * .9 }); txt(c, 'BREAK-INS ▲', 0, hpx * .3, wpx * .13, RED, { max: wpx * .92 });
        const gr = clamp((t - ts) / .5); [.3, .45, .7, 1].forEach((h, i) => { const bh = hpx * .45 * h * (i === 3 ? gr : 1); c.fillStyle = i === 3 ? RED : '#6a6a72'; c.fillRect(-wpx * .34 + i * wpx * .18, hpx * .9 - bh, wpx * .12, bh); c.strokeRect(-wpx * .34 + i * wpx * .18, hpx * .9 - bh, wpx * .12, bh); }); }
      c.restore(); A.handShape(c, a, 12 * R.s, 0, 'pinch'); A.handShape(c, b, 12 * R.s, Math.PI, 'pinch'); } }); },
  '5|Photo film got pricier,': x => { const { t } = x, tp = tw(x, 'pricier', .72);   // ОБЩИЙ цех плёнки: рабочий с коробкой идёт по проходу; мастер у станка переворачивает ценник — PRICE ▲ на «pricier»
    const v = vf(x, FF, [1000, 560, 1.36]), Wk = st(FF, 'worker5', 'aisle', { i: 0, face: 'worried', view: 'front' }), wk = A.walk(t, { C: Wk.C, path: [[900, 760], [930, 900]], t0: 0, t1: x.d, fs: y => FF.L.fsAt(y), view: 'front' });
    const M = st(FF, 'worker5', [1330, 810], { i: 1, face: 'calm', facing: 1, view: 'threeQuarter', look: [.4, -.4] }), TG = [1440, 600], flip = ez(t, tp - .12, .16);
    M.R = A.hand(t, [[0, null], [Math.max(.1, tp - .35), [TG[0] - 10, TG[1] + 60]], [tp + .25, [TG[0] - 10, TG[1] + 60]], [tp + .6, null]]);
    shot(x, FF, v, { cast: [{ ...Wk, at: wk.at, fs: wk.fs, pose: wk.pose, swing: null, R: { k: 1, to: [wk.at[0] + 60 * wk.fs, wk.at[1] - 400 * wk.fs] }, L: { k: 1, to: [wk.at[0] - 60 * wk.fs, wk.at[1] - 400 * wk.fs] }, heldR: heldBox }, M],
      items: [{ y: 790, draw: (c, r, g) => { const P = g.S(TG), k = g.k(TG), sx = Math.cos(flip * Math.PI); c.save(); c.translate(P[0], P[1]); c.scale(Math.max(.05, Math.abs(sx)), 1); c.translate(-P[0], -P[1]);
        hangSign(c, P, 150 * k, flip > .5 ? 'PRICE ▲' : 'ILFORD', 1, { bg: flip > .5 ? '#ffe36a' : '#e8e4da', col: flip > .5 ? RED : '#3a3a44' }); c.restore(); } }] }); },
  '5|and film makers took heavy losses.': x => { const { t } = x, tl = tw(x, 'losses', 1);   // ОБЩИЙ цех: щит со столбиками на стойке у прохода — на «losses» столбик LOSSES уходит вниз красным; рабочий с коробкой (sad)
    const v = vf(x, FF, [760, 560, 1.32]), Wk = st(FF, 'worker5', [960, 860], { i: 0, face: 'worried', view: 'threeQuarter', facing: -1, look: [-.5, -.2] }), BP = [560, 640], dn = ez(t, tl - .05, .5);
    Wk.keys = [[0, 'worried'], [tl, 'sad']]; Wk.R = { k: 1, to: [Wk.at[0] + 50 * Wk.fs, Wk.at[1] - 400 * Wk.fs] }; Wk.L = { k: 1, to: [Wk.at[0] - 70 * Wk.fs, Wk.at[1] - 400 * Wk.fs] }; Wk.heldR = heldBox;
    shot(x, FF, v, { cast: [Wk], items: [{ y: 830, draw: (c, r, g) => { const P = g.S(BP), k = g.k(BP), w = 300 * k, h = 230 * k;
      c.save(); c.fillStyle = '#3a3c44'; c.strokeStyle = INK; c.lineWidth = 4; c.fillRect(P[0] - 8 * k, P[1] + h / 2, 16 * k, 190 * k); c.strokeRect(P[0] - 8 * k, P[1] + h / 2, 16 * k, 190 * k); c.fillRect(P[0] - 70 * k, P[1] + h / 2 + 180 * k, 140 * k, 14 * k);
      c.fillStyle = '#e8e4da'; c.fillRect(P[0] - w / 2, P[1] - h / 2, w, h); c.strokeRect(P[0] - w / 2, P[1] - h / 2, w, h); txt(c, 'ILFORD · 1980', P[0], P[1] - h * .38, h * .1, '#3a3a44', { max: w * .9 });
      const base = P[1] + h * .05, bw = w * .18; [[.55, '#6a7a8a', '1978'], [.45, '#6a7a8a', '1979']].forEach(([vv, col, lab], i) => { const bh = h * .32 * vv; c.fillStyle = col; c.fillRect(P[0] - w * .36 + i * w * .26, base - bh, bw, bh); c.strokeRect(P[0] - w * .36 + i * w * .26, base - bh, bw, bh); txt(c, lab, P[0] - w * .36 + i * w * .26 + bw / 2, base - bh - h * .06, h * .07, '#3a3a44'); });
      const bh = h * .3 * dn; c.fillStyle = RED; c.fillRect(P[0] + w * .16, base, bw, bh); c.strokeRect(P[0] + w * .16, base, bw, bh); c.strokeStyle = '#3a3a44'; c.beginPath(); c.moveTo(P[0] - w * .42, base); c.lineTo(P[0] + w * .42, base); c.stroke();
      if (dn > .3) txt(c, 'LOSSES', P[0] + w * .16 + bw / 2, base + bh + h * .07, h * .085, RED, { max: w * .4 }); c.restore(); } }] }); },
  '5|reportedly had to cut jobs.': x => { const { t } = x, tj = tw(x, 'jobs', 1.22);   // ОБЩИЙ цех: рабочие несут коробки к выходу (спиной к нам, sad); на «jobs» последний разворачивается и уходит
    const v = vf(x, FF, 'wide', { kmax: 1.25 });
    const mk = (i, x0, y0, x1, y1, t0) => { const o = st(FF, 'worker5', [x0, y0], { i, face: 'sad', view: 'back' }), wk = A.walk(t, { C: o.C, path: [[x0, y0], [x1, y1]], t0, t1: x.d + .6, fs: y => FF.L.fsAt(y), view: 'back', facing: x1 > x0 ? 1 : -1 });
      return { ...o, at: wk.at, fs: wk.fs, pose: wk.pose, swing: null, L: { k: 1, to: [wk.at[0] - 70 * wk.fs, wk.at[1] - 420 * wk.fs] }, R: { k: 1, to: [wk.at[0] + 70 * wk.fs, wk.at[1] - 420 * wk.fs] }, heldR: heldBox }; };
    const C3 = st(FF, 'worker5', [1180, 900], { i: 2, face: 'worried', view: 'threeQuarter', facing: -1 }), tv = A.turn(t, tj - .1, { view: 'threeQuarter', facing: -1 }, { view: 'back', facing: -1 }, 5 / 30);
    const wk3 = A.walk(t, { C: C3.C, path: [[1180, 900], [1050, 760]], t0: tj + .05, t1: x.d + .9, fs: y => FF.L.fsAt(y), view: 'back', facing: -1 });
    shot(x, FF, v, { cast: [mk(0, 900, 800, 950, 640, 0), mk(1, 1020, 840, 990, 660, .15),
      { ...C3, at: wk3.at, fs: wk3.fs, view: tv.view, facing: tv.facing, turn: tv.turn, pose: wk3.pose, keys: [[0, 'worried'], [tj, 'sad']], L: { k: 1, to: [wk3.at[0] - 70 * wk3.fs, wk3.at[1] - 420 * wk3.fs] }, R: { k: 1, to: [wk3.at[0] + 70 * wk3.fs, wk3.at[1] - 420 * wk3.fs] }, heldR: heldBox }] }); },
  '5|Workers losing their jobs': x => { const { t } = x, tl = tw(x, 'losing', .3);   // СРЕДНИЙ рабочая с коробкой у табельных часов: на «losing» часы на стене бьют конец смены (стрелка на 5), лицо sad
    const v = vf(x, FF, [330, 560, 1.45]), Wk = st(FF, 'worker5', [470, 900], { i: 1, face: 'worried', view: 'threeQuarter', facing: -1, look: [-.5, -.45] });
    Wk.keys = [[0, 'worried'], [tl + .05, 'sad']]; Wk.R = { k: 1, to: [Wk.at[0] + 40 * Wk.fs, Wk.at[1] - 400 * Wk.fs] }; Wk.L = { k: 1, to: [Wk.at[0] - 80 * Wk.fs, Wk.at[1] - 400 * Wk.fs] }; Wk.heldR = heldBox;
    const CK = [75, 445], ring = t > tl && t < tl + .6 ? 1 : 0;
    shot(x, FF, v, { cast: [Wk], back: (c, g) => { const P = g.S(CK), r = 44 * g.k(CK), mn = lerp(-.5, 0, ez(t, tl - .08, .12)) * Math.PI * 2 / 12;
      c.save(); c.translate(P[0], P[1]); c.fillStyle = '#efe6cc'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = Math.max(2, r * .07); c.stroke();
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.beginPath(); c.moveTo(Math.sin(a) * r * .8, -Math.cos(a) * r * .8); c.lineTo(Math.sin(a) * r * .92, -Math.cos(a) * r * .92); c.stroke(); }
      const hA = (5 / 12) * Math.PI * 2 - Math.PI / 2, mA = mn - Math.PI / 2; c.lineCap = 'round'; c.lineWidth = Math.max(2, r * .09); c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(hA) * r * .5, Math.sin(hA) * r * .5); c.stroke();
      c.lineWidth = Math.max(1.5, r * .06); c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(mA) * r * .78, Math.sin(mA) * r * .78); c.stroke(); c.restore();
      if (ring) { c.save(); c.strokeStyle = 'rgba(255,240,200,.85)'; c.lineWidth = 4; c.lineCap = 'round'; for (let k = 0; k < 3; k++) { const rr = r * (1.35 + k * .3 + ((t - tl) * 2) % .3); c.beginPath(); c.arc(P[0], P[1], rr, -.6, .6); c.stroke(); c.beginPath(); c.arc(P[0], P[1], rr, Math.PI - .6, Math.PI + .6); c.stroke(); } c.restore(); }
      txt(c, 'END OF SHIFT', P[0] + 0, P[1] + r * 1.55, Math.max(30, r * .42), CREAM, { max: 400, stroke: 5, sc: INK }); } }); },
  '5|because two Texans were buying metal': x => { const { t } = x, tb = tw(x, 'buying', 1.52);   // ОБЩИЙ офис Хантов (2,5D наезд): Банкер за столом и Херберт у стола — оба с трубками у уха, на «buying» кивают (happy)
    const c3 = vf(x, HO, [1110, 560, 1.45])   /* ближе: оба брата крупнее (ревью ведущего) */, nB = nod(t, tb - .05, 1), nH = nod(t, tb, -1);
    const B = sit(HO, 'bunker', 'desk', { face: 'calm', handset: 'R', handsetK: 1, look: nB.look, keys: [[0, 'smile'], [tb, 'happy']], sp: '' }); B.pose = { legs: [], dy: nB.dy * .5 }; delete B.R;
    const Hb = st(HO, 'herbert', [1320, 930], { face: 'smile', facing: -1, handset: 'L', handsetK: 1, look: [-.2 + nH.look[0], nH.look[1]], keys: [[0, 'smile'], [tb + .05, 'happy']], sp: '' }); Hb.pose = { dy: nH.dy };
    shot(x, HO, c3, { cast: [B, Hb] }); },
  '5|And Bunker?': x => { const { t } = x;   // КРУПНО Банкер за столом: читает бумаги, поднимает глаза к нам (calm) — медленный наезд
    const v = vf(x, HO, [925, 470, 1.48]), B = sit(HO, 'bunker', 'desk', { face: 'calm' }), up = ez(t, .25, .35);
    B.look = [0, lerp(.55, -.05, up)]; B.keys = [[0, 'calm']];
    shot(x, HO, v, { cast: [B] }); },   // бумаги — стопки на столе плейта
  '5|Bunker kept buying.': x => { const { ctx, t } = x, tb = tw(x, 'buying', .58);   // ОБЩИЙ Банкер в хранилище: на «buying» кран опускает на свободную полку ещё поддон слитков — удар, пыль (smug). BUT-акцент — ядро
    const v = vf(x, VA, [960, 600, 1.4]), B = st(VA, 'bunker', [850, 860], { face: 'smug', facing: 1, view: 'front', look: [-.5, -.3] });
    const PL = [1330, 790], drop = 1 - E.inCubic(clamp((t - (tb - .24)) / .24)), y = PL[1] - 520 * drop, hit = t > tb && t < tb + .35 ? 1 - (t - tb) / .35 : 0;
    B.view = 'threeQuarter'; B.look = [lerp(-.3, .6, ez(t, tb, .25)), -.1];
    B.keys = [[0, 'smug'], [tb + .05, 'delight']]; B.R = A.hand(t, [[0, null], [tb + .1, null], [tb + .4, [B.at[0] + 230 * B.fs, B.at[1] - 640 * B.fs]]]);
    shot(x, VA, v, { flat: true, cast: [B], items: [{ y: 780, draw: (c, r, g) => { const P = g.S([PL[0], y]), k = g.k(PL);
      contact(c, P[0], P[1] + 6 * k, 230 * k, 30 * k, .55 * (1 - drop));
      const top = P[1] - 150 * k; c.save(); c.strokeStyle = '#1a1c22'; c.lineWidth = Math.max(2, 5 * k); c.beginPath(); c.moveTo(P[0] - 150 * k, top); c.lineTo(P[0], top - 110 * k); c.lineTo(P[0] + 150 * k, top); c.moveTo(P[0], top - 110 * k); c.lineTo(P[0], -60); c.stroke();
      c.fillStyle = '#c8a040'; c.beginPath(); c.arc(P[0], top - 110 * k, 12 * k, 0, 7); c.fill(); c.stroke(); c.restore();
      ingotStack(c, P, 300 * k, 3, { lit: hit > .5 });
      if (hit > 0) { c.save(); c.fillStyle = `rgba(220,224,232,${.5 * hit})`; for (let i = 0; i < 8; i++) { const a = Math.PI * (i / 7), rr = (40 + 90 * (1 - hit)) * k; c.beginPath(); c.arc(P[0] + Math.cos(a) * rr * 1.6, P[1] - 6 * k - Math.sin(a) * rr * .4, 14 * k, 0, 7); c.fill(); } c.restore(); } } }] }); },
};
// надписи событий рисует постановка (табло, монитор, вывеска, ценник, газета); подписи мест и нижние трети — ядро
export const SKIP_PROPS = Object.fromEntries(Object.keys(SHOTS).map(k => [k, NOPROP]));
export const OVER = {};
export const FLASH = {};
