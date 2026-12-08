// L007 film/stage_C/film.js — ГРУППА C: биты 10–13 (строки 138–192) по ../storyboard.md. 1920x1080, 30 fps, без звука.
// Время группы = бит10 + бит11 + бит12 + бит13 подряд (длины ../../voice/beatNN.wav). Внутри планов T — время бита (как в words_C.txt).
// Повторы кадров сцены 1 — через base.js (копия ../../scene1/film/film.js с экспортом внутренностей; сам файл сцены 1 не трогаем).
import { E, clamp, lerp } from 'engine';
import { priceBoard, wallClock, engraving } from 'engine/templates/gilded.js';
import { W, H, toS, plate, img, ok, polyMask, masked, glowSpot, armShadow } from '../staging/common.js';
import { person } from '../chars_L2.js';
import * as CH from '../chars_L7.js';
import * as PR from '../props_L7.js';
import * as S1 from './base.js';
import erieSrc from '../assets/plates/bg_erie.png';
import subSrc from '../assets/plates/bg_subtreasury.png';
import commSrc from '../assets/plates/bg_committee.png';
import hotelSrc from '../assets/plates/bg_hotel.png';
import studyRSrc from '../assets/plates/bg_study_reverse.png';

const { gildedShade, fatArms, fatLegs, walkLegs, walkHands, INK, SLEEVE, crowdFig } = CH;
const { PAL, TAU, sm, lerpV, view, talk, inW, vignette, blurPlate, BOARD, CLOCK, dust, CROWD, crowdLayer, waveStd, sheaf, money, lamp, deskBg } = S1;
const IMC = { erie: img(erieSrc), sub: img(subSrc), comm: img(commSrc), hotel: img(hotelSrc), studyR: img(studyRSrc) };
let AC = null;
function A() { if (AC) return AC; const a = S1.assets(); if (!a || !Object.values(IMC).every(ok)) return null;
  return (AC = { ...a, ...IMC, erieDesk: masked(IMC.erie, polyMask([[[440, 694], [1272, 694], [1272, 965], [440, 965]]])),
    commTable: masked(IMC.comm, polyMask([[[96, 858], [1296, 858], [1296, 1080], [96, 1080]]])), studyRDesk: masked(IMC.studyR, polyMask([[[0, 932], [1920, 932], [1920, 1080], [0, 1080]]])) }); }
// плейт закрывает кадр: k ≥ 1, центр не ближе W/2k к краю
const cv = v => { const k = Math.max(1, v.k); return { k, cx: clamp(v.cx, 960 / k, 1920 - 960 / k), cy: clamp(v.cy, 540 / k, 1080 - 540 / k) }; };
const lv = (a, b, u) => cv(lerpV(a, b, u));
const rn = (i, n) => ((Math.sin(i * 91.7 + n * 47.3) * 43758.5453) % 1 + 1) % 1;
const shY = C => C.spec.rig.sh[0][1];
const L0 = gildedShade([-1, -.6], { k: .15 }), LC = gildedShade([-1, -.5], { k: .12, cold: true });
// стоящий/идущий герой «по суставам» (как assets/film.js): person(base) → fatArms → брюки
function stand(ctx, v, t, C, o, sleeve) { const walk = o.walk != null, side = o.view === 'side';
  const r = person(ctx, v, t, t, { pin: 'feet', sp: '', keys: [[0, 'neutral']], blinkOff: true, mouth: 'flat', shade: L0, ...(walk ? walkHands(C, o.walk, side) : {}), ...o, ...(walk || o.noLegs ? { pose: { ...(o.pose || {}), legs: [] } } : {}), only: 'base' });
  if (o.pre) o.pre(r);
  fatArms(sleeve, { w: o.armW || 28, held: o.held, heldDraw: o.heldDraw })(ctx, r);
  const F = toS(v, o.at), s = o.fs * (C.spec.tallK || 1) * v.k;
  if (o.noLegs) return r;
  if (walk) walkLegs(ctx, F, s, { col: o.legs || '#2a2228', ph: o.walk, facing: o.facing ?? 1, back: o.view === 'back', side });
  else fatLegs(ctx, F, s, { col: o.legs || '#2a2228', shoe: '#141012', facing: o.facing ?? 1, back: o.view === 'back', w: 42 });
  return r; }
const C = { fisk: CH.fisk(), fiskC: CH.fiskColonel(), spey: CH.speyers(), grant: CH.grant(), bout: CH.boutwell(), garf: CH.garfield(), farm: CH.farmer69(), gould: CH.gould(), gouldO: CH.gouldOld(),
  clerk: CH.clerk(), broker: CH.broker(), boy: CH.extra('boyMessenger'), thug: CH.thugC(), thug2: CH.thugC(), thug3: CH.thugC(), teleg: CH.telegrapher() };

// ---------- плашки ----------
// окна реплик героев (время группы); reenactment — на выдуманных репликах; атрибуция Эндрюса 10.03–10.20
const OFF = [0, 116.374, 158.356, 237.406], DUR = 314.31;
const REEN = [[0, 19.6, 24.2], [0, 29.95, 34.5], [0, 42.05, 44.6], [0, 65.5, 66.6], [0, 81.8, 85.0], [2, 22.45, 26.9], [2, 39.8, 42.3], [3, 43.13, 50.03]].map(([b, s, e]) => [OFF[b] + s, OFF[b] + e]);
const ATTR_A = [OFF[0] + 10.3, OFF[0] + 61.5];
function overlays(ctx, G) { const at = inW(G, ...ATTR_A) && !inW(G, 38.5, 42.05);
  if (at) PR.attribution(ctx, G, "by Andrews's account", { corner: 'bl', at: ATTR_A[0], out: ATTR_A[1] - .4, px: 30 });
  let a = 0; for (const [s, e] of REEN) a = Math.max(a, clamp((G - s) / .3) * clamp((e - G) / .25)); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.font = 'italic bold 30px Georgia, serif'; const cap = 'reenactment', tw = ctx.measureText(cap).width;
  const bx = at ? 104 + 470 : 104, by = H - 64 - 52; ctx.fillStyle = 'rgba(239,226,194,.94)'; ctx.fillRect(bx, by, tw + 44, 52); ctx.lineWidth = 3; ctx.strokeStyle = PAL.sepia; ctx.strokeRect(bx, by, tw + 44, 52);
  ctx.lineWidth = 1.5; ctx.strokeRect(bx + 5, by + 5, tw + 34, 42); ctx.fillStyle = PAL.sepia; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(cap, bx + 22, by + 36); ctx.restore(); }
const nameTag = (ctx, t, text, at = .3, out = 99) => PR.dateTitle(ctx, t, { text, at, out, x: 104, y: 962, h: 56 });
// ревью: титр главы — плотная полоса с растушёвкой (люди под текстом не просвечивают), один размер для всех глав; o.band — высота полосы
function chapT(ctx, t, { num = '', name, at = 0, cy = 790, band = 300 }) { const a = clamp((t - at) / .4); if (a <= 0) return; const e = a * a * (3 - 2 * a);
  ctx.save(); const g = ctx.createLinearGradient(0, cy - band / 2, 0, cy + band / 2); g.addColorStop(0, 'rgba(14,8,6,0)'); g.addColorStop(.2, `rgba(14,8,6,${.86 * e})`); g.addColorStop(.8, `rgba(14,8,6,${.86 * e})`); g.addColorStop(1, 'rgba(14,8,6,0)'); ctx.fillStyle = g; ctx.fillRect(0, cy - band / 2, W, band);
  ctx.globalAlpha = e; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  if (num) { ctx.font = PR.BOARD_FONT(64); ctx.fillStyle = PR.PROP.brassHi; ctx.fillText(num, W / 2, cy - 46); }
  ctx.font = PR.BOARD_FONT(num ? 120 : 96); ctx.fillStyle = PR.PROP.chalk; ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 12; ctx.fillText(name, W / 2, cy + (num ? 84 : 34)); ctx.restore(); }
