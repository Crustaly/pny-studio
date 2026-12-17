from surface_job import *
import sys,json,base64
job=json.loads(sys.argv[1])
packet=json.loads(Path('result.json').read_text())
height=packet['height']
raw=trimesh.load('result.obj',process=False)
raw.apply_scale(UNIT/height)
mesh,values=adjust(raw,height,job.get('waist'),job.get('hip'))
if not mesh.is_volume or mesh.body_count!=1 or not np.isfinite(mesh.vertices).all():raise ValueError('Calibration failed')
fitted=['height']
for val,k in zip(values,['waist','hip']):
 if job.get(k):
  if abs(val-job[k])>.5:raise ValueError('Calibration did not converge')
  fitted.append(k)
def encode(v,t):return base64.b64encode(np.array(v,dtype=t).tobytes()).decode()
note='Tape inputs: '+', '.join(fitted)+'. Before fitting, the height-only surface measured '+str(packet['waist'])+' cm waist and '+str(packet['hip'])+' cm hip. Arm shape is regularized. Inner thighs, head, hands and feet are approximate.'
packet.update(waist=round(values[0],2),hip=round(values[1],2),note=note,V=encode(mesh.vertices,'<f4'),N=encode(mesh.vertex_normals,'<f4'),F=encode(mesh.faces,'<u4'))
Path('fitted.json').write_text(json.dumps(packet))
mesh.export('fitted.obj')

