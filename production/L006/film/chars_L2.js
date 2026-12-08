// L006: копия production/L005/film/chars_L2.js без изменений, кроме одной строки: person({ shade }) — свой свет героя (см. «L006:» ниже).
// L002 film/chars_L2.js — помощники L001 (копия production/L001/film/chars_B.js: причёски, костюмы, make, person) + новые герои L002 внизу.
// здесь только новые записи в HATS и вызовы пресетов с правками. Все — plantLegs .02 (ступни стоят), свет — noirShade(dir) в постановке.
//   editor      — редактор (L13): седой венчик вокруг лысины, очки для чтения, белая рубашка, красные подтяжки, ослабленный галстук
//   homeowner   — хозяин дома (L14): взъерошенные русые волосы, щетина, серо-синий кардиган поверх белой футболки, клетчатые тапки; кружка — props_B
//   guest       — его гость (силуэт в окне, он же на фото): гладко зачёсанные чёрные волосы, тёмный костюм без галстука
//   spokesman   — пресс-секретарь Nvidia: тёмная аккуратная стрижка, графитовый костюм, зелёный галстук, бейдж на шнурке
//   analyst1    — аналитик 1 (L19): тёмные кудри, голубая рубашка, ослабленный синий галстук
//   analyst2    — аналитик 2 (L19): тёмный хвост, чёрный пиджак, белый топ, гарнитура
//   boardMember — член совета Nvidia: серебристое каре, синий пиджак, жемчуг
//   aide1/aide2 — помощники в закрытой комнате (L18, AIDE / AIDE 2): мужчина — тёмно-синий костюм, красный галстук, пробор;
//                 женщина — серый костюм, светлый пучок. (Если ведущий заведёт общих помощников в chars.js — заменить.)
import { detective, HATS, ell } from 'engine';