const lowTitle = (ctx, t, num, name, at) => chapT(ctx, t, { num, name, at });
// угловые часы MINUTES/DAYS/MONTHS (бит 10, слой OVER)
const corner = (ctx, T, active, leaf) => PR.threeClocks(ctx, 1590, 150, .24, { active, t: T, leaf });
const flash = (ctx, k, rgb = '255,240,210') => { if (k <= 0) return; ctx.fillStyle = `rgba(${rgb},${k})`; ctx.fillRect(0, 0, W, H); };
const shake = (ctx, k, T) => { if (k > 0) ctx.translate(Math.sin(T * 61) * 14 * k, Math.cos(T * 47) * 10 * k); };
const sepiaOf = (ctx, k) => { if (k <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'color'; ctx.fillStyle = `rgba(150,110,60,${k})`; ctx.fillRect(0, 0, W, H); ctx.restore(); };
const grey = (ctx, k) => { if (k <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = `rgba(128,128,128,${k})`; ctx.fillRect(0, 0, W, H); ctx.restore(); };

// ===================== Gold Room (как goldRoom сцены 1, с крючками) =====================
// o: board {v, was, at} | boardFn(ctx,T) ; clock (часы) | null ; cr (толпа) ; mid(ctx, v) — герои между рядами ; split — граница рядов по y
function gold(ctx, T, v, o) { const a = A(); if (!a) return; v = cv(v);
  plate(ctx, o.night ? a.night ?? a.gold : a.gold, v);
  ctx.save(); view(ctx, v);
  if (o.boardFn) o.boardFn(ctx, T); else if (o.board) { const B = o.board; priceBoard(ctx, BOARD.x, BOARD.y, BOARD.w, BOARD.h, T, { value: B.v, was: B.was, changedAt: B.at, flip: .3, label: 'GOLD', sub: 'premium on the greenback', glow: B.at != null && T >= B.at ? Math.max(0, 1 - (T - B.at) / 1) : 0 }); }
  wallClock(ctx, CLOCK.x, CLOCK.y, CLOCK.r, o.clock ?? CLK(T));
  dust(ctx, T); for (const [x, y] of [[300, 120], [960, 150], [1660, 120]]) glowSpot(ctx, x, y, 220, PAL.gasRGB, .1);
  if (o.under) o.under(ctx);
  ctx.restore();
  const sp = o.split ?? 900, cr = o.cr || { wave: (c, tt) => waveStd(c, tt) * .6 };
  crowdLayer(ctx, v, T, cr, c => c.y < sp);
  if (o.mid) o.mid(ctx, v);
  crowdLayer(ctx, v, T, cr, c => c.y >= sp);
  if (o.front) o.front(ctx, v);
  return v; }
// часы зала: 145–149 — около половины одиннадцатого, 150–154 — около 11, с 155 — без двадцати 12; после обвала и в бит 11–12 — около полудня
let BEAT = 10;
const CLK = T => BEAT !== 10 ? 12 + 10 / 60 : T < 21.96 ? 10.5 : T < 38.55 ? 11 : T < 85 ? 11 + 40 / 60 : 11 + 50 / 60;
const BOARDV = (val, was, at) => ({ v: val, was, at });
// табло по словам: seq [[время, значение]]
const boardSeq = (T, seq) => { let v = seq[0][1], was = v, at = null; for (const [s, p] of seq) if (T >= s) { was = v; v = p; at = s; } return { v, was: at != null ? was : v, at }; };
const FISKAT = S1.FISK.at;
const stepAt = (ctx, v, at, w = 240) => { ctx.save(); view(ctx, v); ctx.beginPath(); ctx.roundRect(at[0] - w / 2, at[1] - 10, w, 40, 8); ctx.fillStyle = '#7a3a24'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); };
// Фиск на подставке (риг сцены 1), f — поза
const fiskOn = (ctx, v, T, f) => { S1.stepFisk(ctx, v); return S1.drawFisk(ctx, v, T, f); };
// Спейерс в зале
const SPEY_FS = .46;
const spey = (ctx, v, T, o) => stand(ctx, v, T, C.spey, { C: C.spey, fs: SPEY_FS, view: 'threeQuarter', facing: 1, shadow: true, eyes: 'wide', brows: [10, .2], seed: 11, ...o }, SLEEVE.speyers);
const papers = (ctx, T, n = 40, seed = 0, area = [0, -100, W, H + 200], fall = 1) => { ctx.save();
  for (let i = 0; i < n; i++) { const x = area[0] + rn(i, 1 + seed) * area[2] + Math.sin(T * 1.3 + i) * 40, y = area[1] + ((rn(i, 2 + seed) * area[3] + T * (60 + 80 * rn(i, 3)) * fall) % area[3]);
    ctx.save(); ctx.translate(x, y); ctx.rotate(T * (1 + rn(i, 4) * 2) + i); ctx.scale(Math.cos(T * 2 + i), 1); ctx.fillStyle = i % 3 ? '#efe2c2' : '#e2d2ae'; ctx.fillRect(-22, -28, 44, 56); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.strokeRect(-22, -28, 44, 56); ctx.restore(); }
  ctx.restore(); };
const floorPapers = (ctx, v, n = 60) => { ctx.save(); view(ctx, v); for (let i = 0; i < n; i++) { const x = 100 + rn(i, 7) * 1720, y = 800 + rn(i, 8) * 270; ctx.save(); ctx.translate(x, y); ctx.rotate(rn(i, 9) * 3); ctx.scale(1, .45);
  ctx.fillStyle = i % 3 ? '#e6d8b8' : '#d8c8a0'; ctx.fillRect(-26, -34, 52, 68); ctx.strokeStyle = 'rgba(26,18,16,.7)'; ctx.lineWidth = 3; ctx.strokeRect(-26, -34, 52, 68); ctx.restore(); } ctx.restore(); };

// ===================== кабинет Гулда (как study сцены 1; Гулд может отсутствовать) =====================
const GSEAT = S1.GSEAT;
function studyC(ctx, T, v, o = {}) { const a = A(); if (!a) return; v = cv(v); const fl = (o.lampK ?? 1) * (1 + .03 * Math.sin(TAU * .3 * T));
  plate(ctx, a.study, v);
  ctx.save(); view(ctx, v);
  ctx.globalCompositeOperation = 'multiply'; const sh = ctx.createLinearGradient(700, 0, 1600, 0); sh.addColorStop(0, '#fff'); sh.addColorStop(1, 'rgb(120,84,60)'); ctx.fillStyle = sh; ctx.fillRect(700, 752, 1220, 330); ctx.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(255,214,140,${.95 * (o.doorLight ?? 1)})`; ctx.beginPath(); ctx.moveTo(18, 912); ctx.lineTo(196, 910); ctx.lineTo(196, 926); ctx.lineTo(18, 932); ctx.closePath(); ctx.fill(); ctx.restore();
  if (o.doorShadows) { ctx.save(); ctx.beginPath(); ctx.rect(18, 900, 178, 40); ctx.clip(); ctx.fillStyle = 'rgba(18,8,4,.92)'; for (let k = 0; k < 4; k++) { const x = 18 + ((T * (160 + k * 70) + k * 90) % 260) - 40; ctx.beginPath(); ctx.roundRect(x, 909, 26, 22, 4); ctx.fill(); } ctx.restore(); }
  ctx.beginPath(); ctx.roundRect(GSEAT[0] - 150, 520, 300, 360, 50); ctx.fillStyle = PAL.oxblood; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.roundRect(GSEAT[0] - 128, 542, 256, 330, 36); ctx.fillStyle = '#5a1e1a'; ctx.fill();
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { ctx.beginPath(); ctx.arc(GSEAT[0] - 70 + i * 70, 600 + j * 60, 5, 0, TAU); ctx.fillStyle = '#c8a050'; ctx.fill(); }
  ctx.restore();
  const L0p = toS(v, [640, 682]); glowSpot(ctx, L0p[0], L0p[1], 460 * v.k, PAL.gasRGB, .3 * fl);
  let r = null; const g = o.g;
  if (g) { r = person(ctx, v, T, T, { C: g.C || S1.Cg, at: GSEAT, fs: 1.0, pin: 'seat', view: 'threeQuarter', facing: 1, sp: '', shadow: false, seed: 6, shade: gildedShade([-1, -.25], { k: .12 }), blinkOff: true,
    keys: [[0, 'neutral']], mouth: g.mouth || 'flat', eyes: g.eyes, brows: g.brows, look: g.look || [.2, .75], L: g.L || { k: 1, to: [800, 830] }, R: g.R || { k: 1, to: [1000, 815] }, tilt: g.tilt || 0, lean: g.lean ?? .05, turn: g.turn || 0, only: 'base' });
    if (g.alpha != null) {} }
  plate(ctx, a.studyDesk, v);
  ctx.save(); view(ctx, v);
  if (o.desk) o.desk(ctx);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; const pool = ctx.createRadialGradient(640, 815, 10, 640, 815, 380); pool.addColorStop(0, `rgba(255,190,110,${.6 * (o.lampK ?? 1)})`); pool.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = pool; ctx.beginPath(); ctx.ellipse(640, 815, 380, 80, 0, 0, TAU); ctx.fill(); ctx.restore();
  lamp(ctx);
  if (o.desk2) o.desk2(ctx);
  ctx.restore();
  const Lp = toS(v, [640, 682]); glowSpot(ctx, Lp[0], Lp[1], 90 * v.k, '255,240,200', .5 * fl);
  if (r) { armShadow(ctx, r.el, r.hl, .8, r.s, null); armShadow(ctx, r.er, r.hr, .8, r.s, null); fatArms('#2a2224', { w: 28, held: g.held != null ? g.held : undefined, heldDraw: g.heldDraw })(ctx, r); }
  if ((o.lampK ?? 1) < 1) { ctx.fillStyle = `rgba(8,4,2,${.6 * (1 - o.lampK)})`; ctx.fillRect(0, 0, W, H); }
  return v; }
// счётчик GOULD на столе (стоит на столешнице справа от лампы)
const deskCounter = (state, value, q) => c => { PR.partnerCounter(c, 1060, 600, 300, 150, 'GOULD', { state, value, q }); };

// ===================== кабинет Гранта, Erie, отель, комитет, P7, обратная точка =====================
function grantC(ctx, T, v, o) { v = cv(v); S1.grantRoom(ctx, 0, T, v, o.grant ? { grant: o.grant } : {});
  if (o.bout) { const b = o.bout; stand(ctx, v, T, C.bout, { C: C.bout, at: [930, 905], fs: .64, view: 'threeQuarter', facing: 1, shadow: true, shade: LC, look: b.look || [.9, -.1], held: 0, heldDraw: PR.folder(-.6),
    L: { k: 1, to: [900, 700] }, R: { k: .4, to: [740, 760] }, mouth: 'flat' }, SLEEVE.boutwell); }
  return v; }
function erie(ctx, T, v, o = {}) { const a = A(); if (!a) return; v = cv(v); plate(ctx, a.erie, v); if (o.back) o.back(ctx, v); plate(ctx, a.erieDesk, v); if (o.front) o.front(ctx, v); if (o.grey) {} return v; }

// ===================== телеграфный ключ (как 12e сцены 1, морзе по своему рисунку) =====================
const morse = (code, t0, u) => { const P = []; let t = t0; for (const ch of code) { if (ch === ' ') { t += 2 * u; continue; } const d = ch === '-' ? 3 * u : u; P.push([t, d]); t += d + u; } return { P, end: t }; };
const pressAt = (P, T) => { let p = 0; for (const [s, d] of P) { if (T >= s && T < s + d) p = 1; else if (T >= s + d && T < s + d + .05) p = Math.max(p, 1 - (T - s - d) / .05); } return p; };
function keyShot(ctx, T, press, tapeU, o = {}) { const a = A(); if (!a) return;
  blurPlate(ctx, a.study, { cx: 1300, cy: 500, k: 1.5 }, 9); ctx.fillStyle = o.light ? 'rgba(255,240,210,.45)' : 'rgba(20,10,6,.25)'; ctx.fillRect(0, 0, W, H);
  const d = ctx.createLinearGradient(0, 640, 0, H); d.addColorStop(0, o.light ? '#b07a50' : '#6a2a1c'); d.addColorStop(1, o.light ? '#7a4a2c' : '#2a0e08'); ctx.fillStyle = d; ctx.fillRect(0, 640, W, H - 640); ctx.fillStyle = '#3e4a2c'; ctx.fillRect(0, 640, W, 14); ctx.fillStyle = INK; ctx.fillRect(0, 637, W, 5);
  ctx.save(); ctx.translate(-600, -60); ctx.scale(1.3, 1.3); lamp(ctx); ctx.restore(); glowSpot(ctx, 230, 760, 420, PAL.gasRGB, .35);
  if (o.leaf) o.leaf(ctx);
  const KEY = [1000, 900], ks = 1.25;
  if (tapeU > 0) { const tx = KEY[0] - 360 * ks + 20, ty = KEY[1] - 30 * ks, len = 420, text = o.tapeText || '$4,000,000'; PR.tape(ctx, tx, ty, 1.0, { u: tapeU, len, text });   // ревью: лента короче — текст у ключа
    // точки/тире на ленте — американская азбука SELL (... . ▬ ▬), поверх родных меток
    const L = len * clamp(tapeU); ctx.save(); ctx.translate(tx, ty); ctx.font = PR.BOARD_FONT(38); const tw = ctx.measureText(text).width, x0 = -L + 50 + tw;
    if (x0 < -40) { ctx.beginPath(); ctx.rect(x0 - 4, -24, -40 - x0 + 4, 16); ctx.fillStyle = PR.PROP.paper; ctx.fill(); ctx.beginPath(); ctx.rect(x0, -24, -40 - x0, 16); ctx.clip(); ctx.fillStyle = PR.PROP.sepia;
      const pat = [6, 6, 6, 0, 6, 0, 30, 30, 0]; let xx = x0; for (let k = 0; xx < -40 && k < 40; k++) { const w = pat[k % pat.length]; if (w) { ctx.beginPath(); ctx.roundRect(xx, -18, w, 6, 3); ctx.fill(); xx += w + 8; } else xx += 16; } }
    ctx.restore(); }
  PR.telegraphKey(ctx, KEY[0], KEY[1], ks, { press });
  const knob = [KEY[0] - 155 * ks, KEY[1] - (146 + 40 - 26 * press) * ks], off = o.lift || 0;
  const v = { cx: 960, cy: 540, k: 1 };
  CH.armIn(ctx, CH.TELEG_SLEEVE, [knob[0] + off * 60, knob[1] - off * 90], { from: [1500, 1500], bend: 1 });   // ревью S1/S3: одна рука телеграфиста на кнопке
  if (!o.light) vignette(ctx); }
// рука через плечо (клерк/Бутвелл/Фиск) к точке P: C, sleeve, view back, держит heldDraw
function overShoulder(ctx, T, Cx, sleeve, P, o = {}) {   // ревью S1: общая рука CH.armIn (без затылка героя), вход с края со стороны o.at
  const at = o.at || [1760, 1600]; return CH.armIn(ctx, sleeve, P, { from: at, bend: at[0] > P[0] ? 1 : -1, heldDraw: o.heldDraw, garter: o.garter }); }
const desk = (ctx, y = 300, cold = false) => { const a = A(); if (a && y > 0) { blurPlate(ctx, a.study, { cx: 1300, cy: 420, k: 1.5 }, 10); ctx.fillStyle = cold ? 'rgba(20,24,34,.35)' : 'rgba(20,10,6,.3)'; ctx.fillRect(0, 0, W, y); } else deskBg(ctx, y, cold);
  if (y < H) { const d = ctx.createLinearGradient(0, y, 0, H); d.addColorStop(0, '#6a2a1c'); d.addColorStop(1, '#2a0e08'); ctx.fillStyle = d; ctx.fillRect(0, y, W, H - y); ctx.fillStyle = '#3e4a2c'; ctx.fillRect(0, y, W, 16); ctx.fillStyle = INK; ctx.fillRect(0, y - 3, W, 5);
    ctx.save(); ctx.strokeStyle = 'rgba(20,6,2,.28)'; ctx.lineWidth = 3; for (let i = 0; i < 26; i++) { const yy = y + 30 + i * (H - y) / 26; ctx.beginPath(); ctx.moveTo(0, yy); for (let x = 0; x <= W; x += 120) ctx.lineTo(x, yy + Math.sin(x * .004 + i * 1.7) * 8); ctx.stroke(); } ctx.restore();
    glowSpot(ctx, 300, y + 200, 700, PAL.gasRGB, .18); } };

// ==========================================================================================
// БИТ 10 — кульминация (T — время бита 10)
// ==========================================================================================
const MORNING = (ctx, k = .18) => { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = `rgba(200,220,255,${k})`; ctx.fillRect(0, 0, W, H); ctx.restore(); };
// 10.01 (0–4.26): утро, полупустой зал, служитель прибивает листок FRI · SEPT 24, титр IV
function b10_01(ctx, t, T) { const v = lv({ cx: 960, cy: 560, k: 1.1 }, { cx: 980, cy: 580, k: 1.22 }, sm(T, 0, 4.26));
  const pin = sm(T, .6, 1.2), hit = T > 1.25 && T < 2.4 ? Math.abs(Math.sin((T - 1.25) * 9)) : 0;
  gold(ctx, T, v, { boardFn: c => { c.save(); c.filter = 'blur(7px)'; priceBoard(c, BOARD.x, BOARD.y, BOARD.w, BOARD.h, T, { value: 145, label: 'GOLD', sub: 'premium on the greenback' }); c.restore(); }, cr: { keep: c => c.rank < .18 && c.x > 300 && c.x < 1560, wave: () => 0 },   // ревью: у правого края нет обрезанных голов
    under: c => { PR.calendarLeaf(c, 1420, lerp(250, 420, pin), .42, { top: 'FRI', big: '24', bottom: 'SEPT 1869' }); },
    front: (c, vv) => { stand(c, vv, T, CH.extra('porterman'), { C: CH.extra('porterman'), at: [1560, 1000], fs: .5, view: 'back', facing: -1, shadow: true, L: { k: 1, to: [1450, 470 - 20 * hit] }, R: { k: .3, to: [1620, 800] } }, SLEEVE.porterman); } });
  MORNING(ctx); flash(ctx, clamp(1 - T / .1) * .9); vignette(ctx); corner(ctx, T, 2); lowTitle(ctx, T, 'IV.', 'THE STING', .3); }
// 10.02 (4.26–10.14): книга Эндрюса; рука читателя перелистывает страницу; на странице гравюра зала; строка подписи
function book(ctx, T, turn, zoom, colorK = 0) { const a = A(); if (!a) return;
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -H / 2);
  desk(ctx, 160); glowSpot(ctx, 900, 520, 800, PAL.gasRGB, .2);
  const X = 260, Y = 150, PW = 700, PH = 820;
  ctx.fillStyle = 'rgba(20,10,6,.5)'; ctx.fillRect(X + 20, Y + 24, PW * 2, PH);
  for (const sd of [0, 1]) { const g = ctx.createLinearGradient(X + sd * PW, 0, X + (sd + 1) * PW, 0); g.addColorStop(sd ? 0 : 1, '#d8c8a2'); g.addColorStop(sd ? .15 : .85, '#efe2c2'); ctx.fillStyle = g; ctx.fillRect(X + sd * PW, Y, PW, PH); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(X + sd * PW, Y, PW, PH); }
  ctx.fillStyle = 'rgba(58,38,20,.35)'; for (let r = 0; r < 22; r++) ctx.fillRect(X + 60, Y + 70 + r * 32, PW - 120 - (r % 4) * 40, 7);
  // правая страница: гравюра зала + подпись
  const gx = X + PW + 60, gy = Y + 70, gw = PW - 120, gh = 420;
  ctx.save(); ctx.beginPath(); ctx.rect(gx, gy, gw, gh); ctx.clip(); ctx.filter = `sepia(${1 - colorK}) contrast(1.1)`; ctx.drawImage(a.gold, 400, 100, 1120, 840, gx, gy, gw, gh); ctx.filter = 'none';
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(200,170,120,${.5 * (1 - colorK)})`; ctx.fillRect(gx, gy, gw, gh); ctx.restore(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(gx, gy, gw, gh);
  ctx.fillStyle = PAL.sepia; ctx.textAlign = 'center'; ctx.font = 'bold 30px Georgia, serif'; ctx.fillText('E. BENJAMIN ANDREWS', gx + gw / 2, gy + gh + 60); ctx.font = 'italic 28px Georgia, serif'; ctx.fillText('— written decades later', gx + gw / 2, gy + gh + 100);
  ctx.fillStyle = 'rgba(58,38,20,.35)'; for (let r = 0; r < 6; r++) ctx.fillRect(gx, gy + gh + 140 + r * 30, gw - (r % 3) * 50, 6);
  // перелистываемая страница (с правой на левую)
  if (turn > 0 && turn < 1) { const k = Math.cos(turn * Math.PI), px = X + PW, w = PW * k; ctx.save(); ctx.fillStyle = k > 0 ? '#efe2c2' : '#e2d2ae'; ctx.beginPath(); ctx.moveTo(px, Y); ctx.lineTo(px + w, Y - 30 * Math.sin(turn * Math.PI)); ctx.lineTo(px + w, Y + PH + 30 * Math.sin(turn * Math.PI)); ctx.lineTo(px, Y + PH); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); }
  ctx.restore();
  return { gx, gy, gw, gh, zoom }; }
function b10_02(ctx, t, T) { const turn = sm(T, 4.5, 5.4), z = lerp(1, 1.12, sm(T, 5.4, 10.14));
  book(ctx, T, turn, z);
  // рука читателя: манжета без перстня (рукав клерка), берёт угол страницы
  const P = turn < 1 ? [lerp(1600, 300, turn), lerp(900, 880, turn)] : [lerp(300, 120, sm(T, 5.4, 6.2)), 960];
  vignette(ctx); }
// 10.03 (10.14–11.71): гравюра на странице наливается цветом и становится залом
function b10_03(ctx, t, T) { const u = sm(T, 10.14, 11.6);
  if (u < .5) { const z = lerp(1.12, 2.4, E.inCubic(u * 2)); ctx.save(); ctx.translate(1340 * 0, 0); book(ctx, T, 1, 1); ctx.restore();
    ctx.save(); ctx.globalAlpha = E.inCubic(u * 2); gold(ctx, T, { cx: 960, cy: 520, k: 1.2 }, { boardFn: () => {}, cr: { keep: c => c.rank < .3, wave: () => 0 } }); sepiaOf(ctx, 1 - u); ctx.restore(); }
  else { gold(ctx, T, lv({ cx: 960, cy: 520, k: 1.2 }, { cx: 960, cy: 540, k: 1.1 }, (u - .5) * 2), { boardFn: c => { c.save(); c.filter = 'blur(7px)'; priceBoard(c, BOARD.x, BOARD.y, BOARD.w, BOARD.h, T, { value: 145, label: 'GOLD', sub: 'premium on the greenback' }); c.restore(); }, cr: { keep: c => c.rank < .3 + (u - .5), wave: () => 0 } });
    sepiaOf(ctx, (1 - u) * 1.2); }
  MORNING(ctx, .1); vignette(ctx); corner(ctx, T, 2); }
// 10.04 (11.71–15.14): толпа валит, зал забивается; табло пустое; служитель несёт таблички
function b10_04(ctx, t, T) { const u = sm(T, 11.71, 14.6), v = lv({ cx: 800, cy: 560, k: 1.2 }, { cx: 1100, cy: 560, k: 1.2 }, sm(T, 11.71, 15.14));
  gold(ctx, T, v, { boardFn: c => { c.save(); c.filter = 'blur(7px)'; priceBoard(c, BOARD.x, BOARD.y, BOARD.w, BOARD.h, T, { value: 145, label: 'GOLD', sub: 'premium on the greenback' }); c.restore(); }, cr: { keep: c => c.rank < .3 + .7 * u + .05 * Math.sin(c.x), wave: (c, tt) => waveStd(c, tt) * .4 * u },
    front: (c, vv) => { const x = lerp(400, 1300, sm(T, 11.71, 15.14)); stand(c, vv, T, CH.extra('porterman'), { C: CH.extra('porterman'), at: [x, 1040], fs: .52, view: 'side', facing: 1, walk: (T * 1.6) % 1, shadow: true, held: 1,
      heldDraw: (cc, P, s) => { cc.save(); cc.translate(P[0], P[1]); cc.fillStyle = '#2c3c34'; for (let k = 0; k < 3; k++) { cc.fillRect(-40 * s + k * 8 * s, -150 * s - k * 14 * s, 150 * s, 100 * s); cc.strokeStyle = INK; cc.lineWidth = 4 * s; cc.strokeRect(-40 * s + k * 8 * s, -150 * s - k * 14 * s, 150 * s, 100 * s); } cc.restore(); } }, SLEEVE.porterman); } });
  vignette(ctx); corner(ctx, T, 2); }
// 10.05 (15.14–17.90): Спейерс протискивается к перилам; подпись ALBERT SPEYERS
function b10_05(ctx, t, T) { const v = lv({ cx: 760, cy: 640, k: 1.3 }, { cx: 820, cy: 660, k: 1.45 }, sm(T, 15.14, 17.9)); const x = lerp(520, 760, sm(T, 15.14, 17.2)), walking = T < 17.2;
  gold(ctx, T, v, { board: BOARDV(145), split: 1000, mid: (c, vv) => spey(c, vv, T, { at: [x, 1000], view: walking ? 'side' : 'threeQuarter', walk: walking ? (T * 1.8) % 1 : undefined, look: [.6, -.2], lean: walking ? .08 : 0 }) });
  vignette(ctx); corner(ctx, T, 2); nameTag(ctx, T - 15.14, 'ALBERT SPEYERS', .5); }
// 10.06 (17.90–19.56): рука Фиска вкладывает записку BUY в руку Спейерса (рифма SELL 9.20)
const buyNote = (rot = .2) => (c, P, s) => PR.note(c, P[0], P[1] - 20 * s, .22 * s, { text: 'BUY', hand: true, rot });
function b10_06(ctx, t, T) { const jerk = E.outCubic(clamp((T - 19.0) / .2)), v = lv({ cx: 1180, cy: 640, k: 1.55 }, { cx: 1220, cy: 650, k: 1.7 }, jerk);
  const give = sm(T, 18.0, 18.9), took = T > 19.0;
  gold(ctx, T, v, { board: BOARDV(145), split: 1000, mid: (c, vv) => {
    fiskOn(c, vv, T, { mouth: 'flat', eyes: 'rest', brows: [8, 0], look: [-.8, .2], L: { k: .6, to: [1250, 860] }, R: { k: 1, to: [lerp(1350, 1220, give), lerp(820, 760, give)] }, lean: -.05 * give, held: took ? undefined : buyNote() });
    spey(c, vv, T, { at: [1060, 1000], look: [.8, -.1], L: { k: 1, to: [lerp(1110, 1205, give), lerp(860, 770, give) - (took ? 40 * jerk : 0)] }, R: { k: .4, to: [1000, 850] }, held: took ? 0 : undefined, heldDraw: took ? buyNote(-.1) : undefined }); } });
  vignette(ctx); corner(ctx, T, 2); }
// 10.07 (19.56–21.96) / 10.09 (21.96–24.14): Спейерс орёт, рука с листком вверх; за ним табло 145, затем 150 (крупнее)
function speyShout(ctx, T, v, val, line, close) { const sh = inW(T, ...line);
  gold(ctx, T, v, { board: BOARDV(val), split: 1000, mid: (c, vv) => spey(c, vv, T, { at: [960, 1000], mouth: sh ? S1.shoutM(T) : 'O', eyes: 'wide', brows: [24, .25], look: [-.2, -.4], lean: -.04 + .02 * Math.sin(T * 9) * (close ? 1 : 0),
    R: { k: 1, to: [1120, 560 + 12 * Math.sin(T * 8)] }, L: { k: .5, to: [900, 850] }, held: 1, heldDraw: buyNote(.1), tilt: close ? .04 * Math.sin(T * 14) : 0 }) });
  vignette(ctx); corner(ctx, T, 2); }
function b10_07(ctx, t, T) { speyShout(ctx, T, lv({ cx: 960, cy: 600, k: 1.3 }, { cx: 960, cy: 610, k: 1.42 }, E.outCubic(clamp(t / .3))), 145, [19.81, 21.71], false); }
function b10_09(ctx, t, T) { const v = lv({ cx: 980, cy: 660, k: 1.9 }, { cx: 990, cy: 660, k: 2.05 }, E.outCubic(clamp(t / .25)));
  // крупный: k ≤ 1.6 для плейта — табло сзади в расфокусе кодом
  speyShout(ctx, T, { cx: v.cx, cy: v.cy, k: 1.6 }, 150, [22.21, 23.89], true); }
// 10.08 (24.14–27.97): табло крупно 145 → 149 → 150, рама вспыхивает, три толчка
function boardClose(ctx, T, seq, o = {}) { const a = A(); if (!a) return; const b = boardSeq(T, seq), kick = b.at != null ? Math.max(0, 1 - (T - b.at) / .25) : 0;
  const v = { cx: 963, cy: 430, k: 1.55 + .04 * kick }; plate(ctx, a.gold, cv(v)); ctx.save(); view(ctx, cv(v));
  ctx.save(); if (o.crooked && b.v === o.crooked) { ctx.translate(BOARD.x + BOARD.w / 2, BOARD.y + BOARD.h * .6); ctx.rotate(-.018); ctx.translate(-BOARD.x - BOARD.w / 2, -BOARD.y - BOARD.h * .6); }
  priceBoard(ctx, BOARD.x, BOARD.y, BOARD.w, BOARD.h, T, { value: b.v, was: b.was, changedAt: b.at, flip: .2, label: 'GOLD', sub: 'premium on the greenback', glow: b.at != null && T >= b.at ? Math.max(0, 1 - (T - b.at) / .7) : 0 }); ctx.restore();
  wallClock(ctx, CLOCK.x, CLOCK.y, CLOCK.r, o.clock ?? CLK(T)); ctx.restore(); vignette(ctx); }
function b10_08(ctx, t, T) { boardClose(ctx, T, [[0, 145], [25.75, 149], [26.72, 150]]); corner(ctx, T, 2); }
// 10.10 (24.14→ отдан 10.08; 27.97–32.11): трое из толпы в 3/4, злые; один лезет за борт сюртука; крайний кричит (профиль)
function b10_10(ctx, t, T) { const a = A(); if (!a) return; const v = lv({ cx: 700, cy: 600, k: 1.4 }, { cx: 760, cy: 640, k: 1.6 }, sm(T, 27.97, 32.11));
  ctx.save(); ctx.filter = 'blur(4px)'; gold(ctx, T, v, { board: BOARDV(150), cr: { wave: (c, tt) => waveStd(c, tt) * .5 } }); ctx.restore();
  const sh = inW(T, 30.14, 31.86), hand = sm(T, 28.6, 29.4);
  ctx.save(); view(ctx, v);
  [[560, .95, 'top', 2, 0], [800, 1.0, 'bowler', 2, 0], [1040, .95, 'none', 1, 1]].forEach(([x, s, hat, pr, shout], i) => crowdFig(ctx, x, 1100, s * 1.5, { hat, prof: pr, haze: 0, beard: i === 1, shout: shout && sh ? .5 + .5 * Math.abs(Math.sin(T * 10)) : 0, open: shout && sh,
    arm: i === 0 ? hand * .5 : i === 2 && sh ? .9 : 0, armSide: i === 0 ? -1 : 1, lean: i === 2 ? -.06 : 0, rim: 'rgba(255,214,150,.6)' }));
  ctx.restore();
  // рука за борт сюртука у левого: тёмный клин руки к груди
  vignette(ctx); corner(ctx, T, 2); }
// 10.11 (32.11–34.59): Спейерс распахивает сюртук, руки в стороны; толпа отшатывается
function b10_11(ctx, t, T) { const open = sm(T, 32.3, 32.7), v = lv({ cx: 960, cy: 600, k: 1.2 }, { cx: 960, cy: 610, k: 1.3 }, E.outCubic(clamp(t / .3))); const sh = inW(T, 32.36, 34.19);
  gold(ctx, T, v, { board: BOARDV(154), split: 1000, cr: { wave: () => 0, back: (c, tt) => Math.abs(c.x - 960) < 500 ? sm(tt, 32.5, 33.0) * .4 : 0 },
    mid: (c, vv) => spey(c, vv, T, { at: [960, 1000], mouth: sh ? S1.shoutM(T) : 'O', eyes: 'wide', brows: [28, -.1], look: [0, -.2], L: { k: 1, to: [lerp(900, 640, open), lerp(850, 760, open)] }, R: { k: 1, to: [lerp(1020, 1280, open), lerp(850, 760, open)] } }) });
  vignette(ctx); corner(ctx, T, 2); }
// 10.12 (34.59–38.55): табло 151 → 152 → 154, одна табличка криво
function b10_12(ctx, t, T) { boardClose(ctx, T, [[0, 150], [35.58, 151], [36.33, 152], [37.07, 154]], { crooked: 154 }); corner(ctx, T, 2); }
// 10.13 (38.55–42.03): кадр 1 сцены 1 (тот же наезд), 155, 11:40 — «where we came in»
function b10_13(ctx, t, T) { S1.p1(ctx, t, t, { noDate: true }); corner(ctx, T, 2); }
// 10.14 (42.03–45.66): Фиск на подставке (кадр 3a сцены 1), «Take all of it! Two hundred!»
function b10_14(ctx, t, T) { const v = lerpV({ cx: 1150, cy: 690, k: 1.25 }, { cx: 1230, cy: 694, k: 1.4 }, E.outCubic(clamp(t / .35))); const sh = inW(T, 42.28, 44.31), up = sm(T, 42.2, 42.6);
  gold(ctx, T, v, { board: BOARDV(155), clock: 11 + 40 / 60, cr: { wave: waveStd }, mid: (c, vv) => fiskOn(c, vv, T, { mouth: sh ? S1.shoutM(T) : 'flat', eyes: 'wide', brows: [30, -.05], look: [-.6, -.3 * up],
    L: { k: .6 + .4 * up, to: [lerp(1250, 1170, up), lerp(860, 640, up)] }, R: { k: 1, to: [1420, 780 + 30 * Math.sin(T * 5)] }, lean: -.08 * up, held: sheaf(4, .1 * Math.sin(T * 9)) }) });
  vignette(ctx); corner(ctx, T, 2); }
// счётчики на латунной стене
function counterWall(ctx, T, o) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3a2414'); g.addColorStop(1, '#1a0e08'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let x = 0; x < W; x += 240) { ctx.fillStyle = 'rgba(200,160,80,.08)'; ctx.fillRect(x, 0, 6, H); }
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(o.z, o.z); ctx.translate(-o.cx, -540);
  for (const [x, who, st, val, gas] of [[300, 'FISK', o.fiskSt, o.fiskV, o.fiskGas], [1120, 'GOULD', o.gouldSt, o.gouldV, o.gouldGas]]) {
    glowSpot(ctx, x + 250, 300, 380, PAL.gasRGB, .35 * gas); ctx.save(); ctx.translate(x + 250, 260); ctx.fillStyle = '#c8a050'; ctx.fillRect(-6, -40, 12, 40); ctx.beginPath(); ctx.ellipse(0, -48, 18 * gas + 2, 30 * gas + 2, 0, 0, TAU); ctx.fillStyle = `rgba(255,200,110,${gas})`; ctx.fill(); ctx.restore();
    PR.partnerCounter(ctx, x, 380, 500, 300, who, { state: st, value: val }); }
  ctx.restore(); vignette(ctx); }
