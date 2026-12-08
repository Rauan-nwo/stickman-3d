#!/bin/bash
# T001 финал: рендер 1080p high -> апскейл Real-ESRGAN (animevideov3 x2) -> склейка 4K
set -e
cd C:/dev/projects/youtube-video/production/EW/T001-toaster
cd model && BODY_COLOR=a8101c EW_QUALITY=high python tools/bl.py --log logs/full_v2.log -- --mode shot --frames 1-5670 --skip-done --out renders/full_v2 && cd ..
mkdir -p model/renders/full_v2_4k
/c/dev/tools/realesrgan/realesrgan-ncnn-vulkan.exe -i model/renders/full_v2 -o model/renders/full_v2_4k -n realesr-animevideov3-x2 -s 2 -f jpg
OUT4K=1 FEXT=jpg python make_final.py model/renders/full_v2_4k out/T001_v2_4k.mp4
echo ALLDONE
