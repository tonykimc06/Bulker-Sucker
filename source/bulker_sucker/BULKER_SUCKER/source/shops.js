// Original, simplified storefront illustrations. The game stays playable offline:
// no remote images, web fonts or extra per-store materials.
const tenants=[
 // Display name, fascia, letters, wall, window display
 ['GS25','#087cba','#fff','#e7eced','market'],
 ['메가MGC커피','#ffcf23','#37261e','#f3e5ca','coffee'],
 ['다이소','#df2936','#fff','#eee5dc','life'],
 ['HDEX','#20232a','#fff','#d0d4d7','sports'],
 ['맘스터치','#243d70','#ffcc41','#f1d5ae','burger'],
 ['올리브영','#eeefd9','#283c35','#e2e7d8','beauty'],
 ['한솥','#f5af27','#302323','#ecd5c2','meal'],
 ['김가네','#a32429','#fff8e5','#ead7c1','meal'],
 ['한빛약국','#fcf9ed','#14795c','#dbe2df','pharmacy'],
 ['모닝베이커리','#79422e','#fff4d8','#f6e7d3','bread'],
 ['동네서점','#33675d','#fff3d9','#e2d7bf','books'],
 ['동네세탁소','#6593b9','#fff','#e0ebf1','laundry'],
 ['한빛부동산','#fbdb51','#38353b','#f0e0cc','office'],
 ['오복칼국수','#873926','#fff6d6','#b3886d','meal'],
 ['도담안경','#245e89','#f0f8fe','#c4d4df','optical'],
 ['천일꽃집','#416343','#ffefd6','#ccc1ae','flowers'],
 ['스시마루','#412b29','#ffe0bd','#9c614c','meal'],
 ['서울문구','#246aa4','#fefee9','#c2cbd6','books'],
 ['한강신협','#f5f9ff','#145f9f','#cad4df','bank'],
 ['여우사진관','#592944','#ffdca2','#d4b9ad','photo'],
 ['소소반점','#b7362c','#ffefba','#a4735b','meal'],
 ['서림철물','#2a4355','#ffc447','#a2b3b5','hardware'],
 ['별빛분식','#f68a54','#4e1e16','#dfa293','meal'],
 ['정성약국','#196256','#fffcdf','#ccdacc','pharmacy'],
 ['OpenAI','#fff2dd','#141414','#d1c1a9','flagship'],
 ['SAMSUNG','#477aff','#fff','#293655','flagship'],
 ['초록마트','#45884d','#fff2c3','#e4dfbb','market'],
 ['밀밭제과','#f4cf97','#6b3721','#d3b38a','bread'],
 ['한길공인중개사','#e76d21','#fff9dc','#d3b38f','office'],
 ['봉봉치킨','#702d22','#ffd443','#d99059','burger']
]
// Ground-floor display, structural layout, masonry, trim and upper-floor tenants.
// The ground-floor name is also the one used by the simulation's rooftop prompt.
const streetPlans=[
 ['동네세탁소','mill',0x819fb1,0x3e5870],
 ['한솥','terrace',0xa88066,0xf2c99d,'정담한의원'],
 ['모닝베이커리','mansard',0xf4d1a1,0x43596d,'라온공방'],
 ['맘스터치','diner',0xf3d7b8,0xde5242],
 ['GS25','mart',0xa1b8c2,0x218ca6],
 ['메가MGC커피','brick',0xb66d53,0x493936,'달빛레코드'],
 ['다이소','box',0xeee7de,0xe63440,'다이소 리빙'],
 ['HDEX','loft',0x4c535f,0x282c37,'스핀복싱','스튜디오 온'],
 ['올리브영','curve',0xd3dfce,0x719880],
 ['한빛약국','clinic',0xcedbdc,0x388b8c,'이음치과','소아청소년과','봄빛의원'],
 ['김가네','tile',0xb65c3b,0x553931],
 ['동네서점','library',0xae9779,0x56463b,'고요 독서실','소담문고'],
 ['한빛부동산','office',0xccb9aa,0x5b6673,'한숲법무사','바른세무'],
 ['오복칼국수','brick',0x965546,0x36474e,'청춘당구장','우주 PC방','코인노래방'],
 ['도담안경','curve',0xb1c6cd,0x425575,'미소피부과','하나이비인후과'],
 ['천일꽃집','terrace',0xdcb4a0,0x616d63,'오후 요가'],
 ['스시마루','tile',0x967866,0x394653,'연화다방'],
 ['서울문구','box',0xb6bdc0,0x366a9d,'수학의 숲','아트미술학원','이든영어'],
 ['한강신협','clinic',0xb2c5de,0x225992,'온유보험','한강증권'],
 ['여우사진관','loft',0x8a7b79,0x3a3539,'뮤즈댄스','한울기획'],
 ['소소반점','mansard',0xc69875,0x6a363b,'홍등포차','별밤가요방'],
 ['서림철물','mill',0x798b91,0x4d565e,'로뎀인테리어'],
 ['별빛분식','terrace',0xc49987,0x674d4c,'오늘네일','파도스튜디오','다온여행사'],
 ['정성약국','office',0xc1b29f,0x3f565f,'튼튼정형외과','맑은눈안과'],
 ['OpenAI','studio',0xe8d9ca,0x99765a],
 ['SAMSUNG','showroom',0x344561,0x172336],
 ['초록마트','mart',0xb7c295,0x458064,'아란필라테스','두드림음악'],
 ['밀밭제과','mansard',0xe4c796,0x506555,'크림케이크'],
 ['한길공인중개사','brick',0x875749,0xd3966e,'성민법률','스카이학원','정상독서실'],
 ['봉봉치킨','diner',0xf1c0a0,0x9e4733,'골목맥주']
]

