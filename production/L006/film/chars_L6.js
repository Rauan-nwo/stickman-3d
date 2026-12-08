// L006 film/chars_L6.js — герои лонга «основатели YouTube» (облик «Garage 2005»; по образцу production/L005/film/chars_L5.js).
// Карикатурные стикмены со своими силуэтами, НЕ портреты. Этап «герои и локации» (2026-11-30): силуэты троих разведены по замечаниям к пробе.
// ГЛАВНЫЕ (различаются чёрной заливкой):
//   chad  — Чад Хёрли, дизайнер: длинные светлые волосы до плеч (пробор по центру), терракотовая футболка; предмет — блокнот (notebook)
//   steve — Стив Чен, инженер: взъерошенные волосы торчком (пряди выходят за контур головы), серо-синее худи, КАПЮШОН ЗА СПИНОЙ (валик за шеей);
//           постоянный предмет — стакан капучино (cappuccino)
//   javed — Джавед Карим, инженер: аккуратная короткая стрижка с чёткой прямой линией лба, височные углы и баки (не «шапка»), оливковая РУБАШКА
//           с воротником и карманом; предмет — видеокамера (camcorder). javedPack — он же с рюкзаком (уход в Стэнфорд, зоопарк).
// ВТОРОСТЕПЕННЫЕ: interviewer (PayPal), newHire и deskEngineer (под столом), musk2000 и attendant (самолёт), laptopWoman, lawyer6 (юрист YouTube),
//   pipeGuy (Огайо), waitress6 (закусочная), secretary(i) (за стеклом Sequoia), moneyman (ведущий, engine presetsLong — как есть).
// ОБЕЗЛИЧЕННЫЕ (Google, Yahoo, Sequoia, лейбл): только спины, руки и бейджи — backFig / torsoFig / shadowFig (не стикмены с лицом). SUITS — их приметы.
// КРЫСА: ratDraw (с куском пиццы).
// Свет облика: garageShade(dir) — тёплая тень-серп (не сине-лиловая noirShade), янтарный свет на лице и краю волос.
//   person(ctx, v, t, T, { C: chad(), ..., shade: garageShade([.5, -1]) })
import { HATS, ell, moneyman as moneymanEngine } from 'engine';
import { make, tee, polo, suit, knit, plaid, dress, cardigan, hairHat as H, roundGlasses, rectGlasses, readers, beard, both, SP_OF } from './chars_L2.js';
import { cappuccino, notebook, laptop, heldPhone, hexKey, tray } from './props_L6.js';

const RX = 104, TAU = Math.PI * 2, PI_ = Math.PI;
const poly = (x, pts, fill, stroke, lw) => { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) p.length === 4 ? x.quadraticCurveTo(p[0], p[1], p[2], p[3]) : x.lineTo(p[0], p[1]); x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.lineWidth = lw; x.strokeStyle = stroke; x.lineJoin = 'round'; x.stroke(); } };
const path = (x, pts, w, col) => { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) p.length === 4 ? x.quadraticCurveTo(p[0], p[1], p[2], p[3]) : x.lineTo(p[0], p[1]); x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = col; x.stroke(); };
const cloth = fn => (x, B, S, VW) => { x.save(); x.translate(B.cx, B.cy); x.scale(B.rx / RX, 1); fn(x, S, VW); x.restore(); };
const VIEWS = { threeQuarter: .3, side: .5, back: 0 };
const offOf = (VW, p) => (VW && VIEWS[VW.view] != null ? VW.facing * VIEWS[VW.view] * 126 : 0) + ((p && p.turn) || 0) * 126;
const isBack = VW => !!VW && VW.view === 'back';
const INK = '#1a1210';

// ---------- свет облика «Garage 2005» ----------
export const GARAGE_LIGHT = { shade: '#7a4a3c', warm: '#ffc070' };
const shadeC = new Map();
export function garageShade(dir, o = {}) {
  const key = dir.join(',') + (o.cutY ?? '') + (o.warm || '') + (o.shade || '');
  if (!shadeC.has(key)) shadeC.set(key, { dir, body: { k: 0 }, head: { k: o.k ?? .4, color: o.shade || GARAGE_LIGHT.shade, shiftU: 52, after: true, glow: { color: o.warm || GARAGE_LIGHT.warm, k: .32 }, ...(o.cutY != null ? { cutY: o.cutY } : {}) } });
  return shadeC.get(key);
}

