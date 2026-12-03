// POV kit / rigcheck.js — автопроверка РИГА героев (до любой постановки). Каждая ошибка приёмки героев = проверка здесь:
//   1. локоть: «вниз и наружу» от фактического плеча, не выше кисти и плеча разом, не внутри головы, угол в локте ≥ 30° (не «шланг»/«колечко»)
//   2. кисть не ближе 0.5 длины руки к плечу (зажим actor.js)          3. в каждом виде обе руки есть; в профиль — одна спереди, другая за корпусом
//   4. глаза внутри контура головы во всех видах; число глаз: анфас 2, 3/4 2, профиль 1, спина 0
//   5. рот один: лицо рисует face.draw героя, встроенные усы/рот движка выключены
//   6. предмет у лица (рация) не закрывает ни глаз, ни рот
// Вызов: rigCheck([['RAY', ray()], ...]) -> массив строк (пусто = риг принят). Запуск: node kit/qa.mjs heroes/out/sheet.html
import { elbowIK } from 'engine';
import { gait } from 'engine/chars/gaits.js';
import { POV_YAW, POV_EYE, POV_DIMS } from 'engine/chars/presetsPOV.js';

export const RADIO_AT = [168, POV_DIMS.headY + 86];          // кисть с рацией у края лица (герой в 3/4 вправо); зеркалить по facing
const deg = r => r * 180 / Math.PI;
export function clampHand(from, to, armL) { const dx = to[0] - from[0], dy = to[1] - from[1], d = Math.hypot(dx, dy) || 1, mn = armL * .5; return d < mn ? [from[0] + dx / d * mn, from[1] + dy / d * mn] : to; }

export function rigCheck(heroes) {
  const out = [], D = POV_DIMS;
  for (const [name, C] of heroes) {
    const S = C.spec, L = S.rig.armL, R = S.head.rx, hc = [S.head.x, S.head.y];
    // --- руки: набор целей кисти для обеих рук и зеркала «со спины»
    const targets = sd => ({ 'ухо': [sd * R, D.headY + 40], 'рация у лица': [sd * RADIO_AT[0], RADIO_AT[1]], 'руки к голове': [sd * 150, D.headY + 60], 'жест в сторону': [sd * 250, D.by - 150], 'покой': [sd * 110, D.hipY - 34] });
    for (const mirror of [1, -1]) for (const i of [0, 1]) { const sh = [S.rig.sh[i][0] * mirror, S.rig.sh[i][1]], side = Math.sign(sh[0] - S.body.x) || 1;
      for (const [tn, t0] of Object.entries(targets(side))) { const b = clampHand(sh, t0, L), r = elbowIK(sh, b, L, side), e = r.e, tag = `${name}: рука ${i ? 'П' : 'Л'}${mirror < 0 ? ' (со спины)' : ''} → «${tn}»`;
        const v1 = [sh[0] - e[0], sh[1] - e[1]], v2 = [r.b[0] - e[0], r.b[1] - e[1]], ang = deg(Math.acos(Math.max(-1, Math.min(1, (v1[0] * v2[0] + v1[1] * v2[1]) / ((Math.hypot(...v1) * Math.hypot(...v2)) || 1)))));
        if (Math.hypot(sh[0] - r.b[0], sh[1] - r.b[1]) < L * .49) out.push(`${tag}: кисть ближе 0.5 длины руки к плечу`);
        if (ang < 30) out.push(`${tag}: локоть сложен в ${ang.toFixed(0)}° (< 30°) — «колечко»`);
        if ((e[0] - sh[0]) * side < -12 && e[1] < sh[1]) out.push(`${tag}: локоть ушёл внутрь и вверх`);
        if (e[1] < Math.min(sh[1], r.b[1]) - 12) out.push(`${tag}: локоть выше и плеча, и кисти`);
        if (Math.hypot(e[0] - hc[0], e[1] - hc[1]) < S.head.ry * .8) out.push(`${tag}: локоть внутри головы`); } }
    // --- стойка в каждом виде: обе руки, слои, ноги
    for (const [view, facing] of [['front', 1], ['threeQuarter', 1], ['threeQuarter', -1], ['side', 1], ['side', -1], ['back', 1]]) { const P = gait(C, 'stand', 0, { view, facing }), tag = `${name}: стойка ${view}${facing < 0 ? '←' : ''}`;
      if (!P.arms || P.arms.length !== 2 || P.arms.some(a => !a)) out.push(`${tag}: нет обеих рук`);
      else if (view === 'side' && !(P.arms.some(a => a.layer === 'front') && P.arms.some(a => a.layer === 'behind'))) out.push(`${tag}: в профиль руки не разведены «спереди / за корпусом»`);
      if (!P.legs || P.legs.length < 4) out.push(`${tag}: ноги не построены под вид`); }
    // --- лицо: глаза внутри головы, счёт глаз по видам
    const want = { front: 2, threeQuarter: 2, side: 1, back: 0 };
    for (const [view, a] of Object.entries(POV_YAW)) { let n = 0; if (view !== 'back') for (const sd of [-1, 1]) { const th = sd * POV_EYE.th + a, k = Math.cos(th); if (k < .3) continue; n++; const x = Math.sin(th) * R * .96, rx = POV_EYE.rx * Math.max(.2, k);
        if (Math.abs(x) + rx > R * 1.01) out.push(`${name}: вид ${view} — глаз выходит за контур головы на ${(Math.abs(x) + rx - R).toFixed(0)} ед.`); }
      if (n !== want[view]) out.push(`${name}: вид ${view} — глаз ${n}, должно быть ${want[view]}`); }
    // --- рот один
    if (typeof S.face.draw !== 'function') out.push(`${name}: лицо не своё (face.draw) — встроенное лицо движка съезжает на больших глазах`);
    if (S.face.moustache) out.push(`${name}: включены встроенные усы движка — второй рот/усы поверх своих`);
    // --- рация у лица не закрывает глаза и рот (вид 3/4 вправо)
    const a = POV_YAW.threeQuarter, rr = { x0: RADIO_AT[0] - 19, x1: RADIO_AT[0] + 19, y0: RADIO_AT[1] - 128, y1: RADIO_AT[1] };
    const pts = [[Math.sin(a) * R * .96 * .92, D.headY + 96, 'рот']]; for (const sd of [-1, 1]) { const th = sd * POV_EYE.th + a; if (Math.cos(th) >= .3) pts.push([Math.sin(th) * R * .96, D.headY + POV_EYE.y, 'глаз']); }
    for (const [x, y, what] of pts) if (x > rr.x0 && x < rr.x1 && y > rr.y0 && y < rr.y1) out.push(`${name}: рация закрывает ${what}`);
  }
  return out;
}
