// film/shots/b14.js — бит 14 «Замыкающий образ» (планы 213–221, 15:00.7–15:49.8). Финал спокойный: медленная камера, последний кадр без движения, лампа гаснет.
import { BY_NAME, C3, hero, toS, glowSpot, person, clamp, lerp, E, ev, tx, u01, sm, io, P, cam, view, zoom, fall, headY, label, text, rr, bg, camT, scene, seatAt, desk, sheet, INK, TAU, W, H } from './b10_14_lib.js';
import { zooFrame, garageLamp } from '../staging/extras.js';
import { garageShade } from '../chars_L6.js';
import { sticksPlate } from '../props_L6.js';
import { commentsList, videoTiles, cardBill } from '../screens_L6x.js';
import { datingPage } from '../screens_L6.js';
import { ytPlayer } from 'engine/templates/ytplayer.js';
import { zooVideo, ramp } from './b00_lib.js';   // хук (сосед, биты 0–4): тот же кадр зоопарка и хобот кодом — раккорд хука и финала
// страница под видео крупным читаемым шрифтом (комментарии и описание — короткие строки-оформление, без цитат)
function pageBox(c, title, rows, o = {}) { c.fillStyle = '#978b78'; c.fillRect(-W, -H, 3 * W, 3 * H); rr(c, 140, 90, 1640, 900, 10, '#e6dcc6', INK, 5); text(c, title, 200, 170, 64, INK, { al: 'left' }); c.fillStyle = '#4e463a'; c.fillRect(190, 215, 1540, 5);
  rows.forEach((r, i) => { const y = 300 + i * 160; if (r.hi) { c.fillStyle = `rgba(255,198,110,${.6 * r.hi})`; c.fillRect(180, y - 70, 1560, 150); } if (r.av) r.av(c, 260, y); text(c, r.name || '', r.av ? 360 : 200, y - 28, 40, '#2b4f96', { al: 'left' }); text(c, r.text, r.av ? 360 : 200, y + 26, 50, INK, { al: 'left', wt: 'normal', max: 1300 }); }); }
const eleAv = (c, x, y, a) => { if (a <= 0) return; c.save(); c.globalAlpha = a; c.translate(x, y); rr(c, -60, -60, 120, 120, 14, '#e8c890', INK, 5); c.fillStyle = '#9a9aa0'; c.beginPath(); c.ellipse(0, -6, 36, 38, 0, 0, TAU); c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(sd * 40, -10, 22, 30, 0, 0, TAU); c.fillStyle = '#7e7e84'; c.fill(); c.stroke(); } c.lineWidth = 14; c.beginPath(); c.moveTo(0, 14); c.quadraticCurveTo(-4, 46, 18, 50); c.strokeStyle = '#9a9aa0'; c.stroke(); c.restore(); };

// зоопарк: Карим перед слонами (вид камкордера); look — поворот к слонам, wave 0..1
function zoo(c, T, o = {}) { const M = BY_NAME.zoo, ch = C3(), hy = headY(ch.javed), k = o.k || 1;
  zooFrame(c, T, M, x => { x.save(); x.translate(720, 700); x.scale(k, k); x.translate(-720, -700); const w = o.wave || 0;
    person(x, { cx: 960, cy: 540, k: 1 }, T, T, { C: ch.javed, at: [520, 1236], fs: 1.1, view: 'front', facing: 1, sp: '', shadow: false, shade: garageShade([-.6, -1], { warm: '#fff2c8' }), keys: [[0, 'smile']], seed: 9, look: o.look || [0, 0],
      ...(w > 0 ? { R: { k: w, fig: [230 + 50 * Math.sin(T * 9), hy - 60] } } : {}) }); x.restore(); }); }