// ---------- причёски главных ----------
// Чад: длинные светлые волосы до плеч, пробор по центру, концы чуть наружу; лицо открыто
const CHAD = { light: '#f6dc98', mid: '#dcb45e', dark: '#a37a30' };
HATS.L6_chad = (x, Hd, S, VW, p) => {
  const ink = S.colors.ink, o = offOf(VW, p) * .5, g = x.createLinearGradient(-130, -170, 130, 160); g.addColorStop(0, CHAD.light); g.addColorStop(.5, CHAD.mid); g.addColorStop(1, CHAD.dark);
  if (isBack(VW)) { poly(x, [[-158, 178], [-184, -100, -96, -162], [0, -188, 96, -162], [184, -100, 158, 178], [80, 200, 0, 190], [-80, 200, -158, 178]], g, ink, S.lw);
    for (const a of [-90, -30, 30, 90]) path(x, [[a * .7, -120], [a, 30, a * 1.05, 170]], 3, 'rgba(0,0,0,.22)'); return; }
  const cap = [[-150, 176], [-186, 40, -176, -70], [-164, -140, -92, -164], [0, -190, 92, -164], [164, -140, 176, -70], [186, 40, 150, 176], [172, 196, 120, 186],
    [136, 70, 122, -24], [112, -78, o + 60, -100], [o + 20, -108, o + 4, -132], [o - 20, -108, o - 60, -100], [-112, -78, -122, -24], [-136, 70, -120, 186], [-172, 196, -150, 176]];
  x.beginPath(); x.moveTo(cap[0][0], cap[0][1]); for (const q of cap.slice(1)) q.length === 4 ? x.quadraticCurveTo(...q) : x.lineTo(...q); x.closePath();
  x.fillStyle = g; x.fill(); x.lineWidth = S.lw; x.strokeStyle = ink; x.lineJoin = 'round'; x.stroke();
  for (const sd of [-1, 1]) { path(x, [[sd * 150, -60], [sd * 164, 40, sd * 146, 150]], 3, 'rgba(0,0,0,.22)'); path(x, [[sd * 134, -80], [sd * 148, 20, sd * 134, 120]], 2.5, 'rgba(0,0,0,.16)'); }
  path(x, [[-96, -136], [-50, -160, -10, -150]], 7, 'rgba(255,255,255,.45)');
};
// Стив: взъерошенные волосы — пряди-шипы выходят за контур головы (силуэт «ёж»), неровная чёлка
const STEVE_PAL = { light: '#4e444c', mid: '#1c161c', dark: '#08060a' };
// steveHat(палитра) — та же причёска другим цветом (chars_L6x.js: Стив-старик — седой)
export const steveHat = (STEVE = STEVE_PAL) => (x, Hd, S, VW, p) => {
  const ink = S.colors.ink, o = offOf(VW, p) * .5, g = x.createLinearGradient(-130, -220, 120, -20); g.addColorStop(0, STEVE.light); g.addColorStop(.5, STEVE.mid); g.addColorStop(1, STEVE.dark);
  const crown = [[-134, -6], [-172, -58], [-142, -92], [-182, -138], [-128, -150], [-128, -210], [-74, -178], [-44, -230], [-2, -186], [38, -234], [66, -182], [122, -214], [126, -154], [180, -146], [142, -98], [172, -60], [134, -6]];
  if (isBack(VW)) { poly(x, [...crown, [136, 92], [0, 158, -136, 92]], g, ink, S.lw); for (const a of [-70, -10, 50]) path(x, [[a, -150], [a + 14, -90, a - 6, -30]], 3, 'rgba(255,255,255,.12)'); return; }
  const fringe = [[124, -52], [o + 96, -62], [o + 74, -98], [o + 50, -60], [o + 24, -102], [o - 4, -62], [o - 34, -100], [o - 60, -62], [o - 90, -96], [-124, -52]];
  poly(x, [...crown, ...fringe], g, ink, S.lw);
  for (const [a, b, c, d] of [[-100, -150, -116, -196], [-30, -176, -40, -214], [44, -178, 40, -220], [104, -156, 114, -198]]) path(x, [[a, b], [c, d]], 3, 'rgba(255,255,255,.16)');
  path(x, [[-84, -132], [-40, -156, 20, -150]], 7, 'rgba(255,255,255,.22)');
};
HATS.L6_steve = steveHat();
// Карим: аккуратная короткая стрижка. Волос тонкий слой по своду (не купол), ЧЁТКАЯ прямая линия лба с височными углами и маленьким пробором,
// короткие баки перед ушами, штриховка «ёжика» — на крупном плане читается стрижкой, а не шапкой (у шапки нет баков, углов и пробора).
const JAVED = { light: '#5e4a3c', mid: '#2a1c14', dark: '#120a06' };
HATS.L6_javed = (x, Hd, S, VW, p) => {
  const ink = S.colors.ink, o = offOf(VW, p) * .5, g = x.createLinearGradient(-120, -150, 110, -40); g.addColorStop(0, JAVED.light); g.addColorStop(.55, JAVED.mid); g.addColorStop(1, JAVED.dark);
  if (isBack(VW)) { poly(x, [[-134, 88], [-152, -100, -82, -140], [0, -154, 82, -140], [152, -100, 134, 88], [0, 150, -134, 88]], g, ink, S.lw);   // затылок закрыт до шеи (белый серп снизу читался бы лицом)
    path(x, [[-80, 96], [0, 124, 80, 96]], 3, 'rgba(255,255,255,.14)'); return; }
  // свод (чуть выше слева — зачёс от пробора) + короткие баки; линия лба — чёткая ДУГА вверх к пробору (лоб открыт: у шапки край прямой и низкий)
  const cap = [[-130, -4], [-138, -40, -134, -66], [-128, -118, -80, -142], [-20, -164, 40, -154], [100, -144, 128, -108], [138, -70, 134, -40], [134, -20, 130, -4],
    [116, -8], [118, -40], [106, -72], [o + 92, -90, o + 50, -104], [o + 10, -116, o - 34, -112], [o - 40, -124], [o - 50, -110], [o - 84, -100, -104, -74], [-118, -40], [-116, -8]];
  x.beginPath(); x.moveTo(cap[0][0], cap[0][1]); for (const q of cap.slice(1)) q.length === 4 ? x.quadraticCurveTo(...q) : x.lineTo(...q); x.closePath();
  x.fillStyle = g; x.fill(); x.lineWidth = S.lw * .85; x.strokeStyle = ink; x.lineJoin = 'miter'; x.stroke();
  x.save(); x.clip(); x.lineCap = 'round';
  for (let i = 0; i < 26; i++) { const a = -120 + i * 9.6 + o * .3, b = -112 - ((i * 37) % 3) * 4; x.beginPath(); x.moveTo(a, b); x.lineTo(a + (a - o) * .06, b - 16); x.lineWidth = 2.2; x.strokeStyle = 'rgba(255,255,255,.13)'; x.stroke(); }
  path(x, [[o - 40, -124], [o - 54, -140, o - 46, -156]], 2.5, 'rgba(0,0,0,.4)');                                   // линия пробора
  x.restore();
  path(x, [[-60, -134], [-10, -150, 50, -142]], 5, 'rgba(255,255,255,.22)');
};

