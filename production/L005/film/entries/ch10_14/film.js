// film/entries/ch10_14/film.js — сборка гл. 10–14 (исполнитель гл. 10–14): node production/L005/film/tools/build_test.mjs production/L005/film/entries/ch10_14
import { filmDef } from '../../film_core.js';
import { merge } from '../../shots/merge.js';
import * as c10 from "../../shots/ch10.js";
import * as c11 from "../../shots/ch11.js";
import * as c12 from "../../shots/ch12.js";
import * as c13 from "../../shots/ch13.js";
import * as c14 from "../../shots/ch14.js";
export default filmDef(merge([ c10, c11, c12, c13, c14 ]));
