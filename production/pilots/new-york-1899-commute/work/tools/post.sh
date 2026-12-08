#!/usr/bin/env bash
# Обработка после рендера: свечение ярких мест, лёгкая дисторсия и хроматика объектива,
# плёночная цветокоррекция, виньетка, зерно.
#   кадр:   bash work/tools/post.sh in.png out.png
#   ролик:  bash work/tools/post.sh "frames/stair_%04d.png" out.mp4 24
# CA=0 — без хроматики (мелкая застройка макета города от неё рябит), GRAIN=3 — слабее зерно,
# SUBS=файл.ass — подписи поверх (путь относительный, без двоеточий)
set -e
IN="$1"; OUT="$2"; FPS="$3"
G="format=gbrp,split[a][b];\
[b]curves=all='0/0 0.86/0 1/1',gblur=sigma=${SIG:-12}[bl];\
[a][bl]blend=all_mode=screen:all_opacity=0.5,\
rgbashift=rh=-${CA:-1}:bh=${CA:-1},\
colorbalance=rs=-0.03:bs=0.05:rm=0.01:bm=-0.01:rh=0.05:bh=-0.06,\
curves=all='0/0.01 0.25/0.27 0.5/0.56 0.75/0.82 1/0.99',\
eq=saturation=0.92,\
vignette=angle=PI/9,\
noise=alls=${GRAIN:-5}:allf=t+u${SUBS:+,subtitles=$SUBS},\
format=yuv420p"
if [ -n "$FPS" ]; then
  ffmpeg -v error -y -framerate "$FPS" -i "$IN" -filter_complex "$G" -c:v libx264 -crf 15 -preset slow -pix_fmt yuv420p -movflags +faststart "$OUT"
else
  ffmpeg -v error -y -i "$IN" -filter_complex "${G%,format=yuv420p}" -frames:v 1 "$OUT"
fi
echo "post -> $OUT"
