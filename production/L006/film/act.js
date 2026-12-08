// film/act.js — ОБЩИЕ ДЕЙСТВИЯ ГЕРОЕВ L005 (копия L004) (владелец — ведущий; исполнители глав только импортируют). README.md, раздел
// «Хват, действия, ходьба, посадка, вставки, экраны» — правила и примеры. Ревью раунда 1 (REVIEW_1*.md): предмет жил отдельно от руки,
// писал сам, микрофон висел, руки скакали, герои скользили и сидели спиной к своим мониторам, вставки — «труба с шаром».
//
// Единицы: «плейт» — пиксели плейта 1920×1080 (как в staging/*), «экран» — пиксели кадра, «ед.» — единицы фигуры (рост ≈ 860 ед. ≈ 1.75 м,
// 1 ед. ≈ 2 мм; кисть-точка r = 12 ед.). Экран = плейт через toS(v, P); s = fs·v.k — пикселей экрана на единицу фигуры.
//
//   ХВАТ          held(draw, o)         — предмет в кисти: жёстко привязан к кисти и повёрнут с предплечьем (person() передаёт угол)
//                 PROP.*                — готовые предметы в реальном масштабе для held: marker, pen, mic, phone, stamp, folder, sheet, mug, keys
//   РУКА К ЦЕЛИ   hand(t, keys)         — путь кисти по ключам [[t, точка плейта | null (покой)], …] -> { k, to } для person L/R
//   ПИШЕТ         pen(o) + writeHand()  — кончик ведёт линию, буквы появляются из-под кончика, рука идёт по строке; чернила = цвет маркера
//                 penPath(o)            — то же для линии (ноль, стрелка, обвод, подпись)
//   ШТАМП/СТИКЕР  press(t, o)           — рука приносит, прижимает, уносит; mark — оттиск остаётся с момента касания
//   БРОСАЕТ/КЛАДЁТ toss(t, o)           — предмет летит по дуге, ударяется, ложится и остаётся лежать
//   БЕРЁТ/УНОСИТ  pick(t, o)            — лежит -> кисть пришла -> предмет в кисти (тот же предмет, без скачка)
//   РУКОПОЖАТИЕ   handshake(t, o) + clasp() — обе кисти в одной точке, плавный подход, 2–3 качания, отпуск
//   ХОДЬБА        walk(t, o)            — шаги по плейту без скольжения (фаза шага = пройденный путь), turn() — разворот за 4–6 кадров
//   ПОСАДКА       seated(o)             — таз на сиденье, лицом к монитору/собеседнику, ноги перед сиденьем или скрыты, спинка позади/перед
//   ВСТАВКА       insertArm(), overShoulder() — рука героя крупно: та же трубка-рука и кисть, что на общем плане, кисть с пальцами
//   ЭКРАН/ПЛОСКОСТЬ quad(), plane()     — картинка по 4 точкам экрана/стола (перспектива), предмет лежит в плоскости стола
//   СВЕТ          lamp(), lampK()       — гаснет/загорается сама лампа: её свет и ореол, кадр темнеет плавно (без провалов на 1 кадр)
//   ПРИНТЕР       printSheet()          — лист выходит из лотка первой строкой вперёд
//   ПОДПИСИ       caption()             — подпись места/даты на тёмной подложке; portrait() — лицо героя на фото
//   QA            tl()                  — телеметрия кадра для film/probe.mjs и qa.py motion (кисти, предметы, заглушки)
import { clamp, lerp, E, elbowIK } from 'engine';
import { rigPose, GAITS } from 'engine/chars/gaits.js';
import { W, H, toS, canvas, soft } from './staging/common.js';
import { person, suitDark, sleeveTone, LIT } from './chars_L2.js';

const TAU = Math.PI * 2, INK = '#141014';
export const ease = E.inOutCubic;

// ============================================================================================================================
// ТЕЛЕМЕТРИЯ (QA): film/probe.mjs очищает window.__TL перед каждым кадром и читает после draw(i).
// Точки — в экранных пикселях ИТОГОВОГО кадра (с учётом преобразования ctx: удары камеры, рывки, сплит).
// ============================================================================================================================
const G = typeof window !== 'undefined' ? window : globalThis;
export function tlOn() { return !!G.__TLON; }
export function tl(rec) { if (!G.__TLON) return; (G.__TL ||= []).push({ n: G.__CURN || 0, ...rec }); }
// точку экрана -> в итоговый кадр (ctx может быть внутри transform ядра)
export function scr(ctx, P) { if (!P) return P; const m = ctx.getTransform(); return [m.a * P[0] + m.c * P[1] + m.e, m.b * P[0] + m.d * P[1] + m.f]; }
// предмет для QA: id, P — точка (экран текущего ctx), state: 'held' | 'lying' | 'air' | 'placed' | 'gone' (ушёл за кадр/убран — не «исчез»)
export function track(ctx, id, P, state = 'lying', o = {}) { if (G.__TLON) tl({ k: 'i', id, P: scr(ctx, P), state, ...o }); }

