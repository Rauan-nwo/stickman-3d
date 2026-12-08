// animatic/stage.js — постановка аниматика L005: план на НАСТОЯЩЕМ плейте (film/staging) с НАСТОЯЩИМИ героями (film/chars_L5.js) в точках разметки.
// Данные — animatic/stage.json (пишет make_shotlist.py из колонки st=): кадр плейта (views) или проезд «a>b», герои { who, i, spot, face, props, view, look, act, ap },
// предметы (#item, items.js; движение #item~up|drop|toss), вставки шаблонов в сцену (#tpl:T-…@quad | @x,y,w) — экран, календарь на стене, газета в руках.
// Камера — из ядра (camOf: наезд, рывок на слове, дрейф; удары по словам — beatXf ядра снаружи).
// FIX_1 (2026-11-25): действие героя на слове события (act: run, walk, exit, enter, raise, slam, point, shrug, guard, give, hammer, sign, shout, nod, jump,
//   stand, slump, lookup, phone, back, fwd) — ключевая поза + движение в момент события; вставки шаблонов (API.tpl ядра); skipProp — надписи вставки не дублируются табличкой.
import { setPerson, camView, lerpView, toS, cover } from '../film/staging/kit.js';
import { person } from '../film/chars_L2.js';
import * as CH from '../film/chars_L5.js';
import { judge } from '../film/chars_A.js';
import * as PR from '../film/props_L5.js';
import { LOC } from '../film/staging/index.js';
import { portrait, V1, walk } from '../film/act.js';
import { NOW } from '../film/words.js';
import STAGE from './stage.json';
import { drawItem } from './items.js';
import { NUMBERS, DOCS, CHARTS, YEARS, SCALES, PHONES, SPLITS, MAPS } from './conf.js';
setPerson(person);