export const S = {
  213: (c, T, s) => { const e = ev(s); zooVideo(c, W, H, T, { zoom: lerp(1, 1.05, io(P(s, T))), trunk: t => ramp(t, e - .15, .6) }); },
  214: (c, T, s) => { const e = ev(s); ytPlayer(c, T, { theme: 'warm', title: 'Me at the zoo', aspect: 4 / 3, zoom: lerp(.75, 0, io(P(s, T))), counter: { label: 'Views', from: 1000000, to: 449000000, at: s.start, dur: e - s.start },
      video: (x, w, h) => { x.save(); x.scale(w / 1920, h / 1080); zoo(x, T, {}); x.restore(); } }); label(c, 'VIEWS: 449,000,000', T, tx(s), { y: 980, size: 60 }); },
  215: (c, T, s) => { const e = ev(s); camT(c, lerp(1, 1.04, io(P(s, T))), 960, 540, () => pageBox(c, 'Comments', [{ name: 'the zoo', text: 'the one that started it all', hi: sm((T - s.start - .8) / .6), av: (cc, x, y) => { rr(cc, x - 60, y - 60, 120, 120, 14, '#b8ad94', INK, 5); eleAv(cc, x, y, sm((T - e + .3) / .4)); } }, { name: 'mia84', text: 'still watching in 2026', av: (cc, x, y) => rr(cc, x - 60, y - 60, 120, 120, 14, '#9cc4dc', INK, 5) }, { name: 'skater_dan', text: 'first video ever?', av: (cc, x, y) => rr(cc, x - 60, y - 60, 120, 120, 14, '#a8c08a', INK, 5) }, { name: 'lena_k', text: 'elephants!', av: (cc, x, y) => rr(cc, x - 60, y - 60, 120, 120, 14, '#d8a8b0', INK, 5) }])); },
  // 216 описание под видео; курсор перепечатывает строку
  216: (c, T, s) => { const e = ev(s), u = clamp((T - s.start - 1) / (e - s.start - 1)), A = 'description text — old version', B = 'description text — edited again', n = u < .5 ? Math.round(A.length * (1 - u * 2)) : Math.round(B.length * (u - .5) * 2), line = u < .5 ? A.slice(0, n) : B.slice(0, n);
    camT(c, lerp(1, 1.08, io(P(s, T))), 960, 420, () => { pageBox(c, 'Description', [{ text: 'Uploaded April 23, 2005' }, { text: line + '|' }, { text: 'Category: Pets & Animals' }]); }); },
  217: (c, T, s) => { const e = ev(s); const z = lerp(2.6, 1.3, io(P(s, T))), g = sm((T - e + .3) / .5); videoTiles(c, T, { zoom: z, glow: g > 0 ? [-99, -99] : null, glowK: .8 * g }); const w = 300 * z, h = 169 * z; c.save(); c.shadowColor = '#ffc66e'; c.shadowBlur = 80 * g; const im = BY_NAME.zoo.L.A()?.plate; if (im) c.drawImage(im, 960 - w / 2, 540 - h / 2, w, h); c.lineWidth = 6 + 8 * g; c.strokeStyle = g > 0 ? '#ffc66e' : INK; c.strokeRect(960 - w / 2, 540 - h / 2, w, h); c.restore(); },
  // 218 пустой гараж днём, лампа покачивается
  218: (c, T, s) => { const v = cam(s, T, view('garage', 'wide'), zoom(view('garage', 'wide'), 1.08, 0, -10)); scene(c, 'garage', v, T, { over: () => garageLamp(c, v, T - ev(s) + 1.3) }); },
  // 219 триптих памяти: розовая страница -> кредитка -> календарь; медленный проезд
  219: (c, T, s) => { bg(c, '#2a2026', '#161012'); const es = [0, 1, 2, 3].map(i => ev(s, i)), pan = lerp(0, 2500, io(P(s, T)));
    c.save(); c.translate(-pan, 0); const panel = (i, x, fn) => { const a = i ? sm((T - es[i] + .3) / .4) : 1; if (a <= 0) return; c.save(); c.globalAlpha = a; c.translate(0, (1 - a) * 60); c.save(); c.beginPath(); c.rect(x, 140, 1300, 800); c.clip(); c.translate(x, 140); c.scale(1300 / 1920, 800 / 1080); fn(); c.restore(); c.lineWidth = 10; c.strokeStyle = '#f4ead2'; c.strokeRect(x, 140, 1300, 800); c.restore(); };
    panel(0, 120, () => datingPage(c, T, { state: 'empty' })); panel(1, 1560, () => cardBill(c, T, { u: .7 })); panel(2, 3000, () => { bg(c, '#3a2c28', '#1e1614'); sheet(c, 620, 560, 1.4, { w: 360, h: 440, head: '2005', big: 'FEB', bigSize: 110 }); if (T > es[3]) sheet(c, 1300, 560, 1.4, { rot: .1, w: 360, h: 440, head: '2006', big: 'OCT', bigSize: 110 }); }); c.restore(); },
  220: (c, T, s) => { const e = ev(s); zooVideo(c, W, H, T, { trunk: () => 1, arms: t => ramp(t, e - .4, .4) * (.7 + .3 * Math.sin((t - e) * 8)) }); },   // как кадр хука №1 на 0:03.3: крупность 1, хобот поднят, Карим тянет/машет рукой
  // 221 Стив за пустой тарелкой поворачивается к зрителю, двигает к нам лист с ручкой; лампа гаснет
  221: (c, T, s) => { const BO = 'dennys_booth', ch = C3(), [a, b, p, d] = [0, 1, 2, 3].map(i => ev(s, i)), v0 = { cx: 880, cy: 620, k: 1.32 }, v = cam(s, T, v0, zoom(v0, 1.08, 0, 20), { hold: .3 });
    const turn = sm((T - a + .1) / .5), slide = E.outCubic(clamp((T - b) / 1.2)), pen = fall(T, p, .4), off = sm((T - d) / .45), m = BY_NAME[BO].meta.hands.C;
    scene(c, BO, v, T, { cast: [seatAt(BO, ch.steve, 'C', { view: turn > .5 ? 'front' : 'threeQuarter', facing: 1, look: [lerp(.6, 0, turn), lerp(.4, 0, turn)], keys: [[0, 'calm']], seed: 7, R: { k: 1, to: [lerp(m[1][0] - 20, m[1][0] - 60, slide), m[1][1] + lerp(0, 70, slide)] } })],
      items: [desk(v, [760, 890], (cc, x, y, k) => sticksPlate(cc, x, y, k * .8, { n: 0 })), { y: 5002, z: 1.5, draw: () => { const P0 = toS(v, [lerp(920, 900, slide), lerp(880, 890, slide)]); sheet(c, P0[0], P0[1] + lerp(0, 60, slide), v.k * lerp(.55, 1.0, slide), { rot: -.06, w: 300, h: 200, lines: 3 }); if (pen.vis) { c.save(); c.translate(P0[0] + 30, P0[1] - lerp(300, 0, pen.k)); c.rotate(-.6); rr(c, -100 * v.k, -9 * v.k, 200 * v.k, 18 * v.k, 9 * v.k, '#2b4f96', INK, 4); c.restore(); } } }] });
    if (off > 0) { c.fillStyle = `rgba(6,4,6,${.88 * off})`; c.fillRect(0, 0, W, H); } },
};
