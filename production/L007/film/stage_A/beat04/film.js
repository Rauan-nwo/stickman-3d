// L007 stage_A/beat04 — бит 4 «дверь к президенту · II. The Inside Man», строки 58–74, планы 4.01–4.25 по ../../storyboard.md. Длина = beat04.wav (87.375 с).
// Реплики: CORBIN 12.86–15.09, GOULD 15.59–16.68, BUTTERFIELD 32.83–34.54, JULIA 56.69–58.99. What-if (4.18–4.22) — рамка гравюры.
import { E, clamp, lerp, W, H, toS, plate, glowSpot, armShadow, person, CH, PR, INK, SLEEVE, fatArms, gildedShade, TAU, PAL, sm, V, lerpV, cam, view, talk, inW, ramp,
  vignette, flash, thud, zoomAll, cap, IM, assets, bg, blurBg, stand, sit, handIn, deskBg, deskTop, boardBg, study, Cg, grantRoom, Cgr, Cj, JSEAT, GRANT, smoke, engr, makeFilm, masked, polyMask } from '../lib.js';

const DUR = 87.375;
const L = { corbin: [12.86, 15.09], gould: [15.59, 16.68], butter: [32.83, 34.54], julia: [56.69, 58.99] };
const REEN = [[12.611, 16.931], [32.584, 34.794], [56.439, 59.239]];
const Ccor = CH.corbin(), Cbut = CH.butterfield(), Cpor = CH.porter(), Cclerk = CH.clerk(), Xmsg = [CH.extra('messenger'), CH.extra('boyMessenger')];
const sh = C => C.spec.rig.sh[0][1];
const HAND = (px, o = {}) => { const f = o.font || `${px}px "Segoe Script", "Brush Script MT", "Lucida Handwriting", italic Georgia, cursive`; return f; };

// ---------- схема «кольцо» (узлы как в props ringDiagram; частичные состояния) ----------
const RP = { GOULD: [960, 300], FISK: [600, 300], CORBIN: [1320, 460], BUTTERFIELD: [560, 640], PORTER: [1360, 760], 'MRS. GRANT': [1640, 300], jennie: [1180, 640], grant: [960, 760] };
const NAMES = { GOULD: 'JAY GOULD', FISK: 'JIM FISK', CORBIN: 'ABEL CORBIN', BUTTERFIELD: 'GEN. DANIEL BUTTERFIELD', PORTER: 'HORACE PORTER', 'MRS. GRANT': 'MRS. GRANT' };
// o.nodes [[key, {dim, red, dy}]], o.edges [[a, b, {u, dash, red, cross, w, label}]], o.cameos [jennie?, grant?]
function ring(ctx, T, o) { PR.brassBoard(ctx, 150, 110, 1620, 860, {});
  const P = k => { const p = RP[k]; const n = (o.nodes || []).find(q => q[0] === k); return [p[0], p[1] + ((n && n[1] && n[1].dy) || 0)]; };
  for (const [a, b, e = {}] of o.edges || []) { const A = P(a), B = P(b), u = e.u ?? 1; PR.chalkLine(ctx, [A, B], { u, dash: e.dash, red: e.red, cross: e.cross, w: e.w || 6 });
    if (e.label && u > .6) { ctx.save(); ctx.globalAlpha = (u - .6) / .4; PR.chalkText(ctx, e.label, (A[0] + B[0]) / 2 + (e.lx || 0), (A[1] + B[1]) / 2 + (e.ly || -24), 34, { italic: true }); ctx.restore(); } }
  if ((o.cameos || []).includes('jennie')) CH.cameo(ctx, ...RP.jennie, .62, { who: 'jennie' });
  if ((o.cameos || []).includes('grant')) CH.cameo(ctx, ...RP.grant, .7, { who: 'grant' });
  for (const [k, n = {}] of o.nodes || []) { const [x, y] = P(k); ctx.save(); ctx.globalAlpha = n.a ?? 1; if (n.rot) { ctx.translate(x, y); ctx.rotate(n.rot); ctx.translate(-x, -y); }
    PR.nodePlate(ctx, x, y, Math.max(240, NAMES[k].length * 26), 64, NAMES[k], { dim: n.dim, red: n.red, hi: n.hi }); ctx.restore(); } }
const chequeIcon = (ctx, x, y) => { ctx.save(); ctx.translate(x, y); ctx.rotate(-.1); ctx.strokeStyle = 'rgba(244,230,192,.9)'; ctx.lineWidth = 5; ctx.strokeRect(-50, -26, 100, 52); ctx.font = PR.BOARD_FONT(26); ctx.fillStyle = 'rgba(244,230,192,.9)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', 0, 2); ctx.restore(); };

