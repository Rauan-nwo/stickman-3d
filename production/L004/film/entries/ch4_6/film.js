// film/entries/ch4_6/film.js — сборка гл. 4–6 (исполнитель B): node production/L004/film/tools/build_test.mjs production/L004/film/entries/ch4_6
import { filmDef } from '../../film_core.js';
import { merge } from '../../shots/merge.js';
import * as c04 from '../../shots/ch04.js';
import * as c05 from '../../shots/ch05.js';
import * as c06 from '../../shots/ch06.js';
export default filmDef(merge([ c04, c05, c06 ]));
