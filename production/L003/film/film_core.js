// film/film_core.js — финальный рендер L003 (копия L002; герои — chars_L3.js, фото на доске — по подписи TITLE_WHO) «Стикман Нуар»: тот же монтаж, что у аниматика (animatic/core.js — тайминг, плейты,
// шаблоны, грамматика камеры, удары по словам, события, переходы), но вместо табличек-заглушек — настоящие герои (shots/chNN.js + staging/*).
// Архитектура — копия production/L001/film (README.md там и здесь). Планы без постановки рисуются как в аниматике — главы переводятся по одной.
// Параметры (--set): f0, f1 — диапазон кадров; solo=k|w — только герои на чёрном/белом (проверка непрозрачности);
//                    debug=1 — отладочная полоса аниматика; sheet=1 — подписи для листов;
//                    c3d=<папка> — 3D-планы из clips3d.js рисуются нативными кадрами <папка>/<план>/f-NNNN.png 1:1 (final.mjs),
//                    без c3d — прокси аниматика (для быстрых проверок); tl=1 — телеметрия кадра для QA (film/probe.mjs ставит сама).
// filmDef(таблицы) -> определение фильма. Точки входа: film.js (все главы), entries/<имя>/film.js (главы одного исполнителя).
// Хуки ядра в финале (ревью раунда 1): окна сплитов — настоящие герои (paneHero), фото на доске — лица героев (boardItem),
// подпись нижней трети — под своим героем (lowerAt), лампа — у постановки (LAMP), заглушки ядра — флаг в телеметрии (QA).
import { animatic, camOf, FPS, W, H, clamp } from '../animatic/core.js';

import { clips3d, frame0, frames, pad4 } from './clips3d.js';
import { byText } from './keys.js';
import { NOW } from './words.js';
import timing from '../animatic/timing.json';
import { person, grokDraw } from './chars_L2.js';
import * as L3 from './chars_L3.js';
import { portrait, V1, held, PROP } from './act.js';
import { E } from 'engine';

// окна сплитов и фото на доске: рисунки героев. Главы добавляют своих (customer, clerkFtx …) таблицей HEROES { имя: () => рисунок }
export const BASE_HEROES = { jensen: L3.jensenB, jensen93: L3.jensen93, jensen97: L3.jensen97, chris: L3.chris, curtis: L3.curtis, colette: L3.colette, aide: L3.aide, exec: L3.exec,
  engineer: L3.engineer, engineer93: L3.engineer93, boardChair: L3.boardChair, boardMember: L3.boardMember, boardMember2: L3.boardMember2, jones: L3.jones, trump: L3.trump,
  jobs85: L3.jobs85, jobs11: L3.jobs11, cook: L3.cook, cook11: L3.cook11, lisaSu: L3.lisaSu, chang: L3.chang, sega: L3.sega, viewer: L3.viewer, cfoNv: L3.cfoNv, cfoHp: L3.cfoHp,
  cfoIntel: L3.cfoIntel, intelBoard: L3.intelBoard, appleBoard: L3.appleBoard, investor: L3.investor, kimberly: L3.kimberly, alice: L3.alice, podcastHost: L3.podcastHost, trader: L3.trader };
// подпись нижней трети (conf.js LOWER, L003 — заглавными) -> рисунки героя (person().name)
const LOWER_WHO = { 'JENSEN HUANG': ['jensen', 'jensen93', 'jensen97'], 'COLETTE KRESS': ['colette'], 'DONALD TRUMP': ['trump'], 'THOMAS FERGUSON': ['investor'],
  'STEVE JOBS': ['jobs85', 'jobs11'], 'TIM COOK': ['cook', 'cook11'], 'LISA SU': ['lisaSu', 'lisaSuRobe'], 'HARVEY JONES': ['jones'], 'MORRIS CHANG': ['chang'] };
// фото на доске без who (conf.js L003 даёт только подпись): лицо по подписи. silhouette — лицо не показываем (Алиса Хуанг; «?» — преемник не назван)
export const TITLE_WHO = [[/^JENSEN HUANG/, 'jensen'], [/^ALICE HUANG/, 'alice', true], [/^KIMBERLY POWELL/, 'kimberly'], [/^DIRECT BUYER/, 'office'], [/^\?$/, 'unknown', true]];
const G = window;

