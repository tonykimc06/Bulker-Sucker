const B=require('./sim.js'),assert=require('node:assert/strict')
const idle={a:[],k:{}},action=(...a)=>({a,k:{}}),tick=(h=idle,m=idle)=>B.tick(s,h,m)
function aimAt(s,role,point){
let p=s[role],eye=B.muzzle(p,role==='h'),target=B.sub(point,eye)
let {yaw,pitch}=B.angles(target),r=role==='h'?5.5*B.sizeOf(p):4
for(let n=0;n<24;n++){
let v=B.sight(s,role,yaw,pitch,false)
let origin=B.sub(v.start,eye),d=B.unit(B.sub(point,v.start))
let axial=origin.x*d.x+origin.y*d.y+origin.z*d.z
let length=-axial+Math.sqrt(r*r-B.dist(v.start,eye)**2+axial*axial)
let a=B.angles(B.add(origin,d,length));yaw=a.yaw;pitch=a.pitch
}
return{yaw,pitch}
}
function aimOpponent(role='h'){return aimAt(s,role,B.lockPoint(s,role))}
function atStation(s,j){
let st=B.stations[j],side=0
s.h.x=st.x-side*1.9;s.h.z=st.z+(side?0:1.9)
let q={x:st.x-(st.i===0?.48:0),y:j===4?1.56:j===0?1.02:.52,z:st.z-(j===4?.35:j===0?.32:0)}
return aimAt(s,'h',q)
}
let s
function waitCast(role,kind,input=idle){
 let frames=0
 while(s[role].casts[kind]&&frames<25){tick(...(role==='h'?[input,idle]:[idle,input]));frames++}
 assert.ok(frames<25);return frames
}
function fresh(){s=B.start(720);s.pre=0;return s}
function rep(down=1,up=3){
 const h=s.h
 let guard=0
 function advance(input=idle){assert.ok(++guard<300,'rep timeout');tick(input)}
 // Join the next available measure, even when a test starts mid-song.
 while(h.attempt||B.timing(h).phase>down+.05)advance()
 while(B.timing(h).phase+lead()<down)advance()
 advance({a:['space'],k:{space:true}})
 if(h.attempt)return
 while(B.timing(h).phase+lead()<up&&!h.attempt)advance({a:[],k:{space:true}})
 if(!h.attempt)advance(action('upspace'))
 function lead(){return 1.5*B.dt*B.beatRate(s,h)}
}
function rhythm(){
 const z=B.pulseTiming(s.m),step=B.beatRate(s,s.m)*B.dt
 tick(idle, !z.played&&Math.abs(z.error+step)<step*.55?action('space'):idle)
}
assert.deepEqual(B.parts,['팔','가슴','어깨','등','하체']);assert.deepEqual(B.gym,['덤벨 컬','벤치프레스','숄더프레스','랫풀다운','스쿼트'])
assert.equal(B.stations.length,5)
for(let i=0;i<B.parts.length;i++){
let {h}=fresh();let a=atStation(s,i);tick({...a,...action('e')});assert.equal(h.ex,i)
for(let j=0;j<10;j++){
 rep();assert.equal(h.rep[i],j+1)
}
assert.ok(h.tempo<.85);assert.equal(h.hp,h.max);assert.equal(h.max,600);assert.equal(B.lv(h.rep[i]),1);tick(action('e'));assert.equal(h.ex,-1)
}
console.log('All five exercises, Space press and release, growth and cancellation passed')
// One continuous 4/4 track per player. Both start together and grade on 1 and 3.
{
 const {h,m}=fresh()
 h.ex=0;m.latched=true
 for(let i=1;i<=45;i++){
  const press=i===15,release=i===45
  tick(press?action('space'):release?action('upspace'):idle,press||release?action('space'):idle)
  if(press||release){
   almost(h.beats,press?0:2);almost(m.beats,h.beats)
   almost(B.liftPose(h).u,press?0:1);almost(m.blood,press?5:10)
  }
 }
 assert.equal(h.perfect,1);assert.ok(h.tempo<1);assert.equal(m.tempo,1)
 const rate=h.tempo,last=h.beats
 tick(action('e'));tick(aimInput(atStation(s,2),'e'))
 assert.equal(h.ex,2);almost(h.tempo,rate);almost(h.beats,last+4*B.dt*rate)
 const prev=m.beats
 for(let i=0;i<20;i++)tick()
 almost(m.beats,prev+40*B.dt);almost(h.tempo,rate)
 assert.equal(h.combo,1);assert.equal(s.events.filter(e=>e.type==='miss').length,0)
 tick(action('e'))
 for(let i=0;i<70;i++)tick()
 almost(h.tempo,1);assert.ok(m.tempo<1);assert.ok(m.beats<h.beats)
 const slow=m.tempo
 for(let i=0;i<90;i++)rhythm()
 assert.ok(m.tempo>slow);almost(h.tempo,1)
 tick(idle,action('left'))
 for(let i=0;i<360;i++)tick()
 almost(m.tempo,1)
}
// No missed inputs or tempo resets during the collapse sequence.
{
 const {h,m}=fresh()
 h.ex=2;tick(action('space'));assert.ok(h.tempo<1)
 h.ex=-1;s.collapse=s.t
 const before=[h.beats,m.beats,h.tempo,m.tempo]
 for(let i=0;i<72;i++)tick()
 assert.deepEqual([h.beats,m.beats,h.tempo,m.tempo],before)
 while(B.cinematic(s))tick()
 almost(m.beats-before[1],B.dt/.344);almost(h.beats-before[0],B.dt/.344*before[2])
 assert.ok(B.beatRate(s,m)>B.beatRate(s,h))
}
console.log('Shared downbeats, independent fatigue, equipment changes, rest and score transition passed')
fresh();Object.assign(s.m,{z:5,y:1.4});tick(aimInput(aimAt(s,'h',s.m),'left'));assert.equal(s.win,'h');tick();assert.equal(s.m.hp,0)
fresh();s.h.hp=s.h.max=1000;s.m.latched=true;for(let j=0;j<1080;j++)rhythm()
almost(s.m.max,192);almost(s.m.hp,192);almost(s.m.blood,180);assert.equal(s.kids.length,0)
fresh();Object.assign(s.m,{blood:120,max:60,hp:60,latched:true});s.h.loss[1]=36
tick(idle,action('e'));for(let i=0;i<62;i++)tick();assert.equal(s.kids.length,1)
let kid=s.kids[0];tick(idle,{...idle,cmd:{ids:[kid.id],mode:'post',x:5,z:3}});assert.equal(kid.mode,'post')
s.h.rep[1]=20;const beforeShake=s.m.hp;tick(action('shift'));assert.ok(!s.m.latched&&!s.h.casts.shake);almost(s.m.hp,beforeShake);almost(s.m.stun,.5);assert.equal(kid.stun,0)
console.log('Clap, unlimited HP, spawning, orders and selective resistance passed')
fresh();assert.equal(s.h.hp,500);assert.equal(s.h.max,500);assert.equal(s.r,54)
for(const t of [180,720,840,3600,86400]){
 s.t=t
 for(let i=0;i<35;i++)tick()
 assert.equal(s.r,54);assert.equal(s.win,'');assert.equal(s.h.hp,500);assert.equal(s.m.hp,12)
}
fresh();s.h.hp=s.m.hp=0;tick();assert.equal(s.win,'draw')
for(let [reps,range,damage] of [[0,1.4,0],[2,1.4,0],[10,8,10],[20,10,12],[30,12,14]]){
fresh();s.h.rep[0]=reps;Object.assign(s.m,{y:1.36,z:2,hp:60,max:60})
assert.equal(B.clapRange(s.h),range)
for(let i=0;i<45;i++)tick({a:['right'],k:{right:true}})
assert.equal(s.m.hp,60);assert.equal(s.shots.length,0);assert.deepEqual(s.h.cd,{})
tick(action('left'));if(reps>=10)assert.equal(s.m.hp,60);assert.equal(waitCast('h','clap'),[0,4,8,12][B.lv(reps)]);assert.equal(s.m.hp,60-damage);assert.equal(s.shots.length,0);assert.equal(s.h.cd.clap,.8)
assert.equal(s.events.filter(e=>e.type==='clap').length,1)
assert.equal(s.m.stun,0)
const xWave=s.m.x
tick(action('left'),{k:{d:true},a:[],yaw:0});assert.equal(s.m.hp,60-damage)
almost(s.m.x-xWave,8/30)
}
fresh();s.h.rep[0]=10;Object.assign(s.m,{z:5,y:1.36,hp:60,max:60});tick(action('left'));waitCast('h','clap');assert.equal(s.m.hp,40)
for(let pos of [{z:9},{z:-2.2},{z:2,x:4},{z:2,y:4}]){
fresh();s.h.rep[0]=10;Object.assign(s.m,{y:1.36,...pos});tick(action('left'));waitCast('h','clap');assert.equal(s.m.hp,12)
}
fresh();s.h.rep[0]=10;Object.assign(s.m,{z:2,y:1.36});s.kids=[{...s.m,id:1,x:.45,hp:6,mode:'idle'},{...s.m,id:2,x:5,hp:6,mode:'idle'}]
tick(action('left'));waitCast('h','clap');assert.equal(s.m.hp,2);assert.equal(s.kids.length,1);assert.equal(s.kids[0].id,2);assert.equal(s.shots.length,0)
assert.equal(s.drops.length,1);assert.equal(s.drops[0].kind,'soul');assert.equal(s.drops[0].source,1)
for(let n=0;n<35;n++)tick()
assert.equal(s.m.souls,1);assert.equal(s.m.hp,2)
for(let i=0;i<5;i++){
fresh();s.t=265;let a=atStation(s,i);tick({...a,...action('e')});assert.equal(s.h.ex,i)
assert.ok(B.timing(s.h).down<B.timing(s.h).up);assert.ok(Object.values(B.point(s.h,i)).every(Number.isFinite))
tick(idle,{...idle,part:i});assert.equal(s.m.part,1);tick(idle,{...idle,part:5});assert.equal(s.m.part,1)
}
fresh();s.h.rep[2]=30;tick(action('fly'));assert.equal(s.h.air,0)
s.h.rep[3]=20;tick(action('f'));assert.equal(s.h.air,0);tick(action('fly'));assert.equal(s.h.air,3)
fresh();s.h.rep.fill(30);s.h.loss.fill(40);tick({a:[],k:{w:true}});assert.ok(Math.abs(s.h.z-(6-6.5*.7/30))<.0001)
s.shots.push({x:s.h.x,y:1.2,z:s.h.z,dx:0,dy:0,dz:-46,life:1,n:B.guns[1].damage,kind:'bullet',r:.034});tick();assert.equal(s.h.hp,497)
console.log('Clap upgrade, single hit, range, cone, cooldown, five unique stations in all zones and part effects passed')
fresh();for(let i=0;i<8000&&!s.win;i++)B.tick(s,idle,null);assert.equal(s.win,'m')
console.log('Fixed map, no time limit, draw, attacking AI passed')
// Aim from camera center, then independently verify muzzle alignment and the swept hit.
function almost(a,b,eps=.00001){assert.ok(Math.abs(a-b)<eps, a+' vs '+b)}
function aimInput(q,...a){return {...q,k:{},a}}
fresh();s.train=true;s.h.rep[0]=30
Object.assign(s.h,{x:0,z:4,y:0,held:0});s.objects[0].used=1
Object.assign(s.m,{x:1.8,y:3.55,z:-1,hp:60,max:60})
let viewAngles=aimAt(s,'h',s.m),v=B.sight(s,'h',viewAngles.yaw,viewAngles.pitch)
assert.equal(v.hit.type,'bug')
tick(aimInput(viewAngles,'left'));waitCast('h','throw',aimInput(viewAngles));let shot=s.shots[0];assert.ok(shot)
for(let k of ['x','y','z'])almost(shot['d'+k]/19,v.forward[k])
for(let j=0;j<13;j++)tick(aimInput(viewAngles))
assert.equal(s.m.hp,50)
function equip(id=1){
 const m=s.m
 if(!m.guns.includes(id))m.guns.push(id)
 m.slot=m.guns.indexOf(id);m.ammo[id]=B.guns[id].capacity
}
function fireAt(q){
 s.m.aim=true
 const a=aimAt(s,'m',q)
 tick(idle,{...a,k:{right:true},a:['left']})
}
fresh();equip();Object.assign(s.m,{x:0,z:0,y:3.8})
const target={x:s.h.x,y:1.36,z:s.h.z}
const axis=B.unit(B.sub(target,s.m))
fireAt(target);shot=s.shots[0];assert.ok(shot)
for(let k of ['x','y','z'])almost(shot['d'+k]/B.guns[1].speed,axis[k])
for(let j=0;j<14;j++)tick()
assert.equal(s.h.hp,497)
fresh();equip();Object.assign(s.m,{x:0,z:0,y:3.8})
tick(idle,{k:{right:true},a:['left'],yaw:Math.PI,pitch:.2});assert.ok(s.shots[0].dy>0)
for(let j=0;j<25;j++)tick()
assert.equal(s.h.hp,500)
fresh();s.h.rep[0]=30;Object.assign(s.m,{x:0,y:1.36,z:4.9})
tick(aimInput({yaw:0,pitch:1.04},'left'));waitCast('h','clap',aimInput({yaw:0,pitch:1.04}))
assert.equal(s.m.hp,12)
fresh();Object.assign(s.m,{x:0,y:1.36,z:4.15})
tick(idle,aimInput({yaw:0,pitch:0},'left'));assert.equal(s.m.dive,0)
viewAngles=aimAt(s,'m',{x:0,y:1.36,z:6})
tick(idle,aimInput(viewAngles,'left'));for(let i=0;i<7;i++)tick()
assert.ok(s.m.latched)
fresh();Object.assign(s.h,{x:-1.6,z:5.55});let obj=s.objects[0]
tick(aimInput({yaw:Math.PI,pitch:0},'q'));assert.equal(s.h.held,-1)
viewAngles=aimAt(s,'h',{x:obj.x,z:obj.z,y:.24})
tick(aimInput(viewAngles,'q'));assert.equal(s.h.held,0)
fresh();s.h.rep[0]=20;Object.assign(s.m,{x:0,y:1.4,z:1})
Object.assign(s.objects[1],{x:0,z:3,k:3})
equip();s.m.aim=true;tick({...action('left'),...aimOpponent()},{a:['left'],k:{right:true},...aimOpponent('m')})
for(let i=0;i<14;i++)tick()
assert.equal(s.m.hp,12);assert.equal(s.h.hp,500)
fresh();s.h.rep[3]=20;tick(action('f'));assert.equal(s.h.air,0);tick(action('fly'));for(let i=0;i<12;i++)tick()
assert.equal(B.flight(s.h).open,1)
for(let i=0;i<100;i++)tick()
assert.equal(B.flight(s.h).open,0)
console.log('Manual pitch, camera convergence, throw, gunfire, clap, bite, pickup, cover and flight passed')
for(const role of ['h','m']){
 fresh();s.train=true;if(role==='m'){equip();s.m.aim=true}
 s.h.rep[0]=30;s.h.held=0;s.objects[0].used=1;s.h.z=4;s.m.z=-2;s.m.y=3
 let aim=aimAt(s,role,role==='h'?s.m:B.muzzle(s.h,true)),v=B.sight(s,role,aim.yaw,aim.pitch)
 let input={k:{d:true,right:role==='m'},a:['left'],yaw:aim.yaw+.5,pitch:aim.pitch+.1,press:{...aim,ray:v.ray,start:v.start}}
 tick(...(role==='h'?[input,idle]:[idle,input]))
 if(role==='h')waitCast(role,'throw',aimInput(aim))
 const b=s.shots[0],goal=role==='h'?B.sight(s,role,aim.yaw,aim.pitch).forward:B.unit(B.sub(v.point,s.m))
 for(const k of ['x','y','z'])almost(b['d'+k]/(role==='h'?19:B.guns[1].speed),goal[k])
}
console.log('Moving casts follow the reticle at release')
fresh();s.h.ex=2;tick(action('left','right'));assert.equal(s.h.rep[2],0);rep();assert.equal(s.h.rep[2],1)
fresh();s.h.ex=4;s.h.beats=1.1;tick();tick(action('upspace'));assert.equal(s.h.rep[4],0)
fresh();s.h.rep[4]=30;tick({k:{w:true},a:[]});almost(s.h.z,6-6.5/30);s.h.jump=1;tick(action('upspace'));assert.equal(s.h.leap,13)
fresh();s.h.rep.fill(30);s.h.held=0;s.objects[0].used=1;s.h.z=4;Object.assign(s.m,{z:-.8,y:2.25,hp:60,max:60})
tick(action('q'));assert.ok(!s.h.casts.throw&&s.h.held===0)
tick({...action('fly','left'),...aimOpponent(),k:{d:true}})
assert.ok(s.h.air>0&&s.h.x>0&&!s.h.casts.clap&&s.h.casts.throw)
assert.equal(s.m.hp,60);assert.equal(s.shots.length,0)
tick({k:{space:true,w:true},a:[],...aimOpponent()});assert.ok(s.h.y>.6&&s.h.z<4&&s.h.casts.throw)
waitCast('h','throw',{...idle,...aimOpponent()});assert.equal(s.shots[0].kind,'throw0')
assert.equal(s.h.cd.clap,undefined)
fresh();equip();let startAltitude=s.m.y,startStreet=s.m.z;assert.ok(!B.insideGym(s.m));s.h.rep.fill(30);s.m.hp=40;s.m.max=40
tick(idle,{k:{space:true,w:true},a:['left','e'],yaw:Math.PI})
assert.ok(s.m.spawn&&s.m.cd.gun&&s.m.y>startAltitude&&s.m.z>startStreet)
assert.equal(s.m.ammo[1],29);assert.equal(s.m.hp,32)
console.log('New shoulder timing, squat, leg speed, jump, concurrent attacks, flight and movement passed')
fresh();s.h.ex=1;tick(action('w'));assert.ok(!s.h.hold)
tick(action('space'));assert.ok(s.h.attempt);assert.equal(s.h.rep[1],0)
while(s.h.attempt)tick();const speed=s.h.tempo
rep(1,2);assert.ok(s.h.attempt);while(s.h.attempt)tick()
assert.ok(s.h.tempo<speed);tick(action('e'));for(let j=0;j<300;j++)tick();almost(s.h.fatigue,0)
fresh();s.train=true;s.h.z=2;s.m.z=1;s.m.y=1.35;s.m.hp=s.m.max=60
tick({a:['left'],k:{w:true,left:true},...aimOpponent()});assert.ok(s.h.z<2&&s.m.hp===45&&s.h.motions.clap>0)
for(let i=0;i<28;i++)tick({k:{d:true,left:true},a:[]})
assert.equal(s.events.filter(e=>e.type==='clap').length,2);assert.ok(s.h.x>3)
function throwTest(kind,offset=0,block=false){
 fresh();s.t=500;s.h.x=9;s.h.z=-12
 Object.assign(s.m,{hp:60,max:60,x:9+offset,y:1.36,z:-17})
 if(block)Object.assign(s.objects[11],{x:9,z:-14.5,k:1})
 let obj=s.objects.find(o=>o.k===kind);obj.used=1;s.h.held=obj.id
 let aim=aimAt(s,'h',{x:9,y:1.36,z:-17})
 tick(aimInput(aim,'left'));assert.equal(waitCast('h','throw',aimInput(aim)),[3,6,10,14][B.loot[kind].tier])
 for(let i=0;i<30;i++)tick()
 return [s.m.hp,-s.m.z-17]
}
let previousPush=0
for(let k=0;k<4;k++){
 let [hp,travel]=throwTest(k)
 assert.equal(hp,60-[10,20,35,50][k]);assert.ok(travel>previousPush)
 previousPush=travel;console.log('Object',k,'HP left',hp,'push',travel.toFixed(2))
}
assert.equal(throwTest(2,.72)[0],25);assert.equal(throwTest(2,1.2)[0],60);assert.equal(throwTest(2,0,true)[0],60)
fresh();s.t=510;s.h.x=9;s.h.z=-12;Object.assign(s.m,{hp:60,max:60,x:9.77,y:1.36,z:-14})
s.shots.push({kind:'throw2',n:35,x:9,y:1.36,z:-13.05,dx:0,dy:0,dz:-19,life:1,r:.52})
tick(idle,{k:{a:true},a:[],yaw:0});assert.equal(s.m.hp,25)
console.log('Exercise timing and fatigue, running clap, car sides, moving contact, cover and knockback passed')
for(let d of [6,10,14,17,19]){
 fresh();s.people=[];s.objects=s.objects.filter(o=>o.k<11);s.t=495;s.h.x=12;s.h.z=0;s.h.rep[0]=30;s.h.held=7;s.objects[7].used=1
 Object.assign(s.m,{x:12,y:.28,z:-d})
 let lock=aimAt(s,'h',s.m);tick(aimInput(lock,'left'));waitCast('h','throw',aimInput(lock));for(let j=0;j<31&&!s.win;j++)tick()
 assert.equal(s.win,'h');assert.ok(s.m.z<-d)
 let atImpact=s.m.z;assert.ok(B.finishMotion(s,.35).m.z<atImpact);assert.equal(s.m.z,atImpact)
}
console.log('Floor-skimming car shots and finishing knockback passed')
fresh();s.h.rep[3]=30;tick(action('fly'));for(let i=0;i<7;i++)tick({k:{space:true},a:[]})
let height=s.h.y;tick({...action('fly'),k:{space:true}});assert.equal(s.h.air,0);assert.ok(s.h.y<height&&!s.h.cd.fly&&s.h.energy>0&&s.h.energy<5)
for(let i=0;i<40;i++)tick();assert.equal(s.h.y,0);tick(action('fly'));assert.ok(s.h.air>0)
for(let key of ['w','a','s','d']){
 fresh();s.train=true;Object.assign(s.m,{z:5.1,y:1.36,hp:60,max:60})
 tick({a:['left'],k:{[key]:true},...aimOpponent()});assert.equal(s.m.hp,45);assert.ok(s.h.pace>0&&s.h.stride>0)
}
fresh();s.h.rep[0]=30;Object.assign(s.m,{z:2,y:1.36,hp:60,max:60});tick({...action('left'),...aimOpponent()})
waitCast('h','clap',{...idle,yaw:Math.PI,pitch:0});assert.equal(s.m.hp,60)
console.log('Flight cancel, WASD with attack and release-time aim passed')
for(let i=0;i<5;i++){
 fresh();s.h.ex=i
 let base=B.stations[i]
 for(let lvl of [0,1,3,6,10,11,25,100]){
  s.h.rep.fill(lvl)
  let origin
  for(let j=0;j<90;j++){
   s.h.cycle=j/60
   let p=B.liftPose(s.h)
   if(!origin)origin=p
   for(let a of p.arms){
    for(let [u,v,len] of [[a.shoulder,a.elbow,.357],[a.elbow,a.hand,.328],[a.hip,a.knee,.387],[a.knee,a.foot,.366]]){
     assert.ok(Math.abs(B.dist(u,v)-len)<.0001,B.gym[i]+' limb length')
    }
    assert.ok(B.dist(a.foot,origin.arms[a.n===1?1:0].foot)<1e-6)
    if(i!==0){assert.equal(a.hand.y,p.weight.y);assert.equal(a.hand.z,p.weight.z)}
   }
   let o={x:base.x,y:p.chest.y,z:base.z+2}
   assert.equal(B.trace(s,o,{x:0,y:0,z:-1},4,'m').type,'human')
   assert.deepEqual(B.lockPoint(s,'m'),p.chest)
   for(let k=0;k<5;k++)assert.deepEqual(B.point(s.h,k),p.anchors[k])
  }
 }
}
console.log('All exercise joints, planted feet, grips, tracking and target surfaces passed')
for(let [rank,reps] of [0,10,20,30].entries()){
 fresh();s.h.rep[0]=reps
 Object.assign(s.m,{x:0,y:1.36,z:5,hp:60,max:60})
 let input={...idle,...aimOpponent()}
 tick({...input,a:['left']})
 for(let i=0;i<rank*4;i++){
  assert.equal(s.m.hp,60);assert.equal(s.h.casts.clap.left,rank*4-i)
  tick(input)
 }
 assert.equal(s.m.hp,45-5*rank)
}
console.log('Clap release and damage validated at 0, 4, 8 and 12 ticks')
for(let part=0;part<5;part++){
 fresh()
 Object.assign(s.m,{part,latched:true})
 for(let j=0;j<20;j++)rhythm()
 almost(s.h.welts[part],.075+5/42);assert.equal(s.h.welts.filter(n=>n>0).length,1)
 tick(idle,action('left'))
 for(let j=0;j<400;j++)tick()
 almost(s.h.welts[part],.075+5/42);almost(B.power(s.h,part),1-5/120)
}
function makeKid(x,z){
 let p={...s.m,id:1,x,y:1.7,z,mode:'idle',part:1,hp:6,latched:false,cd:{},motions:{},casts:{}}
 s.kids.push(p);return p
}
function order(mode,x=0,z=0){tick(idle,{...idle,cmd:{mode,x,z,ids:[1]}})}
fresh()
let feeder=makeKid(0,5.74)
order('bite')
assert.ok(feeder.latched&&feeder.sipping&&s.m.blood===0&&s.childBlood>0&&s.h.welts[1]>0)
order('follow')
assert.ok(!feeder.latched&&!feeder.sipping)
for(let j=0;j<60;j++)tick()
assert.ok(!s.h.slow);almost(s.h.hp,500-B.childDrain*B.dt)
fresh()
let shooter=makeKid(0,-3)
equip();s.m.mods.frost=1;tick(idle,action('give1:1'));order('post',0,1)
assert.ok(Math.abs(B.dist(shooter,{x:0,y:1.7,z:-3})-4.2/30)<.0001)
assert.equal(shooter.mode,'post')
while(shooter.mode==='post'&&s.t<5){assert.equal(s.shots.length,0);tick()}
assert.equal(shooter.mode,'guard');tick()
assert.equal(s.shots[0]?.source,1)
for(let j=0;j<30&&!s.h.slow;j++)tick()
assert.equal(s.h.hp,497);assert.equal(s.h.slow,2)
order('follow')
let sx=s.h.x;tick({k:{d:true},a:[]});assert.ok(Math.abs(s.h.x-sx-5*.45/30)<1e-6)
for(let j=0;j<58;j++)tick()
assert.equal(s.h.slow,0);sx=s.h.x;tick({k:{d:true},a:[]});assert.ok(Math.abs(s.h.x-sx-5/30)<1e-6)
fresh();equip();s.m.mods.frost=1;s.m.z=1;s.m.y=1.36;fireAt(B.lockPoint(s,'m'))
for(let i=0;i<20&&!s.h.slow;i++)tick()
assert.equal(s.h.slow,2);assert.equal(s.h.hp,497)
s.h.rep[3]=20;s.h.air=3;s.h.y=1
let zSlow=s.h.z;tick({a:[],k:{w:true}});assert.ok(Math.abs(s.h.z-zSlow+5*.45/30)<1e-6)
console.log('All five bite sites, swelling, blood transfer, child orders and frost slows on land and in flight passed')
for(let [rep,y,z,damage] of [[0,2.14,5.1,15],[0,.62,5.03,15],[30,4.2,1,14],[30,.43,1,14]]){
 fresh();s.train=true
 s.h.rep[0]=rep;Object.assign(s.m,{x:.3,y,z,hp:60,max:60})
 let pose=aimAt(s,'h',s.m),view=B.sight(s,'h',pose.yaw,pose.pitch)
 assert.equal(view.hit.type,'bug')
 tick(aimInput(pose,'left'));waitCast('h','clap',aimInput(pose))
 assert.equal(s.m.hp,60-damage)
 let dir=B.vector(s.h.strikeYaw,s.h.strikePitch),expected=B.unit(B.sub(view.point,view.eye))
 for(let axis of ['x','y','z'])almost(dir[axis],expected[axis])
}
for(let rank of [0,10]){
 for(let pitch of [-1.14,1.08]){
  fresh();s.train=true;s.h.rep[0]=rank;Object.assign(s.m,{x:0,y:1.36,z:rank?1:5,hp:60,max:60})
  let look={yaw:0,pitch}
  tick(aimInput(look,'left'));waitCast('h','clap',aimInput(look))
  assert.equal(s.m.hp,60)
  let path=B.sight(s,'h',0,pitch),focus=B.clapAim(s.h,path).focus
  let dir=B.unit(B.sub(focus,path.camera))
  for(let axis of ['x','y','z'])almost(dir[axis],path.ray[axis])
 }
}
fresh();Object.assign(s.m,{z:5,y:1.4});tick(action('left'));assert.equal(s.m.hp,12)
console.log('Clap and wave follow the center ray up and down. Targets outside the strike direction are spared.')
function catchSetup(reps,count){
 fresh();s.h.hp=s.h.max=280;s.h.rep[1]=reps
 s.m.hp=s.m.max=60;s.m.blood=120
 for(let id=1;id<=count;id++){
  let part=id%5
  s.kids.push({...s.m,...B.point(s.h,part),id,part,hp:6,max:6,latched:true,feed:count-id+1,mode:'bite',cd:{},motions:{},casts:{}})
 }
 s.kids.reverse()
}
for(const [rep,delay,stun,cd] of [[0,90,0,6],[9,90,0,6],[10,0,0,6],[19,0,0,6],[20,0,.5,5],[29,0,.5,5],[30,0,1,4],[50,0,1,4]]){
 catchSetup(rep,16)
 s.m.latched=true;s.h.dmg=0
 const start={...s.h},stats=B.catchStats(s.h)
 assert.equal(stats.ticks,delay);assert.equal(stats.stun,stun);assert.equal(stats.cooldown,cd)
 tick(action('shift'))
 if(delay){
  assert.equal(s.h.casts.shake.left,90)
  for(let i=1;i<90;i++)tick({a:['left','space','e','shift'],k:{w:true,d:true,space:true,left:true}})
  assert.equal(s.h.casts.shake.left,1)
  assert.ok(s.kids.every(p=>p.latched)&&s.m.latched&&!s.h.cd.clap)
  assert.equal(B.dist(start,s.h),0)
  tick()
 }
 assert.ok(!s.h.casts.shake);assert.equal(s.h.cd.shake,cd)
 assert.equal(s.h.dmg,0);almost(s.m.hp,60+s.m.blood-120);assert.equal(s.kids.length,16)
 assert.equal(s.events.filter(e=>e.type==='shake').at(-1).shaken,17)
 for(const b of [s.m,...s.kids]){
  assert.ok(!b.latched&&!b.sipping&&!b.drinking&&b.cool>0)
  almost(b.hp,b===s.m?60+s.m.blood-120:6);almost(b.stun,stun)
 }
 tick(action('shift'));assert.ok(!s.h.casts.shake)
}
fresh();tick(action('shift'));assert.ok(!s.h.casts.shake&&!s.h.cd.shake)
fresh();s.m.latched=true;tick(action('shift'));for(let i=0;i<89;i++)tick()
tick(idle,action('left'));assert.ok(!s.h.casts.shake&&!s.h.cd.shake&&!s.win);almost(s.m.hp,12)
catchSetup(0,2);tick(action('shift'))
tick(idle,{...idle,cmd:{mode:'post',ids:[1],x:2,z:0}})
s.m.latched=true
for(let i=0;i<89;i++)tick()
assert.equal(s.events.filter(e=>e.type==='shake').at(-1).shaken,2)
assert.ok(!s.m.latched&&!s.kids.some(p=>p.latched))
assert.ok(!s.kids.find(p=>p.id===1).impulse)
catchSetup(30,1);s.h.ex=1;s.h.rep[3]=20;s.h.air=2;s.h.y=1;s.h.rep[0]=30
tick({a:['shift','left'],k:{d:true}})
assert.equal(s.h.ex,-1);assert.ok(!s.h.casts.shake&&s.h.casts.clap&&s.h.motions.shake)
assert.ok(s.h.x>0&&s.h.air>0);assert.equal(s.kids.length,1)
{
 fresh();s.h.rep[1]=10;Object.assign(s.h,{x:0,z:-15,a:0})
 Object.assign(s.m,B.point(s.h,1),{latched:true,hp:1})
 const before={...s.m}
 tick(action('shift'));assert.equal(s.m.hp,1);assert.ok(!s.m.latched&&!s.win)
 for(let i=0;i<32;i++)tick()
 assert.ok(B.dist(s.m,before)>15.5);assert.equal(s.m.hp,1)
 fresh();s.h.rep[1]=30;s.m.latched=true;tick(action('shift'))
 for(let i=0;i<36;i++)tick()
 assert.ok(B.dist(s.h,s.m)>7);assert.equal(s.m.hp,12);assert.ok(!s.win)
}
console.log('Nonlethal shake: stationary wind-up, instant ranks, escapes, impulse, all 17 riders, cooldown and stun passed')
for(let index=0;index<5;index++){
 for(let [down,up,gain] of [[.8,2.8,4],[1,3,10],[1,3.2,7],[1.2,3,7]]){
  let {h}=fresh();Object.assign(h,{hp:155,ex:index})
  rep(down,up);assert.equal(h.hp,155+gain);assert.equal(h.max,500+gain);assert.equal(h.max-h.hp,345);assert.equal(h.perfect,+(gain===10))
  assert.ok(s.events.at(-1).txt.includes('+'+gain))
 }
}
fresh();Object.assign(s.h,{hp:275,max:277,ex:2});rep()
assert.equal(s.h.hp,285);assert.equal(s.h.max,287)
for(let child of [true,false]){
 fresh();let h=s.h;h.ex=2
 if(child)s.kids.push({...s.m,id:1,mode:'bite',latched:true})
 else s.m.latched=true
 tick();assert.equal(B.timing(h).pressure,.2)
 rep();assert.equal(h.perfect,1);assert.equal(h.max,510)
 for(let j=0;j<75;j++){rhythm();assert.equal(B.timing(h).down,1);assert.equal(B.timing(h).up,3)}
 assert.ok(h.welts[1]>0)
 if(child)s.kids=[];else tick(idle,action('left'))
 for(let j=0;j<12;j++)tick()
 assert.equal(B.timing(h).pressure,0)
}
for(let level=0;level<3;level++){
 fresh();s.bot.level=level;s.m.latched=true;s.t=7
 tick(action('shift'),null);assert.ok(s.h.casts.shake&&s.m.latched)
 for(let j=0;j<32;j++)tick(idle,null)
 assert.ok(!s.m.latched&&!s.h.casts.shake&&!s.h.cd.shake&&s.m.max>=12&&s.m.hp+s.m.spent===s.m.max)
 assert.ok(B.dist(s.h,s.m)>2)
}
fresh();s.bot.level=1;s.h.rep[1]=30;s.m.latched=true;tick(action('shift'),null)
for(let j=0;j<12;j++)tick(idle,null)
assert.ok(!s.win&&!s.m.latched&&s.m.hp===12&&s.m.stun>0)
console.log('Moving zones, parent/child bites, gradual welts, all PERFECT bonuses, cap, bot escape and fast catches passed')
function launchTest(reps,frames,j=0){
 fresh();s.people=[];s.train=true;s.h.x=12;s.h.z=-6;s.h.rep[0]=reps
 let obj=s.objects.find(o=>o.k===j);s.h.held=obj.id;obj.used=1
 for(let n=0;n<frames;n++)tick({a:n?[]:['left'],k:{left:true},yaw:.3,pitch:.03})
 assert.equal(s.shots.length,0)
 assert.ok(s.h.held>=0&&s.h.casts.throw)
 let view=B.sight(s,'h',0,0),p=B.throwMotion(s.h,view,j,B.charge(s.h,'throw'))
 tick({a:['upleft'],k:{},yaw:0,pitch:0})
 waitCast('h','throw')
 assert.equal(s.h.held,-1);assert.equal(s.shots.length,1)
 let b=s.shots[0];almost(b.dx,p.dx);almost(b.dz,p.dz)
 almost(b.y,p.y+p.dy*B.dt-.5*p.gravity*B.dt**2)
 let y=b.y;tick();let y2=b.y;tick()
 almost((b.y-2*y2+y)/B.dt**2,-p.gravity)
 return p
}
for(let k=0;k<4;k++){
 let weak=launchTest(0,2,k),strong=launchTest(0,90,k)
 assert.ok(Math.abs(strong.dz)>Math.abs(weak.dz)&&strong.force===1)
 assert.equal(s.shots[0].n,Math.round([10,20,35,50][k]*1.5))
}
let levels=[0,10,20,30].map(n=>launchTest(n,36).gravity)
assert.deepEqual(levels,[29,16,6,0])
fresh();s.h.held=0;s.objects[0].used=1
tick({k:{left:true},a:['left']});tick(action('cancelThrow'));assert.equal(s.h.held,0);assert.ok(!s.h.casts.throw)
for(let reps of [0,10,20,30]){
 fresh();s.train=true;Object.assign(s.h,{held:0,z:4});s.objects[0].used=1;s.h.rep[0]=reps
 Object.assign(s.m,{x:1.8,y:3.55,z:-1,hp:60,max:60})
 let aim=aimAt(s,'h',s.m);tick(aimInput(aim,'left'));waitCast('h','throw',aimInput(aim))
 for(let n=0;n<20;n++)tick()
 assert.equal(s.m.hp,50)
}
function jumpTest(angle,level,inside=false){
 fresh();s.train=!inside;if(!inside)s.h.x=12;s.h.rep[4]=level;s.h.jump=1
 let z=s.h.z,top=0
 tick({...action('upspace'),pitch:angle})
 while(s.h.y>0){top=Math.max(top,s.h.y);tick()}
 return [top,z-s.h.z]
}
let flat=jumpTest(0,30),high=jumpTest(1.4,30),low=jumpTest(1.4,0),gymJump=jumpTest(1.4,30,true)
assert.ok(high[0]>8&&high[0]>low[0]&&high[0]>flat[0]&&high[1]<flat[1]&&Math.abs(gymJump[0]-3.75)<1e-6)
for(let n=0;n<151;n++){
 assert.equal(B.lv(n),Math.min(3,Math.floor(n/10)))
 assert.equal(B.growth(n),B.stages[Math.min(7,Math.floor(n/20))])
}
console.log('Progressive growth, charged left click, swept arcs, gravity by arm rank, released aim, overhead jump passed', {flat,high,low,gymJump})
fresh()
let transporter=makeKid(0,5.74)
Object.assign(transporter,{mode:'bite',latched:true})
s.m.hp=5
let sentAt=0,firstCredit=0,tracked=new Map(),arrivals=0
for(let i=1;i<=390;i++){
 let previous=s.m.blood
 if(i===121)order('post',0,4)
 else tick(idle,{a:[],k:{d:i<27,a:i>=27&&i<53},yaw:0})
 if(s.drops.length&&!sentAt)sentAt=i
 for(let d of s.drops){
  let old=tracked.get(d.id)
  if(old)assert.ok(B.dist(d,old)<=B.dropSpeed*B.dt+1e-6,'blood moved too fast')
  tracked.set(d.id,{...d})
 }
 if(s.m.blood&&!firstCredit)firstCredit=i
 const delta=s.m.blood-previous
 assert.ok(delta===0||delta===1)
 arrivals+=delta
 assert.equal(tracked.size-s.drops.length,arrivals)
 almost(s.m.hp,5+arrivals);almost(s.m.max,12+arrivals)
}
assert.equal(sentAt,40);assert.ok(firstCredit>110);assert.equal(tracked.size,3)
almost(s.m.blood,3);almost(s.m.hp,8);almost(s.h.hp,497);assert.equal(s.drops.length,0)
console.log('Blood packet timing, moving recipient, delivery rate and volume passed',sentAt,firstCredit)
{
 // Four equal donors fund three drops per second, even if all die mid-flight.
 const {m}=fresh()
 for(let id=1;id<=4;id++)Object.assign(makeKid(0,5.74),{id,mode:'bite',latched:true})
 for(let i=0;i<30;i++)tick()
 assert.deepEqual(s.drops.map(d=>d.kind),['blood','blood','blood'])
 assert.equal(new Set(s.drops.map(d=>d.source)).size,3)
 assert.equal(m.blood,0);almost(s.h.hp,497)
 for(const k of s.kids)k.hp=0
 tick()
 assert.equal(s.drops.filter(d=>d.kind==='soul').length,4)
 for(let i=0;i<280;i++)tick()
 assert.equal(m.hp,15);assert.equal(m.max,15);assert.equal(m.blood,3);assert.equal(m.souls,4)
 assert.equal(s.drops.length,0)
}
for(let axis of ['x','z'])for(let n of [-1,1]){
 let dir={x:0,y:0,z:0,[axis]:n},other=axis==='x'?'z':'x',o={x:0,z:0,y:1.5,[axis]:9.25*n}
 let yaw=B.angles(dir).yaw
 fresh()
 for(let radius of [.04,.52,.87])assert.equal(B.trace(s,o,dir,2.2,'',radius).type,'none')
 assert.equal(B.trace(s,{...o,[other]:4.4},dir,4,'').type,'wall')
 assert.equal(B.trace(s,{...o,y:4.9},dir,4,'').type,'wall')
 for(let role of ['h','m']){
  let p=s[role]
  Object.assign(p,{...o,y:role==='h'?0:1.5})
  function step(a){let v={k:{w:true},a:[],yaw:a};if(role==='h')tick(v);else tick(idle,v)}
  for(let j=0;j<24;j++)step(yaw)
  assert.ok(n*p[axis]>11.3&&!p.out&&s.r===54)
  for(let j=0;j<24;j++)step(yaw+Math.PI)
  almost(p[axis],n*9.25)
  Object.assign(p,{[other]:4.4})
  for(let j=0;j<26;j++)step(yaw)
  assert.ok(n*p[axis]<9.81)
 }
}
fresh()
let migrant=makeKid(5,6)
order('post',6,15)
for(let i=0;i<240;i++)tick()
assert.ok(B.dis(migrant,{x:6,z:15})<.14)
order('post',-3,4)
for(let i=0;i<240;i++)tick()
assert.ok(B.dis(migrant,{x:-3,z:4})<.14)
console.log('Both players, child routes and shot clearance through four always-open exits passed')
// All city items must be reachable by the same crosshair and Q as normal play.
function cityTest(){s=B.start(180,true);s.pre=0;return s.h}
cityTest()
const allObjects=s.objects
for(let o of allObjects){
 let [w,mid,l]=B.objectBounds[o.k]
 assert.equal(B.surface(o.x,o.z,o.y),o.y,'support '+o.id)
 for(let b of B.blocks)assert.ok(o.y>=b.top||Math.abs(b.x-o.x)>=w+b.w||Math.abs(b.z-o.z)>=b.l+l,'inside wall '+o.id)
 for(let t of allObjects)if(o.id>t.id&&o.y===t.y)assert.ok(Math.abs(t.x-o.x)>=w+B.objectBounds[t.k][0]||Math.abs(t.z-o.z)>=l+B.objectBounds[t.k][2],'overlapping '+o.id+' '+t.id)
 let h=cityTest();h.rep[2]=30;if(o.k>=11){s.ruined=true;s.collapse=-3;h.size=3.25}
 for(let [dx,dz] of [[0,1],[1,0],[0,-1],[-1,0]]){
  let d=Math.max(o.k>=11?4.15:1.68,B.loot[o.k].clearance+.14)
  Object.assign(h,{x:o.x+dx*d,y:o.y,z:o.z+dz*d,onRoof:o.y>0})
  if(B.surface(h.x,h.z,h.y)!==o.y)continue
  let aim=aimAt(s,'h',{x:o.x,y:o.y+mid,z:o.z})
  let v=B.sight(s,'h',aim.yaw,aim.pitch)
  if(B.item(s,v)?.id!==o.id)continue
  tick(aimInput(aim,'q'));if(h.held===o.id)break
 }
 assert.equal(h.held,o.id,'pickup '+o.id+' '+B.loot[o.k].name)
}
for(let k=4;k<B.loot.length;k++){
 let [hp,push]=throwTest(k)
 assert.equal(hp,60-B.loot[k].damage);assert.ok(push>0)
}
console.log('Crosshair pickups + placement',allObjects.length,'and all throw hits passed')
const advance33={yaw:0,pitch:0,k:{w:true},a:[]}
for(let b of B.blocks){
 let h=cityTest()
 Object.assign(h,{x:b.x,y:b.top+2,z:b.z})
 for(let j=0;j<30;j++)tick()
 assert.ok(h.onRoof&&h.y===b.top,'land '+b.id)
 tick(advance33);assert.ok(h.z<b.z&&h.y===b.top,'walk '+b.id)
 for(let j=0;j<55&&h.onRoof;j++)tick(advance33)
 assert.ok(!h.onRoof,'edge '+b.id)
 for(let j=0;j<55;j++)tick()
 assert.equal(h.y,0,'drop '+b.id)
 Object.assign(h,{x:b.x,y:0,z:b.z+b.l+1})
 for(let j=0;j<20;j++)tick(advance33)
 assert.ok(h.z>b.z+b.l&&h.y===0,'solid wall '+b.id)
}
{
 let h=cityTest()
 Object.assign(h,{x:-8,z:-21.5});h.rep[4]=10
 for(let j=0;j<31;j++)tick({yaw:0,pitch:1.3,k:{space:true},a:[]})
 tick({...advance33,pitch:1.3,a:['upspace']})
 for(let j=0;j<30&&h.z>-25;j++)tick(advance33)
 for(let j=0;j<50;j++)tick()
 assert.ok(h.onRoof&&h.y===3.6,'charged jump '+[h.x,h.y,h.z])
 tick(action('space','upspace'));assert.ok(h.y>3.6)
 h=cityTest();Object.assign(h,{x:-44,z:-34});h.rep[3]=30
 tick(action('fly'));for(let j=0;j<73;j++)tick({a:[],k:{space:true}})
 for(let j=0;j<25;j++)tick(advance33)
 tick(action('fly'));for(let j=0;j<45;j++)tick()
 assert.ok(h.onRoof&&h.y===11.5,'flight landing '+[h.x,h.y,h.z])
}
console.log('All',B.blocks.length,'rooftops, walls, charged jump and flight passed')
// Swelling and permanent debuffs follow actual blood loss.
for(let child of [false,true]){
 fresh()
 Object.assign(s.m,{hp:1,max:60,blood:120})
 let p=child?makeKid(0,5.7):s.m
 Object.assign(p,{mode:'bite',part:1,latched:true})
 for(let i=1;i<=240;i++){
  rhythm()
  almost(s.h.welts[1],s.h.loss[1]?Math.min(1,.075+s.h.loss[1]/42):0)
 }
 const mark=s.h.welts[1];assert.ok(child?mark<.25:mark===1)
 if(child)s.kids=[];else tick(idle,action('left'))
 for(let i=0;i<60;i++)tick()
 almost(s.h.welts[1],mark)
}
{
 fresh();let h=s.h
 h.ex=0;Object.assign(s.m,{hp:1,max:60,blood:120,latched:true})
 for(let i=0;i<2;i++)Object.assign(makeKid(0,6),{id:i+1,mode:'bite',latched:true})
 for(let i=0;i<270;i++){
  tick()
  const z=B.timing(h)
  assert.equal(z.center,1);assert.equal(h.sappers,3)
  almost(z.green,.4*(.5+.5*h.hp/h.max)*.6);almost(z.gold,z.green*.065/.20)
 }
 s.kids=[];tick(idle,action('left'));assert.equal(B.timing(h).pressure,0)
 for(let n=0;n<=17;n++){
  const z=B.timing({...h,hp:h.max,sappers:n})
  almost(z.center,1);almost(z.green,.4*(n?Math.max(.45,.9-n*.1):1))
  almost(z.gold,z.green*.065/.20)
 }
 console.log('Fixed workout center and proportional green/yellow windows, with recovery and cap, passed')
}
{
 fresh()
 Object.assign(s.m,{x:0,y:1.45,z:0,a:0})
 assert.equal(B.known(s),false)
 s.m.a=Math.PI;assert.ok(B.known(s))
 s.m.pitch=1.37;assert.equal(B.known(s),false)
 s.m.pitch=0
 Object.assign(s.h,{x:6,z:8});Object.assign(s.m,{x:6,z:12,a:0})
 assert.equal(B.known(s),false,'gym wall')
 s.h.x=s.m.x=0;assert.ok(B.known(s),'open exit')
 Object.assign(s.h,{x:-8,z:-22});Object.assign(s.m,{x:-8,z:-32,a:Math.PI})
 assert.equal(B.known(s),false,'shop wall')
 let p=makeKid(-8,-18);p.a=Math.PI
 assert.equal(B.known(s),false)
 order('bite');assert.equal(p.mode,'bite')
 assert.ok(p.lifterAim&&B.sees(s,p)&&B.known(s)&&!B.sees(s,s.m))
 order('look',Math.PI,0);assert.ok(B.known(s));assert.equal(p.watchYaw,undefined)
 order('auto');assert.ok(B.known(s))
 order('look',0,0);p.hp=0;assert.equal(B.known(s),false)
 p.hp=6;p.y=19;assert.equal(B.known(s),false,'vertical distance')
 p.y=1.7;p.z=-4;assert.equal(B.known(s),false,'outside range')
 p.z=-18;order('post',0,-18);assert.equal(p.mode,'post')
}
console.log('Permanent swelling, shared vision, blind zones and remote camera commands passed')
// Street feeding must not damage the athlete or count toward a grab, a
// workout interruption, or combat damage. Each civilian has a finite pool.
{
 let a=fresh();assert.equal(a.people.length,28)
 assert.equal(new Set(a.people.map(p=>p.id)).size,28)
 for(const p of a.people){assert.equal(p.name,undefined);assert.equal(B.introWalker(p,2).id,p.id)}
 assert.ok(a.people.every(p=>p.hp===20))
 assert.equal(B.insideGym(a.m),false);assert.equal(B.insideGym(a.h),true)
 let p=a.people[0],m=a.m
 function latchStreet(){
  Object.assign(m,{x:p.x,y:1.34,z:p.z-1.58,a:Math.PI})
  let look=aimAt(s,'m',{x:p.x,y:1.21,z:p.z})
  let v=B.sight(s,'m',look.yaw,look.pitch)
  assert.equal(B.streetTarget(s,v),p);assert.ok(B.canSip(s,v))
  tick(idle,{...aimInput(look,'left'),press:{...look,site:null}})
  for(let i=0;i<10&&!m.meal;i++)tick()
  assert.equal(m.meal,p.id);assert.ok(!m.latched)
 }
 let x=p.x;for(let i=0;i<24;i++)tick()
 assert.ok(p.x>x);assert.ok(!B.canSip(s,B.sight(s,'m')))
 m.hp=4;latchStreet()
 let startSip=p.u,other=a.people[1],startOther=other.u
 tick(action('shift'));assert.ok(!s.h.casts.shake)
 for(let i=0;i<30;i++){
  rhythm();almost(B.dis(m,p),.18)
 }
 almost(p.u-startSip,(other.u-startOther)/2)
 assert.ok(p.u>startSip)
 let hp=p.hp
 assert.ok(m.hp>4&&hp>0&&hp<20);almost(m.blood/B.walkerYield+hp,20)
 assert.equal(m.dmg,0);assert.equal(s.h.hp,500);assert.equal(s.h.sapped,0)
 tick(idle,action('left'));assert.ok(!m.meal);x=p.x
 for(let i=0;i<23;i++)tick()
 almost(p.x-x,23*1.19*B.dt);almost(p.hp,hp)
 latchStreet()
 for(let i=0;i<160;i++)rhythm()
 assert.equal(p.hp,0);assert.equal(m.meal,0);almost(m.blood,5);almost(m.hp,9);almost(m.max,17)
 let z=p.z;x=p.x;for(let i=0;i<45;i++)tick();assert.equal(x,p.x);assert.equal(z,p.z)
 let look=aimAt(s,'m',{x:p.x,y:1.26,z:p.z})
 assert.notEqual(B.streetTarget(s,B.sight(s,'m',look.yaw,look.pitch)),p)
 p=s.people[1];latchStreet()
 for(let i=0;i<50;i++)rhythm()
 assert.ok(m.blood>7&&m.blood<8);assert.equal(s.h.hp,500)
 console.log('Street walking, half-speed feeding, full-speed release, death and 25% recovery passed')
}
{
 for(let part=0;part<5;part++){
  fresh();s.t=4;Object.assign(s.h,{a:.75,facing:.75,ex:-1})
  Object.assign(s.m,{part,latched:true})
  for(let i=0;i<28;i++){tick(null,idle);almost(s.h.a,.75)}
 }
 let a=B.start();let t=a.pre;assert.equal(t,B.introLength())
 B.tick(a,action('space'),action('left'))
 assert.equal(a.t,0);assert.ok(a.pre<t);assert.ok(!a.m.dive&&!a.h.jump)
 assert.equal(B.start(180,true).pre,0)
 console.log('No AI spin while attached at any of five sites. Intro input gate passed')
}
{
 fresh()
 const child=makeKid(1,-1)
 child.watchYaw=.5;child.watchPitch=-.14
 const front={...idle,yaw:0,aspect:16/9},behind={...idle,yaw:Math.PI}
 function locked(target=B.lockPoint(s,'m')){
  assert.ok(child.lifterAim)
  const aim=B.angles(B.sub(target,child)),a=B.scoutAim(child)
  almost(a.yaw,aim.yaw);almost(a.pitch,aim.pitch)
 }
 tick(front);locked();assert.ok(B.sees(s,child))
 order('look',1,.6);locked()
 tick(behind);locked();assert.ok(B.sees(s,child)&&!B.lifterSees(s,child))
 Object.assign(child,{x:5,z:-12});tick(behind);assert.ok(!child.lifterAim&&!B.sees(s,child));almost(B.scoutAim(child).yaw,.5);almost(B.scoutAim(child).pitch,-.14)
 Object.assign(child,{x:1,z:-1})
 tick(front);locked()
 order('post',5,-1);locked()
 const x=child.x
 for(let i=0;i<12;i++){tick(front);locked()}
 assert.ok(child.x>x);assert.equal(child.mode,'post')
 Object.assign(child,{mode:'idle',x:0,z:-18});tick(front);locked();assert.ok(!B.sees(s,child))
 Object.assign(child,{x:5,z:-12});tick(front);assert.ok(!child.lifterAim)
 // The equipment covers the chest but leaves the head visible.
 const head={...s.h,y:s.h.y+1.78}
 Object.assign(child,{x:6,z:2});tick(front);locked(head)
 tick({...front,aspect:.5});locked(head);assert.ok(!B.lifterSees(s,child)&&B.sees(s,child))
 Object.assign(child,{x:0,y:8,z:5});assert.ok(!B.lifterSees(s,child))
 Object.assign(child,{x:1,y:1.7,z:-1});Object.assign(s.h,{cpu:true,a:0,pitch:0,aspect:16/9})
 assert.ok(B.lifterSees(s,child));s.h.a=Math.PI;assert.ok(!B.lifterSees(s,child))
 for(let i=0;i<5;i++){
  Object.assign(s.h,{ex:i,cycle:0,cpu:false})
  const camera=B.liftCamera(B.liftPose(s.h),16/9),dir=B.vector(Math.PI,camera.pitch)
  Object.assign(child,B.add(camera.eye,dir,.6));assert.ok(B.lifterSees(s,child))
  Object.assign(child,B.add(camera.eye,dir,-.6));assert.ok(!B.lifterSees(s,child))
 }
 console.log('Scout gaze passed: human and AI, CCTV, movement, doorway, wall, range, aspect ratio and five exercise cameras')
}
{
 const drum=(x,y,z,dx,dy,dz,extra={})=>s.shots.push({kind:'throw6',x,y,z,dx,dy,dz,n:99,life:1,r:B.loot[B.drumKind].r,...extra})
 function room(){
  fresh();s.objects=[];s.people=[]
  Object.assign(s.m,{x:1,y:1.1,z:-1})
 }
 function explosion(){
  assert.equal(s.events.filter(e=>e.type==='blast').length,1)
  assert.ok(!s.events.some(e=>e.type==='break'));assert.equal(s.shots.length,0)
 }
 room()
 let child=makeKid(-1,-1),far={...child,id:2,x:4}
 s.kids.push(far)
 drum(0,.55,-1,0,-10,0);tick();explosion()
 assert.ok(s.m.hp<12&&s.m.hp>=7&&s.m.x>1&&s.m.impulse)
 assert.ok(child.hp<6&&child.hp>0&&child.x< -1&&child.impulse)
 assert.equal(far.hp,6);assert.ok(!far.impulse)
 for(let i=0;i<25;i++)tick()
 assert.ok(s.m.x>1.8);explosion()
 room();drum(1,1.1,0,0,0,-33,{force:1});tick();explosion()
 assert.equal(s.m.hp,7);assert.ok(s.m.z< -1&&s.m.impulse)
 room();child=makeKid(-1,-1)
 drum(-1,1.7,0,0,0,-32);tick();explosion()
 assert.equal(child.hp,1);assert.ok(child.impulse)
 room();Object.assign(s.m,{x:3.4,z:-11});child=makeKid(4.5,-8.95)
 drum(3.5,1.4,-9,0,0,-32);tick();explosion()
 assert.equal(s.m.hp,12);assert.ok(!s.m.impulse);assert.ok(child.hp<6)
 room();drum(0,2,2,0,0,-2,{life:.01});tick();assert.ok(!s.events.some(e=>e.type==='blast'))
 function passer(distance,rank=0){
  fresh();s.objects=[];s.people.length=1
  const p=s.people[0];s.h.rep[0]=rank
  Object.assign(s.h,{x:p.x,z:p.z+distance})
  const a=aimAt(s,'h',{...p,y:1.13})
  assert.equal(B.sight(s,'h',a.yaw,a.pitch).hit.type,'walker')
  return [p,a]
 }
 let [p,a]=passer(1)
 tick(aimInput(a,'left'));assert.equal(p.hp,5);assert.ok(p.recoil);assert.equal(s.h.dmg,0)
 Object.assign(s.m,{meal:1,biteHeight:1.13,approach:0,x:p.x,z:p.z,y:1.13})
 s.shots.push({kind:'throw0',x:p.x,y:1.1,z:p.z+.85,dx:0,dy:0,dz:-25,n:10,r:.185,life:1})
 tick();assert.equal(p.hp,0);assert.ok(p.fell);assert.ok(!s.m.meal);assert.ok(s.m.blood<1)
 ;[p,a]=passer(5,10)
 tick(aimInput(a,'left'));waitCast('h','clap',aimInput(a))
 assert.equal(p.hp,10);assert.equal(s.h.dmg,0)
 ;[p,a]=passer(4)
 drum(p.x,1.1,p.z+1,0,0,-32);tick();explosion()
 assert.equal(p.hp,15);assert.ok(p.recoil)
 ;[p,a]=passer(4)
 drum(p.x+1,.5,p.z,0,-10,0);tick();explosion();assert.ok(p.hp>15&&p.hp<20)
 ;[p,a]=passer(4)
 s.shots.push({kind:'throw2',x:p.x,y:1.1,z:p.z+1.1,dx:0,dy:0,dz:-27,n:35,r:.52,life:1})
 tick();assert.equal(p.hp,0);assert.equal(s.shots.length,0)
 console.log('Drums: floor, wall, both bug types, distance, blocked splash and single damage passed')
 console.log('Walkers: clap, evolved clap, throw, defeat during feeding, blast and knockback passed')
}
{
 assert.equal(B.maxKids,16)
 {
  fresh();Object.assign(s.m,{x:0,z:-18,hp:60,max:60})
  const cap=B.maxKids
  for(let i=0;i<cap;i++){
   s.m.hp=60;s.m.cd.birth=0
   tick(idle,action('e'));assert.ok(s.m.spawn>0)
   for(let j=0;j<63;j++)tick()
   assert.equal(s.kids.length,i+1)
  }
  s.m.hp=60;s.m.cd.birth=0;tick(idle,action('e'))
  assert.equal(s.m.hp,60);assert.equal(s.m.spawn,0)
  const ids=s.kids.map(k=>k.id)
  tick(idle,{...idle,cmd:{ids,mode:'post',x:5,z:-20}})
  assert.equal(s.kids.filter(k=>k.mode==='post').length,cap)
  s.kids[0].hp=0;tick();tick(idle,action('e'));assert.ok(s.m.spawn>0)
 }
 fresh()
 for(let side of ['h','m']){
  const input={...idle,yaw:.87,pitch:.21,track:true}
  tick(...(side==='h'?[input,idle]:[idle,input]))
  assert.deepEqual(B.sight(s,side).ray,B.sight(s,side,.87,.21,false).ray)
  assert.ok(!s[side].track)
 }
 console.log('Free aim for both players, 16-child limit, replacement births and all-child orders passed')
}
{
 fresh()
 const kid=makeKid(0,1)
 Object.assign(s.m,{x:-18,z:-22})
 Object.assign(kid,{a:0,facing:0,watchYaw:0,watchPitch:1})
 const away={...idle,yaw:Math.PI}
 tick(away)
 assert.ok(kid.lifterAim&&!B.lifterSees(s,kid)&&B.known(s))
 assert.ok(Math.abs(B.scoutAim(kid).yaw)>3)
 const target=B.lockPoint(s,'m')
 Object.assign(kid,{x:target.x,y:target.y,z:target.z-15})
 tick(away);assert.ok(kid.lifterAim&&B.sees(s,kid))
 kid.z-=.15;tick(away);assert.ok(!kid.lifterAim&&!B.known(s))
 almost(B.scoutAim(kid).pitch,1)
 Object.assign(kid,{x:6,y:1.68,z:12});Object.assign(s.h,{x:6,z:8})
 tick({...idle,yaw:0});assert.ok(!kid.lifterAim&&!B.known(s))
 s.h.x=kid.x=0;tick({...idle,yaw:0});assert.ok(kid.lifterAim&&B.known(s))
 console.log('Scout turns toward visible opponents behind it, respects walls, doors and the 15m spotting range')
}
{
 function advance(n){for(let j=0;j<n;j++)tick()}
 function completeRep(i){
  const h=s.h,prev=h.rep[i]
  assert.equal(h.ex,i,'exercise '+i)
  rep();assert.equal(h.rep[i],prev+1)
 }
 for(let [n,sec] of [[9,0],[10,1.5],[20,3],[30,5]]){
  fresh();s.h.rep[3]=n;tick(action('fly'));assert.equal(s.h.air,sec)
 }
 fresh();s.people=[];let h=s.h
 for(let i=0;i<4;i++){
  tick(aimInput(atStation(s,i),'e'))
  for(let j=0;j<20;j++)completeRep(i)
  assert.equal(h.total,20*(i+1));assert.equal(h.stage,i+1)
  if(i<3){tick(action('e'));advance(40);assert.equal(B.surface(0,0,8,s),6.28)}
 }
 assert.equal(h.ex,-1);assert.equal(s.collapse,s.t);assert.ok(!s.ruined)
 assert.equal(B.surface(0,0,8,s),0)
 advance(23);assert.ok(!s.ruined);advance(3);assert.ok(s.ruined);advance(56)
 assert.equal(h.size,3.25);assert.equal(B.near(s),-1)
 assert.ok(!s.objects.some(o=>!o.used&&o.y>0&&Math.max(Math.abs(o.x),Math.abs(o.z))<10))
 Object.assign(h,{x:0,z:3});tick(action('e'));completeRep(1);tick(action('e'))
 Object.assign(h,{x:9,z:-21.5})
 tick(aimInput({yaw:0,pitch:0},'e'));completeRep(3)
 let pose=B.liftPose(h);for(let a of pose.arms)assert.ok(Math.abs(a.hand.z+24.5)<.001)
 tick(action('e'))
 Object.assign(h,{x:10,z:21.6});assert.equal(B.ledge(s,{yaw:Math.PI}).ok,false)
 function grab(o){
  let [,mid]=o.wreck?B.wreckSize(o):B.objectBounds[o.k]
  let aim=aimAt(s,'h',{x:o.x,y:o.y+mid,z:o.z})
  assert.ok(Math.abs(aim.pitch)<=1.4)
  tick(aimInput(aim,'q'));assert.equal(h.held,o.id,'grab '+o.id)
 }
 for(let k of [11,12]){
  let tree=s.objects.find(o=>o.k===k&&o.x>0&&o.z<0)
  Object.assign(h,{x:tree.x,z:tree.z+4.15})
  grab(tree);tick(action('e'));completeRep(4);tick(action('e'))
  tick(action('curl'));completeRep(0);tick(action('e'))
  tick(action('press'));completeRep(2);tick(action('e'))
  Object.assign(h,{x:0,z:6})
  tick(aimInput({yaw:0,pitch:-.65},'left'));advance(100)
  assert.ok(tree.wreck&&!tree.used&&!tree.falling&&tree.y===0,'persistent '+k)
  Object.assign(h,{x:tree.x,z:tree.z+4.7})
  grab(tree);tick(action('e'));completeRep(4);tick(action('e'))
  tick(aimInput({yaw:Math.PI/2,pitch:-.65},'left'));advance(100)
  assert.ok(tree.wreck&&!tree.used&&!tree.falling)
 }
 assert.equal(h.total,90);assert.equal(h.size,3.25)
 console.log('80 mixed reps, staged collapse, five outdoor exercises, both uprootables, wreck pickup and rethrow passed')
}
{
 const run=(n,k={})=>{for(let i=0;i<n;i++)tick(idle,{a:[],k})}
 fresh()
 let m=s.m
 const altitude=m.y
 run(3600);almost(m.y,altitude);assert.ok(!m.perch&&!m.descent)
 run(10,{d:true});almost(Math.abs(m.x),8/3)
 // Removed commands cannot stop the mosquito or initiate a wall landing.
 Object.assign(m,{x:5,z:-10.65,y:3})
 tick(idle,action('rest'));run(20)
 almost(m.y,3);assert.ok(!m.perch&&!m.descent)
 for(const pitch of [-1.14,1.14])for(const dash of [false,true])for(const forward of [false,true]){
  fresh();m=s.m;Object.assign(m,{x:0,y:11,z:-17,a:0})
  const start={...m},k=forward?{w:true}:{}
  const predicted=B.predictMove(s,'m',m,k,0,B.dt,pitch)
  tick(idle,{k,a:dash?['shift']:[],yaw:0,pitch})
  if(dash)run(5)
  else almost(B.dist(predicted,m),0)
  const length=dash?5.04:forward?8*B.dt:0
  almost(m.y,start.y+Math.sin(pitch)*length)
  almost(m.z,start.z-Math.cos(pitch)*length)
  almost(B.dist(start,m),length)
 }
 fresh();m=s.m;Object.assign(m,{y:10,z:-17,a:0})
 tick(idle,{k:{w:true,d:true},a:[],yaw:0,pitch:.6})
 almost(B.dist(m,{x:0,y:10,z:-17}),8*B.dt)
 assert.ok(m.x>0&&m.y>10&&m.z<-17)
 tick(idle,{k:{ctrl:true},a:[],yaw:0,pitch:1.25})
 assert.ok(m.y<10)
 fresh();s.h.rep[3]=30;tick(action('fly'));run(60);almost(s.h.energy,3)
 tick(action('fly'));assert.ok(!s.h.air&&!s.h.cd.fly);const stored=s.h.energy
 tick(action('fly'));almost(s.h.air,stored)
 run(97);assert.ok(!s.h.air&&s.h.energy<1);run(210);almost(s.h.energy,5)
 assert.ok(B.spear(11)&&B.spear(12)&&B.spear(7)&&!B.spear(2))
 console.log('Pitch-aware mosquito flight, dash, prediction, continuous hover and athlete flight energy passed')
}
{
 for(let i=0;i<5;i++){
  const {h}=fresh();Object.assign(h,{ex:i,beats:-2*B.dt})
  tick({a:['space'],k:{space:true}});assert.ok(h.hold&&!h.attempt&&!h.total)
  h.beats=2-2*B.dt;tick(action('upspace'));assert.equal(h.rep[i],1);assert.equal(h.hp,510);assert.equal(h.max,510)
  assert.equal(s.events.at(-1).hands.length,i===0||i===4?1:2)
 }
 fresh();s.h.rep[4]=9
 tick({a:['space'],k:{space:true}});assert.ok(s.h.y>0&&s.h.jump===0)
 for(let j=0;j<48;j++)tick({a:[],k:{space:true}})
 tick(action('upspace'));assert.equal(s.h.y,0);assert.ok(!s.events.some(e=>e.type==='slam'))
 for(const reps of [10,20,30]){
  catchSetup(0,1);s.h.rep[4]=reps;s.people=[]
  const h=s.h,m=s.m
  Object.assign(h,{x:0,z:0})
  for(let i=0;i<30;i++)tick({a:i?[]:['space'],k:{space:true},pitch:1.4})
  tick({a:['upspace'],k:{},pitch:1.4});assert.ok(h.slamCharge>.99)
  while(h.v>=0||h.y>.45)tick()
  Object.assign(m,{x:h.x+1,z:h.z,y:1})
  const old=m.hp
  for(let i=0;i<5;i++)tick()
  assert.ok(m.hp<old&&s.kids[0].latched&&s.kids[0].hp===6,'slam must spare latched kids')
  assert.equal(s.events.filter(e=>e.type==='slam').length,1)
 }
 catchSetup(0,1);Object.assign(s.h,{x:4,z:-9,y:.08,v:-6,slamCharge:1});s.h.rep[4]=10
 Object.assign(s.m,{x:4,z:-11,y:1});tick();assert.equal(s.m.hp,60,'solid walls stop slam')
 catchSetup(0,1);Object.assign(s.h,{y:.08,v:-6,slamCharge:1});s.h.rep[4]=10
 Object.assign(s.m,{latched:true,part:1});tick();assert.ok(s.m.latched);almost(s.m.hp,60)
 catchSetup(0,1);Object.assign(s.h,{y:1,v:-1,slamCharge:1});s.h.rep[4]=s.h.rep[3]=10
 tick(action('fly'));assert.equal(s.h.slamCharge,0)
 console.log('Every exercise uses hold/release. Locked jump, skill landing, attached bugs, wall cover and flight cancellation passed')
}
{
 for(const [down,up,grade] of [[1,3,'PERFECT'],[.8,3,'GOOD'],[1,1.5,'MISS'],[.12,3,'MISS'],[1,3.6,'MISS']]){
  fresh();s.h.ex=2;rep(down,up);assert.equal(s.events.at(-1).grade,grade)
 }
 for(const buffer of [false,true]){
  s=B.start(180,true);s.t=75;const h=s.h
  tick(aimInput(atStation(s,0),'e'))
  for(let turn=0;turn<80;turn++){
   rep();assert.equal(h.total,turn+1)
  }
  assert.ok(s.t>180&&s.collapse!=null&&!s.ruined)
  assert.equal(B.surface(0,0,8,s),0)
  if(buffer)tick(action('e'))
  for(let i=0;i<81;i++)tick()
  assert.ok(s.ruined&&h.size===3.25&&s.r===54)
  if(!buffer)tick(action('e'))
  assert.equal(h.field.name,'푸쉬업');tick(action('e'))
  Object.assign(h,{x:9,z:-21.5})
  tick(aimInput({yaw:0,pitch:0},'e'));assert.equal(h.field.name,'건물 풀업')
 }
 console.log('Grades and training after 180 seconds: all 80 reps, collapse, queued and direct push-ups and pull-ups passed')
}
for(const field of [false,true])for(const side of [-1,1]){
 fresh();const h=s.h
 if(field){s.ruined=true;s.collapse=-3;h.held=0;s.objects[0].used=1;h.field={i:0,yaw:0,name:'컬'}}
 Object.assign(h,{ex:0,curlSide:side});rep()
 const target=B.liftPose(h).arms.find(a=>a.n===(field?1:side))
 assert.deepEqual(s.events.at(-1).hands,[target.hand])
}
console.log('Curl on the active arm only and one squat pulse passed')
{
 function fall49(y,charge=0,fly=false){
  catchSetup(0,0)
  Object.assign(s.h,{x:0,z:-13.55,y,slamCharge:charge})
  if(charge)s.h.rep[4]=10
  if(fly){s.h.rep[3]=10;s.h.air=1.2;s.h.energy=1.2}
  Object.assign(s.m,{x:.65,z:-13.55,y:.32})
  s.kids.push({...s.m,id:1,hp:6,max:6,part:2,mode:'idle',cd:{},motions:{},casts:{},x:-.85})
  s.kids.push({...s.m,id:2,hp:6,max:6,part:1,mode:'idle',cd:{},motions:{},casts:{},x:0,y:4.8})
  const walker=s.people[0]
  if(fly)tick(action('fly'))
  for(let j=0;j<75&&s.h.y>0;j++)tick()
  assert.equal(s.h.y,0)
  const events=s.events.filter(e=>e.type==='slam')
  assert.equal(events.length,+(y>=3||charge>0))
  assert.equal(s.kids.find(k=>k.id===2).hp,6)
  if(events.length){
   assert.ok(walker.hp<20&&s.m.hp<60&&!s.kids.some(k=>k.id===1&&k.hp>0))
   assert.ok(Math.abs(events[0].drop-y)<.01)
  }else assert.ok(walker.hp===20&&s.m.hp===60&&s.kids[0].hp===6)
  return {damage:60-s.m.hp,radius:events[0]?.radius}
 }
 fall49(2.95)
 const small=fall49(3),big=fall49(10)
 assert.ok(big.radius>small.radius&&big.damage>small.damage)
 fall49(9,1);fall49(8,0,true)
 fresh();const roof=B.blocks[0]
 Object.assign(s.h,{x:roof.x,y:roof.top+1.5,z:roof.z})
 for(let j=0;j<20;j++)tick()
 assert.ok(s.h.onRoof&&!s.events.some(e=>e.type==='slam'))
 for(let j=0;j<80;j++)tick(advance33)
 assert.equal(s.events.filter(e=>e.type==='slam').length,1)
 fresh();Object.assign(s.h,{x:0,y:9,z:-14,air:1.5,energy:1.5});s.h.rep[3]=10
 for(let j=0;j<42;j++)tick({k:{ctrl:true},a:[]})
 for(let j=0;j<26;j++)tick()
 assert.ok(s.h.y===0&&!s.events.some(e=>e.type==='slam'))
}
{
 function pole49(big){
  fresh()
  const lamp=s.objects.find(o=>o.k===12&&o.x>0&&o.z===0)
  Object.assign(s.h,{x:lamp.x,z:lamp.z+3})
  if(big){s.h.rep=[20,20,20,20,0];B.evolveAthlete(s);for(let j=0;j<81;j++)tick()}
  return lamp
 }
 let p=pole49(false)
 for(let i=0;i<25;i++)tick(advance33)
 assert.ok(!p.wreck)
 p=pole49(true)
 assert.ok(!p.wreck)
 const move={k:{w:true},a:[],yaw:0}
 for(let i=0;i<40;i++)tick(move)
 assert.ok(p.wreck&&s.h.z<-2&&!p.used)
 assert.equal(s.events.filter(e=>e.type==='lampBreak').length,1)
 assert.equal(s.objects.filter(o=>o.wreck).length,1)
 let aim=aimAt(s,'h',{x:p.x,y:.27,z:p.z})
 tick({...aim,a:['q'],k:{}})
 assert.equal(s.h.held,p.id)
 p=pole49(true)
 aim=aimAt(s,'h',{x:p.x,y:3,z:p.z})
 tick({...aim,a:['q'],k:{}})
 assert.equal(s.h.held,p.id)
 for(let i=0;i<30;i++)tick(move)
 assert.ok(!p.wreck)
 p=pole49(true)
 Object.assign(s.h,{y:7,air:2,energy:2})
 for(let i=0;i<23;i++)tick(move)
 assert.ok(!p.wreck)
 assert.ok(!pole49(false).wreck)
}
console.log('High falls, rooftop exits, flight cancellation, soft descents and giant streetlamp collisions passed')
{
 // No amount of blood buys a card. Training actions have no effect in a match.
 fresh();Object.assign(s.m,{hp:100,max:100,blood:88})
 tick(idle,action('buy0:0'));assert.equal(s.m.round,0);assert.equal(s.m.hp,100)
 s.m.hp=8;tick(idle,action('e'));assert.equal(s.m.spawn,0)
 s.m.hp=9;tick(idle,action('e'));assert.ok(s.m.spawn);almost(s.m.hp,1);almost(s.m.max,100)
 for(let j=0;j<62;j++)tick()
 assert.equal(s.kids.length,1);assert.equal(s.kids[0].mode,'follow')
 tick(idle,action('practiceLoss'));assert.equal(s.kids.length,1)
 const child=s.kids[0]
 Object.assign(child,{hp:0,x:6,z:-19,y:2})
 tick();assert.equal(s.kids.length,0);almost(s.m.hp,1)
 assert.equal(s.drops.length,1);assert.equal(s.drops[0].kind,'soul')
 assert.equal(s.drops[0].source,child.id);almost(s.drops[0].x,child.x)
 tick(idle,action('buy0:0'));assert.equal(s.m.souls,0);assert.equal(s.m.round,0)
 assert.ok(s.drops[0].y>child.y)
 for(let j=0;j<100;j++)tick(idle,{a:[],k:{d:j<28},yaw:0})
 assert.equal(s.drops.length,0);assert.equal(s.m.souls,1)
 tick(idle,action('buy0:0','buy0:0'))
 assert.equal(s.m.round,1);assert.equal(s.m.souls,0)
 almost(s.m.hp,1);almost(s.m.max,100);almost(s.m.blood,88);almost(s.m.spent,8)
 tick(idle,action('buy1:1'));assert.equal(s.m.round,1)
}
{
 // Simultaneous deaths must not merge, heal the parent or refund equipment.
 const {m}=fresh()
 for(let i=1;i<=B.maxKids;i++)Object.assign(makeKid(i/4,-14),{id:i,hp:0})
 tick();assert.equal(s.drops.length,B.maxKids)
 for(let i=0;i<80;i++)tick()
 assert.equal(m.souls,B.maxKids);assert.equal(m.blood,0);assert.equal(m.hp,12)
 tick(idle,action('buy1:0','buy2:0'))
 assert.equal(m.souls,B.maxKids-1);assert.equal(m.round,1)
 tick(idle,action('buy2:1'))
 assert.equal(m.souls,B.maxKids-2);assert.equal(m.armor,B.armorHP)
 fresh();s.m.hp=s.m.max=30
 tick(idle,null);assert.ok(s.m.spawn>0);assert.equal(s.m.round,0)
 s.m.souls=1;tick(idle,null);assert.equal(s.m.round,1);assert.equal(s.m.souls,0)
 console.log('Child souls, arrival gating, stacked souls, replay protection, independent HP and CPU progression passed')
}
{
 function grade50(n,roll,level=1,human=false){
  catchSetup(0,n);s.t=2.8;s.bot.level=level;s.bot.react=99
  Object.assign(s.h,{ex:0,beats:.5,downGrade:5,hold:true,attempt:false})
  tick();assert.equal(s.h.sappers,n)
  s.h.beats=1.72
  const rng=Math.random
  try{Math.random=()=>roll;for(let j=0;j<20&&!s.h.attempt;j++)tick(human?(s.h.beats>=1.93?action('upspace'):idle):null,idle)}finally{Math.random=rng}
  return s.events.at(-1)?.grade
 }
 assert.equal(grade50(0,.01),'PERFECT');assert.equal(grade50(1,.29),'MISS')
 assert.equal(grade50(1,.31),'PERFECT');assert.equal(grade50(2,.31),'MISS')
 assert.equal(grade50(1,.29,2),'PERFECT');assert.equal(grade50(6,.76),'PERFECT')
 assert.equal(grade50(4,.01,1,true),'PERFECT')
}
{
 function duel50(z,arm,legs,frames){
  fresh();s.t=5;s.h.rep[0]=arm;s.h.rep[4]=legs
  Object.assign(s.m,{x:0,z,y:legs?.7:1.36,hp:60,max:60})
  for(let i=0;i<frames;i++)tick(null,idle)
  assert.ok(s.m.hp<60)
  return s.events.map(e=>e.type)
 }
 assert.ok(duel50(5,0,0,35).includes('clap'))
 assert.ok(duel50(1,10,0,35).includes('clap'));assert.ok(s.events.some(e=>e.type==='clap'&&e.level===1))
 assert.ok(duel50(1,0,0,45).includes('throw'))
 assert.ok(duel50(3,0,10,70).includes('slam'))
 fresh();s.t=5;s.m.latched=true;makeKid(.6,5.4).y=1.4
 for(let i=0;i<28;i++)tick(null,idle)
 assert.equal(s.kids.length,0);assert.ok(s.m.latched);assert.ok(s.events.some(e=>e.type==='clap'))
 fresh();s.t=5;Object.assign(s.h,{x:-1.35,z:5.6,ex:0});s.h.rep[0]=10
 Object.assign(s.m,{x:s.h.x,y:1.36,z:1.5,hp:60,max:60})
 for(let i=0;i<125;i++)tick(null,idle)
 for(const type of ['clap','throw','rep'])assert.ok(s.events.some(e=>e.type===type),type)
 assert.ok(s.m.hp<=40)
 fresh();s.t=5;Object.assign(s.m,{x:6,y:1.3,z:12});s.h.rep[0]=30
 for(let i=0;i<36;i++)tick(null,idle)
 assert.ok(!s.events.some(e=>['clap','throw','pickup'].includes(e.type)))
}
console.log('Soul purchases and HP-funded births, capped Shift, AI grading, workout interruption, clap, wave, throw, slam and cover passed')
{
 for(const d of [2.95,3.6]){
  fresh();Object.assign(s.m,{x:0,y:1.36,z:s.h.z-d,a:Math.PI})
  const aim=aimAt(s,'m',{x:s.h.x,y:1.36,z:s.h.z}),v=B.sight(s,'m',aim.yaw,aim.pitch)
  const range=B.dist(s.m,v.hit.point)
  assert.equal(v.hit.type,'human')
  assert.ok(range>2.35&&((d<3)===(range<=2.8)),'measured '+range)
  tick(idle,aimInput(aim,'left'))
  for(let i=0;i<12;i++)tick()
  assert.equal(s.m.latched,d<3)
 }
 fresh();let p=s.people[0]
 Object.assign(s.m,{x:p.x,y:1.34,z:p.z-2.95,a:Math.PI})
 const aim=aimAt(s,'m',{x:p.x,y:1.21,z:p.z}),v=B.sight(s,'m',aim.yaw,aim.pitch)
 assert.ok(B.dist(s.m,v.hit.point)>2.35&&B.canSip(s,v),'civilian '+B.dist(s.m,v.hit.point))
 tick(idle,{...aimInput(aim,'left'),press:{...aim,site:null}})
 for(let i=0;i<15&&!s.m.meal;i++)tick()
 assert.equal(s.m.meal,p.id)
 console.log('Extended crosshair bite for lifter and civilian, out-of-range rejection passed')
}
{
 // Each weapon has a single magazine, independent cooldown and infinite reserve.
 const step=n=>{for(let i=0;i<n;i++)tick()}
 const command=(k,mode,target=0,x=0,z=0)=>tick(idle,{...idle,cmd:{ids:[k.id],mode,target,x,z}})
 for(const id of [1,2,3]){
  fresh();equip(id)
  const m=s.m,g=B.guns[id]
  m.ammo[id]=1
  tick(idle,action('left'))
  assert.equal(m.ammo[id],0)
  step(Math.ceil(g.delay/B.dt))
  const fired=s.nextShot
  assert.equal(fired,g.pellets)
  tick(idle,action('left'));assert.equal(s.nextShot,fired)
  tick(idle,action('reload'));almost(m.loading[id],g.reload)
  tick(idle,action('left','reload'));assert.equal(s.nextShot,fired)
  step(Math.ceil(g.reload/B.dt)-1)
  assert.equal(m.ammo[id],g.capacity)
  tick(idle,action('left'));assert.equal(m.ammo[id],g.capacity-1)
 }
 fresh();s.m.hp=s.m.max=180;s.m.souls=3
 tick(idle,action('buy0:0','e'))
 assert.equal(s.m.hp,172);assert.equal(s.m.max,180)
 assert.equal(B.birthDelay(s.m),4)
 for(const seconds of [3,2]){
  const m=s.m,i=m.offers.indexOf('brood')
  assert.ok(i>=0)
  tick(idle,action('buy'+i+':'+m.round))
  assert.equal(B.birthDelay(m),seconds)
  assert.ok(m.cd.birth<=seconds)
 }
 assert.ok(!s.m.offers.includes('brood'))
 step(62);assert.equal(s.kids.length,1)
 tick(idle,action('e'));assert.equal(s.m.cd.birth,2)
 const kid=s.kids[0],m=s.m
 assert.equal(kid.mode,'follow')
 m.ammo[1]=12
 tick(idle,action('give1:'+kid.id,'slot1','next'))
 assert.equal(m.slot,0);assert.equal(m.holders[1],kid.id);assert.equal(kid.gun,1)
 tick(idle,action('recall1','slot1'))
 assert.equal(kid.gun,0);assert.equal(m.ammo[1],12);assert.equal(m.slot,1)
 tick(idle,action('give1:'+kid.id))
 kid.hp=0;tick();assert.equal(m.holders[1],0);assert.equal(m.ammo[1],0);assert.deepEqual(m.guns,[0])
 tick(idle,action('recall1','slot1'));assert.equal(m.slot,0);assert.deepEqual(m.guns,[0])
 assert.ok(s.events.some(e=>e.type==='kill'&&e.target==='kid'&&e.by==='h'))
 // Trigger real gunfire and swept collisions, including both head shapes.
 for(const head of [true,false]){
  fresh();equip()
  Object.assign(s.m,{x:0,y:1.4,z:2})
  fireAt({x:0,y:head?1.8:1.24,z:6});step(4)
  almost(s.h.hp,500-(head?6:3))
  assert.equal(s.events.find(e=>e.type==='sting').head,head)
  fresh();equip()
  const p=s.people[0]
  Object.assign(s.m,{x:p.x,y:1.35,z:p.z-2.1})
  fireAt({x:p.x,y:head?1.59:1.17,z:p.z});step(3)
  almost(p.hp,20-(head?6:3))
  assert.equal(s.events.find(e=>e.type==='walkerHit').head,head)
  almost(s.m.hp,12);almost(s.m.blood,0)
 }
 fresh();equip(3)
 const civilian=s.people[0]
 Object.assign(s.m,{x:civilian.x,y:1.2,z:civilian.z-2.4})
 fireAt({...civilian,y:1.16});step(2)
 assert.equal(civilian.hp,0)
 assert.equal(s.events.filter(e=>e.type==='kill'&&e.by==='m'&&e.target==='walker').length,1)
 // Followers cooperate only while the parent acts. Orders persist until cancelled.
 fresh();equip(1);equip(3)
 const follower=makeKid(0,2)
 Object.assign(s.m,{x:0,y:1.34,z:2})
 follower.mode='follow'
 tick(idle,action('give1:1'));step(6)
 assert.equal(s.m.ammo[1],30)
 fireAt(B.lockPoint(s,'m'))
 assert.equal(s.m.ammo[1],29);assert.equal(s.m.ammo[3],4)
 assert.ok(s.events.some(e=>e.type==='kidGun'&&e.source===1&&e.gun===1))
 step(6);almost(s.h.hp,463)
 Object.assign(s.m,{slot:0,latched:true,part:1})
 step(44);assert.ok(follower.latched&&follower.sipping)
 tick(idle,action('left'));assert.ok(!follower.latched&&!follower.sipping)
 command(follower,'post',0,0,1);step(49)
 assert.equal(follower.mode,'guard');almost(follower.z,1,.13)
 const placed={...follower}
 step(9);almost(B.dist(placed,follower),0)
 command(follower,'follow');assert.equal(follower.mode,'follow')
 fresh()
 const walker=s.people[0],helper=makeKid(walker.x,walker.z-.5)
 helper.mode='follow'
 Object.assign(s.m,{x:walker.x,y:1.16,z:walker.z-.18,meal:1,biteHeight:1.16,approach:0})
 step(10);assert.ok(helper.sipping&&helper.meal===walker.id)
 tick(idle,action('left'));assert.ok(!helper.sipping&&!helper.meal)
 command(helper,'bite',walker.id);step(25);assert.equal(helper.meal,walker.id)
 command(helper,'follow');step(75)
 almost(s.m.blood,0);almost(s.childBlood,(20-walker.hp)*.25)
 command(helper,'bite',walker.id);step(200)
 command(helper,'follow');step(120)
 assert.ok(s.m.blood>=1&&Number.isInteger(s.m.blood))
 almost(s.m.blood+s.childBlood,(20-walker.hp)*.25)
 almost(s.m.hp,12+s.m.blood);almost(s.m.max,s.m.hp)
 console.log('Separate soul and HP costs, brood cooldown, magazines, weapon loans, headshots, civilian hits, follow, guard and shared feeding passed')
}

