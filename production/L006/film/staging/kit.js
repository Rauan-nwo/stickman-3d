// staging/kit.js — каркас локаций L006 = копия production/L005/film/staging/kit.js + правки «L006:» (свет облика L.tone, стул-спинка и посадка за столом
// без 2,5D-слоёв: корпус -> маска стола -> руки). Ниже — шапка L005.
// staging/kit.js — каркас локаций L005 (копия L004 + слои параллакса far/mid/near и точки кистей на столешнице hands) (владелец — агент локаций; главы только импортируют).
// Локация = плейт + разметка из plates/plates.json (её пишет plates/make_plates.py вместе с картинкой — точки совпадают с рисунком):
//   spots  — точки ступней стоящих (пиксели плейта 1920×1080);   seats — сиденья { at, fs } (pin 'seat');
//   fg     — маски переднего плана { poly, y } (стол, раздача, штурвал: рисуются ПОСЛЕ героя, если он глубже y);
//   quads  — плоскости для надписей/экранов (4 точки по часовой с левого верхнего): доска, экран ТВ, столешница, табличка;
//   views  — базовые кадры { cx, cy, k };  light — направление на источник для noirShade;  warm — тёплый край лица;
//   масштаб — fsAt(y): пикселей плейта на единицу фигуры для ступней на y (рост 1.75 м ≈ 860 ед.; по перспективе плейта).
// Кадр рисует scene() как kitA L002: плейт (резкий/размытый) -> back -> герои + маски + предметы по глубине -> over.
// Герой рисуется функцией, которую регистрирует фильм: setPerson(person) (chars L003; сигнатура как person() L002:
//   person(ctx, v, t, T, { C, at, fs, pin, light, warm, shadow, ... })). Без неё герои не рисуются (превью пустой локации).
import { W, H, toS, plate, img, ok, blurred, polyMask, masked, glowSpot, contact, soft, silhouette, castShadow, camView, cover, lerpView } from './common.js';
import { clamp, lerp } from 'engine';
import { makeRig, moveCam } from './rig25.js';

let PERSON = null;
export const setPerson = fn => { PERSON = fn; };

