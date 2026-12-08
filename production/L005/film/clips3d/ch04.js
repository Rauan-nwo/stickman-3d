// clips3d/ch04.js — 3D-планы гл. 4 (нативные сцены production/L005/scenes). Формат и помощники — clips3d/ch00.js.
// Счётчик унций над воротами хранилища — сквозной: 20 000 000 (#127) -> 123 000 000 (#154) -> 195 000 000 (#156, шаблон ядра). Досчёт с разгоном, без «0».
import { take, wf } from './ch00.js';
import { byChapter as B3 } from './scenes3d.js';
// #162: та же сцена 3D-агента, но строка HUNTS: 1/3 — на «silver» (на «market» её съедал засвет титра: 5 кадров, ревью 1 #162)
const e162 = B3.ch4 && B3.ch4['4|of the silver on the market'];
export default {
  '4|A cube of solid silver': take('vault', { shot: 'counter', c0: '195000000', c1: '195000000', rev: 1 }),   // #158 табло-счётчик 195,000,000 (вместо сплита «куб/дом»: сравнение — словами)
  '4|as tall as a three-story': take('vault', { shot: 'aisle', c0: '195000000', c1: '195000000', rev: 1 }),   // #159 братья идут по проходу к воротам, над ними 195,000,000
  ...(e162 ? { '4|of the silver on the market': { ...e162, set: { ...e162.set, rev: (e162.set.rev || 1) + 100 }, setFn: a => ({ ...e162.setFn(a), tEv: (wf(a.words, 'silver', a.t0) - a.t0).toFixed(3) }) } } : {}),
  '4|By the end of that year': take('vault', { shot: 'aisle', c0: '2000000', c1: '20000000', rev: 1 }, { tc0: 'by', tc1: 'twenty', snap: 'twenty', tStop: ['twenty', -.2] }),   // #127 Херберт идёт по проходу, счётчик -> 20 000 000 на «twenty»
  '4|about one hundred twenty-three': take('vault', { shot: 'counter', c0: '20000000', c1: '123000000', rev: 2 }, { tc0: 'about', tc1: 'million' }),   // путь камеры — по умолчанию (сжатый в план): на быстром стопе с рывком табло уезжало за верх кадра   // #154 наезд на счётчик -> 123 000 000 на «million»
  "4|That's six thousand tons": take('vault', { shot: 'crane', rev: 1 }),                                                                                                     // #157 кран: ряды серебра во все стороны (6,000 TONS — OVER ch04.js)
};
