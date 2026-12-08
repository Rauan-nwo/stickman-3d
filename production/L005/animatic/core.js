// animatic/core.js: ядро аниматика L005 «Братья Ханты и серебро» (1920x1080, 30 к/с) — проверка ритма до дорогой анимации.
// Копия production/L004/animatic/core.js (патч: scratchpad patch_core.py): план = камера из шотлиста + события по словам (s.ev) + шаблоны (engine/src/templates).
// L005: планы на плейтах рисует постановка аниматика (HK.plate из stage.js: настоящий плейт staging/ + настоящие герои chars_L5 в точках разметки);
// новое — T-object (предмет на столе под лампой, items.js), глобус T-map (Ливия, Швейцария, Англия), телефон с графиком, 2D-заглушка 3D-spoon,
// 3D-derricks — проверочные кадры сцены scenes/derricks с проездом. Окна сплитов — герои (HK.splitPane) и в аниматике.
// Параметры (--set): debug=0 — без отладочной полосы; f0, f1 — диапазон кадров (рендер кусками); sheet=1 — подписи для листов.
import { templates as T, E as EE } from 'engine';
import { camPush as tplPush } from 'engine/templates/noir.js';
import { LAND as MAP_LAND } from 'engine/templates/mapData.js';
import timing from './timing.json';
import { NUMBERS, MAPS, BOARDS, DOCS, LOWER, YEAR, YEAR_AT, LOWER_FIN, YEAR_AT_FIN, SPLITS, TRANS, XPOSTS, PHONES, SCALES, CHARTS, YEARS, WHEELS, ARCHES, FIN, ev as evT, wt as wtT } from './conf.js';
import p_der0 from './tmp/der_0015.jpg';
import p_der1 from './tmp/der_0150.jpg';
import p_der2 from './tmp/der_0285.jpg';
import { drawItem, tableBg, itemOf } from './items.js';
const W = 1920, H = 1080, FPS = 30;
const URLS = { der0: p_der0, der1: p_der1, der2: p_der2 };

// точки на плейтах (доли кадра) — из film/staging/plates/plates.json: a, b — первые две точки стойки (поднято на полфигуры), prop — центр первого quad
const SPOTS = {   // L005: точки героев — в разметке плейтов (staging/plates.json, stage.js); здесь — только запасная
  none: { a: [.38, .62], b: [.64, .62], prop: [.5, .6] },
};
// вставки: фокус по слову в колонке «план» (иначе — prop плейта)
const TPL_OWN = {};
const INS_AT = [[/табло/, [.5, .2]], [/календар/, [.5, .4]], [/ТВ|экран|монитор|ноутбук/, [.6, .3]]];
// локация -> плейт L004 (новые GPT + взятые L001–L003, см. film/staging/README.md)
const LOCP = {};   // L005: плейты рисует постановка (stage.js); запасной кадр без постановки — тёмная стена
const REUSED = new Set(Object.keys(LOCP));   // L004: у всех локаций готовые плейты (film/staging/plates) — подписи STAND-IN нет
const TINT = { };
// таблички героев по колонке «план» (для плана без реплики); реплики — по «ИМЯ:» в тексте
const NAMES = [[/пуст/, null], [/Трамп и Тан/, 'TRUMP · TAN'], [/дядя Сэм и зритель/, 'UNCLE SAM · VIEWER'], [/Отеллини/, 'OTELLINI'], [/Джобс/, 'JOBS'],
  [/Свон/, 'SWAN'], [/Гелсингер/, 'GELSINGER'], [/Дженсен/, 'JENSEN'], [/Тан(?:а|у)?(?![а-яё])/, 'TAN'], [/директор Intel/, 'INTEL EXEC'], [/инженер TSMC/, 'TSMC ENGINEER'],
  [/инженер Apple/, 'APPLE ENGINEER'], [/инженер Intel|инженеры|инженер/, 'INTEL ENGINEER'], [/клиентка/, 'CUSTOMER'], [/продавец Intel/, 'INTEL'], [/продавец/, 'SELLER'],
  [/инвестор/, 'INVESTOR'], [/дядя Сэм/, 'UNCLE SAM'], [/фотограф/, 'PHOTOGRAPHER'], [/Трамп/, 'TRUMP'], [/Кук/, 'COOK'], [/член совета|совет/, 'BOARD'],
  [/помощник/, 'AIDE'], [/зритель/, 'VIEWER'], [/трейдер/, 'TRADER · TRADER 2'], [/конгрессмен|Конгресс/, 'CONGRESS'], [/сотрудник/, 'STAFF']];
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
const ease = k => .5 - .5 * Math.cos(Math.PI * clamp(k));
const img = url => { const i = new Image(); i.src = url; i.style.display = 'none'; document.body.appendChild(i); return i; };
const ok = i => i && i.complete && i.naturalWidth > 0;

const sizeOf = f => /^сверхкрупно/.test(f) ? 'xcu' : /^крупно/.test(f) ? 'cu' : /^средний/.test(f) ? 'ms' : /^вставка/.test(f) ? 'ins'
  : /^обратная/.test(f) ? 'rev' : /^сверху/.test(f) ? 'top' : /^POV/.test(f) ? 'pov' : 'ws';
const ZOOM = { ws: 1.12, rev: 1.12, ms: 1.6, cu: 1.95, xcu: 2.6, ins: 2.3, pov: 2.2, top: 1.04 };
const FIG_H = { ws: 170, rev: 190, ms: 300, cu: 420, xcu: 520, ins: 0, pov: 200, top: 0 };
const speakerOf = s => (s.text.match(/^([A-Z][A-Z0-9 ]{1,20}):/) || [])[1] || null;
const nameOf = s => { const rest = s.framing.replace(/^(\S+)\s*/, ''); for (const [re, n] of NAMES) if (re.test(rest)) return n; return null; };

