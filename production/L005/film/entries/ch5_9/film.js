// entries/ch5_9/film.js — сборка гл. 5–9 L005 (исполнитель гл. 5–9). Сборка: node production/L005/film/tools/build_test.mjs production/L005/film/entries/ch5_9
import { filmDef } from '../../film_core.js';
import { merge } from '../../shots/merge.js';
import * as c5 from '../../shots/ch05.js';
import * as c6 from '../../shots/ch06.js';
import * as c7 from '../../shots/ch07.js';
import * as c8 from '../../shots/ch08.js';
import * as c9 from '../../shots/ch09.js';
export default filmDef(merge([c5, c6, c7, c8, c9]));
