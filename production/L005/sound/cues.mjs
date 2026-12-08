// sound/cues.mjs — монтажный лист звука L005 (cue sheet; перенос L004) из шотлиста, тайминга и слов голоса.
// Перенос системы L001 (production/L001/sound/cues.mjs) на L002: те же правила, по которым рисует картинку animatic/core.js
// (грамматика камеры: рывок, второй рывок s.snaps, удары по словам s.beats, вип-пан; события «на «слово»» и слоты; вещи-подписи;
// переходы TRANS; шаблоны L002: карточка, титр, документ, цифра, доска, карта, сплит, пост X, телефон, весы, график, календарь;
// подписи имени и места), плюс постановка героев пилота (cues_manual.mjs: время — по формулам film/shots/chNN.js) и ручные
// добавки по всем планам (cues_extra.mjs). Секунд в коде нет: всё из animatic/timing.json и animatic/words.json.
//
//   node production/L005/sound/cues.mjs [--ch 0,1] [--no-cut-all]   -> sound/cues.json (все главы) + sound/CUES.md (таблица по --ch)
//
// Запись звука (cue): t — секунда фильма, в которую звук должен «попасть» (кадр события); align — какая точка звука
// ставится на t: onset (атака удара), apex (пик свиста), end (конец райзера), span (звук длится dur с t);
// snd — класс звука (палитра — palette_rec.json / synth.py), gain — поправка к уровню класса (дБ), pan −1…1, vis — чем проверять по картинке.
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url)), L = join(HERE, '..');
const argv0 = process.argv.slice(2), arg0 = (k, d) => { const i = argv0.indexOf(k); return i >= 0 ? argv0[i + 1] : d; };
const TIMING_F = arg0('--timing', 'animatic/timing.json'), WORDS_F = arg0('--words', 'animatic/words.json');
const timing = JSON.parse(readFileSync(join(L, TIMING_F), 'utf8'));
const WORDS = JSON.parse(readFileSync(join(L, WORDS_F), 'utf8')).words;
const OUT_JSON = arg0('--out', 'cues.json'), OUT_MD = OUT_JSON === 'cues.json' ? 'CUES.md' : OUT_JSON.replace(/[.]json$/, '.md').replace(/^cues/, 'CUES');

// conf.js аниматика импортирует words.json без атрибута (его собирает esbuild) — для node подставляем JSON текстом во временный модуль
const confSrc = readFileSync(join(L, 'animatic/conf.js'), 'utf8').replace(/import words from '\.\/words\.json';/, () => `const words = ${readFileSync(join(L, WORDS_F), 'utf8')};`).replace(/import timing from '\.\/timing\.json';/, () => `const timing = ${readFileSync(join(L, TIMING_F), 'utf8')};`);   // L003: conf.js читает и timing.json
mkdirSync(join(HERE, 'out'), { recursive: true });
writeFileSync(join(HERE, 'out', '_conf_node.mjs'), confSrc);
const C0 = await import(pathToFileURL(join(HERE, 'out', '_conf_node.mjs')).href + '?v=' + Date.now());
const { TRANS, LOWER, YEAR, DOCS, MAPS, BOARDS, NUMBERS, SPLITS, XPOSTS, PHONES, SCALES, CHARTS, YEARS, WHEELS, ARCHES } = C0;
if (C0.FIN) C0.FIN.on = true;   // L003: фильм рисует шаблоны в финальном режиме (core.js: FIN.on = !!HK.final) — звук по тем же данным
const { MANUAL, BED_OVERRIDE, setTiming } = await import('./cues_manual.mjs');
const { EXTRA } = await import('./cues_extra.mjs');
setTiming(timing);
const FPS = timing.fps || 30, WHIP_DUR = .18;

// ключ плана 'глава|начало текста' -> номер плана (как film/keys.js)
const keyToN = key => { const i = key.indexOf('|'), ch = +key.slice(0, i), pre = key.slice(i + 1), hit = timing.shots.filter(x => x.ch === ch && x.text.startsWith(pre));
  if (hit.length !== 1) console.warn(`ключ «${key}» — планов ${hit.length}`); return hit.length === 1 ? hit[0].n : null; };
// SKIP_PROPS и FLASH из постановки film/shots/chNN.js (текстом: модули тянут движок) — какие вещи рисует постановка, где вспышки ядра выключены
const fromShots = (name) => {
  const dir = join(L, 'film/shots'), files = existsSync(dir) ? readdirSync(dir).filter(f => /^ch\d+\.js$/.test(f)).map(f => join(dir, f)) : [];
  const tbl = {};
  for (const f of files) { const m = readFileSync(f, 'utf8').match(new RegExp(`export const ${name} = (\\{[\\s\\S]*?\\});`)); if (m) { try { const pre = [...readFileSync(f, 'utf8').matchAll(/^const (ALL|NONE|[A-Z_]+) = (\/.*\/[a-z]*);$/gm)].map(x => `const ${x[1]} = ${x[2]};`).join(String.fromCharCode(10)) + ' const skipAll = () => ({}), SHOTS = {}, NOPROP = /./;'; Object.assign(tbl, new Function(pre + ' return ' + m[1])()); } catch (e) { console.warn(`${name} ${f}: ${e.message}`); } } }
  const out = {}; for (const key of Object.keys(tbl)) { const n = /^\d+$/.test(key) ? +key : keyToN(key); if (n != null) out[n] = tbl[key]; } return out; };
const SKIP_PROPS = fromShots('SKIP_PROPS'), FLASH = fromShots('FLASH');

const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const CH = arg('--ch', '0,1').split(',').map(Number);
const CUT_ALL = !args.includes('--no-cut-all');   // L001 19.11: склейки внутри сцены — тихий свист −8 дБ (Рауан: «переходы — везде»)

// ---------- слова ----------
const norm = w => w.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9$%-]/g, '');
export function wordAt(re, t0, t1, sp = null) {
  const k = typeof re === 'string' ? norm(re) : null;
  for (const w of WORDS) { if (w.s < t0 - 1e-3) continue; if (w.s > t1) break; if (sp && w.sp !== sp) continue; if (k ? (norm(w.w) === k || norm(w.w).startsWith(k)) : re.test(w.w)) return w.s; }
  return null;
}
// как film/words.js wordAt (постановка W_): точное совпадение слова, окно [start, end] плана — у постановки и звука одно и то же слово
// (префикс давал чужое слово: h.W('go') в «where all good receipts go» ловил «good»)
const normF = w => w.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9$%]/g, '');
export function wordAtX(re, t0, t1) {
  const k = typeof re === 'string' ? normF(re) : null;
  for (const w of WORDS) { if (w.s < t0 - 1e-3) continue; if (w.s > t1) break; if (k ? normF(w.w) === k : re.test(w.w)) return w.s; }
  return null;
}
// шаги act.walk(t0, t1, n полушагов): фаза шага = пройденный путь, путь = inOutSine((t − t0)/(t1 − t0)); ступня встаёт на каждом k/n пути
// -> времена касаний (секунды плана) внутри [0, dur)
const stepTimes = (t0, t1, n, dur = 1e9) => { const out = []; for (let k = 1; k <= n; k++) { const t = t0 + (t1 - t0) * Math.acos(1 - 2 * k / n) / Math.PI; if (t >= 0 && t < dur - .02) out.push(+t.toFixed(4)); } return out; };
// действия постановки, снятые с кадров фильма (sound/tools/act_scan.mjs -> sound/act_events.json): { n: [{ fn, site, info, off }] } — для сверки
const ACT = (() => { try { const j = JSON.parse(readFileSync(join(HERE, 'act_events.json'), 'utf8')); const o = {}; for (const e of j.act) (o[e.n] ||= []).push(e); return o; } catch { return {}; } })();
export function lineSpan(sp, t0, t1) { const a = WORDS.filter(w => w.sp === sp && w.s >= t0 - .05 && w.s <= t1); return a.length ? [a[0].s, a[a.length - 1].e] : null; }
const evT = (s, p, fb) => { const e = (s.ev || []).find(e => e.p === p); return e ? e.t : fb; };
const partTime = (s, q, fb) => { const parts = s.event.split(/;\s*/); const p = parts.findIndex(x => x.includes(q)); return p < 0 ? fb : evT(s, p, fb); };

// ---------- грамматика картинки (копия правил L002 animatic/core.js) ----------
const TECH = /^(начало|конец)\s*—|перемотк|вип-пан со смазом$|^стоп\b/;
const CAPS = /«([^»]*[A-Z0-9$%·:][^»]*)»/g;
function evList(s) {
  const d = s.dur, out = [];
  if (/^T-(card|title)$/.test(s.loc)) return out;
  const parts = s.event.split(/;\s*/).map((x, i) => ({ x: x.trim(), i })).filter(p => p.x && !TECH.test(p.x));
  const byP = new Map((s.ev || []).map(e => [e.p, e.t]));
  const t1 = s.snap != null ? s.snap + .35 : Math.max(.45, d * .42), slots = [t1, d * .78];
  const timed = parts.filter(p => byP.has(p.i)).map(p => ({ ...p, t: byP.get(p.i), timed: true }));
  for (const p of parts.filter(p => !byP.has(p.i))) {
    while (slots.length && timed.some(q => Math.abs(q.t - slots[0]) < .5)) slots.shift();
    if (!slots.length) break;
    const first = /^(с первого кадра|слева|справа|обе|четыре|на доске|надпись)/.test(p.x);
    timed.push({ ...p, t: first ? 0 : slots.shift(), timed: first, first });
  }
  const seen = new Set();
  for (const p of timed.sort((a, b) => a.t - b.t)) {
    if (p.t > d - .15 || seen.has(p.x)) continue; seen.add(p.x);
    const trig = new Set([...p.x.matchAll(/на (?:каждое |втором |)«([^»]+)»/g)].map(m => m[1]));   // слово-триггер «на «X.AI»» — не вещь
    const quotes = [...p.x.matchAll(CAPS)].map(m => m[1]).filter(q => !trig.has(q) && /[A-Z]{2,}|\$|\d%|\d{4}|^[A-Z][a-z]+\.? \d/.test(q) && !/^[a-z]/.test(q));
    const kind = /штамп|печать|трафарет/.test(p.x) ? 'stamp' : /мелом|маркером|маркер пишет|пишет|дописыва|печатается|впечатыва|пишется/.test(p.x) ? 'chalk' : 'plaque';
    out.push({ t: p.t, x: p.x.replace(/^на (?:каждое |втором |)«[^»]+»\s*[—:-]?\s*/, ''), raw: p.x, quotes, kind, timed: p.timed, first: !!p.first, i: p.i });
  }
  return out;
}
const CONF = { 'T-number': NUMBERS, 'T-doc': DOCS, 'T-map': MAPS, 'T-board': BOARDS, 'T-split': SPLITS, 'T-xpost': XPOSTS, 'T-phone': PHONES, 'T-scale': SCALES, 'T-chart': CHARTS, 'T-year': YEARS, 'T-wheel': WHEELS, 'T-arch': ARCHES };
const confText = s => { let r = '';
  try { const c = CONF[s.loc]?.[s.n]; if (c) r = JSON.stringify(c(s.dur, s, s.dur)).toUpperCase(); } catch { r = ''; }
  for (const [nm, role] of LOWER[s.n] || []) r += ' ' + (role ? `${nm} — ${role}` : nm).toUpperCase();
  if (YEAR[s.n]) r += ' ' + YEAR[s.n].toUpperCase();
  return r; };
