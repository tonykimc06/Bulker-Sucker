"""Editable character study. Build with Blender --background --python sculpt.py -- export pair lineup."""
import bpy, os, sys, math, bmesh
from math import pi,sin,cos,sqrt,exp
from mathutils import Vector as V, Euler, Matrix
from pathlib import Path
from collections import defaultdict

OUT=Path(__file__).resolve().parents[1]
ARGS=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
def linear(c):
    return c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
def rgb(code):
    return tuple(linear(a/255) for a in bytes.fromhex(code))
def paint(name,code,rough=.46,shine=.32,alpha=1):
    mat=bpy.data.materials.new(name)
    mat.use_nodes=True
    mat.diffuse_color=(*rgb(code),alpha)
    mat.roughness=rough
    bs=mat.node_tree.nodes.get('Principled BSDF')
    for channel,value in [('Base Color',(*rgb(code),1)),('Roughness',rough),('Specular',shine),('Alpha',alpha)]:
        bs.inputs[channel].default_value=value
    if alpha<1:
        mat.blend_method='BLEND'
        mat.use_backface_culling=True
        mat.show_transparent_back=False
    return mat
skin=paint('Apricot | skin','F3A270',.48,.28)
ear=paint('Peach | inner ear','E68254',.64,.18)
lip=paint('Terracotta | mouth','AF503B',.52,.25)
iris=paint('Espresso | eyes','231921',.29,.36)
hair=paint('Cacao | hair','492828',.51,.22)
lock=paint('Chestnut | forelock','532F2B',.49,.22)
nape=paint('Umber | undercut','392122',.52,.20)
white=paint('Chalk | band','FAF4F3',.54,.29)
edge=paint('Pearl | cotton seam','DFD9E3',.57,.2)
jersey=paint('Ink | tank','26232A',.57,.26)
tape=paint('Onyx | binding','17161A',.51,.32)
wrap=paint('Graphite | wrist bands','26242B',.5,.32)
trunk=paint('Smoke | shorts','595960',.61,.23)
trim=paint('Ash | hems','494950',.53,.29)
stripe=paint('Ivory | racing stripe','F0E8E2',.56,.2)
shoe=paint('Black | sneaker','28252D',.45,.37)
sole=paint('Milk | rubber','F7F4F4',.42,.31)
piping=paint('Platinum | outsole','C5C1CA',.52,.25)
stitch=paint('Charcoal | stitching','34323B',.64,.24)
bugskin=paint('Cinnamon | head','74413E',.49,.33)
bugbody=paint('Mocha | thorax','573131',.51,.31)
legmat=paint('Walnut | legs','603937',.47,.34)
needle=paint('Rosewood | proboscis','874C46',.45,.30)
ruby=paint('Carmine | abdomen','ED1826',.39,.34)
wine=paint('Crimson | segment','CC1224',.42,.31)
rootred=paint('Oxblood | root','961525',.46,.29)
wing=paint('Lilac | membrane','CBB9EA',.37,.33,.64)
rim=paint('Opal | edge','F7ECFF',.35,.32,.82)
vein=paint('Iris | veins','F6EEFF',.32,.31,.78)
S=.29
TAU=2*pi
def sat(x):return min(1,max(x,0))
def smooth(a,b,x):
    f=sat((x-a)/(b-a))
    return f*f*(3-2*f)
def bell(x):return exp(-x*x)
def sp(v,t):return math.copysign(abs(v)**t,v)
def spline(p,n=3,closed=False):
    if n==1:return list(p)
    out=[]
    ln=len(p)
    for j in range(ln if closed else ln-1):
        a,b,c,d=[p[k%ln if closed else max(0,min(ln-1,k))] for k in (j-1,j,j+1,j+2)]
        for i in range(n):
            t=i/n
            out.append(tuple(B+.5*t*((C-A)+t*((2*A-5*B+4*C-D)+t*(3*(B-C)+D-A))) for A,B,C,D in zip(a,b,c,d)))
    if not closed:out.append(p[-1])
    return out
def new_collection(name):
    c=bpy.data.collections.new(name)
    scene.collection.children.link(c)
    return c

# Every part is built in character space and then recentered on its articulation pivot.
class Part:
    def __init__(self,name,origin=(0,0,0),parent=None,region=None):
        self.name=name
        self.origin=V(origin)
        self.parent=parent
        self.coords=[]
        self.faces=[]
        self.slots=[]
        self.indices=[]
        self.region=region
        parts.append(self)
    def add(self,pts,faces,mat):
        offs=len(self.coords)
        if mat not in self.slots:self.slots.append(mat)
        self.indices.extend([self.slots.index(mat)]*len(faces))
        self.coords.extend(pts)
        self.faces.extend([tuple(i+offs for i in f) for f in faces])
    def finish(self,collection,scale):
        verts=[(V(v)-self.origin)*scale for v in self.coords]
        me=None
        if verts:
            me=bpy.data.meshes.new(self.name)
            me.from_pydata(verts,[],self.faces)
            for mat in self.slots:me.materials.append(mat)
            me.polygons.foreach_set('material_index',self.indices)
            bm=bmesh.new()
            bm.from_mesh(me)
            bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
            bm.to_mesh(me);bm.free()
            me.polygons.foreach_set("use_smooth",[True]*len(me.polygons))
            me.update()
        obj=bpy.data.objects.new(self.name,me)
        collection.objects.link(obj)
        self.obj=obj
        if self.parent:
            obj.parent=self.parent.obj
            obj.location=(self.origin-self.parent.origin)*scale
        else:obj.location=self.origin*scale
        if not me:
            obj.empty_display_type='PLAIN_AXES'
            obj.empty_display_size=.08
        if self.region:
            shapes=defaultdict(list)
            for v in self.coords:
                for key,d in self.region(*v).items():shapes[key].append(d)
            obj.shape_key_add(name='Basis')
            for key,diffs in shapes.items():
                if not any(sum(abs(a) for a in d)>.00001 for d in diffs):continue
                k=obj.shape_key_add(name=key,from_mix=False)
                k.data.foreach_set('co',[f for v,d in zip(verts,diffs) for f in v+scale*V(d)])
                k.slider_min=0;k.slider_max=1
        return obj

