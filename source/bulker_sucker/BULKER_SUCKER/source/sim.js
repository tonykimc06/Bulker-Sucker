const B=(()=>{
const parts=['팔','가슴','어깨','등','하체'],gym=['덤벨 컬','벤치프레스','숄더프레스','랫풀다운','스쿼트'],
stations=[[-3,5],[3,5],[5,-4],[-4,-5],[-6.7,0]].map(([x,z],j)=>({x,z,i:j})),heights=[1.25,1.36,1.45,1.33,.64],maxKids=16,birthCost=8,soulCost=1,maxDrops=16*maxKids,dt=1/30
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),dis=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),dist=(a,b)=>Math.hypot(dis(a,b),a.y-b.y),dir=a=>({x:Math.sin(a),z:-Math.cos(a)}),angle=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
const lv=n=>clamp(Math.floor(n/10),0,3),power=(h,i)=>1-Math.min(.30,h.loss[i]/120)
const stageReps=20,ruinStage=4,startingHP=500,repHP=5,armorHP=30
const stages=[1,1.22,1.45,1.75,3.25,4.25,5.3,6.4]
const ranks=['루키','파이터','헤비급','챔피언','거인','타이탄','콜로서스','월드 클래스']
const fieldNames=['물건 컬','푸쉬업','물건 숄더프레스','건물 풀업','통나무 스쿼트']
const sizeOf=h=>h.size||1
// The standing height shown in the HUD determines whether a roof is usable.
const heightOf=h=>1.95*sizeOf(h)
function pullupFits(h,top){return heightOf(h)<=top+1e-6&&top<=2.11*sizeOf(h)+1e-6}
// Bend around the hips with the same drop and lean as the animated rig.
function posture(h,y){
 const c=h.crouch||0,g=sizeOf(h)
 if(!c)return {x:h.x,y:h.y+y*g,z:h.z}
 const d=dir(h.facing??h.a),rise=Math.max(0,y-.91)
 const forward=(rise*Math.sin(.58*c)-.086*c)*g
 return {x:h.x+d.x*forward,y:h.y+g*(y-.32*c-rise*(1-Math.cos(.58*c))),z:h.z+d.z*forward}
}
function stance(h,k){
 const grounded=!h.air&&(h.y<=.001||h.onRoof)&&h.ex<0
 h.crouch=grounded?clamp(Math.round((h.crouch||0)*5)+(k.ctrl?1:-1),0,5)/5:0
}
const growth=n=>stages[clamp(Math.floor(n/stageReps),0,stages.length-1)]
function build(h){
 // The first few reps show up immediately. Skill tiers still advance every ten.
 const [arms,chest,shoulders,back,legs]=h.rep.map(n=>Math.sqrt(clamp(n/30,0,1)))
 const width=1+.24*chest+.20*back
 return {arms,chest,shoulders,back,legs,arm:1+.95*arms,deltoid:1+.85*shoulders,
  thigh:1+.64*legs,width,depth:1+.65*chest+.12*back,
  spread:.335*width+.052*shoulders+.031*arms,hips:.146+.073*legs}
}
function evolveAthlete(s){
 const h=s.h
 h.total=h.rep.reduce((a,b)=>a+b,0)
 const stage=Math.min(stages.length-1,Math.floor(h.total/stageReps))
 if(h.stage===stage)return
 h.stage=stage;h.growFrom=sizeOf(h);h.growAt=s.t
 if(stage>=ruinStage&&s.collapse==null){
  h.ex=-1;h.field=null;h.v=h.jump=h.air=0;h.y=0;h.onRoof=false
  s.collapse=s.t
  event(s,'collapse',h,'천장 붕괴!')
 }else event(s,'bulk',h,ranks[stage]+' 진화　·　키 '+(1.95*stages[stage]).toFixed(1)+'m')
}
function updateGrowth(s){
 const h=s.h
 if(h.growAt!=null){
  let f=clamp((s.t-h.growAt)/1.05,0,1)
  h.size=h.growFrom+(stages[h.stage]-h.growFrom)*f*f*(3-2*f)
  if(f===1)delete h.growAt
 }
 if(s.collapse!=null&&!s.ruined&&s.t-s.collapse>=.82){
  s.ruined=true
  event(s,'ruin',h,'맨몸운동 해금　·　빈손 E 푸쉬업　/　건물 앞 E 풀업')
 }
 for(const o of s.objects){
  if(o.used)continue
  if(s.collapse!=null&&o.y>=6.26&&Math.abs(o.x)<10.1&&Math.abs(o.z)<10.1)o.falling=true
  if(!o.falling)continue
  const floor=surface(o.x,o.z,o.y,s)
  o.vy=(o.vy||0)-21*dt;o.y=Math.max(floor,o.y+o.vy*dt)
  if(o.y<=floor+.001){o.y=floor;delete o.falling;delete o.vy}
 }
}
function ledge(s,v){
 const h=s.h,g=sizeOf(h)
 if(!s.ruined||h.held>=0||h.y>.08||h.air)return null
 const forward=dir(v?.yaw??h.a)
 let best=null
 for(const b of blocks){
  const x=clamp(h.x,b.x-b.w,b.x+b.w),z=clamp(h.z,b.z-b.l,b.z+b.l)
  const d=Math.hypot(x-h.x,z-h.z)
  if(!d||d>1.12*g+1.2||best&&best.d<=d||((x-h.x)*forward.x+(z-h.z)*forward.z)/d<.68)continue
  const xd=Math.abs(x-h.x)>Math.abs(z-h.z)
  const yaw=xd?Math.sign(x-h.x)*Math.PI/2:z>h.z?Math.PI:0
  const edge={x:xd?x:clamp(x,b.x-b.w+Math.min(b.w,.42*g),b.x+b.w-Math.min(b.w,.42*g)),z:xd?clamp(z,b.z-b.l+Math.min(b.l,.42*g),b.z+b.l-Math.min(b.l,.42*g)):z}
  best={...edge,top:b.top,yaw,d,id:b.id,ok:pullupFits(h,b.top),tooLow:heightOf(h)>b.top+1e-6}
 }
 return best
}
function fieldMove(s,v,key){
 const h=s.h
 if(!s.ruined||h.air||h.y>.08||h.jump>0)return null
 if(h.held>=0){
  const wood=s.objects[h.held].k>=11
  const i=key==='press'?2:key==='curl'?0:wood?4:0
  return {i,yaw:h.a,name:i===4?loot[s.objects[h.held].k].name+' 스쿼트':fieldNames[i]}
 }
 if(key!=='e')return null
 const edge=ledge(s,v)
 if(edge?.ok)return {i:3,yaw:edge.yaw,edge,name:fieldNames[3]}
 return {i:1,yaw:h.a,name:fieldNames[1]}
}
function startExercise(s,v,key){
 const h=s.h
 if(h.ex>=0){if(key==='e'){h.ex=-1;h.field=null}return}
 if(s.collapse!=null&&!s.ruined){
  if(key==='e'&&!h.cpu)h.afterCollapse=true
  return
 }
 const field=fieldMove(s,v,key),i=field?field.i:key==='e'?near(s,v):-1
 if(i<0)return
 h.crouch=0;h.field=field;h.ex=i;h.curlSide=1;h.seq=0
 h.lookYaw=h.a;h.lookPitch=h.pitch||0;resetRep(h)
 // Joining near the downbeat still permits a press, without an instant miss.
 const z=timing(h)
 h.joining=z.phase>z.down-.3;h.attempt=z.phase>z.down+z.green
 h.jump=h.slamCharge=0;h.clapQueue=0;h.v=0;h.air=0
 event(s,'gym',h,field?.name||gym[i])
}
function player(x,y,z,a,hp){return{x,y,z,a,hp,max:hp,v:0,stun:0,casts:{},cd:{},motions:{},act:'',anim:0,walk:0,dmg:0}}
// These blocks are part of the playable city. Distant skyline meshes are scenic.
const arenaRadius=54
const blocks=[
 [-23,-24,9,8,4,'동네세탁소'],[23,-24,10,8,6.2,'한솥'],
 [-24,23,9,9,6.5,'모닝베이커리'],[23,24,10,8,4.3,'맘스터치'],
 [-8,-27,8,7,3.6,'GS25'],[9,-28,9,7,6.8,'메가MGC커피'],
 [-9,28,8,7,6.5,'다이소'],[10,28,8,7,10.9,'HDEX'],
 [28,10,7,9,5.2,'올리브영'],[28,-8,7,9,13.8,'한빛약국'],
 [-28,8,7,9,4.1,'김가네'],[-28,-8,7,9,8.9,'동네서점'],
 [-21,-39,11,8,9.5,'한빛부동산'],[22,-39,11,8,13.2,'오복칼국수'],
 [-39,-18,8,11,9.4,'도담안경'],[-39,18,8,11,7.2,'천일꽃집'],
 [39,-18,8,11,6.4,'스시마루'],[39,18,8,11,13.4,'서울문구'],
 [-20,39,11,8,10.2,'한강신협'],[21,39,11,8,10.4,'여우사진관'],
 [-44,-42,12,12,11.5,'소소반점'],[44,-42,12,12,7.8,'서림철물'],
 [44,42,12,12,12.9,'별빛분식'],[-44,42,12,12,9.3,'정성약국'],
 [-8,-47,9,10,6.7,'OpenAI'],[9,-47,9,10,10,'SAMSUNG'],
 [-7,47,10,9,9,'초록마트'],[8,47,10,9,6.4,'밀밭제과'],
 [-47,0,9,13,13.6,'한길공인중개사'],[47,0,9,13,7,'봉봉치킨']
].map(([x,z,w,l,top,name],i)=>({x,z,w:w/2,l:l/2,y:top/2,h:top/2,top,name,id:i}))
function blockAt(x,z,pad=0){
 return blocks.find(b=>Math.abs(x-b.x)<b.w+pad&&Math.abs(z-b.z)<b.l+pad)
}
function surface(x,z,y=Infinity,s){
 if(s?.collapse==null&&Math.abs(x)<10.1&&Math.abs(z)<10.1&&y>=6.26)return 6.28
 let b=blockAt(x,z)
 return b&&y>=b.top-.02?b.top:0
}
// name, shoulder tier, base damage, knockback, throw scale, swept radius, ground clearance
const loot=[
 ['덤벨',0,10,1.2,1,.185,0],['상자',1,20,2.1,.7,.33,.78],
 ['자동차',2,35,3.8,.56,.52,1.42],['대형 블록',3,50,5.1,.5,.87,2.33],
 ['안전콘',0,9,1.05,.88,.225,.47],['타이어',0,13,1.6,.9,.32,.62],
 ['드럼통',1,5,3.2,.77,.37,.68],['벤치',1,25,2.9,.69,.46,1.01],
 ['자판기',2,36,3.9,.64,.49,.94],['배달 스쿠터',2,32,3.5,.7,.48,1.04],
 ['대형 쓰레기통',3,46,4.8,.67,.72,1.36],['나무',2,30,3.7,.86,.61,.56],['전봇대',2,34,4.1,.82,.52,.56]
].map(([name,tier,damage,push,scale,r,clearance])=>({name,tier,damage,push,scale,r,clearance}))
const drumKind=6,blastRadius=3.5
const placements=[
 [-1.7,3.7,0],[2,-4,0],[6,3,0],[-6,-3,0],[0,0,0],[-7,6,1],[7,-6,1],
 [4,-16,2],[14,7,2],[-16,-6,2],[-12,14,2],[23,0,3],[0,24,3],[-16,-26,3],
 [-2,-12,4],[-3.3,-12,5],[2.6,-12.3,6],[6.3,-11.8,8],[-6.6,-12,7],[-4.1,-16.1,9],
 [13.65,-3.6,5],[13.7,2.3,4],[16.4,-6,7],[19.6,3.7,10],[-12.4,3.6,6],[-13,-2.4,9],[-17.2,2.7,5],[-18,10,8],
 [-3.8,12,7],[2,12.4,6],[5,13,9],[1.6,16.5,4],[-5.6,15.8,10],[7.8,19.6,5],
 [-13.6,-21,8],[1.5,-23,7],[15.4,-24,6],[-19,16,9],[20,-15,10],[22,15.3,4],
 [-33.7,2.8,2],[32,-2,9],[2,32,2],[-2,-33,9],[-32,-32,10],[32,-32,2],[-32,32,6],[32,32,9],
 [-17,-33,4],[18,32,7],[36,2,6],[-35,6,8],[36,-33,5],[-3,39,8],[2.7,-40,10],
 [-43,29,2],[43,-31,6],[30,45,8],[-28,-46,9],[46,27,7],[-45,-30,5],[0,49,4],
 [5.9,-5.8,5,6.28],[-5.9,5.8,6,6.28],
 ...blocks.map((b,i)=>[b.x+b.w*.53,b.z-b.l*.44,[6,8,5,9,4,7,1,10][i%8],b.top]),
 ...[-18,-12,-6,6,12,18].flatMap(x=>[[x===6?7:x,-18,11],[x===-18?-16.6:x,18,11]]),
 ...[-15.2,15.2].flatMap(x=>[-15.2,-9.1,0,9.6,15.2].map(z=>[x,z,12]))
]
// The two pavements avoid the street furniture, the gym doors and the skyline.
const pavements=[[-14.16,12.27,-13.55,17.3],[-20.04,18.12,-19.12,17.99]]
function onPavement(i,u){
 let [x,r,z,b]=pavements[i],w=r-x,l=b-z,n=2*(w+l)
 u=(u%n+n)%n
 if(u<w)return {x:x+u,z}
 if((u-=w)<l)return {x:r,z:z+u}
 if((u-=l)<w)return {x:r-u,z:b}
 return {x,z:b-(u-w)}
}
function advanceWalker(p,d){
 let i=p.id<=10?0:1,k=i?-1:1
 p.u+=d*k
 let a=onPavement(i,p.u-.42*k),b=onPavement(i,p.u+.42*k),mid=onPavement(i,p.u)
 p.x=(a.x+b.x+mid.x*2)/4;p.z=(a.z+b.z+mid.z*2)/4;p.a=angle(a,b)
}
const walkerYield=.25
const pedestrianStarts=[13.12,20,30,41,54,65,79,88,100,109,3,12.4,30,47,56,68,85,97,108,119,132,142,21.2,38.5,62,76.5,91,125.5]
function streetLife(){
 return pedestrianStarts.map((u,i)=>{
  let p={u,id:i+1,hp:20,y:0}
  advanceWalker(p,0);return p
 })
}
function introWalker(p,pre){
 let q={...p}
 advanceWalker(q,-pre*(q.id<=10?1.19:1.32))
 return q
}
function walkersTick(s){
 for(let p of s.people){
  if(!p.hp)continue
  const m=s.m,bitten=m.meal===p.id||s.kids.some(k=>k.meal===p.id),heading=p.a
  advanceWalker(p,dt*(p.id<=10?1.19:1.32)*(bitten?.5:1))
  if(p.recoil){
   const r=p.recoil
   r.age+=dt
   const f=(1-Math.exp(-12*r.age))*Math.exp(-2.5*Math.max(0,r.age-.18))
   const step=r.length*f,wall=trace(s,{...p,y:1},r,step,'',.18)
   const d=wall.type==='none'?step:Math.max(0,wall.t-.01)
   p.x+=r.x*d;p.z+=r.z*d
   if(r.age>2.2)delete p.recoil
  }
  if(m.meal===p.id){
   // Carry the bite around corners in the pedestrian's local frame.
   m.approach=wrap(m.approach+wrap(p.a-heading))
   m.x=p.x+.18*Math.sin(m.approach);m.z=p.z-.18*Math.cos(m.approach)
   m.facing=angle(m,p)
  }
 }
}
// Test the reticle against the pedestrian's head, body and legs, up to the
// first solid obstruction. Expand the same body parts for swept throw collisions.
function passerHit(s,o,d,hit,pad=0,volley=0){
 for(let p of s.people){
  if(!p.hp&&!(volley&&s.pellets?.[volley+':'+p.id]))continue
  if(Math.abs(p.x-o.x)>hit.t+.45+pad||Math.abs(p.z-o.z)>hit.t+.45+pad)continue
  let right=dir(p.a+Math.PI/2)
  const head=ballTime(o,d,{...p,y:1.586},.218+pad)
  let t=Math.min(head,boxTime(o,d,{...p,y:1.13},.226+pad,.296+pad,.212+pad))
  for(let n of [-1,1]){
   let leg=add(p,right,n*.104),arm=add(p,right,n*.232)
   t=Math.min(t,boxTime(o,d,{...leg,y:.42},.086+pad,.417+pad,.114+pad),ballTime(o,d,{...arm,y:1.23},.113+pad))
  }
  if(t>=0&&t<hit.t)hit={t,type:'walker',id:p.id,point:add(o,d,t),head:t===head}
 }
 return hit
}
function streetTarget(s,v){
 if(v?.hit?.type!=='walker')return null
 let p=s.people[v.hit.id-1]
 return p?.hp>0?p:null
}
function canSip(s,v){
 let p=streetTarget(s,v),m=s.m
 return !!p&&!m.latched&&!m.meal&&!m.cool&&!m.stun&&!(m.dive>0)&&dist(m,v.hit.point)<=biteRange&&clearPath(s,m,v.hit.point)
}
function leaveStreet(m){
 let d=dir(m.approach||0)
 m.x+=d.x*.84;m.z+=d.z*.84;m.y+=.14
 m.meal=m.seek=m.feed=m.dive=0;m.cool=.44;m.walk=0;m.casts={}
}
function streetBite(s,I,press,moving){
 const m=s.m
 if(!m.seek&&!m.meal){
  if(m.latched||m.cool||m.dive>0||m.casts.bite||!I.a.includes('left'))return false
  let v=press||sight(s,'m')
  if(!canSip(s,v))return false
  let p=streetTarget(s,v)
  m.seek=p.id;m.dive=.46;m.approach=angle(p,m);m.biteHeight=clamp(v.hit.point.y,.86,1.58);m.site=null;m.feed=0
 }else if(I.a.includes('left')||moving&&m.feed>.35){leaveStreet(m);return true}
 let p=s.people[(m.meal||m.seek)-1]
 if(!p?.hp){leaveStreet(m);return true}
 let q=add({...p,y:m.biteHeight},vector(m.approach,0),.18)
 if(m.seek){
  if(!clearPath(s,m,q)){leaveStreet(m);return true}
  toward(m,q,10);m.dive-=dt
  if(dist(m,q)>.24&&m.dive>0)return true
  m.meal=m.seek;m.seek=m.dive=0
  event(s,'sip',m,'행인 흡혈')
 }
 Object.assign(m,q);m.casts={};m.walk=0;m.facing=angle(m,p);m.tilt=0
 heartbeat(s,I,p)
 return true
}
function drinkWalker(s,bug,p,amount){
 const drained=Math.min(p.hp,amount),credit=drained*walkerYield
 p.hp-=drained;if(bug!==s.m)bug.feed+=dt
 if(bug===s.m)receive(s,credit)
 else childSip(s,bug,credit)
 if(p.hp<1e-7){
  p.hp=0;p.fell=s.t
  if(s.m.meal===p.id||s.m.seek===p.id)leaveStreet(s.m)
  event(s,'drained',p,'행인 흡혈 완료')
  kill(s,p,'m','walker')
 }
}
function introLength(){return 4.6}
// The unused first argument keeps older launchers compatible with untimed matches.
function start(_duration,train=false,difficulty=1){
const rhythm={beats:-1,tempo:1,fatigue:0,rest:0}
let h=Object.assign(player(0,0,6,0,startingHP),rhythm,{energy:0,wingCap:0,crouch:0,total:0,size:1,stage:0,field:null,rep:Array(parts.length).fill(0),marks:[],currentMark:parts.map(()=>-1),loss:Array(parts.length).fill(0),welts:Array(parts.length).fill(0),sites:Array(parts.length).fill(null),slow:0,perfect:0,combo:0,record:0,ex:-1,attempt:false,seq:0,held:-1,air:0,jump:0}),
m=Object.assign(player(0,1.37,-17.3,Math.PI,12),rhythm,{destination:null,armor:0,spares:[],blood:0,spent:0,souls:0,guns:[0],ammo:[0,0,0,0],holders:[0,0,0,0],loading:[0,0,0,0],cooldowns:[0,0,0,0],slot:0,aim:false,offers:[1,2,3],round:0,mods:{power:0,rapid:0,brood:0,frost:0,quick:0},dash:null,part:1,latched:false,spawn:0,feed:0,dive:0})
let objects=placements.map(([x,z,k,y=0],id)=>({x,y,z,k,id,used:0}))
return {h,m,objects,people:streetLife(),kids:[],next:1,t:0,pre:train?0:introLength(),r:arenaRadius,drops:[],dropId:0,childBlood:0,lastDonor:0,train,win:'',events:[],eid:0,shots:[],bot:{level:difficulty,next:2,goal:0,flight:0,wait:0,turn:1,attempt:0}}
}
function event(s,type,p,txt=''){
 s.events.push({id:++s.eid,type,x:p.x,y:p.y,z:p.z,txt,t:s.t})
 // A single blast can emit a hit, a kill and a soul for every member of a swarm.
 while(s.events.length>32&&(s.events.length>128||s.t-s.events[0].t>1))s.events.shift()
}
// One projection for the renderer, input prompts and authoritative simulation.
// Camera orbit angles are independent of the actual direction from the character to the reticle.
const add=(o,d,t)=>({x:o.x+d.x*t,y:o.y+d.y*t,z:o.z+d.z*t})
const sub=(a,b)=>({x:a.x-b.x,y:a.y-b.y,z:a.z-b.z})
const dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z
const unit=v=>{let l=Math.hypot(v.x,v.y,v.z)||1;return{x:v.x/l,y:v.y/l,z:v.z/l}}
const vector=(yaw,pitch)=>({x:Math.sin(yaw)*Math.cos(pitch),y:Math.sin(pitch),z:-Math.cos(yaw)*Math.cos(pitch)})
const angles=v=>({yaw:Math.atan2(v.x,-v.z),pitch:Math.atan2(v.y,Math.hypot(v.x,v.z))})
const muzzle=(p,human)=>human?posture(p,1.36):{x:p.x,y:p.y,z:p.z}
function ballTime(o,d,c,r){
let v=sub(c,o),t=dot(v,d),a=r*r-dot(v,v)+t*t
if(a<0)return Infinity
let b=Math.sqrt(a);return t+b<0?Infinity:Math.max(0,t-b)
}
function boxTime(o,d,c,w,h,l){
let lo=0,hi=Infinity
for(let k of ['x','y','z']){
let a=k==='x'?w:k==='y'?h:l,v=c[k]-o[k]
if(Math.abs(d[k])<1e-9){if(Math.abs(v)>a)return Infinity;continue}
let u=(v-a)/d[k],z=(v+a)/d[k];lo=Math.max(lo,Math.min(u,z));hi=Math.min(hi,Math.max(u,z))
if(hi<lo)return Infinity
}
return lo
}
// Single source of geometry for rendered props, picking, camera walls and server collisions.
const dark=0x141d32,iron=0x465671,silver=0x9eabc5,blue=0x608b87,red=0xb85a35,gold=0xe3af43
function cube(list,color,x,y,z,w,h,l){list.push({color,x,y,z,w,h,l})}
function bar(list,color,a,b,r){
let v={x:b[0]-a[0],y:b[1]-a[1],z:b[2]-a[2]}
list.push({color,a,b,r,axis:unit(v),len:Math.hypot(v.x,v.y,v.z)})
}
function dumb(list,x,y,z,k=1){
function rod(c,u,v,d){bar(list,c,[x+k*u,y,z],[x+k*v,y,z],d*k)}
rod(silver,-.51,.51,.085)
for(let n of [-1,1]){rod(dark,n*.21,n*.46,.48);rod(0xffba25,n*.46,n*.49,.24)}
}
const equipment=stations.map(({x,i})=>{
let a=[],tint=x<0?0x607770:0xa67f54
cube(a,dark,0,.035,0,2.38,.065,1.85);cube(a,tint,0,.08,.85,2.32,.03,.055)
for(let s of [-1,1]){
cube(a,iron,s*.84,.16,0,.15,.14,1.62)
{let ht=[1,1.52,1.98,2.55,2.13][i];cube(a,s<0?iron:0x8092ab,s*.83,ht/2,-.45,.15,ht,.16);cube(a,tint,s*.83,ht-.1,-.45,.19,.12,.19);for(let k=.45;k<ht-.24;k+=.22)cube(a,dark,s*.83,k,-.36,.05,.05,.04)}
if(i===0)for(let y of [.55,1.02])dumb(a,s*.48,y,-.32,.88)
}
if(i===0)for(let y of [.313,.783])cube(a,iron,0,y,-.32,1.96,.067,.26)
if(i===1){cube(a,iron,0,.26,-.12,.26,.42,1);cube(a,0x101729,0,.52,-.155,.47,.17,1.23);cube(a,tint,0,.54,.465,.44,.075,.02)}
if(i===2||i===3){cube(a,iron,0,.25,-.18,.25,.4,.38);cube(a,0x101729,0,.45,-.177,.54,.16,.485);cube(a,tint,0,.454,.071,.5,.062,.02)}
if(i===2||i===3)cube(a,dark,0,1,-.52,.69,1,.21)
if(i===4){
cube(a,iron,0,2.08,-.45,1.82,.1,.16)
for(let side of [-1,1]){
cube(a,tint,.83*side,1.48,-.28,.18,.1,.5)
cube(a,iron,.83*side,.83,.08,.11,.12,1.23)
cube(a,0xffbf36,.83*side,.89,.67,.13,.22,.09)
}
}
if(i===1||i===2||i===4){let y=i===1?1.32:i===4?1.56:1.8;bar(a,silver,[-1.44,y,-.35],[1.44,y,-.35],.07);for(let s of [-1,1])for(let j of [1,1.14,1.28])bar(a,j===1.14?0xf43b45:dark,[j*s,y,-.35],[(j+.12)*s,y,-.35],.68)}
if(i===3){cube(a,iron,0,2.33,-.45,1.8,.13,.12);cube(a,iron,0,2.33,-.09,.135,.13,.79);cube(a,blue,0,2.28,.252,.155,.052,.13)}
if(i===3){bar(a,silver,[0,2.29,.252],[0,1.818,.128],.05);bar(a,dark,[-.72,1.818,.128],[.72,1.818,.128],.1)}
return a
})
// Share world-space joints between the character, weights, bite anchors and collisions.
const movable=(b,i)=>b.axis&&(i!==0||b.a[1]>.8)
const rests=equipment.map((a,i)=>a.filter(b=>movable(b,i))),frames=equipment.map((a,i)=>a.filter(b=>!movable(b,i)))
const poses=new WeakMap()
function joint(a,b,pole,l,r){
 let axis=unit(sub(b,a)),d=clamp(dist(a,b),.001,l+r),along=(l*l-r*r+d*d)/(2*d)
 let perp=unit(add(pole,axis,-(pole.x*axis.x+pole.y*axis.y+pole.z*axis.z)))
 return add(add(a,axis,along),perp,Math.sqrt(Math.max(0,l*l-along*along)))
}
// Define each rep in body lengths, then place the rig, contacts and first-person eye in the same world frame.
function liftPose(h){
 const p=localPose(h),g=sizeOf(h),st=stations[p.i],field=h.field
 if(!field&&g===1)return p
 const yaw=field?.yaw??Math.PI,face=dir(yaw),right={x:-Math.cos(yaw),z:-Math.sin(yaw)}
 const root=field?.edge?{x:field.edge.x-face.x*.40*g,z:field.edge.z-face.z*.40*g}:field?h:st
 const world=v=>({x:root.x+g*((v.x-st.x)*right.x+(v.z-st.z)*face.x),y:v.y*g,z:root.z+g*((v.x-st.x)*right.z+(v.z-st.z)*face.z)})
 const arms=p.arms.map(a=>({n:a.n,...Object.fromEntries(['shoulder','elbow','hand','hip','knee','foot'].map(k=>[k,world(a[k])]))}))
 return {...p,field,yaw,g,arms,head:world(p.head),pelvis:world(p.pelvis),chest:world(p.chest),weight:world(p.weight),anchors:p.anchors.map(world),hit:p.hit.map(([v,r])=>[world(v),r*g]),metal:field?[]:p.metal}
}
function localPose(h){
 // Scripted shots supply animation seconds. Live reps follow the player's score.
 const scripted=h.cycle!=null
 const t=scripted?h.cycle:h.joining?0:liftPhase(h)
 const start=scripted?.32:1,end=scripted?1.03:3,duration=scripted?1.5:4
 let i=h.ex,st=stations[i],side=h.curlSide||1
 let size=build(h),{hips}=size
 // Keep the elbows within reach of a fixed bar as the deltoids grow.
 let spread=size.spread>.525?.525+.046*Math.tanh((size.spread-.525)/.046):size.spread
 let cached=poses.get(h)
 if(!h.field&&cached&&!cached.outdoor&&cached.i===i&&cached.t===t&&cached.side===side&&cached.spread===spread&&cached.hips===hips&&cached.arm===size.arm&&cached.depth===size.depth&&cached.deltoid===size.deltoid)return cached
 const ease=x=>(x=clamp(x,0,1),x*x*(3-2*x))
 let u=t<end?ease((t-start)/(end-start)):1-ease((t-end)/(duration-end))
 if(i===1||i===4)u=1-u
 let bench=i===1,press=i===2,pull=i===3,squat=i===4
 let y=[.915,.753,.644,.644,.896-.397*u][i],z=[.40,.295,-.133,-.092,.344-.315*u][i]
 let tilt=[-.032+.062*u,Math.PI/2,.16-.095*u,.065+.18*u,-.075-.50*u][i]
 const outdoor=!!h.field,barHeight=h.field?.edge?.top/sizeOf(h)
 if(outdoor){
  if(i===1){y=.417-.215*u;z=-.08;tilt=-1.14-.30*u}
  if(i===2){y=.91;z=0;tilt=.065-.058*u}
  if(i===3){
    // Tuck the legs for low roofs so the hips never pass through the pavement.
    const low=clamp((1.46-barHeight)/.75,0,1)
    y=Math.max(.24,barHeight-1.115)+(.495-.22*low)*u;z=0;tilt=.12-.16*u-.32*low
   }
  if(i===4){z=.07-.26*u}
 }
 let sn=Math.sin(tilt),cs=Math.cos(tilt)
 const at=(x,Y,Z)=>({x:st.x+x,y:Y,z:st.z+Z}),trunk=(x,l,f=0)=>at(x,y+.06+cs*l+sn*f,z-sn*l+cs*f)
 let pelvis=at(0,y,z),chest=trunk(0,.434),head=trunk(0,.849,.048)
 let weight=bench?at(0,1.474-.407*u,-.249+.159*u):press?at(0,1.399+.508*u,.177-.339*u*u*u*u):pull?at(0,1.818-.515*u,.128+.013*u):trunk(0,.60,-.115)
 if(outdoor&&i===2)weight=at(0,1.57+.49*u,.33-.24*u)
 if(outdoor&&i===3)weight=at(0,barHeight+.035,.40)
 let arms=[],hit=[[head,.202],[chest,.29*size.depth],[trunk(0,.218),.236*size.depth],[pelvis,.218]],metal=[]
 const xyz=p=>[p.x-st.x,p.y,p.z-st.z]
 if(i===3){bar(metal,silver,[0,2.29,.252],xyz(weight),.043);bar(metal,dark,xyz({...weight,x:weight.x-.79}),xyz({...weight,x:weight.x+.79}),.085)}
 else if(i>0)for(let b of rests[i])bar(metal,b.color,[b.a[0],weight.y,weight.z-st.z],[b.b[0],weight.y,weight.z-st.z],b.r)
 for(let n of [-1,1]){
 let shoulder=trunk(n*spread,.544),hip=at(n*hips,y,z),hand,elbow
 if(outdoor&&i===1){
  hand=at(n*.405,.075,.59)
  elbow=joint(shoulder,hand,{x:n*.8,y:.05,z:-1},.357,.328)
 }else if(outdoor&&i===3){
  hand=at(n*.369,barHeight+.035,.40)
  elbow=joint(shoulder,hand,{x:n*.82,y:-.6,z:-1},.357,.328)
 }else if(outdoor&&i===2){
  hand=at(n*.284,weight.y,weight.z-st.z)
  elbow=joint(shoulder,hand,{x:n*.95,y:-.82,z:.35},.357,.328)
 }else if(!i){
 let v=n===(outdoor?1:side)?u:0,theta=.19+2.178*v,alpha=.065+.23*v,dx=.098,drop=Math.sqrt(.357**2-dx**2)
 elbow=add(shoulder,{x:n*dx,y:-Math.cos(alpha)*drop,z:Math.sin(alpha)*drop},1)
 hand=add(elbow,{x:0,y:-Math.cos(theta),z:Math.sin(theta)},.328)
 dumb(metal,n*(spread+dx),hand.y,hand.z-st.z,.47)
 }else{
 hand={...weight,x:st.x+n*[0,.512,.477,.58,.59][i]}
 let pole=bench?[n*.93,-.32,.72]:press?[n*.91,-1,.36]:pull?[n*.72,-1,-.45]:[n*.26,-1,-.61]
 elbow=joint(shoulder,hand,{x:pole[0],y:pole[1],z:pole[2]},.357,.328)
 }
 let foot=at(n*[.204,.421,.372,.372,.32][i],.166,[.431,.61,.267,.303,.336][i])
 if(outdoor&&i===1)foot=at(n*.16,.095,-.736)
 if(outdoor&&i===2)foot=at(n*.22,.166,.05)
 if(outdoor&&i===3)foot=at(n*.17,Math.max(.14,y-.53),-.30-.22*clamp((.72-y)/.5,0,1))
 if(outdoor&&i===4)foot=at(n*.32,.166,.03)
 let knee=joint(hip,foot,{x:n*(outdoor&&pull&&y<.75?1.1:squat?.345:bench?.52:.14),y:.12,z:1},.387,.366)
 arms.push({shoulder,elbow,hand,hip,knee,foot,n})
 for(let [a,b,r] of [[shoulder,elbow,.119*size.arm],[elbow,hand,.091*size.arm],[hip,knee,.139*size.thigh],[knee,foot,.102*size.thigh]]){
 hit.push([a,r],[add(a,sub(b,a),.5),r],[b,r*.91])
 }
 }
 let anchors=[add(arms[0].shoulder,sub(arms[0].elbow,arms[0].shoulder),.58),trunk(-.074*size.width,.435,.243*size.depth),arms[1].shoulder,trunk(0,.414,-.254*size.depth),add(arms[0].hip,sub(arms[0].knee,arms[0].hip),.56)]
 let pose={i,t,outdoor,side,spread,hips,arm:size.arm,depth:size.depth,deltoid:size.deltoid,pelvis,chest,head,tilt,arms,weight,hit,anchors,metal,u}
 poses.set(h,pose);return pose
}
// Use the same primitives for the mesh and the reticle's first hit.
const props=loot.map((spec,k)=>{
 let p=[],o={k}
 const box=(c,x,y,z,w,h,l)=>cube(p,c,x,y,z,w,h,l)
 const rod=(c,a,b,d)=>bar(p,c,a,b,d)
 const drum=(c,a,b,d)=>rod(c,[0,a,0],[0,b,0],d)
 const rubber=0x101525,orange=0xff5214,ivory=0xffefd6,teal=0x099d9d
 if(k===4){
  box(rubber,0,.051,0,.57,.102,.57)
  for(let j=0;j<13;j++)drum(j===4||j===5||j===9||j===10?ivory:orange,.1+j*.052,.154+j*.052,.448-j*.028)
  drum(rubber,.778,.782,.065)
 }
 if(k===5){
  rod(rubber,[-.16,.424,0],[.16,.424,0],.848)
  for(let n of [-1,1]){
   rod(iron,[.16*n,.424,0],[.168*n,.424,0],.578)
   rod(silver,[.168*n,.424,0],[.177*n,.424,0],.498)
   rod(rubber,[.177*n,.424,0],[.184*n,.424,0],.416)
   rod(iron,[.185*n,.424,0],[.202*n,.424,0],.155)
  }
 }
 if(k===6){
  drum(0xd73325,.02,1.066,.74)
  for(let y of [.02,.29,.741,1.049])drum(0x3c4658,y-.018,y+.02,.776)
  drum(0xffcc38,.392,.642,.746);drum(iron,1.067,1.076,.709)
  rod(dark,[.19,1.076,.04],[.19,1.107,.04],.12)
 }
 if(k===7){
  for(let n of [-1,1]){
   box(dark,.74*n,.215,0,.12,.43,.47);box(iron,.74*n,.048,0,.19,.096,.64)
   box(iron,.74*n,.66,-.24,.077,.55,.075)
  }
  for(let j=0;j<4;j++)box(0xc06a38,0,.467,j*.144-.208,1.98,.086,.126)
  for(let j=0;j<3;j++)box(0xdb8750,0,.615+j*.145,-.212,1.98,.122,.061)
 }
 if(k===8){
  box(0x08778f,0,1.01,0,1.21,1.94,.83);box(rubber,0,.067,0,1.17,.134,.79)
  box(dark,-.126,1.223,.423,.866,1.26,.037);box(iron,.447,1.23,.429,.246,1.26,.057)
  box(rubber,0,.34,.425,.857,.235,.051)
 }
 if(k===9){
  for(let n of [-1,1]){
   rod(rubber,[-.09,.269,.59*n],[.09,.269,.59*n],.538)
   rod(silver,[-.095,.269,.59*n],[.095,.269,.59*n],.325)
  }
  box(0xff9f11,0,.459,0,.452,.19,1.08);box(orange,0,.646,-.311,.49,.298,.63)
  box(dark,0,.815,-.203,.488,.108,.586)
  rod(orange,[0,.44,.55],[0,1.025,.372],.24)
  rod(iron,[-.414,1.062,.367],[.414,1.062,.367],.064)
  box(teal,0,1.04,-.682,.62,.56,.54);box(0x113550,0,1.329,-.682,.65,.063,.57)
  box(0x203755,0,1.021,.46,.326,.236,.202)
 }
 if(k===10){
  box(0x14605c,0,.79,0,2.04,1.18,1.32);box(0x142633,0,1.437,0,2.17,.18,1.45)
  for(let n of [-1,1])for(let j of [-1,1])rod(rubber,[n*.76,.14,j*.51],[n*.92,.14,j*.51],.28)
 }
 if(k===11){
  rod(0x6e4140,[0,0,0],[0,3.28,0],.36)
  for(let j=0;j<5;j++){
   let a=j*2.399,x=.60*Math.sin(a),z=.58*Math.cos(a)
   rod(0x643844,[0,1.67,0],[x,2.66+.11*j,z],.14)
   rod([0x466e4c,0x769351,0x477748,0x92b162,0x679151][j],[x,2.31+.265*j,z],[x,2.94+.265*j,z],1.49)
  }
 }
 if(k===12){
  rod(iron,[0,0,0],[0,5.67,0],.22);rod(0x222b44,[0,.02,0],[0,.76,0],.36)
  for(let y of [1.4,1.67,4.67])rod(0xffbc37,[0,y,0],[0,y+.13,0],.235)
  box(0x354258,0,5.42,0,2,.16,.32)
  for(let n of [-1,0,1])rod(0xabcee1,[n*.8,5.49,0],[n*.8,5.77,0],.152)
  box('!#fff7bc',0,5.31,0,1.85,.055,.28)
 }
if(o.k===0)dumb(p,0,.24,0)
if(o.k===1){cube(p,iron,0,.6,0,.9,1.2,.85);cube(p,red,0,1.2,0,.95,.13,.92)}
if(o.k===2){cube(p,0xff9925,0,.64,0,1.95,.65,3.8);cube(p,0x256992,0,1.16,0,1.78,.68,2.24);cube(p,0xff9925,0,1.52,0,1.85,.11,2.26);for(let x of [-1,1])for(let z of [-1,1])bar(p,dark,[.82*x,.41,z*1.24],[1.12*x,.41,z*1.24],.82)}
if(o.k===3){cube(p,iron,0,2,0,4,4,4);for(let i=0;i<4;i++)cube(p,gold,0,.4+i,0,4.05,.08,4.05)}
return p
})
function rodTime(o,d,b,pad){
let v={x:o.x-b.a[0],y:o.y-b.a[1],z:o.z-b.a[2]},axis=b.axis,r=b.r*.5+pad
let m=dot(v,axis),n=dot(d,axis),lo=0,hi=Infinity
if(Math.abs(n)<1e-8){if(m< -pad||m>b.len+pad)return Infinity}
else{let t=(-pad-m)/n,u=(b.len+pad-m)/n;lo=Math.max(0,Math.min(t,u));hi=Math.max(t,u)}
let A=1-n*n,B=dot(d,v)-n*m,C=dot(v,v)-m*m-r*r
if(A<1e-9){if(C>0)return Infinity}
else{let disc=B*B-A*C;if(disc<0)return Infinity
let root=Math.sqrt(disc);lo=Math.max(lo,(-B-root)/A);hi=Math.min(hi,(-B+root)/A)}
return lo<=hi?lo:Infinity
}
function modelTime(o,d,base,list,pad,g=1){
let local={x:o.x-base.x,y:o.y-(base.y||0),z:o.z-base.z},t=Infinity
if(g!==1){local={x:local.x/g,y:local.y/g,z:local.z/g};pad/=g}
for(let b of list){
let at=b.axis?rodTime(local,d,b,pad):boxTime(local,d,b,b.w/2+pad,b.h/2+pad,b.l/2+pad)
if(at<t)t=at
}
return t*g
}
// Four permanent doorways. The same steel frame bounds are used for movement,
// third-person camera retraction, line of sight, bullets and thrown objects.
const gymEdge=9.96,doorWidth=2.30,doorHeight=4.08,roof=6.28,shellBounds=[]
function insideGym(p,s){return s?.collapse==null&&Math.max(Math.abs(p.x),Math.abs(p.z))<gymEdge&&(p.y||0)<5.97}
for(let axis of ['x','z'])for(let sign of [-1,1]){
 let other=axis==='x'?'z':'x'
 function panel(mid,y,width,height){
  let box={gymWall:true,[axis]:sign*gymEdge,[other]:mid,y,w:axis==='x'?.15:width,h:height,l:axis==='z'?.15:width}
  shellBounds.push(box)
 }
 for(let side of [-1,1])panel(side*(10.1+doorWidth)/2,3,(10.1-doorWidth)/2,3)
 panel(0,(doorHeight+6)/2,doorWidth,(6-doorHeight)/2)
}
shellBounds.push({ceiling:true,x:0,z:0,y:(5.86+roof)/2,w:10.1,h:(roof-5.86)/2,l:10.1})
shellBounds.push(...blocks)
function wallTime(o,d,limit,pad=0,s){
 let best=Infinity
 for(let b of shellBounds){
   if((b.ceiling&&s?.collapse!=null)||(b.gymWall&&s?.ruined))continue
  if(Math.abs(b.x-o.x)>b.w+limit+pad||Math.abs(b.z-o.z)>b.l+limit+pad||Math.abs(b.y-o.y)>b.h+limit+pad)continue
  let t=boxTime(o,d,b,b.w+pad,b.h+pad,b.l+pad)
  if(t<=limit&&t<best)best=t
 }
 return best
}
function constrain(p,prev,human,s){
 if(!human&&p.latched)return
 let r=human?.31*sizeOf(p):.15,head=human?posture(p,2.03).y-p.y:r,foot=human?0:r
 let x=p.x,z=p.z
 p.x=prev.x;p.z=prev.z
 for(let axis of ['x','z']){
  p[axis]=axis==='x'?x:z
  for(let b of shellBounds){
   if((b.ceiling&&s?.collapse!=null)||(b.gymWall&&s?.ruined))continue
   if(prev.y-foot>=b.y+b.h-.0001||prev.y+head<=b.y-b.h+.0001)continue
   if(Math.abs(p.x-b.x)>=b.w+r||Math.abs(p.z-b.z)>=b.l+r)continue
   let w=(axis==='x'?b.w:b.l)+r
   if(Math.abs(prev[axis]-b[axis])>=w-.001)p[axis]=b[axis]+Math.sign(prev[axis]-b[axis])*(w+.001)
  }
 }
 if(human)p.onRoof=false
 for(let b of shellBounds){
   if((b.ceiling&&s?.collapse!=null)||(b.gymWall&&s?.ruined))continue
  if(Math.abs(p.x-b.x)>=b.w+r||Math.abs(p.z-b.z)>=b.l+r)continue
  if(prev.y+head<=b.y-b.h+.001&&p.y+head>b.y-b.h){
   p.y=b.y-b.h-head-.001;if(human)p.v=Math.min(0,p.v)
  }else if(prev.y-foot>=b.y+b.h-.001&&p.y-foot<=b.y+b.h+.0001){
   p.y=b.y+b.h+foot;if(human){p.v=Math.max(0,p.v);p.onRoof=true;p.leap=0;if(p.air>0&&p.y<prev.y){p.air=0;delete p.motions.fly}}
  }
 }
}
const waypoints=[]
for(let n of [-1,1]){
 for(let d of [8.5,11.6])waypoints.push({x:0,y:1.85,z:d*n},{x:d*n,y:1.85,z:0})
 for(let k of [-1,1])waypoints.push({x:11.6*n,y:1.85,z:11.6*k})
}
function pathCost(a,b){
 let len=dist(a,b)
 return wallTime(a,unit(sub(b,a)),len,.146)<Infinity?Infinity:len
}
const paths=waypoints.map(a=>waypoints.map(b=>pathCost(a,b)))
for(let k=0;k<paths.length;k++)for(let i=0;i<paths.length;i++)for(let j=0;j<paths.length;j++)paths[i][j]=Math.min(paths[i][j],paths[i][k]+paths[k][j])
function route(p,q,s){
 if(s?.ruined&&wallTime(p,unit(sub(q,p)),dist(p,q),.146,s)===Infinity)return q
 if(Number.isFinite(pathCost(p,q)))return q
 // An airborne unit can rise alongside a tall block and pass above its roof.
 if(!insideGym(p)&&!insideGym(q)){
  let high={x:q.x,z:q.z,y:Math.max(13,p.y,q.y)}
  if(p.y<12.8&&!Number.isFinite(pathCost(p,high)))return {x:p.x,y:13,z:p.z}
  return high
 }
 let to=waypoints.map(v=>pathCost(v,q)),best=Infinity,via=q
 for(let i=0;i<paths.length;i++){
  let d=pathCost(p,waypoints[i])
  if(d<.22||!Number.isFinite(d))continue
  for(let j=0;j<paths.length;j++){
   let cost=d+paths[i][j]+to[j]
   if(cost<best){via=waypoints[i];best=cost}
  }
 }
 if(via===q&&!insideGym(p)&&p.y<13)return {x:p.x,y:13,z:p.z}
 return via
}
const objectBounds=props.map(list=>{
 let w=0,h=0,l=0
 for(let b of list){
  if(!b.axis){w=Math.max(w,Math.abs(b.x)+b.w/2);l=Math.max(l,Math.abs(b.z)+b.l/2);h=Math.max(h,b.y+b.h/2);continue}
  const edge=(i,c)=>Math.sqrt(Math.max(0,1-b.axis[c]**2))*b.r*.5+Math.max(Math.abs(b.a[i]),Math.abs(b.b[i]))
  w=Math.max(w,edge(0,'x'));h=Math.max(h,edge(1,'y'));l=Math.max(l,edge(2,'z'))
 }
 return [w,h/2,l]
})
function trace(s,o,d,limit,side='',pad=0,ignore=null){
let best={t:limit,type:'none',id:-1}
function touch(t,type,id=-1,head=false){if(t>=0&&t<=best.t)best=head?{t,type,id,head:true}:{t,type,id}}
if(d.y<0)touch((pad-o.y)/d.y,'floor')
touch(wallTime(o,d,limit,pad,s),'wall')
if(side==='bounds'){best.point=add(o,d,best.t);return best}
for(let a of s.objects)if(!a.used&&!(ignore?.type==='object'&&ignore.id===a.id)){
if(a.wreck){let [w,h,l]=wreckSize(a);touch(boxTime(o,d,{x:a.x,y:a.y+h,z:a.z},w+pad,h+pad,l+pad),'object',a.id);continue}
let [w,h,l]=objectBounds[a.k]
if(Math.abs(a.x-o.x)>best.t+w+pad||Math.abs(a.z-o.z)>best.t+l+pad)continue
if(boxTime(o,d,{x:a.x,y:(a.y||0)+h+.04,z:a.z},w+.04+pad,h+.04+pad,l+.04+pad)<=best.t)touch(modelTime(o,d,a,props[a.k],pad),'object',a.id)
}
if(s.collapse==null)for(let i=0;i<stations.length;i++){
let st=stations[i],mult=s.h.ex===i?sizeOf(s.h):1
if(Math.abs(o.x-st.x)>best.t+1.7*mult+pad||Math.abs(o.z-st.z)>best.t+1.7*mult+pad)continue
if(ignore?.type==='gym'&&ignore.id===i)continue
if(boxTime(o,d,{x:st.x,y:1.3*mult,z:st.z},1.5*mult+pad,1.3*mult+pad,mult+pad)<=best.t){
let busy=s.h.ex===i;touch(modelTime(o,d,st,busy?frames[i]:equipment[i],pad,mult),'gym',i)
if(busy)touch(modelTime(o,d,st,liftPose(s.h).metal,pad,mult),'gym',i)
}
}
if(side==='h'){
for(let p of [s.m,...s.kids])if(p.hp>0&&!p.latched){
let r=p===s.m?.175:.082
touch(ballTime(o,d,p,r+pad),'bug',p.id||0)
}
}else if(side==='m'){
let h=s.h
if(h.ex>=0){
 const pose=liftPose(h)
 for(let i=0;i<pose.hit.length;i++){
  const [a,r]=pose.hit[i]
  touch(ballTime(o,d,a,r+pad),'human',-1,i===0)
 }
}else{
let size=build(h),g=sizeOf(h)
// Limit the shoulder volume at the neck so growth never hides the head.
const top=ballTime(o,d,posture(h,1.425),.311*size.depth*g+pad)
if(Number.isFinite(top)&&o.y+d.y*top<posture(h,1.615).y)touch(top,'human')
for(let [y,r] of [[1.16,.265*size.depth],[.88,.275]])touch(ballTime(o,d,posture(h,y),r*g+pad),'human')
touch(ballTime(o,d,posture(h,1.805),.246*g+pad),'human',-1,true)
let right=dir((h.facing??h.a)+Math.PI/2)
for(let n of [-1,1]){
let arm=add(posture(h,1.17),right,n*size.spread*g),leg=add(h,right,n*size.hips*g)
const halfLeg=(.41-.16*(h.crouch||0))*g
touch(boxTime(o,d,arm,.128*size.arm*g+pad,.375*g+pad,.139*size.arm*g+pad),'human')
touch(boxTime(o,d,{...leg,y:h.y+halfLeg},.136*size.thigh*g+pad,halfLeg+pad,.154*size.thigh*g+pad),'human')
}
}
}
best.point=add(o,d,best.t);return best
}
const biteRange=2.8
const guns=[
 {name:'흡혈',desc:'가까운 행인 또는 헬창에게 붙습니다.'},
 {name:'벌새 기관단총',desc:'빠른 연사로 움직이는 표적을 추적합니다.',capacity:30,reload:1.6,damage:3,delay:.16,speed:46,range:22,pellets:1,spread:.033,zoom:40},
 {name:'매복 산탄총',desc:'근거리에서 7발을 한 번에 발사합니다.',capacity:6,reload:2.2,damage:4,delay:1.15,speed:38,range:14,pellets:7,spread:.135,zoom:46},
 {name:'송곳 저격총',desc:'고배율 조준으로 멀리 있는 적을 노립니다.',capacity:5,reload:2.6,damage:34,delay:1.8,speed:105,range:42,pellets:1,spread:.048,zoom:22}
]
const upgrades={
 armor:{name:'갑각 갑옷',desc:'피해 '+armorHP+'을 먼저 흡수합니다. 본체가 입거나 Q 지도에서 자식에게 줄 수 있습니다.'},
 power:{name:'고압 탄환',desc:'모든 총의 기본 피해량 +25%'},
 rapid:{name:'가속 노리쇠',desc:'모든 총의 기본 연사 속도 +25%'},
 brood:{name:'고속 부화',desc:'자식 생성 재사용 시간 1초 감소. 최소 2초.'},
 quick:{name:'신속 장전',desc:'본체와 자식의 재장전 속도 +25%'},
 frost:{name:'냉각 탄두',desc:'총에 맞은 헬창의 이동 속도가 2초 동안 55% 감소합니다.'}
}
const birthDelay=m=>Math.max(2,4-m.mods.brood)
const canAugment=m=>m.hp>0&&m.souls>=soulCost
const canPay=(m,cost)=>m.hp+1e-7>=cost+1
function spend(m,cost){
 if(!canPay(m,cost))return false
 m.hp=Math.max(1,m.hp-cost);m.spent+=cost
 return true
}
function buy(s,idx,round){
 const m=s.m,card=m.offers[idx],gun=typeof card==='number'
 if(!card||m.round!==round||gun&&m.guns.includes(card)||!canAugment(m))return
 m.souls-=soulCost
 m.round++
 if(gun){
  m.guns.push(card);m.ammo[card]=guns[card].capacity;m.slot=m.guns.length-1
 }else if(card==='armor'){
  if(!m.armor)m.armor=armorHP
  else m.spares.push(armorHP)
 }else{
  m.mods[card]++
  if(card==='brood'&&m.cd.birth)m.cd.birth=Math.max(0,m.cd.birth-1)
 }
 event(s,'buy',m,(guns[card]||upgrades[card]).name+(card==='armor'&&m.spares.length?' 획득':' 장착'))
 // Keep the same cards until a purchase, with at least one unowned gun if possible.
 const missing=[1,2,3].filter(i=>!m.guns.includes(i))
 const next=missing.length?[missing[Math.floor(Math.random()*missing.length)]]:[]
 if(m.mods.brood<2)next.push('brood')
 const pool=['rapid','power','quick']
 if(m.round===1)next.push('armor')
 else if(m.spares.length<maxKids)pool.push('armor')
 if(!m.mods.frost)pool.push('frost')
 while(next.length<3)next.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0])
 m.offers=next
}
// Each vest keeps its remaining durability when moved. Spare vests are never auto-refilled.
function moveArmor(s,id,recall){
 const m=s.m,kid=id?s.kids.find(p=>p.id===id&&p.hp>0):null
 if(m.hp<=0||id&&!kid)return
 let msg
 if(recall){
  if(!kid?.armor)return
  if(m.armor)m.spares.push(kid.armor)
  else m.armor=kid.armor
  kid.armor=0;msg=id+'번 갑옷 회수'
 }else if(kid){
  if(kid.armor||!m.spares.length&&!m.armor)return
  if(m.spares.length)kid.armor=m.spares.pop()
  else{kid.armor=m.armor;m.armor=0}
  msg=id+'번에게 갑옷 지급'
 }else{
  if(m.armor||!m.spares.length)return
  m.armor=m.spares.pop();msg='본체 갑옷 착용'
 }
 event(s,'gear',m,msg)
}
// Ammo and timers belong to the gun, even in transit between owner and child.
function handGun(s,id,kid){
 const m=s.m
 if(!Number.isInteger(id)||!id||!m.guns.includes(id))return
 if(!kid){
  if(!m.holders[id])return
  const holder=s.kids.find(p=>p.id===m.holders[id])
  if(!holder||holder.hp<=0)return
  holder.gun=0
  m.holders[id]=0
  event(s,'gear',m,guns[id].name+' 회수')
  return
 }
 if(m.holders[id]||kid.hp<=0)return
 if(kid.gun)m.holders[kid.gun]=0
 kid.gun=id;m.holders[id]=kid.id
 if(m.guns[m.slot]===id)m.slot=0
 event(s,'gear',m,kid.id+'번에게 '+guns[id].name+' 지급')
}
function loseGun(s,kid){
 const m=s.m,id=kid.gun,active=m.guns[m.slot]
 m.guns=m.guns.filter(g=>g!==id)
 m.slot=Math.max(0,m.guns.indexOf(active))
 m.ammo[id]=m.cooldowns[id]=m.loading[id]=m.holders[id]=kid.gun=0
 event(s,'gear',kid,kid.id+'번 사망 · '+guns[id].name+' 소실')
}
const reloadTime=(m,id)=>guns[id].reload/(1+.25*m.mods.quick)
function reload(s,id){
 const m=s.m
 if(!id||m.loading[id]||m.ammo[id]>=guns[id].capacity)return
 m.loading[id]=reloadTime(m,id)
 if(!m.holders[id])event(s,'reload',m)
}
function tickGuns(s){
 const m=s.m
 for(const id of m.guns){
  if(!id)continue
  m.cooldowns[id]=m.cooldowns[id]>dt+1e-7?m.cooldowns[id]-dt:0
  if(!m.loading[id])continue
  m.loading[id]=m.loading[id]>dt+1e-7?m.loading[id]-dt:0
  if(!m.loading[id]){
   m.ammo[id]=guns[id].capacity
   if(!m.holders[id]&&m.guns[m.slot]===id)event(s,'loaded',m)
  }
 }
}
function shootGun(s,view,shooter=s.m){
 const m=s.m,child=shooter!==m,id=child?shooter.gun:m.guns[m.slot],spec=guns[id]
 if(!id||m.holders[id]!==(shooter.id||0)||m.cooldowns[id]||m.loading[id]||!m.ammo[id])return
 m.ammo[id]--
 const forward=view.forward,side=vector(view.yaw+Math.PI/2,0),up=vector(view.yaw,view.pitch+Math.PI/2)
 const volley=spec.pellets>1?(s.nextShot||0)+1:0
 const spread=spec.spread*((child||m.aim)?(id===2?.64:0):1)
 for(let i=0;i<spec.pellets;i++){
  const a=i*Math.PI/3,r=spread*(id===2?(i?1:0):Math.sqrt(Math.random()))
  const theta=id===2?a:Math.random()*Math.PI*2
  const ray=unit(add(add(forward,side,r*Math.cos(theta)),up,r*Math.sin(theta)))
  shoot(s,view.eye,ray,'bullet',spec.damage*(1+.25*m.mods.power),spec.range,spec.speed,.034)
  Object.assign(s.shots.at(-1),{volley,frost:!!m.mods.frost,source:shooter.id||0})
 }
 const delay=spec.delay/(1+.25*m.mods.rapid)
 m.cooldowns[id]=delay
 if(child){
  shooter.cd.gun=delay;shooter.motions.gun=.38
  event(s,'kidGun',shooter)
  Object.assign(s.events.at(-1),{gun:id,source:shooter.id,tx:view.point.x,tz:view.point.z})
  if(!m.ammo[id])reload(s,id)
 }else{
  attack(s,'gun',m,delay)
  s.events.at(-1).gun=id
  // Only mirror actual shots. No phantom volleys on cooldown or with an empty magazine.
  if(view.hit?.type!=='walker')m.volley={x:view.point.x,y:view.point.y,z:view.point.z}
  if(m.cpu&&!m.ammo[id])reload(s,id)
 }
}
function dash(s,k){
 const m=s.m
 if(m.cd.dash||m.impulse)return
 if(m.latched)detach(s,m,0,.28)
 if(m.seek||m.meal)leaveStreet(m)
 m.dive=0;m.casts={}
 const d=movement(m,k,true,m.pitch||0)
 m.dash={dir:d.x||d.y||d.z?d:vector(m.a,m.pitch||0),ticks:6}
 m.cd.dash=1.5;event(s,'dash',m)
}
function bugControls(s,I){
 const m=s.m
 m.aim=false;delete m.volley
 for(const action of I.a){
  if(/^buy[0-2]:[0-9]+$/.test(action))buy(s,+action[3],Number(action.slice(5)))
  if(/^armor:[0-9]+$/.test(action))moveArmor(s,+action.slice(6),false)
  if(/^unarmor:[0-9]+$/.test(action))moveArmor(s,+action.slice(8),true)
  if(/^give[1-3]:[0-9]+$/.test(action)){
   const kid=s.kids.find(p=>p.id===Number(action.slice(6)))
   if(kid)handGun(s,+action[4],kid)
  }
  if(/^recall[1-3]$/.test(action))handGun(s,+action[6],null)
  if(/^slot[0-3]$/.test(action)&&+action[4]<m.guns.length&&!m.holders[m.guns[+action[4]]])m.slot=+action[4]
  if(action==='next'||action==='prev'){
   const step=action==='next'?1:-1
   for(let slot=m.slot+step;slot>=0&&slot<m.guns.length;slot+=step){
    if(!m.holders[m.guns[slot]]){m.slot=slot;break}
   }
  }
 }
 if(m.stun||m.hp<=0){m.dash=null;return}
 // Training has a stationary opponent. Simulate the loss of one real child.
 if(s.train&&I.a.includes('practiceLoss')&&s.kids.length)s.kids[0].hp=0
 if(I.a.includes('reload'))reload(s,m.guns[m.slot])
 if(I.a.includes('e')&&!m.spawn&&!m.cd.birth&&s.kids.length<maxKids&&spend(m,birthCost)){
  m.spawn=2;m.cd.birth=birthDelay(m);event(s,'egg',m,'자식 생성 중')
 }
 if(I.a.includes('shift'))dash(s,I.k)
 m.aim=!!(I.k.right&&m.slot&&!m.latched&&!m.meal&&!m.seek&&!(m.dive>0)&&!m.dash)
}