// ---------- гостиная Корбина ----------
const CAM_G = [1630, 410], CAM_J = [1760, 410];
function mantel(ctx, T, v, o = {}) { bg(ctx, 'corbin', v); ctx.save(); view(ctx, v); CH.cameo(ctx, ...CAM_G, .3, { who: 'grant' }); if (o.j != null) CH.cameo(ctx, lerp(1900, CAM_J[0], o.j), CAM_J[1], .3, { who: 'jennie' }); ctx.restore(); }
const ringHand = r => (c) => { c.save(); c.fillStyle = '#e8c060'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(r.hl ? r.hl[0] : 0, 0, 0, 0, TAU); c.restore(); };
function s401(ctx, t, T) { const v = cam(T, 0, 4.1, V(1320, 440, 1.5), V(1320, 430, 1.6)); mantel(ctx, T, v);
  const dust = inW(T, .6, 3.2);
  const G = toS(v, CAM_G); handIn(ctx, T, Ccor, SLEEVE.corbin, { hand: 'L', facing: -1, fs: 1.7, armK: 2.0, dx: 820, dy: 380, target: [G[0] + 40 + (dust ? 50 * Math.sin(T * 9) : 160), G[1] + 30], heldDraw: PR.hanky() });
  vignette(ctx); flash(ctx, inW(T, .3, .4) ? .8 : 0); PR.chapterTitle(ctx, T, { num: 'II.', name: 'THE INSIDE MAN', at: .4, H: 1580 }); }
function s402(ctx, t, T) { const v = V(1180, 620, 1.2); bg(ctx, 'corbin', v); ctx.save(); view(ctx, v); CH.cameo(ctx, ...CAM_G, .3, { who: 'grant' }); ctx.restore();
  const turn = T > 4.5, bow = sm(T, 5.3, 5.8) * (1 - sm(T, 6.6, 7.1));
  stand(ctx, v, T, Ccor, { at: [1300, 1000], fs: .56, view: turn ? 'threeQuarter' : 'back', facing: -1, shadow: true, lean: .12 + .3 * bow, look: [-.4, .1 + .4 * bow], eyes: 'rest', held: 1, heldDraw: PR.hanky(),
    R: { k: 1, fig: [40, sh(Ccor) + 120] }, L: { k: 1, fig: [-120, sh(Ccor) + 280] } }, SLEEVE.corbin);
  vignette(ctx); cap(ctx, T, 'ABEL CORBIN', 4.9); }
