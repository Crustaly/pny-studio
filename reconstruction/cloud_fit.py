import modal,os
from pathlib import Path
app=modal.App('pny-reconstruction')
base=modal.Image.debian_slim(python_version='3.12')
files=['arm_shape.py','pny_worker.py','solve_job.py','geometry_job.py','segment_job.py','cameras.py','surface_job.py','refine_job.py','result_job.py','calibrate_job.py','segment.tflite','pose.task']
image=base.apt_install('libgl1','libglib2.0-0','libgomp1','libportaudio2').pip_install('pycolmap==4.2.1','mediapipe==0.10.32','numpy<2.4','scipy','trimesh','scikit-image','opencv-python-headless<4.13')
for f in files:image=image.add_local_file(f,'/root/'+f)
secret=modal.Secret.from_name('pny-private-studio')
@app.function(image=image,secrets=[secret],cpu=4,memory=8192,timeout=3300,max_containers=1,scaledown_window=2)
def build():
 import sys
 sys.path.insert(0,'/root')
 import pny_worker
 pny_worker.runqueue()
@app.function(image=base.pip_install('fastapi[standard]'),secrets=[modal.Secret.from_name('pny-wake')],scaledown_window=2)
@modal.fastapi_endpoint(method='POST')
def wake(data:dict):
 import hmac
 if not hmac.compare_digest(str(data.get('key','')),os.environ['PNY_WAKE']):return {'accepted':False}
 build.spawn()
 return {'accepted':True}

