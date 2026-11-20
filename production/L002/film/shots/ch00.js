// film/shots/ch00.js — постановка гл. 0 «The Bell» (владелец: ведущий агент). Ключ плана — 'глава|начало текста' (film/keys.js).
// Рисовальщик плана: x => {...}, x = { ctx, s, t, d, T, cam, camAt, solo, API }. Время — только слова (W_/W0), s.snap, s.ev (EV), s.whip.
// Шаблоны (#7 обложка S-1, #8 цифра, #9 строка проспекта, #13 пост X, #15 карточка, #16 название) — у аниматика без изменений.
// #14 (3D ряд стоек) — пока прокси аниматика: нативную сцену Colossus делает 3D-агент (clips3d/ch00.js).
import { clamp, lerp, E } from 'engine';
import { W, H, camView, toS, lerpView, cover, sleeveIn, glowSpot, soft } from '../staging/common.js';
import { person } from '../chars_L2.js';
import * as NQ from '../staging/nasdaq.js';
import * as TR from '../staging/trading.js';
import * as SB from '../staging/starbase.js';
import * as PR from '../props.js';
import { inOutExpo, gauss, env, W_, W0, EV, shake, whipU, WHIP_DUR } from './common.js';

// Дарио бьёт молотком в колокол: кисть — ручка молотка, головка у юбки колокола (CFG.bellRim) в момент удара ts.
// Замах: до ts−.2 молоток поднят, удар за .2 с, отскок .35 с и рука держит молоток у колокола.
function strike(t, ts) {
  const up = [1146, 548, -1.25], hit = [1176, 632, -.12], hold = [1160, 605, -.6], R = NQ.CFG.bellRim;
  const u = t < ts - .2 ? 0 : t < ts ? E.inCubic((t - ts + .2) / .2) : 1, b = t > ts ? E.outCubic(clamp((t - ts) / .35)) : 0;
  const q = t <= ts ? up.map((v, i) => lerp(v, hit[i], u)) : hit.map((v, i) => lerp(v, hold[i], b));
  return { hand: [q[0], q[1]], a: q[2], hit: t > ts ? t - ts : -1, R };
}
const darioWith = (v, st) => ({ R: { k: 1, to: st.hand }, look: [.7, .1], heldR: (c, P) => PR.mallet(c, P[0], P[1], .41 * v.k, st.a) });
// Даниэла хлопает: кисти у груди сходятся и расходятся (ритм ~3 хлопка/с)
const clapping = (t, k = 1) => { const sep = 10 + 16 * Math.abs(Math.sin(t * 9.5)) * k, [x, y] = NQ.CFG.daniela, cy = y - 205; return { L: { k: 1, to: [x - sep, cy] }, R: { k: 1, to: [x + sep, cy] } }; };
// помощница рядом с Маском: кисти у груди держат планшет (точки плейта от её ступней)
const AIDE = (o = {}) => { const [x, y] = SB.CFG.aideNear, f = SB.CFG.aideNearFs; return { at: [x, y], fs: f, view: 'threeQuarter', facing: 1, L: { k: 1, to: [x - 80 * f, y - 350 * f] }, R: { k: 1, to: [x + 80 * f, y - 350 * f] }, heldR: () => {}, ...o }; };
const flashes = (times) => (i, t) => Math.max(0, ...times[i].map(q => gauss(t, q, .045)));