function shopType(c,text,x,y,w,px,color,face='Black, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif'){
 c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.font='bold '+px+'px '+face
 c.fillText(text,x,y,w)
}
function gymPrint(c,x,y,w,color='#fff'){
 c.save();c.translate(x,y);c.transform(1,0,-.19,1,0,0)
 c.font='900 96px "Arial Black", Arial, sans-serif'
 const s=w/(c.measureText('GYMBOXX').width+8)
 c.scale(s,s);c.textAlign='center';c.textBaseline='alphabetic';c.lineJoin='round'
 c.lineWidth=3.2;c.strokeStyle=c.fillStyle=color
 c.strokeText('GYMBOXX',0,34);c.fillText('GYMBOXX',0,34)
 c.restore()
}
// Batch the different faces of each atlas, including reverse-facing interior signs.
function shopPanels(T,texture,cols,rows){
 const xyz=[],uv=[],light=[]
 function add(tile,turn,x,y,z,w,h,shade=1,top=0,bottom=1,rotate=false){
  const dx=Math.cos(turn*Math.PI/2),dz=-Math.sin(turn*Math.PI/2)
  const col=tile%cols,row=Math.floor(tile/cols)
  for(const j of [0,1,2,0,2,3]){
   const u=j===1||j===2?1:0,v=j>=2?1:0
   xyz.push(x+dx*w*(u-.5),y+h*(v-.5),z+dz*w*(u-.5))
   const tx=rotate?1-v:u,ty=rotate?u:v
   uv.push((col+.005+tx*.99)/cols,1-(row+.009+(ty?top:bottom)*.982)/rows)
   light.push(shade,shade,shade)
  }
 }
 function finish(parent){
  const geo=new T.BufferGeometry()
  for(const [name,values,size] of [['position',xyz,3],['uv',uv,2],['color',light,3]])
   geo.setAttribute(name,new T.Float32BufferAttribute(values,size))
  parent.add(new T.Mesh(geo,new T.MeshBasicMaterial({map:texture,vertexColors:true})))
 }
 return {add,finish}
}
function paintShops(tex,lite,rounded){
 return tex(lite?1280:1920,lite?896:1344,(c,w)=>{
  c.scale(w/2560,w/2560)
  function rect(x,y,w,h,color,r=0){
   if(r)rounded(c,x,y,w,h,r,color)
   else{c.fillStyle=color;c.fillRect(x,y,w,h)}
  }
  function grad(x,y,w,h,a,b){
   const g=c.createLinearGradient(0,y,0,y+h)
   g.addColorStop(0,a);g.addColorStop(1,b);rect(x,y,w,h,g)
  }
  function disc(x,y,r,color){
   c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
  }
  function poly(color,...p){
   c.fillStyle=color;c.beginPath();c.moveTo(p[0],p[1])
   for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
   c.closePath();c.fill()
  }
  const label=(...args)=>shopType(c,...args)
  function tile(i,draw){
   c.save();c.translate((i%5)*512,Math.floor(i/5)*256)
   c.beginPath();c.rect(0,0,512,256);c.clip()
   draw();c.restore()
  }
  function shine(x,y,w,h){
   c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
   c.translate(x,y);c.transform(1,0,-.39,1,0,0)
   rect(w*.54,0,w*.21,h,'#fffdf42b');rect(w*.81,0,w*.054,h,'#fffdf430')
   c.restore()
  }
  function drinks(x,y,w,h,style){
   const cool=style==='market'||style==='drinks'
   const inks=style==='beauty'?['#f2d5c6','#e6a59c','#fff3d4','#9fcad3','#f4ebe9']:
    ['#ffb535','#f36150','#8ece8a','#ffeaad','#63b9e3','#f6f1df','#4766ad','#e999ba']
   rect(x,y,w,h,cool?'#294350':'#73564a',2)
   grad(x+3,y+2,w-6,h-4,cool?'#badbd9':'#fff6d9',cool?'#457381':'#987459')
   const rows=4,cols=style==='books'?19:10,dy=(h-2)/rows,dx=(w-8)/cols
   for(let j=0;j<rows;j++){
    const base=y+dy*(j+1)
    for(let k=0;k<cols;k++){
     const a=x+4+k*dx,b=dy*(.53+.06*((k*3+j*7)%5)),ink=inks[(Math.floor(k/2)+j*3)%inks.length]
     if(cool){
      rect(a+dx*.27,base-b-5,dx*.37,6,'#f8dfb7',1)
      rect(a,base-b,dx-1,b,ink,2)
      rect(a,base-b*.72,dx-1,b*.4,'#ffffffbb')
      rect(a+1,base-b,dx*.17,b-2,'#ffffff40')
     }else{
      rect(a,base-b,dx-1,b,ink,1)
      rect(a+2,base-b*.7,dx-4,3,'#ffffffb0')
     }
    }
    rect(x+1,base-3,w-2,4,'#f6f0df')
    for(let j=0;j<4;j++)rect(x+8+j*w*.242,base-3,w*.125,3,'#ffd556')
    rect(x,base+1,w,3,'#21374959')
   }
  }
  function cup(x,y,k){
   c.save();c.translate(x,y);c.scale(k,k)
   rect(-1,-16,4,24,'#593d2c')
   poly('#f9edce',-17,0,17,0,12,48,-12,48)
   poly('#7e4422',-14,5,14,5,10,44,-10,44)
   rect(-20,-3,40,6,'#fff6db',2)
   rect(-14,18,28,16,'#ffc725',2);label('M',0,27,18,13,'#452b24')
   c.restore()
  }
  function burger(x,y){
   rect(x-30,y-21,60,23,'#eba448',14);rect(x-32,y-3,64,7,'#95bf47',3)
   rect(x-30,y+3,61,9,'#8a4021',4);rect(x-30,y+12,60,9,'#efad54',6)
   for(let i=0;i<4;i++)rect(x-16+i*10,y-13+i%2*4,4,2,'#ffedc0')
  }
  function tee(x,y,k,col){
   c.save();c.translate(x,y);c.scale(k,k)
   poly(col,-11,0,-25,6,-36,27,-22,34,-18,25,-19,63,19,63,18,25,22,34,36,27,25,6,11,0)
   rect(-6,1,12,4,'#777775',2)
   label('HDEX',0,22,24,7,col==='#fff7de'?'#222':'#fff7de','Arial')
   c.restore()
  }
  function frontage(i){
   const [name,trim,ink,wall,kind]=tenants[i],gs=i===0,cafe=i===1,wear=i===3
   const food=cafe||['meal','burger','bread'].includes(kind)
   const frame=food?'#493932':wear?'#212733':'#465969'
   rect(0,0,512,256,wall)
   rect(0,237,512,19,frame)
   rect(7,70,498,172,frame)
   grad(13,79,486,159,food?'#9a5537':wear?'#222632':'#597583',food?'#ffd18c':wear?'#999899':'#f6ffe7')
   // Recessed ceiling, strip lights and three display bays behind the glass.
   poly(food?'#704536':'#41545b',13,80,499,80,465,115,47,115)
   for(let k=0;k<4;k++){
    const x=37+k*123
    if(food){
     rect(x+22,79,2,34,'#50332a')
     disc(x+23,115,7,'#fff59a');rect(x+12,108,23,7,'#482f25',4)
    }else rect(x,95,68,5,'#faffdf',2)
   }
   if(food){
    rect(22,126,184,48,'#302c28',2)
    for(let j=0;j<3;j++){
     const x=27+60*j
     rect(x,130,55,40,j===1?'#fff4d4':'#f8cf7a',2)
     if(cafe){cup(x+27,141,.52);if(j)rect(x+22,146,10,4,j===1?'#f1bb83':'#79a752')}
     else if(kind==='burger'){c.save();c.translate(x+27,150);c.scale(.64,.64);burger(0,0);c.restore()}
     else{disc(x+27,150,15,'#fff');disc(x+27,150,11,'#c77b3e');disc(x+32,149,5,'#85a84e')}
    }
    rect(19,180,190,45,'#a07654');rect(14,176,200,7,'#f6d89b')
    for(let j=0;j<16;j++)rect(20+j*12,185,2,40,'#64463344')
    rect(344,114,142,106,'#734629');rect(350,120,130,94,'#fff1ca')
    if(cafe){
     cup(388,152,1);cup(442,153,.94)
     label('ICE COFFEE',415,134,117,14,'#583922','Arial')
    }else{
     if(kind==='burger')burger(417,157)
     else for(let j=0;j<3;j++){disc(380+j*35,160,21,'#d48543');disc(380+j*35,155,14,'#ffce81')}
     label(kind==='bread'?'매일 갓 구운 빵':kind==='burger'?'싸이버거':'따뜻한 한 끼',416,197,119,16,'#7c3728')
    }
   }else if(wear){
    rect(18,121,190,4,'#b0b1ba')
    for(let j=0;j<4;j++)tee(41+43*j,126,.94,['#20212a','#fff7de','#474e60','#962a30'][j])
    rect(353,112,120,104,'#b52931');tee(411,120,1.36,'#22242c')
    label('TRAINING',413,207,116,13,'#fff','Arial')
   }else if(kind==='laundry'){
    for(const x of [46,113,180,374,446]){
     rect(x-30,136,62,83,'#e6eeed',4);disc(x,181,24,'#454e5f');disc(x,181,17,'#79a1b6')
     rect(x-24,141,23,6,'#5887ab',2)
    }
   }else if(kind==='optical'||kind==='bank'||kind==='photo'||kind==='flowers'||kind==='fish'){
    for(const x of [22,340]){
     rect(x,113,151,109,kind==='fish'?'#43b7cf':'#fff4d6')
     if(kind==='bank'){
      rect(x+13,125,125,102,'#d0dbe5');rect(x+24,134,103,15,'#1876a9')
      label('ATM',x+75,143,61,14,'#fff','Arial')
      rect(x+31,154,87,43,'#34455b');rect(x+40,161,67,22,'#7bb7d8')
      rect(x+17,198,117,10,'#46748a')
     }else if(kind==='photo'){
      for(let j=0;j<3;j++){
       const a=x+7+47*j
       rect(a,128,44,69,'#a2bace');disc(a+22,154,14,'#514139');disc(a+22,158,11,'#db9e78')
       rect(a+6,171,32,25,'#474452',8)
      }
     }else for(let j=0;j<6;j++){
      const a=x+39+73*(j%2),b=133+33*Math.floor(j/2)
      if(kind==='optical'){
       rect(a-19,b-3,40,4,'#232538')
       for(const n of [-1,1]){disc(a+n*13,b,12,'#253647');disc(a+n*13,b,8,'#aacace')}
      }else if(kind==='fish'){
       disc(a,b,10,'#c9edef');poly('#cee8ff',a,b,a+22,b-9,a+22,b+9);disc(a-5,b-3,2,'#263552')
      }else{
       rect(a-14,b,28,19,'#aa6a48',4);disc(a,b-6,16,'#4d7c41')
       for(let k=-1;k<=1;k++)disc(a+10*k,b-12+7*k*k,6,j%2?'#ffadbc':'#ffcd45')
      }
     }
    }
   }else if(kind==='office'){
    for(let j=0;j<5;j++)for(let k=0;k<3;k++){
     const x=21+j*38,y=118+k*34
     rect(x,y,35,31,'#fff8e8');rect(x,y,35,8,j%2?'#e8523d':'#3f89bf')
     rect(x+5,y+12,25,4,'#9ca8af');rect(x+5,y+21,15,3,'#9ca8af')
    }
    rect(346,127,134,74,trim);label('전세 · 월세',413,164,120,23,ink)
   }else{
    for(let j=0;j<2;j++)drinks(16+97*j,123,95,100,kind)
    drinks(330,113,164,109,kind)
    rect(17,106,190,16,gs?'#f5fcff':trim)
    if(gs){
     label('POCARI SWEAT',62,115,80,12,'#165691','Arial')
     label('Red Bull',158,115,69,13,'#d32437','Arial')
    }else label(name,111,115,174,12,ink)
    if(gs){
     rect(331,112,72,108,'#edf1e3')
     rect(331,112,72,18,'#335b46');label('홈키파',367,122,66,13,'#fff')
     for(let row=0;row<2;row++)for(let j=0;j<4;j++){
      const x=334+j*17,y=137+row*43
      rect(x,y,13,35,'#dd3e36',2);rect(x+1,y+8,11,17,'#fff6d4')
      rect(x+1,y-4,11,7,'#507451',2);rect(x+2,y+12,9,6,'#c72d1b')
     }
     rect(433,120,48,55,'#ffcc43',3);label('1+1',457,139,43,21,'#1f487b','Arial')
     label('행사상품',457,162,41,10,'#343637')
    }
   }
   for(const x of [12,111,327,412]){
    const width=x<320?95:83
    rect(x,82,width,150,'#a2dbf122');shine(x,81,width,150)
    rect(x,216,width,16,trim);rect(x-3,81,5,153,frame)
   }
   // Door with stainless pulls, safety stripe and a hanging notice.
   rect(205,80,125,177,frame);grad(211,87,113,164,food?'#865540':'#324757',food?'#edb879':'#b3d1ce')
   rect(217,93,102,31,'#d6eeeb77');rect(213,185,110,6,gs?'#18ceb7':trim)
   rect(265,86,4,166,frame);shine(212,88,111,160)
   for(const x of [255,275])rect(x,158,4,50,'#fff4cc',2)
   rect(278,132,34,20,'#fff8dc');label('영업중',295,142,30,10,'#293b43')
   rect(202,248,131,8,'#c6c4b9')
   grad(0,68,512,42,'#15273999','#15273900')
   rect(0,4,512,67,'#212c3680')
   rect(0,0,512,66,trim)
   if(gs){
    rect(0,0,512,6,'#0ac9b5');rect(0,60,512,6,'#0ac9b5')
    rect(41,2,171,63,'#ffffff',5)
    label('GS',99,35,82,48,'#0875b9','Arial');label('25',158,35,63,48,'#03b6a7','Arial')
    label('Lifestyle Platform',318,35,173,21,'#fff','Arial')
   }else if(cafe){
    label('MEGA',180,35,163,46,ink,'Arial');label('MGC',306,35,82,33,'#df2a29','Arial')
    label('커피',389,36,73,35,ink)
   }else if(wear){
    label('HDEX',254,35,244,54,ink,'Arial Black, Arial');rect(336,45,11,10,'#fe3d3f')
   }else if(i===2){
    for(let j=0;j<6;j++)disc(159+13*(j%3),27+Math.floor(j/3)*14,5,'#fff')
    label('다이소',275,35,162,39,ink)
   }else if(i===5){
    label('OLIVE YOUNG',273,35,292,38,ink,'Arial');disc(112,34,15,'#a3bf3c');disc(115,33,7,'#fb9643')
   }else{
    if(kind==='pharmacy'){rect(127,27,36,12,'#cf3734');rect(139,15,12,36,'#cf3734')}
    if(i===4)label('MOM’S TOUCH',255,36,369,42,ink,'Arial')
    else label(name,kind==='pharmacy'?275:256,35,kind==='pharmacy'?185:295,39,ink)
   }
   rect(0,65,512,3,'#ffffff77')
  }
  tenants.forEach((shop,i)=>{if(shop[4]!=='flagship')tile(i,()=>frontage(i))})
  tile(30,()=>{
   rect(0,0,512,256,'#fffdf5');rect(0,0,512,24,'#02baad');rect(0,232,512,24,'#02baad')
   label('GS',161,138,201,143,'#0575b4','Arial');label('25',341,138,205,147,'#01b6a4','Arial')
  })
  tile(31,()=>{
   rect(0,0,512,256,'#ffcf23')
   label('MEGA',260,102,440,116,'#37261e','Arial')
   label('MGC COFFEE',258,196,442,56,'#bc2d1d','Arial')
  })
  tile(32,()=>{
   rect(0,0,512,256,'#ffca2b');c.save();c.scale(2.8,1);label('ICE COFFEE',91,44,159,26,'#32251b','Arial');c.restore()
   c.save();c.translate(256,83);c.scale(2.9,1);cup(0,22,2.7);c.restore()
  })
  // Independent upper-floor entrance. Portrait artwork is packed sideways in this cell.
  tile(34,()=>{
   c.translate(0,256);c.rotate(-Math.PI/2)
   rect(0,0,256,512,'#292d39')
   rect(9,12,238,487,'#81818b')
   rect(18,26,220,457,'#202432')
   grad(26,88,204,391,'#dec4a5','#434554')
   poly('#615957',26,88,88,151,88,307,26,474)
   poly('#887d75',230,88,168,151,168,307,230,474)
   for(let j=0;j<10;j++){
    const dx=j*5,y=450-17*j
    rect(30+dx,y,196-2*dx,19,'#323341');rect(30+dx,y,196-2*dx,5,'#b6b4ac')
   }
   rect(113,153,53,135,'#584f52');rect(120,164,39,64,'#9b8d80')
   rect(98,115,60,7,'#fffdd8');rect(33,103,60,73,'#294865')
   label('↑',64,135,45,43,'#f8efe0')
   rect(21,26,214,54,'#172735')
   label('2F  ↑  상가입구',128,56,198,27,'#fff3ca')
   rect(22,436,210,36,'#1d2f3e90')
   rect(161,263,8,109,'#d6c8aa');rect(24,478,208,13,'#aaa8a3')
  })
  tile(33,()=>{
   rect(0,0,512,256,'#0183bb');c.scale(2.8,1);label('GS25',91,62,147,53,'#fff','Arial')
   label('1+1',91,161,154,76,'#ffe653','Arial')
  })
 })
}

