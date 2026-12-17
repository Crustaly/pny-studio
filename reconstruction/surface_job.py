from scipy.spatial import ConvexHull
from scipy.interpolate import PchipInterpolator
from geometry_job import *
from scipy import ndimage as ndi
import trimesh
from skimage.measure import marching_cubes
import time
def matrices():
 a=np.load(root/(os.getenv('POSES','poses')+'.npz'))
 return a['P'],a['ids'],a['j']
def coords(P,j,cm=161):
 origins=np.array([-np.linalg.solve(a[:,:3],a[:,3]) for a in P])
 theta=np.arctan2(origins[:,0],origins[:,2])
 return theta
def grid(cm,step):
 axes=[np.arange(-.46*cm,.46*cm,step),np.arange(-3,cm+4,step),np.arange(-.22*cm,.22*cm,step)]
 return axes,np.stack(np.meshgrid(*axes,indexing='ij'),-1).reshape(-1,3).astype('float32')
def components(vol):
 label,n=ndi.label(vol)
 if not n:return vol
 return label==(1+np.argmax(np.bincount(label.ravel())[1:]))
def generate(pts,P,m,p,inds,step=1.,blend=False):
 # Accumulate signed silhouette distances, excluding rays outside the image.
 sums=np.zeros((len(pts),4),np.float32)
 x,y,z=pts.T.copy()
 h,w=m.shape[1:]
 for count,i in enumerate(inds):
  r=P[i].astype('float32')
  d=x*r[2,0]+y*r[2,1]+z*r[2,2]+r[2,3]
  u=(x*r[0,0]+y*r[0,1]+z*r[0,2]+r[0,3])/d
  v=(x*r[1,0]+y*r[1,1]+z*r[1,2]+r[1,3])/d
  a,b=u.reshape(-1,1),v.reshape(-1,1)
  valid=(u>=2)&(u<w-2)&(v>=2)&(v<h-2)
  sums[:,0]+=valid
  pu=np.clip(u.astype('int32'),0,w-1);pv=np.clip(v.astype('int32'),0,h-1)
  for k,img in enumerate([m[i],p[i]>.5,(m[i]|(p[i]>.82))&(p[i]>.05)]):
   fg=main_component(img).astype('uint8')
   sample=fg[pv,pu]
   sums[:,k+1]+=sample*valid
 return sums[:,1:]/np.maximum(sums[:,:1],max(3,len(inds)*.33))
def fitmesh(axes,score,threshold,sigma=1.):
 shape=tuple(map(len,axes))
 s=score.reshape(shape)
 smooth=ndi.gaussian_filter(s,sigma)
 q=components(smooth>threshold)
 near=ndi.binary_dilation(q,iterations=2)
 smooth[~near]=0
 smooth[~q]=np.minimum(smooth[~q],threshold-.0001)
 smooth[[0,-1]]=0;smooth[:,[0,-1]]=0;smooth[:,:,[0,-1]]=0
 v,f,_,_=marching_cubes(smooth,threshold,allow_degenerate=False)
 v=v*(axes[0][1]-axes[0][0])+np.array([a[0] for a in axes])
 mesh=trimesh.Trimesh(v,f,process=False)
 if mesh.volume<0:mesh.invert()
 return mesh
def evalmesh(mesh,P,truth,test,scale=.5):
 # Rasterize surface projection at reduced resolution for comparison.
 v=mesh.vertices.astype('float32');f=mesh.faces
 out=[]
 for i in test:
  proj=project(P[i:i+1],v)[0]*scale
  mask=cv.resize(truth[i].astype('uint8'),None,fx=scale,fy=scale,interpolation=cv.INTER_NEAREST)
  u,w=mask.shape
  pix=np.round(proj).astype('int32')
  occ=np.zeros_like(mask)
  pix=pix[(pix[:,0]>=0)&(pix[:,0]<w)&(pix[:,1]>=0)&(pix[:,1]<u)]
  occ[pix[:,1],pix[:,0]]=1
  occ=cv.morphologyEx(occ,cv.MORPH_CLOSE,np.ones((5,5),np.uint8))
  out.append((occ&mask).sum()/max((occ|mask).sum(),1))
 return np.array(out)
def loops(mesh,y):
 v=mesh.vertices; f=mesh.faces
 yy=v[:,1]
 a=yy[f]
 ix=f[(a.min(1)<y)&(a.max(1)>=y)]
 if not len(ix):return []
 # Connect intersected edges of triangular faces
 ids={};links={};pts={}
 for tri in ix:
  pair=[]
  for i,j in zip(tri,tri[[1,2,0]]):
   if (yy[i]<y)==(yy[j]<y):continue
   k=(min(i,j),max(i,j))
   if k not in pts:pts[k]=(v[i]+(y-yy[i])/(yy[j]-yy[i])*(v[j]-v[i]))[[0,2]]
   pair.append(k)
  i,j=pair
  links.setdefault(i,[]).append(j);links.setdefault(j,[]).append(i)
 paths=[]
 while links:
  k=next(iter(links));p=[]
  while k in links:
   p.append(pts[k]);ns=links.pop(k);k=ns[0] if ns[0] in links else ns[1]
  if len(p)>5:
   a=np.array(p)
   try:per=ConvexHull(a).area
   except:continue
   paths.append((per,a.mean(0),a))
 return sorted(paths,key=lambda a:-a[0])
def report_unused(mesh):
 for y in [112,105,101,99,97,95,93,91,89,87,85,83,81,79,77,75,73,71,69,67,65,62,60,51,38,25,10]:
  print(y,[(round(p,1),round(float(c[0]),1))for p,c,_ in loops(mesh,y+.001) if p>9][:4])
