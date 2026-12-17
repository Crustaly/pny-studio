const fitViewer="<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content=\"width=device-width, initial-scale=1, viewport-fit=cover\"><title>__TITLE__ · PNY Studio</title>\n<style>\n*{box-sizing:border-box}body{margin:0;background:#f7f5ef;color:#1c231f;font:16px/1.45 system-ui,sans-serif}main{max-width:1000px;margin:auto;padding:22px}header,nav{display:flex;align-items:center;justify-content:space-between;gap:6px}header{padding-bottom:15px;border-bottom:1px solid #d0cec7;letter-spacing:1px}header b{font:26px Georgia;letter-spacing:5px}section{display:grid;grid-template-columns:1.3fr 1fr;gap:40px;align-items:center;padding-top:22px}article{border-radius:24px;background:radial-gradient(ellipse at 48% 43%,#31433f,#0c1b19 86%);color:#d0ded9;padding:10px;text-align:center}canvas{width:100%;height:min(68vh,680px);display:block;touch-action:none;cursor:grab}nav{padding:10px}button{font:inherit;padding:10px 15px;border-radius:28px;border:1px solid #65716b;color:inherit;background:transparent;cursor:pointer}button:active,button.active{color:#152521;background:#e5f0e7}aside button{background:#1a2723;color:white;width:100%}h1{font:52px Georgia;margin:8px 0}small{letter-spacing:2px;text-transform:uppercase;font-size:11px}p{color:#505955}ul{padding:0;list-style:none}li{padding:10px 0;border-bottom:1px solid #dad8d0}li b{float:right;font-variant-numeric:tabular-nums}#warn{color:#f4cc9c}\n@media(max-width:680px){main{padding:12px}section{display:block;padding-top:12px}canvas{height:53svh}aside{padding:16px 6px}h1{font-size:38px}nav button{padding:8px 12px}}\n</style>\n<main><header><a href=\"/\" style=\"color:inherit;text-decoration:none\"><b>PNY</b> / My scans</a><small>Fitting studio &nbsp; / &nbsp; 01</small></header>\n<section><article><canvas aria-label=\"Rotatable reconstruction of __TITLE__\"></canvas><div id=warn></div><small>Drag to turn</small><nav><button onclick=\"view(0)\">Front</button><button onclick=\"view(1.571)\">Side</button><button onclick=\"view(3.142)\">Back</button><button id=dots onclick=\"dots=!dots;this.classList.toggle('active',dots);draw()\">Dots</button></nav></article>\n<aside><small>Experimental draft / __MODE__</small><h1>__TITLE__</h1><p>__METHOD__</p>\n<ul><li>Height<b>__HEIGHT__ cm</b></li><li>Natural waist<b>__WAIST__ cm</b></li><li>Full hip<b>__HIP__ cm</b></li></ul>\n<details><summary>Fit details</summary><p>__RESULT__</p><p>Check scale in CLO before cutting fabric.</p></details>\n<button onclick=\"save()\">Download OBJ · cm</button></aside></section></main>\n<script>\nconst unpack=(s,T)=>new T(Uint8Array.from(atob(s),x=>x.charCodeAt(0)).buffer)\nconst v=unpack('__V__',Float32Array),n=unpack('__N__',Float32Array),f=unpack('__F__',Uint32Array)\nfunction save(){let out=['# PNY fitting draft, centimetres, Y up'];for(let i=0;i<v.length;i+=3)out.push('v '+v[i]+' '+v[i+1]+' '+v[i+2]);for(let i=0;i<f.length;i+=3)out.push('f '+(1+f[i])+' '+(1+f[i+1])+' '+(1+f[i+2]));let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([out.join('\\n')],{type:'text/plain'}));a.download='PNY___MODE__.obj'.replace(' ','_');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}\nconst c=document.querySelector('canvas'),g=c.getContext('webgl2',{antialias:true})\nlet angle=.22,dots=false,last=null\nfunction view(a){angle=a;draw()}\nif(!g)document.querySelector('#warn').textContent='Open in a WebGL 2 browser to rotate.'\nelse{\nconst pr=g.createProgram()\nfunction shader(type,src){let sh=g.createShader(type);g.shaderSource(sh,src);g.compileShader(sh);if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(sh));g.attachShader(pr,sh)}\nshader(g.VERTEX_SHADER,`#version 300 es\nin vec3 pos;in vec3 norm;out vec3 normal;uniform float angle;uniform vec2 scale;\nvoid main(){float s=sin(angle),c=cos(angle);mat3 r=mat3(c,0.,-s,0.,1.,0.,s,0.,c);vec3 p=r*(pos-vec3(0.,__HALF__,0.));normal=r*norm;gl_Position=vec4(p.xy*scale,-p.z/130.,1.);gl_PointSize=2.5;}`)\nshader(g.FRAGMENT_SHADER,`#version 300 es\nprecision highp float;in vec3 normal;out vec4 color;uniform bool dots;\nvoid main(){vec3 n=normalize(normal);float d=.52+.38*dot(n,normalize(vec3(-.55,.7,.8)))+.11*max(0.,n.x);color=vec4(dots?vec3(.55,1.,.78):vec3(1.,.968,.91)*d,1.);}`)\ng.linkProgram(pr);g.useProgram(pr)\nfunction bind(name,data){let i=g.getAttribLocation(pr,name);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,data,g.STATIC_DRAW);g.enableVertexAttribArray(i);g.vertexAttribPointer(i,3,g.FLOAT,false,0,0)}\nbind('pos',v);bind('norm',n);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,f,g.STATIC_DRAW);g.enable(g.DEPTH_TEST)\nwindow.draw=()=>{g.viewport(0,0,c.width,c.height);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.uniform1f(g.getUniformLocation(pr,'angle'),angle);g.uniform1i(g.getUniformLocation(pr,'dots'),dots);let k=Math.min(c.height/__VS__,c.width/__HS__);g.uniform2f(g.getUniformLocation(pr,'scale'),k/c.width,k/c.height);if(dots)g.drawArrays(g.POINTS,0,v.length/3);else g.drawElements(g.TRIANGLES,f.length,g.UNSIGNED_INT,0)}\nc.onpointerdown=e=>{last=e.clientX;c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(last!==null){angle+=(e.clientX-last)*.016;last=e.clientX;draw()}};c.onpointerup=c.onpointercancel=()=>last=null\nnew ResizeObserver(()=>{c.width=c.clientWidth*2;c.height=c.clientHeight*2;draw()}).observe(c)\n}\n</script></html>\n"
export default {async fetch(req,env){
const path=new URL(req.url).pathname, bucket=env.BUCKET
const out=(body,type='application/json',status=200)=>new Response(body,{status,headers:{'content-type':type,'cache-control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}})
if(path==='/floor-kit.pdf')return out(Uint8Array.from(atob('JVBERi0xLjMKJZOMi54gUmVwb3J0TGFiIEdlbmVyYXRlZCBQREYgZG9jdW1lbnQgKG9wZW5zb3VyY2UpCjEgMCBvYmoKPDwKL0YxIDIgMCBSIC9GMiAzIDAgUiAvRjMgNCAwIFIKPj4KZW5kb2JqCjIgMCBvYmoKPDwKL0Jhc2VGb250IC9IZWx2ZXRpY2EgL0VuY29kaW5nIC9XaW5BbnNpRW5jb2RpbmcgL05hbWUgL0YxIC9TdWJ0eXBlIC9UeXBlMSAvVHlwZSAvRm9udAo+PgplbmRvYmoKMyAwIG9iago8PAovQmFzZUZvbnQgL1RpbWVzLVJvbWFuIC9FbmNvZGluZyAvV2luQW5zaUVuY29kaW5nIC9OYW1lIC9GMiAvU3VidHlwZSAvVHlwZTEgL1R5cGUgL0ZvbnQKPj4KZW5kb2JqCjQgMCBvYmoKPDwKL0Jhc2VGb250IC9IZWx2ZXRpY2EtQm9sZCAvRW5jb2RpbmcgL1dpbkFuc2lFbmNvZGluZyAvTmFtZSAvRjMgL1N1YnR5cGUgL1R5cGUxIC9UeXBlIC9Gb250Cj4+CmVuZG9iago1IDAgb2JqCjw8Ci9Db250ZW50cyAxMiAwIFIgL01lZGlhQm94IFsgMCAwIDYxMiA3OTIgXSAvUGFyZW50IDExIDAgUiAvUmVzb3VyY2VzIDw8Ci9Gb250IDEgMCBSIC9Qcm9jU2V0IFsgL1BERiAvVGV4dCAvSW1hZ2VCIC9JbWFnZUMgL0ltYWdlSSBdCj4+IC9Sb3RhdGUgMCAvVHJhbnMgPDwKCj4+IAogIC9UeXBlIC9QYWdlCj4+CmVuZG9iago2IDAgb2JqCjw8Ci9Db250ZW50cyAxMyAwIFIgL01lZGlhQm94IFsgMCAwIDYxMiA3OTIgXSAvUGFyZW50IDExIDAgUiAvUmVzb3VyY2VzIDw8Ci9Gb250IDEgMCBSIC9Qcm9jU2V0IFsgL1BERiAvVGV4dCAvSW1hZ2VCIC9JbWFnZUMgL0ltYWdlSSBdCj4+IC9Sb3RhdGUgMCAvVHJhbnMgPDwKCj4+IAogIC9UeXBlIC9QYWdlCj4+CmVuZG9iago3IDAgb2JqCjw8Ci9Db250ZW50cyAxNCAwIFIgL01lZGlhQm94IFsgMCAwIDYxMiA3OTIgXSAvUGFyZW50IDExIDAgUiAvUmVzb3VyY2VzIDw8Ci9Gb250IDEgMCBSIC9Qcm9jU2V0IFsgL1BERiAvVGV4dCAvSW1hZ2VCIC9JbWFnZUMgL0ltYWdlSSBdCj4+IC9Sb3RhdGUgMCAvVHJhbnMgPDwKCj4+IAogIC9UeXBlIC9QYWdlCj4+CmVuZG9iago4IDAgb2JqCjw8Ci9Db250ZW50cyAxNSAwIFIgL01lZGlhQm94IFsgMCAwIDYxMiA3OTIgXSAvUGFyZW50IDExIDAgUiAvUmVzb3VyY2VzIDw8Ci9Gb250IDEgMCBSIC9Qcm9jU2V0IFsgL1BERiAvVGV4dCAvSW1hZ2VCIC9JbWFnZUMgL0ltYWdlSSBdCj4+IC9Sb3RhdGUgMCAvVHJhbnMgPDwKCj4+IAogIC9UeXBlIC9QYWdlCj4+CmVuZG9iago5IDAgb2JqCjw8Ci9QYWdlTW9kZSAvVXNlTm9uZSAvUGFnZXMgMTEgMCBSIC9UeXBlIC9DYXRhbG9nCj4+CmVuZG9iagoxMCAwIG9iago8PAovQXV0aG9yIChhbm9ueW1vdXMpIC9DcmVhdGlvbkRhdGUgKEQ6MjAyNjEyMTcxMTA0MTktMDUnMDAnKSAvQ3JlYXRvciAoYW5vbnltb3VzKSAvS2V5d29yZHMgKCkgL01vZERhdGUgKEQ6MjAyNjEyMTcxMTA0MTktMDUnMDAnKSAvUHJvZHVjZXIgKFJlcG9ydExhYiBQREYgTGlicmFyeSAtIFwob3BlbnNvdXJjZVwpKSAKICAvU3ViamVjdCAodW5zcGVjaWZpZWQpIC9UaXRsZSAoUE5ZIFwyMDAgQ2FtZXJhIGNhbGlicmF0aW9uKSAvVHJhcHBlZCAvRmFsc2UKPj4KZW5kb2JqCjExIDAgb2JqCjw8Ci9Db3VudCA0IC9LaWRzIFsgNSAwIFIgNiAwIFIgNyAwIFIgOCAwIFIgXSAvVHlwZSAvUGFnZXMKPj4KZW5kb2JqCjEyIDAgb2JqCjw8Ci9GaWx0ZXIgWyAvQVNDSUk4NURlY29kZSAvRmxhdGVEZWNvZGUgXSAvTGVuZ3RoIDU1Nwo+PgpzdHJlYW0KR2FzYWxiRHQoKyZBNj1qZS0tLlovJEMlPypkOENuIV5dR0kkUEY4PkZaJzlgSmBHLGBNMyJTJVJAT1g8JjdXY0xQaEstblhnLnIpLS9yOCpecF8sKV1tdTNDKU1qJW1XOD9LLVs+RERITVJZLiVcMltCXiFrQl5Wb20kO2tyQztQMC1MU0BIOmprV1BGbEtzVUopWlUzOGY7b19dKUUlUClHX25LIWdAXWMqbi9hTklZUV9GbXFDTS9fbV1pVmY/U1RYJzVIPkJWcUZDOEBfV2VCLl1TUS1rUlVPUl87YURrVmEmJEU3NFM2TDpPXiw/LmdmLjw8LjBddEM3SSlaMTNqQSI2JCdILTJKS11MXGcxN3Q4Z3RJOzY4NVJiIkBYNShRKE5dSFYrJU86WltcY0JhXVkmJUNhRGZYQXQ4UDRPYD8obDRtYldkalk/T2s1I3VgTTFeTT5eUlJmYCNCSGtGVjc1TkFSVURGcl0ia2w9X3JXNy9DWF5TX1QlNjtWQCI6K09XNClaKiZnTC5NZGdKM3I9MmFcO1NVZ3RPbFxuO2dRYmJQL0twJihJaGwsYzFwTWU6YSliY05WXGdyPSlZTkVoMlM9LjpASHFzY1xwRnNJa0M/KzYzNTgjbDZhMGJcWUpyZXNFMSt1QXIlQyk0QnAqZC1yT25oLigiOzNxS2pUbmMublRjOmleVSZnNV9EQmxUJEdqbGs5Y0s3c1M7QG89aTsxJk9Hfj5lbmRzdHJlYW0KZW5kb2JqCjEzIDAgb2JqCjw8Ci9GaWx0ZXIgWyAvQVNDSUk4NURlY29kZSAvRmxhdGVEZWNvZGUgXSAvTGVuZ3RoIDU2NAo+PgpzdHJlYW0KR2FzYWw5NWk8NihxZj1AUWpYTytRMFVxSDUnQD1JSi5QViI2L2w/T0Ircj5vYS9dcGY1RyQzWEZNIzxpOEpITSxxRTRCJilATE0xNzMmP0xmVHMlWChEJTNqJT9banRqWkMrKDJqJ0cnT11UTF4wLEJDRCs7WXItTy1ec0ZJbWVPIWlqYURqbmRFVUBQS21iPFBFJiYuQV5vRCVsNzYsT0NIVGA6VF5VSUJuVVA9aSM9JCpHYl1oUVNtLDhuQWZjMCwvQD5FInRlZXJYQy5XTylMOC80Iyc7dE5TRUFFYE9QYDcjZ3VQKXI8OWpIRXFxY0FGcSZSYkVmbmUnOXQ7LlsvMm89ayRMbGcqYVJPN3VOJG1SP2cvXy4wU1snLVJkQ3NYOEVoVChDYTInPj5vXi48JyI1YDdhOjFWcy9UMkNWLjwjc2RTIz9HQy82dWBcVVlGK3Mva0I7MFFhcl48IWt0MTphbV9FTDZFbG0yQkBKVmBePV9FIWNxcDZiQWMnODh0J1tTJVRzX0VoRSQmUDZOI3RhSFVFOEwkclBySFAnTkZxU207VVpPOGJMJW86cFlILTRBOkZXNWxUaGdmUjM4WHVrW0lPaXFcRy5tIWxQNTxeNz5OPi0sQ1dXbVBBOEEyYUZHKEwjOkBFKWd0TTpxPStEVSpYWTRTbXE3amRLRmFVMFVzOEwpRCVQTE5XcV5NQE89JEU+dUc/X2gvSi0zTGFNX2tEJVhlIkMqQV1dKX4+ZW5kc3RyZWFtCmVuZG9iagoxNCAwIG9iago8PAovRmlsdGVyIFsgL0FTQ0lJODVEZWNvZGUgL0ZsYXRlRGVjb2RlIF0gL0xlbmd0aCA1NjUKPj4Kc3RyZWFtCkdhdCR0YkFQZmAnXSUpOlMuLSs1LmJCX0RRZ0wjVDVSPUBCK0wqWiMxQzwscmozXC1oTzY+NVxIKmpBRCcjaFJGXGojOmBsV2FIY1k2XHBzIU9pNjhtZmVBNDsqZFQkNkxiKkZNSC5HPDw1O0xXTmYwO0woLl5sU1U7UF9dKyRbWS1mM3FybFRfTzkkbyNTL11KKWxfX0VaJyxpbUVkcklBbENlTnEqajIjW0ROTDdkLkQ0LWhXXloybSpOVCEjKltOZTI+bWBVbVlvXV85Tj5RMmw0R1BIT042U1k7M1tgbV9aP1oiX0JoVyNyWSg/YWkxK0FIYUUiOkY2b2hbI1I4ZiMqImtLP1g+WiU5Z2cnbydjUC1bOjAkKTEqSVk0O2okbSEiX2RLKU1BYWxCUSlaU0ZWUEJUamo8XFUkLD5EJio6UT1TOz4sPWQqJnU/VClVMD5iJCFaIT5UUzhaUVEhTjQrQFBeXkBXS2tbRj1rPWxRN04uKis/NGsnV1JTJVk9UCdHSjo/RV9QNCkhOC1BKz90VyJBVjFpUmUzJFQsL1kzQztublk+Pk9YQllxVEowZz9HNF5cSlNuW2tfcSY6c04/UzEiWGBkYzpWJyFAdW9OcDhdTEllbFY9a1cjRWBtZCtLWG1fNWVUdFVDUE43bm80QnFKQ0hWQWxGZyFFcEonLnVfdVNfJltYdExjKFhYY09qSTA6dU5hL1tnV2VtI1A2ZDxiO3BIWGw4UjE1I0Btfj5lbmRzdHJlYW0KZW5kb2JqCjE1IDAgb2JqCjw8Ci9GaWx0ZXIgWyAvQVNDSUk4NURlY29kZSAvRmxhdGVEZWNvZGUgXSAvTGVuZ3RoIDU2NAo+PgpzdHJlYW0KR2FzYWxiQVEmZyZBN2xqayMuaV0hZXE0S08qUCY4J0V0NChKUjJINE1VYlVjOmMrKzRyVi8hWmZsOW90WWxwMmlfL2EuU1FrZVFPTVJfNFhFKWtsVjotXz9MJTdKJkc8MWUsNlhXZkJrLC1IZjU+ZypuXTVWPlouKlN1O0FyIlwyJE0hTjpqPCdPM00qSSpuRyVtMUotLjNtMDApZ1ckMSlHYDMpbCs7JVRmTz5pU2hHO0wmcjxuVCgzciQsIWpMK1NycytqaiZgYkJUQS5ePDpQOC8ybFw7Zm9XImFeQiwnYTZBWSg4V2NYRmBmaDJ1QjEzdSRQMC9oXzhZJ29MPEA0PT9CQCowTlcpJWBxLDk3Q0hBWWcoSjhLZXBQQVYpKjhdPzZhdWg0WW1pUzVXMihRJy9JL2l1Jmxbcl5aY3JgaD5YREIjWmReOi5YLjZFP182REVzX2s9ajNdI2xUQCQoNzY6O1Y9LTVZSy9iMGMwLmddSGpkMy5IXl9mJSlOW1k+K3RaSHBfaixjYGxyWmlPZFZDOi87ZydITDFpNGkxI21UZl4iUExcPG9lYkFiQ0dLP0tvaiY+RG0rRzMpIip0YUxSO1xyWiZIVyw/TD91Ql91M1tCZmhFN05OVW0jZyc9WU5VRzQhOEU7a01mNCFIS1M8QWQ6WEJ0YltbYE9SdEs4Nm0uaDVrYmYhN2JgXDFVJ2hrWD5Ybig7aVNLPnReNy9EMmErQEZsIU1CI2dvRH4+ZW5kc3RyZWFtCmVuZG9iagp4cmVmCjAgMTYKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAwMDYxIDAwMDAwIG4gCjAwMDAwMDAxMTIgMDAwMDAgbiAKMDAwMDAwMDIxOSAwMDAwMCBuIAowMDAwMDAwMzI4IDAwMDAwIG4gCjAwMDAwMDA0NDAgMDAwMDAgbiAKMDAwMDAwMDYzNSAwMDAwMCBuIAowMDAwMDAwODMwIDAwMDAwIG4gCjAwMDAwMDEwMjUgMDAwMDAgbiAKMDAwMDAwMTIyMCAwMDAwMCBuIAowMDAwMDAxMjg5IDAwMDAwIG4gCjAwMDAwMDE1NzAgMDAwMDAgbiAKMDAwMDAwMTY0OCAwMDAwMCBuIAowMDAwMDAyMjk2IDAwMDAwIG4gCjAwMDAwMDI5NTEgMDAwMDAgbiAKMDAwMDAwMzYwNyAwMDAwMCBuIAp0cmFpbGVyCjw8Ci9JRCAKWzw1OGYyMmJlMDgzOTY4ZjI3NDc1Y2EwY2RjODdkMzY4Mj48NThmMjJiZTA4Mzk2OGYyNzQ3NWNhMGNkYzg3ZDM2ODI+XQolIFJlcG9ydExhYiBnZW5lcmF0ZWQgUERGIGRvY3VtZW50IC0tIGRpZ2VzdCAob3BlbnNvdXJjZSkKCi9JbmZvIDEwIDAgUgovUm9vdCA5IDAgUgovU2l6ZSAxNgo+PgpzdGFydHhyZWYKNDI2MgolJUVPRgo='),c=>c.charCodeAt(0)),'application/pdf')
if(/^\/(?:fitted|estimate|updated|original)\/[0-9a-f-]{36}$/.test(path)){
 const raw=path.startsWith('/estimate/'),sid=path.split('/')[2],key=(raw?'estimate/':'fits/')+sid
 const original=path.startsWith('/original/'),revision=path.startsWith('/updated/')
 if(original&&req.method!=='GET')return out('{}','application/json',403)
 const latest=!raw&&!original&&await bucket.head('updated/'+sid)
 const stored=await bucket.get((latest||revision)?'updated/'+sid:key)
 if(req.method==='HEAD')return out(null,'application/json',stored?200:404)
 if(req.method==='GET'){
  if(!stored)return out('{}','application/json',404)
  const q=await stored.json()
  const photoOnly=raw||q.note.startsWith('Tape inputs: height.')
  const compare=raw||await bucket.head('estimate/'+sid);const fields={HALF:(q.height/2).toFixed(4),VS:(q.height*.55).toFixed(4),HS:(q.height*.45).toFixed(4),MODE:raw?'Height only':q.note.startsWith('Tape inputs: height.')?'Height only':'Tape fitted',METHOD:q.note.startsWith("Tape inputs:")?"Check the estimates below against a tape measure.":"Fitted to your tape measurements.",TITLE:q.title,HEIGHT:q.height,WAIST:q.waist,HIP:q.hip,RESULT:q.note,V:q.V,N:q.N,F:q.F}
  let layout=compare?fitViewer.replace('</aside>','<a style="display:block;text-align:center;color:inherit;margin:18px" href="/'+(raw?'fitted':'estimate')+'/'+sid+'">'+(raw?'View tape fit':'Compare height only')+'</a></aside>'):fitViewer
  if(original||latest)layout=layout.replace('</aside>','<p><a style="color:inherit" href="/'+(original?'fitted':'original')+'/'+sid+'">'+(original?'Back to updated model':'View original arm shape')+'</a></p></aside>')
  layout=layout.replace('Natural waist<b>',(photoOnly?'Estimated waist':'Waist')+'<b>').replace('Full hip<b>',(photoOnly?'Estimated full hip':'Full hip')+'<b>')
  if(photoOnly)layout=layout.replace('</aside>','<a style="display:block;margin:18px 0;text-align:center;color:inherit" href="/?refit='+sid+'&amp;cm='+q.height+'">Fit a copy with tape measurements</a></aside>')
  if(photoOnly)layout=layout.replace('Check the estimates below against a tape measure.','Waist and hip are estimates over clothing.')
  return out(layout.replace(/__([A-Z]+)__/g,(_,k)=>String(fields[k]).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')),'text/html;charset=utf-8')
 }
 if(req.method!=='PUT'||req.headers.get('X-PNY')!=='1'||stored||!await bucket.head('pny/'+sid+'/meta'))return out('{}','application/json',403)
 const body=await req.text()
 if(body.length>14000000)return out('{}','application/json',413)
 let q
 try{q=JSON.parse(body)}catch{return out('{}','application/json',400)}
 if(![q.height,q.waist,q.hip].every(x=>Number.isFinite(x)&&x>0&&x<350)||typeof q.title!=='string'||q.title.length>80||typeof q.note!=='string'||q.note.length>600||![q.V,q.N,q.F].every(x=>typeof x==='string'&&x.length%16===0&&/^[A-Za-z0-9+/]+$/.test(x))||q.V.length!==q.N.length)return out('{}','application/json',400)
 if(revision&&!await bucket.head('fits/'+sid))return out('{}','application/json',400)
 const result=await bucket.put(revision?'updated/'+sid:key,body,{onlyIf:{etagDoesNotMatch:'*'}})
 return out('{}','application/json',result?200:409)
}
async function wake(){
 if(!env.PNY_WAKE||!env.PNY_ENDPOINT)return 'config'
 try{
 const r=await fetch(env.PNY_ENDPOINT,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({key:env.PNY_WAKE}),redirect:'manual'})
 if(!r.ok)return 'http-'+r.status
 return (await r.json()).accepted?'accepted':'denied'
 }catch(e){return 'network-'+e.name}
}
if(path==='/jobs'&&req.method==='GET'){
 let page=await bucket.list({prefix:'queue/',include:['customMetadata']})
 return out(JSON.stringify(page.objects.filter(o=>o.customMetadata?.active==="1").map(o=>o.key.slice(6))))
}
if(/^\/jobs\/f150[0-9a-f-]{32}$/.test(path)){
 let sid=path.slice(6),key='queue/'+sid,old=await bucket.get(key),prev=old?await old.json():null
 if(req.method==='GET'){
  if(await bucket.head('fits/'+sid))return out(JSON.stringify({ready:true}))
  if(!prev)return out('null')
  if(env.PNY_WAKE&&req.headers.get('X-PNY-Worker')===env.PNY_WAKE)return out(JSON.stringify(prev))
  const {ticket,...state}=prev
  return out(JSON.stringify(state))
 }
 if(req.method!=='PUT'||req.headers.get('X-PNY')!=='1'||!await bucket.head('pny/'+sid+'/meta'))return out('{}','application/json',403)
 let j=await req.json()
 if(!j.phase&&await bucket.head('fits/'+sid))return out(JSON.stringify({ready:true}))
 if(j.phase){
  if(!prev||(j.claim&&prev.phase!=='Queued for the fitting worker'&&Date.now()-prev.updated<3600000)||j.ticket!==prev.ticket||typeof j.phase!=='string'||j.phase.length>120)return out('{}','application/json',409)
  j={...prev,phase:j.phase,failed:!!j.failed,updated:Date.now()}
 }else{
  if(prev&&!prev.failed&&Date.now()-prev.updated<3600000){
   if(prev.phase==='Queued for the fitting worker'&&Date.now()-prev.updated>45000)prev.dispatch=await wake()
   return out(JSON.stringify({...prev,ticket:undefined}))
  }
  let {count,height,waist,hip}=j
  if(!Number.isInteger(count)||count<40||![height,waist??100,hip??100].every(v=>Number.isFinite(v)&&v>=35&&v<=260))return out('{}','application/json',400)
  j={count,height,waist,hip,started:Date.now(),phase:'Queued for the fitting worker',updated:Date.now(),ticket:crypto.randomUUID()}
 }
 let ok=await bucket.put(key,JSON.stringify(j),{customMetadata:{active:j.failed||j.phase==="Complete"?"0":"1"},onlyIf:old?{etagMatches:old.etag}:{etagDoesNotMatch:'*'}})
 if(ok&&j.phase==='Queued for the fitting worker'){
   j.dispatch=await wake()
   if(j.dispatch!=='accepted'){
    const current=await bucket.get(key)
    if(current&&current.etag===ok.etag){
     j.phase='Modal did not confirm startup. Your photos are safe.'
     j.failed=true
     await bucket.put(key,JSON.stringify(j),{customMetadata:{active:'0'},onlyIf:{etagMatches:ok.etag}})
    }
   }
  }
 return out(JSON.stringify({...j,ticket:undefined}),'application/json',ok?200:409)
}
if(path==='/')return out(html,'text/html;charset=utf-8')
if(path==='/api'&&req.method==='GET'){
 let result=[],cursor
 let ready=new Set(),active=new Map()
 async function gather(prefix,fn){
 let cursor
 do{let page=await bucket.list({prefix,cursor,include:['customMetadata']})
 for(let o of page.objects)fn(o.key.slice(prefix.length),o)
 cursor=page.truncated?page.cursor:null}while(cursor)
 }
 await Promise.all([gather('fits/',s=>ready.add(s)),gather('queue/',(s,o)=>active.set(s,o.customMetadata?.active==='1'))])
 do{let page=await bucket.list({prefix:'pny/',cursor,include:['customMetadata']})
 for(let o of page.objects){
 let k=o.key.slice(4),sid=k.split('/')[0]
 result.push({k,...o.customMetadata,...(k.endsWith('/meta')?{ready:ready.has(sid),building:active.get(sid)||false}:{})})
 }
 cursor=page.truncated?page.cursor:null}while(cursor)
 return out(JSON.stringify(result))
}
if(!/^\/api\/[0-9a-f-]{36}\/(meta|[0-9]-[0-9a-f-]{36})$/.test(path))return out('{}','application/json',404)
const key='pny/'+path.slice(5),meta=key.endsWith('/meta')
if(req.method==='GET'&&!meta){let o=await bucket.get(key);return o?out(o.body,'image/jpeg'):out('{}','application/json',404)}
if(req.method!=='PUT'||req.headers.get('X-PNY')!=='1')return out('{}','application/json',403)
let data=await req.arrayBuffer(),t=req.headers.get('X-Date')
if(!/^\d{13}$/.test(t)||!data.byteLength||data.byteLength>9000000)return out('{}','application/json',400)
let m={t}
if(meta){
 let {name,cm,source}=JSON.parse(new TextDecoder().decode(data))
 if(typeof name!=='string'||name.length>48||!Number.isFinite(cm)||cm<50||cm>260)return out('{}','application/json',400)
 if(source){
  if(!/^f150[0-9a-f-]{32}$/.test(source)||!await bucket.head('fits/'+source))return out('{}','application/json',400)
  const ref=await bucket.head('pny/'+source+'/meta')
  m.source=ref?.customMetadata?.source||source
 }
 m.name=encodeURIComponent(name);m.cm=String(cm)
}else if(new Uint8Array(data)[0]!==255||new Uint8Array(data)[1]!==216)return out('{}','application/json',400)
await bucket.put(key,data,{customMetadata:m,onlyIf:{etagDoesNotMatch:'*'}})
return out('{"ok":true}')
}}
const html=`<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1, viewport-fit=cover"><title>PNY · Fitting Studio</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f9f7f2;color:#282720;font:15px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}header,main,footer{width:min(1060px,90%);margin:auto}header,footer,.row{display:flex;align-items:center;justify-content:space-between;gap:12px}header,footer{padding:22px 0;border-bottom:1px solid #dcd7ca}footer{border-top:1px solid #dcd7ca;border-bottom:none;color:#716a5c;font-size:12px}button,input,.btn{display:block;width:100%;font:inherit;padding:15px;border-radius:30px;border:1px solid transparent;color:white;background:#24251f;text-align:center;cursor:pointer;touch-action:manipulation}button:disabled{opacity:.5}button+button,.btn{margin-top:10px}input,.alt,.btn{color:inherit;background:transparent;border:1px solid #cfc9bc}input{text-align:left;font-size:16px;border-radius:14px;margin:5px 0 14px;background:#fffefa}.plain{background:none;color:inherit;width:auto;padding:8px;font-size:13px}.brand{letter-spacing:5px;font:28px Georgia;letter-spacing:6px;padding:0}#sync{color:#4d614e;background:#e9ede3;padding:8px 14px;border-radius:20px;font-size:12px;max-width:70%}main{padding:5vh 0;min-height:76vh;display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:7%}h1,h2{font:normal clamp(46px,5vw,74px)/1.02 Georgia;letter-spacing:-.045em;margin:18px 0}h2{font-size:36px}i{color:#886638}p,li{color:#676258}li{margin:10px 0}ol{padding-left:19px}small{font-size:10px;color:#795e38;letter-spacing:2px;text-transform:uppercase;font-weight:600}aside{height:min(72vh,680px);background:radial-gradient(ellipse at 50% 42%,#4b4538,#181915 78%);position:relative;border-radius:26px;overflow:hidden;color:#f7ecd9}canvas,video{position:absolute;width:100%;height:100%;object-fit:contain;inset:0}canvas{touch-action:pan-y}aside span{position:absolute;left:0;width:100%;bottom:12px;text-align:center;font-size:12px}#cards{max-height:39vh;overflow:auto}.card{background:transparent;color:inherit;text-align:left;border-radius:0;padding:16px 0;border-top:1px solid #ddd7c8;margin:0}.card b{font:23px Georgia;overflow-wrap:anywhere}.card span{font-size:12px;color:#756954}.card em{font-style:normal;white-space:nowrap}.track{display:flex;gap:4px;margin:16px 0}.track div{flex:1;height:5px;background:#ddd8ce;border-radius:6px}.track .on{background:#947244}.track .now{background:#20211d}.grid{display:grid;grid-template-columns:repeat(5,1fr);gap:7px;margin:18px 0}.grid button{margin:0;background:#ede9e0;color:inherit;padding:4px;border-radius:10px;font-size:11px}.grid img,.grid strong{display:block;width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:7px}.grid strong{padding:35% 0;color:#958362}#error{color:#923f1d}#error:empty{display:none}.camera aside{background:black}.camera aside span{background:#181818ab;padding:3px 0}section{min-width:0}.camera h2{margin:8px 0}.camera p{margin:6px 0 12px}#shot{background:#272722;color:#fff}.check{display:flex;gap:10px;align-items:flex-start;margin:14px 0;font-size:14px}.check input{width:21px;height:21px;flex:none;margin:0}#preview{width:100%;max-height:49vh;object-fit:contain;background:#1d1c18;border-radius:16px}
@media(max-width:720px){header,footer{padding:12px 0}main{display:flex;flex-direction:column-reverse;justify-content:flex-end;gap:18px;padding:18px 0;min-height:79svh}aside,section{width:100%}aside{height:34svh}h1{font-size:44px;margin:10px 0}.compact aside,.prep aside,.review aside{display:none}.camera aside{height:44svh}.camera main{padding-top:10px;gap:8px}.camera h2{font-size:28px}.track{margin:8px 0}.camera p{font-size:13px}.camera button,.btn{padding:11px}.grid{grid-template-columns:repeat(4,1fr)}.grid button{min-height:44px}#cards{max-height:none}footer{padding-bottom:calc(15px + env(safe-area-inset-bottom))}}

body:not(.camera):not(.mesh) aside{display:none}
body:not(.camera):not(.mesh) main{display:block;width:min(90%,550px);padding-top:7vh}
.camera canvas{z-index:2}
.camera aside span{z-index:3}
.camera aside{height:52svh}
.camera canvas,.camera video{object-fit:contain}
#meter{font-size:13px}
progress{accent-color:#aa8345}
.orbit .btn{margin-bottom:12px}
body:not(.camera):not(.mesh) #panel{padding-bottom:20px}
.card b{word-break:break-word}
@media(max-width:720px){.camera main{display:flex;gap:6px}.camera aside{height:49svh}.mesh aside{height:43svh}}
a{color:#775932;text-underline-offset:4px;font-size:13px}summary{cursor:pointer;font-weight:500;color:#826038}details{margin:16px 0 22px;padding:15px;background:#eeeae1;border-radius:14px}details p{font-size:14px}a.btn{text-decoration:none;font-size:15px}.camera #guide{min-height:2.8em}.camera #go,.camera #begin{background:#25251e;color:white}#sync{font-weight:500}.home h1,.compact h1{font-style:normal;margin:20px 0}.home #cards{margin-bottom:24px}.camera main{min-height:0}.camera aside{overflow:hidden}.camera aside span{pointer-events:none}.camera #go:disabled{opacity:.65}.orbit .btn{font-size:15px}.camera video[hidden]{display:none}.camera aside canvas{pointer-events:none}.mesh aside span{white-space:normal}.mesh canvas{touch-action:none}main{overflow-wrap:anywhere}.orbit button,.orbit .btn{margin-top:10px}
@media(max-width:720px){.camera aside{height:48svh}.camera main{padding-bottom:0}.camera section{width:100%}.camera #guide{min-height:30px}.camera h2{margin-bottom:4px}body:not(.camera):not(.mesh) main{padding-top:4vh}}
.camera aside.mapping{background:radial-gradient(ellipse at 50% 44%,#152c2b,#091114 80%);color:#d8ebe4}
#feed{display:none}
.mapping #video{opacity:.001;pointer-events:none;width:2px;height:2px}
.mapping #feed{display:block;inset:12px auto auto 10px;width:19%;height:auto;max-height:31%;z-index:4;cursor:pointer;border:1px solid #ffffff42;border-radius:10px;background:black;object-fit:contain;pointer-events:auto}
.mapping.rgb #feed{width:100%;height:100%;max-height:none;inset:0;z-index:1;border:none;background:#091114}
.mapping.rgb #form{width:18%;height:24%;inset:12px auto auto 10px;background:#091114;border-radius:10px}
#framing:not([hidden]){display:flex;gap:6px;margin:5px 0}
#framing button{background:#e9e6de;color:#24251f;font-size:13px;line-height:1.2;margin:0;padding:10px 3px}
#framing [hidden]{display:none}
.camera #guide{font-size:14px;line-height:1.25}
@media(max-width:720px) and (orientation:portrait){.camera main aside.mapping{height:50svh;width:min(100%,40svh);margin:auto}.camera #error:empty{display:none}.camera #panel .plain{float:right;padding:6px}.camera #panel{display:flow-root}}
#points{display:none}.mapping #points{display:block;position:absolute;right:14px;top:15px;font-size:12px;font-weight:500;font-variant-numeric:tabular-nums;color:#acf4cc;z-index:5;background:#081313bf;padding:4px 9px;border-radius:14px}
.mapping #caption{font-size:11px;padding:5px 0;background:#091114bf;bottom:4px}
@media(max-width:720px){.camera aside.mapping{height:53svh}.camera footer{display:none}.camera #guide{margin:6px 0}.camera h2{font-size:23px;margin:4px 0}.camera header{padding:4px 0}}


[hidden]{display:none!important}#cards{margin-top:22px;max-height:none;overflow:visible}.card.saved{display:flex;align-items:center;justify-content:space-between;gap:14px;color:#18372e;text-decoration:none;background:#e6ede6;padding:16px;border-radius:15px;margin:9px 0}.saved span{display:block;font-size:13px;color:#526557;margin-top:5px}.saved strong{font-size:15px;white-space:nowrap}.card b,h2{overflow-wrap:anywhere}.camera #guide{margin:6px 0;font-size:16px;line-height:1.3}.camera #go{margin:8px 0}.camera #caption{display:none}#studioState section{width:100%}#studioState [data-clock]{font-variant-numeric:tabular-nums}#studioState summary,#captureOptions summary{cursor:pointer}
</style>
<header><button class="plain brand" onclick="home()" aria-label="My scans">PNY</button><button id=sync onclick="refresh()" aria-live=polite>Checking saves…</button></header>
<main><section><div id=panel></div><div id=framing hidden><button id=switchView>Show dots</button><button id=rotate>Rotate 90°</button><button id=wide hidden>Full width</button></div><p id=error role=alert></p></section><aside><canvas width=720 height=1080 id=form></canvas><canvas id=feed></canvas><video autoplay playsinline muted hidden id=video></video><b id=points></b><span id=caption>Camera preview</span></aside></main>

<script>
const $=id=>document.getElementById(id),v=$('video'),c=$('form'),ctx=c.getContext('2d'),P=$('panel')
const names=['Front','Front right','Right','Back right','Back','Back left','Left','Front left','Shoulders','Lower legs']
let angle=.3,drag,db,records=new Map(),id='',slot=0,sequence=0,online=false,working=false,screen='',saving=false
function draw(){ctx.clearRect(0,0,c.width,c.height)}
c.onpointerdown=e=>{drag=e.clientX;c.setPointerCapture(e.pointerId)}
c.onpointermove=e=>{if(drag!=null){angle+=(e.clientX-drag)/85;drag=e.clientX;draw()}}
c.onpointerup=c.onpointercancel=()=>drag=null
const bus=typeof BroadcastChannel==='function'?new BroadcastChannel('pny-saved'):null
const uid=()=>crypto.randomUUID()
function tx(fn){return new Promise((ok,no)=>{let t=db.transaction('items','readwrite'),q=fn(t.objectStore('items'));t.oncomplete=()=>ok(q.result);t.onabort=()=>no(t.error)})}
const pending=()=>[...records.values()].filter(x=>x.pending)
function status(){
 let n=pending().length
 $('sync').textContent=!db?'Connecting…':n?'Saving '+n+'…':!online?'Retry sync':records.size?'Synced':'Online'
}
async function save(k,blob,meta={}){
 const item={k,blob,t:String(Date.now()),pending:true,...meta}
 await tx(s=>s.put(item));records.set(k,item);status();bus?.postMessage('saved');refresh()
}
async function refresh(){
 if(!db||working)return
 working=true
 try{
 for(let item of await tx(s=>s.getAll()))if(!records.has(item.k)||!item.pending)records.set(item.k,item)
 if(screen==='home')cards()
 let batch=pending();for(let i=0;i<batch.length;i+=4)await Promise.all(batch.slice(i,i+4).map(async x=>{
 let r=await fetch('/api/'+x.k,{method:'PUT',body:x.blob,headers:{'X-PNY':'1','X-Date':x.t},signal:AbortSignal.timeout(45000)})
 if(!r.ok||!(await r.json()).ok)throw Error()
 let clean={...x,pending:false};await tx(s=>s.put(clean));records.set(x.k,clean);status()
 }))
 let res=await fetch('/api',{cache:'no-store',signal:AbortSignal.timeout(15000)})
 if(!res.ok)throw Error()
 for(let x of await res.json()){
 if(!records.has(x.k))records.set(x.k,x)
 else if(x.k.endsWith('/meta'))Object.assign(records.get(x.k),{ready:x.ready,building:x.building})
 }
 online=true
 }catch{online=false}finally{
 working=false;status()
 if(screen==='home')cards()
 const ref=new URLSearchParams(location.search).get('refit')
 if(screen==='home'&&ref&&records.get(ref+'/meta')?.ready&&orbitFrames(ref).length){
  let height=Number(new URLSearchParams(location.search).get('cm'))
  history.replaceState(null,'','/')
  fitCopy(ref,height)
 }
 if(screen==='review'&&$('panel').querySelector('.grid')&&signature!==views(id).map(x=>x?.k).join())review()
 if(online&&pending().length)setTimeout(refresh,100)
 }}
function group(s){return [...records.values()].filter(x=>x.k.startsWith(s+'/')).sort((a,b)=>b.t-a.t||b.k.localeCompare(a.k))}
function views(s){let g=group(s);return names.map((_,i)=>g.find(x=>x.k.startsWith(s+'/'+i+'-')))}
function esc(name){let a=document.createElement('span');a.textContent=decodeURIComponent(name);return a.innerHTML}
const count=s=>views(s).filter(Boolean).length
const btn=(label,action,cls='')=>'<button class="'+cls+'" onclick="'+action+'">'+label+'</button>'
let urls=[],signature=''
function stop(){sequence++;running=false;v.pause();v.removeAttribute('src');v.onloadedmetadata=v.onerror=v.onseeked=null;v.srcObject?.getTracks().forEach(t=>t.stop());v.srcObject=null;v.hidden=true}
function show(mode,content){
 $('framing').hidden=true;c.parentElement.classList.remove('mapping','rgb');v.onclick=null;c.style.aspectRatio='';$('points').textContent=''; if(mode!=='camera'||!v.srcObject)stop();urls.forEach(URL.revokeObjectURL);urls=[];screen=mode;document.body.className=mode;P.innerHTML=content;$('error').textContent='';c.hidden=false;$('caption').textContent='Camera preview';draw();scrollTo(0,0)
}
function home(){if(saving||!db)return;id='';show('home','<h1>My scans</h1>'+btn('+ New scan','prep()')+'<div id=cards></div>');cards();refresh()}
function cards(){
 let sessions=[...records.values()].filter(x=>x.k.endsWith('/meta')).map(x=>x.k.split('/')[0]).sort((a,b)=>group(b)[0].t-group(a)[0].t)
 sessions.sort((a,b)=>rank(b)-rank(a))
 function rank(s){let m=records.get(s+'/meta');return m.ready?2:m.building?1:0}
 document.body.className='compact'
 $('cards').innerHTML=sessions.map(s=>{
 let g=group(s),n=s.startsWith('f150')?orbitFrames(s).length:count(s),m=records.get(s+'/meta')
 if(m.ready)return '<a class="card saved" href="/fitted/'+s+'"><div><b>'+esc(m.name)+'</b><span>'+new Date(+g[0].t).toLocaleDateString()+'</span></div><strong>View 3D →</strong></a>'
 if(m.building)return btn('<div class=row><b>'+esc(m.name)+'</b><span>View progress →</span></div>',"openScan('"+s+"')",'card')
 return btn('<div class=row><div><b>'+esc(m.name)+'</b><br><span>'+n+(s.startsWith('f150')?' frames':' of 10')+(g.some(x=>x.pending)?' · Saving':'')+'</span></div><em>'+(n?'Review':'Resume')+' →</em></div>',"openScan('"+s+"')",'card')
 }).join('')||'<p>Ask a partner to film one slow circle around you.</p>'
}
function fitCopy(ref,height){
 const m=records.get(ref+'/meta')
 show('prep','<small>Saved photos · '+orbitFrames(ref).length+' views</small><h2>Fit a copy</h2><p>Use the same photos to make a second model. Uses Modal credits.</p><form id=copyFit><label>New name<input id=copyName maxlength=40 required></label><label>Barefoot height (cm)<input id=copyHeight type=number step=any min=50 max=260 required></label><label>Natural waist (cm)<input id=copyWaist type=number step=any min=35 max=260 required></label><label>Full hip (cm)<input id=copyHip type=number step=any min=35 max=260 required></label><button>Build fitted copy</button></form>'+btn('Cancel','home()','plain'))
 $('copyHeight').value=height||+m.cm
 $('copyName').value=decodeURIComponent(m.name).slice(0,30)+' · fitted'
 $('copyFit').onsubmit=async e=>{
  e.preventDefault()
  if(saving)return
  saving=true;P.inert=true
  try{
   const name=$('copyName').value.trim(),cm=+$('copyHeight').value,source=m.source||ref
   id='f150'+uid().slice(4)
   localStorage.setItem('fit:'+id,JSON.stringify({waist:$('copyWaist').value,hip:$('copyHip').value,auto:true}))
   await save(id+'/meta',new Blob([JSON.stringify({name,cm,source})]),{name:encodeURIComponent(name),cm:String(cm),source})
   orbitHome(true)
  }catch{$('error').textContent='Could not save this copy. Check the connection.'}
  finally{P.inert=false;saving=false}
 }
}
function prep(){
 show('prep','<small>Step 1 of 3</small><h2>New scan</h2><p>Wear fitted clothes, go barefoot and tie hair away from your neck.</p><form id=new><label>Name<input id=name maxlength=40 placeholder="Optional"></label><label>Barefoot height (cm)<input id=cm type=number inputmode=decimal required min=50 max=260 step=any placeholder="168"></label><details><summary>Add waist and hips for a closer fit</summary><label>Natural waist (cm)<input type=number inputmode=decimal step=any min=35 max=260 id=tw></label><label>Fullest hip (cm)<input type=number inputmode=decimal step=any min=35 max=260 id=th></label></details><label class=check><input type=checkbox id=autoFit checked>Build my 3D model automatically using Modal credits.</label><label class=check><input type=checkbox required>Everyone pictured agrees to save photos on this device and in my private studio.</label><button>Next</button></form>'+btn('Cancel','home()','plain'))
 $('new').onsubmit=async e=>{
 e.preventDefault();if(saving)return;saving=true;P.inert=true
 try{let name=$('name').value.trim()||'Fitting '+new Date().toLocaleString(),cm=+$('cm').value
 id="f150"+uid().slice(4);localStorage.setItem('fit:'+id,JSON.stringify({waist:$('tw').value,hip:$('th').value,auto:$('autoFit').checked}));await save(id+'/meta',new Blob([JSON.stringify({name,cm})]),{name:encodeURIComponent(name),cm:String(cm)});orbitHome()}
 catch{$('error').textContent='Cannot save here. Free up space or use a regular Safari tab.'}
 finally{P.inert=false;saving=false}}
}
function openScan(s){if(records.get(s+'/meta')?.ready){location.href='/fitted/'+s;return}id=s;review()}
async function photo(x){
 if(x.blob)return x.blob
 let r=await fetch('/api/'+x.k)
 if(!r.ok||!r.headers.get('content-type')?.startsWith('image/jpeg'))throw Error()
 return r.blob()
}
async function mount(el,x){
 try{let b=await photo(x);if(!el.isConnected)return;let u=URL.createObjectURL(b);urls.push(u);el.src=u}
 catch{el.alt='Reconnect to load'}
}
function review(){if(id.startsWith('f150'))return orbitHome();
 if(saving)return
 let a=views(id),n=count(id),m=records.get(id+'/meta'),next=a.findIndex(x=>!x)
 signature=a.map(x=>x?.k).join()
 show('review','<small>'+n+' / 10 views · '+m.cm+' cm</small><h2>'+esc(m.name)+'</h2><div class=grid>'+a.map((x,i)=>btn((x?'<img id=i'+i+' alt="Saved">':'<strong>＋</strong>')+names[i],x?'detail('+i+',0)':'capture('+i+')')).join('')+'</div><p>Tap a photo to inspect or retake it. Wait for ✓ Synced before switching devices.</p>'+(next>=0?btn('Continue · '+names[next]+' →','capture('+next+')'):'<p>All views captured. This is a photo set for reconstruction. Measurements and OBJ aren’t generated here.</p>')+(n?btn('Download ZIP','backup()','alt'):'')+btn('Back to scans','home()','plain'))
 a.forEach((x,i)=>{if(x)mount($('i'+i),x)})
 $('caption').textContent='Saved photos'
}
function detail(i,j){
 let versions=group(id).filter(x=>x.k.startsWith(id+'/'+i+'-'))
 show('review','<small>'+names[i]+' · '+(j?'Previous take':'Current take')+'</small><img id=preview alt="Loading photo">'+(versions.length>1?btn('Take '+(j+1)+' / '+versions.length+' · Show next','detail('+i+','+((j+1)%versions.length)+')','plain'):'')+btn('Retake photo','capture('+i+')')+btn('Back to review','review()','alt'))
 mount($('preview'),versions[j])
}
async function capture(i){
 slot=i
 let tip=i===8?'From slightly above, include the neck and both shoulders.':i===9?'Lower the phone. Include both knees, ankles and feet.':'Keep head and feet in frame. Follow the subject’s right and left.'
 show('camera','<div class=row><small>View '+(i+1)+' of 10</small><small>'+count(id)+' saved</small></div><div class=track>'+views(id).map((x,j)=>'<div class="'+(j===i?'now':x?'on':'')+'"></div>').join('')+'</div><h2>'+names[i]+'</h2><p>'+tip+'</p><button id=shot disabled>Opening camera…</button><label class=btn>Choose from Photos<input hidden style="display:none" type=file id=pick accept="image/*"></label>'+btn('Pause & review','review()','plain'))
 let seq=sequence
 $('pick').onchange=async e=>{let f=e.target.files[0];if(!f)return;let im=new Image(),u=URL.createObjectURL(f);try{im.src=u;await im.decode();if(seq===sequence)await take(im,im.naturalWidth,im.naturalHeight)}catch{$('error').textContent='Choose another image.'}finally{URL.revokeObjectURL(u)}}
 try{
 let stream=v.srcObject||await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1920}},audio:false})
 if(seq!==sequence){stream.getTracks().forEach(t=>t.stop());return}
 if(!v.srcObject)v.srcObject=stream;await v.play();if(seq!==sequence)return
 v.hidden=false;c.hidden=true;$('caption').textContent='Camera · '+names[i]
 $('shot').disabled=false;$('shot').textContent='●  Capture '+names[i].toLowerCase();$('shot').onclick=()=>take(v,v.videoWidth,v.videoHeight)
 }catch{if(seq===sequence){stop();$('shot').disabled=false;$('shot').textContent='Retry camera';$('shot').onclick=()=>capture(i);$('error').textContent='Allow camera access or import a photo below.'}}
}
async function take(im,w,h){
 if(saving||!w)return
 saving=true;P.inert=true;$('sync').textContent='Saving…'
 let completed=false
 try{
 let a=document.createElement('canvas'),k=Math.min(1,2400/Math.max(w,h));a.width=w*k;a.height=h*k;a.getContext('2d').drawImage(im,0,0,a.width,a.height)
 let blob=await new Promise(ok=>a.toBlob(ok,'image/jpeg',.92))
 if(!blob)throw Error()
 await save(id+'/'+slot+'-'+uid(),blob);completed=true
 }catch{$('error').textContent='Photo not saved. Free up storage and try again.';$('sync').textContent='Save failed'}
 finally{saving=false;P.inert=false}
 if(completed){let next=views(id).findIndex(x=>!x);if(next<0||document.hidden)review();else capture(next)}
}
function zip(files){
 let data=[],central=[],offset=0
 function header(n,fields){let b=new Uint8Array(n),d=new DataView(b.buffer);for(let [i,x,w=4] of fields)d['setUint'+w*8](i,x,true);return b}
 for(let [name,b] of files){
 let crc=-1;for(let x of b){crc^=x;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}crc=~crc
 let f=[[4,20,2],[12,33,2],[14,crc],[18,b.length],[22,b.length],[26,name.length,2]]
 data.push(header(30,[[0,0x04034b50],...f]),name,b)
 central.push(header(46,[[0,0x02014b50],[4,20,2],...f.map(([i,x,w])=>[i+2,x,w]),[42,offset]]),name)
 offset+=30+name.length+b.length
 }
 let dir=new Blob(central),n=files.length
 return new Blob([...data,dir,header(22,[[0,0x06054b50],[8,n,2],[10,n,2],[12,dir.size],[16,offset]])],{type:'application/zip'})
}
async function backup(){
 let files=[],info=records.get(id+'/meta'),manifest={name:decodeURIComponent(info.name),heightCm:+info.cm,views:[]}
 try{
 $('error').textContent='Preparing download…'
 for(let [i,x] of views(id).entries())if(x){
 let file='view-'+i+'.jpg';manifest.views.push({file,view:names[i]});files.push([file,new Uint8Array(await (await photo(x)).arrayBuffer())])}
 files.push(['session.json',new TextEncoder().encode(JSON.stringify(manifest))])
 let a=document.createElement('a');a.href=URL.createObjectURL(zip(files));a.download='PNY-'+info.k.slice(0,8)+'.zip';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);$('error').textContent=''
 }catch{$('error').textContent='Download incomplete. Reconnect and retry.'}
}
window.addEventListener('pagehide',stop)
window.addEventListener('pageshow',()=>{if(screen==='check')home();else if(screen==='camera'&&!v.srcObject&&!saving)review();refresh()})
window.addEventListener('online',refresh)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&screen==='check')home();else if(document.hidden&&v.srcObject&&!saving)review();if(!document.hidden)refresh()})
if(bus)bus.onmessage=refresh
setInterval(()=>{if(!document.hidden)refresh()},20000)
async function boot(){
 try{db=await new Promise((ok,no)=>{let r=indexedDB.open('pny-capture-v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('items',{keyPath:'k'});r.onerror=()=>no(r.error);r.onsuccess=()=>ok(r.result)})
 home()}catch{$('error').textContent='Storage unavailable. Use a regular Safari tab and check available space.'}
}
const patterns=[0x3571,0x9b15,0x235e,0x4d69]
const square=[[-1,-1],[1,-1],[1,1],[-1,1]]
const dot=(a,b)=>a.reduce((s,x,j)=>s+x*b[j],0),norm=a=>Math.sqrt(dot(a,a)),mul=(a,t)=>a.map(x=>x*t),plus=(a,b,t=1)=>a.map((x,i)=>x+t*b[i])
function solve(rows){
 let n=rows[0].length-1,M=Array.from({length:n},(_,i)=>Array.from({length:n+1},(_,j)=>rows.reduce((s,r)=>s+r[i]*r[j],0)))
 for(let i=0;i<n;i++){
 let k=i;for(let j=i+1;j<n;j++)if(Math.abs(M[j][i])>Math.abs(M[k][i]))k=j
 ;[M[i],M[k]]=[M[k],M[i]]
 if(Math.abs(M[i][i])<1e-10)return null
 M[i]=mul(M[i],1/M[i][i])
 for(let j=0;j<n;j++)if(i!==j)M[j]=plus(M[j],M[i],-M[j][i])
 }
 return M.map(r=>r[n])
}
function Hfit(pairs){
 return solve(pairs.flatMap(([[x,y],[u,v]])=>[[x,y,1,0,0,0,-u*x,-u*y,u],[0,0,0,x,y,1,-v*x,-v*y,v]]))
}
function project(h,x,y){
 let d=h[6]*x+h[7]*y+1
 return [(h[0]*x+h[1]*y+h[2])/d,(h[3]*x+h[4]*y+h[5])/d]
}
function corners(points){
 let cross=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])
 points.sort((a,b)=>a[0]-b[0]||a[1]-b[1])
 function half(p){let q=[];for(let a of p){while(q.length>1&&cross(q.at(-2),q.at(-1),a)<=0)q.pop();q.push(a)}q.pop();return q}
 let q=half(points).concat(half(points.reverse()))
 while(q.length>4){let a=q.map((p,i)=>cross(q.at(i-1),p,q[(i+1)%q.length]));q.splice(a.indexOf(Math.min(...a)),1)}
 return q
}
function tags(pixels,w,h){
 let gray=new Uint8Array(w*h),seen=new Uint8Array(w*h),queue=new Int32Array(w*h),found=new Map()
 for(let i=0;i<w*h;i++)gray[i]=(pixels[4*i]+2*pixels[4*i+1]+pixels[4*i+2])>>2
 for(let i=0;i<w*h;i++){
 if(seen[i]||gray[i]>94)continue
 let n=1,bound=[],edge=false;queue[0]=i;seen[i]=1
 for(let j=0;j<n;j++){
 let p=queue[j],x=p%w,y=p/w|0
 if(!x||x===w-1||!y||y===h-1){edge=true;continue}
 let rim=false
 for(let r of [p-1,p+1,p-w,p+w]){if(gray[r]>94)rim=true;else if(!seen[r]){queue[n++]=r;seen[r]=1}}
 if(rim&&n<50000)bound.push([x,y])
 }
 if(edge||n<260||n>50000)continue
 let q=corners(bound);if(q.length!==4||q.some((p,j)=>norm(plus(p,q.at(j-1),-1))<13))continue
 let H=Hfit(square.map((p,j)=>[p,q[j]]));if(!H)continue
 let bits=0,white=0,black=0
 for(let y=0;y<6;y++)for(let x=0;x<6;x++){
 let [u,v]=project(H,(x-2.5)/3,(y-2.5)/3),value=gray[Math.round(v)*w+Math.round(u)]
 if(x*y===0||x===5||y===5){if(value<105)black++;continue}
 if(value>130){white++;bits|=1<<((y-1)*4+x-1)}
 }
 if(black<19||white<5)continue
 for(let r=0;r<4;r++){
 let tag=patterns.indexOf(bits)
 if(tag>=0){found.set(tag,q.slice());break}
 let next=0;for(let y=0;y<4;y++)for(let x=0;x<4;x++)if(bits&(1<<(x*4+3-y)))next|=1<<(y*4+x)
 bits=next;q.push(q.shift())
 }
 }
 return [...found]
}
function calibration(found,w,h){
 if(found.length<2)return null
 let pairs=found.flatMap(([k,q])=>q.map((p,i)=>[plus(mul(square[k],36),square[i],9),[(p[0]-w/2)/h,(p[1]-h/2)/h]]))
 let H=Hfit(pairs);if(!H)return null
 let [a,b,,d,e,,g,j]=H
 let A=[g*j,g*g-j*j],B=[-a*b-d*e,b*b+e*e-a*a-d*d]
 let f=Math.sqrt(dot(A,B)/dot(A,A))
 return {H,pairs,f}
}
function pose(cal,f,h){
 let [a,b,c,d,e,g,i,j]=cal.H
 let X=[a/f,d/f,i],Z=[b/f,e/f,j],scale=2/(norm(X)+norm(Z))
 X=mul(X,1/norm(X));Z=plus(Z,X,-dot(X,Z));Z=mul(Z,1/norm(Z))
 let Y=mul([X[1]*Z[2]-X[2]*Z[1],X[2]*Z[0]-X[0]*Z[2],X[0]*Z[1]-X[1]*Z[0]],-1),T=mul([c/f,g/f,1],scale)
 let pos=[X,Y,Z].map(r=>-dot(r,T))
 let error=Math.sqrt(cal.pairs.reduce((s,[[x,z],p])=>{let q=plus(plus(T,X,x),Z,z);return s+(q[0]*f/q[2]-p[0])**2+(q[1]*f/q[2]-p[1])**2},0)/cal.pairs.length)*h
 if(!(pos[1]>5&&pos[1]<300&&error<4&&T[2]>0))return null
 return {X,Y,Z,T,f,pos,error}
}
let model,loading
async function getModel(){
 if(model)return model
 if(!loading)loading=(async()=>{
 let base='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304'
 let lib=await import(base+'/vision_bundle.mjs').catch(()=>import(base+'/+esm'))
 let files=await lib.FilesetResolver.forVisionTasks(base+'/wasm')
 return lib.ImageSegmenter.createFromOptions(files,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite'},runningMode:'IMAGE',outputCategoryMask:true,outputConfidenceMasks:false})
 })()
 try{model=await loading;return model}finally{loading=null}
}
function maskOf(im){
 let out
 model.segment(im,result=>{
 let m=result.categoryMask,src=m.getAsUint8Array(),mask=new Uint8Array(src.length),n=0
 for(let i=0;i<src.length;i++)if(src[i]){mask[i]=1;n++}
 if(n>src.length*.025&&n<src.length*.78)out={mask,w:m.width,h:m.height}
 })
 return out
}
function locate(im){
 let b=document.createElement('canvas'),scale=Math.min(1,1280/Math.max(im.width,im.height))
 b.width=im.width*scale;b.height=im.height*scale
 let g=b.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,b.width,b.height)
 return calibration(tags(g.getImageData(0,0,b.width,b.height).data,b.width,b.height),b.width,b.height)
}
function viewBin(p){return Math.floor(((Math.atan2(p.pos[0],p.pos[2])+2*Math.PI)%(2*Math.PI))*12/(2*Math.PI))}

function hull(frames,cm,H=150,auto=false){
 if(!auto&&frames.length<20)throw Error('Too few calibrated views. Keep two complete tags visible.')
 let bins=new Set(frames.map(viewBin))
 if(!auto&&bins.size<10)throw Error('Only '+bins.size+' of 12 angle sectors registered. Add a slow pass with the markers visible.')
 const W=Math.ceil(H*.7),stride=W*W,vol=new Uint8Array(stride*H)
 let rays=frames.slice().sort((a,b)=>a.error-b.error).slice(0,90)
 let count=0
 for(let z=0;z<W;z++)for(let x=0;x<W;x++){
 let cols=rays.map(r=>plus(plus(r.T,r.X,(x+.5-W/2)*cm/H),r.Z,(z+.5-W/2)*cm/H))
 for(let y=0;y<H;y++){
 let bad=0,seen=0,bits=0,buckets=0,ycm=(H-y-.5)*cm/H
 for(let j=0;j<rays.length;j++){
 let r=rays[j],p=cols[j],d=p[2]+r.Y[2]*ycm
 if(d<=0)continue
 let u=Math.floor(r.w/2+(p[0]+r.Y[0]*ycm)*r.f*r.h/d),v=Math.floor(r.h/2+(p[1]+r.Y[1]*ycm)*r.f*r.h/d)
 if(u<0||u>=r.w||v<0||v>=r.h)continue
 seen++
 let bit=1<<r.bin
 if(!(bits&bit)){bits|=bit;buckets++}
 if(!r.mask[v*r.w+u]&&++bad>rays.length*(auto?.24:.12))break
 }
 if(auto?seen>=5&&buckets>=4&&bad<=seen*.24:seen>=10&&buckets>=6&&bad<=seen*.12){vol[y*stride+z*W+x]=1;count++}
 }}
 if(count>.12*H**3)throw Error('Unexpected volume. Check framing and masks.')
 if(count<.003*H**3)throw Error('The aligned views do not overlap enough. Add wider side and front views to this scan.')
 return surfaceMesh(vol,W,H,cm)
}
function surfaceMesh(vol,W,H,cm){
 const stride=W*W
 let vertices=[],faces=[],ids=new Map()
 function vertex(x,y,z){
 let key=(y*(W+1)+z)*(W+1)+x
 if(!ids.has(key)){ids.set(key,vertices.length+1);vertices.push([(x-W/2)*cm/H,(H-y)*cm/H,(z-W/2)*cm/H])}
 return ids.get(key)
 }
 for(let y=0;y<H;y++)for(let z=0;z<W;z++)for(let x=0;x<W;x++){
 let i=y*stride+z*W+x;if(!vol[i])continue
 let p=[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]]
 let ns=[z&&vol[i-W],z<W-1&&vol[i+W],y&&vol[i-stride],y<H-1&&vol[i+stride],x&&vol[i-1],x<W-1&&vol[i+1]]
 ;[[0,1,2,3],[4,7,6,5],[0,4,5,1],[3,2,6,7],[0,3,7,4],[1,5,6,2]].forEach((face,k)=>{
 if(!ns[k])faces.push(face.map(j=>vertex(x+p[j][0],y+p[j][1],z+p[j][2])))
 })
 }
 return {vertices,faces}
}
function obj(mesh){
return ['# PNY experimental silhouette hull, units cm',...mesh.vertices.map(p=>'v '+p.map(x=>x.toFixed(4)).join(' ')),...mesh.faces.map(f=>'f '+f.join(' '))].join(String.fromCharCode(10))
}

// Uses v1's authenticated, immutable JPEG route and IndexedDB.
function orbitFrames(s){
 return group(records.get(s+'/meta')?.source||s).filter(x=>x.k.includes('/0-ab150000-')).reverse()
}
let tracker,trackLoad
async function loadTracker(){
 if(tracker)return tracker
 if(!trackLoad)trackLoad=(async()=>{
 let base='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304'
 let lib=await import(base+'/vision_bundle.mjs').catch(()=>import(base+'/+esm'))
 let files=await lib.FilesetResolver.forVisionTasks(base+'/wasm')
 tracker=await lib.PoseLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task'},runningMode:'IMAGE',minPoseDetectionConfidence:.45,minPosePresenceConfidence:.45})
 })().finally(()=>trackLoad=null)
 await trackLoad
 return tracker
}
// Weak perspective body coordinates. Keep the actual crop and reject unanchored views.
function register(f,result,cm){
 let l=result.landmarks[0],m=result.worldLandmarks[0]
 if(!l||!m)return
 let {w,h,mask}=f
 let inside=i=>l[i].visibility>.36&&l[i].x>.008&&l[i].x<.992&&l[i].y>.008&&l[i].y<.992
 if(!(inside(11)||inside(12))||!(inside(23)||inside(24)))return
 let mid=i=>[(l[i].x+l[i+1].x)*w/2,(l[i].y+l[i+1].y)*h/2]
 let [sx,sy]=mid(11),[hx,hy]=mid(23),len=Math.hypot(hx-sx,hy-sy)
 if(len<h*.085||hy-sy<len*.84)return
 let dx=m[11].x-m[12].x+.55*(m[23].x-m[24].x),dz=m[11].z-m[12].z+.55*(m[23].z-m[24].z)
 if(Math.hypot(dx,dz)<.18)return
 let angle=Math.atan2(dz,dx),cs=Math.cos(angle),sn=Math.sin(angle)
 let top=0,end=h-1
 function occupied(y){let n=0;for(let x=0;x<w;x++)if(mask[y*w+x]&&++n>=3)return true}
 while(top<h&&!occupied(top))top++
 while(end>top&&!occupied(end))end--
 let full=top>2&&end<h-3&&inside(0)&&(inside(27)||inside(28))&&end-top>h*.35
 let height=full?end-top:len/.292
 if(full&&(len/height<.19||len/height>.39))return
 if(!mask[Math.floor((hy+sy)/2)*w+Math.floor((hx+sx)/2)])return
 let roll=full?0:Math.atan2(hx-sx,hy-sy)*.3,co=Math.cos(roll),si=Math.sin(roll)
 let scale=height/cm,D=cm*150,base=full?end:hy+height*.53
 let X=[cs*co,-cs*si,sn],Y=[-si,-co,0],Z=[-sn*co,sn*si,cs]
 let T=[(hx-w/2)/scale+si*cm*.53,(base-h/2)/scale,D]
 let r={...f,pose:l,X,Y,Z,T,f:D*scale/h,pos:[-sn*D,cm*.53,cs*D],full,angle,quality:(full?3:0)+[11,12,23,24].reduce((s,i)=>s+l[i].visibility,0)/4+Math.min(1,len/h)*.2}
 r.bin=viewBin(r)
 return r
}
function detectView(im,f,cm){
 if(!tracker||!f)return
 return register(f,tracker.detect(im),cm||170)
}
function bestViews(rows){
 let groups=Array.from({length:12},()=>[])
 for(let r of rows)groups[r.bin].push(r)
 return groups.flatMap(g=>g.sort((a,b)=>b.quality-a.quality).slice(0,4))
}
// Fit the observed joint centers to multiple views. Local offsets only
// change where we sample the masks. No synthetic limb pixels are added.
function refineViews(rows,cm){
 const full=rows.filter(r=>r.full&&r.pose)
 const median=a=>a.sort((a,b)=>a-b)[a.length>>1]
 if(full.length<12||new Set(full.map(r=>r.bin)).size<7)return null
 const pick=bestViews(full)
 const samples=pick.map(r=>{
  let k=r.f*r.h/r.T[2],base=r.h/2+r.T[1]*k,mid=r.w/2+r.T[0]*k
  let pt=r.pose.map(l=>[(l.x*r.w-mid)/k,(base-l.y*r.h)/k,l.visibility])
  return {r,k,base,mid,pt,c:Math.cos(r.angle),s:-Math.sin(r.angle)}
 })
 const joints=[0,11,12,13,14,15,16,19,20,23,24,25,26,27,28,31,32]
 let joint=[]
 for(let j of joints){
  let set=samples.filter(a=>a.pt[j][2]>.4)
  if(set.length<5)continue
  let x=0,z=0,y=median(set.map(a=>a.pt[j][1]))
  for(let pass=0;pass<4;pass++){
   let A=0,B=0,C=0,U=0,V=0
   for(let {pt,c,s} of set){
    let [u,v,confidence]=pt[j],err=Math.hypot(u-x*c-z*s,v-y)
    let weight=confidence*(pass===0?1:Math.min(1,cm*.022/(err+.0001)))
    A+=weight*c*c;B+=weight*c*s;C+=weight*s*s;U+=weight*c*u;V+=weight*s*u
   }
   if(A*C-B*B<.1)break
   x=(C*U-B*V)/(A*C-B*B);z=(A*V-B*U)/(A*C-B*B)
   if(pass===3)joint[j]=[x,y,z]
  }
 }
 if(![11,12,23,24,25,26,27,28].every(j=>joint[j]))return null
 const pairs=[[11,13],[13,15],[15,19],[12,14],[14,16],[16,20],[23,25],[25,27],[27,31],[24,26],[26,28],[28,32]]
 let bones=[]
 for(let [a,b] of pairs){
  if(!joint[a]||!joint[b])continue
  let A=joint[a],d=plus(joint[b],A,-1),len=dot(d,d)
  if(len<.0001*cm*cm)continue
  bones.push({A,d,len,a,b})
 }
 for(let v of samples){
  v.delta=joint.map(([x,y,z],j)=>{
   let [u,t,conf]=v.pt[j],du=u-x*v.c-z*v.s,dv=t-y
   if(conf<.28||Math.hypot(du,dv)>cm*.14)return null
   return [du,dv]
  })
  v.r.warp=bones.map(({a,b})=>{
   let p=v.delta[a]||v.delta[b],q=v.delta[b]||p
   return p?[p[0]*v.k,-p[1]*v.k,(q[0]-p[0])*v.k,-(q[1]-p[1])*v.k]:null
  })
  v.r.origin=[v.mid,v.base,v.k,v.c,v.s]
 }
 return {bones,pick,joint}
}
function closestBone(bones,x,y,z,cm){
 let best=-1,min=cm*cm*.007,t=0
 if(y>.88*cm||y>.49*cm&&y<.76*cm&&Math.abs(x)<cm*.105)return [-1,0]
 for(let i=0;i<bones.length;i++){
  let {A,d,len}=bones[i],u=x-A[0],v=y-A[1],w=z-A[2]
  let h=Math.max(0,Math.min(1,(u*d[0]+v*d[1]+w*d[2])/len))
  let e=(u-h*d[0])**2+(v-h*d[1])**2+(w-h*d[2])**2
  if(e<min){best=i;min=e;t=h}
 }
 return [best,t]
}
function limbHull(fit,cm,H=132){
 let rays=fit.pick,W=Math.ceil(H*.82),stride=W*W,vol=new Uint8Array(stride*H),step=cm/H
 let count=0
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)for(let z=0;z<W;z++){
  let X=(x+.5-W/2)*step,Y=(H-y-.5)*step,Z=(z+.5-W/2)*step
  if(Math.abs(Z)>.23*cm)continue
  let [bone,t]=closestBone(fit.bones,X,Y,Z,cm)
  let seen=0,bad=0,bits=0,n=0
  for(let r of rays){
   let [mx,by,k,c,s]=r.origin
   let u=mx+(X*c+Z*s)*k,v=by-Y*k
   if(bone>=0){
    let d=r.warp[bone]
    if(!d)continue
    u+=d[0]+t*d[2];v+=d[1]+t*d[3]
   }
   if(u<0||v<0||u>=r.w||v>=r.h)continue
   seen++
   if(!r.mask[(v|0)*r.w+(u|0)]){
    if(++bad>rays.length*.31)break
   }else if(!(bits&1<<r.bin)){bits|=1<<r.bin;n++}
  }
  if(n>=4&&seen>=6&&bad<=seen*(bone<0?.18:.30)){
   vol[y*stride+z*W+x]=1;count++
  }
 }
 if(count<.004*H**3||count>.1*H**3)return null
 // Retain the connected surface with the most support.
 let largest=[],queue=new Int32Array(vol.length)
 for(let i=0;i<vol.length;i++){
  if(vol[i]!==1)continue
  let head=0,tail=1;queue[0]=i;vol[i]=2
  while(head<tail){
   let j=queue[head++]
   for(let k of [j-stride,j+stride,j-W,j+W,j-1,j+1])if(vol[k]===1){vol[k]=2;queue[tail++]=k}
  }
  if(tail>largest.length)largest=queue.slice(0,tail)
 }
 vol.fill(0);for(let i of largest)vol[i]=1
 return surfaceMesh(vol,W,H,cm)
}
function coverageCheck(mesh,fit,cm){
 let hits=0
 for(let i of [13,14,15,16,25,26,27,28]){
  let j=fit.joint[i]
  if(j&&mesh.vertices.some(v=>(v[0]-j[0])**2+(v[1]-j[1])**2+(v[2]-j[2])**2<(cm*.061)**2))hits++
 }
 return hits
}
async function markerFree(){
 let frames=orbitFrames(id),cm=+records.get(id+'/meta').cm
 show('compact','<small>Saved scan · No floor kit</small><h2>Aligning views</h2><progress id=analysis style="width:100%" max="'+frames.length+'"></progress><p id=report>Loading body tracking…</p>'+btn('Back to scan','orbitHome()','alt'))
 let seq=sequence,rows=[],found=0,failed=0
 try{
 await Promise.all([getModel(),loadTracker()])
 let b=document.createElement('canvas'),g=b.getContext('2d',{willReadFrequently:true})
 let pending=new Map()
 function fetchNext(i){if(i<frames.length)pending.set(i,photo(frames[i]).catch(()=>null))}
 for(let i=0;i<4;i++)fetchNext(i)
 for(let i=0;i<frames.length;i++){
 if(seq!==sequence)return
 let url
 try{
 let im=new Image();let blob=await pending.get(i);pending.delete(i);fetchNext(i+4);url=URL.createObjectURL(blob);im.src=url;await im.decode()
 if(seq!==sequence)return
 let k=448/Math.max(im.naturalWidth,im.naturalHeight)
 b.width=Math.round(im.naturalWidth*k);b.height=Math.round(im.naturalHeight*k);g.drawImage(im,0,0,b.width,b.height)
 let f=maskOf(b);if(f)found++
 let r=detectView(b,f,cm)
 if(r)rows.push(r)
 }catch{failed++}finally{if(url)URL.revokeObjectURL(url)}
 if(seq!==sequence)return
 $('analysis').value=i+1
 $('report').textContent=(i+1)+' / '+frames.length+' checked · '+rows.length+' aligned · '+new Set(rows.map(r=>r.bin)).size+' estimated angles'
 if(i%4===0)await new Promise(ok=>setTimeout(ok,0))
 }
 if(seq!==sequence)return
 let usable=bestViews(rows),bins=new Set(usable.map(r=>r.bin)),whole=rows.filter(r=>r.full).length
 let summary=found+' masks · '+rows.length+' aligned · '+whole+' full length · '+bins.size+'/12 estimated angles'+(failed?' · '+failed+' read or processing errors':'')
 $('report').textContent=summary
 if(bins.size<4||usable.length<6)throw Error('Keep this scan. Add a wide pass around the person with shoulders and hips together, head and feet visible. Close-ups alone cannot establish the shape.')
 let fit=refineViews(rows,cm),refined=fit&&limbHull(fit,cm),original
 try{original=hull(usable,cm,112,true)}catch(e){if(!refined)throw e}
 let improved=refined&&(!original||coverageCheck(refined,fit,cm)>coverageCheck(original,fit,cm))
 let mesh=improved?refined:original
 let ys=mesh.vertices.map(v=>v[1]),span=(Math.max(...ys)-Math.min(...ys))/cm
 let partial=span<.9||whole<6||bins.size<8||!fit||coverageCheck(mesh,fit,cm)<8
 show('mesh','<small>Marker-free · Experimental</small><h2>'+(partial?'Partial form':'Estimated form')+'</h2><p>'+summary+'</p><p>Drag to rotate. Shape follows clothing. Angles and scale are inferred. Gaps and distortions are possible. Unsuitable for sizing.</p>'+btn('Back to scan','orbitHome()')+'<button class=alt id=export>Export experimental OBJ</button>')
 let note=document.createElement('p'),swap=document.createElement('button')
 P.insertBefore(note,$('export'))
 if(original&&refined){P.insertBefore(swap,note);swap.className='alt'}
 function reportMesh(){
  let hits=fit?coverageCheck(mesh,fit,cm):0
  note.textContent=(mesh===refined?'Joint alignment':'Silhouette alignment')+(fit?' · Surface near '+hits+'/8 elbows, wrists, knees and ankles.':' · Limited joint data.')+' OBJ uses this exact shape. Width is unverified.'
  P.querySelector('h2').textContent=hits<8||bins.size<8?'Partial form':'Estimated form'
  swap.textContent=mesh===refined?'Compare original':'Try joint alignment'
 }
 swap.onclick=()=>{mesh=mesh===refined?original:refined;reportMesh();render()}
 reportMesh()
 $('export').onclick=()=>exportBlob(new Blob([obj(mesh)]),'PNY-markerless-draft.obj')
 c.width=720;c.height=1080;c.style.pointerEvents='auto';let theta=.3
 function render(){
 ctx.clearRect(0,0,720,1080)
 let cs=Math.cos(theta),sn=Math.sin(theta)
 for(let [x,y,z] of mesh.vertices){
 ctx.fillStyle='rgba(164,252,201,'+Math.max(.06,.46+(z*cs-x*sn)/cm*2)+')'
 ctx.fillRect(360+(x*cs+z*sn)*945/cm,1010-y*945/cm,5,5)
 }}
 c.onpointermove=e=>{if(drag!=null){theta+=(e.clientX-drag)/95;drag=e.clientX;render()}}
 $('caption').textContent='Estimated surface · Drag to rotate';render()
 }catch(e){if(seq===sequence){P.querySelector('h2').textContent='Scan review';$('error').textContent=e.message+' Your original frames are saved.'}}
}
function field(cm){
 const views=new Map(),lit=new Set();let solid=[]
 // Intersect measured silhouettes in a floor-relative grid. Missing pixels
 // outside the field of view are unknown. Never light the entire volume.
 function carve(){
  let rays=[...views.values()],step=cm/108
  solid=[]
  for(let z=-38;z<=38;z++)for(let x=-38;x<=38;x++){
   let cols=rays.map(r=>plus(plus(r.T,r.X,x*step),r.Z,z*step))
   for(let y=0;y<=110;y++){
    let n=0,miss=0
    for(let i=0;i<rays.length;i++){
     let r=rays[i],q=cols[i],s=y*step,d=q[2]+r.Y[2]*s
     if(d<=0)continue
     let k=r.f*r.h/d,u=Math.floor(r.w/2+(q[0]+r.Y[0]*s)*k),v=Math.floor(r.h/2+(q[1]+r.Y[1]*s)*k)
     if(u<0||v<0||u>=r.w||v>=r.h)continue
     n++
     if(!r.mask[v*r.w+u]&&++miss>Math.floor(rays.length/8))break
    }
    if(n>=3&&miss<=Math.floor(n/8))solid.push([x*step,y*step,z*step,(y*80+x+40)*80+z+40])
   }
  }
 }
 function surface(r,record){
  let near=new Map(),theta=Math.atan2(r.pos[0],r.pos[2])
  for(let q of solid){
   let [x,y,z,key]=q,d=r.T[2]+r.X[2]*x+r.Y[2]*y+r.Z[2]*z
   if(d<=0)continue
   let k=r.f*r.h/d,u=Math.floor(r.w/2+k*(r.T[0]+r.X[0]*x+r.Y[0]*y+r.Z[0]*z)),v=Math.floor(r.h/2+k*(r.T[1]+r.X[1]*x+r.Y[1]*y+r.Z[1]*z))
   if(u<0||v<0||u>=r.w||v>=r.h||!r.mask[v*r.w+u])continue
   let j=(v>>2)*2048+(u>>2)
   if(!near.has(j)||near.get(j)[0]>d)near.set(j,[d,key])
  }
  let now=new Set()
  for(let [,key] of near.values()){lit.add(key);now.add(key)}
  if(record)return
  let out=[]
  for(let [x,y,z,key] of solid)if(lit.has(key))out.push([(x*Math.cos(theta)-z*Math.sin(theta))*240/cm,-y*240/cm,now.has(key)])
  return out
 }
 return function update(f,p){
  if(!f)return
  let points=[],mode='Calibrating'
  if(p&&cm){
   let bin=viewBin(p),r={...p,...f},old=views.get(bin)
   if(!old||p.error<old.error*.6){
    views.set(bin,r)
    if(views.size>=3&&[...views.keys()].some(k=>[...views.keys()].some(j=>Math.abs(k-j)%6>=2&&Math.abs(k-j)%6<=4))){
     carve();lit.clear()
     if(solid.length<150000)for(let v of views.values())surface(v,true)
    }
   }
   if(solid.length>300&&solid.length<150000){
    let cloud=surface(r)
    if(cloud.length>100){points=cloud;mode='3D estimate'}
   }
  }
  return {points,mode,sectors:views.size}
 }
}
function cameraFrame(width,height,turn,portrait,limit){
 let w=turn%2?height:width,h=turn%2?width:height
 let crop=portrait&&w>h,visible=crop?h*.75:w,k=Math.min(1,limit/Math.max(visible,h))
 return {width:Math.round(visible*k),height:Math.round(h*k),crop,k}
}
function framing(file=false){
 let box=c.parentElement,mini=$('feed'),turn=0,portrait=matchMedia('(orientation:portrait)').matches
 let controls=$('framing'),wide=$('wide'),rotate=$('rotate')
 controls.hidden=file
 box.classList.toggle('rgb',!file)
 function toggle(){$('switchView').textContent=box.classList.toggle('rgb')?'Show dots':'Show camera'}
 mini.onclick=toggle
 $('switchView').onclick=toggle
 rotate.onclick=()=>{turn=(turn+1)%4}
 wide.onclick=()=>{portrait=!portrait}
 return (a,limit=1440)=>{
  let w=v.videoWidth,h=v.videoHeight
  if(!w||!h)return false
  let frame=cameraFrame(w,h,turn,!file&&portrait,limit)
  if(a.width!==frame.width||a.height!==frame.height){a.width=frame.width;a.height=frame.height}
  let g=a.getContext('2d')
  g.save();g.translate(a.width/2,a.height/2);g.rotate(turn*Math.PI/2)
  g.drawImage(v,-w*frame.k/2,-h*frame.k/2,w*frame.k,h*frame.k);g.restore()
  wide.hidden=(turn%2?h:w)<=(turn%2?w:h)
  wide.textContent=frame.crop?'Use full width':'Portrait crop'
  if(mini.width!==a.width||mini.height!==a.height){mini.width=a.width;mini.height=a.height}
  mini.getContext('2d').drawImage(a,0,0)
  mini.style.aspectRatio=a.width+'/'+a.height
  return true
 }
}
function dotView(cm){
 let update=field(cm),thumb=document.createElement('canvas'),g=thumb.getContext('2d',{willReadFrequently:true})
 const atlas=new Map(),votes=new Map()
 loadTracker().catch(()=>{})
 function live(f){
  let r
  try{r=detectView(thumb,f,cm)}catch{}
  let points=[]
  for(let y=1;y<f.h;y+=3)for(let x=1;x<f.w;x+=3)if(f.mask[y*f.w+x])points.push([x,y,true])
  if(r){
   let n=(votes.get(r.bin)||0)+1;votes.set(r.bin,n)
   if(n>=2&&r.quality>(atlas.get(r.bin)?.quality||0)){
    let pixels=[],height=r.f*r.h/r.T[2]*(cm||170),mid=r.w/2+r.T[0]*height/(cm||170),base=r.h/2+r.T[1]*height/(cm||170)
    let seen=new Set()
    for(let [x,y] of points){
     let u=Math.round((x-mid)*33/height),v=Math.round((base-y)*33/height)
     if(Math.abs(u)>16||v<0||v>34||seen.has(u+v*40))continue
     seen.add(u+v*40);pixels.push([u,v])
    }
    atlas.set(r.bin,{quality:r.quality,pixels})
   }
  }
  return {points,mode:r?'Pose estimate':'Live mask',sectors:atlas.size,r}
 }
 function strip(r){
  for(let i=0;i<12;i++){
   let x=52+56*i
   ctx.fillStyle=i===r?.bin?'#66f6a9':'#9fbcb3'
   for(let [u,v] of atlas.get(i)?.pixels||[])ctx.fillRect(x+u*1.48,890-v*1.48,1.5,1.5)
   ctx.fillStyle=i===r?.bin?'#66f6a9':atlas.has(i)?'#99b6ae':'#374745'
   ctx.fillRect(x-23,899,46,4)
  }
 }
 let fullCount=0,held=false,box=c.parentElement,stats=$('points')
 box.classList.add('mapping')
 v.onclick=()=>box.classList.toggle('rgb')
 c.width=720;c.height=960
 $('caption').textContent='Loading person detection…'
 return (a,p)=>{
  let f
  if(model){
   if(thumb.height!==400||thumb.width!==Math.round(400*a.width/a.height)){thumb.height=400;thumb.width=Math.round(400*a.width/a.height)}
   g.drawImage(a,0,0,thumb.width,thumb.height)
   try{f=maskOf(thumb)}catch{model=null}
  }
  let data=f&&p&&cm?update(f,p):null;if(f&&!data?.points.length)data=live(f)
  if(!data){
   if(!held){ctx.globalCompositeOperation='source-in';ctx.fillStyle='#a0bfb0';ctx.fillRect(0,0,c.width,c.height);ctx.globalCompositeOperation='source-over';held=true}
   if($('guide'))$('guide').textContent=model?'Center one person from head to toe.':'Keep head and feet in view.'
   $('caption').textContent=model?'Tracking paused · Find one person':loading?'Loading person detection…':'Model unavailable · Camera only'
   if($('fullCount')&&!running)$('fullCount').textContent='Check framing'
   stats.textContent='Paused'
   return false
  }
  held=false;let {points,mode,sectors}=data
  ctx.clearRect(0,0,c.width,c.height)
  let x0=0,y0=0,x1=f.w,y1=f.h
  if(data.mode==='3D estimate'){x0=-85;x1=85;y0=-240;y1=0}
  let scale=Math.min(650/x1,703/(y1-y0)),size=Math.min(4.5,1.65*scale)
  if(data.mode==='3D estimate')scale=2.85
  for(let active of [false,true]){
   ctx.fillStyle=active?'#47ef92':'#a0bfb0'
   for(let [x,y,on] of points)if(active===on)ctx.fillRect(360+(x-(x1+x0)/2)*scale,416+(y-(y1+y0)/2)*scale,size,size)
  }
  strip(data.r)
  if(data.r?.full&&running)fullCount++
  if($('fullCount'))$('fullCount').textContent=running?'Scanning':data.r?.full?'Ready':'Check framing'
  stats.textContent=mode==='3D estimate'?mode:sectors+' / 12 views'
  $('caption').textContent=mode==='3D estimate'?'Estimated surface':'Live preview'
  if($('guide'))$('guide').textContent=$('go')?.textContent==='Stop import'?'Reading video…':!tracker?'Keep head and feet in view.':data.r?.full?(running?($('bar').value>=150?'Finish once you reach your starting point.':'Walk slowly around the person.'):'Tap Start scan, then walk one slow circle.'):'Step back until head and feet are visible.'
  return true
 }
}
async function quickCheck(){
 show('camera','<small>Camera check · No photos saved</small><h2>Live dot test</h2><p id=guide>Allow camera access. Point the back camera at one person.</p><button id=begin disabled>Opening camera…</button>'+btn('Back','home()','plain'))
 screen='check';let seq=sequence,finished=false
 let begin=$('begin'),guide=$('guide')
 $('caption').textContent='Preview only · No upload'
 getModel().then(()=>{if(seq===sequence&&!finished)guide.textContent='Hold steady, then bring an arm into view. Tap Camera / dots to switch.'}).catch(()=>{if(seq===sequence&&!finished)guide.textContent='Model unavailable. You can still test the camera.'})
 try{
 let stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1920},aspectRatio:{ideal:9/16}}})
 if(seq!==sequence){stream.getTracks().forEach(t=>t.stop());return}
 v.srcObject=stream;v.hidden=false;await v.play()
 if(seq!==sequence)return
 let a=document.createElement('canvas'),read=framing()
 c.style.pointerEvents='none'
 let paint=dotView(0);begin.disabled=false;begin.textContent='Start dot test'
 let started=false
 function preview(){if(seq!==sequence||started)return;read(a,720);setTimeout(preview,80)}
 preview()
 begin.onclick=async()=>{
 started=true;c.parentElement.classList.remove('rgb');begin.textContent='Finish test';let seen=0,tries=0,markers=0,finishedTest=false;begin.onclick=()=>{finishedTest=true}
 while(seq===sequence&&!finishedTest&&!document.hidden){

 if(!read(a,720)){await new Promise(ok=>setTimeout(ok,100));continue}
 if(model)tries++;if(paint(a))seen++

 if(model&&tries%6===0){let cal=locate(vFrame(v));if(cal&&pose(cal,cal.f,Math.min(v.videoHeight,1280)))markers++}
 await new Promise(ok=>setTimeout(ok,160))
 }
 if(seq!==sequence)return
 finished=true
 show('compact','<small>Camera check · No images saved</small><h2>Camera ready.</h2><p>'+(seen?'The dot map tracked a person in '+seen+' of '+tries+' checks.':tries?'No clear person. Try brighter lighting and a contrasting background.':'The model did not run. Try again after it loads.')+'</p><p>'+(markers?'Marker position detected.':'No floor markers needed for pose estimates.')+'</p>'+btn('New scan','prep()')+btn('Try again','quickCheck()','alt')+btn('Back to scans','home()','plain'))
 }
 }catch{if(seq===sequence){stop();guide.textContent='Open in Safari and allow camera access. You can also import a video under New scan.';begin.disabled=false;begin.textContent='Try again';begin.onclick=quickCheck}}
}
function vFrame(v){let b=document.createElement('canvas');b.width=v.videoWidth;b.height=v.videoHeight;b.getContext('2d').drawImage(v,0,0);return b}
function orbitHome(finished=false){
 let n=orbitFrames(id).length
 show('orbit','<small>'+(n?'Step 3 of 3':'Step 2 of 3')+'</small><h2>'+(n?esc(records.get(id+'/meta').name):'Get in position')+'</h2>'+(n?'<div id=studioState aria-live=polite>Checking your scan…</div>':'<p>Stand still with feet apart and arms slightly out. Have your partner hold the phone upright and frame you from head to toe.</p>')+'<div id=captureOptions>'+(n?'<details><summary>Scan options</summary>':'')+btn(n?'Resume scan':'Open camera','orbitCamera()')+'<label class="btn alt">Use a video<input hidden style="display:none" type=file accept="video/*" id=clip></label>'+(n?btn('Download photos','orbitZip()','plain')+'</details>':'')+'</div>'+btn('My scans','home()','plain'))
 if(n){
 let sid=id,path='/fitted/'+sid,slot=$('studioState'),box=slot
 let opts=$('captureOptions'),meta=records.get(sid+'/meta')
 let timer,ticker,wasSent=false,requestPending=false
 const ready=()=>{
 clearTimeout(timer);clearInterval(ticker);meta.ready=true;meta.building=false;opts.hidden=true
 localStorage.removeItem('fit:'+sid)
 slot.innerHTML='<a class=btn style="background:#1e312a;color:white" href="'+path+'">View white 3D model →</a>'+btn('Download photos','orbitZip()','plain')
 }
 const endpoint='/jobs/'+sid
 const phases=['Queued for the fitting worker','Starting','Loading views','Separating the person','Aligning cameras','Checking the full circle','Building the surface','Checking the fit','Applying tape measurements','Saving model','Complete']
 const labels=['Waiting for Modal','Starting reconstruction','Loading saved photos','Separating the person','Aligning cameras','Checking coverage','Building the 3D surface','Checking the fit','Applying tape measurements','Saving your model','Opening your model']
 function later(ms=6000){clearTimeout(timer);if(slot.isConnected)timer=setTimeout(poll,ms)}
 function panel(title,detail,step,start){
  clearInterval(ticker);opts.hidden=true
  box.innerHTML='<section style="background:#102725;color:#f8f6ef;padding:24px;border-radius:24px"><div style="display:flex;justify-content:space-between;font-size:13px;color:#bfe1ce"><span>3D MODEL</span><span data-clock></span></div><h3 style="font:normal 27px/1.2 Georgia;margin:18px 0;color:#fff"></h3><progress aria-label="Reconstruction stage" style="width:100%;accent-color:#a9d8be"></progress><p style="color:#e6f2e8;font-size:16px;line-height:1.45;margin:15px 0 0"></p><div data-actions></div></section>'
  box.querySelector('h3').textContent=title
  box.querySelector('p').textContent=detail
  if(step>0){const bar=box.querySelector('progress');bar.max=phases.length;bar.value=step+1}
  if(start){
   const clock=box.querySelector('[data-clock]')
   const tick=()=>{if(!slot.isConnected){clearInterval(ticker);return}
    const secs=Math.max(0,Math.floor((Date.now()-start)/1000))
    clock.textContent=Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0')+' elapsed'}
   tick();ticker=setInterval(tick,1000)
  }
 }
 function retry(label,action){
  let button=document.createElement('button')
  button.textContent=label
  button.style.cssText='background:#e2eee4;color:#102725;margin-top:16px'
  button.onclick=action;box.querySelector('[data-actions]').append(button)
 }
 const progress=j=>{
  meta.building=true
  let step=phases.indexOf(j.phase),waiting=step===0
  let stalled=waiting&&Date.now()-j.updated>45000
  panel(labels[step]||'Generating your model',waiting?(stalled?'Your photos are saved. The worker has not started yet. Retry to reconnect.':'Request queued. Checking for a worker…'):'You can leave now. Find your model in My scans.',step,j.started||j.updated)
  if(stalled)retry('Retry connection',()=>send(j))
 }
 async function send(values){
  if(requestPending||!slot.isConnected)return
  requestPending=true;wasSent=true;clearTimeout(timer)
  panel('Starting your model','Your photos are synced. Waiting for the studio to confirm your request…',0,Date.now())
  box.scrollIntoView({block:'nearest'})
  try{
   const {height,waist,hip,count}=values
   const r=await fetch(endpoint,{method:'PUT',headers:{'X-PNY':'1'},body:JSON.stringify({height,waist,hip,count}),signal:AbortSignal.timeout(35000)})
   if(!r.ok)throw Error()
   const state=await r.json()
   if(!slot.isConnected)return
   if(state.ready)return ready()
   if(state.failed){later(50);return}
   progress(state);later(2500)
  }catch{panel('Checking your request','Your photos are saved. Reconnecting to check whether the worker started.',0);later(2000)}
  finally{requestPending=false}
 }
 const poll=async()=>{
 if(!slot.isConnected||requestPending)return
 try{
 const response=await fetch(endpoint,{cache:'no-store',signal:AbortSignal.timeout(16000)})
 if(!response.ok)throw Error()
 const j=await response.json()
 if(!slot.isConnected)return
 if(j?.ready)return ready()
 if(j&&!j.failed&&Date.now()-j.updated<3600000){
 progress(j);later();return
 }
 clearInterval(ticker);opts.hidden=!!meta.source;meta.building=false
 box.innerHTML='<label>Barefoot height (cm)<input type=number min=50 max=260 step=any required></label><details><summary>Add waist and hip (cm)</summary><label>Natural waist<input type=number min=35 max=260 step=any></label><label>Full hip<input type=number min=35 max=260 step=any></label></details><button>Build 3D model</button><p>Uses Modal credits. Height alone gives a rough estimate.</p>'
 let [h,w,b]=box.querySelectorAll('input')
 h.value=j?.height||+records.get(sid+'/meta').cm
 let prefs=JSON.parse(localStorage.getItem('fit:'+sid)||'{}')
 w.value=j?.waist||prefs.waist||'';b.value=j?.hip||prefs.hip||''
 if(w.value||b.value)box.querySelector('details').open=true
 let msg=box.querySelector('p'),button=box.querySelector('button')
 if(!j&&!wasSent&&orbitFrames(sid).length<40){
 box.innerHTML='<p>Keep filming until you’ve made one full circle. Aim for 150 frames.</p>'+btn('Resume scan','orbitCamera()')
 const resume=opts.querySelector('summary + button');if(resume)resume.hidden=true
 return
 }
 if(j||wasSent){
  const warn=document.createElement('p');warn.setAttribute('role','alert')
  warn.style.cssText='border-radius:16px;background:#f6e7d7;color:#653512;padding:16px;line-height:1.4'
  warn.textContent=(j?.failed?j.phase:'Processing could not be confirmed.')+' Your scan is saved. Check the measurements below and retry.'
  box.prepend(warn);button.textContent='Retry white model'
 }
 button.onclick=async()=>{
 if(id!==sid||![h,w,b].every(o=>o.reportValidity()))return
 if(group(sid).some(x=>x.pending)){msg.textContent='Wait for Synced, then try again.';return}
 let count=orbitFrames(sid).length
 if(count<40){msg.textContent='Resume capture to save a full circle of at least 40 frames.';return}
 button.disabled=true
 send({count,height:+h.value,waist:+w.value||null,hip:+b.value||null})
 }
 if(prefs.auto&&!j&&!wasSent&&(meta.source||orbitFrames(sid).length>=100)){
  finished=false;opts.hidden=true;box.querySelector('label').hidden=true;button.hidden=true;box.querySelector('details').hidden=true
  const go=()=>{
   if(!slot.isConnected||id!==sid||button.disabled)return
   if(group(sid).some(x=>x.pending)){
    msg.textContent='Keep this page open until your photos sync.'
    setTimeout(go,2500)
   }else button.click()
  }
  go()
 }
 }catch{panel('Reconnecting','Checking saved progress. This does not start a second build.',0);retry('Check now',()=>{clearTimeout(timer);poll()});later(10000)}
 }
 poll()
 let list=orbitFrames(id),strip=document.createElement('div')
 strip.style.cssText='display:flex;gap:4px;margin:12px 0;overflow:auto'
 opts.querySelector('details')?.append(strip)
 for(let j=0;j<Math.min(7,n);j++){let im=new Image();im.style.cssText='width:14%;aspect-ratio:1;object-fit:contain;border-radius:8px';strip.append(im);mount(im,list[Math.round(j*(n-1)/Math.max(1,Math.min(n,7)-1))])}
 }
 $('clip').onchange=e=>{let file=e.target.files[0];if(file)orbitCamera(file)}
}
let running=false,orbitJob=0
async function orbitCamera(file){
 show('camera','<div class=row><b id=fullCount>Frame the whole body</b><b id=meter></b></div><progress id=bar max=150 style="width:100%"></progress><p id=guide>Keep head and feet in view.</p><button disabled id=go>Opening camera…</button>'+btn('Back','orbitHome()','plain'))
 running=false;let job=++orbitJob,seq=sequence,importing=!!file,videoURL
 getModel().catch(()=>{});let a=document.createElement('canvas'),b=document.createElement('canvas')
 b.width=112;b.height=192
 let g=b.getContext('2d',{willReadFrequently:true}),button=$('go')
 const valid=()=>job===orbitJob&&seq===sequence
 function meter(){
 let n=orbitFrames(id).length;$('meter').textContent=n>=150?n+' frames':n+' / 150';$('bar').value=n

 }
 meter()
 try{
 if(file){
 videoURL=URL.createObjectURL(file);urls.push(videoURL)
 await new Promise((ok,no)=>{v.onloadedmetadata=ok;v.onerror=no;v.autoplay=false;v.src=videoURL;v.load()});v.pause()
 if(!Number.isFinite(v.duration)||v.duration<3)throw Error('Choose a longer video.')
 }else{
 v.removeAttribute('src')
 let stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1920},aspectRatio:{ideal:9/16}}})
 if(!valid()){stream.getTracks().forEach(t=>t.stop());return}
 v.srcObject=stream;await v.play()
 }
 if(!valid())return
 v.hidden=false;c.hidden=false;c.width=112;c.height=192;ctx.clearRect(0,0,112,192)
 let read=framing(!!file);c.style.pointerEvents='none'
 button.disabled=false;button.textContent=file?'Use this video':'Start scan';let paint=dotView(+records.get(id+'/meta').cm)
 let previewing=true; if(!file){let preview=()=>{if(!valid()||!previewing)return;if(read(a))paint(a);setTimeout(preview,170)};preview()} ; button.onclick=async()=>{
 if(running){running=false;button.disabled=true;return}
 previewing=false;c.parentElement.classList.remove('rgb');$('switchView').textContent='Show camera';running=true;button.textContent=file?'Stop import':'Finish scan';button.nextElementSibling.hidden=true;$('guide').textContent=file?'Reading video…':'Walk one slow circle. Keep head and feet in view.';let i=0
 paint=dotView(+records.get(id+'/meta').cm); try{
 while(valid()&&running&&!document.hidden&&(!file||i<150)){
 let before=performance.now()
 if(file)await new Promise((ok,no)=>{v.onseeked=ok;v.onerror=no;v.currentTime=(i+.5)*v.duration/150})
 if(!valid()||!running)break
 if(!read(a)){await new Promise(ok=>setTimeout(ok,100));continue}
 {
 let cal=locate(a),p=cal&&pose(cal,cal.f,Math.min(a.height,1280))

 paint(a,p)
 }
 let blob=await new Promise(ok=>a.toBlob(ok,'image/jpeg',.82))
 if(!blob)throw Error('Frame encoding failed.')
 if(!valid())break
 await save(id+'/0-ab150000-'+uid().slice(9),blob)
 i++;if(valid())meter()
 if(!file)await new Promise(ok=>setTimeout(ok,Math.max(0,200+before-performance.now())))
 }
 if(valid()){running=false;orbitHome(true)}
 }catch(e){if(valid()){running=false;$('error').textContent='Capture stopped. Check storage and review saved frames.';button.disabled=false;button.textContent='Resume';button.nextElementSibling.hidden=false}}
 }
 }catch(e){if(valid()){$('error').textContent='Camera or video unavailable. Review and import a video instead.'}}
}
async function orbitZip(){
 const all=orbitFrames(id),files=[],meta=records.get(id+'/meta')
 try{
 for(let [i,x] of all.entries()){
 $('error').textContent='Preparing '+(i+1)+' / '+all.length
 files.push(['frame-'+String(i).padStart(5,'0')+'.jpg',new Uint8Array(await (await photo(x)).arrayBuffer())])
 }
 files.push(['session.json',new TextEncoder().encode(JSON.stringify({heightCm:+meta.cm,timestamps:all.map(x=>x.t)}))])
 exportBlob(zip(files),'PNY-orbit.zip');$('error').textContent=''
 }catch{$('error').textContent='Could not load all frames. Reconnect and retry.'}
}
function exportBlob(blob,name){
 let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
async function reconstruct(){
 let frames=orbitFrames(id),cm=+records.get(id+'/meta').cm
 if(frames.length<30){$('error').textContent='Use at least 30 frames from a full circle.';return}
 let seq=sequence,usable=[],b=document.createElement('canvas');b.width=112;b.height=192
 let g=b.getContext('2d',{willReadFrequently:true})
 try{
 $('error').textContent='Loading the person segmentation model…';try{await getModel()}catch{throw Error('Model unavailable. Check the network and retry. Your saved frames are safe.')}for(let i=0;i<frames.length;i+=Math.max(1,Math.floor(frames.length/180))){
 if(seq!==sequence)return
 $('error').textContent='Finding outlines · '+(i+1)+' / '+frames.length
 let im=new Image(),url=URL.createObjectURL(await photo(frames[i]))
 try{im.src=url;await im.decode();b.width=im.naturalWidth;b.height=im.naturalHeight;g.drawImage(im,0,0)
 let cal=locate(b)
 if(cal){
 let small=document.createElement('canvas');small.height=360;small.width=Math.round(360*b.width/b.height);small.getContext('2d').drawImage(b,0,0,small.width,small.height)
 let f=maskOf(small)
 if(f)usable.push({...f,cal,scale:b.height*Math.min(1,1280/Math.max(b.width,b.height))})
 }
 }finally{URL.revokeObjectURL(url)}
 }
 if(seq!==sequence)return
 let fs=usable.map(x=>x.cal.f).filter(x=>x>.35&&x<2).sort((a,b)=>a-b)
 if(fs.length<10)throw Error('Too few marker views to estimate the lens. Check the floor kit.')
 let focal=fs[fs.length>>1]
 usable=usable.flatMap(x=>{let p=pose(x.cal,focal,x.scale);return p?[{...x,...p,bin:viewBin(p)}]:[]})
 let mesh=hull(usable,cm)
 show('mesh','<small>Experimental · '+usable.length+' outlines</small><h2>Captured form</h2><p>Drag to rotate. Approximate geometry from silhouettes and your entered height. Clothing, motion and background can distort the result. Unverified for sizing.</p><button id=export>Download draft OBJ · cm</button>'+btn('Back to scan','orbitHome()','alt'))
 $('export').onclick=()=>exportBlob(new Blob([obj(mesh)]),'PNY-experimental.obj')
 c.width=720;c.height=1080;c.style.pointerEvents='auto';let theta=.35
 function render(){
 ctx.clearRect(0,0,720,1080);let cs=Math.cos(theta),sn=Math.sin(theta)
 for(let [x,y,z] of mesh.vertices){
 ctx.fillStyle='rgba(255,223,165,'+Math.max(.08,.48+(z*cs-x*sn)/cm*2)+')'
 ctx.fillRect(360+(x*cs+z*sn)*945/cm,1010-y*945/cm,4,4)
 }}
 c.onpointermove=e=>{if(drag!=null){theta+=(e.clientX-drag)/95;drag=e.clientX;render()}}
 $('caption').textContent='Reconstructed surface · Drag to rotate';render()
 }catch(e){$('error').textContent=e.message}
}
boot()
</script></html>`

