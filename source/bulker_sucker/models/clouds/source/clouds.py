"""Build three stylized sky meshes and the model study in Blender 3.6."""
import bpy, sys, json, struct
from pathlib import Path
from math import radians
from mathutils import Vector
from itertools import product
import numpy as np

DEST = Path(__file__).resolve().parents[1]
ARGS = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
draft = 'draft' in ARGS
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# Ellipsoid centres, radii and the width of each soft seam.
# The Y offsets form separate banks when seen from the street below.
forms = {
    'Cumulus': [
        (-.475,.15,.858, 1.14,1.05,1.173,.15),
        (.893,.256,.56, .881,.857,.871,.134),
        (-1.68,.052,.399, .76,.77,.791,.12),
        (1.84,.017,.199, .756,.712,.684,.144),
        (-2.425,-.125,.032, .587,.536,.535,.111),
        (2.49,.011,.042, .577,.498,.457,.132),
        (-.168,-.096,-.076, 2.525,.828,.509,.20),
        (.373,-.657,.151, .937,.684,.818,.155),
        (-.831,-.688,.007, .72,.553,.614,.15),
        (1.53,-.594,.023, .611,.567,.589,.134),
        (-1.423,.642,.065, .81,.632,.582,.17),
        (.59,.701,.108, .963,.626,.663,.19),
    ],
    'Breeze': [
        (.883,.06,.378, .837,.678,.839,.16),
        (-.151,.139,.127, .839,.62,.66,.15),
        (1.818,.027,.159, .66,.542,.574,.108),
        (2.434,.011,.019, .49,.376,.361,.119),
        (-.27,.025,-.078, 2.64,.623,.36,.146),
        (-1.26,.017,.136, .705,.485,.41,.11),
        (-2.085,.002,.015, .64,.363,.286,.087),
        (-2.816,.013,-.06, .546,.278,.196,.082),
        (.976,-.445,.031, .719,.466,.504,.134),
        (-.352,-.397,-.041, .881,.41,.396,.14),
        (.197,.469,.008, .932,.392,.451,.151),
    ],
    'Puff': [
        (-.234,.03,.369, .762,.724,.805,.158),
        (.662,.036,.118, .636,.604,.607,.121),
        (-1.019,-.079,.019, .521,.464,.486,.098),
        (.051,-.212,-.047, .893,.561,.437,.15),
        (.408,.403,.101, .543,.459,.467,.12),
    ]
}
budgets = dict(Cumulus=3712, Breeze=2440, Puff=1392)
def field(x,y,z,shapes):
    level = None
    for cx,cy,cz,a,b,c,k in shapes:
        d = (np.sqrt(((x-cx)/a)**2 + ((y-cy)/b)**2 + ((z-cz)/c)**2)-1)*min(a,b,c)
        if level is None:
            level=d
        else:
            h = np.maximum(0,k-np.abs(level-d))
            level = np.minimum(level,d)-.25*h*h/k
    return level

