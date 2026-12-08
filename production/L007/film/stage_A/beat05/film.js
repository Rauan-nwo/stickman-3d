// L007 stage_A/beat05 — бит 5 «пароход: две версии», строки 75–87, планы 5.01–5.21 по ../../storyboard.md. Длина = beat05.wav (76.969 с).
// Ужин выдуман — с 5.04 рамка гравюры (сепия), подписи окна «Gould's version» / «What Grant saw». Реплики: GOULD 29.45–31.68, GRANT 43.48–44.81, FISK 64.49–66.10, GRANT 66.60–67.26.
// Против однообразия ~60 с сепии: чередуются общий / крупный / деталь сверху / газетная полоса, обратная точка салона с 5.15.
import { E, clamp, lerp, W, H, toS, plate, glowSpot, armShadow, person, CH, PR, INK, SLEEVE, fatArms, gildedShade, TAU, PAL, sm, V, lerpV, cam, view, talk, inW, ramp,
  vignette, flash, thud, zoomAll, cap, IM, assets, bg, stand, sit, handIn, deskTop, salonBg, salonScene, SV, TABLE_Y, Cg2, Cgr2, Cfisk, CfiskC, FISK_SLEEVE, Cgr, smoke, engr, makeFilm, glint } from '../lib.js';

const DUR = 76.969;
const L = { gould: [29.45, 31.68], grant1: [43.48, 44.81], fisk: [64.49, 66.1], grant2: [66.6, 67.26] };
const sh = C => C.spec.rig.sh[0][1];
const GV = { title: 'A Dinner on the River', dateline: 'Long Island Sound, June 1869', right: "GOULD'S VERSION · as he told Congress", caption: "Gould's version", capAt: -1 };
const GS = { title: 'A Dinner on the River', dateline: 'Long Island Sound, June 1869', right: 'WHAT GRANT SAW · as we imagine it', caption: 'What Grant saw', capAt: -1 };
const Cg = CH.gould(), Cfs = CH.fisk(), Cgr3 = CH.grant();

// ---------- 5.01 (0–2.60) пароход в огнях, дым из труб, огни дрожат на воде ----------
function stacks(ctx, v, T) { ctx.save(); view(ctx, v); ctx.filter = 'blur(10px)'; for (const x0 of [1340, 1460]) for (let i = 0; i < 6; i++) { const u = (T * .3 + i / 6) % 1;
  ctx.fillStyle = `rgba(60,60,70,${.5 * (1 - u)})`; ctx.beginPath(); ctx.ellipse(x0 - u * 200, 90 - u * 160, 30 + 60 * u, 24 + 40 * u, 0, 0, TAU); ctx.fill(); } ctx.restore(); }
function shimmer(ctx, v, T) { ctx.save(); view(ctx, v); ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 26; i++) { const x = 980 + (i * 47) % 520, y = 590 + (i * 13) % 90, a = .3 + .3 * Math.sin(T * 6 + i * 1.7);
  ctx.fillStyle = `rgba(255,200,120,${a})`; ctx.fillRect(x, y, 26, 3); } ctx.restore(); }
function s501(ctx, t, T) { const v = cam(T, 0, 2.6, V(1000, 560, 1.12), V(1110, 560, 1.2)); bg(ctx, 'pier', v); stacks(ctx, v, T); shimmer(ctx, v, T);
  for (const p of [[1600, 300], [1700, 300], [1780, 420]]) { const P = toS(v, p); glowSpot(ctx, P[0], P[1], 120 * v.k, PAL.gasRGB, .3 + .1 * Math.sin(T * 5 + p[0])); }
  vignette(ctx, .4, '6,8,20'); }
