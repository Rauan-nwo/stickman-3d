// film/shots/ch00.js — постановка гл. 0 «The Bell». Ключ плана — 'глава|начало текста' (film/keys.js).
// Рисовальщик плана: x => {...}, x = { ctx, s, t, d, T, cam, camAt, solo, API }. Время — только слова (W_/W0), s.snap, s.ev (EV), s.whip.
// Ревью раунда 1 (REVIEW_1_ch0-2_8.md #1–#20, S1–S8, S11): предмет — в кисти (act.held, пальцы во вставках), колокол качается после удара,
// счёт падает в руки Даниэлы и читается на наезде, телефон и планшет — в кистях, вставка телефона «через плечо» (act.overShoulder),
// мониторы зала зеленеют на «Everyone», шаблоны #7/#9 (лист S-1: подпись на обложке, маркер в руке ведёт подсветку), #8 (штамп на цифре),
// #16 (название в 2 строки, печать EVIL на слове) — своей постановкой (шаблон ядра без вещей-плашек поверх кадра).
import { clamp, lerp, E, templates as TT, NOIR_FONT } from 'engine';
import { W, H, camView, toS, lerpView, glowSpot } from '../staging/common.js';
import * as NQ from '../staging/nasdaq.js';
import * as TR from '../staging/trading.js';
import * as SB from '../staging/starbase.js';
import * as HO from '../staging/host.js';
import * as PR from '../props.js';
import * as A from '../act.js';
import { gauss, W_, EV, shake, whipU } from './common.js';

const INK = '#141014';
// Дарио бьёт молотком в колокол: кисть — рукоять, головка у юбки колокола в момент удара ts (замах — удар .2 с — отскок)
function strike(t, ts) {
  const up = [1150, 548, -1.25], hit = [1187, 628, -.05], hold = [1166, 604, -.6];
  const u = t < ts - .2 ? 0 : t < ts ? E.inCubic((t - ts + .2) / .2) : 1, b = t > ts ? E.outCubic(clamp((t - ts) / .35)) : 0;
  const q = t <= ts ? up.map((v, i) => lerp(v, hit[i], u)) : hit.map((v, i) => lerp(v, hold[i], b));
  return { hand: [q[0], q[1]], a: q[2], hit: t > ts ? t - ts : -1 };
}
const mallet = st => A.held(x => PR.mallet(x, 0, 0, .41 / NQ.CFG.fs, 0), { abs: st.a, id: 'mallet' });
const bellA = (t, hits) => hits.reduce((s, h) => s + (t > h ? .07 * Math.sin((t - h) * 10) * Math.exp(-(t - h) * 2.4) : 0), 0);   // колокол качается и затухает
// Даниэла хлопает: кисти у груди сходятся и расходятся (ритм ~3 хлопка/с)
const clapping = (t, k = 1) => { const sep = 10 + 16 * Math.abs(Math.sin(t * 9.5)) * k, [x, y] = NQ.CFG.daniela, cy = y - 205; return { L: { k: 1, to: [x - sep, cy] }, R: { k: 1, to: [x + sep, cy] } }; };
// помощница: планшет в ОБЕИХ кистях (кисти по бокам планшета, у груди)
const AIDE = (screen, o = {}) => { const [x, y] = SB.CFG.aideNear, f = SB.CFG.aideNearFs, cy = y - 390 * f, hw = 74 * f;   // ревью 2: планшет у груди, кисти держат его за боковые края (видны из-за краёв, текст открыт)
  return { at: [x, y], fs: f, view: 'threeQuarter', facing: 1, L: { k: 1, to: [x + 22 * f - hw, cy] }, R: { k: 1, to: [x + 22 * f + hw, cy] },
    after: (c, out) => { const P = [(out.hl[0] + out.hr[0]) / 2, (out.hl[1] + out.hr[1]) / 2 - 8 * out.s];
      for (const q of [out.hl, out.hr]) { c.fillStyle = INK; c.beginPath(); c.arc(q[0], q[1], 12 * out.s, 0, Math.PI * 2); c.fill(); }
      PR.tablet(c, P[0], P[1], 138 * out.s, .02, screen); A.track(c, 'tablet', P, 'held'); }, ...o }; };
// телефон Маска в кисти, экраном к зрителю (реальный масштаб ×1.25 — читается экран)
// ревью 2: кисть держит телефон за РЕБРО сбоку (телефон смещён от кисти на полширины), экран открыт; side -1 — телефон левее кисти, 1 — правее
const sideGrip = (draw, side = -1, w = 44) => q => { q.save(); q.translate(-6, side * (w / 2 + 3)); draw(q); q.restore(); };
const phoneIn = (screen, a = -Math.PI / 2, side = -1) => A.held(sideGrip(A.PROP.phone(screen, 44, 92), side), { abs: a, id: 'phone' });
const flashes = (times) => (i, t) => Math.max(0, ...times[i].map(q => gauss(t, q, .04)));

