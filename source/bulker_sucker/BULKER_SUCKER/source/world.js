// One low-resolution colour gradient and three instanced cloud silhouettes.
// Everything follows camera translation, so even the highest player stays below the sky.
function nightSky(T,scene,tex,lite){
 const halo=tex(64,64,c=>{
  const g=c.createRadialGradient(32,32,0,32,32,32)
  for(let [n,v] of [[0,1],[.2,.6],[.6,.16],[1,0]])g.addColorStop(n,'rgba(255,245,216,'+v+')')
  c.fillStyle=g;c.fillRect(0,0,64,64)
 })
 const sky=new T.Group(),bank=new T.Group()
 scene.add(sky);sky.add(bank)
 const geom=new T.SphereGeometry(191,18,16),a=geom.attributes.position,colors=[]
 const hazy=new T.Color(0x645b81),aqua=new T.Color(0x203d79),blue=new T.Color(0x070e27)
 for(let j=0;j<a.count;j++){
  const y=a.getY(j)/191
  const c=y<.26?hazy.clone().lerp(aqua,T.MathUtils.smoothstep(y,-.1,.34)):aqua.clone().lerp(blue,T.MathUtils.smoothstep(y,.26,.93))
  colors.push(c.r,c.g,c.b)
 }
 geom.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const dome=new T.Mesh(geom,new T.MeshBasicMaterial({side:T.BackSide,vertexColors:true,fog:false,depthWrite:false}))
 // Render the sky after opaque geometry to avoid shading the covered pixels indoors.
 dome.renderOrder=80;dome.frustumCulled=false;sky.add(dome)
 // A small moon and a sparse star field stay at infinity, behind the moving clouds.
 const stars=[]
 for(let j=0;j<(lite?145:285);j++){
  const az=j*2.39996323,lift=.13+1.24*((j*137.19)%293)/293
  stars.push(177*Math.sin(az)*Math.cos(lift),177*Math.sin(lift),177*Math.cos(az)*Math.cos(lift))
 }
 const starGeo=new T.BufferGeometry()
 starGeo.setAttribute('position',new T.Float32BufferAttribute(stars,3))
 const lights=new T.Points(starGeo,new T.PointsMaterial({color:0xafc3dc,fog:false,size:1.18,sizeAttenuation:false,depthWrite:false}))
 lights.renderOrder=81;sky.add(lights)
 const moonMap=tex(256,256,c=>{
  const a=c.createRadialGradient(128,128,0,128,128,128)
  for(const [r,color] of [[0,'#fffdf0'],[.203,'#fff8dd'],[.211,'#ffefcc97'],[.26,'#fff6d644'],[.55,'#a1c4ff1c'],[1,'#88aaff00']])a.addColorStop(r,color)
  c.fillStyle=a;c.fillRect(0,0,256,256)
 })
 const moon=new T.Sprite(new T.SpriteMaterial({map:moonMap,fog:false,transparent:true,depthWrite:false}))
 moon.position.set(-26,53,-148);moon.scale.set(59,59,1);sky.add(moon)
 const white=new T.MeshBasicMaterial({vertexColors:true,color:0x354670,fog:false}),banks=[]
 const pose=new T.Object3D(),n=lite?5:8
 for(const [index,name] of ['Cumulus','Breeze','Puff'].entries()){
  const cloud=new T.InstancedMesh(bakedShape(T,name),white,n)
  const placements=[]
  cloud.geometry.computeBoundingSphere()
  cloud.frustumCulled=false;cloud.renderOrder=81;bank.add(cloud)
  banks.push({cloud,placements})
  for(let j=0;j<n;j++){
   const a=(j+.35*index+.11*Math.sin(j*33+index))*Math.PI*2/n
   const lift=[.34,.17,.57][index]+.114*Math.cos(j*13.69+index*1.9)+(j%4===2?.31:0)
   const d=[132,149,110][index]
   pose.position.set(d*Math.cos(lift)*Math.sin(a),d*Math.sin(lift),-d*Math.cos(lift)*Math.cos(a))
   pose.rotation.set(0,-a+(j%2?Math.PI:0)+.3*Math.sin(j),0)
   pose.scale.setScalar([5.9,4.3,3.5][index]*(1+.25*Math.cos(j*9.36+index)))
   pose.updateMatrix()
   placements.push({matrix:pose.matrix.clone(),bounds:cloud.geometry.boundingSphere.clone().applyMatrix4(pose.matrix)})
  }
 }
 const sphere=new T.Sphere()
 return {halo,dispose(){halo.dispose()},update(t,camera,frustum){
  sky.position.copy(camera.position);bank.rotation.y=.004*t
  bank.updateWorldMatrix(true,false)
  for(const {cloud,placements} of banks){
   cloud.count=0
   for(const item of placements){
    sphere.copy(item.bounds).applyMatrix4(bank.matrixWorld)
    if(frustum.intersectsSphere(sphere))cloud.setMatrixAt(cloud.count++,item.matrix)
   }
   cloud.visible=cloud.count>0
   if(cloud.visible)cloud.instanceMatrix.needsUpdate=true
  }
 }}
}
// Compact, local indexed meshes. Geometry is decoded once and shared by every instance.
function bakedShape(T,key,swatches){
 const [count,payload]=softShapes[key],raw=atob(payload),sky=!swatches,stride=sky?9:11
 const buf=Uint8Array.from(raw,c=>c.charCodeAt(0)),view=new DataView(buf.buffer)
 const xyz=new Float32Array(3*count),rgb=new Float32Array(xyz.length),normal=sky?null:new Float32Array(xyz.length)
 const palette=sky?null:softShapes.colors.map(k=>new T.Color(swatches[k]))
 for(let i=0;i<count;i++){
  const off=i*stride
  for(let j=0;j<3;j++){
   xyz[i*3+j]=view.getInt16(off+2*j,true)/8192
   if(sky)rgb[i*3+j]=buf[off+6+j]/255
   else normal[i*3+j]=view.getInt8(off+6+j)/127
  }
  if(!sky){
   const c=palette[buf[off+9]],light=buf[off+10]/255
   rgb[3*i]=c.r*light;rgb[3*i+1]=c.g*light;rgb[3*i+2]=c.b*light
  }
 }
 const tri=new Uint16Array((buf.length-count*stride)/2)
 for(let i=0;i<tri.length;i++)tri[i]=view.getUint16(count*stride+i*2,true)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(xyz,3))
 geo.setAttribute('color',new T.BufferAttribute(rgb,3))
 if(normal)geo.setAttribute('normal',new T.BufferAttribute(normal,3))
 geo.setIndex(new T.BufferAttribute(tri,1))
 return geo
}

