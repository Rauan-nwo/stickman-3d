// presetsPOV.js: герои канала POV (WHITEOUT) — штатный Stickman-риг движка (виды, ходьба с коленом, локоть, сидя, речь)
// в облике плоского мультсериала: большая голова кожи, крупные белые глаза со зрачком, брови, цветные рукава/штанины
// с контуром (spec.limbLook = 'toon', stickman.js), плоская заливка + одна тень (noirShade). Детали встроены в риг: причёски
// и кепка — записи HATS (тип 'P_<имя>'), одежда — слои body.inside/outside, усы — face.moustache. Накладок поверх рига нет.
//   rory  — главный герой (камера — его глаза; на экране только для листов и отражений): каштановый чуб, красное худи, веснушки
//   ray   — охранник за шестьдесят: фуражка с кокардой, седые виски, усы, тёмно-синяя форма, значок, рация на поясе
//   dee   — грузчица: тёмный хвост, оранжевое худи, светлые кроссовки
//   mimicOf(make) — копия героя с «ошибками»: без бликов в глазах (глаз 'slit'), чуть выше, слишком широкая улыбка
// Единицы: начало — земля между ступнями, y вверх отрицательный, фигура ~1000 ед.; pins: feet, chest, seat, head.
import { Stickman, HATS, ell } from './stickman.js';
import { noirShade } from './presetsLong.js';

const TAU = Math.PI * 2;
const YAW = { front: 0, threeQuarter: .58, side: 1.05, back: Math.PI };
export const POV_YAW = YAW, POV_EYE = { th: .37, y: -8, rx: 54, ry: 64 };   // для kit/rigcheck.js
const yawOf = (VW, p) => (VW ? (VW.view === 'back' ? Math.PI : YAW[VW.view] * (VW.facing || 1)) : 0) + ((p && p.turn) || 0) * .9;
const P = { headY: -790, hr: 168, by: -475, rx: 112, ry: 140, hipY: -355, seatY: -337 };   // ноги длиннее (приёмка 2026-12-03): бедро выше на 55 ед.
export const POV_DIMS = P;
const poly = (x, pts, fill, stroke, lw) => { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) p.length === 4 ? x.quadraticCurveTo(p[0], p[1], p[2], p[3]) : x.lineTo(p[0], p[1]); x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.lineWidth = stroke && lw; x.strokeStyle = stroke; x.lineJoin = 'round'; x.stroke(); } };
const path = (x, pts, w, col) => { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) p.length === 4 ? x.quadraticCurveTo(p[0], p[1], p[2], p[3]) : x.lineTo(p[0], p[1]); x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = col; x.stroke(); };
const dark = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = v => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
// вид: сдвиг лица к краю головы (в ед. головы); back — затылок
const geo = (S, VW, p) => { const r = S.head.ry, a = yawOf(VW, p), off = (VW && VW.view === 'back') ? 0 : Math.sin(a) * r * .62;
  return { r, off, back: !!VW && VW.view === 'back', side: !!VW && VW.view === 'side', facing: VW ? VW.facing : 0 }; };