// ---------- одежда главных ----------
// худи: отвороты капюшона у шеи, шнурки, молния-планка, карман-кенгуру (сам капюшон за спиной — hoodBack ниже)
const hoodie = (col, dk) => cloth((x, S, VW) => {
  const ink = S.colors.ink;
  if (isBack(VW)) { poly(x, [[-92, -150], [-70, -40, 0, -24], [70, -40, 92, -150], [40, -164, -92, -150]], dk, ink, 3.5); path(x, [[-40, -120], [0, -70, 40, -120]], 3, 'rgba(0,0,0,.3)'); return; }
  poly(x, [[-30, -152], [0, -104], [30, -152]], '#f1ede4', null);
  poly(x, [[-34, -154], [-92, -140], [-64, -104], [-8, -92], [0, -104]], dk, ink, 3.5); poly(x, [[34, -154], [92, -140], [64, -104], [8, -92], [0, -104]], dk, ink, 3.5);
  for (const sd of [-1, 1]) { path(x, [[sd * 16, -96], [sd * 20, -30]], 4.5, '#f1ede4'); ell(x, sd * 20, -26, 5, 7, '#f1ede4', ink, 2); }
  path(x, [[0, -92], [0, 160]], 2.5, 'rgba(0,0,0,.35)');
  poly(x, [[-66, 60], [66, 60], [80, 132], [-80, 132]], null, 'rgba(0,0,0,.4)', 3);
  path(x, [[-84, -60], [-94, 0, -84, 60]], 9, 'rgba(255,255,255,.16)');
});
// рубашка: отложной воротник, планка с пуговицами, нагрудный карман; strap — лямки рюкзака поверх
const shirt = (col, collar, strap) => cloth((x, S, VW) => {
  const ink = S.colors.ink;
  if (isBack(VW)) { path(x, [[-80, -100], [0, -84, 80, -100]], 3, 'rgba(0,0,0,.3)'); path(x, [[0, -84], [0, 160]], 2.5, 'rgba(0,0,0,.2)'); return; }
  poly(x, [[-26, -152], [26, -152], [0, -116]], '#f1ede4', null);
  poly(x, [[-36, -156], [-4, -150], [0, -112], [-44, -104]], collar, ink, 3.5); poly(x, [[36, -156], [4, -150], [0, -112], [44, -104]], collar, ink, 3.5);
  path(x, [[-7, -112], [-7, 160]], 2, 'rgba(0,0,0,.28)'); path(x, [[7, -112], [7, 160]], 2, 'rgba(0,0,0,.28)');
  for (const py of [-86, -36, 14, 64, 114]) ell(x, 0, py, 4.5, 4.5, '#f4f0e4', ink, 1.6);
  poly(x, [[30, -66], [74, -66], [74, -22], [52, -12], [30, -22]], null, 'rgba(0,0,0,.38)', 3); path(x, [[30, -54], [74, -54]], 2.5, 'rgba(0,0,0,.3)');
  path(x, [[-84, -60], [-94, 0, -84, 60]], 9, 'rgba(255,255,255,.2)');
  if (strap) for (const sd of [-1, 1]) { path(x, [[sd * 62, -152], [sd * 70, -30, sd * 86, 70]], 21, ink); path(x, [[sd * 62, -152], [sd * 70, -30, sd * 86, 70]], 14, strap); }
});
// предметы ЗА спиной — меняют силуэт (stickman held layer 'behind': рисуются до корпуса; координаты фигуры: корпус (0,−455) rx 104, верх −605, голова (0,−712))
const hoodBack = (col, dk) => ({ layer: 'behind', draw: (x, S, p) => { if (p.view === 'back') return; const f = p.view === 'side' ? -(p.facing ?? 1) : p.view === 'threeQuarter' ? -(p.facing ?? 1) * .35 : 0, cx = f * 62, rx = p.view === 'side' ? 96 : 146;
  x.save(); x.lineJoin = 'round'; poly(x, [[cx - rx, -604], [cx - rx - 8, -548, cx - rx * .55, -532], [cx, -520, cx + rx * .55, -532], [cx + rx + 8, -548, cx + rx, -604], [cx + rx * .7, -652, cx, -648], [cx - rx * .7, -652, cx - rx, -604]], col, S.colors.ink, 6.5);
  poly(x, [[cx - rx * .72, -606], [cx - rx * .6, -566, cx, -560], [cx + rx * .6, -566, cx + rx * .72, -606], [cx + rx * .5, -632, cx, -630], [cx - rx * .5, -632, cx - rx * .72, -606]], dk, null);
  x.restore(); } });
const hoodMid = (col, dk) => ({ layer: 'mid', draw: (x, S, p) => { if (p.view !== 'back') return; x.save(); x.lineJoin = 'round';
  poly(x, [[-112, -606], [-124, -520, -60, -470], [0, -440, 60, -470], [124, -520, 112, -606], [60, -626, 0, -622], [-60, -626, -112, -606]], col, S.colors.ink, 6.5); path(x, [[-60, -590], [0, -500, 60, -590]], 4, 'rgba(0,0,0,.3)'); x.restore(); } });
const PACK = { col: '#b8492e', dk: '#7c2c1c', lt: '#d8704c' };
const packBack = { layer: 'behind', draw: (x, S, p) => { if (p.view === 'back') return; const f = p.view === 'side' ? -(p.facing ?? 1) : p.view === 'threeQuarter' ? -(p.facing ?? 1) * .4 : 0, cx = f * 118, w = p.view === 'side' ? 92 : 142;
  x.save(); x.lineJoin = 'round'; x.beginPath(); x.roundRect(cx - w, -612, w * 2, 300, 46); x.fillStyle = PACK.col; x.fill(); x.lineWidth = 6.5; x.strokeStyle = S.colors.ink; x.stroke();
  x.beginPath(); x.arc(cx, -616, 24, Math.PI, TAU); x.lineWidth = 15; x.strokeStyle = S.colors.ink; x.stroke(); x.lineWidth = 8; x.strokeStyle = PACK.dk; x.stroke();
  x.fillStyle = PACK.dk; x.fillRect(cx - w + 6, -380, w * 2 - 12, 22); x.restore(); } };
const packMid = { layer: 'mid', draw: (x, S, p) => { if (p.view !== 'back') return; x.save(); x.lineJoin = 'round';
  x.beginPath(); x.roundRect(-112, -606, 224, 280, 44); x.fillStyle = PACK.col; x.fill(); x.lineWidth = 6.5; x.strokeStyle = S.colors.ink; x.stroke();
  x.beginPath(); x.roundRect(-72, -470, 144, 110, 20); x.fillStyle = PACK.lt; x.fill(); x.lineWidth = 5; x.stroke(); path(x, [[-60, -436], [60, -436]], 5, S.colors.ink);
  x.beginPath(); x.arc(0, -610, 24, Math.PI, TAU); x.lineWidth = 15; x.strokeStyle = S.colors.ink; x.stroke(); x.lineWidth = 8; x.strokeStyle = PACK.dk; x.stroke(); x.restore(); } };
// предмет за спиной — во все стойки героя (и в ходьбу: act.walk меняет только ноги и руки)
const withBack = (c, ...props) => { for (const st of Object.values(c.spec.stances)) st.props = [...(st.props || []), ...props]; return c; };

