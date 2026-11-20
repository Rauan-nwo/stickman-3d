// film/entries/fix2_7/film.js — проверочная сборка гл. 7 (исправления раунда 2, FIX_2_ch6-7.md): node engine/tools/build.mjs production/L002/film/entries/fix2_7
import { filmDef } from '../../film_core.js';
import { merge } from '../../shots/merge.js';
import * as c07 from '../../shots/ch07.js';
export default filmDef(merge([ c07 ]));
