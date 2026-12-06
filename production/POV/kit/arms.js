// POV kit / arms.js — руки героя от первого лица как у человека (просьба Рауана 2026-12-05: «чтобы реально держался, брал, искал руками»).
//
// У каждой руки — дорожка действий во времени. Кадр считается ТОЛЬКО от времени t (рендер кусками рисует кадры в любом порядке).
//   const A = makeArms({ ropes });                     ropes — [[Vector3 a, Vector3 b], …] отрезки троса в мире
//   A.track('L', [ { t0, kind, …опции }, … ]);         действие длится до t0 следующего
//   F.arms((t, cam) => A.eval(t, cam));                 pov.js сам ставит кисти
//
// Виды действий (kind):
//   off      рука опущена за кадр (через .4 с после прихода — скрыта)
//   low      рука внизу у края кадра, покачивается с шагом
//   at       точка в координатах камеры: p: [x, y, z] (z < 0 — перед глазами), palm: [x, y, z] — куда смотрит ладонь
//   world    точка в мире: p: [x, y, z] или (t) => [x, y, z]; palm — направление в мире; grip — точка хвата, а не запястье (по умолчанию да)
//   rope     держится за трос и перехватывает его на ходу: ладонь стоит на тросе в мире, пока тело идёт; на шаге .75 м — перехват
//   feel     ощупывает поверхность: pts — точки в мире, palm — нормаль ладони в мире; ладонь ползёт от точки к точке с остановками
//   pocket   шарит в кармане (внизу сбоку, видно краем)
//   search   шарит в воздухе перед собой (темнота): ладонь раскрыта, медленные дуги
// Общие опции: pose — имя позы (POSES3) или (t) => поза; tr — длительность перехода из прошлого действия (по умолчанию .45 с);
//   grab — по пути раскрыть кисть и сомкнуть на цели; tremble — дрожь 0…1.
// Переход: запястье идёт дугой (подъём + лёгкий отвод назад в начале), с разгоном и торможением; пальцы сгибаются по очереди.
import * as THREE from 'three';
import { POSES3 } from './hand3d.js';

const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = k => k * k * (3 - 2 * k);
const nz = (t, f, s) => Math.sin(t * f * 6.283 + s) * .6 + Math.sin(t * f * 2.71 * 6.283 + s * 1.7) * .4;
const PZ = (p, t) => { const v = typeof p === 'function' ? p(t) : p; return (typeof v === 'string' ? POSES3[v] : v) || POSES3.relax; };
function mixStag(A, B, k) {   // пальцы по очереди: указательный первым, мизинец последним; большой — чуть впереди
  const kk = i => ease(cl(k * 1.35 - i * .1));
  return { curl: A.curl.map((v, i) => v + (B.curl[i] - v) * kk(i)), spread: A.spread + (B.spread - A.spread) * ease(k), thumb: A.thumb.map((v, j) => v + (B.thumb[j] - v) * ease(cl(k * 1.2))) };
}
const ROPEGRIP = { curl: [.62, .66, .7, .74], spread: 0, thumb: [.5, .55] };

