// L007 style-test/film.js — проба облика «Gilded 1869» (Гулд, Фиск, золото, «Чёрная пятница» 1869). 1920x1080, 30 fps, без звука, 28.5 с.
// Планы:  S1 0–9 с       Gold Room, пятница: окна и пыль в лучах, табло 145→150→155, часы 10:00→11:00→11:40, толпа, Фиск у перил кричит
//         S2 9–15.5 с    кабинет за закрытой дверью: Гулд у лампы пишет записку, смотрит на дверь (тени ног), складывает лист; камера неподвижна
//         S3 15.5–22.5 с слой «мы представляем»: газетная гравюра 1860-х (штриховка), подпись reenactment — ужин на пароходе
//         S4 22.5–28.5 с кабинет Гранта, холодное утро: Грант со спины у окна диктует, жена за столом пишет
// Кадры-стиллы: still_goldroom — 4.0 с, still_study — 11.8 с, still_engraving — 22.3 с (make.mjs).
// Параметры (--set): solo=k|w — только герои на чёрном/белом (проверка непрозрачности), vig=0 — без виньетки.
// Свет живой, но медленный: пыль в лучах дрейфует, газ «дышит» 0.3 Гц только у источника; яркость кадра не модулируется.
import { E, clamp, lerp, talkMouth } from 'engine';
import { priceBoard, wallClock, engraving } from 'engine/templates/gilded.js';
import { W, H, toS, plate, img, ok, polyMask, masked, glowSpot, armShadow } from '../film/staging/common.js';
import { person } from '../film/chars_L2.js';
import { gould, fisk, grant, julia, gildedShade, crowdFig, cigar, quill, fatArms, fatLegs, INK } from '../film/chars_L7.js';
import goldSrc from './plates/bg_goldroom.png';
import studySrc from './plates/bg_study.png';
import salonSrc from './plates/bg_salon.png';
import grantSrc from './plates/bg_grant.png';

// ---------- палитра облика (README.md) ----------
export const PAL = { ink: INK, gas: '#ffc878', gasRGB: '255,200,120', sunRGB: '255,226,170', coldRGB: '200,220,240', brass: '#c8a050', brassHi: '#f0d488', mahogany: '#6a2a1c',
  slate: '#1e2a24', chalk: '#f4e6c0', paper: '#efe2c2', sepia: '#3a2614', oxblood: '#7a2a24', bottle: '#3e4a2c', skin: '#f2e6d8' };