// A single shell can strike several victims on different simulation ticks.
{
 for(const walker of [false,true]){
  fresh();equip(2)
  const target=walker?s.people[0]:s.h,damage=28
  Object.assign(s.m,{x:target.x,y:1.28,z:target.z-1.6})
  tick(idle,{k:{right:true},a:['left'],yaw:Math.PI,pitch:0})
  for(let i=0;i<14;i++)tick()
  const hits=s.events.filter(e=>e.type===(walker?'walkerHit':'sting'))
  assert.equal(hits.length,1);assert.equal(hits[0].txt,'−'+damage)
  assert.equal(hits[0].damage,damage);assert.equal(target.hp,walker?0:472)
 }
 fresh()
 const walker=s.people[0]
 for(const [target,y,d] of [[s.h,1.24,1],[s.h,1.8,2.7],[walker,1.19,1.1],[walker,1.21,3]]){
  s.shots.push({kind:'bullet',volley:9,source:0,x:target.x,y,z:target.z-d,dx:0,dy:0,dz:38,n:4,r:.034,life:.4})
 }
 tick();assert.ok(!s.events.some(e=>e.volley))
 for(let i=0;i<14;i++)tick()
 const hits=s.events.filter(e=>e.volley===9)
 assert.equal(hits.length,2)
 assert.ok(hits.every(hit=>hit.source===0))
 assert.equal(hits.find(e=>e.target===0).damage,12)
 assert.equal(hits.find(e=>e.target===walker.id).damage,8)
 console.log('One shotgun damage total per victim, including mixed headshots, overkill and split shots passed')
}
// No passive healing, repeated taps or held flight key payouts. Marks stick after exercise.
{
 fresh();const {m,h}=s
 Object.assign(m,{latched:true,part:1})
 for(let i=0;i<30;i++)tick(idle,{k:{space:true},a:[]})
 almost(m.hp,12);almost(h.hp,500);assert.ok(m.latched)
 assert.equal(s.events.filter(e=>e.type==='pulse'&&e.grade==='MISS').length,1)
 while(B.pulseTiming(m).played||B.pulseTiming(m).error<-.32)tick()
 tick(idle,action('space'));almost(m.hp,15)
 tick(idle,action('space'));almost(m.hp,15)
 for(let i=0;i<40;i++)rhythm()
 almost(m.hp,20);almost(h.loss[1],8)
 const first=h.marks[0].size
 h.sites[1]={node:1,pos:[.2,.35,-.15],normal:[0,0,-1]}
 for(let i=0;i<30;i++)rhythm()
 assert.equal(h.marks.length,2);almost(h.marks[0].size,first)
 tick(idle,action('left'));h.ex=1;rep()
 almost(h.loss[1],13);assert.equal(h.marks.length,2);almost(h.marks[0].size,first)
 almost(B.catchStats(h).cooldown,6/(1-13/120))
 h.lookYaw=3;h.lookPitch=.24
 const look=B.liftLook(h,-3,-.1);almost(look.yaw,2*Math.PI-6);almost(look.pitch,-.34)
 console.log('Heartbeat grading, single credit, independent permanent sites, debuff and head tracking passed')
}
// Both clients use the same resting mesh coordinates even as the model grows.
{
 const {h}=fresh()
 h.ex=0;h.rep=[30,0,30,0,30]
 for(const [node,width] of [[6,1.85],[7,1.95],[8,1+.95*.67],[9,1.64],[10,1.42],[11,1]]){
  const site={node,part:0,pos:[.08,-.07,0],normal:[1,0,0],x:0,y:1,z:5}
  const a=B.biteTarget(h,{site:B.cleanSite(site)})
  const b=B.biteTarget(h,{site:{...site,pos:[0,-.07,0]}})
  almost(B.dist(a,b),.08*width)
  assert.deepEqual(site.pos,[.08,-.07,0])
 }
 fresh()
 Object.assign(s.m,{latched:true,part:0})
 for(const [node,x] of [[7,.07],[13,.07],[7,.08]]){
  s.h.sites[0]={node,pos:[x,-.2,-.074],normal:[.6,0,-.8]}
  s.h.currentMark[0]=-1
  for(let i=0;i<30;i++)rhythm()
 }
 assert.deepEqual(s.h.marks.map(mark=>[mark.site.node,mark.amount]),[[7,10],[13,5]])
 assert.ok(s.h.marks[0].size>s.h.marks[1].size)
 console.log('Opposite arm bites stay separate and repeated bites stay anchored after growth')
}

