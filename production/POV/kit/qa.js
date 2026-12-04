// POV kit / qa.js — автопроверки серии ДО рендера (в браузере, без отрисовки). Серия отдаёт:
//   window.QA = () => runQA({ dur, cuts: [t,…], obstacles: [{ name, min:[x,z], max:[x,z] }], camAt: t => { x, y, z }, actors: [PovActor,…], texts: FIT_LOG })
// Каждая ошибка Рауана = проверка здесь (а не строчка в памяти):
//   1. герой внутри предмета («проходит сквозь стойку»)            5. рывок героя/камеры без склейки
//   2. камера (герой-зритель) внутри предмета                       6. два героя в одной точке
//   3. камера ближе 0.8 м к герою (лицо на весь кадр, пересвет)      7. надпись не влезла в плашку (hud.fitText)
//   9. лежит: только на опоре из lieSpots, головой к изголовью, рост ≤ длины опоры; сидит ниже .35 м — поза «на полу»
//   4. герой идёт быстрее 2.2 м/с (run: true — до 4.5) или «шагает» на месте         8. дыра/наложение в дорожке героя
// Возвращает массив строк; пустой массив = можно рендерить. tools: node kit/qa.mjs <page.html>
const R_ACTOR = .24, R_CAM = .16, NEAR = .8, V_ACTOR = 2.2, V_CAM = 3.2;
const inRect = (x, z, o, r) => x > o.min[0] - r && x < o.max[0] + r && z > o.min[1] - r && z < o.max[1] + r;
const tc = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;