const inConf = (ct, q) => [q, ...q.split(' — ')].some(x => ct.includes(x.toUpperCase()) || ct.includes(JSON.stringify(x).slice(1, -1).toUpperCase())) && q.split(' — ').every(x => ct.includes(JSON.stringify(x).slice(1, -1).toUpperCase()));
function camKind(s) {
  const c = s.camera.toLowerCase();
  return /вип-пан/.test(c) ? 'whip' : /статично/.test(c) && !/рывок/.test(c) ? 'static' : /панорам|проезд|пролёт|подъём|опускани|прокрутк|поворот|наклон|проход|отъезд/.test(c) ? 'pan' : /рывок/.test(c) ? 'snap' : 'push';
}

// ---------- ключевые слова события -> фоли (для планов без ручной постановки; время — время части события по core) ----------
// [регэксп по тексту части события, класс звука, поправка к времени (с), опции { dur, not, gain }]; до двух разных фоли на часть.
// Сначала — словарь L002 (колокол, конфетти, молоток судьи, гонг, пробка, сейф, турбины…), затем общий словарь L001.
const B = '(?<![а-яё])';
const FOLEY = [
  // --- L005 (Ханты и серебро, 1930–1988 и 2026: зал COMEX 1980, Bache, хранилище, Техас, Ливия, гостиная 1971, плавильня, ринг, суд, аукцион) ---
  [/тикеты|бумаги взлетают|бланки летят|сыплются бланки|бланк трепещет/, 'paper.flap', 0, { gain: -2 }],
  [/трубки подпрыгивают|трубка подпрыгивает/, 'phone.ring', 0, { dur: 1.2 }],
  [/хватают трубки/, 'phone.pickup', 0],
  [/набирает номер/, 'typing.phone', 0, { dur: .8, gain: -2 }],
  [/телетайп/, 'printer', 0, { dur: 1.4 }],
  [/табло.{0,40}(мигает|вспыхивает|загорается)|(мигает|вспыхивает) табло|на табло «/, 'flip.board', 0, { dur: .6 }],
  [/табло «/, 'flip.board', 0, { dur: .6 }],
  [/табло.{0,40}мигает красным|мигает красным/, 'hit.red', 0, { gain: -4 }],
  [/линия (цены )?(взлетает|прыгает|удваивается|пробивает|вздрагивает)|линия взлетает/, 'ticker.jump', 0],
  [/линия (падает|обрывается|сползает)|цифра падает/, 'power.down', 0, { gain: -6 }],
  [/столбик.{0,40}(растёт|вырастает|перерастает|уходит вниз|оседает)/, 'ticker.jump', 0, { gain: -2 }],
  [/ставит печать|штамп «|бьёт штамп|падает штамп/, 'stamp', .1],
  [/(бьёт|фонтан) нефт|нефть|фонтан нефти/, 'water.splash', 0, { gain: -2 }],
  [/несёт пыль|из пыли/, 'sand.pour', 0, { dur: 1.6, gain: -6 }],
  [/карты и фишки/, 'coins.pour', 0, { gain: -4 }],
  [/сгребает карты|хлопает по карману с картами/, 'paper.slide', 0, { dur: .5 }],
  [/пачка «\$»|пачк\w* «\$/, 'cash', 0],
  [/маркер подсвечивает/, 'marker.hl', 0, { dur: .5 }],
  [/мелом/, 'marker.write', 0, { dur: .6 }],
  [/листки .{0,40}срываются|срываются/, 'page.turn', 0],
  [/на гвоздь падает листок|листок «/, 'page.turn', 0],
  [/пакет «LUNCH»|бумажный пакет/, 'paper.crumple', 0, { gain: -6 }],
  [/блест|блики|вспыхивает кольцо/, 'glint', 0],
  [/шкала радио|радио/, 'tv.hum', 0, { dur: 1.2, gain: -4 }],
  [/закрывает портфель/, 'folder.close', 0],
  [/ламповый телевизор включается|телевизор включается/, 'tv.blip', 0],
  [/пододвигает миску/, 'mug.set', 0],
  [/сжимает кулак|потирает руки/, 'cloth.slide', 0, { gain: -4 }],
  [/слиток/, 'metal.clunk', 0, { gain: -6 }],
  [/серебряные вилки|вилки/, 'key.jingle', 0, { gain: -4 }],
  [/ложка летит в тигель|в тигле/, 'fry.sizzle', 0, { dur: 1.2, gain: -4 }],
  [/тигель|тигле/, 'flame.burst', 0, { gain: -6 }],
  [/самолётик летит/, 'plane.by', 0, { dur: 1.6, gain: -4 }],
  [/прожектор (выхватывает|вспыхивает)|прожектор$/, 'flood.on', 0],
  [/опускает ружьё/, 'metal.clunk', 0, { gain: -8 }],
  [/(стопка|ряд|гора) слитков|слитков (вырастает|до потолка)|встаёт ещё ряд слитков/, 'stack.drop', 0, { gain: -2 }],
  [/опускается серебряный куб/, 'crate.set', 0],
  [/телеграмма/, 'paper.handle', 0],
  [/шлёпается ценник|ценник «/, 'tag.slap', 0],
  [/разливает кофе/, 'pour', 0, { dur: 1.0, gain: -4 }],
  [/чек «/, 'paper.handle', 0],
  [/вывеска загорается/, 'neon.on', 0],
  [/часы на стене бьют/, 'bell.strike', 0, { gain: -8 }],
  [/несут коробки/, 'steps', 0, { dur: 1.0, gain: -6 }],
  [/ящик (выдвигается|задвигается)|ящик задвигается/, 'drawer.slide', 0],
  [/ложки блестят|ложка ложится в ящик/, 'key.jingle', 0, { gain: -6 }],
  [/монета встаёт на ребро/, 'coins.pour', 0, { gain: -8 }],
  [/подбрасывает монету/, 'whoosh.air', 0, { gain: -6 }],
  [/лампа над проходом гудит|лампа гудит/, 'lamp.buzz', 0, { dur: 1.2, gain: -4 }],
  [/часы над столом прыгают/, 'timer.click', 0],
  [/жалюзи/, 'blinds.rattle', 0],
  [/лампы мигают/, 'lamp.flicker', 0],
  [/(лампы|стеллажи) гаснут ряд за рядом/, 'power.down', 0],
  [/лампа вспыхивает|свет гаснет$/, 'lamp.on', 0],
  [/оседает в кресле|опускаются в кресла/, 'chair.creak', 0],
  [/галочку|галочк/, 'ticks.marks', 0, { dur: .5 }],
  [/вспышка фотографа/, 'flash.pop', 0],
  [/звон бокалов/, 'glass.clink', 0],
  [/молоток бьёт/, 'gavel', 0],
  [/клеят табличку/, 'tag.slap', 0],
  [/кнопка «BUY» гаснет/, 'ui.click', 0],
  [/знак «\?»/, 'ui.pop', 0, { gain: -4 }],
  [/мечется|входит в зал/, 'steps', 0, { dur: 1.0, gain: -6 }],
  [/крест «/, 'marker.cross', 0],
  [/(правая|левая)? ?чаш\w* (падает|взлетает|опускается|проваливается)|чаши уравниваются|валится гора бланков/, 'scale.drop', 0],
  [/бьёт ладонью по столу/, 'wood.knock', 0],
  [/брокеры прячут бланки|поднимает бланк/, 'paper.handle', 0],
  [/рефери свистит/, 'whoosh.small', 0, { gain: -6 }],
  [/таймер/, 'timer.click', 0],
  [/глобус крутится/, 'meter.spin', 0, { dur: 1.0, gain: -8 }],
  [/дым над столом/, 'steam.puff', 0, { gain: -10 }],
  [/держит газету|газету с братьями/, 'paper.flap', 0],
  [/поднимает калькулятор|с калькулятором|на калькулятор|калькулятора/, 'calculator', 0],
  [/моль/, 'whoosh.small', 0, { gain: -8 }],
  [/разводит рук|разводит перчатками|задирает голову|вскакивает|поднимает (руки|глаза|бровь)|наклоняется|прижимает чайник|тянет чайник|тычут|склоняются|торчат/, 'cloth.rustle', 0, { gain: -8 }],
  [/кивают|выдыхает|замирает/, 'cloth.rustle', 0, { gain: -12 }],
  [/похлопывает/, 'photo.pat', 0],
  [/уходит из кадра/, 'steps', 0, { dur: 1.0, gain: -6 }],
  [/зажигаются окна/, 'switch.click', 0, { gain: -6 }],
  [/пододвигает (серебряный|договор)/, 'paper.slide', 0, { dur: .5 }],
  [/пунктир|пятно месторождения разрастается/, 'map.route', 0, { dur: .8 }],
  // --- L004 (события шотлиста L004, которые не ловил словарь L001–L003) ---
  [/ряды? (машин|ламп|станков).{0,20}(зажига|загора|включа)|(зажига|включа)ю?тся ряды|включаются ряды ламп/, 'flood.on', 0, { gain: -2 }],
  [/лампы гаснут рядами|гаснут рядами/, 'power.down', 0],
  [/горит половина ламп/, 'lamp.buzz', 0, { dur: 1.2, gain: -4 }],
  [/звонок(?! телефона)|звонящий телефон|«CALLING/, 'phone.ring', 0, { dur: 1.2 }],
  [/набирает номер/, 'typing.phone', 0, { dur: .7 }],
  [/кладёт трубку/, 'phone.pickup', 0],
  [/хлопают|аплодисмент/, 'applause', 0, { dur: 1.8, gain: -4 }],
  [/хватаются за головы|трейдеры замирают|зал встаёт/, 'crowd.react', 0, { dur: 1.4 }],
  [/переворачивает табличк/, 'tag.flip', 0],
  [/прожектор вспыхивает|витрина вспыхивает|вспыхивает луч|луч в(ы|с)/, 'hit.bloom', 0, { gain: -4 }],
  [/(разгорается|загорается) (огромный )?(зелён|свет)|разгорается огромный/, 'shadow.swell', 0],
  [/лампа над (ней|ним|столом) разгорается|разгорается настольная лампа|лампа разгорается/, 'lamp.on', 0],
  [/свет гаснет/, 'power.down', 0, { gain: -4 }],
  [/корона блестит|штамп вспыхивает|в луче света/, 'glint', 0, { gain: 4 }],
  [/(опускается|надевает|падает).{0,15}корона|корона.{0,15}(опускается|падает)/, 'glint', 0, { gain: 2 }],
  [/падает красный плащ|плащ/, 'cloth.rustle', 0, { gain: 2 }],
  [/вешает пиджак|снимает пиджак/, 'cloth.rustle', 0],
  [/поднимают кружки|кружк/, 'glass.clink', 0, { gain: -4 }],
  [/снимает очки/, 'glasses.tick', 0],
  [/джойстик/, 'cloth.rustle', 0, { gain: -4 }],
  [/видеокарты загораются|загораются зелёным/, 'rack.on', 0],
  [/поднимает голову от бумаг/, 'paper.handle', 0, { gain: -6 }],
  [/роняет папку|папк\w* в корзину/, 'box.set', 0, { gain: -2 }],
  [/кладёт папку|забирает папку|тянется к папке/, 'paper.handle', 0],
  [/рамок становится|рамк\w* (появляется|вешается)/, 'wood.knock', 0, { gain: -4 }],
  [/пинцет/, 'clip.snap', 0, { gain: -6 }],
  [/ставит на витрину|ставит.{0,20}(ПК|компьютер)/, 'box.set', 0],
  [/над головой нота|нота/, 'ui.pop', 0, { gain: -4 }],
  [/телефон падает на бок/, 'box.set', 0, { gain: -4 }],
  [/пицца исчезает/, 'ui.pop', 0, { gain: -6 }],
  [/спутник/, 'plane.by', 0, { gain: -6, dur: 1.0 }],
  [/гладит машину/, 'cloth.rustle', 0, { gain: -8 }],
  [/опускает бинокль|опускает камеру/, 'cloth.rustle', 0, { gain: -6 }],
  [/банк\w* (с )?жук|в банке жук|принимает банку/, 'glass.lift', 0],
  [/иней/, 'crack', 0, { gain: -8 }],
  [/отрезает кусок|режет торт/, 'scissors.snip', 0, { gain: -4 }],
  [/вкатывает чемодан|чемодан/, 'cart.roll', 0, { dur: .9 }],
  [/шагает в кабинет|шагает/, 'steps', 0, { dur: 1.0, gain: -6 }],
  [/станок печатает|печатает полосу/, 'press.run', 0, { dur: 1.4 }],
  [/подбрасывает телефон/, 'whoosh.air', 0, { gain: -6 }],
  [/маячки/, 'beep', 0, { gain: -8 }],
  [/спикерфон/, 'phone.line', 0, { dur: 1.0, gain: -6 }],
  [/головы поворачиваются|все поворачиваются|совет отворачивается/, 'cloth.rustle', 0, { gain: -4 }],
  [/рулон разворачивается|рулон/, 'scroll.unroll', 0],
  [/привязывают ценник|ценник «\$/, 'tag.slap', 0],
  [/зевает/, 'cloth.rustle', 0, { gain: -10 }],
  [/ярлык «/, 'tag.pop', 0, { gain: -2 }],
  [/кассов\w* аппарат|касса звенит|дзынь кассы/, 'cash', 0],
  [/толпа на бирже|биржа ревёт|трейдеры (кричат|ликуют)/, 'crowd.cheer', 0, { dur: 1.5 }],
  // --- L002 ---
  [/колокол звенит ещё раз, тише/, 'bell.strike', 0, { gain: -6 }],
  [/молот\w* бьёт в колокол|удар\w*.{0,25}колокол|колокол звенит/, 'bell.strike', 0],
  [/сдувает конфетти|волна звука/, 'whoosh.air', 0, { gain: -2 }],
  [/конфетти (ещё )?пада|дождь конфетти|конфетти;|из конфетти/, 'confetti.fall', 0, { dur: 1.6, gain: -2 }],
  [/молоток бьёт(?! в колокол)|молоток судьи/, 'gavel', 0],
  [/гонг/, 'boxing.bell', 0],
  [/по лапам/, 'punch.pad', 0, { dur: 1.2 }],
  [/лапы падают|опускает лапы/, 'box.set', 0, { gain: -6 }],
  [/пробка/, 'cork.pop', 0],
  [/искр/, 'spark', 0],
  [/выдёргивает кабель|из розетки/, 'cable.unplug', 0],
  [/скотч/, 'tape.rip', 0],
  [/кофемашин\w* пищит/, 'beep', 0, { gain: -4 }],
  [/(дверца|сейф)\w*.{0,30}(открыва|уходит)/, 'safe.open', 0, { not: /приоткрыт/ }],
  [/дверца (сейфа )?(закрывается|захлопыва)/, 'safe.close', 0],
  [/ручка поворачивается/, 'safe.handle', .3],
  [/грузовик/, 'truck.arrive', 0, { dur: 2.4 }],
  [/монет/, 'coins.pour', 0],
  [/копают|лопат/, 'shovel.dig', 0],
  [/газета/, 'paper.flap', 0],
  [/турбин\w* ревёт|ревёт громче/, 'turbine.roar', 0, { dur: 2.5 }],
  [/пар(?![а-яё])|клуб пара|выдыхают жар|струйку дыма/, 'steam.puff', .05],
  [/сетка дрожит|сетк\w*-забор/, 'fence.rattle', 0],
  [/калькулятор/, 'calculator', 0],
  [/свиток/, 'scroll.unroll', 0],
  [/складывает лист|пополам/, 'paper.fold', 0],
  [/(ставит|накрывает).{0,15}круж|круж\w*.{0,10}(на стол|стук)/, 'mug.set', 0],
  [/связк\w* ключей.{0,30}пада|падает связка|ключ\w*.{0,20}падает на стол/, 'keys.drop', 0],
  [/подбрасывает связку|сжимает ключ/, 'key.jingle', 0],
  [/пинком|задвигает стойку/, 'metal.clunk', 0],
  [/дверь (переговорной )?открывается|открывает дверь/, 'door.open', 0],
  [/(обе|две) двери.{0,25}(хлопают|захлопыва)|двери захлопываются/, 'door.slam', 0],
  [/песок|песочн/, 'sand.pour', 0, { dur: 1.2 }],
  [/перекати-поле/, 'leaves.roll', 0, { dur: 1.4 }],
  [/звонят все телефоны|телефоны звонят/, 'phone.ring', 0, { dur: 1.2 }],
  [/уведомлени|PAYMENT RECEIVED/, 'notify', 0],
  [/отправляет — свист|жмёт «отправить»/, 'msg.send', 0],
  [/печатает (в телефон|ответ)|пальцы над экраном|тычет (пальцем )?в (экран|окно)|начинает печататься ответ/, 'typing.phone', 0, { dur: .8 }],
  [/хихикает/, 'bot.giggle', 0],
  [/подмигивает/, 'wink', 0],
  [/зал смеётся/, 'laugh.group', .1],
  [/хлопает(?! ладонью)|аплодиру/, 'applause', 0, { dur: 1.6, gain: -4 }],
  [/мониторы.{0,25}(зелён)|все мониторы/, 'screens.on', 0],
  [/мониторы.{0,30}(гаснут|краснеют)|гаснут один за другим|экран остаётся серым/, 'screens.off', 0],
  [/экран.{0,20}вспыхивает красн|загорается красн|краснеет/, 'hit.red', 0],
  [/шлёпается стопка|стопк\w* (счетов|контрактов)|на (него|кубик).{0,10}сыплются счета|сыплются/, 'stack.drop', 0],
  [/стучит по монитору|стучит пальцем по|постукивает по столу|стучит по ноутбуку|стучит костяшкой|хлопает ладонью по/, 'finger.tap', 0],
  [/щёлкает пальцами/, 'finger.snap', 0],
  [/прожектор\w* включаются/, 'flood.on', 0, { dur: 1.2 }],
  [/(стойк|ряд)\w*.{0,30}загора|загора\w*.{0,30}(стойк|ряд)|загорается (первый )?ряд|новые ряды/, 'rack.on', 0],
  [/гаснет свет|ряды пусты|офис гаснет|последняя лампа|лампа гаснет|одна лампа гаснет/, 'power.down', 0],
  [/табличк\w*.{0,30}переворачива|переворачиваются|бирка (поворачивается|переворачива)|табличк\w* «LEASED»/, 'tag.flip', 0],
  [/закладк/, 'tag.pop', 0],
  [/стикер/, 'tag.slap', 0],
  [/самолётик/, 'paper.plane', 0],
  [/корона съезжает|снимает с кубика корону/, 'paper.handle', 0, { gain: -4 }],
  [/очки съезжают|поднимает очки|поправляет очки/, 'glasses.tick', 0],
  [/стрелка.{0,20}(дрожит|встаёт)/, 'needle', 0],
  [/пружинк/, 'spring', 0],
  [/счётчик.{0,25}(крутится|быстрее)/, 'meter.spin', 0, { dur: 1.4 }],
  [/счётчик.{0,25}(дощёлкивает|щёлкает)|щёлкает счётчик|табло перещёлкиваются|цифры.{0,15}перещёлки/, 'flip.board', 0, { dur: .7 }],
  [/лента прыгает|тикер.{0,15}(прыгает|сползает)|цифра прыгает|прыжок|цифра на (ТВ|экране).{0,20}прыгает/, 'ticker.jump', 0],
  [/ворота.{0,20}приоткрываются/, 'gate.open', 0],
  [/курсор нажимает|жмёт «|палец жмёт/, 'ui.click', 0],
  [/колесо (загрузки|всё крутится)|крутится колесо/, 'spinner', 0, { dur: 1.0 }],
  [/музыка ожидания/, 'hold.music', 0, { dur: 1.3 }],
  [/снимает гарнитуру/, 'headphone', 0],
  [/кубик.{0,30}(подрастает|сжимается|запрыгивает)|запрыгивает/, 'ui.pop', 0],
  [/кубик.{0,25}вздыхает/, 'bot.sigh', 0],
  [/сердечк/, 'ui.pop', 0],
  [/значок редактора|окно чата|пузырь чата|всплывает плашка/, 'ui.pop', 0],
  [/льётся код/, 'keyboard', 0, { dur: 1.0 }],
  [/трещина/, 'crack', 0],
  [/табличк\w*.{0,30}пада\w* в (картонную )?(коробку|корзину)/, 'box.set', 0, { gain: -2 }],
  [/иск соскальзывает|соскальзывает/, 'paper.slide', 0, { dur: .5 }],
  [/листки календаря облетают|листок.{0,20}отрывается|листок календаря/, 'page.turn', 0],
  [/выпадает (один )?листок|переворачивается: «INVOICE|лист сползает|лист ползёт|лист падает в лоток/, 'paper.handle', 0],
  [/башня.{0,20}рассыпается/, 'crumble', 0],
  [/галочки/, 'ticks.marks', 0, { dur: .5 }],
  [/рисует.{0,15}(ноль|стрелку)|обводит его|маркер рисует/, 'marker.write', 0, { dur: .55 }],
  [/доска сама стирается|стирается/, 'eraser', 0, { dur: .8 }],
  [/разворачивается гигантский чек|гигантский чек/, 'scroll.unroll', 0, { gain: -2 }],
  [/нули.{0,25}падают/, 'zeros.drop', 0],
  [/под дверь подсовывают|конверт/, 'paper.slide', 0, { dur: .5 }],
  [/трясёт чековой книжкой|листает папку|поднимает папку|прижимает папку|раскладывает договор|переворачивает пустую коробку|кладёт толстый иск|передаёт иск/, 'paper.handle', 0],
  [/пакует коробку|с коробк|коробку поудобнее/, 'box.lid', 0, { dur: .5, gain: -4 }],
  [/ставит ящик на пол/, 'crate.set', .05],
  [/кладёт телефон|роняет планшет/, 'box.set', 0, { gain: -4 }],
  [/открывает телефон|берёт телефон|прячет телефон/, 'cloth.rustle', 0, { gain: -4 }],
  [/поднимает бокал/, 'glass.lift', 0],
  [new RegExp(B + '(разводит руками|вскидывает руки|пожимает плеч|машет рукой|поднимает палец|поворачивается|оборачивается|отворачивается|встаёт|поднимается с места|тянет руку|прячет бейдж|снимает бейдж|протискивается)'), 'cloth.rustle', 0, { gain: -6 }],
  [new RegExp(B + '(кивает|качает головой|щурится|хмурится|моргает|ухмыля|улыбается)'), 'cloth.rustle', 0, { gain: -10, not: /разводит/ }],
  [/входит в кадр|идёт вдоль|идёт к|идёт по проходу|выходит из|уходит с|уходит$|и уходит|к выходу|выбегает/, 'steps', 0, { dur: 1.0, gain: -6 }],
  [/лупа|лупу/, 'glass.lift', 0, { gain: -4 }],
  [/светит фонар|фонарём/, 'switch.click', 0],
  [/микрофон/, 'cloth.rustle', 0, { gain: -6 }],
  [/ноутбук.{0,15}раскрывается|раскрывается ноутбук|поворачивает ноутбук/, 'laptop.open', 0],
  [/шар\w*.{0,20}прыгает|прыгает маленький|чаша обрушивается|весы качаются/, 'scale.drop', 0],
  [/огоньк|гудит|гул/, 'rack.hum', 0, { dur: 1.2, gain: -6 }],
  [/тень.{0,30}(проступает|ложится|поворачивается|проходит)|проступает тень|длинная тень/, 'shadow.swell', 0],
  [/(лампа|свет)\w* (качается|мигает)/, 'lamp.flicker', .1],
  [/блик/, 'glint', 0],
  [/на ТВ|экране ТВ|телевизор/, 'tv.blip', 0, { gain: -4 }],
  // --- общий словарь L001 ---
  [/снимк\w* пада|фото\w* пада|кладёт снимок|снимок ложится/, 'photo.drop', .12],
  [/звонит|звонок телефона|телефон звонит/, 'phone.ring', 0, { dur: 1.6 }],
  [/(снимает|кладёт|бросает|берёт) трубку/, 'phone.pickup', 0],
  [/папк\w*.{0,25}захлоп|захлопыва\w* папк/, 'folder.close', 0],
  [/двер\w*.{0,25}(хлоп|захлоп)|(хлоп|захлоп)\w*.{0,15}двер|дверь закрывается/, 'door.slam', 0],
  [/стук в дверь|стучит в дверь|стучат в дверь/, 'knock', 0],
  [/(палец|пальцем|костяшк).{0,15}стучит|стучит (пальцем|по)|тук-тук/, 'box.tap', 0],
  [/бокал|дзынь|чокаю/, 'glass.clink', 0, { not: /поднимает бокал/ }],
  [/(ставят|ставит|выносят|грузят|опускают|ставит на пол).{0,25}(ящик|коробк)|(ящик|коробк)\w*.{0,15}(ставят|падает|ложится)|стопк\w* короб|встают ещё трое с коробками/, 'box.set', .08, { not: /штамп|наклейк|ценник/ }],
  [new RegExp(B + 'ключ'), 'key.jingle', 0, { not: /блест|блик|ловит свет|сжимает|подбрасывает|падает/ }],
  [/аплодис|хлопают в ладоши/, 'applause', 0, { dur: 2.5 }],
  [/(толп|зал)\w*.{0,15}(ахает|охает|шумит)|ахает/, 'crowd.react', 0, { dur: 1.5 }],
  [/клавиат|печатает на|курсор|«SEND»|инженеры печатают|печатает$/, 'keyboard', 0, { dur: 1.0 }],
  [/касс|купюр|пачк\w* денег/, 'cash', 0],
  [/нит[ьк]\w* (натягива|тянется)|натягивает\w* нит|красн\w* нит/, 'string.pull', 0, { dur: .45 }],
  [/булавк|кнопк\w* в проб|прикалыва/, 'pin.push', 0],
  [/(лампа|свет|вывеска|табличка|экран|прожектор|телевизор|ТВ|надпись|окна)\w*.{0,25}(загора|гаснет|щёлка|включа|выключа)|(загора|гаснет|включа|выключа)\w*.{0,25}(лампа|свет|вывеска|табличка|экран|прожектор|надпись|окна)|выключател/, 'switch.click', 0],
  [/ладонь.{0,20}(ложится|хлопает|опускается на|накрывает)|закрывает ей глаза/, 'photo.pat', 0],
  [/(садится|клеит|клеится|наклеива|прилепля)\w*.{0,20}(ценник|наклейк|бирк)|(ценник|наклейк|бирк)\w*.{0,20}(садится|клеит|клеится|прилип|ложится)/, 'tag.slap', .2],
  [/страниц\w* перевора|переворачивает страниц|(срывается|отрывается|отрывной) лист|листок|листается/, 'page.turn', 0, { not: /штамп/ }],
  [/папк\w* (скользит|ложится|раскрыва)|раскрывает папк|бланк|распечат|счёт «|ложится счёт|смахивает счёт|квитанци/, 'paper.handle', 0],
  [/роняет ручку|ручка падает/, 'pen.drop', .1],
  [/наушник/, 'headphone', 0],
  [/(садится|садятся) (на|за|в кресл)|откидывается|разворачивается на стуле/, 'chair.creak', 0, { not: /стрелк/ }],
  [/рукопожат|пожимает|жмут руки/, 'cloth.rustle', 0],
  [/облачко\w* пыли|пыль (слетает|сходит)|облачком|в пыль/, 'dust.puff', 0],
  [/красн\w* крест|зачёркива|перечёрк|— крест/, 'marker.cross', 0],
  [/обвод|рисуется красн\w* круг|обводит/, 'marker.circle', 0, { dur: .7 }],
  [/подчёркива/, 'marker.line', 0, { dur: .35 }],
  [/тикер|табло\w* (щёлка|переворач|меня)|щёлкает «/, 'flip.board', 0, { dur: .6 }],
  [/смеются|хохочут|смех за столом/, 'laugh.group', 0],
  [/смеётся|хохочет|рассмеялся/, 'laugh.man', 0, { not: /не смеётся|зал смеётся/ }],
  [/щёлкает ручкой|щёлкает авторучк/, 'pen.click', 0],
  [/(вписывает|пишет|пишется|расписывается|выводит|рисует (на|маркер|ручк)|ручка вписывает|ручка ставит подпись|размашистая подпись|дописывает)/, 'marker.write', 0, { dur: .6, not: /пишмашин|маркер пишет «/ }],
  [/маркер пишет «/, 'marker.write', 0, { dur: .55 }],
  [/(печатается|впечатывается|набивается|печатает «|печатаются буквы|на крышке печатается)/, 'type.run', 0, { dur: .6 }],
  [/штампует|ставит штамп|штамп [A-Z]/, 'stamp', .1],
  [/принтер|выходит из печати|лента бумаги|вытягивается в длинную ленту/, 'printer', 0, { dur: 1.4 }],
  [/(погрузчик|тележк)\w*.{0,20}(везёт|тормозит|ввозит)|ввозит/, 'cart.roll', 0, { dur: 1.0 }],
];