def rings(p,mat,sections,loop=False):
    n=len(sections[0]);m=len(sections)
    points=[co for row in sections for co in row]
    faces=[]
    for j in range(m if loop else m-1):
        lo=j*n;hi=((j+1)%m)*n
        for i in range(n):
            k=(i+1)%n
            faces.append((lo+i,lo+k,hi+k,hi+i))
    if not loop:
        for idx in [0,m-1]:
            center=sum((V(v) for v in sections[idx]),V((0,0,0)))/n
            c=len(points);points.append(tuple(center))
            for i in range(n):
                a=idx*n+i;b=idx*n+(i+1)%n
                faces.append((b,a,c) if idx==0 else (a,b,c))
    p.add(points,faces,mat)

def loft(p,mat,profile,n=24,steps=3,square=1,warp=None):
    out=[]
    for z,cx,cy,w,d in spline(profile,steps):
        row=[]
        for j in range(n):
            a=j*TAU/n
            x=cx+max(.0001,w)*sp(cos(a),square)
            y=cy+max(.0001,d)*sp(sin(a),square)
            row.append(warp(x,y,z,a) if warp else (x,y,z))
        out.append(row)
    rings(p,mat,out)
def sweep(p,mat,path,n=12,steps=3,axis=(1,0,0),square=1,loop=False):
    # A parallel-transport frame keeps the ribbon from twisting at bends.
    nodes=spline([tuple(v)+((v[3],) if len(v)==4 else ()) for v in path],steps,loop)
    sections=[];side=V(axis).normalized()
    for i,nod in enumerate(nodes):
        before=nodes[i-1 if i or loop else 0]
        after=nodes[(i+1)%len(nodes) if loop else min(len(nodes)-1,i+1)]
        tangent=(V(after[:3])-V(before[:3])).normalized()
        if abs(tangent.dot(side))>.999:side=tangent.orthogonal()
        x=(side-tangent*tangent.dot(side)).normalized()
        y=tangent.cross(x).normalized()
        side=x;center=V(nod[:3])
        sections.append([tuple(center+x*max(.0001,nod[3])*sp(cos(a*TAU/n),square)+y*max(.0001,nod[4])*sp(sin(a*TAU/n),square)) for a in range(n)])
    rings(p,mat,sections,loop)
def orb(p,mat,center,r,rot=(0,0,0),n=20,rows=13,square=1):
    matx=Euler(rot).to_matrix()
    out=[]
    for j in range(rows+1):
        t=(j/rows-.5)*(pi-.007)
        out.append([tuple(V(center)+matx@V((r[0]*sp(cos(t)*cos(i*TAU/n),square),r[1]*sp(cos(t)*sin(i*TAU/n),square),r[2]*sp(sin(t),square)))) for i in range(n)])
    rings(p,mat,out)
def seam(p,mat,points,r,loop=False,steps=2,sides=7):
    sweep(p,mat,[tuple(pt)+(r,) for pt in points],n=sides,steps=steps,loop=loop)
def oval(p,mat,cx,cy,z,w,d,r,warp=None,n=40,square=1):
    row=[]
    for i in range(n):
        a=TAU*i/n
        x=cx+w*sp(cos(a),square);y=cy+d*sp(sin(a),square)
        row.append(warp(x,y,z,a) if warp else (x,y,z))
    seam(p,mat,row,r,True,1)
def profile(p,mat,rows,**kw):
    loft(p,mat,[(z,0,y,w,d) for z,w,d,y in rows],**kw)
def collar(p,mat,cx,cy,z,w,d,h,bevel=.018,**kw):
    loft(p,mat,[(z+t,cx,cy,w-v,d-v) for t,v in [(-h/2,bevel),(-h/2+bevel*.32,bevel*.28),(-h/2+bevel,0),(h/2-bevel,0),(h/2-bevel*.32,bevel*.28),(h/2,bevel)]],steps=1,**kw)
parts=[]
hero=Part('BULKER')
head=Part('Head',(0,-.01,4.99),hero)
def head_shape(x,y,z,a):
    y-=.023*bell((z-5.47)/.18)*max(0,-sin(a))**3
    return (x,y,z)
