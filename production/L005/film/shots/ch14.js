// film/shots/ch14.js — постановка гл. 14 «Ending» L005 (исполнитель гл. 10–14). Ключ — 'глава|начало текста'.
// Подача (direction.md): до «So — were they greedy manipulators?» — энергия конкурента (рывки на словах, быстрые события, кольцо хука: ложка, зал, весы,
// хранилище, ринг, штамп); с вопроса — спокойная зона: медленные наезды, герои поднимают глаза, ложка под лампой (3D spoon finale — clips3d/ch14.js).
import { LOC } from '../staging/index.js';
import { calculator } from '../props_L5.js';
import { scene, hero, txt, stampStrike, NOPROP, detail, sitD, stD, deskMic, numberCard, A, E, clamp, lerp, W, H, toS, glowSpot, INK, RED, FONT, SERIF, MONO, hash01, u01, ease, oBack, sine, S, tw, VF, VD, C25, sit, st, pt, label, tableTop, bigNum, FM } from './lib1014.js';
import { parView } from '../staging/kit.js';

const HO = LOC['L06-hunt-office'], CF = LOC['L15-comex-floor'], VA = LOC['L07-vault'], RG = LOC['L17-ring'], BD = LOC['L16-comex-board'], CG = LOC['L21-congress80'];
const hoL = HO.L, cfL = CF.L, vaL = VA.L, rgL = RG.L, bdL = BD.L, cgL = CG.L;
const PEAK = (x, b) => VF(x, b, .6, .9);
// бланк «IOU» (экран): P, w, поворот a
function iou(c, P, w, a) { const h = w * .62; c.save(); c.translate(P[0], P[1]); c.rotate(a); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-w / 2 + 3, -h / 2 + 4, w, h); c.fillStyle = '#f4ecd0'; c.fillRect(-w / 2, -h / 2, w, h);
  c.strokeStyle = INK; c.lineWidth = Math.max(1.5, w * .025); c.strokeRect(-w / 2, -h / 2, w, h); txt(c, 'IOU', 0, h * .04, h * .5, '#1c2a6a', { wt: 900, max: w * .86 }); c.restore(); }
// свисток рефери в кисти
const whistle = A.held((x) => { x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = 2; x.fillStyle = '#c8ccd4'; x.beginPath(); x.roundRect(-4, -9, 26, 18, 7); x.fill(); x.stroke(); x.fillStyle = '#8a8e96'; x.fillRect(18, -5, 12, 10); x.strokeRect(18, -5, 12, 10); }, { abs: -.2, id: 'whistle' });
// лампы хранилища (плейт): центр и радиус ореола — дальняя первой
const VLAMPS = [[960, 445, 26], [960, 412, 34], [960, 362, 48], [960, 285, 74], [960, 122, 120]];
const FARV = [[700, 360], [1220, 360], [1220, 720], [700, 720]];

// ---- ринг (деталь): настил кодом внизу кадра, канаты и угловой столб справа — арена плейта размыта за ними; hit — канаты вздрагивают ----
function ringSet(c, hit) { c.save(); const g = c.createLinearGradient(0, 860, 0, H); g.addColorStop(0, '#d8c8a0'); g.addColorStop(1, '#a8946a'); c.fillStyle = g; c.fillRect(-FM, 860, W + 2 * FM, H - 860 + FM);
  c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-FM, 860); c.lineTo(W + FM, 860); c.stroke(); const pg = c.createRadialGradient(W / 2, 960, 40, W / 2, 960, 700); pg.addColorStop(0, 'rgba(255,236,190,.35)'); pg.addColorStop(1, 'rgba(255,236,190,0)'); c.fillStyle = pg; c.fillRect(-FM, 860, W + 2 * FM, H);
  c.fillStyle = '#c22a24'; c.fillRect(1700, 330, 64, 560); c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(1700, 330, 64, 560);
  [440, 560, 680].forEach((y, i) => { const sag = 18 + 26 * hit * (i === 1 ? 1 : .6); c.strokeStyle = i === 1 ? '#e8e0d0' : '#c8c0b0'; c.lineWidth = 16; c.beginPath(); c.moveTo(1700, y); c.quadraticCurveTo(900, y + sag, -FM, y + 6); c.stroke(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); });
  c.restore(); }