// ============================================================================================================================
// ХВАТ
// ============================================================================================================================
// held(draw, o) -> функция для person({ heldL | heldR }). draw(ctx, info) рисует предмет в координатах КИСТИ:
//   начало — центр кисти (точка хвата), ось +x — продолжение предплечья (от локтя к кисти), единица — ед. фигуры.
//   Кисть-точка рисуется ПОСЛЕ предмета (person) — она перед предметом и перекрывает его край.
// o = { id — имя для QA; a — поворот предмета относительно предплечья (рад); abs — угол на экране (не следует за предплечьем);
//       follow 0..1 — доля следования за предплечьем при abs (по умолчанию 0 при abs); scale; flip — зеркально по оси предплечья }
// info (передаёт person): { a — угол предплечья на экране, e — локоть (экран), side -1|1, s, reach — кисть дотянулась до цели }
export const held = (draw, o = {}) => (ctx, P, s, info = {}) => {
  const fa = info.a ?? -Math.PI / 2, a = o.abs != null ? lerp(o.abs, fa + (o.a || 0), o.follow ?? 0) : fa + (o.a || 0), sc = s * (o.scale || 1);
  ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(a); ctx.scale(sc, (o.flip ? -1 : 1) * sc); draw(ctx, info); ctx.restore();
  if (G.__TLON) tl({ k: 'h', id: o.id || 'held', side: info.side, hand: scr(ctx, P), anchor: scr(ctx, P) });
};
// готовые предметы в реальном масштабе (рисуются в координатах кисти: +x — от кисти вперёд по предплечью)
const rr = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };
export const PROP = {
  // маркер ~13 см: колпачок у кисти, кончик на +len; col — цвет корпуса и чернил
  marker: (col = '#1c2a6a', len = 64) => (x) => { x.lineJoin = 'round';
    rr(x, -14, -5, len + 4, 10, 4); x.fillStyle = '#e8e4da'; x.fill(); x.lineWidth = 2.2; x.strokeStyle = INK; x.stroke();
    x.fillStyle = col; x.fillRect(-14, -5, 14, 10); x.fillRect(len - 18, -5, 12, 10);                 // торец и кольцо — цвет чернил
    x.beginPath(); x.moveTo(len - 10, -4); x.lineTo(len + 1, -2); x.lineTo(len + 1, 2); x.lineTo(len - 10, 4); x.closePath(); x.fillStyle = col; x.fill(); x.stroke(); },
  pen: (col = '#141018', len = 66) => (x) => { rr(x, -12, -3, len, 6, 3); x.fillStyle = col; x.fill(); x.lineWidth = 1.6; x.strokeStyle = INK; x.stroke();
    x.fillStyle = '#c9a24a'; x.fillRect(-4, -3.2, 5, 6.4); x.beginPath(); x.moveTo(len - 12, -3); x.lineTo(len + 2, 0); x.lineTo(len - 12, 3); x.closePath(); x.fillStyle = '#d8d0c0'; x.fill(); x.stroke(); },
  // ручной микрофон репортёра ~22 см: рукоять в кисти, сетка-шар на +x, флажок канала
  mic: (flag = 'NEWS', col = '#c83a2a') => (x) => { x.lineJoin = 'round';
    rr(x, -22, -7, 74, 14, 6); x.fillStyle = '#1a1a20'; x.fill(); x.lineWidth = 2; x.strokeStyle = INK; x.stroke();
    x.save(); x.translate(56, 0); rr(x, -6, -15, 22, 30, 3); x.fillStyle = col; x.fill(); x.stroke();
    if (flag) { x.save(); x.rotate(Math.PI / 2); x.fillStyle = '#fff'; x.font = '900 8px Bahnschrift, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(flag, 0, -5, 26); x.restore(); }
    x.beginPath(); x.arc(30, 0, 14, 0, TAU); x.fillStyle = '#8a8a92'; x.fill(); x.stroke(); x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 1.2;
    for (let k = -2; k <= 2; k++) { x.beginPath(); x.moveTo(30 + k * 5, -13 + Math.abs(k) * 2); x.lineTo(30 + k * 5, 13 - Math.abs(k) * 2); x.stroke(); } x.restore(); },
  // телефон ~15×7 см экраном к зрителю (screen(ctx, w, h) — содержимое экрана в его координатах)
  phone: (screen = null, w = 36, h = 74) => (x) => { x.save(); x.rotate(Math.PI / 2); x.translate(0, -h * .32);
    rr(x, -w / 2, -h / 2, w, h, 5); x.fillStyle = '#16161c'; x.fill(); x.lineWidth = 2.2; x.strokeStyle = INK; x.stroke();
    x.save(); rr(x, -w / 2 + 3, -h / 2 + 5, w - 6, h - 10, 2); x.clip(); x.translate(-w / 2 + 3, -h / 2 + 5); if (screen) screen(x, w - 6, h - 10); else { x.fillStyle = '#3a5a8a'; x.fillRect(0, 0, w, h); } x.restore(); x.restore(); },
  // штамп: рукоять в кисти, резина — на +x (оттиск — press().mark); text — на ручке не пишется
  stamp: (col = '#8a5a30') => (x) => { x.lineJoin = 'round'; rr(x, -10, -9, 30, 18, 8); x.fillStyle = col; x.fill(); x.lineWidth = 2; x.strokeStyle = INK; x.stroke();
    rr(x, 18, -4, 10, 8, 2); x.fillStyle = '#4a3020'; x.fill(); x.stroke(); rr(x, 28, -22, 10, 44, 3); x.fillStyle = '#2a2a30'; x.fill(); x.stroke(); x.fillStyle = '#b02a24'; x.fillRect(37, -20, 3, 40); },
  // папка/лист/конверт в кисти за край: прямоугольник w×h, кисть держит середину короткой стороны
  folder: (col = '#c8a050', w = 150, h = 118, label = '') => (x) => { x.save(); x.rotate(Math.PI / 2); x.translate(-w / 2, -8);
    x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(4, 6, w, h); rr(x, 0, 0, w, h, 4); x.fillStyle = col; x.fill(); x.lineWidth = 2.4; x.strokeStyle = INK; x.stroke();
    if (label) { x.fillStyle = INK; x.font = '800 16px Bahnschrift, Arial'; x.textAlign = 'center'; x.fillText(label, w / 2, h * .55, w * .85); } x.restore(); },
  sheet: (draw = null, w = 110, h = 142) => (x) => { x.save(); x.rotate(Math.PI / 2); x.translate(-w / 2, -6);
    x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(3, 5, w, h); x.fillStyle = '#f4f0e6'; x.fillRect(0, 0, w, h); x.lineWidth = 1.6; x.strokeStyle = INK; x.strokeRect(0, 0, w, h);
    if (draw) draw(x, w, h); else { x.fillStyle = 'rgba(40,40,50,.35)'; for (let i = 0; i < 8; i++) x.fillRect(w * .12, h * (.18 + i * .09), w * (i % 3 === 2 ? .5 : .76), 2.6); } x.restore(); },
  mug: (col = '#e8e2d4') => (x) => { x.save(); x.rotate(Math.PI / 2); x.translate(8, -22); rr(x, -18, -2, 36, 44, 4); x.fillStyle = col; x.fill(); x.lineWidth = 2.4; x.strokeStyle = INK; x.stroke();
    x.beginPath(); x.arc(-20, 18, 10, Math.PI * .5, Math.PI * 1.5); x.lineWidth = 5; x.stroke(); x.restore(); },
  keys: () => (x) => { x.lineWidth = 2; x.strokeStyle = INK; x.beginPath(); x.arc(10, 0, 10, 0, TAU); x.strokeStyle = '#c8c8d0'; x.lineWidth = 3; x.stroke();
    for (const [a, c] of [[-.5, '#d4a548'], [.3, '#c8c8d0'], [.9, '#b8b8c0']]) { x.save(); x.translate(10, 0); x.rotate(a); rr(x, 8, -4, 30, 8, 2); x.fillStyle = c; x.fill(); x.lineWidth = 1.5; x.strokeStyle = INK; x.stroke(); x.fillRect(30, 4, 6, 5); x.restore(); } },
};

// ============================================================================================================================
// РУКА К ЦЕЛИ
// ============================================================================================================================
// hand(t, keys, o) -> { k, to } для person({ L | R }): keys = [[t, P | null], …] — в момент t кисть в точке P (плейт) или в покое (null);
// между ключами — плавно (inOutCubic), от покоя к точке — по дуге от плеча (k растёт), между двумя точками — по прямой (k = 1).
// o.over — доля перелёта на приходе к точке (0..0.1). Ключи по возрастанию t.
export function hand(t, keys, o = {}) {
  if (!keys.length) return { k: 0 };
  let i = 0; while (i + 1 < keys.length && t >= keys[i + 1][0]) i++;
  const [t0, A] = keys[i], nx = keys[i + 1];
  if (!nx || t <= t0) return A ? { k: 1, to: A } : { k: 0, to: (nx && nx[1]) || undefined };
  const [t1, B] = nx, u = clamp((t - t0) / Math.max(1e-3, t1 - t0)), e = o.over ? E.outBack(u, 1 + o.over * 10) : ease(u);
  if (A && B) return { k: 1, to: [lerp(A[0], B[0], e), lerp(A[1], B[1], e)] };
  if (B) return { k: e, to: B };                                           // из покоя к точке
  if (A) return { k: 1 - e, to: A };                                       // от точки в покой
  return { k: 0 };
}

// ============================================================================================================================
// ПИШЕТ: pen() — надпись на плоскости (доска, лист), кончик ведёт линию; writeHand() — кисть за кончиком
// ============================================================================================================================
const MEAS = (() => { let c = null; return () => (c ||= canvas(8, 8).getContext('2d')); })();
// o = { text, x, y — начало строки (лев. край, середина высоты букв) в координатах плоскости; size, font, col — цвет чернил;
//       t0 — касание (начало первой буквы), dur — длительность (или cps — букв в секунду) }
// -> { t0, t1, draw(ctx, t) — чернила (в координатах плоскости), tip(t) -> [x, y] плоскости, on(t) — кончик на плоскости }
export function pen(o) {
  const font = o.font || "'Segoe Print', 'Comic Sans MS', cursive", size = o.size || 40, col = o.col || '#1c2a6a', text = o.text || '';
  const m = MEAS(); m.font = `700 ${size}px ${font}`; const adv = []; let acc = 0; for (let i = 0; i < text.length; i++) { adv.push(acc); acc = m.measureText(text.slice(0, i + 1)).width; }
  const Wt = acc, dur = o.dur ?? Math.max(.2, text.length / (o.cps || 14)), t0 = o.t0 ?? 0, t1 = t0 + dur;
  const prog = t => clamp((t - t0) / dur);
  return { t0, t1, w: Wt, col, size,
    draw(x, t) { const p = prog(t); if (p <= 0) return; x.save(); x.font = `700 ${size}px ${font}`; x.textBaseline = 'middle'; x.textAlign = 'left';
      x.beginPath(); x.rect(o.x - size, o.y - size * 1.2, size + Wt * p, size * 2.4); x.clip(); x.fillStyle = col; x.fillText(text, o.x, o.y); x.restore(); },
    // кончик: идёт по строке; внутри буквы — вверх-вниз по её высоте (как рука пишет), между словами чуть приподнят
    tip(t) { const p = prog(t), X = o.x + Wt * p, ci = Math.min(text.length - 1, Math.max(0, adv.findIndex((a, i) => (adv[i + 1] ?? Wt) >= Wt * p))),
        ph = (Wt * p - (adv[ci] || 0)) / Math.max(1, (adv[ci + 1] ?? Wt) - (adv[ci] || 0)), sp = text[ci] === ' ';
      return [X, o.y + (sp ? -size * .25 : size * .32 * Math.sin(ph * TAU * 1.5 + ci))]; },
    on: t => t >= t0 && t <= t1 };
}
// линия маркером: pts — точки плоскости (полилиния); то же, что pen
export function penPath(o) {
  const pts = o.pts, L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = L[L.length - 1] || 1, t0 = o.t0 ?? 0, dur = o.dur ?? .5, t1 = t0 + dur, col = o.col || '#141414', w = o.w || 6;
  const at = d => { let i = 1; while (i < L.length - 1 && L[i] < d) i++; const u = clamp((d - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1])); return [lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)]; };
  const prog = t => (o.ease ? E.inOutSine : x => x)(clamp((t - t0) / dur));
  return { t0, t1, col,
    draw(x, t) { const p = prog(t) * tot; if (p <= 0) return; x.save(); x.strokeStyle = col; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length && L[i - 1] < p; i++) { const q = L[i] <= p ? pts[i] : at(p); x.lineTo(q[0], q[1]); } x.stroke(); x.restore(); },
    tip: t => at(prog(t) * tot), on: t => t >= t0 && t <= t1 };
}
export const ellipsePts = (cx, cy, rx, ry, a0 = -Math.PI / 2, turns = 1, n = 48, rot = 0) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + TAU * turns * i / n, x = Math.cos(a) * rx, y = Math.sin(a) * ry;
  return [cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]; });