const TAU = Math.PI * 2, RX = 104;
const VIEWS = { threeQuarter: .3, side: .5, back: 0 };
const poly = (x, pts, fill, stroke, lw) => { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) p.length === 4 ? x.quadraticCurveTo(p[0], p[1], p[2], p[3]) : x.lineTo(p[0], p[1]); x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.lineWidth = lw; x.strokeStyle = stroke; x.lineJoin = 'round'; x.stroke(); } };
const path = (x, pts, w, col) => { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) p.length === 4 ? x.quadraticCurveTo(p[0], p[1], p[2], p[3]) : x.lineTo(p[0], p[1]); x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = col; x.stroke(); };
const lgrad = (x, x0, y0, x1, y1, stops) => { const g = x.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
const cloth = fn => (x, B, S, VW) => { x.save(); x.translate(B.cx, B.cy); x.scale(B.rx / RX, 1); fn(x, S, VW); x.restore(); };
const offOf = (VW, p) => (VW && VIEWS[VW.view] != null ? VW.facing * VIEWS[VW.view] * 126 : 0) + ((p && p.turn) || 0) * 126;
const isBack = VW => !!VW && VW.view === 'back';
const capPath = (x, cap) => { x.beginPath(); x.moveTo(cap[0][0], cap[0][1]); for (const q of cap.slice(1)) q.length === 4 ? x.quadraticCurveTo(...q) : x.lineTo(...q); x.closePath(); };

// ---------- причёски ----------
// style: 'part' — короткая с пробором; 'messy' — взъерошенная; 'curly' — кудри; 'bun' — гладкая с пучком на затылке; 'pony' — хвост;
//        'bob' — каре до скул; 'fringeBald' — венчик вокруг лысины
function hair(x, S, VW, p, st) {
  const ink = S.colors.ink, o = offOf(VW, p) * .5, f = VW ? VW.facing : 0, g = (a, b) => lgrad(x, -130, -170, 120, -20, [[0, st.light], [.5, st.mid], [1, st.dark]]);
  if (st.style === 'fringeBald') {                                            // венчик: только над ушами и на затылке
    for (const sd of [-1, 1]) poly(x, [[sd * 136, -10], [sd * 146, -70, sd * 118, -104], [sd * 96, -84], [sd * 112, -50, sd * 116, 10]], g(), ink, S.lw * .8);
    if (isBack(VW)) poly(x, [[-136, -10], [-120, -70, 0, -76], [120, -70, 136, -10], [0, 20, -136, -10]], g(), ink, S.lw * .8);
    path(x, [[-60, -112], [-20, -122, 30, -118]], 7, 'rgba(255,255,255,.35)');   // блик лысины
    return;
  }
  // массовка (ревью раунда 1, S14: статисты не должны быть похожи на главных — у Маска, Альтмана, Дарио пробор/зачёс/кудри):
  // 'afro' — пышная круглая шапка кудрей выше головы; 'buzz' — короткий ёжик по своду черепа; 'bald' — лысый с бликом
  if (st.style === 'bald') { path(x, [[-70, -108], [-24, -126, 34, -122]], 9, 'rgba(255,255,255,.4)'); for (const sd of [-1, 1]) poly(x, [[sd * 134, -6], [sd * 140, -48, sd * 122, -70], [sd * 112, -40], [sd * 118, 10]], g(), ink, S.lw * .7); return; }
  if (st.style === 'buzz') { const cap2 = [[-132, -40], [-140, -120, -70, -150], [0, -160, 70, -150], [140, -120, 132, -40], [118, -70, 80, -98], [o, -112, -80, -98], [-118, -70, -132, -40]];
    capPath(x, cap2); x.fillStyle = g(); x.fill(); x.lineWidth = S.lw * .8; x.strokeStyle = ink; x.stroke(); x.save(); capPath(x, cap2); x.clip();
    for (let i = 0; i < 40; i++) { const a = (i * 37) % 260 - 130, b = -150 + ((i * 53) % 60); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(a, b, 3, 3); } x.restore(); return; }
  if (st.style === 'afro') { if (isBack(VW)) { x.beginPath(); x.ellipse(0, -120, 205, 150, 0, 0, TAU); x.fillStyle = g(); x.fill(); x.lineWidth = S.lw; x.strokeStyle = ink; x.stroke(); return; }
    x.save(); x.beginPath(); x.rect(-320, -420, 640, 340); x.clip();   // шапка кудрей выше лба (лицо открыто)
    x.beginPath(); x.ellipse(o * .3, -132, 205, 140, 0, 0, TAU); x.fillStyle = g(); x.fill(); x.lineWidth = S.lw; x.strokeStyle = ink; x.stroke(); x.restore();
    for (const sd of [-1, 1]) poly(x, [[sd * 150, -90], [sd * 172, -40, sd * 140, 8], [sd * 124, -40]], g(), ink, S.lw * .8);
    x.save(); x.beginPath(); x.ellipse(o * .3, -132, 205, 140, 0, 0, TAU); x.clip(); for (let i = 0; i < 14; i++) { x.beginPath(); x.arc(-170 + i * 26, -200 + ((i * 41) % 70), 18, 0, TAU); x.lineWidth = 3.5; x.strokeStyle = 'rgba(0,0,0,.3)'; x.stroke(); } x.restore(); return; }
  if (st.style === 'bun' || st.style === 'pony') {                            // пучок/хвост за головой (со стороны затылка)
    const bx = isBack(VW) ? 0 : -f * 120 - (f ? 0 : 0), by = st.style === 'bun' ? -150 : -110;
    if (st.style === 'bun') { x.beginPath(); x.ellipse(isBack(VW) ? 0 : -f * 110, isBack(VW) ? -150 : -160, 58, 50, 0, 0, TAU); x.fillStyle = g(); x.fill(); x.lineWidth = S.lw; x.strokeStyle = ink; x.stroke(); }
    else poly(x, [[bx, by], [bx - f * 60 - 20, by + 60, bx - f * 40, by + 190], [bx - f * 10 + 20, by + 120, bx + 20, by + 10]], g(), ink, S.lw);
  }
  if (isBack(VW)) { poly(x, [[-136, 92], [-162, -112, -80, -168], [0, -190, 80, -168], [162, -112, 136, 92], [0, 158, -136, 92]], g(), ink, S.lw); return; }   // затылок: волосы до шеи, низ головы закрыт (белый серп снизу читался улыбкой — ведущий, демо xAI)
  let cap;
  if (st.style === 'messy' || st.style === 'curly') {
    const j = st.style === 'curly' ? 16 : 22;
    cap = [[-136, -20], [-160, -100, -112, -150], [-90, -184, -40, -170], [0, -200, 40, -172], [96, -186, 112, -146], [160, -104, 136, -20],
      [124, -60], [o + 96, -70 + j, o + 70, -86], [o + 44, -66 + j * .4, o + 20, -92], [o - 10, -70, o - 40, -90], [o - 70, -68, o - 96, -86], [-124, -58]];
  } else if (st.style === 'bob') {
    cap = [[-150, 60], [-176, -96, -96, -158], [0, -184, 96, -158], [176, -96, 150, 60], [118, 66], [128, -20, 110, -64], [o + 60, -80, o + 10, -96], [o - 40, -82, o - 100, -66], [-128, -20, -118, 66]];
  } else {                                                                       // part / bun / pony — гладко, пробор
    cap = [[-134, -24], [-146, -112, -80, -152], [0, -168, 84, -150], [146, -112, 134, -24], [124, -60], [112, -88, o + 34, -98], [o - 16, -114], [o - 58, -100, -110, -88], [-126, -58]];
  }
  capPath(x, cap); x.fillStyle = g(); x.fill(); x.lineWidth = S.lw; x.strokeStyle = ink; x.lineJoin = 'round'; x.stroke();
  x.save(); capPath(x, cap); x.clip();
  if (st.style === 'curly') for (let i = 0; i < 9; i++) { const a = -150 + i * 34, b = -150 + ((i * 37) % 3) * 16; x.beginPath(); x.arc(a, b, 16, 0, TAU); x.lineWidth = 3.5; x.strokeStyle = 'rgba(0,0,0,.35)'; x.stroke(); }
  else for (const [a, b] of [[o + 50, -96], [o - 70, -98], [o + 100, -86]]) path(x, [[a, b], [a + (a > o ? 14 : -14), b - 30, a + (a > o ? 40 : -40), b - 46]], 3, 'rgba(0,0,0,.35)');
  x.restore();
  path(x, [[-84, -128], [-34, -152, 30, -150]], 7, `rgba(255,255,255,${st.gloss ?? .3})`);
}
// очки: прямоугольные для чтения (полуоправа) — у редактора
function readers(x, S, VW, p) {
  if (isBack(VW)) return; const ink = S.colors.ink, comp = VW ? (VW.view === 'side' ? .6 : .86) : 1, o = offOf(VW, p);
  const ecx = (S.face.eyes[0].x + S.face.eyes[1].x) / 2, E = S.face.eyes.map(e => [(e.x - ecx) * comp + ecx + o, e.y + 8]);
  for (const [ex, ey] of E) { x.beginPath(); x.roundRect(ex - 34, ey - 16, 68, 34, [4, 4, 14, 14]); x.fillStyle = 'rgba(190,215,235,.16)'; x.fill(); x.lineWidth = 5; x.strokeStyle = ink; x.stroke(); path(x, [[ex - 18, ey - 6], [ex - 8, ey - 12]], 3, 'rgba(255,255,255,.35)'); }
  path(x, [[E[0][0] + 34, E[0][1] - 6], [(E[0][0] + E[1][0]) / 2, E[0][1] - 14, E[1][0] - 34, E[1][1] - 6]], 4.5, ink);
}
// гарнитура (аналитик 2): дуга над головой и микрофон к щеке
function headset(x, S, VW, p) {
  const ink = S.colors.ink, f = VW ? VW.facing : 1, o = offOf(VW, p) * .3;
  path(x, [[-140 + o, 0], [o, -230, 140 + o, 0]], 12, ink);
  if (isBack(VW)) return;
  const cx = -f * 132 + o * .6; x.beginPath(); x.ellipse(cx, 6, 26, 40, 0, 0, TAU); x.fillStyle = '#26262e'; x.fill(); x.lineWidth = 5; x.strokeStyle = ink; x.stroke();
  path(x, [[cx, 30], [cx + f * 40, 90, cx + f * 120, 92]], 6, ink); ell(x, cx + f * 124, 92, 12, 10, '#3a3a44', ink, 3);
}
const H = (st, extra) => (x, Hd, S, VW, p) => { hair(x, S, VW, p, st); if (extra) extra(x, S, VW, p); };
HATS.LB_editor = H({ style: 'fringeBald', light: '#e8e6e2', mid: '#b8b5b0', dark: '#7c7a78' }, readers);
HATS.LB_home = H({ style: 'messy', light: '#8a6a48', mid: '#5c4128', dark: '#2e2014', gloss: .2 });
HATS.LB_guest = H({ style: 'part', light: '#3c3a44', mid: '#16141a', dark: '#060508', gloss: .45 });
HATS.LB_spokes = H({ style: 'part', light: '#4a4038', mid: '#2a221c', dark: '#100c0a' });
HATS.LB_an1 = H({ style: 'buzz', light: '#e0a066', mid: '#b0642e', dark: '#5e3016', gloss: .15 });   // ведущий (S14): не кудри, как у Дарио/Бэнкман-Фрида — рыжий ёжик
HATS.LB_an2 = H({ style: 'pony', light: '#3a3036', mid: '#1a1418', dark: '#08060a' }, headset);
HATS.LB_board = H({ style: 'bob', light: '#f2f2f4', mid: '#c4c6cc', dark: '#8a8c94', gloss: .5 });
HATS.LB_aide1 = H({ style: 'buzz', light: '#d8d8dc', mid: '#a8a8b0', dark: '#6a6a72' });   // ведущий (S14): не пробор, как у Маска/Альтмана — седой ёжик
HATS.LB_aide2 = H({ style: 'bun', light: '#f1d9a0', mid: '#cfae6c', dark: '#8c6d36', gloss: .45 });

// ---------- одежда ----------
// костюм: пиджак, рубашка, галстук (tie: null — без галстука, ворот расстёгнут)
const suit = ({ lapel, lapelHi = 'rgba(220,220,235,.25)', tie, tieKnot, shirt = '#F2EFE8', badge, pearls }) => cloth((x, S, VW) => {
  const ink = S.colors.ink;
  if (isBack(VW)) { path(x, [[0, -150], [0, 160]], 3, 'rgba(0,0,0,.45)'); return; }
  poly(x, [[-34, -150], [34, -150], [0, -40]], shirt, null);
  if (tie) { poly(x, [[-9, -140], [9, -140], [11, -124], [-11, -124]], tieKnot || tie, ink, 2.5); poly(x, [[-11, -124], [11, -124], [8, -50], [0, -38], [-8, -50]], tie, ink, 2.5); path(x, [[-3, -118], [-2, -60]], 2.5, 'rgba(255,255,255,.18)'); }
  else path(x, [[-20, -148], [0, -120], [20, -148]], 3, 'rgba(0,0,0,.35)');
  if (pearls) for (let i = -4; i <= 4; i++) ell(x, i * 8, -128 + Math.abs(i) * -2.2 + 8, 5, 5, '#f4efe4', 'rgba(0,0,0,.3)', 1.5);
  poly(x, [[-34, -150], [-84, -136], [-60, -92], [-30, 0], [0, -40]], lapel, ink, 4);
  poly(x, [[34, -150], [84, -136], [60, -92], [30, 0], [0, -40]], lapel, ink, 4);
  path(x, [[-78, -130], [-50, -42]], 3, lapelHi);
  for (const py of [24, 74]) ell(x, 0, py, 6.5, 6.5, '#121218', ink, 2.5);
  path(x, [[0, -40], [0, 160]], 2.5, 'rgba(0,0,0,.4)');
  if (badge) { path(x, [[-30, -150], [-20, -30]], 4, badge); path(x, [[30, -150], [20, -30]], 4, badge); x.save(); x.translate(0, -12); x.beginPath(); x.roundRect(-24, -4, 48, 62, 5); x.fillStyle = '#f2f2ee'; x.fill(); x.lineWidth = 3; x.strokeStyle = ink; x.stroke(); x.fillStyle = badge; x.fillRect(-24, -4, 48, 14); x.restore(); }
  path(x, [[-90, -60], [-100, 0, -90, 60]], 10, 'rgba(210,220,240,.12)');
});
// рубашка с подтяжками (редактор)
const shirtBraces = cloth((x, S, VW) => {
  const ink = S.colors.ink;
  for (const sd of [-1, 1]) path(x, [[sd * 52, -150], [sd * 46, 160]], 13, '#9e2630');
  if (isBack(VW)) { path(x, [[-52, -150], [0, -40], [52, -150]], 13, '#9e2630'); return; }
  poly(x, [[-30, -152], [-6, -152], [0, -126], [-24, -132]], '#ffffff', ink, 3); poly(x, [[30, -152], [6, -152], [0, -126], [24, -132]], '#ffffff', ink, 3);
  poly(x, [[-10, -126], [10, -126], [12, -112], [-12, -112]], '#5a1820', ink, 2.5); poly(x, [[-12, -112], [12, -112], [16, -40], [4, -30], [-6, -42]], '#6e1e28', ink, 2.5);   // ослабленный, сбит набок
  for (const py of [-80, -20, 40, 100]) ell(x, -2, py, 4.5, 4.5, '#e8e4dc', 'rgba(0,0,0,.35)', 1.5);
  path(x, [[-80, -60], [-90, 0, -80, 60]], 9, 'rgba(255,255,255,.4)');
});
// кардиган поверх футболки (хозяин дома)
const cardigan = cloth((x, S, VW) => {
  const ink = S.colors.ink;
  if (isBack(VW)) { path(x, [[0, -150], [0, 160]], 3, 'rgba(0,0,0,.35)'); return; }
  poly(x, [[-44, -150], [44, -150], [36, 160], [-36, 160]], '#ECE8DE', null);
  path(x, [[-34, -146], [0, -122, 34, -146]], 5, '#cfc8b8');
  poly(x, [[-44, -150], [-110, -120], [-110, 160], [-36, 160]], null, ink, 4); poly(x, [[44, -150], [110, -120], [110, 160], [36, 160]], null, ink, 4);
  for (const py of [-40, 20, 80]) ell(x, 40, py, 6, 6, '#2e3a48', ink, 2);
  for (let k = -100; k <= -50; k += 10) path(x, [[k, -100], [k, 150]], 1.6, 'rgba(255,255,255,.07)');
  poly(x, [[-104, 60], [-56, 60], [-56, 110], [-104, 110]], null, 'rgba(0,0,0,.35)', 3);
});
// рубашка с ослабленным галстуком (аналитик 1)
const shirtTie = (tie) => cloth((x, S, VW) => {
  const ink = S.colors.ink;
  if (isBack(VW)) { path(x, [[0, -150], [0, 160]], 3, 'rgba(0,0,0,.3)'); return; }
  poly(x, [[-30, -152], [-6, -152], [0, -126], [-24, -132]], '#dbe8f6', ink, 3); poly(x, [[30, -152], [6, -152], [0, -126], [24, -132]], '#dbe8f6', ink, 3);
  poly(x, [[-10, -120], [10, -120], [12, -106], [-12, -106]], tie, ink, 2.5); poly(x, [[-12, -106], [12, -106], [10, -30], [0, -18], [-10, -30]], tie, ink, 2.5);
  for (const py of [-60, 0, 60, 120]) ell(x, 0, py, 4.5, 4.5, '#f4f4f4', 'rgba(0,0,0,.35)', 1.5);
  path(x, [[-80, -60], [-90, 0, -80, 60]], 9, 'rgba(255,255,255,.35)');
});
const rad = (c0, c1, c2) => ({ at: [-44, -76], r0: 12, to: [-8, -10], r1: 205, stops: [[0, c0], [.45, c1], [1, c2]] });
function make(name, hat, o) {
  const c = detective({ name, hat: { type: hat }, colors: { hair: o.hair || '#2A2024', stache: o.stache || o.hair || '#2A2024' }, shoe: o.shoe || '#121010',
    face: { restEye: o.eye || 'dot', restMouth: o.mouth || 'flat', browCol: o.brow || o.hair || '#2A2024', moustache: !!o.moustache, stacheK: o.stacheK || .8 },
    body: { fillRadial: rad(...o.body), inside: [o.inside] } });
  c.spec.rig = { ...c.spec.rig, plantLegs: .02, armLayer: 'front' };
  return c;
}
export const editor = () => make('editor', 'LB_editor', { hair: '#8c8a86', stache: '#9a9894', moustache: true, stacheK: .9, eye: 'lid', mouth: 'flat', body: ['#ffffff', '#e8e4dc', '#a8a296'], inside: shirtBraces, shoe: '#2a1c14' });
export const homeowner = () => make('homeowner', 'LB_home', { hair: '#5c4128', eye: 'dot', mouth: 'smile', body: ['#7d8fa8', '#56667e', '#2c3648'], inside: cardigan, shoe: '#8c3a3a' });
export const guest = () => make('guest', 'LB_guest', { hair: '#16141a', eye: 'lid', mouth: 'smirk', body: ['#55555e', '#2e2e36', '#121218'], inside: suit({ lapel: '#2c2c34', tie: null }) });
export const spokesman = () => make('spokesman', 'LB_spokes', { hair: '#2a221c', eye: 'dot', mouth: 'flat', body: ['#5c5c64', '#34343c', '#18181e'], inside: suit({ lapel: '#2e2e36', tie: '#5fa82c', tieKnot: '#4a8a20', badge: '#76b900' }) });
export const analyst1 = () => make('analyst1', 'LB_an1', { hair: '#241a14', eye: 'dot', mouth: 'flat', body: ['#cfe0f2', '#9fb8d6', '#5e7896'], inside: shirtTie('#2a3f6e'), shoe: '#2a1c14' });
export const analyst2 = () => make('analyst2', 'LB_an2', { hair: '#1a1418', eye: 'lid', mouth: 'flat', body: ['#4a4a52', '#26262c', '#0e0e12'], inside: suit({ lapel: '#202026', tie: null, shirt: '#f4f2ee' }) });
export const boardMember = () => make('boardMember', 'LB_board', { hair: '#c4c6cc', eye: 'lid', mouth: 'flat', body: ['#4d5f8c', '#2a3658', '#141a2e'], inside: suit({ lapel: '#25304e', tie: null, shirt: '#eef0f4', pearls: true }) });
export const aide1 = () => make('aide1', 'LB_aide1', { hair: '#4a3220', eye: 'dot', mouth: 'flat', body: ['#4d5f8c', '#2a3658', '#141a2e'], inside: suit({ lapel: '#25304e', tie: '#b3222c', tieKnot: '#8a1820' }) });
export const aide2 = () => make('aide2', 'LB_aide2', { hair: '#cfae6c', brow: '#8c6d36', eye: 'lid', mouth: 'flat', body: ['#8a8c94', '#5e6068', '#2e3036'], inside: suit({ lapel: '#4e5058', tie: null, shirt: '#f4f2ee' }) });

// ---------- постановка героя в координатах плейта (общий помощник глав 7–10) ----------
// o = { C, at:[x,y] плейта (ступни или сиденье), fs, pin: 'feet'|'seat', stance: 'stand'|'sitR'|'sitL', view, facing, sp, keys, look, lean, tilt, seed,
//       light:[dx,dy] (noirShade), L/R: { k 0..1, to:[x,y] плейта } — кисть уходит от покоя к точке по дуге, handset: 'L'|'R' (+ handsetK) — трубка у уха,
//       heldL/heldR: (ctx, P экран, s) — предмет в кисти (рисуется ПЕРЕД кистью-точкой: кисть перекрывает его край), shadow: true — контактная тень,
//       mouth: принудительный рот, blinkOff, only: 'base'|'front' }
import { act, blinkAt, shoulder, restHand, arcHand, noirShade, clamp, elbowIK } from 'engine';
// L003: лица таблицы FACE (worried, scared, calm, stone, smile, jawDrop, …) регистрируются в EMO только при импорте actions.js.
// Без него act() молча подставлял neutral (улыбку). Импорт — только в сборке L003 (L001/L002 не затронуты). FIX_faces.md
import 'engine/chars/actions.js';
import { EMO as EMO_ } from 'engine/chars/stickman.js';
// имена из постановки L003, которых нет ни в EMO, ни в FACE (sad — гл. 0, surprised — гл. 2, 3, 4, 7, happy — гл. 5) — свои лица L003
{ const rest = () => ({ hL: [-15, 215], hR: [-15, 215], bL: 1, bR: 1 });
  const L3F = { sad: { eyes: 'dot', mouth: 'frown', brows: [10, .6] }, surprised: { eyes: 'wide', mouth: 'o', brows: [22, .2] },
    happy: { eyes: 'closed', mouth: 'smile', brows: [10, 0], blush: .5 } };
  for (const k in L3F) if (!EMO_[k]) EMO_[k] = { ...L3F[k], body: rest }; }
import { toS, fig, loc, toPlate, contact } from './staging/common.js';
import { mouth as mouthOf, talkK, NOW } from './words.js';   // рот по словам L002 (animatic/words.json)
// трубка у уха (копия production/L001/film/staging/desk.js handsetAt — без импорта локации L001 с её плейтами)
export function handsetAt(x, S, side, ink = '#141014') {
  const h = S.head, cx = side * (h.rx * .98), cy = h.y + 30;
  x.save(); x.translate(cx, cy); x.rotate(side * .18); x.lineJoin = 'round';
  x.beginPath(); x.roundRect(-30, -78, 60, 156, 14); x.fillStyle = '#16161c'; x.fill(); x.lineWidth = 8; x.strokeStyle = ink; x.stroke();
  x.beginPath(); x.roundRect(-20, -66, 40, 132, 8); x.fillStyle = 'rgba(120,170,230,.28)'; x.fill();
  x.beginPath(); x.moveTo(-side * 18, -60); x.lineTo(-side * 18, 40); x.lineWidth = 4; x.strokeStyle = 'rgba(255,255,255,.25)'; x.stroke();
  x.restore();
  return [cx, cy + 70];
}
export function bodyPt(S, p, q) { let [x, y] = q; const hy = S.rig.hipY, lean = p.lean || 0, hipDy = (p.bob || 0) + (p.sq || 0) * 60 * (S.u ?? 1); y -= hy; x *= 1 + (p.sq || 0) * .6; y *= 1 - (p.sq || 0); const c = Math.cos(lean), s = Math.sin(lean); return [x * c - y * s + (p.dx || 0), x * s + y * c + hy + hipDy + (p.dy || 0)]; }
const shadeCache = new Map();
// ---------- руки на тёмном костюме (ревью 1 L004, системное: Тан, Трамп, Отеллини, Гелсингер — рука-трубка тушью тонула в пиджаке) ----------
// suitDark(S): средний тон пиджака (fillRadial stops[1] / body.fill) темнее порога — рука рисуется «рукавом»: светлый контур (подсветка края),
//   сам рукав светлым тоном пиджака, белая манжета у запястья и светлая кисть с обводкой тушью (как лицо). C.spec.litArms = true|false — вручную;
//   person({ lit: false }) — выключить в плане. Светлые костюмы/рубашки (инженер Intel, TSMC, зритель) — без изменений.
export const SEAT_ARM = 1.15;
const hexLum = c => { const m = /^#?([0-9a-f]{6})$/i.exec(String(c || '').trim()); if (!m) return 1; const n = parseInt(m[1], 16); return (.299 * (n >> 16) + .587 * ((n >> 8) & 255) + .114 * (n & 255)) / 255; };
export function suitDark(S) {
  if (S.litArms != null) return !!S.litArms;
  if (S._suitDark == null) { const st = S.body && S.body.fillRadial && S.body.fillRadial.stops; S._suitDark = hexLum(st ? st[1][1] : S.body && S.body.fill) < .25; }
  return S._suitDark;
}
export const sleeveTone = S => { const st = S.body && S.body.fillRadial && S.body.fillRadial.stops; const c = st ? st[0][1] : '#4a4a52'; return hexLum(c) < .2 ? '#4c4c56' : c; };
export const LIT = { rim: 'rgba(222,212,196,.92)', cuff: '#f4f1ea', hand: '#f7f4ef', handShade: '#ddd6cc' };
// кисть: светлая с обводкой тушью (lit) или точка тушью (как было)
export function handDot(ctx, S, P, s, lit) {
  ctx.save(); ctx.beginPath(); ctx.arc(P[0], P[1], (lit ? 12.5 : 12) * s, 0, Math.PI * 2);
  if (lit) { ctx.fillStyle = LIT.hand; ctx.fill(); ctx.lineWidth = Math.max(1.2, 2.6 * s); ctx.strokeStyle = S.colors.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(P[0] + 2.5 * s, P[1] + 2.5 * s, 8.5 * s, .1, 1.6); ctx.lineWidth = Math.max(1, 2.4 * s); ctx.strokeStyle = LIT.handShade; ctx.stroke(); }
  else { ctx.fillStyle = S.colors.ink; ctx.fill(); }
  ctx.restore();
}
// рукав поверх нарисованной руки: pts = [плечо, локоть, кисть] (экран; плечо = null — только предплечье, для armsOver поверх стола), s — пикс. на ед.
export function litArm(ctx, S, pts, s, o = {}) {
  const [a, e, h] = pts; if (!e || !h) return;
  const fl = Math.hypot(h[0] - e[0], h[1] - e[1]) || 1, ux = (h[0] - e[0]) / fl, uy = (h[1] - e[1]) / fl, rH = 12.5 * s;
  const cuffL = Math.min(fl * .35, 7 * s), cw = [h[0] - ux * (rH * .7 + cuffL), h[1] - uy * (rH * .7 + cuffL)], c1 = [h[0] - ux * rH * .7, h[1] - uy * rH * .7];
  const path = () => { ctx.beginPath(); if (a) { ctx.moveTo(a[0], a[1]); ctx.lineTo(e[0], e[1]); } else ctx.moveTo(e[0], e[1]); ctx.lineTo(cw[0], cw[1]); };
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = LIT.rim; ctx.lineWidth = 15.5 * s; path(); ctx.stroke();                         // подсветка края рукава
  ctx.strokeStyle = S.colors.ink; ctx.lineWidth = 12.6 * s; path(); ctx.stroke();                    // обводка тушью
  ctx.strokeStyle = sleeveTone(S); ctx.lineWidth = 9.4 * s; path(); ctx.stroke();                    // рукав (светлый тон пиджака)
  ctx.lineCap = 'butt'; ctx.strokeStyle = S.colors.ink; ctx.lineWidth = 14 * s; ctx.beginPath(); ctx.moveTo(cw[0] - ux * s, cw[1] - uy * s); ctx.lineTo(c1[0] + ux * s, c1[1] + uy * s); ctx.stroke();
  ctx.strokeStyle = LIT.cuff; ctx.lineWidth = 11.2 * s; ctx.beginPath(); ctx.moveTo(cw[0], cw[1]); ctx.lineTo(c1[0], c1[1]); ctx.stroke();   // манжета рубашки
  ctx.restore();
  if (o.hand !== false) handDot(ctx, S, h, s, true);
}
// герой не оставляет за собой трансформ/состояние канваса (вид со спины сдвигал трансформ — всё, что рисовалось после, уезжало)
export function person(ctx, v, t, T, o) { ctx.save(); try { return personRaw(ctx, v, t, T, o); } finally { ctx.restore(); } }
// кто говорит голосом героя (words.json): sp по рисунку героя, если постановка не задала sp (sp: '' — немой). Ревью раунда 1, S5: у Даниэлы
// рот не открывался ни на одной реплике — в постановке не было sp. Роли с двумя голосами (ENGINEER / ENGINEER 2) — по имени рисунка.
export const SP_OF = { musk: 'MUSK', dario: 'DARIO', daniela: 'DANIELA', altman: 'ALTMAN', sbf: 'SBF', sbfPrison: 'SBF', jensen: 'JENSEN', trader: 'TRADER',
  reporter: 'REPORTER', student: 'STUDENT', user: 'USER', worker: 'WORKER', foreman: 'FOREMAN', coach: 'COACH', boxer: 'BOXER', boxerTag: 'BOXER', assistant: 'ASSISTANT',
  inmate: 'INMATE', buyer: 'BUYER', lawyer: 'LAWYER', suitLawyer: 'LAWYER', clerk: 'CLERK', clerkFtx: 'CLERK', clerkFtxB: 'CLERK', customer: 'CUSTOMER', neighbor: 'NEIGHBOR',
  neighbor2: 'NEIGHBOR 2', guard: 'GUARD', usher: 'USHER', accountant: 'ACCOUNTANT', accountant2: 'ACCOUNTANT 2', staffer: 'STAFFER', staffer2: 'STAFFER 2',
  amazonBanker: 'AMAZON BANKER', googleBanker: 'GOOGLE BANKER', interviewer: 'INTERVIEWER', boardMember: 'BOARD MEMBER', engineer: 'ENGINEER', engineer2: 'ENGINEER 2' };
const TALKY = new Set(['talk']);             // эмоции, у которых рот «говорит» сам (липфлап движка) — без своих слов рот закрыт
const G_ = typeof window !== 'undefined' ? window : globalThis;
// точку экрана -> итоговый кадр (для телеметрии QA при transform ядра)
const scrPt = (ctx, P) => { const m = ctx.getTransform(); return [m.a * P[0] + m.c * P[1] + m.e, m.b * P[0] + m.d * P[1] + m.f]; };
function personRaw(ctx, v, t, T, o) {
  const C = o.C, S = C.spec, pin = o.pin || 'feet', seed = o.seed ?? 3;
  if (S.tallK && o.fs) o = { ...o, fs: o.fs * S.tallK };   // L005: рост героя (Волкер ×1.14, Банкер ×1.04) — ступни/сиденье на месте, фигура выше
  const key = (o.light || [-1, -.5]).join(','); if (!shadeCache.has(key)) shadeCache.set(key, noirShade(o.light || [-1, -.5], { warm: o.warm || '#ffc47a' })); S.shade = shadeCache.get(key);
  if (o.shade) S.shade = o.shade;   // L006: свой свет облика (Garage 2005: тёплая тень-серп вместо сине-лиловой) — chars_L6.js garageShade(dir)
  const p = act(t, o.keys || [[0, 'neutral']]);
  if (p.mouth === 'teeth' || p.mouth === 'teethOpen') p.mouth = 'open';
  S.stanceNow = o.stance || (pin === 'seat' ? 'sitR' : 'stand');   // L005: одежда знает, сидит ли герой (подол тобы — только стоя)
  Object.assign(p, { blink: o.blinkOff ? 0 : blinkAt(t + seed * .7, seed), view: o.view || 'threeQuarter', facing: o.facing ?? 1, stance: o.stance || (pin === 'seat' ? 'sitR' : 'stand'), look: o.look || p.look || [0, 0] });
  p.bob = (p.bob || 0) * .3; p.sq = (p.sq || 0) * .3; p.lean = (p.lean || 0) * .35 + (o.lean || 0); p.tilt = (p.tilt || 0) * .5 + (o.tilt || 0);
  if (o.turn) p.turn = o.turn;
  if (o.pose) Object.assign(p, o.pose);   // поправки позы (dy — сдвиг фигуры: садится и т.п.; legs — ноги ходьбы act.walk; legs: [] — ноги скрыты)
  const sp = o.sp !== undefined ? o.sp : SP_OF[S.name] || '';
  // рот: на своих словах — липфлап; без слов — рот покоя героя (а не «говорящий» рот эмоции talk: у слушающего рот был открыт, S5)
  const restM = o.rest || (TALKY.has(p.name) ? S.face.restMouth || 'flat' : p.mouth === 'O' ? 'O' : p.mouth);
  p.mouth = o.mouth || (o.laugh ? p.mouth : mouthOf(sp, T, restM, seed));
  if (o.eyes) p.eyes = o.eyes; if (o.brows) p.brows = o.brows;
  // кисти: цель (фигура до корпуса) -> не дальше длины руки от плеча (иначе предмет в кисти отрывался от нарисованной кисти: R4 микрофон)
  // ревью 1 L004 (системное): у сидящего руки длиннее (SEAT_ARM) — кисть дотягивается до стола/телефона; o.armK — свой множитель
  const AL = S.rig.armL * (o.armK ?? (pin === 'seat' ? SEAT_ARM : 1)), L = AL * .985, req = {};
  const reach = (side, q) => { const sh = shoulder(S, side), d = Math.hypot(q[0] - sh[0], q[1] - sh[1]); return d > L ? [sh[0] + (q[0] - sh[0]) * L / d, sh[1] + (q[1] - sh[1]) * L / d] : q; };
  const hand = (side, m) => {
    const rest = restHand(S, side), sh = shoulder(S, side), sw = o.swing && o.swing[side < 0 ? 0 : 1];
    if (o.handset === (side < 0 ? 'L' : 'R')) { const k = clamp(o.handsetK ?? 1); return arcHand(sh, rest, [side * S.head.rx * .95 + side * 18, S.head.y + 70], k); }
    if (!m || !(m.k > .001)) return m && m.rest ? m.rest : sw || rest;
    const to = m.fig || loc(S, p, o.at, o.fs, m.to, pin), r = arcHand(sh, m.rest || sw || rest, to, m.k); req[side] = r;   // QA: текущая цель на дуге
    return r;
  };
  const hl = reach(-1, hand(-1, o.L)), hr = reach(1, hand(1, o.R));
  const el = elbowIK(shoulder(S, -1), hl, AL, -1).e, er = elbowIK(shoulder(S, 1), hr, AL, 1).e;
  p.arms = [o.hideArm === 'L' ? null : { to: hl, w: 11, L: AL }, o.hideArm === 'R' ? null : { to: hr, w: 11, L: AL }];
  const lit = o.lit ?? suitDark(S);   // тёмный костюм: рукав с контуром, манжета, светлая кисть (ревью 1 L004: руки Тана/Трампа тонули в пиджаке)
  const sP = q => toS(v, toPlate(S, o.at, o.fs, bodyPt(S, p, q), pin));
  const s0 = o.fs * v.k;
  if (o.before) o.before(ctx, { s: s0, seatS: toS(v, o.at), p });
  if (o.shadow && o.only !== 'front') { const F = toS(v, pin === 'feet' ? o.at : [o.at[0] + (p.facing || 1) * 140 * o.fs, o.at[1] + 300 * o.fs]), s = o.fs * v.k; contact(ctx, F[0], F[1] + 3 * s, (o.shadowW || 150) * s, 22 * s, .55, -(o.light || [-1])[0] * .3); }
  if (o.only !== 'front') fig(ctx, C, p, v, o.at, o.fs, pin, { only: 'base' });
  const HL = sP(hl), HR = sP(hr), EL = sP(el), ER = sP(er);
  const out = { p, hl: HL, hr: HR, el: EL, er: ER, s: s0, head: sP([S.head.x || 0, S.head.y]), seatS: toS(v, o.at), lit, S,
    sh: [sP(shoulder(S, -1)), sP(shoulder(S, 1))], aL: Math.atan2(HL[1] - EL[1], HL[0] - EL[0]), aR: Math.atan2(HR[1] - ER[1], HR[0] - ER[0]),
    reachL: !req[-1] || Math.hypot(req[-1][0] - hl[0], req[-1][1] - hl[1]) < 2, reachR: !req[1] || Math.hypot(req[1][0] - hr[0], req[1][1] - hr[1]) < 2 };
  const PEO = (G_.__PEOPLE ||= []); if (PEO.length > 64) PEO.splice(0, 32);
  PEO.push({ n: G_.__CURN || 0, name: S.name, head: scrPt(ctx, out.head), r: 134 * out.s });   // кто где в кадре (подпись нижней трети — под своим героем)
  if (G_.__TLON) { const s = out.s, hd = out.head, F = toS(v, pin === 'feet' ? o.at : [o.at[0], o.at[1] + 300 * o.fs]), H0 = scrPt(ctx, hd);
    (G_.__TL ||= []).push({ k: 'p', n: G_.__CURN || 0, name: S.name, sp, view: p.view, facing: p.facing, head: H0, r: Math.abs(scrPt(ctx, [hd[0] + 134 * s, hd[1]])[0] - H0[0]),
      feet: scrPt(ctx, F), hl: scrPt(ctx, HL), hr: scrPt(ctx, HR), reqL: req[-1] ? scrPt(ctx, sP(req[-1])) : null, reqR: req[1] ? scrPt(ctx, sP(req[1])) : null,
      heldL: !!o.heldL, heldR: !!o.heldR, pin, walk: !!o.swing, mouth: p.mouth, speaking: !!sp && p.mouth !== restM }); }
  if (o.only === 'base') return out;
  if (o.under) o.under(ctx, out);
  fig(ctx, C, p, v, o.at, o.fs, pin, { only: 'front' });
  if (lit) for (const [i, side] of [[0, 'L'], [1, 'R']]) if (o.hideArm !== side)
    litArm(ctx, S, [out.sh[i], i ? out.er : out.el, i ? out.hr : out.hl], out.s, { hand: !(i ? o.heldR : o.heldL) && o.handset !== side });
  if (o.handset) { const side = o.handset === 'L' ? -1 : 1, P0 = toS(v, toPlate(S, o.at, o.fs, [0, 0], pin)), P1 = toS(v, toPlate(S, o.at, o.fs, [1, 0], pin)), sc = P1[0] - P0[0];
    if ((o.handsetK ?? 1) > .55) { ctx.save(); ctx.translate(P0[0], P0[1]); ctx.scale(sc, sc); ctx.translate(0, S.rig.hipY);   /* L005: P0 — уже точка [0,0] фигуры; лишний сдвиг на пин (−q) опускал трубку сидящего к бедру */ ctx.rotate(p.lean || 0); ctx.translate(0, -S.rig.hipY); handsetAt(ctx, S, side, S.colors.ink); ctx.restore();
      const hp = side < 0 ? out.hl : out.hr; handDot(ctx, S, hp, out.s, lit); } }
  // предмет в кисти: рисуется в точке НАРИСОВАННОЙ кисти (после ограничения длиной руки), кисть-точка — поверх (перед предметом).
  // 4-й аргумент — угол предплечья и т.п. (act.held() поворачивает предмет вместе с предплечьем; старые heldX его не читают)
  if (o.heldL) { o.heldL(ctx, out.hl, out.s, { a: out.aL, e: out.el, side: -1, s: out.s, reach: out.reachL }); handDot(ctx, S, out.hl, out.s, lit); }
  if (o.heldR) { o.heldR(ctx, out.hr, out.s, { a: out.aR, e: out.er, side: 1, s: out.s, reach: out.reachR }); handDot(ctx, S, out.hr, out.s, lit); }
  if (o.after) o.after(ctx, out);
  return out;
}
// агенты у двери (гл. 9): те же люди, что в машине (agent1/agent2 из chars.js — стрижки инспектора и гида), но без наушников
import '../../L001/scenes/dc_inspection/chars.js';
export const fieldAgent1 = () => make('fieldAgent1', 'L_inspector', { hair: '#2A2024', eye: 'lid', mouth: 'flat', body: ['#6a6870', '#3c3a42', '#1c1b20'], inside: suit({ lapel: '#35333b', tie: '#121116', tieKnot: '#0c0b0e' }) });
export const fieldAgent2 = () => make('fieldAgent2', 'L_guide', { hair: '#141015', eye: 'dot', mouth: 'flat', body: ['#4d5f8c', '#2a3658', '#141a2e'], inside: suit({ lapel: '#25304e', tie: '#5d8fc9', tieKnot: '#3f6ea8' }) });

// ======================= гл. 2 (рабочий B): Denny's, кухня, родственники =======================
// очки в прямоугольной оправе (Дженсен 1993/1997, Крис, Кёртис)
function rectGlasses(x, S, VW, p) {
  if (isBack(VW)) return; const ink = S.colors.ink, comp = VW ? (VW.view === 'side' ? .6 : .86) : 1, o = offOf(VW, p);
  const ecx = (S.face.eyes[0].x + S.face.eyes[1].x) / 2, E2 = S.face.eyes.map(e => [(e.x - ecx) * comp + ecx + o, e.y + 2]);
  for (const [ex, ey] of E2) { x.beginPath(); x.roundRect(ex - 36, ey - 22, 72, 44, 9); x.fillStyle = 'rgba(175,205,225,.18)'; x.fill(); x.lineWidth = 6; x.strokeStyle = ink; x.stroke(); path(x, [[ex - 20, ey - 8], [ex - 8, ey - 16]], 3.5, 'rgba(255,255,255,.35)'); }
  path(x, [[E2[0][0] + 36, E2[0][1] - 6], [(E2[0][0] + E2[1][0]) / 2, E2[0][1] - 16, E2[1][0] - 36, E2[1][1] - 6]], 5, ink);
}
// борода (Крис): короткая, по линии челюсти — от висков к подбородку, внутри контура головы; рот открыт (внутренний край ниже рта),
// над ртом — узкие усы. Прежняя (тёмный серп на пол-лица, закрывал рот) — замечание Рауана 2026-11-19.
function beard(x, S, VW, p) { if (isBack(VW)) return; const o = offOf(VW, p), h = S.head, rx = h.rx, ry = h.ry, ix = o * .25, y0 = 26, ic = [ix, 0, rx - 22, ry - 34];
  x.save(); x.beginPath(); x.ellipse(0, 0, rx - 3, ry - 3, 0, 0, Math.PI * 2); x.clip();
  // полоса вдоль челюсти: низ головы (ниже y0) минус внутренний эллипс — бакенбарды ~27 ед. (сверху сходят на нет), подбородок ~34; почти симметрично и в 3/4; рот внутри чистой зоны
  const g = x.createLinearGradient(0, y0, 0, y0 + 18); g.addColorStop(0, 'rgba(94,65,40,0)'); g.addColorStop(1, 'rgba(94,65,40,1)');
  x.beginPath(); x.rect(-rx - 6, y0, rx * 2 + 12, ry + 12); x.ellipse(ic[0], ic[1], ic[2], ic[3], 0, 0, Math.PI * 2); x.fillStyle = g; x.fill('evenodd');
  x.beginPath(); x.ellipse(ic[0], ic[1], ic[2], ic[3], 0, Math.PI * .18, Math.PI * .82); x.lineWidth = 3; x.strokeStyle = 'rgba(40,24,14,.45)'; x.stroke();   // мягкий внутренний край у подбородка
  for (let i = 0; i < 9; i++) { const a = Math.PI * (.2 + i * .075), px = ic[0] + Math.cos(a) * (rx - 10), py = Math.sin(a) * (ry - 14); x.fillStyle = 'rgba(30,18,10,.35)'; x.beginPath(); x.arc(px, py, 3, 0, Math.PI * 2); x.fill(); }   // ворс
  x.restore();
  x.beginPath(); x.moveTo(-34 + o, 40); x.quadraticCurveTo(-14 + o, 28, o, 34); x.quadraticCurveTo(14 + o, 28, 34 + o, 40); x.quadraticCurveTo(o, 44, -34 + o, 40); x.closePath();   // усы над ртом
  x.fillStyle = '#5e4128'; x.fill(); x.lineWidth = 2.5; x.strokeStyle = 'rgba(40,24,14,.6)'; x.stroke(); }
const both = (...fns) => (x, S, VW, p) => fns.forEach(f => f(x, S, VW, p));
// круглые очки (массовка: репортёр и т.п.)
function roundGlasses(x, S, VW, p) { if (isBack(VW)) return; const ink = S.colors.ink, comp = VW ? (VW.view === 'side' ? .6 : .86) : 1, o = offOf(VW, p);
  const ecx = (S.face.eyes[0].x + S.face.eyes[1].x) / 2, E2 = S.face.eyes.map(e => [(e.x - ecx) * comp + ecx + o, e.y + 2]);
  for (const [ex, ey] of E2) { x.beginPath(); x.arc(ex, ey, 30, 0, TAU); x.fillStyle = 'rgba(175,205,225,.16)'; x.fill(); x.lineWidth = 5.5; x.strokeStyle = ink; x.stroke(); }
  path(x, [[E2[0][0] + 30, E2[0][1] - 4], [(E2[0][0] + E2[1][0]) / 2, E2[0][1] - 12, E2[1][0] - 30, E2[1][1] - 4]], 4.5, ink); }
HATS.LB_j93 = H({ style: 'part', light: '#3c3a44', mid: '#16141a', dark: '#060508', gloss: .4 }, rectGlasses);
HATS.LB_teen = H({ style: 'messy', light: '#3a3640', mid: '#1a181e', dark: '#0a090c', gloss: .25 });
HATS.LB_chris = H({ style: 'part', light: '#7a5434', mid: '#4a3220', dark: '#20140c' }, both(beard, rectGlasses));
HATS.LB_curtis = H({ style: 'messy', light: '#a08a64', mid: '#6e5a3c', dark: '#3a2c18' }, rectGlasses);
HATS.LB_waitress = H({ style: 'bun', light: '#c8642a', mid: '#9a4a1c', dark: '#5a2a0c', gloss: .35 });
HATS.LB_aunt = H({ style: 'bob', light: '#7a5434', mid: '#4a3220', dark: '#20140c', gloss: .3 });
HATS.LB_uncle = H({ style: 'fringeBald', light: '#8a7a6a', mid: '#5a4a3a', dark: '#2a2018' });
HATS.LB_kid = H({ style: 'part', light: '#3a3640', mid: '#1a181e', dark: '#0a090c', gloss: .3 });
// одежда
const polo = (col, collar) => cloth((x, S, VW) => { const ink = S.colors.ink; if (isBack(VW)) { path(x, [[0, -150], [0, 160]], 3, 'rgba(0,0,0,.3)'); return; }
  poly(x, [[-34, -152], [-4, -152], [0, -120], [-26, -128]], collar, ink, 3); poly(x, [[34, -152], [4, -152], [0, -120], [26, -128]], collar, ink, 3);
  path(x, [[0, -122], [0, -70]], 3, 'rgba(0,0,0,.4)'); for (const py of [-108, -84]) ell(x, 0, py, 4, 4, '#f4f4f4', ink, 1.5); path(x, [[-80, -60], [-90, 0, -80, 60]], 9, 'rgba(255,255,255,.25)'); });
const apron = (shirt, stripe) => cloth((x, S, VW) => { const ink = S.colors.ink; if (stripe) for (let y = -150; y < 160; y += 40) { x.fillStyle = stripe; x.fillRect(-120, y, 240, 12); }
  if (isBack(VW)) { path(x, [[-60, -40], [60, -40]], 6, '#f4f2ee'); return; }
  poly(x, [[-62, -120], [62, -120], [72, 160], [-72, 160]], '#f6f3ec', ink, 3.5); path(x, [[-62, -120], [-30, -150]], 5, '#f6f3ec'); path(x, [[62, -120], [30, -150]], 5, '#f6f3ec');
  poly(x, [[-40, 20], [40, 20], [40, 70], [-40, 70]], null, 'rgba(0,0,0,.3)', 3); });
const dress = (col, apronOn) => cloth((x, S, VW) => { const ink = S.colors.ink; if (isBack(VW)) return; poly(x, [[-30, -152], [30, -152], [0, -110]], '#f4f2ee', ink, 3);
  if (apronOn) { poly(x, [[-70, -20], [70, -20], [80, 160], [-80, 160]], '#f6f3ec', ink, 3.5); path(x, [[-70, -20], [70, -20]], 6, '#f6f3ec'); }
  for (let i = 0; i < 6; i++) ell(x, -70 + (i * 37) % 140, -100 + i * 40, 7, 7, 'rgba(255,255,255,.35)', null); });
const plaid = (a, b) => cloth((x, S, VW) => { for (let k = -120; k < 120; k += 36) { x.fillStyle = a; x.fillRect(k, -160, 12, 320); x.fillRect(-120, k, 240, 12); } if (isBack(VW)) return;
  poly(x, [[-30, -152], [-4, -152], [0, -124], [-24, -130]], b, S.colors.ink, 3); poly(x, [[30, -152], [4, -152], [0, -124], [24, -130]], b, S.colors.ink, 3); });
const knit = (col) => cloth((x, S, VW) => { for (let k = -100; k <= 100; k += 14) path(x, [[k, -150], [k, 150]], 1.6, 'rgba(0,0,0,.12)'); if (isBack(VW)) return; path(x, [[-40, -150], [0, -112], [40, -150]], 8, col); });

// ======================= L002: новые герои (2026-11-20) =======================
// Узнаваемость — одной-двумя деталями (правило стиля: без карикатуры лица); голоса подобраны по этим рисункам.
//   musk     — Илон Маск: тёмно-каштановые волосы, зачёсаны назад; чёрный пиджак поверх чёрной футболки
//   dario    — Дарио Амодеи: тёмные кудри, очки в прямоугольной оправе, тёмно-синий свитер
//   daniela  — Даниэла Амодеи: светло-каштановое каре ниже скул, бордовый жакет, светлая блуза
//   sbf      — Сэм Бэнкман-Фрид: копна тёмных кудрей, мятая серая футболка; sbfPrison — та же голова, тюремная рубашка хаки
//   altman   — Сэм Альтман: короткие русые волосы, серый свитер
//   grokDraw — Grok как персонаж: чёрный кубик с кривой светящейся ухмылкой и очками (не стикмен)
const tee = (col, neck = 'rgba(0,0,0,.35)') => cloth((x, S, VW) => {
  if (isBack(VW)) { path(x, [[-50, -150], [0, -140], [50, -150]], 4, neck); return; }
  path(x, [[-38, -150], [0, -118], [38, -150]], 7, neck);
  for (const sd of [-1, 1]) path(x, [[sd * 30, -40], [sd * 44, 40]], 2.5, 'rgba(0,0,0,.14)');
  path(x, [[-80, -60], [-90, 0, -80, 60]], 9, 'rgba(255,255,255,.14)');
});
const blazerTee = (lapel, teeCol) => cloth((x, S, VW) => {
  const ink = S.colors.ink;
  if (isBack(VW)) { path(x, [[0, -150], [0, 160]], 3, 'rgba(0,0,0,.45)'); return; }
  poly(x, [[-36, -150], [36, -150], [30, -10], [-30, -10]], teeCol, null); path(x, [[-26, -150], [0, -128], [26, -150]], 5, 'rgba(255,255,255,.12)');
  poly(x, [[-36, -150], [-86, -136], [-62, -92], [-34, 20], [-22, -20]], lapel, ink, 4);
  poly(x, [[36, -150], [86, -136], [62, -92], [34, 20], [22, -20]], lapel, ink, 4);
  path(x, [[-78, -130], [-50, -42]], 3, 'rgba(220,220,235,.18)'); path(x, [[-90, -60], [-100, 0, -90, 60]], 10, 'rgba(210,220,240,.10)');
});
const prisonShirt = cloth((x, S, VW) => {
  const ink = S.colors.ink;
  if (isBack(VW)) { path(x, [[0, -150], [0, 160]], 3, 'rgba(0,0,0,.3)'); return; }
  poly(x, [[-34, -152], [-4, -152], [0, -118], [-26, -126]], '#b8a27a', ink, 3); poly(x, [[34, -152], [4, -152], [0, -118], [26, -126]], '#b8a27a', ink, 3);
  path(x, [[0, -118], [0, 160]], 2.5, 'rgba(0,0,0,.35)'); for (const py of [-80, -20, 40, 100]) ell(x, 0, py, 4.5, 4.5, '#e8dcc0', 'rgba(0,0,0,.35)', 1.5);
  poly(x, [[-80, -110], [-44, -110], [-44, -78], [-80, -78]], null, 'rgba(0,0,0,.3)', 3);
});
// копна кудрей SBF: поверх обычных кудрей — крупные завитки, выходящие за силуэт головы
function mop(x, S, VW, p) {
  // копна — единым силуэтом: сначала толстые контуры всех завитков (внешняя граница), потом заливки поверх (внутри — без контуров),
  // иначе свет/тень ложились пятнами и кудри казались полупрозрачными (проверка теней 2026-11-20)
  const ink = S.colors.ink, o = offOf(VW, p) * .5, C = [];
  for (let i = 0; i < 13; i++) { const a = Math.PI * (1.02 + i * .075), r = 160 + (i % 3) * 8; C.push([Math.cos(a) * r * .9 + o, Math.sin(a) * r * .8 - 16, 30 + (i % 2) * 6]); }
  for (const [cx, cy, rr] of C) { x.beginPath(); x.arc(cx, cy, rr + 4, 0, TAU); x.fillStyle = ink; x.fill(); }
  const g = lgrad(x, -150, -220, 150, -40, [[0, '#3e3028'], [.5, '#221a14'], [1, '#0e0a08']]);
  for (const [cx, cy, rr] of C) { x.beginPath(); x.arc(cx, cy, rr, 0, TAU); x.fillStyle = g; x.fill(); }
  for (const [cx, cy, rr] of C) { x.beginPath(); x.arc(cx - rr * .2, cy - rr * .25, rr * .55, Math.PI * 1.1, Math.PI * 1.6); x.lineWidth = 4; x.strokeStyle = 'rgba(255,230,200,.16)'; x.stroke(); }
}
// Маск по фото (Wikimedia, 2025): высокий лоб с залысинами на висках, объёмные русо-каштановые волосы, зачёсанные вверх и назад,
// короткие виски над ушами. Рисуется своей «шапкой» волос: передний край высоко, у висков — углы залысин.
const MUSK_HAIR_DY = 16;
HATS.L2_musk = (x, Hd, S, VW, p) => {
  x.save(); x.translate(0, MUSK_HAIR_DY);   // вся причёска чуть ниже (замечание Рауана 2026-11-20)
  const ink = S.colors.ink, o = offOf(VW, p) * .55, f = VW ? VW.facing : 0;
  if (isBack(VW)) { poly(x, [[-136, 10], [-150, -120, -70, -190], [40, -206, 128, -150], [150, -60, 136, 10], [0, 30]], lgrad(x, -130, -200, 120, 0, [[0, '#8a6a4c'], [.5, '#5a4230'], [1, '#2e2016']]), ink, S.lw); x.restore(); return; }   // L004: restore — без него вид со спины оставлял save/clip (лист героев обрывался после Маска)
  // масса волос: сверху и сзади, перед — высокая линия с углами залысин
  // передний край на лбу (y ≈ −96…−104, лоб открыт от бровей), углы залысин у висков подняты (y ≈ −120), объём сверху до −230
  // v3 (Рауан 2026-11-20, «прическу подправь»): не «шлем» — макушка круглая и ниже, бока прижаты к черепу и короче,
  // спереди приподнятый зачёс назад, пряди — дугами назад к макушке (как на фото), а не вертикальные полосы
  // v5 (Рауан: «съезжает» в 3/4, потом «волосы срезал»): масса волос строится по своду самого черепа — дуга эллипса головы
  // с объёмом к макушке, без клипа. В 3/4 сторона затылка (видимая) закрыта волосами до уха, сторона лица — висок открыт.
  const RX = 134, RY = 132.3, CY = -MUSK_HAIR_DY, d2r = Math.PI / 180, tilt = f * 10;
  const side = f > 0 ? 1 : f < 0 ? -1 : 0;                     // куда смотрит лицо
  // концы дуги, градусы (y вниз, верх = 270): сторона лица выше (висок открыт), сторона затылка ниже (до уха)
  const [from, to] = side > 0 ? [194, 334] : side < 0 ? [346, 206] : [196, 344];
  const arcPt = A => { const sA = Math.sin((A - tilt) * d2r), k = 1.035 + .5 * Math.pow(Math.max(0, -sA), 3); return [RX * Math.cos(A * d2r) * k, CY + RY * Math.sin(A * d2r) * k]; };
  const arc = []; for (let i = 0, n = 22; i <= n; i++) arc.push(arcPt(from + (to - from) * i / n));
  const oo = o;
  const [ex, ey] = arc[arc.length - 1], [sx, sy] = arc[0];
  const R = Math.max(ex, sx), L = Math.min(ex, sx);
  const front = [[R * .92, Math.min(ey, sy) - 18], [R * .84, -106, oo + 92, -122],   // угол залысины (сторона +x)
    [oo + 62, -112, oo + 34, -104], [oo + 12, -96, oo - 10, -102],                                    // передний край, мягкий мысок
    [oo - 40, -106, oo - 70, -116], [oo - 100, -124, L * .86, -98], [L * .92, -70]];                   // угол залысины (сторона −x)
  // дуга идёт от −x к +x поверху; передний край — обратно от +x к −x
  const arcLR = arc[0][0] < arc[arc.length - 1][0] ? arc : arc.slice().reverse();
  const cap = [...arcLR, ...front];
  poly(x, cap, lgrad(x, -120, -230, 120, -70, [[0, '#a88560'], [.5, '#76583a'], [1, '#43301f']]), ink, S.lw);
  x.save(); capPath(x, cap); x.clip();
  // пряди: от линии лба дугой назад к макушке (сторона зачёса — от лица)
  const bk = f >= 0 ? -1 : 1;
  for (let k = -3; k <= 3; k++) path(x, [[oo + k * 28, -104 - Math.abs(k) * 5], [oo + k * 26 + bk * 26, -172, oo + k * 22 + bk * 70, -214]], 3.5, 'rgba(40,26,16,.38)');
  path(x, [[oo - 60, -176], [oo + 10, -214, oo + 84, -204]], 9, 'rgba(255,236,210,.26)');   // блик на зачёсе
  x.restore();
  x.restore();
};
HATS.L2_dario = H({ style: 'curly', light: '#4a3a30', mid: '#261c16', dark: '#0e0a08', gloss: .15 }, rectGlasses);
HATS.L2_daniela = H({ style: 'bob', light: '#c49a6c', mid: '#8a6440', dark: '#4a3420', gloss: .4 });
HATS.L2_sbf = H({ style: 'curly', light: '#3a2e28', mid: '#1e1612', dark: '#0a0806', gloss: .1 }, mop);
HATS.L2_altman = H({ style: 'part', light: '#a08664', mid: '#6e5638', dark: '#34261a', gloss: .25 });
export const musk = () => { const c = make('musk', 'L2_musk', { hair: '#5a4230', brow: '#3a2a1c', eye: 'lid', mouth: 'smirk', body: ['#4a4a52', '#26262e', '#0c0c10'], inside: suit({ lapel: '#1e1e26', tie: '#0e0e12', tieKnot: '#08080a', shirt: '#f6f4f0' }) }); c.spec.head.ry *= 1.05; return c; };   // вытянутое лицо, тёмный костюм, белая рубашка, чёрный галстук (как на фото)
export const dario = () => make('dario', 'L2_dario', { hair: '#261c16', eye: 'dot', mouth: 'flat', body: ['#4c5e86', '#2c3a5c', '#141c30'], inside: knit('#3a4a70') });
export const daniela = () => { const c = make('daniela', 'L2_daniela', { hair: '#8a6440', brow: '#5a4028', eye: 'lid', mouth: 'smile', body: ['#a85a64', '#7a3440', '#3e1820'], inside: suit({ lapel: '#6a2a34', tie: null, shirt: '#f4ece4' }), shoe: '#2a1418' }); c.spec.hat.shadeCutY = -40; return c; };   // тень: пряди у щёк не выкусывают светлую дыру
export const sbf = () => { const c = make('sbf', 'L2_sbf', { hair: '#1e1612', eye: 'dot', mouth: 'flat', body: ['#a8a8ae', '#7e7e86', '#4a4a52'], inside: tee('#8a8a92'), shoe: '#3a3a40' }); c.spec.hat.shadeCutY = -60; return c; };   // тень: пряди у щёк не выкусывают светлую дыру
export const sbfPrison = () => { const c = make('sbfPrison', 'L2_sbf', { hair: '#1e1612', eye: 'dot', mouth: 'flat', body: ['#cdb88e', '#a8926a', '#6a5a3e'], inside: prisonShirt, shoe: '#2a2620' }); c.spec.hat.shadeCutY = -60; return c; };   // тень: пряди у щёк не выкусывают светлую дыру
export const altman = () => make('altman', 'L2_altman', { hair: '#6e5638', eye: 'dot', mouth: 'flat', body: ['#9a9aa2', '#6e6e76', '#3a3a42'], inside: knit('#8a8a92') });

// Grok — персонаж-кубик (свои координаты: центр (0,0), сторона ≈ 2·s). expr: 'grin' | 'worried' | 'smug'; talk 0..1 — рот
// (не задан — сам по словам GROK из words.json: talkK, NOW.T — время фильма); wink 0..1 — подмигивает правой линзой: оправа остаётся,
// линза прикрывается «веком» сверху (не чёрная заплатка, S13); squint 0..1 — щурится обеими
// glassesDy (0..1): очки-«глаза» съезжают вниз по грани (1 — почти до рта) с лёгким перекосом; над ними открываются маленькие глаза кубика
export function grokDraw(x, s = 100, { expr = 'grin', t = 0, talk, look = [0, 0], wink = 0, squint = 0, T, glassesDy = 0 } = {}) {
  if (talk == null) talk = talkK('GROK', T ?? NOW.T, 7);
  const ink = '#0c0c10', bob = Math.sin(t * 2.2) * s * .03;
  x.save(); x.translate(0, bob); x.lineJoin = 'round';
  poly(x, [[-s, -s], [-s * .62, -s * 1.32], [s * 1.38, -s * 1.32], [s, -s]], '#3a3a44', ink, s * .06);
  poly(x, [[s, -s], [s * 1.38, -s * 1.32], [s * 1.38, s * .68], [s, s]], '#1a1a20', ink, s * .06);
  x.beginPath(); x.roundRect(-s, -s, s * 2, s * 2, s * .12); x.fillStyle = lgrad(x, -s, -s, s, s, [[0, '#2c2c34'], [1, '#0e0e12']]); x.fill(); x.lineWidth = s * .06; x.strokeStyle = ink; x.stroke();
  path(x, [[-s * .8, -s * .7], [-s * .3, -s * .9]], s * .07, 'rgba(255,255,255,.18)');
  const lx = look[0] * s * .12, ly = look[1] * s * .08, gd = clamp(glassesDy);
  if (gd > 0) {                                                                                         // глаза под очками (видны, когда очки съехали)
    for (const sd of [-1, 1]) { x.beginPath(); x.ellipse(sd * s * .42 + lx, -s * .22 + ly, s * .07, s * .09, 0, 0, TAU); x.fillStyle = '#e8f0ff'; x.fill();
      x.beginPath(); x.arc(sd * s * .42 + lx, -s * .2 + ly, s * .035, 0, TAU); x.fillStyle = '#060608'; x.fill(); }
    x.save(); x.translate(0, gd * s * .42); x.rotate(gd * .07);
  }
  for (const sd of [-1, 1]) {
    const L0 = sd * s * .42 - s * .3 + lx, T0 = -s * .38 + ly, lw = s * .6, lh = s * .32, lid = clamp(Math.max(sd > 0 ? wink : 0, squint * .55));
    x.beginPath(); x.roundRect(L0, T0, lw, lh, [s * .06, s * .06, s * .16, s * .16]); x.fillStyle = '#060608'; x.fill();
    if (lid > 0) { x.save(); x.clip(); x.fillStyle = '#2a2a32'; x.fillRect(L0, T0, lw, lh * lid);                                     // веко за стеклом (цвет «кожи» кубика)
      x.beginPath(); x.moveTo(L0 + lw * .12, T0 + lh * lid); x.quadraticCurveTo(L0 + lw / 2, T0 + lh * lid + lh * .22 * lid, L0 + lw * .88, T0 + lh * lid); x.lineWidth = s * .045; x.strokeStyle = '#d9d2c0'; x.stroke(); x.restore(); }
    x.beginPath(); x.roundRect(L0, T0, lw, lh, [s * .06, s * .06, s * .16, s * .16]); x.lineWidth = s * .05; x.strokeStyle = '#d9d2c0'; x.stroke();   // оправа поверх — очки остаются очками
    if (lid < .6) path(x, [[sd * s * .42 - s * .18 + lx, -s * .3 + ly], [sd * s * .42 - s * .06 + lx, -s * .36 + ly]], s * .05, 'rgba(255,255,255,.55)');
  }
  path(x, [[-s * .12 + lx, -s * .24 + ly], [s * .12 + lx, -s * .24 + ly]], s * .05, '#d9d2c0');
  if (gd > 0) x.restore();
  const glow = '#e8f0ff', o = talk * s * .14; x.lineCap = 'round';
  if (expr === 'worried') { path(x, [[-s * .4, s * .5], [0, s * .36], [s * .4, s * .5]], s * .09, glow); if (talk > .05) { x.beginPath(); x.ellipse(0, s * .5, s * .14, s * .1 * talk, 0, 0, TAU); x.fillStyle = glow; x.fill(); } }
  else if (expr === 'smug') { path(x, [[-s * .36, s * .38], [s * .1, s * .46, s * .46, s * .26]], s * .09, glow); if (talk > .05) { x.beginPath(); x.ellipse(s * .05, s * .44, s * .16, s * .1 * talk, -.15, 0, TAU); x.fillStyle = glow; x.fill(); } }
  else { x.beginPath(); x.moveTo(-s * .5, s * .3); x.quadraticCurveTo(-s * .05, s * .62 + o * 2.2, s * .52, s * .22); x.quadraticCurveTo(s * .05, s * .44 + o * .3, -s * .5, s * .3); x.closePath(); x.fillStyle = glow; x.fill();
    if (talk > .05) { x.beginPath(); x.moveTo(-s * .38, s * .33); x.quadraticCurveTo(0, s * .46 + o * .9, s * .4, s * .27); x.lineWidth = s * .035; x.strokeStyle = '#3a4a6a'; x.stroke(); } }   // рот открыт: тёмная щель
  x.restore();
}

// для массовки L002 (film/chars.js): каркас и одежда — те же помощники, что у героев выше
export { make, suit, tee, blazerTee, knit, shirtTie, polo, H as hairHat, roundGlasses, beard, rectGlasses, both };
export { plaid, apron, dress, cardigan, readers };   // L003: для героев chars_L3.js (Денни'с 1993, шеф, официантка)
