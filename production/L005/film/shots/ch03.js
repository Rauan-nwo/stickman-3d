// film/shots/ch03.js — постановка гл. 3 «Why Silver» L005 (исполнитель гл. 0–4). Помощники — ch00.js. Подача — «объяснение»: проезды, гэг с ковбоями.
// 3D — зал COMEX 70-х #108 (clips3d/ch03.js; здесь — запасной 2D-кадр).
import { clamp, lerp, E, W, H, toS, A, INK, RED, CREAM, MONO, SERIF, hero, scene, txt, stampMark, stampTool, bigNum, pop, ez, hash01, PR, LOC,
  wt, fv, fvTravel, mv, up, sit, rel, ex, reach, spread, walkTo, onDesk, tag, item, hiMark, tplAt, insetPlate, vignette, bunkerDesk, stamp, crt, board } from './ch00.js';
import { deskSurface } from './ch00.js';
import { armTo, WOOD, LOW, lower3, numCard, bigTV, titleLeaf } from './ch00.js';
import { calendar } from './ch00.js';
import { sheet, bigCalc } from './ch01.js';
import { drawBar } from './ch02.js';
import { skipAll } from './lib.js';
import { tableBg } from '../../animatic/items.js';

const HOF = LOC['L06-hunt-office'], SM = LOC['L12-smelter'], TF = LOC['L19-tiffany'], FF = LOC['L13-film-factory'], CF = LOC['L15-comex-floor'], BA = LOC['L18-bache'],
  VT = LOC['L07-vault'], AF = LOC['L08-airfield'];
// золотой слиток (экран)
const goldBar = (c, P, s) => { c.save(); c.filter = 'sepia(1) saturate(4) hue-rotate(-12deg) brightness(1.05)'; drawBar(c, P, s, 'Au 999'); c.restore(); };
// блик-звёздочка (экран)
export function glint(c, P, r, a = 1) { if (a <= 0) return; c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,255,255,${clamp(a).toFixed(3)})`; c.beginPath();
  for (let i = 0; i < 8; i++) { const q = i % 2 ? r * .2 : r, an = i * Math.PI / 4; c.lineTo(P[0] + Math.cos(an) * q, P[1] + Math.sin(an) * q); } c.closePath(); c.fill(); c.restore(); }
// серебряная монета лёжа (экран): центр P, радиус r, rot — кувырок (0 — плашмя)
export function silverCoin(c, P, r, rot = 0) { const sy = .42 + .5 * Math.abs(Math.sin(rot)), th = r * .12; c.save(); c.translate(P[0], P[1]); c.lineWidth = Math.max(2, r * .05); c.strokeStyle = INK;
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(r * .08, th + r * .1, r * 1.02, r * .42, 0, 0, 7); c.fill();
  c.fillStyle = '#8c939e'; c.beginPath(); c.ellipse(0, th, r, r * sy, 0, 0, Math.PI); c.lineTo(-r, 0); c.ellipse(0, 0, r, r * sy, 0, Math.PI, 0, true); c.closePath(); c.fill(); c.stroke();
  const g = c.createLinearGradient(-r, -r * sy, r, r * sy); g.addColorStop(0, '#f2f4f8'); g.addColorStop(.5, '#c4cad3'); g.addColorStop(1, '#9aa2ae'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, r, r * sy, 0, 0, 7); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(60,66,78,.5)'; c.lineWidth = r * .04; c.beginPath(); c.ellipse(0, 0, r * .78, r * sy * .78, 0, 0, 7); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-r * .35, -r * sy * .35, r * .22, r * sy * .1, -.4, 0, 7); c.fill(); c.restore(); }
// серебряная вилка лёжа (экран): P — центр, s — масштаб, a — поворот
export function silverFork(c, P, s, a = 0) { c.save(); c.translate(P[0], P[1]); c.rotate(a); c.scale(s, s); c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = INK;
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(10, 18, 230, 20, 0, 0, 7); c.fill();
  const g = c.createLinearGradient(0, -20, 0, 20); g.addColorStop(0, '#f2f4f8'); g.addColorStop(1, '#9aa2ae'); c.fillStyle = g;
  c.beginPath(); c.moveTo(-220, -10); c.quadraticCurveTo(-120, -16, -20, -6); c.lineTo(30, -6); c.lineTo(40, -22); c.lineTo(150, -24); c.lineTo(150, 24); c.lineTo(40, 22); c.lineTo(30, 6); c.lineTo(-20, 6); c.quadraticCurveTo(-120, 16, -220, 10); c.quadraticCurveTo(-236, 0, -220, -10); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#0b0d16'; for (const y of [-12, 0, 12]) c.fillRect(70, y - 2.5, 82, 5);
  c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(-180, -6, 120, 3); c.restore(); }
// ковбой с ружьём у самолёта (стоящий)
const cow = (L, i, spot, o = {}) => { const C = up(L, 'cowboy', spot, { i, keys: [[0, 'stone']], heldR: PR.rifle, sp: '', ...o }); return C; };
// тьма аэродрома с пятном прожектора (экран): P — центр пятна, r — радиус, a — сила тьмы
const spotlight = (c, P, r, a) => { c.save(); const g = c.createRadialGradient(P[0], P[1], r * .35, P[0], P[1], r); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(2,4,12,${a.toFixed(3)})`);
  c.fillStyle = g; c.fillRect(-100, -100, W + 200, H + 200); c.globalCompositeOperation = 'lighter'; const g2 = c.createRadialGradient(P[0], P[1], 0, P[0], P[1], r); g2.addColorStop(0, `rgba(255,240,200,${(.25 * a).toFixed(3)})`); g2.addColorStop(1, 'rgba(255,240,200,0)');
  c.fillStyle = g2; c.fillRect(0, 0, W, H); c.restore(); };