const TAU = Math.PI * 2;
const sm = (t, a, b) => E.inOutSine(clamp((t - a) / (b - a)));
const lerpV = (a, b, u) => ({ cx: lerp(a.cx, b.cx, u), cy: lerp(a.cy, b.cy, u), k: Math.exp(lerp(Math.log(a.k), Math.log(b.k), u)) });
const view = (ctx, v) => { ctx.translate(W / 2 - v.cx * v.k, H / 2 - v.cy * v.k); ctx.scale(v.k, v.k); };
const TALK = ['open', 'O', 'open', 'flat', 'open', 'O'];
const talk = (t, seed = 0) => talkMouth(t, TALK, seed).mouth.replace(/^teeth.*/, 'open').replace(/^smile.*/, 'open');
function vignette(ctx, k = .34, rgb = '30,14,6') { const g = ctx.createRadialGradient(W / 2, H / 2, H * .42, W / 2, H / 2, H * 1.05); g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(1, `rgba(${rgb},${k})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
const solidBg = (ctx, solo) => { ctx.fillStyle = solo === 'w' ? '#fff' : '#000'; ctx.fillRect(0, 0, W, H); };
// ---------- плейты и маски (пиксели плейта 1920x1080) ----------
const IM = { gold: img(goldSrc), study: img(studySrc), salon: img(salonSrc), grant: img(grantSrc) };
const STUDY_DESK = [[150, 752], [1912, 752], [1920, 760], [1920, 1080], [140, 1080], [140, 790]];
const SALON_TABLE = [[0, 794], [1920, 794], [1920, 1080], [0, 1080]];
const GRANT_DESK = [[60, 672], [890, 672], [890, 1040], [60, 1040]];
const RAIL = [[700, 800], [1000, 700], [1220, 800], [1000, 900]];   // фонтан с перилами (пол), толпа туда не ставится
let A = null;
function assets() { if (A) return A; if (!Object.values(IM).every(ok)) return null;
  return (A = { ...IM, studyDesk: masked(IM.study, polyMask([STUDY_DESK])), salonTable: masked(IM.salon, polyMask([SALON_TABLE])), grantDesk: masked(IM.grant, polyMask([GRANT_DESK])),
    rail: masked(IM.gold, polyMask([[[700, 690], [1230, 690], [1230, 900], [700, 900]]])) }); }

// ===================== S1: Gold Room =====================
const BOARD = { x: 684, y: 312, w: 558, h: 228 }, CLOCK = { x: 1426, y: 410, r: 62 };
const PRICE = [[0, 145], [1.5, 150], [6.0, 155]];
const priceAt = t => { let v = PRICE[0][1], at = null, was = v; for (const [a, p] of PRICE) if (t >= a) { was = v; v = p; at = a; } return { v, at, was }; };
// часы по режиссуре: 145 — 10:00, 150 — 11:00 (в 1.5 с), 155 — 11:40 (в 6.0 с); стрелки идут монотонно
const clockAt = t => t < 1.5 ? 10 + E.inOutSine(clamp(t / 1.5)) : 11 + (40 / 60) * E.inOutSine(clamp((t - 1.5) / 4.5));
const DUST = Array.from({ length: 70 }, (_, i) => { const r = n => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1; return { x: 220 + r(1) * 560, y: 300 + r(2) * 520, ph: r(3) * TAU, sp: .3 + r(4) * .5, s: 1.5 + r(5) * 2.5 }; });
function dust(ctx, t) { ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (const d of DUST) { const x = d.x + Math.sin(t * .25 * d.sp + d.ph) * 22 + t * 6 * d.sp, y = d.y + Math.cos(t * .2 * d.sp + d.ph) * 14 - t * 3 * d.sp;
    const inBeam = clamp(1 - Math.abs((x - 240) - (y - 300) * .62 - 220) / 260); if (inBeam <= 0) continue;
    ctx.fillStyle = `rgba(255,236,190,${.55 * inBeam})`; ctx.beginPath(); ctx.arc(x, y, d.s, 0, TAU); ctx.fill(); }
  ctx.restore(); }
// толпа: три плана глубины (дымка — цветом, фигуры непрозрачны), разные рост/полнота/шляпы; часть в профиль и лицом к нам (простые лица).
// Масштаб по глубине пола: s ≈ (y − 560) / 540 · .95. В фонтан с перилами никого не ставим; проход перед Фиском свободен.
const rnd = (i, n) => ((Math.sin(i * 91.7 + n * 47.3) * 43758.5453) % 1 + 1) % 1;
const HATS3 = ['top', 'bowler', 'top', 'none', 'bowler', 'top'];
const inRail = (x, y) => ((x - 960) / 280) ** 2 + ((y - 800) / 120) ** 2 < 1;
const CROWD = [];
[[24, 780, 830, .32, .6, 120, 1820], [14, 880, 960, .3, .3, 100, 1840], [5, 1250, 1290, 1.04, 0, 40, 1900]].forEach(([n, y0, y1, _s, haze, x0, x1], plane) => {
  for (let k = 0; k < n; k++) { const i = plane * 40 + k, x = lerp(x0, x1, (k + .5 + (rnd(i, 1) - .5) * .7) / n), y = lerp(y0, y1, rnd(i, 2));
    if (inRail(x, y)) continue;
    if (plane === 1 && x > 1180 && x < 1480) continue;
    if (plane === 0 && x > 1080 && x < 1420) continue;            // за рукой Фиска            // за Фиском и перед ним
    if (plane === 2 && x > 720 && x < 1560) continue;             // ближний ряд — по краям кадра, обрез по груди
    const pr = rnd(i, 5), s = (y - 560) / 540 * .95 * (.94 + rnd(i, 3) * .12);
    CROWD.push({ i, x, y, s, haze: haze + (rnd(i, 9) - .5) * .1, hat: HATS3[Math.floor(rnd(i, 4) * 6)], prof: plane === 0 ? 0 : pr < .2 ? 1 : pr < .4 ? -1 : pr < .6 ? 2 : 0,
      side: x < 960 ? 1 : -1, hk: .9 + rnd(i, 6) * .2, wk: .85 + rnd(i, 7) * .45, beard: rnd(i, 8) > .5, armSide: rnd(i, 10) > .5 ? 1 : -1, open: rnd(i, 14) > .5,
      waves: [1.5, 3.2, 4.6, 6.0].map(w => w + rnd(i, 11 + w) * .8), lazy: rnd(i, 12) < .3 }); } });
CROWD.sort((a, b) => a.y - b.y);
// Фиск стоит на ступеньке у перил фонтана (опора видна), ближе к камере, справа от табло: голова ниже рамы табло
const Cf = fisk(), FISK = { at: [1350, 1000], fs: .46 };
function goldRoom(ctx, t, solo) {
  const a = assets(); if (!a) return;
  const v = lerpV({ cx: 960, cy: 560, k: 1.12 }, { cx: 1060, cy: 640, k: 1.32 }, sm(t, 0, 8.8));
  const P = priceAt(t);
  if (solo) solidBg(ctx, solo); else plate(ctx, a.gold, v);
  ctx.save(); view(ctx, v);
  if (!solo) {
    priceBoard(ctx, BOARD.x, BOARD.y, BOARD.w, BOARD.h, t, { value: P.v, was: P.was, changedAt: P.at, flip: .4, label: 'GOLD', sub: 'premium on the greenback', glow: P.at != null ? Math.max(0, 1 - (t - P.at) / 1.2) : 0 });
    wallClock(ctx, CLOCK.x, CLOCK.y, CLOCK.r, clockAt(t));
    dust(ctx, t);
    for (const [x, y] of [[300, 120], [960, 150], [1660, 120]]) glowSpot(ctx, x, y, 220, PAL.gasRGB, .1 + .02 * Math.sin(TAU * .3 * t + x));
  }
  ctx.restore();
  const wave = (d, L) => (d > 0 && d < L ? Math.sin(Math.PI * d / L) : 0);
  const drawCrowd = (pred) => { ctx.save(); view(ctx, v); for (const c of CROWD) if (pred(c)) {
      const arm = Math.max(...c.waves.map(w => wave(t - w, c.lazy ? 2.6 : 1.4))) * (c.lazy ? .75 : 1), sway = Math.sin(t * (1.1 + rnd(c.i, 13) * .6) + c.i) * .025;
      crowdFig(ctx, c.x + Math.sin(t * .8 + c.i * 2) * 5, c.y, c.s, { ...c, arm, lean: sway, rim: 'rgba(255,214,150,.5)' }); }
    ctx.restore(); };
  drawCrowd(c => c.y < 900);
  if (!solo) { ctx.save(); view(ctx, v);   // ступенька у перил, на которой стоит Фиск
    ctx.beginPath(); ctx.roundRect(FISK.at[0] - 120, FISK.at[1] - 10, 240, 40, 8); ctx.fillStyle = '#7a3a24'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = '#9a5634'; ctx.fillRect(FISK.at[0] - 114, FISK.at[1] - 6, 228, 8); ctx.restore(); }
  // Фиск: с 0 с говорит толпе и машет листком; 2.9 с — крик, левая рука указывает на табло; 7.3 с — кулак вверх
  const up = sm(t, 2.7, 3.2), fist = sm(t, 7.2, 7.6), shouting = t > 2.7, wag = Math.sin(t * 5) * (1 - up);
  const rf = person(ctx, v, t, t, { C: Cf, at: FISK.at, fs: FISK.fs, pin: 'feet', view: 'threeQuarter', facing: -1, sp: '', shadow: !solo, light: [-1, -.6], seed: 4,
    shade: gildedShade([-1, -.6]), keys: [[0, 'neutral']], mouth: shouting ? (Math.sin(t * 6) > -.3 ? 'shoutB' : 'shout') : talk(t, 2), eyes: shouting ? 'wide' : 'rest', brows: shouting ? [30, -.05] : [8, 0], blinkOff: true,
    look: [-.6, -.3 * up], L: { k: .6 + .4 * up, to: [lerp(1250, 1170, up) + 20 * fist, lerp(860, 640, up) - 60 * fist] }, R: { k: 1, to: [1420, lerp(800, 760, up) + 40 * wag] },
    lean: -.08 * up - .03 + .015 * Math.sin(t * 7) * up, only: 'base' });
  fatArms('#6a4a70', { w: 30 })(ctx, rf);   // рукав по суставам рига; родные руки не рисуются
  fatLegs(ctx, toS(v, FISK.at), FISK.fs * 1.04 * v.k, { col: '#3a2a3e', shoe: '#1a1012', facing: -1, w: 46 });
  drawCrowd(c => c.y >= 900);
}

// ===================== S2: кабинет за дверью =====================
const Cg = gould(), GSEAT = [905, 862], GFS = 1.0;
function study(ctx, t, solo) {
  const a = assets(); if (!a) return;
  const v = { cx: 800, cy: 600, k: 1.2 };   // камера неподвижна; дверь слева целиком, вместе с полосой света под ней
  const fl = 1 + .03 * Math.sin(TAU * .3 * t);
  if (solo) solidBg(ctx, solo);
  else { plate(ctx, a.study, v);
    ctx.save(); view(ctx, v);
    // правая половина стола в тени (свет только от лампы слева)
    ctx.globalCompositeOperation = 'multiply'; const sh = ctx.createLinearGradient(700, 0, 1600, 0); sh.addColorStop(0, 'rgba(255,255,255,1)'); sh.addColorStop(1, 'rgba(120,84,60,1)'); ctx.fillStyle = sh; ctx.beginPath(); ctx.moveTo(700, 752); ctx.lineTo(1920, 752); ctx.lineTo(1920, 1080); ctx.lineTo(700, 1080); ctx.closePath(); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
    // полоса света под дверью и веер на полу; 3.0–4.6 с её перекрывают тени двух пар ног (за дверью зал)
    const gap = [[18, 912], [196, 910], [196, 926], [18, 932]];
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(255,214,140,${.95})`; ctx.beginPath(); gap.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill();
    const sp = ctx.createLinearGradient(0, 926, 0, 1060); sp.addColorStop(0, 'rgba(255,200,120,.5)'); sp.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = sp; ctx.beginPath(); ctx.moveTo(18, 930); ctx.lineTo(196, 926); ctx.lineTo(250, 1060); ctx.lineTo(0, 1060); ctx.closePath(); ctx.fill(); ctx.restore();
    for (const [t0, dx] of [[3.0, 0], [3.5, 30]]) { const u = (t - t0) / 1.4; if (u < 0 || u > 1) continue; const x0 = lerp(-30, 200, u) + dx;
      ctx.save(); ctx.beginPath(); ctx.rect(18, 900, 178, 160); ctx.clip(); ctx.fillStyle = 'rgba(18,8,4,.92)';
      for (const fx of [0, 40]) { ctx.beginPath(); ctx.roundRect(x0 + fx, 909, 30, 24, 4); ctx.fill(); }
      const g = ctx.createLinearGradient(0, 930, 0, 1060); g.addColorStop(0, 'rgba(18,8,4,.6)'); g.addColorStop(1, 'rgba(18,8,4,0)'); ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(x0, 930); ctx.lineTo(x0 + 70, 930); ctx.lineTo(x0 + 100, 1060); ctx.lineTo(x0 + 10, 1060); ctx.closePath(); ctx.fill(); ctx.restore(); }
    // спинка кресла за Гулдом
    ctx.beginPath(); ctx.roundRect(GSEAT[0] - 150, 520, 300, 360, 50); ctx.fillStyle = PAL.oxblood; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.roundRect(GSEAT[0] - 128, 542, 256, 330, 36); ctx.fillStyle = '#5a1e1a'; ctx.fill();
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { ctx.beginPath(); ctx.arc(GSEAT[0] - 70 + i * 70, 600 + j * 60, 5, 0, TAU); ctx.fillStyle = '#c8a050'; ctx.fill(); }
    ctx.restore(); }
  // 0–2.4 пишет строку; 2.4 пауза; 2.8 голова к двери (тени ног 3.0–4.9); 5.0 сгибает лист пополам; 5.7 двигает вперёд
  const write = t < 2.4, look = sm(t, 2.8, 3.2) * (1 - sm(t, 4.7, 5.0)), fold = sm(t, 5.0, 5.5), push = sm(t, 5.7, 6.3);
  const pen = write ? clamp(t / 2.4) : 1, wx = write ? Math.sin(t * 14) * 4 + pen * 110 : 110, wy = write ? Math.abs(Math.sin(t * 9)) * 4 : 0;
  const paper = [lerp(900, 950, push), lerp(826, 794, push)];
  const o = { C: Cg, at: GSEAT, fs: GFS, pin: 'seat', view: 'threeQuarter', facing: 1, sp: '', shadow: false, seed: 6, shade: gildedShade([-1, -.25], { k: .12 }),
    keys: [[0, 'neutral']], mouth: 'flat', eyes: write ? 'lid' : undefined, look: look > .5 ? [-.9, 0] : [.2, .75],
    L: { k: 1, to: [lerp(760, 820 + 60 * fold, fold), lerp(836, 816, push)] }, R: { k: 1, to: write || fold < .01 ? [900 + wx * .8, 816 - wy] : [lerp(990, 1030, push), lerp(812, 792, push)] },
    tilt: .03 * look, lean: .05 - .03 * look, turn: -.5 * look };
  if (!solo) { const L0 = toS(v, [640, 682]); glowSpot(ctx, L0[0], L0[1], 460 * v.k, PAL.gasRGB, .3 * fl); }   // дымка лампы — под героем
  const r = person(ctx, v, t, t, { ...o, only: 'base' });
  if (!solo) {
    plate(ctx, a.studyDesk, v);
    ctx.save(); view(ctx, v);
    // записка: строки появляются под пером; сгиб — верхняя половина переворачивается вниз по линии сгиба
    ctx.save(); ctx.translate(paper[0], paper[1]); ctx.rotate(-.05);
    const pw = 200, ph = 110, flip = Math.cos(Math.PI * fold);   // 1 → −1
    ctx.fillStyle = 'rgba(30,12,6,.35)'; ctx.fillRect(-pw / 2 + 6, 0 + 8, pw, ph / 2);
    if (flip > 0 || fold < 1) { ctx.fillStyle = 'rgba(30,12,6,.3)'; ctx.fillRect(-pw / 2 + 6, -ph / 2 * Math.max(0, flip) + 8, pw, ph / 2 * Math.max(0, flip)); }
    const half = (y0, h, col, lines) => { ctx.beginPath(); ctx.rect(-pw / 2, y0, pw, h); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); if (lines) lines(); };
    const text = (k0) => { ctx.strokeStyle = 'rgba(58,38,20,.6)'; ctx.lineWidth = 3; for (let i = 0; i < 3; i++) { const u = clamp(pen * 3 - i); if (u <= 0) break; ctx.beginPath(); ctx.moveTo(-80, k0 + i * 16); ctx.lineTo(-80 + u * (150 - i * 30), k0 + i * 16); ctx.stroke(); } };
    half(0, ph / 2, PAL.paper, () => text(14));
    if (flip > 0) half(-ph / 2 * flip, ph / 2 * flip, PAL.paper, () => { if (flip > .5) { ctx.save(); ctx.translate(0, -ph / 2 * flip); ctx.scale(1, flip); ctx.translate(0, ph / 2); text(-ph / 2 + 14); ctx.restore(); } });
    else half(0, ph / 2 * -flip, '#ddd0b0');
    ctx.restore();
    // масляная лампа (единственный источник): латунь с бликами, стекло, огонь; тёплое пятно на столе
    ctx.save(); ctx.globalCompositeOperation = 'screen'; const pool = ctx.createRadialGradient(640, 815, 10, 640, 815, 380); pool.addColorStop(0, 'rgba(255,190,110,.6)'); pool.addColorStop(1, 'rgba(255,190,110,0)');
    ctx.fillStyle = pool; ctx.beginPath(); ctx.rect(200, 752, 900, 160); ctx.clip(); ctx.beginPath(); ctx.ellipse(640, 815, 380, 80, 0, 0, TAU); ctx.fill(); ctx.restore();   // пятно — только на столешнице
    ctx.save(); ctx.translate(640, 812); ctx.lineJoin = 'round';
    ctx.fillStyle = 'rgba(30,12,6,.45)'; ctx.beginPath(); ctx.ellipse(40, 6, 90, 14, 0, 0, TAU); ctx.fill();
    const br = (x0, x1) => { const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, '#fff0b0'); g.addColorStop(.35, PAL.brassHi); g.addColorStop(.7, PAL.brass); g.addColorStop(1, '#6a4a1e'); return g; };
    ctx.beginPath(); ctx.ellipse(0, -2, 52, 12, 0, 0, TAU); ctx.fillStyle = br(-52, 52); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-16, -6); ctx.lineTo(-10, -30); ctx.lineTo(10, -30); ctx.lineTo(16, -6); ctx.closePath(); ctx.fillStyle = br(-16, 16); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -62, 38, 0, TAU); const rg = ctx.createRadialGradient(-14, -76, 4, 0, -62, 40); rg.addColorStop(0, '#fff4c0'); rg.addColorStop(.4, PAL.brassHi); rg.addColorStop(1, '#7a5a26'); ctx.fillStyle = rg; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -100, 22, 7, 0, 0, TAU); ctx.fillStyle = '#7a5a26'; ctx.fill(); ctx.stroke();
    const gl = ctx.createLinearGradient(-30, 0, 30, 0); gl.addColorStop(0, 'rgba(255,236,190,.55)'); gl.addColorStop(.5, 'rgba(255,250,225,.92)'); gl.addColorStop(1, 'rgba(255,220,160,.6)');
    ctx.beginPath(); ctx.moveTo(-18, -104); ctx.quadraticCurveTo(-36, -140, -22, -168); ctx.quadraticCurveTo(-14, -190, -14, -208); ctx.lineTo(14, -208); ctx.quadraticCurveTo(14, -190, 22, -168); ctx.quadraticCurveTo(36, -140, 18, -104); ctx.closePath(); ctx.fillStyle = gl; ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -158); ctx.quadraticCurveTo(12, -136, 0, -118); ctx.quadraticCurveTo(-12, -136, 0, -158); ctx.fillStyle = '#ffb030'; ctx.fill(); ctx.beginPath(); ctx.ellipse(0, -130, 4, 9, 0, 0, TAU); ctx.fillStyle = '#fff6d0'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-14, -150); ctx.lineTo(-10, -180); ctx.stroke();
    ctx.restore();
    ctx.restore();
    const L = toS(v, [640, 682]); glowSpot(ctx, L[0], L[1], 90 * v.k, '255,240,200', .5 * fl);   // ореол только у стекла лампы (фигуру не высветляет)
    armShadow(ctx, r.el, r.hl, .8, r.s, null); armShadow(ctx, r.er, r.hr, .8, r.s, null);
  }
  fatArms('#2a2224', { w: 28, held: 1, heldDraw: quill(1) })(ctx, r);   // как в L006: корпус → маска стола → предметы → тени → руки (тот же рукав, что у стоящего Гранта)
}

