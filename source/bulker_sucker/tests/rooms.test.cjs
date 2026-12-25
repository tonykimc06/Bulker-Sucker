const test=require('node:test')
const assert=require('node:assert/strict')
const {createServer}=require('node:http')
const {once}=require('node:events')
const WebSocket=require('../BULKER_SUCKER/vendor/ws')
const {attachRooms}=require('../BULKER_SUCKER/rooms')
function merged(base,d){
 if(!d||typeof d!=='object'||Array.isArray(d))return d
 const out=Array.isArray(base)?base.slice():{...base}
 for(const [k,v] of Object.entries(d)){
  if(v?.$delete)delete out[k]
  else out[k]=merged(base?.[k],v)
 }
 return out
}
async function worker(t,cache){
 const server=createServer()
 attachRooms(server,{cache})
 server.listen(0,'127.0.0.1')
 await once(server,'listening')
 t.after(()=>server.close())
 return 'ws://127.0.0.1:'+server.address().port+'/api/rooms'
}
function client(t,url,request){
 const ws=new WebSocket(url)
 const c={ws,send:msg=>ws.send(JSON.stringify(msg))}
 ws.on('open',()=>c.send(request))
 ws.on('message',raw=>{
  const m=JSON.parse(raw)
  if(m.ready)c.ticket=m
  if(m.error)c.error=m.error
  if(m.s||m.d){c.s=m.s||merged(c.s,m.d);c.ack=m.ack;c.round=m.round}
 })
 t.after(()=>ws.terminate())
 return c
}
const wait=async fn=>{
 const until=Date.now()+9500
 while(!fn()){
  if(Date.now()>until)assert.fail('Timed out waiting for '+fn)
  await new Promise(done=>setTimeout(done,20))
 }
}
for(const split of [false,true])test(split?'two workers':'one worker',async t=>{
 const data=new Map()
 const cache={get:async k=>structuredClone(data.get(k)),set:async(k,v)=>data.set(k,structuredClone(v))}
 const a=await worker(t,cache),b=split?await worker(t,cache):a
 const invalid=client(t,b,{op:'join',code:'ABCDEFGH'})
 await wait(()=>invalid.error==='missing')
 const host=client(t,a,{op:'create',role:'m',look:{wing:2,skin:3}})
 await wait(()=>host.ticket)
 const code=host.ticket.code
 assert.match(code,/^[A-HJ-NP-Z2-9]{8}$/)
 const guest=client(t,b,{op:'join',code,look:{skin:1,kit:4,wing:3}})
 await wait(()=>host.s&&guest.s)
 assert.equal(guest.ticket.role,'h')
 assert.equal(guest.s.look.skin,1)
 assert.equal(host.s.look.wing,2)
 assert.equal(host.s.look.kit,4)
 assert.deepEqual(guest.s.look,host.s.look)
 const third=client(t,a,{op:'join',code})
 await wait(()=>third.error==='full')
 const impostor=client(t,b,{op:'resume',code,token:'bad'})
 await wait(()=>impostor.error==='missing')
 const z=host.s.h.z
 await wait(()=>guest.s.pre<=0)
 guest.send({seq:1,input:{k:{w:true},yaw:0}})
 await wait(()=>guest.ack===1&&host.s.h.z<z&&guest.s.h.z<z)
 guest.ws.close()
 await once(guest.ws,'close')
 const back=client(t,a,{op:'resume',code,token:guest.ticket.token})
 await wait(()=>back.s)
 assert.equal(back.ticket.role,'h')
 assert.ok(back.s.h.z<z)
 back.send({op:'leave'})
 await wait(()=>host.s.win==='m'&&host.error==='closed')
})
test('closed waiting rooms cannot be joined',async t=>{
 const a=await worker(t)
 const host=client(t,a,{op:'create',role:'h'})
 await wait(()=>host.ticket)
 host.send({op:'leave'})
 await wait(()=>host.error==='closed')
 const guest=client(t,a,{op:'join',code:host.ticket.code})
 await wait(()=>guest.error==='missing')
})
test('host can resume on another worker and a remote guest can concede',async t=>{
 const data=new Map()
 const cache={get:async k=>structuredClone(data.get(k)),set:async(k,v)=>data.set(k,structuredClone(v))}
 const a=await worker(t,cache),b=await worker(t,cache)
 const host=client(t,a,{op:'create',role:'h'})
 await wait(()=>host.ticket)
 const code=host.ticket.code
 const guest=client(t,a,{op:'join',code})
 await wait(()=>guest.s&&host.s&&host.s.pre<4.4)
 const guestClosed=once(guest.ws,'close')
 host.ws.close()
 await guestClosed
 const migrated=client(t,b,{op:'resume',code,token:host.ticket.token})
 await wait(()=>migrated.s)
 assert.ok(migrated.s.pre<4.4)
 const back=client(t,a,{op:'resume',code,token:guest.ticket.token})
 await wait(()=>back.s)
 assert.equal(back.ticket.role,'m')
 back.send({op:'leave'})
 back.ws.close()
 await wait(()=>migrated.s.win==='h'&&migrated.error==='closed')
})
test('rematch requires both votes and starts a fresh round',async t=>{
 const server=createServer()
 const rooms=attachRooms(server)
 let rounds=0
 rooms.replaceRules({start:()=>({t:0,win:'',id:++rounds}),tick:s=>{if(s.id===1)s.win='h'}})
 server.listen(0,'127.0.0.1')
 await once(server,'listening')
 t.after(()=>server.close())
 const url='ws://127.0.0.1:'+server.address().port+'/api/rooms'
 const host=client(t,url,{op:'create',role:'h'})
 await wait(()=>host.ticket)
 const guest=client(t,url,{op:'join',code:host.ticket.code})
 await wait(()=>guest.s?.win&&host.s?.win)
 host.send({op:'again'})
 await new Promise(done=>setTimeout(done,150))
 assert.equal(host.round,1)
 guest.send({op:'again'})
 await wait(()=>host.round===2&&guest.round===2)
 assert.equal(guest.s.win,'')
 assert.equal(host.s.id,2)
 host.send({op:'leave'})
 await wait(()=>guest.error==='closed')
})
test('a missed lift slows only the lifter clock on both clients',async t=>{
 const server=createServer(),rooms=attachRooms(server)
 const rules=require('../BULKER_SUCKER/sim.js')
 rooms.replaceRules({...rules,start(){
  const state=rules.start()
  state.pre=0;state.h.ex=0
  return state
 }})
 server.listen(0,'127.0.0.1')
 await once(server,'listening')
 t.after(()=>server.close())
 const url='ws://127.0.0.1:'+server.address().port+'/api/rooms'
 const host=client(t,url,{op:'create',role:'h'})
 await wait(()=>host.ticket)
 const guest=client(t,url,{op:'join',code:host.ticket.code})
 await wait(()=>host.s?.h.tempo<1&&guest.s?.h.tempo<1&&guest.s.h.beats<guest.s.m.beats)
 for(const {s} of [host,guest]){
  assert.equal(s.m.tempo,1)
  assert.equal(s.h.tempo,1/1.13)
  assert.ok(s.events.some(e=>e.type==='miss'))
 }
 host.send({op:'leave'})
 await wait(()=>guest.error==='closed')
})
