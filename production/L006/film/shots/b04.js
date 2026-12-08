// film/shots/b04.js — бит 4 «Первая попытка и провал» (планы 73–94).
import { clamp, lerp, E, ev, tt, ramp, out, env, u01, big, stamp, strike, heart, INK, F, TAU, W, H, L, V, fit, vLerp, glide, draw, sit, stand, hero, C3, K, toS,
  fig, handAt, darkBg, crtFull, reenact, person, walker, player } from './b00_lib.js';
import { armIn } from './b01.js';
import { GA, garageScene, boardInk, inkPath, heartPts, deskCrt, deskKb, deskY } from './b03.js';
import { cup, laptop } from '../props_L6.js';
import { trashBin, knittingHeld } from '../props_L6x.js';
import { laptopWoman, camcorder } from '../chars_L6.js';
import { grandma, groom } from '../chars_L6x.js';
import { datingPage, serverLog } from '../screens_L6.js';
import { classifiedAd, planeClip, giveawayStage, STAGE_FLOOR } from '../screens_L6x.js';
import { reenactFrame } from 'engine/templates/ytplayer.js';
import { wordAt } from '../words.js';

const zoom = (ctx, cx, cy, k) => { ctx.translate(cx, cy); ctx.scale(k, k); ctx.translate(-cx, -cy); };
const pink = (ctx, T, state, o = {}) => datingPage(ctx, T, { state, ...o });
const sx = () => GA().meta.seats;
// ЭЛТ перед героем на столе гаража (экраном к нам)
const monitor = (M, v, x, screen, k = 1.15, on = 1) => deskCrt(M, v, x, screen, k, on);
const pinkScr = (T, state) => (c, w, h) => { c.save(); c.scale(w / 1920, h / 1080); pink(c, T, state); c.restore(); };