def surface(name):
    # Surface nets give one shared vertex per boundary cell, including the underside.
    shapes=forms[name]
    p=np.array(shapes)
    origin=(p[:,:3]-p[:,3:6]).min(0)-.21
    limit=(p[:,:3]+p[:,3:6]).max(0)+.21
    step = .037 if name!='Puff' else .029
    axes=[np.arange(a,b,step,dtype=np.float32) for a,b in zip(origin,limit)]
    s = field(*np.ix_(*axes),shapes)
    corner=np.array(list(product((0,1),repeat=3)))
    cell=[s[tuple(slice(c,c+n-1) for c,n in zip(t,s.shape))] for t in corner]
    idx=np.column_stack(np.nonzero((np.minimum.reduce(cell)<0)&(np.maximum.reduce(cell)>=0)))
    cells = tuple(idx.T)
    v=np.zeros(idx.shape)
    count=np.zeros((len(v),1))
    samples=[f[cells] for f in cell]
    for i,a in enumerate(corner):
        for j,b in enumerate(corner[i+1:],i+1):
            if abs(b-a).sum()!=1: continue
            cut=(samples[i]<0)!=(samples[j]<0)
            t=samples[i][cut]/(samples[i][cut]-samples[j][cut])
            v[cut]+=a+(b-a)*t[:,None]
            count[cut]+=1
    v=origin+(idx+v/count)*step
    key=np.full(s.shape,-1,dtype=np.int32)
    key[cells]=np.arange(len(v))
    quads=[]
    for axis in range(3):
        a,b=np.eye(3,dtype=int)[[(axis+1)%3,(axis+2)%3]]
        f0=np.take(s,range(s.shape[axis]-1),axis=axis)
        f1=np.take(s,range(1,s.shape[axis]),axis=axis)
        edges=np.column_stack(np.nonzero((f0<0)!=(f1<0)))
        q=np.column_stack([key[tuple((edges-offset).T)] for offset in (0,a,a+b,b)])
        flip=f0[tuple(edges.T)]>=0
        q[flip]=q[flip,::-1]
        quads.append(q)
    # Squeeze the base into a softly scalloped, low shelf.
    x,y,z=v.T
    z[:]=z+.265*.5*(np.sqrt(z*z+.037)-z)
    z+=.021*np.sin(1.9*x+.83*y)
    x+=.085*z
    v-=.5*(v.min(0)+v.max(0))
    return v,np.vstack(quads)

def link(col,name,data):
    item=bpy.data.objects.new(name,data)
    col.objects.link(item)
    return item
def collection(name):
    col=bpy.data.collections.new(name)
    scene.collection.children.link(col)
    return col

library=collection('Clouds | three silhouettes')
stage=collection('Morning light | camera and sky')
def make_cloud(name):
    v,q=surface(name)
    me=bpy.data.meshes.new(name)
    me.from_pydata(v.tolist(),[],q.tolist())
    obj=link(library,name,me)
    bpy.context.view_layer.objects.active=obj
    def apply(title,kind,**kwargs):
        mod=obj.modifiers.new(title,kind)
        for key,value in kwargs.items():setattr(mod,key,value)
        bpy.ops.object.modifier_apply(modifier=mod.name)
    apply('Melt seams','SMOOTH',factor=.69,iterations=5)
    apply('Game mesh','DECIMATE',ratio=min(1,budgets[name]/(2*len(q))),use_collapse_triangulate=True)
    apply('Finish curves','SMOOTH',factor=.235,iterations=2)
    me=obj.data
    me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),dtype=bool))
    me.update()
    me.calc_loop_triangles()
    pts=np.array([v.co[:] for v in me.vertices])
    normal=np.array([v.normal[:] for v in me.vertices])
    colors=daylight(pts,normal)
    attr=me.color_attributes.new(name='Morning',type='FLOAT_COLOR',domain='POINT')
    rgba=np.column_stack((colors,np.ones(len(colors)))).astype(np.float32)
    attr.data.foreach_set('color',rgba.ravel())
    me.materials.append(clay)
    obj['triangles']=len(me.loop_triangles)
    print(name,len(pts),'vertices,',len(me.loop_triangles),'triangles',flush=True)
    if not draft:
        export_glb(name,pts,normal,colors,[t.vertices[:] for t in me.loop_triangles])
    return obj

def linear(col):
    c=np.asarray(col,dtype=float)/255
    return np.where(c<.04045,c/12.92,((c+.055)/1.055)**2.4)
def smooth(a,b,x):
    t=np.clip((x-a)/(b-a),0,1)
    return t*t*(3-2*t)
def mix(a,b,t):
    return a+(b-a)*t[:,None]
