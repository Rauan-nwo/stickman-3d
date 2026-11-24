// sound/manual/extra_story.mjs — сюжетные акценты L004 в эффектах (то, что в музыке — music/music_v2_spec.json: стинги, удары, разгон).
// Подача по Топлесу (raw/research/2026-11-24-toples-delivery-study.md разд. 6–7): обвал акции — тяжёлый удар и спад, ралли — разгон,
// поворот «Until it wasn't.» — удар как у BUT-акцента (BUT-планы получают наезд-удар сами: conf.js TRANS = 'zoom' -> whoosh.zoomin + hit.punch).
// Формат — cues_extra.mjs: ключ 'глава|начало текста', время w: 'слово' (k, dt) | f: доля плана | t: секунды.
export const EXTRA = [
  // ---- обвалы: под оркестровым ударом (музыка) — низкий удар и «спад» (электричество гаснет) ----
  ['0|it had its worst day since 197', [
    { w: 'worst', snd: 'hit.reveal', gain: -4, what: 'обвал 30.10: тяжёлый удар на «worst» (под оркестровым ударом музыки)' },
    { w: 'worst', dt: .15, snd: 'power.down', gain: -6, what: 'спад после удара' },
  ]],
  ['6|The stock falls twenty-six per', [
    { w: 'falls', snd: 'hit.reveal', gain: -4, what: 'акции −26 % за день: тяжёлый удар на «falls»' },
    { w: 'falls', dt: .15, snd: 'power.down', gain: -6, what: 'спад после удара' },
  ]],
  ['9|The next day, minus twenty-nin', [
    { w: 'minus', snd: 'hit.reveal', gain: -3, what: 'акции −29 %: тяжёлый удар на «minus»' },
    { w: 'minus', dt: .15, snd: 'power.down', gain: -5, what: 'спад после удара' },
  ]],
  ['9|The worst day since 1974.', [
    { w: 'worst', snd: 'hit.punch', gain: -4, what: 'повтор «worst day»: удар полегче' },
  ]],
  ['10|All at once.', [
    { w: 'once', snd: 'hit.punch', gain: -3, what: '«the bill arrived. All at once.» — удар на «once»' },
  ]],
  // ---- ралли: разгон к первому «up», щелчок табло на каждом «up» ----
  ['0|In June, Intel hit an all-time', [
    { w: 'record', snd: 'riser.white', align: 'end', gain: -8, what: 'рекорд: короткий подъём к «record»' },
  ]],
  ['8|The stock goes up, and up, and', [
    { w: 'up', snd: 'riser.white', align: 'end', gain: -2, what: 'ралли: разгон к первому «up» (музыка Cut and Run входит сильной долей на это слово)' },
    { w: 'up', k: 0, snd: 'ticker.jump', gain: -4, what: 'табло: рывок вверх на «up» №1' },
    { w: 'up', k: 1, snd: 'ticker.jump', gain: -3, what: 'табло: рывок вверх на «up» №2' },
    { w: 'up', k: 2, snd: 'ticker.jump', gain: -2, what: 'табло: рывок вверх на «up» №3' },
  ]],
  ["8|by June you'd have almost four", [
    { w: 'four', snd: 'cash.register', gain: -2, what: '$1000 → ≈ $4000: касса «дзынь»' },
  ]],
  ['9|The stock jumps sixteen percen', [
    { w: 'jumps', snd: 'riser.tower', align: 'end', gain: -2, what: '+16 % за день: короткий подъём к «jumps»' },
  ]],
  // ---- деньги: касса ----
  ['0|losing four hundred dollars be', [
    { w: 'four', snd: 'cash.register', gain: -4, what: '«−$400» купюры вылетают из кармана: касса' },
  ]],
  // ---- список «In the next ten minutes…» (Топлес, правило 8): свист на каждый пункт, ≈ −15 дБ к голосу ----
  ...[['0|why Intel turned down the iPhon', 'iPhone'], ['0|how it could have bought Nvidia', 'Nvidia'], ['0|why it said no to OpenAI,', 'OpenAI'],
      ['0|why the fanciest factories on E', 'factories'], ['0|how Apple quietly walked out,', 'Apple'], ['0|and why the US government now', 'government']]
    .map(([k, w]) => [k, [{ t: 0.0, snd: 'whoosh.air', gain: 0, what: `список: пункт «${w}» — свист на входе пункта` }]]),
  // ---- поворот финала (как BUT-акцент) ----
  ["10|Until it wasn't.", [
    { w: 'until', snd: 'hit.punch', gain: -2, what: 'поворот «Until it wasn\'t.» — удар на входе (стинг but — в музыке)' },
  ]],
];
