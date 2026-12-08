// film/clips3d/scenes3d.js — нативные 3D-планы L005 (3D-агент). Формат — film/clips3d.js: ключ 'глава|начало текста плана' ->
// { scene, set, dur: true, from, setFn }. Записи глав (clips3d/chNN.js) идут ПОСЛЕ этого файла и имеют приоритет при совпадении ключа.
// Зал COMEX полностью в 3D (решение Рауана 25.11: плейт bg_comex_floor «просто двигается», швы, табло-прямоугольник):
//   scenes/comex --set pre=<заготовка> (scenes/comex/shots.js, таблица PRE). Время событий — слова голоса (wf), T0 — время фильма в кадре 0
//   дубля (рты героев по своим словам). Подписи шотлиста, которых нет на табло/бланке, глава рисует поверх (OVER), как на прочих 3D-планах.
// Хранилище и вышки — события шотлиста в scenes/vault и scenes/derricks (ниже, ch0–ch4, ch14). Без импортов из engine (файл читает node).
import { wf } from './ch00.js';

const R3 = n => (+n).toFixed(3);
// ev — { событие: 'слово' | ['слово', сдвиг с] } -> --set событие=время в дубле; snap — имя события для рывка (по умолч. первое) | 'none' — без рывка
const evFn = (ev, { snap, T0 = false } = {}) => ({ words, t0 }) => { const out = T0 ? { T0: R3(t0) } : {}; let first = null;
  for (const [k, v] of Object.entries(ev)) { const [w, dt = 0] = Array.isArray(v) ? v : [v]; out[k] = R3(wf(words, w, t0) - t0 + dt); if (first == null) first = out[k]; }
  if (snap !== undefined || T0) out.snap = snap === 'none' ? 'none' : snap ? out[snap] : first;
  return out; };
const cx = (pre, ev, { snap, rev = 1, ...set } = {}) => ({ scene: 'comex', set: { pre, rev: rev + 1, ...set }, dur: true, from: 0, setFn: evFn(ev, { snap, T0: true }) });
const vt = (set, ev = {}, o = {}) => ({ scene: 'vault', set: { rev: 1, ...set }, dur: true, from: 0, setFn: evFn(ev, o) });
const dk = (set, ev = {}, o = {}) => ({ scene: 'derricks', set: { rev: 1, ...set }, dur: true, from: 0, setFn: evFn(ev, o) });