def daylight(p,n):
    # A low-frequency, fixed morning palette. No tiled textures, transparency or noise.
    height=(p[:,2]-p[:,2].min())/np.ptp(p[:,2])
    light=np.array([-.58,-.34,.785])
    key=n@light
    # Approximate soft contact shade between lobes from nearby surface samples.
    weight=np.zeros(len(p))
    for first in range(0,len(p),96):
        region=slice(first,first+96)
        d=p[None,:,:]-p[region,None,:]
        r2=np.einsum('ijk,ijk->ij',d,d)+.0001
        cosine=np.maximum(0,np.einsum('ijk,ik->ij',d,n[region])/np.sqrt(r2))
        weight[region]=(cosine*np.exp(-r2/.48)).max(axis=1)
    t=.29*height + .29*(n[:,2]+1)/2 + .42*(key+1)/2
    t-=.34*weight
    rgb=mix(np.array([168.,193.,235.]),np.array([221.,235.,255.]),smooth(.028,.516,t))
    rgb=mix(rgb,np.array([255.,254.,249.]),smooth(.415,.877,t))
    rgb+=np.array([4.,2.,0.])*smooth(.62,1.,key)[:,None]
    rgb+=np.array([16.,9.,0.])*smooth(.50,1.,np.abs(n[:,0]))[:,None]*(1-height[:,None])
    # Bounce from the sky keeps the belly legible when looking straight up.
    bounce=(.54+.27*n[:,0]+.27*n[:,1]) * smooth(.2,1.,-n[:,2])
    rgb+=np.array([30.,26.,14.])*bounce[:,None]
    lower=smooth(.02,.7,-n[:,2])
    edge=smooth(.05,.9,-.58*n[:,0]-.72*n[:,1])
    rgb+=np.array([28.,22.,12.])*(edge*lower)[:,None]
    rgb-=np.array([30.,25.,12.])*(weight*(.48+lower))[:,None]
    return linear(np.minimum(rgb,255))

clay=bpy.data.materials.new('Porcelain white | painted daylight')
clay.use_nodes=True
clay.diffuse_color=(.87,.925,1,1)
tree=clay.node_tree
tree.nodes.clear()
output=tree.nodes.new('ShaderNodeOutputMaterial')
emission=tree.nodes.new('ShaderNodeEmission')
emission.location=(-200,0)
paint=tree.nodes.new('ShaderNodeVertexColor')
paint.layer_name='Morning'
paint.location=(-410,0)
tree.links.new(paint.outputs[0],emission.inputs[0])
tree.links.new(emission.outputs[0],output.inputs[0])

def export_glb(name,pts,normals,colors,tri):
    # One primitive and one unlit material so the game's sun cannot overexpose white.
    def yup(v):
        return (v[:,[0,2,1]]*np.array([1,1,-1])).astype('<f4')
    chunks=bytearray()
    views=[]
    access=[]
    def store(data,kind,component,**extra):
        size=data.nbytes
        views.append(dict(buffer=0,byteOffset=len(chunks),byteLength=size,
                          target=34963 if kind=='SCALAR' else 34962))
        chunks.extend(data.tobytes())
        chunks.extend(bytes((-size)%4))
        access.append(dict(bufferView=len(views)-1,componentType=component,
                           type=kind,count=len(data),**extra))
        return len(access)-1
    xyz=yup(pts)
    attributes=dict(POSITION=store(xyz,'VEC3',5126,min=xyz.min(0).tolist(),max=xyz.max(0).tolist()),
                    NORMAL=store(yup(normals),'VEC3',5126),
                    COLOR_0=store(np.rint(255*np.column_stack((colors,np.ones(len(pts))))).astype('u1'),
                                  'VEC4',5121,normalized=True))
    ix=store(np.asarray(tri,dtype='<u2').ravel(),'SCALAR',5123)
    mat=dict(name='Cloud daylight',pbrMetallicRoughness={'metallicFactor':0,'roughnessFactor':1},
             extensions={'KHR_materials_unlit':{}})
    meta=dict(asset={'version':'2.0','generator':'Bulker Sucker / cloud study'},
              extensionsUsed=['KHR_materials_unlit'],scene=0,scenes=[dict(nodes=[0])],
              nodes=[dict(name=name,mesh=0)],materials=[mat],
              meshes=[dict(name=name,primitives=[dict(attributes=attributes,material=0,indices=ix)])],
              buffers=[dict(byteLength=len(chunks))],bufferViews=views,accessors=access)
    js=json.dumps(meta,separators=(',',':')).encode('utf-8')
    js+=b' '*((-len(js))%4)
    (DEST/(name+'.glb')).write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(js)+len(chunks),len(js),b'JSON')
                                     +js+struct.pack('<I4s',len(chunks),b'BIN\0')+chunks)