export const chad = () => { const c = make('chad', 'L6_chad', { hair: CHAD.mid, brow: '#a37a30', eye: 'dot', mouth: 'smile', body: ['#e08a5c', '#c0623a', '#74321c'], inside: tee('#c0623a', 'rgba(60,20,10,.45)'), shoe: '#3a2a22' }); c.spec.hat.shadeCutY = -40; return c; };
export const steve = () => withBack(make('steve', 'L6_steve', { hair: '#1c161c', brow: '#1c161c', eye: 'dot', mouth: 'flat', body: ['#8e9cb0', '#62708a', '#303a4e'], inside: hoodie('#62708a', '#4c5870'), shoe: '#e8e2d8' }), hoodBack('#62708a', '#3c4660'), hoodMid('#62708a', '#3c4660'));
export const javed = () => make('javed', 'L6_javed', { hair: '#2a1c14', brow: '#140c08', eye: 'dot', mouth: 'smile', body: ['#9aa06a', '#70784a', '#383e22'], inside: shirt('#70784a', '#8a9258'), shoe: '#2a1c14' });
export const javedPack = () => withBack(make('javed', 'L6_javed', { hair: '#2a1c14', brow: '#140c08', eye: 'dot', mouth: 'smile', body: ['#9aa06a', '#70784a', '#383e22'], inside: shirt('#70784a', '#8a9258', PACK.dk), shoe: '#2a1c14' }), packBack, packMid);

// ---------- реквизит: видеокамера 2005 (в кисти Карима) ----------
// held-предмет person(): (ctx, P — экранная точка кисти, s — пикс. на ед. фигуры). f — куда смотрит объектив (+1 вправо).
// Кисть держит камеру СНИЗУ за ремень-рукоять: точка кисти — под корпусом, корпус опирается на кисть (в пробе камера висела рядом с кистью).
export const camcorder = (f = 1, rec = 0) => (ctx, P, s) => {
  ctx.save(); ctx.translate(P[0], P[1]); ctx.scale(s * f, s); ctx.translate(-6, 2); ctx.lineJoin = 'round'; const ink = INK;
  ctx.beginPath(); ctx.roundRect(-40, -22, 78, 30, 12); ctx.fillStyle = '#3a3436'; ctx.fill(); ctx.lineWidth = 4.5; ctx.strokeStyle = ink; ctx.stroke();                 // ремень-рукоять под корпусом (в ней кисть)
  ctx.beginPath(); ctx.roundRect(-58, -86, 116, 70, 12); ctx.fillStyle = '#b9b4ac'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = ink; ctx.stroke();                    // корпус
  ctx.fillStyle = '#8f8a84'; ctx.fillRect(-56, -38, 112, 20);
  ctx.beginPath(); ctx.roundRect(54, -78, 46, 50, 6); ctx.fillStyle = '#3a3436'; ctx.fill(); ctx.stroke();                                                              // объектив
  ctx.beginPath(); ctx.ellipse(100, -53, 8, 22, 0, 0, 6.283); ctx.fillStyle = '#7fb6c8'; ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-50, -116, 60, 30, 5); ctx.fillStyle = '#d8d3ca'; ctx.fill(); ctx.lineWidth = 4.5; ctx.stroke();                                       // видоискатель
  ctx.beginPath(); ctx.arc(36, -70, 6, 0, 6.283); ctx.fillStyle = rec > .5 ? '#e0392c' : '#5a2a26'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-46, -76); ctx.lineTo(30, -76); ctx.stroke();
  ctx.restore();
};

// ---------- второстепенные (свой силуэт у каждого: волосы, очки, усы, одежда) ----------
HATS.L6_interviewer = H({ style: 'part', light: '#a88a5c', mid: '#7a5c34', dark: '#3e2c14', gloss: .15 }, roundGlasses);
HATS.L6_newHire = H({ style: 'curly', light: '#e89a54', mid: '#c0622a', dark: '#6a2e10', gloss: .2 });
HATS.L6_deskEng = H({ style: 'messy', light: '#6a5a48', mid: '#3a2c20', dark: '#1a120c', gloss: .15 }, beard);
const cap6 = col => (x, S, VW) => { poly(x, [[-64, -150], [-54, -200], [54, -200], [64, -150]], col, S.colors.ink, 5); path(x, [[-58, -158], [58, -158]], 5, '#d8b25a'); };
HATS.L6_attendant = H({ style: 'bun', light: '#f1d9a0', mid: '#cfae6c', dark: '#8c6d36', gloss: .45 }, cap6('#2c3e66'));
HATS.L6_laptopW = H({ style: 'bob', light: '#5a3a2c', mid: '#34201a', dark: '#160c0a', gloss: .35 });
HATS.L6_lawyer = H({ style: 'bob', light: '#b0603a', mid: '#7e3a1e', dark: '#3e1a0c', gloss: .35 }, readers);   // не 'pony': в анфас хвост ложился на лицо
const stache6 = col => (x, S, VW, p) => { if (isBack(VW)) return; const o = offOf(VW, p); poly(x, [[o - 52, 46], [o - 26, 22, o, 34], [o + 26, 22, o + 52, 46], [o + 20, 52, o, 44], [o - 20, 52, o - 52, 46]], col, 'rgba(40,30,24,.6)', 2.5); };
HATS.L6_pipeGuy = H({ style: 'fringeBald', light: '#e8e6e2', mid: '#b8b5b0', dark: '#7c7a78' }, both(stache6('#c4c0ba'), rectGlasses));
const band6 = col => (x, S, VW) => { if (isBack(VW)) return; path(x, [[-118, -96], [0, -150, 118, -96]], 13, S.colors.ink); path(x, [[-118, -96], [0, -150, 118, -96]], 7.5, col); };
HATS.L6_waitress = H({ style: 'curly', light: '#7a5434', mid: '#4a3220', dark: '#20140c', gloss: .3 }, band6('#f4ead2'));
HATS.L6_sec0 = H({ style: 'bob', light: '#f1d9a0', mid: '#cfae6c', dark: '#8c6d36', gloss: .4 }, roundGlasses);
HATS.L6_sec1 = H({ style: 'bun', light: '#3a3036', mid: '#1a1418', dark: '#08060a', gloss: .4 });
// L006 доделка (п. 7): со спины под волосами была светлая полоса (голова видна ниже причёски — читалась лицом/маской). Затылок закрыт волосами до шеи:
// со спины причёска рисуется одной массой до линии шеи. Анфас, 3/4 и профиль не меняются.
export const napeFix = (base, lt, dk, top) => (x, Hd, S, VW, p) => { if (!isBack(VW)) return base(x, Hd, S, VW, p);
  const g = x.createLinearGradient(-130, -150, 120, 130); g.addColorStop(0, lt); g.addColorStop(1, dk);   // со спины — одна масса волос: верх по причёске (top), низ по контуру затылка до шеи
  poly(x, [...top, [142, 50, 100, 98], [56, 134, 0, 136], [-56, 134, -100, 98], [-142, 50, top[0][0], top[0][1]]], g, S.colors.ink, S.lw); path(x, [[-62, 96], [0, 116, 62, 96]], 3, 'rgba(255,255,255,.12)'); };
