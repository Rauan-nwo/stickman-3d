// шпион act.js: те же экспорты, вызовы действий пишутся в window.__ACT (план, место вызова, время в плане, параметры времени)
import * as R from 'REAL_ACT';
import { NOW } from 'REAL_WORDS';
import timing from 'REAL_TIMING';
export * from 'REAL_ACT';
const G = window, BY = {}; for (const s of timing.shots) BY[s.n] = s;
const num = o => { const r = {}; if (!o || typeof o !== 'object') return r; for (const [k, v] of Object.entries(o)) {
  if (typeof v === 'number' && isFinite(v)) r[k] = +v.toFixed(4); else if (typeof v === 'boolean') r[k] = v; else if (typeof v === 'string' && v.length < 60) r[k] = v; }
  return r; };
function rec(fn, tArg, info) {
  const n = G.__CURN || 0, s = BY[n], loc = s ? NOW.T - s.start : null, off = loc != null && tArg != null ? +(loc - tArg).toFixed(3) : null;
  const key = [n, fn, G.__SITE || '?', JSON.stringify(info), off].join('|');
  const M = (G.__ACT ||= new Map()); const e = M.get(key);
  if (e) { e.cnt++; e.last = loc; } else M.set(key, { n, fn, site: G.__SITE || '?', info, off, first: loc, last: loc, cnt: 1 });
}
export function press(t, o) { rec('press', t, { t0: o.t0, hold: o.hold ?? .14, come: o.come ?? .45 }); return R.press(t, o); }
export function toss(t, o) { rec('toss', t, { t0: o.t0, dur: o.dur ?? .45, bounce: o.bounce ?? .12, h: o.h ?? 120 }); return R.toss(t, o); }
export function pick(t, o) { rec('pick', t, { t0: o.t0, come: o.come ?? .4 }); return R.pick(t, o); }
export function handshake(t, o) { rec('handshake', t, { t0: o.t0, t1: o.t1, t2: o.t2 ?? o.t1 + .9, pumps: o.pumps ?? 3 }); return R.handshake(t, o); }
export function turn(t, t0, a, b, dur = 5 / 30) { rec('turn', t, { t0, dur, a: a && a.view, b: b && b.view }); return R.turn(t, t0, a, b, dur); }
export function lampK(t, t0, o = {}) { rec('lampK', t, { t0, off: !!o.off, dur: o.dur ?? .35 }); return R.lampK(t, t0, o); }
export function pen(o) { const text = o.text || '', dur = o.dur ?? Math.max(.2, text.length / (o.cps || 14));
  rec('pen', null, { t0: o.t0 ?? 0, dur, text: text.slice(0, 40) }); return R.pen(o); }
export function penPath(o) { rec('penPath', null, { t0: o.t0 ?? 0, dur: o.dur ?? .5, npts: o.pts.length }); return R.penPath(o); }
export function writeHand(t, P, surf, fs, o = {}) { rec('writeHand', t, { t0: P.t0, t1: P.t1, ap: o.approach ?? .35, re: o.retreat ?? .35 }); return R.writeHand(t, P, surf, fs, o); }
export function walk(t, o) {
  const pts = o.path, fsOf = typeof o.fs === 'function' ? o.fs : () => o.fs, view = o.view || 'side', duty = .56;
  const psi = view === 'side' ? 1.42 : view === 'threeQuarter' ? .7 : .25, sp = Math.abs(Math.sin(psi));
  const figLen = (p, q) => { const f = fsOf((p[1] + q[1]) / 2); return Math.hypot((q[0] - p[0]) / sp, (q[1] - p[1]) * 2.5) / f; };
  let Lfig = 0; for (let j = 1; j < pts.length; j++) Lfig += figLen(pts[j - 1], pts[j]);
  const n = Math.max(1, Math.round(2 * Lfig * duty / (o.stride ?? 150)));
  rec('walk', t, { t0: o.t0, t1: o.t1, steps: n, who: o.C && o.C.spec && o.C.spec.name || '', view, x0: Math.round(pts[0][0]), x1: Math.round(pts[pts.length - 1][0]) });
  return R.walk(t, o);
}
