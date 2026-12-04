// POV kit / hands.js — руки героя-зрителя: рисунок на полноэкранном холсте, параметрическая кисть, предплечье от нижнего угла кадра.
// Правила (ресёрч 2026-12-04: руководство по анимации от первого лица MoCap Online, урок Proko по мультяшным кистям, образец Рауана — обложка E001):
//   • руки входят снизу по краям, предплечье идёт под углом к центру и сужается к запястью (ближе к камере — крупнее);
//   • кисть ставится туда, где на экране предмет (at — доли кадра), а не в центр;
//   • пальцы ≈ ладонь по длине, кончики толще оснований, большой палец «лопаткой», костяшки — пара штрихов;
//   • руки дышат (0.25 Гц), дрожат при страхе, отстают при повороте головы; появляются снизу и садятся с лёгким перелётом.
// Позы — числа (сгиб каждого пальца 0…1, большой палец 0…1, разведение), поэтому одна поза плавно перетекает в другую.
const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const dk = (hex, k) => { const n = parseInt(hex.slice(1), 16); return `rgb(${Math.round((n >> 16) * k)},${Math.round(((n >> 8) & 255) * k)},${Math.round((n & 255) * k)})`; };

// view: 'back' — тыльная сторона (смотришь на свои руки, вытянутые вперёд), 'palm' — ладонь к себе
export const POSES = {
  open:   { curl: [0, 0, 0, 0], thumb: 0, spread: 1, view: 'back' },        // раскрытая ладонь: толкать, упереться в стекло, «стой»
  relax:  { curl: [.28, .22, .25, .34], thumb: .25, spread: .55, view: 'back' },   // расслабленная
  grip:   { curl: [.82, .86, .86, .82], thumb: .75, spread: .25, view: 'back' },   // держит ручку, перила, ткань
  fist:   { curl: [1, 1, 1, 1], thumb: 1, spread: .1, view: 'back' },
  point:  { curl: [0, 1, 1, 1], thumb: .9, spread: .2, view: 'back' },      // указательный
  pinch:  { curl: [.55, .9, .95, .95], thumb: .55, spread: .2, view: 'back' },     // щепоть: скотч, спичка, кнопка
  palm:   { curl: [.08, .04, .06, .1], thumb: 0, spread: .8, view: 'palm' },      // смотрит на свою ладонь
  cup:    { curl: [.4, .4, .42, .46], thumb: .35, spread: .35, view: 'palm' },    // ладонь лодочкой: вода, предмет на ладони
  count1: { curl: [0, 1, 1, 1], thumb: 1, spread: .2, view: 'palm' }, count2: { curl: [0, 0, 1, 1], thumb: 1, spread: .5, view: 'palm' }, count3: { curl: [0, 0, 0, 1], thumb: 1, spread: .6, view: 'palm' },
  count4: { curl: [0, 0, 0, 0], thumb: 1, spread: .7, view: 'palm' }, count5: { curl: [0, 0, 0, 0], thumb: 0, spread: 1, view: 'palm' },
  thumbUp: { curl: [1, 1, 1, 1], thumb: -1, spread: .1, view: 'back' },
  // вид ребром: ладони смотрят друг на друга (держит предмет двумя руками, берёт коробку, «вот такой ширины»)
  edge:     { curl: [.1, .1, .12, .16], thumb: .1, spread: .3, view: 'side' },
  edgeGrip: { curl: [.7, .72, .74, .76], thumb: .6, spread: .2, view: 'side' },
  claw:   { curl: [.5, .46, .48, .55], thumb: .3, spread: .9, view: 'back' },       // тянется схватить: пальцы полусогнуты и разведены
};
const BASE = [[-69, 108, -15], [-23, 130, -5], [23, 124, 5], [67, 96, 16]];   // палец: x основания, длина, наклон при полном разведении (град)

