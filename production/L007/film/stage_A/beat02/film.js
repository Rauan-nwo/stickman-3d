// L007 stage_A/beat02 — бит 2 «Гулд: школа», строки 16–43, планы 2.01–2.39 по ../../storyboard.md. Длина = beat02.wav (137.013 с).
// Таймкоды — слова ../../../voice/words.json (время внутри бита). Реплики: FISK 98.02–100.13, FISK 117.45–119.17, GOULD 119.67–120.52.
import { E, clamp, lerp, W, H, toS, plate, glowSpot, armShadow, person, CH, PR, INK, SLEEVE, fatArms, fatLegs, gildedShade, TAU, PAL, sm, V, lerpV, cam, view, talk, shoutM, inW, ramp,
  vignette, flash, thud, zoomAll, cap, IM, assets, bg, blurBg, stand, sit, handIn, deskBg, deskTop, boardBg, planks, lamp, Cg, GSEAT, STUDY_WIDE, study, glint, CfiskC, Cfisk, FISK_SLEEVE,
  makeFilm, masked, polyMask, smoke } from '../lib.js';

const DUR = 137.013;
const L = { fisk1: [98.023, 100.133], fisk2: [117.45, 119.17], gould: [119.67, 120.52] };
const REEN = [[97.773, 100.383], [117.2, 120.77]];
const Cfa = CH.farmer(), Cfw = CH.farmWife(), Cboy = CH.boyGould(), CgY = CH.gouldYoung(), Cleupp = CH.leuppC(), Cclerk = CH.clerk();
const X = k => CH.extra(k);
const Xw = [X('tanner'), X('tanner')], Xpartner = X('partner'), Xbail = X('bailiff'), XfC = [X('fiskClerk'), X('fiskClerk'), X('fiskClerk')], Xlady = [X('lady'), X('lady')], Xmono = X('monocle'), Xwork = [X('worker'), X('worker'), X('worker')];
const Xsmith = X('worker');
const FS = SLEEVE;

// ---------- 2.01 (0–6.50) ферма слева: туман, отец несёт бидон к стойке и вешает; плашка ROXBURY ----------
function fog(ctx, v, T, y0 = 660, a = .35) { ctx.save(); view(ctx, v); ctx.filter = 'blur(26px)'; for (let i = 0; i < 9; i++) { const x = ((i * 260 + T * 22) % 2300) - 200, y = y0 + (i % 3) * 40;
  ctx.fillStyle = `rgba(250,236,220,${a})`; ctx.beginPath(); ctx.ellipse(x, y, 260, 46, 0, 0, TAU); ctx.fill(); } ctx.restore(); }