// ---------- 5.02 (2.60–8.60) опера: Фиск ведёт Гранта наверх и распахивает портьеру ложи ----------
function s502(ctx, t, T) { const v = cam(T, 2.6, 8.6, V(960, 470, 1.3), V(960, 400, 1.45)); bg(ctx, 'opera', v);
  const up = sm(T, 2.8, 6.0), open = sm(T, 6.3, 7.2);
  const P = toS(v, [960, 210]); ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(P[0], P[1], 10, P[0], P[1], 300 * v.k); g.addColorStop(0, `rgba(255,220,150,${.8 * open})`); g.addColorStop(1, 'rgba(255,220,150,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  stand(ctx, v, T, Cgr3, { at: [930, lerp(760, 560, up)], fs: lerp(.36, .3, up), view: 'back', facing: 1, walk: up > 0 && up < 1 ? T * 1.4 : undefined, shadow: true, held: 1, heldDraw: CH.cigar(1, T), legs: '#1c2438' }, SLEEVE.grant);
  stand(ctx, v, T, Cfs, { at: [1060, lerp(740, 545, up)], fs: lerp(.36, .3, up), view: up < 1 ? 'back' : 'threeQuarter', facing: -1, walk: up > 0 && up < 1 ? T * 1.4 + .5 : undefined, shadow: true, mouth: up >= 1 ? 'grin' : 'flat', eyes: 'rest',
    R: { k: 1, fig: open > 0 ? [lerp(100, 300, open), sh(Cfs) - 80] : [120, sh(Cfs) + 280] }, legs: '#3a2a3e' }, FISK_SLEEVE);
  vignette(ctx); cap(ctx, T, 'JUNE 1869', 2.9, 6.2); }
// ---------- 5.03 (8.60–12.90) по сходням трое со спины: Грант, Фиск машет шляпой, Гулд последним; доска TO FALL RIVER ----------
function s503(ctx, t, T) { const v = cam(T, 8.6, 12.9, V(1120, 620, 1.25), V(1180, 600, 1.3)); bg(ctx, 'pier', v); stacks(ctx, v, T);
  const S = toS(v, [1560, 520]); ctx.save(); ctx.translate(S[0], S[1]); ctx.scale(v.k * .5, v.k * .5); ctx.fillStyle = '#efe2c2'; ctx.fillRect(-170, -40, 340, 80); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.strokeRect(-170, -40, 340, 80);
  ctx.font = PR.BOARD_FONT(44); ctx.fillStyle = '#2a1a10'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('TO FALL RIVER', 0, 2); ctx.fillStyle = INK; ctx.fillRect(-8, 40, 16, 120); ctx.restore();
  const u = clamp((T - 8.6) / 4.3), pos = (d, dx = 0) => { const k = clamp(u * 1.1 - d); return [lerp(1180, 1580, k) + dx * lerp(1, .7, k), lerp(1020, 700, k), lerp(.5, .36, k)]; };   // ревью: трое разведены по ширине — нет «двойной головы»
  const DX = [-170, 170, 0], people = [[Cg, SLEEVE.gould, .24, {}], [Cfs, FISK_SLEEVE, .12, { R: { k: 1, fig: [150, sh(Cfs) - 220 + 40 * Math.sin(T * 8)] }, held: 1, heldDraw: (c, P, s) => PR.topHatProp(c, P[0], P[1], s * .5, { rot: Math.sin(T * 8) * .3 }), legs: '#3a2a3e' }], [Cgr3, SLEEVE.grant, 0, { held: 1, heldDraw: CH.cigar(1, T), legs: '#1c2438' }]];
  for (const [i, [C, sl, d, o]] of people.entries()) { const [x, y, fs] = pos(d, DX[i]); stand(ctx, v, T, C, { at: [x, y], fs, view: 'back', facing: 1, walk: T * 1.5 + d * 3, shadow: true, ...o }, sl); }
  vignette(ctx, .4, '6,8,20'); }
// ---------- салон (ракурс пробы): фигуры для слоя гравюры ----------
const salonFig = (T, o) => x => salonScene(x, T, { noBg: true, layered: true, ...o });
const fiskCut = T => ({ mouth: 'smile', eyes: 'rest', look: [.6, .2], L: { k: 1, to: [470, 860] }, R: { k: 1, to: [580 + 30 * Math.sin(T * 7), 850] }, held: 1, heldDraw: (c, P, s) => { c.save(); c.translate(P[0], P[1]); c.rotate(-.6); c.fillStyle = '#c8c8d0'; c.fillRect(-4 * s, -120 * s, 8 * s, 120 * s); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(-4 * s, -120 * s, 8 * s, 120 * s); c.restore(); } });
const gouldUp = T => ({ look: [.8, .1], eyes: 'rest', lean: 0, L: { k: 1, to: [640, 860] }, R: { k: 1, to: [880, 860] } });
const RV = V(960, 600, 1.25);
// ---------- 5.04 (12.90–16.40) газетная полоса: два окна, левое с ужином; на «twice» правое обводится пером; вход в левое окно ----------
function paperPage(ctx, T, o) { PR.newspaperVersions(ctx, T, { title: 'A Dinner on the River', left: "GOULD'S VERSION · as he told Congress", right: 'WHAT GRANT SAW · as we imagine it', which: o.which,
  drawL: o.L ? (x, w, h) => { x.scale(w / W, h / H); o.L(x); } : undefined, drawR: o.R ? (x, w, h) => { x.scale(w / W, h / H); o.R(x); } : undefined, quote: o.quote, quoteSide: o.quoteSide }); }
const dinnerL = T => x => { salonBg(x); salonScene(x, T, { noBg: true, tableMask: () => plate(x, assets().salonTable, SV), fisk: fiskCut(T), gould: gouldUp(T) }); };
function s504(ctx, t, T) { const z = E.inCubic(clamp((T - 15.5) / .9));
  ctx.save(); zoomAll(ctx, lerp(1, 2.3, z), lerp(960, 520, z), lerp(540, 500, z));
  paperPage(ctx, T, { L: dinnerL(T), R: x => { plate(x, assets().salonR, RV); salonR(x, T, { grantFg: false }); } });   // ревью: второе окно сразу, не пустое
  const u = sm(T, 14.95, 15.5); if (u > 0) { ctx.save(); ctx.strokeStyle = '#1a1210'; ctx.lineWidth = 5; ctx.beginPath(); const per = 2 * (800 + 560), d = per * u, pts = [[1000, 220], [1800, 220], [1800, 780], [1000, 780], [1000, 220]];
    let left = d; ctx.moveTo(1000, 220); for (let i = 1; i < pts.length && left > 0; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], Lg = Math.hypot(bx - ax, by - ay), k = Math.min(1, left / Lg); ctx.lineTo(ax + (bx - ax) * k, ay + (by - ay) * k); left -= Lg; } ctx.stroke(); ctx.restore(); }
  ctx.restore(); }