// ружьё ковбоя в кисти под углом a (0 — ствол вверх на плечо, 1.25 — опущено наискось, ствол вперёд-вниз): приклад никогда не упирается в землю
const rifleAt = a => A.held(x => PR.rifle(x, [0, 0], 1, {}), { abs: a, id: 'rifle' });
// ночь аэродрома: общий мягкий сумрак (без чёрного круга) + конус прожектора сверху на точку P (экран), ширина r, сила сумрака dark, k — свет включён
const beam = (c, P, r, dark, k = 1) => { c.save(); c.fillStyle = `rgba(4,8,20,${dark.toFixed(3)})`; c.fillRect(-160, -160, W + 320, H + 320); if (k > 0) { c.globalCompositeOperation = 'lighter';
  const g = c.createLinearGradient(P[0], -100, P[0], P[1] + r * .4); g.addColorStop(0, `rgba(255,240,200,${(.22 * k).toFixed(3)})`); g.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = g;
  c.beginPath(); c.moveTo(P[0] - r * .12, -100); c.lineTo(P[0] + r * .12, -100); c.lineTo(P[0] + r * .62, P[1] + r * .4); c.lineTo(P[0] - r * .62, P[1] + r * .4); c.closePath(); c.fill(); } c.restore(); };
// третий самолёт — силуэт в ночном небе с бортовыми огнями (на плейте два)
const jet3 = (c, P, s, t) => { c.save(); c.translate(P[0], P[1]); c.scale(s, s); c.rotate(-.08); c.fillStyle = '#1a2030'; c.strokeStyle = '#0a0c14'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(-190, 0); c.quadraticCurveTo(-200, -14, -170, -16); c.lineTo(170, -12); c.quadraticCurveTo(200, -6, 190, 6); c.lineTo(-170, 10); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-20, -4); c.lineTo(-90, 70); c.lineTo(-50, 70); c.lineTo(50, 0); c.closePath(); c.fill(); c.beginPath(); c.moveTo(150, -10); c.lineTo(190, -60); c.lineTo(205, -60); c.lineTo(185, -4); c.closePath(); c.fill();
  const bl = Math.sin(t * 9) > 0; c.fillStyle = bl ? '#ff4030' : '#601810'; c.beginPath(); c.arc(-90, 70, 6, 0, 7); c.fill(); c.fillStyle = '#fff4c0'; c.beginPath(); c.arc(-190, 0, 7, 0, 7); c.fill(); c.restore(); };
