// tools/sheets_gaps.js — контрольные листы доделки перед постановкой (2026-11-30): gaps_1 (кабинка, окна 2,5D, лестница), walk (ленты шага), gaps_2 (новые плейты и шаблоны).
// Подключается из sheets_page.js: node production/L006/film/tools/sheets.mjs gaps_1 walk gaps_2
import { person, chad, steve, javed, musk2000, pipeGuy, anon, ANON } from '../chars_L6.js';
import { RECIPES, drawRecipe, C3, hero } from '../staging/extras.js';
import { BY_NAME } from '../staging/locs.js';
import { stepPose, walkLine, climb } from '../walk_L6.js';
import { accent, yearCounter, yearValue, datingPage, serverLog, chatWindow, embedPage, embedSpread } from '../screens_L6.js';
import { ytPlayer } from 'engine/templates/ytplayer.js';

const INK = '#1a1210', V1 = { cx: 960, cy: 540, k: 1 };
const label = (x, s, px, py, size, col = '#FFE9B8', align = 'left') => { x.font = '700 ' + size + 'px Arial'; x.textAlign = align; x.textBaseline = 'alphabetic'; x.lineWidth = 6; x.strokeStyle = 'rgba(0,0,0,.75)'; x.lineJoin = 'round'; x.strokeText(s, px, py); x.fillStyle = col; x.fillText(s, px, py); };
const bg = (x, W, H) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#4a3026'); g.addColorStop(1, '#2a1a16'); x.fillStyle = g; x.fillRect(0, 0, W, H); };
const INFO = (window.GAPS_INFO ||= {});
// лист из панелей 1920×1080, уменьшенных до 960×540: panels = [[подпись, (ctx) => готово?], …]
function grid(cv, title, panels, NC = 3) {
  const PW = 960, PH = 540, CAP = 44, TOP = 80, rows = Math.ceil(panels.length / NC), Wd = NC * PW + (NC + 1) * 16, Ht = TOP + rows * (PH + CAP + 12) + 10;
  const off = document.createElement('canvas'); off.width = 1920; off.height = 1080; const o = off.getContext('2d');
  cv.width = Wd; cv.height = Ht; const x = cv.getContext('2d'); bg(x, Wd, Ht); label(x, title, 20, 52, 32); let ok = true;
  panels.forEach(([cap, fn], i) => { o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.clearRect(0, 0, 1920, 1080); o.save(); ok = (fn(o) !== false) && ok; o.restore();
    const px = 16 + (i % NC) * (PW + 16), py = TOP + Math.floor(i / NC) * (PH + CAP + 12); x.drawImage(off, px, py, PW, PH); x.strokeStyle = INK; x.lineWidth = 3; x.strokeRect(px, py, PW, PH); label(x, cap, px + 6, py + PH + 31, 21); });
  return ok;
}
// 2,5D-кадр расстановки на доле хода u движения mv (без сглаживания: начало / середина / конец)
const move25 = (name, mv, u) => o => { const M = BY_NAME[name]; if (!M.L.rig.ready()) return false; const c3 = M.L.move(mv, u, { ease: false }); M.draw(o, c3, 1.3, 1.3, RECIPES[name](M, c3, 1.3)); };
// фрагмент 2,5D-кадра ×2 вокруг точки плейта на стене (приёмка окна вблизи)
const crop25 = (name, mv, u, cx, cy) => o => { const M = BY_NAME[name]; if (!M.L.rig.ready()) return false; const t = document.createElement('canvas'); t.width = 1920; t.height = 1080; const g = t.getContext('2d'); M.draw(g, M.L.move(mv, u, { ease: false }), 1.3, 1.3, {});   // без героев: окно целиком
  const c3 = M.L.move(mv, u, { ease: false }), P = M.L.rig.project(M.L.rig.camOf(c3), [cx, cy], 4.3); o.imageSmoothingEnabled = true; o.drawImage(t, P.x - 480, P.y - 270, 960, 540, 0, 0, 1920, 1080); };
