// film/entries/fix2_6/film.js — проверочная сборка гл. 6 (+ #237 из ch06.js) для исправлений ревью раунда 2 (FIX_2_ch6-7.md): node engine/tools/build.mjs production/L002/film/entries/fix2_6
import { filmDef } from '../../film_core.js';
import { merge } from '../../shots/merge.js';
import * as c06 from '../../shots/ch06.js';
export default filmDef(merge([ c06 ]));