function paintGym(tex,lite,rounded){
 return tex(lite?1024:1536,lite?512:768,(c,w)=>{
  c.scale(w/1024,w/1024)
  const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  const label=(...args)=>shopType(c,...args)
  const red='#ef292f',black='#212429',milk='#fff8ee'
  function tile(i,bg,draw){
   c.save();c.translate(i%2*512,(i>>1)*128)
   c.beginPath();c.rect(0,0,512,128);c.clip()
   box(0,0,512,128,bg);draw();c.restore()
  }
  tile(0,red,()=>gymPrint(c,255,62,416))
  tile(1,black,()=>{
   gymPrint(c,248,59,385);box(0,118,512,10,red)
  })
  tile(2,black,()=>{
   label('짐박스 피트니스',254,69,451,57,milk)
   for(const x of [13,487])box(x,42,10,48,red)
  })
  tile(3,'#e7e4dd',()=>{
   label('WEIGHT',149,67,246,59,'#292c32','Arial Black, Arial')
   label('ZONE',368,67,167,59,red,'Arial Black, Arial')
  })
  tile(4,'#25272d',()=>{
   label('HDEX',172,68,243,74,'#fff','Arial Black, Arial')
   box(292,83,13,13,red)
   c.save();c.translate(408,7);c.rotate(.19)
   for(const x of [-59,-20,19])box(x,-12,24,138,red)
   c.restore()
  })
  tile(5,'#1e4f9b',()=>{
   label('POCARI SWEAT',256,56,452,52,'white','Arial')
   c.fillStyle='#85c6ea';c.beginPath();c.moveTo(0,106);c.bezierCurveTo(170,65,305,171,512,79)
   c.lineTo(512,128);c.lineTo(0,128);c.fill()
  })
  tile(6,'#f7f5ee',()=>{
   label('셀렉스',127,68,205,60,'#245392');label('PROTEIN',358,69,229,48,'#292b35','Arial')
  })
  tile(7,'#31353a',()=>{
   label('FREE WEIGHTS',256,66,446,53,milk,'Arial')
  })
 })
}