// кисть за кончиком: surf(q) — точка плоскости -> плейт (plane().pt или onQuad-аффинно); grip — где кисть относительно кончика (ед. фигуры,
//   [-14, 46] — кисть ниже-левее кончика: маркер смотрит вверх-вправо к доске); fs — масштаб героя; approach/retreat — подход и уход руки (с)
// -> { k, to (плейт), hold — PROP.marker для held с правильным углом и длиной (кончик ровно в точке письма) }
export function writeHand(t, P, surf, fs, o = {}) {
  const g = o.grip || [-14, 46], ap = o.approach ?? .35, re = o.retreat ?? .35, tip = surf(P.tip(t)), first = surf(P.tip(P.t0));
  const at = q => [q[0] + g[0] * fs, q[1] + g[1] * fs];
  const len = Math.hypot(g[0], g[1]), ang = Math.atan2(-g[1], -g[0]);
  const hk = hand(t, [[P.t0 - ap - 1e-3, null], [P.t0, at(first)], [P.t1, at(surf(P.tip(P.t1)))], [P.t1 + re, o.stay ? at(surf(P.tip(P.t1))) : null]]);
  const to = t >= P.t0 && t <= P.t1 ? at(tip) : hk.to;
  return { k: hk.k, to, len, ang, hold: held(PROP.marker(P.col, len), { abs: ang, id: o.id || 'marker' }) };
}

// ============================================================================================================================
// ШТАМП / ПОДПИСЬ / СТИКЕР: рука приносит, прижимает, уносит
// ============================================================================================================================
// o = { t0 — касание, at — точка касания (плейт), lift — подъём перед ударом (плейт, 60), hold — прижат (с, .14), come — подход (с, .45),
//       away — уход (с, .4), from — откуда несёт (плейт; null — из покоя), to — куда уносит после (плейт; null — в покой), tip — смещение
//       рабочего конца от кисти (ед. фигуры, [0, 38] — штамп под кистью), fs }
// -> { k, to (кисть, плейт), mark — касание было (оттиск/стикер уже на поверхности), press 0..1 — прижатие (сплющивание), phase }
export function press(t, o) {
  const fs = o.fs ?? .6, tip = o.tip || [0, 38], hold = o.hold ?? .14, come = o.come ?? .45, away = o.away ?? .4, lift = o.lift ?? 60;
  const K = q => q && [q[0] - tip[0] * fs, q[1] - tip[1] * fs], up = [o.at[0], o.at[1] - lift];
  const keys = [[o.t0 - come - .12, o.from ? K(o.from) : null], [o.t0 - .12, K(up)], [o.t0, K(o.at)], [o.t0 + hold, K(o.at)], [o.t0 + hold + .14, K(up)], [o.t0 + hold + .14 + away, o.to ? K(o.to) : null]];
  const h = hand(t, keys), phase = t < o.t0 - .12 ? 'come' : t < o.t0 ? 'down' : t < o.t0 + hold ? 'press' : t < o.t0 + hold + .14 ? 'up' : 'away';
  return { ...h, mark: t >= o.t0, press: t >= o.t0 && t < o.t0 + hold ? Math.sin(Math.PI * (t - o.t0) / hold) : 0, phase };
}

// ============================================================================================================================
// БРОСАЕТ / КЛАДЁТ: полёт по дуге, удар, лёг и лежит
// ============================================================================================================================
// o = { t0 — отпуск из кисти, from — точка отпуска (плейт; = кисть в t0), to — где ляжет (плейт), h — высота дуги (плейт, 120),
//       dur — полёт (с, .45), spin — оборотов (0.5), a0, a1 — угол в полёте/лёжа (рад), bounce — отскок (доля h, .12), flat — сплющивание
//       лёжа по вертикали (перспектива стола, .45) }
// -> { P (плейт), a, sy — масштаб по вертикали (1 в руке -> flat лёжа), state: 'held' | 'air' | 'landed' }
export function toss(t, o) {
  const dur = o.dur ?? .45, h = o.h ?? 120, u = (t - o.t0) / dur, a0 = o.a0 ?? 0, a1 = o.a1 ?? 0, fl = o.flat ?? .45, bo = o.bounce ?? .12;
  if (u <= 0) return { P: o.from, a: a0, sy: 1, state: 'held' };
  if (u < 1) { const x = lerp(o.from[0], o.to[0], u), y = lerp(o.from[1], o.to[1], u) - h * 4 * u * (1 - u); return { P: [x, y], a: lerp(a0, a1 + TAU * (o.spin ?? .5), u), sy: lerp(1, fl, u * u), state: 'air' }; }
  const v = (t - o.t0 - dur) / .22, b = v < 1 ? h * bo * 4 * v * (1 - v) : 0;               // один отскок и покой
  return { P: [o.to[0], o.to[1] - b], a: a1 + TAU * (o.spin ?? .5), sy: fl, state: 'landed' };
}
// БЕРЁТ: o = { t0 — кисть коснулась предмета, at — где лежит (плейт), carry(t) -> кисть после (плейт) | keys для hand(); come — подход (с) }
// -> { inHand — предмет в кисти (рисовать held), k, to — кисть } ; до t0 предмет рисуется лёжа в at, после — в кисти (та же точка в t0)
export function pick(t, o) {
  const come = o.come ?? .4, keys = [[o.t0 - come, null], [o.t0, o.at], ...(o.then || [])];
  return { inHand: t >= o.t0, ...hand(t, keys) };
}