function s403(ctx, t, T) { const v = V(1320, 440, 1.6), j = sm(T, 7.75, 8.8); mantel(ctx, T, v, { j });
  const back = sm(T, 9.4, 10.0);
  const J = toS(v, [lerp(1900, CAM_J[0], j), CAM_J[1]]);
  handIn(ctx, T, Ccor, SLEEVE.corbin, { hand: 'L', facing: -1, fs: 1.7, armK: 2.0, dx: 700, dy: 380, target: [J[0] + 40 + 250 * back, J[1] + 50 + 100 * back],
    after: r => { ctx.save(); ctx.beginPath(); ctx.ellipse(r.hl[0] - 4, r.hl[1] + 6, 10, 6, .5, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = '#e8c060'; ctx.stroke(); ctx.restore(); } });
  vignette(ctx); cap(ctx, T, 'JENNIE GRANT CORBIN', 10.3); }
function s404(ctx, t, T) { boardBg(ctx); ctx.save(); thud(ctx, T, [12.08]); zoomAll(ctx, 1.04);
  ring(ctx, T, { cameos: ['jennie', 'grant'], nodes: [['CORBIN'], ['GOULD', { dim: true }]],
    edges: [['jennie', 'grant', { u: sm(T, 11.5, 12.1), label: 'sister', lx: -40 }], ['jennie', 'CORBIN', { u: sm(T, 11.9, 12.5), label: 'husband', lx: 120 }]] });
  ctx.restore(); vignette(ctx, .3); }
// двухплан: Корбин наливает херес сидящему Гулду; Гулд ставит рюмку, поворачивает ножку
function s405(ctx, t, T) { const v = V(1080, 620, 1.3); bg(ctx, 'corbin', v);
  const pour = sm(T, 12.7, 13.2) * (1 - sm(T, 14.3, 14.8)), take = sm(T, 13.9, 14.4), put = sm(T, 15.2, 15.6), twist = T > 15.7 ? Math.sin((T - 15.7) * 4) * .3 : 0;
  const glassAt = take < 1 ? [1060, 640] : put < 1 ? null : [1000, 690];
  const rg = sit(ctx, v, T, Cg, { seatLegs: { floor: 960, col: '#1e1a1c' }, at: [1330, 790], fs: .56, view: 'threeQuarter', facing: -1, look: [-.7, -.1], eyes: 'lid', mouth: inW(T, ...L.gould) ? talk(T, 3) : 'flat',
    L: { k: 1, to: [1250, 800] }, R: { k: 1, to: take < 1 ? [lerp(1200, 1080, take * 0), 760] : put < 1 ? [1100, 690] : [1010 + 10 * twist, 700] }, held: take >= 1 && put < 1 ? 1 : undefined, heldDraw: (c, P, s) => PR.glassProp(c, P[0], P[1] + 10 * s, s * .4, { fill: .7 }) }, SLEEVE.gould);
  if (glassAt) { ctx.save(); view(ctx, v); PR.glassProp(ctx, glassAt[0], glassAt[1], .22, { fill: take < 1 ? .7 * sm(T, 12.9, 13.6) : .7 }); ctx.restore(); }
  stand(ctx, v, T, Ccor, { at: [880, 1010], fs: .56, view: 'threeQuarter', facing: 1, shadow: true, lean: .2 + .1 * pour, look: [.6, .2], eyes: 'rest', mouth: inW(T, ...L.corbin) ? talk(T, 5) : 'flat',
    R: { k: 1, to: [lerp(980, 1010, pour), lerp(760, 680, pour)] }, held: 1, heldDraw: (c, P, s) => { c.save(); c.translate(P[0], P[1]); c.rotate(1.1 * pour); PR.decanter(c, 0, 80 * s, s * .55, {}); c.restore(); } }, SLEEVE.corbin);
  vignette(ctx); }
// ---------- Sub-Treasury: Баттерфилд ----------
let SUBD = null; const subDesk = () => SUBD || (SUBD = masked(IM.sub, polyMask([[[120, 690], [860, 690], [860, 1010], [120, 1010]]])));
function butterAt(ctx, v, T, o) { return sit(ctx, v, T, Cbut, { pin: 'feet', at: o.at || [440, 840], fs: .48, view: o.view || 'threeQuarter', facing: o.facing ?? 1, look: o.look || [.3, .6], eyes: o.eyes || 'rest', mouth: o.mouth || 'flat', turn: o.turn || 0,
  walk: undefined, L: o.L || { k: 1, to: [390, 700] }, R: o.R || { k: 1, to: [520, 700] }, held: o.held, heldDraw: o.heldDraw }, SLEEVE.butterfield, c => { plate(c, subDesk(), v); if (o.desk) { c.save(); view(c, v); o.desk(c); c.restore(); } }); }
function s406(ctx, t, T) { const v = cam(T, 17.0, 23.6, V(860, 600, 1.12), V(690, 620, 1.4)); bg(ctx, 'sub', v);
  const walk = sm(T, 17.0, 19.0), down = sm(T, 19.0, 19.6), put = sm(T, 20.4, 21.2);
  butterAt(ctx, v, T, { at: [lerp(820, 440, walk), lerp(820, 900, down)], view: walk < 1 ? 'side' : 'threeQuarter', facing: walk < 1 ? -1 : 1,
    L: walk < 1 ? { k: 1, fig: [-60 + 40 * Math.sin(T * 6), sh(Cbut) + 300] } : undefined, R: walk < 1 ? { k: 1, fig: [60 - 40 * Math.sin(T * 6), sh(Cbut) + 300] } : undefined,
    desk: c => { if (put > 0) PR.deskSign(c, lerp(900, 640, put), 700, .3, 'ASST. TREASURER · NEW YORK'); } });
  if (put > 0 && put < 1) handIn(ctx, T, Cclerk, CH.CLERK_SLEEVE, { hand: 'L', facing: -1, fs: 1.3, target: toS(v, [lerp(900, 640, put) + 110, 660]), after: r => CH.clerkGarter(ctx, r) });
  vignette(ctx, .35, '10,14,24'); cap(ctx, T, 'GEN. DANIEL BUTTERFIELD', 21.74); }
function s407(ctx, t, T) { const v = cam(T, 23.6, 29.2, V(670, 600, 1.45), V(620, 580, 1.6)); bg(ctx, 'sub', v);
  const cut = sm(T, 23.8, 24.6), out = sm(T, 24.7, 25.2), look = sm(T, 27.8, 28.2) * (1 - sm(T, 28.9, 29.2));
  butterAt(ctx, v, T, { at: [440, 900], look: look > .5 ? [1, -.1] : [0, .7], turn: .35 * look, eyes: 'rest',
    L: { k: 1, to: out > 0 ? [400, 672] : [420, 690] }, R: { k: 1, to: out > 0 ? [540, 668] : [lerp(470, 560, cut), 680] }, held: out > 0 ? 0 : 1,   // ревью: кисти у стола, рот виден
    heldDraw: out > 0 ? (c, P, s) => PR.cheque(c, P[0] + 40 * s, P[1] + 10 * s, s * .2, { amount: '$10,000' }) : (c, P, s) => PR.paperKnife(c, P[0], P[1], s * .25, { rot: -.6 }),
    desk: c => { if (out < 1) PR.envelope(c, 440, 690, .1, { seal: 0, flap: 1 - cut }); } });
  vignette(ctx, .35, '10,14,24'); PR.attribution(ctx, T, '“a loan” — one source', { at: 27.1, corner: 'br' }); }
function s408(ctx, t, T) { boardBg(ctx); ctx.save(); thud(ctx, T, [32.11]); zoomAll(ctx, 1.04);
  PR.brassBoard(ctx, 150, 110, 1620, 860, {});
  const r = ramp(T, 29.5, .4), tilt = -lerp(.45, 1, sm(T, 32.0, 32.3)) * r - .45 * (1 - r);
  PR.balanceScales(ctx, 960, 470, .95, { tilt, left: '$10,000', right: T < 29.5 ? ' ' : T < 32.11 ? 'SALARY $8,000' : 'SALARY $8,000 / YEAR' });
  ctx.restore(); vignette(ctx, .3); }
function s409(ctx, t, T) { const v = V(600, 560, 1.6); bg(ctx, 'sub', v); const fold = sm(T, 32.9, 33.4), pocket = sm(T, 33.6, 34.3);
  butterAt(ctx, v, T, { at: [440, 900], look: [.3, .3], eyes: 'rest', mouth: inW(T, ...L.butter) ? talk(T, 6) : 'flat',
    L: { k: 1, to: pocket > 0 ? [lerp(410, 470, pocket), lerp(672, 640, pocket)] : [410, 672] }, R: { k: 1, to: pocket > 0 ? [520, 672] : [530, 668] }, held: pocket < .9 ? 0 : undefined,
    heldDraw: (c, P, s) => { c.save(); c.translate(P[0], P[1]); c.scale(1 - .5 * fold, 1); PR.cheque(c, 40 * s, 10 * s, s * .2, { amount: '$10,000' }); c.restore(); } });
  vignette(ctx, .35, '10,14,24'); }
function s410(ctx, t, T) { boardBg(ctx); ctx.save(); zoomAll(ctx, lerp(1, 1.18, sm(T, 35.6, 37.5)), 960, 560);
  ring(ctx, T, { cameos: ['jennie', 'grant'], nodes: [['CORBIN'], ['GOULD'], ['BUTTERFIELD', { a: ramp(T, 34.9, .4) }]],
    edges: [['jennie', 'grant'], ['jennie', 'CORBIN'], ['GOULD', 'CORBIN'], ['GOULD', 'BUTTERFIELD', { u: sm(T, 35.0, 35.6) }], ['GOULD', 'grant', { u: .72 * sm(T, 35.7, 36.7), dash: true }]] });
  if (T > 35.6) chequeIcon(ctx, 760, 470);
  ctx.restore(); vignette(ctx, .3); }
// ---------- гроссбух (кадр 12b сцены 1) ----------
const PORTER_LINE = 'Gen. H. Porter — $500,000.';
function ledgerShot(ctx, T, u, o = {}) { const z = o.z ?? 1; ctx.save(); zoomAll(ctx, z); deskBg(ctx, 300);
  const P = PR.ledger(ctx, 700, 860, .86, { u, pen: false, text: PORTER_LINE }); glowSpot(ctx, 700, 500, 600, PAL.gasRGB, .18);
  if (o.red) { ctx.save(); ctx.strokeStyle = 'rgba(190,30,24,.95)'; ctx.lineWidth = 9; ctx.beginPath(); const x0 = P[0] - 560, x1 = P[0] + 10; ctx.moveTo(x0, P[1] - 18); ctx.lineTo(lerp(x0, x1, o.red), P[1] - 22); ctx.stroke(); ctx.restore(); }
  const pen = o.penAt || P;
  handIn(ctx, T, Cclerk, CH.CLERK_SLEEVE, { hand: 'L', facing: -1, target: [pen[0] + 6, pen[1] + 4], heldDraw: () => PR.penAt(ctx, [pen[0], pen[1]], .55, T), after: r => CH.clerkGarter(ctx, r) });
  ctx.restore(); return P; }
function s411(ctx, t, T) { ledgerShot(ctx, T, lerp(.35, 1, sm(T, 37.7, 40.2)), { z: lerp(1, 1.1, sm(T, 37.5, 40.6)) }); vignette(ctx); }
function s414(ctx, t, T) { const red = sm(T, 47.6, 48.5), shut = sm(T, 49.5, 49.75);
  if (shut < .5) ledgerShot(ctx, T, 1, { red, z: 1.1, penAt: red > 0 && red < 1 ? undefined : undefined });
  else { ctx.save(); thud(ctx, T, [49.75], 14); deskBg(ctx, 300); const sl = sm(T, 50.0, 50.9); PR.bookProp(ctx, 760 + 260 * sl, 820, 1.2, { rot: -.04 + .06 * sl });   // ревью: не пустой кадр — рука клерка убирает закрытую книгу
    handIn(ctx, T, Cclerk, CH.CLERK_SLEEVE, { hand: 'L', facing: -1, target: [1000 + 260 * sl, 760], after: r => CH.clerkGarter(ctx, r) }); ctx.restore(); }
  vignette(ctx); }
// ---------- кабинет Гранта: Портер, Джулия, Корбин ----------
function porterAt(o = {}) { return { C: Cpor, fs: .52, sleeve: SLEEVE.porter, look: o.look || [.3, .8], eyes: o.eyes || 'lid', L: o.L, R: o.R, held: o.held, heldDraw: o.heldDraw, desk: o.desk, mouth: o.mouth }; }
function s412(ctx, t, T) { const v = V(860, 600, 1.12); const op = sm(T, 40.9, 41.6);
  grantRoom(ctx, t, T, v, { seated: porterAt({ look: [.3, .7], L: { k: 1, to: [440, 700] }, R: { k: 1, to: [lerp(520, 600, op), lerp(700, 620, op)] }, held: 1, heldDraw: op > .5 ? PR.paperHeld(1, -.15) : (c, P, s) => PR.envelope(c, P[0], P[1], s * .08, { seal: 1, flap: 1 - op }) }),
    grant: { puff: sm(T, 42.4, 42.9) * (1 - sm(T, 43.3, 43.8)) } });
  vignette(ctx, .34, '10,16,28'); cap(ctx, T, 'HORACE PORTER', 41.3); }
// лист с ответом Портера: «No.» (4.13), зачёркнут и «Yes.» (4.18), газетный разворот (4.22)
function answerSheet(ctx, T, o) { deskTop(ctx, '#2e3a30'); glowSpot(ctx, 700, 300, 800, PAL.coldRGB, .2);
  ctx.save(); ctx.translate(900, 560); ctx.rotate(-.03); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-370, -400, 760, 840); ctx.fillStyle = '#f2e8d0'; ctx.fillRect(-380, -420, 760, 840); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(-380, -420, 760, 840);
  ctx.fillStyle = 'rgba(60,40,20,.45)'; for (let i = 0; i < 4; i++) ctx.fillRect(-300, -330 + i * 40, 520 - (i % 2) * 120, 6);
  ctx.font = HAND(170); ctx.fillStyle = '#1a1210'; ctx.textBaseline = 'middle';
  const wNo = ctx.measureText('No.').width; ctx.save(); ctx.beginPath(); ctx.rect(-260, -60, wNo * (o.no ?? 1), 260); ctx.clip(); ctx.fillText('No.', -260, 60); ctx.restore();
  if (o.cross) { ctx.strokeStyle = '#1a1210'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-280, 70); ctx.lineTo(-280 + (wNo + 40) * o.cross, 40); ctx.stroke(); }
  if (o.yes) { const w = ctx.measureText('Yes.').width; ctx.save(); ctx.beginPath(); ctx.rect(-40, 80, w * o.yes, 260); ctx.clip(); ctx.fillText('Yes.', -40, 200); ctx.restore(); }
  if (o.sig) { ctx.strokeStyle = '#1a1210'; ctx.lineWidth = 5; ctx.beginPath(); for (let k = 0; k <= 40 * o.sig; k++) { const x = -40 + k * 8, y = 330 + Math.sin(k * 1.1) * 18 - k * 1.5; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
  ctx.restore(); }
function s413(ctx, t, T) { ctx.save(); thud(ctx, T, [44.82], 14); const no = sm(T, 44.6, 45.0), sig = sm(T, 45.5, 46.3), blot = sm(T, 46.5, 46.8) * (1 - sm(T, 47.0, 47.3));
  answerSheet(ctx, T, { no, sig });
  handIn(ctx, T, Cpor, SLEEVE.porter, { hand: 'L', facing: -1, fs: 1.3, target: blot > 0 ? [1000, 900] : sig > 0 && sig < 1 ? [900 + 320 * sig, 880] : no < 1 ? [700 + 300 * no, 640] : [1300, 760],
    heldDraw: blot > 0 ? (c, P, s) => PR.paperweight(c, P[0], P[1] + 30, .5) : CH.quill(1) });
  ctx.restore(); vignette(ctx, .4); }
function s415(ctx, t, T) { const v = cam(T, 51.0, 53.2, V(720, 640, 1.35), V(780, 620, 1.35)); const walk = sm(T, 51.0, 52.3), bow = sm(T, 52.5, 52.9);
  grantRoom(ctx, t, T, v, { seated: { C: Cj, fs: .52, sleeve: '#2c4a3e', look: T > 52.0 ? [.8, .1] : [.3, .8], eyes: T > 52.0 ? 'rest' : 'lid', L: { k: 1, to: [470, 712] }, R: { k: 1, to: [560 + Math.sin(T * 12) * 3 * (T < 52 ? 1 : 0), 705] }, held: 1, heldDraw: CH.quill(1) } });
  stand(ctx, v, T, Ccor, { at: [lerp(1500, 1060, walk), 1010], fs: .62, view: walk < 1 ? 'side' : 'threeQuarter', facing: -1, walk: walk > 0 && walk < 1 ? T * 1.5 : undefined, shadow: true, lean: .12 + .3 * bow, eyes: 'rest', look: [-.6, .2],
    held: 1, heldDraw: (c, P, s) => PR.topHatProp(c, P[0], P[1] + 40 * s, s * .45, { rot: .3 }) }, SLEEVE.corbin);
  vignette(ctx, .34, '10,16,28'); }
function s416(ctx, t, T) { const v = cam(T, 53.2, 56.4, V(760, 640, 1.4), V(720, 650, 1.5)); const put = sm(T, 53.3, 54.2), push = sm(T, 55.0, 55.9);
  const bx = lerp(900, 800, put) - 120 * push;
  grantRoom(ctx, t, T, v, { seated: { C: Cj, fs: .52, sleeve: '#2c4a3e', look: [.8, .3], eyes: 'rest', L: { k: 1, to: [470, 712] }, R: { k: 1, to: [560, 705] }, held: 1, heldDraw: CH.quill(1),
    desk: c => PR.bondStack(c, bx, 700, .18, { title: 'BONDS · $250,000' }) } });
  stand(ctx, v, T, Ccor, { at: [1010, 1010], fs: .62, view: 'threeQuarter', facing: -1, shadow: true, lean: .25, eyes: 'rest', look: [-.6, .5],
    R: { k: 1, to: put < 1 ? [bx + 60, 690] : push > 0 && push < 1 ? [bx + 70, 695] : [960, 760] } }, SLEEVE.corbin);
  vignette(ctx, .34, '10,16,28'); }
function s417(ctx, t, T) { const v = V(690, 620, 1.4); const back = sm(T, 57.5, 58.3), away = sm(T, 59.6, 61.6);
  grantRoom(ctx, t, T, v, { seated: { C: Cj, fs: .52, sleeve: '#2c4a3e', look: T < 59.2 ? [.8, .2] : [.3, .8], eyes: T < 59.2 ? 'rest' : 'lid', mouth: inW(T, ...L.julia) ? talk(T, 9) : 'flat',
    L: { k: 1, to: [470, 712] }, R: { k: 1, to: back > 0 && back < 1 ? [lerp(640, 820, back), 705] : T > 59.2 ? [560, 705] : [640, 705] }, held: T > 59.2 ? 1 : undefined, heldDraw: CH.quill(1),
    desk: c => PR.bondStack(c, lerp(690, 860, back), 700, .18, { title: 'BONDS · $250,000' }) } });
  stand(ctx, v, T, Ccor, { at: [lerp(1040, 1240, away), 1010], fs: .62, view: 'threeQuarter', facing: -1, shadow: true, lean: .15 + .25 * Math.max(0, Math.sin(Math.PI * away * 2)), eyes: 'rest', look: [-.6, .3],
    held: 1, heldDraw: (c, P, s) => PR.topHatProp(c, P[0], P[1] + 40 * s, s * .45, { rot: .3 }) }, SLEEVE.corbin);
  vignette(ctx, .34, '10,16,28'); }
// ---------- what-if (4.18–4.22): рамка гравюры ----------
const WHATIF = { title: 'WHAT IF', dateline: 'Washington, 1869', right: 'as we imagine it', caption: 'what if' };
function s418(ctx, t, T) { const cr = sm(T, 62.3, 62.65), yes = sm(T, 63.25, 63.75), fr = sm(T, 63.5, 64.6);
  const draw = c => { answerSheet(c, T, { cross: cr, yes, sig: 1 }); handIn(c, T, Cpor, SLEEVE.porter, { hand: 'L', facing: -1, fs: 1.3, target: cr < 1 ? [700 + 300 * cr, 620] : yes < 1 ? [900 + 200 * yes, 760] : [1300, 800], heldDraw: CH.quill(1) }); };
  if (fr <= 0) { draw(ctx); vignette(ctx, .4); }
  else engr(ctx, T, { ...WHATIF, zoom: 1 - fr * .55, capAt: 63.8 }, draw); }
function s419(ctx, t, T) { const v = V(860, 600, 1.12);
  engr(ctx, T, { ...WHATIF, zoom: lerp(.45, .9, sm(T, 64.8, 66.0)), capAt: 0 }, c => bg(c, 'grant', v), c => {
    grantRoom(c, t, T, v, { seated: porterAt({ look: [1, .1], eyes: 'rest', L: { k: 1, to: [440, 700] }, R: { k: 1, to: [600 + 40 * Math.sin(T * 3), 640] }, held: 1, heldDraw: PR.paperHeld(1, -.15) }), grant: {} });
    for (let i = 0; i < 3; i++) { const u = clamp((T - 64.9 - i * 1.2) / 1.6); if (u <= 0 || u >= 1) continue; const x = lerp(1500, 760, Math.sin(Math.PI * u) > 0 ? Math.min(1, u * 2) : 0) + (u > .5 ? (u - .5) * 2 * 700 : 0);
      stand(c, v, T, Xmsg[i % 2], { at: [x, 1000], fs: .58, view: 'side', facing: u < .5 ? -1 : 1, walk: T * 1.6, held: u < .5 ? 1 : undefined, heldDraw: PR.paperHeld(1, -.15) }, SLEEVE.messenger); } }); }
function s420(ctx, t, T) { const v = V(700, 640, 1.5), k = clamp((T - 68.6) / 3);
  const take = ((T - 68.6) / .9) % 1, slip = sm(T, 70.4, 71.0);
  engr(ctx, T, { ...WHATIF, zoom: .95, capAt: 0 }, c => bg(c, 'grant', v), c => {
    const r = sit(c, v, T, Cpor, { at: JSEAT, fs: .52, view: 'threeQuarter', facing: 1, look: [.2, .8], eyes: 'lid', L: { k: 1, to: [lerp(420, 560, take), 700] }, R: { k: 1, to: slip > 0 ? [lerp(600, 560, slip), lerp(700, 560, slip)] : [620, 700] },
      held: 0, heldDraw: (q, P, s) => q.save() || (q.translate(P[0], P[1]), q.rotate(-.1), q.fillStyle = '#efe2c2', q.fillRect(-26 * s, -20 * s, 70 * s, 44 * s), q.strokeStyle = INK, q.lineWidth = 3, q.strokeRect(-26 * s, -20 * s, 70 * s, 44 * s), q.restore()) }, SLEEVE.porter,
      q => { plate(q, assets().grantDesk, v); q.save(); view(q, v); for (let i = 0; i < 6; i++) { q.fillStyle = i % 2 ? '#e8dcc0' : '#f2e8d0'; q.fillRect(330, 690 - i * 6, 90, 24); q.strokeStyle = INK; q.lineWidth = 2; q.strokeRect(330, 690 - i * 6, 90, 24); }
        for (let i = 0; i < Math.floor(k * 6); i++) { q.fillStyle = '#efe2c2'; q.fillRect(650, 690 - i * 6, 90, 24); q.strokeRect(650, 690 - i * 6, 90, 24); } q.restore(); });
    // в кармане мундира — жетон GOLD
    const P = toS(v, [JSEAT[0] + 30, JSEAT[1] - 140]); c.save(); c.translate(P[0], P[1]); c.fillStyle = '#d8b25a'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.roundRect(-34, -16, 68, 32, 6); c.fill(); c.stroke();
    c.font = PR.BOARD_FONT(20); c.fillStyle = '#3a2614'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('GOLD', 0, 1); c.restore(); }); }
function s421(ctx, t, T) { const fall = clamp((T - 74.6) / .5);
  engr(ctx, T, { ...WHATIF, zoom: .9, capAt: 0 }, c => { boardBg(c); c.save(); thud(c, T, [74.69], 14);
    ring(c, T, { cameos: ['jennie', 'grant'], nodes: [['GOULD'], ['BUTTERFIELD'], ['PORTER', { hi: true }], ['CORBIN', { dy: 470 * fall * fall, rot: .4 * fall }]],
      edges: [['jennie', 'grant'], ['GOULD', 'BUTTERFIELD'], ['GOULD', 'PORTER', { u: sm(T, 72.1, 72.9), w: 14 }], ['PORTER', 'grant', { u: sm(T, 72.8, 73.6), w: 14 }]] }); c.restore(); }); }
function s422(ctx, t, T) { const u = sm(T, 76.0, 77.3);
  PR.pageTurn(ctx, u, c => engr(c, T, { ...WHATIF, zoom: .9, capAt: 0 }, x => answerSheet(x, T, { cross: 1, yes: 1, sig: 1 })), c => { answerSheet(c, T, { sig: 1 }); vignette(c, .4); }); }
// ---------- 4.23 полиэкран: Портер запечатывает «No.», Джулия пишет; на врезке линии к PORTER и MRS. GRANT перечёркиваются ----------
function s423(ctx, t, T) { const v = V(700, 600, 1.4);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W / 2, H); ctx.clip(); ctx.translate(-W / 4 + 200, 0);
  const down = sm(T, 78.6, 78.9) * (1 - sm(T, 79.2, 79.4));
  grantRoom(ctx, t, T, v, { seated: porterAt({ look: [.3, .8], L: { k: 1, to: [470, 712] }, R: { k: 1, to: [lerp(690, 614, down), lerp(640, 682, down)] }, held: 1,
    heldDraw: (c, P, s) => { c.save(); c.translate(P[0], P[1]); c.scale(s, s); c.fillStyle = '#3a1c10'; c.fillRect(-11, -70, 22, 60); c.fillStyle = '#c8a050'; c.fillRect(-18, -10, 36, 24); c.restore(); },
    desk: c => PR.envelope(c, 610, 708, .16, { seal: T > 78.9 ? 1 : .5, flap: 1, rot: -.03 }) }), grant: null });
  ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(W / 2, 0, W / 2, H); ctx.clip(); ctx.translate(W / 4 + 200, 0);
  grantRoom(ctx, t, T, v, { seated: { C: Cj, fs: .52, sleeve: '#2c4a3e', look: [.3, .8], L: { k: 1, to: [470, 712] }, R: { k: 1, to: [560 + Math.sin(T * 12) * 4, 705 - Math.abs(Math.sin(T * 9)) * 3] }, held: 1, heldDraw: CH.quill(1),
    desk: c => PR.docSheet(c, 600, 712, .12, { lines: 6, smear: true, rot: -.05 }) } });
  ctx.restore();
  vignette(ctx, .34, '10,16,28');
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, PAL.brassHi); g.addColorStop(.5, PAL.brass); g.addColorStop(1, '#7a5a26'); ctx.fillStyle = INK; ctx.fillRect(W / 2 - 9, 0, 18, H); ctx.fillStyle = g; ctx.fillRect(W / 2 - 5, 0, 10, H); }
// 4.23b (80.20–82.30) схема отдельным кадром: линии к PORTER и MRS. GRANT перечёркиваются красным
function s423b(ctx, t, T) { boardBg(ctx); ctx.save(); thud(ctx, T, [80.5, 81.07]); zoomAll(ctx, 1.04);
  ring(ctx, T, { cameos: ['jennie', 'grant'], nodes: [['GOULD'], ['CORBIN'], ['BUTTERFIELD'], ['PORTER'], ['MRS. GRANT']],
    edges: [['jennie', 'grant'], ['jennie', 'CORBIN'], ['GOULD', 'CORBIN'], ['GOULD', 'BUTTERFIELD'], ['GOULD', 'PORTER', { cross: T > 80.5 ? 1 : 0, red: T > 80.5 }], ['GOULD', 'MRS. GRANT', { cross: T > 81.07 ? 1 : 0, red: T > 81.07 }]] });
  ctx.restore(); vignette(ctx, .3); }
