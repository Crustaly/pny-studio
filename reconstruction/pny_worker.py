import os,json,urllib.request as req,urllib.parse as parse,sys,time
from pathlib import Path
HOST=os.environ['PNY_STUDIO_URL'].rstrip('/')
class NoRedirect(req.HTTPRedirectHandler):
 def redirect_request(self,*args):return None
client=req.build_opener(NoRedirect)
def api(path,data=None,raw=False):
 r=req.Request(HOST+path,headers={'OAI-Sites-Authorization':'Bearer '+os.environ['PNY_API_TOKEN'],'X-PNY':'1'},data=json.dumps(data).encode() if data is not None else None,method='PUT' if data is not None else 'GET')
 if path.startswith('/jobs/') and data is None:
  import hmac,hashlib
  signature=hmac.new(os.environ['PNY_API_TOKEN'].encode(),b'PNY-wake-v1',hashlib.sha256).hexdigest()
  r.add_header('X-PNY-Worker',signature)
 with client.open(r,timeout=45) as response:
  return response.read() if raw else json.load(response)
import subprocess,zipfile,concurrent.futures as cf,shutil,re,tempfile
BASE=Path(__file__).resolve().parent
def prepare(folder,sid,count):
 a=api('/api')
 meta=next(x for x in a if x['k']==sid+'/meta')
 source=meta.get('source',sid)
 frames=sorted([x for x in a if x['k'].startswith(source+'/0-ab150000-')],key=lambda x:(x['t'],x['k']))
 if len(frames)!=count:raise ValueError('Frame count changed')
 meta=next(x for x in a if x['k']==sid+'/meta')
 (folder/'meta.json').write_text(json.dumps(meta))
 n=min(count,101)
 def get(i):
  path=frames[round(i*(count-1)/(n-1))]['k']
  for retry in range(4):
   try:
    b=api('/api/'+path,raw=True)
    if b[:2]!=bytes([255,216]):raise ValueError('Frame missing')
    return b
   except Exception:
    if retry==3:raise
    time.sleep(2)
 with cf.ThreadPoolExecutor(8) as pool,zipfile.ZipFile(folder/'frames.zip','w') as z:
  for i,b in enumerate(pool.map(get,range(n))):
   z.writestr(f'frame-{i:05d}.jpg',b)
   if i%20==0:print(i,'loaded')
def stage(folder,name,*args):
 cmd=[sys.executable,'-u',str(BASE/(name+'.py')),*args]
 with open(folder/(name+'.log'),'w') as log:
  subprocess.run(cmd,cwd=folder,stdout=log,stderr=subprocess.STDOUT,check=True,timeout=1500,env={k:v for k,v in os.environ.items() if k!='PNY_API_TOKEN'})
def process(folder,sid,job,progress=print):
 progress('Loading views')
 prepare(folder,sid,job['count'])
 for name in ['pose.task','segment.tflite']:shutil.copy(BASE/name,folder/name)
 for name,msg in [('segment_job','Separating the person'),('cameras','Aligning cameras'),('solve_job','Checking the full circle'),('refine_job','Building the surface'),('result_job','Checking the fit')]:
  progress(msg)
  stage(folder,name,json.dumps({'height':job.get('height')}))
 if job.get('waist') or job.get('hip'):
  progress('Applying tape measurements')
  stage(folder,'calibrate_job',json.dumps(job))
  return json.loads((folder/'fitted.json').read_text())
 return json.loads((folder/'result.json').read_text())
def runqueue():
 for sid in api('/jobs'):
  if not re.fullmatch(r'f150[a-f0-9-]{32}',sid):continue
  url='/jobs/'+sid
  job=api(url)
  if not job or job.get('ready') or job.get('failed'):continue
  def progress(phase,**more):
   print(phase,flush=True)
   return api(url,dict(ticket=job['ticket'],phase=phase,**more))
  try:progress('Starting',claim=True)
  except req.HTTPError as e:
   if e.code==409:continue
   raise
  try:
   with tempfile.TemporaryDirectory(prefix='pny-fit-') as d:
    packet=process(Path(d),sid,job,progress)
    progress('Saving model')
    if (Path(d)/'fitted.json').exists():
     try:api('/estimate/'+sid,json.loads((Path(d)/'result.json').read_text()))
     except req.HTTPError as ex:
      if ex.code!=403:raise
    api('/fitted/'+sid,packet)
    progress('Complete')
  except Exception as e:
   print(type(e).__name__)
   step=Path(e.cmd[2]).stem if isinstance(e,subprocess.CalledProcessError) else ''
   why={'cameras':'Camera alignment failed. Check room detail and overlap.','solve_job':'Too few linked full-length views.','refine_job':'Could not verify a complete circle.','result_job':'The full body or measurements could not be verified.'}.get(step,'Processing interrupted. Check sync and retry.')
   progress(why,failed=True)