profile(head,skin,[(5.02,.132,.13,-.138),(5.055,.32,.297,-.127),(5.14,.475,.46,-.084),(5.30,.589,.568,-.039),(5.54,.629,.61,-.022),(5.84,.65,.623,-.008),(6.11,.625,.606,.009),(6.31,.515,.526,.014),(6.46,.271,.277,.014),(6.5,.025,.032,.014)],n=40,steps=3,square=.78,warp=head_shape)
for s in (-1,1):
    orb(head,skin,(s*.642,.006,5.517),(.157,.115,.192),(0,s*.2,0),n=24)
    orb(head,ear,(s*.674,-.081,5.52),(.093,.045,.122),(0,s*.2,s*.27))
    orb(head,skin,(s*.664,-.102,5.471),(.060,.032,.064),n=14,rows=8)
    orb(head,iris,(s*.244,-.621,5.675),(.049,.032,.101),(0,0,s*.20),n=18,rows=12,square=.78)
sweep(head,lip,[(-.134,-.62,5.308,.004),(-.112,-.624,5.327,.013),(0,-.627,5.341,.014),(.112,-.624,5.327,.013),(.134,-.62,5.308,.004)],axis=(0,0,1),n=8,steps=3)
def hairline(x,y,z,a):
    return (x,y,z-.31*sin(a)*(1-smooth(5.88,6.42,z)))
profile(head,nape,[(5.75,.44,.454,.118),(5.81,.648,.607,.067),(5.92,.696,.662,.055),(6.14,.71,.684,.035),(6.37,.641,.635,.063),(6.57,.474,.45,.073),(6.68,.134,.168,.08)],n=36,warp=hairline)
orb(head,nape,(0,.374,5.659),(.587,.337,.494),n=26,rows=16,square=.88)
for s in (-1,1):
    sweep(head,nape,[(s*.554,-.247,5.554,.03,.022),(s*.579,-.249,5.607,.058,.066),(s*.59,-.212,5.78,.083,.115),(s*.601,-.119,5.991,.094,.165),(s*.553,-.084,6.108,.051,.126)],axis=(1,0,0),steps=3)
    for j in range(3):
        x=s*(.26+.135*j)
        sweep(head,nape,[(x,.37,5.74,.165),(x,.4,5.47+.047*j,.145),(x-.067*s,.43,5.226+.066*j,.057),(x-.095*s,.437,5.213+.066*j,.009)],n=14,steps=3)
crown_start=len(head.coords)
orb(head,hair,(0,.049,6.235),(.733,.681,.531),n=32,rows=18)
def tuft(start,ctrl,end,w,d,material=hair):
    a,b,c=map(V,[start,ctrl,end])
    def pt(t):return tuple((1-t)**2*a+2*(1-t)*t*b+t*t*c)
    sweep(head,material,[pt(t)+(w*r,d*r) for t,r in [(0,.47),(.23,.98),(.48,1),(.74,.78),(.915,.509),(.985,.218),(1,.018)]],n=18,steps=2,axis=(1,0,0))
for s in (-1,1):
    tuft((s*.49,.17,5.95),(s*.77,.29,6.07),(s*.832,.41,6.269),.136,.18)
    tuft((s*.436,.068,6.064),(s*.738,.15,6.377),(s*.782,.262,6.577),.166,.198)
    tuft((s*.375,.27,6.04),(s*.665,.575,6.232),(s*.625,.69,6.444),.161,.185)
    tuft((s*.29,.428,6.129),(s*.434,.731,6.31),(.42*s,.755,6.56),.18,.17)
tuft((-.38,.108,6.243),(-.555,.008,6.723),(-.301,.16,6.921),.238,.235)
tuft((-.15,.21,6.192),(-.125,.509,6.616),(.09,.556,6.819),.328,.222)
tuft((.13,.17,6.265),(.48,.30,6.637),(.522,.311,6.977),.239,.237)
tuft((-.368,-.231,6.114),(-.35,-.23,6.69),(.19,.026,7.104),.314,.311,lock)
tuft((-.523,-.211,5.988),(-.748,-.398,6.307),(-.551,-.31,6.612),.148,.178)
tuft((-.453,-.392,6.073),(-.478,-.58,6.409),(-.135,-.526,6.699),.211,.175,hair)
tuft((-.112,-.44,6.097),(-.025,-.62,6.477),(.358,-.349,6.88),.238,.198,lock)
tuft((.277,-.38,6.07),(.515,-.454,6.364),(.592,-.266,6.744),.194,.189)
tuft((.498,-.229,6.013),(.693,-.271,6.224),(.744,-.174,6.505),.137,.161,lock)
# Gently press the hair under the edge of the fabric, preserving the uninterrupted band.
tuft((-.132,.43,6.108),(-.111,.645,6.376),(.067,.665,6.69),.249,.153,hair)
for i in range(crown_start,len(head.coords)):
    x,y,z=head.coords[i]
    strength=smooth(.065,-.055,z-(6.126-.204*y+.023*x))
    radius=(abs(x/.711)**2.2+abs((y-.025)/.686)**2.2)**(1/2.2)
    amount=1-strength*max(0,1-1/max(radius,.001))
    z-=.104*smooth(6.33,7.115,z)
    head.coords[i]=(x*amount,.025+(y-.025)*amount,z)
