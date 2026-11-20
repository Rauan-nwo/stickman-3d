// film/shots/merge.js — объединение таблиц постановки глав (без импорта самих глав: точка входа исполнителя тянет только свои главы).
// Модуль главы экспортирует SHOTS, OVER, SKIP_PROPS и (необязательно) FLASH; ключи глав не пересекаются (префикс главы 'N|').
export function merge(mods) {
  const SHOTS = {}, OVER = {}, SKIP_PROPS = {}, FLASH = {};
  for (const m of mods) { Object.assign(SHOTS, m.SHOTS); Object.assign(OVER, m.OVER); Object.assign(SKIP_PROPS, m.SKIP_PROPS); Object.assign(FLASH, m.FLASH || {}); }
  return { SHOTS, OVER, SKIP_PROPS, FLASH };
}