export const TOP_FULL = [[-136, 0], [-152, -100, -82, -140], [0, -154, 82, -140], [152, -100, 136, 0]];
HATS.L6_musk = napeFix(HATS.L2_musk, '#7a5c42', '#2e2016', [[-136, 4], [-150, -116, -70, -184], [40, -200, 128, -144], [150, -56, 136, 4]]);
HATS.L6_pipeGuy = napeFix(HATS.L6_pipeGuy, '#c8c5c0', '#7c7a78', [[-136, -14], [-120, -72, 0, -78], [120, -72, 136, -14]]);   // лысина сверху остаётся
// обезличенные идущие фигуры (Google, Yahoo, юристы, инвесторы): костюм без примет; рисуются силуэтом (ANON) или со спины — лица не видно никогда
HATS.L6_anon0 = napeFix(H({ style: 'part', light: '#4a4048', mid: '#2a2228', dark: '#120e12', gloss: .1 }), '#3a3038', '#120e12', TOP_FULL);
HATS.L6_anon1 = napeFix(H({ style: 'buzz', light: '#6a6260', mid: '#4a4442', dark: '#2a2624' }), '#5a5452', '#2a2624', TOP_FULL);
HATS.L6_anon2 = napeFix(H({ style: 'bob', light: '#5a3a2c', mid: '#34201a', dark: '#160c0a', gloss: .2 }), '#4a2e24', '#160c0a', [[-150, 60], [-172, -100, -90, -150], [0, -168, 90, -150], [172, -100, 150, 60]]);
const ANON_SUITS = [['#56607a', '#3a4252', '#1c2230'], ['#6a6a72', '#4a4a50', '#242428'], ['#6a567e', '#4a3a5a', '#241c30'], ['#7c6a60', '#5a4a44', '#2c2420']];
export const anon = (i = 0) => { const b = ANON_SUITS[i % 4]; return make('anon' + (i % 4), 'L6_anon' + (i % 3), { hair: '#2a2228', eye: 'dot', mouth: 'flat', body: b, inside: suit({ lapel: b[1], tie: null, shirt: '#e8eef6' }), shoe: '#141014' }); };
// силуэт: person({ C: anon(0), ...ANON }) — фигура залита тёмным (лицо не читается); со спины (view: 'back') можно без ANON
export const ANON = { dim: 1, dimCol: 'rgb(26,17,22)', sp: '', blinkOff: true };   // заливка сплошная: глаза и рот не просвечивают
const scarf = col => cloth((x, S, VW) => { const ink = S.colors.ink; if (isBack(VW)) { path(x, [[0, -150], [0, 160]], 3, 'rgba(0,0,0,.4)'); return; }
  poly(x, [[-30, -152], [30, -152], [0, -96]], '#f4f1ea', null); poly(x, [[-36, -150], [-90, -134], [-62, -92], [-30, 30], [-20, -30]], '#24345a', ink, 4); poly(x, [[36, -150], [90, -134], [62, -92], [30, 30], [20, -30]], '#24345a', ink, 4);
  poly(x, [[-30, -150], [30, -150], [22, -124], [-22, -124]], col, ink, 3); poly(x, [[4, -126], [44, -112], [36, -84], [6, -108]], col, ink, 3);
  for (const py of [-10, 50]) ell(x, 0, py, 6, 6, '#d8b25a', ink, 2); path(x, [[-84, -60], [-94, 0, -84, 60]], 9, 'rgba(210,220,240,.14)'); });

export const interviewer = () => make('interviewer', 'L6_interviewer', { hair: '#7a5c34', eye: 'dot', mouth: 'smile', body: ['#7ab0aa', '#4a8a84', '#22504c'], inside: polo('#4a8a84', '#3a706c'), shoe: '#2a1c14' });
export const newHire = () => make('newHire', 'L6_newHire', { hair: '#c0622a', brow: '#8a4418', eye: 'dot', mouth: 'flat', body: ['#a8c08a', '#7a9a5c', '#3c5228'], inside: plaid('rgba(40,70,30,.35)', '#7a9a5c'), shoe: '#e8e2d8' });
export const deskEngineer = () => make('deskEngineer', 'L6_deskEng', { hair: '#3a2c20', eye: 'lid', mouth: 'flat', body: ['#b8b4ac', '#8e8a84', '#4e4a46'], inside: tee('#8e8a84'), shoe: '#3a3436' });
export const musk2000 = () => { const c = make('musk2000', 'L6_musk', { hair: '#5a4230', brow: '#3a2a1c', eye: 'lid', mouth: 'smirk', body: ['#8a8690', '#5c5862', '#2c2a30'], inside: suit({ lapel: '#4a4650', tie: null, shirt: '#e8eef6' }), shoe: '#1a1414' }); return c; };
export const attendant = () => make('attendant', 'L6_attendant', { hair: '#cfae6c', brow: '#8c6d36', eye: 'dot', mouth: 'smile', body: ['#5068a0', '#2c3e66', '#141e36'], inside: scarf('#c4472d'), shoe: '#141e36' });
export const laptopWoman = () => make('laptopWoman', 'L6_laptopW', { hair: '#34201a', eye: 'lid', mouth: 'flat', body: ['#e0b860', '#b88a34', '#6a4c18'], inside: cardigan, shoe: '#5a2a26' });
export const lawyer6 = () => make('lawyer6', 'L6_lawyer', { hair: '#7e3a1e', brow: '#5a2a14', eye: 'dot', mouth: 'flat', body: ['#8a5a78', '#5e3450', '#2e1828'], inside: suit({ lapel: '#4c2840', tie: null, shirt: '#f4ece4', pearls: true }), shoe: '#2e1828' });
export const pipeGuy = () => make('pipeGuy', 'L6_pipeGuy', { hair: '#b8b5b0', brow: '#8a8782', eye: 'dot', mouth: 'flat', body: ['#c8785a', '#9a4a34', '#52241a'], inside: plaid('rgba(60,20,10,.4)', '#9a4a34'), shoe: '#3a2a22' });
export const waitress6 = () => make('waitress6', 'L6_waitress', { hair: '#4a3220', eye: 'dot', mouth: 'smile', body: ['#6ab0a8', '#3f8a84', '#1e4e4a'], inside: dress('#3f8a84', true), shoe: '#f4ead2' });
export const secretary = (i = 0) => (i % 2 ? make('secretary1', 'L6_sec1', { hair: '#1a1418', eye: 'dot', mouth: 'smile', body: ['#e8a0a0', '#c06a6a', '#6a3030'], inside: knit('#c06a6a'), shoe: '#3a2020' })
  : make('secretary0', 'L6_sec0', { hair: '#cfae6c', brow: '#8c6d36', eye: 'dot', mouth: 'smile', body: ['#b0a0d0', '#7e6ea6', '#3e3458'], inside: knit('#7e6ea6'), shoe: '#3e3458' }));