// ---------- 5.05 (16.40–20.80) GOULD'S VERSION: Гулд прямо, ладони на скатерти; Фиск чинно режет мясо; Грант со спины слушает ----------
function s505(ctx, t, T) { engr(ctx, T, { ...GV, zoom: lerp(.55, .95, sm(T, 16.4, 18.0)) }, x => salonBg(x), salonFig(T, { fisk: fiskCut(T), gould: gouldUp(T) })); }
// ---------- скатерть сверху (5.06, 5.09) ----------
function cloth(x, T, o) { x.fillStyle = '#e8dcc4'; x.fillRect(0, 0, W, H); x.strokeStyle = 'rgba(120,90,60,.15)'; x.lineWidth = 3; for (let i = 0; i < W; i += 60) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); }
  PR.coin; const G = [900, 520];
  // перевёрнутый бокал (вид сверху-сбоку): ножка вверх
  x.save(); x.translate(G[0], G[1]); x.rotate(Math.PI); PR.glassProp(x, 0, 0, 1.6, { fill: 0 }); x.restore();
  if (o.coinOn) PR.coin(x, G[0], G[1] - 30, .55, { rot: .05 });
  if (o.bill) { x.save(); x.translate(1360, 820); x.rotate(-.1); PR.greenbacks(x, 0, 0, .45, { n: 1 }); x.restore(); } }
// стол салона крупно (5.06, 5.09): перевёрнутый бокал, монета на нём, гринбек ниже; руки Гулда
const TV5 = V(840, 640, 1.55);
const invGlass = (c, x, y, s = .42) => { c.save(); c.translate(x, y); c.scale(1, -1); PR.glassProp(c, 0, 0, s, { fill: 0 }); c.restore(); };
function s506(ctx, t, T) { const c1 = sm(T, 21.0, 21.7), b = sm(T, 22.4, 23.2);
  engr(ctx, T, { ...GV, zoom: 1 }, x => salonBg(x, TV5), salonFig(T, { v: TV5, gould: { look: [.5, .7], eyes: 'rest', L: { k: 1, to: b > 0 && b < 1 ? [lerp(700, 760, b), 870] : [650, 860] }, R: { k: 1, to: c1 < 1 ? [lerp(1000, 905, c1), lerp(860, 800, c1)] : [880, 860] },
      held: c1 < 1 ? 1 : undefined, heldDraw: (q, P, s2) => PR.coin(q, P[0], P[1] - 6, .07, { rot: .05 }) },
    table: q => { invGlass(q, 905, 865); if (c1 >= 1) PR.coin(q, 905, 832, .07, { rot: .05 }); if (b >= 1) { q.save(); q.translate(780, 880); q.rotate(-.1); PR.greenbacks(q, 0, 0, .1, { n: 1 }); q.restore(); } } })); }
