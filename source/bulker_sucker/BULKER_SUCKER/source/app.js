'use strict';
const $=id=>document.getElementById(id),show=(id,v=true)=>{let el=$(id);if(el.hidden!==!v)el.hidden=!v},html=(id,s)=>{if($(id)._v!==s){$(id)._v=s;$(id).innerHTML=s}},click=(id,f)=>$(id).onclick=f,clamp=B.clamp
document.documentElement.style.setProperty('--brand-art','url("'+$('brandWide').src+'")')
let role='h',phase='home',s,render,acc=0,last=0,yaw=0,pitch=-.12,held={},acts=[],tac=false,selection=[],drag=null,cmd=null,noted=0,gradeUntil=0,noticeUntil=0,audio,vol,net=null,lockTime=0,training=false,seenHp=0,hurt=0,commanded=false
let cfg={sound:true,sense:1,music:true,assist:false,level:1,lite:true,steady:false,skin:0,kit:0,hair:0,wing:0,eyes:0,membrane:0,gear:0,crest:0}
try{Object.assign(cfg,JSON.parse(localStorage.getItem('bulk-config')||'{}'))}catch{}
delete cfg.auto
const appearanceOptions={...palette,...accessories}
for(const key in appearanceOptions)if(!Number.isInteger(cfg[key])||!appearanceOptions[key][cfg[key]])cfg[key]=0
const levels=['쉬움','보통','어려움']
function look(){return Object.fromEntries(Object.keys(appearanceOptions).map(key=>[key,cfg[key]]))}
let renderKey=''
function loadWorld(appearance){
 if(!appearance&&!preview)refreshPortraits()
 const key=JSON.stringify(appearance||look())+cfg.lite
 if(render&&renderKey!==key){render.dispose();render=null}
 render??=makeWorld($('arena'),{...cfg,...appearance})
 if(renderKey!==key){
  const draw=appearance?portraits({...cfg,...appearance}):preview
  if(draw){
   const canvas=document.createElement('canvas')
   canvas.width=192;canvas.height=160
   for(const r of ['h','m']){
    draw(canvas,r,0,true)
    $('hud').style.setProperty('--portrait-'+r,'url('+canvas.toDataURL()+')')
   }
   if(appearance)draw.dispose()
  }
 }
 renderKey=key
}

