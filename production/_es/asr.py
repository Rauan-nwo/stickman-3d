"""python asr.py <L-dir> : Whisper по es/sep/.../vocals.wav -> es/asr.json (сегменты со словами)"""
import sys,json
from faster_whisper import WhisperModel
from pathlib import Path
L=Path(sys.argv[1]); p=L/'es/sep/htdemucs/en_full/vocals.wav'
m=WhisperModel('medium.en',device='cpu',compute_type='int8',cpu_threads=8)

segs,_=m.transcribe(str(p),word_timestamps=True,vad_filter=True,beam_size=5)
out=[{'s':s.start,'e':s.end,'text':s.text.strip(),'words':[{'w':w.word.strip(),'s':w.start,'e':w.end} for w in s.words]} for s in segs]
json.dump(out,open(L/'es/asr.json','w',encoding='utf-8'),ensure_ascii=False,indent=1); print(len(out),'segments')
