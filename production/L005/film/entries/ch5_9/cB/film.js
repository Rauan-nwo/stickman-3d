// entries/ch5_9/cB/film.js — временная сборка гл. 7–8 (правки ревью ведущего)
import { filmDef } from '../../../film_core.js';
import { merge } from '../../../shots/merge.js';
import * as c7 from '../../../shots/ch07.js';
import * as c8 from '../../../shots/ch08.js';
export default filmDef(merge([c7, c8]));