// ============================================================================================================================
// РУКОПОЖАТИЕ
// ============================================================================================================================
// o = { P — точка сцепления (плейт: между героями, на высоте ~пояса-груди), t0 — начало подхода, t1 — сцепились, t2 — отпуск,
//       pumps — качаний (2–3), amp — размах (плейт, 14) }
// -> { k, to — ОДНА точка для обеих кистей (левый герой — R, правый — L), clasp 0..1 — сцеплены }
export function handshake(t, o) {
  const pumps = o.pumps ?? 3, amp = o.amp ?? 14, t2 = o.t2 ?? o.t1 + .9, hold = t2 - o.t1;
  const h = hand(t, [[o.t0, null], [o.t1, o.P], [t2, o.P], [t2 + .4, null]]);
  const u = clamp((t - o.t1) / Math.max(.1, hold)), pump = t > o.t1 && t < t2 ? -Math.sin(u * Math.PI * 2 * pumps) * amp * Math.sin(u * Math.PI) : 0;
  return { k: h.k, to: h.to ? [h.to[0], h.to[1] + pump] : o.P, clasp: t >= o.t1 - .03 && t <= t2 + .03 ? 1 : 0 };
}
// сцепленные кисти (экран): рисовать ПОСЛЕ обоих героев. P — точка (экран, = person().hr левого = .hl правого), s — масштаб героя
// lit = true — светлые кисти (тёмный костюм, chars_L2 suitDark / person().lit): заливка как у handDot, обводка и пальцы тушью (ревью 1, просьба C #231)
export function clasp(ctx, P, s, ink = INK, lit = false) {
  const r = 12 * s; ctx.save(); ctx.translate(P[0], P[1]); ctx.fillStyle = lit ? '#f7f4ef' : ink; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.5, r * 1.02, 0, 0, TAU); ctx.fill();
  if (lit) { ctx.lineWidth = Math.max(1.2, 2.6 * s); ctx.strokeStyle = ink; ctx.stroke(); }
  ctx.strokeStyle = lit ? 'rgba(28,20,24,.55)' : 'rgba(255,214,150,.45)'; ctx.lineWidth = 2.4 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-r * .9, -r * .55); ctx.quadraticCurveTo(0, -r * 1.05, r * .9, -r * .55); ctx.stroke();   // большой палец сверху
  ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 1.6 * s; for (const dx of [-.35, .05, .45]) { ctx.beginPath(); ctx.moveTo(r * dx, r * .1); ctx.lineTo(r * (dx - .1), r * .8); ctx.stroke(); }   // пальцы
  ctx.restore();
}

// ============================================================================================================================
// ХОДЬБА И РАЗВОРОТ
// ============================================================================================================================
// разворот: a, b = { view, facing } — за dur (4–6 кадров) через промежуточные виды (профиль -> 3/4 -> анфас -> 3/4 -> профиль)
const VSC = v => (v.view === 'side' ? 2 : v.view === 'threeQuarter' ? 1 : v.view === 'back' ? 3 : 0) * (v.view === 'front' ? 0 : (v.facing || 1));
const VOF = q => { const a = Math.round(q); if (a === 0) return { view: 'front', facing: 1 }; const f = Math.sign(a), m = Math.abs(a); return { view: m === 1 ? 'threeQuarter' : m === 2 ? 'side' : 'back', facing: f }; };
export function turn(t, t0, a, b, dur = 5 / 30) {
  const qa = VSC(a), qb = b.view === 'back' && a.view !== 'back' ? 3 * Math.sign(qa || 1) : VSC(b), u = clamp((t - t0) / dur);
  if (u <= 0) return { ...a, turn: 0 }; if (u >= 1) return { ...b, turn: 0 };
  const q = lerp(qa, qb, ease(u)), v = VOF(q), r = q - Math.round(q);
  return { ...v, turn: v.view === 'back' ? 0 : r * .3 };                  // доворот лица между видами (без скачка)
}
// ходьба: o = { C, path: [[x, y], …] (ступни, плейт), t0, t1 — начало и конец, fs: число | (y) => fs, view: 'side' (по умолч.) | 'threeQuarter',
//   stride — длина шага (ед., 150), lift — подъём стопы (55), easeIn/easeOut — разгон и торможение (с, .25) }
// -> { at, fs, facing, view, pose — для person({ pose }), swing — кисти маха [L, R] (ед. фигуры) для person({ swing }), moving }
// Фаза шага берётся из пройденного пути (а не из времени): опорная ступня стоит на месте при любом разгоне; число полушагов целое —
// в начале и в конце ступни вместе (стоит), подъём стопы плавно растёт/гаснет.
export function walk(t, o) {
  const S = o.C.spec, pts = o.path, fsOf = typeof o.fs === 'function' ? o.fs : () => o.fs, view = o.view || 'side', duty = .56;
  const seg = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); tot += l; }
  const D = clamp((t - o.t0) / Math.max(.05, o.t1 - o.t0)), e = E.inOutSine(D), d = e * tot;
  let i = 0, acc = 0; while (i < seg.length - 1 && acc + seg[i] < d) acc += seg[i++];
  const u = seg[i] ? (d - acc) / seg[i] : 0, at = [lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)], fs = fsOf(at[1]);
  const dx = pts[pts.length - 1][0] - pts[0][0], facing = o.facing ?? (Math.sign(dx) || 1);
  // путь в единицах фигуры вдоль хода: боковая составляющая / |sin ψ| (на экране стопа смещается на f·sin ψ)
  const psi = view === 'side' ? 1.42 : view === 'threeQuarter' ? .7 : .25, sp = Math.abs(Math.sin(psi));
  const figLen = (p, q) => { const f = fsOf((p[1] + q[1]) / 2); return Math.hypot((q[0] - p[0]) / sp, (q[1] - p[1]) * 2.5) / f; };
  let Lfig = 0; for (let j = 1; j < pts.length; j++) Lfig += figLen(pts[j - 1], pts[j]);
  const n = Math.max(1, Math.round(2 * Lfig * duty / (o.stride ?? 150))), stride = 2 * Lfig * duty / n;
  // назад (против взгляда, напр. пятится вдоль доски, продолжая писать): фаза идёт обратно — опорная ступня так же стоит на месте
  const backward = o.backward ?? (Math.sign(dx) !== 0 && Math.sign(dx) !== facing && view !== 'back' && view !== 'front');
  const ph = .28 + n * .5 * (backward ? 1 - e : e), w = Math.min(clamp(e * n * 2), clamp((1 - e) * n * 2));   // подъём стопы: 0 на старте/финише
  const moving = D > 0 && D < 1;
  const R = GAITS.walk(ph, { stride, lift: (o.lift ?? 55) * w });
  R.bob *= w; R.roll *= w; R.tilt *= w; R.pitch *= w;
  const P = rigPose(S, R, { view, facing });
  const swing = P.arms.map(a => a && a.to);
  return { at, fs, facing, view, moving, swing: moving ? [swing[0], swing[1]] : null,
    pose: moving || w > 0 ? { legs: P.legs, bob: P.bob, lean: P.lean, dx: 0, tilt: P.tilt } : {} };
}

// ============================================================================================================================
// ПОСАДКА
// ============================================================================================================================
// куда смотреть: из точки at (плейт) на цель to (плейт): цель дальше от камеры (выше на плейте) и прямо — спиной к нам ('back'),
// вбок — профиль, ближе к нам — 3/4. -> { view, facing }
export function faceTo(at, to) {
  const dx = to[0] - at[0], dz = at[1] - to[1], f = Math.sign(dx) || 1;
  if (dz > Math.abs(dx) * 1.2) return { view: 'back', facing: f };
  if (dz > -Math.abs(dx) * .35) return { view: 'side', facing: f };
  return { view: 'threeQuarter', facing: f };
}
// seated(o): o = { C, seat — точка сиденья (плейт, верх подушки по центру), fs, faceTo — монитор/собеседник (плейт) | view+facing,
//   legs: 'front' (по умолчанию: ноги перед сиденьем) | 'hide' (скрыты маской/столом), chair: { col, w, h } | false — спинка (рисуется
//   позади героя; у сидящего спиной к нам — ПЕРЕД ним, закрывает спину и таз) }
// -> опции для person()/scene cast: { C, at, fs, pin: 'seat', stance, view, facing, pose, before|after }
export function seated(o) {
  const F = o.faceTo ? faceTo(o.seat, o.faceTo) : { view: o.view || 'threeQuarter', facing: o.facing ?? 1 };
  const back = F.view === 'back', stance = F.facing > 0 ? 'sitR' : 'sitL', hide = back || o.legs === 'hide';
  const ch = o.chair === false ? null : { w: 330, h: 380, col: { frame: '#1e1e24', velvet: '#2e2e36', shade: '#202028', hi: 'rgba(200,210,240,.18)', wood: '#141418' }, ...(o.chair || {}) };
  const chairDraw = (_, front) => (c, out) => { if (!ch) return; const s = out.s, P = out.seatS, k = F.view === 'side' ? .32 : F.view === 'threeQuarter' ? .7 : 1;
    c.save(); c.translate(P[0] - (back ? 0 : F.facing * (F.view === 'side' ? 120 : 60) * s), P[1]); c.scale(s * k, s);
    const w = ch.w, h = ch.h, top = -h; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-w / 2 + 14, 30); c.lineTo(-w / 2, top + w * .26); c.bezierCurveTo(-w / 2, top, -w * .18, top, 0, top); c.bezierCurveTo(w * .18, top, w / 2, top, w / 2, top + w * .26); c.lineTo(w / 2 - 14, 30); c.closePath();
    const g = c.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, ch.col.velvet); g.addColorStop(1, ch.col.shade); c.fillStyle = g; c.fill(); c.lineWidth = 7.5 / k; c.strokeStyle = INK; c.stroke();
    if (front || back) { c.fillStyle = ch.col.wood; c.fillRect(-14, 30, 28, 120); c.strokeRect(-14, 30, 28, 120); }   // стойка-газлифт (видна, когда спинка перед героем)
    c.restore(); };
  const r = { C: o.C, at: o.seat, fs: o.fs, pin: 'seat', stance, view: F.view, facing: F.facing, pose: hide ? { legs: [] } : {}, seatChair: true };
  if (back) r.after = chairDraw(null, true); else r.before = chairDraw(null, false);
  return r;
}