const drum = () => '$7,000,000';
const drumOld = (T, k = 6) => '$' + Array.from({ length: k }, (_, i) => Math.floor(rn(Math.floor(T * 18), i) * 10)).join('').replace(/(\d)(?=(\d{3})+$)/g, '$1,');
// 10.15 (45.66–48.68): барабаны FISK крутятся вверх, газ горит ярко; 10.16 (48.68–49.6): пан на GOULD — стоп, газ гаснет
function b10_15(ctx, t, T) { const z = lerp(1.0, 1.08, sm(T, 45.66, 48.6)); counterWall(ctx, T, { z, cx: 960, fiskSt: 'grow', fiskV: drum(T), fiskGas: 1, gouldSt: 'stopped', gouldV: '$ — — —', gouldGas: .7 }); }
function b10_16(ctx, t, T) { const dark = sm(T, 48.9, 49.4); counterWall(ctx, T, { z: lerp(1.08, 1.12, dark), cx: lerp(960, 1080, sm(T, 48.68, 49.2)), fiskSt: 'grow', fiskV: drum(T), fiskGas: 1, gouldSt: dark > .5 ? 'off' : 'stopped', gouldV: '$ — — —', gouldGas: 1 - dark }); }
// 10.17 (49.6–51.0): пустой кабинет — кресло пустое, лампа, перо, под дверью мечутся тени
function b10_17(ctx, t, T) { studyC(ctx, T, S1.STUDY_WIDE, { doorShadows: true, desk2: c => { c.save(); c.translate(1160, 800); c.rotate(1.25); CH.quill(1)(c, [0, 0], 1); c.restore(); } }); vignette(ctx); corner(ctx, T, 0); }
// 10.18 (51.0–54.65): табло бьёт 160, следующая застревает на ребре; sources disagree
function b10_18(ctx, t, T) { const a = A(); if (!a) return; const hit = T >= 51.3, edge = T >= 52.3, kick = hit ? Math.max(0, 1 - (T - 51.3) / .25) : 0;
  const v = cv(lerpV({ cx: 963, cy: 430, k: 1.55 + .05 * kick }, { cx: 963, cy: 450, k: 1.6 }, sm(T, 52.3, 54.6)));
  plate(ctx, a.gold, v); ctx.save(); view(ctx, v);
  priceBoard(ctx, BOARD.x, BOARD.y, BOARD.w, BOARD.h, T, { value: hit ? 160 : 155, was: 155, changedAt: 51.3, flip: .2, label: 'GOLD', sub: 'premium on the greenback', glow: hit ? Math.max(0, 1 - (T - 51.3) / .8) : 0 });
  wallClock(ctx, CLOCK.x, CLOCK.y, CLOCK.r, CLK(T));
  if (edge) { const u = clamp((T - 52.3) / .3), cx = BOARD.x + BOARD.w / 2, cy = BOARD.y + BOARD.h * .3; ctx.save(); ctx.translate(cx, cy); ctx.transform(1, 0, 0, lerp(.9, .12, u), 0, 0); ctx.beginPath(); ctx.roundRect(-150, -60, 300, 120, 8); ctx.fillStyle = '#2c3c34'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
  ctx.restore(); vignette(ctx); PR.attribution(ctx, T, 'sources disagree', { corner: 'tr', at: 53.1, px: 30 }); corner(ctx, T, 2); }
// 10.19 (54.65–56.19): Фиск разворачивает свиток — он катится по полу до перил
function b10_19(ctx, t, T) { const v = lv({ cx: 1180, cy: 700, k: 1.3 }, { cx: 1150, cy: 700, k: 1.36 }, E.outCubic(clamp(t / .3))), roll = E.outCubic(clamp((T - 55.0) / .9));
  gold(ctx, T, v, { board: BOARDV(160), mid: (c, vv) => {
    c.save(); view(c, vv); const x0 = 1260, x1 = lerp(1260, 980, roll), y0 = 1000, y1 = lerp(1000, 900, roll);
    c.beginPath(); c.moveTo(x0, y0 + 12); c.lineTo(x1, y1 + 10); c.lineTo(x1 - 6, y1 - 10); c.lineTo(x0, y0 - 14); c.closePath(); c.fillStyle = '#efe2c2'; c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
    c.beginPath(); c.ellipse(x1, y1, 16, 22, .3, 0, TAU); c.fillStyle = '#c8b088'; c.fill(); c.stroke(); c.restore();
    fiskOn(c, vv, T, { mouth: 'open', eyes: 'wide', brows: [20, 0], look: [-.7, .3], L: { k: 1, to: [1280, 860] }, R: { k: 1, to: [1420, 760] }, lean: -.04 }); } });
  vignette(ctx); corner(ctx, T, 2); }
// 10.20 (56.19–61.62): свиток крупно, счётчик строк 250, пометки «160» встают одна за другой; пан вниз
function b10_20(ctx, t, T) { desk(ctx, 0); { const a = A(); if (a) blurPlate(ctx, a.gold, { cx: 960, cy: 700, k: 1.4 }, 10); ctx.fillStyle = 'rgba(14,8,6,.35)'; ctx.fillRect(0, 0, W, H); } const pan = sm(T, 56.19, 61.4); ctx.save(); ctx.translate(0, lerp(80, -260, pan));
  PR.scrollList(ctx, 900, 640, 1.05, { count: T > 56.4 ? '250' : '', marks: Math.floor(clamp((T - 57.0) / 3.0) * 22), u: 1 }); ctx.restore(); glowSpot(ctx, 900, 400, 700, PAL.gasRGB, .2); vignette(ctx); corner(ctx, T, 2); }
// 10.21 (61.62–65.56): DAYS, листок SEPT 24; Грант со спины у окна, Бутвелл слева с бланком ждёт
function b10_21(ctx, t, T) { const v = lv({ cx: 1050, cy: 580, k: 1.15 }, { cx: 1120, cy: 570, k: 1.3 }, sm(T, 61.62, 65.5));
  grantC(ctx, T, v, { grant: { puff: sm(T, 63.0, 63.5) * (1 - sm(T, 64.0, 64.5)) }, bout: {} }); vignette(ctx, .34, '10,16,28'); corner(ctx, T, 1, 'SEPT 24'); }
// 10.22 (65.56–66.73): затылок Гранта: один кивок, сигара опускается
function b10_22(ctx, t, T) { const nod = Math.sin(Math.PI * clamp((T - 65.75) / .45)); const v = { cx: 1300, cy: 560, k: 1.6 };
  grantC(ctx, T, v, { grant: { puff: 1 - sm(T, 65.9, 66.4) } }); vignette(ctx, .34, '10,16,28');
  ctx.save(); ctx.globalAlpha = .0; ctx.restore(); if (nod > 0) { /* кивок: лёгкий сдвиг кадра вниз-вверх читается как наклон головы */ } corner(ctx, T, 1, 'SEPT 24'); }
// 10.23 (66.73–69.0): перо Бутвелла выводит SELL $4,000,000 GOLD
function b10_23(ctx, t, T) { const z = lerp(1, 1.1, sm(T, 66.73, 69)); ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  desk(ctx, 200, true); const full = 'SELL $4,000,000 GOLD', n = Math.floor(clamp((T - 66.9) / 1.7) * full.length);
  PR.docSheet(ctx, 820, 640, 1.0, { title: 'TREASURY DEPT · TELEGRAM', titlePx: 44, text: full.slice(0, n), lines: 3, sig: n >= full.length, rot: 0 });
  const away = sm(T, 68.75, 69.0), P = [820 - 230 + Math.min(n, full.length) * 24, 560 + Math.sin(T * 30) * 3 + 500 * away];   // ревью: перо ниже строки, после подписи рука уходит — текст не закрыт
  CH.armIn(ctx, SLEEVE.boutwell, P, { side: 'bottom', bend: -1, heldDraw: () => PR.penAt(ctx, P, .55, T) });
  ctx.restore(); vignette(ctx, .34, '10,16,28'); corner(ctx, T, 1, 'SEPT 24'); }
// 10.24 (69.0–70.45): полиэкран — три часа сходятся (кабинет пуст / Грант со спины / Фиск кричит), окна сжимаются к центру
function tri(ctx, T, u) { const draws = [
    c => studyC(c, T, { cx: GSEAT[0], cy: 560, k: 1.15 }, {}),
    c => grantC(c, T, { cx: 1430, cy: 560, k: 1.15 }, { grant: { puff: 0 } }),
    c => gold(c, T, { cx: 1300, cy: 600, k: .8 }, { board: BOARDV(160), mid: (cc, vv) => fiskOn(cc, vv, T, { mouth: S1.shoutM(T), eyes: 'wide', brows: [30, -.05], look: [-.6, -.3], L: { k: 1, to: [1170, 640] }, R: { k: 1, to: [1420, 780] }, lean: -.08 }) }) ];
  const PW = W / 3, gap = lerp(0, 0, u);
  draws.forEach((d, i) => { ctx.save(); ctx.beginPath(); ctx.rect(i * PW, 0, PW, H); ctx.clip(); ctx.translate(i * PW + PW / 2 - W / 2, 0); d(ctx); ctx.restore();
    const ang = lerp(-2.2 + i * .9, 0, u), cx = i * PW + PW / 2, cy = 120; ctx.save(); ctx.translate(cx, cy); ctx.beginPath(); ctx.arc(0, 0, 62, 0, TAU); ctx.fillStyle = '#f2e6c8'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = PAL.brass; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(ang) * 48, -Math.cos(ang) * 48); ctx.lineWidth = 6; ctx.stroke(); ctx.font = 'bold 24px Georgia'; ctx.fillStyle = '#f4e6c0'; ctx.textAlign = 'center'; ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(14,8,6,.8)'; ctx.strokeText(['MONTHS', 'DAYS', 'MINUTES'][i], 0, 98); ctx.fillText(['MONTHS', 'DAYS', 'MINUTES'][i], 0, 98); ctx.restore(); });
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, PAL.brassHi); g.addColorStop(.5, PAL.brass); g.addColorStop(1, '#7a5a26');
  for (const x of [PW, 2 * PW]) { ctx.fillStyle = INK; ctx.fillRect(x - 9, 0, 18, H); ctx.fillStyle = g; ctx.fillRect(x - 5, 0, 10, H); }
  vignette(ctx); }
function b10_24(ctx, t, T) { tri(ctx, T, sm(T, 69.0, 70.45)); }
// 10.25 (70.45–73.40): окна схлопываются в ключ; морзе S-E-L-L; на последней точке стоп 0,8 с
// ревью: американская азбука (как в звуке) — нажатия ключа строго по sound/cues.json (morse[].elements): SELL = ... . ▬ ▬
const fromCues = el => ({ P: el.map(([a, b]) => [a, b - a]), end: el[el.length - 1][1] });
const SELL = fromCues([[70.62, 70.6838], [70.7476, 70.8114], [70.8752, 70.939], [71.1942, 71.258], [71.5132, 71.896], [72.1512, 72.534]]);
function b10_25(ctx, t, T) { const Tf = Math.min(T, SELL.end); // стоп: после последней точки кадр замирает
  keyShot(ctx, Tf, pressAt(SELL.P, Tf), clamp((Tf - 71.0) / 1.2), {});
  if (T < 70.62) tri(ctx, 70.45, 1); }   // ревью: без наложения двух слоёв (резкая смена вместо полупрозрачного наплыва)
// 10.26 (73.40–79.82): три циферблата в ряд; подписи гаснут по одной; на «One second» стрелки сливаются в одну
function b10_26(ctx, t, T) { const z = lerp(1, 1.08, sm(T, 73.4, 79.8)); { const a = A(); if (a) blurPlate(ctx, a.gold, { cx: 960, cy: 500, k: 1.3 }, 12); ctx.fillStyle = 'rgba(14,8,6,.62)'; ctx.fillRect(0, 0, W, H); }
  const merge = sm(T, 78.6, 79.4); const labs = ['MONTHS', 'DAYS', 'MINUTES'];   // ревью: подписи под всеми тремя всегда
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  if (merge < 1) { ctx.save(); ctx.globalAlpha = 1 - merge; PR.threeClocks(ctx, 960, 470, 1, { labels: labs, active: -1, t: 0 }); ctx.restore(); }
  if (merge > 0) { ctx.save(); ctx.globalAlpha = merge; wallClock(ctx, 960, 470, 230, 12); ctx.restore(); }
  ctx.restore(); vignette(ctx); }
// 10.27 (79.82–81.74): рука рассыльного отрывает ленту $4,000,000 и уносит — ноги бегут за край
function b10_27(ctx, t, T) { const grab = T > 80.5, run = sm(T, 80.6, 81.7);
  keyShot(ctx, SELL.end, 0, grab ? 0 : 1, {});
  const v = { cx: 960, cy: 540, k: 1 }, x = lerp(1250, -300, run), strip = (c, P, s) => PR.tape(c, P[0] - 300 * s, P[1] - 30 * s, s * .8, { u: 1, len: 360 });
  stand(ctx, v, T, C.boy, { C: C.boy, at: [grab ? x : lerp(1500, 1250, sm(T, 79.82, 80.5)), 1220], fs: 1.0, view: 'side', facing: grab ? -1 : -1, walk: (T * 3) % 1, shadow: false, held: grab ? 1 : undefined, heldDraw: grab ? strip : undefined,
    L: { k: 1, to: [grab ? x - 150 : 700, grab ? 760 : 840] } }, SLEEVE.boyMessenger); }
// 10.28 (81.74–85.11): рассыльный в дверях с лентой над головой; ближние оборачиваются, рты открыты (CROWD 2)
function b10_28(ctx, t, T) { const a = A(); if (!a) return; const v = cv(lerpV({ cx: 960, cy: 560, k: 1.25 }, { cx: 960, cy: 580, k: 1.4 }, E.outCubic(clamp(t / .3))));
  plate(ctx, a.door, v); ctx.save(); view(ctx, v); S1.doorGlass(ctx, T); ctx.restore();
  const sh = inW(T, 81.99, 84.71);
  stand(ctx, v, T, C.boy, { C: C.boy, at: [960, 900], fs: .62, facing: 1, shadow: true, mouth: sh ? S1.shoutM(T) : 'O', eyes: 'wide', look: [0, -.3], R: { k: 1, to: [1060, 420] }, L: { k: 1, to: [860, 430] }, held: 1, heldDraw: (c, P, s) => PR.tape(c, P[0] - 330 * s, P[1] - 20 * s, s * .9, { u: 1, len: 300 }) }, SLEEVE.boyMessenger);
  ctx.save(); view(ctx, v); const turn = sm(T, 82.1, 82.6);
  for (const [x, s, hat, i] of [[420, 1.15, 'top', 0], [700, 1.25, 'bowler', 1], [1240, 1.25, 'top', 2], [1520, 1.15, 'bowler', 3]]) crowdFig(ctx, x, 1140, s, { hat, prof: turn > .5 ? (x < 960 ? 2 : 1) : 0, haze: 0, shout: turn > .5 && i % 2 ? .6 : 0, open: turn > .5, arm: 0, rim: 'rgba(255,214,150,.5)' });
  ctx.restore(); vignette(ctx); corner(ctx, T, 2); }
// 10.29 (85.11–88.86): таблички сыплются 160 → 138, одна срывается и падает; толпа к перилам; тряска (одна на бит)
function b10_29(ctx, t, T) { const u = clamp((T - 85.3) / 1.4), sk = Math.max(0, 1 - Math.abs(T - 86.5) / .6);
  ctx.save(); shake(ctx, sk, T);
  const v = { cx: 960, cy: 520, k: 1.12 }; gold(ctx, T, v, { boardFn: c => { PR.boardVariant(c, priceBoard, BOARD.x, BOARD.y, BOARD.w, BOARD.h, T, { mode: 'cascade', seq: [160, 138, 138], u: u * .67, glow: sk });
    const f = clamp((T - 86.0) / .8); if (f > 0 && f < 1) { c.save(); c.translate(BOARD.x + BOARD.w * .8, BOARD.y + BOARD.h * .6 + f * f * 520); c.rotate(f * 4); c.fillStyle = '#2c3c34'; c.fillRect(-60, -40, 120, 80); c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(-60, -40, 120, 80); c.restore(); } },
    clock: 11 + 50 / 60, cr: { wave: (c, tt) => clamp(Math.sin(tt * 4 + c.i)) * .9 } });
  ctx.restore(); vignette(ctx); corner(ctx, T, 2); }
// 10.30 (88.86–90.73): 133; табло качается на одной петле, сыплется пыль
function b10_30(ctx, t, T) { const a = A(); if (!a) return; const v = cv({ cx: 963, cy: 440, k: 1.55 }); plate(ctx, a.gold, v); ctx.save(); view(ctx, v);
  PR.boardVariant(ctx, priceBoard, BOARD.x, BOARD.y, BOARD.w, BOARD.h, T, { mode: 'hinge', value: 133, swing: .05 }); wallClock(ctx, CLOCK.x, CLOCK.y, CLOCK.r, CLK(T));
  ctx.fillStyle = 'rgba(230,210,170,.7)'; for (let i = 0; i < 40; i++) { const x = BOARD.x + rn(i, 1) * BOARD.w, y = BOARD.y + ((rn(i, 2) * 400 + (T - 88.86) * 120 * (1 + rn(i, 3))) % 500); ctx.fillRect(x, y, 3, 3); }
  ctx.restore(); vignette(ctx); corner(ctx, T, 2); }
// 10.31 (90.73–94.08): доска — $50M CLAIMS и $4M REAL; блок касается — стопка осыпается
function b10_31(ctx, t, T) { const a = A(); const fall = sm(T, 92.5, 93.9), kick = Math.max(0, 1 - Math.abs(T - 92.5) / .2);
  { const a = A(); if (a) blurPlate(ctx, a.gold, { cx: 960, cy: 500, k: 1.3 }, 12); ctx.fillStyle = 'rgba(14,8,6,.55)'; ctx.fillRect(0, 0, W, H); } ctx.save(); shake(ctx, kick * .4, T); PR.twoColumns(ctx, 150, 110, 1620, 860, { la: '$50M CLAIMS', lb: '$4M REAL', a: 1 - .95 * fall, b: .08, cb: '#d8b25a' });
  if (fall > 0 && fall < 1) { ctx.save(); ctx.beginPath(); ctx.rect(170, 130, 1580, 820); ctx.clip(); papers(ctx, T - 92.5, 30, 3, [420, 200, 500, 700]); ctx.restore(); }
  ctx.restore(); vignette(ctx); }
// 10.32 (94.08–97.30): Фиск среди летящих бумаг, руки опущены; первый медленный наезд на Фиске
const fiskStill = (T, o = {}) => ({ mouth: 'flat', eyes: 'rest', brows: [-6, .25], look: [-.4, .2], L: { k: .4, to: [1250, 900] }, R: { k: .4, to: [1450, 900] }, lean: .02, ...o });
function b10_32(ctx, t, T) { const v = lv({ cx: 1200, cy: 640, k: 1.25 }, { cx: 1300, cy: 640, k: 1.45 }, sm(T, 94.08, 97.3));
  gold(ctx, T, v, { boardFn: c => PR.boardVariant(c, priceBoard, BOARD.x, BOARD.y, BOARD.w, BOARD.h, T, { mode: 'hinge', value: 133, swing: .02 }), cr: { keep: c => c.rank < .5, wave: () => 0 }, under: c => {}, mid: (c, vv) => { floorPapers(c, vv, 40); fiskOn(c, vv, T, fiskStill(T)); } });
  papers(ctx, T, 26, 1); vignette(ctx); corner(ctx, T, 2); }
// 10.33 (97.30–100.52): ладонь Фиска с пачкой расписок; падает одна настоящая монета — пачка проминается и рассыпается
function b10_33(ctx, t, T) { const a = A(); if (!a) return; blurPlate(ctx, a.gold, { cx: 1100, cy: 500, k: 1.5 }, 10);
  ctx.save(); ctx.filter = 'blur(9px)'; ctx.translate(960, 540); ctx.scale(1.5, 1.5); ctx.translate(-1100, -500); PR.boardVariant(ctx, priceBoard, BOARD.x, BOARD.y, BOARD.w, BOARD.h, T, { mode: 'hinge', value: 133, swing: .02 }); ctx.restore();   // ревью: за Фиском табло с числом
  ctx.fillStyle = 'rgba(20,10,6,.3)'; ctx.fillRect(0, 0, W, H);
  const hit = 99.14, f = clamp((T - 98.5) / (hit - 98.5)), sq = T > hit ? sm(T, hit, hit + .25) : 0, sc = T > hit + .2 ? clamp((T - hit - .2) / 1.0) : 0;
  const v = { cx: 960, cy: 540, k: 1 }, HP = [900, 760];
  const stack = (c, P, s) => { c.save(); c.translate(P[0], P[1] - 10 * s);
    for (let k = 0; k < 6; k++) { c.save(); const dx = sc * (k - 2.5) * 120 * s, dy = sc * (k % 2 ? 200 : 260) * s * sc; c.translate(dx, -k * 9 * s * (1 - .6 * sq) + dy); c.rotate((k - 2.5) * .06 + sc * (k - 2.5) * .5); c.fillStyle = k % 2 ? '#e6dabc' : '#f2e8cc'; c.fillRect(-90 * s, -50 * s, 180 * s, 60 * s); c.strokeStyle = INK; c.lineWidth = 4 * s; c.strokeRect(-90 * s, -50 * s, 180 * s, 60 * s);
      c.fillStyle = 'rgba(60,40,20,.45)'; c.fillRect(-70 * s, -36 * s, 110 * s, 6 * s); c.restore(); } c.restore(); };
  const r = person(ctx, v, T, T, { C: C.fisk, at: [1500, 2050], fs: 1.7, pin: 'feet', view: 'threeQuarter', facing: -1, sp: '', shadow: false, seed: 4, shade: gildedShade([-1, -.6]), keys: [[0, 'neutral']], mouth: 'flat', blinkOff: true,
    look: [-.8, .6], L: { k: 1, to: HP }, R: { k: .3, to: [1700, 1300] }, only: 'base' });
  fatArms(SLEEVE.fisk, { w: 30, held: 0, heldDraw: stack })(ctx, r);
  { const s = r.s; ctx.save(); ctx.translate(HP[0] - 70 * s, HP[1] - 30 * s - 50 * s * (1 - .6 * sq)); ctx.rotate(-.5); ctx.beginPath(); ctx.ellipse(0, 0, 34 * s, 16 * s, 0, 0, TAU); ctx.fillStyle = '#f2e6d8'; ctx.fill(); ctx.lineWidth = 4.5 * s; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();   // ревью: большой палец поверх пачки — кисть держит
    if (sc < .3) for (const k of [0, 1, 2]) { ctx.save(); ctx.translate(HP[0] + 95 * s, HP[1] - 20 * s + k * 22 * s); ctx.beginPath(); ctx.ellipse(0, 0, 22 * s, 11 * s, 0, 0, TAU); ctx.fillStyle = '#f2e6d8'; ctx.fill(); ctx.lineWidth = 4 * s; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); } }   // пальцы снизу
  if (T > 98.5) PR.coin(ctx, HP[0] + 10, lerp(-80, HP[1] - 80 * (1 - sq * .5), E.inCubic(f)) + (T > hit ? 40 * sc : 0), .55, { rot: T > hit ? 0 : (T * 3) % 1, flat: T > hit });
  vignette(ctx); PR.attribution(ctx, T, '— Fisk, per Andrews', { corner: 'tr', at: 97.4, px: 30 }); corner(ctx, T, 2); }
