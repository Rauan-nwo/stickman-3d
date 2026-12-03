// 2D-проба в манере «мультсериал с плоской заливкой и одной тенью» (свои герои). draw(f): 0 состав, 1 мимика, 2 ночной кадр.
const W = 1920, H = 1080;
const cv = document.createElement('canvas'); cv.width = W; cv.height = H; document.body.style.margin = 0; document.body.appendChild(cv);
const ctx = cv.getContext('2d');
const INK = '#2a1e22';
let seed = 1; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const shade = (hex, k) => { let r, g, b; if (hex[0] === '#') { const n = parseInt(hex.slice(1), 16); r = n >> 16; g = (n >> 8) & 255; b = n & 255; } else [r, g, b] = hex.match(/[\d.]+/g).map(Number); const f = v => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(r * .96)},${f(g * .94)},${f(b * 1.04)})`; };

// заливка + одна тень (снизу-справа) + контур
function solid(pathFn, base, opt = {}) {
  const lw = opt.lw ?? 4, sdx = opt.sdx ?? -.09, sdy = opt.sdy ?? -.07, size = opt.size ?? 100;
  ctx.save(); ctx.beginPath(); pathFn(); ctx.fillStyle = opt.flat ? base : (opt.shadow || shade(base, .74)); ctx.fill();
  if (!opt.flat) { ctx.clip(); ctx.translate(sdx * size, sdy * size); ctx.beginPath(); pathFn(); ctx.fillStyle = base; ctx.fill(); }
  ctx.restore();
  if (lw) { ctx.beginPath(); pathFn(); ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.lineJoin = ctx.lineCap = 'round'; ctx.stroke(); }
}
const ell = (x, y, rx, ry, rot = 0) => () => ctx.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot, 0, Math.PI * 2);
function limb(pts, w, col, lw = 4) {   // трубка-конечность с контуром
  const path = () => { ctx.moveTo(pts[0][0], pts[0][1]); if (pts.length === 3) ctx.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); else ctx.lineTo(pts[1][0], pts[1][1]); };
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.beginPath(); path(); ctx.strokeStyle = INK; ctx.lineWidth = w + lw * 2; ctx.stroke();
  ctx.beginPath(); path(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
  ctx.save(); ctx.globalAlpha = .28; ctx.beginPath(); ctx.translate(w * .22, w * .1); path(); ctx.strokeStyle = '#000'; ctx.lineWidth = w * .45; ctx.stroke(); ctx.restore();
}
function line(pts, lw = 4, col = INK) { ctx.beginPath(); ctx.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) ctx.lineTo(...pts[i]); ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke(); }
function curve(a, c, b, lw = 4, col = INK) { ctx.beginPath(); ctx.moveTo(...a); ctx.quadraticCurveTo(...c, ...b); ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.stroke(); }

// ---------- герои (свои) ----------
// shape: круг / треугольник / квадрат — главная форма силуэта
const CAST = {
  rory: { name: 'РОРИ', shape: 'круг', skin: '#f2c6a0', top: '#c9473b', pants: '#5d6b45', shoes: '#6b4a33', hair: '#6e4127', hairStyle: 'tuft', torso: 'round', h: 1, head: .23, freckles: true, hood: true },
  ivy:  { name: 'АЙВИ', shape: 'треугольник', skin: '#8f5b3c', top: '#3e8c86', pants: '#e3b448', shoes: '#3a2f3a', hair: '#231816', hairStyle: 'puff', torso: 'tri', h: 1.02, head: .21, glasses: true },
  theo: { name: 'ТЕО', shape: 'квадрат', skin: '#c99670', top: '#d8a53a', pants: '#5b4434', shoes: '#2f3a44', hair: '#1c1614', hairStyle: 'flat', torso: 'square', h: 1.14, head: .19, backpack: '#4f7d4c' },
  june: { name: 'ДЖУН', shape: 'треугольник вверх', skin: '#f6dac4', top: '#7a5b9f', pants: '#3e3a5a', shoes: '#c9473b', hair: '#8a4b2a', hairStyle: 'bunny', torso: 'tri', h: .9, head: .25, beanie: '#e6a3b6' },
  ray:  { name: 'РЭЙ', shape: 'квадрат', skin: '#e2b08c', top: '#2f3d5c', pants: '#2a2f3d', shoes: '#1d1d22', hair: '#b9b4ac', hairStyle: 'sides', torso: 'square', h: 1.16, head: .19, cap: '#22304d', mustache: true, badge: true },
  dee:  { name: 'ДИ', shape: 'треугольник', skin: '#f0c7a8', top: '#e07a2f', pants: '#3b4660', shoes: '#f0ece2', hair: '#3a2418', hairStyle: 'pony', torso: 'tri', h: 1.04, head: .21 },
  pip:  { name: 'ПИП', shape: 'капля', skin: '#ffdcc6', top: '#8ba3b9', pants: '#45566e', shoes: '#e0d6c4', hair: '#e8c86a', hairStyle: 'bowl', torso: 'round', h: .8, head: .27, sleeves: true },
};
const EXPR = {
  calm:       { brow: [0, 0], lidT: .08, lidB: 0, pupil: 1, mouth: 'smile', eyeY: 1 },
  happy:      { brow: [.15, .15], lidT: 0, lidB: .35, pupil: 1.1, mouth: 'grin', eyeY: 1 },
  suspicious: { brow: [-.35, .1], lidT: .45, lidB: .15, pupil: .9, mouth: 'flat', eyeY: .95, look: .5 },
  scared:     { brow: [.5, .5], lidT: 0, lidB: 0, pupil: .55, mouth: 'wobble', eyeY: 1.12 },
  scream:     { brow: [.6, .6], lidT: 0, lidB: 0, pupil: .4, mouth: 'scream', eyeY: 1.2 },
  determined: { brow: [-.45, -.45], lidT: .3, lidB: 0, pupil: 1, mouth: 'set', eyeY: .95 },
};

function headPath(cx, cy, r, jaw = 1) {
  return () => { ctx.moveTo(cx, cy - r);
    ctx.bezierCurveTo(cx + r * 1.05, cy - r, cx + r * 1.12, cy + r * .15 * jaw, cx + r * .92, cy + r * .6);
    ctx.bezierCurveTo(cx + r * .7, cy + r * 1.02, cx - r * .7, cy + r * 1.02, cx - r * .92, cy + r * .6);
    ctx.bezierCurveTo(cx - r * 1.12, cy + r * .15 * jaw, cx - r * 1.05, cy - r, cx, cy - r); ctx.closePath(); };
}

// голова с лицом; view: 'front' | 'back'; t — поворот -1..1
function drawHead(P, cx, cy, r, ex, o = {}) {
  const t = o.turn || 0, mir = o.mimic ? -1 : 1, E = EXPR[ex] || EXPR.calm, sz = r * 2;
  // волосы сзади
  if (P.hairStyle === 'puff') { seed = 4; for (let i = 0; i < 11; i++) { const a = -Math.PI * .95 + i / 10 * Math.PI * .9 - .05; solid(ell(cx + Math.cos(a) * r * 1.05, cy - r * .15 + Math.sin(a) * r * 1.0, r * .42, r * .4), P.hair, { size: sz, lw: 4 }); } solid(ell(cx, cy - r * .55, r * 1.05, r * .75), P.hair, { size: sz, lw: 0 }); }
  if (P.hairStyle === 'bunny') { for (const sx of [-1, 1]) limb([[cx + sx * r * .85, cy + r * .1], [cx + sx * r * 1.15, cy + r * .9]], r * .28, P.hair); }
  if (P.hairStyle === 'pony' && o.view !== 'back') { limb([[cx + r * .55, cy - r * .55], [cx + r * 1.25, cy - r * .2], [cx + r * 1.15, cy + r * .55]], r * .32, P.hair); }
  if (P.hood) solid(ell(cx, cy + r * .85, r * .95, r * .35), shade(P.top, .85), { size: sz });
  // уши
  if (o.view !== 'back') for (const sx of [-1, 1]) solid(ell(cx + sx * r * 1.0 + t * r * .2, cy + r * .12, r * .17, r * .22), P.skin, { size: sz, lw: 4 });
  solid(headPath(cx, cy, r), P.skin, { size: sz, lw: 4.5 });
  const fx = cx + t * r * .28;
  if (o.view === 'back') { drawHair(P, cx, cy, r, mir, true); return; }
  // румянец, веснушки
  if (!o.mimic) { ctx.save(); ctx.globalAlpha = .35; ctx.fillStyle = '#ef7d7d'; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(fx + sx * r * .55, cy + r * .38, r * .16, r * .09, 0, 0, 7); ctx.fill(); } ctx.restore(); }
  if (P.freckles) { ctx.fillStyle = '#a8603e'; seed = 9; for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(fx + sx * r * (.42 + rnd() * .25), cy + r * (.28 + rnd() * .12), r * .022, 0, 7); ctx.fill(); } }
  // глаза
  const ey = cy - r * .02, erx = r * .26, ery = r * .31 * E.eyeY;
  for (const sx of [-1, 1]) {
    const ex0 = fx + sx * r * .29;
    solid(ell(ex0, ey, erx, ery), '#fbf8f1', { flat: true, lw: 4, size: sz });
    // зрачок
    const look = (E.look || 0) * sx * 0 + (o.look ?? (E.look || 0)) * erx * .45 + t * erx * .25;
    ctx.fillStyle = INK; ctx.beginPath();
    if (o.mimic) ctx.ellipse(ex0 + look, ey + ery * .05, r * .025, r * .1, 0, 0, 7);
    else ctx.arc(ex0 + look, ey + ery * .08, r * .075 * E.pupil, 0, 7);
    ctx.fill();
    if (!o.mimic && E.pupil > .5) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex0 + look + r * .025, ey + ery * .02, r * .022, 0, 7); ctx.fill(); }
    // веки (цвет кожи сверху/снизу)
    ctx.save(); ctx.beginPath(); ell(ex0, ey, erx, ery)(); ctx.clip(); ctx.fillStyle = P.skin;
    const bl = Math.max(E.lidT, o.blink || 0);
    if (o.blink > .02) { ctx.beginPath(); ctx.rect(ex0 - erx * 1.2, ey - ery * 1.1, erx * 2.4, ery * 2.2 * o.blink); ctx.fill(); }
    if (E.lidT) { ctx.beginPath(); ctx.rect(ex0 - erx * 1.2, ey - ery * 1.1, erx * 2.4, ery * 2 * E.lidT + (E.brow[0] < 0 ? 0 : 0)); ctx.fill(); }
    if (E.lidB) { ctx.beginPath(); ctx.ellipse(ex0, ey + ery * 1.25, erx * 1.3, ery * (E.lidB * 1.4 + .1), 0, 0, 7); ctx.fill(); }
    ctx.restore();
    if (o.blink > .02) line([[ex0 - erx * 1.02, ey - ery + ery * 2.2 * Math.min(1, o.blink)], [ex0 + erx * 1.02, ey - ery + ery * 2.2 * Math.min(1, o.blink)]], 4);
    if (E.lidT) line([[ex0 - erx * 1.02, ey - ery + ery * 2 * E.lidT], [ex0 + erx * 1.02, ey - ery + ery * 2 * E.lidT]], 4);
    if (E.lidB) curve([ex0 - erx * .95, ey + ery * .55], [ex0, ey + ery * (.55 - E.lidB)], [ex0 + erx * .95, ey + ery * .55], 4);
    ctx.beginPath(); ell(ex0, ey, erx, ery)(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    // бровь: brow[0] — внутренний край вверх(+)/вниз(-), brow[1] — внешний
    const by = ey - ery - r * .1, bi = E.brow[0] * r * .2, bo = E.brow[1] * r * .1;
    line([[ex0 - sx * erx * .8, by - bi], [ex0 + sx * erx * .9, by - bo - r * .03]], r * .075, P.hairStyle === 'bowl' ? shade(P.hair, .7) : P.hair === '#231816' ? '#231816' : shade(P.hair, .85));
  }
  // очки
  if (P.glasses) { for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(fx + sx * r * .29, ey, r * .34, 0, 7); ctx.lineWidth = r * .07; ctx.strokeStyle = INK; ctx.stroke(); } line([[fx - r * .05, ey - r * .05], [fx + r * .05, ey - r * .05]], r * .06); }
  // нос
  curve([fx + r * .02, cy + r * .2], [fx + r * .14 + t * r * .08, cy + r * .28], [fx - r * .03, cy + r * .34], 4);
  // рот
  const my = cy + r * .55, mw = r * .3;
  if ((o.talk || 0) > .06) { const k = o.talk, wd = mw * (o.mimic ? 1.9 : (E.mouth === 'wobble' || E.mouth === 'scream' ? .8 : 1)), ht = r * (.06 + .3 * k);
    solid(() => { ctx.moveTo(fx - wd, my - r * .03); ctx.quadraticCurveTo(fx, my - r * .03 - (o.mimic ? r * .06 : 0), fx + wd, my - r * .03); ctx.quadraticCurveTo(fx + wd * .8, my + ht, fx, my + ht * 1.05); ctx.quadraticCurveTo(fx - wd * .8, my + ht, fx - wd, my - r * .03); }, '#3e1520', { flat: true, lw: 4.5, size: sz });
    if (ht > r * .14) { ctx.fillStyle = '#d76a7a'; ctx.beginPath(); ctx.ellipse(fx, my + ht * .75, wd * .45, ht * .22, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#fbf8f1'; if (o.mimic) { for (let i = -5; i <= 5; i++) { ctx.beginPath(); ctx.rect(fx + i * wd * .16 - wd * .05, my - r * .02, wd * .1, r * .06); ctx.fill(); } } else { ctx.beginPath(); ctx.rect(fx - wd * .6, my - r * .02, wd * 1.2, r * .045); ctx.fill(); }
  } else
  if (E.mouth === 'smile') { if (o.mimic) { solid(() => { ctx.moveTo(fx - mw * 2, my - r * .12); ctx.quadraticCurveTo(fx, my + r * .4, fx + mw * 2, my - r * .12); ctx.quadraticCurveTo(fx, my + r * .12, fx - mw * 2, my - r * .12); }, '#4a1b26', { flat: true, lw: 4, size: sz });
      ctx.fillStyle = '#fbf8f1'; for (let i = -5; i <= 5; i++) { ctx.beginPath(); ctx.rect(fx + i * mw * .3 - mw * .1, my - r * .02 + Math.abs(i) * -r * .018, mw * .2, r * .07); ctx.fill(); } }
    else curve([fx - mw, my], [fx, my + r * .2], [fx + mw * 1.05, my - r * .04], 4.5); }
  if (E.mouth === 'grin') solid(() => { ctx.moveTo(fx - mw * 1.2, my - r * .06); ctx.quadraticCurveTo(fx, my + r * .42, fx + mw * 1.2, my - r * .06); ctx.closePath(); }, '#4a1b26', { flat: true, lw: 4.5, size: sz });
  if (E.mouth === 'grin') { ctx.fillStyle = '#fbf8f1'; ctx.beginPath(); ctx.rect(fx - mw * .9, my - r * .04, mw * 1.8, r * .08); ctx.fill(); ctx.fillStyle = '#d76a7a'; ctx.beginPath(); ctx.ellipse(fx, my + r * .2, mw * .5, r * .07, 0, 0, 7); ctx.fill(); }
  if (E.mouth === 'flat') line([[fx - mw * .7, my + r * .05], [fx + mw * .8, my]], 4.5);
  if (E.mouth === 'set') curve([fx - mw * .8, my + r * .06], [fx, my - r * .02], [fx + mw * .8, my + r * .06], 4.5);
  if (E.mouth === 'wobble') line([[fx - mw * .9, my + r * .06], [fx - mw * .45, my - r * .02], [fx, my + r * .06], [fx + mw * .45, my - r * .02], [fx + mw * .9, my + r * .06]], 4.5);
  if (E.mouth === 'scream') { solid(() => { ctx.moveTo(fx - mw * .9, my - r * .12); ctx.lineTo(fx + mw * .9, my - r * .12); ctx.quadraticCurveTo(fx + mw * 1.1, my + r * .55, fx, my + r * .6); ctx.quadraticCurveTo(fx - mw * 1.1, my + r * .55, fx - mw * .9, my - r * .12); }, '#3e1520', { flat: true, lw: 4.5, size: sz });
    ctx.fillStyle = '#d76a7a'; ctx.beginPath(); ctx.ellipse(fx, my + r * .45, mw * .55, r * .1, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#fbf8f1'; ctx.fillRect(fx - mw * .8, my - r * .1, mw * 1.6, r * .07); }
  drawHair(P, cx, cy, r, mir, false, t);
  if (P.mustache) solid(() => { ctx.moveTo(fx - r * .32, cy + r * .48); ctx.quadraticCurveTo(fx - r * .2, cy + r * .3, fx, cy + r * .4); ctx.quadraticCurveTo(fx + r * .2, cy + r * .3, fx + r * .32, cy + r * .48); ctx.quadraticCurveTo(fx, cy + r * .5, fx - r * .32, cy + r * .48); }, P.hair, { size: sz, lw: 4 });
  if (P.cap) { solid(() => { ctx.moveTo(cx - r * 1.02, cy - r * .42); ctx.bezierCurveTo(cx - r * 1.0, cy - r * 1.35, cx + r * 1.0, cy - r * 1.35, cx + r * 1.02, cy - r * .42); ctx.closePath(); }, P.cap, { size: sz, lw: 4.5 });
    solid(() => { ctx.moveTo(cx - r * 1.05, cy - r * .42); ctx.quadraticCurveTo(cx + t * r * .3, cy - r * .2, cx + r * 1.05, cy - r * .42); ctx.quadraticCurveTo(cx + t * r * .3, cy - r * .32, cx - r * 1.05, cy - r * .42); }, '#14141a', { size: sz, lw: 4 });
    solid(ell(cx, cy - r * .78, r * .14, r * .11), '#d9b24a', { size: sz, lw: 3 }); }
}

function drawHair(P, cx, cy, r, mir, back, t = 0) {
  const sz = r * 2, hx = x => cx + (x - cx) * mir;
  if (P.hairStyle === 'tuft') solid(() => { ctx.moveTo(hx(cx - r * 1.02), cy - r * .05);
      ctx.bezierCurveTo(hx(cx - r * 1.12), cy - r * 1.42, hx(cx + r * 1.12), cy - r * 1.42, hx(cx + r * 1.02), cy - r * .1);
      if (back) { ctx.bezierCurveTo(hx(cx + r * 1.0), cy + r * .85, hx(cx - r * 1.0), cy + r * .85, hx(cx - r * 1.02), cy - r * .05); return; }
      const z = [[.75, -.35], [.55, -.5], [.35, -.32], [.12, -.52], [-.1, -.3], [-.32, -.5], [-.55, -.32], [-.78, -.45]];
      for (const [x, y] of z) ctx.lineTo(hx(cx + x * r), cy + y * r); ctx.closePath(); }, P.hair, { size: sz, lw: 4.5 });
  if (P.hairStyle === 'tuft') solid(() => { ctx.moveTo(hx(cx - r * .1), cy - r * .95); ctx.quadraticCurveTo(hx(cx - r * .05), cy - r * 1.45, hx(cx + r * .35), cy - r * 1.35); ctx.quadraticCurveTo(hx(cx + r * .1), cy - r * 1.25, hx(cx + r * .18), cy - r * .95); }, P.hair, { size: sz, lw: 4.5 });
  if (P.hairStyle === 'puff' && !back) solid(() => { ctx.moveTo(cx - r * .98, cy - r * .1); ctx.bezierCurveTo(cx - r * 1.05, cy - r * 1.38, cx + r * 1.05, cy - r * 1.38, cx + r * .98, cy - r * .1); ctx.bezierCurveTo(cx + r * .7, cy - r * .55, cx + r * .2, cy - r * .62, cx - r * .1, cy - r * .5); ctx.bezierCurveTo(cx - r * .4, cy - r * .62, cx - r * .8, cy - r * .5, cx - r * .98, cy - r * .1); }, P.hair, { size: sz, lw: 4.5 });
  if (P.hairStyle === 'flat') solid(() => { ctx.moveTo(cx - r * 1.0, cy - r * .2); ctx.lineTo(cx - r * 1.0, cy - r * 1.02); ctx.quadraticCurveTo(cx - r * 1.0, cy - r * 1.12, cx - r * .85, cy - r * 1.12); ctx.lineTo(cx + r * .85, cy - r * 1.12); ctx.quadraticCurveTo(cx + r * 1.0, cy - r * 1.12, cx + r * 1.0, cy - r * 1.02); ctx.lineTo(cx + r * 1.0, cy - r * .2); ctx.lineTo(cx + r * .85, cy - r * .55); ctx.lineTo(cx - r * .85, cy - r * .55); ctx.closePath(); }, P.hair, { size: sz, lw: 4.5 });
  if (P.hairStyle === 'bowl') solid(() => { ctx.moveTo(cx - r * 1.12, cy + r * .25); ctx.bezierCurveTo(cx - r * 1.22, cy - r * 1.48, cx + r * 1.22, cy - r * 1.48, cx + r * 1.12, cy + r * .25); ctx.lineTo(cx + r * .85, cy + r * .25); ctx.lineTo(cx + r * .8, cy - r * .3); for (let i = 7; i >= -7; i--) ctx.lineTo(cx + i * r * .11, cy - r * (i % 2 ? .3 : .36)); ctx.lineTo(cx - r * .85, cy + r * .25); ctx.closePath(); }, P.hair, { size: sz, lw: 4.5 });
  if (P.hairStyle === 'sides') for (const sx of [-1, 1]) solid(ell(cx + sx * r * .9, cy - r * .15, r * .16, r * .32), P.hair, { size: sz, lw: 4 });
  if (P.hairStyle === 'pony') solid(() => { ctx.moveTo(cx - r * 1.0, cy - r * .05); ctx.bezierCurveTo(cx - r * 1.12, cy - r * 1.42, cx + r * 1.12, cy - r * 1.42, cx + r * 1.0, cy - r * .05); ctx.quadraticCurveTo(cx + r * .6, cy - r * .62, cx - r * .1, cy - r * .58); ctx.quadraticCurveTo(cx - r * .7, cy - r * .5, cx - r * 1.0, cy - r * .05); }, P.hair, { size: sz, lw: 4.5 });
  if (P.hairStyle === 'bunny') { for (const sx of [-1, 1]) solid(() => { ctx.moveTo(cx + sx * r * .35, cy - r * .85); ctx.bezierCurveTo(cx + sx * r * .3, cy - r * 2.0, cx + sx * r * 1.05, cy - r * 2.1, cx + sx * r * .85, cy - r * .7); }, P.beanie, { size: sz, lw: 4.5 });
    for (const sx of [-1, 1]) solid(ell(cx + sx * r * .58, cy - r * 1.32, r * .1, r * .3, sx * -.25), '#f6d3dd', { flat: true, lw: 0 });
    solid(() => { ctx.moveTo(cx - r * 1.08, cy - r * .2); ctx.bezierCurveTo(cx - r * 1.16, cy - r * 1.48, cx + r * 1.16, cy - r * 1.48, cx + r * 1.08, cy - r * .2); ctx.quadraticCurveTo(cx, cy - r * .42, cx - r * 1.08, cy - r * .2); }, P.beanie, { size: sz, lw: 4.5 });
    line([[cx - r * 1.04, cy - r * .32], [cx + r * 1.04, cy - r * .32]], 3, shade(P.beanie, .7)); }
}

// фигура целиком. x — центр, fy — линия пола, s — рост в px
const POSES = { down: [.07, .25], wave: [.2, -.2], hips: [.17, .08, 'hip'], phone: [-.02, .06, 'front'], up: [.14, -.12], face: [.06, -.05, 'front'], point: [.3, -.02], shy: [.0, .12, 'front'] };
function figure(P, x, fy, s, ex, o = {}) {
  s *= P.h; const r = s * P.head, hy = fy - s + r, neckY = hy + r * .92, tb = neckY + s * .3, tw = s * (P.torso === 'square' ? .3 : .26);
  const legTop = tb - s * .03, footY = fy - s * .025;
  if (P.backpack) solid(() => ctx.roundRect(x - tw * .55, neckY + s * .02, tw * 1.1, s * .26, s * .04), P.backpack, { size: s * .3 });
  // ноги
  for (const sx of [-1, 1]) { limb([[x + sx * tw * .22, legTop], [x + sx * tw * .24, footY - s * .02]], s * .065, P.pants); }
  for (const sx of [-1, 1]) { const fx0 = x + sx * tw * .24 + sx * s * .02; solid(() => { ctx.moveTo(fx0 - s * .065, footY + s * .022); ctx.quadraticCurveTo(fx0 - s * .07, footY - s * .045, fx0, footY - s * .045); ctx.quadraticCurveTo(fx0 + s * .075, footY - s * .04, fx0 + s * .072, footY + s * .022); ctx.closePath(); }, P.shoes, { size: s * .1 }); line([[fx0 - s * .062, footY + s * .012], [fx0 + s * .068, footY + s * .012]], 3, '#f1e8d8'); }
  // руки за туловищем? — сначала туловище
  const torso = P.torso === 'round' ? () => ctx.ellipse(x, (neckY + tb) / 2 + s * .02, tw * .62, (tb - neckY) * .58, 0, 0, 7)
    : P.torso === 'tri' ? () => { ctx.moveTo(x - tw * .33, neckY); ctx.lineTo(x + tw * .33, neckY); ctx.quadraticCurveTo(x + tw * .5, (neckY + tb) / 2, x + tw * .62, tb); ctx.quadraticCurveTo(x, tb + s * .03, x - tw * .62, tb); ctx.quadraticCurveTo(x - tw * .5, (neckY + tb) / 2, x - tw * .33, neckY); }
    : () => ctx.roundRect(x - tw * .55, neckY - s * .005, tw * 1.1, tb - neckY + s * .01, s * .045);
  const sh = [-1, 1].map(sx => [x + sx * tw * (P.torso === 'tri' ? .36 : .45), neckY + s * .045]);
  const arm = (sx, pose) => { const [dx, dy, mode] = POSES[pose || 'down'], S = sh[sx < 0 ? 0 : 1];
    const Hd = mode === 'front' ? [x + sx * s * .05 + dx * s, neckY + s * (.1 + dy)] : mode === 'hip' ? [x + sx * tw * .6, tb - s * .05] : [S[0] + sx * dx * s, S[1] + dy * s + s * .02];
    const E = mode === 'hip' ? [S[0] + sx * s * .17, (S[1] + Hd[1]) / 2] : [(S[0] + Hd[0]) / 2 + sx * s * .05, (S[1] + Hd[1]) / 2 + s * .02];
    return { S, E, Hd }; };
  const arms = [arm(-1, o.armL), arm(1, o.armR)];
  solid(torso, P.top, { size: s * .35, lw: 4.5 });
  if (P.torso === 'round' && P.hood) { line([[x - s * .02, neckY + s * .03], [x - s * .02, neckY + s * .12]], 3.5); line([[x + s * .03, neckY + s * .03], [x + s * .03, neckY + s * .1]], 3.5); }
  if (P.torso === 'square') { line([[x - tw * .4, tb - s * .03], [x + tw * .4, tb - s * .03]], 3, shade(P.top, .7)); }
  if (P.badge) { solid(ell(x - tw * .25, neckY + s * .08, s * .018, s * .022), '#d9b24a', { size: s * .05, lw: 3 }); line([[x, neckY], [x, tb - s * .01]], 2.5, 'rgba(0,0,0,.35)'); }
  if (P.backpack) for (const sx of [-1, 1]) line([[x + sx * tw * .35, neckY + s * .01], [x + sx * tw * .4, neckY + s * .2]], s * .025, shade(P.backpack, .8));
  for (const [i, a] of arms.entries()) { const sx = i ? 1 : -1;
    limb([a.S, a.E, a.Hd], s * (P.sleeves ? .075 : .055), P.top);
    if (o.phone && i === 1) { solid(() => ctx.roundRect(a.Hd[0] - s * .035, a.Hd[1] - s * .08, s * .07, s * .12, s * .012), '#2d2f3a', { size: s * .1, flat: true }); }
    if (!P.sleeves || o.armR) solid(ell(a.Hd[0], a.Hd[1], s * .036, s * .04), P.skin, { size: s * .08, lw: 4 });
  }
  drawHead(P, x, hy, r, ex, { ...o, view: o.view });
  return { r, hy };
}

// ---------- фон «бумага» ----------
function paperBG(top = '#efe4cf', bot = '#d8c6a6') {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  grain(.05);
}
function grain(a) { seed = 3; ctx.save(); for (let i = 0; i < 26000; i++) { ctx.globalAlpha = a * rnd(); ctx.fillStyle = rnd() < .5 ? '#000' : '#fff'; ctx.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 2, 1 + rnd() * 2); } ctx.restore(); }
function label(txt, x, y, size = 30, col = INK) { ctx.font = `bold ${size}px "Segoe UI", Arial`; ctx.textAlign = 'center'; ctx.fillStyle = col; ctx.fillText(txt, x, y); }

// ---------- кадры ----------
function sheetCast() {
  paperBG();
  label('ПРОБА 2D · СОСТАВ', W / 2, 70, 38);
  const order = location.search.includes('e001') ? [['ray', 'down', 'hips', 'calm'], ['rory', 'down', 'wave', 'happy'], ['dee', 'hips', 'wave', 'happy'], ['ray', 'face', 'face', 'scared'], ['dee', 'up', 'up', 'scared']] : [['theo', 'down', 'hips', 'calm'], ['ivy', 'hips', 'phone', 'suspicious'], ['rory', 'down', 'wave', 'happy'], ['june', 'up', 'up', 'scared'], ['pip', 'shy', 'shy', 'calm']];
  order.forEach(([k, al, ar, ex], i) => { const x = 230 + i * 365, fy = 900; ctx.save(); ctx.globalAlpha = .18; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(x, fy, 120, 18, 0, 0, 7); ctx.fill(); ctx.restore();
    figure(CAST[k], x, fy, 640, ex, { armL: al, armR: ar, phone: ar === 'phone' }); label(CAST[k].name, x, 970, 34); label(CAST[k].shape, x, 1010, 22, '#6d5a52'); });
}
function sheetFaces() {
  paperBG('#e9eef0', '#c9d3d6');
  label('МИМИКА РОРИ  ·  и мимик-копия (найди ошибки)', W / 2, 70, 36);
  const list = ['calm', 'happy', 'suspicious', 'scared', 'scream', 'determined'];
  const ru = { calm: 'спокоен', happy: 'рад', suspicious: 'подозревает', scared: 'страх', scream: 'крик', determined: 'решимость' };
  list.forEach((ex, i) => { const x = 175 + (i % 3) * 400, y = 300 + Math.floor(i / 3) * 420; drawHead(CAST.rory, x, y, 135, ex, { turn: i === 2 ? .4 : i === 3 ? -.25 : 0 }); label(ru[ex], x, y + 225, 28); });
  // мимик
  ctx.save(); ctx.fillStyle = 'rgba(30,20,40,.08)'; ctx.fillRect(1330, 140, 520, 860); ctx.restore();
  drawHead(CAST.rory, 1590, 420, 190, 'calm', { mimic: true });
  label('МИМИК', 1590, 720, 40, '#7a1f2a');
  ['зрачки — щели, нет бликов', 'чуб зачёсан в другую сторону', 'улыбка слишком широкая, зубы', 'нет румянца'].forEach((t, i) => label('· ' + t, 1590, 790 + i * 44, 26, '#3b2a30'));
}
function sceneNight() {
  const vp = [930, 455], f = 760, P = (x, y, z) => [vp[0] + x * f / z, vp[1] + y * f / z];
  const quad = (a, b, c, d, col, lw = 2.5) => { ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c); ctx.lineTo(...d); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke(); } };
  ctx.fillStyle = '#d9cdb5'; ctx.fillRect(0, 0, W, H);
  const zN = .6, zF = 22, wx = 2.1, fl = 1.45, ce = -1.9;
  // потолок, пол, стены
  quad(P(-wx, ce, zN), P(wx, ce, zN), P(wx, ce, zF), P(-wx, ce, zF), '#cfc6b4', 0);
  quad(P(-wx, fl, zN), P(wx, fl, zN), P(wx, fl, zF), P(-wx, fl, zF), '#e6dcc6', 0);
  for (let z = .6; z < zF; z *= 1.16) for (let i = -4; i < 4; i++) if ((i + Math.round(Math.log(z) / Math.log(1.16))) % 2 === 0) quad(P(i * wx / 4, fl, z), P((i + 1) * wx / 4, fl, z), P((i + 1) * wx / 4, fl, z * 1.16), P(i * wx / 4, fl, z * 1.16), '#4f7f7a', 0);
  for (const sx of [-1, 1]) { quad(P(sx * wx, ce, zN), P(sx * wx, ce, zF), P(sx * wx, .1, zF), P(sx * wx, .1, zN), '#e9dcbf', 0); quad(P(sx * wx, .1, zN), P(sx * wx, .1, zF), P(sx * wx, fl, zF), P(sx * wx, fl, zN), '#5e8f8f', 0); }
  // торец: дверь и EXIT
  quad(P(-wx, ce, zF), P(wx, ce, zF), P(wx, fl, zF), P(-wx, fl, zF), '#e3d6ba', 2);
  quad(P(-.9, -.6, zF), P(.9, -.6, zF), P(.9, fl, zF), P(-.9, fl, zF), '#6f7d8c', 2);
  // шкафчики
  for (const sx of [-1, 1]) for (let z = 1.2; z < 19; z += .62) { if (z > 6.6 && z < 8.2) continue; const k = Math.floor(z / 2.5) % 3 === 1 ? '#c8574a' : '#d9a83a', x0 = sx * (wx - .02), y0 = -.75;
    quad(P(x0, y0, z), P(x0, y0, z + .6), P(x0, fl - .05, z + .6), P(x0, fl - .05, z), k, z < 6 ? 2.5 : 1.5);
    for (let v = 0; v < 4; v++) { const yy = y0 + .12 + v * .07; line([P(x0, yy, z + .18), P(x0, yy, z + .42)], Math.max(1, 6 / z), 'rgba(40,25,20,.55)'); } }
  // приоткрытый шкафчик слева (там прячется настоящая Айви)
  quad(P(-wx + .02, -.75, 6.6), P(-wx + .65, -.75, 6.9), P(-wx + .65, fl - .05, 6.9), P(-wx + .02, fl - .05, 6.6), '#c99a34', 2.5);
  // плакат
  quad(P(wx - .01, -1.35, 3.0), P(wx - .01, -1.35, 3.8), P(wx - .01, -.85, 3.8), P(wx - .01, -.85, 3.0), '#3f6fa6', 2);
  // герои
  const ivyZ = 7.2, [ix, iy] = P(.25, fl, ivyZ);
  figure(CAST.ivy, ix, iy, 1.62 * f / ivyZ, 'calm', { mimic: true, armL: 'down', armR: 'down' });
  const [px, py] = P(-wx + .35, fl, 6.75); figure(CAST.ivy, px, py, 1.62 * f / 6.75, 'scared', { armL: 'face', armR: 'face', turn: .5 });
  // свет: темнота + фонарик + EXIT
  const L = document.createElement('canvas'); L.width = W; L.height = H; const l = L.getContext('2d');
  l.fillStyle = '#28305a'; l.fillRect(0, 0, W, H); l.globalCompositeOperation = 'lighter';
  const g1 = l.createRadialGradient(ix, iy - 120, 20, ix, iy - 80, 420); g1.addColorStop(0, 'rgba(255,236,190,.95)'); g1.addColorStop(.55, 'rgba(230,190,120,.45)'); g1.addColorStop(1, 'rgba(0,0,0,0)'); l.fillStyle = g1; l.fillRect(0, 0, W, H);
  const [ex, ey] = P(0, -.9, zF); const g2 = l.createRadialGradient(ex, ey, 2, ex, ey, 160); g2.addColorStop(0, 'rgba(90,255,140,.9)'); g2.addColorStop(1, 'rgba(0,0,0,0)'); l.fillStyle = g2; l.fillRect(0, 0, W, H);
  const g3 = l.createLinearGradient(W, H, ix, iy - 100); g3.addColorStop(0, 'rgba(255,230,180,.35)'); g3.addColorStop(1, 'rgba(255,230,180,.05)'); l.fillStyle = g3; l.beginPath(); l.moveTo(W * .82, H); l.lineTo(ix - 260, iy - 330); l.lineTo(ix + 300, iy - 330); l.lineTo(W, H * .78); l.fill();
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(L, 0, 0); ctx.restore();
  // EXIT поверх
  ctx.fillStyle = '#3cf08a'; ctx.font = 'bold 22px Arial'; ctx.textAlign = 'center'; ctx.fillText('EXIT', ex, ey + 8);
  // глаза мимика отражают свет (неправильная деталь)
  for (const sx of [-1, 1]) { const rr = 1.62 * f / ivyZ * CAST.ivy.h * CAST.ivy.head; ctx.fillStyle = 'rgba(255,250,210,.95)'; ctx.beginPath(); ctx.arc(ix + sx * rr * .29, iy - 1.62 * f / ivyZ * CAST.ivy.h + rr - rr * .02, rr * .05, 0, 7); ctx.fill(); }
  // Рори со спины на переднем плане, с телефоном
  ctx.save(); ctx.filter = 'brightness(.42) saturate(.8)'; figure(CAST.rory, 1500, 1330, 900, 'calm', { view: 'back', armL: 'down', armR: 'down' }); ctx.restore();
  const g4 = ctx.createRadialGradient(1640, 900, 5, 1640, 900, 120); g4.addColorStop(0, 'rgba(255,245,220,.9)'); g4.addColorStop(1, 'rgba(255,245,220,0)'); ctx.fillStyle = g4; ctx.fillRect(1500, 760, 300, 300);
  // туман + виньетка + зерно
  const v = ctx.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .95); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(5,6,20,.6)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  grain(.06);
}

window.FPS = 30; window.FRAMES = 3;
window.draw = f => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); [sheetCast, sheetFaces, sceneNight][f](); };
if (!location.search.includes('render')) window.draw(Number(new URLSearchParams(location.search).get('f') || 0));