// ---------- лист проспекта S-1 (шаблон документа без въезда, наезд — свой) ----------
const DOC = { pw: 820, ph: 1060, k: .8, rot: -.025 };
const docPt = (x, y) => { const c = Math.cos(DOC.rot), s = Math.sin(DOC.rot), u = (x - DOC.pw / 2) * DOC.k, w = (y - DOC.ph / 2) * DOC.k; return [W / 2 + u * c - w * s, H * .52 + u * s + w * c]; };
const docLineY = (i, size) => 300 + i * size * 1.6;
function docShot(ctx, t, o) { TT.document(ctx, t, { dur: 1e6, slideIn: .001, stampAt: 1e6, stamp: null, page: DOC.k, redact: 'faint', safe: true, head: 'filing', title: 'FORM S-1', org: 'ANTHROPIC, PBC', hlAt: 1e6, ...o }); }
// подсветка строки маркером (multiply), в координатах листа -> экран
function hiLine(ctx, i, size, w, k, col = 'rgba(247,190,60,.85)') { if (k <= 0) return; const y = docLineY(i, size), x0 = 62, x1 = 62 + (w + 18) * k;
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = col; ctx.beginPath(); [[x0, y - size * .85], [x1, y - size * .9], [x1, y + size * .25], [x0, y + size * .3]].forEach((q, j) => { const P = docPt(...q); j ? ctx.lineTo(...P) : ctx.moveTo(...P); }); ctx.closePath(); ctx.fill(); ctx.restore(); }
const textW = (s, size) => { const c = document.createElement('canvas').getContext('2d'); c.font = `bold ${size}px ${NOIR_FONT.type}`; return c.measureText(s).width; };
// штамп-оттиск (двойная рамка, разрядка): центр P, ширина w, k — удар (1.8 -> 1)
function stampAt(ctx, P, w, text, k, a = -.12, col = '#c22a24') { if (k <= 0) return; const sc = lerp(1.8, 1, E.inCubic(clamp(k))), h = w * .3;
  ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(a); ctx.scale(sc, sc); ctx.globalAlpha = clamp(k * 3) * .92; ctx.strokeStyle = col; ctx.lineWidth = w * .022; ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.lineWidth = w * .01; ctx.strokeRect(-w / 2 + w * .035, -h / 2 + w * .035, w - w * .07, h - w * .07); ctx.fillStyle = col; ctx.font = `900 ${Math.round(h * .5)}px Bahnschrift, 'Arial Black', sans-serif`;
  ctx.letterSpacing = `${Math.round(w * .015)}px`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, h * .04, w * .86); ctx.restore(); }

