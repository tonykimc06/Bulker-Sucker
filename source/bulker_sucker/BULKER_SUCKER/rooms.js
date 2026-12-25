'use strict'
const crypto=require('node:crypto')
const {WebSocketServer}=require('./vendor/ws')
const B=require('./sim.js')
const empty=()=>({a:[],k:{}})
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const newCode=()=>Array.from(crypto.randomBytes(8),v=>alphabet[v%32]).join('')
const other=role=>role==='m'?'h':'m'
const grace=25000
function player(role,custom){
 const look={}
 for(const key of ['skin','kit','hair','gear','wing','eyes','membrane','crest']){
  const v=custom?.[key]
  look[key]=Number.isInteger(v)&&v>=0&&v<(key==='kit'?5:4)?v:0
 }
 return {role,look,token:crypto.randomUUID(),ack:0}
}
function send(ws,msg){
 if(ws?.readyState===1)ws.send(JSON.stringify(msg))
}
function fail(ws,error){
 send(ws,{error})
 ws.close(1000)
}
function ticket(ws,code,p,owner){
 send(ws,{ready:true,code,role:p.role,token:p.token,owner})
}
function ingest(p,body){
p.last=Date.now()
let i=body.input||{},k={}
for(let key of [...B.movementKeys,'space','ctrl','shift','right','left','q'])k[key]=!!i.k?.[key]
p.i.k=k;p.i.a.push(...(Array.isArray(i.a)?i.a.filter(a=>typeof a==='string'&&a.length<=40).slice(0,16):[]));p.i.a=p.i.a.slice(-24)
if(Number.isFinite(i.yaw))p.i.yaw=B.wrap(i.yaw)
p.i.pitch=Number.isFinite(i.pitch)?B.clamp(i.pitch,-1.5,1.5):0
if(Number.isFinite(i.aspect))p.i.aspect=B.clamp(i.aspect,.3,4)
if(i.press&&!p.i.press&&Number.isFinite(i.press.yaw)&&Number.isFinite(i.press.pitch)){
p.i.press={site:B.cleanSite(i.press.site),yaw:B.wrap(i.press.yaw),pitch:B.clamp(i.press.pitch,-1.4,1.4)}
}
if(i.cmd&&Array.isArray(i.cmd.ids)&&typeof i.cmd.mode==='string')p.i.cmd={ids:i.cmd.ids.filter(Number.isInteger).slice(0,B.maxKids),mode:i.cmd.mode.slice(0,24),target:Number.isInteger(i.cmd.target)?i.cmd.target:0,x:Number.isFinite(i.cmd.x)?i.cmd.x:0,z:Number.isFinite(i.cmd.z)?i.cmd.z:0}
if(Number.isSafeInteger(body.seq))p.seq=body.seq
}
// Ordered frames share an immutable baseline. Arrays are patched by index and length.
function diff(a,b){
 if(a===b)return
 if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return b
 let patch
 for(let k of Object.keys(b)){
  let v=diff(a[k],b[k])
  if(v!==undefined)(patch??={})[k]=v
 }
 if(Array.isArray(b)){
  if(a.length!==b.length)(patch??={}).length=b.length
 }else for(let k of Object.keys(a))if(!Object.hasOwn(b,k))(patch??={})[k]={$delete:1}
 return patch
}
// Each viewer needs a fresh baseline after a reconnect or a skipped frame.
function frame(peer,s,round,ack){
 const socket=peer.ws
 if(socket?.readyState!==1||(!s.win&&socket.bufferedAmount>32768))return
 const ver=peer.ver=(peer.ver||0)+1
 const full=JSON.stringify(s),next=JSON.parse(full)
 const patch=peer.base&&ver%90&&peer.round===round?diff(peer.base,next)||{}:null
 send(socket,{v:ver,ack,round,...(patch?{d:patch}:{s:next})})
 peer.base=next
 peer.round=round
}
function attachRooms(server,{cache}={}){
 const rooms=new Map()
 const wss=new WebSocketServer({server,maxPayload:8192,perMessageDeflate:false,clientTracking:false})
 let rules=B
 const restore=p=>p&&({...p,i:empty(),seq:p.ack,last:Date.now()})
 const record=p=>p&&({role:p.role,look:p.look,token:p.token,ack:p.ack,again:p.again})
 const get=key=>cache?.get(key)
 const put=(key,value)=>cache?.set(key,value,{ttl:60})
 // Only the host's worker advances the simulation. Other workers forward the
 // guest's unacknowledged commands and stream snapshots back to that guest.
 function checkpoint(r){
  if(!cache)return
  const data={host:record(r.host),guest:record(r.guest),state:r.state,at:Date.now(),round:r.round,closed:r.closed}
  const snapshot=JSON.parse(JSON.stringify(data))
  r.write=(r.write||Promise.resolve()).catch(()=>{}).then(()=>put('room:'+r.code,snapshot))
  r.saved=data.at
  return r.write
 }
 function publish(r){
  for(const p of [r.host,r.guest])if(p?.peer)frame(p.peer,r.state,r.round,p.ack)
 }
 function start(r){
  r.state=rules.start()
  const h=r.host.role==='h'?r.host:r.guest,m=h===r.host?r.guest:r.host
  const {skin,kit,hair,gear}=h.look,{wing,eyes,membrane,crest}=m.look
  r.state.look={skin,kit,hair,gear,wing,eyes,membrane,crest}
  r.round++
  r.clock=performance.now()
  r.bank=0
  for(const p of [h,m]){p.i=empty();p.again=false}
  publish(r)
  r.saved=0
 }
 function finish(r,leaver){
  if(r.closed)return
  clearInterval(r.timer)
  rooms.delete(r.code)
  r.closed=true
  if(r.state){
   if(!r.state.win)r.state.win=other(leaver.role)
   publish(r)
  }
  for(const p of [r.host,r.guest])if(p?.peer)fail(p.peer.ws,'closed')
  checkpoint(r)?.catch(report)
 }
 function report(err){console.warn('Room sync:',err.message)}
 function apply(p,msg){
  if(Number.isSafeInteger(msg.seq)&&msg.seq>p.seq&&msg.input)ingest(p,msg)
 }
 async function sync(r){
  if(!cache||r.syncing||r.closed||!r.host.peer)return
  const now=Date.now()
  const local=r.guest?.peer
  if(local&&now-r.saved<2000)return
  if(!local&&now-r.read>(r.guest&&!r.state.win?55:500)){
   r.read=now
   r.syncing=true
   try{
    const relay=await get('guest:'+r.code)
    if(r.closed||!r.host.peer||r.guest?.peer)return
    if(relay&&now-relay.at<grace){
     if(!r.guest&&!relay.left){
      r.guest=restore(relay.player)
      start(r)
     }
     const p=r.guest
     if(p&&p.token===relay.player.token){
      if(relay.left)return finish(r,p)
      if(relay.again===r.round&&r.state.win)p.again=true
      if(relay.at>p.last-5000){
       p.last=Math.max(p.last,relay.at)
       for(const msg of relay.pending)apply(p,msg)
      }
     }
    }
   }finally{r.syncing=false}
  }
  if(r.closed||r.syncing||!r.host.peer||Date.now()-r.saved<(r.guest&&!r.guest.peer&&!r.state.win?60:2000))return
  r.syncing=true
  try{await checkpoint(r)}finally{r.syncing=false}
 }
 function step(r){
  const now=Date.now()
  for(const p of [r.host,r.guest])if(p){
   if(now-p.last>grace)return finish(r,p)
   if(now-p.last>450)p.i=empty()
  }
  if(r.state?.win&&r.host.again&&r.guest.again)start(r)
  if(r.state&&!r.state.win&&r.host.peer){
   const t=performance.now(),dt=1000/30
   r.bank=Math.min(150,r.bank+t-r.clock)
   r.clock=t
   let changed=false
   while(r.bank>=dt&&!r.state.win){
    const h=r.host.role==='h'?r.host:r.guest
    rules.tick(r.state,h.i,(h===r.host?r.guest:r.host).i)
    for(const p of [r.host,r.guest]){
     p.ack=p.seq
     p.i={...p.i,a:[],cmd:null,press:null}
    }
    r.bank-=dt
    changed=true
   }
   if(changed)publish(r)
   if(r.state.win)r.saved=0
  }
  sync(r).catch(report)
 }
 function install(code,data){
  const r={code,host:restore(data.host),guest:restore(data.guest),state:data.state,round:data.round||0,
   clock:performance.now(),bank:0,read:0,saved:0}
  rooms.set(code,r)
  r.timer=setInterval(()=>step(r),16)
  r.timer.unref?.()
  return r
 }
 function bind(peer,r,p){
  const ws=peer.ws
  p.peer?.ws.close(1012)
  p.peer=peer
  p.last=Date.now()
  peer.message=msg=>{
   if(p.peer!==peer||r.closed)return
   p.last=Date.now()
   if(msg.op==='leave')return finish(r,p)
   if(msg.op==='again'&&r.state?.win){p.again=true;r.saved=0}
   apply(p,msg)
  }
  peer.disconnect=()=>{
   if(p.peer!==peer||r.closed)return
   p.peer=null
   p.i=empty()
   if(p===r.host&&cache){
    clearInterval(r.timer)
    rooms.delete(r.code)
    checkpoint(r)?.catch(report)
    r.guest?.peer?.ws.close(1012)
   }
  }
  ticket(ws,r.code,p,p===r.host)
  if(r.state)frame(peer,r.state,r.round,p.ack)
 }
 async function relayGuest(peer,code,data){
  const ws=peer.ws,p=data.guest
  let pending=[],again=0,left=false,accepted=false,lastFrame=0,lastContact=Date.now(),timer
  let writing=Promise.resolve()
  function write(){
   const packet={at:Date.now(),player:p,pending,again,left}
   writing=writing.catch(()=>{}).then(()=>put('guest:'+code,packet))
   return writing
  }
  peer.disconnect=()=>clearTimeout(timer)
  peer.message=msg=>{
   lastContact=Date.now()
   if(msg.op==='leave'){
    left=true
    clearTimeout(timer)
    write().catch(report).finally(()=>ws.close())
    return
   }
   if(msg.op==='again')again=peer.round
   if(msg.input&&Number.isSafeInteger(msg.seq)&&msg.seq>p.ack){
    pending.push(msg)
    if(pending.length>24)pending.shift()
   }
  }
  async function pump(){
   if(ws.readyState!==1||left)return
   if(Date.now()-lastContact>grace)return ws.close(1012)
   let delay=100
   try{
    await write()
    if(left)return
    const next=await get('room:'+code)
    if(!next||Date.now()-next.at>grace)return fail(ws,'missing')
    if(next.guest&&next.guest.token!==p.token)return fail(ws,'full')
    if(next.guest){
     if(!accepted){accepted=true;ticket(ws,code,p,false)}
     p.ack=next.guest.ack
     pending=pending.filter(m=>m.seq>p.ack)
     if(lastFrame!==next.at){
      frame(peer,next.state,next.round,p.ack)
      lastFrame=next.at
     }
     delay=next.state.win?450:45
    }
    if(next.closed)return fail(ws,'closed')
   }catch(err){report(err);delay=350}
   if(left)return
   if(ws.readyState===1)timer=setTimeout(()=>pump().catch(report),delay)
  }
  await pump()
 }
 async function open(peer,msg){
  const ws=peer.ws
  if(rooms.size>=64&&msg.op==='create')return fail(ws,'busy')
  if(msg.op==='create'){
   const code=newCode()
   const r=install(code,{host:player(msg.role==='m'?'m':'h',msg.look)})
   try{await checkpoint(r)}catch(err){finish(r,r.host);throw err}
   if(ws.readyState!==1)return finish(r,r.host)
   return bind(peer,r,r.host)
  }
  const code=msg.code
  if(!['join','resume'].includes(msg.op)||typeof code!=='string'||!/^[A-HJ-NP-Z2-9]{8}$/.test(code))return fail(ws,'missing')
  let r=rooms.get(code)
  const data=r||await get('room:'+code)
  if(ws.readyState!==1)return
  if(!data||data.closed||(!r&&Date.now()-data.at>grace))return fail(ws,'missing')
  r=rooms.get(code)
  if(msg.op==='resume'){
   if(msg.token===data.host.token){
    if(!r)r=install(code,data)
    return bind(peer,r,r.host)
   }
   if(!data.guest||msg.token!==data.guest.token)return fail(ws,'missing')
  }else if(data.guest||r?.guest)return fail(ws,'full')
  const guest=data.guest||player(other(data.host.role),msg.look)
  if(!r)return relayGuest(peer,code,{guest})
  if(!r.guest)r.guest=restore(guest)
  bind(peer,r,r.guest)
  if(!r.state)start(r)
  await checkpoint(r)
 }
 wss.on('connection',(ws,req)=>{
  const origin=req.headers.origin
  if(req.url.split('?')[0]!=='/api/rooms'||(origin&&origin!=='https://'+req.headers.host&&origin!=='http://'+req.headers.host))return ws.close(1008)
  const peer={ws}
  let started=false,count=0
  const timer=setInterval(()=>{
   if(!peer.message)return ws.terminate()
   send(ws,{ping:true})
   count=0
  },10000)
  ws.on('close',()=>{clearInterval(timer);peer.disconnect?.()})
  ws.on('error',()=>ws.terminate())
  ws.on('message',(raw,binary)=>{
   if(binary||++count>1200)return ws.close(1008)
   try{
    const msg=JSON.parse(raw.toString())
    if(!msg||typeof msg!=='object')return ws.close(1007)
    if(!started){
     started=true
     open(peer,msg).catch(e=>{report(e);fail(ws,'busy')})
    }else peer.message?.(msg)
   }catch{ws.close(1007)}
  })
 })
 return {replaceRules(next){if(rooms.size)return false;rules=next;return true}}
}
module.exports={attachRooms}