function s509(ctx, t, T) { const lift = sm(T, 32.2, 32.9), down = sm(T, 33.2, 33.9);
  engr(ctx, T, { ...GV, zoom: 1 }, x => salonBg(x, TV5), salonFig(T, { v: TV5, gould: { look: [.5, .7], eyes: 'lid', L: { k: 1, to: [650, 860] }, R: { k: 1, to: [lerp(905, 900, lift), lerp(840, 790 + 60 * down, lift)] } },
    table: q => { PR.coin(q, 905, 870, .07, { flat: true }); invGlass(q, 905, lerp(865, 830 + 35 * down, lift) + (down >= 1 ? 0 : 0)); } })); }
// ---------- 5.07 (24.30–29.10) через плечо Гранта: солонка-«корабль» с крошками к краю, монета к хлебной корзинке; разводит ладони ----------
function s507(ctx, t, T) { const v = V(820, 640, 1.45), ship = sm(T, 24.6, 26.0), coin = sm(T, 26.4, 27.4), spread = sm(T, 28.2, 28.8);
  const sx = lerp(820, 600, ship), cx = lerp(900, 1060, coin);
  engr(ctx, T, { ...GV, zoom: 1 }, x => salonBg(x, v), salonFig(T, { v, gould: { look: [.8, .3], eyes: 'rest', L: { k: 1, to: spread > 0 ? [lerp(sx, 560, spread), 840] : [sx + 20, 845] }, R: { k: 1, to: spread > 0 ? [lerp(cx, 980, spread), 820] : [cx, 850] } },
    table: x => { x.save(); x.translate(sx, 850); x.fillStyle = '#f4f0e8'; x.beginPath(); x.ellipse(0, 0, 34, 14, 0, 0, TAU); x.fill(); x.strokeStyle = INK; x.lineWidth = 3; x.stroke(); x.fillStyle = '#c8a070'; for (let i = 0; i < 7; i++) x.fillRect(-20 + i * 6, -14 - (i % 3) * 4, 5, 5); x.restore();
      x.save(); x.translate(1080, 848); x.fillStyle = '#b8864a'; x.beginPath(); x.ellipse(0, 0, 60, 22, 0, 0, TAU); x.fill(); x.strokeStyle = INK; x.lineWidth = 3; x.stroke(); x.restore(); PR.coin(x, cx, 852, .08, { flat: true }); } })); }
// ---------- 5.08 (29.10–31.95) Гулд крупно: ладонь к груди, наклон головы ----------
function s508(ctx, t, T) { const v = V(780, 560, 1.6), hand = sm(T, 29.3, 29.8);
  engr(ctx, T, { ...GV, zoom: 1 }, x => salonBg(x, v), salonFig(T, { v, gould: { look: [.8, .05], eyes: 'rest', brows: [8, .15], tilt: .06 * hand, mouth: inW(T, ...L.gould) ? talk(T, 3) : 'flat', L: { k: 1, to: [650, 850] }, R: { k: 1, to: [lerp(880, 790, hand), lerp(850, 700, hand)] } } })); }
// ---------- 5.10 (35.30–36.80) спина Гранта неподвижна, сигара тлеет, дым ровной ниткой ----------
function s510(ctx, t, T) { const v = V(1300, 650, 1.6);
  engr(ctx, T, { ...GV, zoom: 1 }, x => salonBg(x, v), x => { const r = salonFig(T, { v, gould: gouldUp(T), grant: { after: rg => { x.save(); x.strokeStyle = 'rgba(230,230,235,.7)'; x.lineWidth = 4; x.beginPath(); x.moveTo(rg.hr[0] + 30, rg.hr[1] - 30); for (let k = 1; k < 20; k++) x.lineTo(rg.hr[0] + 30 + Math.sin(k * .5 + T) * 4, rg.hr[1] - 30 - k * 22); x.stroke(); x.restore(); } } })(x); }); }