// All upper floors, side streets and distant windows share one static draw call.
// Cells 0–15 are lights, 16–23 are towers and service bays, 24–31 are cladding.
function elevations(T,tex,lite){
 const signs=new Map(),blades=new Map()
 const map=tex(lite?1280:2048,lite?1120:1792,(c,w)=>{
  c.scale(w/2048,w/2048)
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function tile(id,paint){
   c.save();c.translate(id%8*256,Math.floor(id/8)*128)
   c.beginPath();c.rect(0,0,256,128);c.clip()
   paint();c.restore()
  }
  const ink='#212735',ivory='#fff3da'
  const colors=[['#583521','#ffb56a'],['#5b3829','#ffe29d'],['#385364','#dfecde'],['#1a2436','#364863'],
   ['#523831','#d8815b'],['#42344b','#d6aac4'],['#363945','#b8cada'],['#1b2636','#2c3b51']]
  for(let i=0;i<16;i++)tile(i,()=>{
   const [a,b]=colors[i%8],dark=i%4===3,arch=i>=8
   rect(0,0,256,128,arch?'#75473b':ink)
   if(arch){
    for(let j=0;j<8;j++){
     rect(0,j*16,256,1,'#b48e7944')
     for(let k=0;k<5;k++)rect(k*66+j%2*33,j*16,2,16,'#bc8a7044')
    }
    c.beginPath();c.moveTo(11,128);c.lineTo(11,56);c.bezierCurveTo(11,-8,245,-8,245,56);c.lineTo(245,128)
    c.lineWidth=16;c.strokeStyle='#bf8961';c.stroke();c.lineWidth=7;c.strokeStyle=ink;c.stroke();c.clip()
   }
   const g=c.createLinearGradient(0,0,0,128)
   g.addColorStop(0,a);g.addColorStop(.55,b);g.addColorStop(1,a)
   rect(4,4,248,120,g)
   if(!dark){
    for(const x of [37,161]){
     if(i%2===0){rect(x+26,0,3,34,ink);rect(x+11,33,34,9,'#483135');rect(x+15,42,26,4,ivory)}
     else rect(x,19,61,5,ivory)
    }
    if(i%4===2)for(let j=0;j<8;j++)rect(3,6+j*6,248,3,'#e6e4da99')
    if(i===6||i===14){
     // Chairs and a reception desk in the clinic's waiting room.
     for(let k=0;k<3;k++){
      const px=26+k*47
      rect(px,73,35,22,'#345367');rect(px,96,35,13,'#253c4a')
     }
     rect(173,77,82,37,'#e3dfd0');rect(166,73,90,5,ink)
     rect(202,54,29,18,ink);rect(214,69,6,7,ink)
     rect(147,36,49,16,'#446471');rect(154,42,35,4,ivory)
    }else if(i===4||i===12){
     for(const x of [24,69,110,176,225]){
      const s=x%3*6
      rect(x-4,54+s,10,46-s,'#583638');rect(x-8,77,18,29,'#482736')
      rect(x-10,76,22,4,'#d59055')
     }
     rect(0,102,256,16,ink)
    }else if(i===5||i===13){
     for(const x of [32,94,155,216]){
      rect(x-24,45,48,53,'#52344b');rect(x-19,49,38,45,'#fcc6a9')
      c.fillStyle='#9b5969';c.beginPath();c.arc(x,71,15,0,6.29);c.fill()
     }
     rect(0,88,256,10,'#322b3e');rect(0,104,256,13,'#392941')
    }else if(i%4===1){
     for(let k=0;k<24;k++){
      const h=12+k*11%12
      rect(10+k*10,90-h,8,h,['#683333','#bd7e49','#784d42','#d1b390','#714e46'][k%5])
     }
     rect(0,90,256,33,'#433435')
    }else{
     for(const x of [12,140,198]){
      rect(x,94,48,5,ink);rect(x+21,96,6,29,ink)
      rect(x+3,76+i%2*6,20,18,ink)
      rect(x+31,87,9,7,'#513c35')
     }
     c.fillStyle='#283437'
     for(let j=-2;j<3;j++){c.beginPath();c.ellipse(92+7*j,65+3*j*j,5,23,j*.58,0,Math.PI*2);c.fill()}
     rect(82,85,20,27,'#563533')
    }
   }
   rect(0,111,256,17,ink)
   for(const x of (arch?[125]:i%3===1?[60,125,190]:[82,170]))rect(x,0,5,128,ink)
   rect(0,arch?49:29,256,4,ink)
   c.transform(1,0,-.51,1,0,0);rect(86,0,23,128,'#deedff12');rect(115,0,8,128,'#deedff0e')
  })
  for(let i=0;i<4;i++){
   tile(16+i,()=>{
    rect(0,0,256,128,['#111929','#202b42','#182132','#0c182f'][i])
    const cols=[6,8,5,11][i],dx=242/cols
    for(let j=0;j<14;j++)for(let k=0;k<cols;k++){
     const p=Math.sin(32.21*k+37.63*j+75*i)*4387
     const a=Math.abs(p)%1
     rect(9+dx*k,4+8.72*j,dx*(i===2?.49:.77),i===0?2.9:4.6,
      a<.6?'#283752':a<.68?'#94a5be':a<.83?'#515b67':a<.95?'#c2a07b':'#ffdeac')
    }
   })
   tile(20+i,()=>{
    rect(0,0,256,128,['#424c5f','#583f3b','#384254','#545356'][i])
    for(let j=0;j<25;j++)rect(j*11,0,2,128,'#0c0e161f')
    rect(0,115,256,13,ink)
    rect(19,20,57,102,ink);rect(23,24,49,97,'#505464')
    rect(29,30,37,28,i%2?ink:'#b39d77');rect(61,74,7,3,ivory)
    rect(24,12,49,4,'#fff2c3')
    for(const x of [101,173]){
     rect(x,41,64,48,ink);rect(x+4,44,56,40,'#495362')
     for(let j=0;j<7;j++)rect(x+8,47+j*5,48,2,'#202532')
    }
    rect(0,1,256,6,'#11182766')
   })
  }
  for(let i=0;i<8;i++)tile(24+i,()=>{
   const base=['#70463b','#55403a','#505972','#3d4251','#76665b','#524d4e','#686f7c','#374353'][i]
   rect(0,0,256,128,base)
   const dx=[27,25,42,8,22,11,52,65][i],dy=[10,9,33,130,128,128,24,42][i]
   for(let j=0;j<128/dy;j++)for(let k=-1;k<256/dx;k++){
    const x=k*dx+(i<2?j%2*dx/2:0)
    rect(x,dy*j,dx-1,dy-1,'rgba(9,12,24,'+(.18+.094*Math.sin(5.52*k+j*7))+')')
   }
   const shade=c.createLinearGradient(0,0,0,128)
   shade.addColorStop(0,'#0007186b');shade.addColorStop(.32,'#04102600');shade.addColorStop(1,'#0507142f')
   rect(0,0,256,128,shade)
  })
  const themes=[['#3a2934','#ffd89b'],['#f2e7cd','#5c342c'],['#233d52','#9fe7ff'],['#3c5143','#f6efc9'],
   ['#bd513d','#fff1c9'],['#23212e','#ffb8ca'],['#272b35','#eaefff'],['#eac171','#35271d']]
  streetPlans.forEach(([name,form,wall,trim,...floors],i)=>{
   floors.forEach((label,j)=>{
    const id=32+signs.size
    signs.set(label,id)
    tile(id,()=>{
     const [bg,fg]=form==='clinic'?['#effdf7','#136985']:themes[(i*5+j*3)%themes.length]
     rect(0,0,256,128,bg);rect(5,8,246,3,fg+'7a');rect(5,117,246,3,fg+'7a')
     c.scale(1,1.86)
     rect(13,17,36,35,fg)
     shopType(c,(j+2)+'F',31,36,31,20,bg,'Arial')
     shopType(c,label,149,36,181,34,fg)
    })
   })
   const id=80+i
   blades.set(name,id)
   tile(id,()=>{
    const [bg,fg]=themes[(i+2)%themes.length]
    const label=(floors[0]||name).replaceAll(' ','').replace('한길공인중개사','부동산')
    // Draw down the long axis of a cell so mipmaps preserve the Hangul strokes.
    c.translate(0,128);c.rotate(-Math.PI/2)
    rect(0,0,128,256,bg);rect(4,7,120,6,fg);rect(4,243,120,6,fg)
    const dy=215/label.length
    c.scale(1.46,1)
    for(let j=0;j<label.length;j++)shopType(c,label[j],44,23+(j+.5)*dy,73,Math.min(dy,54),fg)
   })
  })
 })
 return {...shopPanels(T,map,8,14),signs,blades}
}

