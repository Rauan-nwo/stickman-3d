// film/shots/merge.js — объединение таблиц постановки глав (без импорта самих глав: точка входа исполнителя тянет только свои главы).
// Модуль главы экспортирует SHOTS, OVER, SKIP_PROPS и (необязательно) FLASH, LAMP, HEROES; ключи глав не пересекаются (префикс главы 'N|').
//   LAMP   { ключ: true } — лампу на этом плане ставит постановка (act.lamp): ядро не темнит кадр само
//   HEROES { имя: () => рисунок } — герои глав для окон сплитов ядра (conf.js SPLITS pane.hero.who), напр. { customer, clerkFtx }
export function merge(mods) {
  const SHOTS = {}, OVER = {}, SKIP_PROPS = {}, FLASH = {}, LAMP = {}, HEROES = {};
  for (const m of mods) { Object.assign(SHOTS, m.SHOTS); Object.assign(OVER, m.OVER); Object.assign(SKIP_PROPS, m.SKIP_PROPS); Object.assign(FLASH, m.FLASH || {});
    Object.assign(LAMP, m.LAMP || {}); Object.assign(HEROES, m.HEROES || {}); }
  return { SHOTS, OVER, SKIP_PROPS, FLASH, LAMP, HEROES };
}
