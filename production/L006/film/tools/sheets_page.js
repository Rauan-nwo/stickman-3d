// tools/sheets_page.js — страница листов утверждения L006 (собирает и снимает tools/sheets.mjs). window.SHEETS[имя](canvas) -> true, когда нарисовано.
import { walk } from '../act.js';
import { person, CAST, chad, steve, javed, garageShade, camcorder, backFig, torsoFig, shadowFig, ratDraw, SUITS } from '../chars_L6.js';
import { PROPS, keyboard, crt, cup, cappuccino, notebook, PAL6 } from '../props_L6.js';
import { drawRecipe, RECIPE_LIST } from '../staging/extras.js';
import { BY_NAME } from '../staging/locs.js';
import { ytPlayer, reenactFrame } from 'engine/templates/ytplayer.js';
import { GAPS } from './sheets_gaps.js';
import { EXTRA } from './sheets_extra.js';

const V = { cx: 960, cy: 540, k: 1 }, INK = '#1a1210', TAU = Math.PI * 2;
const SH = (d = [.5, -1]) => garageShade(d);
function label(x, s, px, py, size, col = '#FFE9B8', align = 'left') { x.font = '700 ' + size + 'px Arial'; x.textAlign = align; x.textBaseline = 'alphabetic'; x.lineWidth = 6; x.strokeStyle = 'rgba(0,0,0,.75)'; x.lineJoin = 'round'; x.strokeText(s, px, py); x.fillStyle = col; x.fillText(s, px, py); }
const bg = (x, W, H) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#4a3026'); g.addColorStop(1, '#2a1a16'); x.fillStyle = g; x.fillRect(0, 0, W, H); };
const cell = (x, x0, y0, w, h, fn, fill = 'rgba(255,214,160,.07)') => { x.save(); x.beginPath(); x.rect(x0, y0, w, h); x.clip(); if (fill) { x.fillStyle = fill; x.fillRect(x0, y0, w, h); } fn(); x.restore(); };
const floorLine = (x, x0, y, w) => { x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(x0, y, w, 4); };
// чёрный силуэт: рисуем героя в отдельный холст и заливаем чёрным по альфе
function silhouette(x, x0, y0, w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.translate(-x0, -y0); fn(g);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  x.fillStyle = '#efe6d2'; x.fillRect(x0, y0, w, h); x.drawImage(c, x0, y0); }
const P = (x, o) => person(x, V, .4, 0, { sp: '', blinkOff: true, shadow: true, light: [.5, -1], warm: '#ffc070', ...o });
// стол для поз «сидит / печатает»: столешница + фасад кодом; корпус -> стол -> предметы -> руки
function deskPose(x, cx, top, w, C, fs, o = {}) {
  const seat = [cx, top + 100 * fs], base = { C, at: seat, fs, pin: 'seat', view: o.view || 'threeQuarter', facing: o.facing ?? 1, pose: { legs: [] }, keys: [[0, o.face || 'calm']], look: o.look, chair: true,
    L: { k: 1, to: o.L || [cx - 56, top + 56] }, R: { k: 1, to: o.R || [cx + 56, top + 56] }, heldR: o.heldR };
  P(x, { ...base, only: 'base', shadow: false });
  const g = x.createLinearGradient(0, top, 0, top + 130); g.addColorStop(0, '#d08040'); g.addColorStop(1, '#93481f');
  x.beginPath(); x.moveTo(cx - w / 2 + 30, top); x.lineTo(cx + w / 2 - 30, top); x.lineTo(cx + w / 2, top + 110); x.lineTo(cx - w / 2, top + 110); x.closePath(); x.fillStyle = g; x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.lineJoin = 'round'; x.stroke();
  x.fillStyle = '#7a3a1c'; x.fillRect(cx - w / 2, top + 110, w, 400); x.strokeRect(cx - w / 2, top + 110, w, 400);
  if (o.items) o.items(x);
  P(x, { ...base, only: 'front', shadow: false });
}

// ================= лист 1: главные =================
const MAIN = [['chad', 'Чад Хёрли', chad, () => notebook(1), 'дизайнер · длинные светлые волосы, блокнот'], ['steve', 'Стив Чен', steve, () => cappuccino(), 'инженер · волосы торчком, худи с капюшоном за спиной, капучино'],
  ['javed', 'Джавед Карим', javed, () => camcorder(1), 'инженер · короткая стрижка с чёткой линией, рубашка, камера']];
