// film/entries/test/film.js — проверочная сборка L004 БЕЗ аниматика: каждая новая локация (и две «берём») по 1 с с героями chars_L4
// в точках разметки (стоят, сидят, маски). Нужна, пока нет animatic/ (раскадровка — после озвучки): проверить плейты + героев в браузере.
//   node production/L004/film/tools/build_test.mjs production/L004/film/entries/test
//   node production/L001/film/slots.mjs -- node engine/tools/render.mjs production/L004/film/entries/test/out/film.html <папка>/s --stills 15,45,75,...
// Кадр k-й сцены — 30·k + 15 (середина секунды).
import { setPerson } from '../../staging/kit.js';
import { person } from '../../chars_L2.js';
import * as CH from '../../chars_L4.js';
import { LOC } from '../../staging/index.js';
setPerson(person);

const memo = new Map(), C = n => { if (!memo.has(n)) memo.set(n, n === 'boardBg' ? CH.boardBg(3) : CH[n]()); return memo.get(n); };
const cam = { z: 1, dx: 0, dy: 0 };
// стоящий: [герой, точка, вид, взгляд, выражение]; сидящий: { seat }
const st = (L, who, spot, view = 'threeQuarter', facing = 1, face = 'calm', o = {}) => ({ C: C(who), ...L.stand(spot), view, facing, keys: [[0, face]], sp: '', ...o });
const sit = (L, who, seat, face = 'calm', o = {}) => ({ C: C(who), ...L.seat(seat), view: 'front', facing: 1, pose: { legs: [] }, keys: [[0, face]], sp: '', ...o });
const SC = [
  ['L01-intel71', 'wide', L => [st(L, 'intelExec', 'frontL', 'threeQuarter', 1, 'smile'), st(L, 'aide', 'frontR', 'threeQuarter', -1, 'question'), sit(L, 'intelEng', 'stool', 'stone')]],
  ['L02-pcstore', 'wide', L => [st(L, 'intelExec', 'aisle', 'front', 1, 'smile'), st(L, 'aide', 'nearR', 'threeQuarter', -1, 'question'), st(L, 'intelRep', 'clerk', 'front', 1, 'smile')]],
  ['L03-intel-ceo', 'wide', L => [sit(L, 'otellini', 'desk', 'stone'), st(L, 'swan', 'frontL', 'threeQuarter', 1, 'annoyed'), st(L, 'tan', 'frontR', 'threeQuarter', -1, 'stone')]],
  ['L09-intel-fab', 'wide', L => [st(L, 'intelEng', 'mid', 'threeQuarter', 1, 'worried'), st(L, 'gelsinger', 'aisle', 'front', 1, 'smile')]],
  ['L10-tsmc-fab', 'wide', L => [st(L, 'tsmcEng', 'machine', 'threeQuarter', 1, 'smile'), st(L, 'intelEng', 'near', 'threeQuarter', -1, 'sad')]],
  ['L12-wwdc', 'wide', L => [st(L, 'cook', 'stageC', 'front', 1, 'smile'), st(L, 'appleEng', 'floor', 'back', 1, 'calm')]],
  ['L13-idm-studio', 'wide', L => [st(L, 'gelsinger', 'presenter', 'front', 1, 'happy'), st(L, 'customer', 'frontR', 'threeQuarter', -1, 'question')]],
  ['L14-fab-site', 'wide', L => [st(L, 'gelsinger', 'front', 'front', 1, 'smile'), st(L, 'uncleSam', 'frontL', 'threeQuarter', 1, 'smug'), st(L, 'intelRep', 'near', 'threeQuarter', -1, 'smile')]],
  ['L21-earnings', 'wide', L => [sit(L, 'tan', 'b2', 'worried'), sit(L, 'investor4', 'b4', 'surprised'), st(L, 'customer', 'frontL', 'threeQuarter', 1, 'stone')]],
  ['L22-fab-israel', 'wide', L => [st(L, 'intelEng', 'booth', 'threeQuarter', 1, 'worried'), st(L, 'investor4', 'road', 'front', 1, 'shock')]],
  ['L06-intel-board', 'wide', L => [sit(L, 'intelBoard', 'b1', 'annoyed'), sit(L, 'boardBg', 'b3', 'stone'), st(L, 'jensenB', 'frontL', 'threeQuarter', 1, 'smile'), st(L, 'tan', 'frontR', 'threeQuarter', -1, 'sad')]],
  ['L19-oval', 'wide', L => [sit(L, 'trump', 'desk', 'smug'), st(L, 'tan', 'frontR', 'threeQuarter', -1, 'worried'), st(L, 'uncleSam', 'frontL', 'threeQuarter', 1, 'smile')]],
];
export default {
  fps: 30, size: [1920, 1080], options: {},
  setup() {
    const scenes = SC.map(([id, view, cast], i) => ({ id: 'test' + i, from: i, to: i + 1, look: { bloom: 0, dof: false, fogDensity: 0, vignette: 0, bg: 0x000000 },
      over: (t, f) => { const M = LOC[id], L = M.L, v = L.view(view, cam), ctx = f.ctx; ctx.save(); M.draw(ctx, v, t - i, t, { cast: cast(L) });
        ctx.font = '700 28px Arial'; ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(0, 0, 520, 44); ctx.fillStyle = '#ffe9b8'; ctx.fillText('TEST ' + id, 12, 31); ctx.restore(); } }));
    return { duration: SC.length, frames: SC.length * 30, scenes };
  },
};