export const SHOTS = {
  // 73 · наезд в монитор гаража: розовая страница с сердечком; сердечко надувается
  73: (ctx, T, s) => { const a = ev(s, 0), z = lerp(1, 1.12, E.inOutSine(u01(T, s))); ctx.save(); zoom(ctx, 960, 540, z); pink(ctx, T, 'empty'); const k = 1 + .5 * out(T, a, .35); heart(ctx, 960, 620, 2.6 * k, '#c4384e'); ctx.restore(); },
  // 74 · наезд в слоган TUNE IN, HOOK UP; две анкеты, сердце между ними
  74: (ctx, T, s) => { const a = ev(s, 0), b = ev(s, 1), z = lerp(1.6, 1.3, E.inOutSine(u01(T, s))); ctx.save(); zoom(ctx, 600, 100, z); pink(ctx, T, 'empty'); ctx.restore();
    big(ctx, T, 'TUNE IN, HOOK UP', a, { x: 960, y: 300, size: 100, bg: '#f4c8d0' });
    const k = out(T, b, .35); if (k > 0) { for (const [i, x] of [[0, 560], [1, 1360]]) { ctx.save(); ctx.translate(x, 720); ctx.scale(k, k); ctx.fillStyle = '#fbe8ec'; ctx.fillRect(-200, -160, 400, 320); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.strokeRect(-200, -160, 400, 320); ctx.fillStyle = '#cf9aa4'; ctx.fillRect(-170, -130, 160, 160); ctx.fillStyle = 'rgba(60,44,30,.4)'; ctx.fillRect(10, -110, 150, 18); ctx.fillRect(10, -70, 110, 18); ctx.restore(); }
      heart(ctx, 960, 720, 1.4 * k * (1 + .1 * Math.sin(T * 6)), '#c4384e'); } },
  // 75 · Карим крупно смотрит в камеру; закатывает глаза
  75: (ctx, T, s) => { const M = GA(), a = ev(s, 0), v = glide(s, T, V(M, 'left', 1.25, -40, 20), V(M, 'left', 1.4, -60, 20)), roll = env(T, a - .1, a + .8, .2);
    garageScene(ctx, T, v, { cast: [sit(M, C3().javed, 'L', { view: 'front', facing: 1, look: [0, lerp(0, -1, roll)], keys: K(roll > .3 ? 'annoyed' : 'calm'), seed: 11 })] });
    // карточка цитаты Карима (script.md, бит 4: «Jawed, later: …») — на словах цитаты
    const q0 = wordAt('Because', s.start, s.end) ?? s.start + 1.6, k = out(T, q0 - .3, .3); if (k > 0) { ctx.save(); ctx.globalAlpha = k; ctx.translate(0, (1 - k) * 40); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(130, 800, 1680, 230); ctx.fillStyle = '#f4ead2'; ctx.fillRect(110, 780, 1680, 230); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.strokeRect(110, 780, 1680, 230);
      ctx.fillStyle = '#b03c24'; ctx.font = 'bold 120px Georgia, serif'; ctx.fillText('“', 140, 900); ctx.fillStyle = INK; ctx.font = 'bold 46px Georgia, serif'; ctx.fillText('Because let’s face it — the one thing the internet', 240, 860); ctx.fillText('needs more of is another dating site.', 240, 920);
      ctx.fillStyle = '#6f6657'; ctx.font = 'bold 34px Verdana, Arial'; ctx.fillText('— JAWED KARIM', 240, 980); ctx.restore(); } },
  // 76 · трое у монитора, Чад жмёт Enter; счётчик VIEWS: 0
  76: (ctx, T, s) => { const M = GA(), a = ev(s, 0), b = ev(s, 1), v = glide(s, T, V(M, 'wide', 1.1, 0, 20), V(M, 'wide', 1.2, 60, 30)), c = C3(), x = sx().C.at[0], y = deskY(), press = env(T, a - .45, a + .05, .15) - 1.4 * env(T, a - .05, a + .15, .06);
    garageScene(ctx, T, v, { cast: [sit(M, c.chad, 'C', { view: 'front', look: [.3, .6], seed: 3, R: { k: 1, to: [x + 60, y + 34 - 60 * press] }, L: { k: 1, to: [x - 60, y + 30] } }), sit(M, c.steve, 'L', { facing: 1, look: [.6, .4], seed: 7 }), sit(M, c.javed, 'R', { facing: -1, look: [-.6, .4], seed: 11 })],
      items: [monitor(M, v, x + 240, (c2, w, h) => { c2.fillStyle = '#f4c8d0'; c2.fillRect(0, 0, w, h); if (T > b) { c2.fillStyle = INK; c2.font = `bold 46px ${F}`; c2.fillText('VIEWS: 0', 40, 140); } }), deskKb(M, v, x)] });
    big(ctx, T, 'VIEWS: 0', b, { x: 960, y: 130, size: 90 }); },
  // 77 · Стив печатает объявление, Чад заглядывает через плечо; на экране доска объявлений; метки LA и LV
  77: (ctx, T, s) => { const M = GA(), a = ev(s, 0), b = ev(s, 1), v = glide(s, T, V(M, 'right', 1.05, -120, -70), V(M, 'right', 1.1, 20, -70)), c = C3(), x = sx().R.at[0], y = deskY(), typ = Math.sin(T * 17) * 6;
    garageScene(ctx, T, v, { cast: [{ C: c.chad, at: [1180, 880], fs: .74, facing: 1, look: [.8, .5], keys: K('calm'), sp: '', seed: 3, lean: .12 }, sit(M, c.steve, 'R', { facing: 1, look: [.3, .5], seed: 7, L: { k: 1, to: [x - 60, y + 30 + typ] }, R: { k: 1, to: [x + 60, y + 30 - typ] } })],
      items: [monitor(M, v, x + 260, (c2, w, h) => { c2.save(); c2.scale(w / 1920, h / 1080); if (T > a) classifiedAd(c2, T, { priceAt: 1e9, cities: T > b ? ['LOS ANGELES', 'LAS VEGAS'] : [] }); else { c2.fillStyle = '#ddd6c4'; c2.fillRect(0, 0, 1920, 1080); } c2.restore(); }, 1.2), deskKb(M, v, x)] });
    if (T > b) { big(ctx, T, 'LA', b, { x: 1500, y: 140, size: 70 }); big(ctx, T, 'LV', b + .15, { x: 1700, y: 140, size: 70 }); } },
  // 78 · объявление: UPLOAD A VIDEO OF YOURSELF — $20 впечатывается
  78: (ctx, T, s) => { const z = lerp(1, 1.1, E.inOutSine(u01(T, s))); ctx.save(); zoom(ctx, 1200, 560, z); classifiedAd(ctx, T, { priceAt: ev(s, 0) - .25 }); ctx.restore(); },
  // 79 · трое ждут у монитора; Чад поворачивается к камере
  79: (ctx, T, s) => { const M = GA(), a = ev(s, 0), v = glide(s, T, V(M, 'mid', 1, 0, 30), V(M, 'mid', 1.1, 0, 40)), c = C3(), x = sx().C.at[0], tn = T > a;
    garageScene(ctx, T, v, { cast: [sit(M, c.chad, 'C', { view: tn ? 'front' : 'threeQuarter', facing: 1, look: tn ? [0, 0] : [.5, .5], keys: K(tn ? 'worried' : 'calm'), seed: 3 }), sit(M, c.steve, 'L', { facing: 1, look: [.7, .4], seed: 7 }), sit(M, c.javed, 'R', { facing: -1, look: [-.7, .4], seed: 11, keys: K('worried') })],
      items: [monitor(M, v, x + 240, (c2, w, h) => { c2.fillStyle = '#f4c8d0'; c2.fillRect(0, 0, w, h); c2.fillStyle = INK; c2.font = `bold 40px ${F}`; c2.fillText('Inbox (0)', 40, 130); })] }); },
  // 80 · удар на «Zero»: почтовый ящик пустой — 0 REPLIES
  80: (ctx, T, s) => { const a = ev(s, 0); crtFull(ctx, T, (c, x, y, w, h) => { c.fillStyle = '#e6dcc6'; c.fillRect(x, y, w, h); c.fillStyle = '#74241a'; c.fillRect(x, y, w, 90); c.fillStyle = '#fff0cc'; c.font = `bold 50px ${F}`; c.fillText('Inbox', x + 40, y + 62);
    c.fillStyle = 'rgba(60,44,30,.25)'; for (let i = 0; i < 5; i++) { c.fillRect(x + 40, y + 140 + i * 110, w - 80, 80); } c.fillStyle = '#b03c24'; c.font = `bold 300px ${F}`; c.textAlign = 'center'; const k = out(T, a - .2, .2); c.globalAlpha = k; c.fillText('0', x + w / 2, y + h / 2 + 100); c.font = `bold 70px ${F}`; c.fillText('REPLIES', x + w / 2, y + h / 2 + 200); c.globalAlpha = 1; c.textAlign = 'left'; }); },
  // 81 · ПРЕДСТАВИМ: женщина с ноутбуком читает объявление (рот под свой голос), поднимает бровь
  81: (ctx, T, s) => { const M = L('woman_apt'), a = ev(s, 0), v = glide(s, T, V(M, 'mid', 1), V(M, 'mid', 1.08));
    draw(ctx, 'woman_apt', v, T, { cast: [{ ...stand(M, hero(laptopWoman), 'desk', { facing: -1, keys: K(T > a ? 'annoyed' : 'calm'), seed: 5, look: [-.3, .5], R: { k: 1, fig: [-150, -440] }, L: { k: 1, fig: [-230, -470] }, heldR: laptop(1.1, 0) }), sp: undefined }] }); reenact(ctx, T); },
  // 82 · ПРЕДСТАВИМ: женщина захлопывает ноутбук и несёт к мусорному баку; ноутбук летит в бак
  82: (ctx, T, s) => { const M = L('woman_apt'), a = ev(s, 0), b = ev(s, 1), v = fit({ cx: lerp(950, 1380, E.inOutSine(u01(T, s))), cy: 600, k: 1.4 }), W6 = hero(laptopWoman), sp = M.meta.spots;
    const w = walker(M, W6, sp.desk, sp.bin, a + .1, b - .25, T), thr = ramp(T, b - .25, .3), fly = clamp((T - b + .05) / .35), bin = { y: sp.binAt[1], draw: c => { const P = toS(v, sp.binAt); trashBin(c, P[0], P[1], v.k * M.fsAt(sp.binAt[1]) * 1.05, { lid: fly > .9 ? 1 : 0 }); } };
    const o = T < a + .1 ? { ...stand(M, W6, 'desk', { facing: 1, keys: K('annoyed'), seed: 5 }) } : T < b - .25 ? { ...w, keys: K('annoyed'), seed: 5 } : { ...stand(M, W6, 'bin', { facing: 1, keys: K('annoyed'), seed: 5 }) };
    const R = { k: 1, fig: thr > 0 ? [lerp(150, 330, thr), lerp(-470, -640, thr)] : [150, -470] };
    draw(ctx, 'woman_apt', v, T, { items: [bin], cast: [{ ...o, R, heldR: fly > 0 ? null : laptop(1.1, .5), sp: undefined }] });
    if (fly > 0 && fly < 1) { const st = handAt({ at: sp.bin, fs: M.fsAt(sp.bin[1]) }, 330, -640), en = [sp.binAt[0], sp.binAt[1] - 160], P = toS(v, [lerp(st[0], en[0], fly), lerp(st[1], en[1], fly) - Math.sin(Math.PI * fly) * 120]); laptop(1.1, .5)(ctx, P, v.k * M.fsAt(sp.bin[1])); }
    reenact(ctx, T); },
  // 83 · Карим загружает ролики: на экране взлетает 747, второй садится
  83: (ctx, T, s) => { const M = GA(), a = ev(s, 0), b = ev(s, 1), v = glide(s, T, V(M, 'left', 1.05, 40, 40), V(M, 'left', 1.25, 120, 60)), x = sx().L.at[0], y = deskY(), typ = Math.sin(T * 15) * 5;
    garageScene(ctx, T, v, { cast: [sit(M, C3().javed, 'L', { facing: 1, look: [.6, .4], seed: 11, keys: K('smile'), L: { k: 1, to: [x - 60, y + 30 + typ] }, R: { k: 1, to: [x + 60, y + 30 - typ] } })],
      items: [monitor(M, v, x + 300, (c2, w, h) => { c2.save(); c2.scale(w / 1920, h / 1080); const land = T > b - .9; planeClip(c2, T, { u: land ? clamp((T - b + .9) / 1.1) : clamp((T - a + 1) / 1.3), land }); c2.restore(); }, 1.3), deskKb(M, v, x)] }); },
  // 84 · пан по анкетам: все анкеты — самолёты; в одной кот
  84: (ctx, T, s) => { const b = ev(s, 1), px = lerp(0, 500, E.inOutSine(u01(T, s))); ctx.save(); zoom(ctx, 700 + px, 560, 1.4); pink(ctx, T, 'planes'); ctx.restore();
    const k = out(T, b, .3); if (k > 0) { ctx.save(); ctx.globalAlpha = k; ctx.lineWidth = 12; ctx.strokeStyle = '#ffc66e'; const x = (60 + 2 * 454 - 700 - px) * 1.4 + 960, y = (212 + 290 - 560) * 1.4 + 540; ctx.strokeRect(x - 8, y - 8, 438 * 1.4 + 16, 274 * 1.4 + 16); ctx.restore(); } },
  // 85 · Карим разводит руками
  85: (ctx, T, s) => { const M = GA(), a = ev(s, 0), base = V(M, 'left', 1.45, -60, 30), v = fit({ ...base, k: base.k * (1 + .06 * out(T, s.start, .25)) }), sp = ramp(T, a - .25, .3);
    garageScene(ctx, T, v, { cast: [sit(M, C3().javed, 'L', { view: 'front', facing: 1, look: [0, 0], seed: 11, keys: K(sp > .5 ? 'annoyed' : 'calm'), L: { k: sp, to: [sx().L.at[0] - 260, deskY() - 260] }, R: { k: sp, to: [sx().L.at[0] + 260, deskY() - 260] } })] }); },
  // 86 · WHAT IF #1: страница заполнена анкетами людей; счётчик анкет растёт
  86: (ctx, T, s) => { const a = ev(s, 0), z = lerp(1, 1.1, E.inOutSine(u01(T, s))); ctx.save(); zoom(ctx, 960, 540, z); pink(ctx, T, 'full'); ctx.restore();
    const n = Math.round(lerp(12, 61204, E.inCubic(clamp((T - a + 1) / 1.6)))); big(ctx, T, n.toLocaleString('en-US') + ' PROFILES', a - 1, { x: 1280, y: 980, size: 64 });
    reenactFrame(ctx, T, { label: 'WHAT IF #1' }); },
  // 87 · WHAT IF: экран MATCH!; появляется анкета бабушки с вязанием
  87: (ctx, T, s) => { const a = ev(s, 0), b = ev(s, 1); ctx.save(); zoom(ctx, 960, 540, lerp(1, 1.05, u01(T, s))); ctx.translate(-lerp(0, 40, u01(T, s)), 0); pink(ctx, T, 'full'); ctx.fillStyle = 'rgba(60,20,30,.45)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    const k = out(T, b, .35); if (k > 0) { ctx.save(); ctx.translate(960, 560); ctx.scale(k, k); ctx.fillStyle = '#fbe8ec'; ctx.fillRect(-380, -420, 760, 820); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.strokeRect(-380, -420, 760, 820); ctx.fillStyle = '#e8c8d8'; ctx.fillRect(-340, -380, 680, 560); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.rect(960 - 340 * k, 560 - 380 * k, 680 * k, 560 * k); ctx.clip(); person(ctx, { cx: 960, cy: 540, k: 1 }, T, T, { C: hero(grandma), at: [960, 560 + 560 * k], fs: 1.05 * k, view: 'front', facing: 1, sp: '', keys: K('happy'), seed: 81, shadow: false, light: [.3, -1], warm: '#ffd0e0', R: { k: 1, fig: [120, -430] }, L: { k: 1, fig: [-120, -430] }, heldR: knittingHeld() }); ctx.restore();
      ctx.fillStyle = INK; ctx.font = `bold ${Math.round(48 * k)}px ${F}`; ctx.textAlign = 'center'; ctx.fillText('Grandma Jo, 71', 960, 560 + 300 * k); ctx.textAlign = 'left'; }
    stamp(ctx, T, 'MATCH!', a, 960, 170, 130, '#c4384e', -.06); reenactFrame(ctx, T, { label: 'WHAT IF' }); },
  // 88 · WHAT IF: баннер GIVEAWAY, ряд женихов выходит строем
  88: (ctx, T, s) => { const a = ev(s, 0), z = lerp(1.15, 1, E.inOutSine(u01(T, s))); ctx.save(); zoom(ctx, 960, 600, z); giveawayStage(ctx, T, { bannerK: clamp((T - tt(s, 0) + .3) / .3) });
    for (let i = 0; i < 4; i++) { const t0 = a - .8 + i * .2, at0 = [-200 - i * 50, STAGE_FLOOR], at1 = [520 + i * 300, STAGE_FLOOR], C2 = hero(() => groom(i), 'groom' + i), u = clamp((T - t0) / 1.2);
      const w = { at: [lerp(at0[0], at1[0], u), STAGE_FLOOR] }; person(ctx, { cx: 960, cy: 540, k: 1 }, T, T, { C: C2, at: w.at, fs: .62, view: u > 0 && u < 1 ? 'side' : 'front', facing: 1, sp: '', keys: K('smile'), seed: 90 + i, shadow: true, light: [0, -1], warm: '#ffe0a0', pose: u > 0 && u < 1 ? { bob: Math.abs(Math.sin(T * 9 + i)) * -8 } : undefined }); }
    ctx.restore(); reenactFrame(ctx, T, { label: 'WHAT IF' }); },
  // 89 · рамка reenactment сворачивается: рвётся и уезжает
  89: (ctx, T, s) => { const a = ev(s, 0), u = E.inCubic(clamp((T - a) / .5)); giveawayStage(ctx, T, {}); for (let i = 0; i < 4; i++) person(ctx, { cx: 960, cy: 540, k: 1 }, T, T, { C: hero(() => groom(i), 'groom' + i), at: [520 + i * 300, STAGE_FLOOR], fs: .62, view: 'front', facing: 1, sp: '', keys: K('smile'), seed: 90 + i, shadow: true, light: [0, -1], warm: '#ffe0a0' }); ctx.fillStyle = `rgba(42,28,24,${.35 * u})`; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(0, -u * 1200); reenactFrame(ctx, T, { label: 'WHAT IF' }); ctx.restore(); },
  // 90 · ночь, гараж, Карим один у монитора; на экране бегут строки лога
  90: (ctx, T, s) => { const M = GA(), a = ev(s, 0), v = glide(s, T, V(M, 'wide', 1.3, 260, 0), V(M, 'wide', 1.75, 430, 10)), x = sx().R.at[0];
    garageScene(ctx, T, v, { night: true, lamp: false, cast: [sit(M, C3().javed, 'R', { facing: 1, look: [.4, .5], seed: 11, keys: K('worried'), dim: .12 })],
      items: [monitor(M, v, x + 250, (c2, w, h) => { c2.fillStyle = '#141016'; c2.fillRect(0, 0, w, h); const n = Math.floor(clamp((T - a) / 1.5) * 7); c2.fillStyle = '#a8ecec'; for (let i = 0; i < n; i++) c2.fillRect(14, 14 + i * 32, 200 + (i * 41) % 100, 14); }, 1.1)] }); },
  // 91 · лог: по датам VISITS: 0; ещё два нуля подряд
  91: (ctx, T, s) => { const a = ev(s, 0), b = ev(s, 1), z = lerp(1, 1.08, E.inOutSine(u01(T, s))); ctx.save(); zoom(ctx, 960, 540, z);
    serverLog(ctx, T, { t0: s.start, step: .35, lines: [['$ tail -f /var/log/clipbox/daily.log', 0], ['[APR 18] visits ............ 0', 1], ['[APR 19] visits ............ 0', 1], ['[APR 20] visits ............ 0', 1]], total: '0 visits' }); ctx.restore();
    big(ctx, T, 'VISITS: 0', a, { x: 1450, y: 600, size: 90, bg: '#ff8a6a' }); },
  // 92 · ночь: Стив перед камерой Карима опускает голову
  92: (ctx, T, s) => { const M = GA(), a = ev(s, 0), v = glide(s, T, V(M, 'right', 1.05, 0, 40), V(M, 'right', 1.15, 0, 50)), x = sx().R.at[0], y = deskY(), dn = ramp(T, a - .2, .6);
    garageScene(ctx, T, v, { night: true, lamp: false, cast: [sit(M, C3().steve, 'R', { view: 'front', facing: 1, look: [0, lerp(0, 1, dn)], seed: 7, keys: K(dn > .5 ? 'sad' : 'worried'), lean: .05 * dn })],
      items: [{ y: 6000, z: 1.5, draw: (c2) => { const P = toS(v, [x - 60, y + 160]); camcorder(-1, 1)(c2, P, v.k * 1.4); } }] }); },
  // 93 · трое за столом, Чад вытряхивает банку с мелочью — высыпаются три монеты
  93: (ctx, T, s) => { const M = GA(), a = ev(s, 0), v = glide(s, T, V(M, 'wide', 1.6, 0, 20), V(M, 'wide', 1.75, 0, 30)), c = C3(), x = sx().C.at[0], y = deskY(), tip = ramp(T, a - .6, .4), jar = [x + 40, y - 170];
    garageScene(ctx, T, v, { night: true, lamp: false, cast: [sit(M, c.chad, 'C', { view: 'front', look: [.1, .6], seed: 3, keys: K('sad'), R: { k: 1, to: jar }, L: { k: 1, to: [x - 40, y - 150] } }), sit(M, c.steve, 'L', { facing: 1, look: [.6, .6], seed: 7, keys: K('sad') }), sit(M, c.javed, 'R', { facing: -1, look: [-.6, .6], seed: 11, keys: K('sad') })],
      over: c2 => { const P = toS(v, jar); c2.save(); c2.translate(P[0], P[1]); c2.rotate(Math.PI * .75 * tip + Math.sin(T * 14) * .1 * tip); c2.scale(v.k, v.k); c2.fillStyle = 'rgba(200,220,230,.55)'; c2.beginPath(); c2.roundRect(-46, -70, 92, 120, 14); c2.fill(); c2.lineWidth = 5; c2.strokeStyle = INK; c2.stroke(); c2.fillStyle = '#8a8e96'; c2.fillRect(-50, -84, 100, 18); c2.strokeRect(-50, -84, 100, 18); c2.restore();
        for (let i = 0; i < 3; i++) { const d = clamp((T - a - i * .15) / .35); if (d <= 0) continue; const Q = toS(v, [jar[0] - 40 + i * 50, lerp(jar[1] + 60, y + 40, d * d)]); c2.beginPath(); c2.ellipse(Q[0], Q[1], 44 * v.k, (d >= 1 ? 17 : 40) * v.k, 0, 0, TAU); c2.fillStyle = '#e0b860'; c2.fill(); c2.lineWidth = 3; c2.strokeStyle = INK; c2.stroke(); } } }); },
  // 94 · доска: сердечко перечёркнуто, рука стирает его
  94: (ctx, T, s) => { const M = GA(), a = ev(s, 0), v = glide(s, T, V(M, 'board', 1.05), V(M, 'board', 1.15)), er = ramp(T, a - .3, .6), hx = 1170 + Math.sin(T * 22) * 40, hy = 400 + Math.cos(T * 17) * 30;
    garageScene(ctx, T, v, { night: true, lamp: false, cast: [], board: g => { g.fillStyle = '#2b4f96'; g.font = `bold 46px ${F}`; g.fillText('youtube.com', 770, 220); inkPath(g, heartPts(1170, 400, 3.5), 1, '#c4384e', 9); inkPath(g, [[1080, 330], [1260, 470]], 1, '#1a1210', 9);
      if (er > 0) { g.fillStyle = '#e8dcc4'; g.beginPath(); g.ellipse(1170, 400, 130 * er, 110 * er, 0, 0, TAU); g.fill(); } } });
    if (er > 0 && er < 1) { const P = toS(v, [hx, hy]); ctx.save(); ctx.translate(P[0], P[1]); ctx.scale(v.k, v.k); ctx.fillStyle = '#3a3436'; ctx.beginPath(); ctx.roundRect(-60, -30, 120, 60, 10); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); armIn(ctx, 2100, 1250, P[0] + 20, P[1] + 30, '#c0623a', v.k); } },
};
