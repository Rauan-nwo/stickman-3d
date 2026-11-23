// film/entries/ch0_1/film.js — сборка только глав ch0_1: node engine/tools/build.mjs production/L003/film/entries/ch0_1
import { filmDef } from '../../film_core.js';
import { merge } from '../../shots/merge.js';
import * as c00 from '../../shots/ch00.js';
import * as c01 from '../../shots/ch01.js';
export default filmDef(merge([ c00, c01 ]));