function capacity(h){return [0,1.5,3,5][lv(h.rep[3])]*power(h,3)}
function wings(h){
 const cap=capacity(h)
 h.energy=clamp(h.energy+Math.max(0,cap-h.wingCap),0,cap)
 h.wingCap=cap
 if(h.air>0)h.air=Math.min(h.air,h.energy)
 else if(h.y<=.001||h.onRoof)h.energy=Math.min(cap,h.energy+dt*.85)
}
function flight(h){
let elapsed=Math.max(0,(h.airFor||0)-h.air)
let u=clamp(Math.min(elapsed/.15,h.air/.19),0,1)
return {open:u*u*(3-2*u),phase:elapsed*Math.PI*8}
}
function lockPoint(s,role){
if(role==='m'&&s.h.ex>=0)return liftPose(s.h).chest
let p=role==='h'?s.m:s.h
return muzzle(p,role==='m')
}
function viewFrame(s,role,yaw,pitch){
let p=s[role],human=role==='h',eye=muzzle(p,human),axis=vector(yaw,pitch)
if(!human&&p.aim)return {p,human,eye,pivot:eye,reverse:vector(yaw+Math.PI,-pitch),back:0,dir3:axis,camera:eye}
let ref=add(eye,axis,human?5.5*sizeOf(p):4)
// Over the spine: movement, aim and reticle share the same horizontal axis.
let up=p.cpu?0:human?(1.04-.18*p.jump-.09*(p.impact||0)/.32)*sizeOf(p):.41
let pivot={x:eye.x,y:eye.y+up,z:eye.z}
if(insideGym(p,s))pivot.y=Math.min(5.65,pivot.y)
if(!s.ruined&&Math.abs(Math.max(Math.abs(p.x),Math.abs(p.z))-gymEdge)<.6&&p.y<3.85)pivot.y=Math.min(doorHeight-.16,pivot.y)
let dir3=unit(sub(ref,pivot)),back=human?3.57*sizeOf(p):1.98
if(Math.hypot(dir3.x,dir3.y,dir3.z)<.5)dir3=axis
let reverse={x:-dir3.x,y:-dir3.y,z:-dir3.z}
let wall=trace(s,pivot,reverse,back,'bounds',.075)
if(wall.type!=='none')back=Math.max(.05,wall.t-.075)
return {p,human,eye,pivot,reverse,back,dir3,camera:add(pivot,reverse,back)}
}
function sight(s,role,yaw=s[role].a,pitch=s[role].pitch||0){
let {p,human,eye,pivot,reverse,back,dir3,camera}=viewFrame(s,role,yaw,pitch)
let obstruction=p.cpu?null:trace(s,pivot,reverse,back,'',.16)
let start=add(pivot,dir3,Math.max(-back+.04,dot(sub(eye,pivot),dir3)))
let hit=trace(s,start,dir3,42,role)
if(human||!p.latched&&!p.meal)hit=passerHit(s,start,dir3,hit)
let point=hit.point,forward=unit(sub(point,eye))
if(dist(point,eye)<.025)forward=dir3
let orient=angles(forward)
return {eye,camera,back,obstruction,ray:dir3,start,hit,point,forward,yaw:orient.yaw,pitch:orient.pitch}
}
function face(s,role){
let p=s[role],v=sight(s,role)
p.facing=v.yaw;p.tilt=v.pitch
return v
}
// Sample the sight line at the input edge, before the next movement step.
// Local frames supply their rendered ray. Network play derives it from validated angles.
function trigger(s,role,I){
if(!I.press)return null
let {yaw,pitch,ray,start}=I.press
if(!ray||!start)return sight(s,role,yaw,pitch)
let hit=I.press.hit||passerHit(s,start,ray,trace(s,start,ray,42,role))
return {ray,start,hit,point:hit.point,eye:muzzle(s[role],role==='h')}
}
function resolveShot(v,press){
if(!press)return v
let forward=unit(sub(press.point,v.eye))
if(dot(forward,forward)<.5)return v
return {...press,eye:v.eye,forward,...angles(forward)}
}
function clearPath(s,from,to,ignore=null){
let delta=sub(to,from),length=dist(from,to)
return length<.01||trace(s,from,unit(delta),Math.max(0,length-.015),'',0,ignore).type==='none'
}
function near(s,v=sight(s,'h')){
if(s.collapse!=null)return -1
let i=v.hit.id
return v.hit.type==='gym'&&dis(stations[i],s.h)<2.35*sizeOf(s.h)&&s.h.y<.2&&clearPath(s,v.eye,v.point,v.hit)?i:-1
}
function item(s,v=sight(s,'h')){
let obj=v.hit.type==='object'?s.objects[v.hit.id]:null
const g=sizeOf(s.h)
return obj&&!obj.used&&!obj.falling&&(obj.k>=11?s.ruined&&g>=3:loot[obj.k].tier<=lv(s.h.rep[2]))&&dis(obj,s.h)<2.45*g+Math.max(0,loot[obj.k].clearance-1)&&dist(v.eye,v.point)<=2.85*g&&clearPath(s,v.eye,v.point,v.hit)?obj:null
}
// A player click carries the visible triangle projected into a moving bone's frame.
// Only numeric, bounded samples on the sight line can become a bite.
function cleanSite(site){
 if(!site||!Number.isInteger(site.node)||site.node<0||site.node>=18||!Number.isInteger(site.part)||site.part<0||site.part>=5)return null
 let {x,y,z}=site
 if(![x,y,z].every(Number.isFinite))return null
 for(let v of [site.pos,site.normal])if(!Array.isArray(v)||v.length!==3||!v.every(Number.isFinite)||Math.hypot(...v)>1.6)return null
 if(Math.abs(Math.hypot(...site.normal)-1)>.02)return null
 return {node:site.node,part:site.part,x,y,z,pos:site.pos,normal:site.normal}
}
function biteBase(h){
 return h.ex>=0?liftPose(h).chest:posture(h,1.36)
}
function canBite(s,site,v=sight(s,'m')){
 if(!site||s.m.meal||s.m.stun||s.m.cool||s.m.latched||s.m.dive>0||dist(s.m,site)>biteRange)return false
 if(dist(site,biteBase(s.h))>1.85*sizeOf(s.h))return false
 let d=sub(site,v.start),along=dot(d,v.ray)
 if(along<-.04||dist(site,add(v.start,v.ray,along))>.25)return false
 return clearPath(s,v.start,site)&&clearPath(s,v.eye,site)
}
// Rotate a bone-local point by the same shortest arc used for the rendered limbs.
const cross=(a,b)=>({x:a.y*b.z-a.z*b.y,y:a.z*b.x-a.x*b.z,z:a.x*b.y-a.y*b.x})
function redirect(p,from,to){
 let axis=cross(from,to),k=1+dot(from,to)
 if(k<1e-7){
  let n=unit(cross(from,Math.abs(from.x)<.8?{x:1,y:0,z:0}:{x:0,y:0,z:1}))
  return sub(add({x:0,y:0,z:0},n,2*dot(n,p)),p)
 }
 let v=cross(axis,p)
 return add(add(p,v,1),cross(axis,v),1/k)
}
function exerciseSite(h,site){
 let pose=liftPose(h),bone=site.node,idx=(bone-6)%6
 let limb=pose.arms[bone<12?1:0],upper=idx<3
 let a=upper?limb.shoulder:limb.hip,b=upper?limb.elbow:limb.knee,c=upper?limb.hand:limb.foot
 let [x,y,z]=site.pos
 // The stored coordinates precede both muscle growth and bite deformation.
 const size=build(h),width=[size.deltoid,size.arm,1+(size.arm-1)*.67,size.thigh,1+.42*size.legs,1][idx]
 x*=width;z*=width
 if(idx===0)y*=1+.57*size.shoulders
 if(idx===2)y*=1+.066*size.arms
 let tilt=upper?pose.tilt:0,sn=Math.sin(tilt),cs=Math.cos(tilt)
 let v={x:-x,y:y*cs-z*sn,z:-y*sn-z*cs},first=unit(sub(b,a))
 v=redirect(v,{x:0,y:-cs,z:sn},first)
 if(idx===5)return add(c,{x:-x,y,z:-z},sizeOf(h))
 if(idx===2||idx===4)return add(b,redirect(v,first,unit(sub(c,b))),sizeOf(h))
 return add(a,v,sizeOf(h))
}
function biteTarget(h,m){
 if(m.site==null)return point(h,m.part)
 let {base,angle:a,ex}=m.site
 if(h.ex>=0&&m.site.node>=6)return exerciseSite(h,m.site)
 if(h.ex!==ex)return point(h,m.part)
 let off=sub(m.site,base),turn=a-(h.facing??h.a),sn=Math.sin(turn),cs=Math.cos(turn)
 return add(biteBase(h),{x:off.x*cs+off.z*sn,y:off.y,z:off.z*cs-off.x*sn},sizeOf(h)/(m.site.scale||1))
}
function tryBite(s,I,v){
 let {h,m}=s,c=m.casts.bite,take=c?.take
 if(!c){
  if(!I.a.includes('left'))return
  let view=v||sight(s,'m')
  if(I.press&&'site' in I.press){
   let site=cleanSite(I.press.site)
   if(!canBite(s,site,view))return
   take={part:site.part,site:{...site,scale:sizeOf(h),base:biteBase(h),angle:h.facing??h.a,ex:h.ex}}
  }else{
   // Headless CPU players use the shared collision surface.
   if(view.hit.type!=='human'||!canBite(s,view.point,view))return
   let part=0,best=Infinity
   for(let i=0;i<parts.length;i++){
    let d=dist(view.point,point(h,i))
    if(d<best){part=i;best=d}
   }
   take={part,site:null}
  }
 }
 if(cast(m,'bite',true,0)){
  let target=biteTarget(h,take)
  if(dist(m,target)>biteRange+.1||!clearPath(s,m,target))return
  m.part=take.part;m.site=take.site;m.dive=.48
 }else if(m.casts.bite)m.casts.bite.take=take
}
function point(h,i){if(h.ex>=0)return liftPose(h).anchors[i];let size=build(h),a=(h.facing??h.a)+[1.57,0,-1.5,Math.PI,.65][i],d=dir(a),r=[size.spread+.085*size.arm,.28*size.depth,size.spread+.025*size.deltoid,.26*size.depth,size.hips+.084*size.thigh][i];let base=posture(h,heights[i]);return{x:base.x+r*d.x*sizeOf(h),y:base.y,z:base.z+r*d.z*sizeOf(h)}}
// Quarter notes advance independently for each player. Beat zero is the first
// downbeat, with one count of lead-in. The score runs even between activities.
const beatRate=(s,p)=>p.tempo/(s.collapse==null?.5:.344)
const liftPhase=h=>(h.beats+1)%4
function fatigue(p,amount){
 p.fatigue=clamp(p.fatigue+amount,0,1)
 p.tempo=1/(1+p.fatigue)
}
function advanceMusic(s,p,active){
 const before=p.beats
 p.beats+=dt*beatRate(s,p)
 if(active)p.rest=0
 else if(p.fatigue>0&&(p.rest+=dt)>1)fatigue(p,-.035*dt)
 // Beat 4 is the setup for the following rep.
 if(p===s.h&&active&&Math.floor((before+1)/4)!==Math.floor((p.beats+1)/4)){
  p.curlSide=-(p.curlSide||1);resetRep(p)
 }
}
const swelling=amount=>Math.min(1,.075+amount/42)
function liftLook(h,yaw=h.a,pitch=h.pitch||0){
 return {yaw:clamp(wrap(yaw-(h.lookYaw??yaw)),-1.38,1.38),pitch:clamp(pitch-(h.lookPitch??pitch),-.95,.95)}
}
function timing(h){
 const pressure=Math.min(.55,(h.sappers||0)>0?.2+.1*(h.sappers-1):0)
 const scale=(.5+.5*h.hp/h.max)*(1-pressure)
 return {phase:liftPhase(h),down:1,up:3,center:h.hold?3:1,green:.4*scale,gold:.13*scale,pressure}
}
function ready(h){const z=timing(h);return !h.attempt&&Math.abs(z.phase-z.center)<=z.green}
// Record marks in bone-local coordinates so a growing or rotating limb keeps all its bites.
function addBite(h,i,amount){
 const site=h.sites[i]
 const active=h.marks[h.currentMark[i]]
 if(active&&active.site===site){
  active.amount+=amount
  h.welts[i]=active.size=swelling(active.amount)
  return
 }
 const nearby=h.marks.filter(mark=>mark.part===i)
 const distance=mark=>!site&&!mark.site?0:site&&mark.site?.node===site.node?Math.hypot(...site.pos.map((n,j)=>n-mark.site.pos[j])):Infinity
 let mark=nearby.find(m=>distance(m)<.105)
 if(!mark){
  if(nearby.length<12){mark={part:i,site,amount:0};h.marks.push(mark)}
  else mark=nearby.reduce((a,b)=>distance(a)<=distance(b)?a:b)
 }
 mark.amount+=amount
 mark.size=swelling(mark.amount)
 h.currentMark[i]=h.marks.indexOf(mark);h.sites[i]=mark.site;h.welts[i]=mark.size
}
function updateBites(s){
 const h=s.h
 h.sappers=h.ex<0?0:[s.m,...s.kids].filter(p=>p.latched&&p.hp>0).length
}
// Movement keys are also used by the LAN input filter.
const movementKeys=['w','a','s','d']
function resetRep(h){
 h.hold=h.attempt=h.joining=false;h.downGrade=0
}
function missRep(s,why){
 const h=s.h
 h.attempt=true;h.hold=false;h.combo=0
 fatigue(h,.13)
 event(s,'miss',h,why)
 s.events.at(-1).grade='MISS'
}
function exercise(s,input){
 const h=s.h,i=h.ex,a=input.a
 if(h.attempt)return
 const z=timing(h)
 const score=target=>Math.abs(z.phase-target)<=z.gold?repHP:Math.abs(z.phase-target)<=z.green?2:0
 if(!h.hold){
  if(z.phase>z.down+z.green){
   if(h.joining){h.attempt=true;return}
   return missRep(s,'누를 타이밍을 놓쳤어요')
  }
  if(!a.includes('space'))return
  h.downGrade=score(z.down)
  if(!h.downGrade)return missRep(s,'너무 일찍 눌렀어요')
  h.hold=true;h.joining=false
 }
 if(z.phase>z.up+z.green)return missRep(s,'너무 늦게 뗐어요')
 if(!a.includes('upspace'))return
 const release=score(z.up)
 if(!release)return missRep(s,'너무 일찍 뗐어요')
 h.attempt=true;h.hold=false
 const gain=h.downGrade+release,center=gain===2*repHP
 fatigue(h,center?.027:.045)
 h.combo++;h.record=Math.max(h.record,h.combo);if(center)h.perfect++
 let before=lv(h.rep[i]);h.rep[i]++;h.seq++;h.max+=gain;h.hp+=gain
let milestone=i===4&&h.rep[4]===10?'충전 점프 · 착지 공격 해금!':i===0&&h.rep[i]===10?'박수 → 장풍 진화!':lv(h.rep[i])>before?parts[i]+' 레벨 '+lv(h.rep[i])+'!':''
const pose=liftPose(h)
event(s,'rep',pose.chest,(center?'PERFECT':'GOOD')+'  현재·최대 체력 +'+gain+(milestone?'　'+milestone:''))
Object.assign(s.events.at(-1),{grade:center?'PERFECT':'GOOD',gain,milestone,levelUp:lv(h.rep[i])>before?lv(h.rep[i]):0,perfect:center,scale:sizeOf(h),squat:i===4,hands:i===4?[pose.chest]:pose.arms.filter(a=>i!==0||a.n===(pose.field?1:pose.side)).map(a=>a.hand)})
evolveAthlete(s)
}
function avoidProps(s,h){
let push=(o,r)=>{let range=dis(h,o);if(range<r){let d=dir(angle(o,h));h.x=o.x+d.x*r;h.z=o.z+d.z*r}}
if(s.collapse==null&&h.y<1.04)for(let i=0;i<stations.length;i++)push(stations[i],1.29)
for(let o of s.objects)if(o.k&&!o.used&&!(o.k===12&&giantStride(h))&&h.y>=o.y-.15&&h.y<o.y+(o.wreck?wreckSize(o):objectBounds[o.k])[1]*2-.04)push(o,o.wreck?Math.min(.75,loot[o.k].clearance):loot[o.k].clearance)
}
// Client-only position estimate. Combat and exercise results always come from the server.
function predictMove(s,role,from,k,yaw,seconds,pitch=s[role].pitch||0){
 const human=role==='h',p={...s[role],x:from.x,y:from.y,z:from.z,a:yaw}
 if(p.stun>0||p.impulse||p.dash||p.destination||p.meal||p.latched||p.dive>0||p.hp<=0)return null
 if(human){
  if(p.ex>=0||p.casts.shake||(!p.air&&p.y>0&&!p.onRoof))return null
  p.motions={...p.motions}
  walk(p,k,walkSpeed(p),p.air>0,seconds)
  avoidProps(s,p)
  if(p.air>0)p.y=clamp(p.y,.25,insideGym(p,s)?5.8-2.03*sizeOf(p):16)
 }else walk(p,k,p.aim?4.5:8,true,seconds,pitch)
 constrain(p,from,human,s)
 if(!human)p.y=clamp(p.y,.28,insideGym(p,s)?5.6:24)
 return {x:p.x,y:p.y,z:p.z}
}
function walkSpeed(h){return (h.air>0?5:(5+.5*lv(h.rep[4]))*power(h,4))*(h.slow>0?slowFactor:1)}
// The mosquito's forward axis tilts with the camera. Strafing stays level,
// and Space / Ctrl remain absolute vertical inputs. Bots steer altitude separately.
function movement(p,k,fly,pitch=0){
 const right=+!!k.d-!!k.a,forward=+!!k.w-!!k.s,up=fly?+!!k.space-!!k.ctrl:0
 const d=dir(p.a),flat=forward*Math.cos(pitch)
 return unit({x:flat*d.x-right*d.z,y:up+forward*Math.sin(pitch),z:flat*d.z+right*d.x})
}
function walk(p,k,speed,fly=false,seconds=dt,pitch=0){
 const d=movement(p,k,fly,pitch),v=speed*seconds
 p.x+=d.x*v;p.y+=d.y*v;p.z+=d.z*v
 p.walk=d.x||d.y||d.z?1:0
}
function toward(p,q,v){let f=Math.min(1,v*dt/(dist(p,q)||.001));for(let k of ['x','y','z'])p[k]+=(q[k]-p[k])*f}
function detach(s,p,stun=0,force=0){
if(!p.latched&&!force)return
p.latched=false;p.feed=0;p.stun=stun;p.dive=0;p.cool=.55
let a=angle(s.h,p),d=dir(a);p.x+=d.x*force;p.z+=d.z*force;p.y+=force*.45
}
function kill(s,p,by,target){
 event(s,'kill',p)
 Object.assign(s.events.at(-1),{by,target})
}
// Resolve pellet damage immediately, then publish one hit per victim of each volley.
function pellet(s,b,target,damage,head){
 const totals=s.pellets??={},key=b.volley+':'+target
 const hit=totals[key]??={volley:b.volley,source:b.source,x:b.x,y:b.y,z:b.z,damage:0,target,head:false}
 hit.damage+=damage;hit.head||=head
}
function reportPellets(s,final){
 if(!s.pellets)return
 for(const [key,hit] of Object.entries(s.pellets)){
  if(!final&&s.shots.some(b=>b.volley===hit.volley))continue
  event(s,hit.target?'walkerHit':'sting',hit,'−'+Math.ceil(hit.damage-1e-7))
  Object.assign(s.events.at(-1),hit,{bullet:true})
  delete s.pellets[key]
 }
}
function hitWalker(s,p,n,dir,push,bullet=null,head=false){
 if(!p)return
 // Keep counting pellets from the killing shell, without repeating the kill or recoil.
 if(bullet?.volley&&(p.hp>0||s.pellets?.[bullet.volley+':'+p.id]))pellet(s,bullet,p.id,n,head)
 if(p.hp<=0)return
 p.hp=Math.max(0,p.hp-n)
 if(p.hp<1e-7){
  p.hp=0;p.fell=s.t
  if(s.m.meal===p.id||s.m.seek===p.id)leaveStreet(s.m)
 }else{
  const normal=unit({x:dir.x,y:0,z:dir.z})
  p.recoil={...normal,length:Math.min(1.85,push),age:0}
 }
 if(!bullet?.volley){
  event(s,'walkerHit',{...p,y:head?1.58:1.15},'−'+Math.ceil(n-1e-7))
  Object.assign(s.events.at(-1),{target:p.id,damage:n})
  if(bullet)Object.assign(s.events.at(-1),{bullet:true,head,source:bullet.source})
 }
 if(!p.hp)kill(s,p,bullet?'m':'h','walker')
}
function hit(s,p,n,stun=0,silent=false){
if(p.hp<=0)return
const human=p===s.h,absorbed=Math.min(p.armor||0,n)
if(absorbed){p.armor=Math.max(0,p.armor-absorbed);n-=absorbed}
;(human?s.m:s.h).dmg+=absorbed+Math.min(p.hp,n)
p.hp=Math.max(0,p.hp-n);p.stun=Math.max(stun,p.stun)
if(!human){if(p.meal||p.seek)leaveStreet(p);detach(s,p,stun,p.latched?1:0)}
if(!silent){
 const label=(absorbed?'갑옷 −'+Math.ceil(absorbed)+(n?'　':''):'')+(n?'−'+Math.ceil(n):'')
 event(s,human?'sting':'hit',p,label)
 Object.assign(s.events.at(-1),{target:p.id||0,damage:n+absorbed})
 if(absorbed)Object.assign(s.events.at(-1),{absorbed,shattered:!p.armor,wearer:p.id||0})
}
}
function attack(s,name,p,cool){p.motions[name]=.38;p.act=name;p.anim=.38;p.cd[name]=cool;event(s,name,p)}
function shoot(s,o,forward,kind,n,range,speed,r){
s.nextShot=(s.nextShot||0)+1
s.shots.push({id:s.nextShot,x:o.x,y:o.y,z:o.z,dx:forward.x*speed,dy:forward.y*speed,dz:forward.z*speed,kind,n,life:range/speed,r})
}
// Sweep each thrown object relative to the insect's travel during this step.
const throwScale=loot.map(o=>o.scale),pushDistance=loot.map(o=>o.push)
function leaveWreck(s,b){
 const o=s.objects[b.origin]
 if(!o)return
 const [w,,l]=objectBounds[o.k],r=Math.max(.3,Math.min(1.7,Math.max(w,l)*.68))
 const limit=s.r-r
 let x=clamp(b.x,-limit,limit),z=clamp(b.z,-limit,limit)
 for(const wall of shellBounds){
  if(wall.ceiling||s.ruined&&wall.gymWall||b.y>=wall.y+wall.h-.03)continue
  const dx=x-wall.x,dz=z-wall.z,px=wall.w+r-Math.abs(dx),pz=wall.l+r-Math.abs(dz)
  if(px>0&&pz>0){if(px<pz)x+=Math.sign(dx||1)*px;else z+=Math.sign(dz||1)*pz}
 }
 const ground=surface(x,z,b.y+.05,s)
 Object.assign(o,{used:0,wreck:true,x,z,y:Math.max(ground,b.y-b.r),vy:Math.min(0,b.dy*.12),falling:true})
}
function wreckSize(o){
 const [w,h,l]=objectBounds[o.k]
 return o.k>=11?[h*.87,.27,.39]:[w*.83,Math.max(.115,h*.49),l*.83]
}
function thrownHit(s,b,dir3,step,previous){
let kind=Number(b.kind.slice(5)),car=kind===2
let block=trace(s,b,dir3,step,'',b.r)
let horizontal=Math.hypot(dir3.x,dir3.z)
let side=horizontal>1e-6?{x:-dir3.z/horizontal,y:0,z:dir3.x/horizontal}:{x:1,y:0,z:0}
let up={x:-side.z*dir3.y,y:horizontal,z:side.x*dir3.y}
let local=v=>({x:dot(v,side),y:dot(v,up),z:-dot(v,dir3)})
for(let p of [s.m,...s.kids]){
if(p.hp<=0||p.latched)continue
let from=previous?.get(p)||p,delta=sub(from,b),relative=sub(sub(p,from),{x:dir3.x*step,y:dir3.y*step,z:dir3.z*step})
// Include the wing roots when the wide car body clips the side of an insect.
let size=p===s.m?.175+(car?.062:0):car?.108:.082,r=car?1.38:b.r
if(Math.hypot(delta.x,delta.y,delta.z)>r+size+Math.hypot(relative.x,relative.y,relative.z))continue
let fraction
if(car){
// Match the three body sections and wheels of the rendered vehicle in its own coordinates.
let q=local(delta),v=local(relative),scale=throwScale[2],length=Math.hypot(v.x,v.y,v.z)/scale
let origin={x:q.x/scale,y:q.y/scale+.78,z:q.z/scale}
fraction=modelTime(origin,unit(v),{x:0,z:0},props[2],size/scale)/Math.max(1e-8,length)
}else{
let length=Math.hypot(relative.x,relative.y,relative.z)
fraction=ballTime(delta,unit(relative),{x:0,y:0,z:0},size+b.r)/Math.max(length,1e-8)
}
let t=fraction*step
if(!(fraction>=0&&fraction<=1&&t<=block.t))continue
let contact=add(from,sub(p,from),fraction),where=add(b,dir3,t)
if(!clearPath(s,where,contact))continue
block={type:'bug',t,id:p.id||0,point:where}
}
return passerHit(s,b,dir3,block,car?.78:b.r)
}
// A drum replaces the regular impact. Its blast cannot reach through solid cover.
function detonate(s,b,collision,incoming){
 const spec=loot[drumKind],strength=1+.35*(b.force||0)
 function blast(p,walker){
  if(p.hp<=0)return
  const direct=walker?collision.type==='walker'&&collision.id===p.id:collision.type==='bug'&&collision.id===(p.id||0)
  const target=walker?{...p,y:clamp(b.y,.34,1.58)}:p
  const d=dist(target,b)
  if(!direct&&(d>blastRadius||!clearPath(s,b,target)))return
  const weight=direct?1:Math.max(0,1-d/blastRadius)
  const damage=direct?spec.damage:1+Math.round((spec.damage-1)*weight)
  const radius=spec.push*(.24+.76*weight)*strength
  const v=d>.001?unit(sub(target,b)):incoming
  const push=Math.hypot(v.x,v.z)<.01?{x:incoming.x,y:v.y,z:incoming.z}:v
  if(walker){hitWalker(s,p,damage,push,radius);return}
  hit(s,p,damage)
  knockback(p,push,drumKind)
  p.impulse.remaining=radius
  applyImpulse(s,p)
  s.events.at(-1).knock=2
 }
 for(const p of s.people)blast(p,true)
 for(const p of [s.m,...s.kids])blast(p,false)
 event(s,'blast',b)
 s.events.at(-1).radius=blastRadius
}
function knockback(p,d,k,force=0){
let push=unit({x:d.x,y:Math.max(.16,d.y+.15),z:d.z})
p.impulse={...push,remaining:pushDistance[k]*(1+.6*force)}
p.stun=Math.max(p.stun,.12+.055*loot[k].tier);p.dive=0;p.walk=0
}
function applyImpulse(s,p,elapsed=dt){
let f=p.impulse
if(!f)return
let length=f.remaining*(1-Math.exp(-(f.shake?5.5:9)*elapsed)),wall=trace(s,p,f,length,f.shake?'bounds':'',f.shake?.15:.075)
let move=wall.type==='none'?length:Math.max(0,wall.t-.01)
p.x+=f.x*move;p.y+=f.y*move;p.z+=f.z*move;f.remaining-=length
if(wall.type!=='none'||f.remaining<.025)delete p.impulse
}
const collapseDuration=2.65,deathDuration=2.1
const cinematic=s=>!s.win&&s.collapse!=null&&s.t-s.collapse<collapseDuration
function finishMotion(s,elapsed){
 if(!s.win||s.m.hp>0&&s.h.hp>0)return s
 const m={...s.m}
 if(m.impulse){m.impulse={...m.impulse};applyImpulse(s,m,elapsed)}
 return {...s,m,deathTime:elapsed}
}
// Wind-ups run independently of locomotion and of each other. Cooldowns begin at release.
const warmup={shake:[90,0,0,0],clap:[0,4,8,12],throw:loot.map(o=>[3,6,10,14][o.tier]),bite:[0]}
function cast(p,kind,pressed,rank){
let c=p.casts[kind]
if(!c){
if(!pressed||p.cd[kind]>0)return false
let ticks=warmup[kind][rank]
if(!ticks)return true
p.casts[kind]={left:ticks,total:ticks}
return false
}
if(--c.left>0)return false
delete p.casts[kind];return true
}
function charge(p,kind){
let c=p.casts[kind]
if(c&&kind==='throw')return c.held/c.full
return c?1-c.left/c.total:0
}
// Distance controls cadence. Keep the blend and heading on the shared timeline for LAN.
function gait(h,prevX,prevZ){
let dx=h.x-prevX,dz=h.z-prevZ,d=Math.hypot(dx,dz)
let moving=h.ex<0&&(h.y<.025||h.onRoof)&&h.air<=0&&d>.0005&&d<.45
let mix=1-Math.exp(-dt*(moving?17:13))
h.stride=(h.stride||0)+ (moving?d:0)
h.pace=(h.pace||0)+((moving?1:0)-(h.pace||0))*mix
if(h.pace<.002)h.pace=0
if(moving){
let a=h.facing??h.a,ux=(dx*Math.cos(a)+dz*Math.sin(a))/d,uz=(dx*Math.sin(a)-dz*Math.cos(a))/d
let f=h.pace<.46?1:mix
h.side=(h.side||0)+(ux-(h.side||0))*f;h.advance=(h.advance||0)+(uz-(h.advance||0))*f
}
}
function clapRange(h){return [1.4,8,10,12][lv(h.rep[0])]+1.4*(sizeOf(h)-1)}
// Converge the hands on the center ray at the first surface in reach.
// If nothing is there, aim where that same ray leaves the attack's range.
function clapAim(h,v){
 const radius=clapRange(h),eye=v.eye,ray=v.ray
 let focus=v.point
 if(dist(eye,focus)>radius){
  const offset=sub(v.start,eye),b=dot(offset,ray)
  const travel=-b+Math.sqrt(Math.max(0,b*b+radius*radius-dot(offset,offset)))
  focus=add(v.start,ray,Math.max(0,travel))
 }
 const forward=dist(focus,eye)>.001?unit(sub(focus,eye)):ray
 return {eye,focus,forward,hit:v.hit,...angles(forward)}
}
function clapContact(s,p,v=sight(s,'h')){
 if(p.latched||p.hp<=0)return 0
 const strike=v.focus?v:clapAim(s.h,v)
 const delta=sub(p,strike.eye),length=dist(p,strike.eye),extra=p.id?0:.05
 if(length>clapRange(s.h)+extra)return 0
 const near=length<=1.4*sizeOf(s.h)+extra,along=dot(delta,strike.forward)
 const direct=strike.hit.type==='bug'&&strike.hit.id===(p.id||0)
 const width=(p.id?.082:.175)+Math.max(0,along)*(near?.27:.32)
 if(!direct&&(along<=0||dot(delta,delta)-along*along>width*width))return 0
 return clearPath(s,strike.eye,p)?(near?1:2):0
}
function walkerClap(s,p,v){
 if(!p?.hp)return 0
 const strike=v.focus?v:clapAim(s.h,v)
 const direct=strike.hit.type==='walker'&&strike.hit.id===p.id
 if(direct){
  const q=strike.hit.point,d=dist(q,strike.eye)
  if(d<=clapRange(s.h)&&clearPath(s,strike.eye,q))return d<=1.4*sizeOf(s.h)?1:2
 }
 if(dis(p,strike.eye)>clapRange(s.h)+.25)return 0
 for(const y of [1.16,1.57,.68,.26]){
  const center={...p,y},v=sub(center,strike.eye),along=dot(v,strike.forward)
  if(along<=0)continue
  const d=dist(center,strike.eye),near=d<=1.4*sizeOf(s.h)+.2
  if(d>clapRange(s.h)+.2)continue
  const radius=.2+along*(near?.27:.32)
  if(dot(v,v)-along*along<=radius*radius&&clearPath(s,strike.eye,center))return near?1:2
 }
 return 0
}
// Chest training reduces the wind-up and adds one grip at each milestone.
const shakeDistance=16
function catchStats(h){
 const rank=lv(h.rep[1]),ticks=warmup.shake[rank]
 return {rank,ticks,seconds:ticks*dt,cooldown:[6,6,5,4][rank]/power(h,1),stun:[0,0,.5,1][rank]}
}
function beginCatch(s,all){
 const h=s.h
 if(h.casts.shake||h.cd.shake>0)return
 const ids=all.filter(p=>p.latched&&p.hp>0).map(p=>p.id||0)
 if(!ids.length)return
 const {ticks,stun,cooldown}=catchStats(h)
 h.ex=-1;h.field=null
 h.casts.shake={left:ticks,total:ticks,ids,stun,cooldown}
 if(!ticks)return
 h.jump=h.leap=h.clapQueue=0
 delete h.casts.clap;delete h.casts.throw
 event(s,'reach',h)
}
// Fan out insects sharing one bite site. If the nearest wall is too close,
// redirect the burst along a clear path, without tunneling through a wall.
function shakeAway(s,p,stun){
 const h=s.h
 Object.assign(p,biteTarget(h,p))
 const base=angle(h,p)+(p.id?Math.sin(p.id*2.4)*.48:0)
 let best=-1,axis
 for(const turn of [0,.48,-.48,1,-1,1.57,-1.57,2.2,-2.2,Math.PI]){
  const d=unit({...dir(base+turn),y:p.y<4.5?.15:.035})
  let reach=Math.min(shakeDistance,wallTime(p,d,shakeDistance,.15,s)-.02)
  for(const k of ['x','z'])if(Math.abs(d[k])>.0001)
   reach=Math.min(reach,(Math.sign(d[k])*(s.r-.25)-p[k])/d[k])
  if(reach>best){best=reach;axis=d}
  if(best>=shakeDistance-.01)break
 }
 detach(s,p,Math.max(p.stun,stun))
 p.sipping=p.drinking=false;p.walk=0
 if(axis&&best>.01)p.impulse={...axis,remaining:best,shake:true}
}
function finishCatch(s,started){
 const {h,m}=s,c=h.casts.shake
 if(!c)return
 const attached=[m,...s.kids].filter(p=>p.latched&&p.hp>0)
 if(!attached.length){delete h.casts.shake;event(s,'escape',h,'모기가 모두 이탈했습니다');return}
 c.ids=attached.map(p=>p.id||0)
 if(c.total&&(started||--c.left>0))return
 delete h.casts.shake
 for(const p of attached)shakeAway(s,p,c.stun)
 attack(s,'shake',h,c.cooldown)
 Object.assign(s.events.at(-1),{shaken:attached.length,stun:c.stun,txt:'모기 '+attached.length+'마리 밀쳐냄'+(c.stun?'　·　기절 '+c.stun+'초':'')})
}
// Total charge runs from left mouse down, including the initial wind-up for the object's mass.
function windThrow(h,j,k,a){
 let c=h.casts.throw
 if(!c){
  if(!a.includes('left')||h.cd.throw>0)return
  let min=warmup.throw[j]
  c=h.casts.throw={left:min,total:min,held:0,full:27+min,released:false}
 }else if(c.left>0)c.left--
 if(!c.released&&(!k.left||a.includes('upleft'))){
  c.released=true
  if(c.held)c.left=Math.max(c.left,4)
  c.swing=Math.min(c.left,5)
 }
 if(!c.released)c.held=Math.min(c.full,c.held+1)
 if(c.left>0||!c.released)return
 delete h.casts.throw
 return c.held/c.full
}
const spear=k=>k===7||k===11||k===12
function throwMotion(h,v,j,f){
 let speed=19+14*f,gravity=[29,16,6,0][lv(h.rep[0])]
 // Aim through a close reticle target; unsupported throws fall beyond the reference range.
 let reach=Math.min(v.hit.type==='bug'?12:8,dist(v.eye,v.point))
 let dy=v.forward.y*speed+gravity*reach/(2*speed)
 return {x:v.eye.x,y:v.eye.y,z:v.eye.z,dx:v.forward.x*speed,dy,dz:v.forward.z*speed,
  gravity,force:f,r:loot[j].r,life:(19+14*f)/speed}
}
function thrownStep(b,sec){
 let ty=b.dy-.5*(b.gravity||0)*sec
 return {dir:unit({x:b.dx,y:ty,z:b.dz}),length:Math.hypot(b.dx,ty,b.dz)*sec}
}
// Prediction uses the same gravity, swept radius and world obstacles as the live projectile.
function previewThrow(s,v,out){
 let h=s.h,j=s.objects[h.held].k,b=throwMotion(h,v,j,charge(h,'throw'))
 b.kind='throw'+j
 let count=0
 for(let i=0;i<30;i++){
  let step=thrownStep(b,dt),hit=thrownHit(s,b,step.dir,step.length)
  Object.assign(b,hit.point);b.dy-=b.gravity*dt
  if(i%2===1||hit.type!=='none')out[count++].set(b.x,b.y,b.z)
  if(j===2&&hit.type==='floor'&&step.dir.y>-.40){b.y=.44;b.dy=0;b.gravity=0;continue}
  if(hit.type!=='none')break
 }
 return count
}
const heavyDrop=3
function landingStrike(s,drop){
 const h=s.h,level=lv(h.rep[4])
 const charged=level?(h.slamCharge||0):0
 const fall=drop>=heavyDrop?.45+.55*clamp((drop-heavyDrop)/8,0,1):0
 // A charged leap off a roof produces one impact, using the stronger result.
 const force=Math.max(charged,fall)
 if(!force)return
 const radius=1.55+.55*Math.max(1,level)+2.1*force+.35*(sizeOf(h)-1)
 const peak=Math.round(Math.max((6+level*4)*(.45+.55*force),fall?6+8*fall:0)*power(h,4))
 const origin={x:h.x,y:h.y+.28,z:h.z}
 function strike(p,walker){
  if(p.hp<=0||p.latched)return
  const target=walker?{x:p.x,y:.38,z:p.z}:p
  const delta=sub(target,origin),d=dist(origin,target)
  if(d>=radius||Math.abs(delta.y)>1.1+force*1.35||wallTime(origin,unit(delta),d,.01,s)<d)return
  const dmg=Math.max(1,Math.round(peak*(1-.65*d/radius)))
  if(walker)hitWalker(s,p,dmg,delta,.4+force)
  else hit(s,p,dmg,.1+force*.12)
 }
 strike(s.m,false)
 for(const p of s.kids)strike(p,false)
 for(const p of s.people)strike(p,true)
 event(s,'slam',h)
 Object.assign(s.events.at(-1),{radius,force,drop})
}
function giantStride(h){return !h.air&&h.y<=.001&&h.ex<0&&sizeOf(h)>=stages[ruinStage]}
function breakLights(s,from){
 const h=s.h
 if(!giantStride(h)||dis(from,h)<.0001)return
 const reach=.42*sizeOf(h)+.11
 for(const o of s.objects){
  if(o.k!==12||o.used||o.wreck||o.falling||o.y>.05||dis(o,h)>reach)continue
  o.wreck=true
  event(s,'lampBreak',o)
  Object.assign(s.events.at(-1),{dx:h.x-from.x,dz:h.z-from.z})
 }
}
function man(s,I){
let {h,m}=s,k=I.k,a=I.a,all=[m,...s.kids],L=i=>lv(h.rep[i])
let press=trigger(s,'h',I)
if(a.includes('cancelThrow'))delete h.casts.throw
if(a.includes('shift'))beginCatch(s,all)
const shaking=h.casts.shake?.total>0
if(shaking){a=[];k={};press=null}
const exerciseKey=a.includes('e')?'e':a.includes('press')?'press':a.includes('curl')?'curl':null
const queued=s.ruined&&h.afterCollapse
if((exerciseKey||queued)&&!h.casts.shake&&!h.casts.clap&&!h.casts.throw){
 delete h.afterCollapse
 startExercise(s,press||sight(s,'h'),exerciseKey||'e')
}
if(h.field?.edge&&!pullupFits(h,h.field.edge.top)){
 h.field=null;h.ex=-1;h.hold=h.attempt=false;h.combo=0
 event(s,'gym',h,'건물보다 커져서 풀업 종료')
}
if(h.ex>=0){h.walk=0;h.facing=h.field?.yaw??angle(h,stations[h.ex]);exercise(s,I);return}
const dismount=h.air>0&&a.includes('fly')
if(dismount){
h.air=0;h.v=-.65;h.jump=h.leap=0;h.landing=true;delete h.motions.fly
event(s,'land',h,'비행 취소')
}
stance(h,k)
let speedFactor=h.slow>0?slowFactor:1
walk(h,k,walkSpeed(h),h.air>0)
avoidProps(s,h)
if(h.air>0){h.energy=Math.max(0,h.energy-dt);if(h.energy<1e-6)h.energy=0
 h.air=h.energy;h.y=clamp(h.y,.25,insideGym(h,s)?5.8-2.03*sizeOf(h):16)
 if(k.ctrl&&h.y<=.251){h.air=0;h.v=-1;h.landing=true}}
else{
if(h.landing&&!k.space)h.landing=false
const canCharge=L(4)>0,onGround=h.y<=0||h.onRoof
if(!canCharge)h.jump=0
if(canCharge&&!h.landing&&k.space&&onGround)h.jump=Math.min(1,(Math.round(h.jump*30)+1)/30)
const jumpNow=canCharge?(a.includes('upspace')&&a.includes('space')||!k.space&&h.jump>0):a.includes('space')
if(jumpNow&&onGround&&!h.landing&&!a.includes('fly')){
 let up=Math.max(0,Math.sin(h.pitch||0)),legs=power(h,4)
 h.launch=h.jump;h.burst=.42;h.impact=0;h.slamCharge=h.jump>=.2?h.jump:0
 if(h.launch>.18)event(s,'launch',h)
 h.v=4+h.jump*(3+up*(5+1.5*L(4))*legs)+1.15*h.jump*h.jump
 h.leap=h.jump*(4+3*L(4))*legs*Math.sqrt(1-up*up)
 h.leapYaw=h.a;h.jump=0
}
h.y=Math.max(0,h.y+h.v*dt);h.v=h.y<=0?0:h.v-15*dt
if(insideGym(h,s)&&h.y>5.78-2.03*sizeOf(h)){h.y=5.78-2.03*sizeOf(h);h.v=Math.min(0,h.v)}
if(h.y&&!h.onRoof&&h.leap){let d=dir(h.leapYaw??h.a);let drive=h.leap*dt*speedFactor*(.91+1.22*(h.launch||0)*(h.burst/.42)**2);h.x+=d.x*drive;h.z+=d.z*drive}
if(!dismount&&a.includes('fly')&&!h.landing&&L(3)>=1&&h.energy>=.2){h.leap=h.jump=0;h.air=h.airFor=h.energy;h.burst=h.slamCharge=0;h.y=Math.min(insideGym(h,s)?5.8-2.03*sizeOf(h):16,h.y+.6);h.v=0;h.motions.fly=.38;event(s,'fly',h)}
}
if(h.air||h.y>.001&&!h.onRoof)h.crouch=0
let aim=face(s,'h'),v=resolveShot(aim,press)
// Preserve taps near the end of recovery, including short clicks between movement updates.
h.clapQueue=Math.max(0,(h.clapQueue||0)-dt)
if(h.held<0&&a.includes('left')&&h.cd.clap>0&&h.cd.clap<=.22)h.clapQueue=.24
let level=L(0),want=h.held<0&&(a.includes('left')||k.left||h.clapQueue>0)
if(cast(h,'clap',want,level)){
let strike=clapAim(h,level?aim:v)
h.clapQueue=0
attack(s,'clap',h,.8)
h.strikeYaw=strike.yaw;h.strikePitch=strike.pitch
h.strikeOrigin=strike.eye
h.strikeLength=level?trace(s,strike.eye,strike.forward,clapRange(h),'').t:1.4*sizeOf(h)
Object.assign(s.events.at(-1),{level,yaw:strike.yaw,pitch:strike.pitch})
for(let p of s.people){
 let contact=walkerClap(s,p,strike)
 if(contact)hitWalker(s,p,(contact===1?15+5*level:8+2*level)*power(h,0),strike.forward,.62+.19*level)
}
for(let p of all){
let contact=clapContact(s,p,strike)
if(contact===1)hit(s,p,(15+5*level)*power(h,0))
else if(contact===2)hit(s,p,(8+2*level)*power(h,0))
}
}
if(h.held<0){
if(a.includes('q')){let obj=item(s,v);if(obj){h.held=obj.id;obj.used=1;event(s,'pickup',h,obj.k>=11?'스쿼트 준비　·　E 스쿼트　/　좌클릭 투척':s.ruined?'E 컬　·　R 숄더프레스　·　좌클릭 투척':'좌클릭을 꾹 눌렀다 놓아 투척')}}
}else{
let j=s.objects[h.held].k
let force=windThrow(h,j,k,a)
if(force!==undefined){
 let motion=throwMotion(h,aim,j,force)
 s.nextShot=(s.nextShot||0)+1
 s.shots.push({...motion,id:s.nextShot,kind:'throw'+j,origin:h.held,crushed:!!s.objects[h.held].wreck,n:j===drumKind?loot[j].damage:Math.round(loot[j].damage*power(h,2)*(1+.5*force))})
h.tossKind=j;h.tossForce=force;h.tossPitch=aim.pitch;h.tossYaw=aim.yaw
attack(s,'throw',h,.3);Object.assign(s.events.at(-1),{yaw:aim.yaw,pitch:aim.pitch});h.held=-1
}
}
}
const childDrain=.75,dropSpeed=3
function receive(s,amount){
 let m=s.m
 m.blood+=amount
 m.hp+=amount;m.max+=amount
}
// One payout per strong beat, even when changing targets. Give a new
// attachment a short lead-in if the current pulse has already arrived.
const nextPulse=m=>Math.ceil((m.beats+.3)/2)
function pulseTiming(m){
 const index=Math.max(m.feed?m.firstPulse:nextPulse(m),Math.round(m.beats/2))
 return {index,error:m.beats-index*2,interval:2,played:m.beatHit===index,good:.4,perfect:.15}
}
function heartbeat(s,I,walker){
 const m=s.m
 if(!m.feed){m.firstPulse=nextPulse(m);m.lastSip=-1}
 m.feed+=dt
 const beat=pulseTiming(m)
 if(beat.played||beat.error < -1)return
 const press=I.a.includes('space')
 if(!press&&beat.error<=beat.good)return
 m.beatHit=beat.index
 const diff=Math.abs(beat.error),amount=!press||diff>beat.good?0:diff<=beat.perfect?5:3
 fatigue(m,amount===5?-.065:amount?-.035:.13)
 const before=m.blood
 if(amount){
  m.lastSip=m.feed
  if(walker)drinkWalker(s,m,walker,amount)
  else suck(s,m,amount)
 }
 event(s,'pulse',m,amount?'흡혈 성공':!press?'박자를 놓쳤어요':beat.error<0?'조금 빨랐어요':'조금 늦었어요')
 Object.assign(s.events.at(-1),{grade:amount===5?'PERFECT':amount?'GOOD':'MISS',gain:Math.round((m.blood-before)*100)/100})
}
function suck(s,p,n){
 let {h,m}=s,amount=Math.min(p===m?n:Math.min(n,s.drain),h.hp)
 if(amount<=0)return
 h.sapped+=amount;p.drinking=true
 if(p!==m){s.drain-=amount;p.feed=(p.feed||0)+dt}
 h.hp-=amount;h.loss[p.part]+=amount;m.dmg+=amount;addBite(h,p.part,amount)
 if(p===m){receive(s,amount);return}
 childSip(s,p,amount)
}
// Children share the fractional remainder, including across detachments and deaths.
// A complete unit always travels as one visible drop and pays out on contact.
function childSip(s,p,amount){
 p.sipping=true
 s.childBlood+=amount
 // A same-tick shake can detach the last feeder before transferDrops runs.
 if(s.childBlood>=1-1e-7&&!s.dropOrigin)s.dropOrigin={id:p.id,x:p.x,y:p.y,z:p.z}
}
function sendDrop(s,p,kind){
 s.drops.push({id:++s.dropId,kind,source:p.id,x:p.x,y:p.y+.1,z:p.z,age:0})
}
function transferDrops(s){
 const {m,drops}=s
 if(m.hp<=0)return
 let keep=0
 for(const d of drops){
  d.age+=dt
  const soul=d.kind==='soul'
  // A soul lifts clear of the body before homing in, even at point-blank range.
  if(soul&&d.age<=.36){
   const angle=d.id*2.399963,spread=dt*3.6*(1-d.age)
   d.x+=Math.cos(angle)*spread;d.z+=Math.sin(angle)*spread
   d.y+=dt*(3.4+.65*Math.sin(angle))
  }else{
   const speed=soul?Math.min(22,6+d.age*2.8):dropSpeed
   const dir=unit(sub(m,d)),k=Math.min(speed*dt,dist(d,m))
   d.x+=dir.x*k;d.y+=dir.y*k;d.z+=dir.z*k
  }
  if(dist(d,m)<.18&&d.age>=(soul?.5:.3)){
   if(soul){m.souls++;m.lastSoul=s.t}
   else{
    receive(s,1)
    m.dropGain=s.t===m.lastDrop?m.dropGain+1:1
    m.lastDrop=s.t
   }
  }else drops[keep++]=d
 }
 drops.length=keep
 if(s.childBlood<1-1e-7)return
 // Rotate origins among active donors. Keep a source if the network budget is
 // full so queued units can still leave after the last child dies.
 const donor=s.kids.find(k=>k.sipping&&k.id>s.lastDonor)||s.kids.find(k=>k.sipping)
 if(donor){
  s.lastDonor=donor.id
  s.dropOrigin={id:donor.id,x:donor.x,y:donor.y,z:donor.z}
 }
 if(drops.length>=maxDrops||!s.dropOrigin)return
 sendDrop(s,s.dropOrigin,'blood')
 s.childBlood=Math.max(0,s.childBlood-1)
 if(s.childBlood<1-1e-7)delete s.dropOrigin
}
// A map order is a flight, not a teleport. Use a gym door if needed, then
// cross above roofs only when the direct segment is obstructed.
function planFlight(s,x,z){
 const m=s.m,bound=s.r-.35,goal={x:clamp(x,-bound,bound),z:clamp(z,-bound,bound)}
 if(!s.ruined)for(const key of ['x','z']){
  const a=Math.abs(goal[key]),b=Math.abs(goal[key==='x'?'z':'x'])
  if(b<10.35&&b>doorWidth-.2&&Math.abs(a-gymEdge)<.39)
   goal[key]=Math.sign(goal[key])*(a<gymEdge?gymEdge-.4:gymEdge+.4)
 }
 goal.y=(blockAt(goal.x,goal.z,.2)?.top||0)+1.85
 const via=[],blocked=(a,b)=>wallTime(a,unit(sub(b,a)),dist(a,b),.149,s)<Infinity
 if(blocked(m,goal)){
  // A doorway extends under the roof lip. Clear the lintel before climbing
  // or descending, even when the order starts or ends on the threshold.
  const threshold=(p,q)=>{
   const edge=Math.max(Math.abs(p.x),Math.abs(p.z))
   if(s.ruined||p.y>doorHeight||edge<gymEdge-.31||edge>10.26)return p
   const axis=Math.abs(p.x)>Math.abs(p.z)?'x':'z'
   return {x:0,y:1.85,z:0,[axis]:Math.sign(p[axis])*(insideGym(q,s)?8.5:11.6)}
  }
  let a=threshold(m,goal),end=threshold(goal,m),b=end
  if(a!==m)via.push(a)
  const leaving=insideGym(a,s),entering=insideGym(b,s)
  if(leaving!==entering){
   const doors=waypoints.filter(q=>Math.max(Math.abs(q.x),Math.abs(q.z))===11.6&&q.x*q.z===0)
   const cost=q=>dist(a,q)+dist(b,q)
   const door=doors.reduce((p,q)=>cost(p)<cost(q)?p:q)
   const inner={x:door.x*.72,y:door.y,z:door.z*.72}
   if(leaving){via.push(inner,door);a=door}
   else b=door
  }
  if(blocked(a,b)&&!insideGym(a,s)&&!insideGym(b,s)){
   const y=Math.max(13,a.y,b.y)
   if(y>a.y)via.push({x:a.x,z:a.z,y})
   via.push({x:b.x,z:b.z,y})
  }
  if(b!==end)via.push(b,{x:b.x*.72,y:b.y,z:b.z*.72})
  if(end!==goal)via.push(end)
 }
 m.destination={...goal,via}
}
function autoFly(s){
 const m=s.m,d=m.destination,q=d.via[0]||d
 toward(m,q,m.aim?4.5:8);m.walk=1
 if(dist(m,q)<.025){
  if(d.via.length)d.via.shift()
  else{m.destination=null;m.walk=0}
 }
}
function bug(s,I){
let {h,m}=s,k=I.k,a=I.a

bugControls(s,I)
const c=I.cmd
if(c&&Array.isArray(c.ids)){
 if(c.ids.includes(0)&&c.mode==='move'&&Number.isFinite(c.x)&&Number.isFinite(c.z)&&!m.stun&&!m.impulse){
  if(m.latched)detach(s,m,0,.34)
  if(m.meal||m.seek)leaveStreet(m)
  m.dive=0;delete m.casts.bite
  planFlight(s,c.x,c.z)
 }
 if(c.ids.includes(0)&&c.mode==='stop')m.destination=null
 const target=c.target||0
 const valid=c.mode!=='bite'||(target?Number.isInteger(target)&&s.people[target-1]?.hp>0:known(s))
 if(valid)for(const p of s.kids){
  if(!c.ids.includes(p.id))continue
  if(c.mode==='look'&&!p.latched&&!p.meal&&!p.lifterAim&&Number.isFinite(c.x)&&Number.isFinite(c.z)){
   p.watchYaw=wrap(c.x);p.watchPitch=clamp(c.z,-1.4,1.4);continue
  }
  if(c.mode==='auto'){delete p.watchYaw;delete p.watchPitch;continue}
  if(!['post','bite','follow'].includes(c.mode))continue
  delete p.watchYaw;delete p.watchPitch;delete p.lastSeen
  p.mode=c.mode;p.target=target;p.feed=0;p.part=m.part;p.latched=false;p.meal=0
  if(c.mode==='post'){
   p.tx=clamp(+c.x||0,-s.r,s.r);p.tz=clamp(+c.z||0,-s.r,s.r)
  }
 }
}
if(m.destination&&(m.stun||m.impulse||m.dash||k.w||k.s||k.a||k.d||k.ctrl||k.space||k.left||a.includes('left')))m.destination=null
if(m.dash){
 const d=m.dash
 // Small steps keep the burst on the near side of thin walls.
 for(let i=0;i<4;i++){
  const from={x:m.x,y:m.y,z:m.z}
  Object.assign(m,add(m,d.dir,.21));constrain(m,from,false,s)
 }
 if(!--d.ticks)m.dash=null
 face(s,'m');return
}
if(m.stun>0||m.hp<=0){m.casts={};return}
let press=trigger(s,'m',I),moving=['w','s','a','d','ctrl'].some(v=>k[v])
if((!m.slot||m.meal||m.seek)&&streetBite(s,I,press,moving))return
if(m.latched&&(a.includes('left')||moving&&m.feed>.37)){detach(s,m,0,.9);return}
if(!m.slot&&!m.latched&&!m.cool&&m.dive<=0)tryBite(s,I,press)
let q=m.latched||m.dive>0?biteTarget(h,m):null
if(m.dive>0&&!clearPath(s,m,q)){m.dive=0;m.site=null}
if(m.dive>0){toward(m,q,10);m.dive-=dt;if(dist(m,q)<=.35){m.latched=true
 const old=h.sites[m.part],site=m.site
 // A fresh bite on a different limb starts small, even within the same muscle group.
 if(old!==site){h.currentMark[m.part]=-1;h.welts[m.part]=0}
 h.sites[m.part]=site||null;m.feed=m.dive=0;event(s,'bite',m,parts[m.part]+' 흡혈 중')}}
else if(m.destination)autoFly(s)
else if(!m.latched)walk(m,k,m.aim?4.5:8,true,dt,m.cpu?0:m.pitch||0)
if(m.latched){m.casts={};Object.assign(m,q);m.walk=0;m.facing=angle(m,h.ex>=0?liftPose(h).chest:h);m.tilt=-.12;heartbeat(s,I)}
let view=m.latched?null:face(s,'m')
if(m.slot&&!m.latched&&!(m.dive>0)&&!m.seek&&!m.meal&&(k.left||a.includes('left')))shootGun(s,resolveShot(view,trigger(s,'m',I)))
}
const childSpeed=4.2,slowFactor=.45,slowDuration=2
// A 16:9 scout lens uses the same vertical FOV as the game camera.
const sightRange=15,scoutFov=64
// The visible camera and the simulation use the same pose for all five exercises.
function liftCamera(p,aspect){
 const {i,u,tilt,head}=p
 const neck=i===1?-.09:-tilt*.83+(i===0?-.14:.035)
 const a=tilt+neck,d=[-.199,-.098,.018,-.015,-.105][i]
 const g=p.g||1,face=dir(p.yaw??Math.PI)
 const eye=add(head,{x:face.x*(-.012*Math.sin(a)-d*Math.cos(a)),y:-.012*Math.cos(a)-d*Math.sin(a),z:face.z*(-.012*Math.sin(a)-d*Math.cos(a))},g)
 const pitch=p.field?[-1.15+.39*u,-1.23+.2*u,.26+.68*u,.43-.65*u,-.28-.15*u][i]:[-1.48+.17*u,.70-.24*u,.047+1.145*u,.53-.81*u,-.16-.125*u][i]
 const fov=Math.min(115,[91,85,97,101,69][i]+Math.max(0,1.6-aspect)*33)
 return {eye,pitch,neck,fov}
}
function athleteFov(h,aspect){
 return h.ex>=0?liftCamera(liftPose(h),aspect).fov:64-6*h.jump+12*(h.launch||0)*(h.burst||0)/.42+4*flight(h).open
}
function lifterLens(s){
 const h=s.h,aspect=h.aspect||16/9
 let eye,forward,fov,body=false
 if(h.ex>=0){
  const camera=liftCamera(liftPose(h),aspect)
  const look=liftLook(h)
  eye=camera.eye;forward=vector((h.field?.yaw??Math.PI)+look.yaw,clamp(camera.pitch+look.pitch,-1.55,1.55));fov=camera.fov
 }else{
  const frame=viewFrame(s,'h',h.a,h.pitch||0)
  eye=h.cpu?frame.eye:frame.camera;forward=frame.dir3;fov=athleteFov(h,aspect)
  body=!h.cpu&&frame.back>1
 }
 const {yaw,pitch}=angles(forward),tan=Math.tan(fov*Math.PI/360)
 return {eye,forward,body,right:vector(yaw+Math.PI/2,0),up:vector(yaw,pitch+Math.PI/2),width:tan*aspect,height:tan}
}
function lifterSees(s,p,lens=lifterLens(s)){
 if(!p||p.hp<=0||s.h.hp<=0)return false
 const {eye,forward,body,right,up,width,height}=lens
 const d=sub(p,eye),depth=dot(d,forward)
 if(depth<.035||depth>215||Math.abs(dot(d,right))>depth*width+.08||Math.abs(dot(d,up))>depth*height+.08)return false
 return trace(s,eye,unit(d),Math.max(0,dist(eye,p)-.015),body?'m':'').type==='none'
}
function scoutTargets(s){
 const h=s.h,pose=h.ex>=0?liftPose(h):null,center=pose?.chest||lockPoint(s,'m')
 return [center,pose?.head||posture(h,1.78),pose?.anchors[4]||posture(h,.77)]
}
function refreshScoutGaze(s){
 if(!s.kids.length)return
 const targets=scoutTargets(s)
 let lens
 for(const p of s.kids){
  // A child can turn freely. The parent still uses the player's aim.
  // Keep the previous long-range visual reaction separate from shared spotting.
  let aim=null
  if(!p.latched&&!p.meal&&p.hp>0&&s.h.hp>0){
   const near=dist(p,targets[0])<=sightRange
   if(near||lifterSees(s,p,lens??=lifterLens(s))){
    const target=targets.find(q=>clearPath(s,p,q))
    if(target)aim=angles(sub(target,p))
   }
  }
  if(aim)p.lifterAim=aim
  else delete p.lifterAim
 }
}
function scoutAim(p){
 if(p.motions?.gun>.18&&p.gunAim)return p.gunAim
 if(p.lifterAim)return p.lifterAim
 return {yaw:p.watchYaw??p.facing??p.a??0,pitch:p.watchPitch??p.tilt??p.pitch??0}
}
function sees(s,p){
 if(!p||p.hp<=0||s.h.hp<=0)return false
 if(p.latched)return true
 const targets=scoutTargets(s)
 if(dist(p,targets[0])>sightRange)return false
 const {yaw,pitch}=scoutAim(p),front=vector(yaw,pitch),right=vector(yaw+Math.PI/2,0),up=vector(yaw,pitch+Math.PI/2)
 const tangent=Math.tan(scoutFov*Math.PI/360)
 for(let q of targets){
  let path=sub(q,p),depth=dot(path,front)
  if(depth<=0||Math.abs(dot(path,right))>depth*tangent*16/9||Math.abs(dot(path,up))>depth*tangent)continue
  if(clearPath(s,p,q))return true
 }
 return false
}
function known(s){return sees(s,s.m)||s.kids.some(p=>sees(s,p))}
function addChild(s){
 const m=s.m
 const kid={...player(m.x,m.y+.35,m.z,m.a,6),id:s.next++,part:m.part,mode:'follow',gun:0,armor:0,meal:0,feed:0}
 s.kids.push(kid)
 event(s,'born',m,'자식 모기 합류')
}
function flyTo(s,p,q,speed=childSpeed){
 const dest=route(p,q,s)
 if(dist(dest,p)>.01){
  p.a=p.facing=angle(p,dest);p.tilt=angles(sub(dest,p)).pitch
  toward(p,dest,speed)
 }
}
function fireChild(s,p,aim){
 const m=s.m,id=p.gun
 if(!id||m.cooldowns[id]||m.loading[id]||!m.ammo[id])return
 const delta=sub(aim,p),forward=unit(delta)
 if(dot(forward,forward)<.5)return
 p.gunAim=angles(forward)
 shootGun(s,{eye:p,point:aim,forward,...p.gunAim},p)
}
function guard(s,p){
 // Only the athlete is a valid gun target, including when no athlete is visible.
 const id=p.gun,m=s.m
 if(!id||m.loading[id]||m.cooldowns[id]||p.cd.scan)return
 p.cd.scan=.16
 const reach=Math.min(sightRange,guns[id].range)
 const target=scoutTargets(s).find(q=>dist(p,q)<=reach&&clearPath(s,p,q))
 if(target)fireChild(s,p,target)
}
function followParent(s,p){
 const m=s.m,theta=2.39996*p.id,r=.76+.21*(p.id%4)
 const q={x:m.x+r*Math.cos(theta),y:m.y+.23+.17*Math.sin(theta*2),z:m.z+r*Math.sin(theta)}
 if(insideGym(m,s))q.y=Math.min(q.y,5.52)
 const d=dist(p,m)
 flyTo(s,p,q,d>3?10.5:childSpeed)
 if(m.volley&&p.gun)fireChild(s,p,m.volley)
}
function feedOnWalker(s,p,walker){
 const a=walker.a+p.id*2.39996
 const q={x:walker.x+.18*Math.sin(a),y:1.15+.29*Math.sin(p.id*3.8),z:walker.z-.18*Math.cos(a)}
 if(!p.meal){
  flyTo(s,p,q)
  if(dist(p,q)>.32||!clearPath(s,p,q))return
  p.meal=walker.id;p.feed=0
 }
 Object.assign(p,q);p.approach=a;p.facing=angle(p,walker);p.tilt=0
 drinkWalker(s,p,walker,childDrain*dt)
}
function swarm(s){
 const {h,m}=s
 if(m.hp<=0){s.kids=[];m.holders.fill(0);return}
 if(m.spawn>0&&(m.spawn-=dt)<=1e-7){m.spawn=0;addChild(s)}
 const spotted=s.kids.some(p=>p.mode==='bite'&&!p.target&&!p.latched)&&known(s)
 for(const p of s.kids){
  p.sipping=false
  if(p.hp<=0)continue
  if(p.gun&&!m.ammo[p.gun])reload(s,p.gun)
  if(p.stun>0||p.cool||p.impulse)continue
  if(p.mode==='post'){
   const q={x:p.tx,y:(blockAt(p.tx,p.tz,.15)?.top||0)+1.85,z:p.tz}
   flyTo(s,p,q)
   if(dist(p,q)<.12)p.mode='guard'
   continue
  }
  if(p.mode==='guard'){guard(s,p);continue}
  const follow=p.mode==='follow'
  if(!follow&&p.mode!=='bite')continue
  const target=follow?m.meal||m.seek:p.target
  if(p.meal&&p.meal!==target)p.meal=p.feed=0
  if(target){
   p.latched=false
   const walker=s.people[target-1]
   if(walker?.hp>0){feedOnWalker(s,p,walker);continue}
   p.meal=0;p.mode='follow'
  }
  if(p.mode==='follow'&&!m.latched){
   p.latched=false;p.feed=0;followParent(s,p);continue
  }
  if(p.mode==='follow')p.part=m.part
  let q=point(h,p.part)
  const visible=p.mode==='follow'||spotted||p.latched
  if(!p.latched){
   if(visible)p.lastSeen={...q}
   else if(p.lastSeen)q=p.lastSeen
   else continue
   flyTo(s,p,q)
   if(visible&&dist(p,q)<.35&&clearPath(s,p,q))p.latched=true
  }
  if(p.latched){
   Object.assign(p,q);p.facing=angle(p,lockPoint(s,'m'));p.tilt=-.13
   suck(s,p,childDrain*dt)
  }
 }
}
// Pick a visible, detached target. A bite attached to the torso must never steer the camera.
function defendGym(s,I,level){
 const {h,m,t,bot:b}=s,{a,k}=I,eye=muzzle(h,true),g=sizeOf(h)
 const busy=h.casts.clap||h.casts.throw||h.jump>0
 if(h.casts.shake||h.slamCharge>0){I.yaw=h.a;I.pitch=h.pitch;return true}
 if(!busy&&t<b.next)return false
 const reach=clapRange(h),canSlam=lv(h.rep[4])&&h.y===0&&!h.air&&!(b.slamUntil>t)
 let target,range,score=Infinity,low=0
 for(const p of [m,...s.kids]){
  if(p.latched||p.hp<=0)continue
  const r=dist(eye,p)
  if(r>Math.max(14,reach)||!clearPath(s,eye,p))continue
  if(p.y<h.y+1.55&&dis(h,p)<4)low++
  const weight=r-(p===m?1.2:0)-((p.id||0)===b.focus ? .4 : 0)
  if(weight<score){target=p;range=r;score=weight}
 }
 if(!target){
  b.strike=0
  // Drop the wind-up if the target hid or latched on. Never throw through a wall.
  if(h.casts.throw)a.push('cancelThrow')
  if(busy){I.yaw=h.a;I.pitch=h.pitch}
  return !!busy
 }
 const aim=angles(sub(target,eye)),flat=dis(h,target)
 function track(){
  const spread=range<1.6*g?0:[.41,.25,.10][level]
  I.yaw=aim.yaw+Math.sin(t*3)*spread
  I.pitch=aim.pitch+Math.sin(t)*spread*.52
 }
 function recover(){b.chase=0;b.next=t+[2.65,1.95,1.35][level];b.strike=0}
 if(h.casts.clap){track();return true}
 if(h.casts.throw){
  Object.assign(I,aim)
  if(h.casts.throw.held<Math.max(h.casts.throw.total,Math.min(24,Math.ceil(range*1.6))))k.left=true
  else if(!h.casts.throw.released){a.push('upleft');recover()}
  return true
 }
 const slam=canSlam&&target.y<1.55&&flat<4.1&&(low>1||range>1.4*g||b.lastAttack==='clap')
 const clap=h.held<0&&range<=reach&&!h.cd.clap
 const toss=!h.cd.throw&&(h.held>=0||!(b.search>t))&&(h.held>=0||range>1.6*g)&&(h.held>=0||!clap||b.lastAttack==='clap')
 const rush=flat>1&&flat<3.9*g&&Math.abs(target.y-eye.y)<1.18*g&&!(b.rest>t)
 if(!h.jump&&!slam&&!clap&&!toss&&!rush){b.strike=0;return false}
 if(!b.strike)b.strike=t+[.65,.37,.21][level]
 if(t<b.strike&&!h.jump)return false
 let pickup
 if(toss&&h.held<0&&!slam&&!h.jump){
  b.search=t+1.2
  for(const o of s.objects){
   if(o.used||o.falling||dis(h,o)>2.85*g)continue
   const center={x:o.x,y:o.y+(o.wreck?wreckSize(o):objectBounds[o.k])[1],z:o.z}
   const view=angles(sub(center,eye))
   if(item(s,sight(s,'h',view.yaw,view.pitch))===o){pickup=view;break}
  }
 }
 const throwable=toss&&(pickup||h.held>=0)
 if(!h.jump&&!slam&&!clap&&!throwable&&!rush){b.strike=0;return false}
 if(h.ex>=0){
  if(pickup)b.search=0
  a.push('e');return true
 }
 b.focus=target.id||0
 if(h.jump||slam){
  I.yaw=aim.yaw;I.pitch=flat<2?1.35:.8
  if(h.jump<.5)k.space=true
  else{a.push('upspace');b.slamUntil=t+5;b.lastAttack='slam';recover()}
 }else if(throwable){
  Object.assign(I,pickup||aim);a.push(pickup?'q':'left');k.left=!pickup;b.lastAttack='throw'
 }else if(clap){
  track();a.push('left');b.lastAttack='clap';recover()
 }else{
  if(!b.chase)b.chase=t+1.05
  if(t>b.chase){b.chase=0;b.rest=t+3;b.strike=0;return false}
  Object.assign(I,aim);k.w=true
 }
 return true
}
function ai(s,role){
let {h,m,t,bot:b}=s,a=[],k={},p=role==='h'?h:m,target=p===h?m:h.ex>=0?liftPose(h).chest:h,d=dis(p,target),I={a,k,yaw:angle(p,target)}
let level=b.level??1
if(p===m){
if(m.meal||m.latched){
 const pulse=pulseTiming(m)
 if(!pulse.played&&pulse.error>=[.224,.10,-.035][level])a.push('space')
}
if(m.meal||m.seek)return {...I,yaw:m.a,pitch:m.pitch}
const spare=m.guns.slice(2).find(id=>!m.holders[id]),helper=s.kids.find(p=>!p.gun)
if(spare&&helper)a.push('give'+spare+':'+helper.id)
if(m.spares.length){
 const bare=s.kids.find(p=>!p.armor)
 if(!m.armor)a.push('armor:0')
 else if(bare)a.push('armor:'+bare.id)
}
if(canAugment(m)){
 const idx=level%3
 a.push('buy'+idx+':'+m.round)
}else if(m.hp>=birthCost+6&&!m.cd.birth&&!m.spawn&&s.kids.length<maxKids)a.push('e')
if(!m.latched&&m.blood<19.99&&t<9&&d>6&&s.people[0].hp>0&&!m.cool){
 let q={...s.people[0],y:1.27},aim=angles(sub(q,m))
 I.yaw=aim.yaw;I.pitch=aim.pitch
 if(dist(m,q)>1.64)k.w=true
 else a.push('left')
 return I
}
I.pitch=Math.atan2((h.ex>=0?target.y:posture(h,1.36).y)-m.y,Math.max(.001,d))
if(m.latched){
 let grab=h.casts.shake
 // Only the beginner's wind-up gives a latched mosquito time to escape.
 let flee=grab&&grab.total-grab.left+1>=[23,15,9][level]
 if(flee||(!grab&&m.feed>[3.5,2.25,1.58][level]&&(h.cd.shake||0)<.8)){
  a.push('left');b.flight=t+[2.8,2,1.4][level];b.retreat=t+.86
 }
 return I
}
if(t<b.retreat&&!m.stun){
 if(Math.max(Math.abs(m.x),Math.abs(m.z))>s.r-1.45){I.yaw=angle(m,{x:0,z:0});k.w=true}
 else{k.s=true;k.d=b.turn>0;k.a=!k.d}
 k.space=m.y<3.1;return I
}
if(m.guns.length>1&&d>3&&d<16&&t%7<2+level&&!m.cool){
 a.push('slot1');k.right=true;k.left=true
 I.yaw+=Math.sin(t*4)*[.15,.065,.016][level]
 k.d=b.turn>0;k.a=!k.d
 if(h.motions.clap&&level>0)a.push('shift')
 return I
}
if(m.slot)a.push('slot0')
if(t<[3.6,1.85,1][level]||m.cool||m.stun>0){b.flight=t+[1.8,1.28,.95][level];return I}
let closeness=Math.min(s.r-Math.abs(m.x),s.r-Math.abs(m.z))
let dodge=level>0&&d>2.5&&d<clapRange(h)&&h.motions.clap>.15&&closeness>1.45
if(t<b.flight||dodge){
if(closeness<1.2){I.yaw=angle(m,{x:0,z:0});k.w=true}
else{k.s=d<4.4&&!dodge;k.d=b.turn>0;k.a=!k.d;k.space=m.y<(dodge?3.65:2.6)}
return I}
if(level===2&&d>3&&d<8&&h.ex<0&&Math.sin(t*1.6)>.4&&closeness>2){k.d=b.turn>0;k.a=!k.d;k.ctrl=m.y>1.65;return I}
m.part=[1,0,3,2,4][Math.floor(t/5)%parts.length]
let q=point(h,m.part),via=route(m,q,s)
if(via!==q){I.yaw=angle(m,via);k.w=dis(m,via)>.1;k.space=m.y<via.y-.2;k.ctrl=m.y>via.y+.2;return I}
I.yaw=angle(m,q)+Math.sin(t*3)*[.16,.38,.61][level]
if(dist(m,q)<[1.24,1.72,2.15][level]&&t>b.wait){I.yaw=angle(m,target);a.push('left');b.wait=t+.8;b.turn*=-1}
else{if(dis(m,q)>.89)k.w=true;k.space=m.y<q.y-.2;k.ctrl=m.y>q.y+.2}
}else{
if(m.latched||s.kids.some(o=>o.latched)){
// Turning toward a bite that rotates with the torso creates a feedback loop.
I.yaw=h.a;I.pitch=h.pitch||0
if(!b.react)b.react=t+[3.25,1.82,1.02][level]+Math.random()*[1.3,1,.55][level]
if(t>b.react&&!h.cd.shake&&!h.casts.shake&&!h.casts.clap&&!h.casts.throw&&!h.jump&&!h.slamCharge){
 a.push('shift');b.react=0;b.next=t+[1.25,.9,.65][level];return I
}
}else b.react=0
// A bot already holding the bar finishes on beat 3 before switching to an attack.
if(!(h.ex>=0&&h.hold)&&defendGym(s,I,level))return I
if(h.ex>=0){
if(h.seq>0&&h.rep[h.ex]%10===0){a.push('e');b.goal=(b.goal+1)%parts.length}
else if(!h.attempt){
 const z=timing(h),error=[.21,.13,.036][level]*Math.sin(2.1*t)
 if(z.phase>=z.center+error){
  const count=h.sappers||0
  const fumble=count&&Math.random()<Math.min(.75,[.4,.3,.18][level]+.1*(count-1))
  if(fumble)b.fumble=true
  if(!b.fumble)a.push(h.hold?'upspace':'space')
 }
 k.space=h.hold&&!a.includes('upspace')||a.includes('space')
}else b.fumble=false
}else if(!a.length&&!m.latched&&s.ruined){
 if(h.y<.1&&t>b.next){a.push('e');b.next=t+3}
}else if(!a.length&&!m.latched){let g=stations[b.goal];if(dis(h,g)<1.94){let mark=g.i===0?{x:g.x-.48,z:g.z-.32}:g.i===4?{x:g.x,z:g.z-.35}:g
I.yaw=angle(h,mark);I.pitch=Math.atan2((g.i===0?1.02:g.i===4?1.56:.52)-1.36*sizeOf(h),dis(h,mark));a.push('e')}else{I.yaw=angle(h,g);k.w=true}}
}return I}
function tick(s,H,M){
if(s.win)return
if(s.pre>0){s.pre=Math.max(0,s.pre-dt);return}
s.t+=dt;s.drain=12*dt
// Both players see the collapse together. No unseen combat, missed beats or movement.
if(cinematic(s)){
 if(H?.a.includes('e'))s.h.afterCollapse=true
 updateGrowth(s);return
}
let {h,m,t}=s
advanceMusic(s,h,h.ex>=0)
advanceMusic(s,m,m.latched||m.meal)
for(let p of [h,m,...s.kids]){
for(let key in p.motions)if((p.motions[key]-=dt)<=0)delete p.motions[key]
for(let key of Object.keys(p.cd))p.cd[key]=p.cd[key]>dt+1e-7?p.cd[key]-dt:0
for(let key of ['stun','anim','cool'])p[key]=Math.max(0,(p[key]||0)-dt)}
tickGuns(s)
h.cpu=H===null;m.cpu=M===null
if(Number.isFinite(H?.aspect))h.aspect=clamp(H.aspect,.3,4)
if(H===null)H=ai(s,'h')
if(M===null)M=ai(s,'m')
for(let [p,I] of [[h,H],[m,M]]){if(Number.isFinite(I.yaw))p.a=I.yaw;p.pitch=clamp(I.pitch||0,-1.4,1.4)}
let previous
if(h.casts.throw?.left<=1||s.shots.some(b=>b.kind!=='bullet')){
previous=new Map()
for(let p of [m,...s.kids])previous.set(p,{x:p.x,y:p.y,z:p.z})
}
let oldH={x:h.x,y:h.y,z:h.z},oldBugs=[m,...s.kids].map(p=>({x:p.x,y:p.y,z:p.z}))
let x0=h.x,z0=h.z,wasCatching=!!h.casts.shake
for(let p of [m,...s.kids])p.drinking=false
updateGrowth(s);wings(h)
h.burst=Math.max(0,(h.burst||0)-dt);h.impact=Math.max(0,(h.impact||0)-dt)
const wasUp=h.y>0&&!h.onRoof,dropSpeedH=h.v
// Flight resets the fall origin. A lower rooftop only counts the distance to its surface.
h.fallTop=(!wasUp||h.air||h.ex>=0)?h.y:Math.max(h.fallTop??h.y,h.y)
man(s,H);constrain(h,oldH,true,s)
breakLights(s,oldH)
if(wasUp&&(h.y===0||h.onRoof)&&h.ex<0){
 if(!h.air)landingStrike(s,h.fallTop-h.y)
 h.fallTop=h.y
 h.slamCharge=0
 if(dropSpeedH<-2){
 h.impact=.32;h.weight=clamp(-dropSpeedH/11,.25,1);h.leap=0;h.burst=0
 if(h.weight>.4)event(s,'touchdown',h)
 }
}
gait(h,x0,z0);h.dx=(h.x-x0)/dt;h.dz=(h.z-z0)/dt
h.slow=h.slow>dt+1e-7?h.slow-dt:0
if(h.casts.shake?.total===0)finishCatch(s,false)
h.sapped=0;refreshScoutGaze(s);bug(s,M);walkersTick(s);swarm(s);finishCatch(s,!wasCatching);updateBites(s)
for(let p of [m,...s.kids])applyImpulse(s,p)
let flying=[m,...s.kids]
for(let i=0;i<flying.length;i++){
 let p=flying[i]
 if(oldBugs[i])constrain(p,oldBugs[i],false,s)
 p.y=clamp(p.y,.28,insideGym(p,s)?5.6:24)
}
transferDrops(s)
for(let p of [h,m]){
let r=s.r
if(Math.max(Math.abs(p.x),Math.abs(p.z))>r){p.out=(p.out||0)+dt
if(p.out>=2){p.x=clamp(p.sx||0,-r+.6,r-.6);p.z=clamp(p.sz||0,-r+.6,r-.6);p.out=0;p.hp=Math.max(0,p.hp-p.max*.05);event(s,'out',p,'구역 이탈  −5%')}}
else{p.out=0;p.sx=p.x;p.sz=p.z}
p.x=clamp(p.x,-r-.55,r+.55);p.z=clamp(p.z,-r-.55,r+.55)
let building=blockAt(p.x,p.z)
if(building&&p.y<building.top){
 p.y=building.top+(p===h?0:.3)
 if(p===h){p.v=0;p.onRoof=true;p.leap=0}
}
}
for(let b of s.shots){
let elapsed=Math.min(dt,b.life),{dir:dir3,length:step}=thrownStep(b,elapsed),isBullet=b.kind==='bullet'
if(b.gravity)b.dy-=b.gravity*elapsed
let collision=isBullet?trace(s,b,dir3,step,'m',b.r):thrownHit(s,b,dir3,step,previous)
// A passing civilian cannot take incidental damage from a child's bullets or shotgun spread.
if(isBullet&&!b.source)collision=passerHit(s,b,dir3,collision,b.r,b.volley)
Object.assign(b,collision.point);b.life-=dt
// On a shallow approach the wheels meet the floor before the bumper reaches a low target.
if(b.kind==='throw2'&&collision.type==='floor'&&dir3.y>-.40&&b.life>0){
b.y=.44;b.dy=0;b.gravity=0;continue
}
if(collision.type!=='none'){
b.life=0
if(b.kind==='throw'+drumKind&&!b.crushed){detonate(s,b,collision,dir3);leaveWreck(s,b);continue}
const head=isBullet&&!!collision.head,damage=b.n*(head?2:1)
if(collision.type==='walker'){
 const push=isBullet?.12:loot[Number(b.kind.slice(5))].push*(1+.6*(b.force||0))
 hitWalker(s,s.people[collision.id-1],damage,dir3,push,isBullet?b:null,head)
}
if(collision.type==='human'&&b.volley&&(h.hp>0||s.pellets?.[b.volley+':0']))pellet(s,b,0,damage,head)
if(collision.type==='human'&&h.hp>0){
 hit(s,h,damage,0,!!b.volley)
 if(isBullet){
  if(b.frost)h.slow=slowDuration
  if(!b.volley)Object.assign(s.events.at(-1),{x:b.x,y:b.y,z:b.z,source:b.source||0,head})
 }
}
if(collision.type==='bug'){
let victim=collision.id?s.kids.find(p=>p.id===collision.id):m
if(victim?.hp>0){
hit(s,victim,b.n)
let k=Number(b.kind.slice(5));knockback(victim,dir3,k,b.force);applyImpulse(s,victim)
s.events.at(-1).knock=loot[k].tier+1
}
}
}
if(b.life<=0&&!isBullet){leaveWreck(s,b);event(s,'break',b)}}
for(const p of s.kids)if(p.hp<=0){
 if(p.gun)loseGun(s,p)
 if(m.hp>0)sendDrop(s,p,'soul')
 kill(s,p,'h','kid')
}
s.shots=s.shots.filter(b=>b.life>0);s.kids=s.kids.filter(p=>p.hp>0)

refreshScoutGaze(s)
if(m.hp<=0&&!m.respawn)kill(s,m,'h','m')
if(h.hp<=0)kill(s,h,'m','h')
if(!s.train&&(m.hp<=0||h.hp<=0)){
 s.win=m.hp<=0?(h.hp<=0?'draw':'h'):'m'
 if(m.hp<=0)s.kids=[]
}
reportPellets(s,!!s.win)
if(s.train&&s.m.hp<=0&&!s.m.respawn)s.m.respawn=.7
if(s.train&&s.m.respawn>0){s.m.respawn=Math.max(0,s.m.respawn-dt);if(!s.m.respawn)s.m.hp=s.m.max}
if(s.train){m.hp=Math.max(1,m.hp);h.hp=Math.max(1,h.hp)}
}
return{start,tick,beatRate,cinematic,collapseDuration,deathDuration,pedestrianCount:pedestrianStarts.length,predictMove,guns,upgrades,maxKids,birthCost,soulCost,canAugment,canPay,birthDelay,reloadTime,walkerYield,heavyDrop,stageReps,ruinStage,repHP,startingHP,spear,capacity,heightOf,posture,stages,ranks,fieldNames,fieldMove,wreckSize,ledge,evolveAthlete,sizeOf,introWalker,streetTarget,canSip,introLength,blocks,blockAt,surface,loot,objectBounds,arenaRadius,armorHP,insideGym,doorWidth,doorHeight,childDrain,dropSpeed,cleanSite,biteTarget,growth,build,throwMotion,previewThrow,timing,catchStats,shakeDistance,biteRange,known,sees,scoutAim,lifterSees,liftCamera,athleteFov,sightRange,scoutFov,childSpeed,slowDuration,slowFactor,frames,rests,liftPose,charge,warmup,finishMotion,equipment,props,throwScale,movementKeys,liftLook,pulseTiming,power,flight,sight,trace,vector,angles,unit,sub,add,muzzle,lockPoint,canBite,clapRange,clapAim,clapContact,walkerClap,blastRadius,drumKind,joint,parts,gym,stations,maxDrops,dist,dis,angle,wrap,lv,point,near,item,ready,dir,dt,clamp}
})();if(typeof module!=='undefined')module.exports=B;