// ---------- лицо: все черты стоят на «шаре» головы и поворачиваются одним углом a (анфас 0, 3/4 0.62, профиль 1.32) ----------
// черта на долготе th: x = R·sin(th + a), ширина × cos(th + a); за краем (cos < .12) не рисуется. Нос в профиль выходит за контур.
function faceToon(x, S, p, VW) {
  const h = S.head, f = S.face, C = S.colors, ink = C.ink, R = h.rx, Ry = h.ry, a = yawOf(VW, p), back = !!VW && VW.view === 'back', lw = S.lw * .8;
  const at = th => ({ x: Math.sin(th + a) * R * .96, k: Math.cos(th + a) });
  // уши: на долготе ±90°; ближнее ухо в профиль — на голове, дальнее скрыто
  for (const sd of [-1, 1]) { const e = at(sd * Math.PI / 2); if (back ? false : e.k < -.35) continue; const ex = back ? sd * R * .98 : e.x, w = back ? 1 : .45 + .55 * Math.abs(Math.sin(sd * Math.PI / 2 + a));
    ell(x, ex, 14, 24 * w + 4, 34, h.fill, ink, lw); x.beginPath(); x.arc(ex, 14, 13 * w + 2, Math.PI * .7, Math.PI * 1.7); x.lineWidth = 3.5; x.strokeStyle = 'rgba(90,50,40,.45)'; x.stroke(); }
  if (back) return;
  const E = f.eye || POV_EYE, kind = Array.isArray(p.eyes) ? p.eyes[0] : (p.eyes || 'rest'), k0 = kind === 'rest' ? (f.restEye || 'wide') : kind;
  const big = k0 === 'wideS' ? 1.14 : 1, look = p.look || [0, 0], br = p.brows || [0, 0];
  x.save(); x.beginPath(); x.ellipse(0, 0, R - 2, Ry - 2, 0, 0, TAU); x.clip();
  if (!S.noBlush) for (const sd of [-1, 1]) { const c = at(sd * .78); if (c.k > .2) { x.fillStyle = 'rgba(239,125,125,.33)'; x.beginPath(); x.ellipse(c.x, 62, 30 * c.k, 17, 0, 0, TAU); x.fill(); } }
  if (f.freckles) for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) { const c = at(sd * (.62 + (i % 2) * .16)); if (c.k > .25) { x.fillStyle = '#a8603e'; x.beginPath(); x.arc(c.x + (i > 1 ? 8 : -6) * c.k, 44 + (i % 3) * 9, 3.6, 0, TAU); x.fill(); } }
  for (const sd of [-1, 1]) {
    const c = at(sd * E.th); if (c.k < .3) continue; const rx = E.rx * Math.max(.2, c.k) * big, ry = E.ry * big, cx = c.x, cy = E.y;
    const blink = p.blink && k0 !== 'closed', shut = blink || k0 === 'flat' || k0 === 'closed';
    if (shut) { x.beginPath(); x.moveTo(cx - rx, cy + 4); x.quadraticCurveTo(cx, cy + (k0 === 'closed' ? -14 : 12), cx + rx, cy + 4); x.lineWidth = lw; x.strokeStyle = ink; x.lineCap = 'round'; x.stroke(); }
    else { ell(x, cx, cy, rx, ry, '#fbf8f1', ink, lw);
      const pr = k0 === 'wideS' ? .2 : .3, px = cx + (look[0] * .4 + Math.sin(a) * .28) * rx, py = cy + 6 + look[1] * ry * .3;
      x.save(); x.beginPath(); x.ellipse(cx, cy, rx - 2, ry - 2, 0, 0, TAU); x.clip();
      if (k0 === 'slit') ell(x, px, py, rx * .1, ry * .46, ink, null); else { ell(x, px, py, E.rx * pr * Math.max(.45, c.k), E.rx * pr, ink, null); ell(x, px + 5 * c.k, py - 7, 5.5 * c.k, 5.5, '#fff', null); }
      if (k0 === 'lid') { x.fillStyle = h.fill; x.fillRect(cx - rx - 4, cy - ry - 4, rx * 2 + 8, ry * .8); x.beginPath(); x.moveTo(cx - rx, cy - ry * .25); x.lineTo(cx + rx, cy - ry * .25); x.lineWidth = lw; x.strokeStyle = ink; x.stroke(); }
      x.restore(); ell(x, cx, cy, rx, ry, null, ink, lw); }
    // бровь: br[0] — подъём, br[1] — угол (+ тревога: внутренний край вверх)
    const by = cy - ry - 16 - br[0] * 1.2, d = br[1] * 26, s1 = sd * Math.sign(c.k || 1);
    x.beginPath(); x.moveTo(cx - s1 * rx * .9, by - d); x.lineTo(cx + s1 * rx * .9, by + d * .4 - 4); x.lineWidth = 11; x.lineCap = 'round'; x.strokeStyle = f.browCol || C.hair; x.stroke();
  }
  x.restore();
  // нос: маленькая дуга по центру; чем больше поворот, тем дальше к краю и за контур
  const sa = Math.sin(a), n = at(0), nx = n.x * 1.04 + sa * 22, ny = 38; x.beginPath(); x.moveTo(nx - sa * 10, ny - 18); x.quadraticCurveTo(nx + 26 * (sa || .6) + 10 * Math.cos(a), ny + 2, nx - 4 * (sa || 1), ny + 16); x.lineWidth = lw; x.lineCap = 'round'; x.strokeStyle = ink; x.stroke();
  // рот: один, по позе; ширина сжимается к краю
  const m = at(0), mk = Math.max(.35, m.k), mx = m.x * .92, my = 96, name = p.mouth || f.restMouth || 'smile', w = 46 * mk;
  x.save(); x.beginPath(); x.ellipse(0, 0, R - 2, Ry - 2, 0, 0, TAU); x.clip(); x.lineCap = 'round'; x.lineJoin = 'round';
  const open = (hgt, wd = 1, teeth = true, tongue = true) => { x.beginPath(); x.moveTo(mx - w * wd, my - 6); x.quadraticCurveTo(mx, my - 12, mx + w * wd, my - 6); x.quadraticCurveTo(mx + w * wd * .8, my + hgt, mx, my + hgt * 1.05); x.quadraticCurveTo(mx - w * wd * .8, my + hgt, mx - w * wd, my - 6); x.closePath();
    x.fillStyle = C.mouthIn; x.fill(); x.save(); x.clip(); if (tongue) ell(x, mx, my + hgt * .9, w * wd * .55, hgt * .35, C.tongue, null); if (teeth) { x.fillStyle = C.teeth; x.fillRect(mx - w * wd, my - 14, w * wd * 2, 13); } x.restore(); x.lineWidth = lw; x.strokeStyle = ink; x.stroke(); };
  if (name === 'open' || name === 'teethOpen' || name === 'laugh') open(40);
  else if (name === 'O' || name === 'o' || name === 'oSmall') { ell(x, mx, my + 8, 17 * mk + 4, name === 'O' ? 26 : 16, C.mouthIn, ink, lw); }
  else if (name === 'shout' || name === 'jawDrop') open(66, .9);
  else if (name === 'grin') { open(30, 2.0, false, false); x.fillStyle = C.teeth; for (let i = -5; i <= 5; i++) x.fillRect(mx + i * w * .34 - w * .12, my - 4 + Math.abs(i) * -1.5, w * .24, 13); }
  else if (name === 'flat' || name === 'flatS') { x.beginPath(); x.moveTo(mx - w * .8, my + 4); x.lineTo(mx + w * .8, my + 2); x.lineWidth = lw; x.strokeStyle = ink; x.stroke(); }
  else if (name === 'frown' || name === 'wavy') { x.beginPath(); x.moveTo(mx - w * .9, my + 8); x.lineTo(mx - w * .45, my - 2); x.lineTo(mx, my + 8); x.lineTo(mx + w * .45, my - 2); x.lineTo(mx + w * .9, my + 8); x.lineWidth = lw; x.strokeStyle = ink; x.stroke(); }
  else { x.beginPath(); x.moveTo(mx - w, my - 2); x.quadraticCurveTo(mx, my + 22, mx + w * 1.02, my - 6); x.lineWidth = lw; x.strokeStyle = ink; x.stroke(); }   // smile, smirk и прочее
  // усы — над ртом, закрывают верхнюю губу; при открытом рте рот остаётся под усами
  if (f.stache) { x.beginPath(); x.moveTo(mx - w * 1.15, my - 2); x.quadraticCurveTo(mx - w * .6, my - 30, mx, my - 16); x.quadraticCurveTo(mx + w * .6, my - 30, mx + w * 1.15, my - 2); x.quadraticCurveTo(mx, my - 6, mx - w * 1.15, my - 2); x.closePath(); x.fillStyle = C.stache; x.fill(); x.lineWidth = lw * .8; x.strokeStyle = ink; x.stroke(); }
  x.restore();
}