// плёнка: полоса с перфорацией бежит по кадру (экран)
const filmStrip = (c, y, h, t, sp = 400) => { c.save(); c.fillStyle = '#2a1e14'; c.fillRect(-20, y - h / 2, W + 40, h); c.lineWidth = 4; c.strokeStyle = INK; c.strokeRect(-20, y - h / 2, W + 40, h);
  const off = (t * sp) % 90; for (let x = -90 + off; x < W + 90; x += 90) { c.fillStyle = '#e8dcc0'; c.fillRect(x, y - h / 2 + 8, 34, 18); c.fillRect(x, y + h / 2 - 26, 34, 18); c.fillStyle = 'rgba(200,190,170,.35)'; c.fillRect(x - 20, y - h * .3, 76, h * .6); } c.restore(); };

export const SHOTS = {
  "3|That's about thirty flights": numCard('≈ 30 FLIGHTS', 'thirty', 'NOT 3 · ≈ 1,244 TONS'),   // T-number ядра стоял готовым с первого кадра — своя карточка: впечатывается/досчитывает на слове
  // #96 СРЕДНИЙ Херберт читает закон: лист PRIVATE GOLD — U.S. LAW в его руке; на «allowed» рука Банкера бьёт штамп NOT ALLOWED
  '3|Except Americans': x => { const { t } = x, ta = wt(x, 'allowed');
    insetPlate(x, HOF, [940, 560, 1.4], { desk: WOOD.hunt, dk: .06, over: c => { vignette(c, .5); sheet(c, [W / 2 - 40, H * .55], 880, 800, [['PRIVATE GOLD', 90, .17], ['— U.S. LAW —', 54, .3, '#3a3040'], ['—', 0, .42], ['—', 0, .5], ['—', 0, .58], ['1933 – 1974', 46, .82, '#3a3040']], -.02);
      armTo(c, hero('herbert'), [W / 2 - 520, H * .72], [-200, H + 240], 3, { grip: 'pinch', side: -1, lit: 'auto' });
      stamp(c, x, hero('bunker'), 'NOT ALLOWED', [W / 2 - 20, H * .62], ta, { w: 600 }); } }); },
  // #97 ОБЩИЙ офис: календарь на стене — на «1974» на гвоздь падает листок DEC 31, 1974; Банкер оборачивается к нему (2,5D проезд)
  '3|Not until the end of 1974': x => { const { t } = x, L = HOF.L, c3 = mv(x, L, 'travelR', { u0: .3, u1: .9, su: .1 }), ty = wt(x, '1974');
    scene(x, L, c3, { cast: [bunkerDesk({ keys: ex(x, 'calm', 'question', '1974'), look: [.7 * ez(t, ty - .3, .3), -.2] })], back: (c, V) => { const v = V([420, 480], 9.6); calendar(c, x, toS(v, [420, 428]), 140 * v.k, ['DEC 31, 1974'], ty); }, over: (c, r) => onDesk(c, r[0]) }); },
  // #98 ОБЩИЙ братья у стола: на столе золотой и серебряный слиток; на «little» Херберт пододвигает серебряный к Банкеру (smug)
  '3|So the brothers looked at gold': x => { const { t } = x, L = HOF.L, c3 = mv(x, L, 'pushIn', { u0: .1, u1: .5, su: 0, z: 1.2, zx: 120, zy: 50 }), tl = wt(x, 'little');
    const Hb = up(L, 'herbert', 'frontR', { dx: -130, facing: -1, keys: ex(x, 'calm', 'smug', 'little'), look: [-.3, .5] }), k = ez(t, tl, .45), SBP = [lerp(1320, 1220, k), 618];
    Hb.R = A.hand(t, [[tl - .4, null], [tl, [SBP[0] + 40, 612]], [tl + .45, [SBP[0] + 40, 612]], [tl + .8, null]]);
    scene(x, L, c3, { cast: [bunkerDesk({ keys: ex(x, 'calm', 'smug', 'little', -.2), look: [.4, .5] }), Hb], items: [{ z: 8.05, draw: (c, r, V) => { const v = V([1120, 615], 8.1); goldBar(c, toS(v, [1110, 618]), .7 * v.k); drawBar(c, toS(v, SBP), .7 * v.k); } }],
      over: (c, r) => onDesk(c, r[0]) }); },
  // #100 ВСТАВКА серебро на верстаке плавильни: на «everywhere» по ложкам и чайникам бегут блики (2,5D проезд)
  '3|Silver was everywhere': x => { const { t } = x, L = SM.L, c3 = mv(x, L, 'travelL', { u0: .2, u1: .75, su: 0, z: 1.3, zx: -220, zy: 20 }), te = wt(x, 'everywhere');
    scene(x, L, c3, { over: (c, r, V) => { [[330, 560], [450, 548], [560, 560], [690, 540], [820, 556], [930, 548], [1050, 560]].forEach(([px, py], i) => { const v = V([px, py], 10.1), a = Math.sin(Math.PI * clamp((t - te - i * .06) / .3)); glint(c, toS(v, [px, py - 10]), 46 * v.k, a); }); } }); },
  // #101 (вместо T-object) на «Coins» на стол под лампой со звоном сыплются серебряные монеты (ребро, гурт, блик)
  '3|Coins,': x => { const { t } = x, tc = wt(x, 'coins', .02); tableBg(x.ctx, W, H, t); const c = x.ctx;
    for (let i = 0; i < 9; i++) { const t0 = tc + i * .035, u = clamp((t - t0) / .28); if (u <= 0) continue; const X = W * (.3 + .4 * hash01(i + 3)), Y1 = H * (.76 + .1 * hash01(i + 11)), Y = lerp(H * .2, Y1, E.outBounce ? E.outBounce(u) : u * u);
      silverCoin(c, [X, Y], 120, u < 1 ? (t - t0) * 14 : 0); } },
  // #103 (вместо T-object) на «forks» рядом с монетами ложатся три серебряные вилки
  "3|grandma's forks": x => { const { t } = x, tf = wt(x, 'forks'); tableBg(x.ctx, W, H, t); const c = x.ctx;
    for (let i = 0; i < 4; i++) silverCoin(c, [W * (.12 + .07 * i), H * (.86 + .03 * (i % 2))], 95, 0);
    for (let i = 0; i < 3; i++) { const t0 = tf - .2 + i * .1, u = E.outCubic(clamp((t - t0) / .25)); if (u <= 0) continue; silverFork(c, [W * (.58 + .06 * i), lerp(H * .35, H * (.74 + .05 * i), u)], 2.2, -.12 + i * .06 + (1 - u) * .5); } },
  // #102 ВСТАВКА витрина ювелира: на «rings» в витрине вспыхивает кольцо
  '3|rings,': x => { const { t } = x, L = TF.L, v = fv(x, L, [600, 600, 1.6], { dx: 10, dk: .1 }), tr = wt(x, 'rings', .02);
    scene(x, L, v, { over: c => { const S = toS(v, [600, 660]); c.save(); c.fillStyle = '#5a1a2a'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.ellipse(S[0], S[1] + 30, 120, 44, 0, 0, 7); c.fill(); c.stroke(); c.restore();
      item(c, 'ring', [S[0], S[1] - 10], .55, t); glint(c, [S[0] - 30, S[1] - 40], 110, Math.sin(Math.PI * clamp((t - tr) / .45))); } }); },
  // #104 ВСТАВКА фабрика плёнки: по кадру бежит плёнка; на «film» ярлык FILM = SILVER
  '3|Even photo film': x => { const { t } = x, L = FF.L, v = fv(x, L, [450, 560, 1.6], { dx: 40, dk: .05 }), tf = wt(x, 'film');
    scene(x, L, v, { blur: 6, over: c => { deskSurface(c, ['#d8e0e4', '#9aa6ae']); c.save(); c.translate(0, H * .62); c.rotate(-.06); filmStrip(c, 0, 230, t * .15); c.restore(); tag(c, 'FILM = SILVER', [W * .5, H * .14], t, tf, { size: 70 }); } }); },
  // #106 СРЕДНИЙ Банкер за столом потирает руки на «buyer» (smug)
  '3|One rich enough buyer': x => { const { t } = x, L = HOF.L, c3 = mv(x, L, 'pushIn', { u0: .35, u1: .7, su: .2, z: 1.25, zy: -40 }), tb = wt(x, 'buyer');
    const B = bunkerDesk({ keys: ex(x, 'calm', 'smug', 'buyer') }), k = ez(t, tb - .3, .25); if (k > 0) { const rub = 10 * Math.sin((t - tb) * 22); B.L = { k: 1, to: [lerp(872, 912, k) + rub, lerp(644, 586, k)] }; B.R = { k: 1, to: [lerp(982, 940, k) - rub, lerp(644, 584, k)] }; }
    scene(x, L, c3, { cast: [B], over: (c, r) => onDesk(c, r[0]) }); },
  // #107 ВСТАВКА зал COMEX: ЭЛТ-монитор, на «push» линия цены прыгает вверх (шаблон ядра); рука брокера стучит по монитору
  '3|could push the price': x => { const { t } = x, tp = wt(x, 'push');
    insetPlate(x, CF, [1300, 560, 1.45], { dx: -30, dk: .07, over: c => { vignette(c, .5); crt(c, x, [W / 2 - 60, H / 2 + 50], 1300, { a: .02 });
      armTo(c, hero('broker80'), [W - 300, H * .62 - 30 * Math.abs(Math.sin(Math.max(0, t - tp) * 18)) * (t > tp && t < tp + .4 ? 1 : 0)], [W + 220, H + 200], 3, { grip: 'point', side: 1, lit: 'auto' }); } }); },
  // #108 ОБЩИЙ зал COMEX 70-х (→3D comex; 2D-запас): на «Wall» над ямой вспыхивает табло SILVER FUTURES
  '3|And the Hunts didn': x => { const { t } = x, L = CF.L, v = fvTravel(x, L, 'travelL', 'travelR'), tw = wt(x, 'wall');
    scene(x, L, v, { cast: [up(L, 'crowd80', 'pitC', { i: 1, keys: [[0, 'smile']] }), up(L, 'crowd80', 'pitR', { i: 3, facing: -1, keys: [[0, 'calm']] }), up(L, 'broker80', 'front', { keys: [[0, 'smile']], look: [.3, -.3] })],
      back: c => { const on = t < tw ? 0 : t < tw + .05 ? 1 : t < tw + .1 ? .3 : 1; if (on > 0) board(c, CF, v, [['SILVER FUTURES', '#ffc860', on]]); } }); },
  // #109 КРУПНО брокер с контрактом: лист SILVER FUTURES CONTRACT в его руке; на «paper» рука клерка бьёт штамп PAPER
  '3|on paper.': x => { const { t } = x, tp = wt(x, 'paper', .04);
    insetPlate(x, CF, [1000, 580, 1.45], { desk: WOOD.comex, dk: .05, over: c => { vignette(c, .5); sheet(c, [W / 2 + 40, H * .55], 820, 820, [['SILVER FUTURES', 74, .16], ['CONTRACT', 74, .27], ['—', 0, .42], ['5,000 OZ', 56, .55, '#3a3040'], ['—', 0, .68], ['—', 0, .76]], .03);
      armTo(c, hero('broker80'), [W / 2 - 400, H * .74], [-220, H + 260], 3, { grip: 'pinch', side: -1, lit: 'auto' }); stamp(c, x, hero('clerk80'), 'PAPER', [W / 2 + 60, H * .66], tp + .04, { w: 520 }); } }); },
  // #110 СРЕДНИЙ брокер с бланком: на «contract» поднимает бланк 5,000 OZ · LATER, на «later» бланк трепещет в руке; клерк рядом
  '3|Most traders buy a contract': x => { const { t } = x, L = CF.L, v = fv(x, L, [1150, 570, 1.5], { dx: -30, dk: .06 }), tc = wt(x, 'contract'), tl = wt(x, 'later');
    const B = up(L, 'broker80', 'front', { dx: 140, facing: 1, keys: ex(x, 'calm', 'smile', 'contract') }); B.R = A.hand(t, [[0, rel(B, 90, 430)], [tc - .2, rel(B, 90, 430)], [tc + .1, rel(B, 150, 760)]], { over: .05 });
    scene(x, L, v, { cast: [B, up(L, 'clerk80', 'aisle', { dx: 110, facing: -1, keys: [[0, 'calm']], look: [-.4, -.2] })], over: (c, r) => { const b = r[0]; if (!b) return; const fl = t > tl ? Math.sin((t - tl) * 30) * .12 * Math.exp(-(t - tl) * 2) : 0;
      sheet(c, [b.hr[0] + 60, b.hr[1] - 110], 300, 220, [['5,000 OZ', 50, .35], ['LATER', 46, .7, RED]], -.05 + fl, '#efe7d4'); } }); },
  // #111 ОБЩИЙ офис Bache: трейдер у стола с трубкой; календарь на стене — листки MAR → APR → DELIVERY DAY (2,5D наезд)
  '3|and sell it before the date': x => { const { t } = x, L = BA.L, c3 = mv(x, L, 'pushIn', { u0: .1, u1: .5, kind: 'push', su: .3 });
    const T = up(L, 'trader80', 'aisle', { facing: -1, keys: [[0, 'smile']], handset: 'L', handsetK: 1, look: [-.6, -.3] });
    scene(x, L, c3, { cast: [T], back: (c, V) => { const v = V([600, 330], 14); calendar(c, x, toS(v, [600, 260]), 210 * v.k, ['MAR', 'APR', 'DELIVERY DAY'], wt(x, 'date')); } }); },
  // #112 ОБЩИЙ братья у календаря DELIVERY DAY (calm), 2,5D кран
  '3|The Hunts waited for the date': x => { const { t } = x, L = HOF.L, c3 = mv(x, L, 'travelL', { u0: .55, u1: .8, su: 0 });
    const Hb = up(L, 'herbert', 'frontR', { dx: -40, facing: -1, keys: [[0, 'calm']], heldL: PR.calculator, look: [.3, -.6] }); Hb.L = { k: 1, to: rel(Hb, 95, 505) };
    scene(x, L, c3, { cast: [bunkerDesk({ keys: [[0, 'calm']], look: [.6, -.3] }), Hb], back: (c, V) => { const v = V([420, 480], 9.6); calendar(c, x, toS(v, [420, 428]), 140 * v.k, ['DELIVERY DAY'], wt(x, 'waited', .1)); }, over: (c, r) => onDesk(c, r[0]) }); },
  // #113 КРУПНО Банкер: на «metal» бьёт ладонью по столу (smug), телефоны подпрыгивают
  '3|and said: "Give us the metal': x => { const { t } = x, L = HOF.L, c3 = mv(x, L, 'pushIn', { u0: .4, u1: .7, su: .3, z: 1.3, zy: -20 }), tm = wt(x, 'metal');
    const B = bunkerDesk({ keys: ex(x, 'calm', 'smug', 'metal') }); B.R = A.hand(t, [[0, [982, 644]], [tm - .35, [1010, 470]], [tm, [1000, 646]], [tm + .6, [1000, 646]]]); if (t > tm && t < tm + .2) B.pose = { legs: [], dy: 5 };
    scene(x, L, c3, { cast: [B], over: (c, r) => { onDesk(c, r[0]); if (t > tm && t < tm + .3) { const h = r[0].hr; c.save(); c.strokeStyle = 'rgba(255,240,200,.8)'; c.lineWidth = 5; for (let i = 0; i < 6; i++) { const a = -Math.PI * (.1 + .16 * i); c.beginPath(); c.moveTo(h[0] + Math.cos(a) * 40, h[1] + Math.sin(a) * 20); c.lineTo(h[0] + Math.cos(a) * 90, h[1] + Math.sin(a) * 45); c.stroke(); } c.restore(); } } }); },
  // #114 СРЕДНИЙ брокер смеётся над Хербертом: «Nobody takes delivery.» (smile), рука на животе
  '3|BROKER: Nobody takes delivery': x => { const { t } = x, L = CF.L, v = fv(x, L, [1080, 590, 1.5], { dx: 30, dk: .06 });
    const B = up(L, 'broker80', 'front', { dx: 60, facing: 1, keys: [[0, 'smile']], pose: { dy: 6 * Math.abs(Math.sin(t * 12)) } }); B.L = { k: 1, to: rel(B, 40, 420) }; B.R = reach(t, .7, rel(B, 220, 640), { hold: .5 });
    scene(x, L, v, { cast: [B, up(L, 'herbert', 'aisle', { facing: -1, keys: [[0, 'calm']], heldL: PR.calculator })] }); },
  // #115 КРУПНО Херберт: «We do.» — на «do» поправляет очки (smug); брокер с отвисшей челюстью
  '3|HERBERT: We do': x => { const { t } = x, L = CF.L, v = fv(x, L, [1170, 540, 1.6], { dx: 15, dk: .05 }), td = wt(x, 'do', .12);
    const Hb = up(L, 'herbert', 'aisle', { facing: -1, keys: [[0, 'smug']], heldL: PR.calculator }); Hb.R = reach(t, td + .05, rel(Hb, 40, 720), { hold: .3, come: .15 });
    scene(x, L, v, { cast: [up(L, 'broker80', 'front', { dx: 90, facing: 1, keys: ex(x, 'smile', 'jawDrop', 'do') }), Hb] }); },
  // #116 ОБЩИЙ хранилище, проезд к воротам: Херберт идёт по проходу; ярлык TRUCKS → VAULTS; на «Switzerland» на воротах табличка SWITZERLAND
  '3|Trucks full of bars': x => { const { t } = x, L = VT.L, v = fvTravel(x, L, [960, 600, 1.2], [960, 590, 1.55]), tsw = wt(x, 'switzerland');
    const Hb = up(L, 'herbert', 'far', { facing: 1, view: 'front', keys: [[0, 'calm']], heldL: PR.calculator }); walkTo(Hb, L, t, [[870, 700], [820, 870]], 0, x.d, { view: 'front', keepView: true });
    scene(x, L, v, { flat: true, cast: [Hb], over: c => { if (false) { const S = toS(v, [960, 430]), dy = -60 * (1 - E.outBack(clamp((t - tsw) / .3)));
      c.save(); c.strokeStyle = '#8a8a90'; c.lineWidth = 3; c.beginPath(); c.moveTo(S[0] - 90, S[1] - 46 + dy); c.lineTo(S[0], S[1] - 80 + dy); c.lineTo(S[0] + 90, S[1] - 46 + dy); c.stroke(); c.restore();
      tag(c, 'SWITZERLAND', [S[0], S[1] + dy], t, tsw, { size: 44, bg: '#e8e2d2', a: 0 }); } } }); },
  // #118 ОБЩИЙ аэродром ночью: прожекторы шарят по самолётам; на «three» ярлык 3 JETS
  '3|three cargo jets': x => { const { t } = x, L = AF.L, v = fv(x, L, [960, 470, 1.4], { dx: 40, dk: .07 }), t3 = wt(x, 'three', .02);
    scene(x, L, v, { over: c => { c.save(); c.globalCompositeOperation = 'lighter'; [[300, 120, 1], [1620, 120, -1]].forEach(([px, py, d], i) => { const S = toS(v, [px, py]), a = .9 + d * .35 * Math.sin(t * 1.5 + i);
      const g = c.createLinearGradient(S[0], S[1], S[0] + Math.cos(a) * 1400 * d, S[1] + Math.sin(Math.abs(a)) * 900); g.addColorStop(0, 'rgba(255,240,200,.22)'); g.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = g;
      c.beginPath(); c.moveTo(S[0], S[1]); c.lineTo(S[0] + Math.cos(a - .1) * 1500 * d, S[1] + Math.sin(Math.abs(a - .1)) * 1000); c.lineTo(S[0] + Math.cos(a + .1) * 1500 * d, S[1] + Math.sin(Math.abs(a + .1)) * 1000); c.closePath(); c.fill(); }); c.restore();
      jet3(c, [lerp(W * .2, W * .45, clamp(t / x.d)), lerp(H * .2, H * .12, clamp(t / x.d))], .9, t); tag(c, '3 JETS', [W * .74, H * .16], t, t3, { size: 80 }); } }); },
  // #119 ВСТАВКА поддоны слитков у самолёта: погрузчик подвозит поддон; на «forty» ярлык 40,000,000 OZ
  '3|forty million ounces': x => { const { t } = x, L = AF.L, v = fv(x, L, [470, 540, 1.6], { dx: 30, dk: .06 }), tf = wt(x, 'forty', .02);
    scene(x, L, v, { items: [{ y: 2000, draw: c => { const S = toS(v, [lerp(260, 420, ez(t, 0, x.d * .8)), 690]); item(c, 'bars', S, .35 * v.k, t); item(c, 'bars', [S[0] + 220 * v.k * .5, S[1] + 6], .3 * v.k, t + 1); } }],
      over: c => tag(c, '40,000,000 OZ', [W * .62, H * .18], t, tf, { size: 72 }) }); },
  // #120 ОБЩИЙ ковбои с ружьями: темно, на «cowboys» прожектор выхватывает троих
  '3|and a dozen cowboys': x => { const { t } = x, L = AF.L, v = fv(x, L, [960, 700, 1.5], { dk: .06 }), tc = wt(x, 'cowboys');
    const cs = [cow(L, 0, 'frontL', { dx: 200, facing: 1 }), cow(L, 1, 'center', { dy: -40, view: 'front' }), cow(L, 2, 'frontR', { dx: -200, facing: -1 })];
    cs.forEach(o => { o.R = { k: 1, to: rel(o, 160, 470) }; o.heldR = rifleAt(.55 * (o.facing || 1)); });
    const S = toS(v, [960, 760]), k = ez(t, tc - .05, .25); scene(x, L, v, { cast: cs, over: c => beam(c, [lerp(S[0] - 900, S[0], k), S[1] - 140], 640, .55 - .25 * k, k) }); },
  // #121 ВСТАВКА калькулятор Херберта: на «math» бегут цифры 1,244 T
  '3|We did the math': x => { const { t } = x, tm = wt(x, 'math');
    insetPlate(x, HOF, [880, 600, 1.4], { desk: WOOD.hunt, dk: .06, over: c => { vignette(c, .5); const P = [W * .52, H * .55]; bigCalc(c, P, 1.75, t < tm ? '40000000' : t < tm + .3 ? String(Math.floor(hash01(Math.floor(t * 30)) * 9999)) : '1,244 T');
      const key = [P[0] + (-60 + 60 * (Math.floor(t * 6) % 3)) * 1.75, P[1] + (40 + 50 * (Math.floor(t * 4) % 3)) * 1.75], pr = Math.abs(Math.sin(t * 20)) * 18;
      armTo(c, hero('herbert'), [key[0] + 40, key[1] + 30 - pr], [W + 150, H + 300], 3, { grip: 'point', side: 1, lit: 'auto', a: -2.3 }); } }); },
  // #123 КРУПНО ковбой опускает ружьё (question)
  '3|The cowboys?': x => { const { t } = x, L = AF.L, v = fv(x, L, [960, 640, 1.6], { dy: -15, dk: .06 });
    const C = cow(L, 1, 'center', { dy: -60, view: 'front', keys: [[0, 'question']] }), q = ez(t, .25, .45); C.R = { k: 1, to: rel(C, lerp(160, 150, q), lerp(470, 420, q)) }; C.heldR = rifleAt(lerp(.55, 1.6, q));
    scene(x, L, v, { cast: [C], over: c => beam(c, [W / 2, H * .55], 700, .3, 1) }); },
  // #124 СРЕДНИЙ ковбои кивают на «allow» (smug), BUT-акцент: резкий наезд
  "3|We'll allow it": x => { const { t } = x, L = AF.L, v = fv(x, L, [960, 700, 1.45], { dk: .1, ease: E.outCubic }), ta = wt(x, 'allow');
    const cs = [cow(L, 0, 'frontL', { dx: 200, facing: 1 }), cow(L, 1, 'center', { dy: -40, view: 'front' }), cow(L, 2, 'frontR', { dx: -200, facing: -1 })].map((o, i) => { o.keys = ex(x, 'stone', 'smug', 'allow'); o.R = { k: 1, to: rel(o, 160, 460) }; o.heldR = rifleAt(.55 * (o.facing || 1));
      const q = clamp((t - ta - i * .05) / .55); if (q > 0 && q < 1) { const n = Math.sin(q * Math.PI * 2) * Math.sin(q * Math.PI); o.look = [0, .8 * Math.max(0, n)]; o.pose = { dy: 22 * Math.max(0, n) }; } return o; });
    scene(x, L, v, { cast: cs, over: c => beam(c, [W / 2, H * .6], 900, .3, 1) }); },
};

export const OVER = {
  '3|Trucks full of bars': (c, s, t, d) => { tag(c, 'TRUCKS → VAULTS', [W * .3, H * .14], t, .1, { size: 56 }); const tw = wt({ s, d }, 'switzerland'); tag(c, 'SWITZERLAND', [W * .7, H * .14], t, tw, { size: 56 }); },   // #116 (3D и запас)
  '3|Gold was the obvious choice': titleLeaf('GOLD?', 'gold'),   // #95
  '3|Biographers even tell a story': (c, s, t, d) => tag(c, 'AS BIOGRAPHERS TELL IT', [W * .5, H * .12], t, wt({ s, d }, 'story', .3) - .25, { size: 60 }),   // #117 атрибуция (правило 3)
};
export const SKIP_PROPS = { ...skipAll(Object.keys(SHOTS)),  };
export const FLASH = {};
