// film/entries/ch8/film.js — сборка только глав 8: node engine/tools/build.mjs production/L002/film/entries/ch8
import { filmDef } from '../../film_core.js';
import { merge } from '../../shots/merge.js';
import * as c08 from '../../shots/ch08.js';
export default filmDef(merge([ c08 ]));