// ---------- причёски и головные уборы (в координатах головы: центр 0,0, радиус ~168) ----------
HATS.P_rory = (x, H, S, VW, p = {}) => {
  const G = geo(S, VW, p), r = G.r, ink = S.colors.ink, hc = S.colors.hair, o = G.off * .55, mir = S.mirror ? -1 : 1;
  if (G.back) { poly(x, [[-r * 1.02, r * .25], [-r * 1.1, -r * 1.2, 0, -r * 1.16], [r * 1.1, -r * 1.2, r * 1.02, r * .25], [0, r * .55, -r * 1.02, r * .25]], hc, ink, S.lw); return; }
  const z = [[.75, -.38], [.55, -.55], [.35, -.36], [.12, -.56], [-.1, -.34], [-.32, -.55], [-.55, -.36], [-.78, -.48]];
  poly(x, [[-r * 1.02, -r * .02], [-r * 1.1, -r * 1.2, o * .3, -r * 1.16], [r * 1.1, -r * 1.2, r * 1.02, -r * .08], ...z.map(([a, b]) => [o + mir * a * r, b * r])], hc, ink, S.lw);
  poly(x, [[o * .4 - mir * r * .1, -r * .96], [o * .4 - mir * r * .05, -r * 1.42, o * .4 + mir * r * .34, -r * 1.33], [o * .4 + mir * r * .1, -r * 1.22, o * .4 + mir * r * .18, -r * .96]], hc, ink, S.lw);
  path(x, [[-r * .6 + o, -r * .9], [-r * .2 + o, -r * 1.05]], 5, 'rgba(255,255,255,.22)');
};
HATS.P_ray = (x, H, S, VW, p = {}) => {
  const G = geo(S, VW, p), r = G.r, ink = S.colors.ink, o = G.off * .4;
  x.save(); x.beginPath(); x.ellipse(0, 0, S.head.rx - 3, r - 3, 0, 0, TAU); x.clip(); for (const sd of [-1, 1]) { const k = Math.cos(sd * 1.25 + (G.back ? 0 : Math.asin(Math.max(-1, Math.min(1, G.off / (r * .62)))))); if (G.back || k > -.2) ell(x, sd * r * .97 - (G.back ? 0 : G.off * .25), -r * .18, r * .2, r * .34, S.colors.hair, ink, S.lw * .6); } x.restore();   // седина под фуражкой, внутри контура
  poly(x, [[-r * 1.04, -r * .42], [-r * 1.08, -r * 1.3, 0, -r * 1.28], [r * 1.08, -r * 1.3, r * 1.04, -r * .42]], '#22304d', ink, S.lw);                                                           // тулья
  if (!G.back) { poly(x, [[-r * 1.06 + o * .2, -r * .42], [o, -r * .18, r * 1.06 + o * .2, -r * .42], [o, -r * .3, -r * 1.06 + o * .2, -r * .42]], '#14141a', ink, S.lw * .9);     // козырёк
    ell(x, o * .6, -r * .8, r * .14, r * .11, '#d9b24a', ink, S.lw * .6); }
};
HATS.P_dee = (x, H, S, VW, p = {}) => {
  const G = geo(S, VW, p), r = G.r, ink = S.colors.ink, hc = S.colors.hair, o = G.off * .5, f = G.facing || 1;
  const tailX = G.back ? 0 : -f * r * .7;
  if (G.back || G.facing) poly(x, [[tailX - f * r * .05, -r * .7], [tailX - f * r * .75, -r * .45, tailX - f * r * .55, r * .75], [tailX - f * r * .15, r * .2, tailX + f * r * .2, -r * .55]], hc, ink, S.lw);   // хвост (анфас — за головой, не виден)
  if (G.back) { poly(x, [[-r * 1.0, r * .15], [-r * 1.1, -r * 1.2, 0, -r * 1.16], [r * 1.1, -r * 1.2, r * 1.0, r * .15], [0, r * .2, -r * 1.0, r * .15]], hc, ink, S.lw); return; }
  poly(x, [[-r * 1.02, -r * .05], [-r * 1.1, -r * 1.2, o * .3, -r * 1.16], [r * 1.1, -r * 1.2, r * 1.02, -r * .05], [r * .6 + o, -r * .62, o - r * .1, -r * .58], [o - r * .7, -r * .5, -r * 1.02, -r * .05]], hc, ink, S.lw);
};