export const SHOTS = {
  '0|On Thursday, a record-breaking IPO': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(NQ.views.wide, cam, .3, .5), ts = EV(x, 2, W_(x, 'Thursday', .1));   // ОБЩИЙ студия биржи: Дарио у колокола бьёт молотком на «Thursday», Даниэла у трибуны хлопает, фотографы на переднем плане снимают со вспышками
    const st = strike(t, ts);
    ctx.save(); shake(ctx, cam);
    NQ.stage(ctx, v, t, T, { solo, dario: { keys: [[0, 'smile']], ...darioWith(v, st) }, daniela: { keys: [[0, 'smile']], look: [.3, -.1], ...clapping(t) },
      photogs: flashes([[.42, 1.3, 1.95], [.82, 1.62]]) });
    if (!solo && st.hit >= 0) { const P = toS(v, NQ.CFG.bellMouth); NQ.bellWave(ctx, P, st.hit, 40 * v.k); glowSpot(ctx, ...toS(v, st.R), 90 * v.k, '255,236,170', .7 * Math.exp(-st.hit * 5)); }
    ctx.restore(); },
  '0|rang the bell in New York.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(NQ.views.bell, cam, .2, .5), ts = W_(x, 'bell', s.snap ?? EV(x, 0, .68));   // ВСТАВКА колокол: рука Дарио (синий свитер) входит слева с молотком; на «bell» второй удар — волна звука сдувает конфетти к камере
    if (solo) return; const st = strike(t, ts), k = v.k * .42, P = toS(v, st.hand);
    ctx.save(); shake(ctx, cam);
    NQ.stage(ctx, v, t, T, { confetti: { blow: { t0: ts, at: toS(v, NQ.CFG.bellMouth) }, size: 1.2 }, confettiBack: false });
    sleeveIn(ctx, P, [P[0] - 520, H + 140], 2.6 * k, ['#4c5e86', '#2c3a5c', '#141c30'], null, (c, Q) => PR.mallet(c, Q[0], Q[1], .41 * v.k, st.a));
    if (st.hit >= 0) { NQ.bellWave(ctx, toS(v, NQ.CFG.bellMouth), st.hit, 80 * v.k); glowSpot(ctx, ...toS(v, st.R), 150 * v.k, '255,236,170', .8 * Math.exp(-st.hit * 5)); }
    ctx.restore(); },
  '0|And some of that money is headed to a man': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(NQ.views.mid, cam, .3, .5), tm = W_(x, 'money', EV(x, 1, .58));   // СРЕДНИЙ дождь конфетти: Дарио и Даниэла аплодируют; из конфетти выпадает листок — на «money» переворачивается: счёт $1,25 млрд в месяц, получатель закрыт полосой
    ctx.save(); shake(ctx, cam);
    NQ.stage(ctx, v, t, T, { solo, dario: { keys: [[0, 'smile']], look: [-.2, -.4], L: { k: 1, to: [1068, 600 + 8 * Math.sin(t * 9.5)] }, R: { k: 1, to: [1092, 600 - 8 * Math.sin(t * 9.5)] } },
      daniela: { keys: [[0, 'smile']], look: [.4, -.5], ...clapping(t) }, confetti: { size: 1.3, dens: 1.2 } });
    if (!solo) { const u = clamp(t / Math.max(.2, tm)), fx = lerp(W * .6, W * .48, E.outCubic(u)), fy = lerp(-120, H * .66, E.outCubic(u)) + Math.sin(t * 3) * 10 * (t > tm ? 1 : 0),
        wv = lerp(160, 620, E.inOutCubic(u)), flip = E.inOutCubic(clamp((t - tm) / .28)), tumble = t < tm ? Math.sin(t * 8) * .5 + .5 : 1;
      PR.invoice(ctx, fx, fy, wv, lerp(.6, -.05, E.outCubic(u)), flip, lerp(.35, 1, Math.max(flip, 1 - tumble * .6))); }
    ctx.restore(); },
  "0|who called this company's AI evil.": x => { const { ctx, t, T, cam, solo, s } = x, te = W_(x, 'evil', EV(x, 1, 1.76));   // ОБЩИЙ силуэт у окна: Маск спиной у окна с ракетой на закате (близко к камере, ~половина кадра), телефон у лица экраном к нам; на «evil» экран вспыхивает красным EVIL и кадр наезжает на телефон
    const red = t > te ? Math.exp(-(t - te) * .6) : 0, push = E.inOutCubic(clamp((t - te - .02) / .35)), AT = SB.CFG.muskNear, FS = SB.CFG.muskNearFs, HP = [AT[0] + 78, AT[1] - 350];
    const PH = [HP[0] - 2, HP[1] - 36 * FS], v = camView(lerpView({ cx: 700, cy: 585, k: 1.25 }, { cx: PH[0] - 20, cy: PH[1] + 10, k: 3.4 }, push), cam, .2, .25);   // голова-силуэт целиком в кадре
    ctx.save(); shake(ctx, cam);
    const r = SB.office(ctx, v, t, T, { solo, muskSil: true, musk: { at: AT, fs: FS, view: 'back', facing: 1, keys: [[0, 'neutral']], R: { k: 1, to: HP }, mouth: 'flat' } });
    if (r.M) { const sc = r.M.s, P = r.M.hr;   // телефон ПОСЛЕ силуэта (внутри силуэта он заливался тёмным); кисть-точка поверх нижнего края
      PR.phone(ctx, P[0] - 2 * sc, P[1] - 36 * sc, 70 * sc, .08, (q, w, h) => { q.fillStyle = red > .05 ? `rgb(${Math.round(70 + 170 * red)},18,22)` : '#1d3550'; q.fillRect(0, 0, w, h);
        if (red > .05) { q.fillStyle = '#fff'; q.font = `900 ${Math.round(w * .34)}px Bahnschrift, sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('EVIL', w / 2, h / 2, w * .9); }
        else { q.fillStyle = 'rgba(160,190,230,.5)'; for (let k = 0; k < 5; k++) q.fillRect(w * .12, h * (.2 + k * .13), w * (k % 2 ? .5 : .76), h * .05); } });
      ctx.fillStyle = '#160d14'; ctx.beginPath(); ctx.arc(P[0], P[1], 12 * sc, 0, Math.PI * 2); ctx.fill();
      if (!solo) glowSpot(ctx, P[0], P[1] - 36 * sc, 240 * sc, red > .05 ? '255,40,40' : '120,170,255', red > .05 ? .55 * red : .18); }
    ctx.restore(); },
  '0|TRADER: Look at it go.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(TR.views.mid2, cam, .2, .25), tg = W_(x, 'go', EV(x, 1, .42));   // СРЕДНИЙ два трейдера под тикер-лентой (по пояс): TRADER показывает вверх; на «go» лента прыгает зелёным «ANT $83.00 → $111.50», TRADER 2 вскидывает руки
    const up = t >= tg, pt = E.outBack(clamp((t - .05) / .3)), hu = E.outBack(clamp((t - tg) / .3));
    ctx.save(); shake(ctx, cam);
    TR.floor(ctx, v, t, T, { solo, tick: { k: up ? 1 : 0, u: t - tg },
      t2: { keys: [[0, 'neutral'], [tg, 'happy']], look: [.2, -.8], R: { k: hu, to: [850, 570] }, L: { k: hu, to: [730, 570] } },
      t1: { keys: [[0, 'talk'], [tg + .1, 'happy']], look: [-.1, -.9], R: { k: pt, to: [1250, 560] } } });
    ctx.restore(); },
  "0|TRADER 2: Who's buying?": x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .5, te = W_(x, 'Everyone', tw + .15), wu = whipU(t, tw);   // КРУПНО TRADER 2 оборачивается: «Who's buying?» -> вип-пан со смазом к TRADER: «Everyone.» — на «Everyone» все мониторы зала разом зелёные
    const va = camView(TR.views.cu2, { ...cam, dx: 0 }, .3, .4), vb = camView(TR.views.cu1, { ...cam, dx: 0 }, .3, .4), v = lerpView(va, vb, clamp(wu)), g = E.outCubic(clamp((t - te) / .12));
    ctx.save(); shake(ctx, cam);
    TR.floor(ctx, v, t, T, { solo, blur: true, green: g, tick: { k: 1 },
      t2: { keys: [[0, 'surprised'], [tw, 'neutral']], turn: lerp(0, .35, E.inOutCubic(clamp(t / .4))), look: [.8, -.1] },
      t1: { keys: [[0, 'neutral'], [te, 'happy']], look: t < te ? [-.6, 0] : [0, -.1], R: { k: E.outBack(clamp((t - te) / .25)), to: [1290, 560] } } });
    ctx.restore(); },
  '0|MUSK: Up thirty-four percent.': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? 1.5, tj = W_(x, /^thirty/i, EV(x, 1, .22)), te = W_(x, 'evil', EV(x, 3, d * .85)), wu = whipU(t, tw);   // ВСТАВКА телефон в руке Маска: тикер ANT, на «thirty-four» прыжок +34% (подпись ELON MUSK — ядро) -> вип-пан к помощнице с планшетом; на «evil» на планшете пост с красным словом
    const ev = E.outCubic(clamp((t - te) / .25)), push = E.inOutCubic(clamp((t - te + .1) / .5));
    const vPhone = camView(SB.views.phone, { ...cam, dx: 0 }, .2, .4), vAide = camView(lerpView({ cx: SB.CFG.aideNear[0] + 120, cy: 700, k: 2.1 }, { cx: SB.CFG.aideNear[0], cy: SB.CFG.aideNear[1] - 152, k: 6 }, push), { ...cam, dx: 0 }, .2, .4);   // помощница у окна, справа в кадре Маск (двухплан); на «evil» — вставка: только планшет и кисти, голова целиком вне кадра
    ctx.save(); shake(ctx, cam);
    if (wu < 1) { ctx.save(); ctx.translate(-W * clamp(wu), 0);
      if (!solo) { SB.office(ctx, vPhone, t, T, { blur: 6 });   // ЧЕРЕЗ ПЛЕЧО: затылок, плечо и пиджак Маска в правом нижнем углу (размыты — передний план), его рука держит телефон
        const OV = { cx: W / 2, cy: H / 2, k: 1 }, FS = 2.2, AT = [1860, 2186];
        const HAND = [1330, 690];
        soft(ctx, 2.5, c => { const r = person(c, OV, t, T, { C: SB.CAST.M, at: AT, fs: FS, view: 'back', facing: -1, keys: [[0, 'neutral']], light: SB.CFG.light, mouth: 'flat' }); x.__ots = r;
          const sh = [r.head[0] - 150 * r.s, r.head[1] + 200 * r.s];   // ближнее плечо -> рукав пиджака к кисти с телефоном
          sleeveIn(c, [HAND[0] + 20, HAND[1] + 14], sh, 4.6, ['#4a4a52', '#26262e', '#0c0c10'], '#f6f4f0'); }, 1, .55);
        const r = x.__ots; if (r) { const P = HAND, sc = r.s; PR.phone(ctx, P[0] - 60 * sc, P[1] - 60 * sc, 110 * sc, -.06, PR.tickerScreen({ k: clamp((t - tj) / .12) })); ctx.fillStyle = '#141014'; ctx.beginPath(); ctx.arc(P[0], P[1], 12 * sc, 0, Math.PI * 2); ctx.fill(); } }
      ctx.restore(); }
    if (wu > 0) { ctx.save(); ctx.translate(W * (1 - clamp(wu)), 0);
      SB.office(ctx, vAide, t, T, { solo, aide: AIDE({ keys: [[0, 'neutral']], look: [.5, -.1],
        heldL: (c, P, sc) => PR.tablet(c, P[0] + 80 * sc, P[1] - 50 * sc, 190 * sc, .02, PR.postScreen({ evilK: ev })) }),   // планшет в обеих руках: кисти-точки поверх его боковых краёв
        musk: { at: SB.CFG.muskNear, fs: SB.CFG.muskNearFs, view: 'threeQuarter', facing: -1, keys: [[0, 'smug']], look: [-.4, .5], R: { k: 1, to: [SB.CFG.muskNear[0] - 30, SB.CFG.muskNear[1] - 262] },
          heldR: (c, P, sc) => PR.phone(c, P[0], P[1] - 40 * sc, 70 * sc, .05, (q, w, h) => { q.fillStyle = '#152438'; q.fillRect(0, 0, w, h); }) } });
      ctx.restore(); }
    ctx.restore(); },
  '0|MUSK: That was February.': x => { const { ctx, t, T, cam, solo, s } = x, v = camView(SB.views.muskCu, cam, .2, .5), tf = W_(x, 'February', EV(x, 1, .2)), sh = gauss(t, tf + .12, .12);   // КРУПНО Маск ухмыляется, не отрываясь от телефона; на «February» пожимает плечом
    ctx.save(); shake(ctx, cam);
    SB.office(ctx, v, t, T, { solo, blur: 3, musk: { view: 'threeQuarter', facing: 1, keys: [[0, 'smug']], look: [.45, .85], tilt: .06 * sh, pose: { dy: -10 * sh }, R: { k: 1, to: [372, 700 - 14 * sh] },
      heldR: (c, P, sc) => { c.save(); c.translate(P[0], P[1] - 34 * sc); c.rotate(-.25); c.fillStyle = '#0e0e12'; c.beginPath(); c.roundRect(-24 * sc, -48 * sc, 48 * sc, 96 * sc, 8 * sc); c.fill(); c.lineWidth = 2 * sc; c.strokeStyle = '#3a3a44'; c.stroke(); c.restore(); } } });
    ctx.restore(); },
  '0|AIDE: And now?': x => { const { ctx, t, T, cam, solo, s, d } = x, tw = s.whip?.t ?? d * .45, tr = W_(x, 'rent', EV(x, 0, d * .8)), wu = whipU(t, tw);   // ОБЩИЙ окно с ракетой, вип-пан: помощница с планшетом рядом с Маском у окна ждёт -> вип к Маску (близко к камере); на «rent» на телефоне падает уведомление PAYMENT RECEIVED и кадр наезжает на экран
    const AT = SB.CFG.muskNear, FS = SB.CFG.muskNearFs, HP = [AT[0] + 42, AT[1] - 180], PH = [HP[0] + 2, HP[1] - 40 * FS]   /* телефон у пояса: на наезде голова целиком вне кадра */, n = E.outCubic(clamp((t - tr) / .2)), push = E.inOutCubic(clamp((t - tr - .05) / .35));
    const va = camView({ cx: SB.CFG.aideNear[0] + 40, cy: 700, k: 2.2 }, { ...cam, dx: 0 }, .2, .3), vb = camView(lerpView({ cx: SB.CFG.muskNear[0] - 40, cy: 660, k: 1.6 }, { cx: PH[0], cy: PH[1] + 22, k: 6.4 }, push), { ...cam, dx: 0 }, .2, .3), v = lerpView(va, vb, clamp(wu));
    ctx.save(); shake(ctx, cam);
    const r = SB.office(ctx, v, t, T, { solo, aide: AIDE({ keys: [[0, 'neutral']], look: [.8, -.1], heldL: (c, P, sc) => PR.tablet(c, P[0] + 80 * sc, P[1] - 40 * sc, 150 * sc, .05, PR.postScreen({ evilK: 1 })) }),
      musk: { at: AT, fs: FS, view: 'threeQuarter', facing: -1, keys: [[0, 'neutral'], [tw + .3, 'smug']], look: [.4, .55], R: { k: 1, to: HP },
        heldR: (c, P, sc) => PR.phone(c, P[0] + 2 * sc, P[1] - 40 * sc, 70 * sc, .05, (q, w, h) => { q.fillStyle = '#152438'; q.fillRect(0, 0, w, h); q.fillStyle = 'rgba(160,190,230,.45)'; for (let k = 0; k < 6; k++) q.fillRect(w * .1, h * (.35 + k * .1), w * (k % 2 ? .55 : .8), h * .04); PR.notifyBanner(q, w, h, 'PAYMENT RECEIVED', n); }) } });
    if (!solo && r.M && n > 0) glowSpot(ctx, r.M.hr[0], r.M.hr[1] - 40 * r.M.s, 200 * r.M.s, '120,255,170', .35 * n * Math.exp(-(t - tr) * 2));
    ctx.restore(); },
};
export const OVER = {
};
// вещи, которые уже нарисованы в кадре (табличка ядра не дублирует): счёт на листке, тикер на ленте, +34% на экране телефона
export const SKIP_PROPS = { '0|And some of that money is headed to a man': /INVOICE/, "0|who called this company's AI evil.": /EVIL/, '0|TRADER: Look at it go.': /ANT/,
  '0|MUSK: Up thirty-four percent.': /\+34%/, '0|AIDE: And now?': /PAYMENT/, '0|Today, they rent his computers.': /LEASED/ };   // EVIL, PAYMENT RECEIVED — на экране телефона; LEASED — табличка в нативной 3D-сцене
// вспышки фотографов рисует постановка (у фотоаппаратов в кадре) — общая вспышка ядра выключена
export const FLASH = { '0|On Thursday, a record-breaking IPO': false };
