<!doctype html>
<html lang="ko">
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>BULKER SUCKER · 캐릭터 모델</title>
<style>
*{box-sizing:border-box}html{color-scheme:dark;--accent:#ffc286;--dim:#b5afc0}body{margin:0;background:#19171e;color:#f6f3f1;font:15px/1.5 system-ui,'Apple SD Gothic Neo',sans-serif;letter-spacing:-.02em}
main{height:100dvh;display:grid;grid-template-columns:minmax(0,1fr) clamp(282px,23vw,366px)}
.stage{position:relative;min-height:0;isolation:isolate;background:radial-gradient(ellipse at 41% 74%,#443c50 0%,#302a38 42%,#201d26 80%,#19171e)}
canvas{position:absolute;inset:0;display:block;width:100%;height:100%;cursor:grab;touch-action:none;outline-offset:-3px}
canvas:active{cursor:grabbing}button,a{font:inherit;font-weight:640;color:inherit;text-decoration:none}
button{cursor:pointer;border:1px solid transparent;border-radius:9px;background:none;transition:background .14s,color .14s}
button:hover,a:hover{color:var(--accent)}
button:focus-visible,a:focus-visible,input:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
header,.under{display:flex;align-items:center;justify-content:space-between;gap:1em;position:absolute;left:4%;width:92%;pointer-events:none}
header{top:4%}header button,.under button{pointer-events:auto}
.logo{display:flex;gap:.58em;align-items:center;letter-spacing:-.04em;font:bold italic clamp(17px,1.7vw,26px)/1 Arial,sans-serif}
.logo svg{width:1.14em;fill:var(--accent)}
#reset,#auto{display:flex;gap:7px;align-items:center;padding:9px 12px;font-size:13px;background:#201d26c2;border:1px solid #ffffff26}
button svg,.under svg,a svg{width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.under{bottom:4%;color:#cfc9d4;font-size:13px}
.tips{display:flex;gap:.55em;align-items:center}.tips svg:nth-of-type(2){margin-left:1em}
aside{min-width:0;overflow:auto;scrollbar-width:thin;background:#19171e;border-left:1px solid #ffffff12;padding:clamp(26px,4vh,52px) clamp(20px,2vw,32px);display:flex;flex-direction:column}
section+section,footer{border-top:1px solid #ffffff17}
section{padding:22px 0}section:first-child{padding-top:0}
h1{font-size:clamp(23px,2vw,29px);line-height:1.28;margin:10px 0 19px;font-weight:830}
.eyebrow{font:700 11px/1.4 system-ui;color:var(--accent);letter-spacing:.19em}
h2{font-size:15px;margin:0 0 12px;font-weight:720}h2 small{font-size:12px;font-weight:570;color:var(--dim);float:right;line-height:22px}
.group{display:flex;gap:4px;padding:4px;border-radius:12px;background:#29262f}.group button{flex:1;padding:7px 0;font-size:13px;color:#c2becb;}
.group button:hover{background:#413a49;color:white}.group button[aria-pressed=true]{color:#201b1b;background:#ffcb97}
#angles{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}#angles button{font-size:13px;padding:8px 0;display:flex;flex-direction:column;align-items:center;gap:5px;color:var(--dim);border-color:#ffffff18}
#angles svg{width:26px;height:26px;stroke-width:1.1}
#angles button:hover,#angles button[aria-pressed=true]{color:var(--accent);border-color:#eab48582;background:#efb17f0c}
#levels{margin-bottom:14px}
label{display:flex;align-items:center;gap:12px;font-size:13px;color:#e0dce6;min-height:30px}
label span{width:26px;flex-shrink:0}
input{min-width:0;flex:1;cursor:pointer;accent-color:var(--accent);margin:0}
input[type=range]{appearance:none;height:4px;border-radius:3px;background:linear-gradient(to right,#edb47c var(--pct),#46404d var(--pct))}
input::-webkit-slider-thumb{appearance:none;background:#ffe1bb;width:13px;height:13px;border-radius:100%}
output{width:34px;text-align:right;color:var(--dim);font-size:12px;font-variant-numeric:tabular-nums}
#flap{display:flex;width:100%;align-items:center;justify-content:space-between;font-size:14px;padding:0}
#flap i{display:block;width:35px;height:21px;background:#4d4757;border-radius:13px;padding:3px}
#flap i:before{content:'';display:block;background:white;border-radius:100%;width:15px;height:15px}
#flap[aria-pressed=true] i{background:var(--accent)}#flap[aria-pressed=true] i:before{margin-left:auto;background:#201d26}
#auto[aria-pressed=true]{color:#ffc286;border-color:#ffc28677}
footer{margin-top:auto;padding-top:18px;display:flex;justify-content:space-around;font-size:12px;color:#cdc7d6}
footer a{display:flex;gap:6px;align-items:center;padding:6px}footer svg{width:15px}
[hidden]{display:none!important}
#fallback{position:absolute;inset:0;background:#221e29;display:grid;place-content:center;justify-items:center;text-align:center;z-index:3}
#fallback img{width:100%;max-height:68vh;object-fit:contain}
@media(max-width:760px){main{height:auto;display:block}.stage{height:58dvh;min-height:300px;position:sticky;top:0;z-index:2}.logo{font-size:16px}#auto,#reset{font-size:12px;padding:6px 10px}.tips{font-size:11px}.tips svg{width:14px}
aside{display:grid;grid-template-columns:1fr 1fr;padding:14px 5%;column-gap:18px;border-left:0}section{padding:14px 0}section:first-child{display:flex;align-items:center;justify-content:space-between;grid-column:1/-1;padding:0 0 14px}h1{font-size:18px;margin:0}.eyebrow{display:none}#select{width:57%}#angles{grid-template-columns:1fr 1fr}#angles button{flex-direction:row;justify-content:center}#muscle{grid-column:2;grid-row:2/span 2}footer{grid-column:1/-1}h2 small{display:none}label{gap:6px}}
</style>
<main>
 <div class="stage">
  <canvas id="model" aria-label="3D 모델. 드래그로 회전, 휠로 확대, 방향키로 시점 이동" tabindex="0"></canvas>
  <header><div class="logo"><svg viewBox="0 0 36 28"><path d="M9 2h7L7 26H0ZM19 2h7l-9 24h-7ZM29 2h7l-9 24h-7Z"/></svg>BULKER SUCKER</div>
  <button id="reset"><svg viewBox="0 0 24 24"><path d="M3 4v6h6M4 9a9 9 0 1 1 0 7"/></svg>시점 초기화</button></header>
  <div class="under"><div class="tips"><svg viewBox="0 0 24 24"><path d="M12 2v20m-4-4 4 4 4-4M8 6l4-4 4 4M2 12h20m-4-4 4 4-4 4M6 8l-4 4 4 4"/></svg>드래그 회전<svg viewBox="0 0 24 24"><rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/></svg>휠 확대</div>
  <button id="auto" aria-pressed="false"><svg viewBox="0 0 24 24"><path d="M20 8c-2-2-5-3-8-3C6 5 2 8 2 12s4 7 10 7 10-3 10-7M20 3v5h-5"/></svg>자동 회전</button></div>
  <div id="fallback" hidden><img src="Duo.png" alt="헬창과 모기"><p>3D로 보려면 WebGL을 지원하는 브라우저에서 열어 주세요.</p></div>
 </div>
 <aside>
  <section><span class="eyebrow">MODEL STUDY &nbsp; / &nbsp; 01</span><h1>캐릭터 모델</h1>
   <div class="group" id="select"><button data-view="duo" aria-pressed="true">함께 보기</button><button data-view="h">헬창</button><button data-view="m">모기</button></div>
  </section>
  <section><h2>시점</h2><div id="angles"></div></section>
  <section id="muscle"><h2>근육 성장 <small>부위별 조절</small></h2>
   <div class="group" id="levels"><button data-level="0" aria-pressed="true">기본</button><button data-level="50">중간</button><button data-level="100">최대</button></div>
   <div id="sliders"></div>
  </section>
  <section id="wings"><button id="flap" aria-pressed="false">모기 날갯짓<i></i></button></section>
  <footer><a id="getH" download="Bulker.glb">헬창 GLB</a><a id="getM" download="Sucker.glb">모기 GLB</a></footer>
 </aside>
</main>
<script>~THREE~</script>
<script>
'use strict'
const $=id=>document.getElementById(id),T=THREE
const bytes=encoded=>Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)).buffer
const hFile=bytes('~H~'),mFile=bytes('~M~')
for(const [id,file] of [['getH',hFile],['getM',mFile]]){
 const a=$(id);a.href=URL.createObjectURL(new Blob([file],{type:'model/gltf-binary'}))
 a.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24"><path d="M12 2v13m-5-5 5 5 5-5M4 16v5h16v-5"/></svg>')
}
// The two local GLBs use tightly packed, non-sparse vertex attributes and PBR factors.
function readModel(buffer){
 const d=new DataView(buffer),length=d.getUint32(12,true),start=28+length
 const data=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,length)))
 const mats=data.materials.map(m=>{
  const p=m.pbrMetallicRoughness,rgba=p.baseColorFactor||[1,1,1,1],blend=m.alphaMode==='BLEND'
  const material=new T.MeshStandardMaterial({color:new T.Color().fromArray(rgba),roughness:p.roughnessFactor,metalness:0,transparent:blend,depthWrite:!blend,opacity:rgba[3]})
  material.name=m.name
  if(blend){material.emissive.copy(material.color).multiplyScalar(.19);material.roughness=.44}
  return material
 })
 const sizes={SCALAR:1,VEC3:3}
 function attr(index){
  const a=data.accessors[index],v=data.bufferViews[a.bufferView],count=sizes[a.type]
  const Typed={5126:Float32Array,5123:Uint16Array,5125:Uint32Array,5121:Uint8Array}[a.componentType]
  return new T.BufferAttribute(new Typed(buffer,start+(v.byteOffset||0)+(a.byteOffset||0),a.count*count),count)
 }
 function node(idx){
  const n=data.nodes[idx],obj=new T.Group()
  obj.name=n.name
  if(n.translation)obj.position.fromArray(n.translation)
  if(n.rotation)obj.quaternion.fromArray(n.rotation)
  if(n.scale)obj.scale.fromArray(n.scale)
  if(n.mesh!==undefined){
   const mesh=data.meshes[n.mesh]
   for(const p of mesh.primitives){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',attr(p.attributes.POSITION));geo.setAttribute('normal',attr(p.attributes.NORMAL));geo.setIndex(attr(p.indices))
    if(p.targets?.length){
     geo.morphTargetsRelative=true
     geo.morphAttributes.position=p.targets.map((t,i)=>{const a=attr(t.POSITION);a.name=mesh.extras.targetNames[i];return a})
     if(p.targets.every(t=>t.NORMAL!==undefined))geo.morphAttributes.normal=p.targets.map(t=>attr(t.NORMAL))
    }
    const part=new T.Mesh(geo,mats[p.material])
    part.castShadow=part.receiveShadow=!part.material.transparent
    obj.add(part)
   }
  }
  for(const child of n.children||[])obj.add(node(child))
  return obj
 }
 return node(data.scenes[data.scene||0].nodes[0])
}


function studio(){
 const canvas=$('model')
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
 renderer.outputColorSpace=T.SRGBColorSpace
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-2,2,1,-1,.01,40)
 const man=readModel(hFile),bug=readModel(mFile),wingL=bug.getObjectByName('Wing.L'),wingR=bug.getObjectByName('Wing.R')
 scene.add(man,bug)
 const hemi=new T.HemisphereLight(0xfff5ff,0xf2cacc,1.27)
 scene.add(hemi)
 function light(color,power,x,y,z,shadow=false){
  const obj=new T.DirectionalLight(color,power)
  obj.position.set(x,y,z)
  if(shadow){
   obj.castShadow=true
   obj.shadow.mapSize.set(2048,2048)
   Object.assign(obj.shadow.camera,{left:-3,right:3,bottom:-3,top:3,near:.1,far:16})
   obj.shadow.camera.updateProjectionMatrix()
   obj.shadow.bias=-.00018
   obj.shadow.normalBias=.0035
   obj.shadow.radius=4
  }
  scene.add(obj)
 }
 light(0xffe5d0,2.04,-3,6,4,true)
 light(0xffebef,.87,4,3,4)
 light(0xe4d6ff,2.52,1,4,-4)
 const plane=new T.Mesh(new T.PlaneGeometry(200,200),new T.ShadowMaterial({opacity:.17}))
 plane.rotation.x=-Math.PI/2;plane.receiveShadow=true;plane.position.y=-.003;scene.add(plane)
 const pad=document.createElement('canvas');pad.width=pad.height=128
 const ctx=pad.getContext('2d'),falloff=ctx.createRadialGradient(64,64,0,64,64,64)
 for(const [k,c] of [[0,'#000c'],[.38,'#0007'],[1,'#0000']])falloff.addColorStop(k,c)
 ctx.fillStyle=falloff;ctx.fillRect(0,0,128,128)
 const shadow=new T.CanvasTexture(pad)
 function pool(root,x,z,w,d,a){
  const plane=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shadow,transparent:true,opacity:a,depthWrite:false}))
  plane.rotation.x=-Math.PI/2;plane.position.set(x,.001,z);root.add(plane);return plane
 }
 const soles=[-1,1].map(side=>pool(man,side*.15,.043,.392,.58,.9))
 pool(man,0,0,1.14,.68,.47)
 pool(bug,0,-.036,1.14,1.88,.67)
 for(const s of [-1,1])for(const [x,z] of [[.894,-1.442],[1.146,.225],[.898,1.453]])pool(bug,s*x*.244,-z*.244,.16,.13,.81)
 let mode='duo',yaw=0,tilt=.116,zoom=1,focus=1.02,spin=false,flap=false,heroPose=true
 let heroAngle=.679,bugAngle=-.858,dirty=true,phase=0,panX=0,panY=0
 const deg=Math.PI/180,range=(a,b,c)=>Math.max(b,Math.min(c,a))
 const growth={Arms:0,Shoulders:0,Chest:0,Back:0,Legs:0}
 function indicators(id,attr,value){
  for(const b of $(id).querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset[attr]===String(value)))
 }
 function fit(){
  const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight),ratio=w/h
  const vertical=mode==='m'?1.93:2.78
  const horizontal=mode==='duo'?4.32:mode==='h'?1.90:2.22
  const cycle=Math.max(vertical,horizontal/ratio)/zoom
  Object.assign(cam,{left:-cycle*ratio/2,right:cycle*ratio/2,top:cycle/2,bottom:-cycle/2})
  cam.updateProjectionMatrix()
  dirty=true
 }
 function reflow(){
  renderer.setPixelRatio(Math.min(devicePixelRatio,2))
  renderer.setSize(canvas.clientWidth,canvas.clientHeight,false)
  fit()
 }
 new ResizeObserver(reflow).observe(canvas)
 function update(){
  man.traverse(o=>{
   if(!o.morphTargetDictionary)return
   for(const [key,idx] of Object.entries(o.morphTargetDictionary))o.morphTargetInfluences[idx]=growth[key]/100
  })
  soles.forEach((sole,i)=>sole.position.x=(i?1:-1)*(.15+.060*growth.Legs/100))
  for(const input of $('sliders').querySelectorAll('input')){
   const v=growth[input.name]
   input.value=v;input.style.setProperty('--pct',v+'%');input.nextElementSibling.value=v+'%'
  }
  const values=Object.values(growth)
  indicators('levels','level',values.every(n=>n===values[0])?values[0]:-1)
  dirty=true
 }
 for(const [key,label] of Object.entries({Arms:'팔',Shoulders:'어깨',Chest:'가슴',Back:'등',Legs:'하체'})){
  const row=document.createElement('label')
  row.innerHTML='<span>'+label+'</span><input type="range" name="'+key+'" min="0" max="100" value="0"><output>0%</output>'
  $('sliders').appendChild(row)
  row.querySelector('input').oninput=e=>{growth[key]=+e.target.value;update()}
 }
 $('levels').onclick=e=>{
  const b=e.target.closest('button');if(!b)return
  for(const k in growth)growth[k]=+b.dataset.level
  update()
 }
 function toggleSpin(v){spin=v;$('auto').setAttribute('aria-pressed',v)}
 function layout(){
  const both=mode==='duo'
  man.visible=mode!=='m';bug.visible=mode!=='h'
  $('muscle').hidden=!man.visible;$('wings').hidden=!bug.visible
  man.position.set(both?-1.085:0,0,0)
  bug.position.set(both?.605:0,0,0)
  bug.scale.setScalar(both?1.44:1.045)
  focus=mode==='m'?.481:1.018
  if(both&&!heroPose)focus=.991
  indicators('select','view',mode)
  fit()
 }
 function home(){
  heroPose=true;toggleSpin(false)
  yaw=panX=panY=0;tilt=.107;zoom=1
  heroAngle=.679;bugAngle=-.858
  layout();indicators('angles','angle','')
 }
 function face(angle){
  heroPose=false;toggleSpin(false)
  yaw=panX=panY=0;zoom=1;tilt=angle===3?Math.PI*.4999:.036
  heroAngle=bugAngle=[0,-Math.PI/2,Math.PI,0][angle]
  indicators('angles','angle',angle);layout()
 }
 ;['정면','측면','후면','위'].forEach((label,i)=>{
  const sides=['M4 8v11l9 3V11z','M13 11v11l8-5V6z','M4 8v11l9 3V11z','M4 8l9 3 8-5-9-3z']
  const b=document.createElement('button')
  b.dataset.angle=i
  b.innerHTML='<svg viewBox="0 0 25 25"><path d="M4 8l8-5 9 3v11l-8 5-9-3zM4 8l9 3 8-5m-8 5v11"/><path d="'+sides[i]+'" fill="currentColor" fill-opacity=".46"/>'+(i===2?'<path d="M8 12v4m-2-2h4"/>':'')+'</svg>'+label
  b.onclick=()=>face(i);$('angles').appendChild(b)
 })
 $('select').onclick=e=>{const b=e.target.closest('button');if(b){mode=b.dataset.view;home()}}
 $('auto').onclick=()=>{if(tilt>1.43)tilt=.18;toggleSpin(!spin);indicators('angles','angle','')}
 $('flap').onclick=()=>{flap=!flap;$('flap').setAttribute('aria-pressed',flap);dirty=true}
 $('reset').onclick=canvas.ondblclick=home
 function opened(side){
  function basis(x,y){
   x.normalize()
   const z=x.clone().cross(y).normalize()
   return new T.Matrix4().makeBasis(x,z.clone().cross(x),z)
  }
  const src=basis(new T.Vector3(1.469*side,1.63,-2.942),new T.Vector3(-.194*side,1.4,-.09))
  const dst=basis(new T.Vector3(3.25*side,.06,-1.5),new T.Vector3(-.5*side,0,-1))
  return new T.Quaternion().setFromRotationMatrix(dst.multiply(src.invert()))
 }
 const openL=opened(1),openR=opened(-1)
 const touches=new Map()
 let pinch=0
 function spacing(){const [a,b]=touches.values();return Math.hypot(a.x-b.x,a.y-b.y)}
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);toggleSpin(false)
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(touches.size===2)pinch=spacing()
 }
 canvas.onpointermove=e=>{
  const last=touches.get(e.pointerId);if(!last)return
  const dx=e.clientX-last.x,dy=e.clientY-last.y
  last.x=e.clientX;last.y=e.clientY
  if(touches.size===2){
   const d=spacing();zoom=range(zoom*d/Math.max(1,pinch),.62,4);pinch=d;fit();return
  }
  if(e.shiftKey||e.buttons===2){
   const f=2*cam.top/canvas.clientHeight;panX-=dx*f;panY+=dy*f
  }else{
   yaw-=dx*.009;tilt=range(tilt+dy*.008,-.035,1.569)
   indicators('angles','angle','')
  }
  dirty=true
 }
 canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>touches.delete(e.pointerId)
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.addEventListener('wheel',e=>{
  e.preventDefault();zoom=range(zoom*Math.exp(-e.deltaY*.0014),.62,4);fit()
 },{passive:false})
 canvas.onkeydown=e=>{
  if(e.code==='Home')home()
  if(!e.code.startsWith('Arrow'))return
  e.preventDefault();toggleSpin(false)
  yaw+=((e.code==='ArrowLeft')-(e.code==='ArrowRight'))*deg*10
  tilt=range(tilt+((e.code==='ArrowUp')-(e.code==='ArrowDown'))*.1,0,1.569)
  indicators('angles','angle','');dirty=true
 }
 let last=0
 function draw(now){
  requestAnimationFrame(draw)
  const dt=Math.min(.055,(now-last)/1000);last=now
  if(!dirty&&!spin&&!(flap&&bug.visible))return
  dirty=false
  if(spin)yaw+=dt*.61
  phase+=dt*19
  const beat=flap?.39*Math.sin(phase):0
  const spread=T.MathUtils.smoothstep(tilt,.56,1.49)
  wingL.quaternion.identity().slerp(openL,spread);wingL.rotateZ(beat)
  wingR.quaternion.identity().slerp(openR,spread);wingR.rotateZ(-beat)
  man.rotation.y=heroAngle-yaw;bug.rotation.y=bugAngle-yaw
  if(mode==='duo')bug.scale.setScalar(1.44-.17*spread)
  const dist=7,rad=dist*Math.cos(tilt)
  const target=new T.Vector3(panX,focus+panY,0)
  cam.position.set(0,dist*Math.sin(tilt),rad).add(target)
  cam.lookAt(target)
  renderer.render(scene,cam)
 }
 update();home();reflow();draw(0)
}
try{studio()}catch(e){console.error(e);$('fallback').hidden=false}
</script></html>