// ---------- 4.24 Гулд у лампы: палец двигает монету от конверта Корбина к портсигару ----------
function s424(ctx, t, T) { const v = V(900, 620, 1.55), u = sm(T, 82.8, 84.2), cp = [lerp(1060, 1250, u), 795];
  study(ctx, t, { v, T, desk: c => { PR.envelope(c, 1050, 800, .1, { seal: 1, flap: 1, rot: .05 }); c.save(); c.translate(1260, 800); c.fillStyle = '#7a4a2a'; c.fillRect(-55, -16, 110, 32); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(-55, -16, 110, 32); c.fillStyle = '#c8a050'; c.fillRect(-55, -3, 110, 5); c.restore(); PR.coin(c, cp[0], cp[1] - 8, .12, { flat: true }); },
    g: { eyes: 'lid', look: [.6, .8], R: { k: 1, to: [cp[0] - 10, cp[1] - 10] } } });
  vignette(ctx); }
// ---------- 4.25 Грант берёт шляпу и выходит; кресло пустое, дым висит ----------
function s425(ctx, t, T) { const v = cam(T, 84.9, 87.375, V(1150, 590, 1.2), V(1000, 600, 1.38)); const go = sm(T, 85.3, 87.2);
  grantRoom(ctx, t, T, v, { pre: c => smoke(c, 1350, 540, T, 1), grant: go < .98 ? { at: [lerp(1300, 1750, go), lerp(905, 960, go)], walk: go > 0 ? T * 1.5 : undefined, noCigar: false } : null });
  vignette(ctx, .34, '10,16,28'); }