// \w в JS — только латиница: «табличк\w*» не ловил «табличка» (так было и в L001). Расширяем \w на кириллицу.
for (const r of FOLEY) r[0] = new RegExp(r[0].source.replace(/\\w/g, '[\\wа-яёА-ЯЁ]'), r[0].flags);

// ---------- подложка (амбиенс) по месту действия ----------
export function bedOf(s) {
  const f = s.framing, L0 = s.loc;
  const ov = BED_OVERRIDE.find(([m]) => m(s)); if (ov) return ov[1];
  if (L0 === 'T-title') return '_title';
  if (L0.startsWith('T-')) return '_prev';
  // L005: места по плейтам (film/staging, direction.md «Локации»)
  const M = { 'L01-texas30': 'texas', 'L02-joiner-shack': 'shack', 'L03-hl-office': 'oval', 'L04-libya61': 'desert', 'L05-living71': 'living71',
    'L06-hunt-office': 'boardroom', 'L07-vault': 'vault', 'L08-airfield': 'airfield', 'L09-hotel79': 'boardroom', 'L10-mexico': 'boardroom',
    'L11-town80': 'street80', 'L12-smelter': 'smelter', 'L13-film-factory': 'fab', 'L14-moneyman': 'office', 'L15-comex-floor': 'exchange',
    'L16-comex-board': 'boardroom', 'L17-ring': 'gym', 'L18-bache': 'newsroom', 'L19-tiffany': 'street80', 'L20-boca': 'diner',
    'L21-congress80': 'press', 'L22-court88': 'court', 'L23-auction': 'lecture', '3D-spoon': 'studio', '3D-derricks': 'texas' };
  return M[L0] || 'room';
}
const isPlace = loc => !/^T-/.test(loc);

