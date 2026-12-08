// tools/sheets_extra.js — контрольные листы недостающих ассетов по шотлисту (2026-11-30): extra_chars, extra_props, extra_plates, extra_screens.
// Подключён в sheets_page.js: node production/L006/film/tools/sheets.mjs extra_chars extra_props extra_plates extra_screens
import { person, chad, steve, javed, laptopWoman, anon, ANON } from '../chars_L6.js';
import { CAST_X, littleSteve, grandma, groom, teen, footballer, sketchGuy, steveOld, steveMom, reporter, KID_FS } from '../chars_L6x.js';
import { notebook, laptop } from '../props_L6.js';
import * as PX from '../props_L6x.js';
import * as SX from '../screens_L6x.js';
import { datingPage } from '../screens_L6.js';
import { drawRecipe, hero, queueLine, lawyerQueue, fortunePhoto, RECIPES } from '../staging/extras.js';
import { BY_NAME } from '../staging/locs.js';

const INK = '#1a1210', V = { cx: 960, cy: 540, k: 1 }, TAU = Math.PI * 2;
const label = (x, s, px, py, size, col = '#FFE9B8', align = 'left') => { x.font = '700 ' + size + 'px Arial'; x.textAlign = align; x.textBaseline = 'alphabetic'; x.lineWidth = 6; x.strokeStyle = 'rgba(0,0,0,.75)'; x.lineJoin = 'round'; x.strokeText(s, px, py); x.fillStyle = col; x.fillText(s, px, py); };
const bg = (x, W, H) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#4a3026'); g.addColorStop(1, '#2a1a16'); x.fillStyle = g; x.fillRect(0, 0, W, H); };
const P = (x, o) => person(x, V, .4, 0, { sp: '', blinkOff: true, shadow: true, light: [.5, -1], warm: '#ffc070', keys: [[0, 'calm']], ...o });
function grid(cv, title, panels, NC = 3) {
  const PW = 960, PH = 540, CAP = 44, TOP = 80, rows = Math.ceil(panels.length / NC), Wd = NC * PW + (NC + 1) * 16, Ht = TOP + rows * (PH + CAP + 12) + 10;
  const off = document.createElement('canvas'); off.width = 1920; off.height = 1080; const o = off.getContext('2d');
  cv.width = Wd; cv.height = Ht; const x = cv.getContext('2d'); bg(x, Wd, Ht); label(x, title, 20, 52, 32); let ok = true;
  panels.forEach(([cap, fn], i) => { o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.filter = 'none'; o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, 1920, 1080); o.save(); ok = (fn(o) !== false) && ok; o.restore();
    const px = 16 + (i % NC) * (PW + 16), py = TOP + Math.floor(i / NC) * (PH + CAP + 12); x.drawImage(off, px, py, PW, PH); x.strokeStyle = INK; x.lineWidth = 3; x.strokeRect(px, py, PW, PH); label(x, cap, px + 6, py + PH + 31, 21); });
  return ok;
}
function silhouette(x, x0, y0, w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.translate(-x0, -y0); fn(g);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#000'; g.fillRect(0, 0, w, h); x.fillStyle = '#efe6d2'; x.fillRect(x0, y0, w, h); x.drawImage(c, x0, y0); }

// ================= герои =================
function extraChars(cv) {
  const rows = Object.entries(CAST_X), COLS = [['анфас + предмет', { view: 'front', facing: 1 }], ['3/4', { view: 'threeQuarter', facing: 1 }], ['профиль', { view: 'side', facing: -1 }], ['спина', { view: 'back', facing: 1 }], ['силуэт', null], ['на плейте', 'plate']];
  const CW = 250, CH = 400, LB = 250, PW = LB + COLS.length * CW + 20, per = Math.ceil(rows.length / 2), TOP = 130, BAND = 600, Wd = PW * 2 + 20, Ht = TOP + per * CH + BAND + 30;
  const im = BY_NAME.bar_street.L.A()?.plate, im2 = BY_NAME.steve_apt.L.A()?.plate; if (!im || !im2) return false;
  cv.width = Wd; cv.height = Ht; const x = cv.getContext('2d'); bg(x, Wd, Ht);
  label(x, 'L006 — недостающие герои по шотлисту (тот же риг; реальные лица без портретного сходства, футболист и скетч обезличены)', 30, 56, 36);
  rows.forEach(([id, [name, mk, held, k]], i) => { const px = (i / per | 0) * PW + 10, r = i % per, y0 = TOP + r * CH, floor = y0 + CH - 30, fs = (CH - 70) / 900 * k; if (r % 2) { x.fillStyle = 'rgba(255,255,255,.035)'; x.fillRect(px, y0, PW - 10, CH); }
    if (r === 0) COLS.forEach(([n], c) => label(x, n, px + LB + c * CW + CW / 2, TOP - 12, 18, '#e8d2a8', 'center'));
    label(x, name, px + 8, y0 + CH / 2 - 8, 19); label(x, id, px + 8, y0 + CH / 2 + 20, 16, '#b8a888');
    COLS.forEach(([, o], c) => { const cx = px + LB + c * CW + CW / 2, C = hero(mk, 'x_' + id), x0 = px + LB + c * CW + 3, dr = (g, oo, sh) => person(g, V, .4, 0, { C, at: [cx, floor], fs, sp: '', blinkOff: true, shadow: sh, light: [.5, -1], warm: '#ffc070', keys: [[0, 'calm']], ...oo });
      if (!o) return silhouette(x, x0, y0 + 3, CW - 6, CH - 6, g => dr(g, { view: 'threeQuarter', facing: 1 }, false));
      x.save(); x.beginPath(); x.rect(x0, y0 + 3, CW - 6, CH - 6); x.clip();
      if (o === 'plate') { x.drawImage(i % 2 ? im2 : im, 500 + (i * 90) % 600, 300, 500, 780, x0, y0 + 3, CW - 6, CH - 6); dr(x, { view: 'threeQuarter', facing: -1, keys: [[0, 'smile']] }, true); }
      else { x.fillStyle = 'rgba(255,214,160,.07)'; x.fillRect(x0, y0 + 3, CW - 6, CH - 6); dr(x, { ...o, ...(c === 0 && held ? { R: { k: 1, fig: [150, -440] }, heldR: held } : {}) }, true); }
      x.restore(); }); });
  const y0 = TOP + per * CH + 10, fl = y0 + BAND - 40; label(x, 'женихи строем (№88) · очередь у киоска — passerby(i) (№135) · очередь юристов — anon + ANON + портфель (№141, 156) · Стив-старик и маленький Стив', 30, y0 + 34, 22);
  x.save(); x.beginPath(); x.rect(10, y0 + 46, Wd - 20, BAND - 56); x.clip(); x.fillStyle = '#c89a62'; x.fillRect(10, y0 + 46, Wd - 20, BAND); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(10, fl, Wd - 20, 5);
  for (let i = 0; i < 4; i++) P(x, { C: hero(() => groom(i), 'g' + i), at: [130 + i * 200, fl], fs: .5, view: 'threeQuarter', facing: 1, keys: [[0, i % 2 ? 'calm' : 'smile']] });
  queueLine(x, V, .4, { from: [1020, fl], to: [1780, fl - 250], n: 9, fs0: .5, fs1: .16, extra: i => (i === 0 ? { R: { k: 1, fig: [-150, -440] }, heldR: PX.lemonCupHeld() } : {}) });
  lawyerQueue(x, V, .4, { from: [1960, fl], to: [2680, fl - 230], n: 8, fs0: .5, fs1: .18 });
  P(x, { C: hero(steveOld, 'x_steveOld'), at: [2850, fl], fs: .5, view: 'threeQuarter', facing: 1 }); P(x, { C: hero(littleSteve, 'x_littleSteve'), at: [3010, fl], fs: .5 * KID_FS, view: 'threeQuarter', facing: -1, keys: [[0, 'smile']] });
  x.restore(); return true;
}

// ================= реквизит =================
function extraProps(cv) {
  const L = PX.PROPS_X, NC = 5, CW = 560, CH = 430, TOP = 100, rows = Math.ceil(L.length / NC), HB = 620, Wd = NC * CW + 40, Ht = TOP + rows * CH + HB * 2 + 60; cv.width = Wd; cv.height = Ht; const x = cv.getContext('2d'); bg(x, Wd, Ht);
  label(x, 'L006 — недостающий реквизит по шотлисту (кодом, без брендов); внизу — предметы в руках героев', 30, 60, 36);
  L.forEach(([name, fn, o, k, dy = 0], i) => { const x0 = 20 + (i % NC) * CW, y0 = TOP + (i / NC | 0) * CH, cx = x0 + CW / 2, base = y0 + CH - 70;
    x.save(); x.beginPath(); x.rect(x0 + 5, y0 + 5, CW - 10, CH - 10); x.clip(); x.fillStyle = 'rgba(255,214,160,.14)'; x.fillRect(x0, y0, CW, CH);
    const g = x.createLinearGradient(0, base - 30, 0, y0 + CH); g.addColorStop(0, '#d08040'); g.addColorStop(1, '#93481f'); x.fillStyle = g; x.fillRect(x0, base - 30, CW, CH); x.fillStyle = INK; x.fillRect(x0, base - 33, CW, 5);
    if (o.hand) { fn(x, cx + 40, base, k, o); PX.tellerHand(x, cx + 36, base - 235, k * .8, { f: -1 }); }
    else if (o.ball) { fn(x, cx, base, k, o); PX.soccerBall(x, cx + 120, base - 205, k, { air: true, spin: .5 }); PX.soccerBall(x, cx - 150, base, k, {}); }
    else if (o.trio) ['TV', 'MUSIC', 'PIPES'].forEach((s, j) => fn(x, cx - 170 + j * 170, base - (j === 1 ? 40 : 0), k * .8, { label: s }));
    else if (o.set) { PX.partyGlass(x, cx - 150, base, k, {}); PX.lemonCupP(x, cx, base, k, {}); PX.micP(x, cx + 150, base, k, {}); }
    else if (o.set2) { PX.knittingP(x, cx - 110, base + dy, k, {}); PX.houseKey(x, cx + 140, base - 150, k * 1.3, {}); }
    else fn(x, cx, base + dy, k, o);
    x.restore(); label(x, name, cx, y0 + 44, 24, '#FFE9B8', 'center'); });
  const yb = TOP + rows * CH + 20; label(x, 'кисти на предметах: предмет в кисти героя (heldR / heldL) или под кистью', 30, yb + 30, 26);
  const dot = (px, py, s) => { x.beginPath(); x.arc(px, py, 12.5 * s, 0, TAU); x.fillStyle = '#f7f4ef'; x.fill(); x.lineWidth = 2.6 * s; x.strokeStyle = INK; x.stroke(); };
  const SC = [
    ['Чад показывает лист со знаком (№28)', (cx, fl) => P(x, { C: hero(chad), at: [cx - 60, fl], fs: .56, view: 'threeQuarter', facing: 1, keys: [[0, 'smile']], R: { k: 1, fig: [170, -480] }, heldR: PX.signSheetHeld() })],
    ['Чад с коробкой пиццы (№30)', (cx, fl) => P(x, { C: hero(chad), at: [cx, fl], fs: .56, view: 'front', R: { k: 1, fig: [150, -330] }, L: { k: 1, fig: [-150, -330] }, heldR: PX.pizzaBoxHeld({ }) })],
    ['часы на запястье Стива, 3:00 (№57, 187)', (cx, fl) => { PX.wristWatch(x, cx, fl - 240, .78, { h: 3, m: 0, glint: 1 }); }],
    ['женщина бросает ноутбук в бак (№82)', (cx, fl) => { PX.trashBin(x, cx + 150, fl, .56, { lid: 1 }); P(x, { C: hero(laptopWoman), at: [cx - 70, fl], fs: .56, view: 'threeQuarter', facing: 1, keys: [[0, 'annoyed']], R: { k: 1, fig: [190, -520] }, heldR: laptop(1, 1) }); }],
    ['Стив с меню (№180)', (cx, fl) => P(x, { C: hero(steve), at: [cx - 40, fl], fs: .56, view: 'threeQuarter', facing: 1, R: { k: 1, fig: [170, -420] }, heldR: PX.menuHeld({}) })],
    ['Стив за киоском: кисть у банки (№136)', (cx, fl) => { P(x, { C: hero(steve), at: [cx + 10, fl], fs: .5, view: 'front', keys: [[0, 'worried']], shadow: false }); PX.lemonadeStand(x, cx, fl, .5, { coins: 2 }); dot(cx + 90, fl - 186, .5); dot(cx - 85, fl - 150, .5); }],
    ['Стив вручает ключ маме (№160)', (cx, fl) => { P(x, { C: hero(steveMom, 'x_steveMom'), at: [cx + 130, fl], fs: .54, view: 'threeQuarter', facing: -1, keys: [[0, 'happy']] }); P(x, { C: hero(steve), at: [cx - 110, fl], fs: .56, view: 'threeQuarter', facing: 1, keys: [[0, 'smile']], R: { k: 1, fig: [200, -470] }, heldR: PX.keyHeld() }); }],
    ['Стив-старик в кресле (№162)', (cx, fl) => { PX.armchair(x, cx, fl, .56, {}); P(x, { C: hero(steveOld, 'x_steveOld'), at: [cx, fl - 150 * .56], fs: .56, pin: 'seat', view: 'threeQuarter', facing: 1, pose: { legs: [] }, keys: [[0, 'sad']], shadow: false }); PX.armchair(x, cx, fl, .56, { front: true }); }],
    ['юрист с портфелем · конверт в руке (№141, 156)', (cx, fl) => { P(x, { C: hero(() => anon(0), 'anon0'), at: [cx - 110, fl], fs: .56, view: 'threeQuarter', facing: 1, ...ANON, R: { k: 1, fig: [120, -330] }, heldR: PX.briefcaseHeld({ col: '#1c1418' }) }); P(x, { C: hero(() => anon(2), 'anon2v'), at: [cx + 130, fl], fs: .56, view: 'back', facing: 1, R: { k: 1, fig: [150, -440] }, heldR: PX.envelopeHeld({ label: 'TV' }) }); }],
    ['футболист с мячом (№115) · репортёр с блокнотом (№199)', (cx, fl) => { PX.soccerBall(x, cx - 50, fl, .56, {}); P(x, { C: hero(footballer, 'x_footballer'), at: [cx - 140, fl], fs: .56, view: 'threeQuarter', facing: 1, keys: [[0, 'smile']] }); P(x, { C: hero(reporter, 'x_reporter'), at: [cx + 150, fl], fs: .56, view: 'threeQuarter', facing: -1, R: { k: 1, fig: [-150, -450] }, heldR: notebook(-1) }); }]];
  SC.forEach(([cap, fn], i) => { const x0 = 20 + (i % 5) * CW, y0 = yb + 50 + (i / 5 | 0) * HB, fl = y0 + HB - 90; x.save(); x.beginPath(); x.rect(x0 + 5, y0 + 5, CW - 10, HB - 10); x.clip(); x.fillStyle = '#c89a62'; x.fillRect(x0, y0, CW, HB); x.fillStyle = '#a8703c'; x.fillRect(x0, fl, CW, HB); x.fillStyle = INK; x.fillRect(x0, fl - 2, CW, 4);
    fn(x0 + CW / 2, fl); x.restore(); label(x, cap, x0 + CW / 2, y0 + HB - 24, 20, '#FFE9B8', 'center'); });
  return true;
}

// ================= плейты =================
function extraPlates(cv) {
  const rec = (name, view, opt) => o => { const M = BY_NAME[name.replace(/_night$/, '')]; return drawRecipe(o, name, 1.3, view ? M.views[view] : M.views.wide, opt); };
  const empty = (name, night) => o => { const M = BY_NAME[name]; if (!M.L.A(night)) return false; M.draw(o, M.views.wide, 0, 0, { night }); };
  const g25 = u => o => { const M = BY_NAME.garage; if (!M.L.rig.ready() || !M.L.A(true)) return false; const c3 = M.L.move('pushIn', u, { ease: false }); M.draw(o, c3, 1.3, 1.3, RECIPES.garage_night(M, c3, 1.3)); };
  return grid(cv, 'L006 — недостающие плейты (GPT Image по референсу гаража, палитра «Garage 2005»; надписей на плейтах нет, вывеска — кодом)', [
    ['L19 · квартира женщины — пустой плейт', empty('woman_apt')], ['L19 · №81: женщина у стола с ноутбуком (mid)', rec('woman_apt', 'mid')], ['L19 · №82: несёт ноутбук к баку (wide)', rec('woman_apt', 'wide', { toBin: true })],
    ['L20 · квартира Стива — пустой плейт', empty('steve_apt')], ['L20 · №62: вечеринка, трое с бокалами и камерой (wide)', rec('steve_apt', 'wide')], ['L20 · средний план (mid)', rec('steve_apt', 'mid')],
    ['L21 · улица у бара — пустой плейт (доска вывески пустая)', empty('bar_street')], ['L21 · №190: Чад и Стив, вывеска BAR & GRILL кодом (wide)', rec('bar_street', 'wide')], ['L21 · вывеска крупно (sign)', rec('bar_street', 'sign')],
    ['L01 · гараж ночью — настоящий плейт (тот же рисунок)', empty('garage', true)], ['L01 ночь · №90: Карим один у монитора (mid)', rec('garage_night', 'mid')], ['L01 день — для сравнения рисунка', empty('garage', false)],
    ['L01 ночь · 2,5D-слои: pushIn — начало', g25(0)], ['L01 ночь · 2,5D: pushIn — конец', g25(1)], ['L01 ночь · доска (board)', rec('garage_night', 'board')],
  ]);
}

// ================= шаблоны =================
function counters(c, list) { c.fillStyle = '#3a2c28'; c.fillRect(0, 0, 1920, 1080); list.forEach((s, i) => { const y = 250 + i * 330; c.fillStyle = '#b3a892'; c.fillRect(160, y, 1600, 240); c.lineWidth = 5; c.strokeStyle = INK; c.strokeRect(160, y, 1600, 240); c.fillStyle = '#221c1a'; c.fillRect(190, y + 40, 1540, 160);
  c.font = "bold 88px 'Courier New', monospace"; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = '#ffc66e'; c.fillText(s, 960, y + 150); }); }
function extraScreens(cv) {
  const S = SX, scene = (name, view) => c => { const M = BY_NAME[name], v = view ? M.views[view] : M.views.wide; M.draw(c, v, 1.3, 1.3, RECIPES[name](M, v, 1.3)); };
  if (!['steve_apt', 'garage'].every(n => BY_NAME[n].L.A())) return false;
  const zoo = (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#9cc4dc'); g.addColorStop(1, '#c8b078'); c.fillStyle = g; c.fillRect(0, 0, w, h); person(c, V, .4, 0, { C: hero(javed), at: [w * .4, h * 1.5], fs: .9, view: 'front', keys: [[0, 'smile']], sp: '', shadow: false, light: [-.6, -1], warm: '#fff2c8' }); };
  const cakeScene = (x, R) => { x.fillStyle = '#6a4a44'; x.fillRect(R.x, R.y, R.w, R.h); x.fillStyle = '#c8763a'; x.fillRect(R.x, R.y + R.h * .72, R.w, R.h); x.fillStyle = INK; x.fillRect(R.x, R.y + R.h * .72 - 3, R.w, 6); PX.pizzaBox(x, R.x + R.w / 2, R.y + R.h * .86, 2.2, { open: 1, slices: 3 }); };
  const stage = c => { S.giveawayStage(c, 2, {}); for (let i = 0; i < 4; i++) P(c, { C: hero(() => groom(i), 'g' + i), at: [520 + i * 290, S.STAGE_FLOOR + 20], fs: .62, view: 'threeQuarter', facing: i < 2 ? 1 : -1, keys: [[0, i % 2 ? 'calm' : 'smile']] }); };
  const bar = c => { const g = c.createLinearGradient(0, 0, 0, 1080); g.addColorStop(0, '#5a4034'); g.addColorStop(1, '#2a1c18'); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); PX.armchair(c, 700, 980, .95, {}); P(c, { C: hero(steveOld, 'x_steveOld'), at: [700, 980 - 150 * .95], fs: .95, pin: 'seat', view: 'threeQuarter', facing: 1, pose: { legs: [] }, keys: [[0, 'sad']], shadow: false, look: [.7, -.2] }); PX.armchair(c, 700, 980, .95, { front: true }); S.priceBar(c, 2, {}); };
  const sk = c => { const g = c.createLinearGradient(0, 0, 0, 1080); g.addColorStop(0, '#6a5a7a'); g.addColorStop(1, '#3a2c44'); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); c.fillStyle = '#4a3a34'; c.fillRect(0, 900, 1920, 180);
    [0, 1].forEach(i => P(c, { C: hero(() => sketchGuy(i), 'sk' + i), at: [700 + i * 520, 1060], fs: 1, view: 'threeQuarter', facing: i ? -1 : 1, keys: [[0, i ? 'calm' : 'happy']], R: { k: 1, fig: [i ? -120 : 120, -560] }, heldR: PX.micHeld(), shadow: false })); };
  const foot = c => { const g = c.createLinearGradient(0, 0, 0, 1080); g.addColorStop(0, '#9cc4dc'); g.addColorStop(.6, '#dcecf0'); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); c.fillStyle = '#7a9a5c'; c.fillRect(0, 860, 1920, 220); c.fillStyle = INK; c.fillRect(0, 857, 1920, 6);
    PX.goal(c, 1280, 870, 1, { w: 900, h: 430 }); PX.soccerBall(c, 1180, 470, 1.2, { air: true, spin: .7 }); P(c, { C: hero(footballer, 'x_footballer'), at: [430, 1010], fs: .8, view: 'side', facing: 1, keys: [[0, 'smile']] }); };
  const teenP = c => { S.sitePage(c, 0, { site: 'my profile', video: (x, w, h) => { x.fillStyle = '#3a2a24'; x.fillRect(0, 0, w, h); } }); P(c, { C: hero(teen, 'x_teen'), at: [1560, 1400], fs: 1.1, view: 'threeQuarter', facing: -1, keys: [[0, 'happy']], shadow: false }); };
  const gran = c => { datingPage(c, 0, { state: 'full' }); c.fillStyle = 'rgba(58,26,36,.6)'; c.fillRect(0, 0, 1920, 1080); c.fillStyle = '#f6dcdf'; c.fillRect(560, 120, 800, 860); c.lineWidth = 8; c.strokeStyle = INK; c.strokeRect(560, 120, 800, 860); c.save(); c.beginPath(); c.rect(600, 160, 720, 600); c.clip(); c.fillStyle = '#d8c0d0'; c.fillRect(600, 160, 720, 600);
    P(c, { C: hero(grandma, 'x_grandma'), at: [930, 1240], fs: 1.05, view: 'threeQuarter', facing: 1, keys: [[0, 'happy']], shadow: false, R: { k: 1, fig: [150, -470] }, heldR: PX.knittingHeld() }); c.restore(); c.strokeRect(600, 160, 720, 600);
    c.font = 'bold 110px Verdana'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = '#c4384e'; c.fillText('MATCH!', 960, 890); };
  const ph = (x, w, h) => fortunePhoto(x, w, h);
  return grid(cv, 'L006 — недостающие шаблоны кодом (screens_L6x.js): своя стилизация, чужих логотипов нет; текст читается на 1080p', [
    ['№18 · список-обещание 1/6 (сцена справа — o.draw)', c => { S.promiseList(c, 2, { n: 1, draw: cakeScene }); }], ['№21 · список 4/6: закрытые пункты отмечены (done)', c => { S.promiseList(c, 2, { n: 4, done: [1, 2, 3] }); }], ['№23 · список 6/6', c => { S.promiseList(c, 2, { n: 6, done: [1, 2, 3, 4, 5] }); }],
    ['№42 · карта улицы: X.COM загорелся, подпись, молния', c => S.streetMap(c, 2, { lit: 1, nameK: 1, bolt: 1 })], ['№44 · дома слиплись, 50 / 50', c => S.streetMap(c, 2, { lit: 1, merge: 1, splitK: 1 })], ['№62 · сплит двух версий (окна — сцены 1920×1080)', c => { S.splitVersions(c, 2, { left: scene('steve_apt'), right: scene('garage', 'left') }); }],
    ['№64 · левое окно сереет, штамп DISPUTED', c => { S.splitVersions(c, 2, { left: scene('steve_apt'), right: scene('garage', 'left'), grey: 'left', stampK: 1 }); }], ['№68 · «?» над окнами', c => { S.splitVersions(c, 2, { left: scene('steve_apt'), right: scene('garage', 'left'), q: 1 }); }], ['№66 · плитки поиска NOT FOUND', c => S.searchTiles(c, 3, { results: '0 RESULTS' })],
    ['№108 · плитки-миниатюры, размытые, плывут', c => S.videoTiles(c, 0, { drift: 120, blur: 5 })], ['№129 · плитки сыплются стопкой', c => S.videoTiles(c, 0, { mode: 'stack', n: 40 })], ['№217 · сетка плиток, светится одна', c => S.videoTiles(c, 0, { zoom: .62, glow: [6, 5] })],
    ['№78 · объявление на доске объявлений, $20', c => S.classifiedAd(c, 2, {})], ['№102 · круг долей: до', c => S.sharesPie(c, 0, { k: 0 })], ['№102 · круг долей: сектор Карима сжался (без цифр)', c => S.sharesPie(c, 0, { k: 1 })],
    ['№125 · график трафика, +83%, 3 дня', c => S.trafficChart(c, 0, { u: 1 })], ['№133 · квитанция по кредитке', c => S.cardBill(c, 0, { u: 1 })], ['№142 · письмо-требование, плитки гаснут', c => S.takedownLetter(c, 0, { gone: 4.5 })],
    ['№148 · письмо Чада со смайликом', c => S.chadEmail(c, 0, {})], ['№152 · адресные строки youtube / utube', c => S.addressBars(c, 1.2, { u: .8 })], ['№156 · очередь конвертов-исков, PIPES встаёт в конец', c => S.lawsuitQueue(c, 1, { drop: { label: 'PIPES', u: .45 } })],
    ['№165 · кнопка play и счёт', c => S.playButton(c, 0, { press: .5, bill: .6 })], ['№215 · комментарии, верхний подсвечен, аватар-слон', c => S.commentsList(c, 0, {})], ['№162 · Стив-старик и столбик цены 1/5', bar],
    ['№111 · экран кода: фрагмент выделен', c => S.codeScreen(c, 0, { sel: 1 })], ['№111 · фрагмент отрывается и летит', c => S.codeScreen(c, 0, { sel: 1, fly: .7 })], ['№9 · страница сайта 2005 вокруг плеера', c => S.sitePage(c, 0, { hi: 1, video: zoo })],
    ['№10 · страница трескается', c => S.sitePage(c, 0, { crack: 1, off: .35, video: zoo })], ['№10 · календарь-листки: 20 MONTHS', c => S.calendarLeaves(c, 3, { leaves: [{ text: '18', at: 0 }, { text: '19', at: .3 }, { text: '20 MONTHS', at: .6 }] })], ['№88 · сцена розыгрыша, женихи строем', stage],
    ['№83 · ролик-самолёт на экране', c => S.planeClip(c, 0, { u: .55 })], ['№37 · карточка NEVER RICH: маленький Стив, рука гадалки, шар', c => S.fortuneCard(c, 0, { photo: ph })], ['№161 · карточка перечёркнута', c => S.fortuneCard(c, 0, { crossed: 1, photo: ph })],
    ['№87 · анкета бабушки (MATCH!)', gran], ['№113 · подросток с профилем', teenP], ['№115 · футболист бьёт в перекладину (кадр для окна плеера)', foot],
    ['№124 · скетч: двое в шапках (кадр для окна плеера)', sk], ['бит 7 · значения счётчика', c => counters(c, S.COUNTERS.bit7)], ['бит 8 и финал · значения счётчиков', c => counters(c, [S.COUNTERS.bit8, 'Views: ' + S.COUNTERS.finalViews])],
  ]);
}
export const EXTRA = { extra_chars: extraChars, extra_props: extraProps, extra_plates: extraPlates, extra_screens: extraScreens };