// короткая стрижка без чуба (Том и статисты)
HATS.P_short = (x, H, S, VW, p = {}) => {
  const G = geo(S, VW, p), r = G.r, ink = S.colors.ink, hc = S.colors.hair, o = G.off * .5;
  if (G.back) { poly(x, [[-r * 1.0, r * .1], [-r * 1.1, -r * 1.2, 0, -r * 1.16], [r * 1.1, -r * 1.2, r * 1.0, r * .1], [0, r * .3, -r * 1.0, r * .1]], hc, ink, S.lw); return; }
  poly(x, [[-r * 1.02, -r * .1], [-r * 1.1, -r * 1.2, o * .3, -r * 1.14], [r * 1.1, -r * 1.2, r * 1.02, -r * .1], [r * .7 + o, -r * .6, o, -r * .66], [o - r * .7, -r * .6, -r * 1.02, -r * .1]], hc, ink, S.lw);
};
// ---------- E002: офис и пожарный ----------
// лысина с сединой по бокам (Тео)
HATS.P_theo = (x, H, S, VW, p = {}) => {
  const G = geo(S, VW, p), r = G.r, ink = S.colors.ink;
  x.save(); x.beginPath(); x.ellipse(0, 0, S.head.rx - 3, r - 3, 0, 0, TAU); x.clip();
  if (G.back) poly(x, [[-r * 1.1, r * .12], [0, -r * .12, r * 1.1, r * .12], [r * 1.1, r * 1.1], [-r * 1.1, r * 1.1]], S.colors.hair, ink, S.lw * .6);   // венчик на затылке, макушка лысая
  else for (const sd of [-1, 1]) { const k = Math.cos(sd * 1.25 + Math.asin(Math.max(-1, Math.min(1, G.off / (r * .62))))); if (k > -.2) ell(x, sd * r * .98 - G.off * .25, -r * .1, r * .22, r * .42, S.colors.hair, ink, S.lw * .6); }
  x.restore();
  if (!G.back) path(x, [[-r * .5 + G.off * .4, -r * .86], [-r * .1 + G.off * .4, -r * .96]], 6, 'rgba(255,255,255,.35)');   // блик на лысине
};
// каре до подбородка (Дана). Поворот головы: d = −1…1 — куда смотрит лицо. Со стороны лица прядь укорачивается и уходит за край,
// со стороны затылка волосы закрывают ухо и пол-головы, вся шапка сдвигается к затылку (замечание Рауана 2026-12-04: причёска не шла за ракурсом)
HATS.P_bob = (x, H, S, VW, p = {}) => {
  const G = geo(S, VW, p), r = G.r, ink = S.colors.ink, hc = S.colors.hair, o = G.off * .5;
  if (G.back) { poly(x, [[-r * 1.1, r * .6], [-r * 1.16, -r * 1.25, 0, -r * 1.18], [r * 1.16, -r * 1.25, r * 1.1, r * .6], [0, r * .78, -r * 1.1, r * .6]], hc, ink, S.lw); return; }
  const d = G.off / (r * .62), ad = Math.abs(d), bx = -d * r * .12, face = sd => sd * d > .05;
  const inner = sd => (face(sd) ? sd * r * Math.min(1.07, .88 + .32 * ad) : sd * r * (.88 - .86 * ad)), bot = sd => (face(sd) ? r * (.5 - .95 * ad) : r * .58), outer = sd => (face(sd) ? sd * r * (1.1 - .04 * ad) : sd * r * 1.1 + bx);
  poly(x, [[outer(-1), bot(-1)], [-r * 1.16 + bx, -r * 1.25, o * .3 + bx, -r * 1.18], [r * 1.16 + bx, -r * 1.25, outer(1), bot(1)], [inner(1), bot(1)], [inner(1) + r * .1, -r * .45, o + r * .15, -r * .6], [inner(-1) + r * .08, -r * .5, inner(-1), bot(-1)]], hc, ink, S.lw);
  path(x, [[-r * .55 + o + bx, -r * .92], [-r * .15 + o + bx, -r * 1.04]], 5, 'rgba(255,255,255,.2)');
};
// кудри (Марко): дуга завитков со стороны затылка спускается к шее, со стороны лица поднимается; затылок закрыт волосами
HATS.P_curly = (x, H, S, VW, p = {}) => {
  const G = geo(S, VW, p), r = G.r, ink = S.colors.ink, hc = S.colors.hair, o = G.off * .4;
  if (G.back) { for (let a = -205; a <= 25; a += 23) { const q = a * Math.PI / 180; ell(x, Math.cos(q) * r * .98, Math.sin(q) * r * .98, r * .3, r * .3, hc, ink, S.lw); }
    poly(x, [[-r * 1.0, r * .3], [-r * 1.08, -r * 1.15, 0, -r * 1.1], [r * 1.08, -r * 1.15, r * 1.0, r * .3], [0, r * .55, -r * 1.0, r * .3]], hc, null); return; }
  const d = G.off / (r * .62), ad = Math.abs(d), sg = d >= 0 ? 1 : -1, bx = -d * r * .14;
  const aFace = -8 - 46 * ad, aBack = -172 - 62 * ad;                                    // у лица дуга кончается выше, у затылка — ниже
  const a0 = sg > 0 ? aBack : -180 - aFace, a1 = sg > 0 ? aFace : -180 - aBack;          // для взгляда влево дуга зеркальна
  for (let a = a0; a <= a1 + .01; a += (a1 - a0) / Math.round((a1 - a0) / 23)) { const q = a * Math.PI / 180; ell(x, Math.cos(q) * r * .98 + bx, Math.sin(q) * r * .98, r * .3, r * .3, hc, ink, S.lw); }
  if (ad > .1) ell(x, -sg * r * .5 + bx, -r * .12, r * .58 * ad, r * .82, hc, null);                                                  // затылок
  poly(x, [[-r * .98 + bx, -r * .2], [-r * 1.04 + bx, -r * 1.1, o * .3 + bx, -r * 1.06], [r * 1.04 + bx, -r * 1.1, r * .98 + bx, -r * .2], [r * .6 + o, -r * .66, o, -r * .6], [o - r * .6, -r * .66, -r * .98 + bx, -r * .2]], hc, null);
  for (const [a, b] of [[-.45, -.92], [.05, -1.0], [.5, -.88]]) ell(x, a * r + o * .6 + bx, b * r, r * .2, r * .17, hc, ink, S.lw * .7);
};
// пожарная каска с козырьком и щитком (Рейес)
HATS.P_helmet = (x, H, S, VW, p = {}) => {
  const G = geo(S, VW, p), r = G.r, ink = S.colors.ink, o = G.off * .4, f = G.facing || 1;
  poly(x, [[-r * 1.3 + (G.back ? 0 : -f * r * .12), -r * .36], [0, -r * .12, r * 1.3 + (G.back ? 0 : -f * r * .12), -r * .36], [0, -r * .62, -r * 1.3 + (G.back ? 0 : -f * r * .12), -r * .36]], '#1d1e25', ink, S.lw);   // поля
  poly(x, [[-r * 1.06, -r * .42], [-r * 1.1, -r * 1.42, 0, -r * 1.4], [r * 1.1, -r * 1.42, r * 1.06, -r * .42]], '#e2b21f', ink, S.lw);                                                      // купол
  path(x, [[0 + o * .3, -r * 1.38], [0 + o * .3, -r * .46]], 9, '#b98a12');                                                                                                                  // гребень
  if (!G.back) poly(x, [[o - r * .26, -r * .5], [o - r * .3, -r * .98], [o, -r * 1.12], [o + r * .3, -r * .98], [o + r * .26, -r * .5]], '#c8322e', ink, S.lw * .8);                           // щиток
};
// рубашка с галстуком и бейджем на шнурке
const shirtTie = tie => (x, B, S, VW) => { if (VW && VW.view === 'back') return; const sh = VW ? (VW.facing || 1) * B.rx * (VW.view === 'side' ? .3 : .12) : 0, cx = B.cx + sh, top = B.cy - B.ry;
  poly(x, [[cx - 44, top + 4], [cx, top + 46], [cx + 44, top + 4], [cx + 30, top - 6], [cx, top + 22], [cx - 30, top - 6]], '#f4f1ea', S.colors.ink, 3.5);     // воротник
  poly(x, [[cx - 13, top + 30], [cx + 13, top + 30], [cx + 20, top + 170], [cx, top + 200], [cx - 20, top + 170]], tie, S.colors.ink, 3.5); };
const lanyard = col => (x, B, S, VW) => { if (VW && VW.view === 'back') return; const sh = VW ? (VW.facing || 1) * B.rx * (VW.view === 'side' ? .3 : .12) : 0, cx = B.cx + sh, top = B.cy - B.ry;
  path(x, [[cx - 40, top + 6], [cx + 34, top + 150]], 5, col); path(x, [[cx + 44, top + 6], [cx + 34, top + 150]], 5, col);
  poly(x, [[cx + 10, top + 146], [cx + 60, top + 146], [cx + 60, top + 214], [cx + 10, top + 214]], '#f4f1ea', S.colors.ink, 3.5); ell(x, cx + 35, top + 172, 11, 11, '#8fa3c0', null); };