// ---------- генерация ----------
const UNMATCHED = [];
const cues = [], beds = [], marks = [], manualHits = [], extraHits = new Set(), dropped = [];
const shots = timing.shots;
let prevBed = 'room';
// vt — кадр события на картинке (по нему сверка), t — точка звука; они расходятся там, где звук намеренно сдвинут (пик свиста после склейки)
const add = (s, o) => cues.push({ shot: s.n, ch: s.ch, loc: s.loc, gain: 0, pan: 0, align: 'onset', ...o, t: +o.t.toFixed(4), vt: +(o.vt ?? o.t).toFixed(4) });
const sample = (fn, d, s, step = 1 / FPS) => { const out = []; for (let t = 0; t <= d + 1e-6; t += step) { try { out.push([t, fn(d, s, t)]); } catch { out.push([t, null]); } } return out; };

shots.forEach((s, i) => {
  const T = s.start, d = s.dur, kind = camKind(s), pv = shots[i - 1], tr = TRANS[s.n];
  const mm_ = MANUAL.filter(x => x.m(s));
  if (mm_.length > 1) console.warn(`план ${s.n}: ${mm_.length} ручных постановок совпало — беру первую`);
  const man = mm_.length ? mm_[0].f(s, { T, d, wordAt, lineSpan, W: (re, fb) => { const a = wordAtX(re, s.start, s.end); return a == null ? fb : a - s.start; }, EV: (p, fb) => evT(s, p, fb), STEPS: stepTimes, ACT: ACT[s.n] || [] }) : null;
  if (man) manualHits.push(s.n);
  const drop = new Set(man?.replace || []);

  // подложка: места — своя; шаблоны — подложка последнего места на 6 дБ тише; титр — на 10 дБ тише
  let bed = bedOf(s), bedGain = 0;
  if (bed === '_prev') { bed = prevBed; bedGain = -6; } else if (bed === '_title') { bed = prevBed; bedGain = -10; } else prevBed = bed;
  beds.push({ shot: s.n, ch: s.ch, start: T, end: s.end, bed, gain: bedGain, loc: s.loc });

  // 1) склейка / переход в начале плана
  if (pv && !drop.has('cut')) {
    const what = `склейка #${pv.n}→#${s.n}`, isTitle = /название ролика/.test(s.framing);
    if (tr === 'zoom') { add(s, { t: T, snd: 'whoosh.zoomin', align: 'end', kind: 'transition', what: `${what}: наезд-удар`, vis: 'cut' });
      add(s, { t: T, snd: 'hit.punch', kind: 'transition', what: `${what}: удар на склейке`, vis: 'cut' }); }
    else if (tr === 'white') { add(s, { t: T, snd: isTitle ? 'riser.title' : 'riser.white', align: 'end', kind: 'transition', what: `${what}: засвет в белое`, vis: 'flash' });
      if (!isTitle) add(s, { t: T, snd: 'hit.bloom', kind: 'transition', what: `${what}: выход из белого`, vis: 'flash' }); }
    else if (tr === 'flash') add(s, { t: T, snd: 'flash.pop', kind: 'transition', what: `${what}: вспышка`, vis: 'flash' });
    else if (tr === 'whip') add(s, { t: T + .1, vt: T, snd: 'whoosh.whip', align: 'apex', sweep: [.5, -.5], kind: 'transition', what: `${what}: вип-переход`, vis: 'motion' });
    else if (s.loc === 'T-title') { /* титр — свой звук ниже */ }
    else if (s.loc === 'T-card') add(s, { t: T, snd: 'hit.card', kind: 'transition', what: `${what}: чёрная карточка`, vis: 'cut' });
    else if (/^T-/.test(s.loc) && !/^T-/.test(pv.loc)) add(s, { t: T, snd: 'hit.soft', kind: 'transition', what: `${what}: в шаблон ${s.loc}`, vis: 'cut' });
    else if (s.loc.startsWith('3D-') && !pv.loc.startsWith('3D-')) add(s, { t: T + 1 / FPS, vt: T, snd: 'whoosh.air', align: 'apex', kind: 'transition', what: `${what}: в 3D`, vis: 'cut' });
    else if (isPlace(s.loc) && isPlace(pv.loc) && bedOf(s) !== bedOf(pv)) add(s, { t: T + 1 / FPS, vt: T, snd: 'whoosh.cut', align: 'apex', kind: 'transition', what: `${what}: смена места`, vis: 'cut' });
    else if (isPlace(s.loc) && /^T-/.test(pv.loc)) add(s, { t: T + 1 / FPS, vt: T, snd: 'whoosh.cut', gain: -3, align: 'apex', kind: 'transition', what: `${what}: из вставки обратно в сцену`, vis: 'cut' });
    else if (CUT_ALL) add(s, { t: T + 1 / FPS, vt: T, snd: 'whoosh.cut', gain: -8, align: 'apex', kind: 'transition', what: `${what}: склейка внутри сцены`, vis: 'cut' });
  }

  // 2) камера: рывок, второй рывок, удары по словам, вип-пан, проезд
  const snapT = s.snap != null && kind !== 'static' && !/^T-(card|title)$/.test(s.loc) ? s.snap : null;
  const softCam = /^T-(map|board|doc|xpost|number)$/.test(s.loc);
  if (snapT != null && !drop.has('snap')) add(s, { t: T + snapT, snd: softCam ? 'snap.soft' : 'snap', align: 'apex', kind: 'camera', what: `рывок на «${s.snapWord}»`, vis: 'motion' });
  if (s.snaps && !drop.has('snap')) for (const p of s.snaps) add(s, { t: T + p.t, snd: 'snap.soft', gain: -1, align: 'apex', kind: 'camera', what: `второй рывок на «${p.w}»`, vis: 'motion' });
  if (s.beats && !drop.has('beats')) for (const b of s.beats) add(s, { t: T + b.t + 4 / FPS, snd: 'beat', gain: (s.ch === 1 || s.ch === 8) ? 0 : -3, kind: 'camera', what: `удар камеры на «${b.w}»`, vis: 'motion' });
  if (s.whip && !drop.has('whip')) add(s, { t: T + s.whip.t - .1 + WHIP_DUR / 2, snd: 'whoosh.whip', align: 'apex', sweep: [.5, -.5], kind: 'camera', what: `вип-пан ${s.whip.from} → ${s.whip.to}`, vis: 'motion' });
  if (kind === 'pan' && !drop.has('pan') && (s.loc.startsWith('3D-') || /проезд|пролёт|подъём|отъезд/.test(s.camera))) add(s, { t: T + .1, snd: 'air.move', align: 'span', dur: Math.max(.8, Math.min(d, (snapT ?? d)) * .9 - .1), gain: -3, kind: 'camera', what: `движение камеры: ${s.camera}`, vis: 'formula' });

  // 3) события «на слово» и в слотах: вещи-подписи (штамп / маркер / бирка) + фоли по словам + толчок камеры
  const ev = evList(s), ct = confText(s), skipRe = SKIP_PROPS[s.n];
  for (const e of ev) {
    const props = e.quotes.slice(0, 2).filter(q => q !== YEAR[s.n] && !(LOWER[s.n] || []).some(([nm]) => q.toUpperCase().startsWith(nm.toUpperCase())) && (e.kind === 'stamp' || !inConf(ct, q)));   // SKIP_PROPS — только «ядро не рисует»; звук вещи остаётся
    if (!drop.has('props')) props.forEach((q, k) => {
      const t0 = T + e.t + (k && props.length > 1 ? .45 : 0);
      if (e.first && e.kind !== 'stamp') return;   // надпись с первого кадра — уже на месте, без звука появления
      if (e.kind === 'stamp') add(s, { t: t0 + .1, vt: t0, snd: 'stamp', kind: 'event', what: `штамп «${q}»`, vis: 'appear' });
      else if (e.kind === 'chalk') add(s, { t: t0, snd: /печата/.test(e.raw) ? 'type.run' : 'marker.write', align: 'span', dur: .5, kind: 'event', what: `пишется «${q}»`, vis: 'appear' });
      else add(s, { t: t0, snd: 'tag.pop', kind: 'event', what: `бирка/плашка «${q}»${skipRe && skipRe.test(q) ? ' (рисует постановка)' : ''}`, vis: 'appear' });
    });
    let hit = 0;   // до двух разных фоли на часть события; бирки/таблички не дублируют вещь-подпись
    const used = new Set();
    if (!drop.has('foley')) for (const [re, snd, off, o = {}] of FOLEY) if (re.test(e.raw) && !(o.not && o.not.test(e.raw)) && hit < 2 && !used.has(snd) && !(props.length && /^(tag|paper\.place|flip|stamp)/.test(snd))) {
      if (e.first && /^(steps|cloth|switch|rack|power|screens)/.test(snd)) continue;
      if (/^T-/.test(s.loc) && /^(steps|cloth|chair)/.test(snd)) continue;   // на шаблонах людей нет — жесты не звучат
      add(s, { t: T + e.t + off + hit * .05, snd, align: o.dur ? 'span' : 'onset', dur: o.dur, gain: o.gain || 0, kind: 'foley', what: e.x.slice(0, 80), vis: e.timed ? 'formula' : 'slot', approx: !e.timed });
      used.add(snd); hit++;
    }
    if (!hit && !props.length) UNMATCHED.push(`#${s.n} ${s.loc} | ${e.raw}`);
    const afterSnap = snapT != null && e.t - snapT > -.1 && e.t - snapT < .5;   // толчок сразу после рывка — часть рывка
    if (!hit && !props.length && !/^T-/.test(s.loc) && !drop.has('shake') && !afterSnap && !e.first) add(s, { t: T + e.t, snd: 'hit.event', gain: -4, kind: 'event', what: `толчок камеры: ${e.x.slice(0, 60)}`, vis: 'motion' });
  }

  // 4) вспышки фотографов (как в core: по словам события); постановка может выключить (FLASH = false) — тогда звук ставит cues_manual
  const fl = /вспышк|затвор|flash|фотограф|селфи/i.test(s.event + s.framing) && !/фоторамк|без вспыш/.test(s.event);
  if (fl && FLASH[s.n] !== false && !drop.has('flash')) {
    const tf = T + (s.snap ?? d * .45);
    add(s, { t: tf, snd: 'shutter', kind: 'event', what: 'щелчок затвора', vis: 'flash' });
    add(s, { t: tf, snd: 'flash.pop', gain: -6, kind: 'event', what: 'вспышка', vis: 'flash' }); }

  // 5) шаблоны L002 (conf.js: функции (d, s, t))
  if (s.loc === 'T-card' && !drop.has('card')) {
    // L003: финальная формула core.js (T-card, HK.final): печать с 0.1 с, текст целиком к dB
    const m = s.event.match(/«([^»]+)»/), q = m ? m[1] : s.spoken, len = q.length, dB = Math.min(Math.max(.5, len / 28), Math.max(d * .3, Math.min(d * .6, d - 1.3))), cps = Math.max(15, len / Math.max(.3, dB - .1));
    const tw = len / cps, last = (q.match(/([A-Za-z']+)[^A-Za-z']*$/) || [])[1];
    add(s, { t: T + .1, snd: 'marker.write', align: 'span', dur: Math.min(tw, d - .4), kind: 'template', what: `карточка пишется маркером: «${q.slice(0, 50)}»`, vis: 'formula' });
    if (last && .1 + tw + .25 < d - .2) add(s, { t: T + .1 + tw + .25, snd: 'marker.line', align: 'span', dur: .35, kind: 'template', what: `подчёркивание «${last}»`, vis: 'formula' });
    const rw = s.event.match(/на «([^»]+)» слово краснеет/); if (rw) add(s, { t: T + partTime(s, 'краснеет', d * .6), snd: 'hit.red', gain: -3, kind: 'template', what: `слово «${rw[1]}» краснеет`, vis: 'formula' });
    if (/ — [A-Z]/.test(q) || /»\s*—\s*[A-Z]/.test(s.event)) add(s, { t: T + d * .45, snd: 'type.run', align: 'span', dur: .35, gain: -6, kind: 'template', what: 'подпись автора цитаты', vis: 'formula' });
  }
  if (s.loc === 'T-title') {
    if (/название ролика/.test(s.framing)) {
      add(s, { t: T + .03, snd: 'sting.title', kind: 'title', what: 'название ролика встаёт', vis: 'appear' });
      add(s, { t: T + d * .55, snd: 'shimmer.sweep', align: 'span', dur: Math.min(.9, d * .4), gain: -6, kind: 'title', what: 'блик по названию', vis: 'formula' });
      marks.push({ t: T + .03, kind: 'video_title' });
    } else {
      const label = `CHAPTER ${s.ch}`;
      add(s, { t: T, snd: 'sting.chapter', kind: 'title', what: `титр главы ${s.ch}: «${s.chTitle}»`, vis: 'cut' });
      add(s, { t: T + .03, snd: 'type.run', align: 'span', n: label.replace(/ /g, '').length, dur: label.length / 26, gain: -3, kind: 'title', what: `пишмашинка «${label}»`, vis: 'formula' });
      add(s, { t: T + d * .55, snd: 'shimmer.sweep', align: 'span', dur: Math.min(.9, d * .4), gain: -4, kind: 'title', what: 'блик лампы по названию', vis: 'formula' });
      marks.push({ t: T, kind: 'chapter', ch: s.ch, title: s.chTitle });
    }
  }
  const cf = CONF[s.loc]?.[s.n];
  if (s.loc === 'T-doc' && cf && !drop.has('doc')) {
    const o = cf(d, s, 0), slideIn = o.slideIn ?? .7;
    add(s, slideIn > .05 ? { t: T, snd: 'paper.slide', align: 'span', dur: slideIn, kind: 'template', what: 'документ въезжает на стол', vis: 'motion' } : { t: T + .02, snd: 'paper.place', gain: -6, kind: 'template', what: 'документ на столе', vis: 'cut' });
    if (o.stamp) add(s, { t: T + (o.stampAt ?? 1.0), vt: T + (o.stampAt ?? 1.0), snd: 'stamp', kind: 'template', what: `штамп документа «${o.stamp}»`, vis: 'appear' });
    (o.highlight || []).forEach((li, k) => { const t0 = (o.hlAt ?? 1.45) + k * (o.hlStep ?? .42); if (t0 < d - .15) add(s, { t: T + t0, snd: 'marker.hl', align: 'span', dur: .38, gain: -2, kind: 'template', what: `маркер по строке ${li + 1}`, vis: 'formula' }); });
    (o.strike || []).forEach(x => x.at != null && x.at < d - .1 && add(s, { t: T + x.at, snd: 'marker.cross', align: 'span', dur: .35, kind: 'template', what: `строка ${x.i + 1} вычёркивается`, vis: 'formula' }));   // L003 FIX_1 #54
    let prev = null;   // что меняется во времени: подпись, заголовок, новые строки
    for (const [t, x] of sample(cf, d, s)) { if (!x) continue; const now = { sign: x.sign || '', title: x.title || '', lines: (x.lines || []).join('|') };
      if (prev && t > .05) {
        if (now.sign !== prev.sign && now.sign) add(s, { t: T + t, snd: 'marker.write', align: 'span', dur: .6, kind: 'template', what: `подпись «${now.sign}»`, vis: 'formula' });
        if (now.title !== prev.title) add(s, { t: T + t, snd: 'page.turn', kind: 'template', what: `лист перелистывается: «${now.title}»`, vis: 'formula' });
        else if (now.lines !== prev.lines) add(s, { t: T + t, snd: 'type.run', align: 'span', dur: .45, gain: -3, kind: 'template', what: 'строка печатается', vis: 'formula' });
      } prev = now; }
  }
  if (s.loc === 'T-map' && cf) {
    const o = cf(d, s, 0);
    (o.pins || []).forEach(p => add(s, { t: T + Math.max(.02, p.t0 ?? 0), snd: 'pin.pop', kind: 'template', what: `булавка «${p.label}»`, vis: 'appear' }));
    const rs = o.routes || []; if (rs.length) { const a = Math.min(...rs.map(r => r.t0)), b = Math.max(...rs.map(r => r.t1));
      add(s, { t: T + a, snd: 'map.route', align: 'span', dur: Math.max(.3, b - a), gain: -2, kind: 'template', what: rs.length > 1 ? `${rs.length} маршрутов к точке` : 'маршрут рисуется', vis: 'formula' });
      rs.filter(r => r.stop != null && r.stop < 1).forEach(r => add(s, { t: T + r.t1, snd: 'hit.x', kind: 'template', what: 'маршрут обрывается', vis: 'appear' })); }
  }
  if (s.loc === 'T-board' && cf) {
    let prev = null;
    for (const [t, x] of sample(cf, d, s)) { if (!x) continue; const ids = new Set((x.items || []).map(it => it.id + ':' + (it.title || '')));
      if (prev) for (const id of ids) if (!prev.has(id) && !prev.has(id.split(':')[0] + ':')) add(s, { t: T + t, snd: 'pin.push', kind: 'template', what: `на доску прикалывается «${id.split(':').slice(1).join(':') || 'фото'}»`, vis: 'appear' });
      prev = ids; }
    const o = cf(d, s, d);
    (o.strings || []).forEach(r => r.t0 != null && r.t0 < d - .1 && add(s, { t: T + Math.max(0, r.t0), snd: 'string.pull', align: 'span', dur: Math.max(.25, (r.t1 ?? r.t0 + .5) - r.t0), gain: -3, kind: 'template', what: 'нитка натягивается', vis: 'formula' }));
    if (o.circle && o.circle.t0 < d - .1) add(s, { t: T + o.circle.t0, snd: 'marker.circle', align: 'span', dur: o.circle.dur || .7, kind: 'template', what: 'маркер обводит', vis: 'formula' });
  }
  if (s.loc === 'T-number' && cf) {
    const c = cf(d, s, 0);
    const stages = c.custom ? [] : c.stages ? c.stages : [c];
    // время счёта — как в финальном режиме animatic/core.js (numOpts HK.final + stagesFinal): счёт с первого кадра (.03) до land;
    // следующая стадия — с land предыдущей + .25 (не позже land − .3). Раньше здесь была формула аниматика (за 1.1 с до land) —
    // в фильме цифры бежали молча до 2 с (vis_audit #93 #173 #225).
    let prevLand = null;
    for (const o of stages) {
      const land = Math.max(.1, Math.min(d - .1, o.land ?? d * .5)), cdOld = o.from != null ? Math.min(1.1, Math.max(.3, land - .1)) : .12;
      let at = o.from != null ? .03 : Math.max(0, land - cdOld);
      if (prevLand != null && o.from != null) at = Math.min(land - .3, prevLand + .25);
      prevLand = land;
      const counting = o.from != null && /\d/.test(o.from) && /\d/.test(o.to || '') && o.from !== o.to;
      if (counting) add(s, { t: T + at, snd: 'ticker.run', align: 'span', dur: land - at, kind: 'template', what: `счётчик ${o.from} → ${o.to}`, vis: 'formula' });
      else add(s, { t: T + at, snd: 'type.run', align: 'span', dur: Math.max(.1, land - at), gain: -4, kind: 'template', what: `«${o.to}» впечатывается`, vis: 'formula' });
      add(s, { t: T + land, snd: 'hit.number', kind: 'template', what: `цифра встала: ${o.to}`, vis: 'appear' });
    }
    if (c.custom === 'bill') add(s, { t: T + c.land, snd: 'scroll.unroll', kind: 'template', what: 'счёт вытягивается в ленту', vis: 'motion' });
    if (c.custom === 'meter') { add(s, { t: T, snd: 'meter.spin', align: 'span', dur: d, gain: -2, kind: 'template', what: 'счётчик крутится всё быстрее', vis: 'formula' });
      add(s, { t: T + c.land, snd: 'spring', kind: 'template', what: 'из счётчика вылетает пружинка', vis: 'motion' }); }
    if (c.sub) add(s, { t: T + Math.min(d - .3, (c.stages ? c.stages[0].land : c.land ?? d * .5) + .25), snd: 'type.run', align: 'span', dur: .4, gain: -8, kind: 'template', what: `подпись «${c.sub}»`, vis: 'formula' });
  }
  if (s.loc === 'T-xpost' && cf) {
    const o = cf(d, s, 0), at = o.at ?? .15, text = o.text || '', cps = o.cps ?? 30;
    const cpsE = o.doneBy != null ? Math.max(cps, text.length / Math.max(.05, o.doneBy - at)) : cps, te = at + text.length / cpsE;
    if (at > -1 && at < d - .2) add(s, { t: T + Math.max(0, at), snd: 'typing.post', align: 'span', dur: Math.max(.2, Math.min(d - .1, te) - Math.max(0, at)), kind: 'template', what: 'пост печатается сам', vis: 'formula' });
    (o.marks || []).forEach(mk => mk.at < d - .1 && add(s, { t: T + mk.at, snd: mk.kind === 'red' ? 'hit.red' : 'marker.hl', align: mk.kind === 'red' ? 'onset' : 'span', dur: mk.kind === 'red' ? undefined : .45, kind: 'template', what: mk.kind === 'red' ? `строка загорается красным: «${mk.str.slice(0, 40)}»` : `подсветка «${mk.str.slice(0, 40)}»`, vis: 'formula' }));
  }
  if (s.loc === 'T-phone' && cf) {
    const o = cf(d, s, 0), A = (x, snd, what, extra = {}) => x != null && x.at != null && x.at > -1 && x.at < d - .1 && add(s, { t: T + Math.max(.02, x.at), snd, kind: 'template', what, vis: 'appear', ...extra });
    A(o.insert, 'ui.pop', `в ленту запрыгивает «${o.insert?.label}»`); A(o.banner, 'notify', `плашка «${o.banner?.text}»`);
    (o.bubbles || []).forEach(b => A(b, 'ui.pop', `пузырь чата «${b.text}»`));
    A(o.button, 'ui.click', `палец жмёт «${o.button?.label}»`);
    if (o.spinner && o.spinner.at < d - .2) add(s, { t: T + Math.max(0, o.spinner.at), snd: 'spinner', align: 'span', dur: d - Math.max(0, o.spinner.at) - .05, gain: -4, kind: 'template', what: 'крутится колесо загрузки', vis: 'formula' });
    if (o.stamp) A(o.stamp, 'stamp', `штамп «${o.stamp.text}»`);
    if (o.bar) A(o.bar, 'ui.slide', 'полоса лимита укорачивается');
  }
  if (s.loc === 'T-scale' && cf) { const o = cf(d, s, 0); if (o.right?.at != null) { add(s, { t: T + o.right.at, snd: 'scale.drop', kind: 'template', what: `на чашу падает «${o.right.label}»`, vis: 'appear' });
    add(s, { t: T + o.right.at + .15, snd: 'scale.creak', gain: -4, kind: 'template', what: 'весы качаются', vis: 'formula' }); } }
  if (s.loc === 'T-chart' && cf) { const o = cf(d, s, 0);   // L003 (финал): ряд участков seq.seg / столбики bars; флажки tags/pin — на своём слове
    if (o.seq) { o.seq.seg.forEach(([a, b], k) => { if (b - a > .08 && a < d - .1) add(s, { t: T + a, snd: 'map.route', align: 'span', dur: Math.max(.25, Math.min(b, d - .05) - a), gain: k ? -2 : -5, kind: 'template', what: `линия графика: участок ${k + 1}`, vis: 'formula' }); });
      const last = o.seq.seg[o.seq.seg.length - 1]; if (last && last[0] < d - .2) add(s, { t: T + last[0], snd: 'hit.number', gain: -3, kind: 'template', what: 'линия ломается на ударном слове', vis: 'motion' }); }
    else if (o.bars) { const it = o.bars.items.find(x => x.at != null); if (it) { add(s, { t: T + Math.max(0, it.at - .35), snd: 'ui.slide', gain: -3, kind: 'template', what: 'столбик растёт', vis: 'formula' }); add(s, { t: T + it.at, snd: 'hit.number', gain: -2, kind: 'template', what: 'столбик встал', vis: 'appear' }); } }
    else if (o.at != null) { add(s, { t: T + .05, snd: 'map.route', align: 'span', dur: Math.max(.3, o.at - .05), gain: -4, kind: 'template', what: 'линия графика ползёт', vis: 'formula' }); add(s, { t: T + o.at, snd: 'hit.number', gain: -2, kind: 'template', what: 'линия на ударном слове', vis: 'appear' }); }
    for (const g of [...(o.tags || []), ...(o.pin ? [o.pin] : []), ...(o.flag ? [o.flag] : []), ...(o.bars?.tag ? [o.bars.tag] : [])]) if (g && g.at != null && g.at < d - .1) add(s, { t: T + Math.max(.02, g.at), snd: 'tag.pop', gain: -3, kind: 'template', what: `флажок «${g.text}» на графике`, vis: 'appear' }); }
  if (s.loc === 'T-wheel' && cf) { const o = cf(d, s, 0), A = (x, snd, what, extra = {}) => x != null && x < d - .1 && x < 90 && add(s, { t: T + Math.max(.02, x), snd, kind: 'template', what, vis: 'appear', ...extra });   // L003: шаблон колеса (conf.js WHEELS)
    if (/вместо башни/.test(s.event)) A(evT(s, 0, s.snap ?? d * .4), 'metal.clunk', 'вместо башни встаёт колесо «JENSEN»');
    A(o.lit, 'switch.click', 'по ободу загораются фигурки'); if (o.lit != null && o.lit < 90) A(o.lit + .05, 'ticker.run', 'счётчик фигурок «60»', { align: 'span', dur: .5, gain: -6 });
    A(o.flash, 'chip.glow', 'спицы вспыхивают к центру'); A(o.hands, 'cloth.rustle', 'с обода поднимаются руки', { gain: -2 });
    (o.signs || []).forEach((g, k) => A(g.at, g.text === 'NO' ? 'tag.slap' : 'tag.pop', `по спице вылетает табличка «${g.text}»`, { gain: g.text === 'NO' ? 0 : -2 - k }));
    A(o.spin, 'wood.knock', 'колесо проворачивается'); if (o.spin != null) A(o.spin, 'whoosh.small', 'спицы проносятся', { align: 'apex', gain: -4 });
    if (o.roll != null) { A(o.roll, 'cart.roll', 'колесо срывается и катится', { align: 'span', dur: Math.max(.3, d - o.roll - .05) }); A(o.roll + .08, 'spark', 'из-под обода искры', { gain: -4 }); }
    A(o.threads, 'string.pull', 'к центру тянутся нити', { align: 'span', dur: .5 }); if (o.boxes != null) A(o.boxes, 'cart.roll', 'по нитям к центру едут ящики', { align: 'span', dur: Math.max(.3, Math.min(1.2, d - o.boxes - .05)), gain: -5 });
    A(o.banks, 'coins.pour', 'на спицах повисают копилки «401(k)»', { gain: -6 }); }
  if (s.loc === 'T-arch' && cf) { const o = cf(d, s, 0);   // L003: арка (conf.js ARCHES)
    if (o.key != null && o.key < d - .1) add(s, { t: T + o.key, snd: 'chip.glow', kind: 'template', what: 'в замковом камне загорается фигурка «JENSEN»', vis: 'appear' });
    if (o.shake != null && o.shake < d - .1) { add(s, { t: T + o.shake, snd: 'crack', kind: 'template', what: 'арка вздрагивает', vis: 'motion' }); add(s, { t: T + o.shake + .1, snd: 'sand.pour', align: 'span', dur: Math.min(1, d - o.shake - .15), gain: -6, kind: 'template', what: 'сыплется пыль', vis: 'formula' }); } }
  if (s.loc === 'T-year' && cf) { const o = cf(d, s, 0);
    (o.tearAt || []).forEach(t0 => add(s, { t: T + t0, snd: 'page.tear', kind: 'template', what: 'листок календаря отрывается', vis: 'motion' }));
    if (o.dropAt != null) add(s, { t: T + o.dropAt, snd: 'paper.place', kind: 'template', what: `листок «${o.pages?.[0]}» падает`, vis: 'appear' }); }
  if (s.loc === 'T-split' && cf) { const o = cf(d, s, d);
    o.panes.forEach((p, k) => p.lit != null && add(s, { t: T + p.lit, snd: 'switch.click', kind: 'template', what: `окно ${k + 1} загорается`, vis: 'appear' }));
    let prev = null; for (const [t, x] of sample(cf, d, s)) { if (!x) continue; const now = JSON.stringify(x.panes.map(p => p.text || ''));   // только надписи на листах (подписи героев — заглушки аниматика)
      if (prev != null && now !== prev && t > .05) add(s, { t: T + t, snd: 'page.turn', gain: -4, kind: 'template', what: 'в окне сплита меняется надпись', vis: 'formula' }); prev = now; } }
  // подписи: имя (нижняя треть) и место/дата (пишмашинка в углу) — на слове своей части события
  if (LOWER[s.n]) LOWER[s.n].forEach(([nm, role, at]) => { const a0 = at == null ? partTime(s, nm.toUpperCase(), d * .2) : at * d; add(s, { t: T + a0, snd: 'ui.slide', gain: -3, kind: 'caption', what: `подпись «${nm}${role ? ' — ' + role : ''}»`, vis: 'appear' }); });
  if (YEAR[s.n] && !drop.has('year')) { const a0 = partTime(s, YEAR[s.n], 0); add(s, { t: T + a0 + .02, snd: 'type.run', align: 'span', n: Math.min(14, YEAR[s.n].replace(/ /g, '').length), dur: .35, gain: -2, kind: 'caption', what: `подпись «${YEAR[s.n]}» печатается`, vis: 'formula' }); }

  // 6) ручная постановка (герои пилота): звуки по формулам film/shots/chNN.js
  if (man) for (const c of man.cues) add(s, { kind: 'foley', vis: 'formula', manual: true, ...c, t: T + c.t, vt: c.vt != null ? T + c.vt : undefined });
  // добавочный звук (cues_extra.mjs): ключ 'глава|начало текста'
  for (const [key, list] of EXTRA) { const k = key.indexOf('|'), m2 = key.slice(k + 1).match(/^(.*?)#(\d+)$/), pre = m2 && m2[1] ? m2[1] : key.slice(k + 1);
    if (+key.slice(0, k) !== s.ch || (pre === '#title' ? s.loc !== 'T-title' : !s.text.startsWith(pre))) continue;
    if (m2 && m2[1] && shots.filter(x => x.ch === s.ch && x.text.startsWith(pre)).indexOf(s) !== +m2[2] - 1) continue;   // 'глава|текст#N' — N-й план с этим текстом (как film/keys.js)
    extraHits.add(key);
    for (const c of list) { const { w, k: wk = 0, dt = 0, fb, f, p, ...o } = c; let t;
      if (w) { let a = null, from = s.start - .05; for (let j = 0; j <= wk; j++) { a = wordAt(w, from, s.end + .05); if (a == null) break; from = a + .01; }
        t = a != null ? a + dt : fb != null ? T + fb * d : null; if (a == null) console.warn(`EXTRA ${key}: слова «${w}» нет${fb != null ? ' — доля ' + fb : ' — пропущено'}`); }
      else if (p != null) t = T + evT(s, p, fb != null ? fb * d : d * .5) + dt;
      else t = T + (f != null ? f * d : (c.t ?? 0)) + (f != null ? dt : 0);
      if (t != null) add(s, { kind: 'foley', vis: 'formula', what: `доп.: ${o.snd}`, extra: true, ...o, t: Math.min(Math.max(t, T), s.end - .02) }); } }
  // drop — постановка заново поставила эти звуки по своим формулам: общие правила, шаблоны и добавки плана с этими классами убираются
  // (строка — класс звука, RegExp — по классу, 'extra' — все добавки cues_extra этого плана); ручные звуки плана остаются
  if (man?.drop?.length) { const hit = c => man.drop.some(r => r === 'extra' ? c.extra : typeof r === 'string' ? c.snd === r : r.test(c.snd));
    for (let i = cues.length - 1; i >= 0; i--) { const c = cues[i]; if (c.shot === s.n && !c.manual && hit(c)) { cues.splice(i, 1); dropped.push({ shot: s.n, snd: c.snd, t: c.t, what: c.what }); } } }
});
if (dropped.length) writeFileSync(join(HERE, 'out', 'dropped_by_manual' + (OUT_JSON === 'cues.json' ? '' : '_' + OUT_JSON.replace(/[.]json$/, '')) + '.json'), JSON.stringify(dropped, null, 1));
for (const [key] of EXTRA) if (!extraHits.has(key)) console.warn(`EXTRA: ключ «${key}» не нашёл план`);

// L004: штамп «NO, THANKS» — сквозной гэг: к удару штампа добавляется удар-«панч» (удары бьют по слову; requirement Рауана)
for (const c of [...cues]) if (c.snd === 'stamp' && /NO, THANKS/.test(c.what || '') && !cues.some(o => o.snd === 'hit.punch' && Math.abs(o.t - c.t) < .06))
  cues.push({ ...c, snd: 'hit.punch', gain: -5, align: 'onset', what: `удар-панч к штампу: ${c.what}`, kind: 'event', punch: true });
// ---------- прорежение: ближе 70 мс к более важному звуку — рывок/толчок тише; два одинаковых звука ближе 120 мс — второй выкидывается ----------
const PRIO = { title: 5, template: 4, event: 4, foley: 4, transition: 3, caption: 3, camera: 2 };
cues.sort((a, b) => a.t - b.t);
for (const c of cues) if (/^(snap|snap\.soft|beat|hit\.event|hit\.kick)$/.test(c.snd)) {
  const near = cues.find(o => o !== c && Math.abs(o.t - c.t) < .07 && (PRIO[o.kind] || 0) > (PRIO[c.kind] || 0) && !/^(snap|beat|hit\.event)/.test(o.snd));
  if (near) { c.gain = (c.gain || 0) - 6; c.ducked = near.snd; }
}
// удар камеры по слову (beat) — тихий жест; рядом (±0.3 с) уже есть звук события или рывок (±0.4 с) — удар немой (плотность ≤ 120/мин)
for (let i = cues.length - 1; i >= 0; i--) { const c = cues[i]; if (c.snd !== 'beat') continue;
  if (cues.some(o => o !== c && o.shot === c.shot && ((o.kind !== 'camera' && o.kind !== 'transition' && Math.abs(o.t - c.t) < .3) || (/^snap/.test(o.snd) && Math.abs(o.t - c.t) < .4)))) cues.splice(i, 1); }
// один и тот же звук в плане: ближе 120 мс (шаги step — 50 мс: полушаги быстрой походки идут через 0.1 с) или длинные (span) внахлёст — оставляем первый
const dedup = []; for (const c of cues) { const dup = dedup.find(o => o.snd === c.snd && o.shot === c.shot && (Math.abs(o.t - c.t) < (c.snd === 'step' ? .05 : .12) || (o.align === 'span' && c.align === 'span' && c.t < o.t + (o.dur || 0)))); if (!dup) dedup.push(c); }
cues.length = 0; cues.push(...dedup);
cues.forEach((c, i) => { c.id = `c${String(i + 1).padStart(4, '0')}`; c.frame = Math.round(c.t * FPS); });

// подложки: слить соседние планы с одной подложкой
const segs = [];
for (const b of beds) { const l = segs[segs.length - 1]; if (l && l.bed === b.bed && l.gain === b.gain && Math.abs(l.end - b.start) < 1e-3) { l.end = b.end; l.shots.push(b.shot); } else segs.push({ ...b, shots: [b.shot] }); }
const chapters = [];
for (const s of shots) { const c = chapters[s.ch] ||= { ch: s.ch, title: s.chTitle, start: s.start, end: s.end }; c.end = s.end; }

writeFileSync(join(HERE, OUT_JSON), JSON.stringify({ note: 'sound/cues.mjs — не править руками; правки — в cues_manual.mjs / cues_extra.mjs', fps: FPS, total: timing.total, chapters, marks, beds: segs, cues }, null, 1));

// ---------- CUES.md ----------
const sel = cues.filter(c => CH.includes(c.ch)), mm = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}`;
const byKind = {}; for (const c of cues) byKind[c.kind] = (byKind[c.kind] || 0) + 1;
const perCh = chapters.map(c => { const n = cues.filter(x => x.ch === c.ch).length; return `| ${c.ch} | ${c.title} | ${mm(c.start)}–${mm(c.end)} | ${n} | ${(n / ((c.end - c.start) / 60)).toFixed(1)} |`; });
const md = [
  '# L005 — монтажный лист звука (cue sheet)', '',
  'Сгенерирован `node production/L005/sound/cues.mjs` из `animatic/timing.json`, `animatic/words.json`, `animatic/conf.js`, постановки героев `cues_manual.mjs` и добавок `cues_extra.mjs`. Не править руками.', '',
  `Всего звуков: **${cues.length}**; по типам: ${Object.entries(byKind).map(([k, v]) => `${k} ${v}`).join(', ')}. Подложек (сегментов): ${segs.length}.`, '',
  '## По главам (весь лист, до фильтра плотности)', '', '| гл. | название | время | звуков | в минуту |', '|---|---|---|---|---|', ...perCh, '',
  `## Подложки, главы ${CH.join(', ')}`, '', '| планы | время | подложка | дБ |', '|---|---|---|---|',
  ...segs.filter(b => CH.includes(b.ch)).map(b => `| ${b.shots[0]}–${b.shots[b.shots.length - 1]} | ${mm(b.start)}–${mm(b.end)} | ${b.bed} | ${b.gain} |`), '',
  `## Звуки, главы ${CH.join(', ')}`, '', '| id | план | кадр | время | звук | точка | что в кадре | правило |', '|---|---|---|---|---|---|---|---|',
  ...sel.map(c => `| ${c.id} | ${c.shot} | ${c.frame} | ${mm(c.t)} | ${c.snd}${c.gain ? ` (${c.gain > 0 ? '+' : ''}${c.gain})` : ''} | ${c.align}${c.dur ? ` ${c.dur.toFixed(2)} с` : ''} | ${(c.what || '').replace(/\|/g, '/')} | ${c.kind}${c.approx ? ' ≈слот' : ''} |`),
];
writeFileSync(join(HERE, OUT_MD), md.join('\n') + '\n');
writeFileSync(join(HERE, 'out', 'unmatched_events.txt'), UNMATCHED.join(String.fromCharCode(10)) + String.fromCharCode(10));
console.log(`manual: ${manualHits.length} планов; extra: ${extraHits.size} ключей; cues: ${cues.length} (${Object.entries(byKind).map(([k, v]) => `${k} ${v}`).join(', ')}), beds: ${segs.length}; ch ${CH}: ${sel.length}`);
