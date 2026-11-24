// film/entries/ch0_3/film.js — сборка глав 0–3 (ведущий): node production/L004/film/tools/build_test.mjs production/L004/film/entries/ch0_3
import { filmDef } from '../../film_core.js';
import { merge } from '../../shots/merge.js';
import * as c00 from '../../shots/ch00.js';
import * as c01 from '../../shots/ch01.js';
import * as c02 from '../../shots/ch02.js';
import * as c03 from '../../shots/ch03.js';
export default filmDef(merge([ c00, c01, c02, c03 ]));