// ============================================================================================================================
// ВСТАВКА: рука героя крупно (тот же вид, что на общем плане: тонкая трубка-рука тушью, кисть; крупно — кисть с пальцами)
// ============================================================================================================================
// кисть крупно: P — центр, r — радиус кисти-точки (= 12·k), a — куда смотрят пальцы (рад), grip: 'fist' (держит: пальцы перед предметом),
// 'point' (указательный вперёд), 'open' (ладонь), 'pinch' (щепоть: ручка, лист)
export function handShape(ctx, P, r, a = 0, grip = 'fist', ink = INK, lit = false) {
  // FIX_2_core (lit): светлая кисть с обводкой тушью (как кисть person() на тёмном костюме, chars_L2 handDot) — силуэт тушью со сдвигами
  //   на толщину обводки, сверху та же кисть светлым; складки пальцев и блик — поверх
  if (lit) { const o = Math.max(1.5, r * .16); for (let i = 0; i < 8; i++) { const q = i * TAU / 8; handShape(ctx, [P[0] + Math.cos(q) * o, P[1] + Math.sin(q) * o], r, a, grip, ink); }
    handShape(ctx, P, r, a, grip, LIT.hand); ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(a); ctx.strokeStyle = LIT.handShade; ctx.lineWidth = Math.max(1, r * .2);
    ctx.beginPath(); ctx.arc(-r * .05, r * .1, r * .62, .2, 1.7); ctx.stroke(); ctx.restore(); return; }
  ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(a); ctx.fillStyle = ink; ctx.strokeStyle = ink; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.ellipse(-r * .15, 0, r * 1.05, r * .95, 0, 0, TAU); ctx.fill();                      // ладонь
  const fing = (x0, y0, x1, y1, w) => { ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); };
  if (grip === 'point') { fing(r * .4, -r * .35, r * 2.1, -r * .45, r * .52); fing(r * .2, -r * .7, r * .55, -r * 1.05, r * .5); }
  // ревью 3 (новые формы, крупные вставки): pointF — указательный вытянут, три пальца поджаты (костяшки), большой сбоку; pinchF — щепоть большим и указательным
  else if (grip === 'pointF' || grip === 'pinchF') {
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(r * .72, (-.12 + i * .36) * r, r * .34, r * .2, .1, 0, TAU); ctx.fill(); }   // поджатые пальцы
    if (grip === 'pointF') { fing(r * .45, -r * .5, r * 2.35, -r * .62, r * .46); fing(-r * .05, -r * .78, r * .62, -r * 1.12, r * .44); }
    else { fing(r * .45, -r * .5, r * 1.55, -r * .42, r * .44); fing(-r * .05, -r * .8, r * 1.5, -r * .5, r * .42); }
    ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = Math.max(1, r * .06); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(r * .52, (-.12 + i * .36) * r - r * .16); ctx.lineTo(r * .52, (-.12 + i * .36) * r + r * .16); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,214,150,.5)'; ctx.lineWidth = Math.max(1, r * .08); ctx.beginPath(); ctx.moveTo(r * .9, -r * .78); ctx.lineTo(grip === 'pointF' ? r * 2.2 : r * 1.45, grip === 'pointF' ? -r * .86 : -r * .64); ctx.stroke(); ctx.strokeStyle = ink; }
  else if (grip === 'open') { for (let i = 0; i < 4; i++) fing(r * .5, (-.6 + i * .4) * r, r * 1.8, (-.9 + i * .6) * r, r * .42); fing(-r * .2, -r * .8, r * .4, -r * 1.5, r * .45); }
  else if (grip === 'pinch') { fing(r * .5, -r * .3, r * 1.45, -r * .2, r * .46); fing(r * .1, -r * .75, r * 1.25, -r * .45, r * .44); }
  else { for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(r * .78, (-.62 + i * .41) * r, r * .36, r * .23, 0, 0, TAU); ctx.fill(); } fing(-r * .1, -r * .8, r * .6, -r * 1.0, r * .44); }
  ctx.strokeStyle = 'rgba(255,214,150,.45)'; ctx.lineWidth = Math.max(1, r * .12); ctx.beginPath(); ctx.arc(-r * .15, 0, r * .72, Math.PI * 1.05, Math.PI * 1.7); ctx.stroke();   // блик света по ребру
  if (grip === 'fist') { ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = Math.max(1, r * .07); for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(r * .5, (-.82 + i * .41) * r); ctx.lineTo(r * 1.05, (-.82 + i * .41) * r); ctx.stroke(); } }
  ctx.restore();
}
// FIX_3_core (S8): рукав вместо стержня. Плечо уходит за край кадра (продолжение плеча по линии локоть→плечо, o.noExt — не продлевать),
//   рукав цвета пиджака героя (S.body.fillRadial, o.sleeve — свой) с обводкой тушью, толще кисти; манжета o.cuff (по умолч. светлая рубашка);
//   короткое запястье тушью, дальше кисть (handShape).
const SLEEVE_DEF = '#34343c';
// FIX_2_core (ревью 1 гл. 0–3: рука со штампом на крупном плане — «тёмный рукав без формы»): lit — как руки person() на тёмном костюме
//   (chars_L2 litArm): светлый контур-подсветка по краю рукава, рукав светлым тоном пиджака (sleeveTone), светлое запястье и кисть с обводкой тушью.
function sleeveArm(ctx, o, S, ink, sh, e, hp, w, L, lit = false) {
  const st = S && S.body && S.body.fillRadial && S.body.fillRadial.stops, fill = o.sleeve || (lit ? sleeveTone(S) : st ? st[1][1] : SLEEVE_DEF), dk = st ? st[2][1] : '#16161a';
  // FIX_3 (REVIEW_3 #71/#122): продление — по линии локоть→плечо (продолжение плеча), а не кисть→плечо: иначе у плеча второй излом
  //   и рука читается «шлангом»; в кадре один излом — локоть
  const ul = Math.hypot(sh[0] - e[0], sh[1] - e[1]) || 1, ext = o.noExt ? 0 : L * 2.2;
  const s0 = [sh[0] + (sh[0] - e[0]) / ul * ext, sh[1] + (sh[1] - e[1]) / ul * ext];
  const fl = Math.hypot(hp[0] - e[0], hp[1] - e[1]) || 1, wr = .8 - Math.min(.25, w * .9 / fl);   // конец рукава — до кисти
  const cw = [lerp(e[0], hp[0], wr), lerp(e[1], hp[1], wr)];
  const wu = w * 2.5, wl = w * 2.05, lw = Math.max(2, w * .22), outk = ink === '#1C1418' ? '#1b151a' : ink;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // запястье (тушью) — под рукавом; lit — светлое с обводкой
  const rimW = lit ? Math.max(2, w * .16) : 0;
  if (lit) { ctx.strokeStyle = LIT.rim; ctx.lineWidth = w * 1.1 + lw * 2 + rimW * 2; ctx.beginPath(); ctx.moveTo(...cw); ctx.lineTo(...hp); ctx.stroke(); }
  ctx.strokeStyle = outk; ctx.lineWidth = w * 1.1 + (lit ? lw * 2 : 0); ctx.beginPath(); ctx.moveTo(...cw); ctx.lineTo(...hp); ctx.stroke();
  if (lit) { ctx.strokeStyle = LIT.hand; ctx.lineWidth = w * 1.1; ctx.beginPath(); ctx.moveTo(...cw); ctx.lineTo(...hp); ctx.stroke(); }
  const up = () => { ctx.beginPath(); ctx.moveTo(...s0); ctx.lineTo(...sh); ctx.lineTo(...e); }, lo = () => { ctx.beginPath(); ctx.moveTo(...e); ctx.lineTo(...cw); };
  if (lit) { ctx.strokeStyle = LIT.rim; ctx.lineWidth = wu + (lw + rimW) * 2; up(); ctx.stroke(); ctx.lineWidth = wl + (lw + rimW) * 2; lo(); ctx.stroke(); }   // подсветка края
  ctx.strokeStyle = outk; ctx.lineWidth = wu + lw * 2; up(); ctx.stroke(); ctx.lineWidth = wl + lw * 2; lo(); ctx.stroke();
  ctx.strokeStyle = fill; ctx.lineWidth = wu; up(); ctx.stroke(); ctx.lineWidth = wl; lo(); ctx.stroke();
  // тень по нижнему краю и блик по верхнему (свет сверху-слева, как у героев)
  const nrm = (a, b, k2) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; let nx = -dy / l, ny = dx / l; if (ny < 0) { nx = -nx; ny = -ny; } return [nx * k2, ny * k2]; };
  const band = (pts, ww, k2, col, lwid) => { ctx.strokeStyle = col; ctx.lineWidth = lwid; ctx.beginPath(); pts.forEach((p, i) => { const q = i ? pts[i - 1] : pts[1], n = i ? nrm(q, p, ww * k2) : nrm(p, q, ww * k2); i ? ctx.lineTo(p[0] + n[0], p[1] + n[1]) : ctx.moveTo(p[0] + n[0], p[1] + n[1]); }); ctx.stroke(); };
  ctx.globalAlpha = .5; band([s0, sh, e], wu, .28, dk, wu * .3); band([e, cw], wl, .28, dk, wl * .3);
  ctx.globalAlpha = .35; band([s0, sh, e], wu, -.3, 'rgba(255,255,255,.9)', wu * .1); band([e, cw], wl, -.3, 'rgba(255,255,255,.9)', wl * .1); ctx.globalAlpha = 1;
  // складки у локтя
  ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = Math.max(1.5, w * .16);
  for (const f of [.14, .26]) { const p = [lerp(e[0], cw[0], f), lerp(e[1], cw[1], f)], n = nrm(e, cw, wl * .32); ctx.beginPath(); ctx.moveTo(p[0] - n[0], p[1] - n[1]); ctx.quadraticCurveTo(p[0] + (cw[0] - e[0]) / fl * w * .5, p[1] + (cw[1] - e[1]) / fl * w * .5, p[0] + n[0] * .6, p[1] + n[1] * .6); ctx.stroke(); }
  // манжета рубашки
  const c1 = [lerp(e[0], hp[0], wr + Math.min(.08, w * .45 / fl)), lerp(e[1], hp[1], wr + Math.min(.08, w * .45 / fl))];
  ctx.lineCap = 'butt';
  if (lit) { ctx.strokeStyle = LIT.rim; ctx.lineWidth = w * 1.55 + (lw + rimW) * 2; ctx.beginPath(); ctx.moveTo(...cw); ctx.lineTo(...c1); ctx.stroke(); }
  ctx.strokeStyle = outk; ctx.lineWidth = w * 1.55 + lw * 2; ctx.beginPath(); ctx.moveTo(...cw); ctx.lineTo(...c1); ctx.stroke();
  ctx.strokeStyle = o.cuff && o.cuff !== fill ? o.cuff : '#eeeae2'; ctx.lineWidth = w * 1.55; ctx.beginPath(); ctx.moveTo(...cw); ctx.lineTo(...c1); ctx.stroke();
  ctx.restore();
}
// рука во вставке: sh — плечо (экран; может быть за краем кадра), hand — кисть (экран), k — пикселей на ед. фигуры (тот же масштаб, что
//   у героя в этой крупности: рука 228 ед., толщина 11 ед., кисть r 12 ед.), C — герой (цвет туши), held(ctx, P, k, info) — предмет в кисти
//   (person-совместимо: held() выше), grip — форма кисти, elbow ±1 — куда гнуть локоть, a — угол кисти (по умолчанию — по предплечью)
//   o.lit: true | 'auto' (тёмный костюм героя — chars_L2 suitDark) — рукав с подсветкой края и светлая кисть (FIX_2_core; по умолч. выкл., штамп — 'auto')
export function insertArm(ctx, o) {
  const k = o.k, S = o.C ? o.C.spec : null, ink = (S && S.colors.ink) || INK, L = (S ? S.rig.armL : 228) * k, w = (S ? S.limbW : 11) * k, r = (o.rod ? 12 : 13.5) * k;
  const lit = !o.rod && !!S && (o.lit === true || (o.lit === 'auto' && !o.sleeve && suitDark(S)));
  let hp = o.hand, sh = o.sh, d = Math.hypot(hp[0] - sh[0], hp[1] - sh[1]);
  // рукав (FIX_3_core): плечо ближе длины руки — отодвигаем по линии кисть→плечо до .86 длины (рука почти прямая, плечо за краем, без локтя-петли)
  if (!o.rod && !o.noExt && d > 1 && d < L * .86) { const f = L * .86 / d; sh = [hp[0] + (sh[0] - hp[0]) * f, hp[1] + (sh[1] - hp[1]) * f]; d = L * .86; }
  if (d > L * .985) hp = [sh[0] + (hp[0] - sh[0]) * L * .985 / d, sh[1] + (hp[1] - sh[1]) * L * .985 / d];
  const ik = elbowIK(sh, hp, L, o.side ?? (hp[0] < sh[0] ? -1 : 1), o.elbow), e = ik.e, fa = Math.atan2(hp[1] - e[1], hp[0] - e[0]);
  if (o.rod) {   // старый рисунок (стержень) — только по явному o.rod
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = ink === '#1C1418' ? '#1b151a' : ink; ctx.lineWidth = w;
  ctx.beginPath(); ctx.moveTo(sh[0], sh[1]); ctx.arcTo(e[0], e[1], hp[0], hp[1], w * 1.2); ctx.lineTo(hp[0], hp[1]); ctx.stroke();
  ctx.lineWidth = w * 1.12; ctx.beginPath(); ctx.moveTo(sh[0], sh[1]); ctx.lineTo((sh[0] * 2 + e[0]) / 3, (sh[1] * 2 + e[1]) / 3); ctx.stroke();
  ctx.strokeStyle = 'rgba(107,97,112,.55)'; ctx.lineWidth = w * .28; ctx.beginPath(); ctx.moveTo(sh[0] - w * .2, sh[1] - w * .2); ctx.arcTo(e[0] - w * .2, e[1] - w * .2, hp[0] - w * .2, hp[1] - w * .2, w * 1.2); ctx.stroke();   // блик
  if (o.cuff) { ctx.strokeStyle = o.cuff; ctx.lineWidth = w * 1.25; ctx.lineCap = 'butt'; const c0 = [lerp(e[0], hp[0], .72), lerp(e[1], hp[1], .72)], c1 = [lerp(e[0], hp[0], .8), lerp(e[1], hp[1], .8)]; ctx.beginPath(); ctx.moveTo(...c0); ctx.lineTo(...c1); ctx.stroke(); }
  ctx.restore();
  } else sleeveArm(ctx, o, S, ink, sh, e, hp, w, L, lit);
  const info = { a: fa, e, side: o.side ?? 1, s: k, reach: d <= L * .985 };
  if (o.held) o.held(ctx, hp, k, info);
  handShape(ctx, hp, r, o.a ?? fa, o.grip || (o.held ? 'fist' : 'point'), ink, lit);
  if (G.__TLON) tl({ k: 'arm', hand: scr(ctx, hp), req: scr(ctx, o.hand), reach: info.reach, r });
  return { hand: hp, elbow: e, a: fa, reach: info.reach };
}