function save(){$('home').classList.toggle('steady',cfg.steady);try{localStorage.setItem('bulk-config',JSON.stringify(cfg))}catch{}}
const nameOf=r=>r==='h'?'헬창':'모기',opposite=()=>role==='h'?'m':'h',online=()=>/^https?:$/.test(location.protocol)
function soundIcon(){$('sound').setAttribute('aria-pressed',cfg.sound);$('sound').title=cfg.sound?'소리 끄기':'소리 켜기';html('sound','<svg viewBox="0 0 24 24"><path d="M3 9H7L12 5V19L7 15H3Z"/><path d="'+(cfg.sound?'M15 9Q18 12 15 15 M18 5Q25 12 18 19':'M16 9L22 15 M22 9L16 15')+'"/></svg>')}
soundIcon()
function unlock(){try{if(!audio){audio=new AudioContext();vol=audio.createGain();vol.connect(audio.destination)}vol.gain.value=cfg.sound?.19:0;if(audio.state==='suspended')audio.resume()}catch{}}
let scoreBus,nextNote=-Infinity
function tone(f,d=.09,type='sine',gain=.5,end=f,delay=0,bus=vol){
if(!audio||!cfg.sound)return
let o=audio.createOscillator(),a=audio.createGain(),t=audio.currentTime+delay;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d);a.gain.setValueAtTime(.001,t);a.gain.exponentialRampToValueAtTime(gain,t+.009);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a);a.connect(bus);o.start(t);o.stop(t+d+.01)}
// A pair of short, damped chest sounds. Only the onset of S1 is a timing cue.
// Render a few variations once, keeping playback cheap even on a slow frame.
const heartSounds=[]
let heartSource
function makeHeartbeat(variant){
 const rate=audio.sampleRate,buffer=audio.createBuffer(1,Math.ceil(.48*rate),rate)
 const out=buffer.getChannelData(0)
 function thump(start,length,pitch,level){
  const offset=Math.floor(start*rate),samples=Math.floor(length*rate)
  // Short bursts of low-passed turbulence excite several overlapping resonances.
  let breath=0,peak=0
  const bands=[[.82,.98,.048],[1.16,.78,.041],[1.91,.48,.029],[2.66,.27,.022],[3.85,.135,.014]]
   .map(([ratio,gain,decay])=>({step:2*Math.PI*pitch*ratio/rate,gain,decay,phase:0}))
  for(let i=0;i<samples;i++){
   const t=i/rate
   breath+=(Math.random()*2-1-breath)*(1-Math.exp(-1250/rate))
   let sample=0
   for(const b of bands){
    b.phase+=b.step*(1+.09*Math.exp(-t*80)+breath*.08)
    sample+=b.gain*Math.sin(b.phase)*Math.exp(-t/b.decay)
   }
   const attack=1-Math.exp(-t*410),tail=Math.min(1,(length-t)*95)
   const valves=.78+.46*Math.exp(-((t-.026)**2)/.00013)
   out[offset+i]=(sample*valves+breath*1.52*Math.exp(-t*26))*attack*tail
   peak=Math.max(peak,Math.abs(out[offset+i]))
  }
  for(let i=0;i<samples;i++)out[offset+i]*=level/peak
 }
 thump(0,.208,63+variant*1.2,1.46)
 thump(.265+.004*variant,.148,88-variant*1.45,.91)
 return buffer
}
function stopHeart(){
 if(heartSource){heartSource.stop();heartSource=null}
}
function heartbeatCue(index,delay){
 const at=audio.currentTime+delay,variant=index%4,sample=heartSounds[variant]??=makeHeartbeat(variant)
 const source=audio.createBufferSource()
 source.buffer=sample;source.connect(vol)
 source.onended=()=>{if(heartSource===source)heartSource=null}
 source.start(at)
 heartSource=source
}
function stopMusic(){
 stopHeart()
 if(scoreBus){scoreBus.disconnect();scoreBus=null}
 nextNote=-Infinity
}
function successCue(){
 noise(.12,3500,1100,.32)
 tone(995,.167,'sine',.33,1168,.09)
 tone(440,.15);tone(720,.22,'sine',.55,880,.09)
}
// Project only the local player's clock to the time an input would reach
// the simulation. The judgement rail, pose and music use this same projection.
function withRhythm(display,now){
 if(s.win||s.pre>0||B.cinematic(s))return display
 const player=s[role],lead=net?clamp(now-arrived+net.lag,0,180)/1000:acc
 const beats=player.beats+lead*B.beatRate(s,player)
 return {...display,[role]:{...display[role],beats,tempo:player.tempo}}
}
function music(display){
 if(!audio||!cfg.sound||phase!=='play'||s.win||B.cinematic(s)){stopMusic();return}
 if(!scoreBus){scoreBus=audio.createGain();scoreBus.connect(vol)}
 const p=display[role],rate=B.beatRate(s,p),sipping=role==='m'&&(p.latched||p.meal)
 if(!sipping)stopHeart()
 scoreBus.gain.value=!cfg.music?0:sipping?.62:1
 // Schedule eighth notes ahead in Web Audio. Derive each onset from a
 // numbered beat, so dropped frames and changing tempo cannot accumulate drift.
 const position=p.beats-display.pre*rate,latency=clamp(audio.outputLatency||0,0,.075)
 nextNote=Math.max(nextNote,Math.ceil((position-.075*rate)*2))
 while(nextNote/2<=position+(.105+latency)*rate){
  const delay=Math.max(0,(nextNote/2-position)/rate-latency)
  scoreNote(nextNote,delay,p.tempo)
  if(sipping&&nextNote%4===0&&nextNote/4>=p.firstPulse)heartbeatCue(nextNote/4,delay)
  nextNote++
 }
}
function scoreNote(beat,delay,tempo){
 const intense=s.collapse!=null
 beat=(beat%64+64)%64 // Count-in notes precede beat zero of the four-phrase loop.
 const play=(f,d,type,gain,end)=>tone(f,d/tempo,type,gain,end,delay,scoreBus)
 const drum=(d,from,to,gain)=>noise(d/tempo,from,to,gain,delay,scoreBus)
 if(cfg.music){
  const step=beat%16,zone=training?0:Math.min(2,s.h.stage)
  // A full kick on 1 and 3 and a lighter backbeat on 2 and 4 in both tracks.
  if(step%4===0)play(intense?148:120,.18,'sine',step%8===0?.9:.76,intense?36:40)
  if(intense){
   const root=[82.41,65.41,98,73.42][Math.floor(beat/16)%4]
   const riff=[4,0,6,4,8,6,0,4,6,0,8,9,8,6,4,3][step]
   if(riff)play(root*riff,.185,'triangle',.22)
   play(root*(step%4===3?2:1),.21,'triangle',.34)
   if([3,6,10,14].includes(step))play(148,.14,'sine',.39,36)
   if(step%4===2)drum(.15,3400,480,.39)
   drum(.042,8000,5900,step%2?.12:.07)
  }else{
   const root=[98,77.78,65.405,73.42][Math.floor(beat/16)%4],n=[196,185,196,185,155.56,130.81,0,0,0,0,0,0,196,0,293.66,0][step]
   if(n)play(n*(zone===2?2:1),.19,'triangle',.16)
   if(step%4===0||step===10)play(root,.37,'triangle',.25,root*.98)
   if(step===10&&zone>0)play(120,.14,'sine',.31,40)
   if(step%4===2)drum(.12,2500,760,.24)
   if(step%2===1||zone>0)drum(.061,8000,6300,.095)
   if(zone===2&&step%2===0)play(root*(step%4===0?3:4),.14,'triangle',.13)
  }
 }
 if(role==='h'&&B.dis(s.h,s.m)<4&&!s.m.latched)tone(338,.18,'triangle',.12,370,delay)
}
function choose(r){role=r;for(let [id,v] of [['man','h'],['mos','m']]){$(id).classList.toggle('chosen',v===role);$(id).setAttribute('aria-pressed',v===role)}tone(r==='h'?160:430,.12,'triangle',.6,r==='h'?270:650)}
function renderChoices(){
 $('matchLabel').textContent=levels[cfg.level]
 for(let b of document.querySelectorAll('[data-level]'))b.setAttribute('aria-pressed',+b.dataset.level===cfg.level)
}
function popover(open=false){
 show('matchMenu',open)
 $('match').setAttribute('aria-expanded',open)
}
click('match',()=>popover($('matchMenu').hidden))
document.addEventListener('click',e=>{
 if(!e.target.closest('#match,#matchMenu'))popover()
})
let menuButtons,menuIndex,practiceSelected=false
function highlightMenu(index){
 if(index===menuIndex||index<0)return
 menuButtons[menuIndex]?.classList.remove('current')
 menuIndex=index
 menuButtons[index].classList.add('current')
 tone(465,.045,'triangle',.14,595)
}
function modes(open,focus=true){
 show('mainMenu',!open);show('modeMenu',open)
 const menu=$(open?'modeMenu':'mainMenu')
 menuButtons=[...menu.querySelectorAll('button:enabled')]
 menuIndex=0
 menuButtons.forEach((b,i)=>b.classList.toggle('current',i===0))
 if(focus)menuButtons[0].focus({preventScroll:true})
}
for(const menu of document.querySelectorAll('.titleMenu')){
 menu.addEventListener('pointerdown',unlock)
 for(const b of menu.querySelectorAll('button:enabled')){
  b.onpointerenter=b.onfocus=()=>highlightMenu(menuButtons.indexOf(b))
 }
}
modes(false,false)
function showTitle(returnToMenu=false){
 popover()
 show('selectScreen',false);show('titleScreen')
 if(!returnToMenu)modes(false,false)
 else menuButtons[menuIndex].focus({preventScroll:true})
}
function selectSide(practice){
 practiceSelected=practice
 if(practice&&!$('modeMenu').hidden)modes(false,false)
 highlightMenu(menuButtons.indexOf($(practice?'practice':'aiMatch')))
 show('titleScreen',false);show('selectScreen')
 $('modeLabel').textContent=practice?'훈련장':'AI 대전'
 $('playLabel').textContent=practice?'훈련 시작':'대전 시작'
 show('match',!practice)
 popover()
 if(!preview)refreshPortraits()
 tone(260,.12,'triangle',.3,460)
}
function menuKey(e){
 if(e.ctrlKey||e.metaKey||e.altKey)return
 const key=e.code,title=!$('titleScreen').hidden
 if(key==='Escape'){
  if(!$('matchMenu').hidden){popover();$('match').focus()}
  else if(!title)showTitle(true)
  else if(!$('modeMenu').hidden)modes(false)
  return
 }
 if(key==='KeyH'){help();return}
 if(key==='KeyP'){friends();return}
 if(key==='KeyT'){if(title)selectSide(true);else play(true);return}
 if(title){
  if(['ArrowUp','ArrowDown','KeyW','KeyS'].includes(key)){
   e.preventDefault()
   const step=key==='ArrowUp'||key==='KeyW'?-1:1
   menuButtons[(menuIndex+step+menuButtons.length)%menuButtons.length].focus({preventScroll:true})
  }else if((key==='Enter'||key==='Space')&&!e.target.closest('.titleTools')){
   e.preventDefault();menuButtons[menuIndex].click()
  }
 }else if(key==='ArrowLeft'||key==='ArrowRight'){
  e.preventDefault();popover();document.activeElement.blur();choose(key==='ArrowLeft'?'h':'m')
 }else if(key==='Enter'&&!e.target.matches('input,select,button')){
  e.preventDefault();$('play').click()
 }
}
$('home').classList.toggle('steady',cfg.steady)
click('startMatch',()=>modes(true))
click('backModes',()=>modes(false))
click('aiMatch',()=>selectSide(false))
click('practice',()=>selectSide(true))
click('backTitle',()=>showTitle(true))
click('play',()=>play(practiceSelected))
let preview
function refreshPortraits(){
 try{
  preview?.dispose()
  preview=portraits(cfg)
  preview($('manLook'),'h');preview($('mosLook'),'m')
 }catch(error){console.error(error);preview=null}
}
function customize(){
 if(!preview)refreshPortraits()
 let side=role,rotation=0
 const names={skin:'피부',kit:'운동복',hair:'머리',wing:'배',eyes:'눈',membrane:'날개'}
 dialog('캐릭터 꾸미기','<div id="studio"><canvas id="model" width="620" height="620" aria-label="드래그해서 회전"></canvas><div><div class="styleTabs"><button id="humanTab">헬창</button><button id="bugTab">모기</button></div><div id="colors"></div><div id="accessories" class="styleTabs" aria-label="액세서리"></div><p>드래그로 회전 · 자동 저장</p></div></div><div class="flex"><button class="secondary" id="defaults">기본 외형</button><button class="primary" id="done">완료</button></div>')
 const gearKey=()=>side==='h'?'gear':'crest'
 const canvas=$('model'),keys=()=>side==='h'?['skin','kit','hair']:['wing','eyes','membrane']
 function paint(){
  $('humanTab').setAttribute('aria-pressed',side==='h');$('bugTab').setAttribute('aria-pressed',side==='m')
  const gear=gearKey()
  html('colors',keys().map(k=>'<div class="swatches">'+names[k]+(k==='kit'&&cfg.kit===4?' · NOGEAR':'')+'<div>'+palette[k].map((c,i)=>{
   const label=k==='kit'&&i===4?'NOGEAR':names[k]+' '+(i+1)
   return '<button aria-label="'+label+'" title="'+label+'" style="--color:#'+c.toString(16).padStart(6,'0')+'" data-key="'+k+'" data-idx="'+i+'" aria-pressed="'+(i===cfg[k])+'"></button>'
  }).join('')+'</div></div>').join(''))
  html('accessories',accessories[gear].map((name,i)=>'<button data-key="'+gear+'" data-idx="'+i+'" aria-pressed="'+(cfg[gear]===i)+'">'+name+'</button>').join(''))
  preview?.(canvas,side,rotation)
 }
 function update(){save();refreshPortraits();paint()}
 $('colors').onclick=$('accessories').onclick=e=>{
  const b=e.target.closest('button')
  if(b){cfg[b.dataset.key]=Number(b.dataset.idx);update()}
 }
 click('defaults',()=>{for(const key of [...keys(),gearKey()])cfg[key]=0;update()})
 click('humanTab',()=>{side='h';rotation=0;paint()})
 click('bugTab',()=>{side='m';rotation=0;paint()})
 click('done',closeDialog)
 let x=0
 canvas.onpointerdown=e=>{x=e.clientX;canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{
  if(!canvas.hasPointerCapture(e.pointerId))return
  rotation+=(e.clientX-x)*.015;x=e.clientX;preview?.(canvas,side,rotation)
 }
 paint()
}
click('dress',customize);click('custom',customize)
click('man',()=>choose('h'));click('mos',()=>choose('m'))
for(let b of document.querySelectorAll('[data-level]'))b.onclick=()=>{cfg.level=+b.dataset.level;renderChoices();save();tone(380+cfg.level*120)}
renderChoices()
click('sound',()=>{cfg.sound=!cfg.sound;unlock();save();soundIcon();tone(640)})
click('full',()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>{})})
let dialogOpener
function dialog(title,content){
 dialogOpener=document.activeElement
 html('dialog','<div class="miniBrand" role="img" aria-label="BULKER SUCKER"></div><h2 id="dialogTitle">'+title+'</h2>'+content)
 $('home').inert=$('pause').inert=true
 show('shade');$('shade').firstElementChild.scrollTop=0
 $('close').focus({preventScroll:true})
}
function closeDialog(){
 show('shade',false);$('dialog')._v=null;$('home').inert=$('pause').inert=false
 dialogOpener?.focus({preventScroll:true});dialogOpener=null
}
$('home').addEventListener('click',e=>{if(e.detail>0&&e.target.closest('button')===document.activeElement)document.activeElement.blur()})
click('close',closeDialog);$('shade').onclick=e=>{if(e.target===$('shade'))closeDialog()}
function help(){
 const pairs=items=>items.map(([key,desc])=>'<div class="binding"><kbd>'+key+'</kbd><span>'+desc+'</span></div>').join('')
 const lifter=pairs([['E','운동 시작 · 종료'],['좌클릭 / C','박수 · 장풍'],['Shift','몸에 붙은 모기 전부 밀쳐내기'],['Q','물건 집기'],['좌클릭','물건을 든 채 꾹 눌렀다 놓아 투척'],['Space','운동 중 1박에 누르고 3박에 떼기'],['Space','기본 점프 · 스쿼트 10회 후 충전 점프'],['Space ×2','광배 비행 시작 · 취소'],['Ctrl','지상에서 누르는 동안 수그리기'],['Space / Ctrl','비행 중 상승 · 하강']])
 const bug=pairs([['1','흡혈 모드'],['Space','흡혈 중 1박과 3박에 한 번씩 누르기'],['좌클릭','흡혈 · 이탈 / 총기 발사'],['우클릭 유지','총기 조준'],['2~4 / 휠','무기 전환'],['R','재장전'],['F','증강 선택 · 영혼 '+B.soulCost+'개'],['Space / Ctrl','상승 · 하강'],['Shift','시선 또는 이동 방향으로 대시'],['E','자식 생성 · HP '+B.birthCost],['Q','전술 지도 · 이동 / 장비 관리']])
 dialog('조작법',`<p class="rules">시간제한 없이 상대의 체력을 0으로 만들면 승리합니다. 헬창은 ${B.startingHP} HP, 모기는 12 HP로 시작합니다.</p>
 <div class="commonKeys">${pairs([['WASD','이동'],['마우스 / 방향키','시점'],['Esc','메뉴'],['G','훈련장 보너스']])}</div>
 <div class="guide">
 <section><h3>헬창</h3>${lifter}<details><summary>운동과 스킬 성장</summary>
 <p><em>운동</em>　기구에 조준하고 E를 누르세요. 팔·등은 당기기 시작할 때, 가슴·하체·어깨는 밀기 시작할 때 Space를 꾹 누르고 힘을 뺄 때 떼세요. 4/4박자 음악의 1박에 누르고 3박에 떼면 성공입니다. 두 번의 판정에서 노란색 중심에 맞힌 횟수에 따라 현재·최대 체력이 4, 7, 10씩 오릅니다.</p>
 <p><em>피로</em>　박자를 놓치거나 계속 운동하면 내 음악과 동작이 함께 느려집니다. 모든 운동이 같은 속도를 공유합니다. 운동을 멈추고 1초가 지나면 서서히 회복됩니다. 흡혈 중에는 판정 범위가 좁아집니다. 마우스로 시선을 움직이고 V로 자세를 확인하세요.</p>
 <p><em>물린 부위</em>　빼앗긴 피에 비례해 물린 곳이 부풀고 해당 능력이 경기 내내 최대 30% 감소합니다. 팔은 박수·장풍 피해, 가슴은 떨쳐내기 재사용 속도, 어깨는 투척 피해, 등은 비행 시간, 하체는 이동·도약 및 착지 공격에 영향을 받습니다.</p>
 <p><em>전신 진화</em>　운동한 부위가 성공할 때마다 굵어지며, 운동 종류에 상관없이 누적 140회까지 20회마다 몸 전체가 커집니다. 네 번째 진화인 누적 80회에 천장과 벽이 차례로 무너집니다. 부위별 능력은 각 10·20·30회에 해금됩니다.</p>
 <p><em>야외 운동</em>　빈손 E는 푸쉬업입니다. 자기 키 이상이고 손이 닿는 높이의 건물 앞에서 E를 누르면 옥상 모서리로 풀업합니다. Q로 물건을 들고 F는 컬, R은 숄더프레스입니다. 나무나 전봇대를 뽑아 들면 E로 스쿼트를 합니다. 운동 중 E로 중단하고 V로 자세를 확인하세요.</p>
 <p><em>팔</em>　기본 박수 사거리는 1.4m입니다. 팔 운동 10·20·30회마다 장풍 기본 사거리가 8·10·12m로 늘며 시전 시간은 0.13·0.27·0.40초입니다. 키가 커지면 사거리도 함께 늘어납니다. 장풍은 모기의 이동을 방해하지 않습니다. 공격 키를 길게 누르면 이동 중에도 반복 공격합니다.</p>
 <p><em>가슴</em>　Shift로 붙은 모기를 전부 털어 최대 ${B.shakeDistance}m 밀어냅니다. 피해는 없습니다. 처음에는 3초간 제자리에서 몸을 털고, 벤치프레스 10회부터 즉시 발동합니다. 20회부터 0.5초, 30회부터 1초 동안 모기를 기절시킵니다. 재사용 대기시간은 0·10·20·30회에 각각 6·6·5·4초입니다.</p>
 <p><em>어깨</em>　처음엔 안전콘과 타이어를 들 수 있습니다. 숄더프레스 10회에 드럼통과 벤치, 20회에 자판기·스쿠터·자동차, 30회에 대형 쓰레기통과 블록이 열립니다. 물건을 든 채 좌클릭을 오래 누를수록 속도·피해·넉백이 커지고, 덤벨 컬 30회부터 직선으로 날아갑니다.</p>
 <p><em>거리 전투</em>　박수·장풍·투척은 행인에게도 피해를 줍니다. 헬스장을 무너뜨릴 만큼 커지면 걸어서 가로등을 부술 수 있습니다. 나무·전봇대·벤치는 창처럼 앞으로 던집니다. 던진 물건은 찌그러진 채 남고 다시 집을 수 있습니다. 드럼통은 첫 충돌 시 반경 3.5m 안에 최대 5 피해를 주며 모기와 행인을 밀어냅니다. 충전해도 폭발 피해는 늘지 않습니다.</p>
 <p><em>등과 하체</em>　등 운동 10·20·30회에 비행 시간이 1.5·3·5초로 늘어납니다. 착지하면 게이지가 다시 차고 비행을 멈춰도 잔량은 유지됩니다. Space로 상승하고 Ctrl로 하강합니다. 처음에는 Space로 기본 점프만 가능합니다. 스쿼트 10회부터 Space를 길게 눌렀다 떼면 충전 점프가 발동합니다. 20% 이상 충전하면 착지할 때 주변의 모기와 행인이 피해를 받습니다. 충전 점프를 해금하기 전에도 ${B.heavyDrop}m 이상 떨어지면 주변에 착지 피해를 줍니다. 낙하 높이에 따라 피해와 범위가 커지며 헬창에게 붙은 모기는 제외됩니다. 위를 보면 더 높이 뜁니다. 운동 중 V로 시점을 전환합니다.</p>
 </details></section>
 <section><h3>모기</h3>${bug}<details><summary>흡혈과 자식모기 지휘</summary>
 <p><em>비행</em>　시간 제한 없이 날 수 있습니다. W로 위아래 시선을 따라 날고 S로 반대 방향으로 이동합니다. Shift만 누르면 바라보는 방향으로, 이동 중에는 진행 방향으로 대시합니다.</p>
 <p><em>흡혈</em>　${B.biteRange}m 안에서 대상을 조준하세요. 음악의 1박과 3박에 심장이 울릴 때마다 Space를 한 번씩 누르세요. 박자를 놓치면 내 음악만 느려집니다. 박자를 맞히거나 흡혈을 쉬면 속도가 회복됩니다. 한 박자에 PERFECT는 5 HP, GOOD은 3 HP, MISS는 0 HP입니다. 행인은 25%만 얻습니다. 행인 한 명에게서 최대 5 HP를 얻을 수 있습니다.</p>
 <p><em>체력</em>　얻은 피만큼 배가 커지고 현재 HP와 최대 HP가 늘어납니다. 체력 바 한 겹은 50 HP입니다. E로 자식을 낳으면 현재 HP 8이 줄어듭니다. 사용 후 HP가 1 이상 남아야 합니다. 훈련장에서는 G로 HP를 120 얻고, K로 자식 한 마리가 죽는 상황을 연습할 수 있습니다.</p>
 <p><em>영혼과 증강</em>　자식이 죽으면 그 자리에 붉은 영혼이 생겨 본체로 돌아옵니다. 도착한 영혼 1개로 F를 눌러 증강 하나를 고르세요. 여러 개를 모아 두어도 됩니다. 선택 중에도 대전은 계속됩니다. 첫 증강에서 총을 고르세요. 이후 총기 추가, 성능 강화, 자식 생성 대기 시간 단축이 가능합니다. 헬창과 행인의 머리에 총알을 맞히면 피해가 2배입니다. 휠을 올리면 작은 번호로, 내리면 큰 번호로 바뀝니다. R로 재장전하세요.</p>
 <p><em>자식 모기</em>　최대 16마리까지 본체를 따라다닙니다. 본체와 같은 대상을 흡혈합니다. 총을 든 자식은 본체의 사격을 따라 하지만 행인은 쏘지 않습니다. 자식들이 흡혈한 피는 1 HP마다 빨간 방울 하나가 됩니다. 방울 하나가 본체에 도착할 때마다 현재 HP와 최대 HP가 1씩 늘어납니다.</p>
 <p><em>전술 지도</em>　Q를 누르고 본체를 선택한 뒤 목적지를 좌클릭하세요. 지도를 닫아도 이동하며 직접 조작하면 멈춥니다. 자식 번호를 선택한 뒤 본체를 누르면 따라옵니다. Shift로 여러 자식을 선택할 수 있습니다.</p>
 <p><em>자식 지휘</em>　자식을 선택하고 헬창이나 행인을 좌클릭하면 쫓아가 흡혈합니다. 지면을 누르면 그곳에서 대기하며 총이 있으면 시야 안의 헬창만 사격합니다.</p>
 <p><em>갑각 갑옷</em>　첫 총기 선택 후 증강에 등장합니다. 한 벌당 피해 ${B.armorHP}을 흡수하고 부서집니다. 첫 갑옷은 본체가 입고 여분은 보관합니다. Q 지도에서 자식을 선택해 지급하거나 회수하세요. 남은 내구도는 유지되며 자식이 죽으면 입고 있던 갑옷도 사라집니다.</p>
 <p><em>총 지급</em>　자식 한 마리를 선택하고 총 이름을 누르세요. 본체는 넘긴 총을 쓸 수 없습니다. 살아 있는 자식에게서 회수하면 남은 탄도 돌아옵니다. 자식이 쓰러지면 들고 있던 총도 사라집니다. 자식은 스스로 재장전합니다.</p>
 <p><em>CCTV</em>　본체나 자식이 15m 안에서 헬창을 보면 위치가 공유됩니다. CCTV 번호로 시점을 바꾸고 화면을 드래그해 둘러보세요. 자식모기는 15m 안에서 헬창이 보이면 뒤에 있어도 돌아봅니다. 벽과 엄폐물로 완전히 가려지면 추적이 풀립니다.</p>
 </details></section></div>`)
 for(let d of $('dialog').querySelectorAll('details'))d.ontoggle=()=>{if(d.open)d.scrollIntoView({block:'nearest'})}
}
click('help',help);click('controls',help)
click('options',()=>{dialog('설정',`<label class="row">마우스 감도<input type="range" id="sense" min=".25" max="2.5" step=".05" value="${cfg.sense}"></label>`+[['sound','전체 소리'],['music','배경 음악'],['assist','색각 보조 · 타이밍 구간 무늬'],['steady','화면 흔들림 줄이기'],['lite','저사양 모드 · 해상도와 이펙트 줄이기']].map(([k,v])=>'<label class="row">'+v+'<input type="checkbox" id="cfg'+k+'" '+(cfg[k]?'checked':'')+'></label>').join(''));$('sense').oninput=e=>{cfg.sense=+e.target.value;save()};for(let k of ['sound','music','assist','steady','lite'])$('cfg'+k).onchange=e=>{cfg[k]=e.target.checked;if(k==='lite'){render?.dispose();render=null;renderKey='';if(preview)refreshPortraits()}unlock();soundIcon();save()}})
function lock(){lockTime=performance.now();try{$('arena').requestPointerLock()?.catch(()=>{})}catch{}}
function release(){if(document.pointerLockElement)document.exitPointerLock()}
let mouseYaw=0,mousePitch=0,lastSpace=-Infinity,press=null,shown=null,prior=null,arrived=0
function clean(){mouseYaw=mousePitch=0;held={};acts=role==='h'&&s?.h.casts.throw?['cancelThrow']:[];cmd=null;drag=null;lastSpace=-Infinity;press=shown=prior=null}
function rememberAim(){
let p=shown||{yaw,pitch}
press={yaw:p.yaw,pitch:p.pitch}
if(role==='m')press.site=p.site||null
if(!net&&p.ray){press.ray=p.ray;press.start=p.start;press.hit=p.hit}
}
// Only positions are interpolated. Mouse yaw and pitch are sampled on every draw.
function snapshot(state){
let {h,m,t}=state
let sample=p=>({x:p.x,y:p.y,z:p.z,id:p.id,a:p.a,u:p.u,meal:p.meal,approach:p.approach,latched:p.latched})
return {pre:state.pre,people:state.people.map(sample),h:{...sample(h),ex:h.ex,beats:h.beats,air:h.air,crouch:h.crouch||0,pace:h.pace||0,stride:h.stride||0,advance:h.advance||0,side:h.side||0,motions:{...h.motions}},m:sample(m),shots:state.shots.map(sample),kids:state.kids.map(sample),drops:state.drops.map(sample),t}
}
function present(state,f){
if(prior&&state.pre>0&&prior.pre>=state.pre)return {...state,pre:prior.pre+(state.pre-prior.pre)*f}
if(!prior||state.pre>0||state.win||state.t<=prior.t||f>=1)return state
function mix(p,q){
if(!q||B.dist(p,q)>1.55||p.latched!==q.latched||p.meal!==q.meal)return p
let r={...p}
for(let key of ['x','y','z'])r[key]=q[key]+(p[key]-q[key])*f
if(p.meal)r.approach=q.approach+B.wrap(p.approach-q.approach)*f
if(p.u!=null){r.a=q.a+B.wrap(p.a-q.a)*f;r.u=q.u+(p.u-q.u)*f}
if(p.ex>=0&&q.ex===p.ex)r.beats=q.beats+(p.beats-q.beats)*f
if(q.air>0&&p.air>0)r.air=q.air+(p.air-q.air)*f
if(p.casts){
r.casts={}
for(let name in p.casts){let c=p.casts[name];r.casts[name]={...c,left:Math.min(c.total,c.left+1-f)}}
}
if(q.motions){
for(let name of ['pace','stride','advance','side','crouch'])r[name]=q[name]+((p[name]||0)-q[name])*f
r.motions={...p.motions}
for(let name in q.motions)if(q.motions[name]>=(p.motions[name]||0))r.motions[name]=q.motions[name]+((p.motions[name]||0)-q.motions[name])*f
}
return r
}
function group(items,priorItems){return items.length?items.map(p=>mix(p,priorItems.find(q=>q.id===p.id))):items}
return {...state,people:group(state.people,prior.people),drops:group(state.drops,prior.drops),kids:group(state.kids,prior.kids),shots:group(state.shots,prior.shots),h:mix(state.h,prior.h),m:mix(state.m,prior.m),t:prior.t+(state.t-prior.t)*f}
}
function init(st){
$('again').disabled=false;html('again','재대결')
popover();show("shop",false)
monitor();stopMusic();observe=false;soulsReceived=0;lastDing=lastKill=-Infinity;s=st;training=s.train;lastCount=-1;finishAt=0;damageLabels.length=0;gradeUntil=0;show('judgement',false);html('notice','');$('impact').textContent='';html('record','');commanded=false;phase='play';noted=s.eid;noticeUntil=0;hurt=0;seenHp=s[role].hp;acc=0;pitch=-.045;yaw=s[role].a;clean();selection=[];tac=false;show('map',false);show('hud');$('hud').className=role+(cfg.steady?' steady':'');for(let x of ['home','wait','end','pause','shade'])show(x,false)
try{loadWorld(st.look)}catch(error){console.error(error);home();dialog('3D 화면을 열 수 없습니다','<p>Chrome 또는 Edge에서 하드웨어 가속과 WebGL 사용을 켠 뒤 다시 열어 주세요.</p>');return}
tone(260,.3,'triangle',.65,520);last=performance.now()
}
function play(practice=false){unlock();net=null;init(B.start(undefined,practice,cfg.level));if(phase==='play')lock()}
function home(){
stopMusic()
if(net){let n=net;net=null;stopStream(n,true)}
$('home').inert=false
phase='home';show('shop',false);release();clean();monitor();tac=false;for(let x of ['hud','pause','end','wait','shade'])show(x,false);show('home');showTitle();$('arena').style.visibility='hidden'
}
function pause(){if(phase!=='play'||s.win)return;phase='pause';stopMusic();clean();release();show('pause');html('pauseTitle',net?'대전 메뉴':'일시 정지');html('pauseMsg',net?'친구 대전은 메뉴를 열어도 계속 진행됩니다.':'계속하려면 아래 버튼을 누르세요.')}
function resume(){if(phase!=='pause')return;phase='play';show('pause',false);if(!tac)lock();last=performance.now()}
click('resume',resume);click('quit',home);click('lobby',home);click('cancel',cancelRoom)
function finish(){
if(phase==='end')return
phase='end';show('shop',false);monitor();tac=false;release();clean();show('hud',false);show('end');show('pause',false);closeDialog()
let me=s[role],won=s.win===role;html('result',s.win==='draw'?'무승부':won?'승리!':'패배');$('result').style.color=won?'#ffdc39':'#fff'
recordResult(won);html('stats',[['진영 / 상대',nameOf(role)+' · '+(net?'친구 대전':training?'훈련':'AI '+levels[s.bot.level])],['경기 시간',time(s.t)],['남은 체력',Math.ceil(me.hp-1e-7)+' / '+Math.ceil(me.max-1e-7)],['가한 피해',Math.round(me.dmg)],['헬창 운동 / 최고 연속 성공',s.h.rep.reduce((a,b)=>a+b,0)+'회 / '+s.h.record+'회'],['PERFECT 판정',s.h.perfect+'회'],['모기 누적 흡혈',Math.floor(s.m.blood+1e-7)+' · 증강 '+s.m.round+'회']].map(([a,b])=>'<div class="row">'+a+'<b>'+b+'</b></div>').join(''))
tone(won?330:294,.55,'triangle',.7,won?660:98)
}
click('again',()=>{
 if(!net)return play(training)
 if(net.closed){cancelRoom();friends();return}
 net.again=true
 if(net.ready)net.socket.send(JSON.stringify({op:'again'}))
 html('again','친구 응답 대기 중')
 $('again').disabled=true
})
let cameraId=0,pan=null,observe=false
function monitor(id=null){
 let kid=id&&s?.kids.find(p=>p.id===id&&p.hp>0)
 cameraId=kid?kid.id:0;pan=null
 const display=tac&&id!==null
 show('surveillance',display)
 const canvas=$('arena')
 if(display){
  if(canvas.parentNode!==$('lens'))$('lens').prepend(canvas)
 }else if(canvas.parentNode===$('lens'))document.body.prepend(canvas)
}
function updateCamera(){
 if(!tac)return
 if(cameraId&&!s.kids.some(p=>p.id===cameraId))monitor(s.kids.find(p=>selection.includes(p.id))?.id||0)
}
function tactical(){
 tac=!tac;show('map',tac);$('hud').classList.toggle('mapping',tac)
 acts=acts.filter(a=>/^(buy|give|recall|reload|armor|unarmor)/.test(a));held.left=held.right=false;press=null;drag=null
 if(tac){
 held={};release();radarPins.clear();mapRadius=s.r;mapTime=performance.now()
 selection=[0];monitor(0);drawMap(s,mapTime)}
 else{monitor();mapFrame=null;lock()}
}
$('channels').onclick=e=>{
 const b=e.target.closest('button')
 if(tac&&b){monitor(Number(b.dataset.cam));drawMap()}
}
click('camReset',()=>{if(tac&&cameraId)cmd={ids:[cameraId],mode:'auto'}})
$('lens').onpointerdown=e=>{
 const p=cameraId?s.kids.find(p=>p.id===cameraId):s.m
 if(!p||p.latched||p.meal||p.lifterAim||e.button!==0||!tac)return
 pan={...(cameraId?B.scoutAim(p):{yaw,pitch}),x:e.clientX,y:e.clientY,id:e.pointerId}
 $('lens').setPointerCapture(e.pointerId)
}
$('lens').onpointermove=e=>{
 if(!pan||pan.id!==e.pointerId||!tac)return
 let speed=3.4/$('lens').clientWidth
 if(!cameraId){yaw=pan.yaw+(e.clientX-pan.x)*speed;pitch=clamp(pan.pitch-(e.clientY-pan.y)*speed,-1.4,1.4);return}
 cmd={ids:[cameraId],mode:'look',x:pan.yaw+(e.clientX-pan.x)*speed,z:clamp(pan.pitch-(e.clientY-pan.y)*speed,-1.4,1.4)}
}
$('lens').onlostpointercapture=()=>{pan=null}
function cameraUI(eyes,s){
 const p=s.kids.find(p=>p.id===cameraId)||s.m,main=p===s.m
 html('channels',[s.m,...s.kids].map(k=>'<button data-cam="'+(k.id||0)+'" aria-pressed="'+(k===p)+'" data-found="'+eyes.includes(k)+'">'+(k.id||'본체')+'</button>').join(''))
 html('camNumber',main?'본체':'CAM '+String(p.id).padStart(2,'0'))
 html('camRange',eyes.includes(p)?'헬창 포착　'+B.dist(p,B.lockPoint(s,'m')).toFixed(1)+' m':'시야 내 목표 없음')
 const state=p.latched||p.meal?'흡혈 중':p.stun?'기절':main?p.destination?'이동 중':'직접 조작':({follow:'본체 따라가기',bite:'흡혈 접근',guard:p.gun?'경계 사격':'위치 대기',post:'배치 중'})[p.mode]||'대기'
 const gun=main?s.m.guns[s.m.slot]:p.gun
 const arm=gun?B.guns[gun].name+' '+(s.m.loading[gun]?'장전 중':s.m.ammo[gun]+'발'):main?'흡혈':'비무장'
 html('camState',state+' · '+arm)
 html('camHealth',(p.armor?'<span class="armorHP">갑옷 '+Math.ceil(p.armor)+'</span>　':'')+'HP '+Math.ceil(p.hp)+' / '+Math.ceil(p.max))
 if(p.lifterAim||p.latched||p.meal)pan=null
 html('camHint',p.latched||p.meal?'흡혈 중에는 시선 고정':p.lifterAim?'헬창 방향 · 자동 시선 고정':p.watchYaw!=null?'수동 시선　·　드래그로 회전':'화면을 드래그해 둘러보세요')
 show('camReset',!main);$('camReset').disabled=!!(p.latched||p.meal||p.lifterAim)
 $('intel').classList.toggle('found',!!eyes.length)
 html('intel',eyes.length?'헬창 발견　·　'+(eyes.length>5?eyes.length+'곳에서 포착':eyes.map(k=>k===s.m?'본체':k.id+'번').join(' / ')):'헬창 미발견　·　15m 안에서 시야를 확보하세요')
}
const cardArt={
 armor:'M50 4 59 10 77 14 74 31Q70 46 50 56 30 46 26 31L23 14 41 10Z M50 12V47Q66 38 67 21Z',
 1:'M12 25h18l6-4h39v16H50l4 18H42l-5-18h-6l-3 14H17l4-14h-9z M75 26h19v6H75 M45 21v-6h12v6 M64 37v6',
 2:'M5 41l23-14h24v9H33L10 53z M36 36l-5 10h11l4-10 M51 27h45v5H52 M59 33v7h24v-7 M65 33v6m6-6v6m6-6v6 M90 27v-5',
 3:'M4 31h51v9H23L6 49z M36 40l-3 10h8l4-10 M55 32h41v4H55 M42 30v-6m6 0v6 M28 17h28l8-3v13l-8-3H28z M70 37l6 13 M88 32v-5',
 quick:'M29 18a23 23 0 1 1-2 21 M13 13l16 5 5-15 M50 14v17l12 7',
 brood:'M42 25C19 0 3 13 25 27l17 6 M58 25C81 0 97 13 75 27l-17 6 M50 17q-14 16 0 36 14-20 0-36z M40 39l-12 8 M60 39l12 8 M46 21l-6-10m14 10 6-10',
 power:'M50 5L35 24v25h30V24z M35 25h30 M35 42h30 M30 12l-9-7 M70 12l9-7 M27 24H14 M73 24h13',
 rapid:'M13 20h16 M7 30h18 M13 40h16 M34 12l18 18-18 18 M51 12l18 18-18 18 M68 12l18 18-18 18',
 frost:'M50 5v50 M28 17l44 26 M28 43l44-26 M42 10l8 7 8-7 M42 50l8-7 8 7 M28 26l11-2-4-11 M65 47l-4-11 11-2 M28 34l11 2-4 11 M65 13l-4 11 11 2'
}
let draftRound=0,soulsReceived=0,lastDing=-Infinity,lastKill=-Infinity
function shopping(){return !$('shop').hidden}
function shopPrice(m){
 html('price','영혼 '+m.souls+'개 보유　·　선택 시 '+B.soulCost+'개 사용　·　대전 계속 진행 중')
}
function openShop(){
 const m=s.m
 if(s.win||acts.some(a=>a.startsWith('buy')))return
 if(!B.canAugment(m)){
  notify(s.drops.some(d=>d.kind==='soul')?'영혼이 도착하면 증강을 선택할 수 있어요':'자식이 죽으면 돌아오는 영혼 1개가 필요해요',performance.now())
  return
 }
 draftRound=m.round
 clean();show('shop');release()
 shopPrice(m)
 html('cards',m.offers.map((key,i)=>{
  const gun=typeof key==='number',card=gun?B.guns[key]:B.upgrades[key]
  const desc=key==='brood'?'자식 생성 대기 시간 '+B.birthDelay(m)+'초 → '+(B.birthDelay(m)-1)+'초':card.desc
  const label=gun?'새 무기　·　'+card.range+' m':key==='armor'?'방어구　·　본체 / 자식':key==='brood'?'자식 생성':'총기 강화'
  const stats=gun?'<span>피해 '+card.damage+(card.pellets>1?' × '+card.pellets:'')+' · 탄창 '+card.capacity+'발<br>재장전 '+card.reload+'초</span>':''
  return '<button data-card="'+i+'"><small>'+label+'</small><svg aria-hidden="true" viewBox="0 0 100 60"><path d="'+cardArt[key]+'"/></svg><b>'+card.name+'</b><p>'+desc+stats+'</p><kbd>'+(i+1)+'</kbd></button>'
 }).join(''))
 $('cards').firstElementChild.focus({preventScroll:true})
}
function closeShop(idx){
 if(!shopping())return
 if(Number.isInteger(idx)&&!B.canAugment(s.m)){shopPrice(s.m);tone(132,.12);return}
 show('shop',false);clean()
 if(Number.isInteger(idx))acts.push('buy'+idx+':'+draftRound)
 last=performance.now()
 if(phase==='play'&&!s.win)lock()
}
click('skip',()=>closeShop())
$('cards').onclick=e=>{const b=e.target.closest('[data-card]');if(b)closeShop(+b.dataset.card)}
let wheelAt=-Infinity,wheelDir=0
addEventListener('wheel',e=>{
 if(phase!=='play'||role!=='m'||s.pre||s.win||tac||shopping()||!e.deltaY)return
 e.preventDefault()
 const dir=Math.sign(e.deltaY)
 if(dir===wheelDir&&e.timeStamp-wheelAt<65&&Math.abs(e.deltaY)<50)return
 wheelDir=dir;wheelAt=e.timeStamp;acts.push(dir<0?'prev':'next')
},{passive:false})
const keys={ArrowLeft:'lookLeft',ArrowRight:'lookRight',ArrowUp:'lookUp',ArrowDown:'lookDown',KeyC:'c',KeyW:'w',KeyA:'a',KeyS:'s',KeyD:'d',KeyE:'e',KeyQ:'q',Space:'space',ShiftLeft:'shift',ShiftRight:'shift',ControlLeft:'ctrl',ControlRight:'ctrl'}
addEventListener('keydown',e=>{
if(!e.repeat)unlock()
if(shopping()){
 if(e.ctrlKey&&['KeyR','KeyF'].includes(e.code))e.preventDefault()
 if(e.code==='Tab'){
  const cards=$('cards').firstElementChild,skip=$('skip')
  if(document.activeElement===(e.shiftKey?cards:skip)){e.preventDefault();(e.shiftKey?skip:cards).focus()}
 }else if(e.code==='Escape'||e.code==='KeyF'){e.preventDefault();if(!e.repeat)closeShop()}
 else if(/^(Digit|Numpad)[1-3]$/.test(e.code)){e.preventDefault();if(!e.repeat)closeShop(+e.code.at(-1)-1)}
 return
}
if(phase==='trailer'){
 if(e.code==='Escape'||e.code==='Space'){e.preventDefault();if(!e.repeat)e.code==='Escape'?endFilm():pauseFilm()}
 return
}
if(!$('shade').hidden){
 if(e.code==='Escape'){e.preventDefault();closeDialog()}
 if(e.code==='Tab'){
  const controls=[...$('shade').querySelectorAll('button:not(:disabled),a[href],input,select,summary')]
  const from=e.shiftKey?controls.at(0):controls.at(-1)
  if(document.activeElement===from){e.preventDefault();(e.shiftKey?controls.at(-1):controls.at(0)).focus()}
 }
 return
}
if(phase==='play'&&e.code==='Tab'){e.preventDefault();return}
if(e.repeat){if(phase==='play'&&(keys[e.code]||['KeyR','KeyF','KeyG','KeyV'].includes(e.code)))e.preventDefault();return}
let c=e.code
if(phase==='home'){menuKey(e);return}
if(phase==='wait'&&c==='Escape'){cancelRoom();return}
if(phase==='pause'&&c==='Escape'){resume();return}
if(phase!=='play'||s.win)return
if(B.cinematic(s)){
 if(c==='KeyE'&&role==='h')acts.push('e')
 if(keys[c])e.preventDefault()
 return
}
if(e.ctrlKey&&(keys[c]||['KeyR','KeyF','KeyG','KeyQ','KeyV'].includes(c)))e.preventDefault()
if(c==='Escape'){if(tac){if(selection.length)selection=[];else tactical()}else pause();return}
if(s.pre>0)return
if(role==='m'&&!tac){
 if(c==='KeyF'){e.preventDefault();openShop();return}
 if(c==='KeyK'&&training&&!net){
  if(s.kids.length)acts.push('practiceLoss')
  else notify('E로 자식 모기를 먼저 만드세요',performance.now())
  return
 }
 if(c==='KeyR'){e.preventDefault();acts.push('reload');return}
 if(c==='KeyE'&&!B.canPay(s.m,B.birthCost)){notify('자식 생성에 HP '+(B.birthCost+1)+' 이상 필요',performance.now());return}
 if(/^(Digit|Numpad)[1-4]$/.test(c)){e.preventDefault();acts.push('slot'+(+c.at(-1)-1));return}
}
if(role==='m'&&c==='KeyC')return
if(role==='h'&&c==='KeyV'&&s.h.ex>=0){observe=!observe;return}
if(role==='h'&&s.ruined&&s.h.ex<0&&(c==='KeyR'||c==='KeyF')){acts.push(c==='KeyR'?'press':'curl');return}
if(c==='KeyG'&&training){supportTraining();return}
if(c==='KeyQ'&&role==='m'){tactical();return}
if(tac&&keys[c]==='shift')return
let k=keys[c];if(k){
e.preventDefault()
if(held[k])return
if(k.startsWith('look')){held[k]=true;return}
if(role==='h'&&k==='space'){
let now=e.timeStamp
if(s.h.ex>=0||s.h.air<=0&&(B.lv(s.h.rep[3])<1||s.h.energy<.2))lastSpace=-Infinity
else if(now-lastSpace<=320){acts.push('fly');lastSpace=-Infinity}
else lastSpace=now
}
if(role==='h'&&['q','e'].includes(k)){rememberAim();if(k==='e')lastSpace=-Infinity}
held[k]=true
if(k==='c'&&role==='h'&&s.h.ex<0&&s.h.held<0){rememberAim();acts.push('left')}
else acts.push(k)}
})
addEventListener('keyup',e=>{let k=keys[e.code];if(k&&!(k==='c'&&role==='m')){held[k]=false;if(phase==='play'&&!k.startsWith('look'))acts.push('up'+k)}})
addEventListener('contextmenu',e=>e.preventDefault())
// Capture the button edge separately from WASD and keep the held state across simulation ticks.
function combatDown(e){
if(phase!=='play'||s.pre>0||s.win||B.cinematic(s)||tac||shopping()||!$('shade').hidden||e.pointerType==='touch')return
let k=e.button===0?'left':e.button===2?'right':''
if(!k||held[k])return
held[k]=true;rememberAim();acts.push(k)
if(!document.pointerLockElement)lock()
}
function combatUp(e){if(e.button===0&&held.left){held.left=false;if(role==='h'&&s.h.casts.throw)acts.push('upleft')}if(e.button===2)held.right=false}
for(let type of ['pointerdown','mousedown'])addEventListener(type,combatDown,true)
for(let type of ['pointerup','mouseup'])addEventListener(type,combatUp,true)
addEventListener('pointercancel',()=>{held.left=held.right=false})
// Space also permits mouse look while charging a jump without pointer lock.
function canLook(){return phase==='play'&&!s.pre&&!tac&&!shopping()&&!s.win&&!B.cinematic(s)&&!(role==='m'&&(s.m.latched||s.m.meal))}
function preparingJump(){return role==='h'&&s.h.air<=0&&B.lv(s.h.rep[4])>0&&(held.space||s.h.jump>0)}
addEventListener('mousemove',e=>{
 if(!canLook())return
 const charging=preparingJump()
 if(!document.pointerLockElement&&!e.buttons&&!charging)return
 let dx=e.movementX,dy=e.movementY
 if(!dx&&!dy)return
 const sensitivity=.0024*cfg.sense*(role==='m'&&s.m.aim?B.guns[s.m.guns[s.m.slot]].zoom/66:1)
 mouseYaw+=dx*sensitivity;mousePitch-=dy*sensitivity
})
addEventListener('blur',()=>{show('shop',false);if(phase==='play'&&!net&&!s.win)pause();clean()})
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&phase==='play'&&!tac&&!shopping()&&performance.now()-lockTime>300)pause()})
function consume(){
let I={aspect:innerWidth/Math.max(1,innerHeight),k:{...held,left:!!(held.left||role==='h'&&s.h.held<0&&held.c)},a:acts,yaw,pitch,cmd,press};cmd=null;press=null;acts=[];return I}
function time(n){n=Math.max(0,Math.floor(n));return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
const icons={
'박수':'M3 14l3-2 4 6-3 3z M21 14l-3-2-4 6 3 3z M7 12l1-6 4 6 3-6 2 6 M12 2v3 M3 5l2 3 M21 5l-2 3',
'장풍':'M2 8h10a3 3 0 1 0-3-3 M2 12h17a2.8 2.8 0 1 0-2-4 M4 16h9a3 3 0 1 1-3 3',
'떨쳐내기':'M5 12V6a1.6 1.6 0 013.2 0v5-7a1.6 1.6 0 013.2 0v7-8a1.6 1.6 0 013.2 0v8-6a1.6 1.6 0 013.2 0v9l1-2a1.6 1.6 0 013 1.3l-3.4 6.3Q17 22 14 22H11Q5 21 5 15Z',
'집기':'M6 9h12v12H6z M6 13h12 M12 2v7 M8 6l4-4 4 4',
'투척':'M3 18l6-6 M3 12l3-3 M9 21l3-3 M11 4h9v9h-9z M12 12l7-7',
'충전 점프':'M12 16V3M6 9l6-6 6 6M3 15l4 3-4 2M21 15l-4 3 4 2M8 21h8',
'비행':'M12 19L2 6l9 3 1 4 1-4 9-3z M4 12l4 5 M20 12l-4 5',
'흡혈':'M12 2C10 6 5 11 5 15a7 7 0 0 0 14 0c0-4-5-9-7-13z M9 14q-1 3 2 4',
'이탈':'M12 3l6 6-6 6 M18 9H7q-4 0-4 5v6 M16 18h6',
'사격':'M2 7h14v5H9l-2 7H4l1-7H2z M16 9h6 M10 13l3 3',
'대시':'M2 7h8M1 12h6M2 17h8M10 4l8 8-8 8M16 6l6 6-6 6',
'증강':'M12 2l9 6-9 14L3 8z M3 8h18M8 8l4 14 4-14',

'자식 생성':'M12 21C1 21 5 4 12 3c7 1 11 18 0 18z M8 13h8 M12 9v8',
'전술 지도':'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3z M9 3v15 M15 6v15',
}
function hp(r){
let p=s[r],label=r===role?'1P':net?'2P':training?'BOT':'CPU'
const value=r==='m'&&p.hp>0?Math.max(1,Math.floor(p.hp+1e-7)):Math.ceil(p.hp-1e-7)
if(r==='m'){
 const phase=Math.max(1,Math.ceil((p.hp-1e-7)/50)),palette=['#ff675c','#ffb442','#42d9ad','#4cc6ff','#ad8bff','#ff77b2']
 const fill=palette[(phase-1)%palette.length],base=phase===1?'#273342':palette[(phase-2)%palette.length]
 const width=clamp((p.hp-50*(phase-1))*2,0,100)
 return '<div class="portrait bug"></div><div class="hpTitle"><span>모기<small>'+label+'</small><em style="color:'+fill+'">×'+phase+'</em>'+(p.armor?'<small class="armorHP">갑옷 '+Math.ceil(p.armor)+'</small>':'')+'</span><b>'+value+'<small> / '+Math.ceil(p.max-1e-7)+'</small></b></div><div class="bar phases" style="background:'+base+'"><i style="background:'+fill+';width:'+width+'%"></i></div>'
}
return '<div class="portrait"></div><div class="hpTitle"><span>'+nameOf(r)+'<small>'+label+'</small></span><b>'+value+'<small> / '+Math.ceil(p.max-1e-7)+'</small></b></div><div class="bar"><i style="width:'+clamp(p.hp/p.max*100,0,100)+'%"></i></div>'
}
function broodPanel(kids){
 if(!kids.length)return ''
 const compact=kids.length>8
 return '<div class="brood'+(compact?' compact':'')+'">'+kids.map(k=>{
  const tag=k.sipping?'흡혈':k.mode==='post'?'이동':k.mode==='guard'?(k.gun?'경계':'대기'):k.mode==='bite'?'접근':k.gun?'동행 · 총':'동행'
  const hp=Math.ceil(k.hp)
  if(!compact)return '<small>'+(selection.includes(k.id)?'◆':'◇')+' '+k.id+'　'+hp+' HP　'+(k.armor?'갑옷 '+Math.ceil(k.armor):tag)+'</small>'
  return '<small class="'+(selection.includes(k.id)?'picked':'')+(k.armor?' armored':'')+'"><b>'+k.id+'</b><i style="--hp:'+clamp(k.hp/6*100,0,100)+'%"></i>'+tag+'</small>'
 }).join('')+'</div>'
}
function skill(k,name,cd=0,off=false,lockLabel='잠김'){ 
let total=({'박수':.8,'장풍':.8,'떨쳐내기':B.catchStats(s.h).cooldown,'비행':12,'대시':1.5,'자식 생성':B.birthDelay(s.m),'최대 수 도달':B.birthDelay(s.m)})[name]||1
return '<div style="--cool:'+Math.round(100*(1-Math.round(cd*10)/(10*total)))+'%" class="skill '+(off||cd>0?'muted':'')+(cd>0?' cool':'')+'"><svg viewBox="0 0 24 24"><path d="'+icons[name==='비행 취소'?'비행':name==='최대 수 도달'?'자식 생성':name]+'"/></svg><b>'+(off?lockLabel:cd>0?cd.toFixed(1)+'초':k)+'</b><span>'+name+'</span></div>'
}
let whiteNoise,lastCount=-1,finishAt=0
function noise(duration,from,to,amount,delay=0,bus=vol){
if(!cfg.sound||!audio)return
if(!whiteNoise){whiteNoise=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);let samp=whiteNoise.getChannelData(0);for(let i=0;i<samp.length;i++)samp[i]=2*Math.random()-1}
let t=audio.currentTime+delay,n=audio.createBufferSource(),f=audio.createBiquadFilter(),a=audio.createGain()
n.buffer=whiteNoise;f.type='bandpass';f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+duration);f.Q.value=.8
a.gain.setValueAtTime(.001,t);a.gain.linearRampToValueAtTime(amount,t+.008);a.gain.exponentialRampToValueAtTime(.001,t+duration)
n.connect(f);f.connect(a);a.connect(bus);n.start(t);n.stop(t+duration)}
// A short metal attack and inharmonic ringing, separate from the kill melody.
function headPing(){
 if(!cfg.sound||!audio)return
 const t=audio.currentTime
 noise(.027,9350,5300,.39)
 for(const [hz,peak,tail] of [[2350,.92,.29],[3947,.47,.16],[6313,.28,.10],[8932,.14,.052]]){
  const o=audio.createOscillator(),g=audio.createGain()
  o.frequency.setValueAtTime(hz,t)
  o.frequency.exponentialRampToValueAtTime(hz*.987,t+.035)
  g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(peak,t+.0015)
  g.gain.exponentialRampToValueAtTime(.001,t+tail)
  o.connect(g);g.connect(vol);o.start(t);o.stop(t+tail+.01)
 }
}
function impact(e,now){
if(e.absorbed){
 tone(e.shattered?640:925,.12,'triangle',.45,268)
 if(e.shattered&&role==='m')notify((e.wearer?e.wearer+'번':'본체')+' 갑옷 파괴',now)
}
switch(e.type){
case 'clap':noise(.14,4800,520,1.9);noise(.12,1750,160,.67,.027);tone(145,.16,'sine',1.18,42);if(e.level){noise(.31,3100,180,1.14);tone(165,.24,'triangle',.58,48)}break
case 'lampBreak':noise(.22,5700,470,.96);tone(590,.21,'triangle',.33,130);noise(.32,2200,125,.52,.09);break
case 'blast':noise(.47,2100,70,1.45);noise(.31,460,80,.8,.06);tone(112,.41,'sine',1.55,30);break
case 'walkerHit':if(!e.head)tone(165,.14,'triangle',.44,62);break
case 'reload':if(role==='m'){noise(.095,3800,920,.51);tone(290,.085,'triangle',.36,162,.024)}break
case 'loaded':if(role==='m'){noise(.09,1500,6100,.54);tone(430,.09,'triangle',.38,790,.055)}break
case 'gear':if(role==='m')tone(580,.16,'triangle',.34,790);break
case 'kill':
 if(e.by===role){
  if(now-lastKill>85){
   tone(392,.16,'triangle',.68,294)
   tone(784,.2,'triangle',.48,784,.075)
   tone(1174.66,.36,'sine',.63,1174.66,.155)
   lastKill=now
  }
  notify(({walker:'행인',kid:'자식 모기',m:'모기',h:'헬창'})[e.target]+' 처치',now)
 }
 break
case 'break':case 'hit':case 'sting':if(e.head&&role==='m')break;noise(.26,3100,140,.89);tone(178,.27,'triangle',.91,38);break
case 'reach':tone(465,.12,'triangle',.48,750);break
case 'throw':case 'shake':noise(.33,330,2600,1);tone(280,.2,'triangle',.5,53);break
case 'gun':noise(e.gun===1?.075:.21,4600,260,.64);tone(e.gun===3?205:152,.13,'triangle',.81,42);break
case 'kidGun':noise(.08,3600,520,.26);break
case 'dash':noise(.18,300,4700,.42);break
case 'bite':tone(450,.21,'sine',.54,85);break
case 'buy':for(let i=0;i<4;i++)tone([196,294,392,587][i],.4,'triangle',.65,undefined,i*.083);break
}
// One crisp chime per cluster, even when a shotgun lands several pellets.
if(e.head&&role==='m'&&now-lastDing>80){
 lastDing=now
 headPing()
}
const scored=e.type==='walkerHit'?role===(e.bullet?'m':'h'):e.type==='hit'?role==='h':e.type==='sting'&&role==='m'
if(!scored||!e.txt)return
const el=document.createElement('div')
el.textContent=(e.head?(e.volley?'헤드샷　':'헤드샷 ×2　'):'')+e.txt
if(e.head)el.classList.add('headshot')
if(e.absorbed)el.classList.add('guarded')
$('impact').append(el)
damageLabels.push({el,event:e,start:now})
if(e.knock)notify('명중　·　넉백',now)
}
// Keep each victim's number at the point of contact. Spread overlapping hits
// in screen space, even when several insects are in the same line of sight.
const damageLabels=[]
// Visit nearby slots first. A full swarm should spread sideways rather than run offscreen.
const damageSlots=[]
for(let row=-8;row<=8;row++)for(let col=-8;col<=8;col++)damageSlots.push({row,col})
damageSlots.sort((a,b)=>(a.row*a.row+2*a.col*a.col)-(b.row*b.row+2*b.col*b.col))
function drawDamage(now){
 if(!damageLabels.length)return
 const placed=[],w=innerWidth,h=innerHeight,em=clamp(Math.min(w,h)*.039,17,48)
 for(let i=damageLabels.length-1;i>=0;i--){
  const label=damageLabels[i],{el,event,start}=label,age=(now-start)/810
  if(age>=1){el.remove();damageLabels.splice(i,1);continue}
  const p=render.project(event)
  const half=(label.width||=el.offsetWidth||em*2)/2+5
  const cx=clamp(p.front?p.x:w*.5,half,w-half)
  const cy=clamp((p.front?p.y:h*.48)-em*(1.1+(cfg.steady?0:age*1.6)),h*.14,h*.84)
  let x=cx,y=cy
  for(const {row,col} of damageSlots){
   const dx=cx+col*half*2.08,dy=cy+row*em*1.32
   if(dx<half||dx>w-half||dy<h*.1||dy>h*.9)continue
   if(placed.some(b=>Math.abs(b.x-dx)<b.half+half&&Math.abs(b.y-dy)<em*1.25))continue
   x=dx;y=dy;break
  }
  placed.push({x,y,half})
  el.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%)'
  el.style.opacity=clamp((1-age)*4,0,1)
 }
}
function levelUpCue(level){
 const root=[0,440,493.88,523.25][level]
 for(const [i,ratio] of [1,1.25,1.5,2].entries()){
  const f=root*ratio,delay=.15+i*.076
  tone(f,i===3?.58:.21,'triangle',.68,f,delay)
  tone(f*2,.27,'sine',.19,f*2,delay)
 }
}
function augmentChime(){
 for(const [i,note] of [523.25,659.25,783.99,1046.5].entries())tone(note,.32,'sine',.56,note,i*.075)
}
function recordResult(won){
if(training)return
let data=cfg.record??={h:[0,0],m:[0,0]},r=data[role];r[0]+=+won;r[1]++;save()
html('record',nameOf(role)+' 누적 기록　'+r[1]+'전 '+r[0]+'승　·　승률 '+Math.round(100*r[0]/r[1])+'%')
}
function supportTraining(){
if(!training||phase!=='play'||net)return
let h=s.h,m=s.m
if(role==='h'){h.rep=h.rep.map(n=>Math.max(n,30));B.evolveAthlete(s);h.field=null;h.cd={};h.casts={};h.ex=-1}
else{m.max+=120;m.hp+=120;m.cd={};m.casts={};m.stun=0}
notify(role==='h'?'전 부위 레벨 3':'훈련용 HP +120',performance.now());tone(380,.27,'triangle',.7,820)
}
function gradeFeedback(e,now){
 const el=$('judgement')
 $('grade').textContent=e.grade
 $('gradeDetail').textContent=e.gain?(e.type==='pulse'?'흡혈 +':'현재·최대 체력 +')+e.gain:e.txt
 el.dataset.grade=e.grade
 show('judgement');gradeUntil=now+955
 for(const animation of el.getAnimations())animation.cancel()
 el.animate(cfg.steady?[{opacity:1,offset:0},{opacity:1,offset:.76},{opacity:0}]:[
  {opacity:.3,transform:'translateX(-50%) scale(.82)'},
  {opacity:1,transform:'translateX(-50%) scale(1.09)',offset:.11},
  {opacity:1,transform:'translateX(-50%) scale(1)',offset:.23},
  {opacity:1,transform:'translateX(-50%) scale(1)',offset:.73},
  {opacity:0,transform:'translate(-50%,-.8vmin)'}
 ],{duration:950,fill:'forwards'})
}
function notify(txt,now){html('notice',txt);noticeUntil=now+1080}
function introHUD(s){
 let u=1-s.pre/B.introLength(),mine=u>.61,side=mine?role:opposite()
 let b=$('introLabel'),f=mine?Math.min((u-.61)*5.7,(1-u)*15):Math.min(u*12,(.43-u)*9)
 f=clamp(f,0,1)
 b.style.opacity=f;b.style.transform='translateX('+(-6*(1-f))+'vmin) skew(-7deg)'
 $('intro').style.setProperty('--accent',side==='h'?'#8ae2b5':'#ffb357')
 $('introLine').style.width=100*u+'%'
 html('introSide',mine?'내 캐릭터':net?'상대 플레이어':'상대 CPU')
 html('introName',nameOf(side));html('introPlace',side==='h'?'가티 헬스장':'중앙 광장')
 html('introClock',(net?'친구 대전':'AI 대전')+'　 /　 '+Math.ceil(s.pre))
}
function hud(now,pos,state=s){
let s=state
let {h,m,t}=s,H=role==='h',p=s[role],other=!H&&h.ex>=0?B.liftPose(h).chest:s[opposite()],d=B.dis(p,other),site=pos.view.site,part=m.latched||m.dive>0?m.part:site?.part,reach=B.dist(site||B.lockPoint(s,'m'),m),ex=H&&h.ex>=0,v=pos.view,a=H?B.near(s,v):-1,item=H&&h.held<0?B.item(s,v):null,bite=!H&&B.canBite(s,site,v),bitten=m.latched||s.kids.some(k=>k.latched)
let evolved=B.lv(h.rep[0])>0,attackName=evolved?'장풍':'박수',inClap=H&&(v.hit.type==='walker'?B.walkerClap(s,B.streetTarget(s,v),v)>0:v.hit.type==='bug'&&B.clapContact(s,v.hit.id?s.kids.find(k=>k.id===v.hit.id)||m:m,v)>0)
html('health',hp(role));html('enemy',hp(opposite()));html('time',time(t))
html('area',s.ruined&&B.dis(p,{x:0,z:0})<11?'짐 폐허':B.insideGym(p,s)?'가티 헬스장':B.surface(p.x,p.z,p.y,s)>0?'옥상 · '+B.surface(p.x,p.z,p.y,s).toFixed(1)+'m':'중앙 광장')
let countdown=Math.ceil(s.pre)
$('hud').classList.toggle('opening',s.pre>0)
if(s.pre>0)introHUD(s)
let spirits=0
if(!H)for(const d of s.drops)if(d.kind==='soul')spirits++
let meal=!H&&(m.meal||m.seek),civilian=meal?s.people[meal-1]:B.streetTarget(s,v)
let sipping=!H&&!!(m.latched||m.meal),close=!H&&B.canSip(s,v)
show('pulse',sipping&&!tac&&!shopping())
if(sipping&&!s.win&&!B.cinematic(s)){
 const z=B.pulseTiming(m),phase=clamp(.5+z.error/z.interval,0,1)
 html('pulseTempo',Math.round(B.beatRate(s,m)*60)+' BPM')
 $('beatDot').style.left=phase*100+'%'
 $('pulse').classList.toggle('onBeat',Math.abs(z.error)<=z.perfect)
}
const aiming=!H&&m.aim&&!tac&&!countdown
$('hud').classList.toggle('aiming',aiming)
show('scope',aiming&&m.guns[m.slot]===3)
const id=m.guns[m.slot],loading=m.loading[id],cooldown=m.cooldowns[id]
const armed=!H&&id&&!tac&&!sipping&&!countdown
show('ammo',!!armed);show('cycleGun',!!armed&&!!(loading||cooldown))
if(armed){
 const spec=B.guns[id]
 const progress=loading?1-loading/B.reloadTime(m,id):1-cooldown*(1+.25*m.mods.rapid)/spec.delay
 $('cycleGun').firstElementChild.style.transform='scaleX('+clamp(progress,0,1)+')'
 $('ammo').classList.toggle('empty',!m.ammo[id])
 html('ammo',loading?'재장전　'+loading.toFixed(1)+'초':m.ammo[id]?m.ammo[id]+' / '+spec.capacity:'탄창 비었음　 R 재장전')
}
show('bulkStage',H&&!countdown)
show('endurance',H&&!countdown&&!s.win)
if(H){
 const endurance=B.capacity(h),remaining=Math.min(endurance,h.energy||0)
 const resting=!h.air&&(h.y<.01||h.onRoof)
 $('endurance').className='human'
 $('endurance').classList.toggle('low',!!endurance&&!resting&&remaining<endurance*.22)
 $('endurance').classList.toggle('rest',!!resting&&remaining<endurance)
 $('wingLabel').textContent=!endurance?'등 운동 10회에 해금':resting&&remaining<endurance?'지상 충전':'광배 비행'
 $('wingTime').textContent=endurance?remaining.toFixed(1)+' / '+endurance+'초':'비행 잠김'
 $('wingFill').style.transform='scaleX('+(endurance?remaining/endurance:0)+')'
 const cap=h.stage>=B.stages.length-1,goal=(h.stage+1)*B.stageReps
 html('bulkStage','<div><strong>'+B.ranks[h.stage]+'</strong><span>키 '+(B.heightOf(h)+1e-6).toFixed(1)+' m</span></div><i style="--fill:'+(cap?100:h.total%B.stageReps*100/B.stageReps)+'%"></i><div><span>누적 '+h.total+'회</span><small>'+(cap?'최종 진화':goal+'회 · '+(goal===B.stageReps*B.ruinStage?'헬스장 붕괴':B.ranks[h.stage+1]))+'</small></div>')
}
show('food',!!civilian&&(!!meal||B.dist(H?v.eye:m,v.hit.point)<12))
if(civilian){html('foodValue',Math.ceil(civilian.hp-1e-7)+' / 20');$('foodFill').style.width=clamp(civilian.hp*5,0,100)+'%'}
if(countdown!==lastCount){if(countdown>0&&countdown<=3)tone(442,.13,'triangle',.52);if(!countdown&&lastCount>0)tone(659,.26,'sine',.66,988);lastCount=countdown}
html('count',countdown>0?(net?'친구 대전':'AI 대전 · '+levels[s.bot.level])+'<b>'+countdown+'</b>':!training&&s.t<.64?'<b>FIGHT!</b>':'')
$('cross').classList.toggle('hot',H?inClap&&!h.cd.clap||a>=0||!!item:m.slot?['human','walker'].includes(v.hit.type)&&B.dist(v.eye,v.point)<=B.guns[m.guns[m.slot]].range:close||bite)
if(H){
html('progress',B.parts.map((n,i)=>'<div class="prow"><span class="'+(h.loss[i]>0?'swollen':'')+'">'+n+(h.loss[i]>0?' <em>−'+Math.max(.1,Math.round((1-B.power(h,i))*1000)/10)+'%</em>':'')+'</span><span class="pips">'+[1,2,3].map(j=>'<i class="'+(B.lv(h.rep[i])>=j?'on':'')+'"></i>').join('')+'</span><span>'+h.rep[i]+'회</span></div>').join('')+'<div style="border-top:1px solid #ffffff40;padding-top:.6vmin;color:var(--ice)">'+(evolved?'장풍 사거리　'+Number(B.clapRange(h).toFixed(2))+'m':'장풍 진화　'+h.rep[0]+' / 10회')+'</div>')
let caught=h.casts.shake,grab=B.catchStats(h),attached=Number(m.latched)+s.kids.filter(k=>k.latched).length
html('skills',(h.held<0?skill('좌클릭 / C',attackName,h.cd.clap):'')+skill(grab.ticks?'Shift　3초':'Shift　즉시','떨쳐내기',h.cd.shake)+skill(h.held<0?'Q':'좌클릭',h.held<0?'집기':'투척')+skill(h.jump?Math.round(h.jump*100)+'%':'Space 길게','충전 점프',0,!B.lv(h.rep[4]),'하체 '+h.rep[4]+'/10')+skill(h.air>0?h.air.toFixed(1)+'초':'Space ×2',h.air>0?'비행 취소':'비행',0,B.lv(h.rep[3])<1))
let defend=caught?'제자리에서 몸 터는 중　·　'+attached+'마리':h.cd.shake?'흡혈 중 '+attached+'마리　·　떨쳐내기 대기 '+h.cd.shake.toFixed(1)+'초':'<kbd>Shift</kbd> 전부 밀쳐내기　·　'+(grab.ticks?'제자리 3초':grab.stun?'즉시 기절 '+grab.stun+'초':'즉시')
let prompt=bitten?defend:ex?'<kbd>E</kbd> 운동 중단':h.jump?'충전 점프　'+Math.round(h.jump*100)+'%　·　'+(h.jump>=.2?'착지 공격 준비 완료':'20%부터 착지 공격'):h.held<0&&inClap&&!h.cd.clap?'<kbd>좌클릭</kbd> '+attackName+'!':h.held>=0?B.loot[s.objects[h.held].k].name+(s.objects[h.held].k===B.drumKind?' · 충돌 시 폭발':'')+'　<kbd>좌클릭</kbd> 길게 눌러 충전 후 놓기':''
if(!prompt&&!bitten&&t<12&&h.air<=0&&!training)prompt='기구를 조준하고 <kbd>E</kbd> 운동 시작'
if(!ex&&!bitten&&h.held<0&&!h.casts.clap&&s.collapse==null){
if(a>=0&&s.collapse==null)prompt='<kbd>E</kbd> '+B.gym[B.stations[a].i]+' · '+B.parts[B.stations[a].i]+' 운동'
else if(item)prompt='<kbd>Q</kbd> '+B.loot[item.k].name+' 집기'
else if(v.hit.type==='object'&&B.dist(v.eye,v.point)<3.8){
 let spec=B.loot[s.objects[v.hit.id].k]
 prompt=spec.name+'　·　'+(B.lv(h.rep[2])<spec.tier?'숄더프레스 '+[0,10,20,30][spec.tier]+'회 필요':'조금 더 가까이')
}else if(!h.jump&&!B.insideGym(h,s)&&h.y<.1&&v.hit.type==='wall'&&B.dist(v.eye,v.point)<9){
 let b=B.blockAt(v.point.x,v.point.z,.08)
 if(b)prompt='옥상 '+b.top.toFixed(1)+'m　·　'+(B.lv(h.rep[4])?'위를 보고 <kbd>Space</kbd> 길게 눌러 도약':'스쿼트 10회로 충전 점프 해금')
}
}
if(!bitten&&!ex&&s.collapse!=null){
 const held=h.held>=0?s.objects[h.held]:null,edge=B.ledge(s,v)
 if(!s.ruined)prompt=h.afterCollapse?'붕괴가 끝나면 운동 시작':'천장 붕괴 중　·　<kbd>E</kbd> 운동 예약'
 else if(h.air||h.y>.1)prompt='지상에 착지하면 야외 운동 가능'
 else if(held)prompt=(held.k>=11?'<kbd>E</kbd> 스쿼트　':'')+'<kbd>F</kbd> 컬　<kbd>R</kbd> 숄더프레스　<kbd>좌클릭</kbd> 투척'
 else if(item)prompt='<kbd>Q</kbd> '+(item.wreck?'찌그러진 ':'')+B.loot[item.k].name+(item.k>=11&&!item.wreck?' 뽑기':' 집기')+'　·　<kbd>E</kbd> '+(edge?.ok?'풀업':'푸쉬업')
 else if(edge)prompt=edge.ok?'<kbd>E</kbd> '+B.blocks[edge.id].name+' 옥상 풀업':'옥상 '+edge.top.toFixed(1)+'m · '+(edge.tooLow?'건물이 내 키보다 낮습니다':'키가 더 필요합니다')+'　<kbd>E</kbd> 푸쉬업'
 else if(v.hit.type==='object'&&B.lv(h.rep[2])<B.loot[s.objects[v.hit.id].k].tier&&s.objects[v.hit.id].k<11)prompt='어깨 '+B.loot[s.objects[v.hit.id].k].tier*10+'회 필요　·　<kbd>E</kbd> 푸쉬업'
 else prompt='<kbd>E</kbd> 푸쉬업　·　건물 앞에서 풀업　·　<kbd>Q</kbd> 물건 들기'
}else if(!ex&&v.hit.type==='object'&&s.objects[v.hit.id].k>=11&&!bitten)prompt='전신 누적 80회부터 뽑기 가능'
if(ex&&!bitten)prompt='<kbd>마우스</kbd> 시선 이동<br><kbd>E</kbd> 중단　<kbd>V</kbd> '+(observe?'1인칭':'자세 보기')
html('prompt',!bitten&&(h.casts.clap||h.casts.throw)?'':prompt)
if(ex){
 const i=h.ex,z=B.timing(h),ready=B.ready(h),pull=i===0||i===3,verb=pull?'당기기':'밀기'
 const pct=x=>(100*x/4)+'%'
 const rail=$('rail')
 rail.style.setProperty('--goal',pct(z.center))
 rail.style.setProperty('--start',pct(z.down))
 rail.style.setProperty('--end',pct(z.up))
 rail.style.setProperty('--window',pct(z.green*2))
 rail.classList.toggle('drained',h.sappers>0)
 $('needle').style.left=pct(z.phase)
 $('timing').classList.toggle('holding',!!h.hold)
 $('timing').classList.toggle('releaseReady',ready)
 html('exercise',(h.field?.name||B.gym[i])+'　'+h.rep[i]+'회')
 html('cue','<span>'+(h.attempt?'다음 동작':h.hold?ready?'힘 빼기':pull?'당기는 중':'미는 중':verb)+'</span><b class="keycap'+(ready?' active':'')+'">SPACE</b><span>'+(h.attempt?'준비':h.hold?ready?'떼기':'유지':'꾹 누르기')+'</span>')
 const status=h.sappers?'<strong>흡혈 중 · 판정 폭 −'+Math.round(z.pressure*100)+'%</strong>':'연속 '+h.combo+'회'
 html('combo',status+'　·　'+Math.round(B.beatRate(s,h)*60)+' BPM　·　'+(h.hold?(h.downGrade===5?'PERFECT':'GOOD')+'　→　떼기':'누르기 + 떼기　HP +4 / 7 / 10'))
}
}else{
const ready=B.canAugment(m),full=s.kids.length>=B.maxKids
// Count all deliveries, even when another soul was spent in the same frame.
const delivered=m.souls+m.round*B.soulCost
if(delivered>soulsReceived&&!s.win){
 augmentChime()
 notify('영혼 +'+(delivered-soulsReceived)+'　·　F 증강 선택',now)
}
soulsReceived=delivered
if(shopping())shopPrice(m)
const slots=m.guns.map((gun,i)=>{
 const owner=m.holders[gun]
 const label=owner?owner+'번 보유':gun?m.ammo[gun]+' / '+B.guns[gun].capacity:i===m.slot?'장착':''
 return '<div class="prow'+(m.slot===i?' activeSlot':'')+'"><span>'+(i+1)+'　'+B.guns[gun].name+'</span><b>'+label+'</b></div>'
}).join('')
const mods=Object.entries(m.mods).filter(([,n])=>n).map(([k,n])=>B.upgrades[k].name+(n>1?' ×'+n:'')).join(' · ')
const soulRow='<div class="prow soulRow'+(ready?' charged':'')+'"><span>영혼 <b>'+m.souls+'</b></span><strong>'+(ready?'F 증강 가능':spirits?'돌아오는 중':'자식 사망 시 획득')+'</strong></div>'
const defense=m.armor||m.spares.length?'<div class="prow armorHP"><span>갑옷 '+Math.ceil(m.armor)+' / '+B.armorHP+'</span><b>'+(m.spares.length?'보관 '+m.spares.length+'벌':'Q 장비')+'</b></div>':''
html('progress',soulRow+slots+(mods?'<small>'+mods+'</small>':'')+defense+'<div class="prow">자식 모기　'+s.kids.length+' / '+B.maxKids+'</div>'+broodPanel(s.kids))
html('skills',skill('좌클릭',sipping?'이탈':m.slot?'사격':'흡혈')+skill('Shift','대시',m.cd.dash)+skill('E −'+B.birthCost+' HP',full?'최대 수 도달':'자식 생성',m.cd.birth,full||!B.canPay(m,B.birthCost),full?'E':'E −'+B.birthCost+' HP')+skill('F 영혼 '+B.soulCost,'증강',0,!ready,'F 영혼 '+B.soulCost)+skill('Q','전술 지도'))
let prompt=''
if(m.stun)prompt='기절　'+m.stun.toFixed(1)+'초'
else if(m.destination)prompt='지정 위치로 이동 중　·　<kbd>WASD</kbd> 직접 이동'
else if(sipping)prompt=(m.meal?'행인':B.parts[m.part])+' 흡혈　·　<kbd>좌클릭</kbd> 이탈'
else if(m.dive>0)prompt=(m.seek?'행인':B.parts[m.part])+' 접근 중'
else if(m.spawn>0)prompt='자식 생성　'+m.spawn.toFixed(1)+'초'
else if(m.slot)prompt='<kbd>R</kbd> 재장전　·　<kbd>우클릭</kbd> 조준　·　<kbd>1</kbd> 흡혈'
else if(close||bite)prompt='<kbd>좌클릭</kbd> '+(close?'행인':B.parts[part])+' 흡혈'
else if(ready)prompt='<kbd>F</kbd> 증강 선택'
else if(civilian)prompt='행인에게 접근　'+B.dist(m,v.hit.point).toFixed(1)+' m'
else prompt=reach>B.biteRange?'행인이나 헬창에게 '+B.biteRange+'m 이내로 접근하세요':'십자선을 흡혈할 부위에 맞추세요'
html('prompt',h.casts.shake?.ids.includes(0)?'':prompt)
}
let danger=h.casts.shake,alert=!H&&!!danger&&!s.win,threatened=alert&&danger.ids.includes(0)
if(alert&&$('threat').hidden){tone(threatened?790:520,.13,'triangle',.6,290);tone(530,.12,'triangle',.4,220,.14)}
show('threat',alert);$('threat').classList.toggle('direct',threatened)
$('casting').classList.toggle('danger',alert);$('casting').classList.toggle('direct',threatened)
$('casting').classList.toggle('mapped',tac)
let labels={clap:attackName,throw:'투척',bite:'흡혈',shake:'떨쳐내기'}
let bars=Object.keys(p.casts).filter(k=>labels[k])
if(alert)bars.push('shake')
show('casting',!ex&&(!tac||alert)&&bars.length>0)
$('casting').classList.toggle('grabbing',bars.includes('shake'))
$('casting').classList.toggle('throwing',bars.includes('throw'))
html('casting',bars.map(k=>{
 let grab=k==='shake',owner=grab?h:p,secs=grab?Math.max(.1,Math.ceil(danger.left*B.dt*10)/10).toFixed(1):''
 let title=grab?'떨쳐내기　'+secs+'초':labels[k]+' 준비'
 if(k==='throw'){
  let pct=Math.round(B.charge(h,k)*100)
  title='<strong>'+(h.casts.throw.released?'투척 준비':pct===100?'최대 충전':(B.spear(s.objects[h.held]?.k)?'창 던지기 ':'투척 ')+pct+'%')+'</strong><small>'+(B.lv(h.rep[0])===3?'직선':'포물선')+(h.casts.throw.released?'':'　·　좌클릭 떼기')+'</small>'
 }
 if(grab&&alert){
  let n=s.kids.filter(p=>p.latched).length
  title='<strong><em>!</em> '+(threatened?'밀쳐내기 임박':'자식 모기 이탈 임박')+'　'+secs+'초</strong><small>'+(threatened?(tac?'Q로 지도 닫고 좌클릭 이탈':'좌클릭으로 즉시 이탈')+(n?'　·　자식 '+n+'마리':''):'붙은 모기 전부 이탈'+(n?'　·　자식 '+n+'마리':''))+'</small>'
 }
 return '<div'+(grab?' class="catchBar"':'')+'><span>'+title+'</span><i><b style="width:'+Math.round((grab&&alert?1-B.charge(owner,k):B.charge(owner,k))*100)+'%"></b></i></div>'
}).join(''))
$('hud').classList.toggle('lifting',ex);show('timing',ex);show('cross',!ex&&!tac&&!sipping)
const movementHint=H&&!h.air?'<kbd>Space</kbd> 점프'+(B.lv(h.rep[3])?'　<kbd>두 번</kbd> 비행':'')+'<br><kbd>Ctrl</kbd> 수그리기':
 '<kbd>Space</kbd> 상승　<kbd>Ctrl</kbd> 하강'+(H?'<br><kbd>Space ×2</kbd> 비행 취소':'<br><kbd>W</kbd> 시선 방향 비행')
html('corner',ex||sipping?'':(training?(H?'<kbd>G</kbd> 스킬 만렙 체험<br>':'<kbd>G</kbd> HP +120<br><kbd>K</kbd> 자식 사망 연습<br>'):'')+movementHint+'<br><kbd>Esc</kbd> 메뉴')
let bad=h.loss.map((v,i)=>v>0?B.parts[i]:'').filter(Boolean)
const bloodDrops=s.drops.length-spirits
const delivery=H?'':(bloodDrops?'<b>피 '+bloodDrops+'방울　이동 중</b>':s.kids.some(k=>k.sipping)?'<b>자식 모기 흡혈 중</b>':'')+
 (m.lastDrop!=null&&t-m.lastDrop<.42?'<b>자식 흡혈　+'+m.dropGain+' HP</b>':'')+
 (spirits?'<b class="spirit">영혼 '+spirits+'개　돌아오는 중</b>':'')
html('condition',(h.slow>0?'<b class="chill">'+(H?'':'헬창 ')+'이동 속도 −55%　'+h.slow.toFixed(1)+'초</b>':'')+(H&&bad.length?'<b>물린 부위　'+bad.join(' · ')+'</b>':'')+delivery)
html('warn',p.out?'전장 이탈!　'+(2-p.out).toFixed(1)+'초 안에 복귀':'')
html('training',training&&!ex&&!sipping&&!danger&&!(H&&(a>=0||item||h.air>0||h.held>=0))?(H?(!evolved?'① 팔 운동 10회로 박수를 장풍으로 진화시키세요':!h.dmg?'② 운동 종료 후 '+Number(B.clapRange(h).toFixed(2))+'m 안에서 십자선을 맞추고 좌클릭하세요':'훈련 성공　·　다른 운동과 기술도 연습해 보세요'):(!m.round?(B.canAugment(m)?'③ F로 영혼을 써서 총기를 고르세요':spirits?'② 붉은 영혼이 본체로 돌아옵니다':s.kids.length?'② K로 자식 사망을 연습하고 영혼을 받으세요':m.spawn?'① 자식 모기가 태어나는 중입니다':'① E로 자식을 만드세요　·　G로 HP 충전'):!s.kids.length?'G로 HP를 채우고 E로 자식을 만드세요':commanded?'훈련 성공　·　조준 사격과 증강을 연습하세요':!tac?'④ Q로 지도를 열고 자식 모기를 지휘하세요':'')):'')
let tag=$('enemyTag'),visible=s.pre<=0&&(!s.win)&&!ex&&!tac&&!meal&&!(m.latched&&(!H||d<.65))
show('enemyTag',visible)
if(visible){let onscreen=pos.front&&pos.x>5&&pos.x<95&&pos.y>11&&pos.y<89,delta=B.wrap(B.angle(p,other)-yaw),left=delta<0
tag.style.transform='translate3d('+(onscreen?pos.x:left?7:93)+'vw,'+(onscreen?pos.y:48)+'vh,0) translate(-50%,-100%)'
html('enemyTag',(onscreen?'':left?'◀ ':'')+nameOf(opposite())+'　'+d.toFixed(1)+'m'+(!onscreen&&!left?' ▶':''))}
for(let e of s.events)if(e.id>noted){noted=e.id
impact(e,now)
if(e.grade&&(H?e.type!=='pulse':e.type==='pulse')){
 if(e.gain>0&&e.type===(H?'rep':'pulse'))successCue()
 gradeFeedback(e,now)
 if(H&&e.levelUp)levelUpCue(e.levelUp)
 if(e.milestone)notify(e.milestone,now)
}
if(e.txt&&(['area','out','bulk','collapse','ruin'].includes(e.type)||H&&['gym','pickup','land','shake','escape'].includes(e.type)||!H&&['egg','born','bite','drained','shake','buy','gear'].includes(e.type)))notify(e.txt,now)
if(e.type==='collapse'||e.type==='ruin'){noise(.91,1800,54,1.6);tone(92,.87,'triangle',1,23)}
if(e.type==='born'){tone(440,.15);tone(720,.22,'sine',.55,880,.09)}
if(e.type==='slam'){noise(.35,1200,45,.85);tone(128,.34,'triangle',.85,26)}
if(e.type==='launch'||e.type==='touchdown'){let vol=role==='h'?.56:.41/(1+B.dis(s.h,s.m)*.3);noise(.22,1050,65,vol);tone(e.type==='launch'?88:110,.21,'triangle',vol,e.type==='launch'?250:36)}
if(e.type==='miss'){
 tone(120,.15,'triangle',.5,65)
 if(!H&&h.cpu&&h.sappers>0)notify('흡혈 방해 · 헬창 MISS',now)
}
}
if(now>gradeUntil||s.win)show('judgement',false)
if(now>noticeUntil)html('notice','')
drawDamage(now)
const damageHP=p.hp+(p.spent||0)
if(damageHP<seenHp-.01)hurt=.42;seenHp=damageHP;hurt=Math.max(0,hurt-.016)
$('flash').style.background=hurt>0?'radial-gradient(transparent 36%,rgba(255,0,32,'+hurt+'))':''
if(tac)drawMap(s,now)
}
function mapXY(e){let r=$('radar').getBoundingClientRect();return{x:640*(e.clientX-r.left)/r.width,z:640*(e.clientY-r.top)/r.height}}
let radarPins=new Map(),mapFrame=null,mapTime=0,mapRadius=0
function xy(o){const scale=300/(mapRadius||s.r);return {x:320+o.x*scale,z:320+o.z*scale}}
function inSight(){return B.known(s)}
// The actual dot never leaves its world coordinate. Only labels move to make room.
function spreadPins(state,enemy,dt){
 const reserved=[xy(state.m)]
 if(enemy)reserved.push(enemy)
 const pins=[],next=new Map(),gap=46
 function keepInside(p){
  p.x=clamp(p.x,40,600);p.z=clamp(p.z,40,597)
 }
 // Only new IDs need an initial free slot. Never reassign an existing number.
 function spawnPin(p,id){
  const free=(x,z)=>x>=40&&x<=600&&z>=40&&z<=597&&reserved.every(q=>(x-q.x)**2+(z-q.z)**2>=gap*gap)&&pins.every(q=>(x-q.x)**2+(z-q.z)**2>=gap*gap)
  if(free(p.x,p.z))return
  for(let r=48;r<=350;r+=16)for(let j=0;j<48;j++){
   const a=id*2.399963+j*Math.PI/24,x=p.x+r*Math.cos(a),z=p.z+r*Math.sin(a)
   if(free(x,z)){p.x=x;p.z=z;return}
  }
 }
 for(const kid of state.kids){
  const anchor=xy(kid),old=radarPins.get(kid.id)
  const p={id:kid.id,x:anchor.x,z:anchor.z,anchor}
  keepInside(p);keepInside(anchor)
  if(old){
   // Carry the old offset with the insect and ease it back to zero in free space.
   const dx=old.x-old.anchor.x,dz=old.z-old.anchor.z
   const f=1-Math.min(1-Math.exp(-dt*7),dt*94/(Math.hypot(dx,dz)||1))
   p.x+=dx*f;p.z+=dz*f;keepInside(p)
  }else spawnPin(p,kid.id)
  pins.push(p);next.set(kid.id,p)
 }
 function separate(p,q,fixed){
  let x=p.x-q.x,z=p.z-q.z,d=x*x+z*z
  if(d>=gap*gap)return
  if(d<1e-8){const a=2.399963*p.id;x=Math.cos(a);z=Math.sin(a);d=1}
  const k=(gap/Math.sqrt(d)-1)*(fixed?1:.5)
  p.x+=x*k;p.z+=z*k
  if(!fixed){q.x-=x*k;q.z-=z*k}
 }
 // Local separation keeps neighboring labels in order as a group splits or merges.
 for(let pass=0;pass<16;pass++){
  for(let i=0;i<pins.length;i++){
   const p=pins[i]
   for(let j=0;j<i;j++)separate(p,pins[j],false)
   for(const q of reserved)separate(p,q,true)
   keepInside(p)
  }
 }
 for(const p of pins){
  const old=radarPins.get(p.id)
  if(!old)continue
  const dx=p.x-old.x,dz=p.z-old.z,d=Math.hypot(dx,dz)
  const step=Math.min(dt*155,9)
  if(d>step){p.x=old.x+dx*step/d;p.z=old.z+dz*step/d}
 }
 radarPins=next
}
function radarChild(p){return radarPins.get(p.id)||xy(p)}
function orderFollow(){
 const ids=selection.filter(id=>id>0)
 if(!ids.length)return
 cmd={ids,mode:'follow'};commanded=true;tone(565,.12)
}
function selectUnit(id,append=false){
 if(!id){
  orderFollow()
  selection=[0];monitor(0);return
 }
 if(!s.kids.some(p=>p.id===id))return
 const kids=selection.filter(id=>id>0)
 selection=append?(kids.includes(id)?kids.filter(n=>n!==id):[...kids,id]):[id]
 if(selection.includes(id))monitor(id)
}
$('kidList').onpointerdown=e=>{
 const b=e.target.closest('button');if(!b||!tac||e.button!==0)return
 e.preventDefault()
 if(b.dataset.id==='all')selection=s.kids.map(p=>p.id)
 else selectUnit(Number(b.dataset.id),e.shiftKey)
 drawMap()
}
function armory(s,selected){
 const m=s.m,one=selected.length===1?selected[0]:null,main=selection.includes(0)
 const guns=m.guns.slice(1).map(id=>{
  const owner=m.holders[id]
  const label=owner?owner+'번에서 회수':one?one.id+'번에게 '+(one.gun?'교체 지급':'지급'):'자식 선택'
  return '<button data-gun="'+id+'" '+(!one&&!owner?'disabled':'')+' class="'+(owner?'lent':'')+'">'+B.guns[id].name+'<small>'+label+'</small></button>'
 }).join('')
 let vest=''
 if(m.armor||m.spares.length||s.kids.some(k=>k.armor)){
  const recall=!!one?.armor,points=recall?one.armor:m.spares.at(-1)||m.armor
  const canEquip=main&&!m.armor&&m.spares.length
  const label=recall?one.id+'번에서 회수':one&&points?one.id+'번에게 지급':canEquip?'본체 착용':points?'자식 선택':'지급 중'
  const action=recall?'unarmor:'+one.id:one?'armor:'+one.id:'armor:0'
  vest='<button class="armorBtn" data-vest="'+action+'" '+(canEquip||one&&points?'':'disabled')+'>갑옷'+(points?' '+Math.ceil(points):'')+'<small>'+label+'</small></button>'
 }
 html('gunOrders',guns+vest||'<span>영혼을 모아 F 증강에서 총과 갑옷을 고르세요.</span>')
 const subject=main?'장비':one?one.id+'번':selected.length?'자식 '+selected.length+'마리':'장비'
 html('armTitle',subject+'　·　본체 갑옷 '+Math.ceil(m.armor)+(m.spares.length?'　보관 '+m.spares.length+'벌':''))
 html('follow',main?'이동 중지':'본체 따라가기')
 $('follow').disabled=main?!m.destination:!selected.length
}
$('gunOrders').onclick=e=>{
 const b=e.target.closest('button')
 if(!b||!tac||b.disabled)return
 const id=Number(b.dataset.gun)
 if(b.dataset.vest)acts.push(b.dataset.vest)
 else if(s.m.holders[id])acts.push('recall'+id)
 else if(selection.length===1&&selection[0])acts.push('give'+id+':'+selection[0])
 else return
 tone(545,.1,'triangle')
}
click('follow',()=>{
 if(!tac)return
 if(selection.includes(0))cmd={ids:[0],mode:'stop'}
 else orderFollow()
})
function pickChild(a){
 let closest=21,id
 for(const p of s.kids){
  const d=B.dis(a,radarChild(p))
  if(d<closest){closest=d;id=p.id}
 }
 return id
}
function drawMap(state=mapFrame||s,now=performance.now()){
 const s=state
 updateCamera()
 const dt=clamp((now-mapTime)/1000,0,.06)
 mapTime=Math.max(now,mapTime);mapFrame=s
 mapRadius=mapRadius?mapRadius+(s.r-mapRadius)*(1-Math.exp(-dt*4)):s.r
 if(Math.abs(mapRadius-s.r)<.002)mapRadius=s.r
 const eyes=[s.m,...s.kids].filter(p=>B.sees(s,p)),found=eyes.length>0
 const e=found?xy(B.lockPoint(s,'m')):null
 spreadPins(s,e,dt)
 selection=selection.filter(id=>id===0||s.kids.some(p=>p.id===id))
 const main=selection.includes(0)
 html('kidList','<button data-id="0" aria-pressed="'+main+'">본체</button>'+(s.kids.length?'<button data-id="all">전체</button>':'')+s.kids.map(p=>'<button data-id="'+p.id+'" class="'+(p.armor?'armored':'')+'" aria-pressed="'+selection.includes(p.id)+'" title="자식 모기 '+p.id+' 선택">'+p.id+'</button>').join(''))
 html('orders',main?'지면 좌클릭으로 이동　·　WASD로 직접 조작':selection.length?'대상 클릭 흡혈　·　지면 클릭 경계　·　본체 클릭 따라가기':'본체나 자식을 선택하세요')
let c=$('radar').getContext('2d'),u=300/mapRadius
c.clearRect(0,0,640,640);c.lineWidth=1
let bg=c.createRadialGradient(320,320,0,320,320,455);bg.addColorStop(0,'#491e34');bg.addColorStop(1,'#150e20');c.fillStyle=bg;c.fillRect(0,0,640,640)
const line=(x,y,a,b,col,w=1)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()}
const circle=(a,r,col,border='',w=1)=>{c.beginPath();c.arc(a.x,a.z,r,0,Math.PI*2);if(col){c.fillStyle=col;c.fill()}if(border){c.lineWidth=w;c.strokeStyle=border;c.stroke()}}
function word(str,x,z,col,size=17){c.font='bold '+size+'px Malgun Gothic';c.textAlign='center';c.fillStyle=col;c.fillText(str,x,z)}
c.save();c.beginPath();c.rect(20,20,600,600);c.clip()
for(let i=20;i<=620;i+=30){line(i,20,i,620,'#8badde1c');line(20,i,620,i,'#8badde1c')}
c.fillStyle='#0b3153';c.fillRect(320-10*u,320-10*u,20*u,20*u)
if(!s.ruined)for(let n of [-1,1])for(let side of [-1,1]){
 let wall=320+n*10*u,x=320+side*10*u,edge=320+side*B.doorWidth*u
 line(x,wall,edge,wall,'#78caff',3);line(wall,x,wall,edge,'#78caff',3)
 line(edge,wall-5,edge,wall+5,'#b1edff',3);line(wall-5,edge,wall+5,edge,'#b1edff',3)
}
circle({x:320,z:320},1.6*u,'','#7894b94a',2)
for(let b of B.blocks){
 let p=xy(b),w=b.w*u,d=b.l*u
 c.fillStyle='#39273e';c.fillRect(p.x-w,p.z-d,w*2,d*2)
 c.strokeStyle=b.top>7?'#ed8276':'#93c9cc';c.lineWidth=1.6;c.strokeRect(p.x-w,p.z-d,w*2,d*2)
 if(w>18)word(Math.round(b.top)+'m',p.x,p.z+4,'#efdcdb',12)
}
if(s.collapse==null)for(let st of B.stations){
let p=xy(st),w=clamp(2*u,17,55),col='#4cd2ff'
c.fillStyle='#0b1527';c.fillRect(p.x-w/2,p.z-w*.31,w,w*.62)
line(p.x-w/2,p.z+w*.31,p.x+w/2,p.z+w*.31,col,2)
if(w>=34)word(B.parts[st.i],p.x,p.z+5,'#becde5',15)
}
cameraUI(eyes,s)
let a=xy(s.m)
if(s.m.destination){
 const dest=xy(s.m.destination)
 let from=a
 c.setLineDash([5,5])
 for(const q of [...s.m.destination.via,s.m.destination]){
  const to=xy(q);line(from.x,from.z,to.x,to.z,'#ffe273',3);from=to
 }
 c.setLineDash([]);circle(dest,11,null,'#ffe273',3);circle(dest,4,'#ffe273')
}
for(let p of [s.m,...s.kids]){
 let pos=xy(p),look=B.scoutAim(p),focused=p.id===cameraId
 let half=Math.atan(Math.tan(B.scoutFov*Math.PI/360)*16/9)
 c.beginPath();c.moveTo(pos.x,pos.z)
 if(p.latched||p.meal){circle(pos,21,null,'#64f8bb',2);continue}
 for(let n=0;n<=20;n++){
  let ray=B.vector(look.yaw+half*(n/10-1),look.pitch)
  let tip=xy(B.trace(s,p,ray,B.sightRange,'bounds').point)
  c.lineTo(tip.x,tip.z)
 }
 c.closePath();c.fillStyle=eyes.includes(p)?'#51eab62b':p===s.m?'#ff526528':focused?'#75dfff29':'#9ca7eb10';c.fill()
 c.lineWidth=focused?2:1;c.strokeStyle=eyes.includes(p)?'#4de6ad99':focused?'#7ddfffaa':p===s.m?'#ff808577':'#bbccff30';c.stroke()
}
for(const person of s.people)if(person.hp>0)circle(xy(person),6,'#ffb264','#602a18',2)
for(let p of s.kids){
 let q=radarChild(p),post=p.mode==='post'||p.mode==='guard',real=xy(p)
 if(B.dis(real,q)>3){line(q.x,q.z,real.x,real.z,'#eaf7ff88',1.5);circle(real,4.5,selection.includes(p.id)?'#ffda36':'#f3f7ff','#141823',1.5)}
 if(selection.includes(p.id)){
 const walker=p.target&&s.people[p.target-1]
 const dest=post?xy({x:p.tx,z:p.tz}):p.mode==='bite'?(walker?xy(walker):found?e:null):null
 if(dest){let color=post?'#ff8566':'#ffda36';c.setLineDash([6,5]);line(real.x,real.z,dest.x,dest.z,color,2);c.setLineDash([]);if(post)circle(dest,9,null,color,2)}
 }
 if(p.sipping)line(real.x,real.z,a.x,a.z,'#ff345477',3)
 if(p.gun)circle(q,17,null,'#ff7958',2)
 if(p.armor)circle(q,21,null,'#88faff',2.5)
}
for(const d of s.drops){
 const pos=xy(d)
 if(d.kind==='soul'){
  circle(pos,9,'#ff102c55','#ff4352',1.5);circle(pos,5,'#fff1de','#f72035',2)
 }else circle(pos,3.3,'#ff2849','#ffd5cb',1)
}
for(let shot of s.events)if(shot.type==='kidGun'&&s.t-shot.t<.48){
 let src=xy(shot),dst=xy({x:shot.tx,z:shot.tz})
 c.globalAlpha=Math.max(0,1-(s.t-shot.t)/.48);line(src.x,src.z,dst.x,dst.z,'#ff4931',5);circle(src,15,null,'#ffb787',3);c.globalAlpha=1
}
for(let b of s.shots)if(b.kind==='bullet'){
 let at=xy(b);line(at.x,at.z,at.x-b.dx*u*.086,at.z-b.dz*u*.086,'#ff614c',4);circle(at,3,'#ffefd5')
}
if(found){
circle(e,19,'#021526','#9beaff',2);circle(e,12,'#4bd5ff');word('헬창',e.x,e.z-29,'#85eaff')
}
if(main)circle(a,21,'#ffda3622','#ffda36',3)
if(s.m.armor)circle(a,25,null,'#88faff',2)
c.save();c.translate(a.x,a.z);c.rotate(B.scoutAim(s.m).yaw)
c.beginPath();c.moveTo(0,-18);c.lineTo(13,12);c.lineTo(0,6);c.lineTo(-13,12);c.closePath();c.fillStyle='#ff344f';c.fill();c.lineWidth=2;c.strokeStyle='white';c.stroke();c.restore()
if(!found||B.dis(a,e)>55)word('본체',a.x,a.z+34,'#ff9fa6')
for(let p of s.kids){let q=radarChild(p),sel=selection.includes(p.id);if(p.id===cameraId)circle(q,19,null,'#62eaff',3);circle(q,15,sel?'#ffdc39':'#f3f4ff','#060a1c',2);word(p.id,q.x,q.z+6,'#101828',17)
line(q.x-11,q.z+16,q.x+11,q.z+16,'#0b1324',4);line(q.x-11,q.z+16,q.x-11+22*p.hp/6,q.z+16,'#6df7ab',3)}
c.restore();c.strokeStyle='#5483b6';c.lineWidth=2;c.strokeRect(20,20,600,600)
if(drag){c.fillStyle='#ffdb3928';c.fillRect(drag.x,drag.z,drag.b.x-drag.x,drag.b.z-drag.z);c.strokeStyle='#ffdb39';c.strokeRect(drag.x,drag.z,drag.b.x-drag.x,drag.b.z-drag.z)}
const selected=s.kids.filter(k=>selection.includes(k.id))
const status=selected.some(k=>k.sipping)?'흡혈 중':selected.some(k=>k.mode==='post')?'이동 중':selected.some(k=>k.mode==='guard')?'위치 대기':selected.some(k=>k.mode==='bite')?'흡혈 접근':selected.length?'본체 따라가기':'번호 선택'
armory(s,selected)
html('selected',main?'본체　·　'+(s.m.destination?'이동 중':'목적지 선택'):'자식 '+selected.length+' / '+s.kids.length+'　·　'+status)
}
$('radar').onpointerdown=e=>{if(e.button!==0)return;let a=mapXY(e);drag={...a,b:a,child:pickChild(a),parent:B.dis(a,xy((mapFrame||s).m))<20};$('radar').setPointerCapture(e.pointerId)}
$('radar').onpointermove=e=>{if(drag)drag.b=mapXY(e)}
$('radar').onpointercancel=()=>{drag=null}
$('radar').onpointerup=e=>{if(!drag||e.button!==0)return;let a=mapXY(e),b=drag;drag=null
if(e.button===0&&B.dis(a,b)>9){selection=s.kids.filter(p=>{let q=radarChild(p);return (q.x-a.x)*(q.x-b.x)<=0&&(q.z-a.z)*(q.z-b.z)<=0}).map(p=>p.id);if(selection.length===1)monitor(selection[0]);return}
let enemy=inSight()&&B.dis(a,xy(B.lockPoint(mapFrame||s,'m')))<26,child=b.child??pickChild(a)
if(child){selectUnit(child,e.shiftKey);return}
if(b.parent||B.dis(a,xy((mapFrame||s).m))<20){selectUnit(0);return}
if(!selection.length){tone(142,.14);return}
let target=0,best=13
if(!enemy)for(const p of (mapFrame||s).people){
 if(!p.hp)continue
 const d=B.dis(a,xy(p))
 if(d<best){best=d;target=p.id}
}
commanded=true
cmd={ids:[...selection],mode:selection.includes(0)?'move':enemy||target?'bite':'post',target,x:(a.x-320)*mapRadius/300,z:(a.z-320)*mapRadius/300}
tone(540)}
let lastFlap=-1
function frame(now){
let delta=Math.min(.15,Math.max(0,(now-last)/1000));last=now
if(phase==='trailer')filmFrame(delta)
if(phase==='play'){
$('arena').style.visibility='visible'
if(canLook()){
 const dx=+!!held.lookRight-!!held.lookLeft,dy=+!!held.lookUp-!!held.lookDown
 if(dx||dy){
  yaw+=dx*delta*2.6*cfg.sense
  pitch=clamp(pitch+dy*delta*1.96*cfg.sense,-1.4,1.4)
 }
}
// Consume an elapsed-time fraction of accumulated input, even on frames with no new events.
if(!canLook())mouseYaw=mousePitch=0
else if(mouseYaw||mousePitch){
let f=1-Math.exp(-delta/.018)
yaw+=mouseYaw*f;pitch=clamp(pitch+mousePitch*f,-1.4,1.4)
mouseYaw*=1-f;mousePitch*=1-f
if(Math.abs(mouseYaw)<.00001){yaw+=mouseYaw;mouseYaw=0}
if(Math.abs(mousePitch)<.00001){pitch=clamp(pitch+mousePitch,-1.4,1.4);mousePitch=0}
}
if(role==='h'&&s.h.ex>=0&&s.h.lookYaw!=null){
 const aim=B.liftLook(s.h,yaw,pitch)
 yaw=s.h.lookYaw+aim.yaw;pitch=s.h.lookPitch+aim.pitch
}
if(net?.ready)sendControls(net,performance.now())
if(!net){acc+=delta;while(acc>=B.dt){prior=snapshot(s);let I=consume(),dummy={a:[],k:{}},bot=training?dummy:null;B.tick(s,role==='h'?I:bot,role==='m'?I:bot);acc-=B.dt}}
if(s.h.air>0){let wingBeat=Math.floor((B.flight(s.h).phase+.25)/(2*Math.PI));if(wingBeat!==lastFlap){lastFlap=wingBeat;noise(.19,1280,160,role==='h'?.52:.44/(1+B.dis(s.h,s.m)*.42))}}else lastFlap=-1
const dying=s.win&&(s.h.hp<=0||s.m.hp<=0),duration=dying?B.deathDuration:.55
if((s.win||B.cinematic(s))&&(shopping()||tac)){
 if(shopping())closeShop()
 if(tac)tactical()
}
$('hud').classList.toggle('cutscene',!!dying||B.cinematic(s))
if(s.win&&!finishAt)finishAt=now+1000*duration
if(s.win&&now>=finishAt)finish()
else{
let f=acc/B.dt
const display=withRhythm(s.win?B.finishMotion(s,clamp((now-finishAt)/1000+duration,0,duration)):net?networkView(net,now,delta):present(s,f),now)
music(display)
const view=B.sight(display,role,yaw,pitch)
shown={yaw,pitch,ray:view.ray,start:view.start,hit:view.hit}
if(s.h.ex<0)observe=false;view.observe=role==='h'&&observe
if(tac){updateCamera();view.monitor=cameraId;view.tactical=true}
let pt=render(display,role,yaw,pitch,s.win?delta*.52:delta,view)
shown.site=view.site;hud(now,pt,display);if(s.win)html('count',dying&&now<finishAt-625?'':s.win==='draw'?'DRAW':s.h.hp<=0||s.m.hp<=0?'<b>K.O.</b>':'<b>기권</b>')}
}
requestAnimationFrame(frame)}
requestAnimationFrame(frame)

