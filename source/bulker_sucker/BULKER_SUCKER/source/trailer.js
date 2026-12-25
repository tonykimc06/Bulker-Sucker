'use strict'
// A separate stage lets the trailer share the arena and character rigs without
// advancing a match, borrowing its inputs or changing the player's saved record.
let film=null
const filmLength=59
// Hold the coil, then release the first two-thirds of a second of the jump
// in five frames at 24 fps. The airborne approach slows back down so the
// 59-second edit and the logo cue keep their original timing. Both animation
// and sound cues use this clock; the progress bar uses elapsed playback time.
const filmPowerBeats=[
 [52.625,52.625],[53.75,53+20/24],[53+22/24,53+22/24],
 [54,54],[54+5/24,54+16/24],[54+14/24,54+23/24],[56.25,56.25]
]
function filmPowerClock(t){
 if(t<=filmPowerBeats[0][0]||t>=filmPowerBeats.at(-1)[0])return t
 for(let i=1;i<filmPowerBeats.length;i++){
  const [end,to]=filmPowerBeats[i],[start,from]=filmPowerBeats[i-1]
  if(t<=end)return from+(to-from)*(t-start)/(end-start)
 }
 return t
}
// Retime the chase and its sound cues together. The next cut stays at 10 s.
const chaseSpeed=.93,chaseAt=at=>2.4+(at-2.4)/chaseSpeed
const chaseClock=t=>2.4+(t-2.4)*chaseSpeed
const filmTime=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
const clip01=x=>Math.max(0,Math.min(1,x))
function easeFilm(x){x=clip01(x);return x*x*(3-2*x)}
function playFilm(){
 if(phase!=='home'&&phase!=='trailer')return
 unlock()
 try{loadWorld()}catch(e){console.error(e);dialog('3D 화면을 열 수 없습니다','<p>브라우저에서 하드웨어 가속을 켜 주세요.</p>');return}
 const stage=B.start(180,true)
 stage.cinematic=true;stage.pre=0;stage.people=[];stage.r=54
 const tree=stage.objects.find(o=>o.k===11)
 Object.assign(tree,{x:6.55,z:-16.25})
 film={stage,tree,dt:0,elapsed:0,prev:-1,paused:false,baseH:stage.h,baseM:stage.m,ctx:$('filmOverlay').getContext('2d')}
 phase='trailer';show('home',false);show('film');$('arena').style.visibility='visible'
 $('filmPause').textContent='Ⅱ　일시정지';document.activeElement.blur()
 filmFrame(0);last=performance.now()
}
function endFilm(){
 if(!film)return
 film=null;show('film',false);home();$('trailer').focus({preventScroll:true})
}
function pauseFilm(){
 if(!film)return
 film.paused=!film.paused;last=performance.now()
 $('filmPause').textContent=film.paused?'▶　계속 보기':'Ⅱ　일시정지'
}
click('trailer',playFilm);click('filmReplay',playFilm);click('filmExit',endFilm);click('filmPause',pauseFilm)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&film&&!film.paused)pauseFilm()})
// A real-time stage with its own clock. These cues also drive the sound and the
// selection graphics, so pausing and resuming cannot desynchronise the finale.
const finale={throw:42.42,dodge:42.79,hit:43.28,souls:[45.94,46.29,46.64],
 draft:46.88,select:48.40,gun:1,equip:48.95,
 fire:Array.from({length:17},(_,i)=>49.94+i*B.guns[1].delay),flight:.215,launch:54,logo:56.25}