def slope(x,y,z,a):return (x,y,z-.204*y+.023*x)
collar(head,white,0,.025,5.989,.763,.738,.268,bevel=.035,warp=slope,n=52,square=.91)
for z in (5.887,6.091):oval(head,edge,0,.025,z,.761,.735,.006,slope,n=60,square=.91)
orb(head,white,(-.036,.781,5.791),(.159,.112,.136),n=20,rows=12,square=.78)
for s in (-1,1):
    if s<0:
        trail=[(-.056,.78,5.812,.07,.028),(-.183,.932,5.794,.092,.037),
               (-.352,1.118,5.70,.113,.033),(-.518,1.32,5.569,.118,.032),
               (-.578,1.427,5.519,.115,.031),(-.61,1.48,5.491,.11,.026)]
    else:
        trail=[(-.018,.782,5.76,.068,.029),(.04,.916,5.671,.11,.035),
               (.115,1.158,5.479,.114,.036),(.21,1.474,5.237,.118,.033),
               (.304,1.738,5.10,.111,.034),(.321,1.79,5.075,.104,.025)]
    sweep(head,white,trail,n=12,steps=2,axis=(.93,.013,-s*.634),square=.48)


# Five independent shape targets, with conservative displacement at joint boundaries.
def core_grow(x,y,z):
    high=smooth(3.38,4.35,z)*(1-smooth(4.63,5.16,z))
    lat=bell((z-4.23)/.58)
    front=max(0,-y)
    pec=bell((abs(x)-.27)/.212)*bell((z-4.36)/.187)
    abs_=sum(bell((z-h)/.093)*bell((abs(x)-.173)/.139) for h in (3.67,3.878,4.082))
    return {'Chest':(x*.137*high,y*.37*high-(.163*pec+.063*abs_)*smooth(.09,.3,front),0),
            'Shoulders':(x*.23*high,y*.045*high,.072*high*min(1,abs(x)*2)),
            'Back':(x*.291*lat,max(0,y)*.37*lat,0)}
core=Part('Torso',(0,0,3.155),hero,core_grow)
profile(core,skin,[(4.36,.455,.28,.017),(4.553,.608,.332,.002),(4.684,.53,.301,.0),(4.797,.321,.245,.0),(4.881,.247,.231,0),(5.06,.254,.247,0),(5.23,.282,.268,0)],n=32)
def cut(x,y,z,a):
    u=smooth(4.36,4.808,z)
    v=max(0,-sin(a))
    z-=u*(.329*v**4+.145*max(0,sin(a))**4+.022*cos(a)**2)
    y-=.032*bell((abs(x)-.274)/.252)*bell((z-4.37)/.18)*v
    return (x,y,z)
profile(core,jersey,[(3.138,.489,.323,.022),(3.277,.523,.346,.014),(3.341,.525,.35,.012),(3.407,.51,.338,.017),(3.47,.524,.353,.01),(3.54,.51,.341,.014),(3.71,.508,.351,.015),(3.942,.56,.38,.008),(4.144,.645,.408,-.004),(4.307,.692,.434,-.01),(4.466,.666,.437,-.01),(4.625,.587,.408,0),(4.743,.516,.391,.007),(4.808,.47,.374,.008)],n=48,steps=3,warp=cut)
oval(core,tape,0,.008,4.808,.47,.374,.027,cut,56)
oval(core,wrap,0,.008,4.796,.482,.378,.008,cut,56)
oval(core,tape,0,.014,3.361,.522,.345,.014)
for s in [-1,1]:
    seam(core,tape,[(x*s,y,z) for x,y,z in [(.622,-.148,4.214),(.575,-.257,4.308),(.525,-.296,4.497),(.475,-.248,4.656),(.456,-.117,4.755),(.472,.007,4.779),(.472,.163,4.708),(.535,.259,4.477),(.586,.237,4.282),(.637,.108,4.189)]],.023,steps=3,sides=9)
def hips_grow(x,y,z):
    return {'Legs':(.189*x*(1-smooth(2.7,3.44,z)),.24*y*(1-smooth(2.65,3.43,z)),0)}
hips=Part('Shorts',(0,0,3.073),hero,hips_grow)
profile(hips,trunk,[(2.682,.236,.215,.037),(2.735,.445,.31,.039),(2.81,.535,.362,.032),(2.985,.568,.389,.022),(3.175,.527,.357,.018),(3.242,.49,.343,.014)],n=36,steps=3,square=.9)
collar(hips,tape,0,.012,3.249,.537,.361,.15,bevel=.026,n=40,square=.9)
oval(hips,wrap,0,.012,3.292,.537,.362,.008,square=.9)
oval(hips,wrap,0,.012,3.218,.537,.362,.007,square=.9)
seam(hips,trim,[(0,-.344,3.16),(0,-.37,3.03),(0,-.361,2.903),(0,-.329,2.804)],.007)