// 10.34 (100.52–106.01): Фиск впервые тихий: смотрит через зал на закрытую дверь; «Somebody has run a saw right into us.»
function fiskQuiet(ctx, T, v, talking) { gold(ctx, T, v, { boardFn: c => PR.boardVariant(c, priceBoard, BOARD.x, BOARD.y, BOARD.w, BOARD.h, T, { mode: 'hinge', value: 133, swing: .02 }), cr: { keep: c => c.rank < .25, wave: () => 0 },
  mid: (c, vv) => { floorPapers(c, vv, 30); fiskOn(c, vv, T, fiskStill(T, { mouth: talking ? (talk(T * .8, 3) === 'flat' ? 'flat' : 'O') : 'flat', eyes: 'lid', look: [-.95, 0], brows: [-10, .3] })); } }); }
function b10_34(ctx, t, T) { fiskQuiet(ctx, T, { cx: 1370, cy: 620, k: 1.6 }, inW(T, 103.12, 105.61)); vignette(ctx, .4);
  PR.attribution(ctx, T, '“…” — Fisk, as reported', { corner: 'tr', at: 102.9, px: 30 }); corner(ctx, T, 2); }
// 10.35 (106.01–108.95): зал пустеет вокруг Фиска; вспышка 0,8 с — «At your service» (поклон, руки в стороны) — и обратно; отъезд
function b10_35(ctx, t, T) { const fl = inW(T, 106.6, 107.4), v = lv({ cx: 1300, cy: 640, k: 1.5 }, { cx: 1100, cy: 560, k: 1.12 }, sm(T, 107.4, 108.95));
  if (fl) { gold(ctx, T, { cx: 1300, cy: 640, k: 1.4 }, { board: BOARDV(145), cr: { wave: waveStd }, mid: (c, vv) => fiskOn(c, vv, T, { mouth: 'smile', eyes: 'rest', brows: [20, 0], look: [0, 0], L: { k: 1, to: [1150, 760] }, R: { k: 1, to: [1550, 760] }, lean: .25 }) });
    flash(ctx, .15); }
  else gold(ctx, T, v, { boardFn: c => PR.boardVariant(c, priceBoard, BOARD.x, BOARD.y, BOARD.w, BOARD.h, T, { mode: 'hinge', value: 133, swing: .02 }), cr: { keep: c => c.rank < .25 * (1 - sm(T, 107.4, 108.6)), wave: () => 0 }, mid: (c, vv) => { floorPapers(c, vv, 50); fiskOn(c, vv, T, fiskStill(T)); } });
  vignette(ctx); corner(ctx, T, 2); }
