#!/bin/bash
# ждёт, пока VoiceGen поднимется (раз в 3 мин, до 3 часов), затем озвучивает пробу девочки и все реплики
for i in $(seq 1 60); do
  if python -I -X utf8 -c "
import sys; sys.path.insert(0, r'C:/dev/projects/youtube-video/production/L007/voice_cast'); import vglib
vglib.synth('<emotion value=\"calm\"/>Ready check.', '0ad65e7f-006c-47cf-bd31-52279d487913', 96)" >/dev/null 2>&1; then
    echo "сервис поднялся: $(date +%H:%M)"; python -I -X utf8 lines.py miatest 2>&1 | tail -2; python -I -X utf8 lines.py 2>&1 | tail -12; exit 0; fi
  echo "недоступен $(date +%H:%M)"; sleep 180
done; echo "так и не поднялся"