export const SHOTS = [
  [0, 4.1, s401, '4.01'], [4.1, 7.7, s402, '4.02'], [7.7, 11.4, s403, '4.03'], [11.4, 12.6, s404, '4.04'], [12.6, 17.0, s405, '4.05'], [17.0, 23.6, s406, '4.06'], [23.6, 29.2, s407, '4.07'],
  [29.2, 32.6, s408, '4.08'], [32.6, 34.85, s409, '4.09'], [34.85, 37.5, s410, '4.10'], [37.5, 40.6, s411, '4.11'], [40.6, 44.05, s412, '4.12'], [44.05, 47.3, s413, '4.13'], [47.3, 51.0, s414, '4.14'],
  [51.0, 53.2, s415, '4.15'], [53.2, 56.4, s416, '4.16'], [56.4, 61.9, s417, '4.17'], [61.9, 64.8, s418, '4.18'], [64.8, 68.6, s419, '4.19'], [68.6, 71.6, s420, '4.20'], [71.6, 75.9, s421, '4.21'],
  [75.9, 77.9, s422, '4.22'], [77.9, 80.2, s423, '4.23'], [80.2, 82.3, s423b, '4.23b'], [82.3, 84.9, s424, '4.24'], [84.9, DUR, s425, '4.25'],
];
export default makeFilm(SHOTS, DUR, REEN);