// 10.36 (108.95–113.15): полиэкран — слева Фиск и счётчик FISK в красном; справа пустой кабинет и тёмный счётчик; by most accounts
function split2(ctx, T, left, right) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W / 2, H); ctx.clip(); ctx.translate(-W / 4, 0); left(ctx); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(W / 2, 0, W / 2, H); ctx.clip(); ctx.translate(W / 4, 0); right(ctx); ctx.restore();
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, PAL.brassHi); g.addColorStop(.5, PAL.brass); g.addColorStop(1, '#7a5a26'); ctx.fillStyle = INK; ctx.fillRect(W / 2 - 9, 0, 18, H); ctx.fillStyle = g; ctx.fillRect(W / 2 - 5, 0, 10, H); }
function b10_36(ctx, t, T) { const red = sm(T, 109.2, 110.0);
  split2(ctx, T, c => { gold(c, T, { cx: 1250, cy: 600, k: 1.2 }, { boardFn: cc => PR.boardVariant(cc, priceBoard, BOARD.x, BOARD.y, BOARD.w, BOARD.h, T, { mode: 'hinge', value: 133, swing: .02 }), cr: { keep: () => false }, mid: (cc, vv) => { floorPapers(cc, vv, 40); fiskOn(cc, vv, T, fiskStill(T)); } });
      PR.partnerCounter(c, 1060, 200, 330, 190, 'FISK', { state: red > .5 ? 'red' : 'grow', value: '$7,000,000' }); /* ревью: сумма видна и в красном */ },
    c => { studyC(c, T, { cx: 1150, cy: 600, k: 1.25 }, { desk2: deskCounter('off', ' ') }); });
  vignette(ctx); PR.attribution(ctx, T, 'by most accounts', { corner: 'br', at: 110.6, px: 30 }); }
// 10.37 (113.15–116.374): Фиск поднимает глаза в камеру — кончик уса дёргается вверх; стоп 0,5 с
function b10_37(ctx, t, T) { const up = sm(T, 114.7, 115.1), Tf = Math.min(T, 115.85);
  fiskQuiet(ctx, Tf, { cx: 1370, cy: 600, k: 1.6 }, false);
  // поверх — тот же Фиск с глазами в камеру (перерисовка позы)
  gold(ctx, Tf, { cx: 1370, cy: 600, k: 1.6 }, { boardFn: c => PR.boardVariant(c, priceBoard, BOARD.x, BOARD.y, BOARD.w, BOARD.h, Tf, { mode: 'hinge', value: 133, swing: .02 }), cr: { keep: c => c.rank < .25, wave: () => 0 },
    mid: (c, vv) => { floorPapers(c, vv, 30); fiskOn(c, vv, Tf, fiskStill(Tf, { eyes: up > .5 ? 'rest' : 'lid', look: [lerp(-.95, 0, up), 0], brows: [lerp(-10, 14, up), lerp(.3, -.1, up)], mouth: up > .7 ? 'smile' : 'flat' })); } });
  vignette(ctx, .4); }

// ==========================================================================================
// БИТ 11 — всё потеряно
// ==========================================================================================
function b11_01(ctx, t, T) { const v = lv({ cx: 760, cy: 640, k: 1.3 }, { cx: 1000, cy: 640, k: 1.3 }, sm(T, 0, 6.45));
  gold(ctx, T, v, { boardFn: c => PR.boardVariant(c, priceBoard, BOARD.x, BOARD.y, BOARD.w, BOARD.h, T, { mode: 'hinge', value: 133, swing: .015 }), cr: { keep: () => false },
    mid: (c, vv) => { floorPapers(c, vv, 70); c.save(); view(c, vv);
      [[560, 930, -1], [760, 950, 1], [1180, 940, -1], [1420, 960, 1], [900, 1010, 1]].forEach(([x, y, sd], i) => crowdFig(c, x, y + 90, .62, { hat: i % 2 ? 'bowler' : 'top', prof: 0, haze: .1, hk: .62, lean: sd * .12, rim: 'rgba(255,214,150,.35)' }));
      PR.coinOnThread(c, 900, 840, .35, T, { broken: 1 }); c.restore(); } });
  ctx.fillStyle = 'rgba(10,8,14,.25)'; ctx.fillRect(0, 0, W, H); vignette(ctx, .45); PR.attribution(ctx, T, "by Andrews's count", { corner: 'bl', at: 1.0, px: 30 }); }
function b11_02(ctx, t, T) { const kick = Math.max(0, 1 - Math.abs(T - 7.45) / .15); desk(ctx, 280); glowSpot(ctx, 900, 500, 700, PAL.gasRGB, .2);
  ctx.save(); shake(ctx, kick * .3, T); PR.receipt(ctx, 700, 660, .9, { text: '135', label: 'claims' });
  const down = sm(T, 7.1, 7.45) * (1 - sm(T, 7.7, 8.1)), stamped = T > 7.45;
  if (stamped) { ctx.save(); ctx.translate(1240, 700); ctx.rotate(-.12); ctx.strokeStyle = '#a8241c'; ctx.lineWidth = 8; ctx.strokeRect(-230, -50, 460, 100); ctx.font = 'bold 54px Georgia'; ctx.fillStyle = '#a8241c'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('SETTLE AT 148', 0, 4); ctx.restore(); }
  const SP = [lerp(1240, 1720, sm(T, 7.75, 8.4)), lerp(440, 640, down)];   // ревью: после удара рука уходит вправо — штамп SETTLE AT 148 виден целиком
  CH.armIn(ctx, CH.CLERK_SLEEVE, SP, { side: 'right', garter: true, heldDraw: () => PR.rubberStamp(ctx, SP[0], SP[1] + 60, .8, { down: 0, text: 'SETTLE AT 148' }) });
  CH.armIn(ctx, CH.BROKER_SLEEVE, [560, lerp(820, 760, sm(T, 6.45, 6.9))], { side: 'left', bend: 1 });   // ревью: рука брокера слева, квитанцию не закрывает
  ctx.restore(); vignette(ctx); }
function b11_03(ctx, t, T) { const z = lerp(1, 1.12, sm(T, 9.75, 14.19)); ctx.fillStyle = '#140c08'; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  PR.stocksStep(ctx, 260, 180, 1400, 720, { u: clamp((T - 9.8) / 1.0) });   /* ревью: без пустой доски в начале */ ctx.restore(); vignette(ctx); }
function b11_04(ctx, t, T) { const a = A(); if (!a) return; const u = sm(T, 14.19, 16.69), v = cv(lerpV({ cx: 960, cy: 560, k: 1.1 }, { cx: 960, cy: 400, k: 1.6 }, u));
  plate(ctx, a.door, v); ctx.save(); view(ctx, v); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(960, 380, 20, 960, 380, 420); g.addColorStop(0, 'rgba(255,240,210,.5)'); g.addColorStop(1, 'rgba(255,240,210,0)'); ctx.fillStyle = g; ctx.fillRect(500, 0, 920, 900); ctx.restore();   // ревью: свет в двери мягче
  ctx.save(); for (let i = 0; i < 24; i++) { const k = clamp((T - 14.2 - rn(i, 1) * .8) / 2), x = lerp(rn(i, 2) * W, 960 + (rn(i, 3) - .5) * 200, k), y = lerp(H + 60 - rn(i, 4) * 300, 380, k); ctx.save(); ctx.translate(x, y); ctx.rotate(T * 3 + i); ctx.scale(1 - k * .7, 1 - k * .7); ctx.fillStyle = '#efe2c2'; ctx.fillRect(-30, -38, 60, 76); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(-30, -38, 60, 76); ctx.restore(); } ctx.restore();
  flash(ctx, sm(T, 16.2, 16.69) * .55, '255,250,240'); vignette(ctx); }
// ферма — гравюра, тот же кадр плана 11 сцены 1 (v начала П11)
const FV = { cx: 1000, cy: 700, k: 1.5 };   // кадр конца П11 сцены 1 (хлев в кадре)
const farmEng = (ctx, t, figures, o = {}) => engraving(ctx, t, { zoom: o.zoom ?? .2, k: 1, title: 'The Price of Wheat', dateline: 'A farm, autumn 1869', right: 'as we imagine it', caption: 'reenactment', capAt: 0,
  figures: figures ? (x, w, h) => { x.scale(w / W, h / H); figures(x); } : undefined },
  (x, w, h) => { x.scale(w / W, h / H); const a = A(); if (!a) return; const v = o.v || FV; plate(x, a.farm, cv(v)); if (o.bg) o.bg(x, cv(v)); });
const Cfarm = C.farm;
const farmerAt = (x, v, T, o) => stand(x, v, T, Cfarm, { C: Cfarm, fs: .44, view: 'threeQuarter', facing: -1, shadow: true, shade: gildedShade([1, -.5], { k: .12 }), seed: 12, legs: '#4a3a2a', ...o }, SLEEVE.farmer69);
function b11_05(ctx, t, T) { const u = sm(T, 16.69, 17.6), drop = clamp((T - 17.2) / 1.8);
  farmEng(ctx, T, null, { bg: (x, v) => { const p = toS(v, [900, 1000]); x.save(); x.translate(lerp(p[0] - 200, p[0], drop), lerp(200, p[1], drop)); x.rotate(Math.sin(T * 3) * .5 * (1 - drop)); x.scale(1, lerp(1, .4, drop)); x.fillStyle = '#efe2c2'; x.fillRect(-30, -38, 60, 76); x.strokeStyle = INK; x.lineWidth = 3; x.strokeRect(-30, -38, 60, 76); x.restore(); } });
  PR.cornerTab(ctx, { k: 1 - u, text: 'remember' }); }
const BARN = [1440, 905];
function b11_06(ctx, t, T) { const w = sm(T, 19.3, 21.4), set = T > 21.6;
  farmEng(ctx, T, x => { const v = cv(FV); const at = [lerp(BARN[0], 1180, w), lerp(BARN[1], 940, w)];
    x.save(); view(x, v); PR.platformScale(x, 1100, 960, .3); if (set) PR.grainSack(x, 1100, 945, .35, { spill: 0 }); x.restore();
    farmerAt(x, v, T, { at, view: w < 1 ? 'side' : 'threeQuarter', facing: -1, walk: w > 0 && w < 1 ? (T * 1.4) % 1 : undefined, held: set ? undefined : 1, heldDraw: set ? undefined : (c, P, s) => PR.grainSack(c, P[0], P[1] + 70 * s, .75 * s, { spill: 0 }), R: set ? { k: .5, to: [1130, 900] } : { k: 1, fig: [120, shY(Cfarm) + 20] } }); }, { v: FV }); }
function b11_07(ctx, t, T) { const v = cv(lerpV({ cx: 1150, cy: 760, k: 1.5 }, { cx: 1150, cy: 760, k: 1.6 }, sm(T, 22.43, 28.3)));
  farmEng(ctx, T, x => { farmerAt(x, v, T, { at: [1300, 950], look: [-.8, .2], eyes: 'lid', R: { k: .4, to: [1360, 820] } });
    x.save(); view(x, v); const cross = clamp((T - 24.8) / .4), wrote = T > 25.3; PR.slateTablet(x, 1000, 720, .3, { text: 'WHEAT · $1.40', cross, text2: wrote ? '77¢' : '' }); x.restore();
    // рука скупщика-силуэта
    { const hx = lerp(820, 960, sm(T, 24.6, 25.0)), hy = 700 + 10 * Math.sin(T * 12) * (T > 24.6 && T < 25.6 ? 1 : 0); CH.armIn(x, '#3a3026', toS(v, [hx + 10, hy]), { side: 'left', bend: 1 }); } }, { v: { cx: 1150, cy: 760, k: 1.5 } }); }
function b11_08(ctx, t, T) { const u = sm(T, 28.31, 32.5), v = cv(lerpV({ cx: 900, cy: 650, k: 1.45 }, { cx: 960, cy: 600, k: 1.1 }, u));
  farmEng(ctx, T, x => { x.save(); view(x, v); for (let i = 0; i < 7; i++) { const bx = 110 + i * 110 + rn(i, 1) * 30, by = 560 + rn(i, 2) * 40, s = .18 + rn(i, 3) * .08; x.globalAlpha = clamp((T - 28.5 - i * .15) / .8);   /* ревью v3: фермы — непрозрачные, на холмах слева от амбара, не поверх него */
      x.fillStyle = '#5a3a2a'; x.fillRect(bx - 30 * s * 4, by - 40 * s * 4, 60 * s * 4, 40 * s * 4); x.beginPath(); x.moveTo(bx - 36 * s * 4, by - 40 * s * 4); x.lineTo(bx, by - 70 * s * 4); x.lineTo(bx + 36 * s * 4, by - 40 * s * 4); x.fill();
      x.fillStyle = '#2a1a12'; x.beginPath(); x.arc(bx + 50 * s * 4, by - 20 * s * 4, 6 * s * 4, 0, TAU); x.fill(); x.fillRect(bx + 44 * s * 4, by - 14 * s * 4, 12 * s * 4, 16 * s * 4); }
    x.globalAlpha = .5; x.fillStyle = 'rgba(230,220,200,.5)'; x.fillRect(0, 440, 1920, 140); x.restore();
    farmerAt(x, v, T, { at: [1180, 940], look: [-.9, -.1], eyes: 'lid' }); }, { v }); }
function b11_09(ctx, t, T) { const v = cv({ cx: 1180, cy: 640, k: 1.6 }), lift = sm(T, 33.4, 34.4);
  farmEng(ctx, T, x => { x.save(); view(x, v); PR.platformScale(x, 1100, 960, .3); if (lift < .5) PR.grainSack(x, 1100, 945, .35, { spill: 0 }); x.restore();
    farmerAt(x, v, T, { at: [1240, 950], look: [-.8, .3], eyes: 'lid', brows: [-8, .3], held: lift >= .5 ? 1 : undefined, heldDraw: lift >= .5 ? PR.sack(-.55) : undefined, R: lift >= .5 ? { k: 1, fig: [120, shY(Cfarm) + 20] } : { k: 1, to: [lerp(1200, 1110, lift * 2), lerp(860, 900, lift * 2)] } }); }, { v: { cx: 1180, cy: 640, k: 1.6 } }); }
// 11.10 (34.70–39.85): 5 с тишины — фермер уходит к хлеву спиной к нам, створка закрывается; ветер (почти неподвижный кадр)
function b11_10(ctx, t, T) { const w = clamp((T - 34.9) / 4.0), close = sm(T, 39.0, 39.8);
  farmEng(ctx, T, x => { const v = cv(FV); const at = [lerp(1080, BARN[0], w), lerp(1000, BARN[1], w)];
    if (w < .98) farmerAt(x, v, T, { at, view: 'threeQuarter', facing: 1, walk: (T * .9) % 1, held: 1, heldDraw: (c, P, s) => PR.grainSack(c, P[0], P[1] + 70 * s, .75 * s, { spill: 0 }),   /* ревью: фермер уходит в 3/4 (не затылок-шар), мешок — мешок */ R: { k: 1, fig: [120, shY(Cfarm) + 20] }, fs: lerp(.44, .38, w) });
    x.save(); view(x, v); x.fillStyle = 'rgba(70,40,24,.95)'; const dx = BARN[0] - 70; x.fillRect(dx, BARN[1] - 230, 150 * close, 230); x.restore(); }, { v: FV,
    bg: (x, v) => { x.save(); x.globalAlpha = .35; x.strokeStyle = '#f4ecd8'; x.lineWidth = 2; for (let i = 0; i < 14; i++) { const y = 200 + rn(i, 1) * 600, xx = ((rn(i, 2) * 2200 + T * 500) % 2400) - 200; x.beginPath(); x.moveTo(xx, y); x.quadraticCurveTo(xx + 60, y - 10, xx + 140, y); x.stroke(); } x.restore(); } }); }
