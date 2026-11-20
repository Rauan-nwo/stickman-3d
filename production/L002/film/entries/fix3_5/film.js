// film/entries/fix3_5/film.js — проверочная сборка глав 3 4 5 (исправления раунда 1, FIX_1_ch3-5.md): node engine/tools/build.mjs production/L002/film/entries/fix3_5
import { filmDef } from '../../film_core.js';
import { merge } from '../../shots/merge.js';
import * as c03 from '../../shots/ch03.js';
import * as c04 from '../../shots/ch04.js';
import * as c05 from '../../shots/ch05.js';
export default filmDef(merge([ c03, c04, c05 ]));
