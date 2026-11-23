// film/entries/ch5_8/film.js — сборка гл. 5–8 (исполнитель гл. 5–8): node engine/tools/build.mjs production/L003/film/entries/ch5_8
import { filmDef } from '../../film_core.js';
import { merge } from '../../shots/merge.js';
import * as c05 from '../../shots/ch05.js';
import * as c06 from '../../shots/ch06.js';
import * as c07 from '../../shots/ch07.js';
import * as c08 from '../../shots/ch08.js';
export default filmDef(merge([ c05, c06, c07, c08 ]));