export const byChapter = {
  ch0: {
    '0|it looked like they were winning': cx('b9', { tEv: 'winning' }),                         // #9  табло: линия цены взлетает, «$50 · JAN 1980»
    '0|The price of silver is falling': cx('b13', { tArrow: 'falling', tFlip: 'half' }),          // #13 табло: SILVER 21.62 ▼ → 10.80 на «half»
    '0|Phones are ringing': cx('p15', { tEv: 'ringing' }),                                       // #15 брокер с трубкой у стойки, трубки подпрыгивают
    '0|By some accounts, they were losing': cx('d19', { tEv: 'losing' }),                         // #19 брокер кричит, табло мигает красным
    '0|BROKER: Where are the Hunts': cx('d21', { tEv: ['Where', .1] }, { snap: 'none' }),         // #21 брокер мечется, клерк невозмутим
    '0|CLERK: Broke.': cx('d22', { tEv: 'Broke' }),                                               // #22 клерк поправляет очки
    '0|BROKER: They own a mountain': cx('d23', { tEv: 'mountain' }),                              // #23 брокер разводит руки к табло
    "0|CLERK: That's the problem": cx('d24', { tEv: 'problem' }),                                 // #24 клерк ставит печать
    '0|why a family of oil': dk({ shot: 'gusher' }, { tGush: 'oil' }),                            // #26 на «oil» из вышки бьёт нефть
    '0|But first where does a family': dk({ shot: 'dust' }, { tFig: 'family', snap: 'But' }, { snap: 'snap' }),   // #33 из пыли проступает фигура в шляпе
  },
  ch1: {
    '1|and a hole in the ground': dk({ shot: 'gusher', close: 1 }, { tGush: 'spitting' }, { snap: 'none' }),   // #36 крупно вышка: фонтан на «spitting»
    '1|A gambler named H. L. Hunt': dk({ shot: 'shack' }, { tPat: 'buys', snap: 'Hunt' }, { snap: 'snap' }), // #37 Хант и Джойнер у хижины, хлопок по карману
  },
  ch3: {
    '3|could push the price': cx('b107', { tEv: 'push' }),                                        // #107 линия цены прыгает
    '3|on paper.': cx('s109', { tEv: 'paper' }),                                                  // #109 бланк SILVER FUTURES CONTRACT, штамп PAPER
    '3|Most traders buy a contract': cx('s110', { tEv: 'contract', tEv2: 'later' }, { snap: 'none' }),   // #110 бланк «5,000 OZ · LATER», трепещет
    '3|BROKER: Nobody takes delivery': cx('d114', { tEv: ['Nobody', .3] }, { snap: 'none' }),     // #114 брокер смеётся, Херберт
    '3|HERBERT: We do.': cx('d115', { tEv: 'do' }),                                               // #115 Херберт поправляет очки
    '3|Trucks full of bars': vt({ shot: 'aisle', who: 'herbert', lookUp: 1 }, { tSign: 'Switzerland' }, { snap: 'none' }),   // #116 проход к воротам, табличка SWITZERLAND
  },
  ch4: {
    '4|As the story goes': cx('b128', { tEv: 'doubled' }),                                        // #128 линия $2 → $7
    '4|dumped its reserves': cx('c132', { tEv: 'dumped', tSnap: 'market' }, { snap: 'tSnap' }),                                       // #132 зал, табло SILVER ▼
    '4|The price fell back': cx('b133', { tEv: 'four' }),                                         // #133 линия $7 → $4
    '4|Most people would have taken': cx('c136', { tEv: 'profit' }),                              // #136 брокеры прячут бланки
    '4|and walked away': cx('c137', { tEv: 'walked' }),                                           // #137 брокер уходит из кадра
    '4|And doubled down.': vt({ shot: 'stack', rev: 2 }, { tDouble: 'doubled', snap: 'doubled' }, { snap: 'snap' }),   // #139 стопка слитков вырастает вдвое
    '4|Now watch the counter': vt({ shot: 'counter', c0: '20000000', c1: '20000000' }, { tJolt: 'counter', snap: 'counter' }, { snap: 'snap' }),   // #152 счётчик вздрагивает
    '4|July 1979': vt({ shot: 'calendar', leaf: 'JULY 1979' }, { tLeaf: 'July', snap: 'July' }, { snap: 'snap' }),               // #153 листок на гвоздь
    "4|New Year's Day, 1980": vt({ shot: 'calendar', leaf: 'JAN 1, 1980', side: 1 }, { tLeaf: 'Day', snap: '1980' }, { snap: 'snap' }),   // #155
    '4|of the silver on the market': cx('b162', { tEv: 'market' }),                               // #162 HUNTS: 1/3
  },
  ch5: {
    '5|Watch.': cx('b164', { tEv: 'Watch' }),                                                     // #164 линия вздрагивает у $6
    "5|New Year's Eve": cx('b168', { tEv: 'thirty-four' }),                                            // #168 линия взлетает, $34 · DEC 31, 1979
    '5|Eight times more': cx('c171', { tEv: 'Eight', tSnap: 'year' }, { snap: 'tSnap' }),                                           // #171 зал у табло, ×8 IN ONE YEAR
  },
  ch7: {
    "7|had sold silver they didn": cx('s211', { tEv: 'have' }),                                   // #211 трейдер: PROMISE TO DELIVER, штамп NO METAL
    '7|promises to deliver later': cx('f212', { tEv: 'promises' }, { snap: 'none' }),             // #212 бланки IOU сыплются на пол
    "7|Normally, that's fine": cx('c216', { tEv: 'fine' }, { snap: 'none' }),                     // #216 спокойный зал, клерк зевает
    '7|TRADER: We have to buy back': cx('d222', { tEv: ['We', .3] }, { snap: 'none' }),           // #222 трейдер с сигаретой и помощник
    '7|AIDE: From who': cx('d223', { tEv: ['From', .2] }, { snap: 'none' }),                      // #223 помощник с блокнотом
    '7|TRADER: From them': cx('d224', { tEv: 'them' }),                                           // #224 трейдер кивает на газету
  },
  ch8: {
    '8|The Hunts held many times': cx('b240', { tEv: 'many' }, { snap: 'none' }),                 // #240 столбик HUNTS перерастает LIMIT
    "8|You can't buy": cx('s245', { tEv: 'buy' }),                                                // #245 бланк BUY, штамп BUY ✗
    '8|People still argue': cx('d255', { tEv: 'argue' }, { snap: 'none' }),                       // #255 двое спорят
  },
  ch9: {
    '9|If silver falls': cx('b266', { tEv: 'falls' }),                                            // #266 линия падает
    '9|Silver falls from twenty-one': cx('b292', { tEv: 'falls' }),                               // #292 $21.62, линия обрывается
    '9|In one day.': cx('b294', { tEv: 'day' }, { rev: 2 }),                                                  // #294 −50% · ONE DAY мигает красным
  },
  ch13: { '13|Sound familiar': cx('b355', { tEv: 'familiar' }, { rev: 2 }) },                                 // #355 MARCH 27, 1980 мигает красным
  ch14: {
    '14|if everyone is selling promises': cx('c372', { tEv: 'promises' }),                        // #372 бланки IOU над ямой
    '14|is there enough real silver': vt({ shot: 'aisle', heroes: 0 }, { dark: 'enough', snap: 'real' }, { snap: 'snap' }),   // #374 стеллажи гаснут ряд за рядом
  },
};
export default Object.assign({}, ...Object.values(byChapter));