for s in (-1,1):
    lr='L' if s==1 else 'R'
    def arm_deform(x,y,z,s=s):
        u=smooth(2.85,4.42,z)
        a=bell((z-4.435)/.322)
        b=bell((z-3.929)/.39)
        f=bell((z-3.321)/.294)
        center=s*(1.062-.326*u)
        radius=.586*a+.60*b+.465*f+.211+.118*(1-smooth(2.95,3.24,z))
        return {'Arms':(s*(.232-.119*u)+(x-center)*(radius-.52*a), (y+.075)*(.70*b+.571*f+.168),-.065*(1-u)),
                'Shoulders':(s*(.18+.064*a)+(x-center)*.48*a, y*.52*a,.585*(z-4.395)*smooth(3.975,4.37,z)+.015*a),
                'Back':(s*.148,0,0),'Chest':(s*.086,0,0)}
    arm=Part('Arm.'+lr,(s*.734,0,4.46),hero,arm_deform)
    # One uninterrupted shoulder-to-wrist contour, with an offset biceps belly.
    upper=[(2.83,1.044,-.128,.149,.146),(2.982,1.05,-.108,.17,.182),
           (3.154,1.05,-.071,.216,.225),(3.33,1.044,-.021,.229,.239),
           (3.505,1.014,.015,.204,.213),(3.616,.977,.025,.187,.196),
           (3.743,.93,.006,.207,.226),(3.927,.876,-.01,.237,.264),
           (4.11,.81,-.003,.241,.253),(4.22,.77,0,.251,.268),
           (4.361,.757,-.003,.293,.317),(4.488,.746,-.002,.299,.314),
           (4.611,.723,0,.25,.269),(4.704,.697,.01,.163,.186),(4.748,.687,.008,.036,.037)]
    loft(arm,skin,[(z,s*x,y,w,d) for z,x,y,w,d in upper],n=28,steps=3)
    # Black terry cuffs, with rounded edges rather than flat cylinders.
    def wrist(x,y,z,a):
        return (x,y+.183*(z-3.025),z+.078*s*(x-s*1.05))
    collar(arm,wrap,s*1.05,-.094,3.028,.252,.248,.287,bevel=.04,n=28,warp=wrist)
    for z in [2.925,3.132]:oval(arm,tape,s*1.05,-.094,z,.249,.245,.007,wrist,n=30)
    # The curled fingers follow a mitten contour and turn into the palm.
    fist=Part('Fist.'+lr,(s*1.052,-.12,2.883),arm,arm_deform)
    loft(fist,skin,[(z,x*s,y,w,d) for z,x,y,w,d in [
      (2.364,1.056,-.165,.064,.092),(2.395,1.067,-.168,.157,.16),(2.477,1.081,-.155,.217,.213),
      (2.61,1.076,-.159,.236,.237),(2.749,1.05,-.143,.209,.208),(2.845,1.042,-.128,.157,.155),(2.937,1.048,-.095,.144,.139)]],n=24,steps=3,square=.82)
    sweep(fist,skin,[(s*x,y,z,w,d) for x,y,z,w,d in [
        (.995,-.206,2.751,.081,.067),(.932,-.255,2.689,.122,.112),(.877,-.276,2.612,.116,.12),(.862,-.26,2.531,.083,.102),(.862,-.247,2.496,.025,.034)]],n=16,steps=3)
    for j in range(3):
        orb(fist,skin,(s*(1.015+j*.076),-.297+j*.016,2.46+.009*j),(.082,.076,.084),n=12,rows=8)
    def leg_deform(x,y,z,s=s):
        upper=smooth(1.6,2.66,z)
        center=s*(.472-.166*upper)
        f=smooth(.50,1.157,z)*(.29+.147*bell((z-1.35)/.40)+.363*bell((z-2.31)/.54))*(1-smooth(2.56,3.21,z))
        return {'Legs':(s*(.207-.078*upper)*(1-smooth(2.56,3.21,z))+(x-center)*f,y*f,-.014*smooth(2.2,2.62,z))}
    leg=Part('Leg.'+lr,(s*.302,0,2.884),hero,leg_deform)
    loft(leg,skin,[(z,s*x,y,w,d) for z,x,y,w,d in [
      (.437,.504,.044,.146,.148),(.694,.5,.052,.169,.177),(.903,.492,.063,.197,.21),
      (1.135,.478,.062,.234,.255),(1.314,.46,.046,.241,.26),(1.475,.439,.02,.224,.238),
      (1.622,.419,-.021,.211,.21),(1.76,.406,-.043,.225,.242),(1.896,.387,-.021,.231,.247),
      (2.092,.362,.013,.271,.304),(2.323,.333,.024,.292,.327),(2.555,.301,.027,.279,.312),(2.816,.293,.018,.25,.281)]],n=26,steps=3)
    # The outward cant is carried through the edge and side stripes of each short leg.
    def short_warp(x,y,z,a,s=s):
        return (x,y,z+.144*(x*s-.294))
    loft(leg,trunk,[(z,x*s,.022,w,d) for z,x,w,d in [(2.537,.309,.318,.358),(2.576,.307,.336,.366),(2.73,.293,.321,.368),(2.951,.272,.305,.36),(3.107,.259,.266,.321)]],n=28,steps=3,square=.86,warp=short_warp)
    collar(leg,trim,s*.308,.022,2.589,.34,.372,.103,bevel=.014,n=30,warp=short_warp,square=.86)
    oval(leg,trunk,s*.308,.022,2.637,.34,.373,.007,short_warp,32,.86)
    sidepath=[(s*x,-.037,z,.047,.013) for x,z in [(.644,2.59),(.646,2.645),(.627,2.733),(.587,2.91),(.561,3.06),(.527,3.173)]]
    sweep(leg,stripe,sidepath,axis=(0,1,0),square=.44,n=12,steps=2)
    seam(leg,edge,[(s*x,-.112,z) for x,z in [(.624,2.593),(.627,2.65),(.604,2.733),(.568,2.917),(.532,3.106),(.515,3.175)]],.009)
    foot=Part('Sneaker.'+lr,(s*.507,.032,.644),leg,leg_deform)
    # Local sneaker last, pointing slightly outwards.
    def sole_form(x,y,z,a=0,s=s):
        width=1-.086*smooth(-.247,.268,y)
        x*=width
        return (s*.508+x*.984-y*.176*s,y*.984+x*.176*s+.046,z)
    def sock_form(x,y,z,a,s=s):
        return (s*(.502-.039*(z-.69))+x,y+.057,z)
    collar(foot,white,0,0,.697,.217,.228,.372,bevel=.018,n=28,warp=sock_form)
    oval(foot,edge,0,0,.836,.218,.229,.009,sock_form,28)
    profile(foot,sole,[(.004,.284,.529,-.149),(.022,.328,.558,-.15),(.062,.342,.563,-.149),(.162,.342,.563,-.149),(.204,.333,.554,-.149),(.218,.31,.525,-.149)],warp=sole_form,n=36,steps=2,square=.665)
    oval(foot,piping,0,-.149,.182,.34,.561,.009,sole_form,40,.665)
    profile(foot,shoe,[(.164,.314,.539,-.148),(.26,.317,.519,-.147),(.354,.299,.49,-.132),(.423,.273,.422,-.074),(.496,.25,.336,-.002),(.573,.244,.282,.018),(.637,.234,.256,.021),(.663,.215,.234,.016)],warp=sole_form,n=30,steps=3,square=.80)
    profile(foot,sole,[(.205,.315,.263,-.442),(.254,.316,.26,-.438),(.315,.306,.245,-.427),(.374,.271,.197,-.412),(.406,.214,.124,-.39),(.421,.168,.054,-.374)],warp=sole_form,n=26,steps=2,square=.78)
    collar(foot,shoe,0,.023,.605,.253,.266,.113,bevel=.023,n=26,warp=sole_form)
    oval(foot,stitch,0,.023,.635,.254,.264,.01,sole_form,32)
    for j in range(3):
        y=[-.473,-.363,-.296][j];z=[.44,.489,.546][j]
        sweep(foot,white,[(*sole_form(x,y+.042*(x/.163)**2,z-.009*(x/.163)**2),.034,.021) for x in (-.18,-.146,-.07,0,.07,.146,.18)],axis=(0,.61,.79),n=10,steps=2,square=.60)
    for side in (-1,1):
        seam(foot,stitch,[sole_form(side*x,y,z) for x,y,z in [(.29,-.284,.24),(.274,-.22,.339),(.246,-.123,.499),(.235,.043,.549),(.222,.139,.53)]],.009)
        sweep(foot,white,[(*sole_form(side*x,y,z),.031,.011) for x,y,z in [(.296,-.212,.305),(.298,-.127,.34),(.29,-.037,.397),(.263,.051,.447)]],axis=(0,.6,-.8),n=10,steps=2,square=.66)


