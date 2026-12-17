from surface_job import *
import base64,sys,json,urllib.parse
job=json.loads(sys.argv[1])
meta=json.loads(Path('meta.json').read_text())
height=float(job.get('height') or meta['cm'])
waist,hip=job.get('waist'),job.get('hip')
P,ids,j=matrices()
test=np.load(root/'trials.npz')['test']
l,m,p=load(ids)
best=None
for method,t in [(1,.89),(1,.84),(2,.88),(1,.93)]:
 try:
  mesh,values=make(height,waist,hip,method,t)
  mesh.remove_unreferenced_vertices()
  if not mesh.is_volume or mesh.body_count!=1 or not np.isfinite(mesh.vertices).all():continue
  v=mesh.vertices*UNIT/height
  from scipy.spatial import cKDTree
  errors=cKDTree(v).query(j[[13,14,15,16,25,26,27,28]])[0]
  raw=mesh.copy()
  raw.apply_scale(UNIT/height)
  iou=evalmesh(raw,P,m,test).mean()
  print(method,t,values,iou,errors)
  if not iou>.57 or max(errors)>14:continue
  score=iou-.002*errors.mean()
  if best is None or score>best[0]:best=(score,mesh,values)
 except (ValueError,RuntimeError) as e:print(e)
if not best:raise ValueError('Could not confirm arms, legs and full body alignment')
_,mesh,(w,h)=best
def encode(v,t):return base64.b64encode(np.array(v,dtype=t).tobytes()).decode()
fitted=['height']+(['waist'] if waist else [])+(['hip'] if hip else [])
packet=dict(title=urllib.parse.unquote(meta['name']),height=height,waist=round(w,2),hip=round(h,2),note='Tape inputs: '+', '.join(fitted)+'. Other dimensions are estimates. Arm shape is regularized. Inner thighs, head, hands and feet are approximate. '+str(len(ids))+' camera views aligned.',V=encode(mesh.vertices,'<f4'),N=encode(mesh.vertex_normals,'<f4'),F=encode(mesh.faces,'<u4'))
Path('result.json').write_text(json.dumps(packet))
mesh.export('result.obj')


