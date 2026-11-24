// film/shots/index.js — все главы L004 (0–10): для итоговой сборки film.js. Пока постановки нет (раскадровка — после озвучки):
// главы заводятся как shots/chNN.js (SHOTS, OVER, SKIP_PROPS, FLASH, LAMP, HEROES — см. merge.js) и добавляются сюда.
import { merge } from './merge.js';
export const CHAPTERS = [];
export const ALL = merge(CHAPTERS);