export const moneyman = () => moneymanEngine();
// чьим голосом (маркеры *NAME:* сценария) открывает рот рисунок
Object.assign(SP_OF, { chad: 'CHAD', steve: 'STEVE', javed: 'JAWED', interviewer: 'INTERVIEWER', newHire: 'NEW HIRE', deskEngineer: 'ENGINEER', musk2000: 'MUSK', attendant: 'FLIGHT ATTENDANT',
  laptopWoman: 'WOMAN', lawyer6: 'LAWYER', pipeGuy: 'PIPE GUY', waitress6: 'WAITRESS', secretary0: '', secretary1: '', moneyman: 'MONEYMAN', anon0: '', anon1: '', anon2: '', anon3: '' });

// ---------- обезличенные: Google, Yahoo, Sequoia, лейбл (только спины, руки, бейджи; лица нет) ----------
// приметы (без логотипов и фирменных знаков): цвет костюма, стрижка со спины, цвет полосы на бейдже посетителя
export const SUITS = {
  googleA: { suit: '#3a4252', lt: '#56607a', hair: '#2a2220', cut: 'short', badge: '#3f6ea8', shirt: '#e8eef6' }, googleB: { suit: '#4a4a50', lt: '#6a6a72', hair: '#8a8580', cut: 'short', badge: '#3f6ea8', shirt: '#f1ede4' },
  yahooA: { suit: '#4a3a5a', lt: '#6a567e', hair: '#3a2c20', cut: 'bald', badge: '#7a4a9a', shirt: '#f1ede4' }, yahooB: { suit: '#5a4a44', lt: '#7c6a60', hair: '#1c161c', cut: 'bob', badge: '#7a4a9a', shirt: '#f4ead2' },
  sequoiaA: { suit: '#3e4a3c', lt: '#5a6a56', hair: '#b8b5b0', cut: 'short', badge: null, shirt: '#e8eef6' }, sequoiaB: { suit: '#2e3440', lt: '#4a5264', hair: '#5a4230', cut: 'short', badge: null, shirt: '#f1ede4' },
  sequoiaC: { suit: '#54443a', lt: '#766052', hair: '#2a2220', cut: 'bald', badge: null, shirt: '#f1ede4' }, label: { suit: '#1a1418', lt: '#2e2630', hair: '#141014', cut: 'short', badge: null, shirt: '#3a3440' },
};
// СПИНА крупно (ближний план, сидит к нам спиной): (x, y) — середина низа плеч (обычно у нижнего края кадра), s — масштаб (1 = плечи 560 px).
// rim — цвет каймы от источника света, rimSide −1|1 — с какой стороны свет.
export function backFig(ctx, x, y, s, o = {}) {
  const { suit: c = '#3a4252', lt = '#56607a', hair = '#2a2220', cut = 'short', rim = 'rgba(255,196,120,.55)', rimSide = 1 } = o;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const g = ctx.createLinearGradient(-280, 0, 280, 0); g.addColorStop(rimSide > 0 ? 1 : 0, lt); g.addColorStop(.5, c); g.addColorStop(rimSide > 0 ? 0 : 1, c);
  poly(ctx, [[-280, 40], [-282, -150, -210, -214], [-120, -262, -70, -268], [0, -250, 70, -268], [120, -262, 210, -214], [282, -150, 280, 40]], g, INK, 8);          // плечи пиджака
  path(ctx, [[0, -244], [0, 40]], 4, 'rgba(0,0,0,.35)'); path(ctx, [[-70, -266], [0, -236, 70, -266]], 5, 'rgba(0,0,0,.4)');                                        // шов спины, воротник
  poly(ctx, [[-52, -268], [-56, -330], [56, -330], [52, -268], [0, -254]], '#e8d8c8', INK, 6);                                                                    // шея
  ctx.beginPath(); ctx.ellipse(0, -410, 132, 124, 0, 0, TAU); ctx.fillStyle = cut === 'bald' ? '#eadccc' : hair; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();   // затылок
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 134, -400, 16, 30, 0, 0, TAU); ctx.fillStyle = '#eadccc'; ctx.fill(); ctx.lineWidth = 6; ctx.stroke(); }   // уши
  if (cut === 'bald') { poly(ctx, [[-122, -352], [-104, -306, 0, -294], [104, -306, 122, -352], [60, -330, 0, -326], [-60, -330, -122, -352]], hair, INK, 5); path(ctx, [[-60, -486], [-10, -506, 40, -498]], 9, 'rgba(255,255,255,.4)'); }
  else if (cut === 'bob') poly(ctx, [[-150, -300], [-172, -470, -96, -530], [0, -556, 96, -530], [172, -470, 150, -300], [0, -282, -150, -300]], hair, INK, 8);
  else path(ctx, [[-84, -306], [0, -292, 84, -306]], 4, 'rgba(255,255,255,.16)');   // короткая стрижка: затылок целиком в волосах (светлая полоса читалась бы маской)
  ctx.beginPath(); ctx.arc(0, -410, 126, rimSide > 0 ? -1.2 : Math.PI - .2, rimSide > 0 ? .2 : Math.PI + 1.2); ctx.lineWidth = 7; ctx.strokeStyle = rim; ctx.stroke();       // кайма от источника
  path(ctx, rimSide > 0 ? [[214, -206], [276, -150, 274, 20]] : [[-214, -206], [-276, -150, -274, 20]], 7, rim);
  ctx.restore();
}
// ТОРС без головы (сидит напротив, голова выше кадра/в тени): пиджак, рубашка, бейдж посетителя на лацкане, две руки на столе.
// (x, y) — середина кромки стола под грудью; s — масштаб; hands: [[dx, dy], [dx, dy]] — кисти на столешнице (в ед. торса от (x, y));
// badge: цвет полосы | null; label — текст бейджа (по умолчанию VISITOR; не название фирмы)
export function torsoFig(ctx, x, y, s, o = {}) {
  const { suit: c = '#3a4252', lt = '#56607a', shirt: sh = '#e8eef6', badge = '#3f6ea8', label = 'VISITOR', hands = [[-150, 60], [150, 60]], top = -420 } = o;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (o.head) { const hy = top - 96;   // L006 доделка: общий план с обратной точки — голова тёмным силуэтом без лица (свет лампы ниже, кайма сверху)
    poly(ctx, [[-50, top + 30], [-50, hy + 70], [50, hy + 70], [50, top + 30]], '#120c0e', INK, 6); ctx.beginPath(); ctx.ellipse(0, hy, 122, 116, 0, 0, TAU); ctx.fillStyle = '#140e12'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
    if (o.cut === 'bob') poly(ctx, [[-140, hy + 90], [-160, hy - 60, -90, hy - 118], [0, hy - 140, 90, hy - 118], [160, hy - 60, 140, hy + 90], [100, hy + 60], [0, hy + 40, -100, hy + 60]], '#100a0e', INK, 7);
    ctx.beginPath(); ctx.arc(0, hy, 114, PI_ * .62, PI_ * .96); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,196,120,.42)'; ctx.stroke(); ctx.beginPath(); ctx.arc(0, hy, 114, PI_ * .04, PI_ * .38); ctx.stroke(); }
  const g = ctx.createLinearGradient(0, top, 0, 0); g.addColorStop(0, '#120c0e'); g.addColorStop(.45, c); g.addColorStop(1, lt);                 // верх уходит в тень (лица не видно)
  poly(ctx, [[-250, 0], [-262, -230, -190, top + 30], [-100, top, 0, top], [100, top, 190, top + 30], [262, -230, 250, 0]], g, INK, 8);
  poly(ctx, [[-44, top + 4], [44, top + 4], [0, -150]], sh, null); ctx.fillStyle = 'rgba(18,12,14,.55)'; ctx.fillRect(-60, top, 120, 120);
  poly(ctx, [[-44, top + 6], [-120, top + 40], [-84, -170], [0, -90], [-8, -160]], lt, INK, 5); poly(ctx, [[44, top + 6], [120, top + 40], [84, -170], [0, -90], [8, -160]], lt, INK, 5);
  for (const py of [-60, -14]) ell(ctx, 0, py, 8, 8, '#1a1210', null);
  if (badge) { ctx.save(); ctx.translate(112, -196); ctx.rotate(.06); path(ctx, [[0, -40], [0, 0]], 6, INK); ctx.beginPath(); ctx.roundRect(-52, 0, 104, 74, 8); ctx.fillStyle = '#f4ead2'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = badge; ctx.fillRect(-49, 3, 98, 22); ctx.fillStyle = '#fff'; ctx.font = 'bold 15px Verdana, Arial'; ctx.textAlign = 'center'; ctx.fillText(label, 0, 20);
    ctx.fillStyle = 'rgba(40,30,24,.55)'; ctx.fillRect(-36, 38, 72, 6); ctx.fillRect(-36, 52, 48, 6); ctx.restore(); }
  // руки: рукав от плеча к кисти, манжета, кисть лежит на столешнице (тень под ней)
  hands.forEach(([hx, hy], i) => { const sd = i ? 1 : -1, sx = sd * 232, sy = -250, ex = (sx + hx) / 2 + sd * 66, ey = (sy + hy) / 2 + 60;
    ctx.fillStyle = 'rgba(40,14,10,.3)'; ctx.beginPath(); ctx.ellipse(hx, hy + 20, 62, 13, 0, 0, TAU); ctx.fill();
    path(ctx, [[sx, sy], [ex, ey], [hx - sd * 6, hy - 8]], 74, INK); path(ctx, [[sx, sy], [ex, ey], [hx - sd * 6, hy - 8]], 60, c);
    const a = Math.atan2(hy - 8 - ey, hx - sd * 6 - ex); ctx.save(); ctx.translate(hx, hy); ctx.rotate(a);
    ctx.beginPath(); ctx.roundRect(-34, -34, 30, 68, 6); ctx.fillStyle = sh; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.roundRect(-6, -28, 62, 56, 22); ctx.fillStyle = '#f4ece4'; ctx.fill(); ctx.stroke(); for (const k of [-10, 6]) path(ctx, [[30, k], [52, k]], 3, 'rgba(60,40,30,.45)');
    ctx.restore(); });
  ctx.restore();
}
// ТЁМНЫЙ СИЛУЭТ против окна (лейбл: фигура за огромным столом): (x, y) — середина кромки стола; целиком тёмный, без лица, кайма от окна
export function shadowFig(ctx, x, y, s, o = {}) {
  const { col = '#16101a', rim = 'rgba(255,170,96,.7)', arm = 0 } = o;   // arm 0..1 — рука с указующим пальцем поднята (кричит)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  poly(ctx, [[-270, 0], [-280, -200, -200, -262], [-110, -306, -60, -312], [0, -296, 60, -312], [110, -306, 200, -262], [280, -200, 270, 0]], col, INK, 8);
  ctx.beginPath(); ctx.ellipse(0, -440, 128, 122, 0, 0, TAU); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
  poly(ctx, [[-56, -322], [-56, -350], [56, -350], [56, -322]], col, null);
  ctx.beginPath(); ctx.arc(0, -440, 122, -2.5, -.6); ctx.lineWidth = 7; ctx.strokeStyle = rim; ctx.stroke();
  path(ctx, [[-196, -258], [-272, -200, -266, -40]], 7, rim); path(ctx, [[196, -258], [272, -200, 266, -40]], 7, rim);
  const hx = 230 + arm * 60, hy = -40 - arm * 330; path(ctx, [[236, -230], [330 - arm * 30, -120 - arm * 90], [hx, hy]], 64, INK); path(ctx, [[236, -230], [330 - arm * 30, -120 - arm * 90], [hx, hy]], 50, col);
  ctx.beginPath(); ctx.ellipse(hx, hy, 34, 30, 0, 0, TAU); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); if (arm > .5) { path(ctx, [[hx, hy - 20], [hx - 6, hy - 78]], 22, INK); path(ctx, [[hx, hy - 20], [hx - 6, hy - 78]], 12, col); }
  ctx.restore();
}

