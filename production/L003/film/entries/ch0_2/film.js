// film/entries/ch0_2/film.js — сборка глав 0–2 (исполнитель гл. 0–2): node production/L003/film/tools/build_test.mjs production/L003/film/entries/ch0_2
import { filmDef } from '../../film_core.js';
import { merge } from '../../shots/merge.js';
import * as c00 from '../../shots/ch00.js';
import * as c01 from '../../shots/ch01.js';
import * as c02 from '../../shots/ch02.js';
export default filmDef(merge([ c00, c01, c02 ]));
