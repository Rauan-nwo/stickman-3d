// film/chars_C.js — варианты героев только для гл. 7–10 (исполнитель C; другие не импортируют).
//   tanNoGl — Лип-Бу Тан без очков (#284 «That was the good news.» — снимает очки: до касания — tan(), после — этот рисунок, очки в кисти).
import { HATS } from 'engine';
import { hairHat as H } from './chars_L2.js';
import { tan } from './chars_L4.js';

HATS.L4C_tanNoGl = H({ style: 'part', light: '#4a4650', mid: '#18161c', dark: '#040306', gloss: .55 });   // как L4_tan, без оправы
export const tanNoGl = () => { const c = tan(); c.spec.hat = { ...c.spec.hat, type: 'L4C_tanNoGl' }; return c; };
