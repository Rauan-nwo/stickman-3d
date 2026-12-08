"""VoiceGen синтез одной фразы с кэшем. synth(text, voice_id, speed, out_dir) -> path"""
import json,os,hashlib,time,uuid,urllib.request,subprocess
KEY=open(r'C:\dev\projects\youtube-video\raw\_secrets\voicegen-api-key.txt').read().strip()
H={'Authorization':'Bearer '+KEY}; B='https://api.qw1voicegencore.pro'
def http(m,u,body=None):
    r=urllib.request.Request(u if u.startswith('http') else B+u,data=json.dumps(body).encode() if body is not None else None,method=m,headers={**H,'Content-Type':'application/json'})
    return urllib.request.urlopen(r,timeout=120).read()
def dur(p): return float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p],capture_output=True,text=True).stdout)
def synth(txt,vid,speed,od):
    h=hashlib.sha1(f'{vid}|{speed}|{txt}'.encode()).hexdigest()[:12]; p=os.path.join(od,h+'.mp3')
    if os.path.exists(p): return p
    rid=str(uuid.uuid5(uuid.NAMESPACE_URL,h))
    for t in range(5):
        try:
            tk=json.loads(http('POST','/api/v1/client/tasks',{'text':txt,'voice_id':vid,'voice_source':'cartesia','voice_engine':'cartesia','model_id':'sonic-3.6','voice_engine_settings':{'speed':speed,'volume':100},'filename':h+'.mp3','client_task_id':rid}))['task']
            while tk['status'] in ('queued','running','pending'):
                time.sleep(1.5); tk=json.loads(http('GET','/api/v1/client/tasks/'+tk['task_id']))['task']
            if tk['status']!='done': raise RuntimeError(tk.get('error_message') or tk['status'])
            u=tk.get('public_download_url') or tk.get('download_url'); pub=bool(tk.get('public_download_url')); u=u if u.startswith('http') else B+u
            open(p,'wb').write(urllib.request.urlopen(urllib.request.Request(u,headers={} if pub else H),timeout=120).read()); return p
        except Exception as e:
            print('retry',t,e,flush=True); time.sleep(3*(t+1)); rid=str(uuid.uuid4())
    raise RuntimeError('fail: '+txt)