function milkCan(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(-44, -110); ctx.quadraticCurveTo(-30, -140, -18, -150); ctx.lineTo(-18, -170); ctx.lineTo(18, -170); ctx.lineTo(18, -150); ctx.quadraticCurveTo(30, -140, 44, -110); ctx.lineTo(40, 0); ctx.closePath();
  const g = ctx.createLinearGradient(-44, 0, 44, 0); g.addColorStop(0, '#d8dce0'); g.addColorStop(.4, '#9aa0a8'); g.addColorStop(1, '#5a6068'); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#4a5058'; ctx.fillRect(-26, -182, 52, 14); ctx.strokeRect(-26, -182, 52, 14); ctx.restore(); }
const canHeld = (ctx, P, s) => milkCan(ctx, P[0], P[1] + 170 * s * 1.1, s * 1.1);
function s201(ctx, t, T) { const v = cam(T, 0, 6.5, V(730, 640, 1.35), V(900, 640, 1.35));
  bg(ctx, 'farm', v); fog(ctx, v, T, 690, .3);
  const walkU = clamp(T / 4.4), x = lerp(640, 1000, walkU), lift = sm(T, 4.6, 5.4);
  milkCan(ctx, ...toS(v, [1080, 700]), .5 * v.k);   // уже висящие бидоны
  if (lift > .98) milkCan(ctx, ...toS(v, [1012, 668]), .5 * v.k);
  stand(ctx, v, T, Cfa, { at: [x, 860], fs: .44, view: walkU < 1 ? 'side' : 'back', facing: 1, shadow: true, light: [1, -.5], shade: gildedShade([1, -.5], { k: .12 }), walk: walkU < 1 ? T * 1.6 : undefined,
    R: { k: 1, to: lift > 0 ? [lerp(x + 60, 1012, lift), lerp(800, 640, lift)] : [x + 70, 790] }, held: lift < .98 ? 1 : undefined, heldDraw: lift < .98 ? canHeld : undefined, legs: '#4a3a2a' }, CH.FARMER_SLEEVE);
  fog(ctx, v, T + 3, 760, .22);
  vignette(ctx, .3); cap(ctx, T, 'ROXBURY, NEW YORK · 1836', .8, 5.9); }
// ---------- 2.02 (6.50–9.40) ворота хлева: в проёме лампа, мать выходит со свёртком, отец снимает шляпу ----------
function s202(ctx, t, T) { const v = V(1250, 600, 1.5);
  bg(ctx, 'farm', v); const la = ramp(T, 6.7, .5); const P = toS(v, [1410, 560]); glowSpot(ctx, P[0], P[1], 260 * v.k, PAL.gasRGB, .55 * la);
  const u = sm(T, 7.0, 8.6), mx = lerp(1400, 1310, u), my = lerp(735, 790, u);
  stand(ctx, v, T, Cfw, { at: [mx, my], fs: lerp(.38, .43, u), view: 'side', facing: -1, shadow: true, light: [1, -.5], walk: u > 0 && u < 1 ? T * 1.5 : undefined, skirt: true, legs: '#3e4a58',
    L: { k: 1, fig: [-40, Cfw.spec.rig.sh[0][1] + 200] }, R: { k: 1, fig: [40, Cfw.spec.rig.sh[0][1] + 210] }, held: 0, heldDraw: (c, Q, s) => PR.babyBundle(c, Q[0] - 40 * s, Q[1] - 30 * s, s * 1.3, { rot: -.2 }) }, CH.FARMWIFE_SLEEVE);
  const hat = sm(T, 8.2, 8.7);
  stand(ctx, v, T, Cfa, { at: [1100, 830], fs: .52, view: 'back', facing: 1, shadow: true, tilt: -.04 * hat, R: { k: 1, fig: [70, lerp(Cfa.spec.rig.sh[0][1] + 280, Cfa.spec.rig.sh[0][1] - 230, hat)] }, legs: '#4a3a2a' }, CH.FARMER_SLEEVE);
  vignette(ctx, .3); }
// ---------- 2.03 (9.40–12.10) дощечка: рука мальчика мелом JASON GOULD → стирает SON → JAY ----------
const chalkStick = (c, P, s) => { c.save(); c.translate(P[0], P[1]); c.rotate(-.6); c.fillStyle = '#f4efe0'; c.fillRect(-6 * s, -40 * s, 14 * s, 44 * s); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(-6 * s, -40 * s, 14 * s, 44 * s); c.restore(); };
function s203(ctx, t, T) { ctx.save(); zoomAll(ctx, lerp(1, 1.08, sm(T, 9.4, 12.1)), 900, 520);
  planks(ctx); PR.slateTablet(ctx, 960, 560, 1.25, { text: ' ', rot: 0 });
  const er = sm(T, 10.1, 10.6), wy = ramp(T, 10.85, .35);
  ctx.save(); ctx.font = PR.BOARD_FONT(110); ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(244,230,192,.95)';
  const ws = ['JA', 'SON', ' GOULD'].map(w => ctx.measureText(w).width), wY = ctx.measureText('Y').width, mid = ws[1] * (1 - er) + wY * er, x0 = 960 - (ws[0] + mid + ws[2]) / 2;
  ctx.fillText('JA', x0, 560); ctx.globalAlpha = 1 - er; ctx.fillText('SON', x0 + ws[0], 560); ctx.globalAlpha = 1;
  if (wy > 0) { ctx.save(); ctx.beginPath(); ctx.rect(x0 + ws[0], 480, ctx.measureText('Y').width * wy, 160); ctx.clip(); ctx.fillText('Y', x0 + ws[0], 560); ctx.restore(); }
  ctx.fillText(' GOULD', x0 + ws[0] + mid, 560);
  if (er > 0 && er < 1) { ctx.fillStyle = 'rgba(244,230,192,.25)'; ctx.fillRect(x0 + ws[0], 510, ws[1], 100); }
  ctx.restore();
  const tx = T < 10.1 ? 1300 : T < 10.7 ? 1060 + 60 * Math.sin(T * 18) : 1000 + 60 * wy;
  handIn(ctx, T, Cboy, CH.BOY_SLEEVE, { hand: 'L', facing: -1, fs: 1.2, target: [tx, T < 10.7 && T > 10.1 ? 590 : 600], heldDraw: T > 10.1 && T < 10.7 ? undefined : chalkStick });
  ctx.restore(); vignette(ctx, .4); }
// ревью: кузнец — силуэт с плечами, кепкой, фартуком и объёмной рукой; молот — рукоять + боёк (не палка). hit 0..1 — фаза удара
function smithFig(ctx, x, y, s, hit) { const a = -2.2 + hit * 2.0; ctx.save(); ctx.translate(x, y); ctx.scale(-s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const C = '#1a0e0a', RIM = 'rgba(255,150,70,.85)';
  const shape = (f) => { ctx.beginPath(); f(); ctx.fillStyle = C; ctx.fill(); ctx.strokeStyle = RIM; ctx.lineWidth = 4; ctx.stroke(); };
  shape(() => { ctx.moveTo(-40, 0); ctx.lineTo(-46, -150); ctx.lineTo(-30, -160); ctx.lineTo(0, -150); ctx.lineTo(30, -160); ctx.lineTo(46, -150); ctx.lineTo(40, 0); ctx.lineTo(10, 0); ctx.lineTo(0, -120); ctx.lineTo(-10, 0); ctx.closePath(); });   // ноги
  shape(() => { ctx.moveTo(-60, -150); ctx.quadraticCurveTo(-92, -230, -86, -290); ctx.quadraticCurveTo(-70, -318, -30, -322); ctx.lineTo(30, -322); ctx.quadraticCurveTo(76, -318, 92, -290); ctx.quadraticCurveTo(96, -230, 62, -150); ctx.closePath(); });   // широкий торс, плечи
  ctx.fillStyle = 'rgba(90,50,30,.9)'; ctx.beginPath(); ctx.moveTo(-50, -270); ctx.lineTo(50, -270); ctx.lineTo(56, -130); ctx.lineTo(-56, -130); ctx.closePath(); ctx.fill();   // кожаный фартук
  shape(() => { ctx.ellipse(0, -360, 38, 42, 0, 0, Math.PI * 2); });   // голова
  shape(() => { ctx.moveTo(-44, -372); ctx.quadraticCurveTo(0, -420, 44, -372); ctx.lineTo(58, -366); ctx.lineTo(-44, -364); ctx.closePath(); });   // кепка
  ctx.beginPath(); ctx.moveTo(-80, -280); ctx.quadraticCurveTo(-120, -220, -110, -170); ctx.lineWidth = 34; ctx.strokeStyle = C; ctx.stroke(); ctx.beginPath(); ctx.arc(-110, -164, 16, 0, Math.PI * 2); ctx.fillStyle = C; ctx.fill();   // вторая рука вдоль тела
  const sx = 76, sy = -284, ex = sx + Math.cos(a + .9) * 110, ey = sy + Math.sin(a + .9) * 110, hx = ex + Math.cos(a) * 100, hy = ey + Math.sin(a) * 100;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(a); ctx.fillStyle = '#3a2416'; ctx.fillRect(-14, -7, 170, 14); ctx.strokeStyle = RIM; ctx.lineWidth = 3; ctx.strokeRect(-14, -7, 170, 14);
  ctx.fillStyle = '#2a2a2e'; ctx.fillRect(140, -32, 46, 64); ctx.strokeRect(140, -32, 46, 64); ctx.restore();   // молот
  for (const [w, col] of [[44, RIM], [38, C]]) { ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.stroke(); }   // рука плечо-локоть-кисть
  ctx.beginPath(); ctx.arc(hx, hy, 19, 0, Math.PI * 2); ctx.fillStyle = C; ctx.fill(); ctx.restore(); }
// ---------- кузница (2.04, 2.06): мальчик на ящике с гроссбухом, кузнец-силуэт бьёт молотом ----------
function forge(ctx, T, o) { ctx.fillStyle = '#140a06'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#2a1a10'; ctx.fillRect(0, 900, W, 180); PR.forgeGlow(ctx, 1640, 760, 900, T);
  for (let x = 0; x < W; x += 240) { ctx.fillStyle = 'rgba(60,30,14,.5)'; ctx.fillRect(x, 0, 12, 900); }
  PR.anvil(ctx, 1240, 990, .95);
  const hit = o.hit, hv = hit(T); smithFig(ctx, 1520, 1000, 1.6, hv);
  if (o.sparks) { const ph = o.phase(T); if (ph < .25) PR.sparks(ctx, 1240, 820, 1.1, T, 1 - ph * 4); }
  // мальчик
  ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.beginPath(); ctx.ellipse(600, 1000, 200, 24, 0, 0, TAU); ctx.fill();
  const v = V(960, 540, 1), lookUp = o.lookUp || 0;
  const r = person(ctx, v, T, T, { C: Cboy, at: [600, 880], fs: .95, pin: 'seat', view: 'threeQuarter', facing: 1, sp: '', shadow: false, seed: 5, shade: gildedShade([1, -.3], { k: .2 }), keys: [[0, 'neutral']], blinkOff: true,
    mouth: o.mouth || 'flat', eyes: lookUp > .5 ? 'rest' : 'lid', brows: o.brows, look: [lerp(.2, .9, lookUp), lerp(.8, -.3, lookUp)], pose: { legs: [], dy: CH.CHILD_DY }, lean: .08 * (1 - lookUp),
    L: { k: 1, to: [560, 930] }, R: { k: 1, to: o.pen || [700, 925] }, only: 'base' });
  // ящик и гроссбух на коленях
  ctx.save(); ctx.lineJoin = 'round'; ctx.beginPath(); ctx.rect(440, 905, 330, 120); ctx.fillStyle = '#5a3a20'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); for (const y of [945, 985]) { ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(444, y, 322, 5); } ctx.restore();
  ctx.save(); ctx.translate(630, 918); ctx.rotate(-.06); ctx.beginPath(); ctx.rect(-130, -26, 260, 34); ctx.fillStyle = '#efe2c2'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#5a2414'; ctx.fillRect(-134, 6, 268, 12); ctx.restore();
  fatArms(CH.BOY_SLEEVE, { w: 26, held: 1, heldDraw: CH.quill(1) })(ctx, r);
  return r; }
const hitCycle = (per, t0 = 0) => T => { const ph = ((T - t0) / per) % 1; return ph < .3 ? E.inCubic(ph / .3) : 1 - E.inOutSine((ph - .3) / .7); };
const phaseOf = (per, t0 = 0) => T => { const ph = ((T - t0) / per) % 1; return ph < .3 ? 1 : ph - .3; };
function s204(ctx, t, T) { const per = .74, pen = 690 + Math.sin(T * 13) * 8;
  forge(ctx, T, { hit: hitCycle(per, 12.1), sparks: true, phase: T => { const ph = ((T - 12.1) / per) % 1; return ph >= .3 ? ph - .3 : 1; }, pen: [pen, 922 - Math.abs(Math.sin(T * 9)) * 4] });
  vignette(ctx, .45, '10,4,2'); }
// ---------- 2.05 (16.80–19.90) гроссбух на верстаке сверху: черта под столбцом; рука кузнеца высыпает три монеты; перо отодвигает одну ----------
function s205(ctx, t, T) { planks(ctx); ctx.fillStyle = 'rgba(20,8,4,.35)'; ctx.fillRect(0, 0, W, H); glowSpot(ctx, 1500, 300, 700, '255,150,70', .3);
  const P = PR.ledger(ctx, 860, 620, 1.15, { text: '', u: 1, pen: false, lines: 6 });
  const und = sm(T, 17.0, 17.8); ctx.save(); ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(620, 760); ctx.lineTo(620 + 380 * und, 760); ctx.stroke(); ctx.restore();
  // три монеты: падают с руки кузнеца 18.25, одна уезжает под пером 19.3
  const drop = T - 18.25, C3 = [[960, 700], [1040, 730], [1000, 650]];
  C3.forEach(([x, y], i) => { const d = drop - i * .07; if (d < 0) return; const fall = clamp(d / .22), yy = lerp(420, y, (fall * fall)) - (fall >= 1 ? Math.abs(Math.sin((d - .22) * 18)) * 12 * Math.exp(-(d - .22) * 8) : 0);
    const push = i === 0 ? sm(T, 19.2, 19.6) : 0; PR.coin(ctx, x + push * 330, yy, .45, { flat: true }); });
  const hand = sm(T, 17.7, 18.2) * (1 - sm(T, 18.7, 19.3));
  handIn(ctx, T, Xsmith, '#2a2018', { at: [2160, 1300], fs: 1.4, hand: 'L', facing: -1, target: [lerp(1500, 1010, hand), lerp(300, 470, hand)], armK: 1.8,
    after: r => { ctx.save(); ctx.translate(r.hl[0], r.hl[1]); ctx.rotate(Math.atan2(r.hl[1] - r.el[1], r.hl[0] - r.el[0])); ctx.fillStyle = '#4a2a16'; ctx.fillRect(-60, -24, 40, 48); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(-60, -24, 40, 48); ctx.restore(); } });
  const penX = T < 17.8 ? 620 + 380 * und : lerp(1000, 960 + 330 * sm(T, 19.2, 19.6), sm(T, 18.9, 19.2));
  handIn(ctx, T, Cboy, CH.BOY_SLEEVE, { at: [-180, 1900], fs: 1.25, hand: 'R', facing: 1, target: [penX - 20, T < 17.8 ? 770 : 720], heldDraw: CH.quill(1) });
  vignette(ctx, .45, '20,8,2'); }
// ---------- 2.06 (19.90–21.90) мальчик поднимает глаза на кузнеца, уголок рта вверх; кузнец чешет затылок рукоятью ----------
function s206(ctx, t, T) { ctx.save(); zoomAll(ctx, 1.45, 820, 700);
  const look = sm(T, 20.0, 20.5); forge(ctx, T, { hit: () => .25 + .06 * Math.sin(T * 9) * sm(T, 20.6, 21.0), sparks: false, lookUp: look, mouth: look > .6 ? 'smirk' : 'flat', brows: look > .6 ? [6, .1] : undefined, pen: [700, 925] });
  ctx.restore(); vignette(ctx, .45, '10,4,2'); }
// ---------- 2.07 (21.90–25.20) ферма = кадр плана 11 сцены 1; тропа пустая, ведро у ворот, створка качнулась; закладка на «remember» ----------
function s207(ctx, t, T) { const v = V(1000, 700, 1.5); bg(ctx, 'farm', v);
  const sw = Math.sin((T - 22) * 3) * Math.exp(-(T - 22) * .8) * .25;   // створка хлева (правый край проёма) качнулась
  ctx.save(); view(ctx, v); ctx.translate(1515, 430); ctx.transform(1 - Math.abs(sw), sw * .2, 0, 1, 0, 0); ctx.fillStyle = '#7a4a2e'; ctx.fillRect(-60, 0, 60, 290); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(-60, 0, 60, 290); ctx.restore();
  CH.pail(0)(ctx, toS(v, [1290, 745]), .62 * v.k);
  vignette(ctx, .25); PR.cornerTab(ctx, { k: ramp(T, 22.25, .7), text: 'remember' }); }

// ---------- кожевня (2.08–2.11) ----------
function steam(ctx, v, T, k) { if (k <= 0) return; ctx.save(); view(ctx, v); ctx.filter = 'blur(14px)'; for (const [x, y] of [[680, 640], [960, 610]]) for (let i = 0; i < 5; i++) { const u = (T * .25 + i / 5) % 1;
  ctx.fillStyle = `rgba(240,236,230,${.35 * (1 - u) * k})`; ctx.beginPath(); ctx.ellipse(x + Math.sin(T + i) * 20 * u, y - u * 300, 40 + 70 * u, 30 + 40 * u, 0, 0, TAU); ctx.fill(); } ctx.restore(); }
function hideCarry(ctx, v, T, x0, o = {}) { const ph = T * 1.4, a = [x0, 870], b = [x0 + 230, 870], fs = .4;
  const r1 = stand(ctx, v, T, Xw[0], { at: a, fs, view: 'side', facing: 1, walk: ph, shadow: true, R: { k: 1, fig: [40, Xw[0].spec.rig.sh[0][1] - 40] }, legs: '#4a3a2a' }, FS.tanner);
  const r2 = stand(ctx, v, T, Xw[1], { at: b, fs, view: 'side', facing: 1, walk: ph + .5, shadow: true, R: { k: 1, fig: [-40, Xw[1].spec.rig.sh[0][1] - 40] }, legs: '#4a3a2a' }, FS.tanner);
  ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 10 * v.k; ctx.beginPath(); ctx.moveTo(...r1.hr); ctx.lineTo(...r2.hr); ctx.stroke();
  const m = [(r1.hr[0] + r2.hr[0]) / 2, (r1.hr[1] + r2.hr[1]) / 2]; ctx.fillStyle = '#e8dcc4'; ctx.beginPath(); ctx.moveTo(m[0] - 70 * v.k, m[1]); ctx.lineTo(m[0] + 70 * v.k, m[1]); ctx.lineTo(m[0] + 55 * v.k, m[1] + 120 * v.k); ctx.lineTo(m[0] - 60 * v.k, m[1] + 110 * v.k); ctx.closePath(); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
const TV = V(960, 560, 1.06);
const gouldSign = (ctx, v) => PR.doorPlate(ctx, ...toS(v, [1290, 330]), .42 * v.k, 'GOULDSBORO');
const ledgerHeld = (c, P, s) => { c.save(); c.translate(P[0], P[1] - 40 * s); c.rotate(.2); c.fillStyle = '#5a2414'; c.fillRect(-30 * s, -110 * s, 60 * s, 160 * s); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(-30 * s, -110 * s, 60 * s, 160 * s); c.restore(); };
function s208(ctx, t, T) { const v = TV; bg(ctx, 'tannery', v); steam(ctx, v, T, 1); gouldSign(ctx, v);
  hideCarry(ctx, v, T, lerp(140, 520, (T - 25.2) / 4.6));
  stand(ctx, v, T, CgY, { at: [1320, 860], fs: .45, view: 'threeQuarter', facing: -1, shadow: true, look: [-.6, .1], held: 1, heldDraw: ledgerHeld, R: { k: 1, fig: [90, CgY.spec.rig.sh[0][1] + 170] } }, FS.gould);
  vignette(ctx, .3); cap(ctx, T, 'PENNSYLVANIA · 1856', 25.6, 29.4); }
// дверь конторы крупнее
const DV = V(1120, 600, 1.25), PLT = [[1655, 500], [1655, 570]];
function doorPlates(ctx, v, list) { for (const [txt, p, a = 1] of list) { if (a <= 0) continue; ctx.save(); ctx.globalAlpha = a; PR.doorPlate(ctx, ...toS(v, p), .2 * v.k, txt); ctx.restore(); } }
function s209(ctx, t, T) { const v = DV; bg(ctx, 'tannery', v);
  const take = sm(T, 30.2, 30.8), hang = sm(T, 33.0, 33.5), shake = sm(T, 32.2, 32.5) * (1 - sm(T, 32.9, 33.1));
  // первый партнёр уходит влево с саквояжем
  const pu = sm(T, 30.6, 32.0); if (pu < 1) CH.silhouette(ctx, x => stand(x, v, T, Xpartner, { at: [lerp(1260, 900, pu), 850], fs: .44, view: 'side', facing: -1, walk: T * 1.5, held: 0, heldDraw: (c, P, s) => PR.satchel(c, P[0], P[1] + 40 * s, s * .3, {}) }, FS.partner), { k: .55, rim: 'rgba(255,200,120,.6)' });
  // Лёпп входит слева
  const lu = sm(T, 31.3, 32.2), lx = lerp(1000, 1330, lu);
  CH.silhouette(ctx, x => stand(x, v, T, Cleupp, { at: [lx, 850], fs: .44, view: lu < 1 ? 'side' : 'threeQuarter', facing: 1, walk: lu > 0 && lu < 1 ? T * 1.5 : undefined, held: 0, heldDraw: CH.cane(),
    R: { k: 1, to: shake > 0 ? [1395, 735 + 6 * Math.sin(T * 30) * shake] : [lx + 50, 760] } }, FS.leupp), { k: .6, rim: 'rgba(255,200,120,.6)', vest: { ...(() => { const P = toS(v, [lx, 700]); return { x: P[0], y: P[1], rx: 10 * v.k, ry: 40 * v.k }; })() } });
  const gR = take > 0 && take < 1 ? [1650, 570] : shake > 0 ? [1405, 735 + 6 * Math.sin(T * 30) * shake] : hang > 0 && hang < 1 ? [1650, lerp(640, 570, hang)] : [1500, 760];
  stand(ctx, v, T, CgY, { at: [1470, 860], fs: .45, view: 'threeQuarter', facing: T > 31.4 && T < 33 ? -1 : 1, shadow: true, look: T > 31.4 && T < 33 ? [-.7, 0] : [.6, -.4], R: { k: 1, to: gR } }, FS.gould);
  doorPlates(ctx, v, [['GOULD', PLT[0]], ['PARTNER', PLT[1], 1 - take], ['LEUPP', PLT[1], hang]]);
  vignette(ctx, .3); cap(ctx, T, 'CHARLES LEUPP', 33.2, 34.6); }
function s210(ctx, t, T) { const v = TV; bg(ctx, 'tannery', v); gouldSign(ctx, v); steam(ctx, v, T, 1 - sm(T, 35.4, 36.4));
  // листы по ветру
  for (let i = 0; i < 9; i++) { const u = (T - 35.3 - i * .18); if (u < 0) continue; const x = -100 + u * 900 + i * 60, y = 600 + i * 40 + Math.sin(u * 5 + i) * 40;
    ctx.save(); ctx.translate(x, y); ctx.rotate(u * 3 + i); ctx.fillStyle = '#efe6d2'; ctx.fillRect(-30, -40, 60, 80); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(-30, -40, 60, 80); ctx.restore(); }
  // рабочие расходятся
  const wu = sm(T, 35.6, 38.6); stand(ctx, v, T, Xw[0], { at: [lerp(560, 120, wu), 900], fs: .42, view: 'side', facing: -1, walk: T * 1.4, shadow: true, legs: '#4a3a2a' }, FS.tanner);
  stand(ctx, v, T, Xw[1], { at: [lerp(820, 1000, wu), lerp(880, 700, wu)], fs: lerp(.42, .32, wu), view: 'back', facing: 1, walk: T * 1.4, shadow: true, legs: '#4a3a2a' }, FS.tanner);
  // листок календаря падает на гвоздь у двери конторы
  const lf = sm(T, 36.1, 36.9); PR.calendarLeaf(ctx, ...toS(v, [1540, lerp(250, 500, lf)]), .32, { top: 'PANIC', big: '1857', rot: -.03 + (1 - lf) * .5 * Math.sin(T * 6) });
  // Лёпп опускается на ящик на «ruined» (38.03): тонет за ящиком, трость падает
  const dn = sm(T, 37.95, 38.5);
  CH.silhouette(ctx, x => stand(x, v, T, Cleupp, { at: [1180, 890 + 70 * dn], fs: .46, view: 'threeQuarter', facing: -1, lean: .3 * dn, tilt: .1 * dn, held: dn < .4 ? 0 : undefined, heldDraw: CH.cane(),
    L: { k: 1, to: dn < .4 ? [1110, 800] : [1130, 880] } }, FS.leupp), { k: .6, rim: 'rgba(255,200,120,.6)' });
  if (dn >= .4) { ctx.save(); const P = toS(v, [1090, 930]); ctx.translate(...P); ctx.rotate(lerp(-.3, -1.45, sm(T, 38.2, 38.6))); CH.cane()(ctx, [0, 0], .46 * v.k); ctx.restore(); }
  const B = toS(v, [1180, 905]); ctx.save(); ctx.translate(...B); ctx.scale(v.k, v.k); ctx.beginPath(); ctx.rect(-110, 0, 220, 90); ctx.fillStyle = '#6a4424'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
  vignette(ctx, .3 + .1 * sm(T, 35.4, 37)); }
function s211(ctx, t, T) { const v = DV; bg(ctx, 'tannery', v);
  const take = sm(T, 40.7, 41.3), give = sm(T, 42.85, 43.2);
  CH.silhouette(ctx, x => stand(x, v, T, Xbail, { at: [1290, 860], fs: .45, view: 'threeQuarter', facing: 1, look: [.6, 0],
    L: { k: 1, to: give > 0 ? [1395, 730] : [1320, 760] }, R: { k: 1, to: give > .5 ? [1330, 770] : [1405, 735] }, held: give > .5 ? 0 : 1, heldDraw: give > .5 ? (c, P, s) => PR.purse(c, P[0], P[1], s * .25, {}) : (c, P, s) => PR.keyRing(c, P[0], P[1] + 20 * s, s * .35, {}) }, FS.bailiff), { k: .55, rim: 'rgba(255,200,120,.6)' });
  const gR = take > 0 && take < 1 ? [1650, 570] : give > 0 ? [lerp(1500, 1420, give), 735] : [1510, 760];
  stand(ctx, v, T, CgY, { at: [1490, 860], fs: .45, view: 'threeQuarter', facing: T < 42.5 ? 1 : -1, shadow: true, look: T < 40.5 ? [.4, -.5] : T < 42.5 ? [.6, -.4] : [-.6, 0], eyes: 'rest',
    R: { k: 1, to: gR }, held: T < 43 ? (give > 0 ? 1 : undefined) : 1, heldDraw: T < 43 ? (c, P, s) => PR.purse(c, P[0], P[1], s * .25, {}) : (c, P, s) => PR.keyRing(c, P[0], P[1] + 20 * s, s * .35, {}) }, FS.gould);
  doorPlates(ctx, v, [['GOULD', PLT[0]], ['LEUPP', [lerp(1655, 1600, take), lerp(570, 690, take)], 1 - sm(T, 41.2, 41.5)]]);
  vignette(ctx, .3); }

// ---------- 2.12–2.13 доска «паттерн» ----------
function iconRow(ctx, y, T, o) { const { u = 1, fall = 0, move = 0, q = false } = o;
  ctx.save(); ctx.globalAlpha = u;
  ctx.save(); ctx.translate(460, y + 70); ctx.rotate(-1.4 * fall); if (q) PR.chalkText(ctx, '?', 0, -70, 150, {}); else PR.chalkIcon(ctx, 'man', 0, -70, 1.4, {}); ctx.restore();
  PR.chalkIcon(ctx, 'house', lerp(960, 1300, move), y, 1.3, {});
  PR.chalkIcon(ctx, 'man', 1460, y, 1.4, {});
  PR.chalkText(ctx, q ? '' : 'PARTNER', 460, y + 130, 40, {}); PR.chalkText(ctx, 'GOULD', 1460, y + 130, 40, {});
  if (move > 0) PR.chalkLine(ctx, [[1040, y - 110], [1040 + 300 * move, y - 110]], { arrow: true, w: 6 });
  ctx.restore(); }
function s212(ctx, t, T) { boardBg(ctx); ctx.save(); zoomAll(ctx, lerp(1, 1.06, sm(T, 43.9, 49.8))); thud(ctx, T, [48.51]);
  PR.brassBoard(ctx, 150, 110, 1620, 860, {});
  iconRow(ctx, 360, T, { u: ramp(T, 44.0, .6), fall: sm(T, 46.5, 46.9), move: sm(T, 48.4, 48.9) });
  iconRow(ctx, 740, T, { u: ramp(T, 47.5, .6), q: true });
  ctx.restore(); vignette(ctx, .3); }
function s213(ctx, t, T) { boardBg(ctx); ctx.save(); zoomAll(ctx, 1.3, 830, 700);   // ревью: подпись GOULD не обрезается
  PR.brassBoard(ctx, 150, 110, 1620, 860, {}); iconRow(ctx, 360, T, { fall: 1, move: 1 }); iconRow(ctx, 740, T, { q: true });
  const a = sm(T, 50.1, 50.5) * (1 - sm(T, 51.1, 51.6));   // контур усов-стрел проступает над «?» и гаснет
  if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.translate(460, 650); ctx.strokeStyle = 'rgba(244,230,192,.95)'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(sd * 40, -14, sd * 80, 0); ctx.quadraticCurveTo(sd * 110, 2, sd * 120, -34); ctx.stroke(); } ctx.restore(); }
  ctx.restore(); vignette(ctx, .35); }