# SUCKER • the tips of the six legs form a broad stable footprint.
bug=Part('SUCKER')
body=Part('Thorax',(0,0,1.655),bug)
orb(body,bugbody,(0,.065,1.638),(.527,.936,.483),n=32,rows=20)
mask=Part('Face',(0,-.50,1.677),bug)
orb(mask,bugskin,(0,-.807,1.728),(.718,.769,.644),rot=(.06,0,0),n=40,rows=24,square=.947)
for s in (-1,1):
    orb(mask,iris,(.302*s,-1.517,1.707),(.069,.046,.107),rot=(0,0,.402*s),n=20,rows=13,square=.85)
sweep(mask,needle,[(0,y,z,w) for y,z,w in [(-1.467,1.539,.116),(-1.56,1.477,.148),(-1.667,1.414,.124),(-1.983,1.178,.091),(-2.425,.84,.06),(-2.956,.398,.033),(-3.265,.156,.021),(-3.301,.131,.005)]],n=20,steps=3)
# An elongated abdomen with fine compression seams in the shell.
tail=Part('Abdomen',(0,.585,1.696),bug)
sections=[
 (.425,1.705,.294),(.609,1.67,.411),(.815,1.626,.479),
 (1.03,1.568,.508),(1.267,1.505,.521),(1.534,1.424,.508),
 (1.797,1.337,.488),(2.060,1.25,.452),(2.30,1.163,.399),
 (2.536,1.082,.337),(2.762,1.012,.250),(2.893,.978,.158),(2.951,.965,.083),(2.966,.962,.003)]
def bulb(row):
    y,z,r=row
    return (0,y,z,r*.939,r)
n=32
for k,(i,j) in enumerate([(0,2),(2,4),(4,6),(6,8),(8,10),(10,13)]):
    ctl=sections[i:j+1]
    path=[bulb(v) for v in spline(ctl,5)]
    if k>0:
        x,y,z,w,d=path[0]
        path[0]=(x,y-.009,z+.003,w-.007,d-.007)
        path.insert(1,(x,y+.014,z-.004,w+.001,d+.001))
    if j<13:
        x,y,z,w,d=path[-1]
        path[-1]=(x,y+.006,z-.002,w-.011,d-.011)
        path.insert(-1,(x,y-.018,z+.006,w,d))
    sweep(tail,[rootred,wine,ruby,ruby,ruby,ruby][k],path,n=n,steps=1)