export function runQA({ dur, cuts = [], obstacles = [], camAt, actors = [], texts = [], step = .1, camRun = [], lieSpots = [], speakers = [], looseDown = () => false, upOK = () => false, appearOK = [] }) {   // lieSpots: [{ name, at: [x,z] | t => [x,z], head: рад | t => рад, len }] — на чём можно лежать   // camRun: [[t0, t1]] — где герой-зритель бежит (предел 6 м/с)
  const issues = new Map(), add = (key, t) => { const a = issues.get(key) || []; a.push(t); issues.set(key, a); };
  const isCut = (a, b) => cuts.some(c => c > a - 1e-6 && c <= b + 1e-6);
  let prevCam = null; const prev = new Map();
  for (let t = 0; t <= dur; t += step) {
    const c = camAt(t);
    for (const o of obstacles) if (!o.pass && inRect(c.x, c.z, o, R_CAM)) add(`КАМЕРА внутри «${o.name}»`, t);
    if (prevCam && !isCut(t - step, t) && Math.hypot(c.x - prevCam.x, c.z - prevCam.z) / step > (camRun.some(([a, b]) => t >= a && t <= b) ? 6 : V_CAM)) add('КАМЕРА: рывок без склейки', t);
    prevCam = c;
    const live = [];
    for (const a of actors) { const p = a.pos(t); if (p.hidden) { prev.delete(a); continue; } live.push([a, p]);
      for (const o of obstacles) if (!o.pass && !(p.sitting && o.seat) && inRect(p.x, p.z, o, R_ACTOR)) add(`${a.name} внутри «${o.name}»`, t);
      if (p.lying) {   // 9. лежит только на опоре, головой к изголовью, и помещается (ошибка 2026-12-04: ногами на подушке, поперёк санок)
        const f = v => (typeof v === 'function' ? v(t) : v), sp = lieSpots.find(q => { const at = f(q.at); return Math.hypot(at[0] - p.x, at[1] - p.z) < .12; });
        if (!sp) add(`${a.name} лежит не на опоре (нет lieSpot рядом)`, t);
        else { let da = Math.abs(f(sp.head) - p.head) % (2 * Math.PI); if (da > Math.PI) da = 2 * Math.PI - da;
          if (da > .2) add(`${a.name} лежит на «${sp.name}» головой не туда (на ${Math.round(da * 57.3)}° от изголовья)`, t);
          if (Math.abs(sp.len - p.len) > .02) add(`${a.name}: len отрезка (${p.len}) ≠ длине «${sp.name}» (${sp.len})`, t);
          if (p.figLen > sp.len + .02) add(`${a.name} длиннее опоры «${sp.name}» (${p.figLen.toFixed(2)} > ${sp.len} м)`, t); } }
      if (p.sitting && !p.lying && p.floor && !a.S.stances.floorR) add(`${a.name} сидит на полу, а позы «на полу» у рига нет — ноги уйдут под пол`, t);
      const sameLevel = Math.abs((c.y - 1.55) - (p.y || 0)) <= 1.6;   // герой на другом уровне (лестница, этаж выше/ниже) — близость к камере не считаем
      const near = p.sitting || p.lying ? .45 : (p.seg.close ? NEAR : 1.3);   // стоящий ближе 1.3 м — голова на весь кадр (ревью 2026-12-04); close: true — задуманный крупный план                       // сидящие/лежащие рядом (тесное укрытие) — допустимо ближе
      const d = Math.hypot(c.x - p.x, c.z - p.z);
      // в кадре ли герой: угол между взглядом камеры и направлением на героя < 42° (если серия отдаёт lx, lz)
      let inView = true; if (c.lx !== undefined) { const vx = c.lx - c.x, vz = c.lz - c.z, ax = p.x - c.x, az = p.z - c.z, cs = (vx * ax + vz * az) / ((Math.hypot(vx, vz) * Math.hypot(ax, az)) || 1); inView = cs > .74; }
      if (!sameLevel) { /* другой уровень */ } else if (d < .45 || (d < NEAR && !(p.sitting || p.lying)) ) add(`КАМЕРА вплотную к ${a.name} (< ${p.sitting || p.lying ? .45 : NEAR} м)`, t);
      else if (d < near && inView) add(`${a.name} в кадре ближе ${near} м — голова на весь кадр`, t);
      if (p.moving && p.speed > (p.seg.run ? 4.5 : V_ACTOR)) add(`${a.name} идёт ${p.speed.toFixed(1)} м/с (> ${V_ACTOR})`, t);
      if (p.moving && p.speed < .25) add(`${a.name} «идёт» на месте (${p.speed.toFixed(2)} м/с)`, t);
      const q = prev.get(a); if (q && !isCut(t - step, t) && !(q.seg !== p.seg && p.seg.cut) && Math.hypot(p.x - q.x, p.z - q.z) / step > V_ACTOR * 1.6) add(`${a.name}: рывок без склейки`, t);
      prev.set(a, p); }
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) if (Math.abs((live[i][1].y || 0) - (live[j][1].y || 0)) < 1.2 && Math.hypot(live[i][1].x - live[j][1].x, live[i][1].z - live[j][1].z) < .4) add(`${live[i][0].name} и ${live[j][0].name} в одной точке`, t);
  }
  for (const a of actors) { const S = a.segs; for (let i = 1; i < S.length; i++) if (Math.abs(S[i].t0 - S[i - 1].t1) > .02) add(`${a.name}: дыра/наложение в дорожке между отрезками ${i - 1} и ${i} (${S[i - 1].t1} → ${S[i].t0})`, S[i].t0);
    for (let i = 1; i < S.length; i++) { const e0 = S[i - 1].walk ? S[i - 1].walk[S[i - 1].walk.length - 1] : (S[i - 1].stand || S[i - 1].sit), s1 = S[i].walk ? S[i].walk[0] : (S[i].stand || S[i].sit);
      if (e0 && s1 && !S[i].cut && !S[i - 1].hidden && !S[i].hidden && Math.hypot(e0[0] - s1[0], e0[1] - s1[1]) > .05) add(`${a.name}: отрезок ${i} начинается не там, где кончился ${i - 1} (телепорт без cut)`, S[i].t0); } }
  // 11. камера: поворот взгляда быстрее 120°/с без склейки, взгляд в пол круче 40° дольше 1.5 с, «через голову» (взгляд почти вертикально) — ревью 2026-12-04
  { let pv = null, down = 0; for (let t = 0; t <= dur; t += step) { const c = camAt(t); if (c.lx === undefined) break; const v = [c.lx - c.x, (c.ly ?? c.y) - c.y, c.lz - c.z], n = Math.hypot(...v) || 1, d = v.map(q => q / n);
      if (pv && !isCut(t - step, t)) { const ang = Math.acos(Math.max(-1, Math.min(1, d[0] * pv[0] + d[1] * pv[1] + d[2] * pv[2]))) * 57.3 / step; if (ang > 120) add(`КАМЕРА: резкий поворот взгляда ${ang > 300 ? '(> 300°/с!)' : ang > 200 ? '(200–300°/с)' : '(120–200°/с)'}`, t); }
      if (Math.abs(d[1]) > .94) add('КАМЕРА: взгляд почти вертикально — переворот через голову', t);
      if (d[1] < -.64 && !looseDown(t)) { down += step; if (down > 1.5) add('КАМЕРА: долго смотрит в пол (> 40° вниз)', t); } else down = 0; pv = d; } }
  // 13. взгляд без причины (по «Hardcore Henry», 2026-12-04): вверх > 15° дольше 1 с — только если сверху кто-то/что-то (upOK); вниз > 28° дольше 1.2 с — только при действии руками или в пролёт (downOK/looseDown)
  { let up = 0, dn = 0; for (let t = 0; t <= dur; t += step) { const c = camAt(t); if (c.lx === undefined) break; const pit = Math.atan2((c.ly ?? c.y) - c.y, Math.hypot(c.lx - c.x, c.lz - c.z)) * 57.3;
      const atPerson = actors.some(a => { const p = a.pos(t); if (p.hidden) return false; const hy = (p.y || 0) + (p.sit ? .7 : 1.2), v = [p.x - c.x, hy - c.y, p.z - c.z], g = [c.lx - c.x, (c.ly ?? c.y) - c.y, c.lz - c.z], n = Math.hypot(...v) * Math.hypot(...g); return n > 0 && (v[0] * g[0] + v[1] * g[1] + v[2] * g[2]) / n > .94 && Math.hypot(...v) < 9; });
      if (pit > 15 && !upOK(t) && !atPerson) { up += step; if (up > 1) add('ВЗГЛЯД в потолок без причины (> 15° вверх)', t); } else up = 0;
      if (pit < -28 && !looseDown(t) && !atPerson) { dn += step; if (dn > 1.2) add('ВЗГЛЯД в пол без причины (> 28° вниз)', t); } else dn = 0; } }
  // 12. герой появляется в кадре из ниоткуда (стал видимым без склейки, в поле зрения, ближе 10 м)
  for (const a of actors) { let was = null; for (let t = 0; t <= dur; t += step) { const p = a.pos(t), vis = !p.hidden; if (was === false && vis && !isCut(t - step, t + step)) { const c = camAt(t); if (c.lx !== undefined) { const vx = c.lx - c.x, vz = c.lz - c.z, ax = p.x - c.x, az = p.z - c.z, d = Math.hypot(ax, az), cs = (vx * ax + vz * az) / ((Math.hypot(vx, vz) * d) || 1); if (cs > .6 && d < 10 && Math.abs((p.y || 0) - (c.y - 1.6)) < 2 && !appearOK.some(([n, a0, b0]) => n === a.name && t >= a0 && t <= b0)) add(`${a.name} появляется в кадре из ниоткуда`, t); } } was = vis; } }
  // 10. говорит герой — камера смотрит на него (ревью 2026-12-04: «непонятно куда смотрит»). speakers: [{ t0, t1, actor, who }]
  for (const L of speakers) { let off = 0, n = 0; for (let t = L.t0; t < L.t1; t += step) { const c = camAt(t), p = L.actor.pos(t); if (p.hidden || c.lx === undefined) continue; n++;
      const hy = (p.y || 0) + (p.sitting ? .9 : 1.45), vx = c.lx - c.x, vy = (c.ly ?? c.y) - c.y, vz = c.lz - c.z, ax = p.x - c.x, ay = hy - c.y, az = p.z - c.z;
      const cs = (vx * ax + vy * ay + vz * az) / ((Math.hypot(vx, vy, vz) * Math.hypot(ax, ay, az)) || 1); if (cs < .87) off++; }   // > 30° от лица
    if (n && off / n > .5) add(`ВЗГЛЯД: говорит ${L.who}, а камера смотрит мимо`, L.t0); }
  const out = [];
  for (const [k, ts] of issues) { const rs = []; let a = ts[0], b = ts[0]; for (const t of ts.slice(1)) { if (t - b < step * 1.6) b = t; else { rs.push([a, b]); a = b = t; } } rs.push([a, b]);
    out.push(`${k}: ${rs.slice(0, 40).map(([x, y]) => (y - x < step ? tc(x) : `${tc(x)}–${tc(y)}`)).join(', ')}${rs.length > 6 ? ` … (+${rs.length - 6})` : ''}`); }
  for (const f of texts) if (!f.ok) out.push(`НАДПИСЬ не влезла: «${f.text}» в «${f.where}» (${Math.round(f.w)} > ${Math.round(f.max)} px)`);
  return out;
}