// ---------- кабинет: 2.14, 2.26, 2.27, 2.38 ----------
const papers = c => { for (let i = 0; i < 5; i++) { c.save(); c.translate(1130 + i * 2, 790 - i * 6); c.rotate(-.04 + i * .02); c.fillStyle = i % 2 ? '#e8dcc0' : '#f2e8d0'; c.fillRect(-90, -20, 180, 40); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(-90, -20, 180, 40); c.restore(); } };
const writeR = T => ({ k: 1, to: [960 + Math.sin(T * 1.3) * 40 + Math.sin(T * 14) * 4, 812 - Math.abs(Math.sin(T * 9)) * 4] });
function s214(ctx, t, T) { study(ctx, t, { v: STUDY_WIDE, T, desk: papers, g: { held: 1, heldDraw: CH.quill(1), eyes: 'lid', R: writeR(T) } }); vignette(ctx); cap(ctx, T, 'WALL STREET · 1868', 52.0, 54.2); }
function s215(ctx, t, T) { deskTop(ctx, '#3a4a2c'); glowSpot(ctx, 420, 380, 800, PAL.gasRGB, .45);
  const u = sm(T, 54.6, 55.8), x = lerp(1560, 900, u);
  PR.shareCert(ctx, x, 560, .85, { title: 'ERIE RAILWAY · SHARE', n: 0, rot: lerp(.12, .02, u) });
  handIn(ctx, T, Cg, '#2a2224', { at: [2300, 1500], fs: 1.35, hand: 'L', facing: -1, target: [x + 300, 640] });
  vignette(ctx, .45); }
