// sound/manual/extra_ch00-02.mjs — добавочный звук L003 по планам (формат — cues_extra.mjs).
// Гл. 0–2: почти всё озвучено постановкой (manual/ch00-02.mjs) и шаблонами cues.mjs; здесь — то, что шаблон рисует, а правила не ставят.
export const EXTRA = [
  // #21 уведомление Truth Social выпадает (outBack с «back» − .1) — телефон вибрирует вместе с notify шаблона
  ['0|to take him back.', [{ w: 'back', dt: -.05, snd: 'phone.buzz', gain: -8, what: 'телефон вибрирует от уведомления' }]],
];