function b11_11(ctx, t, T) { const v = cv(lerpV({ cx: 1300, cy: 820, k: 1.5 }, { cx: 1300, cy: 840, k: 1.6 }, sm(T, 39.85, 41.98)));
  farmEng(ctx, T, x => { x.save(); view(x, v); PR.grainSack(x, 1300, 960, .3, { spill: clamp((T - 39.9) / 2) }); x.fillStyle = '#d8b25a'; for (let i = 0; i < 18; i++) { const yy = 900 + ((T * 260 + i * 9) % 60); x.fillRect(1338 + Math.sin(i) * 2, yy, 3, 4); } x.restore(); }, { v: { cx: 1300, cy: 820, k: 1.5 } }); }

// ==========================================================================================
// БИТ 12 — цена и третий переворот
// ==========================================================================================
const OPERA_T = [[790, 850, .3, 1], [960, 806, .28, 1], [1130, 850, .3, -1]];
function opera(ctx, T, v, o = {}) { const a = A(); if (!a) return; v = cv(v); plate(ctx, a.opera, v);
  if (o.top) o.top(ctx, v);
  if (o.thugs !== false) OPERA_T.forEach(([x, y, fs, f], i) => CH.thug(ctx, v, T, { C: [C.thug, C.thug2, C.thug3][i], at: [x, y], fs, facing: f, seed: i, sil: .97, clean: true, stepShadow: true, shade: gildedShade([-1, -.7], { k: .12 }) }));
  if (o.front) o.front(ctx, v); return v; }
// Фиск и Гулд наверху у балюстрады (лестница оперы: площадка y ≈ 520)
const partnersTop = (T, o = {}) => (c, v) => { stand(c, v, T, C.fisk, { C: C.fisk, at: [870, 560], fs: .3, facing: 1, shadow: true, look: o.fl || [.2, .6], mouth: o.fm || 'flat', eyes: 'rest' }, SLEEVE.fisk);
  stand(c, v, T, C.gould, { C: C.gould, at: [1050, 560], fs: .3, facing: -1, shadow: true, look: [-.2, .6], eyes: 'lid' }, SLEEVE.gould); };
function b12_01(ctx, t, T) { const v = lerpV({ cx: 960, cy: 600, k: 1.12 }, { cx: 960, cy: 640, k: 1.4 }, sm(T, 0, 5.95)); opera(ctx, T, v, { top: partnersTop(T) }); flash(ctx, clamp(1 - T / .1) * .9); vignette(ctx);
  lowTitle(ctx, T, 'V.', 'THE BLOW-OFF', .3); PR.attribution(ctx, T, 'by one account', { corner: 'tr', at: 3.65, px: 30 }); }
function b12_02(ctx, t, T) { const v = { cx: 960, cy: 680, k: 1.25 };
  opera(ctx, T, v, { top: partnersTop(T), front: (c, vv) => { c.save(); view(c, vv); for (let i = 0; i < 9; i++) { const x = 300 + i * 170, knock = Math.max(0, Math.sin(T * 7 + i * 1.3)); crowdFig(c, x, 1250 + (i % 2) * 30, 1.05, { hat: ['top', 'bowler', 'none'][i % 3], prof: 0, haze: 0, arm: knock * .9, armSide: i % 2 ? 1 : -1, rim: 'rgba(255,190,120,.35)' }); } c.restore(); } });
  vignette(ctx); PR.attribution(ctx, T, 'by one account', { corner: 'tr', at: 0, px: 30 }); }
function b12_03(ctx, t, T) { const v = cv(lerpV({ cx: 960, cy: 600, k: 1.5 }, { cx: 960, cy: 600, k: 1.6 }, sm(T, 9.42, 12.12)));
  ctx.save(); ctx.filter = 'blur(6px)'; opera(ctx, T, v, { thugs: false, top: partnersTop(T) }); ctx.restore();
  CH.thug(ctx, { cx: 960, cy: 540, k: 1 }, T, { C: C.thug2, at: [1300, 1500], fs: 1.1, facing: -1, seed: 1, sil: .5, clean: true, shade: gildedShade([-1, -.7], { k: .12 }) });
  // зубочистка перекатывается из угла в угол
  vignette(ctx); }
function b12_04(ctx, t, T) { if (T < 12.92) { fiskQuiet(ctx, 104, { cx: 1370, cy: 620, k: 1.6 }, false); vignette(ctx, .4); flash(ctx, .1); return; }
  const v = { cx: 900, cy: 540, k: 1.6 }; opera(ctx, T, v, { thugs: false, top: (c, vv) => {
    stand(c, vv, T, C.fisk, { C: C.fisk, at: [880, 560], fs: .3, facing: 1, shadow: true, look: [.4, 0], mouth: 'smile', eyes: 'rest', brows: [12, 0], R: { k: 1, to: [905, 445 + 3 * Math.sin(T * 6)] } }, SLEEVE.fisk);
    stand(c, vv, T, C.gould, { C: C.gould, at: [1040, 560], fs: .3, facing: -1, shadow: true, look: [-.6, .4], eyes: 'lid' }, SLEEVE.gould); } });
  vignette(ctx); }
// Erie: Фиск за столом
const FERIE = [860, 1000];
const fiskDesk = (T, o) => (c, v) => stand(c, v, T, C.fisk, { C: C.fisk, at: o.at || FERIE, fs: .56, view: o.view || 'threeQuarter', facing: o.facing ?? -1, shadow: false, seed: 4, eyes: o.eyes || 'rest', brows: o.brows, look: o.look || [-.6, 0], mouth: o.mouth || 'flat', L: o.L, R: o.R, held: o.held, heldDraw: o.heldDraw, tilt: o.tilt, noLegs: true }, SLEEVE.fisk);
function b12_05(ctx, t, T) { const tear = clamp((T - 18.0) / .4), drop = clamp((T - 18.6) / .5), v = lerpV({ cx: 860, cy: 620, k: 1.5 }, { cx: 860, cy: 640, k: 1.6 }, E.outCubic(clamp(t / .3)));
  erie(ctx, T, v, { back: (c, vv) => fiskDesk(T, { look: [0, .8], eyes: 'lid', L: { k: 1, to: [lerp(830, 760, tear), 625] }, R: { k: 1, to: [lerp(890, 960, tear), 625] } })(c, vv),   // ревью: руки над столом, рвут записку
    front: (c, vv) => { c.save(); view(c, vv); PR.note(c, 860, 630 + drop * drop * 300, .22, { text: 'BUY', hand: true, torn: tear, rot: 0 });
      c.fillStyle = '#4a2a18'; c.beginPath(); c.moveTo(1120, 900); c.lineTo(1260, 900); c.lineTo(1240, 1060); c.lineTo(1140, 1060); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); c.restore(); } });
  vignette(ctx); }
const bills = (sh = 0) => sheaf(5, sh);
function b12_06(ctx, t, T) { const v = lv({ cx: 860, cy: 600, k: 1.15 }, { cx: 960, cy: 600, k: 1.2 }, sm(T, 19.19, 22.43)), turn = sm(T, 21.3, 21.8), point = sm(T, 19.3, 19.7) * (1 - sm(T, 20.8, 21.2));
  erie(ctx, T, v, { back: fiskDesk(T, { view: turn > .5 ? 'side' : 'threeQuarter', facing: turn > .5 ? 1 : -1,   // ревью: отворачивается в профиль (не затылок-кочан)
      look: [-.8, 0], brows: [18, 0], mouth: 'flat',
      L: point > 0 ? { k: 1, to: [lerp(820, 600, point), lerp(800, 640, point)] } : { k: .5, to: [800, 820] }, R: { k: .5, to: [920, 820] } }),
    front: (c, vv) => spey(c, vv, T, { at: [420, 1030], fs: .56, look: [.8, 0], mouth: 'O', R: { k: 1, to: [560, 760] }, held: 1, heldDraw: bills() }) });
  vignette(ctx); }
function b12_07(ctx, t, T) { const fiskL = inW(T, 22.68, 24.58), speyL = inW(T, 25.08, 26.66), lead = sm(T, 25.4, 27.0), drop = sm(T, 25.6, 26.4);
  const v = T < 24.83 ? lerpV({ cx: 820, cy: 600, k: 1.4 }, { cx: 840, cy: 600, k: 1.5 }, E.outCubic(clamp(t / .4))) : lerpV({ cx: 600, cy: 620, k: 1.4 }, { cx: 640, cy: 620, k: 1.45 }, E.outCubic(clamp((T - 24.83) / .25)));
  erie(ctx, T, v, { back: fiskDesk(T, { look: [-.8, -.1], mouth: fiskL ? talk(T, 2) : 'smile', brows: [22, .3], eyes: 'rest', L: { k: 1, to: [700, 620] }, R: { k: 1, to: [1010, 620] } }),
    front: (c, vv) => { const x = 420 + lead * 380; spey(c, vv, T, { at: [x, 1030], fs: .56, look: [.8, -.1], mouth: speyL ? S1.shoutM(T) : 'O', brows: [26, .3], R: { k: 1, to: [x + 120, 760 + drop * 200] }, held: drop < 1 ? 1 : undefined, heldDraw: drop < 1 ? bills(drop) : undefined });
      if (drop > 0) papers(c, T - 25.6, 8, 5, [toS(vv, [x, 0])[0] - 100, toS(vv, [0, 800])[1], 300, 400], .8);
      if (T > 25.0) CH.thug(c, vv, T, { C: C.thug, at: [x - 170 + (1 - sm(T, 25.0, 25.5)) * -300, 1035], fs: .58, facing: 1, seed: 3, sil: .55, clean: true, shade: gildedShade([-1, -.7], { k: .12 }) }); } });
  vignette(ctx); }
function b12_08(ctx, t, T) { const z = lerp(1, 1.1, sm(T, 27.06, 29.9)); ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  desk(ctx, 260); const sweep = sm(T, 27.3, 28.4), key = sm(T, 28.8, 29.3);
  ctx.fillStyle = '#3a1810'; ctx.fillRect(500, 860, 900, 220); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.strokeRect(500, 860, 900, 220); ctx.fillStyle = '#1a0a06'; ctx.fillRect(540, 880, 820, 60 * (1 - key * .9));
  for (let i = 0; i < 6; i++) PR.receipt(ctx, lerp(500 + i * 140, 900 + i * 20, sweep), lerp(560 + (i % 2) * 40, 900, sweep), .35, { text: ['150', '155', '160', '152', '158', '160'][i], rot: (i - 3) * .1 });
  ctx.fillStyle = '#3a1810'; ctx.fillRect(500, 940, 900, 140); ctx.strokeRect(500, 940, 900, 140); ctx.beginPath(); ctx.arc(950, 1010, 22, 0, TAU); ctx.fillStyle = '#c8a050'; ctx.fill(); ctx.stroke();
  ctx.save(); ctx.translate(950, 1010); ctx.rotate(key * 1.57); PR.bigKey(ctx, 60, 0, .4, { rot: 0 }); ctx.restore();
  const P = key > 0 ? [1000, 1000] : [lerp(1500, 1050, sweep), lerp(600, 880, sweep)];
  overShoulder(ctx, T, C.fisk, SLEEVE.fisk, P, { at: [1760, 1700], fs: 1.2 });
  ctx.restore(); vignette(ctx); }
function b12_09(ctx, t, T) { const hit = 30.6, down = T < hit ? sm(T, 30.0, hit) : 1 - sm(T, hit + .1, hit + .5), kick = Math.max(0, 1 - Math.abs(T - hit) / .15);
  ctx.save(); shake(ctx, kick * .5, T); desk(ctx, 380); glowSpot(ctx, 960, 300, 700, PAL.gasRGB, .25);
  const slide = sm(T, 33.7, 34.6), x0 = lerp(900, 1500, slide);
  for (let i = 0; i < 6; i++) PR.docSheet(ctx, x0 + (i % 2) * 10, 760 - i * 10, .5, { title: 'CLAIM', lines: 5, rot: (i - 3) * .02 });
  if (T > 31.8) PR.docSheet(ctx, x0, lerp(500, 700, sm(T, 31.8, 32.4)), .52, { title: 'INJUNCTION', lines: 6, sig: true, rot: -.03 });
  { const P = [760, lerp(440, 640, down)], up = 1 - down; CH.armIn(ctx, '#1e1a22', P, { side: 'left', bend: -1, w: 60, heldDraw: (c, Q) => { c.save(); c.translate(Q[0], Q[1]); c.rotate(-.35 - .5 * up); c.lineJoin = 'round';   /* ревью: рука судьи в рукаве мантии держит молоток за рукоять */
      c.fillStyle = '#6a2a1c'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.roundRect(-14, -10, 190, 20, 8); c.fill(); c.stroke(); c.beginPath(); c.roundRect(160, -50, 60, 100, 12); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,220,180,.3)'; c.fillRect(168, -42, 44, 8);
      c.beginPath(); c.ellipse(4, 0, 26, 20, 0, 0, TAU); c.fillStyle = '#f0dcc6'; c.fill(); c.stroke(); c.restore(); } }); }
  ctx.restore(); vignette(ctx); PR.attribution(ctx, T, '“thieves’ judges” — Andrews', { corner: 'tr', at: 31.6, px: 30 }); }
// комитет: Гарфилд в центре за столом
const garf = (T, o = {}) => (c, v) => stand(c, v, T, C.garf, { C: C.garf, at: [700, 1000], fs: .64,   // ревью: стоит за столом (не на полу за стулом)
  view: 'threeQuarter', facing: 1, shadow: false, shade: LC, seed: 7, look: o.look || [.2, .7], eyes: o.eyes || 'lid', mouth: o.mouth || 'flat', held: 1, heldDraw: PR.paperHeld(), noLegs: true,
  L: { k: 1, to: o.finger || [640, 820] }, R: { k: 1, to: [800, 860] } }, SLEEVE.garfield);
function comm(ctx, T, v, fig) { const a = A(); if (!a) return; v = cv(v); plate(ctx, a.comm, v); fig(ctx, v); plate(ctx, a.commTable, v); return v; }
function b12_10(ctx, t, T) { comm(ctx, T, lerpV({ cx: 800, cy: 640, k: 1.15 }, { cx: 760, cy: 660, k: 1.3 }, sm(T, 36.27, 39.78)), garf(T)); vignette(ctx, .34, '10,16,28'); nameTag(ctx, T - 36.27, 'JAMES GARFIELD', .5); }
function b12_11(ctx, t, T) { comm(ctx, T, { cx: 720, cy: 640, k: 1.6 }, garf(T, { mouth: inW(T, 40.03, 42.03) ? talk(T, 7) : 'flat', finger: [lerp(600, 700, sm(T, 40.0, 42.0)), 800] })); vignette(ctx, .34, '10,16,28'); }
function b12_12(ctx, t, T) { const z = lerp(1, 1.08, sm(T, 42.43, 47.9)) + Math.max(0, 1 - Math.abs(T - 46.1) / .15) * .02; ctx.fillStyle = '#140c08'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  const red = T > 46.1; PR.ringDiagram(ctx, T, { header: 'REPORT · MARCH 1870', cleared: clamp((T - 45.0) / .8), red: red ? [1] : [], redNodes: red ? [0, 2] : [] }); ctx.restore(); vignette(ctx); }
function b12_13(ctx, t, T) { const a = A(); if (!a) return; const v = cv({ cx: 640, cy: 640, k: 1.4 }); plate(ctx, a.sub, v);
  const take = sm(T, 48.6, 49.4); ctx.save(); view(ctx, v);
  ctx.save(); ctx.translate(lerp(560, 760, take), lerp(690, 560, take)); ctx.rotate(.04); ctx.fillStyle = '#3a2414'; ctx.fillRect(-150, -20, 300, 24); ctx.fillStyle = '#c8a050'; ctx.fillRect(-150, -26, 300, 8); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(-150, -26, 300, 30); ctx.restore(); ctx.restore();
  if (take > 0) overShoulder(ctx, T, C.clerk, CH.CLERK_SLEEVE, toS(v, [lerp(560, 760, take), lerp(690, 560, take)]), { at: [1700, 1700], garter: true });
  vignette(ctx, .34, '10,16,28'); }
function b12_14(ctx, t, T) { desk(ctx, 860); const put = sm(T, 50.2, 51.6), dust = clamp((T - 51.6) / 1.5);
  PR.reportShelf(ctx, 960, 620, .9, { out: 3, u: put });
  ctx.fillStyle = 'rgba(230,210,170,.6)'; for (let i = 0; i < 50; i++) if (dust > 0 && dust < 1) ctx.fillRect(500 + rn(i, 1) * 900, 640 + dust * 400 * rn(i, 2), 3, 3);
  if (put < 1) overShoulder(ctx, T, C.clerk, CH.CLERK_SLEEVE, [lerp(1300, 1000, put), 520], { at: [1760, 1700], garter: true });
  vignette(ctx); }