function s226(ctx, t, T) { const v = V(980, 610, 1.3), put = sm(T, 88.9, 89.7), adj = sm(T, 90.5, 90.9) * (1 - sm(T, 91.2, 91.6));
  study(ctx, t, { v, T, desk: c => PR.deskSign(c, lerp(1480, 1330, put) + 6 * adj, lerp(700, 800, put), .5, 'PRESIDENT · ERIE RAILWAY'), g: { eyes: put > .9 ? 'lid' : 'rest', look: [.7, .5], R: { k: 1, to: adj > 0 ? [1140, 800] : [1000, 815] } },
    extra: (c, vv) => { if (put < 1) handIn(c, T, Cclerk, CH.CLERK_SLEEVE, { at: [2350, 1700], fs: 1.3, hand: 'L', facing: -1, target: toS(vv, [lerp(1600, 1450, put), lerp(640, 770, put)]), after: r => CH.clerkGarter(c, r) }); } });
  vignette(ctx); }
function s227(ctx, t, T) { const op = sm(T, 93.75, 93.95), pan = E.inOutCubic(clamp((T - 94.05) / .4));
  const v = lerpV(V(860, 560, 1.6), V(600, 560, 1.6), pan);
  ctx.save(); ctx.filter = pan > 0 && pan < 1 ? `blur(${(10 * Math.sin(Math.PI * pan)).toFixed(1)}px)` : 'none';
  study(ctx, t, { v, T, doorOpen: op, flameLean: -.5 * op * (1 + .3 * Math.sin(T * 20)), g: { eyes: op > .5 ? 'rest' : 'lid', brows: op > .5 ? [-8, 0] : undefined, look: op > .5 ? [-.7, .1] : [.2, .75], mouth: 'flat', tilt: .03 * op } });
  ctx.restore(); vignette(ctx); flash(ctx, .2 * (op - sm(T, 94.0, 94.6))); }
function s238(ctx, t, T) { const v = V(980, 620, 1.35), push = sm(T, 130.7, 131.5), pk = sm(T, 131.9, 132.4), put = sm(T, 132.7, 133.3);
  const coinP = [lerp(1060, 1010, put), lerp(760, 792, put)];
  study(ctx, t, { v, T, desk: c => { PR.deskSign(c, lerp(1150, 1360, push), 800, .55, 'PRESIDENT · ERIE RAILWAY'); if (put >= 1) PR.coin(c, 1010, 792, .16, { rot: .25 + .02 * Math.sin(T * 3) }); },
    g: { eyes: 'lid', look: [.4, .8], R: { k: 1, to: push < 1 ? [lerp(1080, 1280, push), 800] : pk < 1 ? [lerp(1040, 960, pk), lerp(800, 700, pk)] : coinP },
      held: pk > .5 && put < 1 ? 1 : undefined, heldDraw: (c, P, s) => PR.coin(c, P[0], P[1] - 10 * s, s * .5, { rot: .25 }) } });
  vignette(ctx); }
