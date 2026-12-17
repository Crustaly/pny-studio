import assert from 'node:assert/strict'
import studio from '../worker/index.js'
const text=await(await studio.fetch(new Request('https://test/'),{})).text()
const src=text.slice(text.indexOf(' let timer,ticker'),text.indexOf(' let list=orbitFrames(id),strip'))
const state={phase:'Aligning cameras',started:Date.now()-60000,updated:Date.now(),count:217}
const nodes={}
const el=()=>({style:{},setAttribute(){},append(){},reportValidity(){return true}})
const box={isConnected:true,querySelector:s=>nodes[s]??=el(),scrollIntoView(){},prepend(w){nodes.warn=w},querySelectorAll(){return [el(),el(),el()]}}
let calls=0,func
const ctx={records:new Map([["abc/meta",{cm:170}]]),box,slot:box,meta:{cm:170},sid:'abc',path:'/fitted/abc',opts:{},document:{createElement:el},id:'abc',btn:()=>'',localStorage:{getItem:()=>null,removeItem(){}},setInterval:()=>0,setTimeout:fn=>func=fn,clearTimeout(){},clearInterval(){},fetch:async(_,opt)=>{if(opt.method==='PUT')calls++;return Response.json(state)}}
const start=new Function(...Object.keys(ctx),src)
start(...Object.values(ctx))
await new Promise(r=>setImmediate(r))
assert.equal(nodes.h3.textContent,'Aligning cameras')
assert.match(nodes['[data-clock]'].textContent,/1:0/)
state.failed=true;state.phase='Cannot align frames'
await func()
assert.match(nodes.warn.textContent,/Cannot align/)
assert.equal(nodes.button.textContent,'Retry white model')
state.ready=true
start(...Object.values(ctx))
await new Promise(r=>setImmediate(r))
assert.match(box.innerHTML,/View white/)
assert.equal(calls,0)
console.log('PASS: elapsed clock, current stage, error, retry, saved model, no duplicate submissions')
