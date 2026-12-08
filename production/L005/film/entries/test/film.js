// film/entries/test/film.js — проверочная сборка L005 БЕЗ аниматика: каждая локация по 1 с с героями chars_L5 в точках разметки
// (стоят, сидят у стола с кистями на столешнице, маски, слои параллакса в проезде). Нужна до раскадровки: плейты + герои вместе в браузере.
//   node production/L005/film/tools/build_test.mjs production/L005/film/entries/test
//   node production/L001/film/slots.mjs -- node engine/tools/render.mjs production/L005/film/entries/test/out/film.html production/L005/film/out/test/s --stills 15,45,…
// Кадр k-й сцены — 30·k + 15 (середина секунды). Подпись сверху — id локации и что проверяется.
import { setPerson } from '../../staging/kit.js';
import { person } from '../../chars_L2.js';
import * as CH from '../../chars_L5.js';
import { calculator, paperBag, teapot, heldSpoon, rifle, heldBox, heldGavel, cigarette } from '../../props_L5.js';
import { LOC } from '../../staging/index.js';
setPerson(person);

const memo = new Map(), C = (n, i) => { const key = n + (i ?? ''); if (!memo.has(key)) memo.set(key, i == null ? CH[n]() : CH[n](i)); return memo.get(key); };
const cam = { z: 1, dx: 0, dy: 0 };
// стоящий: (L, герой, точка, вид, взгляд, выражение, доп.); сидящий у стола: кисти на столешнице (L.hands), ноги скрыты фасадом
const st = (L, who, spot, view = 'threeQuarter', facing = 1, face = 'calm', o = {}) => ({ C: o.C || C(who, o.i), ...L.stand(spot), view, facing, keys: [[0, face]], sp: '', ...o });
const sit = (L, who, seat, face = 'calm', o = {}) => ({ C: o.C || C(who, o.i), ...L.seat(seat), view: 'front', facing: 1, pose: { legs: [] }, keys: [[0, face]], sp: '', ...(o.noHands ? {} : hands(L, seat)), ...o });
const hands = (L, seat) => { try { return L.hands(seat); } catch { return {}; } };
const SC = [
  ['L06-hunt-office', 'wide', 'офис Хантов: Банкер за столом, кисти на столешнице; Херберт и юрист стоят', L => [sit(L, 'bunker', 'desk', 'stone'), st(L, 'herbert', 'frontL', 'threeQuarter', 1, 'calm', { heldR: calculator }), st(L, 'lawyer5', 'frontR', 'threeQuarter', -1, 'annoyed')]],
  ['L06-hunt-office', 'desk', 'крупно: стол, одна глубина, свет лампы на лице', L => [sit(L, 'herbert', 'desk', 'worried', { handset: 'R', R: undefined }), st(L, 'bunker', 'frontL', 'threeQuarter', 1, 'question')]],
  ['L06-hunt-office', 'wide', 'тот же офис ночью (night) — гл. 9', L => [sit(L, 'herbert', 'desk', 'sad')], { night: true }],
  ['L02-joiner-shack', 'two', 'сарай 1930: Х. Л. Хант и Джойнер за столом', L => [sit(L, 'hl30', 'chairL', 'smug'), sit(L, 'joiner', 'chairR', 'question')]],
  ['L03-hl-office', 'wide', 'кабинет 1960-х: Х. Л. Хант с пакетом обеда', L => [st(L, 'hl60', 'frontL', 'threeQuarter', 1, 'calm', { heldR: paperBag }), st(L, 'bunker61', 'frontR', 'threeQuarter', -1, 'smile')]],
  ['L05-living71', 'wide', 'гостиная 1971: жена и муж за столом', L => [sit(L, 'wife71', 'chairL', 'question'), sit(L, 'husband71', 'chairC', 'stone')]],
  ['L15-comex-floor', 'travelL', 'зал COMEX, проезд: левая точка (слои far/near)', L => [st(L, 'broker80', 'front', 'threeQuarter', 1, 'shock'), st(L, 'clerk80', 'aisle', 'threeQuarter', -1, 'stone'),
    st(L, 'crowd80', 'pitL', 'threeQuarter', 1, 'worried', { i: 0 }), st(L, 'crowd80', 'pitC', 'front', 1, 'shock', { i: 1 }), st(L, 'crowd80', 'pitR', 'threeQuarter', -1, 'nervous', { i: 3 }), st(L, 'crowd80', 'mid', 'side', -1, 'worried', { i: 2 }), st(L, 'crowd80', 'boothL', 'back', 1, 'calm', { i: 4 })]],
  ['L15-comex-floor', 'travelR', 'зал COMEX, проезд: правая точка — дальний слой отстал, ближний обогнал', L => [st(L, 'broker80', 'front', 'threeQuarter', 1, 'shock'), st(L, 'clerk80', 'aisle', 'threeQuarter', -1, 'stone'),
    st(L, 'crowd80', 'pitL', 'threeQuarter', 1, 'worried', { i: 0 }), st(L, 'crowd80', 'pitC', 'front', 1, 'shock', { i: 1 }), st(L, 'crowd80', 'pitR', 'threeQuarter', -1, 'nervous', { i: 3 }), st(L, 'crowd80', 'mid', 'side', -1, 'worried', { i: 2 }), st(L, 'crowd80', 'boothL', 'back', 1, 'calm', { i: 4 })]],
  ['L15-comex-floor', 'wide', 'пустой зал вечером (night) — пауза гл. 10', L => [], { night: true }],
  ['L07-vault', 'aisle', 'хранилище: проезд, люди в проходе (масштаб по глубине)', L => [st(L, 'herbert', 'rackL', 'threeQuarter', 1, 'calm'), { ...st(L, 'broker80', 'near', 'threeQuarter', -1, 'surprised'), ...L.stand('near', 260) }, { ...st(L, 'clerk80', 'far', 'front', 1, 'stone'), ...L.stand('far', 110) }]],
  ['L09-hotel79', 'wide', 'отель 1979: шейх на диване справа, Банкер слева, второй партнёр стоит', L => [{ ...sit(L, 'sheikh', 'sofaR', 'calm', { noHands: true }), view: 'threeQuarter', facing: -1, stance: 'sitL', pose: {} },
    { ...sit(L, 'bunker', 'sofaL', 'smile', { noHands: true }), view: 'threeQuarter', facing: 1, stance: 'sitR', pose: {} }, st(L, 'sheikh2', 'frontR', 'threeQuarter', -1, 'calm')]],
  ['L16-comex-board', 'table', 'зал правления: Бриммер во главе, члены за столом', L => [sit(L, 'brimmer', 'head', 'stone'), sit(L, 'congress80', 'b2', 'annoyed', { i: 0 }), sit(L, 'banker', 'b3', 'stone'), sit(L, 'trader80', 'b4', 'worried'), st(L, 'aide80', 'frontL', 'threeQuarter', 1, 'question')]],
  ['L17-ring', 'ring', 'ринг-метафора: Банкер и рефери на канвасе', L => [st(L, 'bunker', 'refL', 'threeQuarter', 1, 'annoyed'), st(L, 'referee', 'refR', 'threeQuarter', -1, 'smug')]],
  ['L18-bache', 'wide', 'Bache: глава с трубкой, брокер в проходе', L => [st(L, 'bacheBoss', 'phoneR', 'threeQuarter', -1, 'shock', { handset: 'R' }), st(L, 'trader80', 'aisle', 'front', 1, 'nervous', { heldR: cigarette })]],
  ['L20-boca', 'table', 'Бока-Ратон: банкир и Банкер за столом, Волкер в пижаме стоит', L => [sit(L, 'banker', 'b3', 'smile'), sit(L, 'bunker', 'b4', 'question'), st(L, 'volckerPj', 'frontR', 'threeQuarter', -1, 'stone')]],
  ['L11-town80', 'queue', 'улица 1980: очередь к скупке, бабушка с чайником, внук', L => [...[0, 1, 2, 3, 4].map(i => st(L, 'queue80', 'q' + (i + 1), 'side', -1, 'calm', { i })), st(L, 'grandma80', 'nearL', 'threeQuarter', 1, 'annoyed', { heldR: teapot }), st(L, 'grandson80', 'near', 'threeQuarter', -1, 'smug')]],
  ['L12-smelter', 'wide', 'плавильня: ложка в руке у верстака', L => [st(L, 'worker5', 'frontL', 'threeQuarter', 1, 'calm', { i: 0, heldR: heldSpoon }), st(L, 'grandson80', 'frontR', 'threeQuarter', -1, 'smile')]],
  ['L13-film-factory', 'aisle', 'фабрика плёнки: рабочие с коробками', L => [st(L, 'worker5', 'aisle', 'front', 1, 'sad', { i: 0, heldR: heldBox }), st(L, 'worker5', 'left', 'threeQuarter', 1, 'worried', { i: 1, heldR: heldBox })]],
  ['L01-texas30', 'panL', 'Техас 1930, пролёт: левая точка', L => [st(L, 'hl30', 'road', 'threeQuarter', 1, 'smug'), st(L, 'joiner', 'shack', 'front', 1, 'calm')]],
  ['L01-texas30', 'panR', 'Техас 1930, пролёт: правая точка (небо отстаёт)', L => [st(L, 'hl30', 'road', 'threeQuarter', 1, 'smug'), st(L, 'joiner', 'shack', 'front', 1, 'calm')]],
  ['L04-libya61', 'camp', 'Ливия 1961: Банкер у лагеря; Каддафи 1969 (для масштаба)', L => [st(L, 'bunker61', 'camp', 'threeQuarter', 1, 'smile'), st(L, 'gaddafi69', 'trucks', 'front', 1, 'stone')]],
  ['L08-airfield', 'wide', 'аэродром 1974: ковбои с ружьями', L => [0, 1, 2].map(i => st(L, 'cowboy', ['frontL', 'center', 'frontR'][i], 'front', 1, 'stone', { i, heldR: rifle }))],
  ['L10-mexico', 'two', 'Мехико 1974: чиновник за столом', L => [sit(L, 'mexOfficial', 'desk', 'annoyed')]],
  ['L19-tiffany', 'facade', 'Пятая авеню 1980: витрина', L => [st(L, 'grandma80', 'winL', 'threeQuarter', 1, 'surprised')]],
  ['L21-congress80', 'wide', 'Конгресс 1980: Волкер — свидетель (самый высокий и сидя), Херберт стоит, конгрессмен', L => [{ C: C('volcker'), ...L.seat('witness'), view: 'back', facing: 1, pose: { legs: [] }, keys: [[0, 'calm']], sp: '' }, st(L, 'herbert', 'aisleR', 'threeQuarter', -1, 'calm'), { C: C('congress80', 1), at: [1150, 470], fs: .32, pin: 'seat', view: 'front', facing: 1, pose: { legs: [] }, keys: [[0, 'stone']], sp: '' }]],
  ['L22-court88', 'wide', 'суд 1988 (правка: Нью-Йорк в окне, без монитора): судья, присяжные', L => [{ C: C('judge'), ...L.seat('judge'), view: 'front', facing: 1, pose: { legs: [] }, keys: [[0, 'stone']], sp: '' }, st(L, 'juror88', 'plaintiff', 'threeQuarter', 1, 'stone', { i: 0 }), st(L, 'lawyer5', 'clerk', 'threeQuarter', -1, 'calm')]],
  ['L23-auction', 'ring', 'Кинленд 1988: аукционист за кафедрой, Банкер', L => [st(L, 'auctioneer', 'rostrum', 'front', 1, 'smile', { heldR: heldGavel }), st(L, 'bunker', 'frontL', 'threeQuarter', 1, 'sad')]],
  ['L14-moneyman', 'mid', 'кабинет ведущего: moneyman (передышка)', L => [st(L, 'moneyman', 'host', 'front', 1, 'smile', { heldR: heldSpoon })]],
];
export const SCENES = SC.map(s => s[0] + ' · ' + s[2]);
export default {
  fps: 30, size: [1920, 1080], options: {},
  setup() {
    const scenes = SC.map(([id, view, note, cast, o = {}], i) => ({ id: 'test' + i, from: i, to: i + 1, look: { bloom: 0, dof: false, fogDensity: 0, vignette: 0, bg: 0x000000 },
      over: (t, f) => { const M = LOC[id], L = M.L, v = L.view(view, cam), ctx = f.ctx; ctx.save(); M.draw(ctx, v, t - i, t, { cast: cast(L), ...o });
        ctx.font = '700 26px Arial'; const s = 'TEST ' + id + ' · ' + view + ' — ' + note; ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(0, 0, ctx.measureText(s).width + 24, 42); ctx.fillStyle = '#ffe9b8'; ctx.fillText(s, 12, 29); ctx.restore(); } }));
    return { duration: SC.length, frames: SC.length * 30, scenes };
  },
};