// ============================================================================================================================
// ЭКРАН / ПЛОСКОСТЬ ПО 4 ТОЧКАМ (перспектива)
// ============================================================================================================================
// гомография единичного квадрата (0,0)(1,0)(1,1)(0,1) -> четырёхугольник Q (по часовой с левого верхнего)
export function homography(Q) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = Q, dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  let g = 0, h = 0; const den = dx1 * dy2 - dx2 * dy1;
  if (Math.abs(dx3) > 1e-9 || Math.abs(dy3) > 1e-9) { g = (dx3 * dy2 - dx2 * dy3) / den; h = (dx1 * dy3 - dx3 * dy1) / den; }
  const a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, c = x0, d = y1 - y0 + g * y1, e = y3 - y0 + h * y3, f = y0;
  return (u, v) => { const z = g * u + h * v + 1; return [(a * u + b * v + c) / z, (d * u + e * v + f) / z]; };
}
const QBUF = new Map();
const qbuf = (w, h) => { const key = w + 'x' + h; let c = QBUF.get(key); if (!c) { c = canvas(w, h); QBUF.set(key, c); if (QBUF.size > 6) QBUF.delete(QBUF.keys().next().value); }
  const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; x.clearRect(0, 0, w, h); return [c, x]; };
// quad(ctx, v, Q, w, h, draw, o): картинка draw(x, w, h) (в своих координатах w×h) натягивается на четырёхугольник Q.
//   v — кадр (Q в пикселях плейта) или null (Q в экранных пикселях). o = { res — разрешение буфера (по умолч. по размеру на экране),
//   n — сетка разбиения (8), alpha, glow: 'r,g,b' — свечение экрана вокруг рамки, clip: true — строго по рамке }
// Картинка не выходит за рамку: разбиение на треугольники с перспективой (не аффинно, как onQuad).
export function quad(ctx, v, Q, w, h, draw, o = {}) {
  const S = v ? Q.map(q => toS(v, q)) : Q, map = homography(S);
  const span = Math.max(Math.hypot(S[1][0] - S[0][0], S[1][1] - S[0][1]), Math.hypot(S[2][0] - S[3][0], S[2][1] - S[3][1]));
  const res = o.res ?? clamp(span / w, .25, 2), bw = Math.max(2, Math.round(w * res)), bh = Math.max(2, Math.round(h * res));
  const [c, x] = qbuf(bw, bh); x.scale(bw / w, bh / h); draw(x, w, h);
  const n = o.n ?? 8; ctx.save(); if (o.alpha != null) ctx.globalAlpha = o.alpha;
  ctx.beginPath(); S.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.closePath(); ctx.clip();      // ничего за рамку
  const tri = (s0, s1, s2, d0, d1, d2) => {
    const cx = (d0[0] + d1[0] + d2[0]) / 3, cy = (d0[1] + d1[1] + d2[1]) / 3, ex = p => { const dx = p[0] - cx, dy = p[1] - cy, l = Math.hypot(dx, dy) || 1; return [p[0] + dx / l * .7, p[1] + dy / l * .7]; };
    const [e0, e1, e2] = [ex(d0), ex(d1), ex(d2)];
    ctx.save(); ctx.beginPath(); ctx.moveTo(...e0); ctx.lineTo(...e1); ctx.lineTo(...e2); ctx.closePath(); ctx.clip();
    const den = s0[0] * (s1[1] - s2[1]) + s1[0] * (s2[1] - s0[1]) + s2[0] * (s0[1] - s1[1]); if (Math.abs(den) < 1e-9) { ctx.restore(); return; }
    const A = (d0[0] * (s1[1] - s2[1]) + d1[0] * (s2[1] - s0[1]) + d2[0] * (s0[1] - s1[1])) / den, B = (d0[1] * (s1[1] - s2[1]) + d1[1] * (s2[1] - s0[1]) + d2[1] * (s0[1] - s1[1])) / den;
    const Cc = (d0[0] * (s2[0] - s1[0]) + d1[0] * (s0[0] - s2[0]) + d2[0] * (s1[0] - s0[0])) / den, D = (d0[1] * (s2[0] - s1[0]) + d1[1] * (s0[0] - s2[0]) + d2[1] * (s1[0] - s0[0])) / den;
    const Ee = (d0[0] * (s1[0] * s2[1] - s2[0] * s1[1]) + d1[0] * (s2[0] * s0[1] - s0[0] * s2[1]) + d2[0] * (s0[0] * s1[1] - s1[0] * s0[1])) / den;
    const F = (d0[1] * (s1[0] * s2[1] - s2[0] * s1[1]) + d1[1] * (s2[0] * s0[1] - s0[0] * s2[1]) + d2[1] * (s0[0] * s1[1] - s1[0] * s0[1])) / den;
    ctx.transform(A, B, Cc, D, Ee, F); ctx.drawImage(c, 0, 0); ctx.restore(); };
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const u0 = i / n, u1 = (i + 1) / n, v0 = j / n, v1 = (j + 1) / n, s = (u, q) => [u * bw, q * bh];
    const p00 = map(u0, v0), p10 = map(u1, v0), p11 = map(u1, v1), p01 = map(u0, v1);
    tri(s(u0, v0), s(u1, v0), s(u1, v1), p00, p10, p11); tri(s(u0, v0), s(u1, v1), s(u0, v1), p00, p11, p01);
  }
  ctx.restore();
  if (o.glow) { const P = S.reduce((a, q) => [a[0] + q[0] / 4, a[1] + q[1] / 4], [0, 0]); ctx.save(); ctx.globalCompositeOperation = 'screen'; const r = span * .8, g = ctx.createRadialGradient(P[0], P[1], 0, P[0], P[1], r);
    g.addColorStop(0, `rgba(${o.glow},${o.glowA ?? .18})`); g.addColorStop(1, `rgba(${o.glow},0)`); ctx.fillStyle = g; ctx.fillRect(P[0] - r, P[1] - r, r * 2, r * 2); ctx.restore(); }
  return S;
}
// плоскость (стол, доска, стена) по 4 точкам плейта Q и её размерам w×h (в своих единицах, напр. сантиметрах столешницы):
//   pt(x, y) -> плейт; item(ctx, v, { x, y, w, h, a }, draw) — плоский предмет ЛЕЖИТ на плоскости (лист, конверт, счёт, фото) — в перспективе;
//   draw(ctx, v, fn) — fn(x, w, h) на всю плоскость
export function plane(Q, w, h) {
  const map = homography(Q), pt = (x, y) => map(x / w, y / h);
  return { Q, w, h, pt,
    draw: (ctx, v, fn, o) => quad(ctx, v, Q, w, h, fn, o),
    item(ctx, v, it, fn, o) { const c = Math.cos(it.a || 0), s = Math.sin(it.a || 0), hw = it.w / 2, hh = it.h / 2;
      const C4 = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(([a, b]) => pt(it.x + a * c - b * s, it.y + a * s + b * c));
      if (G.__TLON) { const m = C4.reduce((p, q) => [p[0] + q[0] / 4, p[1] + q[1] / 4], [0, 0]); track(ctx, it.id || 'item', toS(v || V1, m), it.state || 'lying'); }
      return quad(ctx, v, C4, it.w, it.h, fn, o); } };
}