// ---------- камера (грамматика L001): «статично» — настоящая остановка; «наезд → стоп → рывок на «слово»» — наезд с торможением,
// ползучий дрейф и рывок-зум 13 % за 5 кадров на ударном слове (s.snap); «вип-пан» — смаз на втором говорящем (s.whip);
// панорама/проезд/пролёт/отъезд — плавный проход с остановкой на последних 15 % ----------
const outExpo = k => (k >= 1 ? 1 : k <= 0 ? 0 : 1 - Math.pow(2, -10 * k)), outCubic = k => 1 - Math.pow(1 - clamp(k), 3);
const inOutExpo = k => (k <= 0 ? 0 : k >= 1 ? 1 : k < .5 ? Math.pow(2, 20 * k - 10) / 2 : (2 - Math.pow(2, -20 * k + 10)) / 2);
const outBack = k => { const c1 = 1.9, c3 = c1 + 1; k = clamp(k); return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
const SNAP_Z = .13, SNAP_T = 5 / 30, WHIP_DUR = .18;
const BEAT_T = 8 / 30, inOutCubic = k => (k <= 0 ? 0 : k >= 1 ? 1 : k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
// удар камеры на слове (s.beats из make_timing.mjs, колонка «камера»: «удары по словам» / «удары ×N») — перекадровка без изменения яркости;
// ведущий (гл. 1, 8) — крупнее (замер энергии 2026-11-20: у конкурента камера в кабинете ~3× активнее)
function beatXf(s, t) {
  if (!s.beats || /^T-(card|title)$/.test(s.loc) || s.loc.startsWith('3D-') || (FIN.on && /^T-(chart|xpost)$/.test(s.loc))) return null;   // FIX_1: график без ударов (подписи не уезжают за кадр)
  const amp = /^T-/.test(s.loc) ? .5 : 1, dir = s.n % 2 ? 1 : -1, hard = /удары по словам/.test(s.camera), big = false;
  const st = i => (i < 0 ? [1, 0] : i % 2 ? (big ? [1.09, -.05 * dir] : hard ? [1.06, -.025 * dir] : [1.05, -.02 * dir]) : (big ? [1.2, .08 * dir] : hard ? [1.14, .05 * dir] : [1.10, .035 * dir]));
  let z = 1, ox = 0;
  s.beats.forEach((b, i) => { const k = inOutCubic((t - b.t) / BEAT_T); if (k <= 0) return; const [z0, o0] = st(i - 1), [z1, o1] = st(i); z = lerp(z0, z1, k); ox = lerp(o0, o1, k); });
  return z === 1 && ox === 0 ? null : { z: 1 + (z - 1) * amp, ox: ox * amp };
}
function camOf(s, d) {
  const c = s.camera.toLowerCase();
  const kind = /вип-пан/.test(c) ? 'whip' : /статично/.test(c) ? 'static' : /дрейф/.test(c) ? 'drift' : /панорам|проезд|пролёт|подъём|опускани|прокрутк|поворот|наклон|проход/.test(c) ? 'pan' : /рывок/.test(c) ? 'snap' : 'push';
  const settle = Math.min(1, Math.max(.4, d * .4)), pull = /отъезд/.test(c), kick = /толчок|встряска/.test(c);
  let dx = 0, dy = 0;
  if (kind === 'pan') {
    dx = /влево/.test(c) ? -.08 : /подъём|опускани|прокрутк|наклон/.test(c) ? 0 : .08;
    if (/подъём|прокрутка вверх/.test(c)) dy = -.06; if (/опускани|наклон вниз|прокрутка вниз/.test(c)) dy = .06;
  }
  const ts = s.snap ?? d * .4;
  // хук (гл. 0), ведущий (гл. 1, 8) — пики энергии: камера ползёт быстрее
  const calm = s.ch === 6 || s.ch === 10 || (timing.finalQ != null && s.start >= timing.finalQ - .05), hot = !calm, peak = [0, 5, 9, 13, 14].includes(s.ch) && !calm;   // L005: передышка, пауза и финальный вопрос — спокойно; пики — хук, лихорадка, четверг, сегодня, финал
  const host = false;   // L003: ведущего нет
  const creep = kind === 'static' ? 0 : host ? .2 : peak ? .3 : hot ? .1 : .06, drift = kind === 'static' ? 0 : host ? .15 : peak ? .2 : hot ? .07 : .04, dir = s.n % 2 ? 1 : -1;   // FIX_1: пики — быстрая камера (энергия движением, а не лишними рывками)
  return t => {
    let z = 1, ox = 0, oy = 0;
    if (kind === 'drift') { const k = clamp(t / d), sp = calm ? .5 : 1; z = 1 + .16 * sp * k; ox = dir * .11 * sp * (k - .5); oy = -.02 * sp * k; }   // FIX_1: дрейф долин — плавный, но заметный
    else if (kind === 'pan') { const k = ease(t / (d * .85)); z = (pull ? lerp(1.18, 1, k) : 1 + .06 * k); ox = dx * (k - .5) * (host ? 3.4 : hot ? 2.6 : 2); oy = dy * (k - .5) * (host ? 3.4 : hot ? 2.6 : 2); }
    else if (kind !== 'static' && kind !== 'drift') { const k = outCubic(t / settle), u = Math.max(0, t - settle); z = (pull ? lerp(1.12, 1, k) : lerp(1, 1.1, k)) * (1 + creep * u); ox = dir * drift * u; oy = -.25 * drift * u; }
    const sz = s.snap != null && kind !== 'static' ? 1 + SNAP_Z * outExpo((t - s.snap) / SNAP_T) : 1;
    // второй и следующие рывки (s.snaps): перекадровка сдвигом 7 % ширины за 5 кадров и дожим 4 %, без изменения яркости
    let rz = 1; if (s.snaps && kind !== 'static') s.snaps.forEach((p, i) => { const k = outExpo((t - p.t) / SNAP_T); ox += (i % 2 ? 1 : -1) * dir * .07 * k; rz *= 1 + .04 * k; });
    const sh = kick && t > ts && t < ts + .35 ? (FIN.on ? 8 * Math.sin(Math.PI * (t - ts) / .35) : 14 * Math.sin((t - ts) * 60) * (1 - (t - ts) / .35)) : 0;   // финал: один плавный толчок (синус 60 рад/с на 30 к/с давал дрожь кадр-через-кадр)
    return { z: z * sz * rz, snapZ: sz * rz, dx: ox, dy: oy, rot: 0, sh, kind, peak };
  };
}

export const OPTIONS = { debug: '1', f0: '0', f1: '', sheet: '0' };
export { FPS, W, H, timing, sizeOf, camOf, ZOOM, SPOTS, LOCP, speakerOf, nameOf, clamp, lerp, ease, outExpo, outCubic, inOutExpo, outBack, WHIP_DUR };
// время слова части события, где встречается текст q (для подписей на слове)
const partTime = (s, q, fb) => { const parts = s.event.split(/;\s*/); const p = parts.findIndex(x => x.includes(q)); return p < 0 ? fb : evT(s, p, fb); };

// ---------- финал (ревью 1 #142 «шаблон карта Земля с орбиты»): Земля целиком + спутник, луч к Тайваню ----------
// Карта движка (noirMap, меркатор) — только Азия/Тихий океан/Америка: при span 330 получалась «Азия крупно». Здесь — глобус в ортографической
// проекции (суша mapData движка + грубые контуры, которых там нет: Австралия целиком, Аравия/Иран, восток Африки, Европейская Россия, Новая Зеландия),
// космос со звёздами, ореол атмосферы, терминатор. На слове события (s.ev[0]) спутник проходит над Тайванем, луч и булавка TAIWAN.
const GLOBE_EXTRA = {
  australia: [[113.5, -22], [114, -26], [115, -34], [118, -35], [123, -34], [129, -32], [134, -32.5], [138, -35], [140, -38], [144, -38.5], [147, -38], [150, -37], [153, -32], [153.5, -28], [153, -25], [150, -22], [146, -19], [145.5, -15], [143, -14], [142.5, -10.7], [141.5, -12.5], [140, -17.5], [136.5, -15], [136, -13.4], [136.6, -12], [134, -12], [132, -11.3], [130, -12.5], [129, -15], [126, -14], [122, -17], [121, -19], [117, -20.5], [113.5, -22]],
  westAsia: [[34, 31], [36, 37], [40, 41], [45, 42], [50, 46], [60, 45], [70, 35], [70, 22], [66, 25], [61, 25], [57, 25.5], [56, 26.8], [52, 24], [50.5, 26], [48, 29.5], [49, 27], [51, 24.5], [55.5, 25.5], [59.8, 22.5], [57, 19], [52, 16], [45, 12.8], [43, 12.7], [39, 21], [35, 28], [34, 31]],
  russiaW: [[60, 45], [50, 46], [45, 42], [40, 41], [30, 45], [28, 47], [30, 60], [40, 67], [45, 68], [55, 69], [60, 70], [60, 75], [60, 45]],
  africaE: [[43, 12], [51, 11.8], [50, 8], [45, 1.5], [40, -3], [39.5, -8], [40.5, -15], [35, -23], [32.5, -28.7], [27, -34], [20, -35], [15, -25], [10, -5], [9, 4], [-5, 5], [-17, 15], [-17, 21], [-10, 30], [-5, 36], [10, 37], [25, 32], [33, 31], [34, 28], [37, 22], [39, 16], [43, 12]],
  europe: [[-9.5, 43], [-9, 39], [-6, 36.5], [-2, 36.7], [3, 42.5], [6, 43.3], [9, 44.4], [12.3, 44.2], [16, 41], [18.5, 40.2], [15.8, 38], [12.5, 41.9], [10, 44], [13.6, 45.6], [16, 43.5], [19.5, 41.8], [21, 38.5], [23.5, 38], [26, 40.5], [29, 41], [28, 45], [30, 46], [30, 60], [25, 65], [28, 71], [20, 70], [12, 66], [5, 62], [5, 58.5], [8, 57.5], [10.5, 59.3], [12.5, 56], [10.5, 54], [8.6, 54], [8.5, 53.5], [5, 53.4], [3.5, 51.4], [1.6, 50.9], [-1.5, 49.7], [-4.7, 48.4], [-1.3, 46], [-1.8, 43.4], [-9.5, 43]],
  britain: [[-5.7, 50], [1.4, 51.1], [1.7, 52.7], [0, 53.5], [-1.6, 55.6], [-2, 57.6], [-3.3, 58.6], [-5, 58.6], [-6.2, 56.7], [-4.8, 55], [-3, 53.4], [-4.6, 52.9], [-5.2, 51.7], [-3.3, 51.4], [-5.7, 50]],
  ireland: [[-6, 52], [-6.2, 54], [-7.6, 55.2], [-10, 54.2], [-10.2, 51.6], [-8, 51.7], [-6, 52]],
  newZealand: [[172.7, -34.5], [174.8, -37], [178.5, -37.7], [176.9, -39.6], [174.6, -41.3], [172, -41.5], [170.5, -45.9], [166.5, -46], [168.3, -44], [171.3, -42], [172.7, -40.5], [173.9, -39], [172.7, -34.5]],
};
const GLOBE_LAND = [...Object.entries(MAP_LAND).filter(([k, v]) => v.length && k !== 'australia').map(([, v]) => v), ...Object.values(GLOBE_EXTRA)];   // L005: + Европа, Британия, Аравия (GLOBE_EXTRA)
const h01 = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// L005: глобус (T-map с conf globe: true) — центр mc.center [lon, lat], медленный поворот; булавки mc.pins [{ label, at, t0 }];
//   маршруты mc.routes [{ from, to, t0, t1, plane }] — янтарная дуга дорисовывается к t1 (самолётик в голове); mc.dots — на этом времени по суше вспыхивают серебряные точки
function globeShot(ctx, s, t, d, mc = {}) {
  const RAD = Math.PI / 180, cx = W / 2, cy = H * .53, R = mc.R || 400, c0 = mc.center || [0, 30];
  const lon0 = (c0[0] - 6 * (400 / R) * t / Math.max(.5, d)) * RAD, lat0 = c0[1] * RAD, s0 = Math.sin(lat0), cc0 = Math.cos(lat0);
  const pr = ([lo, la]) => { const l = lo * RAD - lon0, f = la * RAD, cf = Math.cos(f), x = R * cf * Math.sin(l), y = R * (cc0 * Math.sin(f) - s0 * cf * Math.cos(l)), z = s0 * Math.sin(f) + cc0 * cf * Math.cos(l);
    if (z >= 0) return [cx + x, cy - y, z]; const k = R / (Math.hypot(x, y) || 1); return [cx + x * k, cy - y * k, z]; };
  const dens = pts => { const out = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; let db = b[0] - a[0]; if (db > 180) db -= 360; if (db < -180) db += 360;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(db), Math.abs(b[1] - a[1])) / 2)); for (let k = 0; k < n; k++) out.push([a[0] + db * k / n, a[1] + (b[1] - a[1]) * k / n]); } return out; };
  ctx.save();
  const sky = ctx.createRadialGradient(cx, cy, R * .8, cx, cy, W * .75); sky.addColorStop(0, '#0c1428'); sky.addColorStop(1, '#03050c'); ctx.fillStyle = sky; ctx.fillRect(-200, -200, W + 400, H + 400);
  for (let i = 0; i < 170; i++) { const x = h01(i) * (W + 200) - 100, y = h01(i + 500) * (H + 200) - 100; if (Math.hypot(x - cx, y - cy) < R + 30) continue;
    const a = .25 + .6 * h01(i + 900), r = 1.5 + 2 * h01(i + 77); ctx.fillStyle = `rgba(235,235,255,${a.toFixed(3)})`; ctx.fillRect(x, y, r, r); }
  const at = ctx.createRadialGradient(cx, cy, R * .96, cx, cy, R * 1.16); at.addColorStop(0, 'rgba(120,175,255,.42)'); at.addColorStop(1, 'rgba(120,175,255,0)'); ctx.fillStyle = at; ctx.beginPath(); ctx.arc(cx, cy, R * 1.16, 0, 6.283); ctx.fill();
  const oc = ctx.createRadialGradient(cx - R * .35, cy - R * .4, R * .1, cx, cy, R); oc.addColorStop(0, '#2b4a82'); oc.addColorStop(.6, '#16295a'); oc.addColorStop(1, '#0a1630');
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.283); ctx.fillStyle = oc; ctx.fill(); ctx.save(); ctx.clip();
  ctx.strokeStyle = 'rgba(140,190,255,.14)'; ctx.lineWidth = 1.6; ctx.setLineDash([3, 8]);
  const grid = (f, a0, a1) => { ctx.beginPath(); let pen = false; for (let a = a0; a <= a1; a += 4) { const q = pr(f(a)); if (q[2] < 0) { pen = false; continue; } if (pen) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); pen = true; } ctx.stroke(); };
  for (let lo = -180; lo < 180; lo += 20) grid(la => [lo, la], -88, 88);
  for (let la = -60; la <= 80; la += 20) grid(lo => [lo, la], -180, 180);
  ctx.setLineDash([]);
  for (const poly of GLOBE_LAND) { const P = dens(poly).map(pr); if (P.every(q => q[2] < 0)) continue;
    ctx.beginPath(); P.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath();
    ctx.fillStyle = '#5b4a32'; ctx.fill(); ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = '#1c1418'; ctx.stroke(); }
  if (mc.dots != null) {   // серебро по всему миру: точки на суше вспыхивают волной от mc.dots
    for (let i = 0; i < 90; i++) { const poly = GLOBE_LAND[i % GLOBE_LAND.length], p0 = poly[Math.floor(h01(i + 3) * poly.length)], p1 = poly[Math.floor(h01(i + 9) * poly.length)];
      const q = pr([(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2]); if (q[2] < .05) continue; const u = t - mc.dots - h01(i) * .35; if (u < 0) continue;
      const k = clamp(u / .2), r = 12 + 6 * Math.sin(t * 6 + i); ctx.fillStyle = `rgba(230,236,245,${(.95 * k).toFixed(3)})`; ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, 6.283); ctx.fill();
      ctx.strokeStyle = 'rgba(28,20,24,.9)'; ctx.lineWidth = 2; ctx.stroke(); } }
  const nt = ctx.createLinearGradient(cx - R * .6, cy - R * .6, cx + R, cy + R); nt.addColorStop(0, 'rgba(255,220,160,.10)'); nt.addColorStop(.45, 'rgba(0,0,0,0)'); nt.addColorStop(1, 'rgba(2,4,14,.55)');
  ctx.fillStyle = nt; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R); ctx.restore();
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.283); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(28,20,24,.9)'; ctx.stroke();
  // маршруты
  for (const r of mc.routes || []) { const k = clamp((t - r.t0) / Math.max(.1, r.t1 - r.t0)); if (k <= 0) continue; const N = 40, pts = [];
    for (let i = 0; i <= N * k; i++) { const u = i / N; let dl = r.to[0] - r.from[0]; if (dl > 180) dl -= 360; if (dl < -180) dl += 360;
      const q = pr([r.from[0] + dl * u, r.from[1] + (r.to[1] - r.from[1]) * u]), lift = Math.sin(Math.PI * u) * 60; pts.push([q[0] + (q[0] - cx) / R * lift, q[1] + (q[1] - cy) / R * lift]); }
    ctx.save(); ctx.strokeStyle = '#f2a94e'; ctx.lineWidth = 7; ctx.setLineDash([18, 12]); ctx.lineDashOffset = -t * 60; ctx.beginPath(); pts.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.stroke(); ctx.restore();
    const hd = pts[pts.length - 1], pv = pts[Math.max(0, pts.length - 3)]; ctx.save(); ctx.translate(hd[0], hd[1]); ctx.rotate(Math.atan2(hd[1] - pv[1], hd[0] - pv[0]));
    ctx.fillStyle = '#f1e6cc'; ctx.strokeStyle = '#1c1418'; ctx.lineWidth = 3; ctx.beginPath();
    if (r.plane) { ctx.moveTo(26, 0); ctx.lineTo(-20, -8); ctx.lineTo(-24, -26); ctx.lineTo(-10, -8); ctx.lineTo(-24, 0); ctx.lineTo(-10, 8); ctx.lineTo(-24, 26); ctx.lineTo(-20, 8); ctx.closePath(); }
    else { ctx.arc(0, 0, 10, 0, 6.283); } ctx.fill(); ctx.stroke(); ctx.restore(); }
  // булавки
  (mc.pins || []).forEach((p, i) => { const q = pr(p.at); if (q[2] < 0) return; const kP = clamp((t - (p.t0 ?? 0)) / .25); if (kP <= 0) return;
    ctx.fillStyle = '#e0473a'; ctx.strokeStyle = '#1c1418'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(q[0], q[1], 9 + 4 * kP, 0, 6.283); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.globalAlpha = kP; ctx.font = "bold 40px 'Courier New', monospace"; ctx.letterSpacing = '3px'; ctx.textBaseline = 'middle'; const lw = ctx.measureText(p.label).width + 34;
    const right = q[0] >= cx, lx = clamp(right ? q[0] + 30 : q[0] - lw - 30, 300, Math.max(300, W - lw - 300)), ly = clamp(q[1] + (i % 2 ? -44 : 36), 170, H - 170);   // в безопасной зоне при наезде шаблона
    ctx.fillStyle = 'rgba(8,6,12,.82)'; ctx.beginPath(); ctx.roundRect(lx, ly - 28, lw, 56, 8); ctx.fill(); ctx.fillStyle = '#f2a94e'; ctx.fillRect(lx, ly - 28, 6, 56); ctx.fillStyle = '#f1e6cc'; ctx.fillText(p.label, lx + 18, ly + 2); ctx.restore(); });
  if (mc.label && mc.dots != null && t > mc.dots) { ctx.save(); ctx.globalAlpha = clamp((t - mc.dots) / .3); ctx.font = "800 72px Bahnschrift, 'Segoe UI', sans-serif"; ctx.letterSpacing = '6px'; ctx.textAlign = 'center';
    ctx.lineWidth = 10; ctx.strokeStyle = '#0b0910'; ctx.strokeText(mc.label, W / 2, H * .84); ctx.fillStyle = '#e6ebf2'; ctx.fillText(mc.label, W / 2, H * .84); ctx.restore(); }
  ctx.restore();
}
// L005: T-object — предмет крупно на тёмном столе под лампой (items.js); слово события — блик/удар
function objectShot(ctx, s, t, d) {
  tableBg(ctx, W, H, t);
  const it = itemOf(s.framing), k = 1 + .04 * clamp(t / d), e0 = s.ev && s.ev[0] ? s.ev[0].t : d * .4, pop = it === 'coins' || it === 'ancient' || it === 'forks' ? .45 + .55 * outBack(clamp((t - e0 + .25) / .4)) : 1;   // FIX_1: предмет виден с первого кадра
  ctx.save(); ctx.translate(W / 2, H * .6); ctx.scale(k, k); ctx.translate(-W / 2, -H * .6);
  if (pop > 0) drawItem(ctx, it, W / 2, H * .56 + (1 - Math.min(1, pop)) * -200, (it === 'stockphone' ? 1.1 : 1.5) * Math.max(.01, Math.min(1.2, pop)), t);
  ctx.restore();
}
// L005: телефон с графиком серебра (T-phone «график серебра», «уведомление»): линия в экране телефона шаблона (x = W/2, y = H/2 + 10, s = .84, экран 488×948)
function phoneChart(ctx, c, t) {
  const s = .84, pw = 540, ph = 1000, x0 = W / 2 - pw * s / 2 + 26 * s, y0 = H / 2 + 10 - ph * s / 2 + 26 * s, sw = (pw - 52) * s, sh = (ph - 52) * s;
  const gx0 = x0 + 30, gx1 = x0 + sw - 30, gy0 = y0 + 170 * s, gy1 = y0 + sh - 120 * s, P = c.pts, k = clamp((t - (c.at ?? 0) + .6) / .7);
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, sw, sh); ctx.clip();
  if (c.line != null) { const y = lerp(gy1, gy0, c.line); ctx.strokeStyle = '#f2a94e'; ctx.lineWidth = 4; ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.moveTo(gx0, y); ctx.lineTo(gx1, y); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#f2a94e'; ctx.font = "bold 28px 'Courier New', monospace"; ctx.fillText('$50', gx0 + 4, y - 10); }
  ctx.strokeStyle = '#d8dee8'; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.beginPath();
  const N = 60; for (let i = 0; i <= N * k; i++) { const u = i / N; let j = 0; while (j < P.length - 2 && P[j + 1][0] < u) j++; const a = P[j], b = P[j + 1], v = lerp(a[1], b[1], clamp((u - a[0]) / Math.max(1e-6, b[0] - a[0])));
    const X = lerp(gx0, gx1, u), Y = lerp(gy1, gy0, v); if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); } ctx.stroke();
  if (c.tag && t >= c.at) { ctx.font = "800 44px Bahnschrift, 'Segoe UI', sans-serif"; const tw = ctx.measureText(c.tag).width + 30; ctx.fillStyle = 'rgba(8,6,12,.85)'; ctx.fillRect(W / 2 - tw / 2, gy0 + 10, tw, 64);
    ctx.fillStyle = '#6fcf7a'; ctx.textAlign = 'center'; ctx.fillText(c.tag, W / 2, gy0 + 58); }
  ctx.restore();
}
export function animatic(stage, opt, HK = {}) {
  FIN.on = !!HK.final;                                    // conf.js: данные шаблонов в финале (в аниматике — как были)
  const debug = opt.debug !== '0' && opt.debug !== 'false';
  const I = {}; for (const k in URLS) I[k] = img(URLS[k]);
  const blurred = {};
  const blurOf = k => { if (blurred[k]) return blurred[k]; const im = I[k]; if (!ok(im)) return im;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.filter = 'blur(3px)'; x.drawImage(im, -6, -6, W + 12, H + 12); return (blurred[k] = c); };
  // кто где стоит: имя -> точка (a/b) в пределах плейта, по порядку первого появления
  const seat = {};
  const spotFor = (plate, name) => { const m = (seat[plate] ||= {}); if (!(name in m)) m[name] = Object.keys(m).length % 2 ? 'b' : 'a'; return SPOTS[plate]?.[m[name]] || [.5, .55]; };

  // ---------- рисование ----------
  function plateView(Z, c) { const vw = W / Z, vh = H / Z; return { Z, l: clamp(c[0] * W - vw / 2, 0, W - vw), tp: clamp(c[1] * H - vh / 2, 0, H - vh) }; }
  function drawImg(ctx, im, v, flip = false, tint = null) {
    if (!im || (im.tagName === 'IMG' && !ok(im))) { ctx.fillStyle = '#10141f'; ctx.fillRect(0, 0, W, H); return; }
    const sx = (im.naturalWidth || im.width) / W;
    ctx.save(); if (flip) { ctx.translate(W, 0); ctx.scale(-1, 1); }
    ctx.drawImage(im, v.l * sx, v.tp * sx, W / v.Z * sx, H / v.Z * sx, 0, 0, W, H); ctx.restore();
    if (tint) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = tint; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  }
  const toScreen = (v, p) => [(p[0] * W - v.l) * v.Z, (p[1] * H - v.tp) * v.Z];
  const LBL = [];
  let CUR_S = null;
  // заглушка ядра в финале: флаг для QA (film/probe.mjs -> qa.py motion), в кадре не рисуется (кроме вещей-событий prop — они рисуются)
  function stub(kind, s, text = '') { if (!HK.final) return; const r = { k: 's', n: (s || CUR_S || {}).n || 0, kind, text: String(text).slice(0, 80) };
    if (window.__TLON) (window.__TL ||= []).push(r); }
  function figure(ctx, x, y, h, label, speaking) {         // полупрозрачный силуэт с табличкой
    if (HK.final) { stub('figure', null, label); return; }
    if (h <= 0) return; h = Math.min(h, 560); ctx.save();
    const r = h * .14; ctx.globalAlpha = .55; ctx.fillStyle = '#0a0c14'; ctx.strokeStyle = speaking ? '#ffd48a' : '#f1e6cc'; ctx.lineWidth = Math.max(2, h / 90);
    ctx.beginPath(); ctx.arc(x, y - h * .36, r, 0, 6.283); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(x - h * .2, y - h * .2, h * .4, h * .55, h * .12); ctx.fill(); ctx.stroke();
    ctx.globalAlpha = .85; ctx.font = `700 ${Math.round(clamp(h / 9, 22, 34))}px Bahnschrift, 'Segoe UI', sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const txt = label + (speaking ? ' — speaks' : ''), tw = ctx.measureText(txt).width + 28; let ly = Math.min(H - 70, y + h * .45);
    const lx = clamp(x, tw / 2 + 10, W - tw / 2 - 10), hit = yy => LBL.some(b => Math.abs(b[0] - lx) < (b[2] + tw) / 2 + 6 && Math.abs(b[1] - yy) < 48);
    for (let k = 0; k < 6 && hit(ly); k++) ly += ly > H - 160 ? -50 : 50;
    LBL.push([lx, ly, tw]);
    ctx.fillStyle = 'rgba(8,8,14,.78)'; ctx.beginPath(); ctx.roundRect(lx - tw / 2, ly - 22, tw, 44, 8); ctx.fill();
    ctx.fillStyle = speaking ? '#ffd48a' : '#f1e6cc'; ctx.fillText(txt, lx, ly + 1); ctx.restore();
  }
  function tag3d(ctx, text) {
    if (HK.final) { if (/^3D|REVERSE/.test(text)) stub('tag3d', null, text); return; }
    ctx.save(); ctx.font = `700 34px Bahnschrift, 'Segoe UI', sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const tw = Math.min(W - 80, ctx.measureText(text).width + 50); ctx.fillStyle = 'rgba(10,10,18,.8)'; ctx.beginPath(); ctx.roundRect(W / 2 - tw / 2, 40, tw, 62, 31); ctx.fill();
    ctx.strokeStyle = '#7fb8ff'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#cfe4ff'; ctx.fillText(text, W / 2, 72, tw - 40); ctx.restore();
  }
  function sheetLabel(ctx, s) {          // для контактных листов (L005): узкая полоса сверху — кадр под ней виден целиком
    const mm = Math.floor(s.start / 60), ss = (s.start % 60).toFixed(1).padStart(4, '0');
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.fillRect(0, 0, W, 64); ctx.textBaseline = 'middle';
    ctx.font = "700 46px 'Segoe UI', sans-serif"; ctx.fillStyle = '#ffd48a'; ctx.fillText(`#${s.n}  ${mm}:${ss}  ${s.dur.toFixed(1)}s`, 20, 34);
    ctx.font = "600 38px 'Segoe UI', sans-serif"; ctx.fillStyle = '#fff'; ctx.fillText(s.framing.slice(0, 52), 560, 34, W - 580); ctx.restore();
  }
  function debugStrip(ctx, s) {
    if (!debug) return;
    const mm = Math.floor(s.start / 60), ss = (s.start % 60).toFixed(1).padStart(4, '0');
    const l1 = `CH ${s.ch} · #${s.n} · ${s.framing}`, l2 = `${mm}:${ss} · ${s.dur.toFixed(1)} s · ${s.loc}`, l3 = s.event.length > 95 ? s.event.slice(0, 94) + '…' : s.event;
    ctx.save(); ctx.font = `600 22px 'Segoe UI', sans-serif`; ctx.textBaseline = 'middle';
    const w = Math.max(ctx.measureText(l1).width, ctx.measureText(l2).width, ctx.measureText(l3).width) + 30;
    ctx.fillStyle = 'rgba(0,0,0,.62)'; ctx.fillRect(16, H - 112, w, 98);
    ctx.fillStyle = '#ffd48a'; ctx.fillText(l1, 30, H - 90); ctx.fillStyle = '#ddd'; ctx.fillText(l2, 30, H - 62); ctx.fillStyle = '#9fb3c8'; ctx.fillText(l3, 30, H - 34);
    ctx.restore();
  }

  // ---------- шаблоны ----------
  // T-number: land — когда число встаёт; от него — начало счёта (не дольше 1.1 с) или впечатывание текста
  // финал (ревью 1 #161, #215): цифра и строка под ней не шире 56–60 % кадра — с наездом шаблона (до ×1.18), ударами камеры (×1.05, сдвиг 2 %)
  //   и «впечатыванием» края не уходят за кадр («−$18.8 BILLIO|», «APPLE'S SHARE … ESTIMATE|»)
  const NUM_MAXW_FIN = W * .56, LINE_MAXW_FIN = W * .6;
  function numOpts(o, d) {
    const land = Math.max(.1, Math.min(d - .1, o.land ?? d * .5)), cd = o.from != null ? Math.min(1.1, Math.max(.3, land - .1)) : .12;
    const at = Math.max(0, land - cd);
    if (HK.final && o.onWord) {                             // FIX_2_core (ревью 1 гл. 0–3, S1): счёт с первого кадра ВСТАЁТ на своём слове (land = слово),
      const L = Math.max(.04, Math.min(d - .1, o.land ?? d * .5)), dr = Math.min(1.2, Math.max(.4, d * .35));   //   текст впечатывается на слове (до слова — пусто ≤ 1 кадра)
      if (o.from != null && L > .2) return { maxW: NUM_MAXW_FIN, ...o, at: .03, countDur: L - .03, dur: dr, tickHz: 10, strike: false, ease: 'in' };   // разгон: итог — ровно на слове
      return { maxW: NUM_MAXW_FIN, ...o, from: undefined, at: L < .1 ? 0 : L - .04, countDur: L < .1 ? .001 : .04, dur: dr, strike: false };   // слово в начале плана — удар с первого кадра (без пустого кадра после склейки)
    }
    if (HK.final) {                                         // финал (С13/S8): счёт с первого кадра, без пустого экрана и без перечёркнутого «$0»
      const a0 = o.from != null ? .03 : at;
      if (o.from != null && String(o.from) === String(o.to)) return { maxW: NUM_MAXW_FIN, ...o, at: .03, countDur: Math.max(.08, land - .03), dur: Math.min(1.2, Math.max(.4, d * .35)), strike: false, hold: true };   // FIX_2: итог с первого кадра, удар на слове
      if (o.from != null) { const L = Math.min(land, Math.max(.5, d * .45)); return { maxW: NUM_MAXW_FIN, ...o, at: a0, countDur: Math.max(.08, L - a0), dur: Math.min(1.2, Math.max(.4, d * .35)), tickHz: 10, strike: false, ease: 'out' }; }   // FIX_1: итог на экране большую часть плана
      return { maxW: NUM_MAXW_FIN, ...o, at: a0, countDur: Math.max(.08, land - a0), dur: Math.min(1.2, Math.max(.4, d * .35)), tickHz: 10, strike: false, showAt: o.from == null ? 0 : undefined, ease: 'out' };   // FIX_2: с первого кадра   // ease out: счёт идёт сразу, без долгого «$0»
    }
    return { maxW: W * .64, ...o, at, countDur: Math.max(.08, land - at), dur: Math.min(1.2, Math.max(.4, d * .35)), tickHz: 10 };
  }
  // финал (ревью 1 #252, #276): к столбикам шаблона — подписи под столбиками (labels), красный столбик (red: «слабее ожиданий») с красной табличкой
  //   (redTag), пунктир-черта ожидания с подписью (line). Геометрия и наезд — как у seqChart движка (gauges.js), чтобы попадать в его столбики.
  function barsFin(ctx, c, t, d) {
    const b = c && c.bars; if (!b || !(b.labels || b.red || b.line || b.redTag || b.solo || b.flash)) return;
    const x0 = W * .14, x1 = W * .86, y0 = H * .14, y1 = H * .86, n = b.items.length, bw = (x1 - x0) / (n * 1.6), vy = v => lerp(y1, y0, v), cxs = i => lerp(x0, x1, (i + .5) / n);
    const val = it => { if (it.at == null) return it.v; const k = EE.outBack(clamp((t - it.at) / .5), 1.2); return lerp(it.v0 ?? 0, it.v, k); };
    ctx.save(); tplPush(ctx, W, H, t, { dur: d, from: 1.0, to: 1.05, fx: W / 2, fy: H / 2, drift: 3, seed: 4 });
    (b.red || []).forEach(i => { const yt = vy(Math.max(0, val(b.items[i]))); ctx.fillStyle = '#c8483c'; ctx.strokeStyle = '#0b0910'; ctx.lineWidth = 5; ctx.fillRect(cxs(i) - bw / 2, yt, bw, y1 - yt); ctx.strokeRect(cxs(i) - bw / 2, yt, bw, y1 - yt); });
    const box = (text, x, y, col, bg, a) => { ctx.save(); ctx.globalAlpha = a; ctx.font = "bold 52px 'Courier New', monospace"; const tw = ctx.measureText(text).width + 50, bx = clamp(x - tw / 2, x0 - 40, x1 + 40 - tw), by = clamp(y - 40, y0 - 40, y1 - 40);
      ctx.fillStyle = bg; ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(bx, by, tw, 80, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#f1e6cc'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, bx + tw / 2, by + 42); ctx.restore(); };
    // FIX_2_core (ревью 1 #65, #72): один узкий столбик (ширина как у ряда из трёх) — щепка с первого кадра, с подписью; на слове «едва поднимается» и зеленеет
    if (b.solo) { const o = b.solo, w = (x1 - x0) / 4.8, v = val(o), yt = vy(Math.max(.004, v)), on = t >= o.at;
      ctx.fillStyle = on ? '#6fcf7a' : 'rgba(241,230,204,.8)'; ctx.strokeStyle = '#0b0910'; ctx.lineWidth = 5; ctx.fillRect(W / 2 - w / 2, yt, w, y1 - yt); ctx.strokeRect(W / 2 - w / 2, yt, w, y1 - yt);
      if (t >= (o.tagAt ?? o.at)) box(o.text, W / 2, vy(o.v) - 90, on ? '#6fcf7a' : '#f2a94e', on ? '#0f2a16' : '#2a1d0c', clamp((t - (o.tagAt ?? o.at)) / .15)); }
    // FIX_2_core (ревью 1 #108): «на «month» он вспыхивает» — одна плавная вспышка столбика (без мигания кадр-через-кадр) и ореол
    if (b.flash && t >= b.flash.at) { const i = b.flash.i, u = t - b.flash.at, a = Math.exp(-u * 4.5) * clamp(u / .05), yt = vy(Math.max(0, val(b.items[i])));
      ctx.save(); ctx.shadowColor = 'rgba(160,255,170,.9)'; ctx.shadowBlur = 60 * a; ctx.strokeStyle = `rgba(220,255,225,${(.9 * a).toFixed(3)})`; ctx.lineWidth = 10; ctx.strokeRect(cxs(i) - bw / 2 - 6, yt - 6, bw + 12, y1 - yt + 12);
      ctx.shadowBlur = 0; ctx.fillStyle = `rgba(240,255,240,${(.55 * a).toFixed(3)})`; ctx.fillRect(cxs(i) - bw / 2, yt, bw, y1 - yt); ctx.restore(); }
    if (b.line && t >= b.line.at) { const a = clamp((t - b.line.at) / .25), y = vy(b.line.v); ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#f2a94e'; ctx.lineWidth = 6; ctx.setLineDash([26, 16]);
      ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + (x1 - x0) * clamp((t - b.line.at) / .3), y); ctx.stroke(); ctx.restore(); if (b.line.text) box(b.line.text, x1 - 260, y - 64, '#f2a94e', '#2a1d0c', a); }
    if (b.redTag && t >= b.redTag.at) { const i = b.redTag.i; box(b.redTag.text, cxs(i), vy(Math.max(0, val(b.items[i]))) - 70, '#ff6a5a', '#3a0f0c', clamp((t - b.redTag.at) / .15)); }
    if (b.labels) { ctx.save(); ctx.font = "bold 46px 'Courier New', monospace"; ctx.letterSpacing = '4px'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#f1e6cc';
      b.labels.forEach((L, i) => ctx.fillText(L, cxs(i), y1 + 36)); ctx.restore(); }
    ctx.restore();
  }
  function numberShot(ctx, s, t, d) {
    const c = NUMBERS[s.n] ? NUMBERS[s.n](d, s, t) : { to: '?' };
    if (c.custom) return customNumber(ctx, c, t, d);
    if (c.stages && HK.final) return stagesFinal(ctx, c, t, d);
    if (c.stages) {                                        // два удара: второй этап начинается, когда пора считать к нему
      const st = c.stages.map(x => numOpts({ ...x, label: x.label ?? c.label, sub: x.sub ?? c.sub }, d));
      let i = 0; for (let k = 1; k < st.length; k++) if (t >= st[k].at) i = k;
      if (HK.final && i > 0) {                              // вторая стадия встаёт ПОД первой, первая остаётся (С13 #282)
        T.bigNumber(ctx, t, { ...st[0], size: 150, cy: H * .27, sub: '', strike: false });
        return T.bigNumber(ctx, t, { ...st[i], size: 210, cy: H * .63, label: '', bg: false });
      }
      return T.bigNumber(ctx, t, st[i]);
    }
    if (HK.final && c.sub) {   // FIX_3_core (#2, S11): подзаголовок крупно (68 px, не 32 px шаблона) под чертой; вещи события («ONE COMPANY») — второй строкой ниже, на своём слове
      const o = numOpts({ cy: H * .45, ...c, sub: '' }, d); T.bigNumber(ctx, t, o);   // ревью 2 Н9 (#180, #215): блок цифра + строка выше на 5 % (строка не у нижней кромки)
      const y0 = (o.cy ?? H * .5) + (/(THOUSAND|MILLION|BILLION|TRILLION)/i.test(JSON.stringify({ ...c, sub: '' })) ? (o.size ?? 300) * .86 + 150 : (o.size ?? 300) * .56 + 104);
      bigLine(ctx, c.sub, y0, t - Math.min(o.at + o.countDur + .15, .05));   // FIX_1: подпись цифры с первого кадра (не тусклая к концу плана)
      numExtras(s, d).forEach((x, k) => bigLine(ctx, x.q, y0 + 92 * (k + 1), t - x.t)); return; }
    T.bigNumber(ctx, t, numOpts(c, d));
  }
  // финал (ревью 1, #173 #282): вторая стадия считает ОТ удара первой (а не с первого кадра), первая плавно уезжает вверх и остаётся;
  // под каждой цифрой своя подпись (stage.tag), источник (c.sub) — внизу, крупно и весь план
  function stagesFinal(ctx, c, t, d) {
    const st = c.stages.map(x => numOpts({ ...x, label: x.label ?? c.label, sub: '' }, d)), land = x => x.at + x.countDur;
    for (let k = 1; k < st.length; k++) if (c.stages[k].from != null) { const L = land(st[k]), a = Math.min(L - .3, land(st[k - 1]) + .25); st[k] = { ...st[k], at: a, countDur: L - a }; }
    let i = 0; for (let k = 1; k < st.length; k++) if (t >= st[k].at) i = k;
    const u = i > 0 ? outCubic((t - st[1].at) / .35) : 0, s0 = lerp(280, 140, u), y0 = lerp(H * .45, H * .23, u);
    const tag = (txt, y, a0) => { if (!txt || t < a0) return; ctx.save(); ctx.globalAlpha = clamp((t - a0) / .25); ctx.font = "bold 44px 'Courier New', monospace"; ctx.letterSpacing = '6px';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(txt).width + 44; ctx.fillStyle = 'rgba(8,6,12,.72)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, y - 32, w, 64, 8); ctx.fill();
      ctx.fillStyle = '#f2a94e'; ctx.fillText(txt, W / 2, y + 2); ctx.restore(); };
    T.bigNumber(ctx, t, { ...st[0], size: s0, cy: y0 });
    tag(c.stages[0].tag, y0 + s0 * 1.05, land(st[0]) + .1);
    if (i > 0) { T.bigNumber(ctx, t, { ...st[i], size: 200, cy: H * .55, label: '', bg: false }); tag(c.stages[i].tag, H * .55 + 200 * 1.05, land(st[i]) + .1); }
    if (c.sub) { ctx.save(); ctx.globalAlpha = clamp((t - .1) / .3); ctx.font = `bold ${c.stages[0].onWord ? 50 : 38}px 'Courier New', monospace`; ctx.letterSpacing = '4px'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';   // FIX_2_core: #115 источник крупнее (телефон)
      ctx.fillStyle = 'rgba(241,230,204,.85)'; ctx.fillText(c.sub, W / 2, H * .845); ctx.restore(); }
  }
  // FIX_2_core (ревью 1 #85): штамп документа в несколько строк поверх листа шаблона (T.document с page .8, safe — та же камера, что у шаблона:
  //   наезд 1 → 1.05 к центру листа, seed из conf). Строки — части текста через « · », длинная часть — по словам (≤ 16 знаков); буквы 45–60 px в кадре.
  const DSTAMP = new Map();
  function docStampLayer(text) { if (DSTAMP.has(text)) return DSTAMP.get(text);
    const L = []; text.split(' · ').forEach(part => { let ln = ''; for (const w of part.split(' ')) { if (ln && (ln + ' ' + w).length > 16) { L.push(ln); ln = w; } else ln = ln ? ln + ' ' + w : w; } if (ln) L.push(ln); });
    const w = 720, lh = 92, h = 60 + L.length * lh, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), col = '#c22a24';
    x.strokeStyle = col; x.lineWidth = 10; x.strokeRect(8, 8, w - 16, h - 16); x.lineWidth = 4; x.strokeRect(26, 26, w - 52, h - 52);
    x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle';
    L.forEach((ln, i) => { let fz = 76; x.letterSpacing = '6px'; x.font = `900 ${fz}px Bahnschrift, 'Arial Black', sans-serif`; while (fz > 40 && x.measureText(ln).width > w - 90) x.font = `900 ${--fz}px Bahnschrift, 'Arial Black', sans-serif`;
      x.fillText(ln, w / 2 + 3, 30 + lh * (i + .5) + 4); });
    x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 700; i++) { x.globalAlpha = .25 + .75 * h01(i * 3.7 + 1); x.beginPath(); x.arc(h01(i * 1.3 + 7) * w, h01(i * 2.9 + 3) * h, .8 + 3 * h01(i * 5.1), 0, 6.283); x.fill(); }
    DSTAMP.set(text, c); return c; }
  function docStamp(ctx, c, t, dur) { const u = t - (c.stampAt - .1); if (u < 0) return;
    const k = clamp(u / .1), sc = lerp(1.9, 1, k * k * k), L = docStampLayer(c.stampOwn);
    ctx.save(); tplPush(ctx, W, H, t, { dur, from: 1.0, to: 1.05, fx: W * .5, fy: H * .52, drift: 3, seed: c.seed });
    ctx.translate(W * .5, H * .52); ctx.rotate(-.025); ctx.scale(.8, .8); ctx.translate(0, 200);   // лист: центр (W/2, .52 H), наклон −0.025, масштаб .8; штамп — в нижней половине листа (в кадре и при наезде)
    ctx.rotate(-.09); ctx.scale(sc, sc); ctx.globalAlpha = k >= 1 ? .92 : .35 * k; ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(L, -L.width / 2, -L.height / 2); ctx.restore(); }
  function trumpAvatar(ctx, cx, cy, r) {                 // аватар поста: круг с инициалами (рисунок героя — в финале)
    ctx.save(); ctx.fillStyle = '#3a2f2a'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.283); ctx.fill(); ctx.fillStyle = '#f1e6cc';
    ctx.font = `800 ${Math.round(r * .8)}px Bahnschrift, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('DT', cx, cy + 2); ctx.restore();
  }
  function wallBg(ctx, t) {                               // тёмная стена под лампой — для своих рисунков без текста
    ctx.fillStyle = '#0c1020'; ctx.fillRect(0, 0, W, H);
    const g = ctx.createRadialGradient(W * .5, H * .2, 0, W * .5, H * .2, H); g.addColorStop(0, 'rgba(255,212,138,.22)'); g.addColorStop(1, 'rgba(255,212,138,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#170d09'; ctx.fillRect(0, H * .78, W, H * .22); ctx.fillStyle = '#0b0910'; ctx.fillRect(0, H * .78, W, 8);
  }
  function customNumber(ctx, c, t, d) {
    wallBg(ctx, t);
    ctx.save(); const z = 1 + .04 * clamp(t / d); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    if (c.custom === 'bill') {                             // счёт за электричество: лента вытягивается вниз на слове
      const k = outCubic((t - c.land) / .45), len = 380 + 520 * clamp(k);
      ctx.fillStyle = 'rgba(2,3,8,.5)'; ctx.fillRect(W / 2 - 200 + 16, 120 + 20, 400, len);
      ctx.fillStyle = '#e8dbbb'; ctx.fillRect(W / 2 - 200, 120, 400, len); ctx.strokeStyle = '#0b0910'; ctx.lineWidth = 5; ctx.strokeRect(W / 2 - 200, 120, 400, len);
      ctx.fillStyle = '#231a14'; ctx.font = "800 64px Georgia, serif"; ctx.textAlign = 'center'; ctx.fillText('$', W / 2, 210);
      for (let y = 260; y < 120 + len - 40; y += 46) { ctx.fillStyle = 'rgba(35,26,20,.55)'; ctx.fillRect(W / 2 - 160, y, 220, 14); ctx.fillRect(W / 2 + 90, y, 70, 14); }
    } else {                                               // счётчик крутится всё быстрее; на слове вылетает пружинка
      const cx = W / 2, cy = H * .48, r = 260, a = -2.3 + t * (2 + t * 1.8);
      ctx.fillStyle = 'rgba(2,3,8,.5)'; ctx.beginPath(); ctx.arc(cx + 16, cy + 20, r + 30, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#2a2f3a'; ctx.beginPath(); ctx.arc(cx, cy, r + 30, 0, 6.283); ctx.fill(); ctx.fillStyle = '#e8dbbb'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.283); ctx.fill();
      ctx.strokeStyle = '#0b0910'; ctx.lineWidth = 6; ctx.stroke();
      for (let i = 0; i < 12; i++) { const b = i / 12 * 6.283; ctx.beginPath(); ctx.moveTo(cx + Math.cos(b) * r * .82, cy + Math.sin(b) * r * .82); ctx.lineTo(cx + Math.cos(b) * r * .95, cy + Math.sin(b) * r * .95); ctx.stroke(); }
      ctx.strokeStyle = '#c8312b'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * r * .78, cy + Math.sin(a) * r * .78); ctx.stroke();
      const u = t - c.land; if (u > 0) { const sx = cx + 120 + u * 900, sy = cy - 200 - u * 700 + u * u * 1400; ctx.strokeStyle = '#c9c9d0'; ctx.lineWidth = 6; ctx.beginPath();
        for (let i = 0; i <= 40; i++) { const q = i / 40 * 6.283 * 4; ctx.lineTo(sx + Math.cos(q) * 22, sy + i * 3 + Math.sin(q) * 10); } ctx.stroke(); }
    }
    ctx.restore();
  }
  // карточка: «цитата» + подпись после неё (— ИМЯ, ГОД); подпись — только КАПС (русский комментарий после » не показываем)
  function cardText(s) {
    const m = s.event.match(/«([^»]+)»(.*)$/), inner = m ? m[1] : s.spoken; let q = inner, att = '';
    const k = inner.lastIndexOf(' — '); if (k > 0 && /^[A-Z0-9'’ ,.&·]+$/.test(inner.slice(k + 3))) { q = inner.slice(0, k); att = inner.slice(k + 3); }
    const tail = m ? m[2].replace(/^[»\s]*—\s*/, '').replace(/;.*$/, '').trim() : ''; if (!att && tail && /^[A-Z0-9'’ ,.&]+$/.test(tail)) att = tail;
    return [q.replace(/»\s*$/, ''), att];
  }
  function splitShot(ctx, s, t, d, cam) {
    const P = SPLITS[s.n] ? SPLITS[s.n](d, s, t) : { panes: [{}, {}], tag: '' };
    const ART = HK.final && HK.splitArt ? HK.splitArt(s) : null;   // FIX_3_core (S10): у каждого окна рисунок с первого кадра, слова — на слове
    if (ART) { const full = SPLITS[s.n] ? SPLITS[s.n](d, s, d).panes : []; P.panes = ART.map((a, i) => ({ ...(P.panes[i] || {}), paper: false, text: '', lit: null, art: a, full: a.text ?? ((full[i] || {}).text || ''), at: a.at ?? (full[i] || {}).lit ?? 0 })); }
    const n = P.panes.length, pw = W / n;
    P.panes.forEach((p, i) => {
      ctx.save(); ctx.beginPath(); ctx.rect(i * pw + 4, 0, pw - 8, H); ctx.clip(); ctx.translate(i * pw + pw / 2 - W / 2, 0);
      if (p.plate) drawImg(ctx, I[p.plate], plateView(1.6 * cam.z, p.c || [.5, .55]));
      else { wallBg(ctx, t); }
      const drawn = HK.splitPane ? HK.splitPane(ctx, s, p, i, t, d, n) === true : false;
      ctx.restore();
      p = { ...p, drawn };
      const cx = i * pw + pw / 2;
      if (p.art) paneArt(ctx, p, P.panes, cx, pw, t);
      if (p.drawn && p.text) prop(ctx, p.text, 'plaque', cx, H * .88, t - (p.lit || 0), pw - 60);   // L005: окно с героем — надпись табличкой сверху
      if (p.paper && !p.drawn) {                                     // лист бумаги с надписью
        const w = pw * .78, h = H * .56, y = H * .2;
        ctx.save(); ctx.fillStyle = 'rgba(2,3,8,.5)'; ctx.fillRect(cx - w / 2 + 14, y + 18, w, h);
        ctx.fillStyle = '#e8dbbb'; ctx.fillRect(cx - w / 2, y, w, h); ctx.strokeStyle = '#0b0910'; ctx.lineWidth = 5; ctx.strokeRect(cx - w / 2, y, w, h);
        if (p.text && !p.pic) { ctx.fillStyle = '#231a14'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; let fs = p.text.length > 14 ? 54 : 110;
          ctx.font = `800 ${fs}px Bahnschrift, 'Segoe UI', sans-serif`; const words = p.text.split(' · '); words.forEach((ln, j) => ctx.fillText(ln, cx, y + h / 2 + (j - (words.length - 1) / 2) * fs * 1.2, w - 40)); }
        if (p.pic) paneFinal(ctx, p, cx, y, w, h, t);    // финал: надпись сверху, рисунок под ней (кран над стойкой / работающая стойка)
        ctx.restore();
      }
      if (HK.final && p.label) { ctx.save(); ctx.font = "800 64px Bahnschrift, 'Segoe UI', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';   // табличка-надпись окна
        const lw = Math.min(pw - 60, ctx.measureText(p.label).width + 70); ctx.fillStyle = 'rgba(2,3,8,.5)'; ctx.fillRect(cx - lw / 2 + 10, H * .1 + 12, lw, 100);
        ctx.fillStyle = '#e8dbbb'; ctx.fillRect(cx - lw / 2, H * .1, lw, 100); ctx.strokeStyle = '#0b0910'; ctx.lineWidth = 5; ctx.strokeRect(cx - lw / 2, H * .1, lw, 100);
        ctx.fillStyle = '#231a14'; ctx.fillText(p.label, cx, H * .1 + 53, lw - 30); ctx.restore(); }
      if (HK.final && p.counter) paneCounter(ctx, cx, H * .7, t - p.counter.at);
      if (HK.final && p.stamp && t >= p.stamp.at) { ctx.save(); ctx.beginPath(); ctx.rect(i * pw + 4, 0, pw - 8, H); ctx.clip();   // штамп — в своём окне, целиком
        prop(ctx, p.stamp.text, 'stamp', cx, H * (p.stamp.y ?? .5), t - p.stamp.at, pw - 70); ctx.restore(); }
      if (p.lit != null && t >= p.lit) { const k = clamp((t - p.lit) / .3); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(255,214,140,${(.1 * k).toFixed(3)})`; ctx.fillRect(i * pw, 0, pw, H); ctx.restore(); }
      if (p.who && !p.drawn) { if (HK.final) stub('split', s, p.who); }
    });
    ctx.fillStyle = '#000'; for (let i = 1; i < n; i++) ctx.fillRect(i * pw - 4, 0, 8, H);
    if (HK.final && P.stamp && t >= P.stamp.at) { ctx.save(); ctx.translate(W / 2, H * .66); ctx.scale(2.3, 2.3); prop(ctx, P.stamp.text, 'stamp', 0, 0, t - P.stamp.at, W * .3); ctx.restore(); }   // ревью 1 #225: штамп по всем окнам
    // FIX_1: без отладочной метки T-SPLIT
  }

  // ---------- FIX_3_core (S10): рисунки окон сплита (HK.splitArt(s) -> [{ art, ... }] по окнам) ----------
  //   art: folder (папка; слово — красный штамп на слове), chip (v: curves|triangles; cross: № окна — красный крест на его слове), tower (оргсхема-башня растёт на слове),
  //   skyline (ряд офисных башен), stairs (v: intel — осыпается | nvidia — вырастает выше на слове), bear (медведь), hub (колесо вокруг одного человека)
  // Лист и рисунок — с первого кадра; слово окна — крупно сверху, впечатывается на своём слове (p.at). Без HK.splitArt шаблон прежний.
  function paneArt(ctx, p, panes, cx, pw, t) {
    const a = p.art, w = Math.min(pw * .8, 820), h = H * .74, y = H * .12, ink = '#231a14', u = t - p.at, on = u >= 0;
    ctx.save(); if (a.rot) { ctx.translate(cx, y + h / 2); ctx.rotate(a.rot); ctx.translate(-cx, -(y + h / 2)); }   // ревью 2 #300: у листов окон свой наклон и тон бумаги
    ctx.fillStyle = 'rgba(2,3,8,.5)'; ctx.fillRect(cx - w / 2 + 14, y + 18, w, h);
    ctx.fillStyle = a.paper || '#ece2c6'; ctx.fillRect(cx - w / 2, y, w, h); ctx.strokeStyle = '#0b0910'; ctx.lineWidth = 5; ctx.strokeRect(cx - w / 2, y, w, h);
    ctx.beginPath(); ctx.rect(cx - w / 2, y, w, h); ctx.clip();
    const ay = y + h * .6, S = Math.min(w, h) * .62;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = ink; ctx.lineWidth = 6;
    const box = (x0, y0, ww, hh, f) => { ctx.fillStyle = f; ctx.fillRect(x0, y0, ww, hh); ctx.strokeRect(x0, y0, ww, hh); };
    const word = !!p.full && on;
    if (a.art === 'folder') {
      const fw = S * 1.25, fh = S * .9, x0 = cx - fw / 2, y0 = ay - fh / 2 + 20;
      ctx.fillStyle = '#c99a4e'; ctx.beginPath(); ctx.moveTo(x0, y0 + 14); ctx.lineTo(x0, y0 - 30); ctx.lineTo(x0 + fw * .34, y0 - 30); ctx.lineTo(x0 + fw * .4, y0 + 14); ctx.closePath(); ctx.fill(); ctx.stroke();
      box(x0 + 26, y0 - 12, fw - 52, fh * .5, '#f6f1e4');
      box(x0, y0 + 14, fw, fh, '#ddb466'); ctx.fillStyle = '#f6f1e4'; ctx.fillRect(cx - 130, y0 + 50, 260, 56); ctx.strokeRect(cx - 130, y0 + 50, 260, 56);
      ctx.fillStyle = ink; ctx.font = "800 36px 'Courier New', monospace"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('CASE FILE', cx, y0 + 79);
      if (word) { const k = clamp(u / .18), sc = lerp(1.7, 1, outCubic(k)); ctx.save(); ctx.translate(cx, y0 + fh * .62); ctx.rotate(-.13); ctx.scale(sc, sc); ctx.globalAlpha = k;
        ctx.font = "900 70px Bahnschrift, 'Segoe UI', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const tw = Math.min(fw * .95, ctx.measureText(p.full).width + 50);
        ctx.strokeStyle = '#c0302a'; ctx.lineWidth = 9; ctx.strokeRect(-tw / 2, -54, tw, 108); ctx.fillStyle = '#c0302a'; ctx.fillText(p.full, 0, 4, tw - 30); ctx.restore(); }
    } else if (a.art === 'chip') {
      const cw = S * .95, x0 = cx - cw / 2, y0 = ay - cw / 2, tri = a.v === 'triangles';
      ctx.fillStyle = '#c9a24a'; for (let k = 0; k < 6; k++) { const q = x0 + cw * (.14 + k * .145); for (const [px, py, qw, qh] of [[q - 8, y0 - 34, 16, 34], [q - 8, y0 + cw, 16, 34], [x0 - 34, q - 8, 34, 16], [x0 + cw, q - 8, 34, 16]]) { ctx.fillRect(px, py, qw, qh); ctx.strokeRect(px, py, qw, qh); } }
      box(x0, y0, cw, cw, tri && on ? '#2f6a3c' : '#2c4a34'); box(x0 + cw * .14, y0 + cw * .14, cw * .72, cw * .72, '#1a2a20');
      const ix = x0 + cw * .2, iy = y0 + cw * .2, iw = cw * .6; ctx.strokeStyle = tri ? '#8aff9e' : '#9ecbff'; ctx.lineWidth = 5;
      if (!tri) for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(ix, iy + iw * (.2 + k * .3)); ctx.bezierCurveTo(ix + iw * .3, iy + iw * (k * .3 - .15), ix + iw * .7, iy + iw * (.55 + k * .3), ix + iw, iy + iw * (.15 + k * .3)); ctx.stroke(); }
      else { const nn = 3, st = iw / nn; for (let r = 0; r < nn; r++) for (let c = 0; c < nn; c++) { const X = ix + c * st, Y = iy + r * st; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X + st, Y); ctx.lineTo(X, Y + st); ctx.closePath(); ctx.moveTo(X + st, Y); ctx.lineTo(X + st, Y + st); ctx.lineTo(X, Y + st); ctx.stroke(); } }
      ctx.strokeStyle = ink; ctx.lineWidth = 6;
      if (a.cross != null) { const tc = (panes[a.cross] || {}).at ?? 99, k = clamp((t - tc) / .3); if (k > 0) { ctx.strokeStyle = '#d8262a'; ctx.lineWidth = 26; const r = cw * .62;
        ctx.beginPath(); ctx.moveTo(cx - r, ay - r); ctx.lineTo(cx - r + 2 * r * clamp(k * 2), ay - r + 2 * r * clamp(k * 2)); ctx.stroke();
        if (k > .5) { ctx.beginPath(); ctx.moveTo(cx + r, ay - r); ctx.lineTo(cx + r - 2 * r * clamp(k * 2 - 1), ay - r + 2 * r * clamp(k * 2 - 1)); ctx.stroke(); } } }
    } else if (a.art === 'tower') {
      const labs = ['…', '…', 'VP', 'COO', 'CEO'], fh = Math.min(100, h * .14), fw = S * .95, base = y + h - 40, n0 = 2, k = on ? outBack(clamp(u / .7)) : 0, nf = n0 + (labs.length - n0) * k;
      ctx.fillStyle = '#5a4a3a'; ctx.fillRect(cx - fw * .7, base, fw * 1.4, 12);
      for (let i = 0; i < labs.length; i++) { const vis = clamp(nf - i); if (vis <= 0) break; const yy = base - (i + 1) * fh, ww = fw * (1 - i * .08);
        ctx.save(); ctx.beginPath(); ctx.rect(cx - fw, yy - 4, fw * 2, fh * vis + 4); ctx.clip(); ctx.translate(0, fh * (1 - vis)); box(cx - ww / 2, yy, ww, fh, i === labs.length - 1 ? '#3a4660' : '#56627a');
        ctx.fillStyle = '#ffd98a'; for (let j = 0; j < 3; j++) ctx.fillRect(cx - ww / 2 + 18 + j * 46, yy + 18, 24, 22);
        ctx.fillStyle = '#f6f1e4'; ctx.font = `800 ${Math.round(fh * .5)}px Bahnschrift, 'Segoe UI', sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(labs[i], cx + ww * .2, yy + fh * .55); ctx.restore(); }
    } else if (a.art === 'skyline') {
      const base = y + h - 40, cols = [['#4a5670', .5], ['#56627a', .78], ['#3a4660', .62]]; ctx.fillStyle = '#5a4a3a'; ctx.fillRect(cx - S * .85, base, S * 1.7, 12);
      cols.forEach(([c, hk], i) => { const bw = S * .42, bh = h * hk * .8, x0 = cx - S * .72 + i * S * .5; box(x0, base - bh, bw, bh, c); ctx.fillStyle = '#ffd98a';
        for (let r = 0; r < Math.floor((bh - 30) / 60); r++) for (let j = 0; j < 3; j++) if ((r * 3 + j + i) % 4) ctx.fillRect(x0 + 16 + j * (bw - 32) / 3, base - bh + 20 + r * 60, 20, 26); });
    } else if (a.art === 'stairs') {
      const nv = a.v === 'nvidia', col = nv ? '#5fa82c' : '#3a6ab0', base = y + h - 40, stw = S * .26, sth = h * .085;
      const n = nv ? 2 + 4 * (on ? outBack(clamp(u / .6)) : 0) : 5, x0 = cx - stw * (nv ? 2.6 : 2.5);
      ctx.fillStyle = '#5a4a3a'; ctx.fillRect(cx - S * .85, base, S * 1.7, 12);
      for (let i = 0; i < Math.ceil(n); i++) { const fr = Math.min(1, n - i); let dy = 0, rot = 0, al = 1;
        if (!nv && i >= 2) { const q = t - (.3 + (4 - i) * .55); if (q > 0) { dy = 900 * q * q; rot = q * 2 * (i % 2 ? 1 : -1); al = clamp(1 - q * 1.2); } }
        if (al <= 0 || fr <= 0) continue; ctx.save(); ctx.globalAlpha = al; const bx = x0 + i * stw * (nv ? .9 : 1), bh = sth * (i + 1) * fr;
        ctx.translate(bx + stw / 2, base - bh / 2 + dy); ctx.rotate(rot); box(-stw / 2, -bh / 2, stw, bh, col); ctx.restore(); }
      if (!nv && t > .3) { ctx.fillStyle = 'rgba(90,100,130,.7)'; for (let k = 0; k < 12; k++) { const q = (t * 1.1 + k * .13) % 1; ctx.fillRect(x0 + stw * (2.2 + (k % 3)) + Math.sin(k * 7) * 30, base - sth * 4.5 + q * sth * 4.5, 9, 9); } }
    } else if (a.art === 'bear') {
      const R = S * .36; ctx.fillStyle = '#7a4e2c'; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(cx - R * .25 + sx * R * .78, ay - R * .78, R * .36, 0, 6.283); ctx.fill(); ctx.stroke(); }
      ctx.fillStyle = '#7a4e2c'; ctx.beginPath(); ctx.arc(cx - R * .25, ay, R, 0, 6.283); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#c99a6a'; ctx.beginPath(); ctx.ellipse(cx - R * .25, ay + R * .35, R * .45, R * .34, 0, 0, 6.283); ctx.fill(); ctx.stroke();
      ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(cx - R * .25, ay + R * .2, R * .16, R * .11, 0, 0, 6.283); ctx.fill(); for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(cx - R * .25 + sx * R * .38, ay - R * .18, R * .09, 0, 6.283); ctx.fill(); }
      ctx.strokeStyle = '#d8262a'; ctx.lineWidth = 16; const ax = cx + R * 1.15; ctx.beginPath(); ctx.moveTo(ax, ay - R * .8); ctx.lineTo(ax, ay + R * .8); ctx.moveTo(ax - R * .3, ay + R * .45); ctx.lineTo(ax, ay + R * .85); ctx.lineTo(ax + R * .3, ay + R * .45); ctx.stroke();
    } else if (a.art === 'hub') {
      const R = S * .5; ctx.strokeStyle = '#8a7a5a'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(cx, ay, R, 0, 6.283); ctx.stroke(); ctx.lineWidth = 3;
      for (let k = 0; k < 16; k++) { const q = k / 16 * 6.283; ctx.beginPath(); ctx.moveTo(cx, ay); ctx.lineTo(cx + Math.cos(q) * R, ay + Math.sin(q) * R); ctx.stroke(); ctx.fillStyle = '#56627a'; ctx.beginPath(); ctx.arc(cx + Math.cos(q) * R, ay + Math.sin(q) * R, 12, 0, 6.283); ctx.fill(); }
      ctx.fillStyle = '#121014'; ctx.strokeStyle = '#d4a548'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, ay, R * .36, 0, 6.283); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f1e6cc'; ctx.font = "800 40px Bahnschrift, 'Segoe UI', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('JENSEN', cx, ay + 2, R * .66);
    } else if (a.art === 'icon') paneIcon(ctx, a, cx, ay, S, u, on, ink);   // ревью 2 #300: значок окна (флаг, чат, список, яблоко, чип, мешок, шестерни, дверь, телефон, монета, монеты)
    if (word && a.art !== 'folder' && a.art !== 'tower') {   // слово окна сверху, впечатывается на своём слове
      ctx.font = "800 92px Bahnschrift, 'Segoe UI', sans-serif";   // ревью 2 Н10: не влезает в лист на 92 px — две строки по 60 px (было: сжатие по ширине)
      const k = clamp(u / .2), sc = lerp(1.35, 1, outCubic(k)), long = p.full.length > 14 || (a.art === 'icon' && ctx.measureText(p.full).width > w - 70), fs = long ? 60 : 92; ctx.save(); ctx.globalAlpha = k; ctx.translate(cx, y + (long ? 110 : 92)); ctx.scale(sc, sc);
      ctx.fillStyle = a.col || ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `800 ${fs}px Bahnschrift, 'Segoe UI', sans-serif`;
      const ws = long ? wrapT(ctx, p.full, w - 60) : [p.full]; ws.forEach((ln, j) => ctx.fillText(ln, 0, (j - (ws.length - 1) / 2) * fs * 1.1, w - 50)); ctx.restore(); }
    ctx.restore();
  }
  // ревью 2 #300 (финал): значки окон сплитов гл. 7–10 — у каждого сплита свой рисунок под словом окна. a.icon — вид, S — размер, u — время от слова окна
  function paneIcon(ctx, a, cx, ay, S, u, on, ink) {
    const rr = (x, y, w, h, r, f) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (f) { ctx.fillStyle = f; ctx.fill(); } ctx.stroke(); };
    const pop = on ? outBack(clamp(u / .35)) : 0;   // «оживление» значка на слове окна
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = ink; ctx.lineWidth = 6;
    const ic = a.icon;
    if (ic === 'flagDE' || ic === 'flagPL') {
      const fw = S * 1.15, fh = S * .7, x0 = cx - fw / 2 + 20, y0 = ay - fh / 2 - 20, wv = q => Math.sin(q * 6 + u * 4) * 8 * (on ? 1 : .4);
      ctx.fillStyle = '#5a4a3a'; ctx.fillRect(x0 - 26, y0 - 20, 14, fh + 170); ctx.strokeRect(x0 - 26, y0 - 20, 14, fh + 170);
      const cols = ic === 'flagDE' ? ['#1c1a1a', '#d0262a', '#f0c030'] : ['#f6f4ee', '#d0262a'], n = cols.length;
      const band = (ya, yb) => { ctx.beginPath(); ctx.moveTo(x0, ya + wv(0)); for (let k = 1; k <= 10; k++) ctx.lineTo(x0 + fw * k / 10, ya + wv(k / 10)); for (let k = 10; k >= 0; k--) ctx.lineTo(x0 + fw * k / 10, yb + wv(k / 10)); ctx.closePath(); };
      cols.forEach((c, i) => { band(y0 + fh * i / n, y0 + fh * (i + 1) / n); ctx.fillStyle = c; ctx.fill(); });
      band(y0, y0 + fh); ctx.stroke();
    } else if (ic === 'chat') {
      const b = (x, y, w, h, f, tail) => { rr(x, y, w, h, 26, f); ctx.beginPath(); ctx.moveTo(x + w * (tail > 0 ? .2 : .8), y + h - 3); ctx.lineTo(x + w * (tail > 0 ? .12 : .88), y + h + 40); ctx.lineTo(x + w * (tail > 0 ? .36 : .64), y + h - 3); ctx.fillStyle = f; ctx.fill(); ctx.stroke(); };
      b(cx - S * .62, ay - S * .5, S * .9, S * .4, '#f6f1e4', 1); b(cx - S * .25, ay + S * .05, S * .85, S * .36, '#9ecbff', -1);
      ctx.fillStyle = ink; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(cx - S * .3 + k * S * .14, ay - S * .3, 11, 0, 6.283); ctx.fill(); }
      for (let k = 0; k < 2; k++) ctx.fillRect(cx - S * .12, ay + S * .14 + k * S * .12, S * (k ? .4 : .6), 12);
    } else if (ic === 'tasks') {
      const bw = S * .95, bh = S * 1.1, x0 = cx - bw / 2, y0 = ay - bh / 2 + 10; rr(x0, y0, bw, bh, 14, '#c99a4e'); rr(x0 + 22, y0 + 34, bw - 44, bh - 56, 6, '#f6f1e4'); rr(cx - 60, y0 - 16, 120, 44, 10, '#8a8e96');
      for (let k = 0; k < 3; k++) { const yy = y0 + 80 + k * (bh - 130) / 3, done = on && u > .15 + k * .2; rr(x0 + 50, yy, 46, 46, 6, '#fff');
        if (done) { ctx.save(); ctx.strokeStyle = '#2f8a3c'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(x0 + 56, yy + 22); ctx.lineTo(x0 + 72, yy + 40); ctx.lineTo(x0 + 104, yy - 6); ctx.stroke(); ctx.restore(); }
        ctx.fillStyle = 'rgba(35,26,20,.55)'; ctx.fillRect(x0 + 120, yy + 16, bw * (k === 1 ? .38 : .5), 14); }
    } else if (ic === 'apple') {
      const R = S * .42; ctx.fillStyle = '#d0362a'; ctx.beginPath(); ctx.moveTo(cx, ay - R * .7); ctx.bezierCurveTo(cx + R * 1.3, ay - R * 1.25, cx + R * 1.35, ay + R * .9, cx + R * .3, ay + R * 1.05); ctx.quadraticCurveTo(cx, ay + R * .9, cx - R * .3, ay + R * 1.05);
      ctx.bezierCurveTo(cx - R * 1.35, ay + R * .9, cx - R * 1.3, ay - R * 1.25, cx, ay - R * .7); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(cx - R * .5, ay - R * .25, R * .14, R * .3, -.4, 0, 6.283); ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx, ay - R * .7); ctx.quadraticCurveTo(cx - 6, ay - R * 1.1, cx + 14, ay - R * 1.3); ctx.stroke();
      ctx.fillStyle = '#4a9a3a'; ctx.beginPath(); ctx.ellipse(cx + R * .32, ay - R * 1.08, R * .3, R * .13, -.5, 0, 6.283); ctx.fill(); ctx.stroke();
    } else if (ic === 'chip' || ic === 'nvchip') {
      const cw = S * .8, x0 = cx - cw / 2, y0 = ay - cw / 2, body = ic === 'nvchip' ? '#2f5a20' : '#1e3c6a', core = ic === 'nvchip' ? '#76b900' : '#5aa8f0';
      ctx.fillStyle = '#c9a24a'; for (let k = 0; k < 5; k++) { const q = x0 + cw * (.16 + k * .17), qy = y0 + cw * (.16 + k * .17); for (const [px, py, qw, qh] of [[q - 8, y0 - 30, 16, 30], [q - 8, y0 + cw, 16, 30], [x0 - 30, qy - 8, 30, 16], [x0 + cw, qy - 8, 30, 16]]) { ctx.fillRect(px, py, qw, qh); ctx.strokeRect(px, py, qw, qh); } }
      rr(x0, y0, cw, cw, 10, body); ctx.save(); ctx.globalAlpha = .55 + .45 * pop; rr(x0 + cw * .22, y0 + cw * .22, cw * .56, cw * .56, 6, core); ctx.restore();
    } else if (ic === 'money') {
      const R = S * .46; ctx.fillStyle = '#b8955a'; ctx.beginPath(); ctx.moveTo(cx - R * .3, ay - R * .75); ctx.quadraticCurveTo(cx - R * 1.2, ay - R * .1, cx - R * .9, ay + R * .8); ctx.quadraticCurveTo(cx, ay + R * 1.05, cx + R * .9, ay + R * .8); ctx.quadraticCurveTo(cx + R * 1.2, ay - R * .1, cx + R * .3, ay - R * .75); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - R * .42, ay - R * .78); ctx.lineTo(cx + R * .42, ay - R * .78); ctx.lineTo(cx + R * .2, ay - R * 1.05); ctx.lineTo(cx - R * .2, ay - R * 1.05); ctx.closePath(); ctx.fillStyle = '#b8955a'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2f6a3c'; ctx.font = `900 ${Math.round(R * .95)}px Bahnschrift, 'Segoe UI', sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', cx, ay + R * .2);
    } else if (ic === 'gears') {
      const gear = (x, y, r, n, rot, f) => { ctx.beginPath(); for (let k = 0; k < n * 2; k++) { const q = rot + k * Math.PI / n, r2 = k % 2 ? r : r * 1.22; ctx.lineTo(x + Math.cos(q - .12) * r2, y + Math.sin(q - .12) * r2); ctx.lineTo(x + Math.cos(q + .12) * r2, y + Math.sin(q + .12) * r2); } ctx.closePath(); ctx.fillStyle = f; ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ece2c6'; ctx.beginPath(); ctx.arc(x, y, r * .35, 0, 6.283); ctx.fill(); ctx.stroke(); };
      const sp = on ? u * 2.2 : 0; gear(cx - S * .2, ay - S * .08, S * .3, 8, sp, '#56627a'); gear(cx + S * .27, ay + S * .3, S * .2, 6, -sp * 1.5 + .3, '#8a7a5a');
    } else if (ic === 'door') {
      const dw = S * .62, dh = S * 1.05, x0 = cx - dw / 2, y0 = ay - dh / 2, op = .25 + .45 * pop;
      ctx.save(); ctx.globalAlpha = .45 * pop; ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.moveTo(x0, y0 + dh); ctx.lineTo(x0 + dw, y0 + dh); ctx.lineTo(x0 + dw + S * .4, y0 + dh + 90); ctx.lineTo(x0 - S * .3, y0 + dh + 90); ctx.closePath(); ctx.fill(); ctx.restore();
      ctx.fillStyle = '#ffe9a8'; ctx.fillRect(x0, y0, dw, dh); ctx.strokeRect(x0, y0, dw, dh);
      ctx.fillStyle = '#7a4e2c'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + dw * (1 - op), y0 + 30); ctx.lineTo(x0 + dw * (1 - op), y0 + dh - 30); ctx.lineTo(x0, y0 + dh); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d4a548'; ctx.beginPath(); ctx.arc(x0 + dw * (1 - op) - 22, ay, 9, 0, 6.283); ctx.fill();
    } else if (ic === 'iphone') {
      const pw = S * .5, ph = S * .98, x0 = cx - pw / 2, y0 = ay - ph / 2; rr(x0, y0, pw, ph, 30, '#16161c'); ctx.fillStyle = '#2a5aa8'; ctx.fillRect(x0 + 16, y0 + 50, pw - 32, ph - 110);
      const cs = ['#5dd05a', '#f0c040', '#e05a4a', '#4aa8f0', '#c87af0', '#f08a3a'], g = (pw - 60) / 3;
      for (let k = 0; k < 9; k++) { ctx.fillStyle = cs[k % 6]; ctx.beginPath(); ctx.roundRect(x0 + 30 + (k % 3) * g + 4, y0 + 70 + Math.floor(k / 3) * (g + 8), g - 12, g - 12, 8); ctx.fill(); }
      ctx.strokeStyle = '#8a8a96'; ctx.beginPath(); ctx.arc(cx, y0 + ph - 30, 14, 0, 6.283); ctx.stroke();
    } else if (ic === 'coin0') {
      const R = S * .42; ctx.fillStyle = '#a8a29a'; ctx.beginPath(); ctx.ellipse(cx, ay + 18, R, R, 0, 0, 6.283); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#d8d2c6'; ctx.beginPath(); ctx.ellipse(cx, ay, R, R, 0, 0, 6.283); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, ay, R * .8, 0, 6.283); ctx.stroke(); ctx.fillStyle = '#6a645c'; ctx.font = `900 ${Math.round(R * 1.1)}px Bahnschrift, 'Segoe UI', sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('0', cx, ay + 6);
    } else if (ic === 'coins') {
      const R = S * .2; for (const [dx, nn] of [[-1.25, 3], [0, 6], [1.25, 4]]) for (let k = 0; k < Math.round(nn * (on ? .4 + .6 * clamp(pop) : .4)); k++) { const x = cx + dx * R * 1.15, y = ay + S * .42 - k * R * .42;
        ctx.fillStyle = '#c99a2a'; ctx.beginPath(); ctx.ellipse(x, y + 10, R, R * .4, 0, 0, 6.283); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#f0c850'; ctx.beginPath(); ctx.ellipse(x, y, R, R * .4, 0, 0, 6.283); ctx.fill(); ctx.stroke(); }
    }
    ctx.restore();
  }
  // финал: рисунок на листе сплита (#199): crane — кран над недостроенной стойкой, rack — стойка с огнями
  function paneFinal(ctx, p, cx, y, w, h, t) {
    ctx.fillStyle = '#231a14'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = "800 96px Bahnschrift, 'Segoe UI', sans-serif"; ctx.fillText(p.text, cx, y + 80, w - 40);
    const bx = cx - 90, by = y + h - 60, ink = '#231a14'; ctx.strokeStyle = ink; ctx.lineWidth = 6; ctx.lineJoin = 'round';
    if (p.pic === 'crane') {
      ctx.fillStyle = '#3a4250'; ctx.fillRect(bx, by - 200, 180, 200); ctx.strokeRect(bx, by - 200, 180, 200);           // стойка (каркас без блоков)
      for (let k = 0; k < 3; k++) { ctx.fillStyle = '#1c2230'; ctx.fillRect(bx + 16, by - 186 + k * 44, 148, 30); }
      ctx.beginPath(); ctx.moveTo(cx + 170, by); ctx.lineTo(cx + 170, by - 300); ctx.lineTo(cx - 140, by - 300); ctx.moveTo(cx + 170, by - 260); ctx.lineTo(cx + 120, by - 300); ctx.stroke();   // кран
      ctx.beginPath(); ctx.moveTo(cx - 60, by - 300); ctx.lineTo(cx - 60, by - 240); ctx.stroke(); ctx.fillStyle = '#3a4250'; ctx.fillRect(cx - 100, by - 240, 80, 30); ctx.strokeRect(cx - 100, by - 240, 80, 30);
    } else {
      ctx.fillStyle = '#1b2230'; ctx.fillRect(bx, by - 290, 180, 290); ctx.strokeRect(bx, by - 290, 180, 290);
      for (let k = 0; k < 6; k++) { ctx.fillStyle = '#2c3446'; ctx.fillRect(bx + 14, by - 276 + k * 46, 152, 34); ctx.fillStyle = (k + Math.floor(t * 2)) % 3 ? '#5dff9a' : '#c8ffd8'; ctx.fillRect(bx + 136, by - 266 + k * 46, 12, 12); }
    }
  }
  // финал: счётчик-одометр под окном (#199 «на forever счётчик начинает крутиться без остановки»): до слова стоит, потом крутится всё быстрее
  function paneCounter(ctx, cx, cy, u) {
    const v = 1000 + (u > 0 ? Math.floor(u * 40 + u * u * 160) : 0), str = String(v).padStart(6, '0'), cw = 62, w = cw * 6 + 40;
    ctx.save(); ctx.fillStyle = 'rgba(2,3,8,.5)'; ctx.fillRect(cx - w / 2 + 12, cy - 50 + 14, w, 100); ctx.fillStyle = '#121014'; ctx.fillRect(cx - w / 2, cy - 50, w, 100);
    ctx.strokeStyle = '#d4a548'; ctx.lineWidth = 5; ctx.strokeRect(cx - w / 2, cy - 50, w, 100);
    ctx.font = "800 72px 'Courier New', monospace"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    str.split('').forEach((c, i) => { const x = cx - w / 2 + 20 + cw * (i + .5); ctx.fillStyle = i === 5 && u > 0 ? '#ff6a5a' : '#f1e6cc'; ctx.fillText(c, x, cy + 4); });
    ctx.font = "bold 30px 'Courier New', monospace"; ctx.fillStyle = '#f2a94e'; ctx.fillText('$ $ $', cx, cy + 82); ctx.restore();
  }
  // доска: в финале фото — с лицами героев (HK.boardItem по item.who), новые предметы не возникают — падают и прикалываются (t0 — от on())
  function boardConf(s, t, d) {
    const c = BOARDS[s.n](d, s, t); if (!HK.final) return c;
    const items = (c.items || []).map(it => {
      let r = HK.boardItem ? HK.boardItem(s, it, t) || it : it;
      if (r.kind === 'photo' && !r.draw && !r.who) stub('board-photo', s, r.title || r.id);
      if (r.t0 != null) { const u = clamp((t - r.t0) / .3); if (u < 1) { const e = outCubic(u); r = { ...r, y: r.y - (1 - e) * 300, rot: (r.rot || 0) + (1 - e) * .3 * (r.x > W / 2 ? 1 : -1) }; } }
      return r; });
    return { ...c, items };
  }
  // ---------- один план ----------
  function content(ctx, s, t) {
    CUR_S = s;
    const d = s.dur, sz = sizeOf(s.framing), cam = camOf(s, d)(t), sp = speakerOf(s);
    if (!/^T-(card|title)$/.test(s.loc)) for (const t0 of eventTimes(s, d)) { const u = t - t0; if (u > 0 && u < .25) cam.sh += HK.final ? 5 * Math.sin(Math.PI * u / .25) : 9 * Math.sin(u * 55) * (1 - u / .25); }   // толчок камеры на появлении; финал — плавный (без кадров-сирот)
    const settleDur = Math.min(1.2, Math.max(.4, d * .35));
    const sZ = /^T-(map|board|doc|xpost|number|wheel|arch)$/.test(s.loc) ? 1 + (cam.snapZ - 1) * .4 : cam.snapZ;   // на картах, документах, постах рывок мягче
    const tZ = sZ * (/^T-(number|board|map|split|xpost|scale|year|wheel|arch|card)$/.test(s.loc) && cam.kind !== 'static' ? Math.min(/^T-(board|map)$/.test(s.loc) ? (HK.final && s.loc === 'T-board' ? 1.06 : 1.2) : 1.12, cam.z / cam.snapZ) : 1);
    const snapWrap = f => { ctx.save(); if (tZ !== 1) { ctx.translate(W / 2, H / 2); ctx.scale(tZ, tZ); ctx.translate(-W / 2, -H / 2); } f(); ctx.restore(); };
    ctx.save();
    const bx = beatXf(s, t); if (bx) { ctx.translate(W / 2 + bx.ox * W, H / 2); ctx.scale(bx.z, bx.z); ctx.translate(-W / 2, -H / 2); }   // удар камеры на слове
    if (/^T-(map|board|doc|split|number|xpost|phone|scale|chart|year|wheel|arch)$/.test(s.loc) && cam.sh) ctx.translate(cam.sh, cam.sh * .5);
    const cust = HK.plate && HK.plate(s);
    if (cust) cust(ctx, s, t, d, sz, cam, sp, API);
    else drawLoc(ctx, s.loc, s, t, d, sz, cam, sp, snapWrap, settleDur);
    ctx.restore();
    if (!/^T-/.test(s.loc) && !(HK.noAmbient && HK.noAmbient(s))) ambient(ctx, s, t);
    events(ctx, s, t, d, cam);
    const ovl = HK.over && HK.over(s); if (ovl) ovl(ctx, s, t, d, API);
    // подписи в нижней трети: на слове своей части события (или доля d)
    const lt = LOWER[s.n]; if (lt) lt.forEach(([name, role, at0], i) => { const at = HK.final && LOWER_FIN[s.n] ? LOWER_FIN[s.n][i] : at0, a0 = at == null ? partTime(s, name.toUpperCase(), d * .2) : at * d;   // ревью 1 #179: финал — LOWER_FIN
      const wl = s.whip && !lt[i + 1] && s.whip.t > a0, u = wl ? inOutExpo((t - s.whip.t + .1) / .22) : 0;   // подпись до вип-пана уезжает с героем
      let ax = 110, point = null;
      if (HK.final && HK.lowerAt && t >= a0) { const A = HK.lowerAt(s, name, t); if (A) { ax = A.x; point = A.point; } else stub('lower-third', s, name); }   // якорь к герою (S14)
      if (u < 1) T.lowerThird(ctx, t, { name, role, at: a0 - 1.8, x: ax - u * W * 1.1, point, out: lt[i + 1] ? ((HK.final && LOWER_FIN[s.n] ? LOWER_FIN[s.n][i + 1] : lt[i + 1][2]) ?? .6) * d - .1 : null }); });
    const noYr = HK.final && HK.skipProp && HK.skipProp(s, 'lower:@year');   // финал: глава рисует подпись места сама (SKIP_PROPS плана ловит 'lower:@year'; NOPROP её не ловит)
    const yearAt = () => (HK.final && YEAR_AT_FIN[s.n] != null ? YEAR_AT_FIN[s.n] : partTime(s, YEAR[s.n], 0));   // ревью 1 #141: финал — на своём слове   // финал: своё время подписи (держится >= 1.5 с)
    if (YEAR[s.n] && HK.final && !noYr) { const a0 = yearAt(); if (t >= a0) { ctx.save(); ctx.font = `bold 60px 'Courier New', monospace`;   // финал (S15): тёмная подложка — читается на светлом окне
      const tw = Math.min(W - 180, ctx.measureText(YEAR[s.n]).width), a = clamp((t - a0) / .2); ctx.fillStyle = `rgba(8,6,12,${(.72 * a).toFixed(3)})`; ctx.beginPath(); ctx.roundRect(62, 140 - 57, tw + 56, 75, 10); ctx.fill();
      ctx.fillStyle = `rgba(242,169,78,${(.9 * a).toFixed(3)})`; ctx.fillRect(62, 140 - 57, 8, 75); ctx.restore(); } }
    if (YEAR[s.n] && !noYr) { const a0 = yearAt(); ctx.save(); ctx.font = `bold 60px 'Courier New', monospace`; ctx.fillStyle = 'rgba(241,230,204,.92)';
      if (t >= a0) { ctx.globalAlpha = clamp((t - a0) / .15); ctx.shadowColor = '#000'; ctx.shadowBlur = 12; ctx.fillText(YEAR[s.n], 90, 140, W - 220); } ctx.restore(); }   // FIX_1: целиком, без печати по буквам
  }
  // FIX_1 L005: шаблон по типу loc — для плана-шаблона и для вставки шаблона в сцену (stage.js: экран, календарь на стене, газета в руках — API.tpl)
  function drawLoc(ctx, loc, s, t, d, sz, cam, sp, snapWrap, settleDur) {
    switch (loc) {
      case 'T-card': snapWrap(() => {   // FIX_1: карточка-цитата с плавным наездом (не стоп-кадр)
        const [q, att] = cardText(s), len = q.length;
        const size = len > 60 ? 64 : len > 40 ? 76 : 96, cps = Math.max(15, len / Math.max(.3, d * .6 - .2));
        const last = (q.match(/([A-Za-z']+)[^A-Za-z']*$/) || [])[1];
        const dB = HK.final ? Math.min(Math.max(.5, len / 28), Math.max(d * .3, Math.min(d * .6, d - 1.3))) : d * .6;   // FIX_1: печать с 0.1 с, быстро — без пустой карточки   // финал (С16): текст целиком на экране ≥ 1.3 с до склейки
        const rw = HK.final ? s.event.match(/на «([^»]+)» слово краснеет/) : null;   // финал: «на «evil» слово краснеет» (#132)
        const red = rw ? { word: rw[1], at: partTime(s, 'краснеет', d * .6) } : null;
        T.blackCard(ctx, t, { text: q, dur: 1e6, doneBy: dB / 1e6, at: HK.final ? .1 : .2, cps: HK.final ? Math.max(15, len / Math.max(.3, dB - .1)) : cps, size, underline: last, red });
        if (att) { ctx.save(); ctx.globalAlpha = clamp((t - (HK.final ? Math.min(.3, d * .45) : d * .45)) / .2); ctx.font = "bold 36px 'Courier New', monospace"; ctx.letterSpacing = '6px'; ctx.textAlign = 'center';
          ctx.fillStyle = '#f2a94e'; ctx.fillText('— ' + att, W / 2, H * .82, W - 200); ctx.restore(); }
      }); break;
      case 'T-title': {
        const name = /название ролика/.test(s.framing) ? ((s.event.match(/название «([^»]+)»/) || [])[1] || '') : '';
        if (name) {                                       // название ролика: одна строка, кегль под ширину; на «Evil» — красная печать
          ctx.save(); ctx.font = "600 100px 'Bodoni Moda', 'Bodoni MT', Georgia, serif"; ctx.letterSpacing = '4px'; const size = Math.min(110, 100 * (W * .74) / ctx.measureText(name).width); ctx.restore();
          T.chapterTitle(ctx, t, { label: '', title: name, dur: d, at: .03, size, sweepAt: d * .55, fast: true });
        } else {                                          // титр главы: кегль 132, длинное название ужимается по ширине
          ctx.save(); ctx.font = "600 132px 'Bodoni Moda', 'Bodoni MT', Georgia, serif"; ctx.letterSpacing = '4px'; const size = Math.min(132, 132 * (W * .72) / ctx.measureText(s.chTitle).width); ctx.restore();
          // финал: события титра из шотлиста — «буквы полупрозрачные, как призрак» (#148), «буквы краснеют» (#102), «две двери захлопываются» (#28)
          const fx = HK.final ? { ghost: /полупрозрачн|призрак/.test(s.event) ? .42 : 0, redAt: /буквы краснеют/.test(s.event) ? d * .5 : undefined,
            doors: /двери.*захлопыва/.test(s.event) ? { at: d * .62 } : undefined } : {};
          T.chapterTitle(ctx, t, { label: `CHAPTER ${s.ch}`, title: s.chTitle, dur: d, at: .03, size, sweepAt: fx.ghost ? 99 : d * .55, ...fx });
        }
        break;
      }
      case 'T-number': snapWrap(() => numberShot(ctx, s, t, d)); break;
      case 'T-map': snapWrap(() => { const mc = MAPS[s.n](d, s, t); if (mc.globe) globeShot(ctx, s, t, d, mc); else T.map(ctx, t, { dur: d, ...mc }); }); break;   // L005: глобус ядра (Ливия, Швейцария, Англия)
      case 'T-object': snapWrap(() => objectShot(ctx, s, t, d)); break;
      case 'T-board': snapWrap(() => T.board(ctx, t, { dur: d, ...(HK.final ? { stringsUnder: true } : {}), ...boardConf(s, t, d) })); break;
      case 'T-doc': snapWrap(() => { const dc = DOCS[s.n](d, s, t); T.document(ctx, t, { dur: settleDur, ...(HK.final ? { page: .8, redact: 'faint', size: 40, safe: true, stampFit: true } : {}), ...dc });
        if (HK.final && dc.stampOwn) docStamp(ctx, dc, t, settleDur); }); break;   // FIX_2_core (#85): длинный штамп — крупно, в несколько строк
      case 'T-xpost': (HK.final ? f => f() : snapWrap)(() => { const c = XPOSTS[s.n](d, s, t);   // FIX_2 #227: без доп. наезда, карточка в безопасной зоне   // финал: аватар — рисунок Маска, без метки POST, наезд на строку на ударном слове
        T.xpost(ctx, t, { author: 'DONALD J. TRUMP', tag: 'TRUTH SOCIAL', dur: d, ...(HK.final ? { tag: '', avatar: trumpAvatar, pushSafe: 70, push: c.push ?? (c.marks?.length ? true : c.focus ? [{ str: c.focus, at: s.snap ?? d * .5 }] : null) } : {}), ...c }); }); break;
      case 'T-wheel': snapWrap(() => wheelShot(ctx, s, t, d, cam)); break;
      case 'T-arch': snapWrap(() => archShot(ctx, s, t, d)); break;
      case 'T-phone': snapWrap(() => { const pc = PHONES[s.n](d, s, t); T.phone(ctx, t, { dur: d, ...pc }); if (pc.chart) phoneChart(ctx, pc.chart, t); }); break;
      case 'T-scale': snapWrap(() => T.scale(ctx, t, { dur: d, ...(HK.final ? { cradle: true } : {}), ...SCALES[s.n](d, s, t) })); break;   // финал: груз в чаше между стропами
      case 'T-chart': if (HK.final) { const cc = CHARTS[s.n](d, s, t); T.chart(ctx, t, { dur: d, titleIn: true, ...cc }); barsFin(ctx, cc, t, d); } else snapWrap(() => T.chart(ctx, t, { dur: d, ...CHARTS[s.n](d, s, t) })); break;   // FIX_1: без доп. наезда — подписи в кадре
      case 'T-year': snapWrap(() => T.year(ctx, t, { dur: d, ...YEARS[s.n](d, s, t) })); break;
      case 'T-split': splitShot(ctx, s, t, d, cam); break;
      default: if (s.loc.startsWith('3D-')) threeD(ctx, s, t, d, sz, cam, sp); else plate(ctx, s, t, d, sz, cam, sp);
    }
  }
  // переходы (conf.js TRANS) + засвет перед титром главы
  const IDX = new Map(timing.shots.map((x, i) => [x.n, i]));
  const prevOf = s => timing.shots[IDX.get(s.n) - 1], nextOf = s => timing.shots[IDX.get(s.n) + 1];
  // ---------- смаз движения всего кадра (вип-пан, наезд-удар): среднее N сдвинутых копий ОДНОГО кадра, шаг ≤ 6 px ----------
  const SMB = {};
  function sbuf(k) { let c = SMB[k]; if (!c) { c = document.createElement('canvas'); c.width = W; c.height = H; SMB[k] = c; }
    const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; x.clearRect(0, 0, W, H); return [c, x]; }
  function smearInto(ctx, src, len, zoom = 0) {
    const N = Math.max(2, Math.min(48, Math.ceil(Math.max(len, zoom * W) / 6))), [a, ax] = sbuf('acc');
    ax.fillStyle = '#000'; ax.fillRect(0, 0, W, H); ax.drawImage(src, 0, 0);
    for (let i = 0; i < N; i++) { const k = i / (N - 1) - .5; ax.globalAlpha = 1 / (i + 2);
      if (zoom) { const z = 1 + zoom * (k + .5); ax.setTransform(z, 0, 0, z, W / 2 * (1 - z), H / 2 * (1 - z)); ax.drawImage(src, 0, 0); ax.setTransform(1, 0, 0, 1, 0, 0); }
      else { const o = Math.round(k * len); ax.drawImage(src, o, 0);
        if (o > 0) ax.drawImage(src, 0, 0, 1, H, 0, 0, o, H); else if (o < 0) ax.drawImage(src, W - 1, 0, 1, H, W + o, 0, -o, H); } }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(a, 0, 0); ctx.restore();
  }
  const whipLen = u => W * (.06 + .1 * Math.sin(Math.PI * clamp(u)));
  const whipU = (s, t) => (s.whip ? inOutExpo((t - s.whip.t + .1) / WHIP_DUR) : null);
  function shot(ctx, s, t) {
    LBL.length = 0;
    const d = s.dur, tr = TRANS[s.n], pv = prevOf(s), wu = whipU(s, t);
    if (tr === 'zoom' && t < .3) {
      const u = outExpo(t / .3), z = lerp(1.4, 1, u), [b, bx] = sbuf('zoomSrc');
      bx.save(); bx.translate(W / 2, H / 2); bx.scale(z, z); bx.translate(-W / 2, -H / 2); content(bx, s, t); bx.restore();
      smearInto(ctx, b, 0, .18 * (1 - u));
    } else if ((tr === 'wipe' || tr === 'whip') && pv && t < (tr === 'whip' ? .2 : .27)) {
      const u = inOutExpo(t / (tr === 'whip' ? .2 : .27));
      if (tr === 'wipe') {
        ctx.save(); content(ctx, pv, pv.dur - .001); ctx.restore();
        ctx.save(); ctx.beginPath(); ctx.rect(W * (1 - u), 0, W, H); ctx.clip(); ctx.translate(W * (1 - u), 0); content(ctx, s, t); ctx.restore();
        ctx.fillStyle = '#f2a94e'; ctx.fillRect(W * (1 - u) - 6, 0, 12, H);
      } else {
        const [a, ax] = sbuf('whA'), [b, bx] = sbuf('whB'), [st, sx] = sbuf('whS');
        content(ax, pv, pv.dur - .001); content(bx, s, t); sx.drawImage(a, -W * u, 0); sx.drawImage(b, W * (1 - u), 0);
        smearInto(ctx, st, whipLen(u));
      }
    } else if (wu != null && wu > 0 && wu < 1) { const [b, bx] = sbuf('whSrc'); content(bx, s, t); smearInto(ctx, b, whipLen(wu)); }
    else content(ctx, s, t);
    const nx = nextOf(s);
    if (nx && TRANS[nx.n] === 'white' && t > d - .3) { ctx.fillStyle = `rgba(255,252,240,${HK.final ? (t > d - 2 / 30 ? 1 : 0) : clamp((t - (d - .25)) / .25)})`; ctx.fillRect(0, 0, W, H); }   // финал (S11): до чистого белого за 3 кадра до склейки
    if (tr === 'white' && t < .3) { ctx.fillStyle = `rgba(255,252,240,${HK.final ? (t < 1 / 30 ? 1 : 0) : 1 - clamp(t / .3)})`; ctx.fillRect(0, 0, W, H); }
    if (tr === 'flash' && t < .2) { ctx.fillStyle = `rgba(255,255,255,${.95 * (1 - t / .2)})`; ctx.fillRect(0, 0, W, H); }
    debugStrip(ctx, s);
    if (opt.sheet === '1') sheetLabel(ctx, s);
  }
  // жизнь в кадре: пыль в свете (без модуляции яркости всего кадра — правило против мерцания, stickman-noir §7)
  function ambient(ctx, s, t) {
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 46; i++) { const sp = .3 + ((i * 37) % 70) / 100, ph = i * 1.7;
      const x = (((i * .6180339 + t * .012 * sp) % 1) * W + Math.sin(t * .7 * sp + ph) * 20), y = ((((i * .7548776) - t * .02 * sp) % 1 + 1) % 1) * H;
      ctx.fillStyle = `rgba(255,214,150,${(.18 + .25 * Math.abs(Math.sin(t * 1.3 * sp + ph))).toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, 1.5 + (i % 4), 0, 6.283); ctx.fill(); }
    ctx.restore();
  }
  // события плана (колонка «событие»): части через «;». Часть «на «слово» …» встаёт на время слова (s.ev), остальные — в свободные
  // слоты. Текст в «КАПСЕ» — вещь в кадре: табличка, мел или штамп (до конца плана); прочее — заметка о действии внизу справа.
  const TECH = /^(начало|конец)\s*—|перемотк|вип-пан со смазом$|^стоп\b/;
  const CAPS = /«([^»]*[A-Z0-9$%·:][^»]*)»/g;
  const evCache = new Map();
  function evList(s, d) {
    if (evCache.has(s)) return evCache.get(s);
    const out = [];
    if (!/^T-(card|title)$/.test(s.loc)) {
      const parts = s.event.split(/;\s*/).map((x, i) => ({ x: x.trim(), i })).filter(p => p.x && !TECH.test(p.x));
      const byP = new Map((s.ev || []).map(e => [e.p, e.t]));
      const t1 = s.snap != null ? s.snap + .35 : Math.max(.45, d * .42), slots = [t1, d * .78];
      const timed = parts.filter(p => byP.has(p.i)).map(p => ({ ...p, t: byP.get(p.i) }));
      for (const p of parts.filter(p => !byP.has(p.i))) {
        while (slots.length && timed.some(q => Math.abs(q.t - slots[0]) < .5)) slots.shift();
        if (!slots.length) break; timed.push({ ...p, t: /^(с первого кадра|слева|справа|обе|четыре|на доске|надпись)/.test(p.x) ? 0 : slots.shift() });
      }
      const seen = new Set();
      for (const p of timed.sort((a, b) => a.t - b.t)) {
        if (p.t > d - .15 || seen.has(p.x)) continue; seen.add(p.x);
        const trig = new Set([...p.x.matchAll(/на (?:каждое |втором |)«([^»]+)»/g)].map(m => m[1]));   // слово-триггер «на «X.AI»» — не вещь
        const quotes = [...p.x.matchAll(CAPS)].map(m => m[1]).filter(q => !trig.has(q) && /[A-Z]{2,}|\$|\d%|\d{4}|^[A-Z][a-z]+\.? \d/.test(q) && !/^[a-z]/.test(q));
        const kind = /штамп|печать|трафарет/.test(p.x) ? 'stamp' : /мелом|маркером|маркер пишет|пишет|дописыва|печатается|впечатыва|пишется/.test(p.x) ? 'chalk' : 'plaque';
        const note = p.x.replace(/^на «[^»]+»\s*[—:-]?\s*/, '');
        out.push({ t: p.t, note: note.charAt(0).toUpperCase() + note.slice(1), quotes, kind, timed: byP.has(p.i) });
      }
    }
    evCache.set(s, out); return out;
  }
  function eventTimes(s, d) {
    const a = evList(s, d).filter(e => !HK.final || e.timed).map(e => e.t);   // финал: толчок только на событии со своим словом (без дрожи на «слотах»)
    if (s.whip && s.whip.t + .35 < d - .15 && !a.some(x => Math.abs(x - s.whip.t - .35) < .4)) a.push(s.whip.t + .35);
    return a;
  }
  const CONF = { 'T-number': NUMBERS, 'T-doc': DOCS, 'T-map': MAPS, 'T-board': BOARDS, 'T-split': SPLITS, 'T-xpost': XPOSTS, 'T-phone': PHONES, 'T-scale': SCALES, 'T-chart': CHARTS, 'T-year': YEARS, 'T-wheel': WHEELS, 'T-arch': ARCHES };
  const ctCache = new Map();
  const confText = s => { if (ctCache.has(s.n)) return ctCache.get(s.n); let r = '';
    try { const c = CONF[s.loc]?.[s.n]; if (c) r = JSON.stringify(c(s.dur, s, s.dur)).toUpperCase(); } catch { r = ''; }
    for (const [nm, role] of LOWER[s.n] || []) r += ' ' + (role ? `${nm} — ${role}` : nm).toUpperCase();
    if (YEAR[s.n]) r += ' ' + YEAR[s.n].toUpperCase();
    ctCache.set(s.n, r); return r; };
  // FIX_3_core: крупная строка под цифрой T-number (впечатывается на своём слове)
  function bigLine(ctx, q, y, u) { if (u < 0) return; const k = clamp(u / .25); ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, y); const sc = lerp(1.25, 1, outBack(k)); ctx.scale(sc, sc);
    ctx.font = "800 68px Bahnschrift, 'Segoe UI', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '6px';
    if (HK.final) { const fw = ctx.measureText(q).width; if (fw > LINE_MAXW_FIN) { ctx.font = `800 ${Math.max(38, Math.floor(68 * LINE_MAXW_FIN / fw))}px Bahnschrift, 'Segoe UI', sans-serif`; ctx.letterSpacing = '4px'; } }   // ревью 1 #161: кегль под ширину, а не сжатие
    ctx.lineWidth = 10; ctx.strokeStyle = '#0b0910'; ctx.strokeText(q, 0, 0, HK.final ? LINE_MAXW_FIN : W - 200); ctx.fillStyle = '#f1e6cc'; ctx.fillText(q, 0, 0, HK.final ? LINE_MAXW_FIN : W - 200); ctx.letterSpacing = '0px'; ctx.restore(); }
  // FIX_3_core: листок отрывного календаря с надписью (T-scale «2 WEEKS»)
  function calCard(ctx, q, x, y, u) { if (u < 0) return; const k = outBack(clamp(u / .3)), w = 300, h = 220; ctx.save(); ctx.translate(x, y + (1 - k) * -60); ctx.globalAlpha = clamp(u / .15); ctx.rotate(-.04);
    ctx.fillStyle = 'rgba(2,3,8,.45)'; ctx.fillRect(-w / 2 + 10, 12, w, h); ctx.fillStyle = '#f2ead6'; ctx.fillRect(-w / 2, 0, w, h); ctx.fillStyle = '#b8322a'; ctx.fillRect(-w / 2, 0, w, 56);
    ctx.strokeStyle = '#0b0910'; ctx.lineWidth = 5; ctx.strokeRect(-w / 2, 0, w, h); ctx.fillStyle = '#d8d0bc'; for (const dx of [-80, 80]) { ctx.beginPath(); ctx.arc(dx, 4, 10, 0, 6.283); ctx.fill(); ctx.stroke(); }
    const m = q.match(/^(\S+)\s+(.*)$/) || [q, q, '']; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#231a14'; ctx.font = "800 96px Bahnschrift, 'Segoe UI', sans-serif"; ctx.fillText(m[1], 0, 116, w - 30);
    ctx.font = "800 40px Bahnschrift, 'Segoe UI', sans-serif"; ctx.fillText(m[2], 0, 186, w - 30); ctx.restore(); }
  // FIX_3_core: вещи события T-number, которых нет в шаблоне (тот же отбор, что в events) — для второй строки под цифрой
  const nxCache = new Map();
  function numExtras(s, d) { if (nxCache.has(s.n)) return nxCache.get(s.n); const ct = confText(s), nz = x => String(x).toUpperCase().replace(/[^A-Z0-9$%]/g, ''), ctN = nz(ct), out = [];
    for (const e of evList(s, d)) for (const q of e.quotes.slice(0, 2)) if (!ctN.includes(nz(q)) && !(HK.skipProp && HK.skipProp(s, q))) out.push({ q, t: e.t });
    nxCache.set(s.n, out); return out; }
  function events(ctx, s, t, d, cam) {
    const ev = evList(s, d); if (!ev.length) return;
    const ct = confText(s), props = [];
    const nz = x => String(x).toUpperCase().replace(/[^A-Z0-9$%]/g, ''), ctN = nz(ct);
    if (HK.final && s.loc.startsWith('3D-') && /восемь рядов из десяти/.test(s.event)) { const e8 = ev.find(e => /восемь/.test(e.note)); if (e8 && t >= e8.t) {   // FIX_1 #88: доля поверх 3D
      const k = outBack(clamp((t - e8.t) / .25)); ctx.save(); ctx.translate(W / 2, H * .17); ctx.scale(k, k); ctx.font = "800 96px Bahnschrift, 'Segoe UI', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const w = ctx.measureText('8 / 10').width + 90; ctx.fillStyle = 'rgba(8,6,12,.82)'; ctx.beginPath(); ctx.roundRect(-w / 2, -70, w, 140, 14); ctx.fill(); ctx.strokeStyle = '#5dff9a'; ctx.lineWidth = 5; ctx.stroke();
      ctx.fillStyle = '#5dff9a'; ctx.fillText('8 / 10', 0, 4); ctx.restore(); } }
    const inConf = q => (HK.final && ctN.includes(nz(q))) || [q, ...q.split(' — ')].some(x => ct.includes(x.toUpperCase()) || ct.includes(JSON.stringify(x).slice(1, -1).toUpperCase())) && q.split(' — ').every(x => ct.includes(JSON.stringify(x).slice(1, -1).toUpperCase()));
    const own = HK.final ? TPL_OWN[s.loc] : null;   // FIX_3_core: надпись рисует сам шаблон (ступица колеса, замковый камень) — ярлык ядра не дублирует
    for (const e of ev) for (const q of e.quotes.slice(0, 2)) if (!inConf(q) && !(own && own.test(q.trim()))) props.push({ e, q });   // уже есть на шаблоне (целиком или частями через « — ») — не дублируем
    // вещи в кадре: стопкой сверху по центру (на шаблоне цифры и документа — справа), каждая со своего слова до конца плана
    // финал: на 3D-планах вещи события рисует сама сцена (таблички, табло DAY, счётчик) — плашка ядра поверх 3D не нужна (ревью 1: #85 #248 #307)
    const shown = HK.final && s.loc.startsWith('3D-') ? [] : props.filter(p => t >= p.e.t && !(HK.skipProp && HK.skipProp(s, p.q)));
    const side = /^T-(doc|number|xpost|phone)$/.test(s.loc), px = s.loc === 'T-doc' ? W * .835 : s.loc === 'T-number' ? W * .8 : side ? W * .84 : W / 2, py = s.loc === 'T-number' ? H * .4 : H * .1;   // FIX_1: таблички — верхняя полоса (не на лицах)
    if (HK.final && s.loc === 'T-number' && NUMBERS[s.n] && NUMBERS[s.n](d, s, d).sub) { return evTail(ctx, s, t, d, ev); }   // FIX_3_core (#2): строку рисует numberShot под цифрой
    if (HK.final && s.loc === 'T-scale') { const cal = shown.filter(p => /WEEK|DAY|MONTH/.test(p.q)); cal.forEach(p => calCard(ctx, p.q, W / 2, H * .13, t - p.e.t)); shown.splice(0, shown.length, ...shown.filter(p => !cal.includes(p))); }   // #137: «2 WEEKS» — листок календаря, не ярлык
    shown.forEach((p, k) => { stub('prop', s, p.q); const onObj = p.e.kind === 'stamp' && /^L/.test(s.loc), yy = onObj ? H * .62 : py + (k % 4) * 124;   // FIX_1: штамп — на предмете
      prop(ctx, p.q, p.e.kind, px, yy, t - p.e.t, side ? 560 : W - 240); });
    evTail(ctx, s, t, d, ev);
  }
  function evTail(ctx, s, t, d, ev) {
    const nb = s.event.match(/номер «(\d\/\d)»/); if (nb) {   // FIX_1: номер пункта списка обещаний — крупный значок в углу
      const k = outBack(clamp(t / .25)); ctx.save(); ctx.translate(W - 190, 150); ctx.scale(k, k); ctx.fillStyle = 'rgba(8,6,12,.82)'; ctx.beginPath(); ctx.arc(0, 0, 82, 0, 6.283); ctx.fill();
      ctx.strokeStyle = '#f2a94e'; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = '#f1e6cc'; ctx.font = "800 64px Bahnschrift, 'Segoe UI', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(nb[1], 0, 4); ctx.restore(); }   // вещь ядра поверх кадра — в финале флаг (С7)
    let cur = null; for (const e of ev) if (t >= e.t) cur = e;
    if (cur && !HK.final && opt.sheet !== '1') note(ctx, cur.note, t - cur.t);
    const lampOwn = HK.final && HK.lamp && HK.lamp(s);      // финал: лампу ставит постановка (её свет и ореол) — ядро не темнит кадр
    for (const e of ev) if (/лампа (мигает|вздрагивает|щёлкает)|свет мигает/.test(e.note)) { if (HK.final) { if (!lampOwn) stub('lamp', s, e.note); } else lampFlicker(ctx, t - e.t); }
    if (/лампа гаснет/.test(s.event) && !lampOwn) {         // на слове своей части; «одна лампа» — только притухание, не темнота
      const parts = s.event.split(/;\s*/), p = parts.findIndex(x => /лампа гаснет/.test(x)), one = /одна лампа/.test(s.event);
      if (HK.final) { stub('lamp', s, 'лампа гаснет'); const u = t - evT(s, p, d * .6); if (u > 0) { ctx.save(); ctx.fillStyle = `rgba(4,3,8,${((one ? .3 : .8) * inOutCubic(clamp(u / .45))).toFixed(3)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); } }   // плавно, без щелчка-провала (S11)
      else lampOff(ctx, t, evT(s, p, d * .6), one ? .3 : .93);
    }
    if (/(лампы|стеллажи) гаснут|гаснут ряд/.test(s.event)) { const p0 = s.event.split(/;\s*/).findIndex(x => /гаснут/.test(x)), u = t - evT(s, p0, d * .4);   // FIX_1: свет гаснет рядами
      if (u > 0) { const k = clamp(u / .9); ctx.save(); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgba(3,4,10,${(.75 * k).toFixed(3)})`); g.addColorStop(1, `rgba(3,4,10,${(.45 * k * k).toFixed(3)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); } }
    const fl = /вспышк|затвор|flash|фотограф|селфи/i.test(s.event + s.framing) && !/фоторамк|без вспыш/.test(s.event);
    const flh = HK.flash ? HK.flash(s) : null;
    if (flh ?? fl) flash(ctx, W * .62, H * .38, t, s.snap ?? d * .45);
  }
  function wrapT(ctx, text, maxW) { const w = text.split(' '), out = []; let line = '';
    for (const x of w) { const tt = line ? line + ' ' + x : x; if (ctx.measureText(tt).width > maxW && line) { out.push(line); line = x; } else line = tt; }
    if (line) out.push(line); return out; }
  function note(ctx, text, u) {            // заметка о действии внизу справа (только аниматик)
    const k = u >= .2 ? 1 : outBack(u / .2);
    ctx.save(); ctx.font = "600 26px 'Segoe UI', sans-serif"; let lines = wrapT(ctx, text, 560);
    if (lines.length > 2) { lines = lines.slice(0, 2); lines[1] = lines[1].replace(/\s*\S*$/, '') + '…'; }
    const w = Math.max(...lines.map(l => ctx.measureText(l).width)) + 36, h = 18 + lines.length * 34, x = W - 36 - w, y = H - 46 - h;
    ctx.translate(x + w, y + h); ctx.scale(k, k); ctx.translate(-w, -h);
    ctx.fillStyle = 'rgba(14,10,8,.82)'; ctx.strokeStyle = '#f2a94e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(0, 0, w, h, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f6e7c8'; ctx.textBaseline = 'top'; lines.forEach((l, i) => ctx.fillText(l, 18, 10 + i * 34)); ctx.restore();
  }
  function prop(ctx, q, kind, x, y, u, maxW = W - 120) {     // вещь в кадре: штамп (красный, с ударом), мел/маркер, табличка
    ctx.save(); ctx.translate(x, y);
    if (kind === 'stamp') {
      const k = u < .17 ? lerp(1.7, 1, outCubic(u / .17)) : 1; ctx.rotate(-.09); ctx.scale(k, k); ctx.globalAlpha = clamp(u / .08);
      ctx.font = "900 80px Bahnschrift, 'Arial Black', sans-serif"; const w = Math.min(maxW, ctx.measureText(q).width + 60);
      ctx.fillStyle = 'rgba(245,238,222,.55)'; ctx.fillRect(-w / 2, -58, w, 116); ctx.strokeStyle = '#d0302a'; ctx.lineWidth = 10; ctx.strokeRect(-w / 2, -58, w, 116); ctx.fillStyle = '#d0302a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(q, 0, 5, w - 30);
    } else if (kind === 'chalk') {
      const n = Math.ceil(q.length * clamp(u / .5)); ctx.rotate(-.03); ctx.font = "700 60px 'Segoe Print', 'Comic Sans MS', cursive"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(0,0,0,.45)'; const w = Math.min(maxW, ctx.measureText(q).width + 40); ctx.beginPath(); ctx.roundRect(-w / 2, -44, w, 88, 10); ctx.fill();
      ctx.fillStyle = '#f7f3ea'; ctx.fillText(q.slice(0, n), 0, 2, w - 30);
    } else {
      const k = u >= .2 ? 1 : outBack(u / .2); ctx.scale(k, k); ctx.font = "800 52px 'Courier New', monospace"; const w = Math.min(maxW, ctx.measureText(q).width + 64);
      ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 16; ctx.fillStyle = '#efe4c8'; ctx.beginPath(); ctx.roundRect(-w / 2, -48, w, 96, 6); ctx.fill(); ctx.shadowBlur = 0;
      ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = '#1c140c'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(q, 0, 3, w - 30);
    }
    ctx.restore();
  }
  function flash(ctx, x, y, t, t0, k = 1) {
    const u = (t - t0) / (3 / 30); if (u < 0 || u > 1) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 0, x, y, 900); g.addColorStop(0, `rgba(255,255,255,${.95 * k * (1 - u)})`); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.fillStyle = `rgba(255,255,255,${.35 * k * (1 - u)})`; ctx.fillRect(0, 0, W, H); ctx.restore();
  }
  function lampOff(ctx, t, t0, amax = .93) {          // лампа гаснет: щелчок-провал, затем темнота (до amax) за 0.35 с
    const u = t - t0; if (u < 0) return; const a = (u < .06 ? .5 : u < .12 ? .15 : Math.min(.93, .15 + (u - .12) / .35 * .78)) * amax / .93;
    ctx.save(); ctx.fillStyle = `rgba(4,3,8,${a})`; ctx.fillRect(0, 0, W, H); ctx.restore();
  }
  function lampFlicker(ctx, u) {          // одно плавное притухание света за 0.35 с (не «пила»)
    if (u < 0 || u > .35) return; const a = .16 * Math.sin(Math.PI * u / .35);
    ctx.save(); ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.fillRect(0, 0, W, H); ctx.restore();
  }
  // ---------- вещи на плейтах (заглушки, без текста кроме цитат шотлиста) ----------
  function screenFrame(ctx) {             // монитор/экран/ноутбук крупно: рамка
    ctx.save(); ctx.fillStyle = '#0d0f14'; ctx.strokeStyle = '#2e3340'; ctx.lineWidth = 14; ctx.beginPath(); ctx.roundRect(W * .2, H * .1, W * .6, H * .62, 22); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(80,160,220,.16)'; ctx.fillRect(W * .2 + 20, H * .1 + 20, W * .6 - 40, H * .62 - 40); ctx.restore();
  }
  function printout(ctx, s, t, d, sz) {   // распечатка поста «evil» (ведущий): лист с серыми строками и красным словом evil
    const near = sz === 'ins' || sz === 'xcu' || sz === 'cu', sc = sz === 'xcu' ? 2.2 : near ? 1.1 : .42, x = near ? W * .5 : W * .6, y = near ? H * .5 : H * .62;
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.rotate(-.04);
    ctx.fillStyle = 'rgba(2,3,8,.5)'; ctx.fillRect(-260 + 14, -330 + 18, 520, 660); ctx.fillStyle = '#efe7d6'; ctx.fillRect(-260, -330, 520, 660); ctx.strokeStyle = '#0b0910'; ctx.lineWidth = 4; ctx.strokeRect(-260, -330, 520, 660);
    for (let i = 0; i < 7; i++) { ctx.fillStyle = 'rgba(35,26,20,.45)'; ctx.fillRect(-210, -250 + i * 56, i === 6 ? 200 : 420, 18); }
    ctx.font = "800 64px Bahnschrift, sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#c8312b'; ctx.fillText('evil', 60, 190);
    if (/обводит/.test(s.event)) { const k = clamp((t - (s.snap ?? d * .5)) / .5); if (k > 0) { ctx.strokeStyle = '#c8312b'; ctx.lineWidth = 9; ctx.beginPath(); ctx.ellipse(60, 190, 110, 60, 0, -1.6, -1.6 + 6.283 * k); ctx.stroke(); } }
    ctx.restore();
  }
  function hostKey(ctx, t, big) {          // латунный ключ L001 в сейфе ведущего
    const kx = big ? W * .52 : W * .78, ky = big ? H * .5 : H * .42, sc = big ? 1.6 : .7;
    ctx.save(); ctx.translate(kx, ky); ctx.scale(sc, sc); ctx.rotate(-.5 + .08 * Math.sin(t * 2)); ctx.fillStyle = '#d4a548'; ctx.strokeStyle = '#7a5418'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(-120, 0, 52, 0, 6.283); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#2a1a0a'; ctx.beginPath(); ctx.arc(-120, 0, 20, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#d4a548'; ctx.fillRect(-70, -12, 220, 24); ctx.strokeRect(-70, -12, 220, 24); ctx.fillRect(110, 12, 20, 34); ctx.fillRect(140, 12, 14, 24); ctx.restore();
  }
  // T-wheel: колесо-оргсхема (к#71–77). conf WHEELS: { lit, spin, roll, hands, signs: [{ text, at }], threads, boxes, banks }
  function wheelShot(ctx, s, t, d, cam) {
    const c = WHEELS[s.n] ? WHEELS[s.n](d, s, t) : {};
    wallBg(ctx, t);
    const rollU = c.roll != null && t > c.roll ? t - c.roll : 0, cx = W / 2 + (rollU ? Math.min(W * .3, rollU * rollU * 500) : 0), cy = H * .52, R = H * .36;
    const ang = (c.spin != null && t > c.spin ? (t - c.spin) * 2.2 : 0) + rollU * 6 + t * .05;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
    ctx.strokeStyle = '#8a7a5a'; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(0, 0, R, 0, 6.283); ctx.stroke();
    const lit = c.lit != null && t >= c.lit, flashS = c.flash != null ? clamp((t - c.flash) / .4) : 0;
    for (let i = 0; i < 60; i++) { const a = i / 60 * 6.283, x = Math.cos(a) * R, y = Math.sin(a) * R;
      ctx.strokeStyle = flashS > 0 && flashS < 1 ? `rgba(120,255,160,${(.9 - .6 * flashS).toFixed(3)})` : 'rgba(190,175,140,.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(x * .94, y * .94); ctx.stroke();
      const on = lit && (t - c.lit) * 60 > i; ctx.fillStyle = on ? '#5dff9a' : '#3a3428'; ctx.beginPath(); ctx.arc(x, y, 13, 0, 6.283); ctx.fill();
      if (c.banks && t >= c.banks + i * .01 && i % 5 === 0) { ctx.fillStyle = '#e7a0b0'; ctx.beginPath(); ctx.ellipse(x * 1.12, y * 1.12, 26, 20, 0, 0, 6.283); ctx.fill(); } }
    ctx.restore();
    if (c.threads != null && t >= c.threads) { const k = clamp((t - c.threads) / .6); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283;
      ctx.strokeStyle = '#c8312b'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * W * .5, cy + Math.sin(a) * H * .6); ctx.lineTo(lerp(cx + Math.cos(a) * W * .5, cx, k), lerp(cy + Math.sin(a) * H * .6, cy, k)); ctx.stroke(); } }
    if (c.boxes != null && t >= c.boxes) for (let i = 0; i < 6; i++) { const k = clamp((t - c.boxes - i * .12) / .8), a = i / 6 * 6.283;
      const x = lerp(cx + Math.cos(a) * W * .45, cx + Math.cos(a) * 90, k), y = lerp(cy + Math.sin(a) * H * .5, cy + Math.sin(a) * 90, k); ctx.fillStyle = '#b88a4a'; ctx.fillRect(x - 30, y - 24, 60, 48); }
    ctx.fillStyle = '#121014'; ctx.beginPath(); ctx.arc(cx, cy, 110, 0, 6.283); ctx.fill(); ctx.strokeStyle = '#d4a548'; ctx.lineWidth = 6; ctx.stroke();
    ctx.font = "800 44px Bahnschrift, sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#f1e6cc'; ctx.fillText('JENSEN', cx, cy + 2);
    if (c.count != null && t >= c.count) { ctx.font = "800 120px Bahnschrift, sans-serif"; ctx.fillStyle = '#5dff9a'; ctx.fillText(String(Math.min(60, Math.ceil((t - c.count) * 90))), W * .86, H * .2); }
    if (c.hands != null && t >= c.hands) { ctx.font = "700 40px 'Segoe UI', sans-serif"; ctx.fillStyle = '#f1e6cc'; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; ctx.fillText('✋', cx + Math.cos(a) * (R + 50), cy + Math.sin(a) * (R + 50) - clamp((t - c.hands) / .3) * 20); } }
    (c.signs || []).forEach((g, i) => { if (t < g.at) return; const u = clamp((t - g.at) / .45), a = -1.2 + i * 1.3, x = lerp(cx, cx + Math.cos(a) * R * .8, outCubic(u)), y = lerp(cy, cy + Math.sin(a) * R * .8, outCubic(u));
      prop(ctx, g.text, 'plaque', x, y, t - g.at, 260); });
    if (c.roll != null && rollU > 0) { ctx.fillStyle = 'rgba(255,190,90,.8)'; for (let i = 0; i < 14; i++) { const q = (i * 97 + Math.floor(t * 30) * 13) % 100 / 100; ctx.fillRect(cx - R * .8 - q * 140, cy + R - 10 - q * 40, 10, 4); } }
    tag3d(ctx, 'T-WHEEL (new template)');
  }
  // T-arch: каменная арка над городом, замковый камень — Дженсен (к#87). conf ARCHES: { key, shake }
  function archShot(ctx, s, t, d) {
    const c = ARCHES[s.n] ? ARCHES[s.n](d, s, t) : {};
    wallBg(ctx, t);
    const sh = c.shake != null && t > c.shake && t < c.shake + .5 ? 6 * Math.sin((t - c.shake) * 50) * (1 - (t - c.shake) / .5) : 0;
    ctx.save(); ctx.translate(sh, 0);
    ctx.fillStyle = '#1a2030'; for (let i = 0; i < 14; i++) ctx.fillRect(i * 140, H * .78 - (60 + (i * 53) % 160), 110, 400);   // город
    const cx = W / 2, cy = H * .78, R = H * .5;
    for (let i = 0; i < 11; i++) { const a0 = Math.PI + i / 11 * Math.PI, a1 = Math.PI + (i + 1) / 11 * Math.PI, key = i === 5;
      ctx.fillStyle = key ? (c.key != null && t >= c.key ? '#d4a548' : '#7a6e5c') : '#5c5446'; ctx.strokeStyle = '#0b0910'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(cx, cy, R, a0, a1); ctx.arc(cx, cy, R - 120, a1, a0, true); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    if (c.key != null && t >= c.key) { ctx.font = "800 30px Bahnschrift, sans-serif"; ctx.textAlign = 'center'; ctx.fillStyle = '#121014'; ctx.fillText('JENSEN', cx, cy - R + 66); }
    if (c.shake != null && t > c.shake) { ctx.fillStyle = 'rgba(200,190,170,.6)'; for (let i = 0; i < 30; i++) { const q = ((i * 37) % 100) / 100; ctx.fillRect(cx - 300 + q * 600, cy - R + 120 + (t - c.shake) * 400 * (.5 + q), 5, 5); } }
    ctx.restore(); tag3d(ctx, 'T-ARCH (new template)');
  }
  function plate(ctx, s, t, d, sz, cam, sp) {
    stub('plate', s, s.loc + ' — нет постановки');
    const P = LOCP[s.loc] || ['none'];
    let key = P[0], flip = false;
    if (sz === 'rev') { if (P[1]) key = P[1]; else flip = true; }
    const name = sp || nameOf(s), sizeK = sz === 'rev' && nameOf(s) ? 'ms' : sz;
    let focus = sz === 'ins' ? ((INS_AT.find(([re]) => re.test(s.framing)) || [])[1] || SPOTS[key].prop) : name ? spotFor(key, name.split(' · ')[0]) : [.5, .5];
    let wu = null;
    if (s.whip) { const WA = spotFor(key, s.whip.from), WB = spotFor(key, s.whip.to); wu = inOutExpo((t - s.whip.t + .1) / WHIP_DUR); focus = [lerp(WA[0], WB[0], wu), lerp(WA[1], WB[1], wu)]; }
    const baseZ = ZOOM[sz] * (s.whip && sz === 'ws' ? 1.5 : 1);
    const center = f => (sz === 'ws' || sz === 'rev' || sz === 'top') && !s.whip ? [.5 + cam.dx, .5 + cam.dy] : [clamp(f[0] + cam.dx), clamp(f[1] + cam.dy)];
    const v = plateView(baseZ * cam.z, center(focus));
    ctx.save(); ctx.translate(cam.sh, cam.sh * .5);
    const blur = sz === 'cu' || sz === 'xcu' || sz === 'ms';
    if (key === 'none') wallBg(ctx, t); else drawImg(ctx, blur && !flip ? blurOf(key) : I[key], v, flip, TINT[s.loc] || null);
    ctx.restore();
    // герои
    const fh = FIG_H[sizeK], people = s.whip ? [s.whip.from, s.whip.to] : sz === 'ins' || sz === 'top' ? [] : name ? name.split(' · ') : [];
    if (!/пуст/.test(s.framing)) people.forEach((nm, i) => {
      const p = toScreen(v, s.whip ? spotFor(key, nm) : people.length > 1 ? SPOTS[key][i % 2 ? 'b' : 'a'] : (flip ? [1 - focus[0], focus[1]] : spotFor(key, nm)));
      const isSp = s.whip ? nm === (t < s.whip.t ? s.whip.from : s.whip.to) : !!sp && sp === nm;
      figure(ctx, p[0], p[1] + fh * .15, fh, nm, isSp || (people.length === 1 && !!sp && !nameOf(s)));
    });
    const fr = s.framing;
    if (sz === 'ins' && /монитор|экран|ноутбук|ТВ/.test(fr)) screenFrame(ctx);
    if (sz === 'ins' && /телефон/.test(fr)) T.phone(ctx, t, { bg: false, header: '', feed: 3, x: W / 2, y: H * .56, s: .82 });
    if (flip) tag3d(ctx, 'REVERSE (mirrored plate — no reverse plate)');
    else if (!REUSED.has(s.loc)) tag3d(ctx, `STAND-IN: ${s.loc} (${key === 'none' ? 'no plate' : key})`);
  }
  // 3D-сцены L005 — заглушки аниматика: 3D-spoon — предмет на столе под лампой (2D, items.js: ложка → кольцо → монета → гора слитков);
  // 3D-derricks — проверочные кадры сцены production/L005/scenes/derricks (s-0015/0150/0285) с проездом камеры
  function threeD(ctx, s, t, d, sz, cam, sp) {
    stub('3d', s, s.loc + ' — прокси аниматика');
    const k = ease(t / d), sz2 = s.snap != null ? 1 + SNAP_Z * outExpo((t - s.snap) / SNAP_T) : 1;
    if (s.loc === '3D-derricks') {
      const key = /крупно/.test(s.framing) ? 'der2' : 'der0', alt = /крупно/.test(s.framing) ? 'der1' : 'der1';
      const z = (/крупно/.test(s.framing) ? lerp(1.3, 1.7, k) : lerp(1.08, 1.32, k)) * sz2, c = [lerp(.38, .62, k), lerp(.56, .48, k)];
      drawImg(ctx, I[key], plateView(z, c)); if (t > d * .55) { ctx.save(); ctx.globalAlpha = clamp((t - d * .55) / (d * .45)) * .0; drawImg(ctx, I[alt], plateView(z, c)); ctx.restore(); }
      if (/крупно/.test(s.framing)) { const e0 = s.ev && s.ev[0] ? s.ev[0].t : d * .5, u = t - e0; if (u > 0) {   // фонтан нефти
        ctx.save(); for (let i = 0; i < 40; i++) { const q = (u * 1.6 + i * .07) % 1, a = -Math.PI / 2 + (h01(i) - .5) * .5; ctx.fillStyle = `rgba(20,14,12,${(.9 - q * .7).toFixed(3)})`;
          ctx.beginPath(); ctx.arc(W * .5 + Math.cos(a) * q * 300, H * .42 + Math.sin(a) * q * 520 + q * q * 500, 14 + 10 * h01(i + 4), 0, 6.283); ctx.fill(); } ctx.restore(); } }
      if (/пыль/.test(s.event)) { ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 70; i++) { const x = ((h01(i) * W + t * 260 * (.5 + h01(i + 7))) % (W + 200)) - 100, y = H * (.35 + .6 * h01(i + 11));
        ctx.fillStyle = `rgba(255,200,140,${(.12 + .15 * h01(i + 3)).toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, 6 + 18 * h01(i + 5), 0, 6.283); ctx.fill(); } ctx.restore(); }
      return;
    }
    // 3D-spoon: стол под лампой, предмет по колонке «план»
    const pull = /отъезд/.test(s.framing + s.camera), dark = /свет гаснет/.test(s.event);
    ctx.save(); const z = (pull ? lerp(1.35, 1, k) : lerp(1, 1.18, k)) * sz2; ctx.translate(W / 2, H * .6); ctx.scale(z, z); ctx.translate(-W / 2, -H * .6);
    tableBg(ctx, W, H, t, dark ? 1 - .85 * clamp((t - d * .35) / (d * .5)) : 1);
    const it = itemOf(s.framing), e0 = s.ev && s.ev[0] ? s.ev[0].t : d * .4;
    if (it === 'mountain') { const g = outBack(clamp((t - e0 + .1) / .6)); if (g < .05) drawItem(ctx, 'coin', W / 2, H * .62, .9, t);
      else drawItem(ctx, 'mountain', W / 2, H * .66, .25 + .75 * Math.min(1.1, g), t); }
    else drawItem(ctx, it, W / 2, it === 'spoon' ? H * .7 : H * .62, it === 'spoon' ? 1.6 : 1.4, t);   // FIX_1: ложка лежит на столе
    if (/вспыхивает/.test(s.event) && t > e0 && t < e0 + .35) { ctx.fillStyle = `rgba(255,236,190,${(.18 * (1 - (t - e0) / .35)).toFixed(3)})`; ctx.fillRect(0, 0, W, H); }
    if (/крест/.test(s.event) && t > e0) { const q = clamp((t - e0) / .25); ctx.strokeStyle = '#d8262a'; ctx.lineWidth = 30; ctx.lineCap = 'round'; const r = 260;
      ctx.beginPath(); ctx.moveTo(W / 2 - r, H * .6 - r * .7); ctx.lineTo(W / 2 - r + 2 * r * q, H * .6 - r * .7 + 1.4 * r * q); ctx.stroke();
      if (q > .5) { ctx.beginPath(); ctx.moveTo(W / 2 + r, H * .6 - r * .7); ctx.lineTo(W / 2 + r - 2 * r * (q * 2 - 1), H * .6 - r * .7 + 1.4 * r * (q * 2 - 1)); ctx.stroke(); } }
    ctx.restore();
    if (dark) { ctx.fillStyle = `rgba(2,2,6,${(.9 * clamp((t - d * .3) / (d * .6))).toFixed(3)})`; ctx.fillRect(0, 0, W, H); }   // FIX_1: свет гаснет
    // FIX_1: надпись предмета — крупно под предметом, на своём слове (вместо таблички сверху)
    const trg = new Set([...s.event.matchAll(/на «([^»]+)»/g)].map(m => m[1])), qs = [...s.event.matchAll(/«([^»]+)»/g)].map(m => m[1]).filter(q => /[A-Z✗↓]/.test(q) && !trg.has(q));
    if (qs.length && t >= e0) { const q = qs[qs.length - 1], u = clamp((t - e0) / .2); ctx.save(); ctx.globalAlpha = u; ctx.font = "800 92px Bahnschrift, 'Segoe UI', sans-serif"; ctx.letterSpacing = '6px';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const sc = lerp(1.25, 1, outCubic(u)); ctx.translate(W / 2, it === 'mountain' ? H * .14 : H * .84); ctx.scale(sc, sc);
      ctx.lineWidth = 12; ctx.strokeStyle = '#0b0910'; ctx.strokeText(q, 0, 0, W * .8); ctx.fillStyle = /✗/.test(q) ? '#ff5a4a' : '#f1e6cc'; ctx.fillText(q, 0, 0, W * .8); ctx.restore(); }
  }

  const tplAt = (ctx, loc, s, t) => drawLoc(ctx, loc, s, t, s.dur, sizeOf(s.framing), { z: 1, snapZ: 1, dx: 0, dy: 0, sh: 0, kind: 'static' }, null, f => f(), Math.min(1.2, Math.max(.4, s.dur * .35)));
  const API = { I, plateView, drawImg, toScreen, blurOf, flash, prop, evList, eventTimes, opt, stage, stub, tpl: tplAt };

  // ---------- сцены ----------
  const f0 = +opt.f0 || 0, total = timing.total, fEnd = opt.f1 ? Math.min(+opt.f1, Math.round(total * FPS)) : Math.round(total * FPS);
  const T0 = f0 / FPS, T1 = fEnd / FPS;
  const scenes = timing.shots.filter(s => s.end > T0 + 1e-6 && s.start < T1 - 1e-6 && (!HK.shotOk || HK.shotOk(s))).map(s => ({
    id: 's' + s.n, from: s.start - T0, to: s.end - T0, look: { bloom: 0, dof: false, fogDensity: 0, vignette: 0, bg: 0x000000 },
    over: (t, f) => { f.ctx.save(); shot(f.ctx, s, t - (s.start - T0)); f.ctx.restore(); },
  }));
  return { duration: T1 - T0, frames: fEnd - f0, scenes };
}
