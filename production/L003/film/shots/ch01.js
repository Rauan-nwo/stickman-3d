// film/shots/ch01.js — постановка гл. 1 «Twelve Days» L003. Ключ плана — 'глава|начало текста' (film/keys.js), рисовальщик x => {...} (README.md).
// Помощники глав 0–2 — shots/lib0_2.js. Правило 3: Алиса Хуанг в кадре не изображается и не подписывается «шпионкой» (её тут нет вовсе:
// Megaspeed — офис и ящики, без людей). Подписи нижней трети и места — ядро; вещи из «КАПСА» событий — в кадре (SKIP_PROPS).
import { W_, EV, shake, hash01, gauss } from './common.js';
import { templates as T, mapProjection as MAPP } from 'engine';
import { clamp, lerp, E, W, H, toS, camView, glowSpot, L3, A, INK, RED, NV, FONT, SERIF, NOSKIP, jensenTee, whipV, at, headP, chestP, waistP,
  fgItem, txt, stamp, paperFace, jacket, sheetHeld, signOn, neonK, night, member, brSeat, brFs, brTable, person } from './lib0_2.js';
import { CEO_DESK, ceoDesk, CHAIR_BACK, jacketOnChair, tickerBoard } from './ch00.js';
import * as CEO from '../staging/ceo_office.js';
import * as REV from '../staging/ceo_office_rev.js';
import * as BR from '../staging/boardroom.js';
import * as TR from '../staging/trading.js';
import * as NR from '../staging/newsroom.js';
import * as MS from '../staging/megaspeed.js';
import * as CG from '../staging/congress.js';
import * as CT from '../staging/court.js';
import * as DJ from '../staging/doj.js';

for (const m of [CEO, REV, BR, TR, NR, MS, CG, CT, DJ]) try { m.L.A(); } catch (e) {}
const C = { J: L3.jensenB(), AIDE: L3.aide(), CHAIR: L3.boardChair(), BM: L3.boardMember(), BM2: L3.boardMember2(), BG: [0, 1, 2, 3, 4].map(i => L3.boardBg(i)),
  TRD: L3.trader(), TRD2: L3.trader2(), KIM: L3.kimberly(), CONG: [0, 1, 2].map(i => L3.congress(i)), AG: L3.actingAG(), PH: L3.photographer() };
const TOP = A.plane(BR.L.quad('tabletop'), 400, 160);