def torso(mesh,y):
 sel=[a for a in loops(mesh,y) if abs(a[1][0])<9 and a[0]>45]
 if not sel:raise ValueError('No isolated torso at '+str(y))
 return sel[0]
def adjust(mesh,height,waist,hip):
 cm=UNIT
 mesh=mesh.copy()
 m=mesh.vertices
 # Rescale the vertical extent and preserve the recovered transverse dimensions.
 m[:,1]=(m[:,1]-m[:,1].min())*cm/np.ptp(m[:,1])
 def measure(ys,choice):
  data=[]
  for y in ys:
   try:
    p,c,a=torso(mesh,y)
    if np.ptp(a[:,0])<cm*.34:data.append((p,y))
   except ValueError:pass
  return choice(data)
 w,wy=measure(np.arange(cm*.585,cm*.63,.6),min)
 h,hy=measure(np.arange(cm*.46,cm*.54,.6),max)
 print('raw',w,wy,h,hy,flush=True)
 waist=waist*cm/height if waist else w
 hip=hip*cm/height if hip else h
 if max(abs(waist/w-1),abs(hip/h-1))>.27:raise ValueError("Tape disagrees with recovered body")
 for _ in range(3):
  w,wc,wa=torso(mesh,wy);h,hc,ha=torso(mesh,hy)
  y=m[:,1]
  t=PchipInterpolator([hy-11,hy-8,hy,wy,wy+14,wy+17],[1,1,hip/h,waist/w,1,1])(np.clip(y,hy-8,wy+14))
  # Smoothly reduce displacement to zero outside the torso.
  wt=np.clip((24-abs(m[:,0]))/5,0,1)
  wt=wt*wt*(3-2*wt)
  for dim,k in [(0,0),(2,1)]:
   cen=np.interp(y,[hy,wy],[(ha[:,k].min()+ha[:,k].max())/2,(wa[:,k].min()+wa[:,k].max())/2])
   m[:,dim]+=wt*(m[:,dim]-cen)*(t-1)
 print('fitted',torso(mesh,wy)[0],torso(mesh,hy)[0],flush=True)
 values=[torso(mesh,y)[0]*height/cm for y in (wy,hy)]
 mesh.apply_scale(height/cm)
 return mesh,values
def make(height,waist,hip,method=1,t=.89,style=1):
 data=np.load(root/'trials.npz')
 axes=[np.arange(-.46*UNIT,.46*UNIT,1.05),np.arange(-3,(UNIT+4),1.05),np.arange(-.22*UNIT,.22*UNIT,1.05)]
 fineaxes=[np.linspace(v[0],v[-1],2*len(v)-1) for v in axes]
 shape=tuple(map(len,axes))
 def upscale(x):
  return ndi.zoom(x.reshape(shape),[len(b)/len(a) for a,b in zip(axes,fineaxes)],order=1)
 fine=np.load(root/'fine.npz')
 coeff=np.array([0,.68,.32]) if method==1 else np.array([.4,.15,.45])
 s=upscale((data['s']@coeff).astype('float32'))
 ind=tuple(fine['ind'])
 s[ind]=fine['base']@coeff
 x,y,z=np.ix_(*[a.astype('float32') for a in fineaxes])
 # Adapt extremity agreement for hand and foot motion.
 s+=.11*np.clip((abs(x)-34)/15,0,1)
 s+=.36*np.clip((19-y)/15,0,1)
 s-=.072*np.clip((y-138)/10,0,1)*np.clip((-z-5)/6,0,1)
 # Infer an inner-leg division only above the visible gap. Limit its height
 # using the recovered hip joint height and interpolate local medial curvature.
 if style:
  joints=np.load(root/'poses.npz')['j']
  hp=joints[23:25].mean(0);knee=joints[25:27].mean(0)
  split=hp[1]-.4*(hp[1]-knee[1])
  mid=hp[0]+(knee[0]-hp[0])*np.clip((hp[1]-y)/(hp[1]-knee[1]),0,1)
  center=hp[2]+(knee[2]-hp[2])*np.clip((hp[1]-y)/(hp[1]-knee[1]),0,1)
  gap=1.28+.032*(z-center)**2
  section=(abs(x-mid)-gap)/2.8
  roof=(y-split)/2+.085*(x-mid)**2-.012*(z-center)**2
  divide=.5*(roof+section+np.sqrt((roof-section)**2+.25))
  d=(y>50)&(y<split+14)&(np.abs(x)<13)
  s=np.where(d,np.minimum(s,t+divide*.12),s)
 mesh=fitmesh(fineaxes,s.ravel(),t,1.65)
 trimesh.smoothing.filter_taubin(mesh,lamb=.48,nu=.49,iterations=16)
 print('pre-height',mesh.bounds,flush=True)
 if np.ptp(mesh.vertices[:,1])<.9*UNIT:raise ValueError("Incomplete body")
 lo=mesh.bounds[0,1]
 span=mesh.extents[1]
 mesh,values=adjust(mesh,height,waist,hip)
 from arm_shape import refine_arms
 joints=np.load(root/'poses.npz')['j'].copy()
 joints[:,1]=(joints[:,1]-lo)*UNIT/span
 mesh=refine_arms(mesh,joints*(height/UNIT))
 print('shape',mesh.extents,mesh.is_volume,len(mesh.faces),mesh.body_count,flush=True)
 return mesh,values

UNIT=170.0