// ---------- крыса с куском пиццы (офис над пиццерией): (x, y) — точка под лапами, s — масштаб (1 = длина тела ~150 px), f — куда идёт, t — шаг ----------
export function ratDraw(ctx, x, y, s, { f = 1, t = 0, pizza = true, walk = 1 } = {}) {
  const st = Math.sin(t * 13) * walk, bob = Math.abs(st) * 3;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * f, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(40,14,10,.32)'; ctx.beginPath(); ctx.ellipse(0, 2, 92, 11, 0, 0, TAU); ctx.fill();
  ctx.translate(0, -bob);
  path(ctx, [[-70, -34], [-130, -20, -150, -52], [-166, -78, -196, -66]], 11, INK); path(ctx, [[-70, -34], [-130, -20, -150, -52], [-166, -78, -196, -66]], 5.5, '#d89a8a');   // хвост
  for (const [lx, ph] of [[-44, 1], [-22, -1], [30, -1], [50, 1]]) { const dx = st * ph * 12; path(ctx, [[lx, -22], [lx + dx, -2 + bob]], 13, INK); path(ctx, [[lx, -22], [lx + dx, -2 + bob]], 7, '#d89a8a'); }   // лапы
  ctx.beginPath(); ctx.ellipse(-8, -46, 72, 40, -.05, 0, TAU); ctx.fillStyle = '#8a7a72'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();                 // тело
  ctx.beginPath(); ctx.ellipse(-20, -58, 44, 16, -.1, Math.PI, TAU); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.stroke();
  poly(ctx, [[40, -82], [78, -86, 116, -52], [120, -44, 112, -38], [70, -24, 40, -30]], '#9a8a80', INK, 6);                                                              // голова
  ctx.beginPath(); ctx.ellipse(52, -90, 20, 22, .3, 0, TAU); ctx.fillStyle = '#d89a8a'; ctx.fill(); ctx.lineWidth = 5.5; ctx.strokeStyle = INK; ctx.stroke();                 // ухо
  ell(ctx, 84, -62, 5.5, 6.5, INK, null); ell(ctx, 117, -46, 7, 6, '#3a1a1a', null);
  for (const a of [-.25, .1]) path(ctx, [[104, -44], [104 + Math.cos(a) * 34, -44 + Math.sin(a) * 34 + 8]], 2, 'rgba(26,18,16,.7)');
  if (pizza) { ctx.save(); ctx.translate(112, -34); ctx.rotate(.18); poly(ctx, [[0, -6], [86, -34], [92, 24]], '#e8c070', INK, 5.5); poly(ctx, [[10, -4], [80, -26], [84, 16]], '#d85a30', null);
    poly(ctx, [[82, -36], [98, -34], [102, 26], [88, 26]], '#c8904a', INK, 5); for (const [px, py] of [[44, -8], [66, 4], [60, -18]]) ell(ctx, px, py, 8, 8, '#8a2a1a', INK, 2.5); ctx.restore(); }
  ctx.restore();
}