// ---------- 5.11 (36.80–43.20) Грант вынимает сигару; «fictitious» впечатывается в подпись; в бокале Гранта пузырьки ----------
function bubbles(x, gx, gy, T, s = 1, k = 1) { for (let i = 0; i < 9; i++) { const u = (T * .8 + i / 9) % 1; x.fillStyle = `rgba(255,255,255,${.8 * k * (1 - u)})`; x.beginPath(); x.arc(gx + Math.sin(i * 2.3) * 14 * s, gy - u * 90 * s, (2 + (i % 3)) * s, 0, TAU); x.fill(); } }
function s511(ctx, t, T) { const out = sm(T, 37.3, 38.2), caption = T > 41.03 ? '“fictitious” — Gould’s testimony' : "Gould's version";
  engr(ctx, T, { ...GV, caption, zoom: 1, capAt: T > 41.03 ? 41.03 : -1 }, x => salonBg(x), x => salonFig(T, { fisk: { ...fiskCut(T), mouth: 'flat' }, gould: gouldUp(T),
    grant: { R: { k: 1, to: [lerp(1510, 1400, out), lerp(850, 760, out)] } }, table: q => { PR.glassProp(q, 1180, 800, .5, { fill: .7 }); bubbles(q, 1180, 770, T, .6, T > 40.5 ? 1 : .3); } })(x)); }
// ---------- 5.12 (43.20–45.10) бокал: рука Гранта стучит кончиком сигары по бокалу — пузырьки лопаются ----------
function s512(ctx, t, T) { const v = V(1230, 700, 1.6), taps = [43.55, 43.95, 44.35], tap = taps.some(a => T > a && T < a + .12) ? 1 : 0, pop = T > 44.5;
  engr(ctx, T, { ...GV, zoom: 1 }, x => salonBg(x, v), salonFig(T, { v, gould: gouldUp(T), grant: { R: { k: 1, to: [1225 + 20 * (1 - tap), 760 + 10 * tap] } },
    table: q => { PR.glassProp(q, 1180, 800, .5, { fill: .7 }); bubbles(q, 1180, 770, T, .6, pop ? .1 : 1); } })); }
// ---------- 5.13 (45.10–49.30) вилка Фиска зависает, улыбка сползает; Гулд медленно убирает руки; подпись «like a wet blanket» ----------
function s513(ctx, t, T) { const v = V(640, 620, 1.45), drop = sm(T, 45.9, 46.6), pull = sm(T, 46.5, 47.8), caption = T > 47.0 ? '“like a wet blanket” — Gould' : "Gould's version";
  engr(ctx, T, { ...GV, caption, zoom: 1, capAt: T > 47 ? 47 : -1 }, x => salonBg(x, v), salonFig(T, { v, fisk: { ...fiskCut(46), mouth: drop > .5 ? 'flat' : 'smile', brows: drop > .5 ? [-6, -.05] : undefined, R: { k: 1, to: [600, 790] } },
    gould: { ...gouldUp(T), eyes: 'lid', L: { k: 1, to: [lerp(640, 690, pull), lerp(860, 900, pull)] }, R: { k: 1, to: [lerp(880, 820, pull), lerp(860, 900, pull)] } } })); }
// ---------- салон, обратная точка (5.15–5.21): Гулд и Фиск напротив, на переднем плане плечо Гранта ----------

