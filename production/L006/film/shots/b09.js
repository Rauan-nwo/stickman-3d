// film/shots/b09.js — бит 9 «Кольцо сжимается» (9:55.7–11:32.7), планы №140–163.
// Лейбл, инвестор, юристы — силуэты, торсы и спины (лиц нет). Тряска 2 — один раз (№144).
import { clamp, lerp, E, toS, W, H, hero, C3, sit, standAt, sitAt, onTable, person, loc, ev, after, sm, K, view, scaleV, cover, cap, drawLoc, at, reFrame, zoomed, punch, shakeAt, stampAt, warmBg, vignette, TAU, INK, F, V1 } from './b05_09_lib.js';
import { execShadow } from '../staging/extras.js';
import { anon, ANON, pipeGuy, shadowFig } from '../chars_L6.js';
// FIX_2: силуэт лейбла светлее (тёмно-лиловый, не чёрный) с яркой каймой — фигура и жест читаются
const execLit = (ctx, v, M, arm = 0, s = 1) => { const P = toS(v, M.meta.exec); shadowFig(ctx, P[0], P[1] + 40 * v.k, s * v.k, { arm, col: '#3e2c3c', rim: 'rgba(255,190,120,.95)' }); };
import { steveOld, steveMom } from '../chars_L6x.js';
import { crt, keyboard, sticksPlateTop, heldPhone, laptop, PAL6 } from '../props_L6.js';
import { house, armchair, briefcaseHeld, keyHeld } from '../props_L6x.js';
import { chatWindow } from '../screens_L6.js';
import { takedownLetter, chadEmail, addressBars, lawsuitQueue, fortuneCard, priceBar } from '../screens_L6x.js';
import { fortunePhoto } from '../staging/extras.js';
import { walkLine } from '../walk_L6.js';

