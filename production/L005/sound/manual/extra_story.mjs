// sound/manual/extra_story.mjs — сюжетные акценты L005 в эффектах (музыка — music/music_v2_spec.json: удары, райзеры, стопы).
// Волна эмоций — production/L005/direction.md: хук-пик (табло падает вдвое), удары (Ливия, Никсон), лихорадка, передышка (тишина),
// главный пик «серебряный четверг» (линия обрывается, −50 %), пауза 4.8 с (пустой зал — только тон зала), спасение, суды, «Today», ложка в конце.
// Формат — cues_extra.mjs: ключ 'глава|начало текста', время w: 'слово' (k, dt) | f: доля плана | t: секунды.
export const EXTRA = [
  // ---- хук: зал COMEX, табло падает вдвое ----
  ['0|The price of silver is falling', [{ w: 'half', snd: 'hit.reveal', gain: -5, what: 'хук: цифры табло падают вдвое — тяжёлый удар' },
                    { w: 'half', dt: .15, snd: 'power.down', gain: -8, what: 'спад после удара' }]],
  ['0|The price of silver is falling', [{ f: .05, snd: 'crowd.react', align: 'span', dur: 1.4, gain: -6, what: 'зал ахает' }]],
  // ---- удары: Ливия национализирует, Никсон закрывает золотое окно ----
  ['2|Libya takes', [{ w: 'takes', snd: 'hit.punch', gain: -6, what: 'удар 1: «NATIONALIZED» — удар-панч под штамп' }]],
  // ---- главный пик: серебряный четверг ----
  ['9|Silver Thursday.', [{ w: 'thursday', snd: 'hit.punch', gain: -4, what: '«SILVER THURSDAY» — удар на слове' }]],
  ['9|Silver falls', [{ w: 'falls', snd: 'hit.reveal', gain: -3, what: 'главный пик: линия обрывается вниз — тяжёлый удар' },
                      { w: 'falls', dt: .15, snd: 'power.down', gain: -6, what: 'спад после удара' },
                      { w: 'falls', dt: .05, snd: 'crowd.react', align: 'span', dur: 1.6, gain: -5, what: 'зал COMEX ахает' }]],
  // ---- «Today»: серебро снова пробивает $50 ----
  ['13|it crashed by', [{ w: 'crashed', snd: 'hit.punch', gain: -6, what: '2026: линия обрывается — удар полегче' }]],
];