function treeMotion(t,base,blend){
 const swing=clip01((t-42.08)/(finale.throw-42.08))
 return {base,reach:blend(39.65,.63),lift:blend(40.28,.93),wind:blend(40.98,1.04),
  fire:swing*swing*(2-swing),follow:blend(finale.throw,.29),relax:blend(finale.throw+.19,.33)}
}
function filmCounterattack({s,t,m,h,fly,hero,kid,shot,camera,cut,blend,fx,passed}){
 const cue=finale
 s.ruined=true;s.collapse=33.66
 const dodge=blend(cue.dodge,.41),turn=blend(43.17,.77),face=blend(48.36,.94)
 const rise=blend(51.55,2.44),advance=blend(54.94,1.36)
 const mx=7.15+2.24*dodge+.38*rise-.13*advance
 const my=4.85+.46*dodge+1.12*Math.sin(Math.PI*blend(cue.dodge,.93))+.076*Math.sin(6*(t-cue.throw))+3.43*rise+.09*advance
 const mz=-6.9-.07*dodge+.66*rise-.63*advance
 const yaw=-2.19*turn*(1-face)+Math.atan2(7.98-mx,18.28+mz)*face
 fly(mx,my,mz,yaw)
 m.tilt=-.50*blend(43.41,1.09)+.51*blend(44.75,1.87)
 camera.bank=-.81*Math.sin(dodge*Math.PI)+.12*Math.sin(8*t)*(1-turn)
 if(passed(cue.dodge))fx('dash',m)
 hero(7.98,0,-18.28,Math.PI-.14*turn,3.25);h.rep.fill(30)
 camera.gaze=m
 const shake=cfg.steady?0:Math.sin(87*t)
 if(t<cue.equip){
  // The crown strikes just behind the parent. It carries through the group
  // while the three smaller bodies tumble, lose lift and dissolve into wisps.
  const track=t-cue.throw
  if(track<1.64){
   h.tossKind=11;h.tossYaw=Math.PI;h.tossPitch=0
   if(track<.52)camera.tree=treeMotion(t,film.tree,blend)
   s.shots=[{x:6.75+.50*track,y:4.97+.49*track-.65*track*track,z:-16.5+11.55*track,
    dx:.50,dy:.49-1.3*track,dz:11.55,life:.83,kind:'throw11'}]
  }
  m.souls=0
  for(let i=0;i<3;i++){
   const n=i-1,hit=cue.hit+.039*i,release=44.51+i*.145,arrive=cue.souls[i]
   const u=clip01((t-hit)/(release-hit)),fade=blend(release-.15,.24)
   const x=7.19+.53*n+.43*n*u,y=4.93+(i===1?.31:-.24)+.46*u-1.73*u*u
   const z=-5.49+.176*i+1.19*u
   if(t<release+.09){
    kid(x,y+.052*Math.cos(t*6+i)*(1-u),z,.083*n)
    Object.assign(s.kids.at(-1),{tumble:u,fade,spin:i===1?-1:1})
   }
   if(passed(hit))fx('hit',{x,y,z})
   if(t>=arrive){
    m.souls++;m.lastSoul=arrive
   }else if(t>=release){
    const age=t-release,p=age/(arrive-release),q=easeFilm(p),arc=Math.sin(p*Math.PI)
    s.drops.push({kind:'soul',id:i+1,age,
     x:x+(mx-x)*q+arc*(n*.62-.24),y:y+(my-y)*q+arc*(1.12+.48*n),
     z:z+(mz-z)*q+arc*(.27-.49*n)})
   }
  }
  if(t<43.06){
   const q=blend(cue.throw,.64)
   shot([13.31-.79*q,5.74+.44*q,-1.18-1.7*q],[7.46+.52*dodge,4.83+.61*q,-9.48+2.33*q],43+5*q,-.049*q)
  }else if(t<44.15){
   const q=blend(43.06,1.09),hitShake=shake*(1-blend(cue.hit,.27))*(t>=cue.hit?.087:0)
   shot([12.5-.61*q,6.51-.64*q+hitShake,-3.21-.24*q],[8.09,5.47-1.18*q,-6.1+.31*q],46-3*q,-.055+.1*q)
  }else if(t<45.38){
   const q=blend(44.15,1.23)
   shot([10.93-.14*q,6.04-.12*q,-7.41-.41*q],[7.68+.43*q,4.20+.49*q,-4.66-.35*q],46-4*q,.024)
  }else{
   const q=blend(45.38,1.53),pull=blend(46.84,1.68)
   shot([5.61+2.47*q-.29*pull,6.63-1.1*q,-7.73+1.63*q+.44*pull],
    [8.6+.74*q,my+.13*(1-q),-6.24-.72*q],43-7*q+8*pull,-.036*(1-q))
  }
  if(t>=cue.select)m.souls-=B.soulCost
  return t>=cue.draft?'draft':t>=45.68?'souls':''
 }
 const gun=cue.gun,spec=B.guns[gun]
 const fired=cue.fire.filter(at=>at<=t).length
 m.souls=cue.souls.length-B.soulCost
 m.slot=1;m.guns=[0,gun];m.ammo=m.ammo.slice();m.ammo[gun]=spec.capacity-fired
 camera.draw=blend(cue.equip,.49)
 camera.bank=-.28*(1-camera.draw)
 const kick=fired?t-cue.fire[fired-1]:Infinity
 camera.recoil=kick<.145?.43*Math.sin(Math.PI*Math.sqrt(kick/.145)):0
 const forward=B.vector(yaw,0),side=B.vector(yaw+Math.PI/2,0)
 const relative=(r,y,d)=>[mx+r*side.x+d*forward.x,my+y,mz+r*side.z+d*forward.z]
 // The chest drops and moves forward as the knees buckle. Track it with the
 // barrel and aim each round at the pose it will actually reach on impact.
 const hurtAt=time=>easeFilm((time-50.12)/2.45)
 const hurt=hurtAt(t),guard=hurt*(1-blend(52.74,.93))
 const drop=1.28*hurt
 m.tilt=Math.atan2(4.73-drop-my,Math.hypot(h.x-mx,h.z+1+.89*hurt-mz))+.41*blend(54.33,1.7)
 if(t<cue.launch){
  // Extend while the feet are planted. At liftoff the hips already travel
  // at the initial speed of the airborne arc (1.04 m / .245 s).
  const push=cut(cue.launch-.245,.245)
  const load=.28*blend(50.46,1.42)+.25*blend(51.8,.88)+.47*blend(52.86,.88)
  h.jump=load*(1-push*push*(2-push))**(4/3)
  camera.guard=guard
  camera.gaze={x:mx,y:my-guard*12,z:mz}
 }
 for(const [i,at] of cue.fire.entries()){
  const elapsed=t-at,impact=at+cue.flight
  if(elapsed<0||t>impact+.16)continue
  const low=hurtAt(impact)
  const target={x:h.x+.57*Math.sin(i*2.41)+.12,y:4.75-1.28*low+.22*Math.cos(i*1.68),z:h.z+1.03+.89*low}
  if(t<impact){
   camera.flash=1-cut(at,.088)
   const r=cut(at,cue.flight)
   const muzzle=relative(.12,-.115+.49*Math.sin(m.tilt),.49*Math.cos(m.tilt))
   const dx=target.x-muzzle[0],dy=target.y-muzzle[1],dz=target.z-muzzle[2]
   s.shots.push({kind:'bullet',x:muzzle[0]+dx*r,y:muzzle[1]+dy*r,z:muzzle[2]+dz*r,dx,dy,dz,life:1-r})
  }else{
   if(passed(impact))fx('sting',target)
   camera.flinch=Math.sin(Math.PI*Math.sqrt(cut(impact,.16)))
   camera.twist=(i%2?-1:1)*camera.flinch
  }
 }
 if(t<49.78){
  const q=blend(cue.equip,.83)
  shot(relative(1.12-.14*q,.04-.21*q,.54+.16*q),relative(.035,-.025,.048),42-5*q,-.075+.05*q)
 }else if(t<50.96){
  const q=blend(49.78,.25),jolt=camera.recoil
  shot(relative(.98-.13*q,.34+.065*jolt,-1.64+.15*q),[h.x,4.69-drop+jolt*.25,h.z+1],45-11*q+jolt*1.6,.021*jolt)
 }else if(t<51.48){
  const q=cut(50.96,.52)
  shot(relative(1.14+.13*q,-.17+.13*q,.25-.52*q),relative(.07,-.026,.16),38+7*q,.035-.054*q)
 }else if(t<52.62){
  const q=blend(51.48,1.14)
  shot([4.2+.45*q,5.61-.94*q,-11.41],[8.03,4.88-.89*q,-17.17],47+2*q,(camera.twist||0)*.018)
 }else{
  // Carry the arm swing and the tracking shot through takeoff without a cut.
  const u=cut(cue.launch,cue.logo-cue.launch),p=1-(1-u)**1.67
  h.x=7.98+1.47*p;h.z=-18.28+8.66*p;h.y=5.78*p-2.53*p*p
  h.v=9.4-8.18*p
  camera.lunge=blend(cue.launch-.215,.54)
  camera.takeoff=blend(cue.launch,.23)
  if(passed(cue.launch)){
   const ground={x:7.98,y:0,z:-18.28}
   fx('launch',ground);fx('slam',ground,{radius:5.85})
  }
  if(t<54.93){
   const coil=blend(52.62,1.25),rise=blend(cue.launch-.09,1.02),extend=blend(cue.launch-.27,.44)
   const jolt=.028*shake*Math.sin(Math.PI*cut(cue.launch,.25))
   shot([3.72-2.09*coil-1.38*rise,1.52-.64*coil+3.37*rise+jolt,-10.58-.74*coil+.49*rise],
    [h.x,h.y+3.19-.31*coil+.67*extend,h.z+.45+.29*extend],51-2*coil+10*extend+4*rise,-.036*coil+.051*rise)
  }else{
   const q=.88*blend(54.93,1.32)+.12*blend(56.04,.21)
   const focus=[(h.x+mx)/2,(h.y+5.55+my)/2,(h.z+mz)/2+.76]
   shot([focus[0]-6.1+4.31*q,focus[1]-.72+.79*q,focus[2]+1.02-.74*q],
    focus,46-11*q,-.06*(1-q))
  }
 }
 return t>=49.78&&t<50.96?'aim':''
}
function filmFrame(delta){
 if(!film||film.paused)return
 const f=film,elapsed=f.elapsed+=delta,t=filmPowerClock(elapsed)
 if(elapsed>=filmLength){endFilm();return}
 const s=f.stage,h=s.h={...f.baseH,casts:{},motions:{},rep:[0,0,0,0,0],welts:[0,0,0,0,0]},m=s.m={...f.baseM,casts:{},motions:{}}
 s.t=t;s.kids=[];s.shots=[];s.drops=[];s.events=[];s.collapse=null;s.ruined=false
 const cut=(start,dur)=>clip01((t-start)/dur),blend=(start,dur)=>easeFilm(cut(start,dur))
 const passed=when=>f.prev<when&&t>=when
 const fx=(type,p,more={})=>s.events.push({id:++s.eid,t,type,x:p.x,y:p.y,z:p.z,...more})
 const fly=(x,y,z,a=0)=>Object.assign(m,{x,y,z,a,facing:a})
 const hero=(x,y,z,a,g=1)=>Object.assign(h,{x,y,z,a,facing:a,size:g})
 const walk=(x,z,a,rate=5)=>{hero(x,0,z,a);Object.assign(h,{pace:1,advance:1,stride:t*rate,walk:1})}
 const lift=(i,cycle)=>{const st=B.stations[i];hero(st.x,0,st.z,Math.PI);h.ex=i;h.cycle=cycle;h.curlSide=1}
 const attach=(part,amount)=>{Object.assign(m,B.point(h,part),{part,latched:true});h.welts[part]=amount}
 const land=(part,amount,feed)=>{
  camera.landing={amount,x:m.x,y:m.y,z:m.z,yaw:m.a}
  attach(part,feed);m.feed=feed;m.blood=5*feed
 }
 const kid=(x,y,z,a)=>s.kids.push({...m,x,y,z,id:s.kids.length+1,latched:false,a,facing:a,mode:'bite',hp:6,max:6})
 let camera={hideBug:false},overlay='',progress=0
 const shot=(eye,look,fov=42,roll=0)=>Object.assign(camera,{eye,look,fov,roll:cfg.steady?0:roll})
 for(const o of s.objects)o.used=+(o===f.tree?t<39.6||t>=40.28:(Math.abs(o.x)<12&&Math.abs(o.z)<21)||(t>=39.6&&o.k===11&&o.z<0&&o.x>0))
 if(t<2.4){
  const u=blend(0,2.4)
  // Approach the moving arm from its exposed side. The renderer blends into
  // the live skin anchor and its normal, including the last few centimetres.
  const path=blend(.04,1.46)
  lift(0,(t*.94+.14)%1.5)
  fly(-4.37+.42*path,1.76-.25*path+.055*Math.sin(7*t),6.89-.71*path,.59)
  land(0,blend(.51,.99),blend(1.5,.68))
  shot([-1.96-.44*u,1.68-.22*u,9.02-1.92*u],[-3.44+.05*u,1.46-.05*u,5.65],44-6*u)
 }else if(t<10){
  // Run the whole formation (including the rearmost wings) past the frustum.
  const run=chaseClock(t),pass=run<4.1?0:run<5.9?1:2,dir=pass===1?-1:1
  const time=run-[2.4,4.1,5.9][pass],duration=[1.7,1.8,1.9][pass]
  const q=clip01(time/duration),a=dir*Math.PI/2
  const edge=7.15*Math.tan(23*Math.PI/180)*innerWidth/innerHeight
  const span=edge+(pass?3.96:2.4),x=dir*span*(2*q-1)
  const lead=pass===1?1.08:-1.12
  walk(x+dir*lead,-2,a,(pass===2?8.9:6.9)*chaseSpeed)
  fly(x-dir*lead,(pass===2?1.81:1.42)+.19*Math.sin(12*run),-1.84,a)
  if(pass)for(let i=0;i<16;i++){
   const ix=i%4,iy=Math.floor(i/4)
   kid(m.x+.55+.48*ix,.63+.4*iy+.16*Math.sin(i+run*11),-1.95+.53*Math.cos(i*2.38+run*4),a)
  }
  if(pass===2){h.size=1.69;h.rep=[27,22,23,17,20]}
  const high=easeFilm((run-5.79)/.27)
  shot([0,1.05+.17*high,4.5],[0,1.15+.52*high,-2],46)
  if(run>=6.95)overlay='title'
 }else if(t<13.6){
  const q=t-10,u=blend(10,3.6)
  lift(2,q%1.5)
  shot([3.27+2.9*u,1.06+.63*u,-.52-.65*u],[5,1.31,-4],41)
  overlay='rhythm';progress=q
  fly(8-2.12*blend(12.1,1.5),1.38+.11*Math.sin(9*t),-3.53+.39*blend(12.1,1.3),-1.5)
  if(t>12.8)land(1,blend(12.8,.8),0)
  if(passed(11.03)||passed(12.53)){const p=B.liftPose(h);fx('rep',p.chest,{hands:p.arms.map(a=>a.hand),perfect:true,scale:1})}
 }else if(t<15){
  const u=blend(13.6,1.4)
  lift(2,(t-13)%1.5);attach(1,.54*u);m.blood=5*u;m.feed=u
  shot([6.53-.64*u,1.05,-1.83-.27*u],[4.97,1.19,-3.52],37)
  overlay='bite'
 }else if(t<16.6){
  const wind=blend(15.09,.64),meet=blend(15.81,.18),release=blend(16.08,.48)
  const dodge=blend(15.75,.26),settle=blend(16.02,.58)
  hero(4.86,0,-3.58,Math.PI)
  h.welts[1]=.54
  // Both palms meet where the mosquito hovered a split second earlier.
  h.strikeYaw=Math.PI;h.strikePitch=.2
  camera.clap={open:wind*(1-release),close:meet*(1-release)}
  camera.clearStation=2
  fly(4.86-1.22*dodge+.24*settle,1.5+.46*dodge-.17*settle,-2.84+.57*dodge+.69*settle,-1.44+4.58*settle)
  camera.gaze={x:4.86-1.13*settle,y:1.5+.28*settle,z:-2.72}
  if(t<15.79)land(1,1-blend(15.45,.34),.54)
  camera.bank=-.83*Math.sin(dodge*Math.PI)
  if(passed(15.78))fx('dash',{x:4.85,y:1.5,z:-2.85})
  if(passed(15.99))fx('clap',h,{yaw:h.strikeYaw,pitch:h.strikePitch})
  const jolt=cfg.steady?0:Math.sin(79*t)*Math.sin(Math.PI*cut(15.99,.21))*.041
  shot([3.38+.43*wind,1.31+.27*wind+jolt,.18+.15*dodge],[4.73-.46*dodge,1.33+.22*dodge,-3.09],40-4*wind+4*dodge,-.044*dodge)
  if(t>=16.03)overlay='miss'
 }else if(t<18.4){
  const q=t-16.6,bob=.5-.5*Math.cos(q*12)
  hero(4.85,0,-3.48,Math.PI+.5)
  fly(3.88+.09*Math.sin(7*q),1.56-.45*bob,-1.58,Math.PI+.28*Math.sin(11*q),2)
  m.tilt=.07+.35*bob;camera.gaze=m
  shot([3.79,1.22,-.31+.28*q],[4.12,1.38,-1.98],41,-.032*Math.sin(q*12))
  overlay='taunt'
 }else if(t<21){
  const q=t-18.4,u=blend(18.4,2.6)
  lift(3,q*1.18%1.5);h.rep[3]=9
  shot([-1.86-3.7*u,1.38+.64*u,-2.37+.48*Math.sin(u*Math.PI)],[-4,1.25,-5],44)
  camera.hideBug=true;overlay='back';progress=q*1.18
  if(passed(19.14)||passed(20.41)){const p=B.liftPose(h);fx('rep',p.chest,{hands:p.arms.map(a=>a.hand),perfect:true,scale:1})}
 }else if(t<23){
  const u=blend(21,.63),z=blend(21.45,1.55)
  hero(-2,1.52*z,-2,0,1+.45*u);h.rep[3]=30;h.stage=2
  h.airFor=5;h.air=5-Math.max(0,t-21.32)
  camera.hideBug=true;shot([-1.55-1.23*z,1.34+.62*z,1.53+2.6*z],[-2,1.88+1.52*z,-2],45+9*z)
  if(passed(21.1))fx('launch',h)
  overlay='evolve'
 }else if(t<25.8){
  const q=t-23,u=q/2.8,x=-6+11*u
  hero(x,2.46+1.14*u+.14*Math.sin(q*7),-18.6,Math.PI/2,1.45)
  h.rep[3]=30;h.airFor=5;h.air=4.55-q
  fly(x+2.65+u,3.92+u+.31*Math.cos(q*6),-18.02,1.57,3)
  shot([x+4.45-4.6*u,3.97-1.75*u,-11.75],[x+1.37,3.74+1.14*u,-18.6],44,-.11+.16*u)
 }else if(t<28.4){
  const q=t-25.8,u=q/2.6
  hero(-7,2.4,-14,Math.PI/2,1.45);h.air=3-u;h.airFor=4;h.rep[3]=30
  fly(2+1.3*u,3.68+.1*Math.sin(q*5),-14,Math.PI/2,3)
  for(let i=0;i<12;i++){
   const a=i*2.4+.32*q,r=easeFilm((q-.15-.123*i)/.75)
   if(!r)continue
   kid(m.x-.25*r+Math.sin(a)*1.69*r,m.y+.85*Math.cos(a)*r,m.z+.41*r*Math.sin(i),-1.57)
   if(passed(25.95+.123*i))fx('born',s.kids.at(-1))
  }
  shot([m.x+1.2-1.5*u,3.9,-12.6+2.14*u],[m.x,3.67,-14],43)
 }else if(t<31.6){
  fly(1,3,-15,Math.PI,3);hero(0,0,0,0,1.75)
  shot([0,4,-7],[0,1.5,0],47)
  overlay='map';progress=t-28.4
 }else if(t<33){
  const u=cut(31.6,1.4)
  hero(0,0,-1,0,1.75);fly(0,2.6,-6+u*3,Math.PI,3)
  for(let i=0;i<16;i++){
   let a=i*2.4,r=1.8-.92*u
   kid(r*Math.cos(a),2.2+r*.68*Math.sin(a),m.z-(i%4)*.63,Math.PI)
  }
  shot([.27,2.4,-9+3.95*u],[0,2.5,-1],47,.07*Math.sin(4*u))
 }else if(t<36.6){
  const u=blend(33,1.29),z=blend(33.73,2.87),shake=cfg.steady?0:.11*Math.sin(t*53)*Math.sin(z*Math.PI)
  hero(0,0,-1,0,1.75+1.5*u);h.stage=4;h.rep.fill(20)
  camera.hideBug=true
  if(t>=33.66){s.collapse=33.66;s.ruined=t>34.48}
  if(passed(33.66))fx('collapse',h)
  if(passed(34.48))fx('slam',h,{radius:8})
  shot([-.84-4.86*z+shake,1.3+5.45*z+shake,-7.35-10.7*z],[0,2.36+1.29*u,-1],56+6*z,shake*.22)
 }else if(t<39.6){
  const u=cut(36.6,3)
  s.ruined=true;s.collapse=33.66
  hero(9,0,-22.72,0,3.25);h.ex=3;h.rep.fill(20)
  h.field={i:3,yaw:0,edge:{x:9,z:-24.5,top:6.8}}
  h.cycle=(t-36.6)%1.5
  camera.hideBug=true
  shot([1.4+10.8*u,5.85+4.5*u,-14.3+1.85*Math.sin(Math.PI*u)],[9,5.35,-23.55],52,-.045)
  if(passed(37.63)||passed(39.13)){const p=B.liftPose(h);fx('rep',p.chest,{hands:p.arms.map(a=>a.hand),perfect:true,scale:h.size})}
 }else if(t<finale.throw){
  s.ruined=true;s.collapse=33.66
  const z=blend(39.6,2.78),tree=camera.tree=treeMotion(t,f.tree,blend)
  hero(7.98,0,-18.28,Math.PI,3.25);h.rep.fill(30)
  h.jump=.86*blend(39.6,.63)*(1-tree.lift)
  fly(7.15,4.85,-6.9,0)
  const glance=tree.reach*(1-tree.lift)
  camera.gaze={x:m.x-.85*glance,y:m.y-6.55*glance,z:m.z-4.2*glance}
  if(t>=40.28)h.held=f.tree.id
  if(passed(40.48))fx('slam',f.tree,{radius:2.4})
  shot([10.45+2.91*z,3.49+1.07*z,-7.27-1.88*z],[7.24-.07*z,3.45+1.09*z,-17.91],50-6*z,-.019*z)
 }else if(t<finale.logo){
  overlay=filmCounterattack({s,t,m,h,fly,hero,kid,shot,camera,cut,blend,fx,passed})
 }else overlay='final'
 if(overlay!=='final'){
  const v=B.sight(s,'m',m.a,m.tilt||0);v.film=camera
  render(s,'m',m.a,0,delta,v)
 }
 filmOverlay(f,t,overlay,progress)
 filmScore(f,t,passed)
 $('filmProgress').style.transform='scaleX('+elapsed/filmLength+')'
 $('filmTime').textContent=filmTime(elapsed)+' / '+filmTime(filmLength)
 f.prev=t
}