export const SHOTS = {
  '0|On Thursday, a record-breaking IPO': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(NQ.views.wide, cam, .3, .5), ts = EV(x, 2, W_(x, 'Thursday', .1));   // ОБЩИЙ студия биржи: на «Thursday» Дарио бьёт молотком в колокол (колокол качается), Даниэла хлопает; фотографы (голова, плечи, фотоаппарат у лица) снимают со вспышками
    const st = strike(t, ts);
    ctx.save(); shake(ctx, cam);
    NQ.stage(ctx, v, t, T, { solo, bellA: bellA(t, [ts]), dario: { keys: [[0, 'smile']], R: { k: 1, to: st.hand }, look: [.7, .1], heldR: mallet(st) }, daniela: { keys: [[0, 'smile']], look: [.3, -.1], ...clapping(t) },
      photogs: flashes([[.42, 1.15, 1.9], [.78, 1.55, 2.05]]), photogCam: true });   // ревью 3 (#1): у обоих фотографов фотоаппарат в кистях у лица, объектив и вспышка видны (не клякса)
    if (!solo && st.hit >= 0) { const P = toS(v, NQ.CFG.bellMouth); NQ.bellWave(ctx, P, st.hit, 40 * v.k); glowSpot(ctx, ...toS(v, NQ.CFG.bellRim), 90 * v.k, '255,236,170', .7 * Math.exp(-st.hit * 5)); }
    ctx.restore(); },
  '0|rang the bell in New York.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(NQ.views.bell, cam, .2, .5), ts = W_(x, 'bell', s.snap ?? EV(x, 0, .68));   // ВСТАВКА колокол: Дарио у колокола (плечо и голова слева), кисть с пальцами на рукояти; на «bell» второй удар — колокол качается, волна сдувает конфетти к камере
    const st = strike(t, ts);
    ctx.save(); shake(ctx, cam);
    const r = NQ.stage(ctx, v, t, T, { solo, bellA: bellA(t, [ts, ts - 2.6]), dario: { keys: [[0, 'smile']], R: { k: 1, to: st.hand }, look: [.8, .2], heldR: mallet(st) }, confetti: { blow: { t0: ts, at: toS(v, NQ.CFG.bellMouth) }, size: 1.2 }, confettiBack: false });
    if (r.D) A.handShape(ctx, r.D.hr, 12 * r.D.s, r.D.aR, 'fist', INK);
    if (!solo && st.hit >= 0) { NQ.bellWave(ctx, toS(v, NQ.CFG.bellMouth), st.hit, 80 * v.k); glowSpot(ctx, ...toS(v, NQ.CFG.bellRim), 150 * v.k, '255,236,170', .8 * Math.exp(-st.hit * 5)); }
    ctx.restore(); },
  '0|And some of that money is headed to a man': x => { const { ctx, t, T, cam, solo, s } = x, tm = W_(x, 'money', EV(x, 1, .58)), tc = Math.max(.3, tm - .12);   // СРЕДНИЙ Даниэла и Дарио под конфетти: листок, кружась, падает в руки Даниэлы; на «money» она переворачивает его — счёт $1,25 млрд в месяц; кадр наезжает на счёт
    const push = E.inOutCubic(clamp((t - tm - .12) / .45)), [nx, ny] = NQ.CFG.daniela, hold = [nx + 60, ny - 200];   // ревью 2: ловит у правого бока, ниже головы
    const v = camView(lerpView({ cx: nx + 90, cy: 560, k: 2.4 }, { cx: nx + 45, cy: 585, k: 3.7 }, push), { ...cam, z: Math.max(1, cam.z) }, .3, .2);   // средний с первого кадра (без отъезда ядра к общему)
    const u = clamp(t / tc), sw = E.inOutSine(clamp((u - .76) / .24)), fall = [lerp(nx + 170 + Math.sin(t * 7) * 18, hold[0], sw), lerp(250, hold[1], Math.pow(u, 1.6))];   // ревью 2: листок падает справа от Даниэлы (мимо головы) и только у груди уходит к ней в кисти
    const caught = t >= tc, inv = caught ? hold : fall, flip = E.inOutCubic(clamp((t - tm) / .3)), IW = 82;
    const reach = A.hand(t, [[tc - .3, null], [tc, [hold[0], hold[1] + 4]]]); let hands = null;
    ctx.save(); shake(ctx, cam);
    NQ.stage(ctx, v, t, T, { solo, dario: { keys: [[0, 'smile']], look: [-.6, -.2], R: { k: 1, to: [1128, 668] }, heldR: mallet({ a: -1.9 }) },   // ревью 2: молоток из #2 остаётся у Дарио в руке (опущен у бедра)
      daniela: { keys: [[0, 'smile'], [tm + .2, 'wow']], look: caught ? [0, .5] : [.4, -.6], ...(caught ? { L: { k: 1, to: [hold[0] - IW / 2 + 3, hold[1] + 4] }, R: { k: 1, to: [hold[0] + IW / 2 - 3, hold[1] + 4] } } : clapping(t, 1 - reach.k)),
        after: (c, out) => { if (!caught) return; hands = [out.hl, out.hr, out.s]; const P = toS(v, inv); PR.invoice(c, P[0], P[1], IW * v.k, -.03, flip, 1); for (const q of [out.hl, out.hr]) { c.fillStyle = INK; c.beginPath(); c.arc(q[0], q[1], 12 * out.s, 0, Math.PI * 2); c.fill(); } } },
      confetti: { size: 1.3, dens: 1.2 } });
    if (!solo && caught && hands && flip > .5) { const P = toS(v, inv); PR.invoice(ctx, P[0], P[1], IW * v.k, -.03, flip, 1); for (const q of hands.slice(0, 2)) { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(q[0], q[1], 12 * hands[2], 0, Math.PI * 2); ctx.fill(); } }   // счёт в кистях поверх конфетти — сумма читается целиком
    if (!solo && !caught) { const P = toS(v, inv); PR.invoice(ctx, P[0], P[1], IW * v.k, Math.sin(t * 5) * .5, 0, .35 + .65 * Math.abs(Math.sin(t * 6))); }
    A.track(ctx, 'invoice', toS(v, inv), caught ? 'held' : 'air');
    ctx.restore(); },
  "0|who called this company's AI evil.": x => { const { ctx, t, T, cam, solo, s } = x, te = W_(x, 'evil', EV(x, 1, 1.76));   // ОБЩИЙ силуэт у окна: Маск спиной; правая рука согнута (локоть виден сбоку), телефон в кисти перед лицом — выглядывает справа из-за головы, экран к нему (а значит и к нам через плечо); на «evil» экран вспыхивает красным EVIL, кадр наезжает через плечо на телефон
    const red = t > te ? Math.exp(-(t - te) * .6) : 0, push = E.inOutCubic(clamp((t - te - .02) / .35)), AT = SB.CFG.muskNear, FS = SB.CFG.muskNearFs;
    // точки фигуры (ед., от ступней; спиной к нам): центр головы, плечо, локоть, телефон (центр), кисть — у низа телефона
    const U = { head: [0, -776], r: 150, sh: [86, -560], el: [196, -470], ph: [178, -700], pw: 92 };
    const PHp = [AT[0] + U.ph[0] * FS, AT[1] + U.ph[1] * FS];
    const v = camView(lerpView({ cx: 700, cy: 585, k: 1.25 }, { cx: PHp[0] - 40, cy: PHp[1] + 20, k: 3.0 }, push), cam, .2, .25);
    const F = toS(v, AT), sc = FS * v.k, P = q => [F[0] + q[0] * sc, F[1] + q[1] * sc], pw = U.pw * sc, PC = P(U.ph);
    const scr = (q, w, h) => { q.fillStyle = red > .05 ? `rgb(${Math.round(70 + 170 * red)},18,22)` : '#1d3550'; q.fillRect(0, 0, w, h);
      if (red > .05) { q.fillStyle = '#fff'; q.font = `900 ${Math.round(w * .34)}px Bahnschrift, sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('EVIL', w / 2, h / 2, w * .9); }
      else { q.fillStyle = 'rgba(160,190,230,.5)'; for (let k = 0; k < 5; k++) q.fillRect(w * .12, h * (.2 + k * .13), w * (k % 2 ? .5 : .76), h * .05); } };
    ctx.save(); shake(ctx, cam);
    if (!solo) { SB.office(ctx, v, t, T, {});                                                   // плейт; телефон — ПЕРЕД героем (дальше от камеры): рисуется до силуэта, голова его частично закрывает
      ctx.save(); ctx.translate(PC[0], PC[1]); ctx.transform(.64, -.1, 0, 1, 0, 0); PR.phone(ctx, 0, 0, pw, .1, scr); ctx.restore(); A.track(ctx, 'phone', PC, 'held');   // ревью 3 (#4): экран повёрнут к герою (сжат по перспективе) — виден через плечо под углом, а не прямо в камеру
      glowSpot(ctx, PC[0], PC[1], 300 * sc, red > .05 ? '255,40,40' : '120,170,255', red > .05 ? .6 * red : .22);
      ctx.save(); ctx.globalAlpha = .5; ctx.fillStyle = '#0a0608'; ctx.beginPath(); ctx.ellipse(F[0], F[1] + 3 * sc, 140 * sc, 20 * sc, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }   // тень под ступнями
    const hU = [U.ph[0] - U.pw * .12, U.ph[1] + U.pw * .9];   // кисть (ед. фигуры): у низа телефона
    const arm = c => { c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#160d14'; c.lineWidth = 11; c.beginPath(); c.moveTo(...U.sh); c.lineTo(...U.el); c.lineTo(...hU); c.stroke();   // ctx в after — координаты фигуры (ед.)
      c.fillStyle = '#160d14'; c.beginPath(); c.arc(hU[0], hU[1], 13, 0, Math.PI * 2); c.fill(); c.restore(); };   // рука от плеча: локоть в сторону, кисть держит низ телефона
    const r = SB.office(ctx, v, t, T, { solo: true, muskSil: true, musk: { at: AT, fs: FS, view: 'back', facing: 1, keys: [[0, 'neutral']], mouth: 'flat', after: arm } });
    ctx.restore(); },
  '0|TRADER: Look at it go.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 985, cy: 452, k: 1.22 }, { ...cam, dy: 0 }, .2, .08), tg = W_(x, 'go', EV(x, 1, .42));   // ревью 2: тикер-лента целиком в кадре (наезд слабый, кадр ниже ленты не уходит)
      // СРЕДНИЙ два трейдера под тикер-лентой (по колено, головы в середине кадра): TRADER показывает вверх; на «go» лента прыгает зелёным, TRADER 2 плавно вскидывает руки над головой
    const up = t >= tg, pt = E.inOutCubic(clamp((t - .02) / .3)), hu = E.inOutCubic(clamp((t - tg) / .32)), P2 = [800, 1010], P1 = [1170, 1010], f = .6;
    ctx.save(); shake(ctx, cam);
    TR.floor(ctx, v, t, T, { solo, tick: { k: up ? 1 : 0, u: t - tg },
      t2: { at: P2, fs: f, keys: [[0, 'neutral'], [tg, 'happy']], look: [.2, -.8], R: { k: hu, to: [P2[0] + 175, P2[1] - 600 - 14 * Math.sin((t - tg) * 14) * hu] }, L: { k: hu, to: [P2[0] - 175, P2[1] - 600 + 14 * Math.sin((t - tg) * 14) * hu] } },   // руки вверх над головой, кисти трясутся
      t1: { at: P1, fs: f, keys: [[0, 'talk'], [tg + .1, 'happy']], look: [-.1, -.9], R: { k: pt, to: [P1[0] + 100, P1[1] - 520] }, L: { k: E.inOutCubic(clamp((t - tg - .05) / .3)), to: [P1[0] - 150, P1[1] - 570] } } });   // второй тоже радуется: вторая рука вверх
    ctx.restore(); },
  "0|TRADER 2: Who's buying?": x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .5, te = W_(x, 'Everyone', tw + .15), wu = whipU(t, tw);   // КРУПНО TRADER 2 оборачивается к нам: «Who's buying?» -> вип-пан к TRADER: «Everyone.» — мониторы зала за ним разом вспыхивают зелёным
    const va = camView(TR.views.cu2, { ...cam, dx: 0 }, .3, .4), vb = camView(TR.views.cu1, { ...cam, dx: 0 }, .3, .4), v = lerpView(va, vb, clamp(wu)), g = E.outCubic(clamp((t - te) / .1));
    const tv = A.turn(t, .05, { view: 'threeQuarter', facing: -1 }, { view: 'threeQuarter', facing: 1 }, 6 / 30);
    ctx.save(); shake(ctx, cam);
    TR.floor(ctx, v, t, T, { solo, blur: true, green: g, tick: { k: 1 },
      t2: { keys: [[0, 'surprised'], [tw, 'neutral']], ...tv, look: [tv.facing * .7, -.1] },
      t1: { keys: [[0, 'neutral'], [te, 'happy']], look: t < te ? [-.6, 0] : [0, -.1], R: { k: E.outBack(clamp((t - te) / .25)), to: [1290, 560] } } });
    if (!solo && t > te) { const k = Math.exp(-(t - te) * 3); for (const X of [380, 760, 1200, 1560]) glowSpot(ctx, X, 470, 260, '90,255,140', .28 * k + .06); }   // экраны за спиной вспыхнули зелёным
    ctx.restore(); },
  '0|MUSK: Up thirty-four percent.': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? 1.5, tj = W_(x, /^thirty/i, EV(x, 1, .22)), te = W_(x, 'evil', EV(x, 3, d * .85)), wu = whipU(t, tw);   // ВСТАВКА через плечо Маска: телефон в его кисти (пальцы держат корпус снизу, экран открыт), тикер ANT, на «thirty-four» +34% -> вип-пан к помощнице: она держит планшет двумя руками, Маск рядом смотрит в телефон; на «evil» — пост с красным словом на планшете
    const ev = E.outCubic(clamp((t - te) / .25)), push = E.inOutCubic(clamp((t - te + .1) / .5));
    const vPhone = camView(SB.views.phone, { ...cam, dx: 0 }, .2, .4), vAide = camView(lerpView({ cx: SB.CFG.aideNear[0] + 120, cy: 700, k: 2.1 }, { cx: SB.CFG.aideNear[0] + 10, cy: SB.CFG.aideNear[1] - 255, k: 3.3 }, push), { ...cam, dx: 0 }, .2, .4);   // ревью 2: наезд держит голову помощницы и планшет
    ctx.save(); shake(ctx, cam);
    if (wu < 1) { ctx.save(); ctx.translate(-W * clamp(wu), 0);
      if (!solo) { SB.office(ctx, vPhone, t, T, { blur: 6 });
        A.overShoulder(ctx, t, T, { C: SB.CAST.M, side: 'R', hand: [1180, 720], fs: 2.2, light: SB.CFG.light, grip: 'fist', held: A.held(sideGrip(A.PROP.phone(PR.tickerScreen({ k: clamp((t - tj) / .12) }), 44, 92), -1), { abs: -Math.PI / 2 - .06, id: 'phone', scale: 2.4 }) }); }
      if (!solo) TT.lowerThird(ctx, t, { name: 'Elon Musk', role: 'SpaceX, xAI', at: .02 * d, x: 860, point: null });   // подпись своей постановкой — без линии-выноски ядра (уезжает с панелью при вип-пане)
      ctx.restore(); }
    if (wu > 0) { ctx.save(); ctx.translate(W * (1 - clamp(wu)), 0);
      SB.office(ctx, vAide, t, T, { solo, aide: AIDE(PR.postScreen({ evilK: ev }), { keys: [[0, 'neutral']], look: [.4, .5] }),
        musk: { at: SB.CFG.muskNear, fs: SB.CFG.muskNearFs, view: 'threeQuarter', facing: 1, keys: [[0, 'smug']], look: [.55, 1], R: { k: 1, to: [SB.CFG.muskNear[0] + 63, SB.CFG.muskNear[1] - 217] },   // Рауан 23.11: кисть с телефоном у груди, как в #11 (434·fs над ступнями), рука не загибается из-за плеча   // уткнулся в телефон (как в #11–#12): ближняя рука, телефон у лица, взгляд в экран
          heldR: phoneIn((q, w, h) => { q.fillStyle = '#152438'; q.fillRect(0, 0, w, h); q.fillStyle = 'rgba(120,255,160,.6)'; q.fillRect(w * .1, h * .3, w * .8, h * .1); }, -Math.PI / 2 + .3, 1) } });
      ctx.restore(); }
    ctx.restore(); },
  '0|MUSK: That was February.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView({ cx: 345, cy: 610, k: 4.3 }, cam, .2, .5), tf = W_(x, 'February', EV(x, 1, .2)), sh = gauss(t, tf + .18, .13);   // КРУПНО Маск ухмыляется, не отрывая взгляда от телефона у груди; на «February» пожимает плечом (плечо и кисть с телефоном подскакивают)
    const [mx, my] = SB.CFG.musk;   // ревью 2: взгляд вниз в телефон весь план; пожатие — плечи/корпус вверх, голова к плечу, свободная кисть раскрывается ладонью вверх (~8 кадров)
    ctx.save(); shake(ctx, cam);
    SB.office(ctx, v, t, T, { solo, blur: 3, musk: { view: 'threeQuarter', facing: 1, keys: [[0, 'smug']], look: [.55, 1], tilt: .16 * sh, lean: -.05 * sh, pose: { dy: -26 * sh }, R: { k: 1, to: [mx + 44, my - 152 - 10 * sh] },   // ревью 3: кисть с телефоном ниже плеча (у груди) — рука не складывается вдвое через голову
      L: { k: sh, to: [mx - 92, my - 150] },
      heldR: phoneIn((q, w, h) => { q.fillStyle = '#152438'; q.fillRect(0, 0, w, h); q.fillStyle = 'rgba(120,255,160,.6)'; q.fillRect(w * .1, h * .3, w * .8, h * .1); }, -Math.PI / 2 + .3, 1) } });
    ctx.restore(); },
  '0|AIDE: And now?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .45, tr = W_(x, 'rent', EV(x, 0, d * .8)), wu = whipU(t, tw);   // ОБЩИЙ у окна: помощница с планшетом ждёт -> вип-пан к Маску крупно (голова и телефон у груди): на «rent» на экране падает уведомление PAYMENT RECEIVED, он ухмыляется
    const AT = SB.CFG.muskNear, FS = SB.CFG.muskNearFs, HP = [AT[0] + 63, AT[1] - 217], n = E.outCubic(clamp((t - tr) / .2)), push = E.inOutCubic(clamp((t - tr - .05) / .4));
    const va = camView({ cx: SB.CFG.aideNear[0] + 40, cy: 700, k: 2.2 }, { ...cam, dx: 0 }, .2, .3), vb = camView(lerpView({ cx: AT[0] + 80, cy: AT[1] - 330, k: 3.6 }, { cx: AT[0] + 80, cy: AT[1] - 318, k: 3.8 }, push), { ...cam, dx: 0 }, .2, .3), v = lerpView(va, vb, clamp(wu));
    ctx.save(); shake(ctx, cam);
    const r = SB.office(ctx, v, t, T, { solo, aide: AIDE(PR.postScreen({ evilK: 1 }), { keys: [[0, 'neutral']], look: [.8, -.1] }),
      musk: { at: AT, fs: FS, view: 'threeQuarter', facing: 1, keys: [[0, 'neutral'], [tr, 'smug']], look: [.55, 1], R: { k: 1, to: HP },   // ближняя рука, кисть сбоку телефона, взгляд в экран (как в #11)
        heldR: phoneIn((q, w, h) => { q.fillStyle = '#152438'; q.fillRect(0, 0, w, h); q.fillStyle = 'rgba(160,190,230,.45)'; for (let k = 0; k < 6; k++) q.fillRect(w * .1, h * (.35 + k * .1), w * (k % 2 ? .55 : .8), h * .04); PR.notifyBanner(q, w, h, 'PAYMENT RECEIVED', n); }, -Math.PI / 2 + .3, 1) } });
    if (!solo && r.M && n > 0) glowSpot(ctx, r.M.hr[0], r.M.hr[1] - 50 * r.M.s, 200 * r.M.s, '120,255,170', .35 * n * Math.exp(-(t - tr) * 2));
    ctx.restore(); },
  // ---------- шаблоны своей постановкой ----------
  '0|Anthropic, the maker of Claude,': x => { const { ctx, t, s } = x, tc = W_(x, 'Claude', EV(x, 1, 1.52));   // ШАБЛОН обложка S-1: на «Claude» под «ANTHROPIC, PBC» печатается «MAKER OF CLAUDE» тем же шрифтом, на самой обложке; строки проспекта
    const sub = 'MAKER OF CLAUDE', n = Math.max(0, Math.min(sub.length, Math.floor((t - tc) / .03)));
    const z = 1 + .05 * E.inOutSine(clamp(t / x.d)); ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);   // ревью 2: медленный наезд; без строк-заглушек
    docShot(ctx, t, { size: 40, lines: [sub.slice(0, n), '', 'PRELIMINARY PROSPECTUS', 'Class A Common Stock', 'Proposed Nasdaq symbol: ANT'] }); ctx.restore(); },
  '0|And its own filing says it will spend up to a': x => { const { ctx, t, s, d } = x, th = W_(x, 'hundred', EV(x, 1, 2.24)), tm = W_(x, 'Musk', EV(x, 2, 5.42)), size = 46;   // ШАБЛОН строка S-1: рука ведущего ведёт маркер-хайлайтер по строке «up to $120.5 billion»; на «hundred» кадр ныряет в цифру; на «Musk» загорается строка PAYEE: SPACEX
    const lines = ['SpaceX.AI LLC …', 'up to $120.5 billion', '', 'PAYEE: SPACEX'], w1 = textW(lines[1], size), w3 = textW(lines[3], size);
    const h1 = E.inOutSine(clamp((t - .35) / 1.4)), h3 = E.inOutSine(clamp((t - tm + .05) / .6)), dive = E.inOutCubic(clamp((t - th) / .5)), F = docPt(62 + w1 * .62, docLineY(1, size) - 14);
    const z = lerp(1, 2.3, dive);
    ctx.save(); ctx.translate(F[0], F[1]); ctx.scale(z, z); ctx.translate(-F[0] + (W / 2 - F[0]) * dive / z, -F[1] + (H / 2 - F[1]) * dive / z);
    docShot(ctx, t, { size, lines });
    hiLine(ctx, 1, size, w1, h1); hiLine(ctx, 3, size, w3, h3, 'rgba(255,120,90,.8)');
    // кисть ведущего с маркером: кончик — на правом конце подсветки; после строки рука уходит вниз-вправо
    const tip = docPt(62 + (w1 + 18) * h1, docLineY(1, size) - size * .3), ks = 5.4, ang = -2.35, len = 65 * ks, g = [tip[0] - Math.cos(ang) * len, tip[1] - Math.sin(ang) * len];
    const hk = A.hand(t, [[0, [g[0] + 500, H + 300]], [.35, g], [1.75, g], [2.2, [g[0] + 700, H + 500]]]);
    const hp = t > .35 && t < 1.75 ? g : hk.to;
    if (t < 2.2) HO.hostArm(ctx, { sh: [hp[0] + 650, hp[1] + 1150], hand: hp, k: ks, grip: 'fist', held: A.held(A.PROP.marker('#f2b83a', 64), { abs: ang, id: 'marker' }) });
    // ревью 2: строку PAYEE тоже ведёт маркер в кисти (красный хайлайтер) — рука возвращается к «Musk», ведёт подсветку и уходит
    // ревью 3 (#9): вторая рука рисуется в уже увеличенном кадре (z) — масштаб руки делим на z, угол положе: кисть с маркером в кадре, как у первой
    const ks3 = ks / z, ang3 = -2.75, len3 = 65 * ks3;
    const tip3 = docPt(62 + (w3 + 18) * h3, docLineY(3, size) - size * .3), g3 = [tip3[0] - Math.cos(ang3) * len3, tip3[1] - Math.sin(ang3) * len3];
    const g30 = (() => { const q = docPt(62, docLineY(3, size) - size * .3); return [q[0] - Math.cos(ang3) * len3, q[1] - Math.sin(ang3) * len3]; })();
    const hk3 = A.hand(t, [[tm - .6, [g30[0] + 500 / z, g30[1] + 600 / z]], [tm - .05, g30]]), hk3b = A.hand(t, [[tm + .55, g3], [tm + 1.0, [g3[0] + 700 / z, g3[1] + 600 / z]]]);
    const hp3 = t < tm - .05 ? hk3.to : t < tm + .55 ? g3 : hk3b.to;
    if (t > tm - .6 && t < tm + 1.0) HO.hostArm(ctx, { sh: [hp3[0] + 650 / z, hp3[1] + 1150 / z], hand: hp3, k: ks3, grip: 'fist', held: A.held(A.PROP.marker('#ef6a4c', 64), { abs: ang3, id: 'marker2' }) });
    if (t > tm) glowSpot(ctx, ...docPt(200, docLineY(3, size) - 14), 260, '255,140,100', .35 * Math.exp(-(t - tm) * 2));
    ctx.restore(); },
  '0|— (без голоса, музыка)': x => { const { ctx, t, d } = x;   // НАЗВАНИЕ ролика в 2 строки крупно; на слове «Evil» — красная печать EVIL прямо на нём
    const L1 = 'How Elon Musk Got Paid', L2 = 'by the Company He Called Evil', size = 86, font = `600 ${size}px 'Bodoni Moda', 'Bodoni MT', Georgia, serif`;
    const g = ctx.createRadialGradient(W / 2, -H * .1, 0, W / 2, H * .3, W * .8); g.addColorStop(0, '#2a2418'); g.addColorStop(1, '#0a090d'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const cone = ctx.createLinearGradient(0, 0, 0, H * .85); cone.addColorStop(0, 'rgba(255,214,140,.16)'); cone.addColorStop(1, 'rgba(255,214,140,0)'); ctx.fillStyle = cone; ctx.beginPath(); ctx.moveTo(W * .42, -10); ctx.lineTo(W * .58, -10); ctx.lineTo(W * .86, H * .9); ctx.lineTo(W * .14, H * .9); ctx.closePath(); ctx.fill();
    const z = 1 + .03 * t / d; ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    ctx.font = font; ctx.letterSpacing = '3px'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    const lines = [[L1, H * .42], [L2, H * .58]]; let evilP = null;
    lines.forEach(([L, y], li) => { const tw = ctx.measureText(L).width; let px = W / 2 - tw / 2;
      const eI = li === 1 ? L.indexOf('Evil') : -1, stamped = t >= d * .5 + .1;   // ревью 2: печать EVIL и есть слово — после удара буквы «Evil» под ней не рисуются (не каша из двух слов)
      for (let i = 0; i < L.length; i++) { const ch = L[i], cw = ctx.measureText(ch).width, k = E.outCubic(clamp((t - .12 - (li * L1.length + i) * .012) / .3));
        if (k > 0 && !(stamped && eI >= 0 && i >= eI && i < eI + 4)) { ctx.globalAlpha = k; const yy = y + 26 * (1 - k); ctx.fillStyle = 'rgba(20,32,70,.9)'; ctx.fillText(ch, px + 5, yy + 6); ctx.fillStyle = '#f1e6cc'; ctx.fillText(ch, px, yy); ctx.globalAlpha = 1; }
        px += cw; }
      const ul = E.outCubic(clamp((t - .5 - li * .15) / .5)); ctx.fillStyle = '#f2a94e'; ctx.fillRect(W / 2 - tw / 2 * ul, y + size * .62, tw * ul, 3);
      if (li === 1) { const pre = ctx.measureText(L.slice(0, L.indexOf('Evil'))).width, ew = ctx.measureText('Evil').width; evilP = [W / 2 - tw / 2 + pre + ew / 2, y, ew]; } });
    ctx.letterSpacing = '0px';
    if (evilP) stampAt(ctx, [evilP[0], evilP[1] + 4], evilP[2] * 1.9, 'EVIL', clamp((t - d * .5) / .12), -.1);
    ctx.restore(); },
};
// #8 цифра — у ядра; штамп RECORD IPO — своей постановкой: падает с ударом НА угол цифры (не плашка сбоку)
export const OVER = {
  '0|raised eighty-one billion dollars,': (ctx, s, t) => { const tr = (s.ev || []).find(e => e.p === 1)?.t ?? 2.38; stampAt(ctx, [1530, 430], 360, 'RECORD IPO', clamp((t - tr + .05) / .12), -.13); },
};
// вещи, которые уже нарисованы в кадре (табличка ядра не дублирует)
export const SKIP_PROPS = { '0|And some of that money is headed to a man': /INVOICE/, "0|who called this company's AI evil.": /EVIL/, '0|TRADER: Look at it go.': /ANT/,
  '0|MUSK: Up thirty-four percent.': /\+34%|^lower:/, '0|AIDE: And now?': /PAYMENT/, '0|Today, they rent his computers.': /LEASED/, '0|raised eighty-one billion dollars,': /RECORD/,
  '0|Anthropic, the maker of Claude,': /MAKER/, '0|And its own filing says it will spend up to a': /SpaceX|PAYEE/ };
// вспышки фотографов рисует постановка (у фотоаппаратов в кадре) — общая вспышка ядра выключена
export const FLASH = { '0|On Thursday, a record-breaking IPO': false };
