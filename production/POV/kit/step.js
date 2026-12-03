// POV kit: замороженная копия production/L006/film/walk_L6.js (шаг с коленом без скольжения) — не править здесь без приёмки листа героев.
// L006 film/walk_L6.js — цикл шага с коленом и без скольжения (доделка перед постановкой, 2026-11-30).
// Зачем: act.walk() даёт ноги движка с plantLegs — длина ноги подстраивается, колено почти не гнётся (нога-палка), а ход сглажен по времени.
// Здесь нога = бедро + голень постоянной длины (колено — настоящий сустав, IK в плоскости шага), ход — с постоянной скоростью:
// стопа в фазе опоры стоит на месте (сдвиг корпуса за кадр равен обратному ходу стопы под ним).
//   stepPose(C, ph, o)   поза цикла на месте: ph 0..1 — полный цикл (два шага); o: { view, facing, stride 170, lift 60, duty .6, armK 1 }
//                        -> { pose: { legs, bob, lean, tilt }, swing: [L, R], feet: [{ f, up, stance }], adv } (adv — ход корпуса за цикл в координатах фигуры: на экране × fs × |sp|)
//   walkLine(t, o)       идёт по прямой from -> to за t0..t1 (линейно): o: { C, from, to, t0, t1, fs | y => fs, view, facing, stride, lift, ph0 }
//                        -> { at, fs, view, facing, pose, swing, moving, feet: [[x, y, stance]] (точки плейта), ph } — раскладывается в person({...})
//   Число циклов подбирается целым числом ШАГОВ под длину пути (шаг чуть растягивается/сжимается) — приходит на обе ноги.
//   climb(t, o)          подъём по ступеням: o.steps = [{ at, fs }] (plates.json pizza_stairs.steps) — шаг на ступень, корпус идёт по ломаной.
// Обезличенные фигуры — chars_L6.anon(i) + ANON (силуэт): те же функции.
import { rigOf } from 'engine/chars/gaits.js';
import { clamp, lerp, smooth } from 'engine';

const PI = Math.PI, TAU = PI * 2, fract = v => v - Math.floor(v);
const PSI = { front: 0, threeQuarter: .7, side: 1.42, back: PI }, PERSP = .1;

export function stepPose(C, ph, o = {}) {
  const S = C.spec, g = rigOf(S), u = g.u, view = o.view || 'side', facing = o.facing ?? 1;
  const psi = view === 'back' ? PI : PSI[view] * facing, sp = Math.sin(psi), cp = Math.cos(psi), flat = Math.abs(sp) < .3;
  const St = o.stride ?? 170, H = o.lift ?? 60, duty = o.duty ?? .6, amp = o.amp ?? 1;
  const h = (g.groundY - g.hipY) / u, l = h * .512;                       // бедро = голень; стоя нога почти прямая
  // стопа: опора — едет назад под корпусом линейно (на земле стоит); перенос — летит вперёд по дуге, пятка впереди опускается плавно
  const foot = q => { q = fract(q); if (q < duty) return { f: St * (.5 - q / duty) * amp, up: 0, stance: true, q };
    const s = (q - duty) / (1 - duty); return { f: St * (-.5 + smooth(s)) * amp, up: H * Math.sin(PI * s) * amp, stance: false, q }; };
  const F = [foot(ph), foot(ph + .5)];
  // таз опускается ровно настолько, чтобы опорная нога дотянулась до земли (в двойной опоре — ниже, на вертикали — выше)
  const reach = 2 * l * .994, drop = Math.max(0, ...F.map(L => (h - L.up) - Math.sqrt(Math.max(1, reach * reach - L.f * L.f))));
  const legs = [0, 1].map(i => { const L = F[i], sd = i ? 1 : -1, hs = sd * g.hipX / u;
    // колено: пересечение окружностей бедра и голени, сгиб вперёд по ходу
    const hx = 0, hy = h - drop, dx = L.f - hx, dy = L.up - hy, d = Math.min(2 * l * .9995, Math.hypot(dx, dy)), a = d / 2, k = Math.sqrt(Math.max(0, l * l - a * a));
    const kf = hx + dx / 2 + (-dy / d) * k, ku = hy + dy / 2 + (dx / d) * k;
    const near = flat ? 0 : (-hs * sp > 0 ? 3 : -3) * u, X = (f, s) => g.cx + (f * sp + s * cp) * u, Y = (f, s, up) => g.groundY - up * u + (f * cp - s * sp) * u * PERSP + near;
    const hip = [g.cx + hs * cp * u, g.hipY], knee = [X(kf, hs) + (flat ? Math.sign(hs * cp) * k * .45 * u : 0), Y(kf, hs, ku)], ank = [X(L.f, hs), Y(L.f, hs, L.up)];   // анфас/спина: колено уходит наружу
    const out = Math.sign(hip[0] - g.cx) || sd, droop = clamp(L.up / 70), fl = g.footL;
    const toe = [fl * (sp + out * cp * cp * .55 * (flat ? 1 : .4)), fl * (cp > 0 ? .42 * cp : .16 * cp) + fl * .55 * droop];
    return { depth: -hs * sp, ank, limbs: [{ layer: 'back', hip: true, pts: [hip, knee, ank] }, { layer: 'back', pts: [ank, [ank[0] + toe[0], ank[1] + toe[1]]], w: g.limbW * 1.25 }] }; });
  // руки: противоход ногам (правая рука вперёд, когда правая нога сзади)
  // рука почти прямая (длина руки из рига): кисть качается маятником от плеча, не складывается на животе
  const sw = o.armK ?? 1, arm = i => { const sd = i ? 1 : -1, sh = g.sh[i], f = -(F[i].f / (St * .5 || 1)) * 74 * sw * u, R = g.armL * .97;
    return [sh[0] + f * sp + sd * (flat ? 20 : 0) * u, sh[1] + Math.sqrt(Math.max(1, R * R - f * f))]; };   // от плеча, как его рисует person() (плечи в любом виде на ширине корпуса)
  return { pose: { legs: [...legs].sort((p, q) => p.depth - q.depth).flatMap(L => L.limbs), bob: drop * u, lean: .04 * sp * amp, dx: 0, tilt: -.015 * Math.sin(ph * TAU) * cp * amp },
    swing: [arm(0), arm(1)], feet: F.map((L, i) => ({ ...L, x: legs[i].ank[0], y: legs[i].ank[1] })), adv: St / duty * u, sp };
}