clouds=[make_cloud(name) for name in forms]

# Orthographic presentation. Z is up, camera looks slightly upward from the street.
world=scene.world=bpy.data.worlds.new('Daylight')
world.use_nodes=True
bg=world.node_tree.nodes.get('Background')
bg.inputs[0].default_value=(*linear([199,225,248]),1)
bg.inputs[1].default_value=.8
back=bpy.data.meshes.new('Sky backdrop')
back.from_pydata([(-30,9,-30),(30,9,-30),(30,9,30),(-30,9,30)],[],[(0,1,2,3)])
sky=link(stage,'Sky | camera only',back)
sky.visible_shadow=False
sky.visible_diffuse=False
sky.visible_glossy=False
sky_mat=bpy.data.materials.new('Blue morning')
sky_mat.use_nodes=True
back.materials.append(sky_mat)
nt=sky_mat.node_tree
nt.nodes.clear()
tex=nt.nodes.new('ShaderNodeTexCoord')
sep=nt.nodes.new('ShaderNodeSeparateXYZ')
ramp=nt.nodes.new('ShaderNodeValToRGB')
ramp.color_ramp.interpolation='EASE'
def gradient(stops):
    colors=ramp.color_ramp.elements
    while len(colors)>2:colors.remove(colors[1])
    colors[0].color=(*linear(stops[0][1]),1)
    colors[-1].color=(*linear(stops[-1][1]),1)
    for t,c in stops[1:-1]:
        el=colors.new(t)
        el.color=(*linear(c),1)
gradient([(0,[205,232,248]),(.41,[128,199,247]),(1,[77,161,232])])
mat=nt.nodes.new('ShaderNodeEmission')
output=nt.nodes.new('ShaderNodeOutputMaterial')
for i,node in enumerate((tex,sep,ramp,mat,output)):
    node.location=(i*290-850,0)
for a,b in [(tex.outputs['Window'],sep.inputs[0]),(sep.outputs[1],ramp.inputs[0]),
            (ramp.outputs[0],mat.inputs[0]),(mat.outputs[0],output.inputs[0])]:nt.links.new(a,b)

camera=link(stage,'Sky study',bpy.data.cameras.new('Three clouds'))
camera.data.type='ORTHO'
scene.camera=camera
def shot(width):
    camera.data.ortho_scale=width
    camera.location=(0,-16,0)
    camera.rotation_euler=(radians(90),0,0)
def pose(obj,x,z,scale,turn=0,lift=0):
    obj.location=(x,0,z)
    obj.scale=(scale,)*3
    obj.rotation_euler=(radians(-lift),0,radians(turn))
    return obj
def lineup():
    shot(10.8)
    pose(clouds[0],-1.715,.68,.97,7,14)
    pose(clouds[1],1.688,-1.54,.907,-5,7)
    pose(clouds[2],3.24,1.22,.84,-14,12)
lineup()
scene.render.engine='CYCLES'
scene.cycles.samples=2 if draft else 8
scene.cycles.max_bounces=2
scene.cycles.use_denoising=False
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGB'
scene.render.resolution_percentage=100
scene.view_settings.view_transform='Standard'
scene.render.resolution_x=1920
scene.render.resolution_y=1080
def render(name,width,height):
    scene.render.resolution_x=width//2 if draft else width
    scene.render.resolution_y=height//2 if draft else height
    scene.render.filepath=str(Path('/tmp')/('cloud-'+name+'.png') if draft else DEST/(name+'.png'))
    bpy.ops.render.render(write_still=True)
