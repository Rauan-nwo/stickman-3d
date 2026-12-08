// staging/common.js — L004: помощники плейта = L002 staging/common.js (одна реализация; shots/common.js и главы импортируют '../staging/common.js').
// Без этого файла engine/tools/build.mjs не собирал фильм (tools/build_test.mjs подставлял копию L002 сам). Владелец — ведущий.
export * from '../../../L002/film/staging/common.js';