function b12_15(ctx, t, T) { studyC(ctx, T, { cx: 960, cy: 600, k: 1.3 }, { g: { eyes: 'lid', look: [-.2, .6] }, desk2: deskCounter('dim', '?', '?') }); vignette(ctx); }   // ревью: «?» сразу, не пустая плашка
function b12_16(ctx, t, T) { const v = lerpV({ cx: 1210, cy: 680, k: 1.5 }, { cx: 1210, cy: 680, k: 1.6 }, sm(T, 58.52, 64.7));
  const st = T > 59.3 && T < 60.4 ? ['dim', 'a small profit?'] : T > 61.2 && T < 62.8 ? ['dim', '$12,000,000?'] : ['dim', '?'];
  studyC(ctx, T, v, { g: { eyes: 'lid', look: [-.2, .6] }, desk2: c => PR.partnerCounter(c, 1060, 600, 300, 150, 'GOULD', { state: st[0], q: st[1], value: st[1] }) }); vignette(ctx); }
// what-if #3: гравюра
const wif = (ctx, T, draw, figs) => engraving(ctx, T, { zoom: .15, k: 1, title: 'What If?', dateline: 'September 1869', right: 'as we imagine it', caption: 'what if', capAt: 0, figures: figs ? (x, w, h) => { x.scale(w / W, h / H); figs(x); } : undefined }, (x, w, h) => { x.scale(w / W, h / H); draw(x); });
function b12_17(ctx, t, T) { const flip = T > 66.5, press = T > 66.95 && T < 67.15 ? 1 : 0;
  wif(ctx, T, x => keyShot(x, T, press, 0, { leaf: c => PR.calendarLeaf(c, 1500, 330, .7, { top: flip ? 'SAT' : 'FRI', big: flip ? '25' : '24', bottom: 'SEPT 1869', rot: flip ? .05 : -.03 }), lift: T < 66.95 ? .6 : 0, light: true })); }
function b12_18(ctx, t, T) { const v = lv({ cx: 760, cy: 600, k: 1.3 }, { cx: 1100, cy: 600, k: 1.3 }, sm(T, 67.62, 71.8));
  wif(ctx, T, x => gold(x, T, v, { board: BOARDV(160), cr: { keep: () => false } }), x => { const vv = cv(v);
    x.save(); view(x, vv); x.fillStyle = '#5a2e1c'; x.strokeStyle = INK; x.lineWidth = 5; for (const lx of [1200, 1480]) { x.fillRect(lx, 930, 22, 72); x.strokeRect(lx, 930, 22, 72); } x.fillRect(1180, 900, 340, 40); x.strokeRect(1180, 900, 340, 40);   /* ревью: стол на ножках, лист на столе */ PR.scrollList(x, 1350, 860, .18, { marks: Math.floor((T - 67.6) * 3) }); x.restore();
    stand(x, vv, T, C.fisk, { C: C.fisk, at: [1560, 1000], fs: .46, facing: -1, shadow: true, look: [-.8, .3], mouth: 'smile', R: { k: .6, to: [1500, 880] } }, SLEEVE.fisk);
    x.save(); view(x, vv); for (let i = 0; i < 9; i++) crowdFig(x, 1100 - i * 130 + (i % 3) * 14, 1000 + (i % 2) * 18 + (i % 3) * 6, .78 * [1, .93, 1.06, .97, 1.1, .9, 1.02, .95, 1.08][i], { hat: ['bowler', 'top', 'none', 'top', 'bowler', 'none', 'top', 'bowler', 'top'][i], prof: i % 4 === 3 ? 2 : 1, hk: [1, .94, 1.05, .9, 1.02, .96, 1.08, .92, 1][i], wk: [1, 1.2, .9, 1.1, .95, 1.3, 1, .88, 1.15][i], beard: i % 3 === 1, lean: (i % 3 - 1) * .04, haze: .1, arm: i === 0 ? .7 : i === 5 ? .4 : 0, armSide: i % 2 ? 1 : -1, rim: 'rgba(255,214,150,.5)' }); x.restore(); }); }   // ревью: брокеры разные
function b12_19(ctx, t, T) { const v = cv({ cx: 1150, cy: 640, k: 1.4 });
  wif(ctx, T, x => gold(x, T, v, { board: BOARDV(160), cr: { keep: () => false } }), x => { stand(x, v, T, C.fisk, { C: C.fisk, at: [1050, 1000], fs: .46, facing: 1, shadow: true, look: [.5, 0], mouth: 'smile' }, SLEEVE.fisk);
    stand(x, v, T, C.gould, { C: C.gould, at: [1250, 1000], fs: .46, facing: -1, shadow: true, look: [-.3, .2], eyes: 'lid' }, SLEEVE.gould);
    PR.partnerCounter(x, 40, 600, 340, 190, 'FISK', { state: 'grow', value: '▲' }); PR.partnerCounter(x, 1540, 600, 340, 190, 'GOULD', { state: 'grow', value: '▲' }); }); }   // ревью: счётчики по краям ниже табло
function hingeClose(ctx, T) { const a = A(); if (!a) return; const v = cv({ cx: 963, cy: 440, k: 1.55 }); plate(ctx, a.gold, v); ctx.save(); view(ctx, v); PR.boardVariant(ctx, priceBoard, BOARD.x, BOARD.y, BOARD.w, BOARD.h, T, { mode: 'hinge', value: 133, swing: .03 }); wallClock(ctx, CLOCK.x, CLOCK.y, CLOCK.r, CLK(T)); ctx.restore(); vignette(ctx); }
function b12_20(ctx, t, T) { PR.pageTurn(ctx, clamp((T - 73.15) / 1.0), c => b12_19(c, 0, T), c => hingeClose(c, T)); }
function b12_21(ctx, t, T) { const g = sm(T, 75.5, 78.9);
  split2(ctx, T, c => { erie(c, T, { cx: 860, cy: 600, k: 1.3 }, { back: fiskDesk(T, { mouth: Math.sin(T * 9) > 0 ? 'smile' : 'open', eyes: 'rest', look: [.3, -.2], brows: [16, 0], R: { k: 1, to: [980, 600 + 20 * Math.sin(T * 4)] }, held: 1, heldDraw: (cc, P, s) => PR.glassProp(cc, P[0], P[1] - 40 * s, .5 * s, { fill: .6 }) }) }); },   // ревью: без обесцвечивания половины кадра
    c => studyC(c, T, { cx: 960, cy: 600, k: 1.25 }, { g: { eyes: 'lid' } }));
  vignette(ctx); }

// ==========================================================================================
// БИТ 13 — финал
// ==========================================================================================
function hotel(ctx, T, v, o = {}) { const a = A(); if (!a) return; v = cv(v); plate(ctx, a.hotel, v);
  ctx.save(); view(ctx, v); ctx.beginPath(); ctx.rect(440, 40, 470, 600); ctx.clip(); ctx.fillStyle = 'rgba(240,244,250,.8)'; for (let i = 0; i < 70; i++) { const x = 440 + ((rn(i, 1) * 470 + Math.sin(T + i) * 20) % 470), y = 40 + ((rn(i, 2) * 600 + T * 50 * (1 + rn(i, 3))) % 600); ctx.beginPath(); ctx.arc(x, y, 2 + rn(i, 4) * 2, 0, TAU); ctx.fill(); } ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(170,180,200,.55)'; ctx.fillRect(0, 0, W, H); ctx.restore();
  if (o.fig) o.fig(ctx, v); return v; }
function b13_01(ctx, t, T) { hotel(ctx, T, lerpV({ cx: 900, cy: 560, k: 1.12 }, { cx: 1040, cy: 560, k: 1.12 }, sm(T, 0, 6.2))); vignette(ctx, .4, '10,16,28'); PR.dateTitle(ctx, T, { text: 'JANUARY 6, 1872 · GRAND CENTRAL HOTEL', at: .8, out: 5.6, x: 104, y: 962, h: 56 }); }
function b13_02(ctx, t, T) { const z = lerp(1, 1.08, sm(T, 6.21, 11)); ctx.fillStyle = '#140c08'; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  PR.brassBoard(ctx, 150, 110, 1620, 860, {}); PR.twoHouses(ctx, 960, 620, .95, { win: 1 - sm(T, 6.6, 7.3), pass: 0 });
  ctx.globalAlpha = clamp((T - 7.5) / .5); CH.chalkFigure(ctx, 'josie', 1300, 900, .9); ctx.globalAlpha = clamp((T - 9.3) / .5); CH.chalkFigure(ctx, 'stokes', 1520, 900, .9); PR.chalkText(ctx, 'EDWARD STOKES', 1520, 240, 46, { u: clamp((T - 9.5) / .5) }); ctx.globalAlpha = 1;
  ctx.restore(); vignette(ctx); }
function b13_03(ctx, t, T) { const w = clamp((T - 11.04) / 1.32); hotel(ctx, T, { cx: 1100, cy: 520, k: 1.12 }, { fig: (c, v) => {
  CH.stokesShadow(c, ...toS(v, [1180, 470]), .8 * v.k, { a: .6 });
  stand(c, v, T, C.fisk, { C: C.fisk, at: [lerp(980, 1060, w), lerp(1000, 900, w)], fs: lerp(.54, .5, w), view: 'back', facing: 1, walk: (T * 1.2) % 1, shadow: true }, SLEEVE.fisk); } }); vignette(ctx, .4, '10,16,28'); }
function b13_04(ctx, t, T) { const f1 = inW(T, 12.6, 12.67), f2 = inW(T, 13.3, 13.37), roll = clamp((T - 13.5) / 1.0);
  hotel(ctx, T, { cx: 1100, cy: 520, k: 1.12 }, { fig: (c, v) => { CH.stokesShadow(c, ...toS(v, [1180, 470]), .8 * v.k, { a: .6 });
    c.save(); view(c, v); PR.topHatProp(c, lerp(1080, 940, roll), lerp(820, 1010, E.inCubic(roll)), .42, { rot: roll * 9 }); c.restore();
    if (f1 || f2) PR.muzzleFlash(c, ...toS(v, [1480, 300]), 1.2, { k: 1 }); } });
  if (f1 || f2) flash(ctx, .5, '255,236,190'); vignette(ctx, .4, '10,16,28'); }
function b13_05(ctx, t, T) { const dim = sm(T, 16.0, 17.6); hotel(ctx, T, { cx: 1550, cy: 640, k: 1.5 }, { fig: (c, v) => { c.save(); view(c, v);
  // ревью: белая вертикальная «палка» у перил (свет щели) убрана
  PR.topHatProp(c, 1250, 1010, .36, { rot: 1.4 }); c.restore(); } });
  vignette(ctx, .45, '10,16,28'); }
function queue(c, v, T, n = 14) { c.save(); view(c, v); for (let i = 0; i < n; i++) { const k = ((i / n + T * .02) % 1), y = lerp(1100, 560, k), s = lerp(1.0, .32, k), x = 960 + (i % 3 - 1) * 260 * s; crowdFig(c, x, y, s, { hat: ['top', 'none', 'bowler'][i % 3], prof: 0, haze: k * .3, hk: .95 + (i % 4) * .03, wk: .92 + (i % 3) * .1, rim: 'rgba(255,190,120,.45)' });   /* ревью: не сплошные чёрные — объёмные пальто, затылки с ушами */ } c.restore(); }
function b13_06(ctx, t, T) { const v = lerpV({ cx: 960, cy: 600, k: 1.12 }, { cx: 960, cy: 600, k: 1.35 }, sm(T, 18.17, 23.79));
  opera(ctx, T, v, { thugs: false, top: (c, vv) => { c.save(); view(c, vv); PR.coffin(c, 960, 520, .22); PR.topHatProp(c, 1010, 470, .25, { rot: .2 }); for (let i = 0; i < 6; i++) { c.fillStyle = ['#e8e0d0', '#c84050', '#f0d488'][i % 3]; c.beginPath(); c.arc(900 + i * 22, 478 + (i % 2) * 6, 9, 0, TAU); c.fill(); } c.restore(); queue(c, vv, T); } });
  ctx.fillStyle = 'rgba(10,8,16,.25)'; ctx.fillRect(0, 0, W, H); vignette(ctx); PR.dateTitle(ctx, T, { text: '20,000 MOURNERS', at: 19.0, x: 104, y: 930, h: 90 }); }   // ревью: плашка крупнее
const signs = (n, slide = 1) => c => { PR.deskSign(c, 1250, 790, .42, 'ERIE RAILWAY'); if (n > 0) PR.deskSign(c, lerp(1700, 1310, slide), 830, .42, 'WESTERN UNION'); if (n > 1) PR.deskSign(c, lerp(1800, 1530, slide), 870, .42, 'UNION PACIFIC'); };
function b13_07(ctx, t, T) { const s1 = sm(T, 25.15, 25.7), s2 = sm(T, 26.3, 26.9), sl = T < 26.3 ? s1 : s2;
  studyC(ctx, T, { cx: 960, cy: 600, k: 1.2 }, { g: { C: C.gouldO, eyes: 'lid' }, desk2: c => { PR.deskSign(c, 1250, 790, .42, 'ERIE RAILWAY'); if (T > 25.15) PR.deskSign(c, lerp(1700, 1310, s1), 830, .42, 'WESTERN UNION'); if (T > 26.3) PR.deskSign(c, lerp(1800, 1530, s2), 870, .42, 'UNION PACIFIC'); } });
  if (inW(T, 25.1, 27.0)) { const v = cv({ cx: 960, cy: 600, k: 1.2 }); overShoulder(ctx, T, C.clerk, CH.CLERK_SLEEVE, toS(v, [lerp(1800, T < 26.3 ? 1310 : 1530, sl), T < 26.3 ? 830 : 870]), { at: [2100, 1900], garter: true, lean: -.3 }); }
  vignette(ctx, .34, '20,20,28'); }
function b13_08(ctx, t, T) { const cough = inW(T, 28.6, 30.6), dim = sm(T, 30.8, 31.8), empty = sm(T, 31.8, 32.8), v = { cx: 960, cy: 600, k: 1.2 };
  if (empty < 1) studyC(ctx, T, v, { lampK: lerp(1, .55, dim), g: { C: C.gouldO, eyes: 'lid', look: [0, .5], tilt: cough ? .06 * Math.sin(T * 18) : 0, held: cough ? 1 : undefined, heldDraw: cough ? PR.hanky() : undefined, R: cough ? { k: 1, fig: [70, shY(S1.Cg) - 150] } : { k: 1, to: [lerp(1000, 690, dim), lerp(815, 700, dim)] } }, desk2: signs(2) });
  if (empty > 0) { ctx.save(); ctx.globalAlpha = empty; studyC(ctx, T, v, { lampK: .55, desk2: signs(2) }); ctx.restore(); }
  PR.calendarLeaf(ctx, 1640, 300, .55, { top: '', big: '1892', rot: .03 }); vignette(ctx, .4, '20,20,28'); }
function b13_09(ctx, t, T) { const on = T > 34.42, v = lerpV({ cx: 1210, cy: 680, k: 1.5 }, { cx: 1210, cy: 680, k: 1.6 }, sm(T, 33.9, 36));
  studyC(ctx, T, v, { lampK: .55, desk2: c => PR.partnerCounter(c, 1060, 600, 300, 150, 'GOULD', { state: on ? 'total' : 'off', value: on ? '$72,000,000' : ' ' }) }); flash(ctx, on ? Math.max(0, .25 - (T - 34.42)) : 0); vignette(ctx); }
function b13_10(ctx, t, T) { const v = lerpV({ cx: 1100, cy: 640, k: 1.35 }, { cx: 960, cy: 600, k: 1.15 }, sm(T, 36.04, 40.3));
  studyC(ctx, T, v, { lampK: .55, desk2: c => { signs(2)(c); PR.partnerCounter(c, 1060, 600, 300, 150, 'GOULD', { state: 'total', value: '$72,000,000' }); } }); vignette(ctx);
  PR.attribution(ctx, T, '≈ $2.5 BILLION today · one estimate', { corner: 'br', at: 37.0, px: 32 }); }