const palette={
 skin:[0xf3a270,0x995434,0xffc49c,0x744531],
 kit:[0x29262e,0x278378,0x7968ad,0xd56339,0x14161e],
 hair:[0x492828,0x211d28,0x8a4734,0xe1a24a],
 wing:[0xeb263e,0xfb9d32,0x9669d8,0x19a68e],
 eyes:[0x271f27,0xffb224,0x35c3eb,0x9fd756],
 membrane:[0xe2d7ff,0xfee3bb,0xffcbef,0xb3f6e2]
}
const accessories={gear:['기본','선글라스','헤드폰','둘 다'],crest:['기본','꽃가루','왕관','헤드셋']}
function modelTools(T,style){
const V=T.Vector3,lite=style.lite
const group=(p,x=0,y=0,z=0)=>{let a=new T.Group();p.add(a);a.position.set(x,y,z);return a}
// Three tangent points per corner, connected by bevels. Use 44 triangles for small pieces or 92 for curved edges.
function softBox(rx,ry,rz,rounded=false){
 const v=[],n=[],idx=[]
 const r=[rx,ry,rz]
 for(let i=0;i<8;i++){
  for(let a=0;a<3;a++)for(let j=0;j<3;j++){
   const s=i&(1<<j)?1:-1
   v.push(s*(a===j?.5:.5-r[j]))
   n.push(s*(a===j?1:.115))
  }
 }
 function tri(a,b,c){
  const A=new V().fromArray(v,a*3),B=new V().fromArray(v,b*3),C=new V().fromArray(v,c*3)
  if(B.sub(A).cross(C.sub(A)).dot(A)>0)idx.push(a,b,c);else idx.push(a,c,b)
 }
 function quad(a,b,c,d){tri(a,b,c);tri(a,c,d)}
 // For large props, bisect each quarter-circle once. The six flat faces stay cheap.
 const mids=[]
 if(rounded)for(let i=0;i<8;i++)for(let a=0;a<3;a++){
  mids.push(v.length/3)
  for(let j=0;j<3;j++){
   const sign=i&(1<<j)?1:-1
   v.push(sign*(.5-r[j]*(a===j?1:1-Math.SQRT1_2)))
   n.push(sign*(a===j?.11:Math.SQRT1_2))
  }
 }
 for(let i=0;i<8;i++){
  const k=3*i
  if(rounded){
   const [x,y,z]=mids.slice(k,k+3)
   tri(x,y,z);tri(k,y,z);tri(k+1,x,z);tri(k+2,x,y)
  }else tri(k,k+1,k+2)
  for(let a=0;a<3;a++){
   const b=(a+1)%3,c=(a+2)%3,j=i^(1<<a),adj=i^(1<<b),l=i^(1<<c)
   if(i<j){
    if(rounded){
     quad(k+b,3*j+b,mids[3*j+a],mids[k+a])
     quad(mids[k+a],mids[3*j+a],3*j+c,k+c)
    }else quad(k+b,3*j+b,3*j+c,k+c)
   }
   if(i<adj&&i<l)quad(3*i+a,3*adj+a,3*(adj^(1<<c))+a,3*l+a)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
 geo.setAttribute('normal',new T.Float32BufferAttribute(n,3));geo.normalizeNormals()
 geo.setIndex(idx);return geo
}
const bevels=new Map(),flat=new T.BoxGeometry(),box=softBox(.1,.16,.1)
const orb=new T.SphereGeometry(.5,lite?9:13,lite?6:9),rod=new T.CylinderGeometry(.5,.5,1,lite?8:12),cone=new T.CylinderGeometry(.04,.5,1,lite?8:12),mats=new Map()
function matte(opts){return new T.MeshLambertMaterial(opts)}
function mat(c){
 if(c.isMaterial)return c
 if(!mats.has(c))mats.set(c,typeof c==='string'&&c[0]==='!'?new T.MeshBasicMaterial({color:c.slice(1)}):matte({color:c}))
 return mats.get(c)
}
function mesh(p,geo,c,x,y,z,w,h,d){let o=new T.Mesh(geo,mat(c));o.scale.set(w,h,d);o.position.set(x,y,z);p.add(o);return o}
function cube(p,c,x,y,z,w,h,d,round=.22){
 const m=Math.min(w,h,d)
 if(!round||m<.035||Math.max(w,h,d)>m*36)return mesh(p,flat,c,x,y,z,w,h,d)
 const radius=[w,h,d].map(t=>Math.max(1,Math.round(64*round*m/t))/64)
 const smooth=round>=.31&&m>(lite?.172:.09)
 const key=radius.join()+smooth
 if(!bevels.has(key))bevels.set(key,softBox(...radius,smooth))
 return mesh(p,bevels.get(key),c,x,y,z,w,h,d)
}
function ball(p,...args){return mesh(p,orb,...args)}
const up=new V(0,1,0),disc=new T.CylinderGeometry(.5,.5,1,lite?12:16)
function bar(p,c,a,b,r,geo=r>.235?disc:rod){let v=new V(...a),u=new V(...b),mid=v.clone().lerp(u,.5),o=mesh(p,geo,c,...mid.toArray(),r,u.distanceTo(v),r);o.quaternion.setFromUnitVectors(up,u.sub(v).normalize());return o}
// Merge only rigid parts. Keep the index and smooth normals, including mirrored hands.
function batch(p,print=null){
 p.updateWorldMatrix(true,true)
 const inv=p.matrixWorld.clone().invert(),v=new V(),data=[0,1].map(()=>({xyz:[],rgb:[],norm:[],ii:[],uv:[]}))
 p.traverse(o=>{
  if(!o.isMesh||o.material.map)return
  const {position:a,color,normal}=o.geometry.attributes,idx=o.geometry.index,c=o.material.color
  const unlit=o.material.isMeshBasicMaterial?1:0,{xyz,rgb,norm,ii,uv}=data[unlit],offset=xyz.length/3
  const mt=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld),nm=new T.Matrix3().getNormalMatrix(mt)
  for(let k=0;k<a.count;k++){
   v.fromBufferAttribute(a,k).applyMatrix4(mt);xyz.push(v.x,v.y,v.z)
   if(color)rgb.push(color.getX(k),color.getY(k),color.getZ(k))
   else rgb.push(c.r,c.g,c.b)
   if(print&&!unlit){
    const face=o.userData.print&&o.geometry.attributes.uv
    if(face)uv.push(face.getX(k)*.881+.0595,face.getY(k)*.881+.0595)
    else uv.push(.01,.01)
   }
   if(!unlit){v.fromBufferAttribute(normal,k).applyNormalMatrix(nm);norm.push(v.x,v.y,v.z)}
  }
  const rev=mt.determinant()<0
  for(let k=0;k<(idx?idx.count:a.count);k+=3){
   const i=idx?idx.getX(k):k,j=idx?idx.getX(k+1):k+1,l=idx?idx.getX(k+2):k+2
   ii.push(offset+i,offset+(rev?l:j),offset+(rev?j:l))
  }
 })
 p.clear()
 data.forEach(({xyz,rgb,norm,ii,uv},j)=>{
  if(!ii.length)return
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  if(!j)geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
  if(uv.length)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(ii)
  p.add(new T.Mesh(geo,j?new T.MeshBasicMaterial({vertexColors:true}):matte({vertexColors:true,map:print})))
 })
}
function tex(w,h,draw){
 const a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'),w,h)
 const t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=lite?1:2;return t
}
function plane(p,map,x,y,z,w,h,flat=false){let o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide}));o.material.forceSinglePass=true;o.position.set(x,y,z);if(flat)o.rotation.x=-Math.PI/2;p.add(o);return o}
const dark=0x303343,iron=0x586579,silver=0xb7c6d1,blue='!#61cde6',red='!#ff4353',white='!#fff8ed',gold='!#ffcd51'
function actors(scene){
 const paint=Object.fromEntries(Object.entries(palette).map(([k,v])=>[k,v[style[k]]??v[0]]))
 const nogear=style.kit===4
 const {skin,kit,hair,wing,eyes,membrane}=paint,milk=0xfff7f4,ink=0x292631,shorts=nogear?0x282b38:0x666473
 const tone=(color,f)=>new T.Color(color).multiplyScalar(f).getHex()
 const dye={Apricot:skin,Peach:tone(skin,.71),Espresso:0x241f26,Terracotta:0x913e37,Umber:tone(hair,.75),Cacao:hair,Chestnut:tone(hair,1.32),Chalk:milk,Milk:milk,Black:ink,
  Cinnamon:0x79423f,Rosewood:0x85504a,Mocha:0x5a3535,Oxblood:tone(wing,.58),Crimson:tone(wing,.82),Carmine:wing}
 const library={},painted=matte({vertexColors:true})
 const satin=new T.MeshPhongMaterial({vertexColors:true,specular:0x242127,shininess:27})
 const shellFinish=new T.MeshPhongMaterial({vertexColors:true,specular:0x3e3338,shininess:25})
 // Key and edge lights in view space only affect the players. A broad soft
 // key keeps faces bright even when the camera orbits past the ceiling light.
 function characterFinish(material){
  material.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 eyeDir=normalize(vViewPosition);
    float facing=clamp(dot(eyeDir,normal),0.,1.);
    float rim=1.-facing;
    float key=max(dot(normal,vec3(-.49,.57,.66)),0.);
    float top=smoothstep(-.6,.85,normal.y);
    float edge=smoothstep(-.22,.94,abs(normal.x)+.54*normal.y);
    vec3 soft=diffuseColor.rgb*(vec3(.105,.085,.086)+vec3(.477,.374,.314)*key);
    vec3 bounce=mix(vec3(1.,.36,.135),vec3(.31,.66,1.),smoothstep(-.5,.65,normal.x));
    outgoingLight=outgoingLight*.90+soft;
    outgoingLight*=.88+.12*smoothstep(-.6,.12,normal.y);
    outgoingLight+=bounce*(.23+.53*top)*edge*rim*rim*(.51+diffuseColor.rgb);
    outgoingLight+=vec3(.13,.108,.10)*pow(max(0.,dot(normal,normalize(eyeDir+vec3(-.55,.84,.12)))),28.)*top;
    #include <opaque_fragment>`)
  }
 }
 const dot=new T.SphereGeometry(.5,7,5)
 const trim=tone(kit,.57),binding=tone(kit,1.62)
 // A small glint keeps the original dot eyes legible in the shade.
 function sparkle(p,x,y,z,r){mesh(p,dot,0xfff9ef,x,y,z,r,r,r*.63)}
 function piece(p,key,x=0,y=0,z=0,s=1,mirror=1){
  const geo=library[key]??=bakedShape(T,key,key==='bug'?{...dye,Espresso:eyes}:dye)
  return mesh(p,geo,painted,x,y,z,s*mirror,s,s)
 }
 // End caps are optional where two skin sections meet.
 function form(p,c,profile,sides=lite?12:16,cut=0,ends=cut?1:3){
  const vv=[],ii=[],colors=[],base=new T.Color(c)
  profile.forEach(([y,w,d,z=0,shade=1,tint],j)=>{
   const row=tint==null?base:new T.Color(tint)
   for(let k=0;k<sides;k++){
    const u=2*Math.PI*k/sides,sz=Math.sin(u),cx=Math.cos(u)
    const dip=cut*T.MathUtils.smoothstep(y,.346,.642)*Math.max(0,-sz)**3
    // Two subtle ridges and a soft centre fold follow chest growth.
    const chest=cut?Math.exp(-((y-.449)**2)/.006)*Math.max(0,-sz):0
    const fold=chest*Math.exp(-cx*cx*55)
    const side=cut?Math.max(0,Math.abs(cx)-.76)*.85:0
    const light=shade*(1-side-.23*fold+.11*chest)
    colors.push(row.r*light,row.g*light,row.b*light)
    vv.push(cx*w,y-dip,sz*d+z-.022*chest+.015*fold)
    if(j){let a=(j-1)*sides+k,b=(j-1)*sides+(k+1)%sides;ii.push(a,a+sides,b,b,a+sides,b+sides)}
   }
  })
  const top=(profile.length-1)*sides
  for(let i=1;i<sides-1;i++){if(ends&1)ii.push(0,i,i+1);if(ends&2)ii.push(top,top+i+1,top+i)}
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vv,3));geo.setIndex(ii);geo.computeVertexNormals()
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  let o=new T.Mesh(geo,painted);p.add(o);return o
 }
 const body=group(scene),torso=group(body,0,.91,0)
 const belt=group(body)
 form(belt,shorts,[[.722,.122,.11,0,.61],[.752,.194,.137,0,.72],[.812,.254,.15],[.875,.258,.152],[.923,.236,.151,0,.68]])
 form(belt,ink,[[.882,.239,.161],[.898,.247,.163],[.946,.243,.159],[.958,.227,.152]])
 cube(belt,0x454354,0,.914,-.161,.076,.038,.015,.25)
 cube(belt,ink,0,.914,-.17,.055,.02,.008)
 batch(belt)
 const neck=group(torso)
 bar(neck,tone(skin,.64),[0,.544,0],[0,.762,-.024],.192);batch(neck)
 const spine=group(torso),lats=[]
 const rings=lite?20:nogear?40:28,neckline=nogear?.048:.115
 form(spine,skin,[[.445,.196,.128],[.506,.225,.141],[.56,.219,.141,0,.95],[.605,.185,.128,0,.82],[.631,.146,.108,0,.72],[.652,.091,.082,0,.52]],rings)
 const shirtStart=spine.children[0].geometry.attributes.position.count
 const jersey=form(spine,kit,[[.018,.221,.145,0,.66],[.068,.235,.16],[.082,.233,.16,0,.84],[.122,.221,.151],
  [.234,.241,.157],[.316,.281,.174,-.002,.96],[.36,.298,.182,-.004,.82],[.402,.314,.199,-.005],
  [.465,.32,.201,-.006,1.12],[.519,.308,.19],[.561,nogear?.313:.282,.18],[.609,nogear?.27:.245,.157],
  [.628,.218,.15],[.644,.188,.132],[.646,.158,.107]],rings,neckline)
 // Fitted neckline and bottom ribbing.
 form(spine,nogear?0x414552:trim,[[.623,.228,.157],[.63,.22,.157],[.643,.192,.141],[.648,.165,.112]],rings,neckline)
 form(spine,binding,[[.038,.231,.154],[.046,.234,.159],[.054,.235,.16]],rings,.001)
 batch(spine)
 // Only the jersey receives the print. Use the actual shirt vertices so the
 // lettering follows muscle growth and swelling without a floating decal.
 const shirt=spine.children[0],clothUV=new Float32Array(shirt.geometry.attributes.position.count*2)
 const cut=jersey.geometry.attributes.position
 for(let i=0;i<cut.count;i++){
  const k=(shirtStart+i)*2
  clothUV[k]=.5+cut.getX(i)/.72
  clothUV[k+1]=(cut.getZ(i)>0?0:.5)+cut.getY(i)/1.44
 }
 shirt.geometry.setAttribute('uv',new T.BufferAttribute(clothUV,2))
 const printSize=nogear&&!lite?768:384
 const shirtPrint=tex(printSize,printSize*2,c=>{
  c.scale(printSize/512,printSize/512);c.fillStyle='#000';c.fillRect(0,0,512,1024)
  if(nogear){
   // The front and back use opposite UV directions on the same fitted mesh.
   c.save();c.translate(256,190);c.scale(-1,1)
   wordmark(c,'nogear',0,0,283,'#fffaf6')
   c.fillStyle='#f03932';c.fillRect(-13,29,26,4)
   c.restore()
   wordmark(c,'nogear',256,653,211,'#fffaf6')
   c.fillStyle='#f03932';c.fillRect(253,599,6,22)
   return
  }
  c.save();c.translate(170,195);c.scale(-1,1);gymPrint(c,0,0,122);c.restore()
  gymPrint(c,256,661,221)
  c.fillStyle='#ff3028';c.fillRect(220,686,72,5)
 })
 const back=group(spine)
 for(const n of [-1,1]){
// The same fan of muscle stays attached from the lumbar region to the upper arm.
// Blend two flexed shapes across the rib cage, keeping the inner seam anchored.
const joint=group(back,0,0,0),lat=group(joint)
const rows=lite?6:9,cols=lite?8:12,faces=[],colors=[]
const cloth=new T.Color(kit),seam=new T.Color(kit).multiplyScalar(.78)
function latShape(beat){
 const xyz=[]
 for(let r=0;r<=rows;r++){
  const u=r/rows,s=Math.sin(u*Math.PI),w=Math.pow(s,.62)
  for(let j=0;j<cols;j++){
   const a=j/cols*Math.PI*2,v=.5+.5*Math.cos(a),rear=Math.sin(a)
   const origin=.078-.039*s+.067*u*u
   const outer=.12+.123*u+.108*w*(.62+.42*u)
   const x=origin+(outer-origin)*v
   const pin=v*(.18+.93*u)*Math.pow(s,.45)
   const y=.086+.48*u+.045*v*s
   const z=.062+.058*s+.027*u+rear*(.008+.081*w)*(.84+.16*v)-.017*(1-v)**2-.015*v
   const flex=beat===0?0:pin
   const fan=beat>0?.245:.119
   xyz.push(n*(x+flex*fan),y+flex*(beat>0?.275:-.16),z+flex*(beat>0?.11:.196)+rear*flex*.018)
   if(!beat){
    const color=cloth.clone().lerp(seam,.09+.18*v+.08*Math.cos(15*u-4*v))
    colors.push(color.r,color.g,color.b)
    if(r){
     let b=(r-1)*cols+j,c=(r-1)*cols+(j+1)%cols
     if(n>0)faces.push(b,b+cols,c,c,b+cols,c+cols)
     else faces.push(b,c,b+cols,c,c+cols,b+cols)
    }
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setIndex(faces);geo.computeVertexNormals()
 // Ease the inside edge into the curved back of the vest, but keep the
 // outer ridge and the underside free to flex during flight.
 const normals=geo.attributes.normal,dir=new V(),rib=new V()
 for(let i=0;i<normals.count;i++){
  const a=i%cols/cols*2*Math.PI
  if(Math.sin(a)<0)continue
  const mix=1-T.MathUtils.smoothstep(Math.cos(a),-.78,.48)
  rib.set(1.85*xyz[3*i],.65*(xyz[3*i+1]-.34),1).normalize()
  dir.fromBufferAttribute(normals,i).lerp(rib,mix*.91).normalize()
  normals.setXYZ(i,dir.x,dir.y,dir.z)
 }
 return geo
}
const muscle=latShape(0),high=latShape(1),low=latShape(-1)
muscle.setAttribute('color',new T.Float32BufferAttribute(colors,3))
for(const key of ['position','normal'])muscle.morphAttributes[key]=[high.attributes[key],low.attributes[key]]
const blade=new T.Mesh(muscle,matte({vertexColors:true}))
lat.add(blade);lats.push({joint,lat,blade,n})
 }
 const head=group(torso,0,.88,-.035),band=milk
 piece(head,'head',0,0,0,1.094)
 if(!(style.gear&1))for(const n of [-1,1])sparkle(head,n*.077+.004,.011,-.203,.0105)
 if(style.gear&1){
  cube(head,ink,0,.006,-.223,.421,.023,.026)
  for(const n of [-1,1]){
   ball(head,0x242b3f,n*.092,0,-.23,.183,.108,.047).rotation.y=-.17*n
   bar(head,0x7bb5c9,[.052*n,.024,-.252],[.088*n,-.012,-.255],.01)
   bar(head,ink,[.18*n,.006,-.226],[.208*n,.024,.03],.021)
  }
 }
 if(style.gear&2){
  const pt=i=>[.267*Math.cos(i*Math.PI/10),.411*Math.sin(i*Math.PI/10),.04]
  for(let j=0;j<10;j++)bar(head,kit,pt(j),pt(j+1),.042)
  for(const n of [-1,1]){
   ball(head,kit,n*.256,-.039,.009,.117,.196,.17)
   ball(head,band,n*.298,-.039,.009,.04,.118,.113)
  }
 }
 batch(head)
 const ties=[-1,1].map(n=>{
  const a=group(head,-.004,.037,.243)
  const d=n>0?.302:.257
  cube(a,band,0,0,d/2,.074,.03,d,.39)
  cube(a,0xd1c7cf,0,0,d-.026,.075,.031,.012)
  batch(a)
  a.rotation.set(n>0?.66:.34,n*.72,n*.21)
  return a
 })
 // Neighboring sections share an open ring. Their separate mesh IDs still
 // locate a bite on the shoulder, upper arm, forearm, thigh or shin.
 const sides=lite?14:18,joins=[]
 function join(upper,lower,y,r,hinge=null){
  const hi=upper.children[0],lo=lower.children[0]
  const yLo=hinge?0:y
  // Both sides start with the same tangent, including the split at the deltoid.
  const a=hi.geometry.attributes.normal,b=lo.geometry.attributes.normal
  const v=new V(),u=new V()
  const last=lower.userData.skinCount-sides
  for(let i=0;i<sides;i++){
   v.fromBufferAttribute(a,i).add(u.fromBufferAttribute(b,last+i)).normalize()
   a.setXYZ(i,v.x,v.y,v.z);b.setXYZ(last+i,v.x,v.y,v.z)
  }
  function bind(mesh,at,other,offset){
   const geo=mesh.geometry,{position,normal,color}=geo.attributes
   const fit=mesh.userData.fit??={rest:{position:position.clone(),normal:normal.clone(),color},edges:[],version:0}
   fit.rest.normal.copyArray(normal.array)
   fit.edges.push({other,at,offset})
   position.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage)
   if(!geo.boundingSphere){geo.computeBoundingSphere();geo.boundingSphere.radius+=.18}
   return {mesh,fit,at,rows:[]}
  }
  joins.push({hi:bind(hi,y,lo,yLo-y),lo:bind(lo,yLo,hi,y-yLo),r,hinge,
   upperScale:hinge?hi.scale:upper.scale,lowerScale:lo.scale,prior:new T.Quaternion()})
 }
 function section(p,profile,ends,color=skin){
  form(p,color,profile,sides,0,ends)
  p.userData.skinCount=sides*profile.length
 }
 const limbs=[-1,1].map(n=>{
  const arm=group(torso,n*.335,.544,0),cap=group(arm),fore=group(arm,0,-.357,0)
  section(cap,[[-.12,.113,.116,-.005,.88],[-.092,.123,.122,-.002],[-.061,.134,.132],[-.024,.138,.135],
   [.009,.132,.129],[.041,.112,.114],[.069,.081,.085],[.087,.047,.052],[.095,.014,.017]],2,nogear?kit:skin)
  // Knit the cuff into the arm so it follows both growth and the shoulder seam.
  const cuff=nogear?[
   [-.178,.112,.122,-.011],[-.176,.116,.126,-.011,1,kit],
   [-.172,.116,.126,-.011,1,kit],[-.171,.116,.126,-.011,1,0xaba8ac],
   [-.168,.116,.126,-.011,1,0xaba8ac],[-.167,.116,.126,-.011,1,kit],
   [-.162,.116,.125,-.01,1,kit],[-.161,.116,.125,-.01,1,0xdd3029],
   [-.15,.115,.122,-.009,1,0xdd3029],[-.149,.115,.122,-.009,1,kit],
   [-.138,.113,.118,-.007,1,kit],[-.12,.113,.116,-.005,.88,kit]
  ]:[[-.163,.111,.12,-.01],[-.139,.11,.115,-.007],[-.12,.113,.116,-.005,.88]]
  batch(cap)
  section(arm,[[-.357,.079,.084,0,.82],[-.34,.079,.084,0,.86],[-.318,.082,.088],[-.303,.085,.092,-.002],
   [-.268,.098,.106,-.006],[-.229,.109,.12,-.011],[-.193,.113,.124,-.012],...cuff],0)
  section(fore,[[-.324,.049,.053],[-.237,.066,.069,0,.76],[-.193,.074,.08,0,.84],
   [-.14,.087,.093],[-.102,.094,.099],[-.074,.096,.1],[-.042,.09,.095],[-.019,.083,.087,0,.91],[-.009,.08,.085,0,.85],[0,.079,.084,0,.82]],1)
  form(fore,ink,[[-.285,.075,.076],[-.279,.087,.087],[-.268,.09,.09],[-.204,.09,.091],[-.193,.087,.088],[-.187,.077,.081]])
  form(fore,nogear?0xd73d37:0x514956,[[-.221,.091,.092],[-.211,.091,.092]])
  piece(fore,'fist',0,-.338,.006,1.16,-n)
  arm.remove(fore,cap);batch(arm);batch(fore)
  const upperMesh=arm.children[0];arm.add(fore,cap)
  // Taper the outer deltoid into the arm and lift the front of the biceps.
  // Both meshes get the same contour at the open ring before skinning.
  for(const part of [cap.children[0],upperMesh]){
   const geo=part.geometry,{position:a,color}=geo.attributes
   for(let j=0;j<a.count;j++){
    const x=a.getX(j),y=a.getY(j),z=a.getZ(j)
    const outer=T.MathUtils.smoothstep(n*x,-.07,.112)
    const seam=Math.exp(-((y+.124)**2)/.0028),belly=Math.exp(-((y+.218)**2)/.0021)
    const front=T.MathUtils.smoothstep(-z,0,.115)
    a.setXYZ(j,x*(1+.057*seam*outer),y,z*(1+.066*belly*front+.044*seam*(1-front)))
    const shade=1-seam*(.125*front+.06*(1-outer))
    color.setXYZ(j,color.getX(j)*shade,color.getY(j)*shade,color.getZ(j)*shade)
   }
   geo.computeVertexNormals()
  }
  const leg=group(body,n*.146,.85,0),calf=group(leg,0,-.387,0),shoe=group(calf,0,-.366,0)
  section(leg,[[-.387,.083,.093,-.004],[-.374,.084,.095,-.005],[-.355,.086,.098,-.006],[-.337,.088,.101,-.007],
   [-.309,.097,.108,-.005],[-.266,.111,.123],[-.217,.121,.132],[-.147,.124,.133,0,.73],[-.096,.12,.13],[.005,.088,.103]],2)
  form(leg,shorts,[[-.162,.121,.139,0,.67],[-.146,.138,.154],[-.108,.142,.158],[-.02,.134,.154],[.029,.121,.146],[.045,.11,.118,0,.72]])
  form(leg,0x484758,[[-.16,.129,.148],[-.154,.139,.157],[-.137,.141,.158]])
  cube(leg,nogear?0xe23934:band,.132*n,-.063,-.03,.016,.18,.032).rotation.z=n*.08
  section(calf,[[-.337,.065,.067],[-.22,.071,.074,.006,.81],[-.165,.085,.093,.016],
   [-.125,.093,.101,.018],[-.094,.094,.101,.015],[-.06,.088,.095,.009],
   [-.037,.083,.091,.003],[-.018,.082,.091,-.001],[-.009,.082,.092,-.003],[0,.083,.093,-.004]],1)
  form(calf,band,[[-.373,.077,.08],[-.242,.079,.082],[-.228,.085,.087],[-.218,.074,.078]])
  form(calf,ink,[[-.258,.081,.085],[-.247,.081,.085]])
  piece(shoe,'shoe',0,0,0,1,-n)
  calf.remove(shoe);batch(shoe);batch(calf)
  const shinMesh=calf.children[0];calf.add(shoe)
  leg.remove(calf);batch(leg)
  const thighMesh=leg.children[0];leg.add(calf)
  join(cap,arm,-.12,.121)
  join(arm,fore,-.357,.11,fore)
  join(leg,calf,-.387,.126,calf)
  return{arm,leg,fore,n,calf,shoe,cap,upperMesh,thighMesh,shinMesh}
 })
 // Skin only the narrow bands around the joints. Each ring blends the
 // widths of its two muscles and turns through part of the bend angle.
 const q=new T.Quaternion(),rot=new T.Quaternion(),point=new V(),normal=new V()
 function flex(){
  for(const joint of joins){
   const {hi,lo,r,hinge,upperScale:A,lowerScale:B,prior}=joint
   if(joint.width===A.x&&joint.lower===B.x&&hi.version===hi.fit.version&&lo.version===lo.fit.version&&
     (!hinge||prior.equals(hinge.quaternion)))continue
   joint.width=A.x;joint.lower=B.x
   if(hinge)prior.copy(hinge.quaternion)
   const dx=A.x-B.x,dy=A.y-B.y,offset=hinge?0:hi.at*dy
   for(const side of [hi,lo]){
    const {mesh,fit,at}=side,{position:P,normal:N}=mesh.geometry.attributes
    side.version=fit.version
    const upper=side===hi,own=upper?A:B,src=fit.swollen||fit.rest
    // A first bite subdivides this mesh once. Cache weights for the new rows.
    if(side.base!==fit.rest){
     side.base=fit.rest
     // Spread a large difference in shoulder and biceps mass over the full cap.
     const rows=new Map(),ys=fit.rest.position,span=hinge?2*r:r+.211
     for(let i=0;i<ys.count;i++){
      const d=ys.getY(i)-at
      if(d<=-r||d>=span-r)continue
      if(!rows.has(d)){
       const t=(d+r)/span
       rows.set(d,{dist:d,weight:t*t*(3-2*t),slope:6*t*(1-t)/span,indices:[]})
      }
      rows.get(d).indices.push(i)
     }
     side.rows=[...rows.values()]
    }
    if(hinge){q.copy(hinge.quaternion);if(!upper)q.invert()}
    for(const {dist,weight:w,slope,indices} of side.rows){
     const width=B.x+w*dx,height=B.y+w*dy
     const turn=upper?1-w:w
     if(hinge)rot.identity().slerp(q,turn)
     // Carry a swollen seam around the same arc on both sides of a bent joint.
     const axial=hinge?dist*height*(1-2*turn):0
     for(const i of indices){
      point.fromBufferAttribute(src.position,i);normal.fromBufferAttribute(src.normal,i)
      const d=point.y-at,along=d*height+offset*(w-(upper?1:0))
      // Different growth rates change the slope of the skin across the joint.
      normal.y=(normal.y*width-slope*dx*(point.x*normal.x+point.z*normal.z))/Math.max(.35,height+slope*(d*dy+offset))
      point.set(point.x*width,along-axial,point.z*width)
      if(hinge){point.applyQuaternion(rot);normal.applyQuaternion(rot)}
      point.y+=axial
      point.divide(own);normal.multiply(own).normalize()
      P.setXYZ(i,point.x,at+point.y,point.z);N.setXYZ(i,normal.x,normal.y,normal.z)
     }
    }
    P.needsUpdate=N.needsUpdate=true
   }
  }
 }
 body.traverse(o=>{if(o.isMesh&&o.material.vertexColors)o.material=satin})
 shirt.material=satin.clone();shirt.material.emissiveMap=shirtPrint;shirt.material.emissive.setHex(0xf6ece3)
 if(!style.portrait){
  for(const material of [satin,shirt.material,shellFinish])characterFinish(material)
 }
 // The two curved membranes share one small texture, including the veins.
 const wingMap=tex(128,384,(c,w,h)=>{
  const tint=new T.Color(membrane),white=new T.Color(0xfffbff)
  const glaze=c.createLinearGradient(0,0,w,0)
  for(const [at,value] of [[0,.96],[.055,.44],[.22,.13],[.56,.025],[.89,.18],[.97,.54],[1,1]])
   glaze.addColorStop(at,'#'+tint.clone().lerp(white,value).getHexString())
  c.fillStyle=glaze;c.fillRect(0,0,w,h)
  const prism=c.createLinearGradient(0,0,w,h)
  for(const [v,color] of [[0,'#ffd39b50'],[.27,'#b1faff50'],[.48,'#9583ff22'],[.76,'#ff87aa48'],[1,'#fff6d9a0']])
   prism.addColorStop(v,color)
  c.fillStyle=prism;c.fillRect(0,0,w,h)
  c.lineCap='round'
  function vein(width,points){
   for(const [color,shift] of [['#7961a94a',2],['#fffdf7ec',0]]){
    c.lineWidth=width;c.strokeStyle=color;c.beginPath()
    c.moveTo(points[0]+shift,points[1])
    for(let j=2;j<points.length;j+=4)c.quadraticCurveTo(points[j]+shift,points[j+1],points[j+2]+shift,points[j+3])
    c.stroke()
   }
  }
  vein(3.3,[49,0,30,86,38,188,42,291,69,368])
  vein(1.65,[36,113,58,151,84,163,113,178,127,215])
  vein(1.65,[42,240,71,258,88,280,108,304,124,306])
  vein(1.45,[47,269,17,281,3,308])
  vein(3.5,[2,0,1,150,2,383])
  vein(3.5,[126,0,125,150,126,383])
 })
 function wingShape(){
  const pos=[],uv=[],ii=[],steps=lite?13:18,cols=[-1,-.78,0,.8,1]
  for(let i=0;i<=steps;i++){
   const t=(1-Math.cos(Math.PI*i/steps))*.5
   const w=.144*Math.sqrt(Math.max(.0001,Math.sin(Math.PI*t**1.44)))
   for(let j=0;j<cols.length;j++){
    const u=cols[j],a=u*w,b=w*(1-u*u)*.21
    pos.push(t*.426-a*.39+b*.82,t*.087+.05*Math.sin(t*Math.PI)+a*.912+b*.29,t*.739+a*.088-b*.49)
    uv.push((u+1)*.5,1-t)
    const k=pos.length/3-1
    if(i&&j)ii.push(k-6,k-5,k-1,k-1,k-5,k)
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ii)
  return geo
 }
 const membraneGeo=wingShape(),leftWing=membraneGeo.clone().scale(-1,1,1)
 const wingMat=new T.MeshBasicMaterial({map:wingMap,transparent:true,opacity:.84,side:T.DoubleSide,depthWrite:false})
 wingMat.forceSinglePass=true
 // A slight bend and rounded foot keep six legs readable in silhouette.
 function limbTube(parent,path,sides=6){
  const points=path.map(([x,y,z])=>new V(x,y,z)),pos=[],colors=[],ii=[]
  let axis=new V(0,0,1)
  for(let j=0;j<points.length;j++){
   const p=points[j],tangent=points[Math.min(j+1,points.length-1)].clone().sub(points[Math.max(0,j-1)]).normalize()
   const normal=tangent.clone().cross(axis).normalize()
   axis=normal.clone().cross(tangent)
   const [, , ,r,c]=path[j],tint=new T.Color(c)
   for(let i=0;i<sides;i++){
    const a=2*Math.PI*i/sides,v=p.clone().addScaledVector(normal,r*Math.cos(a)).addScaledVector(axis,r*Math.sin(a))
    pos.push(v.x,v.y,v.z);colors.push(tint.r,tint.g,tint.b)
    const k=j*sides+i,l=j*sides+(i+1)%sides
    if(j)ii.push(k-sides,k,l,l,l-sides,k-sides)
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(ii);geo.computeVertexNormals();parent.add(new T.Mesh(geo,painted))
 }
 // Rounded shell plates sit outside the thorax, leaving the wing joints and sac free.
 const cuirass=new T.Group()
 ball(cuirass,0x263d56,0,.01,.003,.34,.304,.44)
 for(const n of [-1,1]){
  const plate=group(cuirass,n*.137,.029,.009)
  plate.rotation.z=-n*.26
  cube(plate,0x547598,0,0,0,.112,.216,.29,.42)
  cube(plate,0x95c7dc,n*.032,.045,-.016,.074,.108,.245,.43)
  cube(plate,0x39ebe1,n*.064,.02,.018,.017,.062,.102,.32)
  cube(plate,0x213451,0,-.035,.135,.134,.134,.075,.36)
 }
 cube(cuirass,0x71eafa,0,.152,.057,.116,.022,.12,.35)
 batch(cuirass)
 const shells=[]
 function insect(child=false){
  const p=child?new T.Group():group(scene),w=[],slot=child?1:0
  if(!shells[slot]){
   const core=new T.Group(),sac=new T.Group()
   if(child){
    ball(core,0x603738,0,0,0,.26,.24,.46)
    ball(core,0x79423f,0,.015,-.196,.35,.32,.375)
    bar(core,0x85504a,[0,-.025,-.323],[0,-.37,-.802],.069,cone)
    for(const n of [-1,1])ball(core,eyes,n*.074,.017,-.365,.041,.053,.04)
    ball(sac,wing,0,-.084,.242,.26,.25,.642).rotation.x=.29
   }else{
    piece(core,'bug');piece(core,'thorax');piece(sac,'sac')
    for(const n of [-1,1]){
     sparkle(core,n*.076+.004,.023,-.383,.012)
     // The antennae sit in front of the interchangeable crest.
     if(style.crest!==1){
      limbTube(core,[[n*.056,.129,-.273,.011,0x563134],[n*.084,.187,-.3,.009,0x7a4943],[n*.139,.229,-.34,.0055,0x8d534a]],5)
      mesh(core,dot,0x683d3b,n*.139,.229,-.34,.03,.03,.03)
     }
    }
   }
   for(const n of [-1,1]){
    for(let i=0;i<3;i++){
     const end=[[.218,-.38,-.352],[.28,-.38,.055],[.219,-.38,.355]][i]
     end[0]*=n
     const z=[-.15,-.009,.087][i],tip=end[2]
     if(child)bar(core,0x663e3a,[.104*n,-.024,z],end,.042)
     else{
      const x=end[0],knee=x*.9+.025*n
      limbTube(core,[[.092*n,-.015,z,.023,0x4c2c2c],[knee*.92,-.119,z+(tip-z)*.51,.0215,0x8c544d],
       [knee,-.148,z+(tip-z)*.6,.02,0x75423e],[x,-.348,tip,.0155,0x533338],
       [x+n*.009,-.369,tip,.018,0x442c31],[x+n*.01,-.382,tip,.003,0x442c31]])
     }
    }
    if(style.crest===1){
     bar(core,0x6a3d36,[n*.061,.124,-.221],[n*.144,.231,-.311],.019)
     ball(core,0xffb128,n*.144,.231,-.311,.112,.111,.112)
    }
    if(style.crest===3){
     ball(core,ink,n*.178,.02,-.206,.091,.197,.169)
     ball(core,wing,n*.206,.02,-.206,.066,.133,.118)
     bar(core,ink,[n*.177,.04,-.204],[n*.099,.17,-.204],.038)
    }
   }
   if(style.crest===3)bar(core,ink,[-.104,.17,-.204],[.104,.17,-.204],.038)
   if(style.crest===2){
    bar(core,0xf2b333,[0,.122,-.197],[0,.198,-.197],.252)
    for(let j=0;j<5;j++){
     const x=.089*Math.sin(j*1.257),z=-.199+.089*Math.cos(j*1.257)
     bar(core,0xffcb4e,[x,.18,z],[x*1.19,.274,z],.078,cone)
     ball(core,0xffdf69,x*1.19,.268,z,.04,.04,.04)
    }
   }
   batch(core);batch(sac)
   for(const part of [core,sac])part.children[0].material=shellFinish
   shells[slot]={core,sac}
  }
  const sac=shells[slot].sac.clone();sac.position.z=.143;p.add(shells[slot].core.clone(),sac)
  for(const n of [-1,1]){
   const f=group(p,n*.052,.09,-.065)
   const wing=mesh(f,n<0?leftWing:membraneGeo,wingMat,0,0,0,1,1,1)
   wing.rotation.y=n*.16;w.push(f)
  }
  const vest=cuirass.clone();vest.visible=false;p.add(vest)
  return{p,w,sac,vest}
 }
 return {body,torso,skin,spine,back,lats,neck,belt,head,ties,limbs,flex,insect}
}
return {group,box,flat,cone,mat,matte,mesh,cube,ball,bar,batch,tex,plane,dark,iron,silver,blue,red,white,gold,actors}
}

// Both lobby portraits and the fitting room use the actual match models.
let studioRenderer
function portraits(style){
 const T=THREE,scene=new T.Scene(),g=studioRenderer??=new T.WebGLRenderer({alpha:true,antialias:!style.lite})
 const {body,limbs,head,flex,insect}=modelTools(T,{...style,portrait:true}).actors(scene),bug=insect()
 const key=new T.DirectionalLight(0xfff3df,2.55),rim=new T.DirectionalLight(0xfff9eb,2)
 key.position.set(-4,7,-5);rim.position.set(3,4,4)
 scene.add(key,rim,new T.HemisphereLight(0xfffaff,0xf9debe,1.72))
 for(const {n,arm,fore,leg} of limbs){
  arm.rotation.set(-.14,0,n*.192)
  fore.rotation.set(.318,0,-n*.145)
  leg.rotation.z=n*.05
 }
 flex()
 head.rotation.y=.075
 bug.w.forEach((o,i)=>o.rotation.z=(i?1:-1)*.86)
 function draw(canvas,side,angle=0,icon=false){
  const human=side==='h',aspect=canvas.width/canvas.height
  const height=icon?(human?.8:1.21):human?2.44:Math.max(1.55,1.841/aspect)
  const cam=new T.OrthographicCamera(-height*aspect/2,height*aspect/2,height/2,-height/2,.1,30)
  body.visible=human;bug.p.visible=!human
  body.rotation.y=.47+angle
  bug.p.rotation.set(-.048,-.87+angle,-.038,'YXZ')
  const y=human?(icon?1.78:1.09):.07
  cam.position.set(0,y+(human?.51:.91),-6);cam.lookAt(0,y,0)
  g.setSize(canvas.width,canvas.height,false);g.render(scene,cam)
  const c=canvas.getContext('2d')
  c.clearRect(0,0,canvas.width,canvas.height);c.drawImage(g.domElement,0,0)
 }
 draw.dispose=()=>scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.emissiveMap?.dispose();o.material?.dispose()})
 return draw
}
function makeWorld(canvas,style){
const T=THREE,g=new T.WebGLRenderer({canvas,antialias:!style.lite,alpha:false,powerPreference:style.lite?'low-power':'high-performance'}),scene=new T.Scene(),cam=new T.PerspectiveCamera(66,1,.035,215),V=T.Vector3
g.resetState();scene.background=new T.Color(0x172954);scene.fog=new T.FogExp2(0x304672,.016)
const streetFog=scene.fog,filmFog=new T.FogExp2(0x293958,.0135)
let monitorMode=false,boom=0,lastRole='',quality=1,frameSum=0,frameCount=0
function resize(){
if(monitorMode){g.setDrawingBufferSize(style.lite?640:960,style.lite?360:540,1);cam.aspect=16/9;cam.updateProjectionMatrix();return}
let ratio=Math.min(devicePixelRatio,style.lite?1:1.35,Math.sqrt((style.lite?691200:2073600)/(innerWidth*innerHeight)))
g.setDrawingBufferSize(innerWidth,innerHeight,ratio*quality);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}resize();addEventListener('resize',resize)
// Keep structural faces at simulation coordinates. Large forms carry the colour;
// small printed details share a single sign or shopfront atlas.
const {group,box,cone,mat,matte,mesh,cube,ball,bar,batch,tex,plane,dark,iron,silver,blue,red,white,gold,actors}=modelTools(T,style)
const lite=style.lite
scene.add(new T.HemisphereLight(0xc6dfff,0xd89fb0,1.21))
const sun=new T.DirectionalLight(0xb2d5ff,1.39)
sun.position.set(8,12,7);scene.add(sun)
if(!lite){
 const fill=new T.DirectionalLight(0xffc18c,.66);fill.position.set(-4,5,-6);scene.add(fill)
}
const indoor=group(scene),shell=group(indoor),ceiling=group(indoor),outer=group(scene),city=group(scene),gate=group(scene)
const cream=0xfff0d8,pine=0x32736e,mint=0x81c8b6,orange=0xff9553,ice='!#fff9de'
// One overhead fixture for the training floor. Shopfront lighting is baked into the street.
const hallLight=new T.PointLight(0xffebcc,9.7,16,.85)
hallLight.position.set(0,5.46,0);indoor.add(hallLight)
const art=nightSky(T,scene,tex,lite)
// Only the front face of these markings is visible. Merge them into the wall batch.
const decalFace=new T.PlaneGeometry()
function inlay(p,c,x,y,z,w,h,inside=false){
 const o=new T.Mesh(decalFace,mat(c))
 o.position.set(x,y,z);o.scale.set(w,h,1)
 if(inside)o.rotation.y=Math.PI
 p.add(o);return o
}
function rounded(c,x,y,w,h,r,color){
 c.fillStyle=color;c.beginPath()
 r=Math.min(r,w/2,h/2)
 c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r)
 c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.fill()
}
// One top-down light atlas per surface. Project a reflected eye ray onto
// the fixture plane instead of drawing the whole city a second time.
const floorLights=[],ceilingPower={value:1}
function reflectedLight(indoorFloor){
 const res=indoorFloor?256:512
 const map=tex(res,res,(c,w)=>{
  c.fillStyle='#000';c.fillRect(0,0,w,w)
  c.translate(w/2,w/2)
  const scale=w/(indoorFloor?24:132)
  c.scale(scale,scale)
  function wash(x,z,a,b,color,power){
   c.save();c.translate(x,z);c.scale(a,b)
   const grad=c.createRadialGradient(0,0,0,0,0,1)
   grad.addColorStop(0,color);grad.addColorStop(.38,color+'aa');grad.addColorStop(1,color+'00')
   c.globalAlpha=power;c.fillStyle=grad;c.fillRect(-1,-1,2,2);c.restore()
  }
  c.globalCompositeOperation='lighter'
  if(indoorFloor){
   for(let i=-2;i<=2;i++)for(const n of [-1,1]){
    wash(i*4,n*4.81,2.6,6.1,'#bbcfff',.25)
    wash(i*4,n*4.81,.94,4.7,'#fff4db',.72)
   }
   return
  }
  for(const b of B.blocks){
   const side=Math.abs(b.x)>=Math.abs(b.z),dir=side?Math.sign(b.x):Math.sign(b.z)
   const face=side?b.w:b.l,span=side?b.l:b.w
   const color=tenants.find(t=>t[0]===b.name)?.[1]||'#ffe6c2'
   c.save();c.translate(b.x,b.z);c.rotate(side?dir*Math.PI/2:dir===1?0:Math.PI)
   wash(0,-face,span+1.8,6.9,color,.56)
   for(let j=-2;j<=2;j++){
    wash(j*span*.36,-face-.48,.8,5.8,color,.79)
    wash(j*span*.36,-face-.98,.94,2.32,j%2?'#ffd18f':'#ecf9ff',.68)
   }
   c.restore()
  }
 })
 floorLights.push(map)
 return map
}
function floorMap(map,y,width,mat=false){
 const o=new T.Mesh(new T.PlaneGeometry(width,width),new T.MeshBasicMaterial({map}))
 o.rotation.x=-Math.PI/2;o.position.y=y;scene.add(o)
 const lights=reflectedLight(mat)
 o.material.customProgramCacheKey=()=>mat?'mat':'street'
 o.material.onBeforeCompile=shader=>{
  shader.uniforms.fixtureMap={value:lights}
  shader.uniforms.fixturePower=mat?ceilingPower:{value:1}
  shader.fragmentShader='uniform sampler2D fixtureMap; uniform float fixturePower;\n'+
  shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 ground=(vMapUv-.5)*vec2(1.,-1.)*${width.toFixed(2)};
    vec2 ray=ground-cameraPosition.xz;
    float eyeHeight=max(.58,cameraPosition.y);
    vec2 lookup=ground+ray*(${mat?'5.68':'2.5'}/eyeHeight);
    vec2 uvLight=.5+lookup*vec2(1.,-1.)/${mat?'24.':'132.'};
    float grazing=dot(ray,ray)/(dot(ray,ray)+eyeHeight*eyeHeight);
    vec3 bounce=texture2D(fixtureMap,uvLight).rgb;
    float gloss=${mat?'.094':'.177'}*grazing*fixturePower;
    outgoingLight+=bounce*gloss;
    #include <opaque_fragment>`)
 }
}
const floorSize=lite?768:1024
const matFloor=tex(floorSize,floorSize,(c,w)=>{
 c.scale(w/1024,w/1024)
 c.fillStyle='#222734';c.fillRect(0,0,1024,1024)
 for(let i=0;i<10;i++)for(let j=0;j<10;j++)rounded(c,i*102.4+.72,j*102.4+.72,100.96,100.96,3,(i+j)%2?'#4e5866':'#505a68')
 // Recycled rubber flecks and thin bevels baked once into the floor.
 let seed=17
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 for(let i=0;i<(lite?17000:31000);i++){
  c.fillStyle=i%3?'#c3d7e11c':'#10142336'
  c.fillRect(random()*1024,random()*1024,.6+random(),.6+random())
 }
 for(let j=0;j<10;j++){
  c.fillStyle='#ffffff13';c.fillRect(j*102.4+.6,0,1,1024);c.fillRect(0,j*102.4+.6,1024,1)
 }
 // Paint contact shading and the four soft pools of light into the mat atlas.
 c.translate(512,512)
 for(let i=0;i<4;i++){
  c.rotate(Math.PI/2)
  const edge=c.createLinearGradient(0,-512,0,-414)
  edge.addColorStop(0,'#19233271');edge.addColorStop(1,'#19233200')
  c.fillStyle=edge;c.fillRect(-512,-512,390,98);c.fillRect(122,-512,390,98)
  c.save();c.scale(.8,1.4)
  const spill=c.createRadialGradient(0,-360,0,0,-360,220)
  spill.addColorStop(0,'#fff1c678');spill.addColorStop(.62,'#fff2cd29');spill.addColorStop(1,'#fff2cd00')
  c.fillStyle=spill;c.fillRect(-220,-366,440,230);c.restore()
  for(const n of [-1,1]){
   for(let i=0;i<21;i++){
    const major=i%5===0
    rounded(c,n*(117+i*16.4)-1,-443,major?3:1.6,major?13:6,1,major?'#e1e5e8ad':'#b3c3d078')
   }
   rounded(c,n>0?101:-454,-463,353,1.6,.8,'#ffc9be88')
  }
  rounded(c,-453,-455,362,6,3,'#ff5244')
  rounded(c,91,-455,362,6,3,'#e85652')
  for(let d=0;d<2;d++)for(const s of [-1,1]){
   c.save();c.translate(20*s,-432-24*d);c.rotate(-s*.44)
   rounded(c,-24,-3,48,7,3.5,'#ffefd1');c.restore()
  }
 }
 for(let n of [-1,1])for(let j=-2;j<=2;j++){
  c.save();c.scale(.43,1.18)
  const a=204.8*j/.43,b=242*n/1.18
  const g=c.createRadialGradient(a,b,0,a,b,177)
  g.addColorStop(0,'#e9f3ff2a');g.addColorStop(1,'#c8e6fc00')
  c.fillStyle=g;c.fillRect(a-177,b-177,354,354);c.restore()
 }
 c.strokeStyle='#dadfe4ab';c.lineWidth=2;c.beginPath();c.arc(0,0,94,0,Math.PI*2);c.stroke()
 c.strokeStyle='#ff5344';c.lineWidth=6;c.beginPath();c.arc(0,0,87,3.55,5.87);c.stroke()
 c.beginPath();c.arc(0,0,87,.41,2.73);c.stroke()
 c.strokeStyle='#b3bdc84f';c.lineWidth=4;c.beginPath();c.arc(0,0,87,0,Math.PI*2);c.stroke()
 gymPrint(c,0,0,148,'#e2e1de')
})
floorMap(matFloor,-.001,20.2,true)
const gymPanels=shopPanels(T,paintGym(tex,lite,rounded),2,4)
const graphite=0x242c39,frame=0x394150,concrete=0xb3b5bb,signal=0xe93335
// The coolers replace a locker bay. No new obstacle protrudes into a workout.
function cooler(p,x,protein){
 cube(p,graphite,x,1.218,9.54,1.838,2.41,.63,.12)
 cube(p,0x657d8b,x,1.109,9.221,1.647,1.923,.046,0)
 for(const n of [-1,1])cube(p,0xcaebfa,x+.784*n,1.155,9.183,.04,1.815,.051,0)
 for(let j=0;j<4;j++){
  const y=.249+.446*j
  cube(p,0xcbd8de,x,y,9.171,1.595,.058,.141,0)
  for(let k=0;k<7;k++){
   const a=x+(k-3)*.211
   const color=protein?[0xf3f1e5,0x294778,0xa88c6f,0xf3f1e5][j]:[0x235caa,0x446db8,0x7bc1e4,0xece9e4][j]
   const body=protein?0xf2efe8:0xbbe5ed
   cube(p,body,a,y+.17,9.162,.147,.278,.11,0)
   cube(p,color,a,y+.158,9.097,.147,.134,.026,0)
   cube(p,color,a,y+.337,9.161,.08,.057,.081,0)
  }
 }
 cube(p,silver,x,1.128,9.051,.044,1.909,.048,0)
}
for(let i=0;i<4;i++){
 const wall=group(shell);wall.rotation.y=i*Math.PI/2
 function sign(tile,x,y,z,w,h,inside=false){
  const point=new V(x,y,z).applyEuler(wall.rotation)
  gymPanels.add(tile,i+(inside?2:0),point.x,y,point.z,w,h)
 }
 for(const n of [-1,1]){
  const x=n*6.2
  cube(wall,concrete,x,3,9.99,7.65,6,.34,.28)
  cube(wall,0x3f4956,x,1.013,9.98,7.64,2.03,.45)
  cube(wall,graphite,x,.126,9.98,7.68,.25,.56)
  cube(wall,signal,x,2.03,9.98,7.66,.129,.55)
  cube(wall,graphite,n*2.532,2.459,9.98,.421,3.582,.81,.16)
  for(const z of [9.552,10.409]){
   inlay(wall,'!#ff5543',n*2.53,2.502,z,.036,2.98,z<10)
   for(let j=0;j<3;j++)inlay(wall,0xb8bbc3,n*2.64,.914+.087*j,z,.084,.041,z<10).rotation.z=-n*.52
  }
  cube(wall,signal,n*2.532,.367,9.98,.47,.74,.85,.12)
  cube(wall,0xffd9c8,n*2.532,.702,9.98,.475,.063,.854,.18)
  cube(wall,graphite,x,5.77,9.99,7.73,.495,.55,.18)
  cube(wall,signal,x,5.59,10.274,7.68,.079,.072)
  inlay(wall,0x76777b,x,.343,10.226,7.45,.078)
  inlay(wall,graphite,x,.27,10.226,7.45,.044)
  for(let k=0;k<3;k++){
   const px=n*(3.99+k*2.205)
   cube(wall,frame,px,3.74,10.171,2.072,2.34,.225,.118)
   cube(wall,k===1?'!#ffe1ad':'!#edc897',px,3.74,10.251,1.89,2.13,.18,.138)
   inlay(wall,frame,px,4.205,10.356,1.908,.076)
   inlay(wall,frame,px+.23,3.74,10.357,.057,2.08)
   inlay(wall,'!#fff5d6',px-.19,4.52,10.35,1.14,.095)
   inlay(wall,0x625b5b,px,2.951,10.36,1.854,.511)
   for(let s=-1;s<=1;s++)inlay(wall,0x3b3d48,px+s*.39,3.26,10.365,.201,.34+.127*((s+k+2)%3))
   cube(wall,graphite,px,2.562,10.26,2.142,.106,.29,.24)
   inlay(wall,0x44464b,px-.99,1.123,10.218,.041,1.74)
   // Slim louvres and downlights behind the training stations.
   cube(wall,graphite,px,5.345,9.695,2.13,.24,.29,.15)
   inlay(wall,'!#fff1cc',px,5.297,9.537,1.82,.044,true)
   if(i%2===0){
    if(k===0&&n===1){
     cooler(wall,px,i===2)
     sign(i===2?6:5,px,2.238,9.205,1.68,.334,true)
    }else{
     cube(wall,[0x92959a,0xa7a9ac,0x898f94][k],px,1.141,9.54,1.87,2.29,.62,.2)
     for(let row=0;row<3;row++)inlay(wall,0x555c62,px,1.925-.107*row,9.209,.7,.056,true)
     for(const d of [-.79,.79])inlay(wall,0x585c66,px+d,1.14,9.2,.025,2.01,true)
     inlay(wall,frame,px+.57,1.12,9.209,.205,.477,true)
     inlay(wall,'!#89dbc4',px+.57,1.27,9.187,.072,.026,true)
     inlay(wall,0xc8cacc,px,.21,9.209,1.39,.049,true)
     cube(wall,cream,px+.57,1.14,9.191,.104,.305,.08,.34)
    }
   }else{
    cube(wall,0x5e717c,px,3.52,9.79,2.01,2.01,.151,.18)
    cube(wall,0xb9d3dd,px,3.52,9.674,1.88,1.88,.145,.18)
    inlay(wall,0xe4f8f6,px-.36,3.52,9.589,.17,1.56,true).rotation.z=-.35
   }
  }
  if(i%2===1){
   cube(wall,iron,x,.61,9.46,3.53,1.15,.71,.19)
   for(let j=-2;j<=2;j++){
    const a=x+.662*j
    bar(wall,silver,[a,1.35,9.105],[a,1.35,9.752],.079)
    for(const z of [9.11,9.59])bar(wall,j%2?graphite:dark,[a,1.35,z],[a,1.35,z+.166],.391)
   }
  }else{
   const tile=n===-1?(i===0?4:3):(i===0?7:1)
   cube(wall,frame,x,3.75,9.773,5.56,1.53,.156,.21)
   sign(tile,x,3.75,9.682,5.423,1.395,true)
  }
  if(n===1){
   cube(wall,graphite,x,1.181,10.241,4.875,1.038,.1,.1)
   sign(2,x,1.181,10.307,4.81,.973)
  }else for(let k=-1;k<=1;k++)
   inlay(wall,k===0?0xf3e8db:signal,-6.28+k*.57,1.156,10.227,.362,1.349).rotation.z=-.46
 }
 cube(wall,graphite,0,5.08,9.98,5.17,1.98,.53)
 cube(wall,graphite,0,4.23,9.98,5.406,.345,.788,.24)
 cube(wall,graphite,0,5.77,9.98,5.33,.493,.58)
 cube(wall,signal,0,5.092,10.345,5.567,1.417,.271,.139)
 cube(wall,graphite,0,4.25,10.54,5.571,.186,.728,.2)
 cube(wall,ice,0,4.16,10.612,4.85,.038,.14,0)
 sign(0,0,5.092,10.492,5.493,1.346)
 sign(1,0,5.028,9.684,4.985,1.262,true)
}
gymPanels.finish(indoor)
cube(ceiling,0x606a7b,0,6.145,0,20.4,.27,20.4)
for(let i=-2;i<=2;i++){
 cube(ceiling,0x363e4e,4*i,5.88,0,.276,.29,20)
 for(const n of [-1,1]){
  cube(ceiling,0x44464a,4*i,5.773,4.81*n,.632,.102,6.25,.27)
  cube(ceiling,ice,4*i,5.705,4.81*n,.514,.146,6.1,.42)
 }
}
// North road landmarks retain the original footprints and walkable rooftops.
function flagship(root,face,atlas,studio,width,depth,h){
 const half=width/2,front=depth/2
 const box=(c,x,y,z,w,t,d,r=0)=>cube(root,c,x,y,z,w,t,d,r)
 const print=(id,q,x,y,z,w,t,light=1)=>face(id,q,x,y,z,w,t,light,atlas)
 const led=studio?'!#fff1cb':'!#c8eaff',steel=studio?0x705442:0x263550
 const wall=studio?0xe6dcca:0x283653,base=studio?0x937253:0x16203b
 const glassZ=front-.49
 box(base,0,h*.5,-.27,width,h,depth-.54)
 // Wrap the windows around the corners, with individual projecting floor slabs.
 const floors=studio?2:3
 for(let i=0;i<floors;i++){
  const y=h/floors*(i+.5),height=h/floors
  for(const n of [-1,1]){
   const x=n*(half+.015)
   print(studio?2:4,n,x,y,-.31,depth-1,height-.56,studio?.57:.9)
   box(wall,x,y-height/2+.07,-.3,.14,.46,depth-.43)
   for(let j=-2;j<=2;j++)box(steel,x+n*.038,y,j*1.79-.33,.171,height,.085)
   if(!studio)box(led,x+n*.078,y-height/2+.29,-.27,.024,.036,depth-.68)
  }
  print(studio?2:4,2,0,y,-front-.016,width-.7,height-.52,.68)
  for(const u of [-2,0,2])box(steel,u,y,-front-.04,.103,height,.168)
 }
 box(wall,0,h-.133,-.01,width+.21,.266,depth+.13,.23)
 box(steel,0,.109,front-.04,width+.12,.22,1.08,.24)
 box(studio?0xd9cabc:0x869cb5,0,.062,front+.406,3.4,.126,.745,.27)
 const ceiling=studio?3.08:3.37
 print(studio?2:3,0,0,(ceiling+.15)/2,glassZ,width-.19,ceiling-.14)
 for(const n of [-1,1]){
  box(steel,n*2.82,ceiling/2,glassZ+.056,.063,ceiling,.11)
  box(steel,n*1.072,ceiling/2,glassZ+.09,.119,ceiling,.17)
  box(steel,n*.022,1.4,glassZ+.087,.036,2.6,.12)
  box(led,n*.133,1.31,glassZ+.207,.038,.631,.064,.31)
  box(wall,n*(half-.182),ceiling/2,front-.206,.369,ceiling,.738,.29)
  // Lit display tables sit in front of a recessed showroom backdrop.
  box(studio?0xb07e4d:0xb6c7e1,n*2.79,.414,glassZ+.166,1.794,.751,.41,.09)
  box(led,n*2.79,.818,glassZ+.156,1.915,.069,.472,.26)
  for(let j=-1;j<=1;j++){
   const u=n*2.79+.53*j
   if(studio){
    box(steel,u,.899,glassZ+.12,.052,.182,.048)
    box(0x2f363c,u,1.032,glassZ+.17,.37,.233,.053,.23)
   }else{
    box(0x162a48,u,.978,glassZ+.19,.17,.293,.06,.46).rotation.x=-.19
    box(['!#98c9ff','!#cca1fb','!#80d3cf'][j+1],u,.985,glassZ+.229,.14,.254,.019).rotation.x=-.19
   }
  }
 }
 box(steel,0,2.66,glassZ+.122,2.22,.116,.14)
 box(led,0,ceiling-.145,front+.045,width-.36,.057,.14)
 if(studio){
  const stone=0xf1e7d8,wood=0xa06a43
  // A pale limestone frame, timber fins and a deep, planted entrance canopy.
  box(stone,0,3.208,front-.099,width+.34,.347,1.711,.44)
  box(wood,0,3.03,front+.202,width-.46,.081,1.028,.18)
  box(led,0,3.172,front+.761,width-.055,.043,.025)
  box(stone,-1.01,4.982,front-.28,6.99,3.231,.68,.31)
  print(0,0,-1.01,5.05,front+.076,6.671,2.38)
  print(2,0,3.405,4.854,front-.377,2.153,3.031,.94)
  for(let j=0;j<8;j++)box(wood,2.493+j*.265,4.951,front, .129,3.19,.778,.14)
  box(stone,0,h-.21,front-.14,width+.185,.456,1.191,.35)
  box(led,0,h-.449,front+.139,width-.14,.046,.095)
  for(const n of [-1,1]){
   const x=n*3.307
   box(0xc7b6a1,x,.277,front+.21,2.01,.506,.708,.32)
   box(0x645042,x,.516,front+.211,1.881,.08,.589,.34)
   for(let j=-2;j<=2;j++)ball(root,[0x4c7142,0x668845,0x447649][(j+3)%3],x+j*.353,.635+.041*Math.cos(j*3),front+.204,.594+.06*Math.sin(j),.485,.597)
  }
  const x=-3.86
  bar(root,0x72513f,[x,.43,front+.284],[x-.16,2.031,front+.212],.121)
  for(let j=0;j<6;j++)ball(root,[0x447348,0x729450,0x639951][j%3],x-.144+.431*Math.cos(j*2.2),1.87+j*.155,front+.235+.21*Math.sin(j*3.8),1.068,.981,.932)
 }else{
  const metal=0x778ba8,navy=0x162039,lights='!#8ec9ff'
  // Glazed upper storey, recessed LED wall and a separate crown with a light reveal.
  print(4,0,0,5.159,front-.38,width-.14,3.54)
  for(let j=-4;j<=4;j++)box(steel,1.069*j,5.187,front-.295,.078,3.747,.2)
  for(const y of [3.44,6.928,9.708]){
   box(navy,0,y,front-.18,width+.343,.348,1.064,.31)
   box(lights,0,y+.119,front+.359,width+.157,.044,.021)
   box(metal,0,y-.195,front+.152,width+.27,.057,.426)
  }
  box(navy,-1.326,5.18,front-.063,5.962,3.13,.593,.16)
  print(5,0,-1.326,5.18,front+.253,5.817,2.992)
  box(navy,0,8.316,front-.138,width+.143,2.58,.75,.18)
  print(1,0,0,8.316,front+.252,width+.011,2.445)
  for(const x of [2.05,2.79,3.53,4.27]){
   box(metal,x,5.18,front+.025,.119,3.261,.492)
   box(lights,x-.039,5.18,front+.28,.036,3.184,.036)
  }
  for(const n of [-1,1]){
   box(0x344b6d,n*(half-.07),1.624,front+.258,.259,3.338,.356,.12)
   box(lights,n*(half-.07),1.698,front+.442,.047,3.124,.039)
  }
  box(navy,-2.51,h+.33,-2.2,2.83,.678,2.369,.24)
  box(metal,-2.51,h+.698,-2.2,2.912,.086,2.472)
 }
}
function district(faces){
 const flagships=flagshipPanels(T,tex,lite,rounded)
 const panels=shopPanels(T,paintShops(tex,lite,rounded),5,7)
 const fronts=new Map(tenants.map(([name],i)=>[name,i]))
 const plans=new Map(streetPlans.map(([name,...plan])=>[name,plan]))
 for(const b of B.blocks){
  const {x,z,id,top:h}=b,m=fronts.get(b.name)
  const [form,wall,trim,...stores]=plans.get(b.name),levels=stores.length
  const turn=Math.abs(z)>Math.abs(x)?(z<0?0:2):(x<0?1:3)
  const width=2*(turn%2?b.l:b.w),depth=2*(turn%2?b.w:b.l),half=width/2,front=depth/2
  const ground=levels?Math.min(3.86,(h-.2)/(1+levels*.78)):h-.21
  const step=levels?(h-ground-.21)/levels:0
  const masonry={brick:0,mansard:1,clinic:6,office:2,curve:6,library:4,loft:3,mill:3,tile:5,box:7,mart:2,diner:1,terrace:0}[form]
  const ink=0x2d3443,steel=0x586276,brass=0xc8884c
  const root=group(city,x,0,z);root.rotation.y=turn*Math.PI/2
  const put=(c,u,y,v,w,t,d)=>cube(root,c,u,y,v,w,t,d,0)
  // Local +Z faces the shopping street. Both atlases use the same frame as the geometry.
  const cos=Math.cos(root.rotation.y),sin=Math.sin(root.rotation.y)
  function face(tile,q,u,y,v,w,t,shade=1,atlas=faces,crop=0,bottom=1,rotate=false){
   atlas.add(tile,turn+q,x+cos*u+sin*v,y,z-sin*u+cos*v,w,t,shade,crop,bottom,rotate)
  }
  if(form==='studio'||form==='showroom'){
   flagship(root,face,flagships,form==='studio',width,depth,h)
   continue
  }
  const near=id<12
  const dark=form==='loft'||form==='office',arched=form==='brick'||form==='mansard'
  const glass=form==='clinic'||form==='curve'
  const corner=form==='clinic'||form==='box'||form==='library'
  const bay=form==='brick'||form==='terrace'||form==='library'
  const recess=m<2?1.23:form==='tile'?.64:form==='loft'?.48:form==='diner'?.36:.13
  const lobby=levels&&(corner||form==='office'||form==='loft'||form==='terrace')?1.54:0
  const shopZ=front-recess,span=width-.27-lobby,shopX=-lobby/2
  const fascia=parseInt(tenants[m][1].slice(1),16)
  // Full-depth wings and rear service alleys, including the sides of recessed floors.
  function shellLevel(j,y,t,u,v,w,d){
   put(j?wall:trim,u,y,v,w,t,d)
   for(const s of [-1,1]){
    const side=u+s*(w/2+.013)
    face(24+masonry,s,side,y,v,d-.05,t-.025,s<0?.76:.98)
    if(j||glass||form==='mart'||form==='diner'){
     const bands=glass||dark,ww=d*(bands?.87:.345),count=bands?1:2
     for(let k=0;k<count;k++){
      const vz=v+(count===1?0:(k-.5)*d*.46)
      const light=(id*3+2*j+s+k+4)%8
      face((j+k+id)%4===0?3:light,s,side+.013*s,y+t*.038,vz,ww,t*(bands?.64:.49),.78)
      if(near&&!bands)put(trim,side+s*.041,y-t*.22,vz,.139,.089,ww+.14)
     }
    }else{
     face(20+id%4,s,side+.013*s,y-t*.12,v-d*.18,d*.51,t*.74,.88)
     face(arched?8:2,s,side+.014*s,y,v+d*.243,d*.226,t*.52,.71)
    }
   }
   const back=v-d/2
   face(24+masonry,2,u,y,back-.013,w-.055,t-.027,.8)
   if(!j)face(20+id%4,2,u,y,back-.024,w*.88,t-.06)
   else for(const s of [-1,1])
    face((j+id+(s===1?4:1))%8,2,u+s*w*.231,y,back-.025,w*.309,t*.43,.68)
  }
  shellLevel(0,ground/2,ground,0,-recess/2,width,depth-recess)
  if(lobby){
   const a=half-.13-lobby/2
   put(trim,a,ground/2,shopZ+.073,lobby,ground,.172)
   face(34,0,a,ground*.489,shopZ+.165,lobby-.097,ground*.971,.96,panels,0,1,true)
   for(const n of [0,1])put(steel,a,.043+n*.073,shopZ+.214,lobby,.083,.38-n*.118)
   put(ice,a,ground-.119,shopZ+.197,lobby*.87,.05,.076)
  }
  const crop=.267
  face(m,0,shopX,ground*(1-crop)/2,shopZ+.023,span,ground*(1-crop)-.026,.97,panels,crop)
  if(m<2)shopTerrace(group(root,0,0,shopZ+.025),panels,m,x,z+shopZ+.025,span,ground)
  else{
   // A shallow lightbox projects from the glass, with its own canopy and underside.
   put(ink,shopX,ground*.869,shopZ+.091,span+.055,ground*.26,.21)
   face(m,0,shopX,ground*.869,shopZ+.206,span,ground*.252,1,panels,0,.259)
   const lip=form==='diner'?.85:form==='tile'?.92:glass?.48:.32
   put(fascia,shopX,ground*.727,shopZ+lip/2,span+.18,.102,lip)
   put(ice,shopX,ground*.707,shopZ+lip-.024,span*.93,.036,.063)
   if(near){
    for(const j of [-.487,-.096,.144,.487])put(ink,shopX+span*j,.361*ground,shopZ+.047,.067,.72*ground,.095)
    for(const j of [-.002,.037])put(0xffeaca,shopX+span*j,.29*ground,shopZ+.096,.04,.184*ground,.056)
    put(0xb7ac98,shopX+.022*span,.046,shopZ+.12,span*.268,.083,.234)
   }
  }
  // Each upper storey can step back from the one below, or project over a colonnade.
  for(let j=0;j<levels;j++){
   const base=ground+j*step,y=base+step/2,top=j===levels-1
   const setback=form==='terrace'?.54+.47*j:form==='library'?(j%2?.79:.09):form==='brick'?.25+.35*j:form==='loft'?.06:.13
   const shoulder=form==='terrace'?.76*(j+1):form==='clinic'&&top?1.03:form==='loft'?.53:form==='office'?.39*j:0
   const u=shoulder*(id%2===0?-.5:.5),w=width-shoulder,d=depth-setback,v=front-setback
   shellLevel(j+1,y,step,u,-setback/2,w,d)
   face(24+masonry,0,u,y,v+.014,w-.031,step-.039)
   put(trim,u,base+.086,-setback/2+.039,w+.18,.172,d+.22)
   const available=w-(corner?1.44:.48),center=u-(corner?.53:0)
   const count=glass?2:dark?1:arched?Math.round(w/2.65):form==='library'?4:2
   const panelW=available/count
   for(let k=0;k<count;k++){
    const px=center+(k-(count-1)/2)*panelW
    const ht=step*(arched?.69:dark?.76:glass?.62:.555),wy=base+step*(arched?.579:dark?.59:.61)
    let tile=arched?8+((k+j)%3===1?1:0):glass?(j===2?7:2):form==='library'?1:
     (id*3+j*7+k*2)%8
    if(form==='loft')tile=j%2?5:4
    if(glass)tile=(j+k)%3===2?7:k?6:2
    if(form==='brick'&&id!==5)tile=8+(j*3+k+4)%7
    if(form==='mansard'&&k%2===1)tile=12
    const ww=panelW*(count===1?.993:arched?.875:.87)
    face(tile,0,px,wy,v+.043,ww,ht,.94)
    if(arched||form==='library')put(arched?0xcf956a:trim,px,wy-ht/2-.02,v+.088,ww+.084,.104,.206)
   }
   const signW=Math.min(available-.1,Math.max(3.26,stores[j].length*.694+1.33))
   const signY=base+step*.159,sx=center+(available-signW)*[0,-.41,.41][(id+j)%3]
   const signZ=bay?front+.56:form==='loft'?front+.44:v+.28
   put(ink,sx,signY,signZ-.122,signW+.119,step*.285,.232)
   face(faces.signs.get(stores[j]),0,sx,signY,signZ,signW,step*.253)
   if(bay){
    const edge=front+.256
    put(wall,u,base-.019,(v+edge)/2,w+.184,.139,edge-v+.184)
    // Open metal rail with planter boxes on the widest terraces.
    for(const pos of [.29,.57])put(ink,u,base+pos,edge,w,.043,.044)
    for(let j=0;j<=6;j++)put(ink,u+w*(j/6-.5),base+.27,edge,.042,.62,.046)
    if(form==='terrace'||form==='brick')for(const n of [-1,1]){
     put(0x8e563b,u+n*w*.391,base+.159,edge-.1,w*.165,.32,.37)
     cube(root,0x548250,u+n*w*.391,base+.397,edge-.092,w*.174,.32,.42,.29)
    }
   }
   if(form==='loft'){
    for(const n of [-1,1]){
     const px=n*width*.256
     bar(root,0x89919a,[px-1.69,base+.16,v+.153],[px+1.69,base+step-.12,v+.153],.123)
    }
   }
   if(glass||form==='office'){
    const ext=glass?.43:.27
    put(wall,u,base+step-.102,-setback/2+ext/2,w+.31,.213,d+ext+.15)
    put(glass?'!#94dcdd':brass,u,base+step-.143,v+ext+.08,w+.18,.053,.053)
   }
  }
  // Trim follows the footprint, with distinct eaves, stair cores and roof profiles.
  put(steel,0,h-.129,0,width+.041,.162,depth+.041)
  put(form==='mart'?0x96a4ad:dark?0x535969:0x98908b,0,h-.04,0,width+.066,.08,depth+.066)
  if(corner){
   const x0=half-.645
   put(trim,x0,(h+ground)/2,front-.39,1.29,h-ground+.67,1.25)
   if(form==='clinic'){
    put(wall,x0,h-.037,front-.34,1.57,1.56,1.54)
    if(m===8)for(const [w,t] of [[1.05,.333],[.333,1.05]])put('!#74ffcb',x0,h-.037,front+.45,w,t,.096)
    else for(const n of [-1,0,1])put('!#639dfd',x0+n*.34,h-.037,front+.45,.158,.83,.096).rotation.z=-.25
    for(let j=0;j<levels;j++)for(const s of [-1,0,1])put('!#95c6cb',x0+s*.268,ground+step*(j+.45),front+.248,.13,step*.65,.047)
   }else if(form==='box'){
    for(let j=0;j<6;j++)ball(root,ice,x0+(j%3-1)*.32,h-.755-.31*Math.floor(j/3),front+.24,.218,.218,.121)
    for(const n of [-1,1])put(trim,n*(half-.124),h/2,front-.33,.338,h,.82)
   }else for(let j=0;j<8;j++)put(j%2?brass:wall,x0-.54+.15*j,(h+ground)/2,front+.276,.091,h-ground+.71,.143)
  }
  if(form==='mill'){
   // North-light sawteeth run along the front, clear of the playable roof centre.
   for(let j=0;j<3;j++){
    const w=width/3,px=(j-1)*w
    put(steel,px,h+.119,front-.584,w,.34,1.26)
    put(0x93a7b2,px,h+.448,front-.594,w+.16,.123,1.45).rotation.z=.228
    put(steel,px+w/2-.05,h+.408,front-.59,.141,.8,1.339)
    put('!#9fbdcf',px,h+.151,front+.057,w-.27,.14,.061)
   }
   for(let j=0;j<2;j++){
    const a=-half+.52+.69*j
    bar(root,steel,[a,h-.05,-front+.47],[a,h+1.16+.475*j,-front+.47],.339)
    bar(root,ink,[a,h+1.15+.475*j,-front+.47],[a,h+1.28+.475*j,-front+.47],.478)
   }
  }else if(form==='tile'||form==='mansard'){
   const roof=form==='tile'?0x3e4556:trim,rise=form==='tile'?.48:.94
   for(const s of [-1,1]){
    put(roof,0,h-rise*.39,s*(front-.082),width+.63,.165,1.516).rotation.x=s*rise*.78
    put(roof,s*(half-.064),h-rise*.39,0,1.49,.168,depth+.43).rotation.z=-s*rise*.78
    put(trim,s*(half-.18),ground*.45,front-.051,.253,ground*.9,.298)
   }
   if(form==='tile'){
    for(let j=0;j<=16;j++){
     const px=(j/16-.5)*(width+.4)
     bar(root,0x6e7683,[px,h+.145,front-.75],[px,h-.438,front+.614],.104)
    }
    for(const s of [-1,1])for(let k=0;k<3;k++){
     const a=s*(half-.85-k*.723)
     put(ink,a,ground*.677,front+.16,.039,.481,.038)
     ball(root,k===1?ice:'!#ff6846',a,ground*.57,front+.16,.35,.513,.35)
     put(ink,a,ground*.506,front+.16,.17,.067,.177)
    }
   }else{
    for(let j=0;j<15;j++){
     const a=width/15
     put(j%2?0xf0d2a1:0x994337,(j-7)*a,ground*.709,front+.263,a+.002,.105,.82).rotation.x=.24
    }
    for(const s of [-1,1]){
     put(wall,s*width*.255,h+.03,front-.534,1.19,.875,.696)
     put(roof,s*width*.255,h+.521,front-.536,1.394,.13,.93)
     face(0,0,s*width*.255,h+.035,front-.179,.925,.637)
    }
   }
  }else if(form==='diner'||form==='curve'){
   // Curved corner bay and a wrapped cornice, using a short run of flat glass panes.
   const r=form==='curve'?1.43:1.05,dir=id%2?1:-1,xx=dir*(half-r+.32),zz=front-r+.4
   for(const y of [0.128,h-.182,ground*.724]){
    bar(root,trim,[xx,y-.123,zz],[xx,y+.104,zz],2*r+.11)
    bar(root,form==='curve'?'!#d9f8a1':'!#ffbd71',[xx,y+.102,zz],[xx,y+.158,zz],2*r+.098)
   }
   for(let k=0;k<4;k++){
    const q=dir*(k+.5)/4,a=q*Math.PI/2,px=xx+Math.sin(a)*r,pz=zz+Math.cos(a)*r
    put(trim,px,h*.5,pz,r*.426,h-.269,.096).rotation.y=a
    face(form==='curve'?2:0,q,px+.058*Math.sin(a),ground*.38,pz+.058*Math.cos(a),r*.381,ground*.57,.74)
   }
   put(trim,0,h-.168,front+.024,width+.212,.271,.412)
   put(form==='curve'?'!#daffbd':'!#ffe2a3',0,h-.238,front+.235,width+.139,.065,.023)
   if(form==='diner'){
    put(trim,-xx,h-.431,front-.107,1.094,1.73,.841)
    for(const j of [-1,0,1])put(ice,-xx+j*.277,h-.45,front+.324,.087,j?.82:1.21,.041)
   }
  }else if(form==='mart'){
   for(const s of [-1,1]){
    put(trim,s*half,ground*.888,0,.171,ground*.201,depth+.31)
    put('!#44ddcb',s*(half+.094),ground*.787,0,.053,.085,depth+.33)
   }
   for(let j=0;j<4;j++)put(steel,-half+.25+j*.351,h+.091,-front+.65,.172,.223,1.34)
  }else if(form==='brick'||form==='office'){
   const brick=form==='brick'
   for(const s of [-1,1])put(brick?0xa7644d:trim,s*(half-.172),h*.5,front-.24,.344,h+.34,.741)
   for(let j=0;j<3;j++){
    const t=brick?.211:.27,w=width*(1-.24*j)
    put(brick?0xa75e49:trim,0,h+t*(j+.23),front-.284,w,t+.01,.621)
    put(brick?0xd29c79:wall,0,h+t*(j+.75),front-.267,w+.113,.081,.755)
   }
  }else if(form==='loft'){
   for(const i of [-1,1]){
    const a=(half-.096)*i
    put(ink,a,h*.5,front+.062,.291,h+.319,.488)
    put('!#fd6050',a,h*.5,front+.316,.062,h-.491,.033)
   }
   for(const s of [-1,1])for(let j=-2;j<=2;j++)put(trim,s*half,h*.499,depth*j/5,.226,h,.19)
   put(ink,0,h-.233,front+.05,width+.214,.518,.618)
  }
  // The sign has two readable faces when approached from either end of the block.
  if(m>1&&(near||id%3!==0)){
   const u=(id%2?1:-1)*(half-.297),y=Math.min(h-1.17,ground+1.24),v=front+.84
   for(const dy of [-.816,.816])put(steel,u,y+dy,front+.263,.107,.101,.846)
   put(ink,u,y,v,.171,2.332,.851)
   for(const s of [-1,1])face(faces.blades.get(b.name),s,u+s*.09,y,v,.792,2.256,1,faces,0,1,true)
  }
  // Bias roof fixtures towards the side away from the simulation's loose prop.
  const roofSide=Math.sign(-b.w*.53*cos-b.l*.44*sin)
  // Landmarks above the shop line help airborne players recognise a block from behind.
  if(m===1){
   // The record shop's roof sign is a vinyl disc with a coloured paper label.
   const xx=-half+1.32,y=h+1.016,v=front-.64
   for(const n of [-1,1])put(ink,xx+n*.37,h+.43,v,.092,.921,.132)
   for(const [d,dz,color] of [[2.34,0,'!#ffba75'],[2.19,.051,0x181827],[1.79,.071,0x484154],[1.69,.085,0x191a23],[.938,.11,'!#d95137'],[.267,.13,ice]]){
    bar(root,color,[xx,y,v-dz-.043],[xx,y,v+dz+.043],d)
   }
   for(let i=0;i<2;i++)put(ice,xx+.51+.102*i,y+.54+.107*i,v+.15,.53,.043,.048).rotation.z=-.763
  }else if([1,11,15,22].includes(id)){
   const e=roofSide*(half-1.92),v=front-1.03
   for(const n of [-1,1])for(const s of [-1,1])put(trim,e+1.43*n,h+.86,v+s*.674,.091,1.77,.094)
   for(let j=-3;j<=3;j++)put(0xac8060,e+j*.507,h+1.81,v,.292,.107,1.764)
   put(ink,e,h+1.718,v+.732,3.36,.112,.146)
   put('!#ffcf80',e,h+1.662,v+.765,3.11,.039,.051)
   put(trim,e,h+.153,v+.59,3.03,.311,.61)
   for(let j=-2;j<=2;j++)ball(root,j%2?0x50764a:0x6b994c,e+j*.567,h+.416,v+.576,.881,.72+.145*(j%3),.638)
  }else if([7,12,17,19,25,28].includes(id)){
   const a=roofSide*(half-1.25),v=front-1.27
   put(ink,a,h+.171,v,1.667,.344,1.64)
   for(const [y,t,d,color] of [[.3,1.53,1.48,0x73899c],[.414,.082,1.54,steel],[1.532,.095,1.54,steel],[1.833,.108,1.57,0xc0c0b8],[1.927,.134,.636,ink]])
    bar(root,color,[a,h+y,v],[a,h+y+t,v],d)
  }else if([4,8,14,18,26].includes(id)){
   for(let j=0;j<3;j++){
    const x0=roofSide*(half-.697-j*1.05),z0=front-1.18
    put(steel,x0,h+.231,z0,.106,.459,.118)
    put(0x233754,x0,h+.513,z0,1.006,.086,1.636).rotation.x=.36
    for(const side of [-1,1])put(0x969c9f,x0+side*.491,h+.54,z0,.027,.062,1.637).rotation.x=.36
   }
  }
  // Keep roof equipment at the far edge opposite the pickup.
  if(form!=='mill'){
   const a=roofSide*(half-1.19),v=-front+.847
   if(id%3===2||form==='clinic'){
    put(trim,a,h+.636,v,1.87,1.27,1.475)
    put(steel,a,h+1.31,v,2.038,.111,1.63)
    face(20+id%4,0,a,h+.633,v+.75,1.81,1.217)
   }else{
    put(steel,a,h+.21,v,1.69,.431,.898)
    put(0xb1b6ba,a,h+.46,v,1.76,.084,.925)
    for(const n of [-1,1])bar(root,ink,[a+n*.414,h+.5,v],[a+n*.414,h+.545,v],.617)
   }
  }
 }
 flagships.finish(scene)
 panels.finish(scene)
}
function shopTerrace(p,panels,m,x,z,width,h){
 const cafe=m===1,ink=0x39373a,trim=cafe?0xffc51b:0x09bfae,wood=0xc28852
 const tableX=-width*.31
 cube(p,0xcac2af,0,.047,.598,width+.18,.094,1.28,0)
 cube(p,0xfff0d7,0,.103,1.189,width+.12,.029,.126,0)
 for(const n of [-1,1])cube(p,ink,n*(width/2+.02),h*.47,.603,.138,h*.935,1.26,0)
 cube(p,ink,0,h*.865,.677,width+.31,h*.27,1.417,0)
 panels.add(m,0,x,h*.868,z+1.394,width+.27,h*.256,1,0,.259)
 cube(p,ice,0,h*.728,.882,width*.82,.04,.22,0)
 // Slim projecting light box visible when approaching along the pavement.
 const sx=width*.459
 cube(p,ink,sx,h-.52,1.572,.093,.19,.532,0)
 cube(p,trim,sx,h-.51,2.135,.169,.656,1.12,.18)
 for(const n of [-1,1])panels.add(30+m,n,x+sx+.092*n,h-.51,z+2.135,1.095,.638)
 // Free-standing offer or menu board.
 const bx=width*.355
 for(const n of [-1,1])cube(p,ink,bx,.649,.822-.129*n,.742,1.112,.08,0).rotation.x=.19*n
 cube(p,ink,bx,.674,1.071,.737,1.078,.055,0)
 panels.add(cafe?32:33,0,x+bx,.693,z+1.103,.648,.91)
 // Street-side bench or convenience store table with two plastic stools.
 if(cafe){
  for(const j of [0,1,2])cube(p,wood,tableX,.531,.548+j*.173,2,.131,.156,.22)
  for(const n of [-1,1])cube(p,ink,tableX+n*.811,.311,.724,.114,.424,.47,0)
  cube(p,wood,tableX,1.113,.432,2.14,.101,.62,.22)
 }else{
  bar(p,iron,[tableX,.112,.657],[tableX,.815,.657],.102)
  bar(p,0x1678b7,[tableX,.785,.657],[tableX,.865,.657],1.015)
  for(const n of [-1,1]){
   const a=tableX+n*.852
   cube(p,0x207fb5,a,.299,.78,.384,.413,.37,.16)
   cube(p,0x389ed3,a,.529,.78,.478,.094,.451,.23)
  }
 }
 for(const n of [-1,1]){
  const a=tableX+.172*n,y=cafe?1.17:.865,d=cafe?.433:.686
  bar(p,cafe?0x8c4b2b:n===1?0x3655ba:0xe2e4dc,[a,y,d],[a,y+.221,d],.13)
  bar(p,cafe?0xffc00e:0xe9ebeb,[a,y+.065,d],[a,y+.146,d],.134)
  bar(p,0xf4f1e8,[a,y+.22,d],[a,y+.24,d],.143)
  if(cafe)bar(p,ink,[a,y+.24,d],[a+.033,y+.358,d],.015)
 }
}
function skyline(faces){
 // Different heights, setbacks and lit apartment bays break up the distant horizon.
 for(let i=0;i<4;i++){
  const row=group(city);row.rotation.y=i*Math.PI/2
  const cos=Math.cos(row.rotation.y),sin=Math.sin(row.rotation.y)
  const side=(tile,q,u,y,v,w,h,shade)=>faces.add(tile,i+q,u*cos+v*sin,y,v*cos-u*sin,w,h,shade)
  for(let j=0;j<17;j++){
   const seed=j*7.93+2.3*i,u=(j-8)*8.51,v=68+Math.cos(seed*5.11)*3
   const h=9+Math.pow(.5+.5*Math.sin(seed),1.4)*21+(j%4===0?7:0)
   const w=7.48+1.33*Math.sin(seed*3),d=6.1+1.59*Math.cos(seed*1.56)
   const color=j%3===1?0x192337:0x28334a
   cube(row,color,u,h/2,v,w,h,d,0)
   const tile=16+(i*3+j)%4
   side(tile,2,u,h*.5,v-d/2-.031,w-.11,h-.26,1.3)
   for(const n of [-1,1])side(16+(j+2)%4,n,u+n*(w/2+.031),h*.5,v,d-.071,h-.31,.86)
   if(j%3!==1)cube(row,color,u-.439,h+.685,v,w*.61,1.37,d*.72,0)
   if(j%4===0){
    cube(row,color,u+.41,h+2.2,v,w*.52,3.2,d*.51,0)
    cube(row,0x313951,u-.36*w,h*.51,v-d*.484,.39,h+.47,.719,0)
   }
   if(j%3===1){
    const tall=h+8+i*1.5
    cube(row,0x20273a,u+4,tall/2,v+9,13,tall,6.21,0)
    side(16+(i+j+2)%4,2,u+4,tall/2,v+5.87,12.6,tall-.4,.66)
   }
   const low=3.8+2.08*Math.cos(seed)
   cube(row,0x353849,u,low/2,61,8.56,low,3.23,0)
   side(16+(j+1)%4,2,u,low/2,59.364,8.38,low-.15,.68)
   if(j%5===2){
    cube(row,0x53637a,u,h+2.01,v,.167,5.54,.167,0)
    cube(row,'!#ff674c',u,h+4.82,v,.23,.28,.23,0)
   }
   if(j%4===1)cube(row,'!#789cc5',u,h-.17,v-d/2-.055,w-.24,.102,.065,0)
  }
 }
 const size=lite?1024:2048
 const road=tex(size,size,(c,w)=>{
  c.scale(w/1024,w/1024)
  c.fillStyle='#242c3b';c.fillRect(0,0,1024,1024)
  for(let i=0;i<86;i++)for(let j=0;j<86;j++){
   const light=(i*17+j*2)%5===0?'#465062':'#3e4759'
   rounded(c,12*i+.19,12*j+.19,11.62,11.62,.44,light)
  }
  c.translate(512,512)
  // The broad ring surrounds the gym. Beyond the crossings its lanes narrow
  // to fit between the shops, then join a side street at 33.25 metres.
  function lane(x1,x2,y,half,divided){
   const d=x2-x1
   c.fillStyle='#72737a';c.fillRect(x1,y-half-1,d,2*half+2)
   c.fillStyle='#202837';c.fillRect(x1,y-half,d,2*half)
   for(const a of [y-half+1.3,y+half-2.5]){
    c.fillStyle=divided?'#ac8c55':'#797c80';c.fillRect(x1,a,d,1.18)
    for(let u=x1+8;u<x2-5;u+=31){c.fillStyle='#101827';c.fillRect(u,a-.64,4.83,2.4)}
   }
   if(divided)for(let u=x1+6;u<x2-9;u+=19)rounded(c,u,y-.65,10,1.3,.36,'#8a939e')
  }
  for(let i=0;i<4;i++){
   c.rotate(Math.PI/2)
   lane(-512,512,434,22,true)
   lane(-434,434,258,11,false)
   lane(-258,258,118,7,false)
   lane(-144,144,118,25,true)
  }
  for(let i=0;i<4;i++){
   c.rotate(Math.PI/2)
   c.fillStyle='#202837'
   for(const [a,b,d] of [[118,118,25],[258,258,11],[434,434,22]])
    c.fillRect(a-d,b-d,d*2,d*2)
   for(const s of [-1,1]){
    c.fillRect(247,118*s-8,22,16)
    c.fillRect(412,258*s-12,44,24)
   }
   // Short parking bays, storm drains and tactile paving beyond the carriageway.
   for(const x of [-64,41]){
    c.fillStyle='#2e3645';c.fillRect(x,275,30,39)
    c.fillStyle='#858b96'
    for(let j=0;j<=2;j++)c.fillRect(x,275+j*19,30,1.1)
    c.fillRect(x,275,1,39)
   }
   for(const x of [-86,0,86]){
    for(let j=-3;j<=3;j++)rounded(c,x-4.8,118+j*6.4,9.6,3.65,.39,'#b8bfd0')
    for(const s of [-1,1])rounded(c,x-4,118+s*28,8,2.8,.25,'#c79b52')
   }
   c.fillStyle='#abb5c7';c.fillRect(-78,97,1.64,19);c.fillRect(76.36,119,1.64,19)
  }
  const k=1024/132
  function pool(x,z,w,d,rgb,brightness){
   c.save();c.translate(x,z);c.scale(w,d)
   const g=c.createRadialGradient(0,0,0,0,0,1)
   for(const [r,a] of [[0,brightness],[.39,brightness*.56],[1,0]])
    g.addColorStop(r,'rgba('+rgb+','+a+')')
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  }
  for(const b of B.blocks){
   c.save();c.translate(b.x*k,b.z*k)
   const side=Math.abs(b.x)>=Math.abs(b.z),dir=side?Math.sign(b.x):Math.sign(b.z)
   c.rotate(side?dir*Math.PI/2:dir===1?0:Math.PI)
   const face=(side?b.w:b.l)*k,span=(side?b.l:b.w)*k
   pool(0,0,span+18,face+18,'8,11,22',.93)
   const color=[4,9,14,18,25].includes(b.id)?'102,221,255':[2,22,6,10,20].includes(b.id)?'255,118,65':'255,194,108'
   pool(0,-face-5,span+9,38,color,.4)
   for(let j=-1;j<=1;j++)pool(j*span*.619,-face-6,span*.37,27,'255,236,191',.29)
   c.restore()
  }
  for(let j=0;j<4;j++){
   c.rotate(Math.PI/2)
   pool(0,84,38,47,'255,197,127',.46)
   for(let n of [-1,1])pool(n*51,81,31,21,'255,173,89',.27)
  }
  // Fine aggregate keeps the asphalt legible at street level.
  let seed=128
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  for(let j=0;j<30000;j++){
   c.fillStyle=j%2?'#ffeed510':'#0c132015'
   c.fillRect(random()*1024-512,random()*1024-512,.66,.71)
  }
 })
 floorMap(road,-.012,132)
 for(let x of [-18,-12,-6,6,12,18])for(let n of [-1,1]){
  const a=x===6&&n<0?7:x===-18&&n>0?-16.6:x
  cube(outer,0xc4a98b,a,.13,n*18,1.48,.28,1.43,.41)
  cube(outer,0x97b770,a,.285,n*18,1.29,.09,1.24)
 }
}
const cityFaces=elevations(T,tex,lite)
district(cityFaces);skyline(cityFaces);cityFaces.finish(scene)
for(const p of [shell,ceiling,outer,city])batch(p)
// Warm downlights, dim corners and a red bounce along the kick plates.
// The local wall position survives batching and needs no shadow map.
shell.children[0].material.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 wallPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwallPoint=position;')
 shader.fragmentShader='varying vec3 wallPoint;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
  float span=min(abs(wallPoint.x),abs(wallPoint.z));
  float height=wallPoint.y;
  float bias=abs(mod(span-2.8875,2.205)-1.1025);
  float cone=smoothstep(0.,1.,1.-bias/(.40+.33*max(0.,5.3-height)));
  float beam=cone*smoothstep(1.25,5.28,height)*(1.-smoothstep(5.2,5.66,height))*step(2.86,span);
  outgoingLight*=.57+.43*smoothstep(0.,1.42,height);
  outgoingLight+=vec3(1.,.72,.48)*beam*(.065+.48*diffuseColor.rgb);
  outgoingLight+=vec3(.07,.009,.003)*(1.-smoothstep(0.,.51,abs(height-2.03)));
  #include <opaque_fragment>`)
}
// The roof and wall fragments follow the same match clock on both clients.
const rubble=new T.InstancedMesh(box,matte({}),220)
rubble.frustumCulled=false;rubble.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(rubble)
const fragment=new T.Object3D(),debris=[],debrisAxis=new V(),debrisOffset=new V()
for(let row=0;row<9;row++)for(let col=0;col<9;col++){
 const x=(col-4)*2.22,z=(row-4)*2.22
 debris.push({x,y:6.11,z,w:2.2,h:.23,l:2.2,delay:Math.hypot(x,z)*.026})
}
for(let side=0;side<4;side++)for(let i=-4;i<=4;i++)for(let j=0;j<3;j++){
 const sign=side<2?1:-1
 if(!i&&j<2)continue
 debris.push({x:side%2?i*2.22:sign*10,z:side%2?sign*10:i*2.22,y:1+2*j,w:side%2?2.18:.26,h:1.96,l:side%2?.26:2.18,delay:.82+(2-j)*.066,wall:true})
}
rubble.count=debris.length
debris.forEach((p,i)=>rubble.setColorAt(i,new T.Color([0x817e74,0xbbbaa9,0x47504e,0xa39782,0x786046,0xc9b99f][i%6])))
// Dust rises from the line of the walls. One billboard batch follows the
// collapse clock on both clients, with no per-frame material allocation.
const hazeCount=lite?32:68
const haze=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({
 map:art.halo,color:0xc4ac9c,transparent:true,opacity:.32,depthWrite:false
}),hazeCount)
haze.frustumCulled=false;haze.visible=false;scene.add(haze)
const cloudPose=new T.Object3D()
function collapseDust(age){
 haze.visible=age>.12&&age<3.84
 if(!haze.visible)return
 haze.count=0
 haze.material.opacity=.39*(1-T.MathUtils.smoothstep(age,1.36,3.84))
 cloudPose.quaternion.copy(cam.quaternion)
 for(let i=0;i<hazeCount;i++){
  const low=i%3!==0,seed=i*2.39996
  const t=age-(low?.83:.14)-.37*(1+Math.cos(7.19*i))
  if(t<=0)continue
  const a=Math.sin(seed),b=Math.cos(seed),out=9.54/Math.max(Math.abs(a),Math.abs(b))
  const d=out+(1.64+.66*Math.sin(3*seed))*t
  const y=low?.19+.68*t:5.64+t*(.54+.47*Math.sin(i))-.66*t*t
  const size=Math.min(1,3*t)*(3.5+1.3*Math.cos(4.3*i)+1.86*t)
  cloudPose.position.set(a*d,Math.max(.42,y),b*d)
  if(cloudPose.position.distanceToSquared(cam.position)<size*size*.3)continue
  cloudPose.scale.set(size*1.32,size*.83,1);cloudPose.updateMatrix()
  haze.setMatrixAt(haze.count++,cloudPose.matrix)
 }
 haze.instanceMatrix.needsUpdate=true
}
let lastBreak=-1
function collapseGym(s){
 const age=s.collapse==null?-1:Math.max(0,s.t-s.collapse)
 const phase=age<0?0:s.ruined?2:1
 ceiling.visible=phase===0;indoor.visible=phase<2;rubble.visible=age>=0
 ceilingPower.value=phase===0?1:0;collapseDust(age)
 if(lastBreak!==phase){rubble.userData.settled=false;lastBreak=phase;}
 if(age<0||age>3.5&&rubble.userData.settled)return
 rubble.userData.settled=age>3.5
 cam.getWorldDirection(debrisAxis)
 for(let i=0;i<debris.length;i++){
  let d=debris[i],t=Math.max(0,age-d.delay)
  if(d.wall&&phase<2){fragment.scale.setScalar(0);fragment.updateMatrix();rubble.setMatrixAt(i,fragment.matrix);continue}
  const a=Math.atan2(d.z,d.x)+.33*Math.cos(i*9.37),v=d.wall?1.7+Math.sin(i)*.73:5.6+2.1*Math.cos(3*i)
  const up=d.wall?1.5:4.5+2*Math.sin(i*2.31),land=(up+Math.sqrt(up*up+32*d.y))/16
  let u=Math.min(1,t/land),travel=v*u,rest=Math.max(0,t-land)
  const shrink=1-.57*u,turn=.38*Math.sin(i*7.9)
  fragment.position.set(d.x+Math.cos(a)*travel,Math.max(.13,d.y+up*t-8*t*t)+.26*Math.abs(Math.sin(rest*15))*Math.exp(-rest*6),d.z+Math.sin(a)*travel)
  fragment.rotation.set(u*(d.wall&&d.h>d.l?Math.PI/2:Math.PI*2)+turn*u,Math.sin(i*5)*u*1.8,u*(d.wall&&d.h>d.w?Math.PI/2:0))
  fragment.scale.set(d.w*shrink,d.h*shrink,d.l*shrink)
  if(age<2.6&&u<1){
   debrisOffset.subVectors(fragment.position,cam.position)
   const depth=debrisOffset.dot(debrisAxis)
   const radius=debrisOffset.addScaledVector(debrisAxis,-Math.max(0,depth)).length()
   if(depth<11)fragment.scale.multiplyScalar(B.clamp((radius-1.25)/1.6,0,1))
  }
  fragment.updateMatrix();rubble.setMatrixAt(i,fragment.matrix)
 }
 rubble.instanceMatrix.needsUpdate=true
}
let ring=[]
for(let i=0;i<4;i++){let o=group(gate);o.rotation.y=i*Math.PI/2;let line=cube(o,gold,0,.055,1,2,.051,.045);ring.push(line)}
// Preserve each simulation primitive's size. Rounded paddings and large colour blocks
// replace the bolts, perforations and sub-pixel stripes.
const propPalette=new Map([
 [0x141d32,dark],[0x465671,iron],[0x8092ab,0x84939c],[0x9eabc5,silver],
 [0x101729,0x375856],[0x607770,0x40a996],[0xa67f54,orange],[0xf43b45,0xec7354],
 [0x101525,0x33323f],[0x222b44,0x394751],[0x099d9d,0x2baaa6],[0x08778f,0x20549f],
 [0xff5214,0xfe8049],[0xd73325,0xdc5544],[0x256992,0x6da4b5],[0xff9925,0xffab56],
 [0x14605c,0x459882],[0x142633,0x355959],[0x6e4140,0x936044],[0x643844,0x916347]
])
function buildModel(parent,list){
 for(const b of list){
  const c=propPalette.get(b.color)??b.color
  if(!b.axis){
   if(b.w===.05&&b.h===.05){cube(parent,c,b.x,b.y,b.z,.047,.047,.035,0);continue}
   const cabinet=b.color===0x099d9d||b.color===0x08778f
   const bevel=cabinet?.09:b.w>=3.9?.079:Math.min(b.w,b.l,b.h)>.29?.318:.229
   cube(parent,c,b.x,b.y,b.z,b.w,b.h,b.l,bevel)
   continue
  }
  bar(parent,c,b.a,b.b,b.r)
  if(b.r===.68&&Math.abs(b.a[0])===1.28){
   const n=Math.sign(b.a[0]),[,y,z]=b.a
   bar(parent,0x444c5b,[1.4*n,y,z],[1.407*n,y,z],.547)
   bar(parent,0x282c39,[1.408*n,y,z],[1.411*n,y,z],.485)
   bar(parent,silver,[1.412*n,y,z],[1.428*n,y,z],.278)
   bar(parent,orange,[1.429*n,y,z],[1.45*n,y,z],.134)
  }else if(b.r===.07&&b.len>2.8){
   for(const n of [-1,1]){
    const [,y,z]=b.a
    bar(parent,0x454d5c,[.386*n,y,z],[.633*n,y,z],.08)
    bar(parent,0xffbe6e,[.636*n,y,z],[.666*n,y,z],.081)
   }
  }else if(b.r===.48||b.r===.48*.88){
   const [x,y,z]=b.b,n=Math.sign(x-b.a[0])
   bar(parent,0x565f6f,[x,y,z],[x+.006*n,y,z],b.r*.72)
   bar(parent,dark,[x+.006*n,y,z],[x+.012*n,y,z],b.r*.6)
  }
 }
}
function rackTrim(p,i,tint){
 for(const n of [-1,1]){
  cube(p,dark,n*.84,.129,.765,.191,.2,.145,.3)
  cube(p,tint,n*.84,.164,.854,.112,.061,.056)
  cube(p,0x475266,n*.839,.23,-.45,.194,.206,.202,.19)
  cube(p,0x919fa7,n*.839,.279,-.344,.074,.05,.022)
  if(i===1)cube(p,0x82a799,.232*n,.57,-.155,.016,.018,1.13,0)
  if(i===2||i===3)cube(p,0x274a49,.239*n,1.016,-.298,.025,.764,.02,0)
 }
 if(i===1)cube(p,0x49837a,0,.604,-.567,.407,.036,.312,.36)
 if(i===2||i===3){
  cube(p,0x447b76,0,1.017,-.38,.578,.92,.136,.42)
  cube(p,0x315e5b,0,1.304,-.301,.416,.14,.044,.38)
 }
 if(i===3)for(const n of [-1,1])bar(p,dark,[n*.102,2.32,.25],[n*.128,2.32,.25],.207)
}
function dumb(p,x,y,z,size=1){let a=group(p,x,y,z);a.scale.setScalar(size);buildModel(a,B.props[0]);return a}
// Soften obstructions behind the player without snapping the camera into first person.
function fadeBehind(group,faded,dt){
let before=group.userData.alpha??1,to=faded?.13:1
if(before===to)return
let alpha=to+(before-to)*Math.exp(-dt*(faded?36:11))
if(Math.abs(alpha-to)<.01)alpha=to
group.userData.alpha=alpha
for(let child of group.children){
let mat=child.material
if(mat.transparent!==(alpha<1)){mat.transparent=alpha<1;mat.depthWrite=alpha===1;mat.needsUpdate=true}
mat.opacity=alpha
}
}
function highlight(group,hot){
if(!!group.userData.focus===hot)return
group.userData.focus=hot
for(let child of group.children)child.material.emissive?.setHex(hot?0x795508:0)
}
const shadow=tex(64,64,c=>{let a=c.createRadialGradient(32,32,1,32,32,31);a.addColorStop(0,'#020411c0');a.addColorStop(1,'#02041100');c.fillStyle=a;c.fillRect(0,0,64,64)})
let machines=B.stations.map(({x,z,i})=>{
let p=group(scene,x,0,z),a=group(p)
let rest=group(p);buildModel(rest,B.rests[i]);batch(rest);buildModel(a,B.frames[i]);rackTrim(a,i,0xe8b24e);batch(a);plane(p,shadow,0,.022,0,4,3,true)
let map=tex(512,128,(c,w,h)=>{rounded(c,0,0,w,h,40,"#292b30ed");c.fillStyle="#ff9891";c.font='49px Black, sans-serif';c.fillText(B.parts[i],37,80);c.fillStyle='white';c.font='bold 39px Malgun Gothic';c.fillText(B.gym[i],156,72)})
let tag=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false}));p.add(tag);tag.position.y=[1.72,2.13,2.54,3,2.61][i];tag.scale.set(2.03,.46,1);return {p,tag,a,rest}})
const templates=[],objs=[]
const leafGeo=new T.SphereGeometry(.5,6,4)
function detailing(p,k){
 if(k===1||k===3){
  const w=k===1?.9:4,h=k===1?1.15:4,l=k===1?.85:4
  for(const n of [-1,1]){
   cube(p,dark,0,h*.628,n*l*.5,w*.5,h*.235,.057,.42)
   cube(p,0xffdb89,0,h*.628,n*(l*.5+.032),w*.264,h*.057,.029)
  }
 }else if(k===2){
  for(const n of [-1,1]){
   cube(p,orange,0,1.469,n*1.073,1.78,.149,.179,.38)
   cube(p,0x6b8b9c,n*.893,1.289,.619,.017,.049,.57,.14).rotation.x=-.28
   cube(p,0x3c5468,n*.893,1.256,.806,.017,.022,.39,.14).rotation.x=-.28
   cube(p,iron,.71*n,1.545,0,.057,.109,1.7)
   for(const d of [-.69,.69])cube(p,graphite,.71*n,1.579,d,.104,.088,.134)
   cube(p,graphite,0,.627,n*1.91,.694,.179,.046)
   for(const y of [.599,.652])cube(p,iron,0,y,n*1.936,.582,.016,.015)
   cube(p,dark,0,.412,n*1.893,1.77,.19,.148,.38)
   cube(p,cream,0,.493,n*1.979,.437,.163,.048)
   cube(p,orange,.89*n,1.2,0,.076,.56,.153)
   cube(p,0x795440,.98*n,.871,-.192,.038,.066,.239)
   cube(p,cream,.997*n,.888,-.192,.025,.045,.177)
   cube(p,0x814730,.978*n,.496,0,.024,.076,1.756)
   cube(p,0x3a5969,.926*n,1.068,-.884,.247,.077,.092)
   cube(p,orange,1.049*n,1.107,-.886,.196,.153,.191,.38)
   cube(p,0x8ebccc,1.048*n,1.112,-.789,.132,.093,.015)
   cube(p,0xe9f6f7,.894*n,1.302,-.5,.041,.057,.641)
   for(const j of [-1,1]){
    ball(p,j<0?'!#fff1bd':'!#ff4736',.594*n,.715,1.892*j,.416,.23,.155)
    cube(p,'!#ffc36a',.79*n,.554,1.91*j,.15,.054,.023)
    bar(p,cream,[n*1.117,.41,j*1.24],[n*1.149,.41,j*1.24],.464)
    bar(p,iron,[n*1.15,.41,j*1.24],[n*1.175,.41,j*1.24],.192)
   }
  }
 }else if(k===6){
  for(const n of [-1,1]){
   cube(p,dark,0,.517,n*.374,.17,.17,.028).rotation.z=.785
   cube(p,0xffdf48,0,.549,n*.39,.027,.079,.012)
   cube(p,0xffdf48,0,.48,n*.39,.026,.018,.012)
  }
 }else if(k===7){
  for(const n of [-1,1]){
   bar(p,iron,[n*.763,.469,.227],[n*.763,.703,.227],.063)
   bar(p,iron,[n*.763,.703,.227],[n*.763,.703,-.22],.073)
  }
 }else if(k===8){
  for(let j=0;j<3;j++){
   for(let a=0;a<4;a++)cube(p,[0xf47469,0x75c8e4,0xffcb61,0x5ad8ab][(a+j)%4],-.416+.19*a,.859+.363*j,.459,.142,.237,.083,.42)
   cube(p,cream,-.123,.705+.363*j,.464,.795,.037,.069)
  }
  cube(p,dark,.447,1.433,.464,.181,.375,.041)
  cube(p,0xffdc86,.447,1.491,.486,.151,.114,.02)
 }else if(k===9){
  ball(p,0xfff6db,0,1.032,.557,.247,.195,.129)
  cube(p,0xdd4139,0,.674,-.637,.352,.085,.054)
  for(const n of [-1,1]){
   bar(p,iron,[n*.266,1.06,.37],[n*.333,1.24,.36],.025)
   ball(p,0x98cdd6,n*.336,1.247,.36,.136,.111,.064)
  }
 }else if(k===10){
  for(const n of [-1,1]){
   cube(p,0xfac45a,0,1.141,n*.66,1.776,.107,.044)
   cube(p,cream,0,.776,n*.669,.547,.291,.063)
   cube(p,pine,0,.776,n*.708,.269,.094,.024)
  }
 }else if(k===11){
  for(const n of [-1,1]){
   bar(p,0x926042,[0,1.36,n*.05],[n*.51,2.35,-n*.22],.154)
   bar(p,0x73492f,[0,.64,0],[n*.23,.14,n*.098],.142)
  }
  // Low, overlapping crowns use the same soft profile as the sky.
  for(const [x,y,z,w,h,c] of [[-.491,2.78,.175,1.65,1.62,0x70ae65],[.469,2.711,.131,1.655,1.49,0x6aac69],[.099,3.179,-.514,1.82,1.77,0x72b76c],[-.071,3.602,.187,1.719,1.714,0x96c966]]){
   const leaves=ball(p,c,x,y,z,w,h,w)
   // Moonlit tops and cool undersides share the same four crown silhouettes.
   const geo=leaves.geometry=leaves.geometry.clone(),pos=geo.attributes.position,colors=[]
   const leaf=new T.Color(c)
   for(let j=0;j<pos.count;j++){
    const t=pos.getY(j)+.5,light=.56+.51*t+.075*Math.sin(j*2.35)
    colors.push(leaf.r*light*(.55+.69*t),leaf.g*light*(.86+.24*t),leaf.b*(light+.18))
   }
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   // A few paired leaves follow the crown normals, including when thrown.
   for(let j=0;j<(lite?2:4);j++){
    const a=x*18+2.4*j,v=.21+.18*(j%3),u=Math.sqrt(1-v*v)
    const sprig=group(p,x+.485*w*Math.cos(a)*u,y+v*h*.5,z+.485*w*Math.sin(a)*u)
    sprig.rotation.y=Math.PI/2-a
    for(const n of [-1,1]){
     const leaflet=mesh(sprig,leafGeo,n>0?0xb8d961:0x8acd59,n*.062,.012,.006,.111,.217,.056)
     leaflet.rotation.set(-v*.64,0,-n*.8)
    }
   }
  }
 }else if(k===12){
  ball(p,ice,0,5.379,0,.517,.337,.428)
  bar(p,0x3c4956,[0,.72,0],[0,.84,0],.418)
  for(const n of [-1,1])bar(p,0x44565f,[0,4.992,0],[n*.65,5.414,0],.086)
 }
}
// Each dented mesh is derived once from the shared original, never from a prior dent.
function dent(p,o){
 if(!!p.userData.crumpled===!!o.wreck)return
 p.userData.crumpled=!!o.wreck
 const [w,h,l]=B.objectBounds[o.k],long=o.k>=11
 p.children.forEach((part,j)=>{
  const original=templates[o.k].children[j].geometry
  if(!o.wreck){part.geometry.dispose();part.geometry=original;return}
  const geo=part.geometry=original.clone(),pos=geo.attributes.position
  for(let n=0;n<pos.count;n++){
   const x=pos.getX(n),y=pos.getY(n),z=pos.getZ(n)
   if(long){
    const f=y/(h*2)
    pos.setXYZ((y-h)*.85,.24+.13*Math.sin(f*9)+x*.14,z*.24+.23*Math.abs(f-.43))
   }else{
    const f=y/(2*h),u=x/w,t=z/l
    const fold=.78+.13*Math.sin(u*5+t*4)+.12*Math.cos(t*6)
    pos.setXYZ(x*(.82-.14*f)+w*f*.12,y*.54*fold,z*(.82-.13*f)+l*f*.09*Math.sin(u*5))
   }
  }
  pos.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere()
 })
}
function placeProp(a,o,h,held,pose){
 dent(a,o)
 const [w,mid,l]=o.wreck?B.wreckSize(o):B.objectBounds[o.k]
 const g=B.sizeOf(h)
 a.rotation.set(0,0,0);a.scale.setScalar(1)
 if(!held){a.position.set(o.x,o.y,o.z);return}
 const forward=B.dir(h.facing??h.a)
 if(pose?.field){
  let grip=pose.i===0?pose.arms[1].hand:pose.weight
  const size=pose.i===4?Math.max(1,1.48*g/(2*(o.wreck?w:mid))):Math.min(2.6,(pose.i===0?.26:.39)*g/Math.max(w,mid,l))
  a.scale.setScalar(size);a.position.copy(grip);a.rotation.order='YXZ';a.rotation.y=-pose.yaw
  if(pose.i===4&&!o.wreck){
   a.rotation.z=Math.PI/2
   const off=new V(0,-mid*size,0).applyQuaternion(a.quaternion)
   a.position.add(off)
  }else a.position.y-=mid*size
 }else{
  const draw=.44*B.charge(h,'throw')
  a.position.set(h.x-forward.x*draw*g,h.y+(2.16+.5*draw)*g,h.z-forward.z*draw*g)
  if(o.k>=11&&!o.wreck){
   a.rotation.order='YXZ';a.rotation.y=-h.facing;a.rotation.z=Math.PI/2
   a.position.add(new V(0,-mid,0).applyQuaternion(a.quaternion))
  }
 }
}
// Printed faces are part of the instanced props, so a picked-up or thrown
// scooter and vending machine carry their own panels with them.
function propPrint(p,k){
 if(k!==8&&k!==9)return null
 const delivery=k===9,w=delivery?.43:.72,h=delivery?.295:1.37
 for(const n of [-1,1]){
  const label=inlay(p,0xffffff,n*(delivery?.313:.609),delivery?1.044:1.035,delivery?-.682:0,w,h)
  label.rotation.y=n*Math.PI/2;label.userData.print=true
 }
 const rear=inlay(p,0xffffff,0,delivery?1.044:1.035,delivery?-.956:-.421,delivery?.47:1.018,h,true)
 rear.userData.print=true
 return tex(256,256,c=>{
  c.fillStyle='#fff';c.fillRect(0,0,256,256)
  c.save();c.translate(128,128);c.fillStyle=delivery?'#2baaa6':'#1c55ac';c.fillRect(-121,-121,242,242)
  if(delivery){
   c.scale(1,1.4)
   shopType(c,'배민',0,4,182,94,'white')
  }else{
   c.rotate(-Math.PI/2);c.scale(1,1.55)
   for(const [i,line] of ['POCARI','SWEAT'].entries())shopType(c,line,0,i*46-20,205,47,'white','Arial')
  }
  c.restore()
 })
}
function propTemplate(k){
 if(!templates[k]){
  const model=new T.Group()
  if(k===4){
   cube(model,dark,0,.052,0,.57,.103,.57,.34)
   const rows=[.096,.307,.418,.568,.673,.783]
   for(let i=1;i<rows.length;i++){
    const a=rows[i-1],b=rows[i],r=y=>.258-.276*y
    const taper=new T.CylinderGeometry(r(b),r(a),b-a,12,1,i!==5)
    const band=new T.Mesh(taper,mat(i%2?0xff7840:cream));band.position.y=(a+b)/2;model.add(band)
   }
  }else buildModel(model,k===11?B.props[11].filter(b=>b.r<1):B.props[k])
  detailing(model,k)
  const print=propPrint(model,k)
  batch(model,print);templates[k]=model
 }
 return templates[k]
}
function makeObj(o){
 const p=propTemplate(o.k).clone()
 // Geometry is shared by the arena and projectiles. Highlight and fade remain local.
 for(let child of p.children)child.material=child.material.clone()
 p.position.set(o.x,o.y||0,o.z);scene.add(p);return p
}
// Instanced batches handle the ordinary street. Only items that need an independent
// pose, opacity, tint or dent use a separate draw until they settle again.
const clip=new T.Frustum(),clipMatrix=new T.Matrix4(),bounds=new T.Sphere(),propMatrix=new T.Matrix4()
let insideGym=false
const batches=[],radius=B.objectBounds.map(d=>Math.hypot(...d)+.38)
function inFrame(x,y,z,r){
 bounds.center.set(x,y,z);bounds.radius=r
 if(!clip.intersectsSphere(bounds))return false
 if(!insideGym)return true
 // For a sphere entirely beyond a wall, the corresponding portal must overlap
 // its projection. Inflate by the full radius in each oblique edge plane.
 const eye=cam.position
 function portal(forward,side,a,b){
  const n=Math.sign(forward),d=10-n*a,t=n*(forward-a)
  const u=d*(side-b)+b*t
  if(Math.abs(u)>2.53*t+r*Math.hypot(d,Math.abs(b)+2.53))return false
  return d*(y-eye.y)+(eye.y-4.3)*t<=r*Math.hypot(d,eye.y-4.3)
 }
 const farX=Math.abs(x)>10+r,farZ=Math.abs(z)>10+r
 if(!farX&&!farZ)return true
 // Near a corner a sphere may straddle either wall.
 if(Math.abs(z)+r>10&&Math.abs(x)+r>10){
  return portal(x,z,eye.x,eye.z)||portal(z,x,eye.z,eye.x)
 }
 return farX?portal(x,z,eye.x,eye.z):portal(z,x,eye.z,eye.x)
}
// Small, distant props use one shared batch per primitive, avoiding full wheels,
// trim and cabinet hardware. Always draw the full model when it is interactive.
const distantParts=[],distantPools=[],distantPose=new T.Object3D()
const distantGeo=[new T.BoxGeometry(),new T.CylinderGeometry(.5,.5,1,7),new T.SphereGeometry(.5,7,5),new T.CylinderGeometry(.072,.5,1,8)]
function simpleProp(k){
 const parts=[],stack=new T.Object3D(),up=new V(0,1,0)
 function part(shape,c,x,y,z,w,h,d,axis){
  stack.position.set(x,y,z);stack.scale.set(w,h,d)
  if(axis)stack.quaternion.setFromUnitVectors(up,axis);else stack.quaternion.identity()
  stack.updateMatrix()
  parts.push({shape,tint:new T.Color(c),local:stack.matrix.clone()})
 }
 if(k===4){
  part(0,dark,0,.05,0,.57,.10,.57)
  part(3,orange,0,.442,0,.47,.68,.47)
  part(1,cream,0,.424,0,.275,.098,.275)
 }else if(k===5){
  part(1,dark,0,.424,0,.848,.341,.848,new V(1,0,0))
  part(1,silver,0,.424,0,.459,.376,.459,new V(1,0,0))
 }else if(k===6){
  part(1,0xde5944,0,.548,0,.746,1.08,.746)
  part(1,0xffcc42,0,.513,0,.759,.222,.759)
 }else if(k===11){
  part(1,0x926442,0,1.459,0,.364,2.92,.364)
  part(2,0x74b16c,0,2.856,0,2.517,1.927,2.299)
  part(2,0x94c467,-.081,3.563,0,1.758,1.726,1.74)
 }else{
  for(const b of B.props[k]){
   const c=propPalette.get(b.color)??b.color
   if(b.axis){
    if(b.len<.017||b.r<.065)continue
    const mid=new V(...b.a).lerp(new V(...b.b),.5)
    part(1,c,mid.x,mid.y,mid.z,b.r,b.len,b.r,new V().copy(b.axis))
   }else{
    if(typeof c==='string')continue
    part(0,c,b.x,b.y,b.z,b.w,b.h,b.l)
   }
  }
 }
 return parts
}
function addDistant(o){
 const parts=distantParts[o.k]??=simpleProp(o.k)
 distantPose.position.set(o.x,o.y||0,o.z);distantPose.updateMatrix()
 for(const {shape,tint,local} of parts){
  const batch=distantPools[shape],i=batch.count++
  batch.setMatrixAt(i,propMatrix.multiplyMatrices(distantPose.matrix,local))
  batch.setColorAt(i,tint)
 }
}
function prepareDistant(s){
 if(!distantPools.length){
  const capacities=[0,0,0,0]
  for(const o of s.objects){
   const parts=distantParts[o.k]??=simpleProp(o.k)
   for(const part of parts)capacities[part.shape]++
  }
  for(const [i,geo] of distantGeo.entries()){
   const inst=new T.InstancedMesh(geo,matte({}),Math.max(1,capacities[i]))
   inst.frustumCulled=false;inst.instanceMatrix.setUsage(T.DynamicDrawUsage)
   scene.add(inst);distantPools.push(inst)
  }
 }
 for(const pool of distantPools)pool.count=0
}
function drawProps(s,h,view,pick,delta){
 prepareDistant(s)
 for(const parts of batches)if(parts)for(const item of parts)item.count=0
 for(const o of s.objects){
  const i=o.id,k=o.k
  if((h.ex<0||h.field)&&i===h.held)continue
  let a=objs[i]
  if(a)a.visible=false
  if(o.used)continue
  const mid=B.objectBounds[k][1],height=o.y||0
  if(!inFrame(o.x,height+mid,o.z,radius[k]))continue
  const selected=pick?.id===i
  const blocked=view.obstruction?.type==='object'&&view.obstruction.id===i&&!(view.hit.type==='object'&&view.hit.id===i)
  if(o.wreck||selected||blocked||a?.userData.alpha<1){
   a=objs[i]??=makeObj(o);a.visible=true
   highlight(a,selected);placeProp(a,o,h,false);fadeBehind(a,blocked,delta)
  }else if(cam.position.distanceToSquared(bounds.center)>((lite?18:32)+radius[k]*3)**2&&cam.fov>42){
   addDistant(o)
  }else{
   if(!batches[k]){
    const count=s.objects.reduce((n,item)=>n+(item.k===k),0)
    batches[k]=propTemplate(k).children.map(src=>{
     const inst=new T.InstancedMesh(src.geometry,src.material,count)
     inst.count=0;inst.frustumCulled=false;inst.instanceMatrix.setUsage(T.DynamicDrawUsage)
     scene.add(inst);return inst
    })
   }
   propMatrix.makeTranslation(o.x,height,o.z)
   for(const inst of batches[k])inst.setMatrixAt(inst.count++,propMatrix)
  }
 }
 for(const pool of distantPools){
  pool.visible=pool.count>0
  if(pool.visible){pool.instanceMatrix.needsUpdate=true;pool.instanceColor.needsUpdate=true}
 }
 for(const parts of batches)if(parts)for(const item of parts){
  item.visible=item.count>0
  if(item.visible)item.instanceMatrix.needsUpdate=true
 }
}
const previewDots=new T.InstancedMesh(new T.SphereGeometry(.5,lite?6:8,lite?4:6),new T.MeshBasicMaterial({color:0xffda46,transparent:true,opacity:.9,depthWrite:false}),16)
previewDots.frustumCulled=false;previewDots.visible=false;scene.add(previewDots)
const arcPoints=Array.from({length:16},()=>new V()),arcMatrix=new T.Matrix4()
function guide(s,view,active){
 previewDots.visible=active
 if(!active)return
 let count=previewDots.count=B.previewThrow(s,view,arcPoints)
 for(let i=0;i<count;i++){
  let d=(i===count-1?.16:.062)+i*.003
  arcMatrix.makeScale(d,d,d).setPosition(arcPoints[i]);previewDots.setMatrixAt(i,arcMatrix)
 }
 previewDots.instanceMatrix.needsUpdate=true
}
const contacts=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}),192+debris.length)
contacts.frustumCulled=false;scene.add(contacts)
// One additive batch for all streetlight halos and pavement pools. The matrices
// are rebuilt from live props, so a thrown or destroyed lamp leaves no light behind.
const lampGlow=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({
 map:art.halo,color:0xffce83,transparent:true,opacity:.46,depthWrite:false,blending:T.AdditiveBlending
}),64)
lampGlow.frustumCulled=false;lampGlow.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(lampGlow)
const haloPose=new T.Object3D()
const pad=new T.Object3D(),sole=new V()
pad.rotation.x=-Math.PI/2
// A pedestrian uses only two shared meshes. Clip whole rigs before updating their joints.
const crowdBatches=[new T.SphereGeometry(.5,lite?7:9,lite?5:6),box].map(geo=>{
 const crowd=new T.InstancedMesh(geo,matte({}),B.pedestrianCount*31)
 crowd.frustumCulled=false;crowd.instanceMatrix.setUsage(T.DynamicDrawUsage)
 scene.add(crowd);return crowd
})
const citizens=[]
function streetCharacter(id){
 const root=new T.Group(),hips=group(root,0,.86,0),chest=group(hips,0,.06,0),head=group(chest,0,.64,-.025),limbs=[],parts=[]
 function piece(parent,j,c,x,y,z,w,h,d,rz=0,detail=false){
  const q=group(parent,x,y,z);q.scale.set(w,h,d);q.rotation.z=rz;parts.push({j,q,c:new T.Color(c),detail})
 }
 const skin=[0xd6996b,0xffbf90,0xbb7450,0xf2b48a,0x9e6047][id%5],hair=[0x34252c,0x463139,0x673d29,0x302b39,0x51342a,0xb66f43][id%6]
 const tracksuit=id%5===2
 const shirt=tracksuit?0x2e3544:[0x56bbaa,0xf3ae45,0x6099d1,0xcc7189,0x9a81d2,0x68b4cb,0xf1e9d5,0x76b18a,0xe57c4d][id%9]
 const pants=[0x343445,0x495774,0x364a6b,0x374650][id%4],shoe=id%2?0xf0e8de:0x313041
 piece(hips,0,pants,0,.005,0,.395,.276,.317)
 piece(chest,0,shirt,0,.192,0,.504,.676,.382)
 piece(chest,0,skin,0,.477,0,.196,.219,.188,0,true)
 if(id%3===1){
  piece(chest,1,0x535566,0,.229,.178,.355,.437,.172)
  piece(chest,1,0x79829e,0,.179,.264,.266,.165,.049,0,true)
 }
 if(id%4===1)piece(head,0,shirt,0,.11,-.184,.437,.065,.275,0,true)
 piece(head,0,0x945647,0,-.076,-.201,.065,.014,.014,0,true)
 piece(head,0,skin,0,0,0,.422,.442,.416)
 piece(head,0,hair,0,.047,.079,.441,.403,.344)
 piece(head,0,id%4===1?shirt:hair,0,.148,-.006,.461,.248,.459)
 if(id%3===0)piece(head,0,hair,0,.225,.134,.229,.227,.234,0,true)
 else piece(head,0,id%4===1?shirt:hair,-.074,.117,-.139,.257,.133,.152,.25,true)
 for(const n of [-1,1]){
  piece(head,0,skin,n*.205,-.021,0,.073,.104,.079,0,true)
  piece(head,0,0x272332,.079*n,0,-.193,.033,.06,.031,0,true)
  const arm=group(chest,.213*n,.404,0),elbow=group(arm,0,-.278,0)
  piece(arm,0,shirt,0,-.101,0,.175,.401,.197)
  if(tracksuit)for(const j of [-1,0,1])
   piece(arm,1,0xfff5dd,n*(.081-Math.abs(j)*.003),-.105,.033*j,.011,.167,.015,0,true)
  if(id%3===1)piece(chest,1,0x45435b,n*.148,.323,-.124,.051,.302,.076,-n*.16,true)
  else if(!tracksuit&&id%3===2)piece(arm,0,0xfff0d5,0,-.145,0,.178,.077,.197,0,true)
  piece(elbow,0,shirt,0,-.097,0,.152,.333,.167)
  piece(elbow,0,skin,0,-.267,0,.128,.153,.139)
  const hip=group(hips,.104*n,0,0),knee=group(hip,0,-.397,0),ankle=group(knee,0,-.39,0)
  piece(hip,0,pants,0,-.179,0,.213,.575,.244)
  piece(knee,0,pants,0,-.147,0,.178,.496,.19)
  piece(ankle,0,shoe,0,.016,-.044,.19,.164,.308)
  piece(ankle,1,0xe8ddcf,0,-.041,-.045,.171,.052,.269,0,true)
  limbs.push({n,arm,elbow,hip,knee,ankle})
 }
 return {root,hips,chest,head,limbs,parts}
}
function drawStreet(s,focus){
 let counts=[0,0]
 for(let p of s.people){
  let down=p.hp<=0,age=down?Math.max(0,s.t-p.fell):0
  if(age>4.4||!inFrame(p.x,.91,p.z,1.53))continue
  const far=Math.hypot(p.x-focus.x,p.z-focus.z)>(lite?12:22)
  let {root,hips,chest,head,limbs,parts}=citizens[p.id]??=streetCharacter(p.id)
  let still=down,phase=p.u*(p.id<=10?1:-1)*4.53
  let swing=still?0:Math.sin(phase),f=Math.min(1,age/.77),drop=f*f*(3-2*f)
  root.position.set(p.x,.012-Math.max(0,age-3.6)*.64,p.z);root.rotation.y=-p.a
  hips.position.y=.867-.69*drop-(still?0:.031*Math.cos(2*phase))-.09*Math.sin(f*Math.PI)
  hips.rotation.set(0,0,-1.52*drop)
  let flinch=still?0:Math.max(0,1-(p.recoil?.age??1)*3.5)
   chest.rotation.set(still?-.095+.07*drop:-.074+.44*flinch,-.12*swing,.036*swing+.16*Math.sin(f*Math.PI))
  head.rotation.set(still?-.105:.049,-.085*swing,.06*swing)
  for(let {n,arm,elbow,hip,knee,ankle} of limbs){
   let v=n*swing,k=still?0:Math.max(0,-Math.cos(phase)*n)
   arm.rotation.set(-.39*v-.095+drop*.54,0,n*(.105+.22*drop))
   elbow.rotation.x=still?.19:.33-.13*v
   hip.rotation.x=.405*v+.23*k+.43*drop
   knee.rotation.x=-.071-.62*k-.68*drop
   ankle.rotation.x=-hip.rotation.x-knee.rotation.x-.20*k
  }
  root.updateMatrixWorld(true)
  for(let {j,q,c,detail} of parts){
   if(detail&&far)continue
   let mesh=crowdBatches[j],i=counts[j]++
   mesh.setMatrixAt(i,q.matrixWorld);mesh.setColorAt(i,c)
  }
 }
 crowdBatches.forEach((mesh,j)=>{mesh.count=counts[j];mesh.visible=mesh.count>0;if(mesh.visible){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}})
}
function groundObjects(s){
 let count=0
 // A narrow contact patch follows the planted shoe, separate from the
 // broad body shadow. A lifted foot loses its contact patch immediately.
 const h=s.h,scale=B.sizeOf(h)
 if(body.visible&&h.ex<0&&sh.material.opacity>.55){
  for(const {shoe} of limbs){
   shoe.getWorldPosition(sole)
   const lift=(sole.y-sh.position.y)/scale
   if(lift>.24)continue
   const w=scale*B.clamp(1.1-lift*4,.18,1)
   pad.position.set(sole.x,sh.position.y+.004,sole.z)
   pad.rotation.z=-(h.facing??h.a)
   pad.scale.set(w*.47,w*.64,1);pad.updateMatrix()
   contacts.setMatrixAt(count++,pad.matrix)
  }
  pad.rotation.z=0
 }
 lampGlow.count=0
 for(let o of s.objects){
  if(o.used||s.h.held===o.id||!inFrame(o.x,o.y,o.z,radius[o.k]*1.7))continue
  if(o.k===12&&!o.wreck){
   pad.position.set(o.x,o.y+.009,o.z);pad.scale.set(11.7,10.3,1)
   pad.updateMatrix();lampGlow.setMatrixAt(lampGlow.count++,pad.matrix)
   haloPose.quaternion.copy(cam.quaternion)
   haloPose.position.set(o.x,o.y+5.302,o.z)
   haloPose.scale.set(4.7,2.7,1);haloPose.updateMatrix()
   lampGlow.setMatrixAt(lampGlow.count++,haloPose.matrix)
  }
  if(o.k===2&&!o.wreck&&B.dis(o,cam.position)<(lite?16:30)){
   for(const n of [-1,1]){
    pad.position.set(o.x+n*.71,o.y+.012,o.z-3.48);pad.scale.set(1.86,4.89,1)
    pad.updateMatrix();lampGlow.setMatrixAt(lampGlow.count++,pad.matrix)
    haloPose.quaternion.copy(cam.quaternion);haloPose.position.set(o.x+n*.594,o.y+.715,o.z-1.985)
    haloPose.scale.set(1.6,.93,1);haloPose.updateMatrix();lampGlow.setMatrixAt(lampGlow.count++,haloPose.matrix)
   }
  }
  pad.position.set(o.x,o.y+.032,o.z)
  let [w,,d]=o.wreck?B.wreckSize(o):B.objectBounds[o.k];pad.scale.set(w*3.24,d*3.24,1)
  pad.updateMatrix();contacts.setMatrixAt(count++,pad.matrix)
 }
 for(let p of s.people)if((p.hp>0||s.t-p.fell<4.12)&&inFrame(p.x,0,p.z,1)){
  pad.position.set(p.x,.031,p.z);pad.scale.set(p.hp?.92:1.84,p.hp?.64:1,1)
  pad.updateMatrix();contacts.setMatrixAt(count++,pad.matrix)
 }
 if(rubble.visible){
  const m=rubble.instanceMatrix.array
  for(let i=0;i<debris.length;i++){
   const j=i*16,x=m[j+12],y=m[j+13],z=m[j+14]
   if(y<=0||y>.83||!inFrame(x,0,z,1.6))continue
   const radius=1.96-y*.94
   pad.position.set(x,.016,z);pad.scale.set(radius,radius*.81,1)
   pad.updateMatrix();contacts.setMatrixAt(count++,pad.matrix)
  }
 }
 lampGlow.visible=lampGlow.count>0;lampGlow.instanceMatrix.needsUpdate=true
 contacts.count=count;contacts.instanceMatrix.needsUpdate=true
}
const {body,torso,skin,spine,back,lats,neck,belt,head,ties,limbs,flex,insect}=actors(scene)
// Two-link leg solution. The supporting foot travels backwards at ground speed.
// During recovery the heel lifts, the knee leads and the foot rolls into contact.
const down=new V(0,-1,0),targetFoot=new V(),bend=new V(),thigh=new V(),shin=new V()
const qShin=new T.Quaternion(),qToe=new T.Quaternion(),toeEuler=new T.Euler()
function plant(leg,calf,shoe,n,h,pace,cycle,hip){
let phase=(cycle+(n>0?0:.5))%1,stance=.34,u=Math.max(0,(phase-stance)/(1-stance))
let swing=Math.sin(Math.PI*u),lift=swing*swing
let along=phase<stance?1.94*(stance/2-phase):1.94*(stance*(u*u*(3-2*u)-.5)-.60*u*(1-u)*(1-2*u))
let forward=h.advance||0,side=h.side||0
let x=pace*(side*along*.64+n*.04*lift),z=-pace*forward*along
let roll=pace*(.24*Math.sin(2*Math.PI*u)-.10*swing)
let y=.099+pace*.158*lift+Math.max(0,-roll)*.17
targetFoot.set(x,y-hip,z)
let reach=Math.min(.7529,targetFoot.length()),a=.387,b=.366
targetFoot.normalize()
let d=(a*a-b*b+reach*reach)/(2*reach)
bend.set(.13*n+.16*side,0,-1)
bend.addScaledVector(targetFoot,-bend.dot(targetFoot)).normalize()
thigh.copy(targetFoot).multiplyScalar(d).addScaledVector(bend,Math.sqrt(Math.max(0,a*a-d*d)))
shin.copy(targetFoot).multiplyScalar(reach).sub(thigh).normalize()
leg.quaternion.setFromUnitVectors(down,thigh.normalize())
qShin.setFromUnitVectors(down,shin)
calf.quaternion.copy(leg.quaternion).invert().multiply(qShin)
qToe.setFromEuler(toeEuler.set(roll,-n*.07-side*pace*.25,0,'YXZ'))
shoe.quaternion.copy(qShin).invert().multiply(qToe)
}
// Solve both hands against the same world-space line used by the hit test.
// The elbows bend outward, independent of torso sway, stride or flight.
function aimClap(h,weight){
 const f=new V().copy(B.vector(h.strikeYaw,h.strikePitch))
 const side=new V(Math.cos(h.strikeYaw),0,Math.sin(h.strikeYaw))
 const up=side.clone().cross(f)
 const origin=new V().copy(B.muzzle(h,true))
 const g=B.sizeOf(h),gap=.058*g*limbs[0].upperMesh.scale.x
 let reach=.62*g
 for(let {arm,n} of limbs){
  const offset=arm.getWorldPosition(new V()).sub(origin).addScaledVector(side,-n*gap)
  const along=offset.dot(f),perp=offset.lengthSq()-along*along
  reach=Math.min(reach,along+Math.sqrt(Math.max(0,(.677*g)**2-perp)))
 }
 const meeting=origin.addScaledVector(f,Math.max(.09,reach))
 for(let {arm,fore,n} of limbs){
  let start=arm.getWorldPosition(new V()),hand=meeting.clone().addScaledVector(side,n*gap)
  let pole=side.clone().multiplyScalar(n*.96).addScaledVector(up,-.72)
  let elbow=B.joint(start,hand,pole,.357*g,.328*g)
  let oldArm=arm.quaternion.clone(),oldFore=fore.quaternion.clone()
  aimBone(arm,start,elbow);aimBone(fore,elbow,hand)
  arm.quaternion.slerp(oldArm,1-weight);fore.quaternion.slerp(oldFore,1-weight)
 }
}
// Work in the athlete's local frame, then solve the wrist targets after the rib cage rotates.
function throwRig(h,prop,o){
 const c=h.casts.throw,release=h.held<0,rank=release?h.tossKind:o.k
 const spear=B.spear(rank),one=spear||rank===0||rank===4||rank===5
 const g=B.sizeOf(h),ease=x=>(x=B.clamp(x,0,1),x*x*(3-2*x))
 const through=release?1-(h.motions.throw||0)/.38:0
 const wind=release?1:c?Math.min(1,.28+.65*Math.max(0,1-c.left/c.total)+.38*c.held/c.full):0
 const fire=release?1:c?.released?ease(1-c.left/Math.max(1,c.swing)):0
 const follow=ease(through/.56),blend=release?1-ease((through-.42)/.58):1
 const load=wind*(1-fire),pitch=B.clamp(release?h.tossPitch:h.pitch||0,-1.22,1.22)
 const arc=new V(0,Math.sin(pitch),-Math.cos(pitch))
 const centre=new V(0,1.43,0)
 torso.rotation.y+=((one?.76:.24)*load-(one?.58:.22)*fire)*blend
 torso.rotation.x+=(.17*load-(.18+.26*follow)*fire)*blend
 torso.rotation.z+=(one?-.13*load+.21*fire:.025*load)*blend
 const side=one?.47:0
 let grip=new V(side,one?1.68:2.015,one?-.08:-.13)
 grip.lerp(new V(side+.08,one?1.68:1.96,one?.54:.39),load)
 const extended=centre.clone().addScaledVector(arc,.61)
 extended.x=one?.23:0;extended.y+=one?.11:.25
 grip.lerp(extended,fire)
 grip.lerp(new V(one?-.14:0,1.04,-.48),follow)
 let palm
 for(let {arm,fore,n} of limbs){
  const a=arm.getWorldPosition(new V()),start=arm.quaternion.clone(),old=fore.quaternion.clone()
  let hand=grip.clone()
  if(!one)hand.x=n*.275
  else if(n<0)hand.set(-.43-.12*fire,1.06+.41*load,-.27-.34*load+.45*fire)
  body.localToWorld(hand)
  let v=hand.sub(a),len=Math.min(v.length(),.684*g)
  hand=v.normalize().multiplyScalar(len).add(a)
  const pole=new V(n*.86,one&&n>0?.06:-.68,.64).applyQuaternion(body.quaternion)
  const elbow=B.joint(a,hand,pole,.357*g,.328*g)
  aimBone(arm,a,elbow);aimBone(fore,elbow,hand)
  arm.quaternion.slerp(start,1-blend);fore.quaternion.slerp(old,1-blend)
  if(n>0)palm=hand
 }
 if(release)return
 const [w,mid,l]=o.wreck?B.wreckSize(o):B.objectBounds[o.k]
 const scale=Math.min(1,Math.max(.35,(one?.43:.92)*g/Math.max(w,mid,l)))
 prop.scale.setScalar(spear?1:scale)
 prop.position.copy(one?palm:body.localToWorld(grip))
 if(spear){
  const axis=new V(0,Math.sin(pitch+.12*load),-Math.cos(pitch+.12*load)).applyQuaternion(body.quaternion)
  const upright=rank>=11&&!o.wreck
  prop.quaternion.setFromUnitVectors(upright?new V(0,1,0):new V(1,0,0),axis)
  prop.position.add(new V(0,-mid,0).applyQuaternion(prop.quaternion)).addScaledVector(axis,.10*g)
 }else{
  prop.rotation.set(-.26*load+.32*fire,-h.facing,one?.17*load:0,'YXZ')
  prop.position.add(new V(0,(one?-mid:.015)*scale,0).applyQuaternion(prop.quaternion))
 }
}
// Keep the same point on the trunk in the throwing hand, from the rooted
// crouch through the shoulder turn. The other arm counterbalances the throw.
function filmTreePose(h,tree,{base,reach,lift,wind,fire,follow,relax}){
 const g=B.sizeOf(h),weight=reach*(1-relax),load=wind*(1-fire)
 torso.rotation.y+=(.19*(1-lift)-.53*load+.48*fire)*weight
 torso.rotation.x+=(.11*load-.28*fire-.12*follow)*weight
 torso.rotation.z+=(-.085*(1-lift)+.09*load-.14*fire)*weight
 const gripHeight=1.53
 const grip=new V(base.x,gripHeight,base.z)
  .lerp(new V(4.74,4.31,-16.81),lift)
  .lerp(new V(4.92,5.35,-19.06),wind)
  .lerp(new V(6.73,4.95,-16.97),fire)
  .lerp(new V(8.17,3.19,-16.52),follow)
 const axis=new V(0,1,0).lerp(new V(-.21,.96,.12),lift)
  .lerp(new V(-.47,.84,.27),wind).lerp(new V(.043,.042,1),fire).normalize()
 for(const {arm,fore,n} of limbs){
  const start=arm.getWorldPosition(new V()),a=arm.quaternion.clone(),b=fore.quaternion.clone()
  const hand=n>0?grip:body.localToWorld(new V(-.72,1.02,-.09)
   .lerp(new V(-.51,1.42,-.72),load).lerp(new V(-.65,1.12,.38),fire))
  hand.sub(start).clampLength(0,.684*g).add(start)
  const elbow=B.joint(start,hand,new V(-n,-.78,-.48),.357*g,.328*g)
  aimBone(arm,start,elbow);aimBone(fore,elbow,hand)
  arm.quaternion.slerp(a,1-weight);fore.quaternion.slerp(b,1-weight)
 }
 if(tree){
  tree.scale.setScalar(1)
  tree.quaternion.setFromUnitVectors(dropUp,axis)
  tree.position.copy(grip).addScaledVector(axis,-gripHeight)
 }
}
function pose(h,ex,act,t,takeoff=1){
let flight=B.flight(h),flying=flight.open,flap=flight.phase,airborne=h.air>0
const size=B.build(h),stroke=Math.sin(flap-.18)+.12*Math.sin(2*flap)
for(let {joint,blade,n} of lats){
 const sweep=B.clamp(.5+.49*stroke,0,1)
 blade.morphTargetInfluences[0]=flying*sweep
 blade.morphTargetInfluences[1]=flying*(1-sweep)
 joint.rotation.set(-.036*flying*Math.cos(flap),-n*.058*flying,n*.039*flying*stroke,'YXZ')
}
let grounded=!airborne&&(h.y<.025||h.onRoof)&&!ex
let pace=grounded?(h.pace||0):0,cycle=((h.stride||0)/(1.94*B.sizeOf(h)))%1,wave=2*Math.PI*cycle
let stride=Math.cos(wave+.52)*pace,breath=Math.sin(t*3.55)*.012
const spring=ex||airborne?0:(h.burst||0)/.42,load=grounded?Math.pow(h.jump||0,.75):0
 const absorb=grounded&&h.impact?Math.sin(Math.PI*(h.impact/.32)**1.8)*h.weight:0
 const crouch=Math.max(load,absorb,grounded?h.crouch||0:0),drive=(h.launch||0)*spring
 let bob=pace*(-.086-.023*Math.cos(2*wave-1.7))-.32*crouch
let wind=B.charge(h,'clap'),toss=B.charge(h,'throw')
let clap=ex?0:Math.min(1,(h.motions.clap||0)/.25)
clap=clap*clap*(3-2*clap)
body.position.y+=bob*B.sizeOf(h)
torso.position.set(.021*pace*Math.sin(wave+.5),.91+breath-flying*.031*Math.sin(flap-.97),0)
torso.rotation.set(-.056-.12*pace-.11*act-flying*(.24+.038*Math.cos(flap))+.125*wind+.12*toss,.105*stride*(h.advance||0)*(1-wind),-.04*pace*Math.sin(wave)-.058*(h.side||0)*pace,'YXZ')
torso.rotation.x+=-.58*crouch+.22*drive
 torso.position.z+=.086*crouch
 if(clap){
  torso.rotation.x+=(Math.max(-.13,(h.strikePitch||0)*.31)-torso.rotation.x)*clap
 torso.rotation.y*=1-clap;torso.rotation.z*=1-clap
}
head.rotation.x=.026+breath*2+.09*pace;head.rotation.y=-torso.rotation.y*.48
ties.forEach((o,i)=>{o.rotation.x=.42+.21*Math.sin(t*7+i*1.8)-.36*pace;o.rotation.y=(i?1:-1)*.52+.22*Math.sin(t*5+i)})
spine.scale.x=size.width;spine.scale.z=size.depth;back.scale.x=1+.43*size.back
for(let {arm,fore,leg,n,calf,shoe,cap,upperMesh,thighMesh,shinMesh} of limbs){
 arm.position.x=n*(ex?B.liftPose(h).spread:size.spread)
 cap.scale.set(size.deltoid,1+.57*size.shoulders,size.deltoid)
 upperMesh.scale.x=upperMesh.scale.z=size.arm
 const foreWidth=1+(size.arm-1)*.67
 fore.children[0].scale.set(foreWidth,1+.066*size.arms,foreWidth)
 let phase=stride*n*((h.advance||0)+.38*Math.abs(h.side||0))
let growthLeg=size.thigh
thighMesh.scale.x=thighMesh.scale.z=growthLeg;shinMesh.scale.x=shinMesh.scale.z=1+.42*size.legs
leg.position.x=n*size.hips
if(ex)continue
if(grounded)plant(leg,calf,shoe,n,h,pace,cycle,.85+bob)
else{
leg.rotation.set(h.y>.05?.45*n:0,0,.07*n)
calf.rotation.set(-.08-(h.y>.05?.53:0),0,0)
shoe.rotation.set(0,0,0)
}
arm.rotation.order='ZXY';arm.rotation.x=-.14-.59*phase+act*1.59+(h.held>=0?2.4:0)
arm.rotation.z=n*(.18+.045*size.arms)
arm.rotation.y=n*.097
fore.rotation.set(.4+.52*pace+.11*phase-.3*clap,0,-n*.12)
if(airborne){
leg.rotation.x=-.28+n*.12;calf.rotation.x=-1.01+n*.09
if(h.held<0&&!h.motions.throw){
arm.rotation.x=.08;arm.rotation.y=n*.12;arm.rotation.z=n*(.08+.025*size.arms)
fore.rotation.x=1.42;fore.rotation.z=-n*.53
}
}
if(wind){
arm.rotation.x+=(1.01+(h.tilt||0)*.79-arm.rotation.x)*wind
arm.rotation.z+=n*.94*wind
fore.rotation.x+=(.48-fore.rotation.x)*wind
}
if(!airborne&&!ex){
  if(!grounded){
   const rise=B.clamp((h.v+3)/9,0,1)
   const high=n>0?rise:1-rise
   leg.rotation.set(-.38+1.46*high+.31*drive,0,n*.12)
   calf.rotation.x=-.62-.81*high+.36*drive;shoe.rotation.x=.21-.39*rise
   if(takeoff<1){
    const flightPose=[leg,calf,shoe].map(o=>o.quaternion.clone())
    plant(leg,calf,shoe,n,h,0,0,.85)
    for(const [i,o] of [leg,calf,shoe].entries())o.quaternion.slerp(flightPose[i],takeoff)
   }
  }
  if(h.held<0&&!h.motions.throw&&!h.casts.clap){
   if(grounded&&h.crouch){arm.rotation.x+=.48*h.crouch;fore.rotation.x+=.77*h.crouch}
   arm.rotation.x+=-1.08*load+.84*absorb+2.65*drive
   arm.rotation.z+=n*(.31*crouch+.22*drive)
   fore.rotation.x+=.17*load+.32*drive
   if(!grounded)arm.rotation.x+=n*.42*(1-drive)*takeoff
  }
 }
}
if(clap)aimClap(h,clap)
}
// The same compact receiver, sights and barrel are used on the insect and in ADS.
const gunModels=[]
function firearm(id){
 if(!gunModels[id]){
  const root=new T.Group(),trim=[0,0xfbbb35,0xca5d33,0x77b5a2][id]
  const length=[0,.34,.47,.74][id]
  cube(root,dark,0,0,0,.131,.149,.44,.378)
  cube(root,trim,0,.039,-.04,.139,.064,.34,.353)
  cube(root,iron,0,-.127,.03,.072,.17,.094).rotation.x=.22
  cube(root,dark,0,-.11,.16,.075,.14,.08).rotation.x=-.16
  bar(root,iron,[0,0,-.17],[0,0,-length-.18],id===2?.089:.056)
  if(id===2)bar(root,dark,[0,-.068,-.18],[0,-.068,-.54],.065)
  if(id===3)bar(root,dark,[0,.112,.16],[0,.112,-.21],.113)
  else for(const n of [-1,1])cube(root,dark,.042*n,.091,.16,.021,.048,.042)
  cube(root,0xffd151,0,.091,-.18,.012,.032,.022)
  bar(root,trim,[0,0,-length-.198],[0,0,-length-.124],id===2?.116:.091)
  // A compact stepped shroud, vent slots and contrasting receiver pins.
  const collar=.18+length
  bar(root,0x242733,[0,0,-collar-.019],[0,0,-collar-.025],id===2?.082:.06)
  bar(root,0x181927,[0,0,-collar+.053],[0,0,-collar+.079],id===2?.102:.081)
  for(let j=0;j<4;j++){
   cube(root,iron,0,.081,.1-j*.058,.092,.019,.026,.17)
   for(const n of [-1,1])cube(root,0x342e34,n*.07,.038,-.153+.037*j,.006,.028,.016,.2).rotation.x=-.26
  }
  for(const n of [-1,1]){
   bar(root,silver,[n*.063,-.02,.11],[n*.07,-.02,.11],.022)
   cube(root,trim,n*.036,-.154,.04,.006,.023,.071)
  }
  cube(root,iron,0,-.072,.216,.098,.103,.034,.24)
  batch(root);gunModels[id]=root
 }
 return gunModels[id].clone()
}
function equip(parent,id){
 let model=parent.userData.weapon
 if((model?.typeId||0)!==id){
  if(model)parent.remove(model)
  model=parent.userData.weapon=id?firearm(id):null
  if(model){model.typeId=id;parent.add(model)}
 }
 return model
}
// The flash follows the animated muzzle, including weapon recoil.
let muzzleLight
function filmGun(model,film){
 const draw=film.draw,kick=film.recoil
 model.scale.setScalar(1.14*draw)
 model.position.set(.215,-.205-.18*(1-draw),-.265+.135*kick)
 model.rotation.set(-1.05*(1-draw)+.24*kick,0,.46*(1-draw))
 if(film.flash)flashAt(model,film.flash,.538)
}
function flashAt(model,power,length){
 if(!muzzleLight){
  muzzleLight=new T.Sprite(new T.SpriteMaterial({map:art.halo,transparent:true,color:0xffc45b,depthWrite:false,blending:T.AdditiveBlending}))
  scene.add(muzzleLight)
 }
 muzzleLight.visible=true
 muzzleLight.position.set(0,0,-length);model.localToWorld(muzzleLight.position)
 muzzleLight.scale.setScalar(.17+.64*power);muzzleLight.material.opacity=power
}
const sightWeapon=group(cam)
let bugs=[insect()],sh=plane(scene,shadow,0,.035,0,1.65,1.65,true),shots=[],fx=[],last=0,clock=0
// Children retain independent aim and wing transforms. Only the visible matrices
// are submitted, using one draw per body part and per distinct weapon.
const flock=new Map()
function drawSwarm(){
 for(const inst of flock.values())inst.count=0
 function submit(part){
  if(!part.isMesh)return
  let inst=flock.get(part.geometry)
  if(!inst){
   inst=new T.InstancedMesh(part.geometry,part.material,B.maxKids)
   inst.frustumCulled=false;inst.count=0;inst.instanceMatrix.setUsage(T.DynamicDrawUsage)
   flock.set(part.geometry,inst);scene.add(inst)
  }
  inst.setMatrixAt(inst.count++,part.matrixWorld)
 }
 for(let i=1;i<bugs.length;i++){
  const p=bugs[i].p
  if(!p.visible||!inFrame(p.position.x,p.position.y,p.position.z,.46))continue
  p.updateMatrixWorld()
  p.traverseVisible(submit)
 }
 for(const inst of flock.values()){
  inst.visible=!!inst.count
  if(inst.visible)inst.instanceMatrix.needsUpdate=true
 }
}
let rings=[],kick=0,seen=-1
const ringGeo=new T.RingGeometry(.91,1,lite?20:36),flareGeo=new T.RingGeometry(.982,1,lite?20:36)
function shock(e,y,c,r,up=false){
let o=new T.Mesh(up?flareGeo:ringGeo,new T.MeshBasicMaterial({color:c,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}))
scene.add(o);o.position.set(e.x,y,e.z);if(up)o.rotation.x=-Math.PI/2;else o.quaternion.copy(cam.quaternion);o.scale.setScalar(.01)
rings.push({o,life:.35,t:.35,r})}
// Reuse four billow textures. Moving particles cool from a bright core to smoke.
const fireClouds=[
 ['#ffffff','#fff6ad','#ffba28','#ff5000bb','#ff310000'],
 ['#fff28d','#ffb522','#ff5b0c','#ff291088','#dd210000'],
 ['#ff9736','#ee4210','#a92e19','#5e242690','#3b232300'],
 ['#665562bb','#503e50be','#36293999','#2b243344','#2b243300']
].map((palette,n)=>{
 const map=tex(128,128,c=>{
  const g=c.createRadialGradient(64,64,1,64,64,63)
  palette.forEach((color,i)=>g.addColorStop([0,.21,.45,.71,1][i],color))
  c.fillStyle=g;c.fillRect(0,0,128,128)
  const pixels=c.getImageData(0,0,128,128)
  for(let i=0;i<128*128;i++){
   const x=i%128-64,y=(i>>7)-64,a=Math.atan2(y,x),d=Math.hypot(x,y)
   const edge=50+5*Math.sin(5*a+n)+4*Math.sin(9*a)+2*Math.cos(14*a+n)+Math.sin(x*.5+y*.4)
   pixels.data[i*4+3]*=Math.min(1,Math.max(0,(edge-d)*.08))
  }
  c.putImageData(pixels,0,0)
 })
 return new T.SpriteMaterial({map,transparent:true,depthWrite:false,blending:n===0?T.AdditiveBlending:T.NormalBlending})
})
function drumBurst(e){
 const hot=0xffb328,r=e.radius||B.blastRadius
 shock(e,e.y,0xff6a12,r*.8)
 shock(e,e.y,hot,r,true)
 const glow=new T.Sprite(new T.SpriteMaterial({map:art.halo,color:0xff8023,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 glow.position.set(e.x,e.y,e.z);glow.scale.setScalar(.1);scene.add(glow)
 rings.push({o:glow,t:.44,life:.44,r:r*2.45})
 for(let j=0;j<(lite?4:9);j++){
  const a=j*2.4,v=new V(Math.cos(a),.3+Math.random(),Math.sin(a)).multiplyScalar(j===0?0:2.7+Math.random()*3.2)
  const o=new T.Sprite(fireClouds[0]);o.position.set(e.x,e.y,e.z);o.renderOrder=j===0?4:2;scene.add(o)
  const life=.42+Math.random()*.26
  fx.push({o,v,t:life,life,core:j===0,fire:j===0?2.45:1.2+Math.random()*1.05})
 }
 for(let i=0;i<(lite?6:18);i++){
  const v=new V(Math.random()-.5,Math.random()-.24,Math.random()-.5).normalize().multiplyScalar(6+Math.random()*10)
  const o=cube(scene,i%3?'!#ff9916':'!#fff7c2',e.x,e.y,e.z,.026,.026,.16+Math.random()*.35)
  o.scale.x=o.scale.y=.044;o.scale.z*=1.8;o.lookAt(o.position.clone().add(v));fx.push({o,v,t:.24+Math.random()*.4})
 }
}
function fxAt(e,h,m,human,observe){
 if(e.type==='lampBreak'){
  const dir=new V(e.dx,0,e.dz).normalize()
  shock(e,e.y+.09,0xffd773,1.36,true)
  for(let i=0;i<(lite?5:16);i++){
   const spark=i%3!==0,y=spark?5.32:.4+(i%6)*.86
   const v=new V(Math.sin(i*2.4)*3,1.2+(i%5)*.83,Math.cos(i*2.4)*3).addScaledVector(dir,2+i%4)
   const a=cube(scene,spark?(i%2?'!#fff6ad':'!#8cecff'):iron,e.x,y,e.z,spark?.035:.13,spark?.035:.16,spark?.53:.82)
   a.lookAt(a.position.clone().add(v))
   fx.push({o:a,v,t:spark?.26+(i%4)*.047:.68,shard:!spark})
  }
  return
 }
 if(e.type==='slam'){
  shock(e,e.y+.09,0xffc651,e.radius,true)
  shock(e,e.y+.14,0xfff2c2,e.radius*.84,true)
  for(let j=0;j<(lite?8:20);j++){
   const a=j*Math.PI/(lite?4:10),v=new V(Math.cos(a),0,Math.sin(a))
   const o=cube(scene,j%3?gold:white,e.x+v.x*.46,e.y+.09,e.z+v.z*.46,.046,.048,.44)
   o.rotation.y=Math.PI/2-a;v.multiplyScalar(e.radius*2.85);v.y=.45+(j%4)*.33
   fx.push({o,v,t:.29})
  }
  return
 }
 if(e.type==='rep'&&e.hands){
  const center=e.squat&&human&&h.ex===4
  const size=e.scale||1,c=e.perfect?0xffd244:0x56f0bd
  const g=center?(observe?.65:.30)*size:size
  const depth=(observe?2.3:.72)*size
  const anchors=center?[new V(0,0,-depth).applyQuaternion(cam.quaternion).add(cam.position)]:e.hands
  for(const hand of anchors){
   shock(hand,hand.y,c,.39*g)
   for(let j=0;j<(lite?3:7);j++){
    const a=j*2.4,v=new V(Math.cos(a),.42+Math.sin(a)*.95,Math.sin(3*a)).normalize().multiplyScalar(g*2.1)
    const o=cube(scene,j%3?c:white,hand.x,hand.y,hand.z,.017*g,.02*g,.089*g)
    o.lookAt(o.position.clone().add(v));fx.push({o,v,t:.22})
   }
  }
  return
 }
 if(e.type==='launch'||e.type==='touchdown'){
  const launch=e.type==='launch',scale=Math.min(3,B.sizeOf(h))
  shock(e,e.y+.065,launch?0x77e7ff:0xffd495,(launch?1.5:2.3)*scale,true)
  for(let i=0;i<(lite?6:12);i++){
   const a=i*2.4,x=Math.cos(a),z=Math.sin(a),r=.24*scale
   const o=cube(scene,i%4?iron:launch?blue:gold,e.x+x*r,e.y+.06,e.z+z*r,.052*scale,.055,.093*scale)
   fx.push({o,v:new V(x*(2+i%4),1.1+i%3*.78,z*(2+i%4)),t:.24+.04*(i%4)})
  }
  return
 }
 if(e.type==='collapse'||e.type==='ruin'){
  kick=.32
  for(let i=0;i<(lite?12:36);i++){
   const a=i*2.4,r=e.type==='collapse'?Math.random()*8:9.8
   let o=cube(scene,i%4===0?gold:iron,Math.cos(a)*r,e.type==='collapse'?5.8:2.9,Math.sin(a)*r,.14,.23,.16)
   fx.push({o,v:new V(Math.cos(a)*4,Math.random()*6,Math.sin(a)*4),t:1.15})
  }
  return
 }
 if(e.type==='blast'){drumBurst(e);if(B.dis(e,human?h:m)<7)kick=.21;return}
 if(e.type==='walkerHit'){shock(e,e.y,0xffb14b,.68);return}
let c=e.absorbed?0x65e7ff:['hit','bite','sting','born'].includes(e.type)?red:e.type==='rep'?gold:blue
if(e.type==='shake'){
 const scale=B.sizeOf(h)
 shock(e,e.y+1.24*scale,0x72edff,3.6*scale,true)
 shock(e,e.y+.78*scale,0xf4fcff,2.3*scale,true)
 if(human)kick=.11
 return
}
if(e.type==='dash'){shock(e,e.y,0xfff2cb,.66);return}
if(e.type==='gun'){if(!human)kick=.055;return}
if(e.type==='kidGun'){shock(e,e.y,mat(red).color,.43);return}
if(!['clap','shake','bite','hit','sting','rep','break','born','throw'].includes(e.type))return
let y=e.y+(['clap','shake','rep','throw'].includes(e.type)?1.36:0)
let origin=e.caught?welts[e.part].getWorldPosition(new V()):new V(e.x,y,e.z);y=origin.y
if(['clap','throw'].includes(e.type)){let a=B.vector(e.yaw??h.facing??h.a,e.pitch??h.tilt??0);origin.x+=a.x*.64;origin.z+=a.z*.64;origin.y+=a.y*.64;y=origin.y}
if(e.type==='rep')shock(e,y-.36,mat(c).color,2.6,true)
shock(origin,y,mat(c).color,e.type==='clap'?1.25:.78)
if(e.type==='clap')rings.at(-1).o.quaternion.setFromUnitVectors(new V(0,0,1),new V().copy(B.vector(e.yaw,e.pitch)))
if(['clap','throw','hit','sting','shake','break'].includes(e.type)&&B.dis(e,human?h:m)<6)kick=.17
for(let j=0;j<(lite?5:12);j++){
let v=new V(Math.random()-.5,Math.random()-.45,Math.random()-.5).normalize().multiplyScalar(1.5+Math.random()*5)
let o=cube(scene,j%4===0?white:c,origin.x,y,origin.z,.032,.032,.23)
o.lookAt(o.position.clone().add(v));fx.push({o,v,t:.31})}}
// Reusable pressure streaks anchored to the clapping hands, never simulated as shots.
const palmBurst=group(scene)
let streaks=[],streakColor=[]
for(let j=0;j<22;j++){
let a=Math.PI*2*j/22,w=.005+.003*(j%3),r=.145+.056*(j%4),z=.64+.09*(j%5),x=Math.cos(a),y=Math.sin(a)
streaks.push(.006*x,.006*y,-.06,r*x-y*w,r*y+x*w,-z,r*x+y*w,r*y-x*w,-z)
streakColor.push(1,1,1,.06,.49,1,.02,.25,.84)
}
const strokeGeo=new T.BufferGeometry()
strokeGeo.setAttribute('position',new T.Float32BufferAttribute(streaks,3));strokeGeo.setAttribute('color',new T.Float32BufferAttribute(streakColor,3))
let pressure=new T.Mesh(strokeGeo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}))
pressure.position.z=-.55;palmBurst.add(pressure)
const shadowBug=plane(scene,shadow,0,.04,0,.89,.89,true)
function projectile(){let root=group(scene),tracer=group(root),props=[]
bar(tracer,'!#ffaf32',[0,0,-.19],[0,0,.85],.045);bar(tracer,white,[0,0,-.21],[0,0,.5],.034)
let spark=new T.Sprite(new T.SpriteMaterial({map:art.halo,color:0xffac35,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));spark.scale.setScalar(1);tracer.add(spark)
return{root,tracer,props}}
function updateFx(s,h,m,human,delta,observe){
let floor=B.surface(m.x,m.z,m.y,s);shadowBug.position.set(m.x,floor+.042,m.z);shadowBug.material.opacity=.65/(1+(m.y-floor)*.22);shadowBug.visible=!m.latched&&!m.meal
palmBurst.visible=h.motions.clap>.055&&h.ex<0&&B.lv(h.rep[0])>0
if(palmBurst.visible){
palmBurst.position.copy(h.strikeOrigin||B.muzzle(h,true))
palmBurst.rotation.set(h.strikePitch,-h.strikeYaw,0,'YXZ')
let length=h.strikeLength??B.clapRange(h)
palmBurst.visible=length>.55
pressure.scale.setScalar(Math.max(.001,length-.55))
pressure.material.opacity=Math.min(1,(h.motions.clap-.055)*3.3)
}
while(shots.length<s.shots.length)shots.push(projectile())
shots.forEach(({root,tracer,props},i)=>{let b=s.shots[i];root.visible=!!b;if(!b)return
root.position.set(b.x,b.y,b.z)
if(b.kind!=='bullet'&&b.life>.86){
 const k=Number(b.kind.slice(5)),g=B.sizeOf(h),one=B.spear(k)||k===0||k===4||k===5
 const t=B.clamp((1-b.life)/.14,0,1)
 // Blend out the hand offset over the first four ticks. The centre ray remains authoritative.
 const offset=new V(one?.23:0,one?.18:.32,-.54).applyAxisAngle(new V(0,1,0),-(h.tossYaw??h.a))
 root.position.addScaledVector(offset,g*(1-t)**2)
}
root.lookAt(root.position.x-b.dx,root.position.y-b.dy,root.position.z-b.dz)
tracer.visible=b.kind==='bullet'
if(!tracer.visible){
 let k=Number(b.kind.slice(5))
 if(!props[k]){
  let holder=props[k]=group(root),p=makeObj({x:0,z:0,k})
  holder.add(p);holder.scale.setScalar(B.throwScale[k])
 }
 const model=props[k].children[0]
 dent(model,{k,wreck:b.crushed});model.position.y=-(b.crushed?B.wreckSize({k}):B.objectBounds[k])[1]
}
props.forEach((o,j)=>{o.visible=b.kind==='throw'+j;if(o.visible&&B.spear(j)){
  // root's local -Z follows the instantaneous ballistic velocity, including gravity.
  const vertical=j>=11&&!b.crushed
  o.rotation.set(vertical?-Math.PI/2:0,vertical?0:Math.PI/2,0)
 }else if(j!==2)o.rotation.set(clock*11,clock*6,clock*4)})})
if(s.eid<last||s.t<seen){last=0;kick=0;for(let f of fx)scene.remove(f.o);fx=[];for(let f of rings){f.o.material.dispose();scene.remove(f.o)}rings=[]}
seen=s.t
for(let e of s.events)if(e.id>last){fxAt(e,h,m,human,observe);last=e.id}
fx=fx.filter(f=>{
 f.t-=delta
 if(f.t<=0){scene.remove(f.o);return false}
 if(f.fire){
  const a=1-f.t/f.life
  f.o.scale.setScalar(f.fire*Math.min(1,.28+a*4)*(1-a*a))
  f.o.material=fireClouds[a<(f.core?.36:.11)?0:a<.39?1:a<.62?2:3]
  f.v.multiplyScalar(Math.exp(-delta*2));f.v.y+=delta*3
 }else if(f.shard){
  f.v.y-=delta*27;f.o.rotation.x+=delta*9;f.o.rotation.z+=delta*5
  if(f.t<.22)f.o.scale.multiplyScalar(Math.pow(.00005,delta))
 }else{f.v.y-=delta*5;f.o.scale.multiplyScalar(Math.pow(.018,delta))}
 f.o.position.addScaledVector(f.v,delta)
 return true
})
rings=rings.filter(f=>{f.t-=delta;let v=Math.max(0,f.t/f.life);f.o.scale.setScalar(f.r*(1-v*v));f.o.material.opacity=v*.93;if(v<=0){scene.remove(f.o);f.o.material.dispose();return false}return true})
}

// First-person rigs follow the camera while a rep or a bite is in progress.
scene.add(cam)
const needleRig=group(cam),trainingKit=group(scene),loadedBar=group(trainingKit),pulley=group(trainingKit)
let collars=group(loadedBar,0,-1.32,.35)
buildModel(collars,B.rests[1]);batch(collars);
const bells=[-1,1].map(()=>{let p=group(trainingKit);dumb(p,0,-.24*.47,0,.47);batch(p);return p})
const handle=group(pulley),upAxis=new V(0,1,0)
bar(handle,dark,[-.79,0,0],[.79,0,0],.085)
for(let n of [-1,1])bar(handle,silver,[n*.44,0,0],[n*.71,0,0],.093)
const line=bar(pulley,silver,[0,0,0],[0,1,0],.043)
function aimBone(bone,a,b){
 let d=new V().subVectors(b,a).normalize(),inv=bone.parent.getWorldQuaternion(new T.Quaternion()).invert()
 bone.quaternion.setFromUnitVectors(down,d.applyQuaternion(inv))
}
function exerciseRig(p){
 trainingKit.visible=!!p&&!p.field
 if(!p)return
 const {i,tilt,arms,pelvis,weight}=p,st=B.stations[i]
 const g=p.g||1
 body.position.copy(pelvis);body.position.y-=.85*g
 loadedBar.scale.setScalar(g);handle.scale.setScalar(g);bells.forEach(b=>b.scale.setScalar(g))
 body.rotation.set(0,-(p.yaw??Math.PI),0);torso.position.set(0,.91,0);torso.rotation.set(tilt,0,0)
 head.rotation.set(B.liftCamera(p,cam.aspect).neck,0,0,'YXZ')
 loadedBar.visible=i!==0&&i!==3;loadedBar.position.copy(weight)
 pulley.visible=i===3
 if(i===3){
 let anchor=new V(st.x,2.29*g,st.z+.252*g)
 handle.position.copy(weight);line.position.copy(anchor).lerp(weight,.5)
 line.scale.y=anchor.distanceTo(weight);line.quaternion.setFromUnitVectors(upAxis,anchor.sub(weight).normalize())
 }
 for(let {n,arm,fore,leg,calf,shoe} of limbs){
 let k=n>0?0:1,q=arms[k]
 aimBone(arm,q.shoulder,q.elbow);aimBone(fore,q.elbow,q.hand)
 aimBone(leg,q.hip,q.knee);aimBone(calf,q.knee,q.foot)
 shoe.quaternion.copy(calf.getWorldQuaternion(qToe)).invert().multiply(qShin.setFromEuler(toeEuler.set(0,-(p.yaw??Math.PI)+n*(i===4?.28:.12),0)))
 bells[k].visible=i===0;bells[k].position.copy(q.hand)
 }
}
bar(needleRig,0x673937,[0,-.123,-.143],[0,-.005,-.37],.045,cone)
bar(needleRig,red,[0,-.116,-.147],[0,-.007,-.368],.019,cone)
const droplets=Array.from({length:9},()=>ball(needleRig,red,0,0,0,.007,.007,.007))
function firstPerson(m,human){
needleRig.visible=!human&&!!(m.latched||m.meal)
if(needleRig.visible){
const drawing=m.id||m.lastSip==null||m.feed-m.lastSip<.52
for(const drop of droplets)drop.visible=!!drawing
droplets.forEach((o,i)=>{let u=(clock*1.5+i/9)%1,r=.045*(1-u);o.position.set(Math.cos(4*i)*r,Math.sin(4*i)*r-.01,-.36-.032*(1-u));o.scale.setScalar(.002+u*.004)})
}}
// One pickable surface per articulated part, in stable order on both clients.
// Store the hit in the undeformed mesh so a second bite cannot drift as it grows.
const skinMeshes=[spine,head,neck,belt,...lats.map(a=>a.lat),...limbs.flatMap(a=>[a.cap,a.arm,a.fore,a.leg,a.calf,a.shoe])].map(p=>p.children[0])
const picker=new T.Raycaster(),frontAxis=new V(0,0,1),surfaces=new Map()
const defaults=[
 [13,[.062,-.20,-.107],[.56,0,-.83]],
 [0,[.074,.435,-.198],[.18,0,-.984]],
 [6,[-.096,-.039,-.076],[-.78,0,-.626]],
 [0,[-.012,.414,.188],[0,0,1]],
 [15,[.056,-.20,-.113],[.42,0,-.908]]
].map(([node,pos,normal])=>({node,pos,normal}))
const welts=defaults.map(()=>new T.Object3D())
function interpolateFace(attr,face,w){
 const v=new V()
 for(const [i,k] of [[face.a,w.x],[face.b,w.y],[face.c,w.z]])v.addScaledVector(new V().fromBufferAttribute(attr,i),k)
 return v
}
function siteAtCenter(s,view){
 if(s.m.latched||s.m.meal||view.hit.type==='walker'||s.m.dive>0||B.dist(s.m,s.h.ex>=0?B.liftPose(s.h).chest:s.h)>5*B.sizeOf(s.h))return null
 picker.ray.origin.copy(view.start);picker.ray.direction.copy(view.ray);picker.far=5
 const hit=picker.intersectObjects(skinMeshes,false)[0]
 if(!hit?.face)return null
 const {object:o,face,point:at}=hit,node=skinMeshes.indexOf(o)
 const diff=B.sub(at,view.start),d=B.dist(at,view.start)
 if(B.trace(s,view.start,B.unit(diff),Math.max(0,d-.012),'').type!=='none')return null
 const triangle=new T.Triangle(...[face.a,face.b,face.c].map(i=>o.getVertexPosition(i,new V())))
 const w=triangle.getBarycoord(o.worldToLocal(at.clone()),new V())
 if(!w)return null
 const base=surfaces.get(o)?.base||o.userData.fit?.rest||o.geometry.attributes
 const pos=interpolateFace(base.position,face,w),normal=interpolateFace(base.normal,face,w).normalize()
 if(normal.lengthSq()<.1)normal.copy(face.normal)
 const part=node===0?(pos.z>0?3:1):node===1||node===2?2:node===3?4:node<=5?3:[2,0,0,4,4,4][(node-6)%6]
 return {node,part,pos:pos.toArray(),normal:normal.toArray(),x:at.x,y:at.y,z:at.z}
}
// Split only long edges on the first bite. Adjacent triangles reuse midpoints.
// There are no overlay meshes or extra draw calls per bite.
function refineSurface(mesh){
 const old=mesh.geometry,fit=mesh.userData.fit,rest=fit?.rest||old.attributes,channels={},edges=new Map(),indices=[]
 for(const key of ['position','normal','color'])channels[key]=Array.from(rest[key].array)
 for(const key of ['position','normal'])old.morphAttributes[key]?.forEach((attr,i)=>{
  // Keep the lat flight motion additive so it also works on swollen vertices.
  channels[key+i]=Array.from(attr.array,(v,j)=>v-channels[key][j])
 })
 const uv=old.attributes.uv&&Array.from(old.attributes.uv.array)
 const xyz=channels.position,limit=(lite?.042:.031)**2
 function length2(i,j){
  i*=3;j*=3
  return (xyz[i]-xyz[j])**2+(xyz[i+1]-xyz[j+1])**2+(xyz[i+2]-xyz[j+2])**2
 }
 function split(a,b,c){
  const ab=length2(a,b),bc=length2(b,c),ca=length2(c,a),long=Math.max(ab,bc,ca)
  if(long<=limit){indices.push(a,b,c);return}
  if(long===bc)[a,b,c]=[b,c,a]
  else if(long===ca)[a,b,c]=[c,a,b]
  const key=Math.min(a,b)*65536+Math.max(a,b)
  let mid=edges.get(key)
  if(mid===undefined){
   mid=xyz.length/3;edges.set(key,mid)
   if(uv)uv.push((uv[2*a]+uv[2*b])*.5,(uv[2*a+1]+uv[2*b+1])*.5)
   for(const data of Object.values(channels))for(let j=0;j<3;j++)data.push((data[3*a+j]+data[3*b+j])*.5)
  }
  split(a,mid,c);split(mid,b,c)
 }
 const ix=old.index.array
 for(let i=0;i<ix.length;i+=3)split(ix[i],ix[i+1],ix[i+2])
 const geo=new T.BufferGeometry(),base={}
 for(const key of ['position','normal','color']){
  const attr=new T.Float32BufferAttribute(channels[key],3)
  base[key]=attr
  geo.setAttribute(key,attr.clone().setUsage(T.DynamicDrawUsage))
  if(old.morphAttributes[key])geo.morphAttributes[key]=old.morphAttributes[key].map((_,i)=>new T.Float32BufferAttribute(channels[key+i],3))
 }
 if(uv)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(indices);geo.morphTargetsRelative=true
 mesh.geometry=geo;old.dispose()
 if(fit)fit.rest=base
 const state={base,patches:new Map()}
 surfaces.set(mesh,state)
 return state
}
// A single tapered mesh and a highlight represent one HP. Souls use a separate
// red flame with a bright core and halo to stand out from single blood drops.
const droplet=new T.SphereGeometry(.5,lite?7:10,lite?5:7)
const tear=droplet.clone(),vertices=tear.attributes.position
for(let i=0;i<vertices.count;i++){
 const y=vertices.getY(i),taper=1-Math.max(0,-y)*1.18
 vertices.setXYZ(i,vertices.getX(i)*taper,y-Math.max(0,-y)**2,vertices.getZ(i)*taper)
}
function dropBatch(geo,opts,count=B.maxDrops){
 const mesh=new T.InstancedMesh(geo,new T.MeshBasicMaterial(opts),count)
 mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(mesh)
 return mesh
}
const bloodTrail=dropBatch(tear,{color:0xff2042})
const glints=dropBatch(droplet,{color:0xffe9da})
const soulFire=dropBatch(droplet,{color:0xffffff},B.maxDrops*6)
const spiritGlow=dropBatch(new T.PlaneGeometry(),{map:art.halo,color:0xff1326,transparent:true,blending:T.AdditiveBlending,depthWrite:false})
const soulColors=[0xffe1cd,0xff7670,0xff3236,0xff0c26,0xe00027,0xa80721].map(c=>new T.Color(c))
const dotMatrix=new T.Matrix4(),dropPose=new T.Object3D(),dropUp=new V(0,1,0),toward=new V(),lateral=new V()
// Pin the proboscis and the start of each blood trail to the moving bite mark.
const needleBack=new V(0,.372,.805).normalize()
function attachedView(b){
 if(b.meal){
  let normal=new V(Math.sin(b.approach),0,-Math.cos(b.approach)),anchor=new V(b.x,b.y,b.z)
  let loc=anchor.clone().addScaledVector(normal,(b.id?.26:.56)*.87)
  return {...b,x:loc.x,y:loc.y,z:loc.z,anchor,normal}
 }
 if(!b.latched)return b
 let mark=welts[b.part],point=mark.getWorldPosition(new V()),normal=mark.getWorldDirection(new V())
 let size=b.id?.26:.56
 let reach=size*.87
 if(b.id){
  let angle=b.id*2.39996
  normal.add(new V(.39*Math.cos(angle),.32*Math.sin(angle),.33*Math.sin(angle+.45))).normalize()
 }
 let bodyPos=point.clone().addScaledVector(normal,reach)
 return {...b,x:bodyPos.x,y:bodyPos.y,z:bodyPos.z,anchor:point,normal}
}
// Build a soft field in the resting surface once. Depth falls off faster than
// lateral distance, so a bite on one side of an arm cannot colour the far side.
function makePatch(base,site,part){
 const center=new V().fromArray(site.pos),axis=new V().fromArray(site.normal).normalize()
 const width=site.node===1?.08:[.085,.128,.093,.132,.099][part]
 const height=site.node===1?.054:width*.94,points=[]
 const offset=new V(),n=new V(),rgb=new T.Color(),flesh=new T.Color(skin)
 for(let i=0;i<base.position.count;i++){
  offset.fromBufferAttribute(base.position,i).sub(center)
  const depth=offset.dot(axis),d2=(offset.lengthSq()+1.6*depth*depth)/(width*width)
  if(d2>=10)continue
  n.fromBufferAttribute(base.normal,i).normalize()
  const fade=site.node>=6&&(site.node-6)%6!==5?1-T.MathUtils.smoothstep(offset.lengthSq(),.168**2,.228**2):1
  if(!fade)continue
  const falloff=Math.exp(-.5*d2)*fade,push=height*falloff
  const shift=axis.clone().addScaledVector(offset,.48/width).multiplyScalar(push)
  const slope=offset.clone().addScaledVector(axis,1.6*depth).multiplyScalar(push*Math.max(0,n.dot(axis))/(width*width))
  // Preserve the selected complexion. Fabric takes a dimmer, wine-red tint.
  rgb.fromBufferAttribute(base.color,i)
  const light=rgb.r/flesh.r
  const isSkin=light>.42&&Math.abs(rgb.g-flesh.g*light)+Math.abs(rgb.b-flesh.b*light)<.018
  const flush=fade*Math.exp(-.43*d2)*B.clamp(.64+.5*n.dot(axis),0,1)
  const red=isSkin?new T.Color(Math.min(1,rgb.r*1.17+.09),rgb.g*.13,rgb.b*.35)
   :new T.Color(rgb.r*.65+.285,rgb.g*.28,rgb.b*.45+.009)
  // Colour.sub clamps negative components, but the blush needs less green.
  const tint=new V(red.r-rgb.r,red.g-rgb.g,red.b-rgb.b).multiplyScalar(flush*(isSkin?1:.73))
  points.push({i,shift,slope,tint,falloff})
 }
 return {points,size:0,target:0}
}
function reshape(mesh,state){
 const {base,patches}=state,{position,normal,color}=mesh.geometry.attributes
 position.array.set(base.position.array);normal.array.set(base.normal.array);color.array.set(base.color.array)
 // Merge overlapping fields by their combined coverage. Several nearby
 // bites cannot add up to a spike or wash out the original skin colour.
 const overlap=patches.size>1
 if(overlap){
  state.sum??=new Float32Array(position.count)
  state.cover??=new Float32Array(position.count)
  state.sum.fill(0);state.cover.fill(0)
  for(const {points,size} of patches.values())for(const {i,falloff} of points){
   const w=falloff*size
   state.sum[i]+=w;state.cover[i]+=(1-state.cover[i])*w
  }
 }
 const pos=new V(),n=new V(),tint=new V()
 for(const {points,size} of patches.values())for(const {i,shift,slope,tint:change,falloff} of points){
  const lift=overlap&&state.sum[i]?size*state.cover[i]/state.sum[i]:size
  // The centre flushes first. Later bites spread the redness to its edges.
  const blush=lift*(1+.91*(1-size)*falloff)
  pos.fromBufferAttribute(position,i).addScaledVector(shift,lift)
  n.fromBufferAttribute(normal,i).addScaledVector(slope,lift)
  tint.fromBufferAttribute(color,i).addScaledVector(change,blush)
  position.setXYZ(i,pos.x,pos.y,pos.z);normal.setXYZ(i,n.x,n.y,n.z)
  color.setXYZ(i,tint.x,tint.y,tint.z)
 }
 // Keep the deformation bounded and reset lighting normals at the seam.
 const rest=new V()
 for(let i=0;i<position.count;i++){
  rest.fromBufferAttribute(base.position,i)
  pos.fromBufferAttribute(position,i).sub(rest).clampLength(0,.155).add(rest)
  n.fromBufferAttribute(normal,i).normalize()
  position.setXYZ(i,pos.x,pos.y,pos.z);normal.setXYZ(i,n.x,n.y,n.z)
  color.setXYZ(i,B.clamp(color.getX(i),0,1),B.clamp(color.getY(i),0,1),B.clamp(color.getZ(i),0,1))
 }
 position.needsUpdate=normal.needsUpdate=color.needsUpdate=true
 mesh.geometry.computeBoundingSphere()
 const fit=mesh.userData.fit
 if(fit){
  fit.version++
  mesh.geometry.boundingSphere.radius+=.18
  // Keep swelling in the unposed coordinates used for picking. Bending
  // starts from these values every frame, never from the previous pose.
  if(patches.size){
   fit.swollen??={position:position.clone(),normal:normal.clone()}
   fit.swollen.position.copyArray(position.array);fit.swollen.normal.copyArray(normal.array)
  }else fit.swollen=null
 }
}
// Project once onto the rest triangle. The proboscis follows that same triangle
// through muscle growth, movement, flight and each rise in swelling.
function pinSite(anchor,site){
 const mesh=skinMeshes[site.node],geo=mesh.geometry
 const key=geo.id+'/'+site.pos
 let pin=anchor.userData
 if(pin.key!==key){
  const p=new V().fromArray(site.pos),tri=new T.Triangle(),q=new V(),ix=geo.index.array
  const base=surfaces.get(mesh)?.base||mesh.userData.fit?.rest||geo.attributes
  let best=Infinity
  for(let j=0;j<ix.length;j+=3){
   tri.a.fromBufferAttribute(base.position,ix[j]);tri.b.fromBufferAttribute(base.position,ix[j+1]);tri.c.fromBufferAttribute(base.position,ix[j+2])
   tri.closestPointToPoint(p,q)
   const d=q.distanceToSquared(p)
   if(d>=best)continue
   const w=tri.getBarycoord(q,new V())
   if(!w)continue
   best=d;pin={key,w,face:{a:ix[j],b:ix[j+1],c:ix[j+2]}}
   if(best<1e-12)break
  }
  anchor.userData=pin;mesh.add(anchor)
 }
 if(!pin.face)return
 const {face,w}=pin,v=new V()
 anchor.position.set(0,0,0)
 for(const [i,k] of [[face.a,w.x],[face.b,w.y],[face.c,w.z]])anchor.position.addScaledVector(mesh.getVertexPosition(i,v),k)
 const norm=interpolateFace(geo.attributes.normal,face,w).normalize()
 anchor.quaternion.setFromUnitVectors(frontAxis,norm)
}
function updateBlood(h,delta){
 for(const state of surfaces.values())for(const p of state.patches.values())p.target=0
 function swell(part,site,size){
  if(!size)return
  site??=defaults[part]
  const mesh=skinMeshes[site.node]
  applyPatch(mesh,part,site,size)
  // A mark near a seam spans both halves in the same rest coordinate frame.
  for(const {other,at,offset} of mesh.userData.fit?.edges||[]){
   const [x,y,z]=site.pos
   if(Math.abs(y-at)<.23)applyPatch(other,part,{...site,pos:[x,y+offset,z]},size)
  }
 }
 function applyPatch(mesh,part,site,size){
  const state=surfaces.get(mesh)||refineSurface(mesh),key=site.node+'/'+site.pos
  if(!state.patches.has(key))state.patches.set(key,makePatch(state.base,site,part))
  state.patches.get(key).target=1.3*size/(.68+.62*size)
 }
 for(const {part,site,size} of h.marks)swell(part,site,size)
 // The scripted trailer has no simulation history.
 if(!h.marks.length)h.welts.forEach((size,i)=>swell(i,h.sites[i],size))
 for(const [mesh,state] of surfaces){
  let dirty=false
  for(const [key,p] of state.patches){
   if(!p.target){state.patches.delete(key);dirty=true;continue}
   if(p.target===p.size)continue
   p.size+=(p.target-p.size)*(1-Math.exp(-delta*13))
   if(Math.abs(p.target-p.size)<.002)p.size=p.target
   dirty=true
  }
  if(dirty)reshape(mesh,state)
 }
 flex()
 welts.forEach((anchor,i)=>pinSite(anchor,h.sites[i]||defaults[i]))
}
// Feet stay planted while the rib cage twists and the bent arms flap in opposition.
function shakePose(h){
 const c=h.casts.shake,recover=h.motions.shake||0
 if(!(c||recover)||h.ex>=0)return
 const u=c?B.charge(h,'shake'):1
 const t=2*Math.PI*(7*u+3*u*u),beat=Math.sin(t),twist=Math.cos(t)
 const w=c?Math.min(1,u*12):Math.min(1,recover/.32)
 const burst=c?0:Math.sin(Math.PI*Math.min(1,recover/.38))
 torso.rotation.y+=.32*w*beat
 torso.rotation.x+=w*(.09+.082*Math.sin(2*t))-.24*burst
 torso.rotation.z+=.16*w*twist
 torso.position.y+=.038*w*(Math.cos(2*t)-1)
 if(h.casts.clap||h.motions.clap||h.casts.throw||h.motions.throw)return
 for(const {arm,fore,n} of limbs){
  if(h.held>=0&&n>0)continue
  arm.rotation.z+=n*w*(.85+n*.57*beat+.35*burst)
  arm.rotation.x+=w*(.3+n*.41*twist)
  fore.rotation.x+=w*(.69+.35*Math.sin(t-.63)*n)-.48*burst
  fore.rotation.z-=n*w*.25
 }
}
// The trailer's close-up is a separate scripted missed swat.
function grabPose(h){
 const c=h.casts.shake,recover=h.motions.shake||0
 if(!(c||recover)||h.ex>=0||h.motions.clap||h.casts.clap||h.casts.throw||h.motions.throw||h.held>=0)return
 let parts=c?c.parts:h.caughtParts
 if(!parts?.length)return
 let u=c?B.charge(h,'shake'):1,weight=c?Math.min(1,u*2.6):Math.min(1,recover/.31)
 weight=weight*weight*(3-2*weight)
 const used=new Set()
 for(let i of new Set(parts)){
  let node=h.sites?.[i]?.node
  let n=node>=6&&node<12?1:node>=12?-1:i===0||i===1||i===3?-1:1
  if(used.has(n)){if(i===0||i===2||used.has(-n))continue;n=-n}
  used.add(n)
  let {arm,fore}=limbs[n===1?1:0],mark=welts[i]
  let dir=mark.getWorldDirection(new V()),target=mark.getWorldPosition(new V())
  let snap=Math.max(0,Math.min(1,(u-.65)/.35))
  target.addScaledVector(dir,.085+.21*(1-snap*snap))
  let shoulder=arm.getWorldPosition(new V()),path=target.clone().sub(shoulder)
  if(path.length()>.675)target.copy(shoulder).addScaledVector(path.normalize(),.675)
  let outward=new V(n*.9,-.65,i===3?.7:-.85).applyQuaternion(body.quaternion)
  let elbow=B.joint(shoulder,target,outward,.357,.328)
  let a=arm.quaternion.clone(),f=fore.quaternion.clone()
  aimBone(arm,shoulder,elbow);aimBone(fore,elbow,target)
  arm.quaternion.slerp(a,1-weight);fore.quaternion.slerp(f,1-weight)
 }
}
const captureRings=Array.from({length:1+B.maxKids},()=>{
 let o=new T.Mesh(new T.RingGeometry(.89,1,36),new T.MeshBasicMaterial({color:0xffd04b,transparent:true,opacity:.95,depthTest:false,depthWrite:false,side:T.DoubleSide}))
 o.visible=false;o.renderOrder=12;scene.add(o);return o
})
function markTargets(h,swarm,human){
 let c=h.casts.shake
 captureRings.forEach((o,i)=>{
  let b=human&&c&&i<c.ids.length&&swarm.find(p=>(p.id||0)===c.ids[i]&&p.latched)
  o.visible=!!b
  if(!b)return
  let u=B.charge(h,'shake')
  o.position.copy(b);o.quaternion.copy(cam.quaternion)
  o.scale.setScalar((b.id?.155:.255)+.17*(1-u))
  o.material.color.setHex(u>.72?0xff7041:0xffdf52)
 })
}
function drawDrops(s){
 const batches=[bloodTrail,glints,soulFire,spiritGlow]
 for(const batch of batches)batch.count=0
 function aura(p,size){
  dropPose.position.copy(p);dropPose.quaternion.copy(cam.quaternion)
  dropPose.scale.setScalar(size);dropPose.updateMatrix()
  spiritGlow.setMatrixAt(spiritGlow.count++,dropPose.matrix)
 }
 for(const d of s.drops){
  toward.subVectors(s.m,d).normalize()
  if(d.kind==='soul'){
   if(d.age<=.36){
    const angle=d.id*2.399963
    toward.set(Math.cos(angle)*(1-d.age),1,Math.sin(angle)*(1-d.age)).normalize()
   }
   lateral.set(1,0,0).applyQuaternion(cam.quaternion)
   const phase=d.age*12+d.id,size=(.65+.35*Math.min(1,d.age*6))*(1+.076*Math.sin(phase))
   aura(d,size*1.13)
   for(let j=0;j<6;j++){
    const r=.081*j*size,k=.061*j/5*Math.sin(phase-j*.85),w=(.181-.029*j)*size
    const x=d.x-r*toward.x+k*lateral.x,y=d.y-r*toward.y+k*lateral.y,z=d.z-r*toward.z+k*lateral.z
    soulFire.setColorAt(soulFire.count,soulColors[j])
    soulFire.setMatrixAt(soulFire.count++,dotMatrix.makeScale(w,w,w).setPosition(x,y,z))
   }
  }else{
   if(!toward.lengthSq())toward.copy(dropUp)
   const size=.109*Math.min(1,.38+d.age*4)
   dropPose.position.copy(d);dropPose.quaternion.setFromUnitVectors(dropUp,toward)
   dropPose.scale.set(size,size*1.36,size);dropPose.updateMatrix()
   bloodTrail.setMatrixAt(bloodTrail.count++,dropPose.matrix)
   lateral.subVectors(cam.position,d).normalize().multiplyScalar(size*.43)
   glints.setMatrixAt(glints.count++,dotMatrix.makeScale(size*.26,size*.26,size*.26)
    .setPosition(d.x+lateral.x,d.y+lateral.y+size*.177,d.z+lateral.z))
  }
 }
 if(s.m.lastSoul!=null){
  const life=1-B.clamp((s.t-s.m.lastSoul)/.46,0,1)
  if(life>0)aura(s.m,life*1.31)
 }
 for(const batch of batches){
  batch.visible=batch.count>0
  if(batch.visible){
   batch.instanceMatrix.needsUpdate=true
   if(batch.instanceColor)batch.instanceColor.needsUpdate=true
  }
 }
}
function liftingView(p,look){
 const {eye,pitch}=B.liftCamera(p,cam.aspect)
 cam.position.copy(eye)
 cam.rotation.set(B.clamp(pitch+look.pitch,-1.55,1.55),-(p.yaw??Math.PI)-look.yaw,0,'YXZ')
}
// The approach travels through the open north doorway along the arena's centre line.
function introView(s,human,view){
 const u=B.clamp(1-s.pre/B.introLength(),0,1)
 const ease=x=>x*x*(3-2*x),r=ease(Math.min(1,u/.42)),p=ease(B.clamp((u-.29)/.66,0,1)),side=human?1:-1
 const opponent=human?s.m:s.h,range=human?.94+r*.38:2.16+r*.81
 const theta=(1-r)*.81-.09,pan=range*Math.sin(theta)
 let eye=new V(opponent.x+side*pan,human?opponent.y+.05+.12*r:1.06+.38*r,opponent.z+side*range*Math.cos(theta))
 let aim=new V(opponent.x,human?opponent.y+.012:1.24,opponent.z).sub(eye).normalize()
 eye.lerp(view.camera,p)
 eye.y+=.86*Math.sin(p*Math.PI)
 eye.x+=.29*side*Math.sin(p*2*Math.PI)
 let a=aim.lerp(view.ray,p).normalize()
 cam.position.copy(eye);cam.lookAt(eye.add(a))
 const lens=46+18*p+8*Math.sin(p*Math.PI)
 if(cam.fov!==lens){cam.fov=lens;cam.updateProjectionMatrix()}
 boom=view.back
}
// Follow the puncture in translation. The camera's axis is independent of
// hand gestures, breathing, animated surface normals and grab poses.
let sipView=null
function feedingCamera(b,h,delta){
 const key=(b.meal?'street'+b.meal:'athlete'+b.part)+'/'+(b.id||0)
 const pivot=b.anchor,base=b.meal?b.approach:h.facing??h.a
 if(!sipView||sipView.key!==key||b.feed<sipView.feed-.001){
  let axis=b.normal.clone(),outward=new V(pivot.x-h.x,0,pivot.z-h.z)
  if(!b.meal&&h.ex<0&&outward.length()>.10){
   outward.normalize()
   if(axis.dot(outward)<.12)axis.copy(outward)
   else axis.lerp(outward,.39)
  }
  if(Math.hypot(axis.x,axis.z)<.03)axis.set(Math.sin(base),.15,-Math.cos(base))
  let tilt=B.clamp(Math.atan2(axis.y,Math.hypot(axis.x,axis.z))+.094,-.54,.63)
  sipView={key,base,turn:0,azimuth:Math.atan2(axis.x,axis.z),tilt}
 }
 sipView.feed=b.feed
 let turn=B.wrap(base-sipView.base-sipView.turn)
 sipView.turn+=B.clamp(turn*(1-Math.exp(-delta*10)),-delta*2.8,delta*2.8)
 const a=sipView.azimuth-sipView.turn,r=b.meal?.70:.61
 const axis=new V(Math.sin(a)*Math.cos(sipView.tilt),Math.sin(sipView.tilt),Math.cos(a)*Math.cos(sipView.tilt))
 cam.position.copy(pivot).addScaledVector(axis,r)
 cam.lookAt(pivot)
}
const smooth=x=>{x=B.clamp(x,0,1);return x*x*(3-2*x)}
function ruinView(age){
 const u=age/B.collapseDuration,wide=style.steady?1:smooth(age/.38)*smooth((B.collapseDuration-age)/.4)
 const angle=.4+(style.steady?0:u*.34),r=27-4*u
 const eye=new V(r*Math.sin(angle),15-4*u,-r*Math.cos(angle))
 const aim=new V(0,3.6-2.5*smooth(u),0)
 const base=cam.quaternion.clone()
 cam.lookAt(aim.clone().sub(eye).add(cam.position))
 cam.quaternion.slerp(base,1-wide)
 cam.position.lerp(eye,wide)
 cam.fov+=(61-cam.fov)*wide
 cam.updateProjectionMatrix()
}
function knockout(s,h,m){
 const time=s.deathTime,scale=B.sizeOf(h)
 let focus,theta,radius
 if(h.hp<=0){
  const sink=smooth(time/.48),drop=smooth((time-.32)/.73),settle=smooth((time-.92)/.5)
  const bounce=Math.max(0,Math.sin((time-1.03)*16))*Math.exp(-Math.max(0,time-1.03)*7)*(time>1.03?.09:0)
  const pitch=drop*(1.56-bounce),flex=sink*(1-.84*drop)
  const start=body.position.clone(),ground=B.surface(start.x,start.z,h.y,s)
  const fall=Math.max(ground,start.y-10*time*time)
  body.position.y=fall+scale*((.254+.045*B.build(h).back)*drop-.24*flex*(1-drop)+bounce)
  body.rotation.x=pitch
  torso.rotation.set(-.39*flex+.05*settle,.12*flex,.08*flex)
  head.rotation.set(-.35*sink+.49*drop,.34*settle,.1*sink)
  for(const {arm,fore,leg,calf,shoe,n} of limbs){
   leg.rotation.set(.81*flex+.07*drop,0,n*(.07+.13*drop))
   calf.rotation.set(-1.55*flex,0,0);shoe.rotation.set(.65*flex,0,0)
   arm.rotation.set(-.16+.47*flex,0,n*(.25+.96*drop-.37*settle))
   fore.rotation.set(.32+.85*flex-.34*settle,0,0)
  }
  const center=new V(0,.97,0).applyQuaternion(body.quaternion).multiplyScalar(scale)
  focus=body.position.clone().add(center)
  theta=(h.facing??h.a)+1.09;radius=3.3*scale
 }else{
  const {p,w}=bugs[0],start=p.position.clone(),ground=B.surface(start.x,start.z,start.y,s)+.21
  const spin=smooth(time/1.12),turn=time*9,arc=.32*Math.sin(spin*Math.PI)
  const fall=start.y+2.5*time-10*time*time
  const land=(2.5+Math.sqrt(6.25+40*Math.max(0,start.y-ground)))/20
  const rest=Math.max(0,time-land)
  p.position.set(start.x+arc*Math.cos(turn),Math.max(ground,fall)+.13*Math.abs(Math.sin(rest*15))*Math.exp(-rest*6),start.z+arc*Math.sin(turn))
  p.rotation.set(-.36*Math.sin(spin*Math.PI),-m.a+spin*4.8,spin*3.08+.22*Math.sin(11*time)*(1-spin),'YXZ')
  w.forEach((o,j)=>o.rotation.z=(j?1:-1)*(.22+(1-spin)*(.58+.67*Math.sin(time*57))))
  focus=p.position.clone();theta=m.a+.82;radius=2.28
 }
 // Pull the lens in at walls, while keeping the fallen character in frame.
 const axis=new V(Math.sin(theta),.44+.34*smooth(time/1.45),-Math.cos(theta)).normalize()
 const hit=B.trace(s,focus,axis,radius,'bounds',.1)
 cam.position.copy(focus).addScaledVector(axis,Math.max(.42,hit.t-.1))
 cam.lookAt(focus);cam.fov=49;cam.updateProjectionMatrix()
}
const carriedBox=new T.Box3(),sightLine=new T.Ray()
function render(s,role,yaw,pitch,delta,view){
// Keep input responsive even on high-DPI screens. Adjust only after sustained load.
if(delta>0&&delta<=.4&&!s.win&&s.pre<=0){
frameSum+=delta;frameCount++
if(frameCount>=42){
let mean=frameSum/frameCount,old=quality
if(mean>.021)quality=Math.max(lite?.62:.68,quality-(mean>.034?.18:.08))
else if(mean<.0173)quality=Math.min(1,quality+.04)
if(old!==quality)resize()
frameSum=frameCount=0
}}
if(s.pre>0)s={...s,people:s.people.map(p=>B.introWalker(p,s.pre))}
let {t}=s,h={...s.h},m={...s.m},human=role==='h',P=human?h:m;clock+=delta
const scout=!human&&view.monitor?s.kids.find(p=>p.id===view.monitor):null
if(!!view.tactical!==monitorMode){monitorMode=!!view.tactical;resize();boom=view.back;frameSum=frameCount=0}
if(scout){P={...scout};view.obstruction=null}
P.facing=view.yaw;P.tilt=view.pitch
const film=view.film
if(film){
 cam.position.set(...film.eye);cam.lookAt(...film.look)
 cam.rotateZ(film.roll||0)
 cam.fov=film.fov;cam.updateProjectionMatrix()
}else if(s.pre>0)introView(s,human,view)
for(let line of ring){line.position.z=s.r;line.scale.x=2*s.r}
let station=human&&h.ex<0?B.near(s,view):-1,pick=human&&h.held<0&&h.ex<0?B.item(s,view):null
machines.forEach(({p,tag,a,rest},i)=>{p.visible=s.collapse==null&&film?.clearStation!==i;p.scale.setScalar(h.ex===i?B.sizeOf(h):1);rest.visible=h.ex!==i;for(let o of [a,rest]){highlight(o,station===i);fadeBehind(o,!(human&&h.ex>=0)&&view.obstruction?.type==='gym'&&view.obstruction.id===i&&!(view.hit.type==='gym'&&view.hit.id===i),delta)}let range=B.dis(P,p.position);tag.visible=human&&h.ex<0&&range<6.8&&range>1.1&&Math.abs(B.wrap(B.angle(P,p.position)-yaw))<1.63;tag.material.opacity=Math.min(1,(6.8-range)/1.55);let k=Math.min(1,Math.max(.45,range*.31));tag.scale.set(1.42*k,.322*k,1)})
guide(s,view,human&&h.held>=0&&!!h.casts.throw&&!s.win)
const lifting=h.ex>=0?B.liftPose(h):null
if(h.held>=0&&(h.ex<0||h.field)){
 const held=s.objects[h.held],a=objs[h.held]??=makeObj(held)
 a.visible=true;highlight(a,false);placeProp(a,held,h,true,lifting)
 if(!human||h.field)fadeBehind(a,false,delta)
}
let ex=h.ex>=0,trainingPose=lifting,actionTime=Math.max(h.motions.clap||0,h.motions.throw||0),act=Math.sin(actionTime/.38*Math.PI)
body.visible=true;body.scale.setScalar(B.sizeOf(h));body.position.set(h.x,h.y,h.z);body.rotation.set(0,-(h.facing??h.a),0)
pose(film?.tree?{...h,held:-1}:h,ex,act,t,film?.takeoff);exerciseRig(trainingPose)
if(film?.clap){
 const {open,close}=film.clap
 for(const {arm,fore,n} of limbs){
  arm.rotation.x+=.94*open
  arm.rotation.z+=n*.94*open
  fore.rotation.x+=.28*open
 }
 if(close)aimClap(h,close)
}
if(film?.guard||film?.flinch){
 const guard=film.guard||0,flinch=film.flinch||0,twist=film.twist||0
 torso.rotation.x+=.106*flinch-.4*guard
 torso.rotation.y+=.082*twist-.12*guard
 torso.rotation.z+=.057*twist+.09*guard
 torso.position.z+=.039*flinch
 // Bring the fists in front of the ribs in the bending torso's own frame.
 for(const {n,arm,fore} of limbs){
  const start=arm.getWorldPosition(new V()),g=B.sizeOf(h)
  const hand=torso.localToWorld(new V(n*.17,n>0?.45:.31,-.46))
  const pole=new V(n*.78,-.93,-.38).applyQuaternion(body.quaternion)
  const elbow=B.joint(start,hand,pole,.357*g,.328*g)
  const oldArm=arm.quaternion.clone(),oldFore=fore.quaternion.clone()
  aimBone(arm,start,elbow);aimBone(fore,elbow,hand)
  arm.quaternion.slerp(oldArm,1-guard);fore.quaternion.slerp(oldFore,1-guard)
 }
}
if(film?.lunge){
 const u=film.lunge
 torso.rotation.x-=u*.36
 for(const {n,arm,fore} of limbs){
  arm.rotation.x+=u*((n>0?-1.36:1.63)-arm.rotation.x)
  fore.rotation.x+=u*((n>0?.87:.46)-fore.rotation.x)
 }
}
const look=ex?B.liftLook(h,human?yaw:h.a,human?pitch:h.pitch):null
if(look){head.rotation.y=-look.yaw*.84;head.rotation.x+=look.pitch*.7}
if(film?.tree)filmTreePose(h,objs[h.held],film.tree)
else if(!ex&&!h.motions.clap&&!h.casts.clap&&(h.held>=0||h.motions.throw))throwRig(h,objs[h.held],s.objects[h.held])
let levelY=B.surface(body.position.x,body.position.z,h.y,s);sh.scale.set(1.65*B.sizeOf(h),1.65*B.sizeOf(h),1);sh.position.set(body.position.x,ex?.071:levelY+.035,body.position.z);sh.material.opacity=.92/(1+Math.max(0,h.y-levelY)*.52)
head.visible=!(human&&ex&&!view.observe);neck.visible=head.visible
if(!film)shakePose(h)
updateBlood(h,delta)
if(film?.clap||film?.guard)flex()
if(!ex){
let target=film?film.gaze||B.add(B.muzzle(h,true),B.vector(h.a,h.pitch||0),6):(human?view:B.sight(s,'h')).point
let local=torso.worldToLocal(new V(target.x,target.y,target.z)).sub(head.position)
head.rotation.set(Math.atan2(local.y,Math.hypot(local.x,local.z)),-Math.atan2(local.x,-local.z),0,'YXZ')
}
if(muzzleLight)muzzleLight.visible=false
let swarm=[m,...s.kids].map(attachedView);drawDrops(s);while(bugs.length<swarm.length)bugs.push(insect(true))
bugs.forEach(({p,w,sac,vest},i)=>{let b=swarm[i];vest.visible=!!b?.armor;p.visible=!!b&&(i!==0||human||scout||!(b.latched||b.meal));if(!b)return
const id=i?(b.gun||0):m.guns[m.slot]
const model=equip(p,id)
if(model){
 model.visible=!(b.latched||b.meal)
 model.position.set(.19,-.205,-.24+(b.motions?.gun>.31?.06:0))
 const reload=id&&m.loading[id]?Math.sin(Math.PI*m.loading[id]/B.reloadTime(m,id)):0
 model.rotation.x=-.75*reload;model.rotation.z=.38*reload
 model.scale.setScalar(.86)
}
p.position.set(b.x,b.y,b.z);p.rotation.set(b.latched?-.12:B.scoutAim(b).pitch,-B.scoutAim(b).yaw,b.stun?.21*Math.sin(clock*35):.085*Math.sin(clock*4),'YXZ');
if(b.anchor){p.quaternion.setFromUnitVectors(needleBack,b.normal)}p.scale.setScalar(i?.26:.56);
if(film){
 if(!i&&film.landing){
  const {x,y,z,yaw,amount}=film.landing
  p.position.lerp(new V(x,y,z),1-amount)
  p.quaternion.slerp(new T.Quaternion().setFromAxisAngle(dropUp,-yaw),1-amount)
 }
 if(!i&&film.bank)p.rotation.z+=film.bank
 if(!i&&model&&film.draw!=null)filmGun(model,film)
 if(i&&b.tumble!=null){
  p.rotation.x+=Math.PI*b.tumble;p.rotation.z+=b.spin*4.5*b.tumble
  p.scale.multiplyScalar(1.36*(1-b.fade))
 }
}
const fill=i?0:1-Math.exp(-m.blood/48)
const swell=fill+(i?0:(m.latched||m.meal)?.05*Math.sin(s.cinematic?m.feed*7.854:m.beats*Math.PI):0)
sac.scale.set(1+1.18*swell,1+1.12*swell,1+.62*swell)
sac.position.z=.143+.21*fill
w.forEach((o,j)=>o.rotation.z=(j?1:-1)*(film&&b.tumble?.26+.42*Math.exp(-b.tumble*13)*Math.sin(clock*61):.72+.65*Math.sin(clock*61)))})
if(!m.latched&&!m.meal||scout||human)sipView=null
if(film){
 lastRole=null;body.visible=true;bugs[0].p.visible=!film.hideBug
}else if(s.pre>0){lastRole=role;body.visible=true;bugs[0].p.visible=true}
else if(scout){
 const i=swarm.findIndex(b=>b.id===scout.id),eye=swarm[i],aim=B.scoutAim(scout)
 bugs[i].p.visible=false
 if(eye.anchor){
  cam.position.copy(eye.anchor).addScaledVector(eye.normal,.48)
  cam.lookAt(eye.anchor)
 }else{
  cam.position.copy(eye)
  cam.lookAt(new V().copy(eye).add(B.vector(aim.yaw,aim.pitch)))
 }
 // Avoid looking through a wing or head when several scouts share a position.
 for(let j=0;j<swarm.length;j++)if(cam.position.distanceTo(bugs[j].p.position)<(j?.32:.62))bugs[j].p.visible=false
}else if(!human&&(m.latched||m.meal))feedingCamera(swarm[0],h,delta)
else if(human&&ex){
 if(view.observe){
  const pose=trainingPose,y=pose.yaw??Math.PI,f=B.dir(y),g=B.sizeOf(h),c=pose.chest
  const aim=new V(c.x,c.y-.12*g,c.z)
  const d=new V(-f.z*3.35+f.x*(pose.i===3?-.6:1.8),1.1-look.pitch*1.85,f.x*3.35+f.z*(pose.i===3?-.6:1.8)).normalize()
  d.applyAxisAngle(upAxis,-look.yaw)
  const hit=B.trace(s,aim,d,4.1*g,'bounds',.1)
  cam.position.copy(aim).addScaledVector(d,Math.max(.4,hit.t-.13));cam.lookAt(aim)
 }else liftingView(trainingPose,look)
}
else{
// Retract instantly at walls, then recover along the same optical axis.
if(lastRole!==role||seen>t||delta>.18)boom=view.back
lastRole=role;boom=Math.min(view.back,boom+(view.back-boom)*(1-Math.exp(-delta*13)))
cam.position.copy(view.camera).addScaledVector(view.ray,view.back-boom)
cam.lookAt(new V().copy(cam.position).add(view.ray))
body.visible=!human||boom>1;bugs[0].p.visible=human||boom>.72
// Switch out of third person when the character would mask a steep shot.
if(Math.abs(view.ray.y)>.72){
if(human&&body.visible&&B.trace(s,cam.position,view.ray,B.dist(cam.position,view.point),'m',.06).type==='human')body.visible=false
if(!human&&bugs[0].p.visible&&B.trace(s,cam.position,view.ray,B.dist(cam.position,view.point),'h',.035).type==='bug')bugs[0].p.visible=false
}}
if(human&&!ex&&h.held>=0){
 const prop=objs[h.held]
 cam.getWorldDirection(sightLine.direction);sightLine.origin.copy(cam.position)
 carriedBox.setFromObject(prop).expandByScalar(.035*B.sizeOf(h))
 fadeBehind(prop,sightLine.intersectsBox(carriedBox),delta)
}
const ads=!human&&!film&&!scout&&!s.pre&&m.aim&&m.slot>0
sightWeapon.visible=!!ads
if(ads){
 bugs[0].p.visible=false
 const gun=m.guns[m.slot],model=equip(sightWeapon,gun)
 sightWeapon.visible=gun!==3
 const recoil=style.steady?0:Math.max(0,(m.motions.gun||0)-.27)
 model.position.set(0,-.103,-.54+recoil*.4)
 const reload=m.loading[gun]?Math.sin(Math.PI*m.loading[gun]/B.reloadTime(m,gun)):0
 model.position.y-=.105*reload;model.rotation.z=.48*reload
 model.rotation.x=recoil*.25-.33*reload
}
if(!film&&!scout&&!ads&&bugs[0].p.visible&&m.motions.gun>.3){
 const gun=bugs[0].p.userData.weapon
 if(gun?.visible)flashAt(gun,Math.min(1,(m.motions.gun-.3)/.08),[0,.538,.668,.938][gun.typeId])
}
firstPerson(scout||m,human||!!film);markTargets(h,swarm,human)
updateFx(s,h,m,human,delta,view.observe)
kick=Math.max(0,kick-delta)
if(!ads&&!film&&!scout&&!sipView&&!s.pre&&!style.steady&&kick>0){cam.rotateZ(Math.sin(clock*42)*kick*.022)}
let zoom=ads?B.guns[m.guns[m.slot]].zoom:scout?B.scoutFov:human&&ex&&view.observe?52:human?B.athleteFov(h,cam.aspect):64+(m.dash&&!style.steady?14:m.dive>0?7:0)
if(!film&&!s.pre&&Math.abs(cam.fov-zoom)>.01){cam.fov=scout||human&&ex?zoom:cam.fov+(zoom-cam.fov)*(1-Math.exp(-delta*10));cam.updateProjectionMatrix()}
if(!film&&(s.deathTime!=null||B.cinematic(s))){
 body.visible=head.visible=neck.visible=bugs[0].p.visible=true
 sightWeapon.visible=needleRig.visible=false
 for(const {tag} of machines)tag.visible=false
 if(s.deathTime!=null){trainingKit.visible=false;knockout(s,h,m);if(h.hp<=0)flex()}
 else ruinView(Math.max(0,s.t-s.collapse))
}
cam.updateMatrixWorld()
clip.setFromProjectionMatrix(clipMatrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
insideGym=s.collapse==null&&cam.position.y<5.9&&Math.abs(cam.position.x)<9.53&&Math.abs(cam.position.z)<9.53
drawProps(s,h,view,pick,delta)
collapseGym(s);groundObjects(s);drawStreet(s,cam.position);drawSwarm()
art.update(clock,cam,clip)
scene.fog=film?filmFog:streetFog
g.render(scene,cam)
if(!film&&!human&&!scout&&!s.pre&&!m.slot)view.site=siteAtCenter(s,view)
let target=human?m:trainingPose?.head||B.posture(h,2.37),v=new V(target.x,target.y+(human?.41:ex?.47*B.sizeOf(h):0),target.z).project(cam)
return{x:(v.x+1)*50,y:(1-v.y)*50,front:v.z<1&&v.z>-1,view}
}
// Project each impact with the actual camera, including zoom and the knockout shot.
const hitPoint=new V()
render.project=point=>{
 const v=hitPoint.copy(point).project(cam)
 return {x:(v.x+1)*innerWidth*.5,y:(1-v.y)*innerHeight*.5,front:v.z<1&&v.z>-1}
}
render.dispose=()=>{
 for(const model of gunModels)model?.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
 for(const m of fireClouds){m.map.dispose();m.dispose()}
 removeEventListener('resize',resize)
 scene.traverse(o=>{
  if(o.isInstancedMesh)o.dispose()
  o.geometry?.dispose()
  if(o.material){
   o.material.map?.dispose();o.material.emissiveMap?.dispose();o.material.dispose()
  }
 })
 floorLights.forEach(map=>map.dispose());art.dispose();g.resetState()
 // A new renderer reuses this canvas and creates 3D placeholder textures
 // before its first reset. Canvas uploads may have left these 2D flags set.
 const gl=g.getContext()
 gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false)
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)
 g.dispose()
}
return render
}
