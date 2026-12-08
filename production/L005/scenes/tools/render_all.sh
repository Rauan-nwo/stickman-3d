#!/usr/bin/env bash
# render_all.sh — сборка и проверочные рендеры 3D-сцен L005 (через общие слоты рендера) + листы каждого 5-го кадра.
#   bash production/L005/scenes/tools/render_all.sh [scene:shot[:extra --set ...] ...]   (без аргументов — все пути)
cd "$(dirname "$0")/../../../.." || exit 1
S=production/L005/scenes
JOBS=("$@")
[ ${#JOBS[@]} -eq 0 ] && JOBS=(comex:hook comex:crash comex:empty vault:aisle vault:crane vault:counter spoon:hook spoon:all spoon:finale spoon:drawer spoon:put derricks:flyover derricks:shack)
declare -A BUILT
for j in "${JOBS[@]}"; do
  IFS=: read -r scene shot extra <<<"$j"
  if [ -z "${BUILT[$scene]}" ]; then node engine/tools/build.mjs $S/$scene >/dev/null || { echo "BUILD FAIL $scene"; exit 1; }; BUILT[$scene]=1; fi
  name=$shot${extra:+_$(echo "$extra" | tr -cd 'a-zA-Z0-9=._' | tr '=' '-')}
  out=$S/$scene/out/$name.mp4
  node production/L001/film/slots.mjs -- node engine/tools/render.mjs $S/$scene/out/film.html $out --set shot=$shot $extra 2>&1 | grep -E "скорость|Error|error|должна" | cut -c1-120 | sed "s|^|$scene:$name |"
  python $S/tools/sheet.py contact $out $S/$scene/out/${name}_sheet.jpg --every 5 --w 320 --cols 6 >/dev/null && echo "$scene:$name sheet"
done
echo DONE