// ---------- печатный станок (редакция): лента газеты бежит по валам; num — цифра на полосе (0..1 всплывает) ----------
function pressRun(ctx, t, o) { const { y0 = 700, h = 300, speed = 1, k = 1 } = o;   // экранные координаты; speed 0..1 — разгон
  ctx.save();
  ctx.fillStyle = '#1a1a20'; ctx.fillRect(0, y0 - 40 * k, W, h + 80 * k);                                                      // станина
  const off = (o.phase || 0) % 1, pw = 760 * k;
  ctx.save(); ctx.beginPath(); ctx.rect(0, y0, W, h); ctx.clip();
  for (let i = -2; i < W / pw + 2; i++) { const x = i * pw + off * pw;
    ctx.fillStyle = '#eee6cf'; ctx.fillRect(x, y0, pw - 6 * k, h); ctx.fillStyle = '#1a1612';
    ctx.font = `900 ${Math.round(h * .13)}px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('The New York Times', x + pw / 2, y0 + h * .16, pw * .9);
    ctx.fillRect(x + pw * .05, y0 + h * .27, pw * .86, 3 * k); ctx.fillStyle = 'rgba(30,26,22,.35)';
    for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) ctx.fillRect(x + pw * (.06 + c * .3), y0 + h * (.36 + r * .1), pw * .26, h * .035);
    if (o.num) { const u = o.num; ctx.save(); ctx.translate(x + pw * .5, y0 + h * .58); ctx.scale(u, u); ctx.fillStyle = RED; ctx.font = `900 ${Math.round(h * .6)}px ${FONT}`; ctx.fillText('2', 0, 0); ctx.restore(); } }
  if (speed > .3) { ctx.fillStyle = `rgba(238,230,207,${.25 * clamp(speed)})`; for (let i = 0; i < 6; i++) ctx.fillRect(0, y0 + h * (.1 + i * .16), W, 2 * k); }   // смаз скорости
  ctx.restore();
  for (const yy of [y0 - 4 * k, y0 + h + 4 * k]) for (let i = 0; i < 6; i++) { const cx = 120 + i * 340, r = 34 * k; ctx.fillStyle = '#3a3a44'; ctx.beginPath(); ctx.arc(cx, yy, r, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    ctx.save(); ctx.translate(cx, yy); ctx.rotate((o.roll || 0) * 6); ctx.strokeStyle = '#8a8a96'; ctx.beginPath(); ctx.moveTo(-r * .7, 0); ctx.lineTo(r * .7, 0); ctx.stroke(); ctx.restore(); }
  ctx.restore(); }

// ---------- Конгресс: три председателя за помостом (маска помоста), лампы над креслами, таблички на помосте ----------
const DAIS = [[[96, 478], [1820, 478], [1820, 600], [1790, 700], [130, 700], [96, 600]]];
const CHAIRS = [768, 960, 1164];
function lampsAt(ctx, v, k) { CHAIRS.forEach((x, i) => { const on = k[i]; const P = toS(v, [x, 300]), s = v.k;
  ctx.strokeStyle = '#141014'; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(P[0], P[1] - 400); ctx.lineTo(P[0], P[1]); ctx.stroke();
  ctx.fillStyle = '#2a2a30'; ctx.beginPath(); ctx.moveTo(P[0] - 36 * s, P[1] + 24 * s); ctx.lineTo(P[0] + 36 * s, P[1] + 24 * s); ctx.lineTo(P[0] + 14 * s, P[1]); ctx.lineTo(P[0] - 14 * s, P[1]); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (on > 0) { ctx.fillStyle = `rgba(255,230,170,${on})`; ctx.beginPath(); ctx.ellipse(P[0], P[1] + 24 * s, 34 * s, 6 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createLinearGradient(P[0], P[1], P[0], P[1] + 220 * s); g.addColorStop(0, `rgba(255,226,160,${.35 * on})`); g.addColorStop(1, 'rgba(255,226,160,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(P[0] - 34 * s, P[1] + 24 * s); ctx.lineTo(P[0] + 34 * s, P[1] + 24 * s); ctx.lineTo(P[0] + 110 * s, P[1] + 220 * s); ctx.lineTo(P[0] - 110 * s, P[1] + 220 * s); ctx.closePath(); ctx.fill(); ctx.restore(); } }); }
function congress(ctx, v, t, T, o) {
  const seat = CG.L.seat('chair');
  return CG.draw(ctx, v, t, T, { solo: o.solo, back: () => { if (!o.solo) lampsAt(ctx, v, o.lamps || [1, 1, 1]); },
    items: [fgItem(CG.L, 'dais', DAIS, 720, v), { y: 730, draw: c => (o.plates || []).forEach((p, i) => { if (p <= 0) return; const x = CHAIRS[i], s = E.outBack(clamp(p));
      A.quad(c, v, [[x - 95, 492], [x + 95, 492], [x + 95, 530], [x - 95, 530]], 380, 76, (q, w, h) => { q.save(); q.translate(w / 2, h / 2); q.scale(1, s); q.translate(-w / 2, -h / 2);
        q.fillStyle = '#e8dfc6'; q.fillRect(0, 0, w, h); q.lineWidth = 4; q.strokeStyle = '#6a4a20'; q.strokeRect(2, 2, w - 4, h - 4); txt(q, ['FOREIGN AFFAIRS', 'CHINA COMMITTEE', 'INTELLIGENCE'][i], w / 2, h * .54, h * .5, INK, { max: w * .9 }); q.restore(); }); }) }],
    cast: CHAIRS.map((x, i) => ({ C: C.CONG[i], at: [x, seat.at[1]], fs: seat.fs, pin: 'seat', view: 'front', facing: 1, keys: [[0, 'stone']], sp: '', pose: { legs: [] }, look: o.look || [0, .1] })) });
}

// ---------- кабинет CEO: Дженсен в кресле за столом (маска стола) ----------
const SEAT = { at: [1005, 690], fs: .5, pin: 'seat' };
// газета на столе (лежит): масштаб плейта
function paperOnDesk(ctx, v, P, k = 1) { if (k <= 0) return; const S = toS(v, P), s = v.k * .55; ctx.save(); ctx.translate(...S); ctx.scale(s, s * .55); ctx.rotate(-.08); ctx.globalAlpha = clamp(k * 3);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-150, -96, 320, 210); nytFace(ctx); ctx.restore(); }
// лицо газеты 320×210 с центром в (0,0) (единицы paperOnDesk)
function nytFace(ctx) { ctx.fillStyle = '#eee6cf'; ctx.fillRect(-160, -110, 320, 210); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.strokeRect(-160, -110, 320, 210);
  txt(ctx, 'The New York Times', 0, -82, 30, '#1a1612', { font: SERIF }); ctx.fillStyle = '#1a1612'; ctx.fillRect(-140, -62, 280, 3); ctx.fillStyle = 'rgba(30,26,22,.4)'; ctx.fillRect(-140, -46, 280, 18);
  for (let r = 0; r < 6; r++) ctx.fillRect(-140 + (r % 2) * 146, -14 + Math.floor(r / 2) * 30, 134, 9); }
// жалюзи на окне кабинета: up 0..1 — подняты
function blinds(ctx, v, up) { const top = 20, bot = 640, y1 = lerp(bot, top + 30, E.inOutCubic(up)); ctx.save(); const A0 = toS(v, [196, top]), B0 = toS(v, [1350, y1]);
  ctx.fillStyle = '#b8a88a'; for (let y = A0[1]; y < B0[1]; y += 16 * v.k) { ctx.fillRect(A0[0], y, B0[0] - A0[0], 11 * v.k); } ctx.fillStyle = '#6a5a40'; ctx.fillRect(A0[0], B0[1] - 6 * v.k, B0[0] - A0[0], 10 * v.k); ctx.restore(); }

// ---------- биржа: трейдер с сэндвичем ----------
const sandwich = A.held(q => { q.save(); q.rotate(Math.PI / 2); q.fillStyle = '#e0b060'; q.beginPath(); q.ellipse(0, -10, 48, 14, 0, 0, Math.PI * 2); q.fill(); q.lineWidth = 2.5; q.strokeStyle = INK; q.stroke();
  q.fillStyle = '#6aa040'; q.fillRect(-46, -2, 92, 7); q.fillStyle = '#c84a3a'; q.fillRect(-42, 4, 84, 6); q.fillStyle = '#e0b060'; q.beginPath(); q.ellipse(0, 14, 48, 10, 0, 0, Math.PI * 2); q.fill(); q.stroke(); q.restore(); }, { abs: 0, id: 'sandwich' });
function sandwichAt(ctx, P, s, a, flat = 1) { ctx.save(); ctx.translate(...P); ctx.rotate(a); ctx.scale(s, s * flat); ctx.fillStyle = '#e0b060'; ctx.beginPath(); ctx.ellipse(0, -10, 48, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#6aa040'; ctx.fillRect(-46, -2, 92, 7); ctx.fillStyle = '#e0b060'; ctx.beginPath(); ctx.ellipse(0, 12, 48, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore(); }

// #33 #39 #45 #47 #51 ШАБЛОН календарь (ревью 2, S9: 0.3–0.4 с пустой стены до падения листка): прошлая дата висит с первого кадра,
//   на своём слове срывается — под ней новая дата
const yearFlip = (prev, cur, word, fb) => x => { const { ctx, t, s, solo } = x; if (solo) return; const tw = W_(x, word, fb);
  T.year(ctx, t, { dur: s.dur, pages: [prev, cur], tearAt: [Math.max(.05, tw - .38)] }); };

export const SHOTS = {
  // #26 ОБЩИЙ редакция ночью: на «Times» печатный станок на переднем плане запускается — полосы бегут (подпись места — ядро)
  '1|The New York Times reports': x => { const { ctx, t, T, cam, solo } = x, tt = W_(x, 'Times', .38);
    if (solo) return; const v = camView({ cx: 1000, cy: 520, k: 1.15 }, cam, .4), u = Math.max(0, t - tt + .05), sp = clamp(u / .5), ph = u * u * .9 + u * 1.2 * sp;
    ctx.save(); shake(ctx, cam); NR.draw(ctx, v, t, T, {}); pressRun(ctx, t, { y0: 790, h: 250, speed: sp, phase: ph, roll: ph, k: .7 }); ctx.restore(); },

  // #30 ОБЩИЙ офис Megaspeed в Сингапуре: дождь; на «Megaspeed» над стеклянной дверью загорается табличка «MEGASPEED» (подпись места — ядро). Людей нет.
  '1|She was an executive at Megaspeed': x => { const { ctx, t, T, cam, solo } = x, tm = W_(x, 'Megaspeed', 1.16);
    if (solo) return; const v = camView({ cx: 1060, cy: 520, k: 1.2 }, cam, .4), on = neonK(t, tm - .04);
    ctx.save(); shake(ctx, cam); MS.draw(ctx, v, t, T, {});
    signOn(ctx, v, [[1340, 418], [1600, 412], [1600, 470], [1340, 474]], 'MEGASPEED', { bg: '#0c1418', col: on > .5 ? '#7affd8' : '#2a4a44', neon: on > .5 ? '#3affc8' : null, on, frame: '#2a3a3a', glow: on > .5 ? '80,255,210' : null, glowA: .3 * on, size: .58, ls: 6 });
    ctx.strokeStyle = 'rgba(190,220,255,.35)'; ctx.lineWidth = 2; for (let i = 0; i < 40; i++) { const xx = (hash01(i) * W + t * 200) % W, yy = ((hash01(i + 50) * H + t * 1400) % (H + 200)) - 100; const P = [xx * .5 + 420, yy * .45]; ctx.beginPath(); ctx.moveTo(...P); ctx.lineTo(P[0] - 6, P[1] + 30); ctx.stroke(); }   // дождь за окном
    ctx.restore(); },

  // #31 ШАБЛОН карта: булавка «SINGAPORE» в кадре с 0.3 с, пунктир к Китаю; на «investigators» над булавкой наводится лупа (ревью 2 #31: булавка была за кадром)
  '1|a Singapore company US investigators': x => { const { ctx, t, s, cam, solo } = x; if (solo) return; const ti = W_(x, 'investigators', 1.28);
    const view = { c: [108, 10], span: 60 }, SG = [103.8, 1.35], CN = [113.5, 23], P = T_proj(view)(SG);
    const z = 1 + (cam.z - 1) * .3; ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    T.map(ctx, t, { dur: s.dur, view, focus: [106, 8], zoom: 1.06, labels: [{ text: 'CHINA', at: [104, 25], size: 40 }, { text: 'MALAYSIA', at: [101.5, 4.6], size: 24 }],
      pins: [{ id: 'sg', label: 'SINGAPORE', at: SG, t0: .12 }], routes: [{ from: SG, to: CN, t0: .5, t1: 1.2, bend: .2, arrow: true }] });
    ctx.restore();
    // лупа: въезжает справа-снизу и встаёт над булавкой на «investigators»
    const u = E.outCubic(clamp((t - ti + .3) / .4)); if (u <= 0) return; const Pz = [W / 2 + (P[0] - W / 2) * z, H / 2 + (P[1] - H / 2) * z], L = [lerp(Pz[0] + 700, Pz[0] + 10, u), lerp(Pz[1] + 500, Pz[1] - 30, u)], r = 150;
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#2a1e14'; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(L[0] + r * .72, L[1] + r * .72); ctx.lineTo(L[0] + r * 1.7, L[1] + r * 1.7); ctx.stroke();
    ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 22; ctx.stroke();
    ctx.fillStyle = 'rgba(200,225,255,.16)'; ctx.beginPath(); ctx.arc(L[0], L[1], r, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 16; ctx.strokeStyle = '#1a1612'; ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = '#c9a54a'; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(L[0], L[1], r * .72, -2.6, -1.9); ctx.stroke(); ctx.restore(); },

  // #32 ВСТАВКА штабель ящиков «NVIDIA»: на «China» рука клеит на ящик бирку «→ CHINA?» (подпись «PROBE REPORTED BY BLOOMBERG» — ядро)
  '1|for moving Nvidia chips into China.': x => { const { ctx, t, T, cam, solo } = x, tc = W_(x, 'China', 1.52);
    if (solo) return; const z = 1 + (cam.z - 1) * .5;
    ctx.save(); shake(ctx, cam); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    // ревью 1 #32: фон — склад Megaspeed (плейт L06, зона за стеклом со стойками и ящиками), не звёздное поле; ящики на переднем плане на полу склада
    MS.draw(ctx, camView({ cx: 1640, cy: 560, k: 2.1 }, { ...cam, z: 1, dx: 0 }, 0), t, T, { blur: 3 });
    const fl = ctx.createLinearGradient(0, 880, 0, H); fl.addColorStop(0, 'rgba(10,14,18,0)'); fl.addColorStop(.25, 'rgba(10,14,18,.55)'); fl.addColorStop(1, 'rgba(10,14,18,.8)'); ctx.fillStyle = fl; ctx.fillRect(-300, 880, W + 600, 500);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; for (const [cx, w] of [[360, 560], [930, 560], [1500, 420]]) { ctx.beginPath(); ctx.ellipse(cx, 936, w * .55, 22, 0, 0, Math.PI * 2); ctx.fill(); }
    const crates = [[360, 930, 560, 330], [930, 930, 560, 330], [640, 600, 560, 330], [1500, 930, 420, 330]];
    crates.forEach(([cx, by, w, h], i) => { ctx.fillStyle = i % 2 ? '#a8804a' : '#b88e54'; ctx.fillRect(cx - w / 2, by - h, w, h); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.strokeRect(cx - w / 2, by - h, w, h);
      ctx.strokeStyle = 'rgba(60,40,20,.5)'; ctx.lineWidth = 5; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(cx - w / 2, by - h + k * h / 4); ctx.lineTo(cx + w / 2, by - h + k * h / 4); ctx.stroke(); }
      ctx.fillStyle = 'rgba(244,236,216,.9)'; ctx.fillRect(cx - w * .32, by - h * .62, w * .64, h * .26); txt(ctx, 'NVIDIA', cx, by - h * .49, h * .17, '#1d3a10', { max: w * .6 }); });
    const pr = A.press(t, { t0: tc - .05, at: [930, 790], fs: 3.2, tip: [0, 0], hold: .12, come: .4 });
    if (pr.mark) { ctx.save(); ctx.translate(930, 790); ctx.rotate(-.08); ctx.fillStyle = '#f4f0e4'; ctx.fillRect(-150, -55, 300, 110); ctx.lineWidth = 5; ctx.strokeStyle = RED; ctx.strokeRect(-150, -55, 300, 110); txt(ctx, '→ CHINA?', 0, 4, 52, RED, { max: 270 }); ctx.restore(); A.track(ctx, 'tag', [930, 790], 'placed'); }
    if (pr.k > .01) { const hp = [lerp(W + 300, pr.to[0], pr.k), lerp(H + 200, pr.to[1], pr.k)]; A.insertArm(ctx, { sh: [hp[0] + 450, hp[1] + 520], hand: hp, k: 3.2, grip: 'open', a: -2.4,
      held: !pr.mark ? A.held(q => { q.rotate(2.4 - .08); q.fillStyle = '#f4f0e4'; q.fillRect(-47, -17, 94, 34); q.lineWidth = 2; q.strokeStyle = RED; q.strokeRect(-47, -17, 94, 34); txt(q, '→ CHINA?', 0, 1, 16, RED, { max: 84 }); }, { abs: 0, id: 'tag' }) : null }); }
    ctx.restore(); },

  // #33 #39 #45 #47 #51 — календарь: прошлая дата с первого кадра, на своём слове — новая (yearFlip, ревью 2 S9)
  '1|November fifth.': yearFlip('OCT 29', 'NOV 5', 'fifth', .44),
  '1|November eighth.': yearFlip('NOV 5', 'NOV 8', 'eighth', .4),
  '1|November ninth.': yearFlip('NOV 8', 'NOV 9', 'ninth', .42),
  '1|November eleventh.': yearFlip('NOV 9', 'NOV 11', 'eleventh', .44),
  '1|November twelfth.': yearFlip('NOV 11', 'NOV 12', 'twelfth', .48),

  // #34 ОБЩИЙ зал комитета: три высоких кресла председателей (в них трое); на «Three» над ними загораются три лампы (подпись — ядро)
  '1|Three chairmen in Congress': x => { const { ctx, t, T, cam, solo } = x, t3 = W_(x, 'Three', 0);
    const v = camView({ cx: 960, cy: 470, k: 1.25 }, cam, .35), lamps = [0, 1, 2].map(i => clamp((t - t3 - .04 - i * .12) / .06));
    ctx.save(); shake(ctx, cam); congress(ctx, v, t, T, { solo, lamps }); ctx.restore(); },

  // #35 СРЕДНИЙ три таблички: на «foreign» — FOREIGN AFFAIRS, на «China» — CHINA COMMITTEE, на «intelligence» — INTELLIGENCE (панорама вправо)
  '1|foreign affairs, the China committee, and': x => { const { ctx, t, T, cam, solo } = x, tf = W_(x, 'foreign', 0), tc = W_(x, 'China', 1.28), ti = W_(x, 'intelligence', 2.4);
    const v = camView({ cx: lerp(900, 1060, E.inOutSine(clamp(t / 2.6))), cy: 430, k: 1.85 }, cam, .15), plates = [tf, tc, ti].map(q => clamp((t - q + .02) / .22));
    ctx.save(); shake(ctx, cam); congress(ctx, v, t, T, { solo, plates, look: [0, .3] }); ctx.restore(); },

  // #38 СРЕДНИЙ Дженсен в кресле с письмом -> вип-пан к помощнику: на «reported» Дженсен опускает письмо; на «worry» помощник кладёт на стол свежую газету
  '1|JENSEN: Publicly reported. AIDE:': x => { const { ctx, t, T, cam, solo, s } = x, tw = s.whip?.t ?? 1.387, tr = W_(x, 'reported', .5), tm = W_(x, 'worry', 2.41);
    const v = whipV(x, { cx: 1005, cy: 500, k: 2.1 }, { cx: 1440, cy: 560, k: 1.7 }, tw), AP = [1745, 985], fA = CEO.fsAt(985);
    const low = E.inOutCubic(clamp((t - tr + .1) / .4)), lp = [lerp(1005, 1030, low), lerp(652, 684, low)], hw = 92 * SEAT.fs;
    const drop = [1612, 702], pr = A.hand(t, [[0, chestP(AP, fA, -70)], [tm - .4, chestP(AP, fA, -70)], [tm, drop], [tm + .25, drop], [tm + .6, null]]);
    ctx.save(); shake(ctx, cam);
    CEO.draw(ctx, v, t, T, { solo, back: () => paperOnDesk(ctx, v, [1600, 708], t >= tm ? 1 : 0), items: [ceoDesk(v)],
      cast: [{ C: C.J, ...SEAT, view: 'front', facing: 1, keys: [[0, 'worried']], look: [0, low > .5 ? .4 : .1], pose: { legs: [] }, y: 1005,
          L: { k: 1, to: at(lp, -hw, 0) }, R: { k: 1, to: at(lp, hw, 0) }, after: (c, out) => { const P = [(out.hl[0] + out.hr[0]) / 2, (out.hl[1] + out.hr[1]) / 2];
            // письмо держат обе кисти за нижние углы (ревью 1 #38: лист не висит на груди); рот открыт выше листа
            c.save(); c.translate(...P); c.scale(out.s, out.s); c.rotate(lerp(0, .35, low) * 0); c.translate(-95, -170 + 30 * low); paperFace(c, 190, 210, 'CONGRESS', { size: 26, ty: .1, lines: 7 }); c.restore(); A.track(c, 'letter', P, 'held');
            for (const q of [out.hl, out.hr]) { c.fillStyle = INK; c.beginPath(); c.arc(q[0], q[1], 13 * out.s, 0, Math.PI * 2); c.fill(); } } },
        { C: C.AIDE, at: AP, fs: fA, view: 'threeQuarter', facing: -1, keys: [[0, 'worried']], look: [-.6, .3], L: pr, y: 1010,
          // правка Рауана: газета в кисти лицом к нам (читается), кисть держит верхний правый угол; на опускании лист ложится (сжатие по высоте)
          //   и в момент «worry» совпадает с газетой на столе (paperOnDesk) — без подмены и пропажи
          heldL: t < tm ? (c, P) => { const u = E.inOutCubic(clamp((t - tm + .4) / .4)), s = v.k * .55; c.save(); c.translate(...P); c.scale(s, s);
            c.translate(lerp(-150, -12 / .55, u), lerp(100, 6 / .55, u)); c.scale(1, lerp(1, .55, u)); c.rotate(-.08 * u); nytFace(c); c.restore(); A.track(c, 'paper', P, 'held'); } : null }] });
    ctx.restore(); },

  // #40 КРУПНО ночь, Дженсен за ноутбуком (через плечо): на «employee» в письме строка «TO: ALL NVIDIA EMPLOYEES»
  '1|Jensen writes to every employee.': x => { const { ctx, t, T, cam, solo } = x, te = W_(x, 'employee', 1.22);
    if (solo) return; const z = 1 + (cam.z - 1) * .5; ctx.save(); shake(ctx, cam);
    const v = camView({ cx: 1005, cy: 600, k: 2.6 }, cam, .2); CEO.draw(ctx, v, t, T, { blur: 6 }); night(ctx, .55);
    // экран ноутбука крупно (перспектива)
    const Q = [[640, 120], [1720, 150], [1680, 820], [680, 860]].map(   // ревью 2 #40: окно на 220 px правее затылка
     ([a, b]) => [W / 2 + (a - W / 2) * z, H / 2 + (b - H / 2) * z]);
    A.quad(ctx, null, Q, 1000, 700, (q, w, h) => { q.fillStyle = '#eef2f6'; q.fillRect(0, 0, w, h); q.fillStyle = '#2a3a4a'; q.fillRect(0, 0, w, 60); txt(q, 'New message', 110, 30, 26, '#fff');
      const typed = 'TO: ALL NVIDIA EMPLOYEES', n = Math.round(typed.length * clamp((t - te + .55) / .55));
      q.fillStyle = INK; q.font = `700 44px ${FONT}`; q.textAlign = 'left'; q.textBaseline = 'middle'; q.fillText(typed.slice(0, n) + (Math.floor(t * 3) % 2 && n < typed.length ? '|' : ''), 50, 130);
      q.fillText('FROM: JENSEN HUANG', 50, 200); q.fillStyle = '#c8ccd2'; q.fillRect(40, 240, w - 80, 3); q.fillStyle = 'rgba(40,50,60,.35)'; for (let i = 0; i < 6; i++) q.fillRect(50, 290 + i * 56, i % 3 === 2 ? 400 : 860, 16);
      if (t > te) { q.fillStyle = `rgba(255,214,80,${.5 * clamp((t - te) / .15)})`; q.fillRect(40, 100, 640, 60); } }, { glow: '180,210,255', glowA: .25 });
    // затылок и плечо — передний план; правка Рауана: без рук у нижнего края (торчали «палка» и кулаки) — вставка чистая
    A.overShoulder(ctx, t, T, { C: C.J, side: 'L', hand: [600, 1000], fs: 2.4, grip: 'fist', dx: -60, noArm: true });
    ctx.restore(); },

  // #43 ОБЩИЙ совет (ревью 1, S6: все сидят, кисти на столе): председательница держит папку «INVESTIGATION» над столом и на «investigation»
  //     кладёт её перед собой (шлепок), папка остаётся лежать надписью к камере
  '1|The board opens an investigation,': x => { const { ctx, t, T, cam, solo } = x, ti = W_(x, 'investigation', .76);
    const v = camView({ cx: 1080, cy: 540, k: 1.6 }, cam, .4), put = ti - .05, FP = TOP.pt(376, 150), UP = at(FP, 6, -40), u = E.inCubic(clamp((t - put + .3) / .3));
    const hand = t < put ? [lerp(UP[0], FP[0] + 20, u), lerp(UP[1], FP[1], u)] : at(FP, 20, 0), lying = t >= put;
    const folderFace = (q, w, h) => { q.fillStyle = '#c8a050'; q.fillRect(0, 0, w, h); q.lineWidth = 1.5; q.strokeStyle = INK; q.strokeRect(0, 0, w, h); q.fillStyle = '#f4f0e2'; q.fillRect(w * .08, h * .3, w * .84, h * .4); txt(q, 'INVESTIGATION', w / 2, h * .5, h * .22, '#a01818', { max: w * .8 }); };
    ctx.save(); shake(ctx, cam);
    BR.draw(ctx, v, t, T, { solo, items: [{ y: 815, draw: c => { if (lying) { TOP.item(c, v, { id: 'folder', x: 312, y: 116, w: 88, h: 40, a: -.06, state: 'lying' }, folderFace);
          if (t - put < .3) glowSpot(c, ...toS(v, FP), 90 * v.k, '255,230,190', .4 * Math.exp(-(t - put) * 9)); } } }],
      cast: [member(C.BG[0], 'H'), member(C.BG[1], 'L', 1), member(C.BM, 'L', 2, { keys: [[0, 'worried']] }), member(C.BG[3], 'L', 0), member(C.BG[4], 'L', 3),
        member(C.BM2, 'R', 1), member(C.BG[2], 'R', 2, { keys: [[0, 'stone']] }),
        member(C.CHAIR, 'R', 0, { look: [-.5, .4], L: { k: 1, to: hand },
          heldL: lying ? null : A.held(q => { q.fillStyle = '#c8a050'; q.fillRect(-120, -10, 240, 120); q.lineWidth = 3; q.strokeStyle = INK; q.strokeRect(-120, -10, 240, 120); q.fillStyle = '#f4f0e2'; q.fillRect(-104, 28, 208, 48); txt(q, 'INVESTIGATION', 0, 52, 26, '#a01818', { max: 196 }); }, { abs: 0, id: 'folder' }) })] });
    ctx.restore(); },

  // #46 ВСТАВКА иск на столе клерка суда (зал суда размыт за листом): на «sue» рука клерка (справа, рукав) ставит штамп
  //     «SHAREHOLDER SUIT · SAN JOSE» крупно (ревью 2 #46: оттиск не читался, рука — стержень сверху)
  '1|Shareholders sue.': x => { const { ctx, t, T: TT, cam, solo } = x, ts = W_(x, 'sue', .56);
    if (solo) return; const z = 1 + (cam.z - 1) * .35; ctx.save(); shake(ctx, cam);
    CT.draw(ctx, camView({ cx: 1060, cy: 520, k: 1.6 }, { ...cam, dx: 0 }, .15), t, TT, { blur: 6 });
    const sq = p => [W / 2 + (p[0] - W / 2) * z, H / 2 + (p[1] - H / 2) * z], Q = [[560, 150], [1360, 150], [1480, 1060], [440, 1060]].map(sq);
    const k = clamp((t - ts) / .12);
    A.quad(ctx, null, Q, 800, 800, (q, w, h) => { paperFace(q, w, h, 'COMPLAINT', { size: 66, ty: .09, lines: 0 }); txt(q, 'SUPERIOR COURT · SAN JOSE', w / 2, h * .17, 30, '#3a3030');
      q.fillStyle = 'rgba(40,40,50,.32)'; for (let i = 0; i < 4; i++) q.fillRect(w * .1, h * (.25 + i * .05), w * (i % 3 === 2 ? .5 : .8), 6);
      if (t >= ts) { stamp(q, [w / 2, h * .58], 680, 'SHAREHOLDER SUIT', k, -.07); if (k > .5) { q.save(); q.translate(w / 2, h * .58); q.rotate(-.07); txt(q, 'SAN JOSE', 0, 150, 56, RED, { ls: 8 }); q.restore(); } } }, { n: 4 });
    const P = sq([960, 640]), pr = A.press(t, { t0: ts, at: P, fs: 3.2, tip: [0, 40], hold: .12, come: .35, from: [W + 200, P[1] - 120], to: [W + 260, P[1] - 60] });
    if (pr.k > .01 && pr.to) { const hp = pr.to; A.insertArm(ctx, { sh: [hp[0] + 560, hp[1] + 90], hand: hp, k: 3.2, grip: 'fist', a: Math.PI / 2, held: A.held(A.PROP.stamp(), { abs: Math.PI / 2, id: 'stamp' }) }); }
    ctx.restore(); },

  // #48 КРУПНО печатный станок: на «second» на бегущей полосе всплывает цифра «2»
  '1|The Times reports a second relationship': x => { const { ctx, t, cam, solo } = x, ts = W_(x, 'second', 1.02);
    if (solo) return; const ph = t * .9, slow = t < ts ? ph : (ts * .9 + (t - ts) * .15);
    ctx.save(); shake(ctx, cam); ctx.fillStyle = '#121216'; ctx.fillRect(0, 0, W, H); pressRun(ctx, t, { y0: 160, h: 760, speed: t < ts ? 1 : .2, phase: slow * .55, roll: slow, k: 1.6, num: t > ts ? E.outBack(clamp((t - ts) / .3)) : 0 }); ctx.restore(); },

  // #49 ШАБЛОН доска: на «Powell» падает и прикалывается второе фото «KIMBERLY POWELL» (под ним полоска «NVIDIA VP, HEALTHCARE» — в кадре целиком),
  //     нитка от фото Дженсена; на «healthcare» рядом карточка «NYT REPORT · NOT CONFIRMED OR DENIED» (ревью 2 #49: подпись резалась рамкой, карточка — краем кадра)
  '1|with Kimberly Powell, Nvidia': x => { const { ctx, t, s, cam, solo } = x; if (solo) return; const tp = W_(x, 'Powell', .76), th = W_(x, 'healthcare', 3.24);
    const face = Cc => (q, w, h) => A.portrait(q, w, h, (c, P, fs) => person(c, A.V1, 0, 0, { C: Cc, at: P, fs, view: 'front', mouth: 'flat', keys: [[0, 'neutral']], blinkOff: true, sp: '' }), { head: .3 });
    const drop = (it, t0) => { const u = clamp((t - t0) / .3); if (u >= 1) return it; const e = E.outCubic(u); return { ...it, y: it.y - (1 - e) * 300, rot: (it.rot || 0) + (1 - e) * .3 }; };
    const items = [{ id: 'j', kind: 'photo', x: 470, y: 420, w: 300, h: 340, rot: -.03, title: 'JENSEN HUANG', draw: face(C.J) }];
    if (t >= tp - .05) { items.push(drop({ id: 'k', kind: 'photo', x: 1010, y: 400, w: 320, h: 360, rot: .02, title: 'KIMBERLY POWELL', draw: face(C.KIM) }, tp - .05));
      items.push(drop({ id: 'kl', kind: 'label', x: 1010, y: 640, w: 600, h: 70, rot: .01, title: 'NVIDIA VP, HEALTHCARE', size: 32, pinned: false }, tp)); }
    if (t >= th - .05) items.push(drop({ id: 'n', kind: 'note', x: 1330, y: 800, w: 480, h: 200, rot: -.03, title: 'NYT REPORT', lines: ['NOT CONFIRMED', 'OR DENIED'], size: 36 }, th - .05));
    const z = 1 + (cam.z - 1) * .3; ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    T.board(ctx, t, { dur: s.dur, items, stringsUnder: true, focus: [980, 540], strings: [{ from: 'j', to: 'k', t0: tp + .1, t1: tp + .5 }, { from: 'k', to: 'n', t0: th + .1, t1: th + .5 }] });
    ctx.restore(); },

  // #50 КРУПНО член совета (BOARD MEMBER): на «more» снимает очки и трёт переносицу
  '1|BOARD MEMBER: How many more are there?': x => { const { ctx, t, T, cam, solo } = x, tm = W_(x, 'more', .22);
    const seat = BR.L.seat('L1.55'), v = camView({ cx: 600, cy: 390, k: 3 }, cam, .25), fs = seat.fs, head = [seat.at[0] + 10 * fs, seat.at[1] - 470 * fs];
    // ревью 2 #50: кисть не идёт поперёк лица — пальцы к виску СНАРУЖИ головы, трёт висок, глаза закрыты (очков у члена совета нет — очки не снимаем)
    const rx = (C.BM.spec.head.rx || 150) * fs, temple = at(head, 0, 0);
    temple[0] += rx + 6 * fs; temple[1] -= 10 * fs;
    const R = A.hand(t, [[tm - .25, null], [tm + .08, temple], [9, temple]]), L = { k: 0 }, rub = t > tm + .1 ? Math.sin((t - tm) * 16) * 6 * fs : 0;
    ctx.save(); shake(ctx, cam);
    BR.draw(ctx, v, t, T, { solo, blur: 3, cast: [{ C: C.BM, ...seat, view: 'threeQuarter', facing: 1, keys: [[0, 'neutral', { eyes: 'dot', brows: [10, .6], mouth: 'flat' }], [tm + .1, 'neutral', { eyes: 'closed', brows: [14, .7], mouth: 'flat' }]], look: [.3, .1], pose: { legs: [] },
      R: R.k ? { k: R.k, to: at(R.to, 0, rub) } : R, L }] });
    ctx.restore(); },

  // #53 ОБЩИЙ кабинет утром: на «morning» жалюзи поднимаются, в кабинет падает холодный свет
  '1|That same morning,': x => { const { ctx, t, T, cam, solo } = x, tm = W_(x, 'morning', .38);
    if (solo) return; const v = camView({ cx: 960, cy: 540, k: 1.1 }, cam, .4), up = clamp((t - tm + .15) / .55);
    ctx.save(); shake(ctx, cam); CEO.draw(ctx, v, t, T, { back: () => { jacketOnChair(ctx, v, 0); blinds(ctx, v, up); }, items: [ceoDesk(v)] });
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(120,150,200,${.22 * up})`; ctx.fillRect(0, 0, W, H); ctx.restore(); night(ctx, .35 * (1 - up));
    ctx.restore(); },

  // #55 ВСТАВКА табличка на двери «JENSEN HUANG — CEO»: на «immediately» рука снимает её с двери
  '1|Effective immediately.': x => { const { ctx, t, T, cam, solo } = x, ti = W_(x, 'immediately', .44);
    if (solo) return; const v = camView({ cx: 470, cy: 330, k: 3.4 }, cam, .25), PL = [470, 330];
    const pk = A.hand(t, [[ti - .4, null], [ti, PL], [ti + .12, PL], [ti + .75, [PL[0] + 95, PL[1] + 70]], [ti + 1.4, [PL[0] + 300, PL[1] + 150]]]), off = t > ti + .12;   // ревью 2 #55: табличку уносят, а не она исчезает
    const P = off ? pk.to : PL;
    ctx.save(); shake(ctx, cam); REV.draw(ctx, v, t, T, {});
    if (off) { const S = toS(v, PL); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(S[0] - 72 * v.k, S[1] - 20 * v.k, 144 * v.k, 40 * v.k); }   // светлый след на двери
    const S = toS(v, P); ctx.save(); ctx.translate(...S); ctx.rotate(off ? .12 * clamp((t - ti - .12) / .3) : 0); const w = 140 * v.k, h = 38 * v.k;
    ctx.fillStyle = '#c9a54a'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.lineWidth = 2 * v.k; ctx.strokeStyle = INK; ctx.strokeRect(-w / 2, -h / 2, w, h); txt(ctx, 'JENSEN HUANG — CEO', 0, 1, h * .42, INK, { max: w * .9 }); ctx.restore();
    A.track(ctx, 'plate', S, off ? 'held' : 'placed');
    if (pk.k > .01) { const hp = [lerp(W + 200, S[0] + 40 * v.k, pk.k), lerp(S[1] + 300, S[1] + 6 * v.k, pk.k)]; A.insertArm(ctx, { C: C.AIDE, sh: [hp[0] + 560, hp[1] + 160], hand: hp, k: v.k * .9, grip: 'pinch', a: -2.9 }); }
    ctx.restore(); },

  // #56 СРЕДНИЙ трейдеры: на «fourteen» табло «NVDA −14%»; на «lunch» трейдер роняет сэндвич
  '1|The stock drops fourteen percent before lunch.': x => { const { ctx, t, T, cam, solo } = x, tf = W_(x, 'fourteen', .66), tl = W_(x, 'lunch', 1.96);
    const v = camView({ cx: 1010, cy: 455, k: 1.12 }, cam, .35), P1 = [1150, 1000], P2 = [830, 1030], f1 = TR.fsAt(P1[1]), f2 = TR.fsAt(P2[1]);
    const hold = chestP(P1, f1, -60), ts = A.toss(t, { t0: tl - .1, from: [hold[0] + 4, hold[1] - 6], to: [hold[0] - 30, P1[1] - 10], h: 10, dur: .3, spin: .3, flat: .5 });
    ctx.save(); shake(ctx, cam);
    TR.draw(ctx, v, t, T, { solo, back: () => tickerBoard(ctx, v, { red: clamp((t - tf) / .08), text: t >= tf ? '▼ −14%' : '▼ 3.2%' }),
      items: [{ y: P1[1] + 1, draw: c => { if (ts.state === 'held') return; const P = toS(v, ts.P); sandwichAt(c, P, f1 * v.k, ts.a, ts.sy); A.track(c, 'sandwich', P, ts.state === 'air' ? 'air' : 'lying'); } }],
      cast: [{ C: C.TRD2, at: P2, fs: f2, view: 'threeQuarter', facing: 1, keys: [[0, 'neutral'], [tf + .1, 'shock']], sp: '', look: [.3, -.6] },
        { C: C.TRD, at: P1, fs: f1, view: 'threeQuarter', facing: -1, keys: [[0, 'neutral'], [tf + .1, 'nervous'], [tl - .05, 'shock']], look: [-.2, -.6], sp: '',
          L: ts.state === 'held' ? { k: 1, to: hold } : A.hand(t, [[tl - .1, hold], [tl + .4, null]]), heldL: ts.state === 'held' ? sandwich : null }] });
    ctx.restore(); },

  // #58 ОБЩИЙ пресс-зал Минюста: задник «U.S. DEPARTMENT OF JUSTICE», флаги, кафедра; и.о. генпрокурора за кафедрой, кисти на её крае;
  //     из зала бьют вспышки фотографов, на «general» — серия (подпись — ядро) (ревью 2 #58: был фиолетовый пол без задника)
  '1|And the acting attorney general': x => { const { ctx, t, T: TT, cam, solo } = x, tg = W_(x, 'general', .74);
    const v = camView({ cx: 960, cy: 440, k: 1.5 }, cam, .15), sp = DJ.L.stand('speaker');
    ctx.save(); shake(ctx, cam);
    DJ.draw(ctx, v, t, TT, { solo, cast: [{ C: C.AG, ...sp, view: 'front', facing: 1, keys: [[0, 'neutral', { eyes: 'dot', mouth: 'flat' }]], sp: '', look: [0, .05], L: { k: 1, to: [902, 648] }, R: { k: 1, to: [1018, 648] } }] });
    if (!solo) [.08, .4, tg - .06, tg + .04, tg + .22, tg + .45].forEach((q, i) => { const k = gauss(t, q, .03); if (k > .02) { const P = [[300, 1010], [1640, 1030], [560, 1060], [1380, 1050], [820, 1070], [1180, 1040]][i]; glowSpot(ctx, P[0], P[1], 380, '255,255,250', .85 * k); glowSpot(ctx, P[0], P[1], 60, '255,255,255', k); } });
    ctx.restore(); },

  // #61 ОБЩИЙ пустой кабинет: кресло пустое, кожанка на спинке, кресло чуть покачивается; на «boss» гаснет настольная лампа
  '1|Just a company with no boss.': x => { const { ctx, t, T, cam, solo } = x, tb = W_(x, 'boss', 1.26);
    if (solo) return; const v = camView({ cx: 1000, cy: 560, k: 1.6 }, cam, .4), on = A.lampK(t, tb, { off: true, dur: .2 });
    ctx.save(); shake(ctx, cam); CEO.draw(ctx, v, t, T, { back: () => jacketOnChair(ctx, v, 0, Math.sin(t * 2.2) * .04 * Math.exp(-t)), items: [ceoDesk(v)] });
    A.lamp(ctx, v, { P: [1330, 520], on, r: 260, pool: [1280, 700, 260], room: .55 });
    ctx.restore(); },
};
// проекция карты шаблона (тот же вид — та же точка, что у T.map)
const T_proj = view => MAPP(W, H, view);

export const OVER = {};
export const SKIP_PROPS = Object.fromEntries(Object.keys(SHOTS).map(k => [k, NOSKIP]));
export const FLASH = { '1|And the acting attorney general': false };
export const LAMP = { '1|Just a company with no boss.': true };