function salonR(x, T, o) { const a = assets(); if (!a) return; const v = o.v || RV;
  const g = o.gould || {}, f = o.fisk || {};
  if (!o.fiskStand) sit(x, v, T, Cfs, { at: [1130 - (o.close || 0) * 50, 800], fs: .52, view: 'threeQuarter', facing: -1, look: f.look || [-.4, .3], eyes: f.eyes || 'rest', mouth: f.mouth || 'grin', lean: f.lean || 0,
    L: { k: 1, to: [1080, 760] }, R: { k: 1, to: [1180, 770] } }, FISK_SLEEVE);
  else stand(x, v, T, Cfs, { at: [1180, 900], fs: .5, view: 'threeQuarter', facing: -1, look: [-.6, .5], eyes: 'rest', mouth: f.mouth || 'grin', lean: .2, R: { k: 1, to: f.bottle || [1060, 690] }, held: 1, heldDraw: (c, P, s) => { c.save(); c.translate(P[0], P[1]); c.rotate(2.0); PR.champagne(c, 0, 0, s * .5, {}); c.restore(); }, legs: '#3a2a3e' }, FISK_SLEEVE);
  const gfs = g.fs || .6;
  sit(x, v, T, Cg, { at: [790 + (o.close || 0) * 50, 800], fs: gfs, view: 'threeQuarter', facing: 1, look: g.look || [.3, .3], eyes: g.eyes || 'rest', mouth: g.mouth || 'flat', lean: g.lean || 0, tilt: g.tilt || 0,
    L: { k: 1, to: g.L || [740, 760] }, R: { k: 1, to: g.R || [860, 765] } }, SLEEVE.gould, c => { plate(c, a.salonRTable, v); if (o.table) { c.save(); view(c, v); o.table(c); c.restore(); } });
  if (o.grantFg !== false) { const q = o.grantFg || {};
    { const at = q.at || [1600, 1470], P = toS(v, q.R || [1380, 900]); x.save(); x.fillStyle = '#22304c'; x.strokeStyle = INK; x.lineWidth = 7; x.beginPath(); x.ellipse(at[0] + 260, 1150, 420, 200, -.25, 0, TAU); x.fill(); x.stroke(); x.restore();   // ревью: плечо Гранта на переднем плане
      CH.armIn(x, SLEEVE.grant, P, { from: [at[0] + 300, 1300], bend: 1, heldDraw: q.noCigar ? undefined : CH.cigar(1, T) }); }   // ревью S1: рука Гранта — короткое предплечье с края, не палка
    if (q.chair) { x.fillStyle = '#4a2416'; x.strokeStyle = INK; x.lineWidth = 8; x.beginPath(); x.roundRect(lerp(2000, 1500, q.chair), 520, 600, 700, 60); x.fill(); x.stroke(); } } }
function s514(ctx, t, T) { const u = sm(T, 49.6, 51.2);
  ctx.save(); zoomAll(ctx, lerp(1.55, 1.55, u), lerp(520, 1400, u), 500);
  paperPage(ctx, T, { L: dinnerL(48), R: x => { plate(x, assets().salonR, RV); salonR(x, T, { grantFg: false }); }, which: u > .5 ? 'R' : 'L' }); ctx.restore(); }
function s515(ctx, t, T) { const close = sm(T, 53.2, 54.8);
  engr(ctx, T, { ...GS, zoom: lerp(.6, .95, sm(T, 52.6, 53.8)) }, x => plate(x, assets().salonR, RV), x => salonR(x, T, { close, gould: { look: [.3, .2] } })); }
function s516(ctx, t, T) { const lean = sm(T, 57.7, 59.0);
  engr(ctx, T, { ...GS, zoom: 1 }, x => plate(x, assets().salonR, V(860, 600, 1.25)), x => salonR(x, T, { v: V(860, 600, 1.25), close: 1, gould: { fs: lerp(.6, .72, lean), lean: .25 * lean, look: [.2, .1], L: [lerp(800, 860, lean), 790], R: [lerp(900, 960, lean), 795] }, grantFg: { at: [1720, 1700] } })); }
function s517(ctx, t, T) { const v = lerpV(V(1060, 600, 1.2), V(1080, 620, 1.4), E.outCubic(clamp((T - 59.6) / .25))), pour = sm(T, 59.8, 60.2);
  engr(ctx, T, { ...GS, zoom: 1 }, x => plate(x, assets().salonR, v), x => salonR(x, T, { v, close: 1, fiskStand: true, fisk: { bottle: [1060, lerp(720, 680, pour)] }, grantFg: false,
    table: c => { PR.glassProp(c, 1000, 770, .3, { fill: 1 }); const foam = clamp((T - 60.3) / 1); if (foam > 0) { c.fillStyle = 'rgba(255,255,250,.9)'; c.beginPath(); c.ellipse(1000, 772 + 20 * foam, 40 + 50 * foam, 8 + 6 * foam, 0, 0, TAU); c.fill(); } } })); }
