// film/entries/testseat/film.js — проверка посадки «за столом» (2026-11-26, замечание Рауана «сидят НА столе»): каждая локация с сиденьями,
// сидящие chars_L5 на всех/ключевых сиденьях, кисти на столешнице; кадр k — сцена k (по 1 кадру): плоский вид (общий и ближе) и 2,5D (конец движения).
//   node production/L005/film/tools/build_test.mjs production/L005/film/entries/testseat
//   node production/L001/film/slots.mjs -- node engine/tools/render.mjs production/L005/film/entries/testseat/out/film.html production/L005/film/out/testseat/s --stills 0,1,…
import { setPerson } from '../../staging/kit.js';
import { person } from '../../chars_L2.js';
import * as CH from '../../chars_L5.js';
import { LOC } from '../../staging/index.js';
setPerson(person);
const memo = new Map(), C = (n, i) => { const key = n + (i ?? ''); if (!memo.has(key)) memo.set(key, i == null ? CH[n]() : CH[n](i)); return memo.get(key); };
const hands = (L, seat) => { try { return L.hands(seat); } catch { return {}; } };
const sit = (L, who, seat, face = 'calm', o = {}) => ({ C: C(who, o.i), ...L.seat(seat), view: 'front', facing: 1, pose: { legs: [] }, keys: [[0, face]], sp: '', ...(o.noHands ? {} : hands(L, seat)), ...o });
const st = (L, who, spot, facing = 1, o = {}) => ({ C: C(who, o.i), ...L.stand(spot), view: 'threeQuarter', facing, keys: [[0, 'calm']], sp: '', ...o });
const cam = { z: 1, dx: 0, dy: 0 };
// [локация, кадр | { move, u } (2,5D), подпись, герои, доп.]
const HUNT = L => [sit(L, 'bunker', 'desk', 'stone'), st(L, 'herbert', 'frontL', 1)];
const BOARD = L => [sit(L, 'brimmer', 'head', 'stone'), sit(L, 'congress80', 'b2', 'annoyed', { i: 0 }), sit(L, 'banker', 'b3', 'stone'), sit(L, 'trader80', 'b4', 'worried'), sit(L, 'clerk80', 'b0', 'calm')];
const BOCA = L => [sit(L, 'banker', 'b3', 'smile'), sit(L, 'bunker', 'b4', 'question'), sit(L, 'trader80', 'b1', 'calm'), sit(L, 'clerk80', 'b6', 'calm')];
const LIV = L => [sit(L, 'wife71', 'chairL', 'question'), sit(L, 'husband71', 'chairC', 'stone')];
const CONG = L => [{ ...sit(L, 'volcker', 'witness', 'calm', { noHands: true }), view: 'back' }, sit(L, 'congress80', 'chair', 'stone', { i: 1, noHands: true })];
const SC = [
  ['L06-hunt-office', 'wide', 'офис Хантов: Банкер ЗА столом', HUNT], ['L06-hunt-office', 'desk', 'офис Хантов, ближе', HUNT],
  ['L06-hunt-office', 'desk', 'офис Хантов ночью, ближе', L => [sit(L, 'herbert', 'desk', 'sad')], { night: true }],
  ['L06-hunt-office', { move: 'pushIn', u: 1 }, 'офис Хантов 2,5D: конец наезда', HUNT],
  ['L06-hunt-office', { move: 'orbitR', u: 0 }, 'офис Хантов 2,5D: облёт, край', HUNT],
  ['L03-hl-office', 'wide', 'кабинет Х. Л. Ханта: за столом', L => [sit(L, 'hl60', 'desk', 'calm'), st(L, 'bunker61', 'frontR', -1)]],
  ['L03-hl-office', 'desk', 'кабинет Х. Л. Ханта, ближе', L => [sit(L, 'hl60', 'desk', 'calm')]],
  ['L10-mexico', 'wide', 'Мехико: чиновник за столом', L => [sit(L, 'mexOfficial', 'desk', 'annoyed')]],
  ['L10-mexico', 'two', 'Мехико, ближе', L => [sit(L, 'mexOfficial', 'desk', 'annoyed')]],
  ['L02-joiner-shack', 'two', 'сарай 1930: двое за столом', L => [sit(L, 'hl30', 'chairL', 'smug'), sit(L, 'joiner', 'chairR', 'question')]],
  ['L05-living71', 'wide', 'гостиная 1971: ужин', LIV], ['L05-living71', 'table', 'гостиная 1971, ближе', LIV],
  ['L05-living71', { move: 'craneDown', u: 1 }, 'гостиная 2,5D: кран вниз, конец', LIV],
  ['L16-comex-board', 'wide', 'правление COMEX', BOARD], ['L16-comex-board', 'table', 'правление, ближе', BOARD],
  ['L16-comex-board', { move: 'travelL', u: 1 }, 'правление 2,5D: проезд, край', BOARD],
  ['L20-boca', 'wide', 'Бока-Ратон: банкиры за столом', BOCA], ['L20-boca', 'two', 'Бока-Ратон, ближе', BOCA],
  ['L20-boca', { move: 'orbitL', u: 1 }, 'Бока 2,5D: облёт, край', BOCA],
  ['L21-congress80', 'wide', 'конгресс: свидетель и конгрессмен', CONG], ['L21-congress80', 'witness', 'конгресс, свидетель ближе', CONG],
  ['L21-congress80', { move: 'pushIn', u: 1 }, 'конгресс 2,5D: конец наезда', CONG],
  ['L22-court88', 'judge', 'суд 1988: судья за кафедрой', L => [sit(L, 'judge', 'judge', 'stone', { noHands: true })]],
  ['L09-hotel79', 'wide', 'отель 1979: на диванах', L => [{ ...sit(L, 'sheikh', 'sofaR', 'calm', { noHands: true }), view: 'threeQuarter', facing: -1, stance: 'sitL', pose: {} },
    { ...sit(L, 'bunker', 'sofaL', 'smile', { noHands: true }), view: 'threeQuarter', facing: 1, stance: 'sitR', pose: {} }]],
  ['L23-auction', 'wide', 'аукцион: трибуны', L => [sit(L, 'bunker', 'tierL', 'sad', { noHands: true }), sit(L, 'clerk80', 'tierR', 'calm', { noHands: true })]],
];
export default {
  fps: 30, size: [1920, 1080], options: {},
  setup() {
    const scenes = SC.map(([id, vw, note, cast, o = {}], i) => ({ id: 's' + i, from: i / 30, to: (i + 1) / 30, look: { bloom: 0, dof: false, fogDensity: 0, vignette: 0, bg: 0x000000 },
      over: (t, f) => { const M = LOC[id], L = M.L, ctx = f.ctx, v = typeof vw === 'string' ? L.view(vw, cam) : L.move(vw.move, vw.u);
        M.draw(ctx, v, 1, t, { cast: cast(L), night: !!o.night });
        ctx.font = '700 28px Arial'; const s = `${id} · ${typeof vw === 'string' ? vw : '2,5D ' + vw.move + ' u ' + vw.u} — ${note}`;
        ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(0, 0, ctx.measureText(s).width + 24, 44); ctx.fillStyle = '#ffe9b8'; ctx.fillText(s, 12, 31); } }));
    return { duration: SC.length / 30, frames: SC.length, scenes };
  },
};