// свидетель лицом к нам (деталь: зелёное сукно, микрофоны, табличка) — как ch12 witness
function witness14(x, who, o) { const fs = o.fs, ty = o.hy + 300 * fs, v = VF(x, o.v, .15, .3);
  return detail(x, cgL, v, { table: { kind: 'green', y: ty, d: 80 },
    cast: [sitD(who, o.hx, o.hy, fs, { view: o.view || 'front', facing: o.facing || 1, keys: o.keys, look: o.look, seed: who === 'bunker' ? 5.9 : 3.1, L: { k: 1, to: [o.hx - 150 * fs, ty + 40] }, R: { k: 1, to: [o.hx + 150 * fs, ty + 40] } })],
    onTable: c => { if (o.mic) deskMic(c, [o.mic[0], ty + 52], 1.5 * fs, -.45 * o.mic[1]); else { deskMic(c, [o.hx - 330 * fs, ty + 52], 1.25 * fs, .4); deskMic(c, [o.hx + 330 * fs, ty + 52], 1.25 * fs, -.4); }
      c.save(); c.fillStyle = '#f0e8d6'; c.fillRect(o.hx - 120, ty + 28, 240, 46); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(o.hx - 120, ty + 28, 240, 46); txt(c, 'MR. HUNT', o.hx, ty + 52, 26, INK, { wt: 900 }); c.restore(); } }); }