const validRoom=/^[A-HJ-NP-Z2-9]{8}$/
function cancelRoom(){
 home();modes(true)
}
function friends(prefill='',error=''){
 if(!online()){
  dialog('친구 대전','<p>온라인 게임 페이지에서 방을 만들거나 친구의 초대 코드를 입력하세요.</p><div class="flex"><a class="primary" href="https://bulkersucker.vercel.app/#friends">친구 대전 열기</a></div>')
  return
 }
 dialog('친구 대전',`<div class="roomPanel">
  <div id="hostTools"><div class="row">방장 진영<div class="segments" id="roomRoles"><button data-role="h">헬창</button><button data-role="m">모기</button></div></div>
  <button class="primary" id="createRoom">방 만들기</button></div>
  <label for="room">초대받은 방에 입장</label>
  <div class="joinRoom"><input type="text" id="room" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="방 코드 8자리" aria-describedby="error"><button class="secondary" id="join">입장</button></div>
  <p role="alert" id="error"></p>
 </div>`)
 const options=[...$('roomRoles').children]
 function markRole(){for(const button of options)button.setAttribute('aria-pressed',button.dataset.role===role)}
 for(const button of options)button.onclick=()=>{choose(button.dataset.role);markRole()}
 markRole()
 if(prefill&&!error){
  show('hostTools',false)
  $('join').className='primary'
  $('dialogTitle').textContent='친구 대전 초대'
 }
 const field=$('room')
 field.value=prefill
 field.oninput=()=>{
  field.value=field.value.toUpperCase().split('#ROOM=').pop().replace(/[\s-]/g,'')
  $('error').textContent=''
 }
 field.onkeydown=e=>{if(e.key==='Enter'&&!e.repeat&&!e.isComposing){e.preventDefault();$('join').click()}}
 click('createRoom',()=>join())
 click('join',()=>{
  const code=field.value
  if(!validRoom.test(code)){$('error').textContent='초대받은 방 코드 8자리를 확인하세요.';field.focus();return}
  join(code)
 })
 $('error').textContent=error
 if(prefill||error){field.focus();field.select()}
}
click('friends',()=>friends())
click('copyRoom',async()=>{
 const n=net
 if(!n?.owner||!validRoom.test(n.code))return
 const invite=location.origin+location.pathname+'#room='+n.code
 try{await navigator.clipboard.writeText(invite);if(net===n)html('copyRoom','복사 완료')}
 catch{window.prompt('친구에게 보낼 초대 링크를 복사하세요.',invite)}
})
function invitation(){
 if(phase!=='home'||!online())return
 const match=location.hash.match(/^#room=([a-z0-9]{8})$/i)
 if(!match&&location.hash!=='#friends')return
 history.replaceState(null,'',location.pathname+location.search)
 closeDialog();showTitle();modes(true);friends(match?.[1].toUpperCase())
}
window.addEventListener('hashchange',invitation)
invitation()
function join(code){
 if(phase!=='home')return
 closeDialog();unlock();phase='wait'
 show('copyRoom',false);show('roomCode',false);html('copyRoom','초대 링크 복사')
 show('wait');$('home').inert=true
 html('waitText','');html('waitTitle',code?'방에 입장하는 중':'방을 만드는 중')
 $('cancel').focus({preventScroll:true})
 net={code,seq:0,ack:0,lag:30,sent:-Infinity,history:[],samples:[],jitter:0}
 startStream(net)
}
function roomError(n,reason){
 if(net!==n)return
 if(phase!=='wait'&&s?.win){
  n.closed=true;stopStream(n)
  $('again').disabled=false;html('again','새 방 만들기')
  return
 }
 const message=({full:'이미 두 명이 플레이 중인 방입니다.',missing:'방을 찾을 수 없습니다. 코드를 확인하거나 새로 초대받으세요.',
  busy:'서버가 혼잡합니다. 잠시 후 다시 시도하세요.',closed:'친구가 방을 나갔습니다.'})[reason]||'서버에 연결할 수 없습니다. 인터넷 연결을 확인하고 다시 시도하세요.'
 cancelRoom();friends(n.owner?'':n.code,message)
}
// Copy only changed branches. Old samples remain immutable for interpolation.
function mergeFrame(base,patch){
 if(!patch||typeof patch!=='object'||Array.isArray(patch))return patch
 let out=Array.isArray(base)?base.slice():{...base}
 for(let k of Object.keys(patch)){
  if(k==='__proto__'||k==='constructor'||k==='prototype')continue
  if(patch[k]?.$delete)delete out[k]
  else out[k]=mergeFrame(base?.[k],patch[k])
 }
 return out
}
function stopStream(n,leave=false){
 clearInterval(n.timer);clearTimeout(n.deadline);clearTimeout(n.retry)
 const ws=n.socket;n.socket=null;n.ready=false
 if(leave&&ws?.readyState===1)ws.send(JSON.stringify({op:'leave'}))
 ws?.close()
}
function startStream(n){
 let ws
 const reconnect=()=>{
  if(net!==n||n.socket!==ws)return
  stopStream(n)
  const now=performance.now()
  n.lost??=now
  if(!n.token||now-n.lost>20000)return roomError(n,'offline')
  if(phase==='wait')html('waitTitle','방에 다시 연결하는 중')
  else if(phase==='play')notify('서버 재연결 중',now)
  n.retry=setTimeout(()=>{if(net===n)startStream(n)},650)
 }
 try{ws=n.socket=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/api/rooms')}
 catch{return roomError(n,'offline')}
 n.deadline=setTimeout(reconnect,10000)
 ws.onclose=reconnect
 ws.onopen=()=>{
  if(n.socket!==ws)return
  const request=n.token?{op:'resume',code:n.code,token:n.token}:{op:n.code?'join':'create',code:n.code,role,look:look()}
  ws.send(JSON.stringify(request))
 }
 ws.onmessage=e=>{
  if(net!==n||n.socket!==ws)return
  try{
   const msg=JSON.parse(e.data),now=performance.now()
   if(msg.error)return roomError(n,msg.error)
   if(msg.ping){ws.send('{"op":"pong"}');return}
   if(msg.ready){
    clearTimeout(n.deadline)
    n.token=msg.token;n.code=msg.code;n.owner=msg.owner;n.ready=true;n.receive=now
    n.history=[];n.samples=[];n.pred=null;n.base=null;n.cursor=null;n.ver=0;n.lost=null
    if(phase==='play')notify('다시 연결했습니다',now)
    if(phase==='wait'){
     choose(msg.role)
     show('copyRoom',n.owner);show('roomCode',n.owner)
     $('roomCode').textContent=n.code
     html('waitTitle',n.owner?'친구를 기다리는 중':'대전 준비 중')
     html('waitText',n.owner?'나 · '+nameOf(role)+'　 /　 친구 · '+nameOf(opposite())+'<br>친구에게 방 코드나 초대 링크를 보내세요.':'내 진영 · '+nameOf(role))
     if(n.owner)$('copyRoom').focus({preventScroll:true})
    }
    if(n.again)ws.send('{"op":"again"}')
    let lastCheck=now
    n.timer=setInterval(()=>{
     if(n.socket!==ws)return
     const at=performance.now()
     // Give queued frames a chance to run after loading the 3D scene or waking a tab.
     if(at-lastCheck>1000)n.receive=at
     lastCheck=at
     if((phase==='play'||phase==='pause')&&!s?.win&&at-n.receive>5000)return reconnect()
     sendControls(n,at)
    },50)
    return
   }
   if(!msg.s&&(!msg.d||msg.v!==n.ver+1))return reconnect()
   if(n.round&&n.round!==msg.round){
    n.samples=[];n.pred=null;n.cursor=null;n.history=[];n.again=false
    phase='wait'
   }
   n.round=msg.round
   n.receive=now;n.ver=msg.v
   n.base=msg.s||mergeFrame(n.base,msg.d)
   if(msg.ack>n.ack){
    n.ack=msg.ack
    const item=n.history.find(x=>x.seq===msg.ack)
    if(item)n.lag=.75*n.lag+.25*clamp(now-item.at-16,0,180)
    n.history=n.history.filter(x=>x.seq>=msg.ack)
   }
   acceptState(n,n.base,now)
   n.receive=performance.now()
  }catch(error){console.error(error);reconnect()}
 }
}
function sendControls(n,now){
 const ws=n.socket
 if(!n.ready||ws?.readyState!==1||ws.bufferedAmount>8192||phase==='end'||phase==='wait'||s?.win)return
 const active=phase==='play',sig=active?[yaw,pitch,...Object.keys(held).filter(k=>held[k])].join('|'):phase
 const elapsed=now-n.sent
 if(!acts.length&&!cmd&&!press&&sig===n.sig&&elapsed<(active?45:220))return
 if(sig!==n.sig&&elapsed<8&&!acts.length&&!cmd&&!press)return
 const input=active?consume():{k:{},a:['cancelThrow']}
 n.sent=now;n.sig=sig
 const seq=++n.seq
 n.history.push({at:now,seq,k:input.k,yaw:input.yaw??yaw,pitch:input.pitch??pitch})
 if(n.history.length>60)n.history.shift()
 ws.send(JSON.stringify({input,seq}))
}
function acceptState(n,state,now){
 if(phase==='wait'){
  $('home').inert=false
  init(state);if(net!==n)return
  notify('클릭하여 마우스 조준 시작',now)
 }else if(state.t===s.t&&state.pre===s.pre&&!state.win)return
 const stamp=(state.t-state.pre)*1000,buf=n.samples
 const prev=buf.at(-1)
 if(prev){
  n.jitter=.9*n.jitter+.1*Math.abs(now-arrived-(stamp-prev.stamp))
  if(stamp-prev.stamp>210||now-arrived>300){buf.length=0;n.pred=null}
 }
 s=state;arrived=now
 buf.push({state,stamp,sample:snapshot(s)})
 if(buf.length>10)buf.shift()
 if(s.win&&phase==='pause'){phase='play';show('pause',false)}
}
function networkView(n,now,delta){
 const buf=n.samples
 if(!buf.length)return s
 const age=Math.max(0,now-arrived),lastSample=buf.at(-1)
 const delay=clamp((n.ready?38:54)+1.35*n.jitter,38,115)
 const target=n.cursor=Math.min(lastSample.stamp,Math.max(n.cursor??-Infinity,lastSample.stamp+age-delay))
 let i=0
 while(i<buf.length-1&&buf[i+1].stamp<=target)i++
 let a=buf[i],b=buf[i+1],out=a.state
 if(b){prior=a.sample;out=present(b.state,clamp((target-a.stamp)/(b.stamp-a.stamp),0,1))}
 if(s.pre>0||s.win)return out
 const player=s[role]
 if(role==='h'?player.ex>=0:player.latched||player.meal){
  n.pred=null
  return {...out,[role]:player}
 }
 // Estimate only free movement, reconciling against the latest server position.
 // Replay recent input changes so a release or a reversal takes effect immediately.
 const move=(p,k,angle,ms,tilt=pitch)=>B.predictMove(s,role,p,k,angle,ms/1000,tilt)
 let predicted=move(n.pred||player,held,yaw,Math.min(50,delta*1000))
 if(!predicted||age>240){n.pred=null;return {...out,[role]:player}}
 let at=now-Math.min(155,age+n.lag*.5),goal=player,keys=n.history[0]
 for(const entry of n.history){
  if(entry.at>at&&keys){goal=move(goal,keys.k,keys.yaw,entry.at-at,keys.pitch);at=entry.at}
  keys=entry
 }
 goal=move(goal,keys?.k||held,keys?.yaw??yaw,Math.max(0,now-at),keys?.pitch)
 let error=B.dist(predicted,goal)
 if(error>1.5)predicted=goal
 else{
  const f=1-Math.exp(-delta*(error>.45?19:8))
  for(const k of ['x','y','z'])predicted[k]+=(goal[k]-predicted[k])*f
 }
 n.pred=predicted
 return {...out,[role]:{...player,...predicted}}
}