for s in (-1,1):
    lr='L' if s==1 else 'R'
    for j,(start,foot) in enumerate([
      ((.425,-.631,1.548),(.894,-1.442,.083)),
      ((.458,-.039,1.554),(1.146,.225,.08)),
      ((.362,.355,1.582),(.898,1.453,.081))]):
        p=V((s*start[0],*start[1:]));q=V((s*foot[0],*foot[1:]))
        leg=Part(('Foreleg','Midleg','Hindleg')[j]+'.'+lr,p,bug)
        length=(q-p).length
        d=(q-p).normalized()
        path=[]
        for f,r in [(0,.059),(.056,.101),(.163,.093),(.65,.078),(.939,.089),(.985,.084),(1,.067),(1.014,.042),(1.019,.012)]:
            a=p.lerp(q,f)
            a.x+=.025*s*sin(pi*f)
            path.append((*a,r))
        sweep(leg,legmat,path,n=14,steps=2,axis=(0,1,0))
    # Lenticular membrane, vaulted along its main spar and narrowed at the root.
    base=V((.206*s,-.268,2.02))
    wp=Part('Wing.'+lr,base,bug)
    tip=V((s*1.675,2.674,3.65))
    span=tip-base
    broad=V((-.194*s,.09,1.4))
    broad=(broad-span.normalized()*broad.dot(span.normalized())).normalized()
    normal=span.normalized().cross(broad).normalized()*s
    def center(t):
        return base+span*t+V((s*.008,-.091,.148))*sin(pi*t)
    def width(t):
        return .515*max(.00001,sin(pi*t**1.52))**.518+.024*(1-t)
    def at(t,u):
        return center(t)+broad*width(t)*u+normal*(.063*sin(pi*t)*(1-u*u))
    rows=[]
    samples=[.00012+.9998*(.5-.5*cos(pi*i/38)) for i in range(39)]
    for t in samples:
        ring=[]
        for j in range(20):
            a=TAU*j/20
            ring.append(tuple(at(t,cos(a))+normal*.028*sin(a)*(.14+sin(pi*t)**.7)))
        rows.append(ring)
    rings(wp,wing,rows)
    outline=[tuple(at(t,1)) for t in samples]+[tuple(at(t,-1)) for t in reversed(samples)]
    seam(wp,rim,outline,.0125,loop=True,steps=1,sides=7)
    for side in (-1,1):
        sweep(wp,vein,[(*tuple(at(t,-.12+.086*t)+normal*side*.024),.005+.014*(1-t)) for t in [i/26 for i in range(1,26)]],n=7,steps=1)
    for u,v,h in [(.27,.65,.88),(.56,.823,-.87)]:
        sweep(wp,vein,[(*tuple(at(u+(v-u)*t,-.09+h*t**1.5)+normal*.03),.0085-.005*t) for t in (0,.2,.4,.6,.8,1)],n=6,steps=2)
    orb(wp,rim,tuple(base),(.066,.08,.054),n=12,rows=8)

groups={}
for name,root,scale in [('Bulker',hero,S),('Sucker',bug,.244)]:
    coll=new_collection(name)
    groups[name]=coll
    def root_of(part):
        while part.parent:part=part.parent
        return part
    for part in parts:
        if root_of(part)==root:part.finish(coll,scale)
    root.obj['front']='-Y'
    root.obj['character']=name
    if 'export' in ARGS:
        bpy.ops.object.select_all(action='DESELECT')
        for obj in coll.objects:obj.select_set(True)
        bpy.context.view_layer.objects.active=root.obj
        bpy.ops.export_scene.gltf(filepath=str(OUT/(name+'.glb')),export_format='GLB',use_selection=True,export_texcoords=False,export_normals=True,export_materials='EXPORT',export_extras=True,export_animations=False,export_morph=True,export_morph_normal=True)
    print(name, sum(len(o.data.vertices) for o in coll.objects if o.type=='MESH'),'vertices')
def growth(obj,amount):
    for o in obj.children_recursive:
        if o.type=='MESH' and o.data.shape_keys:
            for block in o.data.shape_keys.key_blocks[1:]:
                block.value=amount

def clone(head,where,angle=0,strength=0):
    nodes={};coll=new_collection('Study')
    for obj in [head]+list(head.children_recursive):
        other=obj.copy()
        if obj.type=='MESH' and obj.data.shape_keys:other.data=obj.data.copy()
        coll.objects.link(other)
        nodes[obj]=other
    for obj,other in nodes.items():
        if obj.parent:other.parent=nodes[obj.parent]
    root=nodes[head];root.location=where;root.rotation_euler.z=angle
    growth(root,strength)
    return root

studio=new_collection('Studio')
def add(name,data):
    obj=bpy.data.objects.new(name,data)
    studio.objects.link(obj)
    return obj
def aim(obj,target):
    obj.rotation_euler=(V(target)-obj.location).to_track_quat('-Z','Y').to_euler()
def area(name,center,target,size,power,color):
    data=bpy.data.lights.new(name,'AREA')
    data.shape='DISK';data.size=size;data.energy=power;data.color=rgb(color)
    obj=add(name,data)
    obj.location=center;aim(obj,target)
    return obj
world=scene.world=bpy.data.worlds.new('Mulberry studio')
world.use_nodes=True
bg=world.node_tree.nodes['Background']
bg.inputs[0].default_value=(*rgb('CFBCCF'),1)
bg.inputs[1].default_value=.36
camera=add('Portrait camera',bpy.data.cameras.new('Portrait lens'))
scene.camera=camera
camera.data.type='ORTHO'
def shots(width,z,tilt=6):
    camera.data.ortho_scale=width
    camera.location=(0,-12,z+12*math.tan(math.radians(tilt)))
    aim(camera,(0,0,z))