// Armor is a transferable item. It cannot replenish itself or pay HP costs.
{
 const {m}=fresh()
 m.hp=m.max=180;m.souls=3
 tick(idle,action('buy0:0','e'))
 m.spawn=.01;tick()
 const kid=s.kids[0],before=m.hp
 assert.equal(m.offers[2],'armor')
 tick(idle,action('buy2:1'))
 assert.equal(m.hp,before);assert.equal(m.souls,1);assert.equal(m.max,180);assert.equal(m.armor,30)
 tick(idle,action('armor:1','armor:1'))
 assert.equal(m.armor,0);assert.equal(kid.armor,30)
 kid.armor=9
 tick(idle,action('unarmor:1','unarmor:1'))
 assert.equal(m.armor,9);assert.equal(kid.armor,0);assert.deepEqual(m.spares,[])
 m.offers[2]='armor'
 tick(idle,action('buy2:2'))
 assert.equal(m.armor,9);assert.deepEqual(m.spares,[30])
 tick(idle,action('armor:1'));assert.equal(m.armor,9);assert.equal(kid.armor,30)
 kid.hp=0;tick();assert.deepEqual(m.spares,[]);assert.equal(m.armor,9)
 for(const armor of [10,30]){
  fresh();Object.assign(s.m,{z:5,y:1.4,armor,hp:60,max:60})
  tick(aimInput(aimAt(s,'h',s.m),'left'))
  const hit=s.events.find(e=>e.type==='hit')
  assert.equal(hit.absorbed,Math.min(armor,15));assert.equal(hit.shattered,armor<=15)
  assert.equal(s.m.hp,60-Math.max(0,15-armor));assert.equal(s.m.armor,Math.max(0,armor-15))
 }
 console.log('Armor absorption, overflow, transfers, spare vests and child death passed')
}
{
 fresh();equip(1);equip(3)
 const w=s.people[0],m=s.m,kid=makeKid(w.x,w.z-2)
 Object.assign(m,{x:w.x,y:1.2,z:w.z-2})
 kid.mode='guard'
 tick(idle,action('give1:1'))
 for(let i=0;i<10;i++)tick()
 assert.equal(m.ammo[1],30)
 s.shots.push({kind:'bullet',source:kid.id,x:w.x,y:1.15,z:w.z-1,dx:0,dy:0,dz:38,n:3,r:.034,life:.3})
 for(let i=0;i<3;i++)tick()
 assert.equal(w.hp,20)
 kid.mode='follow'
 fireAt({...w,y:1.16})
 for(let i=0;i<3;i++)tick()
 assert.equal(w.hp,0);assert.equal(m.ammo[1],30);assert.ok(!s.events.some(e=>e.type==='kidGun'))
 tick(idle,action('prev'));assert.equal(m.slot,0)
 tick(idle,action('prev'));assert.equal(m.slot,0)
 tick(idle,action('next'));assert.equal(m.slot,2)
 tick(idle,action('next'));assert.equal(m.slot,2)
 console.log('Only parent bullets hit walkers. Wheel skips loaned weapons and stops at each end.')
}
{
 const {m}=fresh()
 const go=(x,z)=>tick(idle,{...idle,cmd:{mode:'move',ids:[0],x,z}})
 for(const [x,z] of [[3,3],[19,15],[-3,4],[1.7,10],[-17,-30],[10.09,-1.5]]){
  go(x,z);assert.ok(m.destination)
  for(let i=0;i<450&&m.destination;i++)tick()
  assert.equal(m.destination,null);almost(m.x,x,.03);almost(m.z,z,.03)
 }
 go(7,2);tick(idle,{...idle,cmd:{mode:'stop',ids:[0]}});assert.equal(m.destination,null)
 go(7,2);tick(idle,{a:[],k:{d:true}});assert.equal(m.destination,null)
 console.log('Parent flight through gym doors, stop command and manual override passed')
}

