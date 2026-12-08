// film/entries/ch0_4/film.js — сборка глав 0–4 (исполнитель гл. 0–4): node production/L005/film/tools/build_test.mjs production/L005/film/entries/ch0_4
import { filmDef } from '../../film_core.js';
import { merge } from '../../shots/merge.js';
import * as c00 from '../../shots/ch00.js';
import * as c01 from '../../shots/ch01.js';
import * as c02 from '../../shots/ch02.js';
import * as c03 from '../../shots/ch03.js';
import * as c04 from '../../shots/ch04.js';
export default filmDef(merge([ c00, c01, c02, c03, c04 ]));