// A single atlas for the two buildings on the north road. Displays, lobby
// lighting and the distant desks are painted once, without live reflections.
function flagshipPanels(T,tex,lite,rounded){
 const width=lite?1024:1792
 return shopPanels(T,tex(width,width*3/4,c=>{
  c.scale(width/2048,width/2048)
  const box=(x,y,w,h,col,r=0)=>{
   if(r)return rounded(c,x,y,w,h,r,col)
   c.fillStyle=col;c.fillRect(x,y,w,h)
  }
  function gradient(a,b,x=0,y=0,w=0,h=512){
   const fill=c.createLinearGradient(x,y,x+w,y+h)
   fill.addColorStop(0,a);fill.addColorStop(1,b);return fill
  }
  function panel(tile,draw){
   c.save();c.translate(tile%2*1024,Math.floor(tile/2)*512)
   c.beginPath();c.rect(0,0,1024,512);c.clip()
   draw();c.restore()
  }
  function poly(col,...xy){
   c.fillStyle=col;c.beginPath()
   for(let i=0;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1])
   c.closePath();c.fill()
  }
  function oval(x,y,w,h,color,turn=0){
   c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,turn,0,2*Math.PI);c.fill()
  }
  const light='#fff9e7',blue='#c1e8ff',rim='#192638'
  function reflection(){
   poly('#cae2ff12',0,0,430,0,176,512,0,512)
   poly('#c9efff12',459,0,492,0,238,512,205,512)
   poly('#faefff13',920,0,1024,0,1024,512,675,512)
   box(0,0,1024,512,gradient('#14234232','#11204200',0,0,0,240))
   box(0,290,1024,222,gradient('#1a233000','#2033587a',0,290,0,222))
  }
  panel(0,()=>{
   box(0,0,1024,512,gradient('#f6f2e9','#dfdcd6'))
   c.save();c.scale(1,1.41);wordmark(c,'openai',512,179,907,'#131419');c.restore()
  })
  panel(1,()=>{
   box(0,0,1024,512,gradient('#112143','#09286b',0,0,988,492))
   c.save();c.scale(1,1.85);wordmark(c,'samsung',512,138,839,'white');c.restore()
  })
  for(const tech of [false,true])panel(tech?3:2,()=>{
   const wall=tech?'#c3d3ea':'#d1a979',ink=tech?'#26324b':'#614838'
   box(0,0,1024,512,gradient(tech?'#849bb8':'#936843',tech?'#edf8ff':'#ffe3ac'))
   poly(tech?'#edf5fe':'#ffedcf',0,0,1024,0,842,109,178,109)
   for(let i=-5;i<=5;i++){
    const x=512+110*i
    poly(tech?'#c2d0df':'#daba8e',x,0,x+5,0,515+68*i,110,512+68*i,110)
   }
   for(let j=0;j<3;j++)for(const x of [197,512,827])box(x-70+j*5,20+j*34,140-10*j,7-j,light,2)
   box(167,110,690,272,gradient(tech?'#c9d8e7':'#d8b37e',tech?'#fbfcfd':'#ffedcd',0,111,0,259))
   box(167,110,690,6,light)
   poly(tech?'#8297b3':'#a57855',0,512,166,380,858,380,1024,512)
   for(let j=0;j<5;j++)box(150+j*161,111,7,268,wall)
   if(tech){
    for(let j=0;j<3;j++){
     const x=182+237*j
     box(x,161,194,139,ink,5)
     box(x+5,166,184,129,gradient(['#9588fa','#3ac3e6','#dadce9'][j],['#1d266b','#15549d','#7581bc'][j],x,170,90,110))
     oval(x+96,232,75,27,'#eeeaff80',-.4)
     oval(x+98,224,76,23,'#23296966',-.4)
    }
   }else{
    for(const x of [21,748]){
     box(x,137,249,225,ink)
     for(let j=0;j<3;j++){
      for(let k=0;k<18;k++)box(x+7+k*13,149+j*72+k*123%19,10,53-k*123%19,['#a78158','#e3cda2','#916047','#6b7d71','#b48f63'][k%5])
      box(x,202+j*72,249,7,'#ffe1a3')
     }
    }
    for(const x of [384,518,652]){
     box(x,70,3,94,'#483931');oval(x,170,32,22,light)
    }
    box(448,212,140,81,'#e0cfb4')
    for(let k=0;k<6;k++)oval(512+13*k,252,16,32,['#587575','#ed854d','#edb36b'][k%3],.5)
   }
   for(const x of [145,852]){
    oval(x,425,154,21,'#121b342f')
    box(x-103,333,206,86,tech?'#e8eefb':'#b38865',8)
    box(x-113,327,226,16,light,6)
    for(let i=-1;i<=1;i++){
     const xx=x+i*66
     if(tech){
      box(xx-13,275,28,53,rim,5);box(xx-11,278,24,47,gradient('#ad73ff','#77c6fc',xx,280,19,36),4)
     }else{
      box(xx-4,305,8,22,ink);box(xx-28,269,56,41,'#443f3d',3)
     }
    }
   }
   reflection()
  })
  panel(4,()=>{
   box(0,0,1024,512,gradient('#111f41','#4076a8',0,10,270,502))
   for(let j=0;j<14;j++){
    const y=213+Math.sin(j*7.4)*96
    box(j*80,y,78,512,'#101f4355')
    for(let k=0;k<3;k++)for(let i=0;i<6;i++)if((i*7+k*11+j)%5===1)box(j*80+8+k*22,y+i*42+9,13,17,'#accbfd39')
   }
   for(let i=0;i<4;i++){
    const x=i*256
    box(x,0,5,512,'#152642')
    if(i===2)box(x+6,0,249,512,'#afbcdc40')
    box(x+48,52,152,7,'#e5f9ffbc',4)
    box(x+65,111,119,5,'#dceeff6b')
   }
   reflection()
  })
  panel(5,()=>{
   box(0,0,1024,512,gradient('#171554','#596ed5',20,30,900,520))
   for(let i=0;i<35;i++)oval(220+20*i,655-4*i,495,254,gradient('#7466ee','#191e6b',0,283,130,300),-.28)
   const phone=(x,y,angle,back)=>{
    c.save();c.translate(x,y);c.rotate(angle)
    box(-105,-207,210,414,'#29234e',26)
    box(-104,-211,208,413,gradient('#f9f8ff','#889ad3',-91,-190,181,331),24)
    if(back){
     for(let j=0;j<3;j++){
      const yy=-168+61*j
      oval(-70,yy,29,29,'#797797');oval(-70,yy-2,26,26,'#dfdcff')
      oval(-70,yy-2,22,22,'#131939');oval(-70,yy-2,12,12,'#433d76');oval(-75,yy-6,5,5,blue)
     }
     oval(-23,-143,9,9,light)
    }else{
     box(-100,-207,200,406,'#13153c',21);box(-94,-201,188,394,gradient('#15104d','#a789ff',0,-194,100,383),17)
     c.save();c.beginPath();c.rect(-94,-171,188,325);c.clip()
     for(let i=0;i<25;i++)oval(103,-100+11*i,195,72,gradient('#baf8ff','#473dd8',0,-113+11*i,28,95),-.57)
     c.restore();oval(1,-190,4,4,'#111327')
    }
    c.restore()
   }
   phone(647,306,-.24,true);phone(816,255,.17,false)
   shopType(c,'Galaxy',269,237,408,112,'#fff','Arial, sans-serif')
   for(const [x,y,r] of [[429,124,18],[466,150,11],[456,103,6]])poly('white',x-r,y,x-r*.26,y-r*.26,x,y-r,x+r*.26,y-r*.26,x+r,y,x+r*.26,y+r*.26,x,y+r,x-r*.26,y+r*.26)
  })
 }),2,3)
}