// Level-up feedback is specific to muscle tiers, including both special unlocks.
for(let i=0;i<5;i++)for(const n of [8,9,19,29,30,39]){
 fresh();const h=s.h;h.ex=i;h.rep[i]=n
 rep()
 const e=s.events.find(e=>e.type==='rep')
 assert.equal(e.levelUp,[9,19,29].includes(n)?(n+1)/10:0)
 assert.equal(!!e.milestone,!!e.levelUp)
}
console.log('Five muscle groups emit one level-up cue at reps 10, 20 and 30 only')
{
 fresh();const h=s.h,ctrl={k:{ctrl:true},a:[]}
 const eye=B.muzzle(h,true),camera=B.sight(s,'h').camera
 const shot=y=>B.trace(s,{x:h.x,y,z:h.z-2},{x:0,y:0,z:1},3,'m')
 assert.ok(shot(1.805).head)
 tick(ctrl);assert.ok(h.crouch>0&&h.crouch<1)
 for(let i=0;i<6;i++)tick(ctrl)
 almost(h.crouch,1)
 assert.ok(B.muzzle(h,true).y<eye.y-.3&&B.sight(s,'h').camera.y<camera.y-.3)
 assert.notEqual(shot(1.805).type,'human')
 assert.ok(shot(B.posture(h,1.805).y).head)
 assert.ok(B.point(h,1).y<1.1)
 for(let i=0;i<6;i++)tick()
 almost(h.crouch,0);assert.ok(shot(1.805).head)
 Object.assign(h,{x:9,z:-28,y:6.8,onRoof:true});tick(ctrl);assert.ok(h.crouch>0)
 h.rep[3]=10;tick(action('fly'));const y=h.y
 tick(ctrl);assert.ok(h.air&&h.y<y&&!h.crouch)
 console.log('Ground and roof crouching, lower sights, bite points, headshots and flight descent passed')
}
{
 fresh();const h=s.h
 s.ruined=true;s.collapse=-4;s.objects=[]
 Object.assign(h,{x:9,z:-21.5,size:3.25,a:0})
 assert.ok(B.ledge(s).ok)
 h.size=6.8/1.95;assert.ok(B.ledge(s).ok)
 h.size+=.001
 assert.ok(B.ledge(s).tooLow&&!B.ledge(s).ok)
 assert.equal(B.fieldMove(s,null,'e').i,1)
 h.size=3.25
 tick(action('e'));assert.equal(h.ex,3)
 h.size=4.25;tick();assert.equal(h.ex,-1);assert.equal(h.field,null)
 tick(action('e'));assert.equal(h.ex,1)
 console.log('Pull-ups require the whole height to fit, including when a growing lifter overtakes the roof')
}
{
 fresh();s.people=[];s.objects=[]
 const h=s.h
 Object.assign(s.m,{x:0,y:1.36,z:5,hp:1})
 s.kids=Array.from({length:16},(_,i)=>({...s.m,id:i+1,x:.02*(i-8),mode:'idle'}))
 tick(aimInput(aimAt(s,'h',s.m),'left'))
 const hits=s.events.filter(e=>e.type==='hit')
 assert.equal(hits.length,17);assert.equal(new Set(hits.map(e=>e.target)).size,17)
 assert.ok(hits.every(e=>e.damage===15&&e.txt==='−15'))
 assert.equal(h.dmg,17)
 fresh()
 const p=s.people[0];p.hp=1
 s.shots.push({kind:'bullet',x:p.x,y:1.59,z:p.z-.65,dx:0,dy:0,dz:80,n:34,r:.034,life:.4})
 tick()
 const e=s.events.find(e=>e.type==='walkerHit')
 assert.equal(p.hp,0);assert.equal(e.txt,'−68');assert.equal(e.damage,68)
 fresh();s.h.hp=1
 for(let i=0;i<7;i++)s.shots.push({kind:'bullet',volley:1,x:s.h.x,y:1.25,z:s.h.z-.65,dx:0,dy:0,dz:38,n:4,r:.034,life:.4})
 tick()
 assert.equal(s.events.find(e=>e.type==='sting').txt,'−28')
 assert.equal(s.m.dmg,1)
 console.log('Seventeen individual area hits, overkill headshot and lethal shotgun damage with capped stats passed')
}