export function makeArms({ ropes = [], step = .75, camAt = null } = {}) {
  const tracks = { L: [], R: [] };
  const SH = sd => new THREE.Vector3(sd === 'L' ? -.2 : .2, -.32, .04);      // плечо в координатах камеры
  const qInv = new THREE.Quaternion();
  const toLocalP = (cam, v) => cam.worldToLocal(v.clone());
  const toLocalD = (cam, d) => d.clone().applyQuaternion(qInv.copy(cam.getWorldQuaternion(new THREE.Quaternion())).invert()).normalize();
  const V = a => (a && a.isVector3 ? a.clone() : new THREE.Vector3(...a));

  function ropeGrip(sd, s, t, cam) {   // ладонь на тросе: якорь в мире по пройденному пути
    const c = cam.getWorldPosition(new THREE.Vector3()), fw = cam.getWorldDirection(new THREE.Vector3()); fw.y = 0; fw.normalize();
    let best = null, bd = 1e9;
    for (const [a, b] of ropes) { const ab = b.clone().sub(a), L = ab.length(); ab.normalize(); const u = cl(c.clone().sub(a).dot(ab), 0, L), q = a.clone().addScaledVector(ab, u), d = Math.hypot(q.x - c.x, q.z - c.z); if (d < bd) { bd = d; best = { a, ab, L, u }; } }
    if (!best) return null;
    const mv = camAt ? (() => { const q = camAt(t - .5); return new THREE.Vector3(c.x - q.x, 0, c.z - q.z); })() : null;
    const sg = mv && mv.length() > .15 ? (Math.sign(best.ab.dot(mv)) || 1) : (s.sign ?? 1), /* вперёд — по ходу движения, не по взгляду */ dir = best.ab.clone().multiplyScalar(sg), s0 = sg > 0 ? best.u : best.L - best.u, org = sg > 0 ? best.a : best.a.clone().addScaledVector(best.ab, best.L);
    // ладонь скользит по тросу чуть впереди (так ходят по спасательному тросу); раз в ~2.5 м — перехват: кисть приподнялась, раскрылась, легла снова
    const lead = s.lead ?? .45, every = s.every ?? 2.5, ph = (s0 / every) % 1, sw = .03 * Math.sin(s0 * 4.2);   // рука чуть отстаёт и догоняет на шаге
    let G = org.clone().addScaledVector(dir, cl(s0 + lead + sw, 0, best.L)), open = 0;
    if (ph < .14) { const e = ph / .14; G.addScaledVector(dir, -.12 * Math.sin(Math.PI * e)); G.y += .045 * Math.sin(Math.PI * e); open = Math.sin(Math.PI * e); }
    return { G, open, down: new THREE.Vector3(0, -1, 0) };
  }

  function stateOf(sd, s, t, cam) {
    const side = sd === 'L' ? -1 : 1, kind = s.kind;
    let w, palm, pose = PZ(s.pose, t), gripPt = null, vis = true, miss = 0, missV = null;
    if (kind === 'off') { w = new THREE.Vector3(side * .26, -.66, -.16); palm = new THREE.Vector3(-side, 0, 0); pose = POSES3.relax; vis = false; }
    else if (kind === 'low') { w = new THREE.Vector3(side * .23, -.36 + .008 * Math.sin(t * 9.5), -.36); palm = new THREE.Vector3(-side * .7, -.3, -.4); pose = PZ(s.pose || 'relax', t); }
    else if (kind === 'at') { w = V(typeof s.p === 'function' ? s.p(t) : s.p); palm = s.palm ? V(s.palm) : new THREE.Vector3(-side * .4, -1, -.2); }
    else if (kind === 'world') { const p = typeof s.p === 'function' ? s.p(t) : s.p; gripPt = toLocalP(cam, V(p)); palm = s.palm ? toLocalD(cam, V(s.palm)) : new THREE.Vector3(-side * .3, -1, -.2); }
    else if (kind === 'rope') { const r = ropeGrip(sd, s, t, cam); if (!r) { w = new THREE.Vector3(side * .23, -.36, -.36); palm = new THREE.Vector3(0, -1, 0); }
      else { gripPt = toLocalP(cam, r.G); palm = toLocalD(cam, r.down); pose = mixStag(s.pose ? PZ(s.pose, t) : ROPEGRIP, POSES3.open, r.open * .85); } }
    else if (kind === 'feel') { const pts = (typeof s.pts === 'function' ? (s._pts ??= s.pts()) : s.pts).map(V), n = pts.length, dur = s.dur || 1.6, u = ((t - s.t0) / dur) % Math.max(1, n - 1) + 0, i = Math.min(n - 2, Math.floor(u)), f = u - Math.floor(u);
      const e = ease(cl((f - .35) / .65));   // постоять на точке, потом ползти дальше
      const P = n > 1 ? pts[i].clone().lerp(pts[i + 1], e) : pts[0]; gripPt = toLocalP(cam, P); palm = toLocalD(cam, V(s.palm || [0, 0, -1]).negate()); pose = PZ(s.pose || 'claw', t); }
    else if (kind === 'pocket') { w = new THREE.Vector3(side * .2 + .025 * nz(t, .9, 1), -.5 + .03 * nz(t, 1.3, 2), -.2 + .02 * nz(t, .7, 3)); palm = new THREE.Vector3(-side, 0, .3); pose = mixStag(POSES3.claw, POSES3.grip, .5 + .5 * Math.sin(t * 5)); }
    else if (kind === 'search') {   // идёт вслепую: руки вытянуты перед собой на уровне груди, ладони наружу, медленно водят — нащупать препятствие раньше лица
      const a = t * .55 + (side > 0 ? 2.1 : 0); w = new THREE.Vector3(side * (.17 + .06 * Math.sin(a)), -.16 + .035 * Math.sin(a * 1.4 + 1), -.5 + .03 * Math.cos(a * .8));
      palm = new THREE.Vector3(-side * .15, -.15, -1); pose = PZ(s.pose || 'open', t); }
    let fixFwd = null;
    if (kind === 'tool') {   // инструмент в руке (карандаш, мел): кончик — в мире, кисть повёрнута как задано, запястье считается от кончика (инструмент не проходит сквозь руку)
      const tw = typeof s.tip === 'function' ? s.tip(t) : s.tip;
      if (tw) { const fw = toLocalD(cam, V(s.fwdW)), pl0 = toLocalD(cam, V(s.palmW)), y = fw.clone().normalize(), z = pl0.clone().sub(y.clone().multiplyScalar(pl0.dot(y))).normalize(), x = y.clone().cross(z);
        const R = new THREE.Matrix4().makeBasis(x, y, z), tl = V(typeof s.tipLocal === 'function' ? s.tipLocal() : s.tipLocal).applyMatrix4(R); w = toLocalP(cam, V(tw)).sub(tl); palm = z; fixFwd = y;
        const dd = w.distanceTo(SH(sd)); if (dd > .62) { miss = dd - .62; missV = w.clone().sub(SH(sd)).normalize().multiplyScalar(miss); } }
      else { w = new THREE.Vector3(side * .23, -.36, -.36); palm = new THREE.Vector3(0, -1, 0); } }
    if (gripPt) {   // точка хвата → запястье: пальцы продолжают предплечье, ладонь легла на цель
      const sh = SH(sd); let d = gripPt.clone().sub(sh); const L = d.length(); if (L > .68) { miss = L - .68; missV = d.clone().normalize().multiplyScalar(L - .68); gripPt = sh.clone().addScaledVector(d.normalize(), .68); }   // дальше руки не дотянуться — miss: на сколько не достал
      const fwd = gripPt.clone().sub(sh).normalize(); w = gripPt.clone().addScaledVector(fwd, -.085).addScaledVector(palm.clone().normalize(), -.03);
    }
    return { w, palm, pose, vis, miss, missV, fixFwd };
  }

  function evalSide(sd, t, cam) {
    const tr = tracks[sd]; if (!tr.length) return null;
    let i = -1; for (let j = 0; j < tr.length; j++) if (tr[j].t0 <= t) i = j;
    if (i < 0) return null;
    const s = tr[i], cur = stateOf(sd, s, t, cam), T = s.tr ?? .45, k = cl((t - s.t0) / T);
    let w = cur.w, palm = cur.palm, pose = cur.pose, vis = cur.vis || k < 1;
    if (!cur.vis && t - s.t0 > T + .4) return null;
    if (k < 1 && i > 0) {
      const prev = stateOf(sd, tr[i - 1], t, cam), e = ease(k), side = sd === 'L' ? -1 : 1;
      w = prev.w.clone().lerp(cur.w, e); w.y += .045 * Math.sin(Math.PI * e); w.z += .03 * Math.sin(Math.PI * e);              // дуга
      if (k < .25) w.addScaledVector(cur.w.clone().sub(prev.w), -.06 * Math.sin(Math.PI * k / .25));                          // замах назад перед движением
      palm = prev.palm.clone().normalize().lerp(cur.palm.clone().normalize(), e);
      pose = s.grab ? (k < .65 ? mixStag(prev.pose, POSES3.open, k / .65) : mixStag(POSES3.open, cur.pose, (k - .65) / .35)) : mixStag(prev.pose, cur.pose, k);
      if (!prev.vis && !cur.vis) return null;
      void side;
    }
    // жизнь: дыхание, мелкий уход, дрожь
    const side = sd === 'L' ? -1 : 1, tb = s.tremble || 0;
    w = w.clone(); w.y += .003 * Math.sin(t * 1.6 + side) + .002 * nz(t, .3, side * 3); w.x += .002 * nz(t, .23, side * 5);
    if (tb) { w.x += .0028 * tb * Math.sin(t * 71 + side); w.y += .0028 * tb * Math.sin(t * 83 + side); }
    let fwd = w.clone().sub(SH(sd)).normalize();   // предплечье идёт от плеча к запястью; пальцы — дальше по нему, чуть вниз к ладони
    fwd.addScaledVector(palm.clone().normalize(), .25).normalize();
    if (cur.fixFwd) fwd = fwd.clone().lerp(cur.fixFwd, ease(k)).normalize();   /* инструмент: кисть повёрнута как задано */
    return { w, fwd, palm, pose, vis, miss: k >= 1 ? cur.miss : 0, kind: s.kind };
  }

  function leanOf(t, cam) {   // вектор в мире: на сколько шагнуть/наклониться, чтобы рука достала (плавно по переходам, не больше .45 м)
    const out = new THREE.Vector3(), q = cam.getWorldQuaternion(new THREE.Quaternion());
    for (const sd of ['L', 'R']) { const tr = tracks[sd]; let i = -1; for (let j = 0; j < tr.length; j++) if (tr[j].t0 <= t) i = j; if (i < 0) continue;
      const s = tr[i]; if (!/world|feel|rope|tool/.test(s.kind)) { if (i > 0 && /world|feel|rope|tool/.test(tr[i - 1].kind)) { const k = 1 - ease(cl((t - s.t0) / (s.tr ?? .45))); if (k > 0) { const pv = stateOf(sd, tr[i - 1], t, cam).missV; if (pv) out.addScaledVector(pv.clone().applyQuaternion(q), k); } } continue; }
      const st = stateOf(sd, s, t, cam); if (!st.missV) continue; const k = ease(cl((t - s.t0) / (s.tr ?? .45)));
      out.addScaledVector(st.missV.clone().applyQuaternion(q), k); }
    out.y = Math.max(-.45, Math.min(.1, out.y)); const h = Math.hypot(out.x, out.z); if (h > .45) { out.x *= .45 / h; out.z *= .45 / h; }
    return out; }
  return {
    lean: leanOf,
    track(sd, segs) { tracks[sd] = segs.filter(Boolean).slice().sort((a, b) => a.t0 - b.t0); },
    eval(t, cam) { cam.updateMatrixWorld(true); return { L: evalSide('L', t, cam), R: evalSide('R', t, cam) }; },
    // проверка касания: где рука должна держать/трогать (world, feel, rope), но не дотягивается > 6 см дольше .2 с — ошибка
    contacts(dur, camFor, step = .1) { const bad = []; for (const sd of ['L', 'R']) { let run = null;
      for (let t = 0; t < dur; t += step) { const cam = camFor(t); cam.position.add(leanOf(t, cam)); cam.updateMatrixWorld(true); const a = evalSide(sd, t, cam); const m = a && /world|feel|rope|tool/.test(a.kind || '') ? a.miss : 0;
        if (m > .06 && !run) run = { sd, a: t, kind: a.kind, max: m }; if (run) run.max = Math.max(run.max, m);
        if ((m <= .06 || t + step >= dur) && run) { if (t - run.a >= .2) bad.push({ ...run, b: t }); run = null; } } } return bad; },
  };
}
