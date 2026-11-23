// film/chars.js — массовка L003 (копия L002) на каркасе presetsLong (через make() из chars_L2.js: руки с локтем, ноги с коленом, plantLegs .02).
// Владелец — ведущий агент; исполнители глав заводят своих в chars_<имя>.js. Герои (Маск, Дарио, Даниэла, Альтман, Бэнкман-Фрид, Grok) — chars_L2.js.
// Каст по рисунку героя = по голосу (cast.json): TRADER — мужской голос, TRADER 2 — женский, AIDE — женский.
//   trader       — TRADER (гл. 0): рыжая взъерошенная стрижка, голубая рубашка, ослабленный красный галстук (не похож на героев: у Дарио — кудри и очки)
//   trader2      — TRADER 2 (гл. 0): тёмный хвост, чёрный пиджак, белый топ, гарнитура (рисунок analyst2 из chars_L2)
//   aide         — AIDE (L003: мужчина, голос News reporter): рисунок L001 aide; aideF — помощница L002 (без реплик)
//   photographer — фотограф биржи (гл. 0): тёмная короткая стрижка, тёмная куртка; снимается спиной, силуэтом на переднем плане
import { HATS } from 'engine';
import { make, suit, shirtTie, hairHat, analyst2, aide2 } from './chars_L2.js';

HATS.L2c_trader = hairHat({ style: 'messy', light: '#e0a066', mid: '#b0642e', dark: '#5e3016', gloss: .2 });
HATS.L2c_photo = hairHat({ style: 'part', light: '#4a4440', mid: '#24201e', dark: '#0c0a0a' });
export const trader = () => make('trader', 'L2c_trader', { hair: '#b0642e', eye: 'dot', mouth: 'smile', body: ['#cfe0f2', '#9fb8d6', '#5e7896'], inside: shirtTie('#a8242c'), shoe: '#2a1c14' });
export const trader2 = analyst2;
// L003: AIDE — мужской голос (News reporter, cast.json) -> рисунок мужчины-помощника L001 (тёмные волосы, рубашка с закатанными рукавами, узкий тёмный галстук)
export { aide } from '../../L001/film/chars.js';
export const aideF = aide2;   // прежняя помощница L002 (женщина) — не для реплик AIDE
export const photographer = () => make('photographer', 'L2c_photo', { hair: '#24201e', eye: 'dot', mouth: 'flat', body: ['#4a4a50', '#2a2a30', '#101014'], inside: suit({ lapel: '#202026', tie: null, shirt: '#3a3a42' }) });
