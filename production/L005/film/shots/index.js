// film/shots/index.js — все главы L005 (0–14): для итоговой сборки film.js. Пока постановки нет (раскадровка — после озвучки):
// главы заводятся как shots/chNN.js (SHOTS, OVER, SKIP_PROPS, FLASH, LAMP, HEROES — см. merge.js) и добавляются сюда.
import { merge } from './merge.js';
import * as c00 from './ch00.js';   // гл. 0–4 — исполнитель гл. 0–4
import * as c01 from './ch01.js';
import * as c02 from './ch02.js';
import * as c03 from './ch03.js';
import * as c04 from './ch04.js';
import * as c05 from './ch05.js';   // гл. 5–9 — исполнитель гл. 5–9
import * as c06 from './ch06.js';
import * as c07 from './ch07.js';
import * as c08 from './ch08.js';
import * as c09 from './ch09.js';
import * as c10 from './ch10.js';   // гл. 10–14 — исполнитель гл. 10–14
import * as c11 from './ch11.js';
import * as c12 from './ch12.js';
import * as c13 from './ch13.js';
import * as c14 from './ch14.js';
export const CHAPTERS = [c00, c01, c02, c03, c04, c05, c06, c07, c08, c09, c10, c11, c12, c13, c14];
export const ALL = merge(CHAPTERS);