// ===================== S3: «мы представляем» — ужин на пароходе =====================
const Cg2 = gould(), Cgr = grant();
// Раунд 6: фон и герои — РАЗНЫЕ слои гравюры. Фон (плейт, зеркало) идёт через порог и штриховку engrave(); герои рисуются тем же ригом, что в цвете,
// и только тонируются в сепию (engraving o.figures) — порог в чёрное съедал волосы, бороду, сюртук и затылок.
const SV = { cx: 960, cy: 600, k: 1.12 }, TABLE_Y = 794;
function salonBg(x) {   // рисуется в окне гравюры: виртуальный кадр 1920x1080
  const a = assets(); if (!a) return; const v = SV;
  plate(x, a.salon, v);
  x.save(); view(x, v); x.beginPath(); x.roundRect(700, 196, 532, 398, 18); x.clip();   // зеркало: ровное тёплое стекло, отражение люстры одним мягким пятном, косой блик
  const mg = x.createLinearGradient(700, 196, 1232, 594); mg.addColorStop(0, '#e6c48a'); mg.addColorStop(1, '#b88a52'); x.fillStyle = mg; x.fillRect(700, 196, 532, 398);
  const rg = x.createRadialGradient(966, 250, 10, 966, 250, 200); rg.addColorStop(0, 'rgba(255,240,200,.8)'); rg.addColorStop(1, 'rgba(255,240,200,0)'); x.fillStyle = rg; x.fillRect(700, 196, 532, 398);
  x.fillStyle = 'rgba(255,248,228,.22)'; x.beginPath(); x.moveTo(760, 594); x.lineTo(860, 594); x.lineTo(1080, 196); x.lineTo(980, 196); x.closePath(); x.fill(); x.restore();
}
// стул эпохи со спины (плейт-координаты, точка gs — сиденье): гнутая рама красного дерева с навершием, мягкая спинка с пуговицами; спинка неподвижна, Грант откидывается на неё
function periodChair(x, cx, top, k = 1) { x.save(); x.translate(cx, top); x.scale(k, k); x.lineJoin = 'round'; x.lineCap = 'round';
  const frame = () => { x.beginPath(); x.moveTo(-178, 420); x.lineTo(-186, 70); x.bezierCurveTo(-190, 4, -120, -8, -60, -14); x.quadraticCurveTo(0, -40, 60, -14); x.bezierCurveTo(120, -8, 190, 4, 186, 70); x.lineTo(178, 420); x.closePath(); };
  frame(); const wg = x.createLinearGradient(-180, 0, 180, 0); wg.addColorStop(0, '#8a4a2c'); wg.addColorStop(.5, '#6a3220'); wg.addColorStop(1, '#4a2014'); x.fillStyle = wg; x.fill(); x.lineWidth = 7; x.strokeStyle = INK; x.stroke();
  x.beginPath(); x.moveTo(-150, 420); x.lineTo(-156, 78); x.bezierCurveTo(-158, 34, -100, 26, 0, 22); x.bezierCurveTo(100, 26, 158, 34, 156, 78); x.lineTo(150, 420); x.closePath();
  const ug = x.createLinearGradient(-150, 20, 150, 300); ug.addColorStop(0, '#b0745a'); ug.addColorStop(1, '#8a5440'); x.fillStyle = ug; x.fill(); x.lineWidth = 5; x.stroke();
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3 + (r % 2); c++) { const bx = (c - (2 + (r % 2)) / 2) * 84, by = 96 + r * 92; x.beginPath(); x.arc(bx, by, 7, 0, TAU); x.fillStyle = '#5a2e20'; x.fill(); x.lineWidth = 2.5; x.stroke();
    x.strokeStyle = 'rgba(40,16,8,.3)'; x.lineWidth = 3; x.beginPath(); x.moveTo(bx - 30, by - 34); x.lineTo(bx, by); x.lineTo(bx + 30, by - 34); x.stroke(); x.strokeStyle = INK; }
  x.beginPath(); x.ellipse(0, -16, 34, 13, 0, 0, TAU); x.fillStyle = '#8a4a2c'; x.fill(); x.lineWidth = 4; x.stroke();   // резное навершие
  x.strokeStyle = 'rgba(255,220,180,.3)'; x.lineWidth = 5; x.beginPath(); x.moveTo(-172, 90); x.bezierCurveTo(-176, 24, -110, 8, -62, 0); x.stroke();
  x.restore(); }