const TC = loc('dennys_table_cu'), PO = loc('pizza_office'), LB = loc('label'), OH = loc('ohio');
const PY = PO.meta.hands.C[0][1], px = s => PO.meta.seats[s].at[0], LY = LB.meta.hands.C[0][1], OY = OH.meta.hands.C[0][1];
const ANONS = i => hero(() => anon(i), 'anon' + i), PG = () => hero(pipeGuy, 'pipeGuy');
const sky = ctx => { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f0b070'); g.addColorStop(.6, '#f6d8a0'); g.addColorStop(.61, '#a8c08a'); g.addColorStop(1, '#6e8a54'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
// экран ЭЛТ Огайо: адрес в строке браузера; hiU — буква U подсвечена
const ohioScreen = (hiU, url = 'u-tube.com') => (c, w, h) => { c.fillStyle = '#e6dcc6'; c.fillRect(0, 0, w, h); c.fillStyle = '#74241a'; c.fillRect(0, 0, w, 34); c.fillStyle = '#f4ead2'; c.fillRect(10, 52, w - 20, 50); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(10, 52, w - 20, 50);
  c.font = `bold 34px ${F}`; c.textBaseline = 'middle'; c.fillStyle = INK; c.textAlign = 'left'; const x0 = 22; if (hiU > 0) { c.fillStyle = `rgba(255,198,110,${hiU})`; c.fillRect(x0 - 4, 56, c.measureText('u').width + 8, 42); c.fillStyle = INK; } c.fillText(url, x0, 78);
  c.fillStyle = 'rgba(60,40,30,.5)'; for (let i = 0; i < 4; i++) c.fillRect(20, 130 + i * 26, w * (.8 - i * .12), 10); c.fillStyle = '#8a8e96'; c.fillRect(w - 110, 130, 90, 90); };
const OCRT = [1700, 800];   // ЭЛТ цеха (наш реквизит поверх нарисованного) — точка опоры на столе
const ohioCrt = (v, T, o = {}) => at(OH, v, OCRT, (c, X, Y, k) => crt(c, X, Y, k * 1.25, { on: 1, t: T, screen: ohioScreen(o.hiU || 0), smoke: o.smoke }), 2000);

export const SHOTS = [
  // №140 DENNY'S 2: тарелка, 4 палочки; 9:55.8 наклейка «4»; 9:57.0 отсвет фар ползёт по столу
  { n: 140, a: 595.7, b: 598.4, draw(ctx, x) {
    const v = view(TC, 'wide', { cx: 920, cy: 600, k: 1.12 }, x.t / x.d);
    drawLoc(ctx, TC, v, x, { over: () => { const P = toS(v, TC.meta.spots.plate); sticksPlateTop(ctx, P[0], P[1], v.k * 1.5, { n: 4 }); } });
    const u = clamp((x.T - 596.8) / 1.6); if (u > 0 && u < 1) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const X = lerp(-500, W + 300, u), g = ctx.createLinearGradient(X - 260, 0, X + 260, 0);
      g.addColorStop(0, 'rgba(255,240,200,0)'); g.addColorStop(.5, 'rgba(255,240,200,.7)'); g.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(X - 300, 0); ctx.lineTo(X + 200, 0); ctx.lineTo(X + 400, H); ctx.lineTo(X - 100, H); ctx.closePath(); ctx.fill(); ctx.restore(); }
    const k = E.outBack(clamp((x.T - 595.8) / .3)); if (k > 0) { ctx.save(); ctx.translate(1560, 220); ctx.rotate(.08); ctx.scale(k, k); ctx.fillStyle = '#ffe88a'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, 110, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.font = `bold 150px ${F}`; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('4', 0, 10); ctx.restore(); } } },
  // №141 офис/stairs: по лестнице поднимаются ноги в туфлях с портфелями (тилт вниз); 9:59.0 три портфеля в кадре
  { n: 141, a: 598.4, b: 600.4, draw(ctx, x) {
    // FIX_1: трое в костюмах (не сплошной силуэт) — в кадре ноги, туфли и портфели, головы выше кадра; идут к лестнице по центру кадра
    // FIX_3: очередь юристов целиком (головы в кадре): идут к лестнице слева, лица обезличены (тёмная заливка с силуэтом), костюм и портфель читаются; тилт вниз мягкий
    const v = view(PO, { cx: 620, cy: 520, k: 1.25 }, { cx: 560, cy: 560, k: 1.25 }, x.t / x.d);
    const cast = [0, 1, 2].map(i => { const w = walkLine(x.t, { C: ANONS(i), from: [900 + i * 260, 1075], to: [380 + i * 260, 1075], t0: 0, t1: 2.0, fs: .82, view: 'threeQuarter', facing: -1 });
      return { ...w, C: ANONS(i), ...ANON, dimCol: 'rgb(66,50,62)', keys: K('calm'), seed: 3 + i, R: { k: 1, fig: [-170, -560] }, heldR: briefcaseHeld({ col: ['#6a3a24', '#3a2a22', '#5a2a2a'][i] }) }; });
    drawLoc(ctx, PO, v, x, { cast }); } },
  // №142 письмо-требование TAKEDOWN NOTICE; полка плиток; 10:02.5 плитка скетча исчезает; 10:03.7 ряд гаснет
  { n: 142, a: 600.4, b: 605.6, draw(ctx, x) {
    const g = x.T < 602.5 ? 0 : x.T < 603.7 ? sm((x.T - 602.5) / .4) : 1 + 7 * sm((x.T - 603.7) / 1.2);
    zoomed(ctx, lerp(1, 1.1, sm(x.t / x.d)), 960, 520, () => takedownLetter(ctx, x.T, { gone: g }));
    cap(ctx, x, 602.5, 'TAKEDOWN NOTICE', 'low', { red: true }); } },
  // №143 лейбл/wide: Чад и Стив за огромным столом, напротив силуэт; 10:06.3 оба садятся
  { n: 143, a: 605.6, b: 610.5, draw(ctx, x) {
    const v = view(LB, 'wide', { cx: 960, cy: 560, k: 1.1 }, x.t / x.d), c = C3(), d = sm((x.T - 605.8) / .5);
    // FIX_1: садятся — до 10:06.3 стоят за столом, на 10:06.0–10:06.3 опускаются (pose.dy), затем сидят
    const st = (C, s, o) => x.T < 606.3 ? standAt(C, [LB.meta.seats[s].at[0], 1075], .9, { ...o, pose: { dy: 150 * d } }) : sit(LB, C, s, o);
    const d2 = sm((x.T - 606.0) / .3);
    drawLoc(ctx, LB, v, x, { back: cc => execLit(cc, v, LB, 0), cast: [st(c.chad, 'C', { facing: -1, look: [-.6, -.1], keys: K('worried'), seed: 3 }), st(c.steve, 'R', { facing: -1, look: [-.7, -.1], keys: K('worried'), seed: 7 })].map(o => o.pose && o.pose.dy != null ? { ...o, pose: { dy: 150 * d2 } } : o) }); } },
  // №144 лейбл/exec крупно: силуэт встаёт, кулак по столу (10:11.1, тряска 2)
  { n: 144, a: 610.5, b: 614.2, draw(ctx, x) {
    const p = punch(x, 611.1, .05), sh = shakeAt(x, 611.1, 16), arm = x.T < 610.9 ? sm((x.T - 610.5) / .4) : x.T < 611.1 ? 1 - E.inCubic((x.T - 610.9) / .2) : 0;
    ctx.save(); ctx.translate(sh[0], sh[1]); const v = scaleV(LB.views.exec, p);
    drawLoc(ctx, LB, v, x, { back: cc => { const P = toS(v, LB.meta.exec); cc.save(); cc.translate(0, -lerp(0, 60, sm((x.T - 610.5) / .4)) * v.k); execLit(cc, v, LB, 0, 1.05); cc.restore(); } });
    // FIX_1: кулак крупно со светлым контуром — поднимается и бьёт (видно отдельно от тела)
    { const E0 = LB.meta.exec, rest = toS(v, [E0[0] + 330, E0[1] - 10]), up = toS(v, [E0[0] + 380, E0[1] - 420]), q = x.T < 610.9 ? sm((x.T - 610.5) / .4) : x.T < 611.1 ? 1 - E.inCubic((x.T - 610.9) / .2) : 0;
      const Fp = [lerp(rest[0], up[0], q), lerp(rest[1], up[1], q)], Sh = toS(v, [E0[0] + 230, E0[1] - 260]);
      ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,190,120,.95)'; ctx.lineWidth = 120 * v.k * .6; ctx.beginPath(); ctx.moveTo(Sh[0], Sh[1]); ctx.lineTo(Fp[0], Fp[1]); ctx.stroke(); ctx.strokeStyle = '#3e2c3c'; ctx.lineWidth = 100 * v.k * .6; ctx.stroke();
      ctx.beginPath(); ctx.arc(Fp[0], Fp[1], 90 * v.k * .7, 0, TAU); ctx.fillStyle = '#3e2c3c'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(255,190,120,.95)'; ctx.stroke();
      for (const k2 of [-1, 0, 1]) { ctx.beginPath(); ctx.arc(Fp[0] + k2 * 28 * v.k, Fp[1] - 40 * v.k, 22 * v.k, Math.PI, TAU); ctx.lineWidth = 6; ctx.stroke(); } ctx.restore();   // костяшки кулака
      if (x.T >= 611.1 && x.T < 611.6) { const a0 = 1 - (x.T - 611.1) / .5; ctx.save(); ctx.globalAlpha = a0; ctx.strokeStyle = '#ffd28a'; ctx.lineWidth = 12; for (let i = 0; i < 8; i++) { const a = Math.PI + i * .45; ctx.beginPath(); ctx.moveTo(Fp[0] + Math.cos(a) * 110, Fp[1] + 30 + Math.sin(a) * 60); ctx.lineTo(Fp[0] + Math.cos(a) * 240, Fp[1] + 30 + Math.sin(a) * 130); ctx.stroke(); } ctx.restore(); } }
    ctx.restore(); } },
  // №145 лейбл/mid ×1.3 крупно: Чад и Стив переглядываются, над столом встаёт счёт без цифр; 10:15.1 подпись; 10:15.8 итог
  { n: 145, a: 614.2, b: 617.6, draw(ctx, x) {
    const v = scaleV({ cx: 1470, cy: 600, k: 1.3 }, punch(x, 615.8, .05)), c = C3(), lk = sm((x.T - 614.4) / .4);
    drawLoc(ctx, LB, v, x, { cast: [sit(LB, c.chad, 'C', { facing: 1, look: [lerp(-.5, .8, lk), 0], keys: K('surprised'), seed: 3 }), sit(LB, c.steve, 'R', { facing: -1, look: [lerp(-.5, -.8, lk), 0], keys: K('worried'), seed: 7 })] });
    const u = sm((x.T - 614.6) / .9); if (u > 0) { const P = toS(v, [1475, 470]); ctx.save(); ctx.translate(P[0], lerp(P[1] + 200, P[1] - 60, u)); ctx.scale(.75, .75); ctx.globalAlpha = u; ctx.fillStyle = '#f4ead2'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.fillRect(-170, -230, 340, 300); ctx.strokeRect(-170, -230, 340, 300);
      ctx.font = `bold 40px ${F}`; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.fillText('INVOICE', 0, -170); ctx.fillStyle = 'rgba(60,40,30,.5)'; for (let i = 0; i < 4; i++) ctx.fillRect(-130, -130 + i * 34, 260 - i * 40, 12);
      if (x.T >= 615.8) { ctx.font = `bold 110px ${F}`; ctx.fillStyle = '#b03c24'; ctx.fillText('$ ? ? ?', 0, 50); } ctx.restore(); }
    cap(ctx, x, 615.1, 'HUNDREDS OF MILLIONS?', 'big'); } },
  // №146 лейбл/mid: торс инвестора сбоку опускает голову, 10:19.6 закрывает лицо ладонью (лица нет); цитата снизу
  { n: 146, a: 617.6, b: 622.6, draw(ctx, x) {
    const v = view(LB, { cx: 420, cy: 560, k: 1.7 }, { cx: 420, cy: 580, k: 1.85 }, x.t / x.d), hd = sm((x.T - 618.0) / 1.2), hand = sm((x.T - 619.2) / .4);
    // FIX_1: инвестор со спины 3/4, костюм в цвете; ладонь — светлая кисть у затылка/лица
    const Lh = LB.meta.hands.L;
    // FIX_2: «ладонь на лицо» — голова опускается вперёд, большая светлая ладонь закрывает лицо сбоку (от зрителя лицо скрыто затылком)
    const r = drawLoc(ctx, LB, v, x, { cast: [sit(LB, ANONS(2), 'L', { view: 'back', facing: -1, seed: 4, look: [.5, lerp(0, .9, hd)], tilt: lerp(0, .22, hd), chair: false, pose: { legs: [], dy: 30 * hd },
      L: { k: 1, to: Lh[0] }, R: hand > 0 ? { k: 1, air: true, lit: true, to: [lerp(Lh[1][0], LB.meta.seats.L.at[0] + 170, hand), lerp(Lh[1][1], LB.meta.seats.L.at[1] - 560, hand)] } : { k: 1, to: Lh[1] } })] });
    const hp = r && r[0] && r[0].head; if (hp && hand > 0) { const k3 = v.k * .9; ctx.save(); ctx.globalAlpha = hand; ctx.translate(hp[0] + 120 * k3, hp[1] + 30 * k3); ctx.rotate(-.5); ctx.fillStyle = '#f4ece4'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.ellipse(0, 0, 70 * k3, 95 * k3, 0, 0, TAU); ctx.fill(); ctx.stroke(); for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * 24 * k3, -60 * k3); ctx.lineTo(i * 24 * k3, -110 * k3); ctx.lineWidth = 20 * k3; ctx.stroke(); ctx.strokeStyle = '#f4ece4'; ctx.lineWidth = 12 * k3; ctx.stroke(); ctx.strokeStyle = INK; } ctx.restore(); }
    cap(ctx, x, 619.6, '“the single worst business meeting”', 'quote'); } },
  // №147 офис/mid: Чад за компьютером год назад, печатает письмо; 10:23.8 ухмыляется
  { n: 147, a: 622.6, b: 627.8, draw(ctx, x) {
    const v = view(PO, { cx: 820, cy: 600, k: 1.5 }, { cx: 900, cy: 600, k: 1.5 }, x.t / x.d), cx = px('C');
    drawLoc(ctx, PO, v, x, { cast: [sit(PO, C3().chad, 'C', { facing: 1, look: [.4, .4], keys: [[0, 'calm'], [623.8, 'smirk']], seed: 3, L: { k: 1, to: [cx - 40 + Math.sin(x.T * 13) * 8, PY] }, R: { k: 1, to: [cx + 70 + Math.cos(x.T * 11) * 8, PY] } })],
      items: [onTable(PO, v, [cx + 20, PY + 14], (c, X, Y, k) => keyboard(c, X, Y, k * .9)), onTable(PO, v, [cx + 250, PY + 34], (c, X, Y, k) => crt(c, X, Y, k * .9, {}))] }); } },
  // №148 письмо: строка допечатывается (10:29.0), ;) впечатывается (10:30.5)
  { n: 148, a: 627.8, b: 633.4, draw(ctx, x) {
    zoomed(ctx, lerp(1, 1.12, sm(x.t / x.d)), 960, 600, () => chadEmail(ctx, x.T, { u: clamp((x.T - 627.9) / 1.1), smiley: sm((x.T - 630.5) / .3) }));
  } },
  // №149 Огайо/wide: цех, станки, трубы (проезд вправо); 10:33.9 OHIO
  { n: 149, a: 633.4, b: 635.0, draw(ctx, x) {
    const v = view(OH, { cx: 900, cy: 540, k: 1.08 }, { cx: 1020, cy: 540, k: 1.08 }, x.t / x.d);
    drawLoc(ctx, OH, v, x, { cast: [] }); cap(ctx, x, 633.9, 'OHIO', 'big', { size: 130 }); } },
  // №150 Огайо/mid: трубник у станка, труба выкатывается (10:37.3)
  { n: 150, a: 635.0, b: 638.2, draw(ctx, x) {
    // FIX_1: труба выкатывается из станка через весь кадр (катится, крутится), трубник толкает её рукой
    const v = view(OH, { cx: 820, cy: 600, k: 1.45 }, { cx: 900, cy: 600, k: 1.45 }, x.t / x.d), u = sm((x.T - 636.0) / 1.3), push = sm((x.T - 636.0) / .4) * (1 - sm((x.T - 637.0) / .4));
    drawLoc(ctx, OH, v, x, { cast: [standAt(PG(), [560, 1075], .9, { facing: 1, look: [.7, .3], keys: K('calm'), seed: 6, R: { k: 1, fig: [lerp(160, 330, push), lerp(-380, -300, push)] } })],
      items: [at(OH, v, [lerp(500, 1300, u), 905], (c, X, Y, k) => { c.save(); c.translate(X, Y); c.scale(k, k); c.fillStyle = '#9aa0a8'; c.strokeStyle = INK; c.lineWidth = 7; c.fillRect(-180, -46, 360, 92); c.strokeRect(-180, -46, 360, 92);
        c.beginPath(); c.ellipse(180, 0, 26, 46, 0, 0, TAU); c.fillStyle = '#4a4e56'; c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-170, -36, 340, 12); c.translate(180, 0); c.rotate(x.T * 6); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -30); c.lineTo(0, 30); c.stroke(); c.restore(); }, 9000)] }); } },
  // №151 Огайо/pc деталь: на старом ЭЛТ адрес (наезд в экран); 10:39.3 SINCE 1996; 10:41.0 U-TUBE.COM; 10:42.6 буква U подсвечена
  { n: 151, a: 638.2, b: 643.7, draw(ctx, x) {
    const v = view(OH, { cx: 1560, cy: 640, k: 1.6 }, { cx: 1640, cy: 620, k: 2.1 }, x.t / x.d);
    drawLoc(ctx, OH, v, x, { cast: [], items: [ohioCrt(v, x.T, { hiU: sm((x.T - 642.6) / .2) })] });
    cap(ctx, x, 639.3, 'SINCE 1996', 'date'); cap(ctx, x, 641.0, 'U-TUBE.COM', 'big'); } },
  // №152 две адресные строки, тысячи курсоров сворачивают не туда (10:46.4)
  { n: 152, a: 643.7, b: 647.7, draw(ctx, x) { zoomed(ctx, 1.06, lerp(800, 1120, sm(x.t / x.d)), 540, () => addressBars(ctx, x.T, { u: sm((x.T - 644.6) / 1.8) }));
    // FIX_1: курсоры крупно (×3) и стрелка поворота — «сворачивают не туда»; 10:46.4 — пришли на нижнюю строку
    const k = sm((x.T - 644.4) / 2.0); ctx.save(); ctx.strokeStyle = '#ffc66e'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.setLineDash([30, 22]); ctx.beginPath(); ctx.moveTo(1500, 330); ctx.bezierCurveTo(1800, 450, 1750, 700, 1300, 800); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#ffc66e'; ctx.beginPath(); ctx.moveTo(1240, 800); ctx.lineTo(1340, 750); ctx.lineTo(1330, 850); ctx.closePath(); ctx.fill(); ctx.restore();
    for (let i = 0; i < 6; i++) { const q = clamp(k * 1.25 - i * .05), t = 1 - q, P = [t * t * t * 1500 + 3 * t * t * q * 1800 + 3 * t * q * q * 1750 + q * q * q * 1300 - 120 + i * 50, t * t * t * 330 + 3 * t * t * q * 450 + 3 * t * q * q * 700 + q * q * q * 800 - 60 + (i % 3) * 40];
      ctx.save(); ctx.translate(P[0], P[1]); ctx.scale(2.6, 2.6); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 34); ctx.lineTo(9, 26); ctx.lineTo(16, 42); ctx.lineTo(22, 39); ctx.lineTo(15, 24); ctx.lineTo(26, 24); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore(); } } },
  // №153 Огайо/pc ×1.2: ЭЛТ дымит (10:48.9), толчок
  { n: 153, a: 647.7, b: 650.1, draw(ctx, x) {
    const v = scaleV({ cx: 1640, cy: 600, k: 2.3 }, punch(x, 648.9, .05));
    drawLoc(ctx, OH, v, x, { cast: [], items: [ohioCrt(v, x.T, { smoke: x.T >= 648.9, hiU: 1 })] });
    if (x.T >= 648.7) { const a = sm((x.T - 648.7) / .25), P = toS(v, [OCRT[0], OCRT[1] - 200]); for (let i = 0; i < 9; i++) { const u = ((x.T - 648.7) * .35 + i / 9) % 1; ctx.save(); ctx.globalAlpha = .8 * a * (1 - u * .8); ctx.fillStyle = '#5a524e'; ctx.beginPath(); ctx.arc(P[0] + Math.sin(i * 2.3 + u * 5) * 90, P[1] - u * 420, 60 + u * 140, 0, TAU); ctx.fill(); ctx.restore(); } }
  } },
  // №154 ПРЕДСТАВИМ Огайо/mid: трубник в трубку (рот под свой голос); 10:51.9 закатывает глаза. Рот: PIPE GUY
  { n: 154, a: 650.1, b: 652.9, draw(ctx, x) {
    const v = view(OH, { cx: 960, cy: 580, k: 1.4 }, { cx: 960, cy: 580, k: 1.55 }, x.t / x.d), roll = x.T > 651.9 && x.T < 652.7;
    drawLoc(ctx, OH, v, x, { cast: [sit(OH, PG(), 'C', { facing: 1, look: roll ? [.2, -1] : [.4, .1], keys: K(roll ? 'annoyed' : 'calm'), sp: 'PIPE GUY', seed: 6, handset: 'L', handsetK: 1, L: undefined })] });
    reFrame(ctx, x); } },
  // №155 ПРЕДСТАВИМ ×1.4 крупно: звонит второй телефон (дуги), берёт вторую трубку ко второму уху (10:54.6); 10:55.6 пауза, дым на фоне. Рот: PIPE GUY
  { n: 155, a: 652.9, b: 657.0, draw(ctx, x) {
    const v = { cx: 960, cy: 520, k: 2.0 }, pick = sm((x.T - 654.1) / .5), cx = OH.meta.seats.C.at[0];
    drawLoc(ctx, OH, v, x, { cast: [sit(OH, PG(), 'C', { facing: 1, view: 'front', look: [pick > .5 ? 0 : .5, 0], keys: K(x.T > 655.4 ? 'annoyed' : 'worried'), sp: 'PIPE GUY', seed: 6, handset: 'L', handsetK: 1,
      R: pick > 0 ? { k: 1, fig: [lerp(260, 150, pick), lerp(-300, -700, pick)] } : { k: 1, to: [cx + 260, OY] }, heldR: pick > 0 ? heldPhone(-1) : null })],
      items: pick < .05 ? [onTable(OH, v, [cx + 280, OY + 20], (c, X, Y, k) => heldPhone(1)(c, [X, Y - 20 * k], k * .9))] : [] });
    if (x.T >= 652.9 && x.T < 654.3) { const P = toS(v, [cx + 280, OY - 40]); ctx.save(); ctx.strokeStyle = '#ffd28a'; ctx.lineWidth = 7; for (let i = 0; i < 3; i++) { const r = 40 + i * 30 + ((x.T * 2) % 1) * 10; ctx.beginPath(); ctx.arc(P[0], P[1], r, -2.4, -.7); ctx.stroke(); } ctx.restore(); }
    if (x.T >= 655.2) { const a = sm((x.T - 655.2) / .8); for (let i = 0; i < 5; i++) { const u = ((x.T - 655.2) * .25 + i * .2) % 1; ctx.save(); ctx.globalAlpha = .4 * a * (1 - u); ctx.fillStyle = '#6a625e'; ctx.beginPath(); ctx.arc(1600 + Math.sin(i * 2 + u * 4) * 60, 500 - u * 400, 60 + u * 120, 0, TAU); ctx.fill(); ctx.restore(); } }
    reFrame(ctx, x); } },
  // №156 очередь конвертов COMPLAINT: TV, MUSIC (пан влево); 10:57.8 конверт PIPES падает; 10:59.4 встаёт в конец очереди
  { n: 156, a: 657.0, b: 661.7, draw(ctx, x) { const z = 2.1; ctx.save(); ctx.translate(960, 600); ctx.scale(z, z); ctx.translate(-lerp(980, 820, sm(x.t / x.d)), -720);   // FIX_2: конверты на весь кадр
    lawsuitQueue(ctx, x.T, { labels: ['TV', 'MUSIC'], drop: { label: 'PIPES', u: clamp((x.T - 657.4) / 1.9) } }); ctx.restore();
    cap(ctx, x, 657.0, 'WAITING LINE', 'date'); } },
  // №157 офис/mid ночь: Стив у окна с ноутбуком; 11:02.1 JAN 2006; 11:05.0 окно чата открывается
  { n: 157, a: 661.7, b: 666.4, draw(ctx, x) {
    const v = view(PO, { cx: 1180, cy: 560, k: 1.5 }, { cx: 1200, cy: 560, k: 1.65 }, x.t / x.d), c = C3();
    const r = drawLoc(ctx, PO, v, x, { night: true, cast: [standAt(c.steve, [1220, 1075], .9, { facing: 1, look: [.5, .5], keys: K('calm'), seed: 7, L: { k: 1, fig: [60, -440] }, R: { k: 1, fig: [200, -440] }, heldR: laptop(1, 0) })] });
    const u = E.outBack(clamp((x.T - 665.0) / .35)); if (u > 0) { const P = toS(v, [1400, 560]); chatWindow(ctx, x.T, { bg: false, msgs: [], rect: { x: P[0] - 300 * u, y: P[1] - 225 * u, w: 600 * u + 1, h: 450 * u + 1 } }); }
    cap(ctx, x, 662.1, 'JAN 2006', 'date'); } },
  // №158 чат: строка печатается (наезд в строку); 11:12.4 строка допечатана
  { n: 158, a: 666.4, b: 675.1, draw(ctx, x) {
    const L1 = 'I think we can sell for somewhere', L2 = 'between $250m – $500m.', all = L1.length + L2.length, k = clamp((x.T - 666.6) / 5.6), n = Math.round(all * k);
    const msgs = n > L1.length ? [{ from: 'steve', text: L1, at: 0 }] : [], typing = n <= L1.length ? L1.slice(0, n) : L2.slice(0, n - L1.length);
    zoomed(ctx, lerp(1.5, 1.65, sm(x.t / x.d)), 800, 560, () => chatWindow(ctx, x.T, { msgs: x.T >= 672.4 ? [{ from: 'steve', text: L1, at: 0 }, { from: 'steve', text: L2, at: 0 }] : msgs, typing: x.T >= 672.4 ? '' : typing }));
    cap(ctx, x, 672.4, '$250–500M?', 'big'); } },
  // №159 WHAT IF #2 (рамка reenactment): в чате приходит YES (11:16.1); Стив берёт кейс (11:17.8)
  { n: 159, a: 675.1, b: 678.8, draw(ctx, x) {
    const v = view(PO, { cx: 900, cy: 600, k: 1.45 }, { cx: 900, cy: 600, k: 1.6 }, x.t / x.d), c = C3(), take = sm((x.T - 677.2) / .6), cx = px('C');
    drawLoc(ctx, PO, v, x, { cast: [sit(PO, c.steve, 'C', { facing: 1, look: [.4, .2], keys: [[0, 'calm'], [676.2, 'happy']], seed: 7, L: { k: 1, to: [cx - 60, PY] },
      R: { k: 1, air: take > 0, to: [cx + lerp(200, 230, take), PY - lerp(150, 430, take)] }, heldR: briefcaseHeld({ col: '#5a3a24' }) })] });   // FIX_1: кисть на ручке кейса, кейс поднимается к 11:17.8
    const y = after(x, 676.1, .3); if (y > 0) { ctx.save(); ctx.globalAlpha = y; ctx.translate(1380, 300); ctx.fillStyle = '#e6dcc6'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-200, -80, 400, 160, 16); ctx.fill(); ctx.stroke();
      ctx.font = `bold 34px ${F}`; ctx.fillStyle = '#1f3a72'; ctx.textAlign = 'center'; ctx.fillText('buyer:', 0, -20); ctx.font = `bold 64px ${F}`; ctx.fillStyle = '#3f7a5a'; ctx.fillText('YES', 0, 50); ctx.restore(); }
    reFrame(ctx, x); cap(ctx, x, 675.3, 'WHAT IF #2', 'date', { y: 130 }); } },
  // №160 WHAT IF: домик с бантом, Стив вручает ключ маме (отъезд); 11:19.7 бант на доме
  { n: 160, a: 678.8, b: 680.7, draw(ctx, x) {
    zoomed(ctx, lerp(1.15, 1, sm(x.t / x.d)), 960, 700, () => { sky(ctx); house(ctx, 1300, 860, 1.4, { bow: sm((x.T - 679.4) / .35) });
      person(ctx, V1, x.T, x.T, { C: hero(steveMom, 'steveMom'), at: [760, 1030], fs: .78, view: 'threeQuarter', facing: -1, keys: K('happy'), sp: '', seed: 5, light: [.5, -1], warm: '#ffc070', L: { k: 1, fig: [-160, -440] } });
      person(ctx, V1, x.T, x.T, { C: C3().steve, at: [430, 1040], fs: .8, view: 'threeQuarter', facing: 1, keys: K('happy'), sp: '', seed: 7, light: [.5, -1], warm: '#ffc070', R: { k: 1, fig: [lerp(150, 300, sm((x.T - 679.0) / .5)), lerp(-400, -520, sm((x.T - 679.0) / .5))] }, heldR: keyHeld() }); });   // ключ протягивает маме
    reFrame(ctx, x); } },
  // №161 WHAT IF: карточка NEVER RICH (та же, что в бите 2) перечёркнута (11:21.8), конфетти (11:23.1)
  { n: 161, a: 680.7, b: 684.2, draw(ctx, x) {
    zoomed(ctx, lerp(1, 1.12, sm(x.t / x.d)), 960, 540, () => fortuneCard(ctx, x.T, { photo: (c, w, h) => fortunePhoto(c, w, h, x.T), crossed: sm((x.T - 681.6) / .4) }));
    if (x.T >= 683.1) for (let i = 0; i < 70; i++) { const u = (x.T - 683.1), X = (i * 271) % W, Y = -40 + ((i * 97) % 300) + u * (220 + (i % 5) * 60); if (Y > H) continue; ctx.save(); ctx.translate(X + Math.sin(u * 3 + i) * 30, Y); ctx.rotate(u * 4 + i); ctx.fillStyle = ['#c4472d', '#e0b860', '#3f7a5a', '#2b4f96', '#f4ead2'][i % 5]; ctx.fillRect(-10, -6, 20, 12); ctx.restore(); }
    reFrame(ctx, x); } },
  // №162 WHAT IF: Стив-старик в кресле, рядом столбик цены (медленный наезд); 11:27.0 столбик делится на 5, закрашена одна
  { n: 162, a: 684.2, b: 689.0, draw(ctx, x) {
    zoomed(ctx, lerp(1, 1.08, sm(x.t / x.d)), 900, 560, () => { warmBg(ctx, '#6a4a3a', '#2a1c18');
      armchair(ctx, 640, 1000, 1.3, {}); person(ctx, V1, x.T, x.T, { C: hero(steveOld, 'steveOld'), at: [640, 840], fs: .82, pin: 'seat', view: 'threeQuarter', facing: 1, pose: { legs: [] }, keys: K('sad'), look: [.6, 0], sp: '', seed: 7, light: [.5, -1], warm: '#ffc070' });
      armchair(ctx, 640, 1000, 1.3, { front: true });
      priceBar(ctx, x.T, { parts: x.T >= 687.0 ? 5 : 1, filled: 1, k: x.T >= 687.0 ? sm((x.T - 687.0) / .5) : 1 }); });
    reFrame(ctx, x); } },
  // №163 офис/mid ×1.3 ночь (рывок): рамка reenactment уезжает (11:29.1), Стив закрывает ноутбук (11:31.0)
  { n: 163, a: 689.0, b: 692.7, draw(ctx, x) {
    // FIX_1: стол и ноутбук в кадре весь план; руки на крышке, крышка опускается к 11:31.0
    const v = { cx: 900, cy: 720, k: lerp(1.5, 1.7, E.outExpo(clamp(x.t / .4))) }, c = C3(), cl = sm((x.T - 690.4) / .6), cx = px('C');
    drawLoc(ctx, PO, cover(v), x, { night: true, cast: [sit(PO, c.steve, 'C', { facing: 1, look: [.3, .6], keys: K('sad'), seed: 7, L: { k: 1, air: true, to: [cx - 40, PY - lerp(160, 30, cl)] }, R: { k: 1, air: true, to: [cx + 160, PY - lerp(160, 30, cl)] } })],
      items: [at(PO, cover(v), [cx + 60, PY + 10], (cc, X, Y, k) => laptop(1, cl)(cc, [X, Y], k * 1.2), 9000)] });
    const out = sm((x.T - 689.1) / .5); if (out < 1) { ctx.save(); ctx.translate(0, -H * out); reFrame(ctx, x); ctx.restore(); } } },
];
