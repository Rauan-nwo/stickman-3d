// film/entries/lead/film.js — сборка ведущего для проверки общего кода на примерах (гл. 2: #34 пишет, #37 рукопожатие, #70 микрофон, #46 ноль):
//   node engine/tools/build.mjs production/L002/film/entries/lead
import { filmDef } from '../../film_core.js';
import { merge } from '../../shots/merge.js';
import * as c02 from '../../shots/ch02.js';
export default filmDef(merge([ c02 ]));