function salonFigures(x, t) {
  const a = assets(); if (!a) return; const v = SV, P = q => toS(v, q);
  const fwd = sm(t, 1.2, 2.0), back = sm(t, 3.0, 4.0), talking = t > 1.6 && t < 5.6;
  // Гулд — тот же риг и те же приёмы, что в кабинете (S2): волосы, ухо, борода, плечи сюртука; веки полуприкрыты; рот один (flat / O / shout)
  const go = { C: Cg2, at: [760, 905], fs: 1.0, pin: 'seat', view: 'threeQuarter', facing: 1, sp: '', shadow: false, seed: 8, blinkOff: true, shade: gildedShade([-1, -.25], { k: .12 }),
    keys: [[0, 'neutral']], mouth: talking ? (m => (m === 'flat' ? 'flat' : m === 'O' ? 'O' : 'shout'))(talk(t * .8, 5)) : 'flat', eyes: 'lid', brows: [2, -.12], look: [.8, .15], lean: .1 * fwd, tilt: .04 * fwd,
    L: { k: 1, to: [650 + 30 * fwd, 850] }, R: { k: 1, to: [lerp(880, 950, fwd), 850] } };
  const r = person(x, v, t, t, { ...go, only: 'base' });
  x.save(); view(x, v); x.globalCompositeOperation = 'destination-out'; x.fillRect(-200, TABLE_Y, W + 400, 600); x.restore();   // стол перед корпусом (фон — в слое гравюры)
  armShadow(x, r.el, r.hl, .8, r.s, null); armShadow(x, r.er, r.hr, .8, r.s, null);
  fatArms('#2a2224', { w: 28 })(x, r);   // тот же рукав, что в цвете
  // Грант — на нашей стороне стола, со спины, на переднем плане (крупнее Гулда): голова и плечи над спинкой стула, левая рука на столе, в правой сигара; с 3.0 с откидывается
  const gfs = .98 * (1 + .07 * back), gs = [1322 + 8 * back, 1020 + 26 * back];
  const gr = { C: Cgr, at: gs, fs: gfs, pin: 'seat', view: 'back', facing: -1, sp: '', shadow: false, seed: 2, shade: gildedShade([-1, -.8], { k: .1 }),
    keys: [[0, 'neutral']], lean: .13 * back, tilt: .05 * back, armK: 1, L: { k: 1, to: [1105 + 8 * back, 896] }, R: { k: 1, to: [1510 + 16 * back, 850 - 30 * back + Math.sin(t * 1.1) * 5] } };
  const rg = person(x, v, t, t, { ...gr, only: 'base' });
  x.save(); view(x, v); periodChair(x, 1330, 880, 1.02); x.restore();
  armShadow(x, rg.el, rg.hl, .8, rg.s, null);
  fatArms('#2c3a58', { w: 28, held: 1, heldDraw: cigar(1, t) })(x, rg);
}
function dinner(ctx, t) {
  engraving(ctx, t, { zoom: sm(t, .8, 3.4), k: 1, title: 'A Dinner on the River', dateline: 'Hudson River, June 1869', right: 'as we imagine it', caption: 'reenactment', capAt: .2,
    figures: (x, w, h) => { x.scale(w / W, h / H); salonFigures(x, t); } },
    (x, w, h) => { x.scale(w / W, h / H); salonBg(x); });
}