const flat = (name, view, opt) => o => { const M = BY_NAME[name]; return drawRecipe(o, name, 1.3, view ? M.views[view] : undefined, opt); };

function gaps1(cv) {
  const M = BY_NAME.pizza_stairs, c = C3();
  const stairs = view => o => { const v = M.views[view]; if (!M.L.A()) return false; M.draw(o, v, 1.3, 1.3, RECIPES.stairs_steps(M, v, 1.3)); };
  const climbing = o => { if (!M.L.A()) return false; const v = M.views.wide, st = [{ at: M.meta.spots.foot, fs: .75 }, ...M.meta.steps];
    M.draw(o, v, 0, 0, { cast: [.12, .5, .88].map((u, i) => { const w = climb(u, { C: c.javedPack, steps: st, t0: 0, t1: 1, view: 'side', facing: 1 }); return { C: c.javedPack, at: w.at, fs: w.fs, view: w.view, facing: w.facing, pose: w.pose, keys: [[0, 'calm']], sp: '', seed: 11, y: 2000 + i }; }) }); };
  return grid(cv, 'L006 доделка · лист 1: кабинка (улица — дальний слой, обратная точка, стол крупно) · окна 2,5D без двоения · лестница', [
    ['1 · кабинка, проезд travelR — начало (улица за окном отстаёт от рамы)', move25('dennys_booth', 'travelR', 0)], ['кабинка, проезд — середина', move25('dennys_booth', 'travelR', .5)], ['кабинка, проезд — конец', move25('dennys_booth', 'travelR', 1)],
    ['1 · кабинка с обратной точки, общий (двое напротив — силуэты без лиц)', flat('dennys_booth_rev', 'wide')], ['обратная точка, крупно: руки, бейджи VISITOR, бумаги', flat('dennys_booth_rev', 'hands')], ['1 · стол крупно: тарелка, 6 палочек (состояния 6/4/2/0/крошки)', flat('dennys_table_cu', 'wide')],
    ['2 · гараж, облёт orbitR — начало', move25('garage', 'orbitR', 0)], ['гараж, облёт — середина', move25('garage', 'orbitR', .5)], ['гараж, облёт — конец', move25('garage', 'orbitR', 1)],
    ['2 · офис над пиццерией, облёт orbitR — начало', move25('pizza_office', 'orbitR', 0)], ['офис, облёт — середина', move25('pizza_office', 'orbitR', .5)], ['офис, облёт — конец', move25('pizza_office', 'orbitR', 1)],
    ['окно кабинки ×2, начало проезда (лампа перед стеклом)', crop25('dennys_booth', 'travelR', 0, 960, 290)], ['окно гаража ×2, начало облёта (шнур жалюзи)', crop25('garage', 'orbitR', 0, 1550, 390)], ['окно офиса ×2, начало облёта (переплёт, шнур)', crop25('pizza_office', 'orbitR', 0, 1320, 400)],
    ['окно кабинки ×2, конец проезда', crop25('dennys_booth', 'travelR', 1, 960, 290)], ['окно гаража ×2, конец облёта', crop25('garage', 'orbitR', 1, 1550, 390)], ['окно офиса ×2, конец облёта', crop25('pizza_office', 'orbitR', 1, 1320, 400)],
    ['6 · лестница: герои на ступенях step4, step1 и у подножия (foot)', stairs('wide')], ['лестница, средний план', stairs('mid')], ['лестница: подъём climb(), 3 фазы одного героя', climbing],
  ]);
}