// src — url плейта (import png); meta — запись plates.json; extra — поправки CFG поверх разметки
export function makeLoc(src, meta, extra = {}) {
  const CFG = { light: meta.light || [0, -1], warm: meta.warm || '#ffe2b8', fg: meta.fg || {}, views: meta.views || {}, spots: meta.spots || {},
    seats: meta.seats || {}, quads: meta.quads || {}, ...extra };
  const fsAt = extra.fsAt || (meta.fsK ? y => meta.fsK * (y - meta.vy) : y => 1.75 * meta.ppm * (y - meta.vy) / (meta.by1 - meta.vy) / 860);
  // extra.night — url ночного варианта плейта (тот же рисунок и разметка, за окном ночь): кадр scene(…, { night: true }) берёт его и его маски
  const nightSrc = extra.night || null, D = typeof document !== 'undefined';
  // L005: extra.layers = { far, mid, near } — url слоёв параллакса (plates/make_layers.py); в покое складываются в плейт попиксельно.
  //   Ночной вариант слоёв не имеет: кадр { night: true } рисуется одним плейтом (как в L004).
  const LS = extra.layers || null, LI = {};
  let I = D ? img(src) : null, IN = D && nightSrc ? img(nightSrc) : null, a = null, an = null;   // в браузере — грузим сразу (иначе первый кадр локации чёрный: картинка не успевает)
  if (D && LS) for (const k in LS) LI[k] = img(LS[k]);
  const prep = J => { const r = { plate: J, b3: blurred(J, 3), b6: blurred(J, 6), fg: {} };
    for (const [k, f] of Object.entries(CFG.fg)) { const m = polyMask(f.polys || [f.poly]); r.fg[k] = { sharp: masked(J, m), b3: masked(r.b3, m), b6: masked(r.b6, m), y: f.y }; }
    if (J === I && LS) { for (const k in LS) if (!LI[k]) LI[k] = img(LS[k]); if (Object.values(LI).every(ok)) r.layers = Object.fromEntries(Object.entries(LI).map(([k, im]) => [k, { plate: im, b3: blurred(im, 3, k === 'far'), b6: blurred(im, 6, k === 'far') }]   /* слои с альфой — без подложки краёв (pad рисовал копию в прозрачном) */)); else return null; }
    return r; };
  const A = (night = false) => {                      // ленивая подготовка (картинка создаётся при первом кадре — модуль можно импортировать без DOM)
    if (night && nightSrc) { if (an) return an; if (!IN) IN = img(nightSrc); if (!ok(IN)) return null; return (an = prep(IN)); }
    if (a) return a; if (!I) I = img(src); if (!ok(I)) return null;
    return (a = prep(I));   // prep → null, пока слои не загрузились (кадр пропускается, как без плейта)
  };
  const L = { A, CFG, views: CFG.views, fsAt, meta, hasNight: !!nightSrc, hasLayers: !!LS, pf: meta.layers?.pf ?? .55, pn: meta.layers?.pn ?? 1.2 };
  // точки кистей на столешнице у сиденья (разметка hands): L.hands('desk') -> { L: { k: 1, to }, R: { k: 1, to } } — кисти лежат на столешнице, не у кромки
  L.hands = name => { const h = meta.hands?.[name]; if (!h) throw new Error(`${meta.name}: нет точек кистей у ${name}`); return { L: { k: 1, to: h[0] }, R: { k: 1, to: h[1] } }; };
  L.spot = (name, dx = 0, dy = 0) => { const p = CFG.spots[name]; if (!p) throw new Error(`${meta.name}: нет точки ${name}`); return [p[0] + dx, p[1] + dy]; };
  L.seat = name => { const s = CFG.seats[name]; if (!s) throw new Error(`${meta.name}: нет сиденья ${name}`); return { at: s.at, fs: s.fs, pin: 'seat', seat: name, ...(s.chair ? { chair: true } : {}), ...(s.mask ? { deskMask: s.mask } : {}) }; };   // L006: chair — 2D-спинка (стула на плейте нет), deskMask — маска стола для посадки
  // L006: свет героя по локации (ночной вариант — свой): { light, warm, shadeCol } -> chars_L6.person -> garageShade
  L.tone = night => (night && meta.nightWarm ? { light: meta.nightLight || CFG.light, warm: meta.nightWarm, shadeCol: meta.nightShade, dim: meta.nightDim ?? .42 } : { light: CFG.light, warm: CFG.warm, shadeCol: meta.shadeCol });
  // стоящий в именной точке: { at, fs } (fs — по перспективе или поправка meta.spotFs: сцена/подиум выше пола зала)
  L.stand = (name, dx = 0, dy = 0) => { const at = L.spot(name, dx, dy), f = meta.spotFs?.[name]; return { at, fs: f ? f * (at[1] - meta.vy) / (CFG.spots[name][1] - meta.vy) : fsAt(at[1]) }; };
  L.quad = name => { const q = CFG.quads[name]; if (!q) throw new Error(`${meta.name}: нет плоскости ${name}`); return q; };
  L.view = (name, cam = { z: 1, dx: 0, dy: 0 }, drift = .35, zk = .55) => camView(CFG.views[name], cam, drift, zk);
  // L005 2,5D (extra.rig25 = { meta, tex, night, trust } — plates/make_25d.py): v может быть камерой cam3 (L.move / L.cam25) — тогда кадр
  //   рисуется слоями в 3D (scene25), иначе — как раньше плоским плейтом. Названия движений и пределы — L.rig.meta.moves (staging/README.md «2,5D»).
  if (extra.rig25) {
    const R = extra.rig25; L.rig = makeRig(R.meta, R.tex, R.night, R.trust); L.moves = R.meta.moves;
    L.move = (name, u, o = {}) => { const m = R.meta.moves[name]; if (!m) throw new Error(`${meta.name}: нет движения ${name} (есть: ${Object.keys(R.meta.moves).join(', ')})`); return moveCam({ ...m, ...(o.nominal && m.nominal ? m.nominal : {}), name }, u, o); };   // o.nominal — номинальный ход (до безопасного предела; для tools/probe25.mjs)
    // камера вручную: L.cam25('wide', { x, y, z, yaw, pitch, pivot }) — те же единицы (м, градусы)
    L.cam25 = (view, pose = {}) => ({ rig: true, view: typeof view === 'string' ? CFG.views[view] : view, x: 0, y: 0, z: 0, yaw: 0, pitch: 0, ...pose });
    // вид {cx, cy, k} для 2D-рисования у точки P плейта на глубине z (по умолчанию — пол под P): предметы, надписи, вспышки поверх 2,5D-кадра
    L.view25 = (c3, P, z) => L.rig.viewAt(c3, P, z ?? L.rig.floorZ(P[1]));
  }
  L.draw = (ctx, v, t, T, o) => (v && v.rig ? scene25(ctx, L, v, t, T, o) : scene(ctx, L, v, t, T, o));
  return L;
}
const pick = (a, blur) => (blur >= 6 ? a.b6 : blur ? a.b3 : a.plate);
// вид слоя параллакса: доля p движения камеры от базового кадра (960, 540, k 1); p < 1 — дальний, p > 1 — ближний
export const parView = (v, p) => ({ cx: 960 + (v.cx - 960) * p, cy: 540 + (v.cy - 540) * p, k: 1 + (v.k - 1) * p });
const depthOf = c => c.y ?? (c.pin === 'seat' ? c.at[1] + 300 * c.fs : c.at[1]);