// жилет ответственного за этаж: оранжевый со светоотражающей полосой
const wardenVest = (x, B, S, VW) => { const back = VW && VW.view === 'back', sh = !back && VW ? (VW.facing || 1) * B.rx * (VW.view === 'side' ? .3 : .12) : 0, cx = B.cx + sh, t = B.cy - B.ry * .96, b = B.cy + B.ry * .82, w = B.rx * 1.02;
  if (back) { poly(x, [[B.cx - w, t], [B.cx + w, t], [B.cx + w, b], [B.cx - w, b]], '#f07f1e', S.colors.ink, 4); poly(x, [[B.cx - w, B.cy + 10], [B.cx + w, B.cy + 10], [B.cx + w, B.cy + 44], [B.cx - w, B.cy + 44]], '#f6eaa0', null); return; }
  for (const sd of [-1, 1]) { poly(x, [[cx + sd * 26, t], [B.cx + sd * w, t + 20], [B.cx + sd * w, b], [cx + sd * 30, b]], '#f07f1e', S.colors.ink, 4);
    poly(x, [[cx + sd * 29, B.cy + 10], [B.cx + sd * w, B.cy + 10], [B.cx + sd * w, B.cy + 44], [cx + sd * 30, B.cy + 44]], '#f6eaa0', null); } };
// боёвка пожарного: полосы и лямки баллона
const turnout = (x, B, S, VW) => { const back = VW && VW.view === 'back', sh = !back && VW ? (VW.facing || 1) * B.rx * (VW.view === 'side' ? .3 : .12) : 0, cx = B.cx + sh, w = B.rx * 1.04;
  for (const yy of [B.cy + B.ry * .1, B.cy + B.ry * .68]) { poly(x, [[B.cx - w, yy], [B.cx + w, yy], [B.cx + w, yy + 34], [B.cx - w, yy + 34]], '#f2e36a', null); poly(x, [[B.cx - w, yy + 11], [B.cx + w, yy + 11], [B.cx + w, yy + 23], [B.cx - w, yy + 23]], '#d9dde2', null); }
  if (back) { poly(x, [[B.cx - 46, B.cy - B.ry * .8], [B.cx + 46, B.cy - B.ry * .8], [B.cx + 46, B.cy + B.ry * .7], [B.cx - 46, B.cy + B.ry * .7]], '#2b2e36', S.colors.ink, 4); ell(x, B.cx, B.cy - B.ry * .8, 46, 22, '#3a3e48', S.colors.ink, 4); return; }   // баллон
  path(x, [[cx, B.cy - B.ry], [cx, B.cy + B.ry]], 4, 'rgba(0,0,0,.45)');
  for (const sd of [-1, 1]) path(x, [[cx + sd * 62, B.cy - B.ry * .98], [cx + sd * 54, B.cy + B.ry * .6]], 15, '#2b2e36'); };
// два хвостика и большие наушники (Миа, 8 лет)
HATS.P_mia = (x, H, S, VW, p = {}) => {
  const G = geo(S, VW, p), r = G.r, ink = S.colors.ink, hc = S.colors.hair, o = G.off * .5, f = G.facing || 1;
  for (const sd of [-1, 1]) { if (!G.back && G.side && sd === f) continue; const bx = sd * r * 1.02 - (G.back ? 0 : G.off * .2); poly(x, [[bx, -r * .45], [bx + sd * r * .55, -r * .2, bx + sd * r * .42, r * .38], [bx + sd * r * .05, r * .05, bx, -r * .45]], hc, ink, S.lw); }   // хвостики
  if (G.back) poly(x, [[-r * 1.0, r * .2], [-r * 1.1, -r * 1.2, 0, -r * 1.16], [r * 1.1, -r * 1.2, r * 1.0, r * .2], [0, r * .35, -r * 1.0, r * .2]], hc, ink, S.lw);
  else poly(x, [[-r * 1.02, -r * .2], [-r * 1.1, -r * 1.2, o * .3, -r * 1.16], [r * 1.1, -r * 1.2, r * 1.02, -r * .2], [r * .55 + o, -r * .7, o, -r * .62], [o - r * .55, -r * .7, -r * 1.02, -r * .2]], hc, ink, S.lw);
  path(x, [[-r * 1.04, -r * .1], [-r * 1.0, -r * 1.3, 0, -r * 1.3], [r * 1.0, -r * 1.3, r * 1.04, -r * .1]], 16, '#e85a8a');                   // дуга наушников
  for (const sd of [-1, 1]) { if (!G.back && (G.side || Math.abs(G.off) > r * .2) && sd === f) continue; ell(x, sd * r * 1.02 - (G.back ? 0 : G.off * .3), -r * .05, r * .26, r * .34, '#e85a8a', ink, S.lw * .8); }   // дальняя чашка наушников в 3/4 и профиль скрыта головой
};
// пучок (Роза)
HATS.P_bun = (x, H, S, VW, p = {}) => {
  const G = geo(S, VW, p), r = G.r, ink = S.colors.ink, hc = S.colors.hair, o = G.off * .5;
  ell(x, (G.back ? 0 : -G.off * .3), -r * 1.12, r * .38, r * .3, hc, ink, S.lw);
  if (G.back) { poly(x, [[-r * 1.0, r * .1], [-r * 1.1, -r * 1.2, 0, -r * 1.16], [r * 1.1, -r * 1.2, r * 1.0, r * .1], [0, r * .25, -r * 1.0, r * .1]], hc, ink, S.lw); return; }
  poly(x, [[-r * 1.02, -r * .1], [-r * 1.1, -r * 1.2, o * .3, -r * 1.16], [r * 1.1, -r * 1.2, r * 1.02, -r * .1], [r * .7 + o, -r * .66, o, -r * .7], [o - r * .7, -r * .66, -r * 1.02, -r * .1]], hc, ink, S.lw);
};
// фартук уборщицы
const apron = (x, B, S, VW) => { if (VW && VW.view === 'back') return; const sh = VW ? (VW.facing || 1) * B.rx * (VW.view === 'side' ? .3 : .12) : 0, cx = B.cx + sh;
  poly(x, [[cx - B.rx * .62, B.cy - B.ry * .2], [cx + B.rx * .62, B.cy - B.ry * .2], [cx + B.rx * .74, B.cy + B.ry * 1.05], [cx - B.rx * .74, B.cy + B.ry * 1.05]], '#dfe7e4', S.colors.ink, 3.5);
  poly(x, [[cx - 30, B.cy + B.ry * .25], [cx + 30, B.cy + B.ry * .25], [cx + 30, B.cy + B.ry * .55], [cx - 30, B.cy + B.ry * .55]], '#c9d4d0', S.colors.ink, 3); };