// одна кисть в локальных координатах: запястье в (0, 0), пальцы вверх (−y). side: −1 левая, +1 правая (зеркало)
export function drawHand(g, P, { skin = '#f4a868', ink = '#231a20', side = -1 } = {}) {
  if (P.view === 'side') return drawEdge(g, P, { skin, ink, side });
  const palmV = P.view === 'palm', OL = 20, col = palmV ? skin : skin, shade = dk(skin, .8), th = (palmV ? -1 : 1);   // большой палец: у тыльной стороны — к центру кадра, у ладони — наружу
  g.save(); if (side > 0) g.scale(-1, 1); g.lineCap = 'round'; g.lineJoin = 'round';
  const seg = (a, b, w, c) => { g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
  const palm = () => { g.beginPath(); g.roundRect(-102, -196, 204, 196, 78); };
  palm(); g.lineWidth = OL; g.strokeStyle = ink; g.stroke(); palm(); g.fillStyle = col; g.fill();
  // большой палец «лопаткой»: thumb 0 — отведён в сторону, до .8 — прижимается к боку ладони (держит), > .8 — лежит поперёк пальцев (кулак), −1 — вверх
  const tk = P.thumb, across = tk > .8, up = tk < 0, k8 = clamp(tk / .8);
  const ta = (up ? 6 : lerp(58, 84, k8)) * Math.PI / 180, tl = up ? 108 : lerp(86, 52, k8);
  const tb = across ? [th * 56, -116] : up ? [th * 112, -112] : [th * 88, lerp(-98, -74, k8)], tt = across ? [th * -20, -134] : [tb[0] + th * Math.sin(ta) * tl, tb[1] - Math.cos(ta) * tl];
  const thumbDraw = () => { seg(tb, tt, 56 + OL, ink); g.beginPath(); g.arc(tt[0], tt[1], 32 + OL / 2, 0, 7); g.fillStyle = ink; g.fill(); seg(tb, tt, 56, col); g.beginPath(); g.arc(tt[0], tt[1], 32, 0, 7); g.fillStyle = col; g.fill(); };
  if (!across) thumbDraw();
  // пальцы: длина убывает со сгибом; согнутый палец — короткая фаланга с подушечкой и складкой
  const F = BASE.map(([bx, len, ang], i) => { const c = clamp(P.curl[i]), a = ang * P.spread * Math.PI / 180, L = len * lerp(1, .36, c) * (1 - .3 * (P.fore || 0)), b = [bx, -190], t = [bx + Math.sin(a) * L, -190 - Math.cos(a) * L]; return { b, t, c, w: 56 }; });
  for (const f of F) { seg(f.b, f.t, f.w + OL, ink); g.beginPath(); g.arc(f.t[0], f.t[1], f.w * .54 + OL / 2, 0, 7); g.fillStyle = ink; g.fill(); seg(f.b, f.t, f.w, col); g.beginPath(); g.arc(f.t[0], f.t[1], f.w * .54, 0, 7); g.fillStyle = col; g.fill(); }
  g.beginPath(); g.roundRect(-92, -176, 184, 160, 66); g.fillStyle = col; g.fill();                                          // ладонь закрывает основания
  if (!across) { g.beginPath(); g.ellipse(tb[0] - th * 14, tb[1] + (up ? 20 : 4), 30, 27, 0, 0, 7); g.fill(); }                                   // основание большого пальца сливается с ладонью
  g.strokeStyle = shade; g.lineWidth = 6;
  for (let i = 0; i < 3; i++) { const x = (F[i].b[0] + F[i + 1].b[0]) / 2; g.beginPath(); g.moveTo(x, -182); g.lineTo(x, -160); g.stroke(); }   // складки между пальцами
  for (const f of F) { if (f.c > .5) { g.beginPath(); g.moveTo(f.t[0] - 20, f.t[1] + 6); g.quadraticCurveTo(f.t[0], f.t[1] + 18, f.t[0] + 20, f.t[1] + 6); g.stroke(); }                         // складка согнутого пальца
    else { g.beginPath(); g.ellipse(f.t[0] - 9, f.t[1] + 2, 9, 17, 0, 0, 7); g.fillStyle = 'rgba(255,255,255,.22)'; g.fill(); } }
  if (palmV) { g.beginPath(); g.moveTo(-70, -130); g.quadraticCurveTo(-10, -150, 60, -118); g.stroke(); g.beginPath(); g.moveTo(-64, -92); g.quadraticCurveTo(0, -112, 70, -72); g.stroke(); g.beginPath(); g.moveTo(th * 30, -40); g.quadraticCurveTo(th * 2, -80, th * 22, -128); g.stroke(); }
  else { g.beginPath(); g.moveTo(th * 40, -58); g.quadraticCurveTo(th * 8, -72, th * -6, -106); g.stroke();
    if (F.some(f => f.c > .6)) for (const f of F) { g.beginPath(); g.arc(f.b[0], -170, 11, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } }   // костяшки — только у сжатой кисти
  if (across) thumbDraw();                                                                                                 // прижатый большой палец лежит поверх пальцев
  g.restore();
}

// кисть ребром: узкая ладонь, пальцы лесенкой один за другим (ближний — указательный), большой палец сверху
function drawEdge(g, P, { skin, ink, side }) {
  const OL = 20, shade = dk(skin, .8), c = (P.curl[0] + P.curl[1] + P.curl[2] + P.curl[3]) / 4, L = lerp(128, 52, c), bend = lerp(.12, 1.1, c);
  g.save(); if (side > 0) g.scale(-1, 1); g.lineCap = 'round'; g.lineJoin = 'round';
  const seg = (a, b, w, col) => { g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
  const body = () => { g.beginPath(); g.roundRect(-58, -196, 116, 196, 54); };
  body(); g.lineWidth = OL; g.strokeStyle = ink; g.stroke(); body(); g.fillStyle = skin; g.fill();
  for (let i = 3; i >= 0; i--) { const bx = -34 + i * 9, by = -186 + i * 5, a = bend * (1 + i * .06), t = [bx + Math.sin(a) * L * (1 - i * .04) + 22 * c, by - Math.cos(a) * L * (1 - i * .04)];   // дальние пальцы выглядывают из-за ближних
    seg([bx, by], t, 50 + OL, ink); seg([bx, by], t, 50, i ? dk(skin, .9 - i * .03) : skin); if (c > .5) { const t2 = [t[0] + 26, t[1] + 44]; seg(t, t2, 44 + OL, ink); seg(t, t2, 44, i ? dk(skin, .9 - i * .03) : skin); } }
  g.beginPath(); g.roundRect(-48, -176, 96, 160, 46); g.fillStyle = skin; g.fill();
  const tk = clamp(P.thumb), tb = [26, -118], tt = [tb[0] + lerp(46, 30, tk), tb[1] - lerp(92, 58, tk)]; seg(tb, tt, 54 + OL, ink); seg(tb, tt, 54, skin); g.beginPath(); g.ellipse(18, -104, 26, 30, 0, 0, 7); g.fillStyle = skin; g.fill();
  g.strokeStyle = shade; g.lineWidth = 6; g.beginPath(); g.moveTo(-6, -60); g.quadraticCurveTo(14, -84, 6, -128); g.stroke(); g.restore(); }

// предплечье в рукаве: от запястья (wx, wy) к точке у нижнего края (ax, ay), сужается к запястью; манжета и складки
function drawArm(g, wx, wy, ax, ay, sc, { sleeve, ink, skin, bare = false }) {
  const dx = wx - ax, dy = wy - ay, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux, w0 = 190 * sc, w1 = 132 * sc, c = bare ? skin : sleeve;
  const quad = (grow) => { g.beginPath(); g.moveTo(ax + nx * (w0 / 2 + grow), ay + ny * (w0 / 2 + grow)); g.lineTo(wx + nx * (w1 / 2 + grow), wy + ny * (w1 / 2 + grow)); g.lineTo(wx - nx * (w1 / 2 + grow), wy - ny * (w1 / 2 + grow)); g.lineTo(ax - nx * (w0 / 2 + grow), ay - ny * (w0 / 2 + grow)); g.closePath(); };
  quad(10 * sc); g.fillStyle = ink; g.fill(); quad(0); g.fillStyle = c; g.fill();
  if (bare) return;
  g.lineCap = 'round'; g.strokeStyle = dk(sleeve, .72); g.lineWidth = 6 * sc; for (const k of [-.28, 0, .28]) { g.beginPath(); g.moveTo(wx + nx * w1 * k - ux * 34 * sc, wy + ny * w1 * k - uy * 34 * sc); g.lineTo(wx + nx * w1 * k * 1.2 - ux * 150 * sc, wy + ny * w1 * k * 1.2 - uy * 150 * sc); g.stroke(); }
  const cx = wx - ux * 4 * sc, cy = wy - uy * 4 * sc; g.beginPath(); g.moveTo(cx + nx * w1 * .56, cy + ny * w1 * .56); g.lineTo(cx - nx * w1 * .56, cy - ny * w1 * .56); g.lineWidth = 52 * sc; g.strokeStyle = ink; g.stroke(); g.lineWidth = 32 * sc; g.strokeStyle = sleeve; g.stroke();
}

const mix = (A, B, k) => ({ curl: A.curl.map((v, i) => lerp(v, B.curl[i], k)), thumb: lerp(A.thumb, B.thumb, k), spread: lerp(A.spread, B.spread, k), fore: lerp(A.fore || 0, B.fore || 0, k), view: k < .5 ? A.view : B.view });
const poseOf = p => (typeof p === 'string' ? POSES[p] : p) || POSES.relax;
// состояние одной руки: { pose, at: [x, y] — запястье в долях кадра (0…1, y вниз), rot — поворот кисти (рад, 0 = пальцы вверх), s — размер, tremble }
// keys: [[t, { L: {...} | null, R: {...} | null }], …] — по времени; между ключами поза и место перетекают, новая рука въезжает снизу
export function handsAt(keys, t, hold = .32) {
  const out = {};
  for (const sd of ['L', 'R']) { let i = -1; for (let q = 0; q < keys.length; q++) if (keys[q][0] <= t) i = q; const cur = i >= 0 ? keys[i][1][sd] : null, prev = i > 0 ? keys[i - 1][1][sd] : null, k = i >= 0 ? ease((t - keys[i][0]) / hold) : 1;
    const off = h => ({ ...h, at: [h.at[0] + (sd === 'L' ? -.08 : .08), 1.42] });                          // «за кадром»: ниже нижнего края
    const a = prev || (cur ? off(cur) : null), bq = cur || (prev ? off(prev) : null); if (!a || !bq) continue; if (!cur && k >= 1) continue;
    const over = cur && !prev ? Math.sin(k * Math.PI) * .012 : 0;                                          // лёгкий перелёт при появлении
    out[sd] = { pose: mix(poseOf(a.pose), poseOf(bq.pose), k), at: [lerp(a.at[0], bq.at[0], k), lerp(a.at[1], bq.at[1], k) - over], rot: lerp(a.rot ?? 0, bq.rot ?? 0, k), s: lerp(a.s ?? 1, bq.s ?? 1, k), tremble: lerp(a.tremble ?? 0, bq.tremble ?? 0, k), bare: bq.bare }; }
  return out;
}
// рисует обе руки на холсте W×H. live: { t, sway: [dx, dy] в долях кадра (отставание от поворота головы), breath: 0…1 (запыхался) }
export function drawHands(g, W, H, st, { skin = '#f4a868', sleeve = '#e8731c', ink = '#231a20', t = 0, sway = [0, 0], breath = 0 } = {}) {
  g.clearRect(0, 0, W, H);
  for (const sd of ['L', 'R']) { const h = st[sd]; if (!h) continue; const side = sd === 'L' ? -1 : 1, sc = 1.42 * (h.s ?? 1) * H / 1080;
    const br = Math.sin(t * Math.PI * 2 * (.25 + .35 * breath) + (side > 0 ? .6 : 0)) * (5 + 9 * breath) * H / 1080, tr = h.tremble ? [Math.sin(t * 71 + side) * 3.2 * h.tremble, Math.sin(t * 83 + 2 * side) * 3.2 * h.tremble] : [0, 0];
    const wx = (h.at[0] + sway[0]) * W + tr[0], wy = (h.at[1] + sway[1]) * H + br + tr[1], ax = (side < 0 ? .04 : .96) * W + (h.at[0] - (side < 0 ? .3 : .7)) * W * .5, ay = H * 1.4;
    const armA = Math.atan2(wx - ax, -(wy - ay)), rot = (h.rot ?? 0) + armA * .18 + side * .06;              // запястье выпрямляет кисть: она почти вертикальна и чуть развёрнута наружу (как на фото рук от первого лица)
    drawArm(g, wx, wy, ax, ay, sc, { sleeve, ink, skin, bare: h.bare });
    g.save(); g.translate(wx, wy); g.rotate(rot); g.scale(sc, sc); drawHand(g, poseOf(h.pose), { skin, ink, side }); g.restore(); }
}
