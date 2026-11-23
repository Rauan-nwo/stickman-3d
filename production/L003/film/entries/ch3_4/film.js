// film/entries/ch3_4/film.js — сборка только глав 3–4 (исполнитель гл. 3–4): node production/L003/film/tools/build_test.mjs production/L003/film/entries/ch3_4
import { filmDef } from '../../film_core.js';
import { merge } from '../../shots/merge.js';
import * as c03 from '../../shots/ch03.js';
import * as c04 from '../../shots/ch04.js';
export default filmDef(merge([ c03, c04 ]));
