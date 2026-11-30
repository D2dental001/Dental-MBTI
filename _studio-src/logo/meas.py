from PIL import Image
import numpy as np,sys
im=np.array(Image.open(sys.argv[1]).convert('RGBA')).astype(int);a=im[...,3]>100
cols=np.where(a.any(0))[0];segs=[];s=cols[0];p=cols[0]
for c in cols[1:]:
    if c-p>6: segs.append((s,p)); s=c
    p=c
segs.append((s,p))
r=[]
for x0,x1 in segs:
    rows=np.where(a[:,x0:x1+1].any(1))[0]; r.append((rows[0],rows[-1]))
g=r[0];e=r[1];h=r[3:]
gc=(g[0]+g[1])/2;gh=g[1]-g[0]
print('globe',gh,'e h%',round((e[1]-e[0])/gh,2),'e c',round(((e[0]+e[1])/2-gc)/gh,3),'hangul h%',round((max(x[1] for x in h)-min(x[0] for x in h))/gh,2),'hc',round(((min(x[0] for x in h)+max(x[1] for x in h))/2-gc)/gh,3))
