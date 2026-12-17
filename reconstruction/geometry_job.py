import os
os.environ['OPENBLAS_NUM_THREADS']='2'
from pathlib import Path
import numpy as np,cv2 as cv
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation
from scipy.ndimage import gaussian_filter1d
cv.setNumThreads(3)
root=Path('fit-data')
def read(i):
 with np.load(root/f'{i:04d}.npz') as a:
  return a['l'],a['c'].squeeze()>0,a['p'].squeeze().astype('float32')/255.
def main_component(x):
 n,l,stats,c=cv.connectedComponentsWithStats(x.astype('uint8'))
 return (l==(1+np.argmax(stats[1:,4]))) if n>1 else x
def load(ids):
 land,m,p=map(np.stack,zip(*(read(i) for i in ids)))
 masks=np.array([main_component(a) for a in m])
 return land,masks,p
def project(P,pts):
 q=pts@P[:,:,:3].transpose(0,2,1)+P[:,None,:,3]
 return q[:,:,:2]/q[:,:,2:]
def tri(P,l):
 def point(v):
  w=np.maximum(0,v[:,3]-.35)
  def res(x):
   q=P[:,:,:3]@x+P[:,:,3]
   return ((q[:,:2]/q[:,2:]-v[:,:2])*w[:,None]).ravel()
  M=P[:,:2]-P[:,2:]*v[:,:2,None]
  a=(M*w[:,None,None]).reshape(-1,4)
  p=np.linalg.lstsq(a[:,:3],-a[:,3],rcond=None)[0]
  return least_squares(res,p,loss='soft_l1',f_scale=4).x
 return np.array([point(v) for v in l.transpose(1,0,2)])
def canonical(P,l,m,cm):
 joints=tri(P,l)
 sh=joints[11:13].mean(0); hip=joints[23:25].mean(0);ankle=joints[27:29].mean(0)
 y=sh-ankle;y/=np.linalg.norm(y)
 x=joints[11]-joints[12]+joints[23]-joints[24];x-=x.dot(y)*y;x/=np.linalg.norm(x)
 z=np.cross(x,y)
 if (joints[0]-sh)@z<0:x=-x;z=-z
 # Positive z faces the camera when viewed from the front.
 B=np.eye(4);B[:3,:3]=np.stack([x,y,z],axis=1);B[:3,3]=hip
 A=P@B
 ts=[]
 for a,mask in zip(A,m):
  ys=np.where(mask.sum(1)>=3)[0]
  if len(ys)<80 or ys.min()<4 or ys.max()>715:continue
  top,bottom=ys.min(),ys.max()
  ts.append([(v*a[2,3]-a[1,3])/(a[1,1]-v*a[2,1]) for v in [top,bottom]])
 print('scale views',len(ts))
 if len(ts)<10:raise ValueError("Too few full-length views")
 top,base=np.median(ts,axis=0)
 scale=(top-base)/cm
 B[:3,3]+=y*base;B[:3,:3]*=scale
 return P@B,(joints-B[:3,3])@B[:3,:3]/scale**2
def sfm(cm):
 import pycolmap as pc
 rs=[pc.Reconstruction(r) for r in (root/'recon').iterdir() if r.is_dir()]
 r=max(rs,key=lambda a:a.num_reg_images())
 print(r.summary())
 cams={}
 for a in r.images.values():
  if not a.has_pose:continue
  K=a.camera.calibration_matrix()
  cams[int(a.name.split('.')[0])]=K@a.cam_from_world().matrix()
 ids=np.array(sorted(cams));l,m,p=load(ids)
 P=np.stack([cams[i] for i in ids]);print('K',K)
 P,joints=canonical(P,l,m,cm)
 err=np.linalg.norm(project(P,joints)-l[:,:,:2],axis=-1)
 print('median px',np.median(err,axis=0).round(1),'joints',joints[[0,11,12,15,16,23,24,27,28]].round(1))
 np.savez(root/'poses.npz',P=P,j=joints,ids=ids)