function s518(ctx, t, T) { const v = cam(T, 61.5, 64.1, V(960, 580, 1.15), V(960, 560, 1.04)), back = sm(T, 62.6, 63.6);
  engr(ctx, T, { ...GS, zoom: 1 }, x => plate(x, assets().salonR, v), x => salonR(x, T, { v, close: 1, gould: { lean: .25, look: [.2, .1] }, fisk: { lean: .25, look: [-.2, .1] }, grantFg: { R: [1250, 1010], noCigar: false } })); }
// ---------- бокал на переднем плане (5.19, 5.21) ----------
const GLV = V(1060, 720, 1.5);
function s519(ctx, t, T) { const reach = sm(T, 64.3, 65.6), cover = sm(T, 66.45, 66.75), drop = clamp((T - 66.9) / .4);
  engr(ctx, T, { ...GS, zoom: 1 }, x => plate(x, assets().salonR, GLV), x => { salonR(x, T, { v: GLV, close: 1, fiskStand: true, fisk: { bottle: [lerp(1250, 1110, reach), lerp(640, 700, reach)], mouth: inW(T, ...L.fisk) ? talk(T, 2) : 'grin' },
      gould: { look: [.2, .3] }, grantFg: { at: [1480, 1470], R: [lerp(1260, 1080, cover), lerp(1000, 790, cover)] },
      table: c => { PR.glassProp(c, 1080, 800, .3, { fill: .5 }); if (T > 66.9 && T < 67.3) { c.fillStyle = 'rgba(255,250,220,.9)'; c.beginPath(); c.arc(1110, lerp(700, 800, drop), 5, 0, TAU); c.fill(); } } }); }); }
function s521(ctx, t, T) { const v = lerpV(GLV, V(1080, 720, 1.6), E.inOutSine(clamp((T - 75.87) / 1.0)));
  engr(ctx, T, { ...GS, caption: 'both versions', zoom: 1 }, x => plate(x, assets().salonR, v), x => salonR(x, T, { v, close: 1, gould: { look: [.2, .3], eyes: 'lid' }, fisk: { mouth: 'flat' }, grantFg: { at: [1480, 1470], R: [1080, 790] },
    table: c => PR.glassProp(c, 1080, 800, .3, { fill: .5 }) })); }
function s520(ctx, t, T) { ctx.save(); zoomAll(ctx, lerp(1.1, 1, sm(T, 67.6, 72.5)));
  paperPage(ctx, T, { L: dinnerL(20), R: x => { plate(x, assets().salonR, V(860, 600, 1.25)); salonR(x, 59, { v: V(860, 600, 1.25), close: 1, gould: { fs: .72, lean: .25, look: [.2, .1], L: [860, 790], R: [960, 795] }, grantFg: false }); } });
  const q = sm(T, 71.7, 72.3); if (q > 0) { ctx.save(); ctx.font = '230px "Segoe Script", "Brush Script MT", italic Georgia, cursive'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.beginPath(); ctx.rect(880, 300, 200 * q, 400); ctx.clip(); ctx.fillStyle = '#1a1210'; ctx.fillText('?', 960, 500); ctx.restore(); }
  ctx.restore(); }
export const SHOTS = [
  [0, 2.6, s501, '5.01'], [2.6, 8.6, s502, '5.02'], [8.6, 12.9, s503, '5.03'], [12.9, 16.4, s504, '5.04'], [16.4, 20.8, s505, '5.05'], [20.8, 24.3, s506, '5.06'], [24.3, 29.1, s507, '5.07'],
  [29.1, 31.95, s508, '5.08'], [31.95, 35.3, s509, '5.09'], [35.3, 36.8, s510, '5.10'], [36.8, 43.2, s511, '5.11'], [43.2, 45.1, s512, '5.12'], [45.1, 49.3, s513, '5.13'], [49.3, 52.6, s514, '5.14'],
  [52.6, 57.6, s515, '5.15'], [57.6, 59.6, s516, '5.16'], [59.6, 61.5, s517, '5.17'], [61.5, 64.1, s518, '5.18'], [64.1, 67.6, s519, '5.19'], [67.6, 73.0, s520, '5.20'], [73.0, DUR, s521, '5.21'],
];
export default makeFilm(SHOTS, DUR, []);