export function walkLine(t, o) {
  const view = o.view || 'side', fsOf = typeof o.fs === 'function' ? o.fs : () => o.fs, A = o.from, B = o.to, dx = B[0] - A[0], dy = B[1] - A[1];
  const facing = o.facing ?? (Math.sign(dx) || 1), psi = view === 'back' ? PI : PSI[view] * facing, sp = Math.abs(Math.sin(psi)) || 1, duty = o.duty ?? .6;
  const fm = fsOf((A[1] + B[1]) / 2), len = Math.hypot(dx / (Math.abs(Math.sin(psi)) > .3 ? sp : 1), dy * 2.5) / (fm * rigOf(o.C.spec).u);   // путь в ед. шага (с учётом масштаба фигуры u) вдоль хода
  const want = (o.stride ?? 170) / duty, steps = Math.max(1, Math.round(2 * len / want)), stride = 2 * len / steps * duty;
  const e = clamp((t - o.t0) / Math.max(.01, o.t1 - o.t0)), ph = (o.ph0 ?? 0) + e * steps / 2;
  const at = [lerp(A[0], B[0], e), lerp(A[1], B[1], e)], fs = fsOf(at[1]), back = o.backward ? -1 : 1;
  const P = stepPose(o.C, back > 0 ? ph : -ph, { view, facing, stride, lift: o.lift, duty, armK: o.armK });
  const S = o.C.spec, g = rigOf(S), feet = P.feet.map(L => [at[0] + (L.x - g.cx) * fs, at[1] + (L.y - g.groundY) * fs, L.stance]);
  return { at, fs, view, facing, pose: P.pose, swing: P.swing, moving: e > 0 && e < 1, feet, ph, steps, stride };
}

// подъём по лестнице: по шагу на ступень; опорная стопа стоит на своей ступени, переносимая летит на следующую, таз — посередине между стопами
export function climb(t, o) {
  const S = o.C.spec, g = rigOf(S), u = g.u, st = o.steps, n = st.length - 1, e = clamp((t - o.t0) / Math.max(.01, o.t1 - o.t0)) * n, i = Math.min(n - 1, Math.floor(e)), s = e - i;
  const view = o.view || 'side', facing = o.facing ?? (Math.sign(st[n].at[0] - st[0].at[0]) || 1);
  const P0 = st[i], P1 = st[i + 1], P2 = st[Math.min(n, i + 2)], k = smooth(s), fs = lerp(P0.fs, P1.fs, s), at = [lerp(P0.at[0], P1.at[0], s), lerp(P0.at[1], P1.at[1], smooth(clamp((s - .45) / .55)))];   // корпус поднимается, когда задняя стопа оторвалась (иначе нога не дотянется до ступени)
  // стопы в координатах плейта: задняя стоит на ступени i до середины шага, затем летит на i+2; передняя стоит на i+1
  const lead = P1.at, rear = s < .5 ? P0.at : [lerp(P0.at[0], P2.at[0], smooth((s - .5) * 2)), lerp(P0.at[1], P2.at[1], smooth((s - .5) * 2)) - Math.sin(PI * (s - .5) * 2) * 46 * fs];
  const toFig = Q => [g.cx + (Q[0] - at[0]) / fs, g.groundY + (Q[1] - at[1]) / fs], h = g.groundY - g.hipY, l = h * .512;
  const leg = (Q, dep) => { const b = toFig(Q), a = [g.cx, g.hipY], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(2 * l * .9995, Math.hypot(dx, dy)), m = d / 2, kk = Math.sqrt(Math.max(0, l * l - m * m));
    const kn = [a[0] + dx / d * m + facing * (dy / d) * kk, a[1] + dy / d * m - facing * (dx / d) * kk], e2 = [a[0] + dx / d * d, a[1] + dy / d * d];
    return [{ layer: 'back', hip: true, pts: [a, kn, e2] }, { layer: 'back', pts: [e2, [e2[0] + facing * g.footL, e2[1] + 4]], w: g.limbW * 1.25 }]; };
  const odd = i % 2 === 1, legs = [...leg(odd ? lead : rear), ...leg(odd ? rear : lead)];
  const bob = Math.sin(PI * k) * -6 * u;
  return { at, fs, view, facing, pose: { legs, bob, lean: .06 * facing, dx: 0 }, swing: null, moving: e > 0 && e < n, feet: [[...lead, true], [...rear, s < .5]] };
}
