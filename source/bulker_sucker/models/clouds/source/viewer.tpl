<!doctype html>
<html lang="ko">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>구름 모델 · BULKER SUCKER</title>
<style>
*{box-sizing:border-box}
html{height:100%;color:#183b5d;font:14px/1.4 system-ui,"Apple SD Gothic Neo",sans-serif}
body{margin:0;height:100%;overflow:hidden;background:linear-gradient(#4da1e8 0%,#80c7f7 59%,#cde8f8)}
canvas{display:block;width:100%;height:100%;touch-action:none;cursor:grab;outline-offset:-3px}
canvas:active{cursor:grabbing}
nav,footer{position:absolute;left:50%;transform:translateX(-50%);display:flex;gap:3px;align-items:center;justify-content:center;padding:5px;border-radius:30px;border:1px solid #ffffff82;background:#f5fbfff0;box-shadow:0 3px 20px #1c589719;max-width:98%}
nav{top:clamp(12px,4vh,44px)}
footer{bottom:clamp(12px,4vh,44px);background:#ffffffad}
button{font:inherit;font-weight:660;letter-spacing:-.02em;background:none;border:0;color:inherit;border-radius:24px;cursor:pointer;white-space:nowrap;padding:9px clamp(10px,1.6vw,22px)}
button:hover{background:#daeaf4}
button[aria-pressed=true]{color:#fff;background:#214668}
button:focus-visible{outline:2px solid #442a69;outline-offset:1px}
footer button{font-size:13px}
p{position:absolute;bottom:clamp(14px,4vh,44px);left:3%;font-size:13px;opacity:.83}
#fallback{position:absolute;inset:0;display:grid;place-content:center;text-align:center;font-size:16px}
#fallback img{width:100vw;max-height:81vh;object-fit:contain;margin-bottom:12px}
[hidden]{display:none!important}
@media (max-width:820px){p{display:none}}
@media (max-width:480px){button{padding:8px 11px;font-size:13px}footer button{padding:7px 11px}}
</style>
<canvas id="clouds" tabindex="0" aria-label="구름 3D 모델. 드래그 또는 방향키로 회전하고 휠이나 두 손가락으로 확대할 수 있습니다."></canvas>
<nav aria-label="구름 선택">
<button aria-pressed="true">함께 보기</button><button>뭉게구름</button><button>긴 구름</button><button>꼬마 구름</button>
</nav>
<p>드래그로 회전 · 휠로 확대</p>
<footer><button id="reset">기본 시점</button><button id="below">밑에서 보기</button><button id="spin" aria-pressed="false">자동 회전</button></footer>
<div id="fallback" hidden><img src="Clouds.png" alt="구름 모델 세 종류">WebGL 지원 브라우저에서 3D 모델을 돌려 볼 수 있어요.</div>
<script>~THREE~</script>
<script>
'use strict'
function gallery(T){
 const canvas=document.querySelector('canvas')
 const buttons=document.querySelectorAll('nav button')
 const spin=document.getElementById('spin')
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-6,6,4,-4,.1,60)
 cam.position.z=20
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 renderer.outputColorSpace=T.SRGBColorSpace
 const paint=new T.MeshBasicMaterial({vertexColors:true})
 // The three embedded GLBs each contain one indexed primitive with per-vertex daylight.
 function cloud(encoded){
  const file=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)).buffer
  const len=new DataView(file).getUint32(12,true)
  const data=JSON.parse(new TextDecoder().decode(new Uint8Array(file,20,len)))
  const prim=data.meshes[0].primitives[0],geometry=new T.BufferGeometry()
  function attr(i){
   const a=data.accessors[i],v=data.bufferViews[a.bufferView]
   const Type={5121:Uint8Array,5123:Uint16Array,5126:Float32Array}[a.componentType]
   const width={VEC3:3,VEC4:4,SCALAR:1}[a.type]
   return new T.BufferAttribute(new Type(file,28+len+v.byteOffset,width*a.count),width,!!a.normalized)
  }
  geometry.setAttribute('position',attr(prim.attributes.POSITION))
  geometry.setAttribute('color',attr(prim.attributes.COLOR_0))
  geometry.setIndex(attr(prim.indices))
  const mesh=new T.Mesh(geometry,paint)
  scene.add(mesh)
  return mesh
 }
 const clouds=['~Cumulus~','~Breeze~','~Puff~'].map(cloud)
 const wide=[[-1.715,.68,.97,7,14],[1.688,-1.54,.907,-5,7],[3.24,1.22,.84,-14,12]]
 const tall=[[-.45,2.25,.93,8,14],[.12,-2.46,.97,-5,7],[.73,-.19,.86,-14,12]]
 let pick=0,zoom=1,yaw=0,tilt=0,below=false,rotating=false,dirty=true
 const rad=Math.PI/180,clamp=T.MathUtils.clamp
 function draw(){
  const w=canvas.clientWidth,h=canvas.clientHeight,ratio=w/h
  const vertical=ratio<.89,layout=vertical?tall:wide
  const width=pick?8.6:vertical?7.5:10.8
  const height=pick?5.2:vertical?10.2:6.65
  const size=Math.max(height,width/ratio)/zoom
  Object.assign(cam,{top:size/2,bottom:-size/2,left:-size*ratio/2,right:size*ratio/2})
  cam.updateProjectionMatrix()
  clouds.forEach((obj,i)=>{
   obj.visible=!pick||pick===i+1
   const [x,y,s,a,b]=layout[i]
   obj.position.set(pick?0:x,pick?0:y,0)
   obj.scale.setScalar(pick?(i===2?1.99:1):s)
   obj.rotation.set(tilt-(below?0:b*rad),yaw+a*rad,0,'XYZ')
  })
  renderer.render(scene,cam)
  dirty=false
 }
 function resize(){
  renderer.setPixelRatio(Math.min(2,devicePixelRatio))
  renderer.setSize(canvas.clientWidth,canvas.clientHeight,false)
  dirty=true
 }
 function auto(flag){rotating=flag;spin.setAttribute('aria-pressed',String(flag))}
 function reset(low=false){
  auto(false);below=low;zoom=1;tilt=low?-1.43:0;yaw=0;dirty=true
 }
 buttons.forEach((b,i)=>b.onclick=()=>{
  pick=i
  buttons.forEach((option,n)=>option.setAttribute('aria-pressed',String(n===pick)))
  reset()
 })
 document.getElementById('reset').onclick=canvas.ondblclick=()=>reset()
 document.getElementById('below').onclick=()=>reset(true)
 spin.onclick=()=>auto(!rotating)
 function move(dx,dy){
  yaw+=dx*.009;tilt=clamp(tilt+dy*.009,-1.59,1.79);dirty=true
 }
 const pointers=new Map()
 function gap(){const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});auto(false)
 }
 canvas.onpointermove=e=>{
  const p=pointers.get(e.pointerId);if(!p)return
  const old=pointers.size===2?gap():0
  const x=e.clientX-p.x,y=e.clientY-p.y
  p.x=e.clientX;p.y=e.clientY
  if(pointers.size===1)move(x,y)
  else if(old>0){zoom=clamp(zoom*gap()/old,.56,4);dirty=true}
 }
 canvas.onpointercancel=canvas.onpointerup=canvas.onlostpointercapture=e=>pointers.delete(e.pointerId)
 canvas.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.0015),.56,4);dirty=true}
 canvas.onkeydown=e=>{
  if(e.key==='Home')reset()
  if(e.key.startsWith('Arrow')){
   e.preventDefault();auto(false)
   move(14*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),14*((e.key==='ArrowDown')-(e.key==='ArrowUp')))
  }
 }
 let last=0
 function frame(t){
  if(rotating){yaw+=.00052*Math.min(65,t-last);dirty=true}
  last=t
  if(dirty)draw()
  requestAnimationFrame(frame)
 }
 addEventListener('resize',resize)
 resize();frame(0)
}
try{gallery(THREE)}catch(error){
 document.getElementById('fallback').hidden=false
 console.error(error)
}
</script>
</html>