// кадр: o = { solo, night, blur 0|3|6, back(ctx), cast: [{ C, at, fs?, pin?, ... }], items: [{ y, draw(ctx, res) }], hide: ['маска'], over(ctx, res), person }
// стоящему fs берётся по перспективе (fsAt(at[1])), если не задан
export function scene(ctx, L, v, t, T, o = {}) {
  if (L.rig && L.rig.layers.some(l => l.kind === 'obj')) return sceneR(ctx, L, v, t, T, o);   // o.flat здесь не нужен: sceneR и так без параллакса
  const a = L.A(!!o.night); if (!a) return [];   // o.night — ночной плейт локации (если есть; нет — дневной)
  const lay = a.layers && !o.night && !o.flat ? a.layers : null;   // o.flat — без параллакса (один плейт)
  if (!o.solo) {
    if (lay) { plate(ctx, pick(lay.far, o.blur), parView(v, L.pf)); plate(ctx, pick(lay.mid, o.blur), v); }   // дальний слой отстаёт от камеры
    else plate(ctx, pick(a, o.blur), v);
    if (o.back) o.back(ctx);
  }
  const draw = o.person || PERSON, list = [];
  (o.cast || []).forEach((c, i) => { if (!c) return; const cc = c.fs ? c : { ...c, fs: L.fsAt(c.at[1]) }, mk = cc.deskMask && a.fg[cc.deskMask] && !(o.hide || []).includes(cc.deskMask);
    // L006: сидящий за столом без 2,5D-слоёв — та же посадка, что в sceneR: корпус до маски стола, руки и кисти — после (кисти на столешнице)
    if (mk && cc.split !== false && cc.L && cc.R) { list.push({ y: depthOf(cc), k: 0, c: { ...cc, only: 'base' }, i }); list.push({ y: a.fg[cc.deskMask].y + 1, k: 0, c: { ...cc, only: 'front' }, i }); }
    else list.push({ y: depthOf(cc), k: 0, c: cc, i }); });
  if (!o.solo) for (const [name, f] of Object.entries(a.fg)) if (!(o.hide || []).includes(name)) list.push({ y: f.y, k: 1, f });
  (o.items || []).forEach(it => { if (it) list.push({ y: it.y, k: 2, it }); });
  if (lay && lay.near && !o.solo) list.push({ y: 1e6, k: 2, it: { draw: () => plate(ctx, pick(lay.near, o.blur), parView(v, L.pn)) } });   // ближний слой — перед всеми, обгоняет камеру
  list.sort((p, q) => p.y - q.y || p.k - q.k);
  const res = [];
  for (const e of list) {
    if (e.k === 0) { if (draw) { const r = draw(ctx, v, t, T, { ...L.tone(!!o.night), shadow: e.c.pin !== 'seat', ...e.c }); if (e.c.only !== 'base' || !res[e.i]) res[e.i] = r; } }
    else if (e.k === 1) plate(ctx, o.blur >= 6 ? e.f.b6 : o.blur ? e.f.b3 : e.f.sharp, v);
    else if (!o.solo || e.it.solo) e.it.draw(ctx, res);
  }
  if (o.over && !o.solo) o.over(ctx, res);
  return res;
}