function s239(ctx, t, T) { const z = lerp(1, 3.2, E.inCubic(clamp((T - 135.3) / 1.7)));
  ctx.save(); zoomAll(ctx, z, 1000, 470); deskTop(ctx, '#2a3420'); glowSpot(ctx, 600, 300, 700, PAL.gasRGB, .5);
  ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(960, 700, 200, 30, 0, 0, TAU); ctx.fill();
  PR.coin(ctx, 960, 540, 2.0, { rot: T * 2.2 }); glint(ctx, 1000 + 40 * Math.sin(T * 13.8), 470, .8, 1.2); ctx.restore();
  vignette(ctx, .45); flash(ctx, .8 * ramp(T, 136.6, .4)); }   // ревью: вспышка ≤ 0,5 с

// ---------- 2.15–2.18 Erie: доска и пресс ----------
function erieBoard(ctx, T, o) { PR.brassBoard(ctx, 150, 110, 1620, 860, { title: 'ERIE' });
  const va = o.v ?? 1; ctx.save(); ctx.beginPath(); ctx.rect(150, 960 - 820 * va, 700, 820 * va); ctx.clip(); CH.chalkFigure(ctx, 'vanderbilt', 440, 880, 1.25); ctx.restore();
  PR.chalkText(ctx, 'CORNELIUS VANDERBILT', 450, 920, 40, { u: o.name ?? 1 });
  const sk = o.sack ?? 1; PR.chalkIcon(ctx, 'sack', 700, 760, 1.2 * sk, {}); PR.chalkIcon(ctx, 'sack', 640, 820, 1.0 * sk, {});
  PR.chalkLine(ctx, [[820, 560], [1180, 560]], { u: o.arrow ?? 1, arrow: true, w: 6 });
  const n = o.n ?? 5; for (let i = 0; i < n; i++) { const y = 760 - i * 34; ctx.save(); ctx.translate(1400, y); ctx.fillStyle = 'rgba(244,230,192,.16)'; ctx.fillRect(-110, -18, 220, 36); ctx.strokeStyle = 'rgba(244,230,192,.9)'; ctx.lineWidth = 5; ctx.strokeRect(-110, -18, 220, 36); ctx.restore(); }
  PR.chalkText(ctx, 'ERIE', 1400, 760 - n * 34 - 20, 48, {});
  for (const [u, k] of (o.fly || [])) if (u > 0 && u < 1) { const x = lerp(1400, 640, u), y = lerp(600, 620, u) - Math.sin(Math.PI * u) * 120; ctx.save(); ctx.translate(x, y); ctx.rotate(u * 2); ctx.strokeStyle = 'rgba(244,230,192,.9)'; ctx.lineWidth = 5; ctx.strokeRect(-110, -18, 220, 36); ctx.restore(); }
  if (o.press) { PR.chalkIcon(ctx, 'press', 1650, 620, 1.1, {}); } }
function s216(ctx, t, T) { boardBg(ctx); ctx.save(); thud(ctx, T, [57.38]); zoomAll(ctx, lerp(1, 1.04, sm(T, 57.2, 60.2)));
  erieBoard(ctx, T, { v: sm(T, 57.25, 57.9), name: ramp(T, 57.6, .6), arrow: sm(T, 58.6, 59.1), n: 5 - Math.floor(clamp((T - 59.3) / .9) * 3), fly: [0, 1, 2].map(i => [clamp((T - 59.0 - i * .3) / .5), i]) });
  ctx.restore(); vignette(ctx, .3); }
function s218(ctx, t, T) { boardBg(ctx); ctx.save(); thud(ctx, T, [63.63, 64.73]); zoomAll(ctx, 1.04);
  const add = T > 64.73 ? 2 : 0; erieBoard(ctx, T, { n: 2 + add + (T > 65.2 ? 1 : 0), sack: lerp(1, .6, sm(T, 63.6, 65.6)), press: true, fly: [[clamp((T - 63.55) / .5), 0]] });
  if (T > 64.73 && T < 65.4) { const u = clamp((T - 64.73) / .4); for (let i = 0; i < 2; i++) { ctx.save(); ctx.translate(lerp(1650, 1400, u), lerp(620, 700 - i * 34, u)); ctx.strokeStyle = 'rgba(244,230,192,.9)'; ctx.lineWidth = 5; ctx.strokeRect(-110, -18, 220, 36); ctx.restore(); } }
  ctx.restore(); vignette(ctx, .3); }