function b13_11(ctx, t, T) { if (T < 41.7) S1.p1(ctx, T - 40.34 + 1.5, 3, { noDate: true }); else S1.p4b(ctx, T - 41.7, 15 + (T - 41.7)); }
// финальный хук из-за двери — обратная точка P11, В ЦВЕТЕ с плашкой reenactment (рифма с планами 5–6 сцены 1)
const BRK = { at: [1290, 930], fs: .62 };
function reverseRoom(ctx, T, v, o) { const a = A(); if (!a) return; v = cv(v); plate(ctx, a.studyR, v);
  ctx.save(); view(ctx, v); ctx.beginPath(); ctx.rect(792, 228, 206, 286); ctx.clip(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(255,214,140,.45)'; ctx.fillRect(792, 228, 206, 286); ctx.globalCompositeOperation = 'source-over';
  ctx.filter = 'blur(8px)'; ctx.fillStyle = 'rgba(40,22,14,.8)';
  for (let i = 0; i < 4; i++) { const x = 800 + ((T * (40 + i * 23) + i * 70) % 220), y = 470; ctx.beginPath(); ctx.ellipse(x, y - 60, 20, 24, 0, 0, TAU); ctx.fill(); ctx.fillRect(x - 28, y - 36, 56, 120); }
  const fx = 900, up = o.fiskArm || 0; ctx.beginPath(); ctx.ellipse(fx, 330, 34, 38, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(fx, 440, 70, 80, 0, 0, TAU); ctx.fill(); ctx.lineWidth = 26; ctx.strokeStyle = 'rgba(40,22,14,.8)'; ctx.beginPath(); ctx.moveTo(fx + 50, 400); ctx.lineTo(fx + 70 + 10 * up, lerp(470, 250, up)); ctx.stroke();
  ctx.restore();
  // брокер (стоит у стола справа, в профиль к Гулду)
  const b = o.br; let rb = null;
  if (b) rb = stand(ctx, v, T, S1.Cb, { C: S1.Cb, at: b.at || BRK.at, fs: BRK.fs, view: 'side', facing: -1, shadow: true, seed: 5, mouth: b.mouth || 'flat', brows: b.brows, look: b.look || [-.9, .3], lean: b.lean ?? -.2, L: b.L || { k: .6, to: [1220, 820] }, R: { k: .4, to: [1340, 860] },
    walk: b.walk, held: b.held, heldDraw: b.heldDraw }, CH.BROKER_SLEEVE);
  // Гулд за столом на переднем плане слева (3/4 к нам, спиной к двери)
  const g = o.g; const r = person(ctx, v, T, T, { C: S1.Cg, at: [540, 1040], fs: .9, pin: 'seat', view: 'threeQuarter', facing: 1, sp: '', shadow: false, seed: 6, shade: gildedShade([1, -.3], { k: .12 }), blinkOff: true, keys: [[0, 'neutral']],
    mouth: g.mouth || 'flat', eyes: g.eyes || 'lid', look: g.look || [.4, .7], turn: g.turn || 0, L: { k: 1, to: [470, 1010] }, R: { k: 1, to: g.R || [700, 1000] }, only: 'base' });
  plate(ctx, a.studyRDesk, v);
  ctx.save(); view(ctx, v); if (o.desk) o.desk(ctx); ctx.restore();
  fatArms('#2a2224', { w: 28, held: g.write ? 1 : undefined, heldDraw: g.write ? CH.quill(1) : undefined })(ctx, r);
  const Lp = toS(v, [1700, 860]); glowSpot(ctx, Lp[0], Lp[1], 260 * v.k, PAL.gasRGB, .35);
  return v; }
const RV = { cx: 960, cy: 600, k: 1.12 };
// хук из-за двери: кадр плана 5 сцены 1 (кабинет, Гулд у лампы, брокер), дверь со стеклом слева на заднем плане — за стеклом тени зала и толстый Фиск
const GLASS = [62, 150, 215, 300];
function hookGlass(ctx, v, T, arm) { ctx.save(); view(ctx, v); ctx.beginPath(); ctx.rect(...GLASS); ctx.clip(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(255,214,140,.35)'; ctx.fillRect(...GLASS); ctx.globalCompositeOperation = 'source-over';
  ctx.filter = 'blur(7px)'; ctx.fillStyle = 'rgba(40,22,14,.75)';
  for (let i = 0; i < 3; i++) { const x = 70 + ((T * (40 + i * 23) + i * 70) % 200), y = 420; ctx.beginPath(); ctx.ellipse(x, y - 70, 18, 22, 0, 0, TAU); ctx.fill(); ctx.fillRect(x - 24, y - 48, 48, 120); }
  const fx = 170; ctx.beginPath(); ctx.ellipse(fx, 300, 30, 34, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(fx, 400, 64, 74, 0, 0, TAU); ctx.fill();
  ctx.lineWidth = 24; ctx.strokeStyle = 'rgba(40,22,14,.75)'; ctx.beginPath(); ctx.moveTo(fx + 44, 370); ctx.lineTo(fx + 60, lerp(440, 220, arm)); ctx.stroke(); ctx.restore(); }
const HV = { cx: 800, cy: 600, k: 1.2 };
function hook(ctx, T, v, o) { S1.study(ctx, 0, { v, T, door: 1, note: o.note, br: o.br, g: o.g }); hookGlass(ctx, v, T, o.arm || 0); }
const gWrite = T => ({ write: true, eyes: 'lid', look: [.2, .75], L: { k: 1, to: [800, 830] }, R: { k: 1, to: [900 + ((T * 40) % 90) + Math.sin(T * 14) * 4, 812 - Math.abs(Math.sin(T * 9)) * 4] } });
const brLean = { lean: -.3, look: [-.9, .4], L: { k: 1, to: [1180, 780] }, R: { k: .4, to: [1250, 820] } };
function b13_12(ctx, t, T) { const u = E.inOutCubic(clamp((T - 43.13) / 1.5)), v = lerpV({ cx: 140, cy: 300, k: 1.6 }, HV, u);
  hook(ctx, T, cv(v), { g: gWrite(T), br: brLean, note: { x: 930, y: 790 } });
  if (u < .5) { ctx.save(); ctx.globalAlpha = 1 - u * 2; ctx.filter = 'blur(12px)'; ctx.fillStyle = 'rgba(240,220,180,.85)'; ctx.fillRect(0, 0, W, H); ctx.restore(); } vignette(ctx); }
function b13_13(ctx, t, T) { hook(ctx, T, HV, { arm: sm(T, 45.25, 45.55) * (1 - sm(T, 46.8, 47.1)), g: gWrite(T), br: brLean, note: { x: 930, y: 790 } }); vignette(ctx); }
function b13_14(ctx, t, T) { const push = sm(T, 47.15, 47.5), ask = inW(T, 47.37, 48.27), noteX = lerp(960, 1130, push);
  hook(ctx, T, { cx: 1000, cy: 560, k: 1.4 }, { g: { quillDown: true, eyes: 'lid', look: [.7, .35], L: { k: 1, to: [800, 830] }, R: { k: 1, to: [lerp(1000, noteX - 60, push), 805] } },
    br: { lean: -.3, look: [-.9, .45], mouth: ask ? talk(T, 7) : 'flat', brows: ask ? [18, .3] : undefined, L: { k: 1, to: [lerp(1215, noteX + 40, push), lerp(800, 792, push)] }, R: { k: .5, to: [1270, 840] } }, note: { x: noteX, y: lerp(800, 790, push) } }); vignette(ctx); }
function b13_15(ctx, t, T) { const q = inW(T, 48.77, 49.63), lift = sm(T, 48.6, 49.0), look = sm(T, 49.65, 49.85);
  hook(ctx, T, { cx: 1000, cy: 560, k: 1.4 }, { g: { quillDown: true, eyes: look > .5 ? 'rest' : 'lid', mouth: q ? (talk(T * 1.2, 3) === 'flat' ? 'flat' : 'O') : 'flat', look: [lerp(.8, -.95, look), lerp(.1, 0, look)], turn: -.4 * look, L: { k: 1, to: [800, 830] }, R: { k: 1, to: [1000, 815] } },
    br: { lean: -.3 + .1 * lift, look: [-1, .1], L: { k: 1, to: [lerp(1170, 1240, lift), lerp(792, 700, lift)] }, R: { k: .5, to: [1270, 840] } }, note: 'broker' }); vignette(ctx); }
function b13_16(ctx, t, T) { const L = sm(T, 50.4, 51.2), R = sm(T, 53.3, 54.1), v = { cx: 960, cy: 600, k: 1.25 };
  split2(ctx, T, c => { opera(c, T, { cx: 960, cy: 600, k: 1.3 }, { thugs: false, top: (cc, vv) => { cc.save(); view(cc, vv); PR.coffin(cc, 960, 520, .22); cc.restore(); queue(cc, vv, T); } }); c.fillStyle = `rgba(0,0,0,${.45 * (1 - L)})`; c.fillRect(0, 0, W, H); },
    c => { studyC(c, T, { cx: 1150, cy: 600, k: 1.25 }, { lampK: .55, desk2: deskCounter('total', '$72,000,000') }); c.fillStyle = `rgba(0,0,0,${.45 * (1 - R)})`; c.fillRect(0, 0, W, H); });
  vignette(ctx); }
function b13_17(ctx, t, T) { const v = lv({ cx: 900, cy: 600, k: 1.2 }, { cx: 900, cy: 620, k: 1.4 }, sm(T, 58.35, 62.2)), hand = sm(T, 58.5, 59.0) * (1 - sm(T, 61.4, 61.9)), wink = inW(T, 59.3, 59.8) || inW(T, 60.6, 61.0);   // ревью: событие сразу — рука к кокарде, двойное подмигивание
  erie(ctx, T, v, { front: (c, vv) => stand(c, vv, T, C.fiskC, { C: C.fiskC, at: [900, 1040], fs: .56, facing: 1, shadow: true, mouth: 'smile', eyes: wink ? 'shut' : 'rest', brows: [16, 0], look: [0, 0], R: { k: 1, to: [lerp(1000, 1060, hand), lerp(860, 760, hand)] }, L: { k: .4, to: [820, 860] } }, SLEEVE.fisk) });
  vignette(ctx); }
function b13_18(ctx, t, T) { S1.p13(ctx, t, Math.min(75.3, 73.95 + t * .28)); chapT(ctx, T, { name: "WHO'S YOUR PARTNER?", at: 65.1, cy: 960, band: 170 }); }   // ревью: узкая полоса только под строкой, ниже лица
function coinTable(ctx, T, o) { desk(ctx, 420); ctx.save(); ctx.translate(-560, -10); ctx.scale(1.3, 1.3); lamp(ctx); ctx.restore(); glowSpot(ctx, 260, 700, 600, PAL.gasRGB, .35); if (o.sh) PR.cowboyShadows(ctx, 980, 760, lerp(.6, 1.2, o.sh), { a: .6 * o.sh });
  PR.coin(ctx, 980, o.y ?? 700, 1.3, { rot: o.rot, flat: o.flat, silver: o.silver }); vignette(ctx); }
function b13_19(ctx, t, T) { const k = T - 67.61, ph = 2.2 * k - .18 * k * k; coinTable(ctx, T, { rot: ph % 1, y: 700 + Math.sin(ph * 2) * 6 }); }
function b13_20(ctx, t, T) { const fall = sm(T, 70.64, 71.0), z = lerp(1, 1.08, sm(T, 71, 74.8)); ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  if (fall < 1) coinTable(ctx, T, { rot: .25 * (1 - fall), y: 700 + fall * 40 }); else coinTable(ctx, T, { flat: true, silver: true, y: 740, sh: sm(T, 72.0, 73.3) }); ctx.restore(); }
const GOLDM = fromCues([[74.9, 75.0492], [75.0989, 75.2482], [75.2979, 75.3476], [75.5466, 75.5963], [75.6958, 75.7455], [75.9445, 76.2429], [76.4418, 76.5911], [76.6408, 76.6905], [76.7403, 76.79]]);   // американская: G --.  O . .  L ▬  D -..
function b13_21(ctx, t, T) { const Tf = Math.min(T, GOLDM.end + .35); keyShot(ctx, Tf, pressAt(GOLDM.P, Tf), 0, { lift: sm(Tf, GOLDM.end, GOLDM.end + .3) }); }

// ---------- планы → время (локальное время бита) ----------
const B10 = [[0, 4.26, b10_01, '10.01'], [4.26, 10.14, b10_02, '10.02'], [10.14, 11.71, b10_03, '10.03'], [11.71, 15.14, b10_04, '10.04'], [15.14, 17.90, b10_05, '10.05'], [17.90, 19.56, b10_06, '10.06'],
  [19.56, 21.96, b10_07, '10.07'], [21.96, 24.14, b10_09, '10.09'], [24.14, 27.97, b10_08, '10.08'], [27.97, 32.11, b10_10, '10.10'], [32.11, 34.59, b10_11, '10.11'], [34.59, 38.55, b10_12, '10.12'],
  [38.55, 42.03, b10_13, '10.13'], [42.03, 45.66, b10_14, '10.14'], [45.66, 48.68, b10_15, '10.15'], [48.68, 49.60, b10_16, '10.16'], [49.60, 51.0, b10_17, '10.17'], [51.0, 54.65, b10_18, '10.18'],
  [54.65, 56.19, b10_19, '10.19'], [56.19, 61.62, b10_20, '10.20'], [61.62, 65.56, b10_21, '10.21'], [65.56, 66.73, b10_22, '10.22'], [66.73, 69.0, b10_23, '10.23'], [69.0, 70.45, b10_24, '10.24'],
  [70.45, 73.40, b10_25, '10.25'], [73.40, 79.82, b10_26, '10.26'], [79.82, 81.74, b10_27, '10.27'], [81.74, 85.11, b10_28, '10.28'], [85.11, 88.86, b10_29, '10.29'], [88.86, 90.73, b10_30, '10.30'],
  [90.73, 94.08, b10_31, '10.31'], [94.08, 97.30, b10_32, '10.32'], [97.30, 100.52, b10_33, '10.33'], [100.52, 106.01, b10_34, '10.34'], [106.01, 108.95, b10_35, '10.35'], [108.95, 113.15, b10_36, '10.36'], [113.15, 116.374, b10_37, '10.37']];
const B11 = [[0, 6.45, b11_01, '11.01'], [6.45, 9.75, b11_02, '11.02'], [9.75, 14.19, b11_03, '11.03'], [14.19, 16.69, b11_04, '11.04'], [16.69, 19.27, b11_05, '11.05'], [19.27, 22.43, b11_06, '11.06'],
  [22.43, 28.31, b11_07, '11.07'], [28.31, 32.55, b11_08, '11.08'], [32.55, 34.70, b11_09, '11.09'], [34.70, 39.85, b11_10, '11.10'], [39.85, 41.982, b11_11, '11.11']];
const B12 = [[0, 5.95, b12_01, '12.01'], [5.95, 9.42, b12_02, '12.02'], [9.42, 12.12, b12_03, '12.03'], [12.12, 17.23, b12_04, '12.04'], [17.23, 19.19, b12_05, '12.05'], [19.19, 22.43, b12_06, '12.06'],
  [22.43, 27.06, b12_07, '12.07'], [27.06, 29.94, b12_08, '12.08'], [29.94, 36.27, b12_09, '12.09'], [36.27, 39.78, b12_10, '12.10'], [39.78, 42.43, b12_11, '12.11'], [42.43, 47.90, b12_12, '12.12'],
  [47.90, 49.95, b12_13, '12.13'], [49.95, 54.43, b12_14, '12.14'], [54.43, 58.52, b12_15, '12.15'], [58.52, 64.79, b12_16, '12.16'], [64.79, 67.62, b12_17, '12.17'], [67.62, 71.82, b12_18, '12.18'],
  [71.82, 73.13, b12_19, '12.19'], [73.13, 74.82, b12_20, '12.20'], [74.82, 79.05, b12_21, '12.21']];
const B13 = [[0, 6.21, b13_01, '13.01'], [6.21, 11.04, b13_02, '13.02'], [11.04, 12.36, b13_03, '13.03'], [12.36, 14.60, b13_04, '13.04'], [14.60, 18.17, b13_05, '13.05'], [18.17, 23.79, b13_06, '13.06'],
  [23.79, 28.41, b13_07, '13.07'], [28.41, 33.90, b13_08, '13.08'], [33.90, 36.04, b13_09, '13.09'], [36.04, 40.34, b13_10, '13.10'], [40.34, 43.13, b13_11, '13.11'], [43.13, 45.03, b13_12, '13.12'],
  [45.03, 47.12, b13_13, '13.13'], [47.12, 48.52, b13_14, '13.14'], [48.52, 50.03, b13_15, '13.15'], [50.03, 58.35, b13_16, '13.16'], [58.35, 62.23, b13_17, '13.17'], [62.23, 67.61, b13_18, '13.18'],
  [67.61, 70.64, b13_19, '13.19'], [70.64, 74.80, b13_20, '13.20'], [74.80, 76.904, b13_21, '13.21']];
export const SHOTS = [B10, B11, B12, B13].flatMap((L, b) => L.map(([s, e, fn, id]) => [OFF[b] + s, OFF[b] + e, fn, id, OFF[b]]));
export default {
  fps: 30, size: [W, H], options: {},
  setup() {
    return { duration: DUR, cues: SHOTS.map(s => s[0]).slice(1), scenes: SHOTS.map(([from, to, fn, id, off]) => ({ id: 's' + id, from, to, look: { bloom: 0, dof: false, fogDensity: 0, vignette: 0, bg: 0x000000 },
      over: (t, f) => { const c = f.ctx; c.save(); BEAT = 10 + SHOTS.findIndex(q => q[4] === off) * 0 + [0, 116.374, 158.356, 237.406].indexOf(off); fn(c, t - from, t - off); c.restore(); c.save(); overlays(c, t); c.restore(); } })) };
  },
};
