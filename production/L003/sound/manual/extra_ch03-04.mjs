// sound/manual/extra_ch03-04.mjs — добавочный звук L003 гл. 3–4 по планам (формат — cues_extra.mjs): фон вещей в кадре, не привязанный к движению героев.
export const EXTRA = [
  // #100 подкаст: табло ON AIR горит весь план (glowSpot, пульс sin 3t)
  ['3|In his words:', [{ f: .02, snd: 'lamp.buzz', align: 'span', dur: 1.2, gain: -16, what: 'гудит табло ON AIR' }]],
  // #150 бургерная: котлеты едут по грилю весь план (нет звука шкворчания — ближайший steam.puff)
  ['4|A burger chain can run on a spreadsheet.', [{ f: .02, snd: 'fry.sizzle', gain: -10, what: 'гриль с котлетами шипит' }]],
];
