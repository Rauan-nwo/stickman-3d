// comex/crowd.js — разнообразие толпы зала COMEX: те же 6 причёсок crowd80 (chars_L5, HATS 'L5_c0…5'), но пиджак биржи,
// номер бейджа, цвет волос и галстук — свои у каждого (повторы не читаются). Рисунок пиджака — копия tradingJacket из
// film/chars_L5.js (там он не экспортирован; chars_L5 не правим). broker80 (красный), clerk80, trader80 — главные, по одному.
import { make } from '../../film/chars_L2.js';
import '../../film/chars_L5.js';                       // регистрирует причёски L5_c0…L5_c5 в HATS

const RX = 104;
const cloth = fn => (x, B, S, VW) => { x.save(); x.translate(B.cx, B.cy); x.scale(B.rx / RX, 1); fn(x, S, VW); x.restore(); };
const poly = (x, pts, fill, stroke, lw) => { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) x.lineTo(p[0], p[1]); x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.lineWidth = lw; x.strokeStyle = stroke; x.lineJoin = 'round'; x.stroke(); } };
const path = (x, pts, w, col) => { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) p.length === 4 ? x.quadraticCurveTo(p[0], p[1], p[2], p[3]) : x.lineTo(p[0], p[1]); x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = col; x.stroke(); };
const isBack = VW => !!VW && VW.view === 'back';
// торговый пиджак биржи 1980 (как chars_L5): яркий, без лацканов, бейдж-номер на груди, рубашка, ослабленный галстук
const tradingJacket = (col, dk, num, tie, shirt = '#eef2f8') => cloth((x, S, VW) => { const ink = S.colors.ink;
  if (isBack(VW)) { path(x, [[0, -150], [0, 160]], 3, 'rgba(0,0,0,.35)'); x.save(); x.font = '700 64px Arial'; x.textAlign = 'center'; x.fillStyle = 'rgba(255,255,255,.85)'; x.fillText(num, 0, 10); x.restore(); return; }
  poly(x, [[-40, -152], [40, -152], [30, 160], [-30, 160]], shirt, null);
  poly(x, [[-12, -126], [10, -128], [14, -112], [-10, -110]], tie, ink, 2.5); poly(x, [[-10, -110], [14, -112], [20, -30], [6, -18], [-6, -32]], tie, ink, 2.5);
  path(x, [[-30, -150], [-8, -132]], 4, ink); path(x, [[30, -150], [10, -130]], 4, ink);
  poly(x, [[-40, -152], [-104, -130], [-104, 160], [-34, 160], [-28, -40]], col, ink, 4); poly(x, [[40, -152], [104, -130], [104, 160], [34, 160], [28, -40]], col, ink, 4);
  for (const sd of [-1, 1]) poly(x, [[sd * 52, 70], [sd * 92, 70], [sd * 92, 110], [sd * 52, 110]], null, dk, 3);
  x.beginPath(); x.roundRect(-96, -96, 54, 42, 5); x.fillStyle = '#f8f4e8'; x.fill(); x.lineWidth = 3; x.strokeStyle = ink; x.stroke();
  x.save(); x.font = '700 30px Arial'; x.textAlign = 'center'; x.fillStyle = '#141014'; x.fillText(num, -69, -64); x.restore();
  path(x, [[-88, -30], [-98, 30, -88, 90]], 9, 'rgba(255,255,255,.22)'); });
// палитра пиджаков (без чисто-красного — он у broker80): [светлый, средний, тёмный]
const JK = [['#58a8e8', '#2a7ac8', '#0e3a6a'], ['#f0d040', '#d0a818', '#6a5008'], ['#5ac878', '#2a9a4a', '#0e4a20'], ['#f08a3a', '#c8621a', '#6a2e08'],
  ['#b07ad8', '#8a4ab8', '#3e1a5a'], ['#e8e4d8', '#c8c2b0', '#7a7464'], ['#5ad0c8', '#22a098', '#0a4a46'], ['#a84a5a', '#7e2a3a', '#3a0e18'],
  ['#8aa0c8', '#5a74a4', '#243456'], ['#d8b878', '#b08a48', '#5a4218'], ['#9ac850', '#6a9a28', '#2e4a0c'], ['#e898b8', '#c86a92', '#6a2a48']];
const HAIR = ['#2a1a10', '#3a2a1e', '#1c1410', '#6a4a2a', '#8a8a90', '#b08050', '#c8a060', '#5a3a22', '#a8603a', '#d8d4cc'];
const TIES = ['#6a1a20', '#1a3a6a', '#3a3a3a', '#2a4a2a', '#5a3a1a', '#4a1a4a'];
// i — номер в толпе, r — генератор; вариантов 6 причёсок × 12 пиджаков × 10 волос × номер бейджа
export function crowdVariant(i, r) {
  const jk = JK[(i * 7 + Math.floor(r() * 12)) % JK.length], hair = HAIR[Math.floor(r() * HAIR.length)], num = String(12 + Math.floor(r() * 486));
  return make('crowdv' + i, 'L5_c' + (i % 6), { hair, eye: r() < .5 ? 'lid' : 'dot', mouth: 'flat', stache: hair, moustache: r() < .18, body: jk,
    inside: tradingJacket(jk[1], jk[2], num, TIES[Math.floor(r() * TIES.length)]), shoe: '#1a1410' });
}
// листок-тикет в кисти (машут бумагой): кисть держит угол, лист 70 × 46 ед. (~14 × 9 см), качается
export const paperIn = (t, ph = 0) => (c, P, s) => { c.save(); c.translate(P[0], P[1]); c.rotate(-.5 + .45 * Math.sin(t * 9 + ph)); c.scale(s, s);
  c.beginPath(); c.rect(-6, -52, 74, 48); c.fillStyle = '#f4eedc'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = '#141014'; c.stroke();
  c.fillStyle = 'rgba(40,40,60,.45)'; for (let k = 0; k < 4; k++) c.fillRect(4, -44 + k * 10, 40 + (k * 13) % 20, 4); c.restore(); };
