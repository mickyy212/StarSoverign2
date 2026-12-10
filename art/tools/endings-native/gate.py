import numpy as np,glob,os,json
from PIL import Image
def load(p,to360=True):
    a=np.asarray(Image.open(p).convert('RGB')).astype(float)
    if a.shape[1]==720 and to360: a=a.reshape(200,2,360,2,3).mean((1,3))
    return a
def shift(A,B,r=4,box=None):
    if box: x0,y0,x1,y1=box;A=A[y0:y1,x0:x1];B=B[y0:y1,x0:x1]
    ga=A.mean(2);gb=B.mean(2)
    ea=np.abs(np.diff(ga,axis=0))[:, :-1]+np.abs(np.diff(ga,axis=1))[:-1]
    eb=np.abs(np.diff(gb,axis=0))[:, :-1]+np.abs(np.diff(gb,axis=1))[:-1]
    best=None
    for dy in range(-r,r+1):
        for dx in range(-r,r+1):
            a=ea[r:-r,r:-r];b=eb[r+dy:eb.shape[0]-r+dy,r+dx:eb.shape[1]-r+dx]
            e=np.abs(a-b).mean()
            if best is None or e<best[0]:best=(e,dx,dy)
    return best
res={}
boxes={'frame':None,'tree':(40,10,180,150),'ysk':(120,100,200,180),'kids':(200,120,340,190),'sky':(0,0,360,120)}
for p in sorted(glob.glob('/home/claude/out/before/*.png')):
    n=os.path.basename(p);A=load(p);B=load('/home/claude/out/after/'+n)
    res[n]={k:shift(A,B,box=v)[1:] for k,v in boxes.items()}
    res[n]['mad']=round(float(np.abs(A-B).mean()),2)
print(json.dumps(res,indent=0))