// FIX_3_core (S10): окна T-split ядра — рисунок с первого кадра, слово окна на своём слове (animatic/core.js paneArt).
//   at — своё время слова (иначе — из conf.js SPLITS), cross — № окна, на слове которого крест. Планы, которые глава рисует сама (#176, #212, #223), — не здесь.
const SPLIT_ART = {
  60: [{ art: 'folder' }, { art: 'folder' }],                                                   // папки; штампы NO CHARGES / NO PROOF на словах
  66: [{ art: 'chip', v: 'curves', at: 0, cross: 1 }, { art: 'chip', v: 'triangles', col: '#2f6a3c' }],   // CURVES с первого кадра, на «wrong» — TRIANGLES и крест
  94: [{ art: 'tower', text: '' }, { art: 'skyline', text: '' }],                            // оргсхема-башня растёт на «tower»; справа — ряд обычных офисных башен
  148: [{ art: 'stairs', v: 'intel', at: 0, col: '#2c4f8a' }, { art: 'stairs', v: 'nvidia', col: '#3f7a1c' }],   // INTEL осыпается; на «passed» NVIDIA вырастает выше
  178: [{ art: 'bear' }, { art: 'hub' }],                                                       // медведь (BEAR на «bear»), колесо вокруг Дженсена (NO INSIDER… на «insider»)
};
export function filmDef(ST) {   // ST = { SHOTS, OVER, SKIP_PROPS, FLASH, HEROES, LAMP } — таблицы постановки (shots/merge.js)
  return {
  fps: FPS, size: [W, H],
  options: { debug: '0', f0: '0', f1: '', sheet: '0', solo: '', c3d: '', tl: '0' },
  setup(stage, opt) {
    const solo = opt.solo === 'k' || opt.solo === 'w' ? opt.solo : '';
    if (opt.tl === '1') G.__TLON = true;
    // постановка по ключам 'глава|начало текста' -> по номерам планов текущего timing.json
    const SHOTS = byText(ST.SHOTS, timing.shots), SKIP_PROPS = byText(ST.SKIP_PROPS, timing.shots), OVER = byText(ST.OVER, timing.shots),
      FLASH = byText(ST.FLASH || {}, timing.shots), LAMP = byText(ST.LAMP || {}, timing.shots), CLIPS3D = clips3d(timing.shots);
    const HER = { ...BASE_HEROES, ...(ST.HEROES || {}) }, heroC = new Map();
    const heroOf = w => { if (!HER[w]) return null; if (!heroC.has(w)) heroC.set(w, HER[w]()); return heroC.get(w); };
    const cams = new Map();
    const camAt = s => { if (!cams.has(s.n)) cams.set(s.n, camOf(s, s.dur)); return cams.get(s.n); };
    // нативные 3D-кадры: путь, предзагрузка (final.mjs ждёт window.__prep3d(i) перед draw(i)), рисование 1:1 без масштаба
    const c3d = (opt.c3d || '').split('\\').join('/').replace(/\/$/, ''), f0 = +opt.f0 || 0, IMG = new Map();
    const shot3d = F => timing.shots.find(s => CLIPS3D[s.n] && F >= frame0(s) && F < frame0(s) + frames(s));
    const url = (n, i) => `file:///${c3d.replace(/^\//, '')}/${n}/f-${pad4(i)}.png`;
    const load = u => { if (IMG.has(u)) return IMG.get(u); const im = new Image(); const p = new Promise((ok, no) => { im.onload = () => ok(im); im.onerror = () => no(new Error('нет кадра ' + u)); });
      im.src = u; const e = { im, p }; IMG.set(u, e); if (IMG.size > 8) IMG.delete(IMG.keys().next().value); return e; };
    if (c3d) window.__prep3d = async i => { const F = f0 + i, s = shot3d(F); if (!s) return; const k = F - frame0(s); await load(url(s.n, k)).p; await (await load(url(s.n, k)).p).decode(); if (k + 1 < frames(s)) load(url(s.n, k + 1)); };
    const draw3d = (ctx, s, t) => { const k = Math.round((s.start + t) * 30) - frame0(s), e = load(url(s.n, Math.max(0, Math.min(frames(s) - 1, k))));
      if (e.im.complete && e.im.naturalWidth) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(e.im, 0, 0); } else { ctx.fillStyle = '#f0f'; ctx.fillRect(0, 0, W, H); } };   // пурпур = кадр не загрузился (видно на проверке)
    const at = (s, t) => { G.__CURN = s.n; NOW.T = s.start + t; if (G.__PEOPLE_T !== NOW.T) { G.__PEOPLE = []; G.__PEOPLE_T = NOW.T; } };

    // ---------- окно сплита: герой по пояс (pane.hero = { who, act, at, facing }) ----------
    // координаты полного кадра, центр окна — x = W/2 (ядро уже сдвинуло ctx); видна полоса шириной W/n
    function paneHero(ctx, s, p, i, t, d, n) {
      const h = p.hero; if (!h) return false; at(s, t);
      const T = s.start + t, f = h.facing ?? 1, ta = h.at ?? d * .5, u = t - ta;
      if (h.who === 'grok') { ctx.save(); ctx.translate(W / 2, H * .55); grokDraw(ctx, 170, { t, expr: 'grin' }); ctx.restore(); return true; }
      const C = heroOf(h.who); if (!C) return false;
      const fs = n > 2 ? .95 : 1.25, hx = W / 2 + (h.dx ?? -f * 40), A = [hx, H * .36 + 712 * fs];
      const o = { C, at: A, fs, view: 'threeQuarter', facing: f, keys: [[0, 'neutral']], light: [-1, -.5], look: [f * .3, 0] };
      if (h.act === 'phone') Object.assign(o, { handset: f > 0 ? 'L' : 'R', handsetK: 1 });
      if (h.act === 'headset') Object.assign(o, { handset: f > 0 ? 'R' : 'L', handsetK: 1, look: [-f * .2, .1] });
      if (h.act === 'headsetOff') Object.assign(o, { handset: f > 0 ? 'R' : 'L', handsetK: 1 - E.inOutCubic(clamp(u / .4)), pose: { dx: u > .5 ? f * 900 * E.inCubic(clamp((u - .5) / .6)) : 0 } });   // снимает гарнитуру и уходит
      if (h.act === 'nod') { const k = u > 0 && u < .9 ? Math.sin(u / .9 * Math.PI * 2) * Math.sin(u / .9 * Math.PI) : 0; Object.assign(o, { look: [f * .2, .6 * Math.max(0, k)], pose: { dy: 14 * Math.max(0, k) }, keys: [[0, 'neutral'], [ta + .9, 'smile']] }); }
      if (h.act === 'look') Object.assign(o, { look: [-f * .7, 0] });
      if (h.act === 'exit') { const k = E.inOutSine(clamp(u / .9)); Object.assign(o, { view: k > .15 ? 'back' : 'threeQuarter', at: [lerp(A[0], A[0] + f * 520, k), A[1]] }); }
      if (h.act === 'keys') { const k = E.outBack(clamp(u / .35)); Object.assign(o, { R: { k: 1, to: [hx + 120 * fs, A[1] - 500 * fs - 50 * k] }, heldR: held(PROP.keys(), { a: -.4, id: 'keys' }) }); }
      if (h.act === 'check') { const k = E.outBack(clamp(u / .35)); Object.assign(o, { L: { k: 1, to: [hx - 120 * fs, A[1] - 500 * fs - 50 * k] }, heldL: held(PROP.sheet((x, w, hh) => { x.fillStyle = '#231a14'; x.font = '800 22px Courier New'; x.textAlign = 'center'; x.fillText('CHECK', w / 2, hh * .4); x.fillRect(w * .15, hh * .55, w * .7, 3); }, 90, 60), { a: Math.PI / 2, id: 'check' }) }); }
      person(ctx, { cx: W / 2, cy: H / 2, k: 1 }, t, T, o);
      return true;
    }
    const lerp = (a, b, k) => a + (b - a) * k;
    // ---------- фото на доске: лицо героя (item.who) ----------
    const office = (x, w, h, alt) => { x.fillStyle = alt ? '#2c3a52' : '#3a3046'; x.fillRect(0, 0, w, h); x.fillStyle = '#141a28'; x.fillRect(w * .16, h * .22, w * .68, h * .78);
      for (let r = 0; r < 6; r++) for (let c = 0; c < 4; c++) { x.fillStyle = (r * 3 + c * 7) % 5 ? 'rgba(255,214,140,.55)' : 'rgba(80,90,120,.6)'; x.fillRect(w * (.22 + c * .15), h * (.28 + r * .11), w * .09, h * .06); } };
    const silhouette = (x, w, h, C, mark) => {   // тёмный силуэт по рисунку героя (лицо не видно); mark — знак поверх («?»)
      const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); const q = c.getContext('2d');
      q.fillStyle = '#3a3440'; q.fillRect(0, 0, w, h);
      const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const r = o.getContext('2d');
      portrait(r, w, h, (cc, A, fs) => person(cc, V1, 0, 0, { C, at: A, fs, view: 'front', mouth: 'flat', keys: [[0, 'neutral']], blinkOff: true, sp: '' }), { head: .3 });
      r.globalCompositeOperation = 'source-in'; r.fillStyle = '#100c12'; r.fillRect(0, 0, w, h); q.drawImage(o, 0, 0);
      if (mark) { q.font = `900 ${Math.round(h * .32)}px Georgia, serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#e8dcc0'; q.fillText(mark, w / 2, h * .42); }
      x.drawImage(c, 0, 0, w, h); };
    function boardItem(s, it) {
      if (it.kind === 'photo' && !it.who && !it.draw && it.title != null) { const m = TITLE_WHO.find(([re]) => re.test(it.title));
        if (m) { if (m[2]) { const C = heroOf(m[1] === 'unknown' ? 'aide' : m[1]); return { ...it, draw: (x, w, h) => silhouette(x, w, h, C, m[1] === 'unknown' ? '?' : null) }; } it = { ...it, who: m[1] }; } }
      if (it.kind !== 'photo' || !it.who || it.draw) return it;
      if (it.who === 'office' || it.who === 'office2') return { ...it, draw: (x, w, h) => office(x, w, h, it.who === 'office2') };
      if (it.who === 'grok') return { ...it, draw: (x, w, h, t) => { x.save(); x.translate(w / 2, h * .55); grokDraw(x, w * .26, { t, expr: 'smug', talk: 0 }); x.restore(); } };
      const who = it.who === 'amodeis' ? ['dario', 'daniela'] : [it.who];
      return { ...it, draw: (x, w, h) => {
        who.forEach((nm, j) => { const C = heroOf(nm); if (!C) return; const n = who.length, ww = w / n;
          x.save(); x.translate(j * ww, 0); portrait(x, ww, h, (c, A, fs) => person(c, V1, 0, 0, { C, at: A, fs, view: n > 1 ? 'threeQuarter' : 'front', facing: j ? -1 : 1, mouth: 'flat', keys: [[0, 'neutral']], blinkOff: true, sp: '' }), { head: n > 1 ? .36 : .3 }); x.restore(); }); } };
    }
    // ---------- подпись нижней трети: под своим героем (по рисунку в кадре этого плана) ----------
    function lowerAt(s, name) {
      if (SKIP_PROPS[s.n] && SKIP_PROPS[s.n].test('lower:' + name)) return { x: -3 * W, point: null };   // глава рисует подпись сама (SKIP_PROPS /^lower:/): плашка ядра за кадром — не две подряд (ревью 2, #175)
      const want = LOWER_WHO[name]; if (!want) return null;
      const P = (G.__PEOPLE || []).filter(q => q.n === s.n && want.includes(q.name)); if (!P.length) return null;
      const q = P[P.length - 1], x = clamp(q.head[0] - 260, 60, W - 980);
      return { x, point: null };   // FIX_1 (S7): без тонкой линии-выноски от подписи к герою (читалась как нить из кисти)
    }
    return animatic(stage, opt, {
      final: true,
      plate: s => (c3d && CLIPS3D[s.n]) ? (ctx, s, t) => draw3d(ctx, s, t) : SHOTS[s.n] ? (ctx, s, t, d, sz, cam, sp, API) => {
        at(s, t);
        if (solo) { ctx.fillStyle = solo === 'w' ? '#ffffff' : '#000000'; ctx.fillRect(0, 0, W, H); }
        ctx.save(); SHOTS[s.n]({ ctx, s, t, d, T: s.start + t, cam, camAt: camAt(s), solo: !!solo, API }); ctx.restore();
      } : null,
      over: s => (OVER[s.n] && !solo ? (ctx, s, t, d, API) => { at(s, t); OVER[s.n](ctx, s, t, d, API); } : null),
      noAmbient: s => !!((c3d && CLIPS3D[s.n]) || solo),                    // у нативной 3D-сцены свой свет и пыль; на solo — только герои
      // вспышка ядра (одна на весь кадр по слову «вспышки» в событии): глава может выключить её (false), если вспышки — у фотоаппаратов в кадре
      flash: s => (solo ? false : FLASH[s.n] !== undefined ? FLASH[s.n] : null),
      skipProp: (s, q) => !!(SKIP_PROPS[s.n] && SKIP_PROPS[s.n].test(q)),
      splitPane: solo ? null : paneHero,
      boardItem, lowerAt,
      splitArt: s => SPLIT_ART[s.n] || null,                                 // FIX_3_core (S10): рисунки окон сплитов ядра
      lamp: s => !!LAMP[s.n],
    });
  },
  };
}
