// film/entries/ch2_4/film.js — сборка только глав ch2_4: node engine/tools/build.mjs production/L003/film/entries/ch2_4
import { filmDef } from '../../film_core.js';
import { merge } from '../../shots/merge.js';
import * as c02 from '../../shots/ch02.js';
import * as c03 from '../../shots/ch03.js';
import * as c04 from '../../shots/ch04.js';
export default filmDef(merge([ c02, c03, c04 ]));