// ===================== S4: кабинет Гранта, холодное утро =====================
const Cgr2 = grant(), Cj = julia();
const GRANT = { at: [1300, 905], fs: .66 }, JSEAT = [500, 770];
function grantOffice(ctx, t, solo) {
  const a = assets(); if (!a) return;
  const v = lerpV({ cx: 940, cy: 560, k: 1.12 }, { cx: 1000, cy: 570, k: 1.2 }, sm(t, 0, 6));
  if (solo) solidBg(ctx, solo); else { plate(ctx, a.grant, v);
    const s = toS(v, [1300, 420]); glowSpot(ctx, s[0], s[1], 520 * v.k, PAL.coldRGB, .14 + .05 * sm(t, 2.8, 4.4));
    // тень Гранта в пятне света из окна: от ступней к камере
    ctx.save(); view(ctx, v); ctx.globalCompositeOperation = 'multiply'; ctx.filter = 'blur(6px)'; ctx.fillStyle = 'rgba(70,60,90,.75)';
    ctx.beginPath(); ctx.moveTo(GRANT.at[0] - 40, GRANT.at[1]); ctx.lineTo(GRANT.at[0] + 40, GRANT.at[1]); ctx.lineTo(GRANT.at[0] + 70, GRANT.at[1] + 150); ctx.lineTo(GRANT.at[0] - 10, GRANT.at[1] + 160); ctx.closePath(); ctx.fill(); ctx.restore(); }
  // жена за столом записывает (со спины не видно — сидит в 3/4 к Гранту, перо в руке)
  const jw = sm(t, .6, 1) * (1 - sm(t, 5.4, 5.8)), jx = Math.sin(t * 12) * 4 * jw;
  const jo = { C: Cj, at: JSEAT, fs: .62, pin: 'seat', view: 'threeQuarter', facing: 1, sp: '', shadow: false, seed: 9, shade: gildedShade([1, -.4], { cold: true, k: .12 }),
    keys: [[0, 'neutral']], mouth: 'flat', eyes: 'lid', look: t > 2.4 && t < 3.2 ? [.9, -.1] : [.3, .8], L: { k: 1, to: [470, 712] }, R: { k: 1, to: [560 + jx + t * 6, 706] } };
  const rj = person(ctx, v, t, t, { ...jo, only: 'base' });
  if (!solo) { plate(ctx, a.grantDesk, v); armShadow(ctx, rj.el, rj.hl, .7, rj.s, null); armShadow(ctx, rj.er, rj.hr, .7, rj.s, null); }
  fatArms('#2c4a3e', { w: 28, held: 1, heldDraw: quill(1) })(ctx, rj);
  // Грант диктует: левая кисть отбивает фразы (1.0, 2.6, 4.2), правая с сигарой у плеча; на 3.4 с затяжка
  const beat = u => Math.max(0, Math.sin(Math.PI * clamp((t - u) / .9))), g = Math.max(beat(1.0), beat(2.6), beat(4.2)), puff = sm(t, 3.2, 3.6) * (1 - sm(t, 4.0, 4.4));
  const rgo = person(ctx, v, t, t, { C: Cgr2, at: GRANT.at, fs: GRANT.fs, pin: 'feet', view: 'back', facing: 1, sp: '', shadow: !solo, light: [.4, -.4], seed: 1, shade: gildedShade([.4, -1], { cold: true, k: .15 }),
    keys: [[0, 'neutral']], tilt: .03 * Math.sin(t * .8), R: { k: 1, to: [lerp(1440, 1400, puff), lerp(620, 520, puff)] }, L: { k: .4 + .6 * g, to: [1200, 690 - 50 * g] }, only: 'base' });
  fatArms('#2c3a58', { held: 1, w: 28, heldDraw: cigar(1, t) })(ctx, rgo);
  fatLegs(ctx, toS(v, GRANT.at), GRANT.fs * v.k, { col: '#1c2438', shoe: '#0c0e14', back: true, w: 42 });
}

