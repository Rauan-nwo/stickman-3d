// film/entries/ch5_7/film.js — сборка только глав 5 6 7: node engine/tools/build.mjs production/L002/film/entries/ch5_7
import { filmDef } from '../../film_core.js';
import { merge } from '../../shots/merge.js';
import * as c05 from '../../shots/ch05.js';
import * as c06 from '../../shots/ch06.js';
import * as c07 from '../../shots/ch07.js';
export default filmDef(merge([ c05, c06, c07 ]));