// ---------- списки для листов героев: имя -> [подпись, рисунок, предмет в правой кисти (held)] ----------
export const CAST = {
  founders: { chad: ['Чад Хёрли', chad, notebook(1)], steve: ['Стив Чен', steve, cappuccino()], javed: ['Джавед Карим', javed, camcorder(1)] },
  side: { javedPack: ['Карим с рюкзаком', javedPack, null], interviewer: ['интервьюер PayPal', interviewer, null], newHire: ['новичок PayPal', newHire, null], deskEngineer: ['инженер под столом', deskEngineer, null],
    musk2000: ['Маск, 2000 (самолёт)', musk2000, heldPhone()], attendant: ['стюардесса', attendant, tray()], laptopWoman: ['женщина с ноутбуком', laptopWoman, laptop(1)], lawyer6: ['юрист YouTube', lawyer6, hexKey()],
    pipeGuy: ['трубный завод, Огайо', pipeGuy, heldPhone(1)], waitress6: ['официантка', waitress6, tray(1)], secretary0: ['секретарь Sequoia 1', () => secretary(0), null], secretary1: ['секретарь Sequoia 2', () => secretary(1), null],
    moneyman: ['moneyman (ведущий)', moneyman, null] },
};

// ---------- person() облика «Garage 2005» (его регистрируют локации: setPerson(person) из этого файла) ----------
// = chars_L2.person + (1) свет облика: тень-серп garageShade по свету локации (light, warm, shadeCol — kit.js L.tone; свой — o.shade);
//   (2) chair: true — 2D-спинка стула позади сидящего (на плейтах стульев нет; L.seat() ставит флаг сам);
//   (3) сидящий за столом, проход only:'front' (руки поверх столешницы): под предплечьями и кистями — тень на столешнице (кисть лежит, а не висит).
import { person as person2 } from './chars_L2.js';
import { armShadow } from './staging/common.js';
export function chairBack(ctx, P, s, col = '#3a2228') {
  ctx.save(); ctx.translate(P[0], P[1]); ctx.scale(s, s); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.roundRect(-130, -280, 260, 330, 40); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 6.5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-112, -262, 224, 320, 26); ctx.fillStyle = '#4c2c30'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,190,130,.22)'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-114, -236); ctx.lineTo(-114, -20); ctx.stroke(); ctx.restore();
}
let NUL = null, DIM = null;
export function person(ctx, v, t, T, o) {
  const shade = o.shade || garageShade(o.light || [0, -1], { warm: o.warm, shade: o.shadeCol }), q = { ...o, shade };
  if (o.chair && o.only !== 'front' && o.view !== 'back') q.before = (c, r) => { chairBack(c, r.seatS, r.s); if (o.before) o.before(c, r); };
  if (o.only === 'front' && o.pin === 'seat' && o.deskShadow !== false && typeof document !== 'undefined') {
    NUL ||= document.createElement('canvas').getContext('2d'); const r = person2(NUL, v, t, T, { ...q, only: 'base', before: null, shadow: false });
    if (o.L && o.L.k > .5 && !o.L.air) armShadow(ctx, r.el, r.hl, .8, r.s, null); if (o.R && o.R.k > .5 && !o.R.air) armShadow(ctx, r.er, r.hr, .8, r.s, null);
  }
  if (!(o.dim > 0) || typeof document === 'undefined') return person2(ctx, v, t, T, q);
  // ночной плейт: герой притемнён тоном ночи (иначе белая голова «светится» в тёмной комнате); свет монитора/стоек остаётся краем garageShade
  const cv = ctx.canvas; DIM ||= document.createElement('canvas'); if (DIM.width !== cv.width || DIM.height !== cv.height) { DIM.width = cv.width; DIM.height = cv.height; }
  const g = DIM.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, cv.width, cv.height); g.setTransform(ctx.getTransform());
  const r = person2(g, v, t, T, { ...q, shadow: false });
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = o.dimCol || `rgba(22,16,38,${o.dim})`; g.fillRect(0, 0, cv.width, cv.height); g.globalCompositeOperation = 'source-over';
  if (o.shadow && o.only !== 'front') person2(ctx, v, t, T, { ...q, only: 'none' });
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(DIM, 0, 0); ctx.restore(); return r;
}