// ---------- ленты шага ----------
function walkSheet(cv) {
  const CW = 330, CH = 480, LB = 20, TOP = 90, fs = .46;
  const rows = [['Чад — профиль', chad, 'side', {}], ['Стив — профиль', steve, 'side', {}], ['Карим — профиль', javed, 'side', {}], ['Чад — 3/4', chad, 'threeQuarter', {}],
    ['обезличенный — силуэт, профиль', () => anon(0), 'side', { ...ANON }], ['обезличенный — силуэт, 3/4 (идёт влево)', () => anon(2), 'threeQuarter', { ...ANON, facing: -1 }], ['обезличенный — со спины (уходит)', () => anon(1), 'back', {}]];
  const Wd = LB * 2 + 8 * CW, Ht = TOP + rows.length * (CH + 46) + 10; cv.width = Wd; cv.height = Ht; const x = cv.getContext('2d'); bg(x, Wd, Ht);
  label(x, 'L006 доделка · походка: 8 кадров цикла (walk_L6.js). Метка — место, где стопа встала; в опоре стопа стоит на метке (Δ — сдвиг за опору)', 20, 52, 26);
  const info = [];
  rows.forEach(([name, mk, view, extra], r) => { const C = hero(mk, 'w' + r), y0 = TOP + r * (CH + 46), floor = y0 + CH - 60, facing = extra.facing ?? 1;
    // мир: герой идёт три цикла с постоянной скоростью; кадр i — фаза i/8 второго цикла (первый — чтобы у каждой стопы была точка постановки)
    const P0 = stepPose(C, 0, { view, facing }), adv = P0.adv * fs * Math.abs(P0.sp) * facing, flatV = Math.abs(P0.sp) < .3;
    const wk = ph => { if (!flatV) return walkLine(ph, { C, from: [0, 0], to: [adv * 3, 0], t0: 0, t1: 3, fs, view, facing });   // t = число циклов
      const P = stepPose(C, ph, { view, facing }); return { at: [0, 0], pose: P.pose, swing: P.swing, feet: P.feet.map(f => [0, 0, f.stance]), steps: 6 }; };
    const plant = [null, null], dev = [0, 0], marks = [[], []], prev = [false, false];
    for (let k = 0; k <= 3 * 96; k++) { const w = wk(k / 96); w.feet.forEach((f, j) => { if (f[2] && !prev[j]) { plant[j] = f[0]; marks[j].push(f[0]); } if (f[2] && plant[j] != null) dev[j] = Math.max(dev[j], Math.abs(f[0] - plant[j])); prev[j] = f[2]; }); }
    const d = Math.max(...dev), w0 = wk(1.5); info.push(`${name}: циклов на пути ${w0.steps / 2}, ход за цикл ${Math.round(Math.abs(adv))} px, сдвиг стопы в опоре ≤ ${d.toFixed(2)} px${flatV ? ' (вид без бокового хода)' : ''}`);
    label(x, `${name} · Δ опоры ≤ ${d.toFixed(2)} px`, LB + 6, y0 + 30, 22);
    for (let i = 0; i < 8; i++) { const w = wk(1 + i / 8), cx = LB + i * CW + CW / 2, ox = cx - w.at[0];   // камера ячейки едет за героем
      x.save(); x.beginPath(); x.rect(LB + i * CW + 3, y0 + 40, CW - 6, CH - 40); x.clip(); x.fillStyle = extra.dim ? '#d8b98a' : 'rgba(255,214,160,.10)'; x.fillRect(LB + i * CW, y0 + 40, CW, CH);
      x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(LB + i * CW, floor + 6, CW, 4);
      if (!flatV) for (const j of [0, 1]) for (const m of marks[j]) { x.fillStyle = j ? '#e0392c' : '#ffd23a'; x.fillRect(m + ox - 2, floor + 6, 4, 30); }
      person(x, V1, .4, 0, { C, at: [w.at[0] + ox, floor], fs, view, facing, pose: w.pose, swing: w.swing, keys: [[0, 'calm']], sp: '', blinkOff: true, shadow: false, light: [.5, -1], warm: '#ffc070', ...extra });
      x.restore(); label(x, String(i + 1), LB + i * CW + 14, y0 + 72, 22, '#e8d2a8'); } });
  INFO.walk = info; return true;
}

