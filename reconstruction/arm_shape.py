import numpy as np
from scipy.ndimage import gaussian_filter1d
def refine_arms(mesh,j):
 # Smooth the excessive long axis of sleeve cross sections. Leave the
 # narrow axis intact and fade the adjustment before the hand and shoulder.
 out=mesh.copy()
 v=out.vertices
 for start,end in [(11,15),(12,16)]:
  axis=j[end]-j[start];length=np.linalg.norm(axis)
  if length<.16*mesh.extents[1]:continue
  axis/=length
  b=np.cross(axis,[0.,0.,1.]);b/=np.linalg.norm(b)
  C=np.stack([b,np.cross(axis,b)],1)
  t=(v-j[start])@axis/length
  xy=(v-j[start])@C
  radius=mesh.extents[1]*.084
  ix=(np.linalg.norm(xy,axis=1)<radius)&(np.sign(j[end,0])*v[:,0]>abs(j[start,0])+.018*mesh.extents[1])
  us=np.linspace(.24,1.12,32)
  samples=[]
  for u in us:
   a=xy[ix&(abs(t-u)<.036)]
   if len(a)<30:continue
   _,U=np.linalg.eigh(np.cov(a.T))
   lo,hi=np.percentile(a@U,[1,99],axis=0)
   narrow,wide=hi-lo
   if narrow<=0 or wide>2.2*radius:continue
   A=np.outer(U[:,1],U[:,1])*np.clip(1-1.27*narrow/wide,0,.37)
   samples.append([u,*((hi+lo)/2@U.T),*A.ravel()])
  if len(samples)<10:continue
  z=np.asarray(samples)
  at=t[ix]
  values=np.stack([np.interp(at,z[:,0],gaussian_filter1d(col,1.8)) for col in z[:,1:].T],axis=1)
  def fade(f):
   f=np.clip(f,0,1)
   return f*f*(3-2*f)
  weight=fade((at-.16)/.23)*fade((1.15-at)/.21)*fade((radius-np.linalg.norm(xy[ix],axis=1))/(.25*radius))
  weight*=fade((np.abs(v[ix,0])-abs(j[start,0])-.018*mesh.extents[1])/(mesh.extents[1]*.04))
  d=np.einsum('nij,nj->ni',values[:,2:].reshape(-1,2,2),xy[ix]-values[:,:2])
  v[ix]-=(d*weight[:,None])@C.T
 if not out.is_volume or out.body_count!=1 or not np.isfinite(v).all():return mesh
 return out
