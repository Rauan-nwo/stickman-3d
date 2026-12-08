// film/shots/ch13.js — постановка гл. 13 «Today» L005 (исполнитель гл. 10–14). Ключ — 'глава|начало текста'.
// Подача (direction.md): подъём «а сегодня…» — пик, энергия финального монтажа конкурента: рывки камеры на каждом ударном слове (ядро: наезд → стоп → рывок,
// здесь — заметнее: drift .6, zk .9), события на словах, графики — на экране в кабинете ведущего (L14, вне времени), календарь на стене слева.
// Ревью ведущего S10 / ревью 1 S17: главу ведёт moneyman — он в кадре во всех планах кабинета, телефон — в его руке, цифры и столбики — свои (счёт к слову, подписи).
// Раккорд кабинета: экран на пробковой доске (центр 981, 225; 560 плейта) — во всех планах; календарь — на стене под левым бра (575, 330; 140 плейта).
import { LOC } from '../staging/index.js';
import { armsOver } from './lib.js';
import { scene, hero, txt, NOPROP, A, E, clamp, lerp, W, H, toS, glowSpot, INK, RED, FONT, SERIF, MONO, u01, ease, oBack, sine, S, tw, VF, VD, label, tableTop, tplImg, insetAt, scales, shotBy, FM, pt, detail, numberCard, barsCard, armSh, stD } from './lib1014.js';

const HS = LOC['L14-moneyman'], CF = LOC['L15-comex-floor'], hsL = HS.L, cfL = CF.L;
const SCR = [981, 225], SW = 560, CAL = [575, 330], CW = 140;
const PEAK = (x, b) => VF(x, b, .6, .9);
// экран на стене: шаблон T-chart этого плана + свой крупный ярлык (lab: { text, at, u (доля ширины экрана), v (доля высоты), col })
// o.src — план-источник графика (календарные планы и весы: экран держит последнее состояние графика — раккорд); без src — график своего плана
function screen(c, x, v, lab, o = {}) { const img = o.src ? tplImg(x, 'T-chart', 'scr', o.src.dur - .05, o.src) : tplImg(x, 'T-chart', 'scr');
  return insetAt(c, v, SCR, SW, img, { frame: 'mon', after: (q, x0, y0, ww, hh) => { if (o.after) o.after(q, x0, y0, ww, hh);
    for (const L of [].concat(lab || [])) { const k = u01(x.t, L.at, .22); if (k > 0) label(q, [x0 + ww * L.u, y0 + hh * L.v], L.text, L.size || 56, k, { edge: L.col || '#e8a84a' }); } } }); }
