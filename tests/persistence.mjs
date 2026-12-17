import m from '../worker/index.js'
import assert from 'node:assert/strict'
const sid='f150'+'1'.repeat(32)
let objects=new Map(),n=0
let bucket={get:async k=>objects.get(k),head:async k=>objects.get(k),list:async({prefix})=>({objects:[...objects.values()].filter(o=>o.key.startsWith(prefix))}),put:async(key,b,opts={})=>{
 let old=objects.get(key)
 if((old&&opts.onlyIf?.etagDoesNotMatch==='*')||(opts.onlyIf?.etagMatches&&opts.onlyIf.etagMatches!==old?.etag))return null
 let o={key,json:()=>JSON.parse(b),etag:String(++n),customMetadata:opts.customMetadata}
 objects.set(key,o);return o
}}
globalThis.fetch=async()=>Response.json({accepted:true})
const req=(p,b)=>m.fetch(new Request('https://mock/'+p,b?{method:'PUT',headers:{'X-PNY':'1'},body:JSON.stringify(b)}:{}),{BUCKET:bucket,PNY_ENDPOINT:'mock',PNY_WAKE:'mock'})
await bucket.put('pny/'+sid+'/meta','{}',{customMetadata:{name:'First',cm:'170',t:'123'}})
let j=await(await req('jobs/'+sid,{height:170,count:150})).json()
assert(!j.ticket)
const url='https://mock/jobs/'+sid
const worker=await(await m.fetch(new Request(url,{headers:{'X-PNY-Worker':'mock'}}),{BUCKET:bucket,PNY_WAKE:'mock'})).json()
assert(worker.ticket)
assert(!(await(await req('jobs/'+sid)).json()).ticket)
assert.equal((await req('jobs/'+sid,{ticket:worker.ticket,phase:'Starting',claim:true})).status,200)
assert.equal((await req('jobs/'+sid,{ticket:worker.ticket,phase:'Starting',claim:true})).status,409)
assert.equal((await (await req('api')).json())[0].building,true)
let packet={title:'First',height:170,hip:98,waist:81,note:'Tape inputs: height.',V:'A'.repeat(16),N:'A'.repeat(16),F:'A'.repeat(16)}
assert.equal((await req('fitted/'+sid,packet)).status,200)
assert.equal((await req('fitted/'+sid,packet)).status,403)
assert((await (await req('jobs/'+sid,{height:170,count:150})).json()).ready)
assert.equal((await req('updated/'+sid,{...packet,title:'Updated'})).status,200)
assert((await(await req('fitted/'+sid)).text()).includes('<h1>Updated</h1>'))
assert((await(await req('original/'+sid)).text()).includes('<h1>First</h1>'))
let meta=(await(await req('api')).json())[0]
assert(meta.ready)
let page=await(await req('')).text(),js=page.split('<script>')[1].split('</script>')[0]
new Function(js)
let cards=js.slice(js.indexOf('function cards(){'),js.indexOf('function prep(){'))
let el={}
new Function('records','document','$','orbitFrames','group','esc',cards+';cards()')(new Map([[meta.k,meta]]),{body:{}},()=>el,()=>[],()=>[meta],x=>x)
assert(el.innerHTML.includes('/fitted/'+sid))
console.log('PASS: queue, save once, direct link, original and updated model')