// дверь крупно (вставка, кодом): низ двери, полоса света, две пары теней ног входят, останавливаются (≈1.2–2.3 с) и одна уходит
function doorInsert(ctx, t) { const z = 1 + .04 * sm(t, 0, 2.6); ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  const wd = ctx.createLinearGradient(0, 0, W, 0); wd.addColorStop(0, '#4a1a10'); wd.addColorStop(.5, '#6a2a1c'); wd.addColorStop(1, '#3a140c'); ctx.fillStyle = wd; ctx.fillRect(-100, -100, W + 200, 860);
  for (const [x0, w] of [[220, 640], [1060, 640]]) { ctx.beginPath(); ctx.roundRect(x0, 120, w, 520, 14); ctx.fillStyle = '#5a2216'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.roundRect(x0 + 30, 150, w - 60, 460, 10); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,190,130,.22)'; ctx.stroke(); }
  ctx.fillStyle = '#2a0e08'; ctx.fillRect(-100, 700, W + 200, 60); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-100, 700); ctx.lineTo(W + 100, 700); ctx.stroke();
  // пол-паркет
  ctx.fillStyle = '#3a1c10'; ctx.fillRect(-100, 790, W + 200, 400); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 3; for (let i = -10; i < 30; i++) { ctx.beginPath(); ctx.moveTo(i * 120, 790); ctx.lineTo(i * 120 - 260, 1180); ctx.stroke(); }
  // щель под дверью: яркая полоса и веер света на полу
  ctx.fillStyle = '#ffd890'; ctx.fillRect(-100, 760, W + 200, 30); ctx.save(); ctx.globalCompositeOperation = 'screen'; const sp = ctx.createLinearGradient(0, 790, 0, 1080); sp.addColorStop(0, 'rgba(255,200,120,.55)'); sp.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = sp; ctx.fillRect(-100, 790, W + 200, 300); ctx.restore();
  // тени ног: входят слева, останавливаются у двери, вторая пара уходит
  for (const [t0, xs, xe, leave] of [[.2, -300, 760, 2.4], [.5, -500, 1100, 99]]) { const u = E.outCubic(clamp((t - t0) / 1.1)), lv = clamp((t - leave) / .7);
    const x0 = lerp(xs, xe, u) + lerp(0, 1400, E.inCubic(lv)), step = u < 1 ? Math.sin((t - t0) * 12) * 14 : 0;
    for (const [fx, ph] of [[0, 1], [110, -1]]) { const xx = x0 + fx + step * ph;
      ctx.fillStyle = 'rgba(14,6,2,.95)'; ctx.beginPath(); ctx.roundRect(xx, 756, 86, 38, 8); ctx.fill();
      const g = ctx.createLinearGradient(0, 790, 0, 1080); g.addColorStop(0, 'rgba(14,6,2,.75)'); g.addColorStop(1, 'rgba(14,6,2,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(xx, 790); ctx.lineTo(xx + 86, 790); ctx.lineTo(xx + 150, 1080); ctx.lineTo(xx + 20, 1080); ctx.closePath(); ctx.fill(); } }
  ctx.restore(); }
const studyA = (ctx, t, solo) => study(ctx, t, solo), studyC = (ctx, t, solo) => study(ctx, t + 4.8, solo);
const SHOTS = [[0, 9, goldRoom], [9, 12.5, studyA], [12.5, 15.3, doorInsert], [15.3, 17.3, studyC], [17.3, 23.8, dinner], [23.8, 29.3, grantOffice]];
export default {
  fps: 30, size: [W, H], options: { solo: '', vig: '1' },
  setup(stage, opt) {
    const solo = opt.solo === 'k' || opt.solo === 'w' ? opt.solo : '';
    return { duration: 29.3, scenes: SHOTS.map(([from, to, fn], i) => ({ id: 's' + (i + 1), from, to, look: { bloom: 0, dof: false, fogDensity: 0, vignette: 0, bg: 0x000000 },
      over: (t, f) => { const c = f.ctx; c.save(); fn(c, t - from, solo); c.restore(); if (!solo && opt.vig !== '0' && fn !== dinner) { c.save(); vignette(c, .34, fn === grantOffice ? '10,16,28' : '30,14,6'); c.restore(); } } })) };
  },
};