if not draft:
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            space=area.spaces.active
            space.region_3d.view_perspective='CAMERA'
            space.overlay.show_overlays=False
            space.shading.type='SOLID'
            space.shading.light='FLAT'
            space.shading.color_type='VERTEX'
    sky.hide_set(True)
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(DEST/'Clouds.blend'),compress=True)
render('Clouds',1920,1080)

# Render a separate reference with the existing mosquito, without including it in the asset.
def copy_cloud(i,x,z,scale,turn,lift,depth=0):
    obj=link(stage,'Study | '+clouds[i].name,clouds[i].data)
    pose(obj,x,z,scale,turn,lift)
    obj.location.y=depth
    return obj
def angles():
    shot(14.4)
    views=[]
    for i,cloud in enumerate(clouds):
        f=(1.35,.99,1.32)[i]
        pose(cloud,-4.68,(2.51,-.26,-2.61)[i],f*(.49,.64,.93)[i])
        for x,turn,lift in [(0,42,23),(4.68,13,84)]:
            views.append(copy_cloud(i,x,cloud.location.z,cloud.scale.x,turn,lift))
    gradient([(0,[98,172,224]),(1,[98,172,224])])
    render('Views',2016,1160)
    for obj in views:obj.hide_render=True
def sky_study():
    shot(12.8)
    gradient([(0,[255,244,217]),(.14,[202,230,245]),(.55,[118,193,245]),(1,[88,171,237])])
    pose(clouds[0],-4.05,1.53,.821,-14,19)
    pose(clouds[1],4.38,2.52,.731,8,17)
    pose(clouds[2],4.44,-.42,.817,-25,28)
    for obj in clouds:obj.location.y=4
    for params in [(2,-3.32,.003,.248,31,22),(2,3.735,1.491,.21,-12,7),
                   (1,-4.19,-1.69,.573,-12,8),(1,2.77,-2.431,.494,173,8),
                   (0,6.12,-2.94,.627,12,8),(2,-.963,-2.366,.264,43,5),
                   (0,-5.94,-3.29,.545,161,3)]:
        copy_cloud(*params,depth=5.4)
    # Load a copy into memory only. Keep the original character file untouched.
    with bpy.data.libraries.load(str(DEST.parent/'Bulker-Sucker.blend'),link=False) as (src,loaded):
        loaded.collections=['Sucker']
    bug_collection=loaded.collections[0]
    scene.collection.children.link(bug_collection)
    mosquito=bug_collection.objects['SUCKER']
    mosquito.location=(-.05,-1,-1.58)
    mosquito.rotation_euler=(radians(-7),radians(-6),radians(-49))
    mosquito.scale=(3.17,)*3
    for obj in mosquito.children:
        if 'leg.' in obj.name:obj.rotation_euler.x=radians(15)
        if obj.name.startswith('Wing.'):
            obj.rotation_euler.x=radians(6)
            obj.rotation_euler.z=radians(-7 if obj.name.endswith('L') else 7)
    def area(name,center,size,power,color):
        data=bpy.data.lights.new(name,'AREA')
        data.shape='DISK';data.size=size;data.energy=power;data.color=linear(color)
        obj=link(stage,name,data)
        obj.location=center
        obj.rotation_euler=(Vector((0,-1,0))-obj.location).to_track_quat('-Z','Y').to_euler()
    area('Sun',(-6,-7,8),6,1220,[255,231,207])
    area('Bounce',(6,-4,2),5,525,[232,243,255])
    area('Edge',(-2,2.5,5),4,976,[255,247,210])
    scene.cycles.samples=5 if draft else 20
    scene.cycles.max_bounces=5
    scene.cycles.transparent_max_bounces=8
    scene.cycles.use_denoising=True
    render('Flight',1920,1080)
angles()
if (DEST.parent/'Bulker-Sucker.blend').is_file():
    sky_study()