// отрывной календарь на гвозде: листок prev, на слове падает новый (cur) — «JAN 29» крупно, год ниже
function calendar(c, v, prev, cur, k) { const Q = S(v, CAL), w = CW * v.k, h = w * 1.12;
  const page = (yy, a, b, rot) => { c.save(); c.translate(Q[0], Q[1] + yy); c.rotate(rot); c.fillStyle = '#f2ead6'; c.fillRect(-w / 2, 0, w, h); c.fillStyle = '#b8322a'; c.fillRect(-w / 2, 0, w, h * .2); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(-w / 2, 0, w, h);
    c.fillStyle = '#d8d0bc'; for (const dx of [-.28, .28]) { c.beginPath(); c.arc(w * dx, h * .03, w * .035, 0, 7); c.fill(); }
    txt(c, a, 0, h * .5, h * .27, '#231a14', { f: SERIF, wt: 900, max: w * .9 }); txt(c, b, 0, h * .8, h * .2, '#231a14', { f: FONT, wt: 800, max: w * .9 }); c.restore(); };
  c.save(); c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(Q[0] - w / 2 + 8, Q[1] + 12, w, h); c.restore();
  page(0, prev[0], prev[1], 0); if (k > 0) page(lerp(-300, 0, oBack(clamp(k))), cur[0], cur[1], (1 - clamp(k)) * -.25);
  c.save(); c.fillStyle = '#8a6a4a'; c.beginPath(); c.arc(Q[0], Q[1] - 4, Math.max(5, w * .04), 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.restore(); A.track(c, 'calendar', Q, 'lying'); }
// ---- ведущий moneyman в кабинете (ревью ведущего S10, ревью 1 S17: «глава без героя») — ведёт «сегодня»: показывает на экран, отрывает листки календаря,
//      держит телефон, кладёт слиток на весы. Ступни — на досках перед столом (y 800 и ниже), масштаб по перспективе плейта.
const MM = (at, o = {}) => ({ C: hero('moneyman'), at, fs: hsL.fsAt(at[1]), view: 'threeQuarter', facing: -1, keys: [[0, 'calm']], sp: '', seed: 5.2, ...o });
const mmPt = (at, dx, dy) => pt(at, hsL.fsAt(at[1]), dx, dy);
// отрывной календарь: k 0..1 — старый листок оторван рукой и падает (новый открыт под ним); hand — точка кисти (плейт), пока держит листок
function calTear(c, v, prev, cur, k, hand) { const Q = S(v, CAL), w = CW * v.k, h = w * 1.12;
  const page = (tx, ty, rot, a, b) => { c.save(); c.translate(tx, ty); c.rotate(rot); c.fillStyle = '#f2ead6'; c.fillRect(-w / 2, 0, w, h); c.fillStyle = '#b8322a'; c.fillRect(-w / 2, 0, w, h * .2); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(-w / 2, 0, w, h);
    txt(c, a, 0, h * .5, h * .27, '#231a14', { f: SERIF, wt: 900, max: w * .9 }); txt(c, b, 0, h * .8, h * .2, '#231a14', { f: FONT, wt: 800, max: w * .9 }); c.restore(); };
  c.save(); c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(Q[0] - w / 2 + 8, Q[1] + 12, w, h); c.restore();
  page(Q[0], Q[1], 0, ...(k > 0 ? cur : prev));
  if (k > 0 && k < 1) { const H0 = hand ? S(v, hand) : [Q[0] + w * .4, Q[1] + h], g = Math.max(0, k - .25) / .75; page(H0[0] - w * .4 + 40 * g, H0[1] - h + 900 * g * g, .25 + 1.6 * g, ...prev); }
  c.save(); c.fillStyle = '#8a6a4a'; c.beginPath(); c.arc(Q[0], Q[1] - 4, Math.max(5, w * .04), 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.restore(); A.track(c, 'calendar', Q, 'lying'); }
// кабинет: экран (график плана или src), календарь (cal: [prev, cur, k, hand]), ведущий cast; over
const SRC = { plateau: () => shotBy(13, "the Hunts' record"), crash: () => shotBy(13, 'it crashed'), gme: () => shotBy(13, 'during the GameStop'), twist: () => shotBy(13, "And here's the twist") };
const office = (x, v, o = {}) => scene(x, hsL, v, { back: c => { screen(c, x, v, o.lab, o); calTear(c, v, ...(o.cal || [['NOV', '2026'], ['NOV', '2026'], 0, null])); }, cast: o.cast || [], over: o.over, items: o.items });
// отрыв листка: рука ведущего у нижнего угла листка до слова, на слове — рывок вниз-вправо; -> { R (кисть), k (0..1 листок оторван), hand }
function tear(t, tw0, at) { const corner = [CAL[0] + CW * .38, CAL[1] + CW * 1.08], pull = [corner[0] + 70, corner[1] + 70];
  const h = A.hand(t, [[0, null], [Math.max(0, tw0 - .45), null], [tw0 - .08, corner], [tw0 + .12, pull], [tw0 + .55, null]]);
  return { R: h, k: clamp((t - tw0 + .02) / .5), hand: t < tw0 + .12 ? h.to : null }; }
// телефон в руке ведущего (кадр-деталь: кабинет размыт): экран — шаблон T-phone этого плана (или draw), рука снизу справа; o = { P — центр (экран), sc, a, src, draw, tap: [t0, точка экрана] }
function phoneHand(x, o) { const { ctx: c, t } = x, v = VF(x, o.v || { cx: 1000, cy: 480, k: 1.5 }, .3, .6);
  detail(x, hsL, v, { blur: 6, dim: .22, zoom: .25, cast: [stD('moneyman', [o.P[0] + 290, H + 300], 1.3, { view: 'threeQuarter', facing: -1, keys: [[0, 'calm']], look: [-.5, .3], noShadow: true, R: { k: 1, to: [o.P[0] + 120, o.P[1] + 40] } })], over: (c0, res) => { const P = o.P, sc = (o.sc || 1) * .62; c.save(); c.translate(...P); c.rotate(o.a || 0);
      if (o.draw) { c.scale(sc, sc); o.draw(c, sc); } else { const img = tplImg(x, 'T-phone', 'ph'), [sx, sy, sw, sh] = img.crop, w = sw * sc * .72, h = sh * sc * .72; c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(-w / 2 + 18, -h / 2 + 22, w, h); c.drawImage(img.cv, sx, sy, sw, sh, -w / 2, -h / 2, w, h); }
      c.restore(); const hp = [P[0] + 175 * sc, P[1] + 150 * sc]; armsOver(c, res[0], { L: false });   // ведущий в кадре держит телефон своей рукой (рукав, манжета — его рисунок)   // кисть на правом крае корпуса телефона, рукав уходит вниз-вправо за кадр A.track(c, 'phone', P, 'held');
      } }); }   // без руки-вставки «пальцем» (ревью: труба от края) — нажатие видно по кнопке
// свой экран телефона (без шаблона): заголовок, график, плашка
function phoneScreen(c, sc, title, pts, col, tag, tagK) { const w = 380 * sc, h = 720 * sc; c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.roundRect(-w / 2 + 16, -h / 2 + 22, w, h, 46 * sc); c.fill();
  c.fillStyle = '#121218'; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 46 * sc); c.fill(); c.lineWidth = 6; c.strokeStyle = '#3a3a44'; c.stroke(); c.fillStyle = '#0c1420'; c.fillRect(-w / 2 + 20 * sc, -h / 2 + 60 * sc, w - 40 * sc, h - 120 * sc);
  txt(c, title, 0, -h / 2 + 110 * sc, 40 * sc, '#dfe8f4', { wt: 900 }); c.strokeStyle = col; c.lineWidth = 8 * sc; c.lineJoin = 'round'; c.beginPath(); pts.forEach(([u, q], i) => { const X = -w * .38 + u * w * .76, Y = h * .25 - q * h * .5; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.stroke();
  if (tag && tagK > 0) label(c, [0, h * .34], tag, 46 * sc, tagK, { edge: col }); }

export const SHOTS = {
  "13|the Hunts' record held.": x => { const { t } = x, tr = tw(x, 'record', 0, .28), at = [1330, 812];   // ОБЩИЙ кабинет: ведущий у экрана (график серебра 1980–2025, плато); на «record» показывает на первую вершину — ярлык «$50 · 1980 RECORD»
    office(x, PEAK(x, { cx: 1000, cy: 470, k: 1.15 }), { lab: { text: '$50 · 1980 RECORD', at: tr, u: .32, v: .42, size: 60 }, cal: [['SEP 30', '2025'], ['SEP 30', '2025'], 0, null],
      cast: [MM(at, { keys: [[0, 'calm'], [tr, 'smug']], look: [-.5, -.3], R: A.hand(t, [[0, null], [tr - .3, null], [tr, mmPt(at, -130, -560)]], { over: .05 }) })] }); },
  '13|In January 2026,': x => { const { t } = x, tj = tw(x, 'January', 0, .1), at = [705, 815], tr = tear(t, tj, at);   // СРЕДНИЙ: ведущий у календаря на стене — на «January» отрывает листок «OCT 9», открывается «JAN 29 · 2026»
    office(x, PEAK(x, { cx: 720, cy: 450, k: 1.5 }), { src: SRC.plateau(), cal: [['OCT 9', '2025'], ['JAN 29', '2026'], tr.k, tr.hand],
      cast: [MM(at, { view: 'threeQuarter', facing: -1, keys: [[0, 'calm'], [tj + .1, 'smile']], look: [-.6, -.4], R: tr.R })] }); },
  '13|it crashed by about thirty percent,': x => { const { t } = x, tc = tw(x, 'crashed', 0, .15), at = [1330, 812];   // СРЕДНИЙ экран + ведущий справа: на «crashed» линия обрывается вниз — ведущий отшатывается (worried); ярлык «≈ −30%»
    const u = ease(u01(t, tc, .3));
    office(x, PEAK(x, { cx: 1080, cy: 330, k: 1.6 }), { src: null, lab: { text: '≈ −30%', at: tc + .05, u: .72, v: .55, size: 80, col: '#ff5a3a' }, cal: [['JAN 30', '2026'], ['JAN 30', '2026'], 0, null],
      cast: [MM([at[0] + 20 * u, at[1]], { keys: [[0, 'calm'], [tc, 'worried']], look: [-.5, -.4], lean: .06 * u, L: A.hand(t, [[0, null], [tc, null], [tc + .25, mmPt(at, 60, -600)]]) })] }); },
  '13|Sound familiar?': x => { const { t } = x, tf = tw(x, 'familiar', 0, .23), on = t < tf ? 0 : t < tf + .06 ? 1 : t < tf + .12 ? .25 : 1;   // (запасной 2D; в финале — нативная 3D comex, clips3d/ch13.js) табло 1980: на «familiar» «MARCH 27, 1980»
    const v = PEAK(x, { cx: 1050, cy: 470, k: 1.6 });
    scene(x, cfL, v, { back: c => CF.plane(c, v, 'board', (q, w, h) => { if (on <= 0) return; q.save(); q.fillStyle = 'rgba(14,4,2,.86)'; q.fillRect(w * .1, h * .08, w * .8, h * .84); q.globalAlpha = on; q.shadowColor = '#ff3a2a'; q.shadowBlur = 26;
      q.font = `900 ${Math.round(h * .5)}px 'Courier New', monospace`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#ff6a4a'; q.fillText('MARCH 27, 1980', w / 2, h * .54, w * .76); q.restore(); }) }); },
  '13|In 2021,': x => { const { t } = x, ty = tw(x, '2021', 0, .08), at = [715, 822], tr = tear(t, ty, at);   // ОБЩИЙ кабинет шире: ведущий у календаря отрывает листок — назад, «JAN 28 · 2021»
    office(x, PEAK(x, { cx: 860, cy: 470, k: 1.2 }), { src: SRC.crash(), cal: [['JAN 30', '2026'], ['JAN 28', '2021'], tr.k, tr.hand],
      cast: [MM(at, { view: 'threeQuarter', facing: -1, keys: [[0, 'calm'], [ty + .1, 'surprised']], look: [-.6, -.4], R: tr.R })] }); },
  '13|during the GameStop craze,': x => { const { t } = x, tg = tw(x, 'GameStop', 0, .28), at = [790, 812];   // СРЕДНИЙ экран + ведущий слева: на «GameStop» линия GME взлетает — ведущий вскидывает руку (delight); ярлык «GME ▲»
    office(x, PEAK(x, { cx: 900, cy: 330, k: 1.55 }), { lab: { text: 'GME ▲', at: tg + .1, u: .5, v: .55, size: 80, col: '#5dff9a' }, cal: [['JAN 28', '2021'], ['JAN 28', '2021'], 0, null],
      cast: [MM(at, { view: 'threeQuarter', facing: 1, keys: [[0, 'calm'], [tg, 'delight']], look: [.5, -.5], R: A.hand(t, [[0, null], [tg - .25, null], [tg + .05, mmPt(at, 140, -620)]], { over: .06 }) })] }); },
  '13|Go right ahead.': x => { const { t } = x, ta = tw(x, 'ahead', 0, .42), on = ease(u01(t, ta - .02, .12));   // ТЕЛЕФОН В РУКЕ ведущего (кабинет размыт): «BUY» серая, на «ahead» его палец жмёт «SELL» — горит зелёным
    phoneHand(x, { P: [W * .48, H * .5], sc: 1, a: -.06, v: { cx: 1000, cy: 520, k: 1.45 }, tap: [ta, [W * .48, H * .5 + 230]], draw: (c, sc) => { const w = 380, h = 720;
      phoneScreen(c, 1, 'TRADING APP · GME', [[0, .3], [.4, .5], [.7, .9], [1, .7]], '#5dff9a', null, 0);
      const btn = (y, s, col, bg) => { c.fillStyle = bg; c.beginPath(); c.roundRect(-w / 2 + 46, y - 44, w - 92, 88, 22); c.fill(); txt(c, s, 0, y + 2, 52, col, { wt: 900 }); };
      btn(h * .14, 'BUY', '#6a6a74', '#2a2a32'); btn(h * .32, 'SELL', on > .5 ? '#06240f' : '#7a8a7e', on > 0 ? `rgb(${Math.round(lerp(42, 60, on))},${Math.round(lerp(50, 220, on))},${Math.round(lerp(46, 110, on))})` : '#2a3a2e');
      if (on > 0) glowSpot(c, 0, h * .32, 300, '90,255,140', .35 * on); } }); },
  '13|Today?': x => { const { t } = x, ty = tw(x, 'Today', 0, 0), at = [710, 822], tr = tear(t, Math.max(.18, ty), at);   // ОБЩИЙ кабинет: ведущий у календаря отрывает листок — «NOV · 2026»; на экране — серебро 2026
    office(x, PEAK(x, { cx: 900, cy: 470, k: 1.12 }), { src: SRC.crash(), cal: [['JAN 28', '2021'], ['NOV', '2026'], tr.k, tr.hand],
      cast: [MM(at, { view: 'threeQuarter', facing: -1, keys: [[0, 'calm'], [ty + .2, 'smile']], look: [-.6, -.4], R: tr.R })] }); },
  "13|And here's the twist.": x => { const { t } = x, tt = tw(x, 'twist', 0, .42), at = [1330, 812];   // СРЕДНИЙ экран + ведущий справа: на «twist» показывает — подсвечиваются обе вершины «1980 · 2026»
    office(x, PEAK(x, { cx: 1060, cy: 320, k: 1.5 }), { cal: [['NOV', '2026'], ['NOV', '2026'], 0, null], lab: [{ text: '1980', at: tt, u: .14, v: .62, size: 60 }, { text: '2026', at: tt + .06, u: .86, v: .62, size: 60 }],
      after: (q, x0, y0, ww, hh) => { const k = u01(t, tt, .2); if (k <= 0) return; for (const u of [.135, .865]) { q.save(); q.strokeStyle = `rgba(255,214,90,${(.9 * k).toFixed(3)})`; q.lineWidth = 6; q.beginPath(); q.arc(x0 + ww * u, y0 + hh * .32, 46 * oBack(k), 0, 7); q.stroke(); q.restore(); } },
      cast: [MM(at, { keys: [[0, 'calm'], [tt, 'smug']], look: [-.5, -.4], R: A.hand(t, [[0, null], [tt - .3, null], [tt, mmPt(at, -140, -570)]], { over: .05 }) })] }); },
  '13|So even that 2026 record': x => { const { t } = x, tr = tw(x, 'record', 1, .58), at = [990, 822], u = ease(u01(t, tr - .03, .3)), wob = t > tr ? .05 * Math.exp(-(t - tr) * 6) * Math.sin((t - tr) * 30) : 0;   // СРЕДНИЙ: весы на столе (слева «2026 · $121»), ведущий кладёт в правую чашу слиток «1980» — на «record» чаша падает
    const v = PEAK(x, { cx: 960, cy: 430, k: 1.45 }), SBP = [800, 548], s0 = .85 * v.k / 1.5, panR = [SBP[0] + 240 * s0 / v.k, SBP[1] - 135 * s0 / v.k], tilt = lerp(-.06, .22, u) + wob;
    const panNow = [SBP[0] + Math.cos(tilt) * 240 * s0 / v.k, SBP[1] - (330 - 170 - Math.sin(tilt) * 240) * s0 / v.k], hk = A.hand(t, [[0, mmPt(at, -40, -470)], [tr - .35, [panR[0] + 10, panR[1] - 70]], [tr, [panNow[0], panNow[1] - 20]], [tr + .35, mmPt(at, -40, -470)]]), placed = t >= tr;
    office(x, v, { src: SRC.twist(), cal: [['NOV', '2026'], ['NOV', '2026'], 0, null], cast: [MM(at, { keys: [[0, 'calm'], [tr + .05, 'smug']], look: [-.6, .2], R: hk })],
      over: (c, res) => { const P = S(v, SBP); scales(c, P, s0, tilt, '2026 · $121', '1980 · $215+');
        const bar = (Q, sz) => { c.save(); c.translate(...Q); c.fillStyle = '#c8cedb'; c.beginPath(); c.moveTo(-34 * sz, 0); c.lineTo(34 * sz, 0); c.lineTo(26 * sz, -22 * sz); c.lineTo(-26 * sz, -22 * sz); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); txt(c, '1980', 0, -10 * sz, 14 * sz, INK, { wt: 900 }); c.restore(); };
        const r = res[0]; if (placed) bar(S(v, [panNow[0], panNow[1] - 4]), v.k * 1.2); else if (r && r.hr) bar([r.hr[0], r.hr[1] + 14], v.k * 1.2);
        A.track(c, 'bar1980', placed ? S(v, panNow) : (r && r.hr) || [0, 0], placed ? 'placed' : 'held'); A.track(c, 'scales', P, 'lying'); } }); },
  // ---------------- шаблоны с героем или нарисованные заново (ревью S8, S9, S17) ----------------
  '13|Then, on October ninth': x => { const { ctx: c, t } = x, to = tw(x, 'October', 0, .9), k = clamp((t - to + .05) / .3);   // КАЛЕНДАРЬ с первого кадра (ревью: пустой тёмный кадр после титра): листок SEP 30 на гвозде, на «October» падает «OCT 9 · 2025»
    c.save(); const g = c.createRadialGradient(W / 2, H * .45, 60, W / 2, H / 2, W * .7); g.addColorStop(0, '#2c2632'); g.addColorStop(1, '#0c0a10'); c.fillStyle = g; c.fillRect(-FM, -FM, W + 2 * FM, H + 2 * FM);
    const w = 420, h = 470, X = W / 2, Y = H * .18, page = (dy, a, b) => { c.save(); c.translate(X, Y + dy); c.fillStyle = '#f2ead6'; c.fillRect(-w / 2, 0, w, h); c.fillStyle = '#b8322a'; c.fillRect(-w / 2, 0, w, h * .2); c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(-w / 2, 0, w, h);
      txt(c, a, 0, h * .52, 120, '#231a14', { f: SERIF, wt: 900 }); txt(c, b, 0, h * .82, 70, '#231a14', { wt: 800 }); c.restore(); };
    page(0, 'SEP 30', '2025'); if (k > 0) page(lerp(-700, 0, oBack(k)), 'OCT 9', '2025'); c.fillStyle = '#8a6a4a'; c.beginPath(); c.arc(X, Y - 8, 14, 0, 7); c.fill(); c.restore(); },
  '13|silver finally broke fifty dollars again.': x => phoneHand(x, { P: [W * .56, H * .5], sc: 1.05, a: .05, v: { cx: 1100, cy: 480, k: 1.5 } }),   // ТЕЛЕФОН в руке ведущего (кабинет размыт): график серебра пробивает черту «$50 AGAIN» (экран — шаблон ядра)
  '13|it hit about one hundred twenty-one.': x => numberCard(x, { to: 121, from: 50, at: tw(x, 'twenty', 0, .57), pre: '$', sub: 'PER OUNCE · RECORD, JAN 2026' }),   // ЦИФРА: счёт $50 → $121 на «twenty»
  '13|The very next day,': x => phoneHand(x, { P: [W * .4, H * .52], sc: 1.15, a: -.12, v: { cx: 760, cy: 520, k: 1.5 } }),   // ТЕЛЕФОН ближе, другой угол: уведомление «SILVER ▼»
  '13|as traders were forced to sell.': x => phoneHand(x, { P: [W * .62, H * .5], sc: .95, a: .1, v: { cx: 1300, cy: 430, k: 1.55 } }),   // ТЕЛЕФОН справа: «MARGIN CALL · SELL»
  '13|And it': x => { const { t } = x, to = tw(x, 'only', 0, .48), sw = ease(u01(t, to - .08, .2));   // ТЕЛЕФОН в руке: на экране серебро, на «only» палец смахивает — «GME»
    phoneHand(x, { P: [W * .5, H * .5], sc: 1, a: -.04, v: { cx: 960, cy: 470, k: 1.4 }, tap: [to - .02, [W * .5 + 120, H * .5]], draw: c => { c.save(); c.beginPath(); c.roundRect(-190, -360, 380, 720, 46); c.clip();
      c.save(); c.translate(-380 * sw, 0); phoneScreen(c, 1, 'SILVER · XAG', [[0, .5], [.35, .95], [.45, .6], [1, .4]], '#c8cedb', null, 0); c.restore();
      if (sw > 0) { c.save(); c.translate(380 * (1 - sw), 0); phoneScreen(c, 1, 'GME', [[0, .1], [.6, .15], [.8, .7], [.9, .95], [1, .8]], '#5dff9a', 'GME', u01(t, to + .1, .2)); c.restore(); } c.restore(); } }); },
  '13|some trading apps suddenly blocked': x => { const tb = tw(x, 'blocked', 0, 1.2); phoneHand(x, { P: [W * .5, H * .5], sc: 1, a: .03, v: { cx: 900, cy: 500, k: 1.45 }, tap: [tb - .05, [W * .5, H * .5 + 300]] }); },   // ТЕЛЕФОН: палец жмёт BUY — кнопка гаснет, «BLOCKED» (экран — шаблон)
  '13|Selling?': x => { const { ctx: c, t } = x, ts = tw(x, 'Selling', 1, 0), k = ease(u01(t, ts, .12));   // ДВА ЭКРАНА приложения рядом (нарисованы): «BUY» серая перечёркнута — «SELL» загорается зелёным на «Selling»
    c.save(); const g = c.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, W * .7); g.addColorStop(0, '#24202c'); g.addColorStop(1, '#0a080e'); c.fillStyle = g; c.fillRect(-FM, -FM, W + 2 * FM, H + 2 * FM);
    for (const [cx, sell] of [[W * .28, false], [W * .72, true]]) { c.save(); c.translate(cx, H * .5); c.scale(1.3, 1.3); c.rotate(sell ? .04 : -.04); phoneScreen(c, .95, 'TRADING APP · 2021', sell ? [[0, .8], [.5, .6], [1, .3]] : [[0, .2], [.5, .5], [1, .9]], sell ? '#ff6a4a' : '#5dff9a', null, 0);
      const on = sell ? k : 0, y = 200; c.fillStyle = sell ? `rgb(${Math.round(lerp(42, 60, on))},${Math.round(lerp(50, 220, on))},${Math.round(lerp(46, 110, on))})` : '#2a2a32'; c.beginPath(); c.roundRect(-140, y - 46, 280, 92, 22); c.fill();
      txt(c, sell ? 'SELL ✓' : 'BUY', 0, y + 2, 54, sell ? (on > .5 ? '#06240f' : '#7a8a7e') : '#6a6a74', { wt: 900 });
      if (!sell) { c.strokeStyle = '#ff4a3a'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(-110, y - 30); c.lineTo(110, y + 30); c.moveTo(110, y - 30); c.lineTo(-110, y + 30); c.stroke(); }
      if (sell && on > 0) glowSpot(c, 0, y, 260, '90,255,140', .35 * on); c.restore(); }
    c.restore(); },
  '13|About forty.': x => numberCard(x, { stamp: '≈ $40', at: tw(x, 'forty', 0, .18), sub: 'PER OUNCE · NOV 2026' }),   // ЦИФРА впечатывается на «forty»
  '13|In today': x => { const { ctx: c, t, d } = x, tm = tw(x, 'money', 0, .44), u = ease(u01(t, tm - .05, .45));   // СТОЛБИКИ (подписаны все): «1980 · $50» (тогда), «1980 · TODAY'S $» вырастает к «$215+» на «money», «2026 · $121»
    barsCard(c, t, d, [{ v: .2, lab: '1980 · THEN', top: '$50' }, { v: lerp(.2, .86, u), lab: "1980 · TODAY'S $", top: u > .6 ? '$215+' : '', col: '#e8c060' }, { v: .48, lab: '2026', top: '$121', col: '#b8bcc8' }], { title: 'SILVER PEAK · PER OUNCE' }); },
  '13|was over two hundred dollars an ounce.': x => numberCard(x, { to: 215, from: 50, at: tw(x, 'two', 0, .48), pre: '$', post: '+', sub: "1980 PEAK IN TODAY'S MONEY" }),   // ЦИФРА: счёт $50 → $215+ на «two»
  '13|wasn': x => { const { ctx: c, t, d } = x, tc = tw(x, 'close', 0, .94), u = ease(u01(t, tc - .35, .35));   // СТОЛБИКИ: «2026 · $121» и «1980 · $215+» подписаны с кадра 0; рост успевает до засвета титра
    barsCard(c, t, d, [{ v: .42, lab: '2026 RECORD', top: '$121', col: '#b8bcc8' }, { v: lerp(.42, .84, u), lab: '1980 PEAK (TODAY $)', top: '$215+', col: '#e8c060' }], { title: 'NOT EVEN CLOSE' }); },
};
export const OVER = {};
export const SKIP_PROPS = Object.fromEntries(Object.keys(SHOTS).map(k => [k, NOPROP]));
