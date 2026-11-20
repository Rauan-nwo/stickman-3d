// film/entries/fix2_35/film.js — проверочная сборка раунда 2 (FIX_2_ch3-5.md): гл. 3, 4, 5 + гл. 2 (только ради плана #89): node engine/tools/build.mjs production/L002/film/entries/fix2_35
import { filmDef } from '../../film_core.js';
import { merge } from '../../shots/merge.js';
import * as c02 from '../../shots/ch02.js';
import * as c03 from '../../shots/ch03.js';
import * as c04 from '../../shots/ch04.js';
import * as c05 from '../../shots/ch05.js';
export default filmDef(merge([ c02, c03, c04, c05 ]));