// плоский кадр (вид {cx, cy, k}) локации с 2,5D-слоями: плейт, затем по глубине — герои и вырезанные предметы (столы, стулья — их слои в покое = пиксели
// плейта, контур точный) вместо масок fg. Сидящий за столом (L.seat: сиденье с front) — в два прохода: корпус (only:'base') за столом, стол поверх
// (закрывает живот/пояс), руки и кисти (only:'front') — поверх столешницы (2026-11-26, «сидят НА столе» — правка Рауана).
function sceneR(ctx, L, v, t, T, o = {}) {
  const a = L.A(!!o.night), R = L.rig; if (!a || !R.ready()) return [];
  const night = !!o.night, list = [], draw = o.person || PERSON, res = [];
  if (!o.solo) { plate(ctx, pick(a, o.blur), v); if (o.back) o.back(ctx); }
  // o.hide — имена масок fg прежней разметки (desk, table, cloth, witnessTable…) -> слои предметов с тем же корнем (deskTop/deskFront, tableTop…)
  const hid = (o.hide || []).map(h => ({ cloth: 'table', witnesstable: 'witness' }[h.toLowerCase()] || h.toLowerCase()));
  if (!o.solo) R.layers.forEach((l, i) => { if (l.kind === 'obj' && !hid.some(h => l.name.toLowerCase().startsWith(h))) list.push({ z: l.z, k: 1, i, l }); });
  (o.cast || []).forEach((c, i) => { if (!c) return; const cc = c.fs ? c : { ...c, fs: L.fsAt(c.at[1]) }, z = R.zOf(cc), fz = R.frontZ(cc);
    if (fz != null && fz < z) { list.push({ z, k: 0, c: { ...cc, only: 'base' }, i }); list.push({ z: fz - .01, k: 0, c: { ...cc, only: 'front' }, i }); }
    else list.push({ z, k: 0, c: cc, i }); });
  (o.items || []).forEach(it => { if (it) list.push({ z: it.z ?? R.floorZ(it.y), k: 2, it }); });
  list.sort((p, q) => q.z - p.z || p.k - q.k);
  for (const e of list) {
    if (e.k === 0) { if (draw) { const r = draw(ctx, v, t, T, { ...L.tone(!!o.night), shadow: e.c.pin !== 'seat', ...e.c }); if (e.c.only !== 'base' || !res[e.i]) res[e.i] = r; } }
    else if (e.k === 1) { const im = R.img(e.l.name, night), r = e.l.rect, P = toS(v, [r[0], r[1]]); if (!im) continue;
      ctx.save(); if (o.blur) ctx.filter = `blur(${o.blur}px)`; ctx.drawImage(im, P[0], P[1], r[2] * v.k, r[3] * v.k); ctx.restore(); }
    else if (!o.solo || e.it.solo) e.it.draw(ctx, res);
  }
  if (o.over && !o.solo) o.over(ctx, res);
  return res;
}