// расстёгнутая куртка: тёмная внутренняя полоса (футболка) и борта
const jacket = inner => (x, B, S, VW) => { if (VW && VW.view === 'back') return; const sh = VW ? (VW.facing || 1) * B.rx * (VW.view === 'side' ? .3 : .12) : 0;
  poly(x, [[B.cx + sh - 30, B.cy - B.ry], [B.cx + sh + 30, B.cy - B.ry], [B.cx + sh + 22, B.cy + B.ry], [B.cx + sh - 22, B.cy + B.ry]], inner, null);
  for (const sd of [-1, 1]) path(x, [[B.cx + sh + sd * 30, B.cy - B.ry], [B.cx + sh + sd * 22, B.cy + B.ry]], 5, S.colors.ink); };

// ---------- одежда ----------
const hoodie = col => (x, B, S, VW) => {
  const back = VW && VW.view === 'back', sh = VW && VW.view !== 'back' ? (VW.facing || 1) * B.rx * (VW.view === 'side' ? .3 : .14) : 0;
  poly(x, [[B.cx - B.rx * 1.1, B.cy + B.ry * .78], [B.cx + B.rx * 1.1, B.cy + B.ry * .78], [B.cx + B.rx * 1.1, B.cy + B.ry * 1.2], [B.cx - B.rx * 1.1, B.cy + B.ry * 1.2]], dark(col, .8), null);   // резинка
  if (!back) { poly(x, [[B.cx + sh - B.rx * .5, B.cy + B.ry * .2], [B.cx + sh + B.rx * .5, B.cy + B.ry * .2], [B.cx + sh + B.rx * .6, B.cy + B.ry * .66], [B.cx + sh - B.rx * .6, B.cy + B.ry * .66]], dark(col, .86), S.colors.ink, 3.5);   // карман
    for (const sd of [-1, 1]) path(x, [[B.cx + sh + sd * 22, B.cy - B.ry * .82], [B.cx + sh + sd * 24, B.cy - B.ry * .42]], 6, '#f4f0e6'); }
};
const uniform = (x, B, S, VW) => {
  const back = VW && VW.view === 'back', sh = VW && VW.view !== 'back' ? (VW.facing || 1) * B.rx * (VW.view === 'side' ? .3 : .12) : 0;
  poly(x, [[B.cx - B.rx * 1.1, B.cy + B.ry * .62], [B.cx + B.rx * 1.1, B.cy + B.ry * .62], [B.cx + B.rx * 1.1, B.cy + B.ry * .8], [B.cx - B.rx * 1.1, B.cy + B.ry * .8]], '#16161c', null);   // ремень
  if (!back) { path(x, [[B.cx + sh, B.cy - B.ry], [B.cx + sh, B.cy + B.ry * .62]], 3, 'rgba(0,0,0,.4)');
    for (let i = 0; i < 4; i++) ell(x, B.cx + sh + 10, B.cy - B.ry * .6 + i * 52, 6, 6, '#d9b24a', null);
    poly(x, [[B.cx + sh - 76, B.cy - B.ry * .62], [B.cx + sh - 30, B.cy - B.ry * .62], [B.cx + sh - 30, B.cy - B.ry * .3], [B.cx + sh - 76, B.cy - B.ry * .3]], '#26355a', S.colors.ink, 3); }   // карман
};
const badge = (x, B, S, VW) => { if (VW && VW.view === 'back') return; const sh = VW ? (VW.facing || 1) * B.rx * (VW.view === 'side' ? .3 : .12) : 0;
  poly(x, [[B.cx + sh - 64, B.cy - B.ry * .72], [B.cx + sh - 44, B.cy - B.ry * .78], [B.cx + sh - 34, B.cy - B.ry * .56], [B.cx + sh - 54, B.cy - B.ry * .46], [B.cx + sh - 70, B.cy - B.ry * .56]], '#e2bb4e', S.colors.ink, 3); };
// рация на поясе (в кобуре); когда Рэй держит её в руке — поза held с radioInHand, кобура пустая
const holster = (x, B, S, VW, p) => { const f = VW && VW.view !== 'back' ? (VW.facing || 1) : 1, hx = B.cx + f * B.rx * .78, hy = B.cy + B.ry * .62;
  poly(x, [[hx - 18, hy - 6], [hx + 18, hy - 6], [hx + 16, hy + 64], [hx - 16, hy + 64]], '#1a1a20', S.colors.ink, 3);
  if (!S.radioOut) { poly(x, [[hx - 14, hy - 40], [hx + 14, hy - 40], [hx + 14, hy + 30], [hx - 14, hy + 30]], '#2a2b33', S.colors.ink, 3); path(x, [[hx + 8, hy - 40], [hx + 8, hy - 78]], 6, '#2a2b33'); ell(x, hx - 2, hy - 22, 7, 5, '#58c08a', null); } };