const W = 1920, H = 1080, KB = 1.35, KF = 1.6;   // D2: предел масштаба плейта (база / с камерой)
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ease = k => .5 - .5 * Math.cos(Math.PI * clamp(k));
const outBack = k => { const c1 = 1.7, c3 = c1 + 1; k = clamp(k); return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
// голос роли по рисунку (words.json sp) — рот двигается только на словах своей роли
const SP = { bunker: 'BUNKER', bunker61: 'BUNKER', herbert: 'HERBERT', hl30: 'HUNT', joiner: 'JOINER', lawyer5: 'LAWYER', wife71: 'WIFE', husband71: 'HUSBAND',
  broker80: 'BROKER', clerk80: 'CLERK', sheikh: 'SHEIKH', mexOfficial: 'MEXICO OFFICIAL', grandma80: 'GRANDMA', grandson80: 'GRANDSON', trader80: 'TRADER', aide80: 'AIDE',
  referee: 'REFEREE', banker: 'BANKER', moneyman: 'MONEYMAN' };
const memo = new Map();
const charOf = (who, i) => { const k = who + (i ?? ''); if (!memo.has(k)) memo.set(k, who === 'judge' ? judge() : i == null ? CH[who]() : CH[who](i)); return memo.get(k); };
const viewOf = (L, v) => (Array.isArray(v) ? { cx: v[0], cy: v[1], k: v[2] } : L.views[v] || L.views.wide);
const evAt = (s, p, fb) => { const e = (s.ev || []).find(e => e.p === p); return e ? e.t : (s.ev && s.ev[0] ? s.ev[0].t : fb); };

// ---------- действие героя (поза на слове события) ----------
function act(o, c, L, s, t, d, seated) {
  const a = c.act; if (!a) return o;
  const ta = evAt(s, c.ap ?? -1, d * .45), f = o.facing, fs = o.fs, [x, y] = o.at, u = t - ta, k = clamp((u + .18) / .22), kk = ease(k);
  const top = seated ? y - 630 * fs : y - 850 * fs, sh = seated ? y - 420 * fs : y - 640 * fs, waist = seated ? y - 60 * fs : y - 430 * fs;
  const HS = f > 0 ? 'R' : 'L';   // рука со стороны взгляда (не через лицо)
  const hand = (side, P, kv = kk) => { o[side === 'R' ? HS : side === 'L' ? (HS === 'R' ? 'L' : 'R') : side] = { k: clamp(kv), to: P }; };
  const held = !!(o.heldR || o.heldL);
  const W8 = (path, t0, t1, view = 'side', back = false) => { const fsF = L.meta.spotFs?.[c.spot] ? () => fs : yy => L.fsAt(yy);
    const r = walk(t, { C: o.C, path, t0, t1, fs: fsF, view, facing: back ? f : undefined, backward: back });
    Object.assign(o, { at: r.at, fs: r.fs, facing: r.facing, view: r.view, pose: { ...(o.pose || {}), ...r.pose }, swing: r.swing, shadow: true }); };
  switch (a) {
    case 'run': W8([[x, y], [x + f * 460, y + 10]], Math.max(0, ta - .25), d + .6); o.lean = .12 * f; o.speedLines = true; break;
    case 'walk': W8([[x, y], [x + f * 230, y]], Math.max(0, ta - .15), d + .3); break;
    case 'fwd': W8([[x, y], [x + f * 90, y + 10]], Math.max(0, ta - .2), ta + .7); break;
    case 'back': W8([[x, y], [x - f * 150, y - 10]], Math.max(0, ta - .2), ta + .7, 'threeQuarter', true); break;
    case 'exit': W8([[x, y], [x + f * 380, y - 50]], Math.max(0, ta - .2), d + .4); break;
    case 'enter': W8([[x - f * 520, y], [x, y]], 0, Math.max(.45, ta)); break;
    case 'raise': if (held) hand('R', [x + f * 210 * fs, sh - 40 * fs]); else hand('R', [x + f * 150 * fs, top - 110 * fs]); break;
    case 'lift': hand('R', [x + f * 210 * fs, sh - 40 * fs]); break;
    case 'slam': { const up = [x + f * 140 * fs, top - 40 * fs], dn = seated && o.R ? o.R.to : [x + f * 230 * fs, waist + (seated ? 0 : -20 * fs)];
      const kd = clamp((u + .05) / .1); o[HS] = { k: 1, to: u < -.05 ? [lerp(x, up[0], clamp((u + .45) / .3)), lerp(sh, up[1], clamp((u + .45) / .3))] : [lerp(up[0], dn[0], kd), lerp(up[1], dn[1], kd)] };
      if (u > 0 && u < .25) o.pose = { ...(o.pose || {}), dy: 6 * Math.sin(u * 60) }; break; }
    case 'point': hand('R', [x + f * 440 * fs, sh + 60 * fs]); break;
    case 'shrug': hand('L', [x - 270 * fs, sh - 40 * fs]); hand('R', [x + 270 * fs, sh - 40 * fs]); o.lean = 0; break;
    case 'guard': hand('L', [x + f * 90 * fs, top + 90 * fs]); hand('R', [x + f * 170 * fs, top + 140 * fs]); o.pose = { ...(o.pose || {}), dy: 14 * kk }; break;
    case 'give': hand('R', [x + f * 430 * fs, seated ? y - 150 * fs : sh + 110 * fs]); break;
    case 'hammer': { const up = [x + f * 150 * fs, top - 90 * fs], dn = [x + f * 250 * fs, sh + 120 * fs], kd = clamp((u + .06) / .08);
      o[HS] = { k: 1, to: [lerp(up[0], dn[0], kd), lerp(up[1], dn[1], kd)] }; break; }
    case 'sign': if (u > -.1) o.R = { k: 1, to: [x + f * 90 * fs + 70 * fs * Math.sin(t * 9), (o.R ? o.R.to[1] : waist) + 12 * fs * Math.cos(t * 13)] }; break;
    case 'shout': if (u > -.05) { o.keys = [[0, 'shock']]; o.mouth = 'O'; o.shout = true; } break;
    case 'nod': { const q = u > 0 && u < .9 ? Math.sin(u / .9 * Math.PI * 2) * Math.sin(u / .9 * Math.PI) : 0; o.look = [f * .2, .6 * Math.max(0, q)]; o.pose = { ...(o.pose || {}), dy: 12 * Math.max(0, q) }; break; }
    case 'jump': if (u > 0 && u < .45) o.pose = { ...(o.pose || {}), dy: -90 * Math.sin(Math.PI * u / .45) }; break;
    case 'stand': if (!seated) break; o.pose = { ...(o.pose || {}), dy: -170 * ease((u + .1) / .35) }; break;
    case 'slump': o.pose = { ...(o.pose || {}), dy: 45 * ease((u + .1) / .4) }; o.lean = -.05 * f; break;
    case 'lookup': o.look = [f * .15, -.7 * kk]; break;
    case 'phone': o.handset = f > 0 ? 'L' : 'R'; o.handsetK = kk; break;
  }
  return o;
}
function castOf(L, st, s, t, d) {
  const cast = st.cast || [], xs = [];
  const out = cast.map(c => {
    let pos, seated = false, sofa = null;
    if (Array.isArray(c.spot)) { pos = { at: c.spot, fs: .32, pin: 'seat' }; seated = true; }
    else if (L.CFG.seats[c.spot]) { pos = L.seat(c.spot); seated = true; if (/^sofa/.test(c.spot)) sofa = c.spot === 'sofaL' ? 1 : -1; }
    else pos = L.stand(c.spot);
    xs.push(pos.at[0]); return { c, pos, seated, sofa };
  });
  return out.map(({ c, pos, seated, sofa }, k) => {
    const others = xs.filter((_, j) => j !== k), mx = others.length ? others.reduce((a, b) => a + b, 0) / others.length : W / 2;
    const facing = c.look === 'L' ? -1 : c.look === 'R' ? 1 : sofa || (mx >= pos.at[0] ? 1 : -1);
    let o = { C: charOf(c.who, c.i), ...pos, view: c.view || (seated && !sofa ? 'front' : 'threeQuarter'), facing, keys: [[0, c.face]], sp: SP[c.who] || '', look: [facing * .3, 0] };
    if (seated) { o.pose = { legs: [] }; if (sofa) { o.stance = sofa > 0 ? 'sitR' : 'sitL'; o.pose = {}; o.view = 'threeQuarter'; }
      else { try { Object.assign(o, L.hands(c.spot)); } catch { /* сиденье без столешницы */ } } }
    for (const p of c.props || []) {
      if (p === 'handset') { o.handset = facing > 0 ? 'L' : 'R'; o.handsetK = 1; }
      else if (PR[p]) { if (o.handset === 'R') o.heldL = PR[p]; else o.heldR = PR[p]; if (o.R && !o.handset) delete o.R; }
    }
    o = act(o, c, L, s, t, d, seated);
    return o;
  });
}
// Никсон в рамке ТВ (L05 quad tv): ч/б портрет и строки развёртки
function tvNixon(M, ctx, v, t) {
  if (!M.plane) return;
  M.plane(ctx, v, 'tv', (x, w, h) => { x.save(); x.filter = 'grayscale(1) contrast(1.1)';
    portrait(x, w, h, (cc, A, fs) => person(cc, V1, t, 0, { C: charOf('nixon71'), at: A, fs, view: 'front', keys: [[0, 'stone']], sp: '' }), { head: .34, bg0: '#9aa4b0', bg1: '#4a5260' });
    x.filter = 'none'; x.fillStyle = 'rgba(0,0,0,.18)'; for (let y = 0; y < h; y += 4) x.fillRect(0, y, w, 2); x.fillStyle = `rgba(200,230,255,${(.06 + .04 * Math.sin(t * 30)).toFixed(3)})`; x.fillRect(0, 0, w, h); x.restore(); });
}
function signText(M, ctx, v) {
  if (!M.plane) return; M.plane(ctx, v, 'sign', (x, w, h) => { x.fillStyle = '#f4ead0'; x.fillRect(0, 0, w, h); x.fillStyle = '#b0302a'; x.font = `900 ${Math.round(h * .55)}px Bahnschrift, 'Arial Black', sans-serif`;
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('WE BUY SILVER', w / 2, h * .55, w * .92); });
}
// FIX_1: надпись события — на табло зала (quad board): янтарные буквы, последняя появившаяся надпись (вместо таблички над кадром)
const QUOTES = s => s.event.split(/;\s*/).flatMap((x, p) => { const tr = new Set([...x.matchAll(/на (?:каждое |втором |)«([^»]+)»/g)].map(m => m[1]));
  return [...x.matchAll(/«([^»]+)»/g)].map(m => m[1]).filter(q => !tr.has(q) && /[A-Z0-9$%▼▲−]/.test(q)).map(q => ({ q, t: evAt(s, p, 0) })); });
function boardText(M, ctx, v, s, t) {
  if (!M.plane) return; const Q = QUOTES(s).filter(x => t >= x.t - .02); if (!Q.length) return; const q = Q[Q.length - 1].q, u = t - Q[Q.length - 1].t;
  M.plane(ctx, v, 'board', (x, w, h) => { x.fillStyle = '#120c06'; x.fillRect(0, 0, w, h); x.font = `900 ${Math.round(h * .62)}px 'Courier New', monospace`; x.textAlign = 'center'; x.textBaseline = 'middle';
    const red = /▼|−|-/.test(q), on = u < .3 ? (Math.floor(u * 20) % 2 ? .35 : 1) : 1; x.globalAlpha = on; x.shadowColor = red ? '#ff4a3a' : '#ffb84a'; x.shadowBlur = 18;
    x.fillStyle = red ? '#ff6a4a' : '#ffc860'; x.fillText(q, w / 2, h * .55, w * .94); });
}
export const BOARD_Q = s => (STAGE[s.n] && (STAGE[s.n].items || []).includes('board') ? QUOTES(s).map(x => x.q) : []);
// ---------- вставка шаблона в сцену: шаблон ядра рисуется на свой холст и кладётся на плоскость плейта / в рамку на стене, мониторе, в руках ----------
const CROP = { 'T-year': [640, 170, 640, 720], 'T-doc': [636, 140, 648, 842], 'T-chart': [0, 0, 1920, 1080], 'T-number': [120, 170, 1680, 740], 'T-scale': [240, 80, 1440, 920],
  'T-phone': [690, 30, 540, 1020], 'T-split': [0, 0, 1920, 1080], 'T-map': [160, 0, 1600, 1080] };
const OFF = {};
function offOf(k) { if (!OFF[k]) { const c = document.createElement('canvas'); c.width = W; c.height = H; OFF[k] = c; } return OFF[k]; }
function inset(ctx, API, M, L, v, s, t, it, i) {
  const c = offOf(i), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, W, H);
  API.tpl(x, it.tpl, s, t);
  const [sx, sy, sw, sh] = CROP[it.tpl] || CROP['T-chart'];
  if (typeof it.at === 'string') { M.plane(ctx, v, it.at, (q, w, h) => q.drawImage(c, sx, sy, sw, sh, 0, 0, w, h)); return; }
  const [px, py, pw] = it.at, P = toS(v, [px, py]), ww = pw * v.k, hh = ww * sh / sw, x0 = P[0] - ww / 2, y0 = P[1] - hh / 2, fr = it.frame;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(x0 + ww * .03, y0 + hh * .04, ww, hh);   // тень на стене
  if (fr === 'mon') { const b = ww * .05; ctx.fillStyle = '#1a1c22'; ctx.beginPath(); ctx.roundRect(x0 - b, y0 - b, ww + 2 * b, hh + 2 * b, b * .6); ctx.fill(); ctx.strokeStyle = '#0b0910'; ctx.lineWidth = Math.max(2, b * .25); ctx.stroke(); }
  if (fr === 'cal') { ctx.fillStyle = '#8a6a4a'; ctx.beginPath(); ctx.arc(P[0], y0 - ww * .03, ww * .035, 0, 6.283); ctx.fill(); }   // гвоздь
  ctx.drawImage(c, sx, sy, sw, sh, x0, y0, ww, hh);
  if (fr === 'mon') { const g = ctx.createLinearGradient(x0, y0, x0 + ww, y0 + hh); g.addColorStop(0, 'rgba(255,255,255,.08)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(x0, y0, ww, hh); }
  ctx.restore();
}
// предмет с движением: #имя~up|drop|toss|melt@x,y,s (доли кадра) — на слове события
function movingItem(ctx, L, v, s, t, d, name, mode, x, y, sc) {
  const ta = evAt(s, -1, d * .45), u = t - ta;
  if (mode === 'up') { const k = outBack(clamp((u + .1) / .35)); if (k <= 0) return; drawItem(ctx, name, x * W, (y + (1 - k) * .35) * H, sc, t, { shadow: false }); return; }
  if (mode === 'drop') { const k = ease(clamp((u + .1) / .45)); drawItem(ctx, name, x * W, (y - .35 + .35 * k) * H, sc, t, { shadow: false }); return; }
  if (mode === 'toss') {   // из руки (x, y) по дуге в тигель плейта (quad crucible)
    const Q = L.quad('crucible'), C = toS(v, [(Q[0][0] + Q[2][0]) / 2, (Q[0][1] + Q[2][1]) / 2]), k = clamp((u + .15) / .55);
    if (k >= 1) { const g = ctx.createRadialGradient(C[0], C[1], 0, C[0], C[1], 220 * v.k); g.addColorStop(0, `rgba(255,200,90,${(.75 * Math.exp(-(u - .4) * 2)).toFixed(3)})`); g.addColorStop(1, 'rgba(255,140,40,0)');
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); return; }
    const X = lerp(x * W, C[0], k), Y = lerp(y * H, C[1], k) - Math.sin(Math.PI * k) * 260; ctx.save(); ctx.translate(X, Y); ctx.rotate(k * 7); drawItem(ctx, name, 0, 0, sc, t, { shadow: false }); ctx.restore(); return; }
  if (mode === 'melt') {   // монеты в тигле оседают и тают, жар растёт
    const Q = L.quad('crucible'), C = toS(v, [(Q[0][0] + Q[2][0]) / 2, Q[0][1] + 20]), k = clamp((u + .2) / 1.2);
    ctx.save(); ctx.globalAlpha = 1 - k; drawItem(ctx, name, C[0], C[1] + 60 * k * v.k, sc * (1 - .5 * k), t, { shadow: false }); ctx.restore();
    const g = ctx.createRadialGradient(C[0], C[1] + 40, 0, C[0], C[1] + 40, 260 * v.k); g.addColorStop(0, `rgba(255,190,80,${(.25 + .5 * k).toFixed(3)})`); g.addColorStop(1, 'rgba(255,120,30,0)');
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); return; }
  drawItem(ctx, name, x * W, y * H, sc, t, { shadow: false });
}
// HK.plate(s) -> рисовальщик плана или null (нет постановки — ядро рисует запасной кадр)
export function stagePlate(s) {
  const st = STAGE[s.n]; if (!st || st.split) return null; const M = LOC[s.loc]; if (!M) return null;
  const L = M.L;
  return (ctx, s, t, d, sz, cam, sp, API) => {
    NOW.T = s.start + t;
    let base;
    if (st.travel) { const a = viewOf(L, st.travel[0]), b = viewOf(L, st.travel[1]); base = lerpView(a, b, ease(t / (d * .9))); }
    else base = viewOf(L, st.view);
    // D2 (QA п. 27, 29): масштаб плейта ≤ 1.6× — база ≤ 1.5, итог с камерой ≤ 1.6; запас 1.2 % под тряску (край плейта не виден).
    //   Вставки шаблонов с числовой позицией ставятся по запрошенному кадру (vReq): их размер на экране прежний, плейт не «мылится».
    const reqBase = base; if (base.k > KB) base = { ...base, k: KB };
    // ядро: travel-план — без своего сдвига (проезд — сама смена кадра), прочие — наезд/рывок/дрейф ядра
    const cz = st.travel ? { z: cam.snapZ ?? 1, dx: 0, dy: 0 } : { z: cam.z, dx: cam.dx, dy: cam.dy };
    let v = camView(base, cz, cam.peak ? .9 : .6, cam.peak ? .9 : .6);   // FIX_1: пики — камера заметнее
    v = cover({ ...v, k: Math.min(v.k, KF) * 1.012 });
    const vReq = reqBase === base ? v : camView(reqBase, cz, cam.peak ? .6 : .35, cam.peak ? .9 : .5);
    ctx.save(); ctx.translate(cam.sh || 0, (cam.sh || 0) * .5);
    const night = (st.flags || []).includes('night'), flat = (st.flags || []).includes('flat');
    ctx.fillStyle = '#05060a'; ctx.fillRect(-40, -40, W + 80, H + 80);
    const ins = st.insets || [], back = ins.filter(i => !i.front), front = ins.filter(i => i.front);
    const cast = castOf(L, st, s, t, d);
    const res = M.draw(ctx, v, t, s.start + t, { cast, night, flat, back: back.length ? c => back.forEach((it, i) => inset(c, API, M, L, typeof it.at === 'string' ? v : vReq, s, t, it, 'b' + i)) : null });
    // крик: штрихи у головы; бег: линии скорости
    cast.forEach((o, i) => { const r = res && res[i]; if (!r || !r.head) return;
      if (o.shout) { ctx.save(); ctx.strokeStyle = '#ffe9b8'; ctx.lineWidth = 6; ctx.lineCap = 'round'; const R = 160 * r.s, hx = r.head[0] + o.facing * R * .9, hy = r.head[1];
        for (let k = -1; k <= 1; k++) { const a = k * .45, l = R * (.5 + .15 * Math.sin(t * 30 + k)); ctx.beginPath(); ctx.moveTo(hx + o.facing * Math.cos(a) * R * .3, hy + Math.sin(a) * R * .3); ctx.lineTo(hx + o.facing * Math.cos(a) * (R * .3 + l), hy + Math.sin(a) * (R * .3 + l)); ctx.stroke(); } ctx.restore(); }
      if (o.speedLines && o.swing) { ctx.save(); ctx.strokeStyle = 'rgba(255,240,210,.55)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; const R = 300 * r.s;
        for (let k = 0; k < 4; k++) { const yy = r.head[1] + R * (.4 + k * .45), xx = r.head[0] - o.facing * R * (.7 + .2 * (k % 2)); ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx - o.facing * R * .9, yy); ctx.stroke(); } ctx.restore(); } });
    for (const [i, it] of front.entries()) inset(ctx, API, M, L, typeof it.at === 'string' ? v : vReq, s, t, it, 'f' + i);
    for (const it of st.items || []) {
      if (it.startsWith('tv:')) tvNixon(M, ctx, v, t);
      else if (it === 'sign') signText(M, ctx, v);
      else if (it === 'board') boardText(M, ctx, v, s, t);
      else { const m = it.match(/^(\w+)(?:~(\w+))?@([\d.]+),([\d.]+),([\d.]+)$/);   // #предмет[~движение]@x,y,s — доли кадра и масштаб
        if (m) { movingItem(ctx, L, v, s, t, d, m[1], m[2], +m[3], +m[4], +m[5]); continue; }
        const sc = it === 'cube' ? .9 : it === 'drawer' || it === 'drawerEmpty' ? 1.1 : it === 'tickets' ? .8 : it === 'papers' ? 1 : it === 'wallet' ? 1.8 : 1.15, y = it === 'cube' ? H * .45 : it === 'tickets' ? H * .72 : it === 'papers' ? H * .62 : H * .6;
        drawItem(ctx, it, W / 2, y, sc, t, { shadow: it !== 'cube' && it !== 'papers' }); }
    }
    ctx.restore();
  };
}
// HK.splitPane: герой по пояс в окне сплита (st.split[i] = { who, act: phone }) — координаты полного кадра, центр окна x = W/2
export function stageSplitPane(ctx, s, p, i, t, d, n) {
  const st = STAGE[s.n]; const h = st && st.split && st.split[i]; if (!h) return false;
  NOW.T = s.start + t;
  const f = i % 2 ? -1 : 1, fs = n > 2 ? .95 : 1.25, A = [W / 2 - f * 40, H * .36 + 712 * fs];
  const shout = h.who === 'bacheBoss' && t > (s.ev && s.ev[0] ? s.ev[0].t : 0);
  const o = { C: charOf(h.who), at: A, fs, view: 'threeQuarter', facing: f, keys: [[0, h.who === 'bacheBoss' ? 'shock' : 'stone']], light: [-1, -.5], look: [f * .3, 0], sp: '', ...(shout ? { mouth: 'O' } : {}) };
  if (h.act === 'phone') Object.assign(o, { handset: f > 0 ? 'L' : 'R', handsetK: 1 });
  person(ctx, V1, t, s.start + t, o);
  return true;
}
// HK.skipProp: надпись события, которую уже рисует вставка шаблона в сцене (календарь, экран, газета), табличкой не дублируется
const CONF = { 'T-number': NUMBERS, 'T-doc': DOCS, 'T-chart': CHARTS, 'T-year': YEARS, 'T-scale': SCALES, 'T-phone': PHONES, 'T-split': SPLITS, 'T-map': MAPS };
const SKIPC = new Map(), nz = q => String(q).toUpperCase().replace(/[^A-Z0-9$%]/g, '');
export function stageSkipProp(s, q) {
  if (BOARD_Q(s).includes(q)) return true;
  const st = STAGE[s.n]; if (!st || !st.insets || !st.insets.length) return false;
  if (!SKIPC.has(s.n)) { let txt = ''; for (const it of st.insets) { try { txt += JSON.stringify(CONF[it.tpl][s.n](s.dur, s, s.dur)); } catch { /* */ } } SKIPC.set(s.n, nz(txt)); }
  const k = nz(q); return !!k && SKIPC.get(s.n).includes(k);
}
