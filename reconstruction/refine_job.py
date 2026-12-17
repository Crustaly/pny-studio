from surface_job import *
P,ids,j=matrices()
if len(ids)<24:raise ValueError("Few camera poses")
l,m,p=load(ids)
angles=coords(P,j)
if np.max(np.diff(np.r_[np.sort(angles),np.min(angles)+2*np.pi]))>1.35:raise ValueError("Incomplete circle")
valid=np.where((l[:,11,3]>.25)&(l[:,12,3]>.25))[0]
if len(valid)<20:raise ValueError("Unstable pose")
test=valid[3::5]
a,pts=grid(UNIT,1.05)
s=generate(pts,P,m,p,np.setdiff1d(valid,test))
np.savez(root/'trials.npz',s=s,test=test)
data=np.load(root/'trials.npz')
axes=[np.arange(-.46*UNIT,.46*UNIT,1.05),np.arange(-3,(UNIT+4),1.05),np.arange(-.22*UNIT,.22*UNIT,1.05)]
shape=tuple(map(len,axes))
fineaxes=[np.linspace(v[0],v[-1],2*len(v)-1) for v in axes]
def upscale(x):
 return ndi.zoom(x.reshape(shape),[len(b)/len(a) for a,b in zip(axes,fineaxes)],order=1)
fineaxes=[np.linspace(v[0],v[-1],len(b)) for v,b in zip(axes,fineaxes)]
s=upscale(data['s'].max(1))
ind=np.where((s>.54)&(s<1.001)&(upscale(data['s'].min(1))<.998))
pts=np.stack([a[i] for a,i in zip(fineaxes,ind)],1).astype('float32')
print('fine samples',len(pts),flush=True)
base=np.zeros((len(pts),3),np.float32)
for i in range(0,len(pts),400000):
 base[i:i+400000]=generate(pts[i:i+400000],P,m,p,np.setdiff1d(valid,test))
 print(i,flush=True)
np.savez(root/'fine.npz',ind=np.array(ind),base=base)