function gaps2(cv) {
  const sc = document.createElement('canvas'); sc.width = 1920; sc.height = 1080; const s = sc.getContext('2d');
  const backs = o => { o.fillStyle = '#c89a62'; o.fillRect(0, 0, 1920, 1080); o.fillStyle = 'rgba(0,0,0,.25)'; o.fillRect(0, 1000, 1920, 6);
    [[musk2000, 'Маск: спина'], [musk2000, 'Маск: 3/4'], [pipeGuy, 'завод: спина'], [pipeGuy, 'завод: 3/4'], [() => anon(0), 'обезличенный: спина']].forEach(([mk, cap], i) => { const C = hero(mk, 'b' + i);
      person(o, V1, .4, 0, { C, at: [220 + i * 370, 1000], fs: .92, view: i % 2 && i < 4 ? 'threeQuarter' : 'back', facing: 1, keys: [[0, 'calm']], sp: '', blinkOff: true, shadow: true, light: [.5, -1], warm: '#ffc070' }); label(o, cap, 220 + i * 370, 1060, 34, '#fff', 'center'); }); };
  const yearP = o => { s.setTransform(1, 0, 0, 1, 0, 0); s.clearRect(0, 0, 1920, 1080); s.save(); const r = drawRecipe(s, 'dorm_pa', 1.3); s.restore(); const keys = [[0, 1997], [4, 1999], [9, 2002]];
    ytPlayer(o, 9, { theme: 'warm', site: 'ClipBox', title: 'A design student reads a magazine', added: '1999', from: 'chad', chapters: ['Hook & promise', 'PayPal', 'The split'], total: 930, progress: .1,
      counter: { label: 'Year', value: t => yearValue(t, keys) }, comments: [], related: [], video: (c, w, h) => c.drawImage(sc, 0, 0, w, h) });
    o.fillStyle = '#978b78'; o.fillRect(40, 800, 1100, 270); yearCounter(o, 3.55, { keys, x: 620, y: 870, k: 1.25 }); yearCounter(o, 8.6, { keys, x: 80, y: 870, k: 1.25 }); label(o, 'табло-одометр yearCounter: 1999 → 2002 · 1997 → 1999', 80, 850, 30, '#fff'); return r; };
  return grid(cv, 'L006 доделка · лист 2: новые плейты и экраны (без чужих логотипов), акцент и счётчик года, затылки', [
    ['4 · зал суда силуэтом (бит 13), двое обезличенных со спины', o => drawRecipe(o, 'courtroom', 1.3, BY_NAME.courtroom.views.wide)], ['4 · офис над пиццерией «в паутине» (what if #3)', o => drawRecipe(o, 'pizza_office_web', 1.3, BY_NAME.pizza_office_web.views.wide)], ['7 · затылки: Маск 2000 и человек с завода — волосы до шеи', backs],
    ['4 · сайт знакомств — пустой', o => datingPage(o, 0, { state: 'empty' })], ['сайт знакомств — «самолёты и кот»', o => datingPage(o, 0, { state: 'planes' })], ['сайт знакомств — what if #1: заполнен анкетами', o => datingPage(o, 0, { state: 'full' })],
    ['4 · лог сервера: «0 visits»', o => serverLog(o, 9)], ['4 · мессенджер Чена (бит 9; цитата 25.01.2006 по ресёрчу)', o => chatWindow(o, 9, { typing: 'maybe…' })], ['4 · «вклеенный» плеер на чужой странице (бит 7)', o => embedPage(o, 0, { seed: 0 })],
    ['размножение страниц — середина (≈10)', o => embedSpread(o, 0, { u: .5 })], ['размножение страниц — конец (100)', o => embedSpread(o, 0, { u: 1 })], ['5 · акцент: сумма сделки (tone amber)', o => accent(o, .8, { text: '$1,650,000,000', label: 'the website was worth' })],
    ['акцент: слово/цифра (tone dark)', o => accent(o, .8, { text: '0', label: 'replies', tone: 'dark' })], ['акцент: длинная строка (tone red, sub)', o => accent(o, .8, { text: 'youtube.com — $43.99', sub: 'February 14, 2005', tone: 'red' })], ['5 · счётчик «год» (бит 2): в рамке плеера и отдельным табло', yearP],
  ]);
}
export const GAPS = { gaps_1: gaps1, walk: walkSheet, gaps_2: gaps2 };