// Draw the motion graphics at the actual display resolution.
function filmOverlay(f,t,mode,q){
 const c=f.ctx,canvas=c.canvas,ratio=Math.min(1.5,devicePixelRatio)
 const w=Math.round(innerWidth*ratio),h=Math.round(innerHeight*ratio)
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h)
 const scale=Math.min(w/1280,h/720),W=w/scale,H=h/scale
 c.setTransform(scale,0,0,scale,w/2,h/2)
 const blend=(a,d)=>easeFilm((t-a)/d)
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const circle=(x,y,r,color,width=0)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}else{c.fillStyle=color;c.fill()}}
 const label=(text,x,y,size,color='white',font='Black,Impact,sans-serif')=>{
  c.font='900 '+size+'px '+font;c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(text,x,y)
 }
 const shade=(a,color='#03050a')=>{c.save();c.globalAlpha=clip01(a);rect(-W/2,-H/2,W,H,color);c.restore()}
 const gold='#ffdb39',ice='#68e3ff',red='#ff4157'
 function logo(x,sz){
  const stacked=mode==='final',img=$(stacked?'brandStack':'brandWide')
  if(!img.naturalWidth)return
  const width=(stacked?1050:1110)*sz,height=width*img.naturalHeight/img.naturalWidth
  // Center the artwork inside the original, asymmetrically padded PNGs.
  c.save();c.imageSmoothingQuality='high'
  c.drawImage(img,x-width/2,-height*(stacked?.56:.5),width,height)
  c.restore()
 }
 // Hand-drawn speed accents stay clear of the centre of the action.
 if(!cfg.steady){
  const beat=(at,duration)=>Math.sin(Math.PI*clip01((t-at)/duration))
  const speed=Math.max(.63*beat(15.82,.34),.52*beat(42.52,.63),beat(54,.81),.8*beat(55.82,.52))
  if(speed>.001){
   c.save();c.scale(W/1280,H/720)
   for(let i=0;i<38;i++){
    const phase=(i*.618+t*2.8)%1
    const a=i*2.39996,u=Math.sin(a)*654,v=Math.cos(a)*372
    const reach=.67+phase*.29,tip=reach+speed*(.15+.21*(i%5)/5)
    c.globalAlpha=.46*speed*Math.sin(Math.PI*phase);c.fillStyle=i%5?'#ffeada':'#ff876a'
    c.beginPath();c.moveTo(u*reach,v*reach)
    c.lineTo(u*tip+v*.003,v*tip-u*.003);c.lineTo(u*tip-v*.003,v*tip+u*.003)
    c.closePath();c.fill()
   }
   c.restore()
  }
 }
 if(t<.48)shade(1-blend(0,.48))
 if(mode==='title'){
  const l=clip01((chaseClock(t)-6.95)/1.06),u=1-(1-l)**2
  shade(.84*blend(chaseAt(7.3),.78));c.save();c.globalAlpha=1-blend(9.55,.28)
  logo(-1280*(1-u),.94+.065*blend(chaseAt(8),1.35));c.restore()
  shade(blend(9.54,.37))
 }
 if(mode==='final'){
  const a=t-finale.logo
  shade(1,'#09090f')
  c.save();c.globalAlpha=1-blend(filmLength-.55,.53)
  // Echo the three red souls behind the original transparent artwork.
  const flare=c.createRadialGradient(0,22,46,0,22,645)
  flare.addColorStop(0,'#922135');flare.addColorStop(.62,'#5a14279a');flare.addColorStop(1,'#24081a00')
  rect(-W/2,-H/2,W,H,flare)
  const s=cfg.steady?.75:1-(1-clip01(a/2.9))**4
  for(let i=0;i<86;i++){
   const u=2.39996*i,r=.41+((i*29)%61)*.012+.28*s
   const x=550*r*Math.cos(u),y=289*r*Math.sin(u)-14*s
   const radius=.82+(i%5)*.38
   circle(x,y,radius*3,'#ff373722');circle(x,y,radius,i%4?'#ff4c4691':'#ffa872bd')
  }
  c.shadowColor='#03030dc9';c.shadowBlur=20*scale;c.shadowOffsetY=8*scale
  logo(0,(cfg.steady?1:1.18-.23*blend(finale.logo,.15)+.05*blend(finale.logo+.15,.24))+.04*clip01(a/2.6))
  c.restore()
 }
 if(mode==='souls'||mode==='draft'){
  const {draft,select,equip,souls}=finale,count=f.stage.m.souls
  const open=blend(draft,.22),leave=blend(equip-.17,.17)
  const focus=blend(select-.52,.29),lock=blend(select,.17)
  const pulse=1-blend(souls[count-1]??0,.28)
  shade(.8*open*(1-leave),'#28040d')
  c.save();c.globalAlpha=blend(souls[0]-.18,.2)*(1-leave)
  c.translate(0,219+18*open)
  rect(-95,-25,190,50,'#28040dec')
  c.shadowBlur=(10+18*pulse)*scale;c.shadowColor='#ff122b'
  circle(-57,0,9+4*pulse,'#ff3140');circle(-57,0,5,'white')
  label('영혼  ×  '+count,16,2,28,'#ffada7')
  c.restore()
  if(mode==='draft'){
   c.save();c.globalAlpha=open*(1-leave)
   rect(-134,-258,45,45,'#d11b39');label('F',-111,-234,29)
   label('증강 선택',28,-231,44)
   c.restore()
   f.art??=[null,...[1,2,3].map(id=>new Path2D(cardArt[id]))]
   for(const id of [2,3,1]){
    const enter=blend(draft+.059*(id-1),.24),mid=id===finale.gun,chosen=mid&&t>=select
    const lit=mid&&focus>.44,ink=chosen?'#fff':lit?'#ffd4d6':'#ff7981'
    const sz=mid?1+.07*focus+.076*lock:1-.045*focus
    c.save();c.globalAlpha=enter*(1-leave)*(mid?1:(1-.32*focus)*(1-lock))
    c.translate((id-2)*318*(mid?1-blend(select,.24):1),(1-enter)*52-(mid?6*focus:-38*lock))
    c.scale(sz,sz)
    c.beginPath();c.roundRect(-143,-155,286,310,14)
    const bg=c.createLinearGradient(0,-155,0,155)
    bg.addColorStop(0,chosen?'#ed2644':lit?'#a11730':'#711629')
    bg.addColorStop(1,chosen?'#8c0925':'#17080e')
    c.fillStyle=bg;c.fill()
    c.shadowColor=lit?'#ff143e':'#ca0b2a';c.shadowBlur=(lit?22:4)*scale
    c.strokeStyle=lit?'#ffafb6':'#ff61759c';c.lineWidth=lit?4:2;c.stroke()
    c.shadowBlur=0
    rect(-28,-155,56,5,ink)
    label('0'+id,0,-113,23,ink)
    c.save();c.translate(0,-30);c.rotate(-.16);c.scale(2.22,2.22);c.translate(-50,-31)
    c.strokeStyle=ink;c.lineWidth=1.85;c.lineJoin='round';c.lineCap='round'
    c.stroke(f.art[id]);c.restore()
    label(B.guns[id].name,0,61,32,chosen?ink:'white')
    label(chosen?'선택 완료':'사거리 '+B.guns[id].range+' m',0,107,20,ink)
    c.restore()
   }
  }
 }
 if(mode==='aim'){
  const shot=finale.fire.findLast(at=>at<=t)??finale.fire[0]
  const hit=(finale.fire.findLast(at=>at+finale.flight<=t)??-Infinity)+finale.flight
  const bloom=t<shot?1-blend(49.78,.16):.62*(1-blend(shot,.145))
  c.save();c.globalAlpha=blend(49.78,.1)*(1-blend(50.71,.23))
  c.shadowColor='black';c.shadowBlur=5*scale
  const r=25+24*bloom
  circle(0,0,r,'#fffefaac',2);circle(0,0,3,gold)
  for(let i=0;i<4;i++){
   c.rotate(Math.PI/2);rect(r-5,-2,19,4,'#fff')
   if(t>=hit&&t<hit+.125){
    c.save();c.rotate(Math.PI/4);c.globalAlpha*=1-blend(hit+.046,.079)
    rect(7,-2,12,4,gold);c.restore()
   }
  }
  c.restore()
 }
 if(!cfg.steady){
  if(t>=finale.hit&&t<finale.hit+.23)shade(.19*(1-blend(finale.hit,.23)),red)
  if(t>=finale.launch&&t<finale.launch+.18)shade(.11*(1-blend(finale.launch,.18)),'#fff8dd')
 }
 if(mode==='rhythm'||mode==='back'){
  const p=q%1.5,hold=p>=.32&&p<1.03
  c.save();c.translate(0,212)
  rect(-248,-30,496,60,'#020711e8');rect(-115,-7,336,14,'#36465e')
  for(const at of [.32,1.03]){
   const x=-115+at/1.5*336
   rect(x-43,-7,86,14,at<1?'#48e7ac':'#51b1fe');rect(x-14,-7,28,14,gold)
  }
  rect(-118+p/1.5*336,-14,6,28,'white')
  rect(-231,-19,101,38,hold?gold:'#fff')
  label('SPACE',-180,2,22,'#09121b')
  if(p>1.03){
   c.globalAlpha=1-easeFilm((p-1.15)/.25)
   c.shadowColor='#000';c.shadowBlur=7
   label(mode==='back'&&q>1.5?'등 운동 10 / 10':'PERFECT',0,-62-12*easeFilm((p-1.03)/.33),34,gold)
  }
  c.restore()
 }
 if(mode==='bite'){
  const a=1-(t*3%1)
  c.save();c.shadowColor='black';c.shadowBlur=8
  label('SPACE    흡혈 +5',0,215,28,red);c.restore()
  shade(a*.095,'#ed153c')
 }
 if(mode==='miss'){
  c.save();c.rotate(-.09);c.shadowBlur=12;c.shadowColor='black'
  label('MISS',106,-149,73-18*blend(16.03,.22),red);c.restore()
 }
 if(mode==='taunt'){
  const k=t-16.6
  c.save();c.translate(-186,-104+12*Math.sin(k*11));c.rotate(-.13)
  label('ㅋ'.repeat(1+Math.floor(k*6)%3),0,0,42,gold);c.restore()
 }
 if(mode==='evolve'){
  c.save();c.globalAlpha=blend(21,.21)*(1-blend(22.55,.38))
  c.shadowColor='#002c58';c.shadowBlur=13
  label('광배 비행 해금',0,209,35,ice)
  c.restore()
 }
 if(mode==='map'){
  shade(.93,'#0c071a')
  const drag=easeFilm((q-.26)/.85),aim=easeFilm((q-1.2)/.53),go=easeFilm((q-1.77)/1.43)
  const x0=-279,y0=-110,x1=x0+254*drag,y1=y0+221*drag
  const clicked=q>=1.77,dragging=q>=.26&&q<1.13
  c.save();c.scale(1+.06*go,1+.06*go)
  for(let i=-16;i<=16;i++){rect(i*42,-310,1,620,'#ffffff0d');rect(-700,i*42,1400,1,'#ffffff0d')}
  c.translate(-65*go,0)
  rect(68,-157,310,314,'#103253');c.strokeStyle=ice;c.lineWidth=3;c.strokeRect(68,-157,310,314)
  rect(65,-37,7,74,'#13132b')
  for(let st of B.stations)rect(211+st.x*14,-8+st.z*14,24,16,'#88c2e75e')
  circle(224,0,22,'#0a152c');circle(224,0,14,ice);label('헬창',224,-45,20,ice)
  circle(-377,0,25,'#451d35');circle(-377,0,16,red)
  label('어미',-377,-49,20,'#ff929c')
  if(dragging){
   rect(x0,y0,x1-x0,y1-y0,'#ffdc3930')
   c.lineWidth=2.5;c.strokeStyle=gold;c.strokeRect(x0,y0,x1-x0,y1-y0)
  }
  let selected=0
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6,x=-234+i%4*55,y=(Math.floor(i/4)-1)*67,done=x<=x1&&y<=y1
   if(done)selected++
   const r=easeFilm((q-1.82-(i%4)*.052)/1.15),tx=224+Math.cos(a)*76,ty=Math.sin(a)*73
   const px=x+(tx-x)*r,py=y+(ty-y)*r+Math.sin(r*Math.PI)*y*.84
   if(clicked){c.save();c.strokeStyle='#ff6479a0';c.lineWidth=2;c.setLineDash([6,9]);c.beginPath();c.moveTo(px,py);c.lineTo(224,0);c.stroke();c.restore()}
   circle(px,py,18,done?gold:'white');label(i+1,px,py+1,15,'#091019')
  }
  // Cursor hotspot and selection bounds share map space even as the camera zooms.
  const enter=1-easeFilm(q/.26)
  const cx=x1+(224-x1)*aim-73*enter,cy=y1*(1-aim)+32*enter-Math.sin(aim*Math.PI)*43
  const press=q<1?q-.26:q-1.77
  if(press>=0&&press<.44){
   c.save();c.globalAlpha=1-easeFilm(press/.44)
   circle(clicked?224:x0,clicked?0:y0,11+press*(clicked?190:105),clicked?red:gold,4);c.restore()
  }
  c.save();c.translate(cx,cy)
  c.globalAlpha=1-easeFilm((q-1.99)/.34)
  const size=1-.23*Math.sin(Math.PI*clip01(press/.18))
  c.scale(size,size);c.lineJoin='round';c.lineWidth=5;c.strokeStyle='#090919'
  c.fillStyle=dragging?gold:'white'
  c.beginPath();c.moveTo(0,0);c.lineTo(4,40);c.lineTo(14,30);c.lineTo(24,48)
  c.lineTo(33,43);c.lineTo(23,26);c.lineTo(37,24);c.closePath();c.stroke();c.fill()
  c.restore();c.restore()
  label('전술 지도',0,-227,30)
  label(clicked?'흡혈 명령  × 12':selected?'자식 모기 선택  × '+selected:'드래그로 자식 선택',0,224,28,clicked?'#ff6676':gold)
 }
 if(!cfg.steady)for(const ts of [2.4,10,21.06,31.6,33.69,40.5])if(t>=ts&&t<ts+.16)shade(.32*(1-blend(ts,.16)),'#fff7df')
 const bar=H*.074
 rect(-W/2,-H/2,W,bar,'#020307');rect(-W/2,H/2-bar,W,bar+1,'#020307')
}
// Seven bars of double-time drums and a rising minor ostinato, cut on impact.
function collapseScore(t,prev){
 const start=33.66,rate=56/(finale.hit-start)
 const step=Math.floor((t-start)*rate)
 if(step<0||step>=56||step===Math.floor((prev-start)*rate))return
 const i=step%8,bar=Math.floor(step/8)
 const root=[73.42,73.42,58.27,65.41,73.42,77.78,55][bar]
 if(i===0||i===3||i===4||i===7){
  tone(161,.22,'sine',.75,39)
  tone(root,.38,'triangle',.52,root*.97)
 }
 if(i===2||i===6){noise(.155,4100,470,.52);tone(220,.11,'triangle',.21,121)}
 noise(.062,9400,4900,i%2?.18:.09)
 if(bar>=3)noise(.048,7800,3600,.12,.5/rate)
 const hz=root*[2,3,4,3,2,3,4,bar<4?4.5:6][i]
 tone(hz,.17,'triangle',.24,hz*1.01)
 if(i===0||bar>3&&i===4){
  tone(root*2,.55,'sawtooth',.072,root*1.96)
  tone(root*3,.51,'triangle',.14)
 }
}
function filmScore(f,t,passed){
 if(!cfg.sound||!audio)return
 const beat=Math.floor(t*4)
 if(cfg.music&&beat!==Math.floor(f.prev*4)&&t<33.66&&(t<chaseAt(8.12)||t>=10)){
  const n=beat%16,base=[55,65.41,49,41.2][Math.floor(beat/8)%4]
  if(n%2===0||n===7)tone(base*(n===6?2:1),.34,'triangle',.4)
  if(n%4===0||n===11)tone(145,.22,'sine',.66,37)
  if(n%4===2)noise(.105,3300,650,.29)
  if(t>18&&n%2)noise(.065,9700,4200,.11)
  if(t>20&&t<33)tone(base*[4,0,6,8,0,12,8,6][beat%8]||base,.14,'triangle',.105)
 }
 for(const at of [1.5,13.63,14.12,14.65,16.63,17.13,17.64,26,26.45,26.88,27.25,27.68])if(passed(at))tone(389,.21,'sawtooth',.082,at<16?206:644)
 for(const at of [2.4,chaseAt(4.1),chaseAt(5.9),chaseAt(7.36),15.75,22.6,25.7,31.51,40.47,42.16])if(passed(at))noise(.56,205,4600,.68)
 for(const at of [11.03,12.53,19.14,20.41,30.17,37.63,39.13])if(passed(at)){tone(587,.17,'sine',.36,884);tone(1174,.19,'sine',.22,1174,.08)}
 for(const at of [chaseAt(7.98),21.05,33.66,34.47,40.48,finale.throw])if(passed(at)){
  tone(128,.9,'sine',1,28);noise(.72,1290,97,.75)
  if(at===chaseAt(7.98))for(const hz of [110,164.81,220,329.63])tone(hz,1.75,'triangle',.29)
 }
 if(passed(15.99)){noise(.115,7500,640,1.34);noise(.19,3350,410,.8,.023);tone(230,.16,'triangle',.54,76)}
 for(const at of [28.66,29.53,30.17])if(passed(at)){
  noise(.064,6000,1820,.49);tone(at===30.17?920:630,.071,'square',.12,242)
 }
 if(cfg.music&&t>=33.66&&t<finale.hit)collapseScore(t,f.prev)
 if(t<finale.dodge)return
 const cue=finale
 if(passed(cue.dodge)){
  noise(.33,5200,340,.74);tone(510,.2,'triangle',.24,128)
 }
 if(passed(cue.hit)){
  noise(.16,6000,760,1.2);noise(.55,810,80,.94)
  tone(197,.64,'sine',1.25,31)
  for(let i=0;i<3;i++)tone(790-i*140,.38,'triangle',.21,120,.054*i)
 }
 if(cfg.music&&passed(43.79))for(const hz of [146.83,174.61,220])tone(hz,2.2,'sine',.23,hz*.97)
 if(passed(44.51))noise(.94,350,2850,.44)
 for(const [i,at] of cue.souls.entries())if(passed(at)){
  const hz=[587.33,880,1174.66][i]
  tone(hz/2,.16,'sine',.43,hz);tone(hz,.72,'sine',.43,hz,.05)
  tone(hz*2,.46,'sine',.13,hz*2,.07)
 }
 if(passed(cue.draft)){
  noise(.39,470,3700,.71)
  for(let i=0;i<3;i++)tone(248+i*52,.15,'triangle',.39,90,i*.059)
 }
 if(passed(cue.select)){
  tone(140,.39,'sine',.96,45);noise(.23,6300,1150,.68)
  for(const hz of [440,660,880])tone(hz,.55,'sine',.22)
 }
 if(passed(cue.equip))noise(.37,1650,290,.64)
 for(const at of [49.31,49.48])if(passed(at)){
  noise(.116,7350,1280,.8);tone(1120,.089,'triangle',.26,340)
  tone(185,.081,'square',.107,105,.029)
 }
 for(const [i,at] of cue.fire.entries()){
  if(passed(at)){
   const accent=i%4===0?1:.82
   noise(.102,7000+i%3*530,840,1.04*accent);noise(.184,1340,115,.91*accent)
   tone(196+i%3*11,.14,'triangle',.72*accent,46)
   noise(.045,4450,2800,.33,.066)
  }
  if(passed(at+cue.flight)){
   noise(.109,1740,230,.59);tone(133,.113,'sine',.49,57)
  }
 }
 if(passed(51.51)||passed(52.54)){
  tone(136,.29,'triangle',.53,61);noise(.31,650,190,.57)
 }
 if(cfg.music&&beat!==Math.floor(f.prev*4)&&t>=49&&t<53.6){
  const base=t<51?49:55
  if(beat%2===0||t>52)tone(base,.39,'triangle',.52)
  if(beat%4===2)noise(.109,4300,680,.33)
  if(t>52)tone(base*(beat%2?6:4),.17,'triangle',.15)
 }
 if(passed(52.4)){noise(.87,490,95,.82);tone(94,.92,'sine',.65,36)}
 if(passed(53.11)){tone(54,.64,'triangle',.73,227);noise(.62,260,4800,.61)}
 if(passed(cue.launch)){
  tone(213,1.08,'sine',1.56,29);noise(.96,1820,60,1.6);noise(.25,8650,690,1)
  if(cfg.music)for(const hz of [73.42,110,146.83,220])tone(hz,1.5,'triangle',.31)
 }
 if(passed(54.91))noise(.93,345,3420,.82)
 if(passed(55.67)){noise(.42,7600,530,.63);tone(189,.39,'sine',.46,46)}
 if(passed(cue.logo)){
  tone(151,1.46,'sine',1.42,32);noise(.94,2460,80,1.34);noise(.14,9100,1300,.68)
  if(cfg.music)for(const hz of [55,110,164.81,220,329.63])tone(hz,2.37,'triangle',.33)
 }
}