function s217(ctx, t, T) { blurBg(ctx, 'study', V(1100, 520, 1.4), 9); ctx.fillStyle = 'rgba(20,10,6,.25)'; ctx.fillRect(0, 0, W, H);
  const d = ctx.createLinearGradient(0, 660, 0, H); d.addColorStop(0, '#3e4a2c'); d.addColorStop(1, '#1a200e'); ctx.fillStyle = d; ctx.fillRect(0, 660, W, H - 660); ctx.fillStyle = INK; ctx.fillRect(0, 657, W, 5);
  const cyc = ((T - 60.2) / 1.5) % 1, u = cyc < .5 ? sm(cyc, 0, .5) : 1 - sm(cyc, .5, 1);
  PR.handPress(ctx, 760, 960, .9, { u });
  const out = sm(T, 61.0, 61.8), sign = sm(T, 62.0, 62.7), stack = sm(T, 62.7, 63.1);
  for (let i = 0; i < 3; i++) PR.shareCert(ctx, 1460 + i * 3, 900 - i * 8, .32, { title: 'ERIE RAILWAY · SHARE', rot: .03 });
  const cx = lerp(1060, 1250, out), cy = lerp(930, 860, out) - stack * 40;
  if (stack < 1) PR.shareCert(ctx, lerp(cx, 1460, stack), lerp(cy, 880, stack), .32, { title: 'ERIE RAILWAY · SHARE', rot: .03 });
  if (sign > 0 && sign < 1) { ctx.save(); ctx.strokeStyle = '#1a1210'; ctx.lineWidth = 4; ctx.beginPath(); for (let k = 0; k <= 20 * sign; k++) { const x = 1200 + k * 6, y = 905 + Math.sin(k * 1.3) * 8; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore(); }
  // рука Фиска (лиловый рукав, перстень) крутит ворот пресса — вход слева
  handIn(ctx, T, Cfisk, FISK_SLEEVE, { at: [-260, 1560], fs: 1.4, hand: 'R', facing: 1, target: [700 + 60 * Math.cos(T * 4.2), 560 + 40 * Math.sin(T * 4.2)], w: 32,
    after: r => glint(ctx, r.hr[0], r.hr[1] - 10, .5 + .5 * Math.sin(T * 7), .5) });
  handIn(ctx, T, Cg, '#2a2224', { at: [2300, 1600], fs: 1.35, hand: 'L', facing: -1, target: sign > 0 && sign < 1 ? [1200 + 120 * sign, 900] : [1500, 760], heldDraw: CH.quill(1) });
  vignette(ctx, .4); }

// ---------- 2.19 ордер под дверь ----------
function s219(ctx, t, T) { const v = V(960, 560, 1.04); bg(ctx, 'sdoor', v); ctx.save(); view(ctx, v);
  for (const x0 of [760, 1080]) for (const fx of [0, 100]) { ctx.fillStyle = 'rgba(14,6,2,.92)'; ctx.beginPath(); ctx.roundRect(x0 + fx + Math.sin(T * 2 + fx) * 3, 736, 80, 18, 6); ctx.fill();
    const g = ctx.createLinearGradient(0, 752, 0, 1060); g.addColorStop(0, 'rgba(14,6,2,.7)'); g.addColorStop(1, 'rgba(14,6,2,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0 + fx, 752); ctx.lineTo(x0 + fx + 80, 752); ctx.lineTo(x0 + fx + 150, 1060); ctx.lineTo(x0 + fx + 20, 1060); ctx.closePath(); ctx.fill(); }
  const u = sm(T, 66.0, 66.9); ctx.save(); ctx.beginPath(); ctx.rect(0, 748, W, 400); ctx.clip(); ctx.translate(960, lerp(700, 880, u)); ctx.transform(1, 0, -.25, .42, 0, 0);
  PR.docSheet(ctx, 0, 0, .55, { title: 'WARRANT', lines: 6, sig: true, seal: true, rot: 0 }); ctx.restore();
  ctx.restore(); vignette(ctx); }
// ---------- 2.20, 2.22 пристань ночью: лодка ----------
function boatFigs(ctx, x, y, s, T, pat = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const row = Math.sin(T * 3);   // ревью: люди в шляпах (силуэты с каймой фонаря), гребец с вёслами
  ctx.lineJoin = 'round'; ctx.lineCap = 'round'; const C = '#221820', RIM = 'rgba(255,200,120,.85)';
  const sh = f => { ctx.beginPath(); f(); ctx.fillStyle = C; ctx.fill(); ctx.strokeStyle = RIM; ctx.lineWidth = 6; ctx.stroke(); };
  // весло (за гребцом): от уключины в воду
  const ox = -40 + row * 40; ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(ox, -150); ctx.lineTo(-260 - row * 60, 40); ctx.stroke(); ctx.fillStyle = '#5a3a22'; ctx.beginPath(); ctx.ellipse(-270 - row * 60, 46, 34, 12, .6, 0, TAU); ctx.fill();
  // толстый гребец (Фиск): широкий корпус, голова в котелке с рыжими кудрями, руки к веслу
  const lean = row * 14;
  sh(() => { ctx.moveTo(-210, -40); ctx.quadraticCurveTo(-230 + lean, -230, -140 + lean, -250); ctx.quadraticCurveTo(-50 + lean, -250, -30 + lean, -150); ctx.quadraticCurveTo(-20, -60, -40, -40); ctx.closePath(); });
  ctx.fillStyle = '#a85a28'; for (const dx of [-36, 0, 36]) { ctx.beginPath(); ctx.arc(-120 + lean + dx, -300, 18, 0, TAU); ctx.fill(); }
  sh(() => ctx.ellipse(-120 + lean, -305, 44, 46, 0, 0, TAU));
  sh(() => { ctx.ellipse(-120 + lean, -345, 40, 30, 0, Math.PI, TAU); }); sh(() => { ctx.ellipse(-120 + lean, -345, 62, 10, 0, 0, TAU); });   // котелок
  for (const w of [[30, RIM], [24, C]]) { ctx.strokeStyle = w[1]; ctx.lineWidth = w[0]; ctx.beginPath(); ctx.moveTo(-90 + lean, -210); ctx.lineTo(-50 + lean, -170); ctx.lineTo(ox - 10 - 50 * pat, -150 - 30 * pat * Math.abs(Math.sin(T * 9))); ctx.stroke(); }
  // маленький Гулд на саквояже: цилиндр, борода
  ctx.fillStyle = '#5a3420'; ctx.fillRect(60, -70, 130, 50); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(60, -70, 130, 50);
  sh(() => { ctx.moveTo(70, -66); ctx.quadraticCurveTo(64, -170, 120, -178); ctx.quadraticCurveTo(176, -170, 170, -66); ctx.closePath(); });
  sh(() => ctx.ellipse(120, -212, 32, 34, 0, 0, TAU));
  ctx.fillStyle = '#100a08'; ctx.beginPath(); ctx.ellipse(124, -192, 26, 20, 0, 0, Math.PI); ctx.fill();   // борода
  sh(() => { ctx.rect(96, -300, 48, 62); }); sh(() => ctx.ellipse(120, -240, 48, 8, 0, 0, TAU));   // цилиндр
  ctx.restore(); }
function s220(ctx, t, T) { const v = cam(T, 67.4, 69.5, V(860, 600, 1.15), V(820, 600, 1.15)); bg(ctx, 'pier', v);
  const u = sm(T, 67.4, 69.6), P = toS(v, [lerp(470, 330, u), lerp(680, 660, u)]), s = .46 * v.k;
  boatFigs(ctx, P[0], P[1], s, T); PR.rowboat(ctx, P[0], P[1], s, T, { facing: -1 });
  ctx.save(); ctx.filter = 'blur(20px)'; ctx.fillStyle = 'rgba(180,190,210,.18)'; ctx.fillRect(0, 560 * v.k - 100, W, 160); ctx.restore();
  vignette(ctx, .4, '6,8,20'); }
function s221(ctx, t, T) { boardBg(ctx); const u = sm(T, 69.6, 72.2); ctx.save(); zoomAll(ctx, 1.12, lerp(700, 1220, u), 540);
  PR.hudsonMap(ctx, 200, 140, 1520, 800, { u });
  const sh = sm(T, 70.6, 71.6); PR.chalkIcon(ctx, 'sheriff', lerp(1500, 1040, sh), 760, 1.1, {});
  ctx.restore(); vignette(ctx, .3); }
function flipPlate(ctx, x, y, s, T, t0) { const cyc = T - t0; let txt, sy = 1;
  if (cyc < 0) txt = '$6,000,000'; else { const k = Math.floor(cyc / .6), f = (cyc % .6) / .6; txt = k % 2 ? '$7,000,000' : '$6,000,000'; sy = Math.abs(Math.cos(Math.PI * Math.min(1, f * 3))); if (cyc > 2.4) { txt = '$7,000,000'; sy = .18; } }
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s * Math.max(.12, sy)); PR.nodePlate(ctx, 0, 0, 420, 110, txt, {}); ctx.restore(); }
function s222(ctx, t, T) { const v = cam(T, 72.7, 77.4, V(760, 620, 1.5), V(720, 620, 1.5)); bg(ctx, 'pier', v);
  const P = toS(v, [360, 700]), s = .6 * v.k, pat = inW(T, 73.0, 74.4) ? 1 : 0;
  boatFigs(ctx, P[0], P[1], s, T, pat); PR.rowboat(ctx, P[0], P[1], s, T, { facing: -1 });
  flipPlate(ctx, P[0] + 75 * s, P[1] - 380 * s, .9, T, 74.69);
  vignette(ctx, .4, '6,8,20'); PR.attribution(ctx, T, 'sources disagree', { at: 75.85, corner: 'br' }); }
// ---------- 2.23–2.25 Олбани ----------
function s223(ctx, t, T) { const v = V(960, 560, 1.06); bg(ctx, 'legis', v); const u = sm(T, 77.4, 80.9);
  stand(ctx, v, T, Cg, { at: [lerp(990, 965, u), lerp(1090, 960, u)], fs: lerp(.6, .5, u), view: 'back', facing: 1, walk: T * 1.2, shadow: true, held: 1, heldDraw: (c, P, s) => PR.satchel(c, P[0], P[1] + 60 * s, s * .32, {}) }, FS.gould);
  vignette(ctx); cap(ctx, T, 'ALBANY · STATE LEGISLATURE', 77.6, 80.8); }
function s224(ctx, t, T) { const v = V(660, 720, 1.5); bg(ctx, 'legis', v);
  const put = sm(T, 81.0, 81.6), op = sm(T, 82.0, 82.4), P = toS(v, [lerp(500, 420, put), lerp(760, 930, put)]);
  PR.satchel(ctx, P[0], P[1], .5 * v.k * .6, { open: op > .5 ? 1 : 0 });
  if (op > .5) PR.greenbacks(ctx, P[0] - 60, P[1] - 110, .3, { n: 6, fan: .3 });
  handIn(ctx, T, Cg, '#2a2224', { at: [2200, 1700], fs: 1.3, hand: 'L', facing: -1, target: [P[0] + 120, P[1] - 120 + (op > 0 && op < 1 ? -20 : 0)] });
  vignette(ctx); PR.attribution(ctx, T, '$500,000 · reportedly', { at: 81.6, corner: 'br' }); }
const ROWS = [[780, 790, [[120, 760], [1160, 1820]], .26], [830, 850, [[60, 720], [1200, 1880]], .3], [900, 905, [[0, 700], [1240, 1920]], .36]];
const LEG = (() => { const out = []; let i = 0; for (const [y, clipY, spans, s] of ROWS) for (const [x0, x1] of spans) for (let x = x0 + 60; x < x1 - 40; x += 150 + (i % 3) * 20) out.push({ x, y, clipY, s, i: i++, hat: ['none', 'top', 'none', 'bowler'][i % 4] }); return out; })();
function s225(ctx, t, T) { const v = V(960, 600, 1.2); bg(ctx, 'legis', v);
  ctx.save(); view(ctx, v);
  for (const L0 of LEG) { const wave = sm(T, 85.45 + (L0.x / 1920) * .7, 85.85 + (L0.x / 1920) * .7); ctx.save(); ctx.beginPath(); ctx.rect(-100, 0, 2200, L0.clipY); ctx.clip();
    CH.crowdFig(ctx, L0.x, L0.y + 120 * L0.s, L0.s * 1.5, { hat: L0.hat, prof: 0, haze: .05, hk: .95, wk: 1, arm: wave * .9, armSide: L0.i % 2 ? 1 : -1, rim: 'rgba(255,214,150,.4)' }); ctx.restore(); }
  PR.satchel(ctx, 960, 1000, .26, {});
  ctx.restore();
  const ins = ramp(T, 86.7, .3); if (ins > 0) { ctx.save(); ctx.globalAlpha = ins; thud(ctx, T, [87.35]); ctx.fillStyle = '#2a1a10'; ctx.fillRect(1180, 560, 620, 420); ctx.strokeStyle = PAL.brass; ctx.lineWidth = 8; ctx.strokeRect(1180, 560, 620, 420);
    ctx.save(); ctx.beginPath(); ctx.rect(1180, 560, 620, 420); ctx.clip(); PR.shareCert(ctx, 1490, 800, .5, { title: 'ERIE RAILWAY · SHARE' }); PR.rubberStamp(ctx, 1490, 800, .5, { text: 'LEGAL', down: sm(T, 87.0, 87.35), imprint: T > 87.35 ? 1 : 0 }); ctx.restore(); ctx.restore(); }
  vignette(ctx); }

// ---------- Фиск: Erie, опера ----------
const EV = V(960, 560, 1.06);
const paperH = PR.paperHeld(1, -.15);
function clerksBack(ctx, v, T, xs, o = {}) { xs.forEach((x, i) => stand(ctx, v, T, XfC[i], { at: [x, 1000], fs: .52, view: o.view || 'threeQuarter', facing: o.facing ?? 1, shadow: true, look: o.look || [.3, 0], held: 1, heldDraw: paperH, R: { k: 1, fig: o.out ? [200, XfC[i].spec.rig.sh[0][1] + 60] : [120, XfC[i].spec.rig.sh[0][1] + 290] }, walk: o.walk ? T * 1.8 + i * .33 : undefined }, FS.fiskClerk)); }
function s228(ctx, t, T) { const v = cam(T, 96.4, 96.75, V(900, 600, 1.1), V(780, 650, 1.38), E.outCubic); bg(ctx, 'erie', v);
  clerksBack(ctx, v, T, [380, 980]);
  const r = stand(ctx, v, T, Cfisk, { at: [660, 1040], fs: .6, view: 'threeQuarter', facing: 1, shadow: true, mouth: 'grin', eyes: 'wide', brows: [20, .2], look: [.2, -.1],
    L: { k: 1, fig: [-330, Cfisk.spec.rig.sh[0][1] - 200] }, R: { k: 1, fig: [330, Cfisk.spec.rig.sh[0][1] - 200] }, legs: '#3a2a3e' }, FISK_SLEEVE);
  vignette(ctx); cap(ctx, T, 'JIM FISK', 96.6); }
function medalOn(ctx, P, s) { PR.medal(ctx, P[0], P[1], s); }
function s229(ctx, t, T) { const jerk = T > 99.45 ? E.outCubic(clamp((T - 99.45) / .2)) : 0, push = sm(T, 100.9, 102.2);
  const v = lerpV(lerpV(V(720, 690, 1.42), V(700, 650, 1.55), jerk), V(690, 560, 1.6), push); bg(ctx, 'erie', v);
  const bow = sm(T, 98.6, 99.0) * (1 - sm(T, 99.4, 99.8)), heel = T > 98.05 && T < 98.2 ? -10 : 0, pin = sm(T, 100.55, 101.1);
  const tf = CfiskC.spec.rig.sh[0][1];
  const r = stand(ctx, v, T, CfiskC, { at: [700, 1030 + heel], fs: .6, view: 'threeQuarter', facing: 1, shadow: true, lean: .35 * bow, mouth: inW(T, ...L.fisk1) ? shoutM(T) : T > 100.2 ? 'smile' : 'grin', eyes: 'wide', brows: [16, .15], look: [.3, -.1 + .4 * bow],
    L: { k: 1, fig: [-120, tf + 260] }, R: { k: 1, fig: pin > 0 ? [lerp(160, 30, pin), lerp(tf + 260, tf + 90, pin)] : [140, tf + 270 - 40 * bow] }, legs: '#3a2a3e', held: pin > 0 && pin < 1 ? 1 : undefined, heldDraw: (c, P, s) => PR.medal(c, P[0], P[1] + 20 * s, s * .55) }, FISK_SLEEVE);
  const chest = [(r.sh[0][0] + r.sh[1][0]) / 2, (r.sh[0][1] + r.sh[1][1]) / 2];
  glint(ctx, chest[0] + 6 * r.s, chest[1] + 50 * r.s, Math.max(0, 1 - Math.abs(T - 99.6) / .25), 1.2);
  if (pin >= 1) { const sw = Math.sin((T - 101.1) * 9) * Math.exp(-(T - 101.1) * 3) * .2; ctx.save(); ctx.translate(chest[0] + 40 * r.s, chest[1] + 40 * r.s); ctx.rotate(sw); PR.medal(ctx, 0, 220 * r.s * .55, r.s * .55); ctx.restore(); }
  vignette(ctx); }
function s230(ctx, t, T) { const u = (T - 102.2) / 2.9, v = cam(T, 102.2, 105.1, V(820, 640, 1.2), V(1100, 640, 1.2)); bg(ctx, 'erie', v);
  const x0 = lerp(420, 1240, u), ph = T * 1.9;
  for (let i = 2; i >= 0; i--) stand(ctx, v, T, XfC[i], { at: [x0 - 190 * (i + 1), 1050], fs: .5, view: 'side', facing: 1, walk: ph + (i % 2) * .5, shadow: true, held: 1, heldDraw: paperH }, FS.fiskClerk);
  stand(ctx, v, T, CfiskC, { at: [x0, 1050], fs: .56, view: 'side', facing: 1, walk: ph, shadow: true, mouth: 'O', eyes: 'rest', brows: [10, .1], legs: '#3a2a3e', look: [1, -.2] }, FISK_SLEEVE);
  vignette(ctx); }
const OPV = V(960, 560, 1.12);
const LAMPS = [[[192, 342], 105.5], [[1728, 342], 105.6], [[710, 265], 106.2], [[1210, 265], 106.3], [[960, 180], 106.9]];
function operaLights(ctx, v, T) { for (const [p, at] of LAMPS) { const a = ramp(T, at, .3); if (a <= 0) continue; const P = toS(v, p); glowSpot(ctx, P[0], P[1], 220 * v.k, PAL.gasRGB, .45 * a); } }
function s231(ctx, t, T) { const v = cam(T, 105.1, 107.5, V(960, 640, 1.35), V(960, 520, 1.15)); bg(ctx, 'opera', v);
  ctx.fillStyle = 'rgba(10,4,2,.35)'; ctx.fillRect(0, 0, W, H); operaLights(ctx, v, T);
  const u = sm(T, 105.1, 107.5);
  stand(ctx, v, T, Cfisk, { at: [960, lerp(1010, 760, u)], fs: lerp(.46, .36, u), view: 'back', facing: 1, walk: T * 1.6, shadow: true, L: { k: 1, fig: [-300, Cfisk.spec.rig.sh[0][1] - 150] }, R: { k: 1, fig: [300, Cfisk.spec.rig.sh[0][1] - 150] }, legs: '#3a2a3e' }, FISK_SLEEVE);
  vignette(ctx); }
function poster(ctx, x, y) { PR.oilPainting(ctx, x, y, 300, 220, { seed: 11 }); }   // ревью S5: живопись эпохи вместо плоской заглушки
function s232(ctx, t, T) { const v = V(1320, 520, 1.6); bg(ctx, 'erie', v); ctx.save(); view(ctx, v); poster(ctx, 1000, 430); ctx.restore();
  const sc = sm(T, 107.6, 109.2), P = toS(v, [1310, 500]);
  ctx.save(); ctx.translate(P[0] + 20, lerp(P[1] + 30, P[1], sc)); PR.deskSign(ctx, 0, 0, .55, 'ERIE RAILWAY · OFFICES'); ctx.restore();
  handIn(ctx, T, Cclerk, CH.CLERK_SLEEVE, { at: [2350, 1750], fs: 1.35, hand: 'L', facing: -1, target: [P[0] + 210 + 6 * Math.sin(T * 14) * (sc < 1 ? 1 : 0), P[1] - 30], after: r => CH.clerkGarter(ctx, r),
    heldDraw: (c, Q, s) => { c.save(); c.translate(Q[0], Q[1]); c.rotate(-2.6 + Math.sin(T * 14) * .3 * (sc < 1 ? 1 : 0)); c.fillStyle = '#5a3a20'; c.fillRect(-10 * s, -20 * s, 20 * s, 70 * s); c.fillStyle = '#9aa0a8'; c.fillRect(-4 * s, -90 * s, 8 * s, 70 * s); c.restore(); } });
  vignette(ctx); }
function s233(ctx, t, T) { boardBg(ctx); ctx.save(); zoomAll(ctx, lerp(1, 1.18, sm(T, 110.0, 114.4)), 1240, 560);
  PR.brassBoard(ctx, 150, 120, 1620, 840, {}); PR.twoHouses(ctx, 960, 640, 1, { win: ramp(T, 111.0, .5), pass: 0 });
  const ja = ramp(T, 111.4, .6); if (ja > 0) CH.chalkFigure(ctx, 'josie', 1262, 600, .42, { a: ja });
  PR.chalkText(ctx, 'JOSIE MANSFIELD', 1260, 900, 44, { u: ramp(T, 113.1, .6) });
  ctx.restore(); vignette(ctx, .3); }
function s234(ctx, t, T) { boardBg(ctx); const pass = sm(T, 114.6, 116.0), go = sm(T, 116.0, 117.1);
  ctx.save(); zoomAll(ctx, 1.05, lerp(820, 1100, go), 560);
  PR.brassBoard(ctx, 150, 120, 1620, 840, {}); PR.twoHouses(ctx, 960, 640, 1, { win: 1, pass });
  CH.chalkFigure(ctx, 'josie', 1262, 600, .42, {});
  if (go > 0) PR.chalkIcon(ctx, 'man', lerp(700, 1220, go), 520, .7, {});
  ctx.restore();
  handIn(ctx, T, Cfisk, FISK_SLEEVE, { at: [-300, 1700], fs: 1.4, hand: 'R', facing: 1, target: [lerp(760, 1180, pass), pass < 1 ? 470 : 760], heldDraw: chalkStick, w: 32 });
  vignette(ctx, .3); }
const ERIE_CORNER = [[1700, 655], [1920, 655], [1920, 990], [1700, 990]];
let EC = null; const ecMask = () => EC || (EC = masked(IM.erie, polyMask([ERIE_CORNER])));
function gouldCorner(ctx, v, T, o = {}) {   // ревью v2 №2: Гулд целиком на стуле плейта у маленького стола (масштаб стола), бёдра на сиденье, голени вниз; руки fatArms на столешнице
  ctx.save(); view(ctx, v); PR.hourglass(ctx, 1872, 636, .12, { u: o.sand ?? .3 }); ctx.restore();
  // ревью Рауана v3: сидя за столом читался «голова над столом без тела» — Гулд стоит у стола целиком, рука к песочным часам
  stand(ctx, v, T, Cg, { at: [1650, 905], fs: .44, view: 'threeQuarter', facing: 1, look: [.5, .3], eyes: o.eyes || 'lid', mouth: o.mouth || 'flat', shadow: true, legs: '#1e1a1c',
    R: { k: 1, to: [1845, 645] } }, FS.gould); }
function s235(ctx, t, T) { const pan = E.inOutCubic(clamp((T - 119.0) / .38)), v = lerpV(V(880, 600, 1.15), V(1320, 620, 1.6), pan);
  ctx.save(); ctx.filter = pan > 0 && pan < 1 ? `blur(${(12 * Math.sin(Math.PI * pan)).toFixed(1)}px)` : 'none';
  bg(ctx, 'erie', v);
  if (pan > .5) gouldCorner(ctx, v, T, { sand: T > 119.9 ? clamp((T - 119.9) / 6) : .6, L: T > 119.7 && T < 120.1 ? [1735, 600] : undefined, mouth: inW(T, ...L.gould) ? talk(T, 3) : 'flat' });
  clerksBack(ctx, v, T, [420, 640], { out: true, look: [.8, 0] });
  const go = sm(T, 118.0, 119.1), fx = lerp(900, 1560, go);
  if (go < 1) { ctx.save(); ctx.globalAlpha = 1 - sm(T, 118.8, 119.1);
    stand(ctx, v, T, Cfisk, { at: [fx, 1040], fs: .58, view: go > 0 ? 'side' : 'threeQuarter', facing: 1, walk: go > 0 ? T * 1.8 : undefined, shadow: true, mouth: inW(T, ...L.fisk2) ? talk(T, 2) : 'smile', eyes: 'rest', look: [-.6, -.1],
      held: 0, heldDraw: (c, P, s) => PR.topHatProp(c, P[0], P[1] + 30 * s, s * .5, { rot: .2 }), R: { k: 1, fig: [120, Cfisk.spec.rig.sh[0][1] + 250] }, legs: '#3a2a3e' }, FISK_SLEEVE); ctx.restore(); }
  ctx.restore(); vignette(ctx); }
function s236(ctx, t, T) { const tilt = E.inOutCubic(clamp((T - 123.0) / .7)), v = lerpV(V(960, 440, 1.35), V(960, 640, 1.25), tilt); bg(ctx, 'opera', v); operaLights(ctx, v, 200);
  const fan = sm(T, 121.4, 121.8), turn = T > 122.0;
  stand(ctx, v, T, Xlady[0], { at: [780, 560], fs: .3, view: 'threeQuarter', facing: 1, skirt: true, legs: '#6a3a4a', held: 1, heldDraw: PR.fanHeld(), R: { k: 1, fig: [120, lerp(Xlady[0].spec.rig.sh[0][1] + 200, Xlady[0].spec.rig.sh[0][1] - 40, fan)] } }, FS.lady);
  stand(ctx, v, T, Xlady[1], { at: [1150, 560], fs: .3, view: 'threeQuarter', facing: -1, skirt: true, legs: '#4a2a5a', held: 1, heldDraw: PR.fanHeld('#3a4a6a'), R: { k: 1, fig: [120, lerp(Xlady[1].spec.rig.sh[0][1] + 200, Xlady[1].spec.rig.sh[0][1] - 40, fan)] } }, FS.lady);
  stand(ctx, v, T, Xmono, { at: [1290, 565], fs: .3, view: turn ? 'back' : 'threeQuarter', facing: -1 }, FS.monocle);
  const bow = sm(T, 120.9, 121.3) * (1 - sm(T, 121.6, 122.0));
  stand(ctx, v, T, CfiskC, { at: [960, 580], fs: .32, view: 'threeQuarter', facing: 1, lean: .3 * bow, mouth: 'grin', eyes: 'rest', legs: '#3a2a3e',
    R: { k: 1, to: T > 123.4 ? [1010, lerp(420, 480, sm(T, 123.6, 124.0))] : [1000, 470] } }, FISK_SLEEVE);
  // внизу: рабочие подбрасывают кепки, сверху летят сигары
  [[720, 945], [960, 955], [1200, 945]].forEach(([x, y], i) => { const up = sm(T, 123.5 + i * .1, 123.8 + i * .1); stand(ctx, v, T, Xwork[i], { at: [x, y], fs: .44, view: 'threeQuarter', facing: i === 2 ? -1 : 1, mouth: up > .5 ? 'O' : 'flat', eyes: 'rest', look: [0, -1],
    R: { k: 1, fig: [90, lerp(Xwork[i].spec.rig.sh[0][1] + 200, Xwork[i].spec.rig.sh[0][1] - 260, up)] }, L: { k: 1, fig: [-90, lerp(Xwork[i].spec.rig.sh[0][1] + 200, Xwork[i].spec.rig.sh[0][1] - 220, up)] } }, FS.worker);
    const cu = T - 123.8 - i * .1; if (cu > 0) { ctx.save(); view(ctx, v); PR.capProp(ctx, x + 30, y - 620 - Math.sin(Math.min(Math.PI, cu * 2.5)) * 240, .3, { rot: cu * 6 }); ctx.restore(); } });
  for (let i = 0; i < 6; i++) { const cu = T - 124.0 - i * .12; if (cu < 0) continue; ctx.save(); view(ctx, v); ctx.translate(820 + i * 60, 480 + cu * cu * 900); ctx.rotate(cu * 8 + i); CH.cigar(1, T)(ctx, [0, 0], .5); ctx.restore(); }
  vignette(ctx); }
function s237(ctx, t, T) { const dim = sm(T, 127.1, 127.9), lean = sm(T, 127.5, 128.2), go = sm(T, 129.2, 130.4);
  ctx.save(); ctx.beginPath(); ctx.rect(W / 2, 0, W / 2, H); ctx.clip(); ctx.translate(W / 4, 0);
  study(ctx, t, { v: V(900, 600, 1.3), T, light: lerp(1, .22, dim), g: { eyes: 'lid', look: [.1, .3], lean: .05 - .12 * lean, R: { k: 1, to: dim > 0 && dim < 1 ? [700, 680] : [1000, 815] } } });
  ctx.restore();
  const v = V(760, 640, 1.3);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W / 2, H); ctx.clip(); ctx.translate(-W / 4, 0); bg(ctx, 'erie', v); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W / 2, H); ctx.clip(); ctx.translate(-W / 4, 0);   // ревью Рауана v3: Фиск не заходит за разделитель
  const r = stand(ctx, v, T, CfiskC, { at: [lerp(820, 1600, go), 1030], fs: .58, view: go > 0 ? 'side' : 'threeQuarter', facing: 1, walk: go > 0 && go < 1 ? T * 1.6 : undefined, shadow: true, mouth: 'grin', eyes: 'rest', look: [.5, -.1], legs: '#3a2a3e' }, FISK_SLEEVE);
  const chest = [(r.sh[0][0] + r.sh[1][0]) / 2, (r.sh[0][1] + r.sh[1][1]) / 2]; glint(ctx, chest[0], chest[1] + 50 * r.s, Math.max(0, 1 - Math.abs(T - 128.95) / .3), 1.1);
  ctx.restore();
  vignette(ctx);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, PAL.brassHi); g.addColorStop(.5, PAL.brass); g.addColorStop(1, '#7a5a26');
  ctx.fillStyle = INK; ctx.fillRect(W / 2 - 9, 0, 18, H); ctx.fillStyle = g; ctx.fillRect(W / 2 - 5, 0, 10, H); }

