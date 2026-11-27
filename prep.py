# usage: python3 prep.py OUT.js v1=/path/a.mp4 v2=/path/b.wav ...
# -> writes window.WORDS_ALL (word timestamps) + window.ENV_ALL (60fps mouth envelope, 0..1)
import sys,json,subprocess,numpy as np
from faster_whisper import WhisperModel
MODEL=sys.argv[0].rsplit('/',1)[0]+'/model' if len(sys.argv[0].split('/'))>1 else 'model'
import os; MODEL=os.environ.get('WMODEL',MODEL)
def pcm(f,flt=''):
    a=['ffmpeg','-v','error','-i',f]+(['-af',flt] if flt else [])+['-ac','1','-ar','16000','-f','f32le','-']
    return np.frombuffer(subprocess.run(a,capture_output=True).stdout,dtype=np.float32)
m=WhisperModel(MODEL,device='cpu',compute_type='int8',cpu_threads=8)
W,E={},{}
for arg in sys.argv[2:]:
    k,f=arg.split('=',1)
    segs,_=m.transcribe(pcm(f),language='id',word_timestamps=True,beam_size=5)
    W[k]=[[round(w.start,2),round(w.end,2),w.word.strip()] for s in segs for w in s.words]
    x=pcm(f,'highpass=f=250,lowpass=f=3500');n=16000//60
    r=np.array([np.sqrt(np.mean(x[i:i+n]**2)) for i in range(0,len(x),n)])
    r=r/(np.percentile(r,99)+1e-9);E[k]=[round(float(min(1,v)),3) for v in r]
    print('==',k,W[k][-1][1],'s\n',' '.join(w[2] for w in W[k]),'\n',flush=True)
open(sys.argv[1],'w').write('window.WORDS_ALL='+json.dumps(W,ensure_ascii=False)+';window.ENV_ALL='+json.dumps(E)+';')
