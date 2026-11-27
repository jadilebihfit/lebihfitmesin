# usage: python3 jump.py FRAMEDIR  -> lists isolated frame jumps (t, diff). Caption swaps give small harmless spikes.
import numpy as np,glob,sys
from PIL import Image
fs=sorted(glob.glob(sys.argv[1]+'/*.jpg'));prev=None;d=[]
for f in fs:
    a=np.asarray(Image.open(f).convert('L').resize((135,240)),dtype=np.float32)
    if prev is not None:d.append(np.abs(a-prev).mean())
    prev=a
d=np.array(d);print(len(fs),'frames; isolated jumps:',[(round((i+1)/60,2),round(float(d[i]),1)) for i in range(1,len(d)-1) if d[i]>6 and d[i]>4*max(d[i-1],d[i+1])])
