// film/entries/fix2_567/film.js — проверочная сборка гл. 5–7 (склейки после исправлений ревью 2, FIX_2_ch6-7.md)
import { filmDef } from '../../film_core.js';
import { merge } from '../../shots/merge.js';
import * as c05 from '../../shots/ch05.js';
import * as c06 from '../../shots/ch06.js';
import * as c07 from '../../shots/ch07.js';
export default filmDef(merge([ c05, c06, c07 ]));
