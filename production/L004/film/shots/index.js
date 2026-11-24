// film/shots/index.js — все главы L004 (0–10): для итоговой сборки film.js. Главу добавляет ведущий, когда её файл собирается
// (SHARED_CHANGES.md: «chNN.js собирается»). Исполнители собирают свои главы через entries/<имя>/film.js.
import * as c00 from './ch00.js';
import * as c01 from './ch01.js';
import * as c02 from './ch02.js';
import * as c03 from './ch03.js';
import * as c04 from './ch04.js';
import * as c05 from './ch05.js';
import * as c06 from './ch06.js';
import * as c07 from './ch07.js';
import * as c08 from './ch08.js';
import * as c09 from './ch09.js';
import * as c10 from './ch10.js';
import { merge } from './merge.js';
export const CHAPTERS = [c00, c01, c02, c03, c04, c05, c06, c07, c08, c09, c10];
export const ALL = merge(CHAPTERS);
