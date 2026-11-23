// film/entries/ch8/film.js — сборка только глав ch8: node engine/tools/build.mjs production/L003/film/entries/ch8
import { filmDef } from '../../film_core.js';
import { merge } from '../../shots/merge.js';
import * as c08 from '../../shots/ch08.js';
export default filmDef(merge([ c08 ]));