export const SHOTS = [
  [0, 6.5, s201, '2.01'], [6.5, 9.4, s202, '2.02'], [9.4, 12.1, s203, '2.03'], [12.1, 16.8, s204, '2.04'], [16.8, 19.9, s205, '2.05'], [19.9, 21.9, s206, '2.06'], [21.9, 25.2, s207, '2.07'],
  [25.2, 29.8, s208, '2.08'], [29.8, 34.6, s209, '2.09'], [34.6, 39.3, s210, '2.10'], [39.3, 43.9, s211, '2.11'], [43.9, 49.8, s212, '2.12'], [49.8, 51.8, s213, '2.13'],
  [51.8, 54.3, s214, '2.14'], [54.3, 57.2, s215, '2.15'], [57.2, 60.2, s216, '2.16'], [60.2, 63.2, s217, '2.17'], [63.2, 65.8, s218, '2.18'], [65.8, 67.4, s219, '2.19'],
  [67.4, 69.5, s220, '2.20'], [69.5, 72.7, s221, '2.21'], [72.7, 77.4, s222, '2.22'], [77.4, 80.9, s223, '2.23'], [80.9, 84.4, s224, '2.24'], [84.4, 88.6, s225, '2.25'],
  [88.6, 91.9, s226, '2.26'], [91.9, 96.4, s227, '2.27'], [96.4, 97.75, s228, '2.28'], [97.75, 102.2, s229, '2.29'], [102.2, 105.1, s230, '2.30'], [105.1, 107.5, s231, '2.31'],
  [107.5, 110.0, s232, '2.32'], [110.0, 114.4, s233, '2.33'], [114.4, 117.15, s234, '2.34'], [117.15, 120.85, s235, '2.35'], [120.85, 125.6, s236, '2.36'], [125.6, 130.4, s237, '2.37'],
  [130.4, 134.5, s238, '2.38'], [134.5, DUR, s239, '2.39'],
];
export default makeFilm(SHOTS, DUR, REEN);