export const SHOTS = {
  '14|They asked a simple question:': x => { const { t } = x, tq = tw(x, 'question', 0, .36), hp = [560, 940], hf = hoL.fsAt(940), ds = hoL.seat('desk');   // ОБЩИЙ 2,5D наезд → рывок на «question»: Банкер за столом поднимает лист с крупным «?» (question); Херберт сбоку с калькулятором у груди
    const c3 = C25(x, hoL, 'pushIn', { mode: 'snap', amt: .6 }), up = ease(u01(t, tq - .3, .3)), SP = [ds.at[0] + 175 * ds.fs, ds.at[1] - lerp(110, 250, up) * ds.fs], CP = pt(hp, hf, 70, -420);
    scene(x, hoL, c3, { cast: [sit(hoL, 'bunker', 'desk', 'calm', { seed: 5.9, keys: [[0, 'calm'], [tq - .05, 'question']], look: [0, lerp(.4, -.2, up)], R: { k: 1, to: SP } }),
      st(hoL, 'herbert', hp, 'threeQuarter', 1, 'calm', { seed: 3.1, look: [.5, lerp(.5, -.1, ease(u01(t, tq, .3)))], R: { k: 1, to: CP }, heldR: calculator, L: { k: 1, to: [CP[0] - 46 * hf, CP[1] + 10 * hf] } })],
      items: [{ z: hoL.rig.zOf(sit(hoL, 'bunker', 'desk')) - .2, draw: (c, res, V) => { const v = V(SP, hoL.rig.zOf(sit(hoL, 'bunker', 'desk')) - .2), Q = toS(v, SP), s = ds.fs * v.k; c.save(); c.translate(Q[0] - 10 * s, Q[1] - 60 * s); c.rotate(-.05);
        c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-58 * s, -78 * s, 120 * s, 160 * s); c.fillStyle = '#f4f0e4'; c.fillRect(-62 * s, -82 * s, 124 * s, 160 * s); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(-62 * s, -82 * s, 124 * s, 160 * s);
        txt(c, '?', 0, 0, 130 * s, '#c22a24', { f: SERIF, wt: 900 }); c.restore(); A.track(c, 'qsheet', Q, 'held'); } }] }); },
  '14|if everyone is selling promises': x => { const { t } = x, tp = tw(x, 'promises', 0, .62);   // ОБЩИЙ яма COMEX: брокеры в яме и брокер у камеры; на «promises» все подбрасывают бланки «IOU» над ямой
    const v = PEAK(x, { cx: 700, cy: 600, k: 1.4 }), u = t - tp, up = (f, P, fs) => ({ [f > 0 ? 'R' : 'L']: A.hand(t, [[0, pt(P, fs, f * 170, -380)], [tp - .2, pt(P, fs, f * 160, -350)], [tp, pt(P, fs, f * 95, -730)], [tp + .5, pt(P, fs, f * 90, -700)]], { over: .05 }) });
    const pits = [['pitL', 0, 1], ['pitC', 1, 1], ['pitR', 3, -1]].map(([sp, i, f]) => { const s0 = cfL.stand(sp); return st(cfL, 'crowd80', sp, 'threeQuarter', f, 'smile', { i, seed: 2 + i, ...up(f, s0.at, s0.fs), keys: [[0, 'smile'], [tp, 'delight']] }); });
    const bs = cfL.stand('front', 250, 0);   // брокер у камеры справа — яма с брокерами открыта
    scene(x, cfL, v, { cast: [...pits, st(cfL, 'broker80', bs.at, 'threeQuarter', 1, 'smile', { seed: 4.1, ...up(1, bs.at, bs.fs), keys: [[0, 'smile'], [tp, 'delight']] })],
      over: (c, res) => { res.forEach((r, j) => { const hh = j === 2 ? r && r.hl : r && r.hr; if (!r || !hh) return; const n = j === 3 ? 4 : 3, sc = j === 3 ? 1.6 : 1;
        for (let i = 0; i < n; i++) { const sd = hash01(j * 10 + i), w = (44 + 18 * sd) * sc * v.k / 1.4;
          if (u < 0) { const P0 = [hh[0] + 8 + i * 4, hh[1] - 10 - i * 3]; iou(c, P0, w, -.2 + i * .12); A.track(c, 'iou' + j + i, P0, 'held'); continue; }   // пачка бланков в кисти до слова
          const vx = (sd - .5) * 380 * sc, vy = -(520 + 260 * hash01(j * 7 + i)) * sc, P = [hh[0] + vx * u, hh[1] + vy * u + 520 * sc * u * u];
          iou(c, P, w, (sd - .5) * 6 * u + .3); A.track(c, 'iou' + j + i, P, 'air'); } }); } }); },
  '14|is there enough real silver': x => { const { t, d } = x, te = tw(x, 'enough', 0, .29);   // ОБЩИЙ хранилище: проезд по проходу (слои) → стоп → рывок; на «enough» лампы гаснут по одной от дальней к ближней, проход темнеет
    const u = sine(clamp(t / Math.max(.3, x.s.snap ?? d * .5))), v = VF(x, { cx: 960, cy: 540 - 20 * u, k: lerp(1.05, 1.35, u) }, .25, .6), fv = parView(v, vaL.pf);
    scene(x, vaL, v, { back: c => { VLAMPS.forEach(([X, Y, R], i) => { const k = ease(u01(t, te + i * .1, .14)); if (k <= 0) return; const inFar = Y >= 360 && Y <= 720, Q = toS(inFar ? fv : v, [X, Y]), r = R * (inFar ? fv.k : v.k);
        c.save(); c.globalCompositeOperation = 'multiply'; const g = c.createRadialGradient(Q[0], Q[1], 0, Q[0], Q[1], r * 3.2); g.addColorStop(0, `rgba(30,40,60,${(.92 * k).toFixed(3)})`); g.addColorStop(.35, `rgba(50,60,85,${(.75 * k).toFixed(3)})`); g.addColorStop(1, 'rgba(255,255,255,1)');
        c.fillStyle = g; c.fillRect(Q[0] - r * 3.3, Q[1] - r * 3.3, r * 6.6, r * 6.6); c.restore(); });
      const kk = .7 * ease(u01(t, te, .6)); if (kk > 0) { c.save(); c.globalCompositeOperation = 'multiply'; const Q = toS(fv, [960, 600]), g = c.createRadialGradient(Q[0], Q[1], 40, Q[0], Q[1], W * .9); g.addColorStop(0, `rgba(60,66,92,${(.6 * kk).toFixed(3)})`); g.addColorStop(1, 'rgba(255,255,255,1)');
        c.fillStyle = 'rgba(255,255,255,1)'; c.fillStyle = g; c.fillRect(-FM, -FM, W + 2 * FM, H + 2 * FM); c.restore(); } } }); },
  '14|And when they got too close': x => { const { t } = x, tc = tw(x, 'close', 0, .35);   // СРЕДНИЙ ринг (деталь: настил и канаты кодом, арена размыта): Банкер наступает, соперник пятится к канатам — на «close» прижат к канатам (shock); Банкер smug
    const bk = A.walk(t, { C: hero('bunker'), path: [[560, 1010], [930, 1010]], t0: .02, t1: tc - .05, fs: .95, view: 'threeQuarter' }), tr = A.walk(t, { C: hero('trader80'), path: [[1150, 1010], [1480, 1005]], t0: .02, t1: tc, fs: .95, view: 'threeQuarter', backward: true });
    const v = VF(x, { cx: 1000, cy: 430, k: 1.6 }, .4, .6), hit = t > tc ? Math.exp(-(t - tc) * 8) * Math.sin((t - tc) * 40) : 0;
    detail(x, rgL, v, { blur: 6, dim: .2, zoom: .3, back: c => ringSet(c, hit), cast: [{ ...stD('bunker', bk.at, bk.fs, { facing: 1, keys: [[0, 'smile'], [tc - .1, 'smug']], look: [.5, 0], seed: 5.9 }), view: bk.view, pose: bk.pose, swing: bk.swing },
      { ...stD('trader80', tr.at, tr.fs, { facing: -1, keys: [[0, 'worried'], [tc, 'shock']], look: [-.5, 0], seed: 2.2 }), view: tr.view, pose: { ...tr.pose, dy: -6 * hit }, lean: t > tc - .1 ? .12 : 0, swing: t > tc ? null : tr.swing,
        ...(t > tc - .1 ? { L: { k: 1, to: [1560, 620] }, R: { k: 1, to: [1640, 640] } } : {}) }] }); },
  '14|the rules changed': x => { const { t, d } = x, tc = tw(x, 'changed', 0, .36), P = [W * .5, H * .58];   // ВСТАВКА стол правления (деталь: зал правления размыт, столешница кодом): свод правил «COMEX · RULES»; на «changed» рука Бриммера бьёт штампом «NEW RULES»
    const v = VF(x, { cx: 1100, cy: 450, k: 1.5 });
    detail(x, bdL, v, { blur: 6, dim: .25, table: { kind: 'wood', y: 380, d: 760 },
      onTable: c => { c.save(); c.translate(...P); c.scale(1, .75); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-316, -196, 640, 400); c.fillStyle = '#f2ead6'; c.fillRect(-320, -200, 640, 400); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(-320, -200, 640, 400);
        c.fillStyle = '#2a3a2a'; c.fillRect(-320, -200, 640, 54); txt(c, 'COMEX · BOARD OF GOVERNORS', 0, -173, 30, '#f4ecd8', { wt: 800 }); txt(c, 'TRADING RULES', 0, -100, 64, INK, { f: SERIF, wt: 900 }); c.fillStyle = 'rgba(40,40,50,.35)'; for (let i = 0; i < 4; i++) c.fillRect(-250, -40 + i * 32, 500, 8); c.restore(); A.track(c, 'rules', P, 'lying');
        stampStrike(c, t, { C: hero('brimmer'), at: [P[0], P[1] + 70], t0: tc, k: 2.6, w: 520, text: 'NEW RULES', side: 1, a: -.08, pad: true, inFrame: true, from: [W + 300, P[1] - 200] }); } }); },
  '14|The answer was no.': x => numberCard(x, { stamp: 'NO.', before: '?', at: tw(x, 'no', 0, .6), col: '#ff6a4a' }),   // ЦИФРА-ОТВЕТ: до слова — «?», на «no» впечатывается «NO.»
  '14|in the middle of the game.': x => { const { t } = x, tg = tw(x, 'game', 0, .48), up = ease(u01(t, tg - .3, .25)), RF = [960, 1040], fs = 1.05;   // КРУПНО рефери (деталь: ринг кодом): на «game» подносит свисток ко рту и свистит (smug); Банкер слева в шоке, соперник справа улыбается
    const v = VF(x, { cx: 960, cy: 430, k: 1.6 }, .4, .6), mouth = [RF[0] + 60, RF[1] - 712 * fs * 1.0 + 70];
    detail(x, rgL, v, { blur: 6, dim: .2, zoom: .3, back: c => ringSet(c, 0), cast: [stD('bunker', [330, 1120], 1.0, { facing: 1, keys: [[0, 'smug'], [tg + .05, 'shock']], look: [.5, 0], seed: 5.9 }),
      { ...stD('referee', RF, fs, { view: 'front', facing: 1, keys: [[0, 'calm'], [tg - .1, 'smug']], seed: 4.4 }), R: { k: up, to: mouth }, heldR: up > .6 ? whistle : null, L: A.hand(t, [[0, null], [tg, null], [tg + .2, [RF[0] - 200, RF[1] - 560]]]) },
      stD('trader80', [1620, 1120], 1.0, { facing: -1, keys: [[0, 'worried'], [tg + .05, 'smile']], look: [-.5, 0], seed: 2.2 })],
      over: c => { if (t > tg) { const k = clamp((t - tg) / .5); c.save(); c.strokeStyle = `rgba(255,248,220,${(1 - k * .6).toFixed(3)})`; c.lineWidth = 7; c.lineCap = 'round';
        for (let i = 0; i < 3; i++) { const a = -.5 + i * .5, r0 = 50 + 30 * k, r1 = r0 + 60; c.beginPath(); c.moveTo(mouth[0] + 40 + Math.cos(a) * r0, mouth[1] + Math.sin(a) * r0); c.lineTo(mouth[0] + 40 + Math.cos(a) * r1, mouth[1] + Math.sin(a) * r1); c.stroke(); } c.restore(); } } }); },
  '14|So were they greedy manipulators?': x => { const { t } = x, tg = tw(x, 'greedy', 1, .33);   // СРЕДНИЙ Банкер — свидетель лицом к нам (деталь), тишина, медленный наезд: на «greedy» поднимает глаза на нас (stone)
    witness14(x, 'bunker', { fs: 1.05, hx: 960, hy: 330, v: { cx: 960, cy: 440, k: 1.45 }, keys: [[0, 'stone']], look: [0, lerp(.55, 0, ease(u01(t, tg - .1, .5)))] }); },
  '14|Or the guys who found the crack': x => { const { t } = x, tc = tw(x, 'crack', 0, .39);   // СРЕДНИЙ Херберт — свидетель, другой ракурс (три четверти, ближе): на «crack» поднимает глаза (calm)
    witness14(x, 'herbert', { fs: 1.2, hx: 1100, hy: 300, v: { cx: 1100, cy: 440, k: 1.55 }, view: 'threeQuarter', facing: -1, keys: [[0, 'stone']], look: [-.2, lerp(.55, 0, ease(u01(t, tc - .1, .5)))], mic: [820, -1] }); },

};
// «COMMENTS ↓» поверх 3D-ложки (нативный кадр сцены spoon finale; ядро на 3D-планах свои таблички не рисует)
export const OVER = {
  // «Tell me in the comments.» поверх 3D-ложки: чистый финальный титр (не бирка): крупно по центру внизу, мягкая тень, стрелка вниз (ревью ведущего)
  '14|Tell me in the comments.': (ctx, s, t) => { const tc = (s.ev && s.ev[0] ? s.ev[0].t : .42), k = E.inOutCubic(clamp((t - tc + .05) / .35)); if (k <= 0) return; ctx.save(); ctx.globalAlpha = k;
    ctx.shadowColor = 'rgba(0,0,0,.85)'; ctx.shadowBlur = 24; ctx.font = `700 92px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#f4ead4'; ctx.fillText('Tell me in the comments', W / 2, H * .8 + 20 * (1 - k));
    ctx.font = `900 70px ${FONT}`; ctx.fillStyle = '#f2a94e'; ctx.fillText('↓', W / 2, H * .9 + 14 * Math.sin(t * 5)); ctx.restore(); },
};
export const SKIP_PROPS = Object.fromEntries([...Object.keys(SHOTS), '14|Tell me in the comments.'].map(k => [k, NOPROP]));