// ---------- каркас ----------
function toon({ name, unit, skin, hair, top, pants, shoes, hat, inside = [], outside = [], face = {}, colors = {}, extra = {} }) {
  const by = P.by, hipY = P.hipY, ink = '#231a20';
  const leg = sd => [{ layer: 'back', hip: true, a: [sd * 36, hipY], b: [sd * 42, -16], L: 345, bend: sd, sag: 1, min: 1 }, { layer: 'back', pts: [[sd * 40, -12], [sd * 70, -10]], w: 40, col: shoes }];
  const sit = f => ({ arms: 'auto', limbs: [
    { layer: 'back', pts: [[-f * 18, hipY + 6], [f * 120, hipY + 18]], col: pants }, { layer: 'back', pts: [[f * 120, hipY + 18], [f * 130, -14]], col: pants }, { layer: 'back', pts: [[f * 128, -12], [f * 162, -10]], w: 40, col: shoes },
    { layer: 'mid', pts: [[f * 18, hipY + 2], [f * 150, hipY + 14]], col: pants }, { layer: 'mid', pts: [[f * 150, hipY + 14], [f * 162, -8]], col: pants }, { layer: 'mid', pts: [[f * 160, -6], [f * 196, -4]], w: 40, col: shoes } ] });
  // сидит на полу/лежаке: колени вверх, ступни на уровне сиденья — ничего ниже сиденья нет (ошибка 2026-12-04: ноги уходили под пол)
  const floorSit = f => ({ arms: 'auto', limbs: [
    { layer: 'back', pts: [[-f * 18, hipY + 6], [f * 112, hipY - 128]], col: pants }, { layer: 'back', pts: [[f * 112, hipY - 128], [f * 200, hipY - 6]], col: pants }, { layer: 'back', pts: [[f * 198, hipY - 8], [f * 236, hipY - 10]], w: 40, col: shoes },
    { layer: 'mid', pts: [[f * 18, hipY + 2], [f * 146, hipY - 118]], col: pants }, { layer: 'mid', pts: [[f * 146, hipY - 118], [f * 236, hipY - 2]], col: pants }, { layer: 'mid', pts: [[f * 234, hipY - 4], [f * 272, hipY - 6]], w: 40, col: shoes } ] });
  const r = P.hr;
  return new Stickman({
    name, armStyle: 'elbow', legStyle: 'natural', limbLook: 'toon', armCol: top, legCol: pants, shoeCol: shoes, footW: 40, unit, u: 1, lw: 7, toonLw: 6, limbW: 52,
    pins: { feet: [0, 0], chest: [0, by], seat: [0, P.seatY], head: [0, P.headY] },
    colors: { ink, hand: skin, mouth: '#4a1b26', hair, stache: hair, mouthIn: '#4a1b26', tongue: '#d76a7a', teeth: '#fbf8f1', ...colors },
    head: { x: 0, y: P.headY, rx: r * 1.02, ry: r, pivot: 120, fill: skin, shade: dark(skin, .86), grad: [-40, -46, 40, r * 1.1, .8], back: false },
    body: { x: 0, y: by, rx: P.rx, ry: P.ry, n: 2.6, topK: .84, fill: top, inside, outside, sideK: .82, tqK: .94 },
    hat: { type: hat },
    face: { draw: faceToon, mr: r, fs: 1.45, restEye: 'wide', restMouth: 'smile', brows: true, browCol: dark(hair, .85),
      eyes: [{ x: -58, y: -6, rx: 24, ry: 30, lw: 6, tilt: 0 }, { x: 58, y: -6, rx: 24, ry: 30, lw: 6, tilt: 0 }],
      mouth: [0, 92], mouthBig: [0, 96], ms: 1.05, ...face },
    rig: { hipY, sh: [[-92, by - 112], [92, by - 112]], armL: 250, sag: 1, armLayer: 'mid', backArmLayer: 'behind',   // со спины руки перед корпусом (за ним для зрителя)
      hipX: 36, groundY: -12, legL: 345, plantLegs: .02, footL: 34 },
    hand: { r: 26, fill: skin },
    stance: 'stand',
    stances: { stand: { arms: 'auto', limbs: [...leg(-1), ...leg(1)] }, sitR: sit(1), sitL: sit(-1), floorR: floorSit(1), floorL: floorSit(-1) },
    shade: noirShade([-1, -.6]),
    ...extra,
  });
}
export function rory(over = {}) { return toon({ name: 'rory', unit: .00150, skin: '#f2c6a0', hair: '#6e4127', top: '#c9473b', pants: '#5d6b45', shoes: '#6b4a33', hat: 'P_rory',
  inside: [hoodie('#c9473b')], face: { freckles: true }, ...over }); }
export function ray(over = {}) { return toon({ name: 'ray', unit: .00169, skin: '#e2b08c', hair: '#b9b4ac', top: '#2f3d5c', pants: '#2a2f3d', shoes: '#1d1d22', hat: 'P_ray',
  inside: [uniform], outside: [badge, holster], face: { stache: true, restMouth: 'flat' }, colors: { stache: '#b9b4ac' }, ...over }); }
export function dee(over = {}) { return toon({ name: 'dee', unit: .00154, skin: '#f0c7a8', hair: '#3a2418', top: '#e07a2f', pants: '#3b4660', shoes: '#f0ece2', hat: 'P_dee',
  inside: [hoodie('#e07a2f')], ...over }); }
export function tom(over = {}) { return toon({ name: 'tom', unit: .00166, skin: '#e8b996', hair: '#2e2420', top: '#55683f', pants: '#3a4660', shoes: '#4a3a2c', hat: 'P_short',
  inside: [jacket('#d9d2c2')], face: { restMouth: 'flat' }, ...over }); }
// E002 «80-й этаж»: Тео (ответственный за этаж), Дана, Марко, пожарный Рейес; варианты — Тео в жилете, Дана босиком
export function theo(over = {}) { return toon({ name: 'theo', unit: .00166, skin: '#e3b48f', hair: '#a9a59d', top: '#dfe3ea', pants: '#3a3f4d', shoes: '#2a2422', hat: 'P_theo',
  inside: [shirtTie('#8c2f39')], outside: [lanyard('#3f6fb0')], face: { stache: true, restMouth: 'flat' }, colors: { stache: '#a9a59d' }, ...over }); }
export function theoVest(over = {}) { return theo({ inside: [shirtTie('#8c2f39'), wardenVest], outside: [], ...over }); }   // жилет в inside: outside со спины не рисуется
export function dana(over = {}) { return toon({ name: 'dana', unit: .00158, skin: '#c98f6a', hair: '#1f1a22', top: '#2f6f73', pants: '#2c2f3a', shoes: '#b3262e', hat: 'P_bob',
  inside: [jacket('#f4f0e6')], ...over }); }
export function danaBare(over = {}) { return dana({ shoes: '#c98f6a', ...over }); }
export function marco(over = {}) { return toon({ name: 'marco', unit: .00160, skin: '#d9a273', hair: '#241a16', top: '#d1a23a', pants: '#4a5670', shoes: '#f0ece2', hat: 'P_curly',
  outside: [lanyard('#c0563f')], ...over }); }
