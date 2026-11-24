// film/clips3d/scenes3d.js — нативные 3D-планы L004 (3D-агент). Формат — film/clips3d.js: ключ 'глава|начало текста плана' ->
// { scene, set, dur: true, from, setFn }. Пока пусто (раскадровка — после озвучки). Без импортов: этот файл читает и node (final.mjs).
export const byChapter = {};
export default Object.assign({}, ...Object.values(byChapter));