floor=paint('Plum | cyclorama','292633',.88,.08)
me=bpy.data.meshes.new('Seamless')
me.from_pydata([(-100,-100,-.005),(100,-100,-.005),(100,100,-.005),(-100,100,-.005)],[],[(0,1,2,3)])
me.materials.append(floor)
add('Seamless',me)
area('Softbox | key',(-3.25,-4.4,5.8),(0,0,1.1),4.1,490,'FFE1CD')
area('Softbox | fill',(4.3,-2.4,3.35),(0,0,.95),3.25,318,'FFE4D6')
area('Silk | edge',(-2.22,2.22,4.1),(0,0,1.2),2.3,383,'D9CCFF')
area('Silk | top',(2.36,1.02,4.88),(0,.21,1.31),2.1,232,'FFE8FC')
scene.render.engine='CYCLES'
scene.cycles.samples=7 if 'draft' in ARGS else 12
scene.cycles.use_denoising=True
scene.cycles.max_bounces=5
scene.cycles.diffuse_bounces=2
scene.cycles.glossy_bounces=2
scene.cycles.transparent_max_bounces=8
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGB'
scene.view_settings.view_transform='Standard'
scene.view_settings.exposure=-.39
scene.render.threads_mode='FIXED';scene.render.threads=6
def render(name,w,h):
    scene.render.resolution_x=w
    scene.render.resolution_y=h
    scene.render.filepath=str(OUT/(name+'.png'))
    bpy.ops.render.render(write_still=True)

h=hero.obj;m=bug.obj
h.location=(-1.095,0,0)
h.rotation_euler.z=.679
m.rotation_euler.z=-.858
m.location=(.53,.05,-.006)
m.scale=(1.49,)*3
shots(3.99,1.029,6.2)
scene.render.resolution_x=1800
scene.render.resolution_y=1080
if 'export' in ARGS:
    # Keep the five independent deformation channels editable from one root.
    for key in ('Arms','Shoulders','Chest','Back','Legs'):
        h[key]=0.0
        h.id_properties_ui(key).update(min=0.0,max=1.0,soft_min=0.0,soft_max=1.0)
    for o in h.children_recursive:
        if o.type=='MESH' and o.data.shape_keys:
            for k in o.data.shape_keys.key_blocks[1:]:
                drv=k.driver_add('value').driver
                drv.type='AVERAGE'
                v=drv.variables.new()
                v.name='growth';v.type='SINGLE_PROP'
                v.targets[0].id=h;v.targets[0].data_path='["'+k.name+'"]'
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active=h
    h.select_set(True)
    for a in bpy.context.screen.areas:
        if a.type=='VIEW_3D':
            a.spaces.active.region_3d.view_perspective='CAMERA'
            a.spaces.active.overlay.show_overlays=False
            a.spaces.active.shading.type='SOLID'
            a.spaces.active.shading.color_type='MATERIAL'
            a.spaces.active.shading.light='STUDIO'
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'Bulker-Sucker.blend'),compress=True)
if 'pair' in ARGS:
    render('Duo',*( (1000,600) if 'draft' in ARGS else (2000,1200) ))
if 'lineup' in ARGS:
    # Copies are render-only. The saved working scene contains the two originals.
    for o in h.children_recursive:
        if o.type=='MESH' and o.data.shape_keys:o.data.shape_keys.animation_data_clear()
    h.location=(-1.64,0,0);h.rotation_euler.z=0
    m.hide_render=True
    for child in m.children_recursive:child.hide_render=True
    clone(h,(-.06,0,0),.12,.5)
    clone(h,(1.58,0,0),.18,1)
    shots(5.04,1.027,3.7)
    render('Growth',*( (1080,514) if 'draft' in ARGS else (2100,1000) ))
    for c in list(bpy.data.collections):
        if c.name.startswith('Study'):c.hide_render=True
    clone(h,(0,0,0),-pi/2)
    clone(h,(1.64,0,0),pi)
    render('Bulker-views',*( (1080,514) if 'draft' in ARGS else (2100,1000) ))
    for c in list(bpy.data.collections):
        if c.name.startswith('Study'):c.hide_render=True
    groups['Bulker'].hide_render=True
    m.hide_render=False
    for child in m.children_recursive:child.hide_render=False
    m.scale=(1,)*3;m.location=(-1.69,.17,.017);m.rotation_euler.z=0
    clone(m,(0,0,0),-pi/2)
    dorsal=clone(m,(1.689,.33,.822))
    dorsal.scale=(.872,)*3
    def frame(u,v):
        x=V(u).normalized()
        n=x.cross(V(v)).normalized()
        return Matrix((x,n.cross(x),n)).transposed()
    for w in dorsal.children:
        if not w.name.startswith('Wing.'):continue
        s=1 if w.name.startswith('Wing.L') else -1
        src=frame((1.469*s,2.942,1.63),(-.194*s,.09,1.4))
        dst=frame((3.25*s,1.5,.06),(-.5*s,1,0))
        w.rotation_euler=(dst@src.transposed()).to_euler()
    dorsal.rotation_euler=(Euler((math.radians(82),0,0)).to_matrix() @ Euler((0,0,pi)).to_matrix()).to_euler()
    shots(5.04,.794,8)
    render('Sucker-views',*( (1080,408) if 'draft' in ARGS else (2100,795) ))