const EMOS = ['happy', 'worried', 'surprised', 'annoyed'];
function charsMain(cv) {
  const LEFT = 30, TOP = 150, RH = 600, cols = [['анфас + предмет', 340], ['профиль', 300], ['силуэт (чёрным)', 340], ...EMOS.map(e => [e, 250]), ['сидит, печатает', 520], ['идёт', 340], ['стоит, 3/4', 330]];
  const Wd = LEFT + cols.reduce((a, c) => a + c[1], 0) + 30, BAND = 560, Ht = TOP + RH * 3 + BAND + 40; cv.width = Wd; cv.height = Ht; const x = cv.getContext('2d'); bg(x, Wd, Ht);
  label(x, 'L006 — главные герои (облик «Garage 2005»): анфас, профиль, силуэт, 4 эмоции, 3 позы', 30, 56, 40);
  let cx0 = LEFT; cols.forEach(([n, w]) => { label(x, n, cx0 + w / 2, TOP - 14, 24, '#e8d2a8', 'center'); cx0 += w; });
  const fs = (RH - 110) / 900;
  MAIN.forEach(([id, name, mk, held, note], r) => { const y0 = TOP + r * RH, floor = y0 + RH - 46; let x0 = LEFT; const C = mk();
    label(x, name + ' — ' + note, LEFT + 8, y0 + 34, 26);
    const next = (w, fn, fill) => { cell(x, x0 + 4, y0 + 44, w - 8, RH - 52, () => fn(x0 + w / 2), fill); x0 += w; };
    const front = (g, cx) => person(g, V, .4, 0, { C, at: [cx - 20, floor], fs, view: 'front', facing: 1, keys: [[0, 'calm']], sp: '', blinkOff: true, shadow: g === x, light: [.5, -1], warm: '#ffc070', R: { k: 1, fig: [158, -440] }, heldR: held() });
    next(cols[0][1], cx => { floorLine(x, cx - 150, floor, 300); front(x, cx); });
    next(cols[1][1], cx => { floorLine(x, cx - 130, floor, 260); P(x, { C, at: [cx, floor], fs, view: 'side', facing: 1, keys: [[0, 'calm']] }); });
    { const w = cols[2][1]; silhouette(x, x0 + 4, y0 + 44, w - 8, RH - 52, g => front(g, x0 + w / 2)); x0 += w; }
    EMOS.forEach(e => next(250, cx => P(x, { C, at: [cx + 8, y0 + RH * .56 + 712 * .62 - 20], fs: .62, view: 'threeQuarter', facing: -1, keys: [[0, e]], light: [-1, -.4], shadow: false }), 'rgba(255,214,160,.12)'));
    next(cols[7][1], cx => deskPose(x, cx, y0 + RH * .7, 440, C, .66, { look: [.3, .5], items: g => { keyboard(g, cx, y0 + RH * .7 + 70, .66); }, L: [cx - 40, y0 + RH * .7 + 56], R: [cx + 40, y0 + RH * .7 + 56] }));
    next(cols[8][1], cx => { floorLine(x, cx - 160, floor, 320); const wk = walk(.3, { C, path: [[cx - 150, floor], [cx + 150, floor]], t0: 0, t1: 1, fs, view: 'side', facing: 1 });
      P(x, { C, at: wk.at, fs: wk.fs, view: wk.view, facing: wk.facing, pose: wk.pose, swing: wk.swing, keys: [[0, 'smile']] }); });
    next(cols[9][1], cx => { floorLine(x, cx - 150, floor, 300); P(x, { C, at: [cx, floor], fs, view: 'threeQuarter', facing: -1, keys: [[0, 'smile']], R: { k: 1, fig: [-156, id === 'chad' ? -400 : -450] }, heldR: id === 'javed' ? camcorder(-1, 0) : id === 'steve' ? cappuccino() : notebook(-1) }); });
  });
  // полоса сравнения: три силуэта рядом (анфас и 3/4) и трое в цвете за одним столом
  const y0 = TOP + RH * 3 + 10, fl = y0 + BAND - 40, f2 = (BAND - 120) / 900; label(x, 'трое рядом: силуэты анфас и 3/4 (должны различаться с первого взгляда) · трое за столом', 30, y0 + 34, 26);
  silhouette(x, LEFT, y0 + 46, 1500, BAND - 56, g => { MAIN.forEach(([id, , mk, held], i) => { person(g, V, .4, 0, { C: mk(), at: [LEFT + 150 + i * 240, fl], fs: f2, view: 'front', facing: 1, keys: [[0, 'calm']], sp: '', blinkOff: true, shadow: false, R: { k: 1, fig: [158, -440] }, heldR: held() });
    person(g, V, .4, 0, { C: mk(), at: [LEFT + 900 + i * 240, fl], fs: f2, view: 'threeQuarter', facing: i === 2 ? -1 : 1, keys: [[0, 'calm']], sp: '', blinkOff: true, shadow: false }); }); });
  cell(x, LEFT + 1530, y0 + 46, Wd - LEFT - 1560, BAND - 56, () => { const top = y0 + BAND * .74, xs = [LEFT + 1530 + 330, LEFT + 1530 + 800, LEFT + 1530 + 1270].map(v2 => v2 * 1), Cs = MAIN.map(m => m[2]());
    const sc = (Wd - LEFT - 1560) / 1600; x.save(); x.translate(LEFT + 1530, 0); x.scale(sc, 1); x.translate(-(LEFT + 1530), 0);
    const o3 = [{ facing: 1, look: [.6, .1], face: 'smile' }, { view: 'front', look: [0, .2], face: 'calm', R: [xs[1] + 70, top + 56 - 46 * .66], heldR: cappuccino() }, { facing: -1, look: [-.6, .1], face: 'smile', R: [xs[2] + 66, top + 56 - 10], heldR: camcorder(-1, 0) }];
    const bases = Cs.map((C, i) => ({ C, at: [xs[i], top + 66], fs: .66, pin: 'seat', view: o3[i].view || 'threeQuarter', facing: o3[i].facing ?? 1, pose: { legs: [] }, keys: [[0, o3[i].face]], look: o3[i].look, chair: true, L: { k: 1, to: [xs[i] - 56, top + 56] }, R: { k: 1, to: o3[i].R || [xs[i] + 56, top + 56] }, heldR: o3[i].heldR }));
    bases.forEach(b => P(x, { ...b, only: 'base', shadow: false }));
    const g = x.createLinearGradient(0, top, 0, top + 120); g.addColorStop(0, '#d08040'); g.addColorStop(1, '#93481f'); x.fillStyle = g; x.fillRect(LEFT + 1530, top, 1700, 110); x.fillStyle = INK; x.fillRect(LEFT + 1530, top - 3, 1700, 6); x.fillStyle = '#7a3a1c'; x.fillRect(LEFT + 1530, top + 110, 1700, 300); x.fillStyle = INK; x.fillRect(LEFT + 1530, top + 107, 1700, 6);
    bases.forEach(b => P(x, { ...b, only: 'front', shadow: false })); x.restore(); });
  return true;
}
// ================= лист 2: второстепенные и обезличенные =================
function charsSide(cv) {
  const rows = Object.entries(CAST.side), COLS = [['анфас + предмет', { view: 'front', facing: 1 }], ['3/4, говорит', { view: 'threeQuarter', facing: 1, mouth: 'open', keys: [[0, 'talk']] }], ['профиль', { view: 'side', facing: -1 }], ['спина', { view: 'back', facing: 1 }], ['силуэт', null]];
  const CW = 250, CH = 400, LB = 250, PW = LB + COLS.length * CW + 20, per = Math.ceil(rows.length / 2), TOP = 130, BAND = 620, Wd = PW * 2 + 20, Ht = TOP + per * CH + BAND + 30; cv.width = Wd; cv.height = Ht; const x = cv.getContext('2d'); bg(x, Wd, Ht);
  label(x, 'L006 — второстепенные герои и обезличенные фигуры (Google, Yahoo, инвесторы, лейбл — без лиц и логотипов)', 30, 56, 38);
  const fs = (CH - 70) / 900;
  rows.forEach(([id, [name, mk, held]], i) => { const px = (i / per | 0) * PW + 10, r = i % per, y0 = TOP + r * CH, floor = y0 + CH - 30; if (r % 2) { x.fillStyle = 'rgba(255,255,255,.035)'; x.fillRect(px, y0, PW - 10, CH); }
    if (r === 0) COLS.forEach(([n], k) => label(x, n, px + LB + k * CW + CW / 2, TOP - 12, 20, '#e8d2a8', 'center'));
    label(x, name, px + 8, y0 + CH / 2 - 8, 22); label(x, id, px + 8, y0 + CH / 2 + 20, 16, '#b8a888');
    COLS.forEach(([, o], k) => { const cx = px + LB + k * CW + CW / 2, C = mk(), dr = (g, oo, sh) => person(g, V, .4, 0, { C, at: [cx, floor], fs, sp: '', blinkOff: true, shadow: sh, light: [.5, -1], warm: '#ffc070', keys: [[0, 'calm']], ...oo });
      if (o) cell(x, px + LB + k * CW + 3, y0 + 3, CW - 6, CH - 6, () => dr(x, { ...o, ...(k === 0 && held ? { R: { k: 1, fig: [150, -440] }, heldR: held } : {}) }, true));
      else silhouette(x, px + LB + k * CW + 3, y0 + 3, CW - 6, CH - 6, g => dr(g, { view: 'threeQuarter', facing: 1 }, false)); }); });
  const y0 = TOP + per * CH + 10; label(x, 'обезличенные: спины (backFig) · торс с руками и бейджем (torsoFig) · силуэт против окна (shadowFig) · крыса с пиццей (ratDraw)', 30, y0 + 34, 24);
  cell(x, 10, y0 + 46, Wd - 20, BAND - 56, () => { const by = y0 + BAND - 10; x.fillStyle = '#5a3a2c'; x.fillRect(10, y0 + 46, Wd - 20, BAND);
    [['googleA', 'Google'], ['googleB', 'Google'], ['yahooA', 'Yahoo'], ['yahooB', 'Yahoo'], ['sequoiaA', 'инвесторы'], ['sequoiaC', 'инвесторы']].forEach(([k, n], i) => { backFig(x, 150 + i * 290, by + 20, .54, { ...SUITS[k], rimSide: i % 2 ? -1 : 1 }); label(x, n, 150 + i * 290, y0 + 84, 20, '#e8d2a8', 'center'); });
    const tx = 1990; x.fillStyle = '#c8a070'; x.fillRect(tx - 190, by - 130, 740, 140); x.fillStyle = INK; x.fillRect(tx - 190, by - 132, 740, 5);
    torsoFig(x, tx, by - 120, .62, { ...SUITS.googleA }); torsoFig(x, tx + 360, by - 120, .62, { ...SUITS.yahooA }); label(x, 'руки и бейджи (кабинка)', tx + 190, y0 + 84, 20, '#e8d2a8', 'center');
    const g = x.createLinearGradient(0, y0, 0, by); g.addColorStop(0, '#6a4a7a'); g.addColorStop(1, '#f29a5e'); x.fillStyle = g; x.fillRect(2560, y0 + 60, 480, BAND); shadowFig(x, 2770, by + 30, .62, { arm: 1 }); label(x, 'лейбл', 2770, y0 + 84, 20, '#e8d2a8', 'center'); });
  // крыса — поверх, в правом нижнем углу второй колонки героев (свободная ячейка)
  ratDraw(x, PW + 10 + LB + 2.5 * CW, TOP + per * CH - 60, 1.5, { t: .3 }); label(x, 'крыса-«сотрудник»', PW + 20, TOP + per * CH - CH / 2, 22);
  return true;
}
// ================= лист 3: реквизит =================
function props(cv) {
  const NC = 5, CW = 560, CH = 430, TOP = 100, rows = Math.ceil(PROPS.length / NC), Wd = NC * CW + 40, Ht = TOP + rows * CH + 30; cv.width = Wd; cv.height = Ht; const x = cv.getContext('2d'); bg(x, Wd, Ht);
  label(x, 'L006 — реквизит (кодом): тарелка с палочками в 5 состояниях — «часы» фильма; техника 2005; предметы сцен', 30, 60, 36);
  PROPS.forEach(([name, fn, o, k], i) => { const x0 = 20 + (i % NC) * CW, y0 = TOP + (i / NC | 0) * CH, cx = x0 + CW / 2, base = y0 + CH - 70;
    cell(x, x0 + 5, y0 + 5, CW - 10, CH - 10, () => { const g = x.createLinearGradient(0, base - 30, 0, y0 + CH); g.addColorStop(0, '#d08040'); g.addColorStop(1, '#93481f'); x.fillStyle = g; x.fillRect(x0, base - 30, CW, CH); x.fillStyle = INK; x.fillRect(x0, base - 33, CW, 5);
      if (fn) fn(x, cx, base, k, o); else { camcorder(1, 1)(x, [cx, base - 14], k); } }, 'rgba(255,214,160,.14)');
    label(x, name, cx, y0 + 44, 26, '#FFE9B8', 'center'); });
  return true;
}
// ================= листы 4–5: локации с тремя главными =================
const TITLES = () => Object.fromEntries(Object.values(BY_NAME).map(m => [m.name, m.meta.id + ' — ' + m.meta.title]));
function locations(cv, names) {
  const NC = 3, PW = 960, PH = 540, CAP = 46, TOP = 80, rows = Math.ceil(names.length / NC), Wd = NC * PW + (NC + 1) * 16, Ht = TOP + rows * (PH + CAP + 12) + 10;
  const off = document.createElement('canvas'); off.width = 1920; off.height = 1080; const o = off.getContext('2d'), T = TITLES();
  cv.width = Wd; cv.height = Ht; const x = cv.getContext('2d'); bg(x, Wd, Ht); label(x, 'L006 — локации с тремя главными героями в масштабе сцены (средний план разметки; … ночь — тот же рисунок)', 20, 52, 34);
  let ok = true; const info = [];
  names.forEach((n, i) => { o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.clearRect(0, 0, 1920, 1080); o.save(); const done = drawRecipe(o, n, 1.3); o.restore(); ok = ok && done;
    const d = o.getImageData(0, 0, 1920, 1080).data; let s = 0; for (let p = 0; p < d.length; p += 64) s += d[p] * .299 + d[p + 1] * .587 + d[p + 2] * .114; info.push(n + ' ' + Math.round(s / (d.length / 64)));
    const px = 16 + (i % NC) * (PW + 16), py = TOP + (i / NC | 0) * (PH + CAP + 12); x.drawImage(off, px, py, PW, PH); x.strokeStyle = INK; x.lineWidth = 3; x.strokeRect(px, py, PW, PH);
    label(x, (T[n.replace(/_night$/, '')] || n) + (/_night$/.test(n) ? ' · НОЧЬ' : ''), px + 6, py + PH + 32, 21); });
  window.LOC_INFO = info; return ok;
}
// ================= лист 6: рамки плеера =================
export const CHAPTERS14 = ['Hook & promise', 'PayPal', 'The split', 'Dating site', 'Me at the zoo', 'Pause', 'Takeoff', '100M a day', 'Lawyers', 'All is lost', 'The call', "Denny's", 'The price', 'Elephants'];
const REL = [{ title: 'The pizzeria downstairs', meta: 'San Mateo · 2005', kind: 'pizza', len: '0:42' }, { title: 'Who paid for the servers?', meta: 'a credit card, mostly', kind: 'server', len: '1:10' }, { title: 'Me at the zoo', meta: '19 seconds', kind: 'zoo', len: '0:19' }];
function player(cv) {
  cv.width = 3840; cv.height = 2160 + 90; const x = cv.getContext('2d'); bg(x, cv.width, cv.height);
  label(x, 'L006 — рамка плеера: обычная (тёплая, приглушённая) и слой «мы представляем» (янтарная, REENACTMENT); шкала из 14 глав, два счётчика', 30, 60, 40);
  const off = document.createElement('canvas'); off.width = 1920; off.height = 1080; const o = off.getContext('2d'), sc = document.createElement('canvas'); sc.width = 1920; sc.height = 1080; const s = sc.getContext('2d');
  const scene = (name, v) => { s.setTransform(1, 0, 0, 1, 0, 0); s.clearRect(0, 0, 1920, 1080); s.save(); const r = drawRecipe(s, name, 1.3, v); s.restore(); return r; };
  const lum = () => { const d = o.getImageData(0, 0, 1920, 1080).data; let a = 0; for (let p = 0; p < d.length; p += 64) a += d[p] * .299 + d[p + 1] * .587 + d[p + 2] * .114; return Math.round(a / (d.length / 64)); };
  let ok = true; const info = [];
  const panel = (i, cap, fn) => { o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.clearRect(0, 0, 1920, 1080); o.save(); ok = fn() && ok; o.restore(); const L = lum(); info.push(cap + ': яркость ' + L);
    x.drawImage(off, (i % 2) * 1920, 90 + (i / 2 | 0) * 1080); label(x, cap + ' · средняя яркость ' + L, (i % 2) * 1920 + 24, 90 + (i / 2 | 0) * 1080 + 1064, 26); };
  panel(0, "1 · обычная рамка, тема 'warm' (слой «было»)", () => { const r = scene('garage'); ytPlayer(o, 9, { theme: 'warm', site: 'ClipBox', title: 'Three guys and a garage', added: 'February 2005', from: 'chad', chapters: CHAPTERS14, total: 930, progress: .235,
    counter: [{ label: 'Views per day', value: 0 }, { label: 'Bank account', value: '$11,400', down: true }], comments: [{ user: 'skater_dan', text: 'wait... anyone can upload here?', at: 0 }, { user: 'mia84', text: 'so it is a dating site? for airplanes?', at: 8.2 }], related: REL,
    video: (c, w, h) => c.drawImage(sc, 0, 0, w, h) }); return r; });
  panel(1, "2 · рамка «мы представляем», тема 'reenact'", () => { const r = scene('paypal_kitchen'); ytPlayer(o, 9, { theme: 'reenact', site: 'ClipBox', title: 'What if we made something simple?', added: 'we imagine · 2002', from: 'reenactment', chapters: CHAPTERS14, total: 930, progress: .16,
    counter: { label: 'Year', value: '2002' }, comments: [{ user: 'narrator', text: 'this conversation is made up. the people are not.', at: 0 }], related: REL.slice(0, 2), relatedTitle: 'Also imagined',
    video: (c, w, h) => c.drawImage(sc, 0, 0, w, h) }); return r; });
  panel(2, '3 · «мы представляем» во весь кадр: reenactFrame поверх сцены', () => { const r = scene('pizza_office'); o.drawImage(sc, 0, 0); reenactFrame(o, 0); return r; });
  panel(3, "4 · два счётчика (бит 8): просмотры растут, деньги падают; тема 'warm'", () => { const r = scene('dennys_booth'); ytPlayer(o, 9, { theme: 'warm', site: 'ClipBox', title: 'Three a.m., a plate of mozzarella sticks', added: 'October 2006', from: 'steve', chapters: CHAPTERS14, total: 930, progress: .83,
    counter: [{ label: 'Views per day', value: 100000000 }, { label: 'Bank account', value: '$ ???', down: true }], comments: [{ user: 'pizzaguy', text: 'how is this free??', at: 0 }, { user: 'lena_k', text: 'who pays for all this', at: 0 }, { user: 'bob2005', text: 'more sticks?', at: 8.4 }], related: REL,
    video: (c, w, h) => c.drawImage(sc, 0, 0, w, h) }); return r; });
  window.PLAYER_INFO = info; return ok;
}
const L1 = RECIPE_LIST.slice(0, 9), L2 = RECIPE_LIST.slice(9);
window.SHEETS = { charsheet_main: charsMain, charsheet_side: charsSide, props, locations_1: cv => locations(cv, L1), locations_2: cv => locations(cv, L2), player_frames: player, ...GAPS, ...EXTRA };
// отдельный кадр локации в полном размере (приёмка): window.FRAME(canvas, имя[, вид])
window.FRAME = (cv, name, view) => { cv.width = 1920; cv.height = 1080; const x = cv.getContext('2d'); return drawRecipe(x, name, 1.3, view ? BY_NAME[name.replace(/_night$/, '')].views[view] : undefined); };
