// film/entries/test25d/film.js — проверка 2,5D-локаций L005: на каждый плейт 2 движения камеры по 3 с (офис Хантов — ещё ночь) с героями chars_L5
// в точках разметки (сидящие — у столов, кисти на столешнице). Камера — настоящая перспективная (staging/rig25.js), слои на своих глубинах.
//   node production/L005/film/tools/build_test.mjs production/L005/film/entries/test25d
//   node production/L001/film/slots.mjs -- node engine/tools/render.mjs production/L005/film/entries/test25d/out/film.html production/L005/film/out/test25d/<плейт>.mp4 --set only=<плейт>
//   --set trust=1  — карта доверия вместо цвета (зелёное — плейт, жёлтое — дорисовано, КРАСНОЕ — край плейта/дыра: так быть не должно)
// window.__probe25(loc, move, amt, us) -> число красных пикселей по кадрам us (поиск безопасного хода: tools/probe25.mjs)
import { setPerson } from '../../staging/kit.js';
import { person } from '../../chars_L2.js';
import * as CH from '../../chars_L5.js';
import { teapot, heldSpoon, calculator } from '../../props_L5.js';
import { LOC } from '../../staging/index.js';
setPerson(person);

const memo = new Map(), C = (n, i) => { const key = n + (i ?? ''); if (!memo.has(key)) memo.set(key, i == null ? CH[n]() : CH[n](i)); return memo.get(key); };
const st = (L, who, spot, view = 'threeQuarter', facing = 1, face = 'calm', o = {}) => ({ C: o.C || C(who, o.i), ...L.stand(spot), view, facing, keys: [[0, face]], sp: '', ...o });
const sit = (L, who, seat, face = 'calm', o = {}) => ({ C: o.C || C(who, o.i), ...L.seat(seat), view: 'front', facing: 1, pose: { legs: [] }, keys: [[0, face]], sp: '', ...(o.noHands ? {} : hands(L, seat)), ...o });
const hands = (L, seat) => { try { return L.hands(seat); } catch { return {}; } };
// [локация, плейт 2,5D, движение, подпись, герои, доп.]
const SC = [
  ['L06-hunt-office', 'hunt_office', 'pushIn', 'ПИК: стоп 1 с, резкий наезд за 0,5 с (snap), стоп', L => [sit(L, 'bunker', 'desk', 'stone'), st(L, 'herbert', 'frontL', 'threeQuarter', 1, 'calm', { heldR: calculator }), st(L, 'lawyer5', 'frontR', 'threeQuarter', -1, 'annoyed')], { u: t => (t - 1) / .5, ease: 'snap' }],
  ['L06-hunt-office', 'hunt_office', 'orbitR', 'облёт вокруг стола', L => [sit(L, 'bunker', 'desk', 'stone'), st(L, 'herbert', 'frontL', 'threeQuarter', 1, 'calm'), st(L, 'lawyer5', 'frontR', 'threeQuarter', -1, 'annoyed')]],
  ['L06-hunt-office', 'hunt_office', 'craneDown', 'ночь (те же слои): Херберт за столом, кран вниз', L => [sit(L, 'herbert', 'desk', 'sad'), st(L, 'lawyer5', 'frontR', 'threeQuarter', -1, 'worried')], { night: true }],
  ['L18-bache', 'bache', 'pushIn', 'ПИК: резкий наезд в глубину за 0,6 с с 0,8 с', L => [st(L, 'bacheBoss', 'aisle', 'threeQuarter', 1, 'shock', { handset: 'R' }), { ...st(L, 'trader80', 'mid', 'front', 1, 'nervous'), ...L.stand('mid', -220) }, { ...st(L, 'clerk80', 'mid', 'threeQuarter', -1, 'worried'), ...L.stand('mid', 220) }], { u: t => (t - .8) / .6, ease: 'snap' }],
  ['L18-bache', 'bache', 'travelR', 'проезд вправо: ближние столы обгоняют', L => [st(L, 'bacheBoss', 'aisle', 'threeQuarter', 1, 'shock', { handset: 'R' }), { ...st(L, 'trader80', 'mid', 'front', 1, 'nervous'), ...L.stand('mid', -220) }, { ...st(L, 'clerk80', 'mid', 'threeQuarter', -1, 'worried'), ...L.stand('mid', 220) }]],
  ['L16-comex-board', 'comex_board', 'travelL', 'проезд влево вдоль стола правления', L => [sit(L, 'brimmer', 'head', 'stone'), sit(L, 'congress80', 'b2', 'annoyed', { i: 0 }), sit(L, 'trader80', 'b4', 'worried'), st(L, 'aide80', 'frontL', 'threeQuarter', 1, 'question')]],
  ['L16-comex-board', 'comex_board', 'craneDown', 'кран вниз к столу', L => [sit(L, 'brimmer', 'head', 'stone'), sit(L, 'congress80', 'b2', 'annoyed', { i: 0 }), sit(L, 'trader80', 'b4', 'worried'), st(L, 'aide80', 'frontL', 'threeQuarter', 1, 'question')]],
  ['L20-boca', 'boca', 'pushIn', 'наезд на стол банкиров, окна отстают', L => [sit(L, 'banker', 'b3', 'smile'), sit(L, 'bunker', 'b4', 'question'), st(L, 'volckerPj', 'frontR', 'threeQuarter', -1, 'stone')]],
  ['L20-boca', 'boca', 'orbitL', 'облёт стола', L => [sit(L, 'banker', 'b3', 'smile'), sit(L, 'bunker', 'b4', 'question'), st(L, 'volckerPj', 'frontR', 'threeQuarter', -1, 'stone')]],
  ['L11-town80', 'town80', 'travelR', 'проезд по улице: фонарь, деревья, машины обгоняют фасады', L => [...[1, 2, 3].map(i => st(L, 'queue80', 'q' + i, 'side', -1, 'calm', { i })), st(L, 'grandma80', 'nearL', 'threeQuarter', 1, 'annoyed', { heldR: teapot })]],
  ['L11-town80', 'town80', 'craneUp', 'кран вверх у очереди', L => [...[1, 2, 3].map(i => st(L, 'queue80', 'q' + i, 'side', -1, 'calm', { i })), st(L, 'grandma80', 'nearL', 'threeQuarter', 1, 'annoyed', { heldR: teapot })]],
  ['L12-smelter', 'smelter', 'pushIn', 'наезд на верстак с ложками', L => [st(L, 'worker5', 'frontL', 'threeQuarter', 1, 'calm', { i: 0, heldR: heldSpoon }), st(L, 'grandson80', 'frontR', 'threeQuarter', -1, 'smile')]],
  ['L12-smelter', 'smelter', 'travelL', 'проезд влево: тигель и верстак обгоняют стену', L => [st(L, 'worker5', 'frontL', 'threeQuarter', 1, 'calm', { i: 0, heldR: heldSpoon }), st(L, 'grandson80', 'frontR', 'threeQuarter', -1, 'smile')]],
  ['L05-living71', 'living71', 'orbitR', 'облёт стола 1971 (ТВ — плоскость tv)', L => [sit(L, 'wife71', 'chairL', 'question'), sit(L, 'husband71', 'chairC', 'stone')], { tv: true }],
  ['L05-living71', 'living71', 'craneDown', 'кран вниз к ужину', L => [sit(L, 'wife71', 'chairL', 'question'), sit(L, 'husband71', 'chairC', 'stone')], { tv: true }],
  ['L21-congress80', 'congress', 'pushIn', 'наезд на свидетеля', L => [{ C: C('volcker'), ...L.seat('witness'), view: 'back', facing: 1, pose: { legs: [] }, keys: [[0, 'calm']], sp: '' }, st(L, 'herbert', 'dais', 'threeQuarter', -1, 'calm'), { C: C('congress80', 1), at: [1150, 470], fs: .32, pin: 'seat', seat: 'chair', view: 'front', facing: 1, pose: { legs: [] }, keys: [[0, 'stone']], sp: '' }]],
  ['L21-congress80', 'congress', 'travelR', 'проезд вправо: стол свидетеля обгоняет помост', L => [{ C: C('volcker'), ...L.seat('witness'), view: 'back', facing: 1, pose: { legs: [] }, keys: [[0, 'calm']], sp: '' }, st(L, 'herbert', 'dais', 'threeQuarter', -1, 'calm'), { C: C('congress80', 1), at: [1150, 470], fs: .32, pin: 'seat', seat: 'chair', view: 'front', facing: 1, pose: { legs: [] }, keys: [[0, 'stone']], sp: '' }]],
];
const DUR = 3;
export default {
  fps: 30, size: [1920, 1080], options: { only: '', trust: '', label: '1', ends: '', solo: '' },   // solo=k|w — только герои на чёрном/белом (непрозрачность: qa.py opacity)
  setup(stage, opt) {
    // --set ends=1 --set only=<плейт>: кадр 2i — начало, 2i+1 — конец i-го движения плейта (все движения; герои — как в первом тесте плейта) — лист кадрирования D2
    if (opt.ends && opt.ends !== '0') {
      const base = SC.find(s => s[1] === opt.only), [id, , , , cast, o = {}] = base, mv = Object.keys(LOC[id].L.moves);
      const scenes = mv.flatMap((m, i) => [0, 1].map(e => ({ id: m + e, from: (2 * i + e) / 30, to: (2 * i + e + 1) / 30, look: { bloom: 0, dof: false, fogDensity: 0, vignette: 0, bg: 0x000000 },
        over: (t, f) => { const M = LOC[id], L = M.L, ctx = f.ctx; M.draw(ctx, L.move(m, e), 0, t, { cast: cast(L), night: !!o.night });
          ctx.font = '700 40px Arial'; const s = `${m} ${e ? 'конец' : 'начало'} (${Math.round((L.moves[m].safe ?? 1) * 100)} %)`; ctx.fillStyle = 'rgba(0,0,0,.65)'; ctx.fillRect(0, 0, ctx.measureText(s).width + 30, 56); ctx.fillStyle = '#ffe9b8'; ctx.fillText(s, 14, 42); } })));
      return { duration: mv.length * 2 / 30, frames: mv.length * 2, scenes };
    }
    const list = SC.filter(s => !opt.only || s[1] === opt.only), trust = !!opt.trust && opt.trust !== '0';
    const scenes = list.map(([id, , mv, note, cast, o = {}], i) => ({ id: 'm' + i, from: i * DUR, to: (i + 1) * DUR, look: { bloom: 0, dof: false, fogDensity: 0, vignette: 0, bg: 0x000000 },
      over: (t, f) => { const M = LOC[id], L = M.L, u = o.u ? o.u(t - i * DUR) : (t - i * DUR) / DUR, c3 = L.move(mv, u, o.ease ? { ease: o.ease } : {}), ctx = f.ctx; ctx.save();
        if (opt.solo) { ctx.fillStyle = opt.solo === 'w' ? '#fff' : '#000'; ctx.fillRect(0, 0, 1920, 1080); }
        M.draw(ctx, c3, t - i * DUR, t, { cast: cast(L), night: !!o.night, trust, solo: !!opt.solo,
          over: o.tv ? (cx2) => M.tv(cx2, c3, (x, w, h) => { x.fillStyle = '#9aa0a6'; x.fillRect(0, 0, w, h); x.fillStyle = '#303438'; x.fillRect(w * .3, h * .25, w * .4, h * .6); }) : null });
        if (opt.label !== '0' && !opt.solo) { ctx.font = '700 24px Arial'; const m = L.moves[mv], s = `2,5D ${id} · ${mv} (${m.safe != null ? 'предел ' + Math.round(m.safe * 100) + ' %' : 'номинал'}) — ${note}`;
          ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(0, 1080 - 40, ctx.measureText(s).width + 24, 40); ctx.fillStyle = '#ffe9b8'; ctx.fillText(s, 12, 1080 - 13); }
        ctx.restore(); } }));
    if (typeof window !== 'undefined') {
      // поиск безопасного хода: красные пиксели (край плейта / недорисованный дальний слой) в кадрах us при доле хода amt
      const cv = document.createElement('canvas'); cv.width = 1920; cv.height = 1080; const cx = cv.getContext('2d', { willReadFrequently: true });
      // margin — запас на тряску/рывок ядра (QA D29): кадр проверяется с увеличением k × (1 − 2·margin/1920), т. е. на margin px шире с каждой стороны
      window.__probe25 = (id, mv, amt, us, margin = 24) => { const L = LOC[id].L; if (!L.rig.ready()) return null;
        return us.map(u => { const c3 = L.move(mv, u, { amt, ease: false, nominal: true }), wide = { ...c3, view: { ...c3.view, k: c3.view.k * (1 - 2 * margin / 1920) } };
          cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, 1920, 1080); LOC[id].draw(cx, wide, 0, 0, { trust: true });
          const d = cx.getImageData(0, 0, 1920, 1080).data; let n = 0; let mg = 0; for (let p = 0; p < d.length; p += 4) { if (d[p] > 200 && d[p + 1] < 50 && d[p + 2] < 50) n++; else if (d[p] > 200 && d[p + 1] < 60 && d[p + 2] > 200) mg++; }
          return { red: n, smear: mg, scale: +L.rig.maxScale(c3).toFixed(3) }; }); };
      window.__ready25 = id => LOC[id].L.rig.ready();
      window.__moves25 = id => Object.keys(LOC[id].L.moves || {}); window.__LOC25 = LOC;
    }
    return { duration: list.length * DUR, frames: list.length * DUR * 30, scenes };
  },
};
