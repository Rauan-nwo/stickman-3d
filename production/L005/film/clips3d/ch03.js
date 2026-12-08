// clips3d/ch03.js — 3D-планы гл. 3 (нативные сцены production/L005/scenes). Формат и помощники — clips3d/ch00.js.
import { take } from './ch00.js';
export default {
  // #108 зал COMEX 70-х: спокойный проезд с другой стороны зала (путь crash, паники нет), на «Wall» над ямой зажигается строка SILVER FUTURES; цена 70-х
  '3|And the Hunts didn': take('comex', { shot: 'crash', calm: 1, panic: '0', p0: '4.50', p1: '4.50', msg: 'SILVER FUTURES', tPapers: '99', rev: 2 }, { tMsg: 'wall' }),
};