export function reyes(over = {}) { return toon({ name: 'reyes', unit: .00172, skin: '#b9825c', hair: '#1d1a1a', top: '#b89a55', pants: '#b89a55', shoes: '#1d1d22', hat: 'P_helmet',
  inside: [turnout], face: { restMouth: 'flat' }, ...over }); }
export function mia(over = {}) { return toon({ name: 'mia', unit: .00108, skin: '#9a6744', hair: '#1c1412', top: '#f2c14e', pants: '#6a4c93', shoes: '#f0ece2', hat: 'P_mia',
  inside: [hoodie('#f2c14e')], face: { restMouth: 'smile' }, ...over }); }
export function rosa(over = {}) { return toon({ name: 'rosa', unit: .00156, skin: '#a8724f', hair: '#2a1a16', top: '#4f7d86', pants: '#2f3a45', shoes: '#1d1d22', hat: 'P_bun',
  inside: [apron], ...over }); }
// мимик: та же фигура, но выше на 5 %, без бликов-зрачков (узкий зрачок), зеркальная причёска, рот покоя — слишком широкая улыбка

// E003 «шахта»: каска шахтёра с лампой и шнуром; роба со светоотражающими полосами и поясом с аккумулятором; грязь на лице
HATS.P_miner = (x, H, S, VW, p = {}) => {
  const G = geo(S, VW, p), r = G.r, ink = S.colors.ink, o = G.off * .55, col = S.helmetCol || '#e9e4d6';
  poly(x, [[-r * 1.22, -r * .34], [0, -r * .2, r * 1.22, -r * .34], [0, -r * .5, -r * 1.22, -r * .34]], dark(col, .8), ink, S.lw);                       // поля
  poly(x, [[-r * 1.02, -r * .4], [-r * 1.06, -r * 1.36, 0, -r * 1.36], [r * 1.06, -r * 1.36, r * 1.02, -r * .4]], col, ink, S.lw);                       // купол
  path(x, [[o * .4 - r * .5, -r * 1.2], [o * .4 + r * .5, -r * 1.2]], 6, 'rgba(0,0,0,.18)');
  if (!G.back) { const dg = 'rgba(48,36,26,.32)', fo = G.off * .9;   // пыль и грязь: щёки, лоб под каской, подбородок
    for (const [dx, dy, rx, ry] of [[-.5, .3, .26, .14], [.52, .38, .2, .12], [.1, -.28, .4, .07], [-.12, .78, .22, .09]]) ell(x, fo + dx * r, dy * r, rx * r, ry * r, dg, null);
    path(x, [[-r * .95, -r * .55], [r * .95, -r * .55]], 5, 'rgba(70,55,40,.35)');
    ell(x, o, -r * .82, r * .26, r * .22, '#3a3b40', ink, S.lw * .8); ell(x, o, -r * .82, r * .17, r * .14, S.lampOn === false ? '#6c6a62' : '#fff6c8', null); }   // лампа
  else ell(x, 0, -r * .82, r * .2, r * .08, '#2c2d31', ink, S.lw * .6);   // ремешок лампы сзади
};
const coverall = col => (x, B, S, VW) => { const back = VW && VW.view === 'back', w = B.rx * 1.05;
  for (const yy of [B.cy - B.ry * .12, B.cy + B.ry * .5]) { poly(x, [[B.cx - w, yy], [B.cx + w, yy], [B.cx + w, yy + 26], [B.cx - w, yy + 26]], '#b9bcb6', null); }
  poly(x, [[B.cx - w * 1.04, B.cy + B.ry * .74], [B.cx + w * 1.04, B.cy + B.ry * .74], [B.cx + w * 1.04, B.cy + B.ry * .9], [B.cx - w * 1.04, B.cy + B.ry * .9]], '#1e1c1a', null);   // пояс
  if (back) { poly(x, [[B.cx - 40, B.cy + B.ry * .62], [B.cx + 40, B.cy + B.ry * .62], [B.cx + 40, B.cy + B.ry * .98], [B.cx - 40, B.cy + B.ry * .98]], '#2c2d31', S.colors.ink, 4); return; }   // аккумулятор лампы
  const sh = VW ? (VW.facing || 1) * B.rx * (VW.view === 'side' ? .3 : .12) : 0; path(x, [[B.cx + sh, B.cy - B.ry], [B.cx + sh, B.cy + B.ry * .74]], 4, 'rgba(0,0,0,.35)');
  poly(x, [[B.cx - w * .9, B.cy - B.ry * .9], [B.cx - w * .25, B.cy - B.ry * .9], [B.cx - w * .3, B.cy - B.ry * .55], [B.cx - w * .88, B.cy - B.ry * .55]], 'rgba(0,0,0,.12)', null);   // карман
  for (const [dx, dy, r] of [[-.5, -.2, 18], [.4, .25, 24], [-.2, .6, 14]]) ell(x, B.cx + dx * w, B.cy + dy * B.ry, r, r * .7, 'rgba(40,30,20,.25)', null); };   // грязь
const soot = (x, B, S, VW) => {};
export function hank(over = {}) { return toon({ name: 'hank', unit: .00166, skin: '#c99878', hair: '#cfc9bf', top: '#36434e', pants: '#2f3942', shoes: '#241d18', hat: 'P_miner',
  inside: [coverall('#36434e')], face: { stache: true, restMouth: 'flat', restEye: 'lid' }, colors: { stache: '#d6d0c4' }, extra: { helmetCol: '#c9c3b4', lw: 5, toonLw: 4 }, ...over }); }
export function dev(over = {}) { return toon({ name: 'dev', unit: .00158, skin: '#a8764f', hair: '#1d1714', top: '#9c5c2c', pants: '#7d4c28', shoes: '#241d18', hat: 'P_miner',
  inside: [coverall('#9c5c2c')], face: { restMouth: 'smile' }, extra: { helmetCol: '#c9a43a', lw: 5, toonLw: 4 }, ...over }); }
export function mimicOf(make) { const C = make(); const S = C.spec; S.unit *= 1.05; S.mirror = true; S.noBlush = true; S.face = { ...S.face, restEye: 'slit', restMouth: 'grin' }; S.name += '_mimic'; return C; }
export const POV_PRESETS = { hank, dev, rory, ray, dee, tom, theo, theoVest, dana, danaBare, marco, reyes, mia, rosa };