// ============================================================================================================================
// СВЕТ: гаснет/загорается лампа (её свет и ореол), кадр темнеет плавно
// ============================================================================================================================
// lampK(t, t0, o) -> 0..1 — лампа горит: o = { off: true — гаснет в t0 (иначе загорается), dur — за сколько (с, .35), flicker — 0..1 короткое
//   мигание при включении (один провал за 0.12 с, мягкий; без пилы) }
export function lampK(t, t0, o = {}) {
  const dur = o.dur ?? .35, u = clamp((t - t0) / dur);
  let k = o.off ? 1 - E.inOutSine(u) : E.inOutSine(u);
  if (!o.off && o.flicker && t > t0) { const q = t - t0; k *= 1 - o.flicker * .5 * Math.sin(Math.PI * clamp((q - dur * .4) / .12)); }
  return k;
}
// lamp(ctx, v, { P — абажур (плейт), r — радиус ореола (плейт, 220), rgb, on 0..1, pool: [x, y, r] — пятно света на столе (плейт),
//   room — доля, на которую темнеет комната без лампы (0..0.75, по умолч. .5) }) — рисовать ПОСЛЕ плейта и героев (затемнение) —
//   ореол лампы и пятно на столе исчезают вместе с on; темнота сильнее у лампы, слабее к краям (свет уходил отсюда)
export function lamp(ctx, v, o) {
  const on = clamp(o.on ?? 1), P = toS(v, o.P), r = (o.r ?? 220) * v.k, rgb = o.rgb || '255,210,140', room = o.room ?? .5;
  if (on < 1 && room > 0) { ctx.save(); const R = Math.max(W, H) * 1.1, g = ctx.createRadialGradient(P[0], P[1], 0, P[0], P[1], R);
    g.addColorStop(0, `rgba(4,3,10,${(room * (1 - on)).toFixed(3)})`); g.addColorStop(1, `rgba(4,3,10,${(room * .7 * (1 - on)).toFixed(3)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  if (on > .003) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(P[0], P[1], 0, P[0], P[1], r);
    g.addColorStop(0, `rgba(${rgb},${.55 * on})`); g.addColorStop(.35, `rgba(${rgb},${.18 * on})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(P[0] - r, P[1] - r, r * 2, r * 2);
    if (o.pool) { const Q = toS(v, o.pool), pr = o.pool[2] * v.k; ctx.translate(Q[0], Q[1]); ctx.scale(1, .4); const h = ctx.createRadialGradient(0, 0, 0, 0, 0, pr);
      h.addColorStop(0, `rgba(${rgb},${.3 * on})`); h.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = h; ctx.fillRect(-pr, -pr, pr * 2, pr * 2); }
    ctx.restore(); }
}

// ============================================================================================================================
// ПРИНТЕР: лист выходит из лотка первой строкой вперёд
// ============================================================================================================================
// slot = [x, y, w] — щель лотка (экран: левый край, линия щели, ширина), k 0..1 — сколько листа вышло, h — длина листа (экран),
// page(ctx, w, h) — лист в своих координатах; dir 'up' — лист поднимается из верхнего лотка (верх листа выходит первым, строки по порядку),
// 'down' — выезжает вниз из переднего лотка (к зрителю; верх листа впереди — строки вверх ногами, как у настоящего принтера)
export function printSheet(ctx, slot, k, h, page, dir = 'up') {
  const [x, y, w] = slot, L = h * clamp(k); if (L <= 0) return;
  ctx.save(); ctx.beginPath(); if (dir === 'up') ctx.rect(x - 4, y - L - 4, w + 8, L + 4); else ctx.rect(x - 4, y, w + 8, L + 4); ctx.clip();
  if (dir === 'up') ctx.translate(x, y - L); else { ctx.translate(x + w, y + L); ctx.rotate(Math.PI); }
  ctx.fillStyle = '#f6f2e8'; ctx.fillRect(0, 0, w, h); page(ctx, w, h); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.strokeRect(0, 0, w, h); ctx.restore();
}

// ============================================================================================================================
// ПОДПИСЬ МЕСТА/ДАТЫ (читается на любом фоне) и ЛИЦО ГЕРОЯ НА ФОТО
// ============================================================================================================================
// caption(ctx, text, u, sub) — пишмашинка в левом верхнем углу на тёмной подложке; u — время от начала (с)
export function caption(ctx, text, u, sub = '', o = {}) {
  if (u < 0) return; const x0 = o.x ?? 90, y0 = o.y ?? 140, size = o.size ?? 60;
  ctx.save(); ctx.font = `bold ${size}px 'Courier New', monospace`; const n = Math.ceil(text.length * clamp(u / .35)), tw = Math.min(W - 180, ctx.measureText(text).width);
  ctx.font = `italic bold ${Math.round(size * .66)}px 'Courier New', monospace`; const sw = sub ? Math.min(W - 180, ctx.measureText(sub).width) : 0;
  const bw = Math.max(tw, sw) + 56, bh = size * 1.25 + (sub ? size * .95 : 0), a = clamp(u / .2);
  ctx.fillStyle = `rgba(8,6,12,${(.72 * a).toFixed(3)})`; ctx.beginPath(); ctx.roundRect(x0 - 28, y0 - size * .95, bw, bh, 10); ctx.fill();
  ctx.fillStyle = `rgba(242,169,78,${(.9 * a).toFixed(3)})`; ctx.fillRect(x0 - 28, y0 - size * .95, 8, bh);
  ctx.font = `bold ${size}px 'Courier New', monospace`; ctx.fillStyle = 'rgba(241,230,204,.96)'; ctx.fillText(text.slice(0, n), x0, y0, W - 180);
  if (sub && u > .35) { ctx.font = `italic bold ${Math.round(size * .66)}px 'Courier New', monospace`; const m = Math.ceil(sub.length * clamp((u - .35) / .4)); ctx.fillText(sub.slice(0, m), x0, y0 + size, W - 180); }
  ctx.restore();
}
// лицо героя на фото (доска, рамка, газета): fn — рисовальщик героя целиком: (ctx, at, fs) => person(...) или grokDraw; рисуется бюстом в окне w×h
// (голова в верхней половине, плечи до низа). Пример: portrait(x, w, h, (c, at, fs) => person(c, V1, 0, 0, { C: musk(), at, fs, view: 'front', mouth: 'flat' }))
export const V1 = { cx: W / 2, cy: H / 2, k: 1 };
export function portrait(ctx, w, h, fn, o = {}) {
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, o.bg0 || '#3a4660'); g.addColorStop(1, o.bg1 || '#1a2032'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  const fs = (w * (o.head ?? .3)) / 134, hx = w / 2, hy = h * (o.y ?? .44);
  // герой в координатах «плейта» = экран (V1): голова в (hx, hy) => ступни в (hx, hy + 712·fs)
  fn(ctx, [hx, hy + 712 * fs], fs);
  ctx.restore();
}

// вставка «через плечо»: затылок и плечо героя в углу кадра (крупно, мягко, притемнено — передний план), рука — ОТ ЕГО ПЛЕЧА к кисти hand
// (экран) тем же рисунком, что на общем плане (insertArm). o = { C, side 'R'|'L' — угол кадра, hand: [x, y], fs (2.2), dx, dy — сдвиг фигуры,
//   blur (2.5), dark (.5), held, grip, light, keys } -> { hand, elbow, a, reach, body } . Заменяет kitA.ots / sleeveIn («труба-рукав с шаром»).
export function overShoulder(ctx, t, T, o) {
  const side = o.side === 'L' ? -1 : 1, fs = o.fs ?? 2.2, AT = [W / 2 + side * (900 + (o.dx ?? 0)), 2186 + (o.dy ?? 0)], V = { cx: W / 2, cy: H / 2, k: 1 };
  let R = null;
  soft(ctx, o.blur ?? 2.5, c => { R = person(c, V, t, T, { C: o.C, at: AT, fs, view: 'back', facing: -side, keys: o.keys || [[0, 'neutral']], light: o.light || [-1, -.5], mouth: 'flat', sp: '', hideArm: side > 0 ? 'L' : 'R' }); }, 1, o.dark ?? .5);
  if (o.noArm) return { body: R };                                                   // только затылок и плечо, без руки (чистая вставка)
  const sh = R ? R.sh[side > 0 ? 0 : 1] : [W / 2 + side * 700, H];                   // плечо на стороне кадра (вид со спины: левое экранное — ближе к центру)
  const r = insertArm(ctx, { C: o.C, sh, hand: o.hand, k: fs, held: o.held, grip: o.grip, side: -side, a: o.a, noExt: true, sleeve: o.sleeve });
  return { ...r, body: R };
}