// 2,5D-кадр: слои (дальний → ближний) и герои по глубине; o — как у scene() + { trust } (карта доверия вместо цвета — QA: красное = край плейта/недорисовано).
// Герой — билборд на глубине ступней/сиденья (L.rig.zOf), его вид — L.rig.viewAt; предмет items: { y | z, x?, draw(ctx, res, V) } — V(P, z?) -> вид у точки P.
// back(ctx, V) — после комнаты (самых дальних слоёв), over(ctx, res, V) — поверх всего.
export function scene25(ctx, L, c3, t, T, o = {}) {
  const R = L.rig; if (!R.ready()) return [];
  const cam = R.camOf(c3), V = (P, z) => R.viewAt(c3, P, z ?? R.floorZ(P[1]), cam), list = [], draw = o.person || PERSON, res = [];
  const night = !!o.night && R.hasNight, fo = { blur: o.blur || 0, night, trust: !!o.trust };
  if (o.trust) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#ff0000'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  if (!o.solo) R.layers.forEach((l, i) => list.push({ z: l.z, k: 0, i, l }));
  (o.cast || []).forEach((c, i) => { if (!c) return; const cc = c.fs ? c : { ...c, fs: L.fsAt(c.at[1]) }, z = R.zOf(cc), fz = R.frontZ(cc);
    if (fz != null && fz < z) { list.push({ z, k: 1, c: { ...cc, only: 'base' }, i, zc: z }); list.push({ z: fz - .01, k: 1, c: { ...cc, only: 'front' }, i, zc: z }); }   // сидящий за столом: корпус, стол, руки
    else list.push({ z, k: 1, c: cc, i, zc: z }); });
  (o.items || []).forEach(it => { if (it) list.push({ z: it.z ?? R.floorZ(it.y), k: 2, it }); });
  list.sort((p, q) => q.z - p.z || p.k - q.k || (p.i ?? 0) - (q.i ?? 0));
  let batch = [], backDone = !o.back;
  const flush = () => { if (batch.length) { R.flush(ctx, c3, batch, fo); batch = []; } };
  for (const e of list) {
    if (e.k === 0) { batch.push(e.l.name); if (!backDone && e.l.back) { flush(); o.back(ctx, V); backDone = true; } continue; }
    flush(); if (!backDone) { o.back(ctx, V); backDone = true; }
    if (o.trust) continue;
    if (e.k === 1) { if (draw) { const r = draw(ctx, V(e.c.at, e.zc), t, T, { ...L.tone(!!o.night), shadow: e.c.pin !== 'seat', ...e.c }); if (e.c.only !== 'base' || !res[e.i]) res[e.i] = r; } }
    else if (!o.solo || e.it.solo) e.it.draw(ctx, res, V);
  }
  flush(); if (!backDone) o.back(ctx, V);
  if (o.over && !o.solo && !o.trust) o.over(ctx, res, V);
  return res;
}

// 2,5D: надпись на плоскости плейта (quad) — углы проецируются по глубине своего слоя (L.rig.meta.quads[имя] — слой; нет — пол/стена комнаты)
export function onQuad25(ctx, L, c3, name, w, h, draw, alpha = 1) {
  const R = L.rig, cam = R.camOf(c3), Q = L.quad(name), ln = R.meta.quads?.[name] || 'room';
  const P = Q.map(q => { const s = R.project(cam, q, R.depthAt(ln, q[0], q[1])); return [s.x, s.y]; });
  onQuad(ctx, { cx: W / 2, cy: H / 2, k: 1 }, P, w, h, draw, alpha);
}

// текст/картинка на плоскости плейта (quad из разметки): draw(x, w, h) в координатах плоскости w×h
export function onQuad(ctx, v, Q, w, h, draw, alpha = 1) {
  const P = Q.map(q => toS(v, q)), [a0, b0, , d0] = P;
  ctx.save(); ctx.globalAlpha = alpha; ctx.beginPath(); P.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.clip();
  ctx.transform((b0[0] - a0[0]) / w, (b0[1] - a0[1]) / w, (d0[0] - a0[0]) / h, (d0[1] - a0[1]) / h, a0[0], a0[1]); draw(ctx, w, h); ctx.restore();
}

export { W, H, toS, plate, glowSpot, contact, soft, silhouette, castShadow, camView, cover, lerpView, clamp, lerp };
