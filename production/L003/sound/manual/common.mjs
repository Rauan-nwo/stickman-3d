// sound/manual/common.mjs — общее для частей ручного звука (cues_manual.mjs собирает их в MANUAL)
// K('глава|начало текста') — план по ключу (как film/keys.js): переживает перенумерацию планов
export const K = key => { const i = key.indexOf('|'), ch = +key.slice(0, i), pre = key.slice(i + 1); return s => s.ch === ch && s.text.startsWith(pre); };
