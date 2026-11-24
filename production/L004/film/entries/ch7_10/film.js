// film/entries/ch7_10/film.js — сборка гл. 7–10 (исполнитель C): node production/L004/film/tools/build_test.mjs production/L004/film/entries/ch7_10
import { filmDef } from '../../film_core.js';
import { merge } from '../../shots/merge.js';
import * as c07 from "../../shots/ch07.js";
import * as c08 from "../../shots/ch08.js";
import * as c09 from "../../shots/ch09.js";
import * as c10 from "../../shots/ch10.js";
export default filmDef(merge([ c07, c08, c09, c10 ]));
