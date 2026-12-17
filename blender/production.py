"""Original local stylized character and set generator. Blender 4.2+ / 5.x.
Run headless with --python-exit-code 1 --python production.py -- job.json output-dir.
No network access, paid assets, external add-ons or CUDA required.
"""
import bpy, math, json, sys, os, random
from mathutils import Vector
from math import sin, cos, pi
cfg=json.load(open(sys.argv[sys.argv.index("--")+1],encoding="utf-8"))
out=sys.argv[sys.argv.index("--")+2]
os.makedirs(out,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene
for engine in ('BLENDER_EEVEE_NEXT','BLENDER_EEVEE'):
    try:
        scene.render.engine=engine
        break
    except TypeError: pass
if 'EEVEE' not in scene.render.engine: raise RuntimeError('Eevee unavailable')
scene.render.resolution_x=cfg['width'];scene.render.resolution_y=cfg['height'];scene.render.resolution_percentage=100
scene.render.fps=24;scene.render.image_settings.file_format='PNG';scene.render.film_transparent=False
# Production color pipeline: Standard preserves saturated cartoon pigments.
scene.world.use_nodes=True
bg=scene.world.node_tree.nodes.get('Background')
bg.inputs['Color'].default_value=(.16,.21,.29,1);bg.inputs['Strength'].default_value=.32
scene.view_settings.view_transform='Standard'
scene.view_settings.look='None'
scene.view_settings.exposure=-.35
scene.view_settings.gamma=1
if hasattr(scene,'eevee'):
    ee=scene.eevee
    for key,val in [('taa_render_samples',256),('taa_samples',256),('use_raytracing',True),('shadow_pool_size','1024')]:
        if hasattr(ee,key):
            try:setattr(ee,key,val)
            except (TypeError,ValueError):pass
# Highest quality default: physically traced lighting, HIP on supported AMD cards.
# CPU is a valid slower fallback, not a switch to lower-quality rendering.
if cfg.get('qualityMode','cinema')=='cinema':
    scene.render.engine='CYCLES'
    scene.cycles.samples=192
    scene.cycles.use_adaptive_sampling=True
    scene.cycles.adaptive_threshold=.012
    scene.cycles.use_denoising=True
    scene.cycles.max_bounces=10
    scene.cycles.diffuse_bounces=4
    scene.cycles.glossy_bounces=4
    scene.cycles.transmission_bounces=6
    scene.cycles.device='CPU'
    try:
        prefs=bpy.context.preferences.addons['cycles'].preferences
        prefs.compute_device_type='HIP';prefs.get_devices()
        enabled=False
        for device in prefs.devices:
            device.use=(device.type=='HIP')
            enabled=enabled or device.use
        if enabled:scene.cycles.device='GPU'
    except Exception as ex:print('HIP unavailable; preserving Cycles quality on CPU:',ex,flush=True)
    print('NEXUS_ENGINE Cycles '+scene.cycles.device+' / 192 samples',flush=True)
else:print('NEXUS_ENGINE Eevee high quality',flush=True)
M={}
def material(name,hex,rough=.48):
    m=bpy.data.materials.new(name);m.diffuse_color=tuple(((int(hex[i:i+2],16)/255+.055)/1.055)**2.4 if int(hex[i:i+2],16)/255>.04045 else int(hex[i:i+2],16)/255/12.92 for i in (0,2,4))+(1,)
    m.use_nodes=True;n=m.node_tree.nodes.get('Principled BSDF');n.inputs['Base Color'].default_value=m.diffuse_color;n.inputs['Roughness'].default_value=rough
    if 'Specular IOR Level' in n.inputs:n.inputs['Specular IOR Level'].default_value=.25
    if name=='sky':
        # Emissive sky avoids grey, underlit backdrop; no direct emission on characters.
        n.inputs['Emission Color'].default_value=m.diffuse_color;n.inputs['Emission Strength'].default_value=.75
    if name in ('grass','leaf','lime','trunk','mane'):
        tex=m.node_tree.nodes.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=28 if name=='grass' else 12;tex.inputs['Detail'].default_value=3
        bump=m.node_tree.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.13;bump.inputs['Distance'].default_value=.035
        m.node_tree.links.new(tex.outputs['Fac'],bump.inputs['Height']);m.node_tree.links.new(bump.outputs['Normal'],n.inputs['Normal'])
    M[name]=m;return m
for name,col in [('gold','FFAA08'),('mane','C64B08'),('mane2','F07507'),('cream','FFDB92'),('white','FAFAFF'),('pink','F64D91'),('navy','21132E'),('brown','532408'),('blue','087FD5'),('iris','824107'),('teal','009C85'),('rose','E92179'),('grass','269E21'),('leaf','05782E'),('lime','62B71D'),('trunk','8A4319'),('sky','168DFF'),('water','008FCC'),('red','F01936'),('yellow','FFCD00'),('purple','8530E3'),('wood','B56B31'),('stone','DFCBA2'),('cloud','FFFFFF'),('night','303878')]:material(name,col)
def apply(o,m):
    o.data.materials.append(M[m]);return o
def smooth(o):
    for p in o.data.polygons:p.use_smooth=True
    return o
def group(name,loc=(0,0,0),parent=None):
    o=bpy.data.objects.new(name,None);scene.collection.objects.link(o);o.parent=parent;o.location=loc;return o
def ell(name,loc,scale,m,parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32)
    o=bpy.context.object;o.name=name;o.parent=parent;o.location=loc;o.scale=scale;return apply(smooth(o),m)
def box(name,loc,scale,m,parent=None,bevel=.12):
    bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.name=name;o.parent=parent;o.location=loc;o.dimensions=scale
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bevel:
        b=o.modifiers.new('Rounded edges','BEVEL');b.width=bevel;b.segments=3
        o.modifiers.new('Soft normals','WEIGHTED_NORMAL')
    return apply(o,m)
def limb(name,a,b,w,m,parent=None):
    a,b=Vector(a),Vector(b);v=b-a;o=ell(name,(a+b)/2,(w,w,v.length/2+w*.5),m,parent);o.rotation_euler=v.to_track_quat('Z','Y').to_euler();return o
def tube(name,points,r,m,parent=None):
    c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.resolution_u=12;c.bevel_depth=r;c.bevel_resolution=4
    sp=c.splines.new('BEZIER');sp.bezier_points.add(len(points)-1)
    for p,co in zip(sp.bezier_points,points):p.co=co;p.handle_left_type='AUTO';p.handle_right_type='AUTO'
    o=bpy.data.objects.new(name,c);scene.collection.objects.link(o);o.parent=parent;return apply(o,m)
def skin(name,parts,parent,m):
    # Fuse sculpted volumes into a continuous surface, then smooth the remeshed silhouette.
    bpy.ops.object.select_all(action='DESELECT')
    for o in parts:o.select_set(True)
    bpy.context.view_layer.objects.active=parts[0];bpy.ops.object.join()
    o=bpy.context.object;o.name=name
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    mod=o.modifiers.new('Organic sculpt union','REMESH');mod.mode='VOXEL';mod.voxel_size=.022
    bpy.ops.object.modifier_apply(modifier=mod.name)
    sm=o.modifiers.new('Sculpt polish','SMOOTH');sm.factor=1.0;sm.iterations=7;bpy.ops.object.modifier_apply(modifier=sm.name)
    o.data.materials.clear();o.data.materials.append(M[m]);smooth(o);return o
def detail_mesh(name,verts,faces,m,parent):
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
    obj=bpy.data.objects.new(name,mesh);scene.collection.objects.link(obj);obj.parent=parent
    return apply(smooth(obj),m)
def tuft(name,base,direction,length,width,m,parent):
    # Tapered curved sculpted lock, rather than a row of disconnected spheres.
    a=Vector(base);d=Vector(direction).normalized();side=d.cross(Vector((0,1,0))).normalized();front=d.cross(side).normalized()
    verts=[];faces=[]
    for j in range(9):
        t=j/8;center=a+d*length*t+Vector((0,-.08*sin(pi*t),.06*t*t));r=width*(.75+.55*sin(pi*t))*(1-t)**.65+.003
        for k in range(12):
            angle=k*pi/6;verts.append(tuple(center+side*r*cos(angle)+front*r*.62*sin(angle)))
    for j in range(8):
        for k in range(12):faces.append((j*12+k,j*12+(k+1)%12,(j+1)*12+(k+1)%12,(j+1)*12+k))
    faces.extend([tuple(reversed(range(12))),tuple(range(96,108))])
    return detail_mesh(name,verts,faces,m,parent)
def fur_strokes(name,parent,center,radii,material_name,count,seed):
    # Batched small surface-following tapered fur curves; no external particle addon.
    rng=random.Random(seed);c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.resolution_u=2;c.bevel_depth=.0023;c.bevel_resolution=1
    for i in range(count):
        a=rng.uniform(0,2*pi);z=rng.uniform(-.95,.95);r=math.sqrt(1-z*z);n=Vector((r*cos(a),r*sin(a),z))
        if n.y<-.45 and abs(n.x)<.8:continue
        pt=Vector(center)+Vector(tuple(n[j]*radii[j] for j in range(3)));length=rng.uniform(.018,.043)
        sp=c.splines.new('POLY');sp.points.add(2)
        for j,q in enumerate([pt,pt+n*length*.65+Vector((0,0,-length*.18)),pt+n*length+Vector((0,0,-length*.5))]):
            sp.points[j].co=(*q,1);sp.points[j].radius=1-j*.42
    obj=bpy.data.objects.new(name,c);scene.collection.objects.link(obj);obj.parent=parent;apply(obj,material_name)
def character(rabbit,x):
    name='Pip' if rabbit else 'Lio';fur='white' if rabbit else 'gold';cream='white' if rabbit else 'cream'
    root=group(name,(x,0,0));body=group(name+' body',(0,0,.82),root)
    skin(name+' sculpted torso',[ell('torso',(0,0,0),(.49,.36,.65),fur,body),ell('neck',(0,0,.43),(.30,.29,.34),fur,body)],body,fur)
    ell('belly',(0,-.30,-.04),(.33,.10,.43),cream,body)
    sc='rose' if rabbit else 'teal'
    ell('scarf',(0,0,.43),(.42,.33,.09),sc,body)
    ell('scarf knot',(.18,-.32,.39),(.14,.11,.13),sc,body)
    tuft('scarf fabric end',(.18,-.34,.35),(.35,-.05,-1),.33,.10,sc,body)
    head=group(name+' head',(0,0,1.85),root)
    if not rabbit:
        locks=[]
        for i in range(16):
            a=i*2*pi/16;locks.append(ell('mane lock',(.60*cos(a),.06,.55*sin(a)),(.30,.30,.31),'mane',head))
        locks.append(ell('mane core',(0,.14,0),(.74,.38,.68),'mane',head));skin('Continuous sculpted mane',locks,head,'mane')
        for ring in range(2):
            for i in range(15):
                a=(i+ring*.5)*2*pi/15
                tuft('Swept mane lock',(.42*cos(a),-.19+ring*.22,.40*sin(a)),(cos(a),.10,sin(a)),.35+ring*.09,.125,'mane2' if i%3==0 else 'mane',head)
        fur_strokes('Mane fine detail',head,(0,.13,0),(.76,.39,.70),'mane2',1300,17)
    skin(name+' sculpted face',[ell('head',(0,-.03,0),(.62,.46,.57),fur,head),ell('cheek L',(-.30,-.25,-.18),(.30,.28,.28),fur,head),ell('cheek R',(.30,-.25,-.18),(.30,.28,.28),fur,head)],head,fur)
    fur_strokes('Fine velvet coat',body,(0,0,0),(.49,.36,.65),fur,1800,30 if rabbit else 31)
    fur_strokes('Soft cheek fur',head,(0,-.03,0),(.62,.46,.57),fur,850,37 if rabbit else 38)
    ears=[];eyes=[];brows=[]
    for k in (-1,1):
        ear=group('ear '+str(k),(k*(.32 if rabbit else .52),0,.44),head)
        h=.49 if rabbit else .22
        ell('ear fur',(0,0,h*.58),(.18 if rabbit else .24,.15,h),fur,ear)
        ell('ear lining',(0,-.13,h*.58),(.11 if rabbit else .15,.047,h*.71),'pink',ear);ear.rotation_euler.y=k*(.18 if rabbit else .29);ears.append(ear)
        eye=group('Eye assembly',(k*.235,-.432,.13),head);eyes.append(eye)
        ell('eye white',(0,0,0),(.195,.10,.224),'cloud',eye)
        ell('iris',(0,-.088,0),(.126,.047,.155),'blue' if rabbit else 'iris',eye)
        ell('pupil',(0,-.124,0),(.079,.025,.107),'navy',eye)
        ell('eye reflection',(-.035,-.145,.05),(.034,.012,.042),'cloud',eye)
        ell('small catchlight',(.035,-.145,-.055),(.013,.008,.016),'cloud',eye)
        brow=tube('expressive brow',[(k*.235-.13,-.43,.37),(k*.235,-.47,.405),(k*.235+.13,-.43,.37)],.025,'brown' if not rabbit else 'navy',head);brows.append(brow)
        ell('blush',(k*.43,-.405,-.09),(.105,.028,.053),'pink',head)
    mouth=ell('animated mouth',(0,-.505,-.30),(.17,.068,.045),'navy',head)
    tongue=ell('tongue',(0,-.565,-.32),(.084,.023,.023),'pink',head)
    for k in (-1,1):ell('muzzle',(k*.13,-.448,-.17),(.21,.17,.14),cream,head)
    ell('nose',(0,-.60,-.105),(.12,.071,.082),'pink' if rabbit else 'brown',head)
    if rabbit:
        for k in (-1,1):box('little tooth',(k*.042,-.57,-.23),(.07,.04,.09),'cloud',head,.018)
    arms=[];legs=[]
    for k in (-1,1):
        shoulder=group('arm '+str(k),(k*.36,0,.99),root)
        skin('soft arm',[ell('upper',(k*.12,0,-.16),(.14,.15,.26),fur,shoulder),ell('forearm',(k*.24,-.035,-.34),(.145,.14,.22),fur,shoulder)],shoulder,fur)
        ell('paw',(k*.28,-.04,-.48),(.17,.16,.18),cream,shoulder)
        for j in (-1,0,1):ell('paw digit',(k*.28+j*.078,-.09,-.53),(.056,.075,.09),cream,shoulder)
        arms.append(shoulder)
        hip=group('hip '+str(k),(k*.23,0,.48),root);ell('leg',(0,0,-.14),(.20,.19,.25),fur,hip);ell('foot',(0,-.13,-.32),(.25,.31,.15),fur,hip);legs.append(hip)
    if rabbit:ell('cotton tail',(0,.37,.65),(.23,.23,.23),'white',root)
    else:
        tube('curved tail',[(0,.28,.62),(.42,.48,.35),(.64,.4,.65)],.075,'gold',root);ell('tail tuft',(.64,.4,.65),(.14,.12,.18),'mane',root)
    return dict(root=root,head=head,body=body,mouth=mouth,tongue=tongue,arms=arms,legs=legs,ears=ears,eyes=eyes,brows=brows,base_x=x)
lio=character(False,-1.36);pip=character(True,1.36)
# Camera and three-point studio lighting.
def aim(o,at):o.rotation_euler=(Vector(at)-o.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(0,-9.7,3.15));cam=bpy.context.object;aim(cam,(0,0,1.65));cam.data.lens=43;scene.camera=cam
def light(name,loc,power,size,color):
    d=bpy.data.lights.new(name,'AREA');d.energy=power;d.shape='DISK';d.size=size;d.color=color;o=bpy.data.objects.new(name,d);scene.collection.objects.link(o);o.location=loc;aim(o,(0,0,1));return o
light('Warm key',(-4,-4,6),1000,3.5,(1,.95,.85));light('Cool fill',(4,-3,4),320,4,(.86,.94,1));light('Golden rim',(0,4,5),850,3,(1,.91,.74))
worlds={}
def garden_detail(g,name):
    rng=random.Random(156+sum(map(ord,name)))
    # Curved pathway with individual irregular stone slabs and planted borders.
    for i in range(12):
        y=.9+i*.43;x=.42*sin(i*.55)
        o=ell('Rounded stepping stone',(x,y,.018),(.46+rng.random()*.12,.24,.047),'stone',g);o.rotation_euler.z=rng.uniform(-.4,.4)
    for i in range(32):
        x=rng.choice([-1,1])*rng.uniform(2.5,5.5);y=rng.uniform(-1.6,5)
        if name in ('wildlife','counting') and abs(x)<2.9 and 1.7<y<4.4:continue
        o=ell('Garden rock',(x,y,.08),(rng.uniform(.12,.32),.22,.13),'stone',g);o.rotation_euler.z=rng.uniform(0,pi)
        for j in range(3):
            a=j*2.1;tuft('Blade of grass',(x+.17*cos(a),y+.17*sin(a),0),(.20*cos(a),.20*sin(a),1),rng.uniform(.13,.33),.027,'leaf',g)
    for i in range(5):
        x=-6+i*3
        for j in range(4):ell('Layered cotton cloud',(x+j*.42,8,4.5+.19*sin(j)),(.52,.30,.29),'cloud',g)
    if name in ('wildlife','counting','garden','friendship'):
        # Small arched wooden bridge behind the main stage.
        for i in range(11):
            x=2.3+i*.16;z=.35+.34*sin(pi*i/10);box('Bridge board',(x,4,z),(.17,.86,.10),'wood',g,.025)
        for side in (-1,1):
            y=4+side*.43
            tube('Curved bridge rail',[(2.3+i*.16,y,.74+.34*sin(pi*i/10)) for i in range(11)],.043,'trunk',g)
            for i in (0,3,7,10):
                x=2.3+i*.16;z=.35+.34*sin(pi*i/10);limb('Bridge post',(x,y,z),(x,y,z+.39),.045,'trunk',g)
    if name in ('wildlife','counting'):
        for i in range(7):
            a=i*2*pi/7
            ell('Lily pad',(1.85*cos(a),3+.85*sin(a),.076),(.23,.17,.015),'leaf',g)
            if i%2==0:ell('Water lily',(1.85*cos(a),3+.85*sin(a),.13),(.095,.08,.065),'pink',g)
    if name=='friendship':
        box('Bench seat',(-3.4,3.2,.58),(1.7,.55,.13),'wood',g,.06);box('Bench back',(-3.4,3.52,.99),(1.7,.12,.52),'wood',g,.05)
        for x in (-4,-2.8):box('Bench leg',(x,3.2,.27),(.15,.45,.54),'trunk',g,.04)
def world(name):
    g=group('Set '+name)
    indoor=name in ('bathroom','bedroom','playroom','greenhouse')
    box('floor',(0,1,-.12),(30,24,.22),'wood' if indoor else 'grass',g,.04)
    if indoor:
        box('wall',(0,5,3),(18,.25,6),'night' if name=='bedroom' else 'cream',g,.12)
        box('window frame',(-3,4.79,3),(2.5,.2,2.1),'wood',g,.12);box('sky window',(-3,4.65,3),(2.12,.12,1.73),'night' if name=='bedroom' else 'sky',g,.08)
        box('window cross',(-3,4.55,3),(.08,.09,1.7),'white',g,.02)
        if name=='bedroom':
            box('bed',(3,3,.45),(2.4,2.2,.8),'purple',g,.22);box('blanket',(3,2.75,.9),(2.3,1.8,.18),'rose',g,.10);box('pillow',(3,3.55,1),(1.65,.65,.25),'white',g,.15)
        elif name=='bathroom':
            box('sink cabinet',(3.3,3,.6),(1.5,.9,1.2),'teal',g,.12);ell('basin',(3.3,3,1.22),(.8,.52,.14),'white',g);tube('tap',[(3.3,3.35,1.25),(3.3,3.35,1.62),(3.3,3.05,1.62)],.06,'stone',g)
        else:
            for j in range(3):box('shelf',(3.4,3.7,.55+j*.75),(2,.7,.12),'wood',g,.035)
            for j in range(6):ell('toy',(2.85+(j%2)*.85,3.55,.84+(j//2)*.75),(.24,.23,.23),['red','blue','yellow'][j%3],g)
    else:
        box('sky backdrop',(0,10,5),(30,.3,12),'sky',g,.03)
        for i in range(5):ell('rolling hill',(-9+i*4.5,7,-.4),(4,2.8,2.3),'lime' if i%2 else 'grass',g)
        for i,x in enumerate((-5.1,-3.9,3.9,5.1)):
            y=3+i%2;tube('Curved tree trunk',[(x,y,0),(x+.12,y,1.1),(x-.08,y,2.25)],.23,'trunk',g)
            for k in (-1,1):tube('Tree branch',[(x,y,1.35),(x+k*.35,y,1.85),(x+k*.62,y,2.30)],.10,'trunk',g)
            for j in range(5):
                a=j*2*pi/5;ell('tree canopy',(x+.55*cos(a),y+.4*sin(a),2.5+.30*sin(a)),(.73,.65,.69),'leaf' if j%2 else 'lime',g)
                if name=='orchard':ell('apple',(x+.62*cos(a),y-.55,2.48+.46*sin(a)),(.13,.12,.14),'red',g)
        for i in range(22):
            x=(-1 if i%2 else 1)*(2.8+(i%6)*.36);y=-.6+(i//6)*.8;h=.28+.06*(i%3)
            limb('flower stem',(x,y,0),(x,y,h),.026,'leaf',g)
            for j in range(5):
                a=j*2*pi/5;ell('petal',(x+.09*cos(a),y-.025,h+.09*sin(a)),(.07,.043,.07),['red','yellow','purple'][i%3],g)
            ell('flower center',(x,y-.068,h),(.065,.04,.065),'yellow',g)
        if name in ('wildlife','counting'):ell('pond',(0,3,.012),(2.7,1.3,.055),'water',g)
        if name=='playground':
            b=box('slide',(3.4,3,1.05),(.78,2.1,.16),'red',g,.06);b.rotation_euler.x=.55;box('slide support',(3.4,3.8,.75),(.7,.65,1.5),'blue',g)
        garden_detail(g,name)
    if indoor:
        for i in range(5):box('Floorboard seam',(-4+i*2,0,.004),(.025,9,.006),'trunk',g,.001)
        for k in (-1,1):
            box('Window curtain',(-3+k*1.26,4.48,3),(.34,.13,2.25),'rose' if name=='bedroom' else 'teal',g,.08)
        if name=='greenhouse':
            for i in range(4):
                x=2.65+i*.44;ell('Terracotta planter',(x,2.8,.31),(.22,.21,.31),'trunk',g)
                for j in range(5):tuft('Growing plant',(x,2.8,.5),(.6*cos(j*1.25),.6*sin(j*1.25),1),.55,.09,'leaf',g)
    return g
for name in set([s.get('world') or cfg.get('world','garden') for s in cfg['scenes']]):worlds[name]=world(name)
def visible(g,v):
    g.hide_render=not v
    for o in g.children_recursive:o.hide_render=not v
props={}
def prop(name,build):
    g=group('Prop '+name);build(g);props[name]=g;return g
def plane(g):
    ell('fuselage',(0,0,0),(.66,.16,.18),'white',g);ell('nose',(.57,0,0),(.16,.16,.17),'red',g);ell('wing',(0,0,-.025),(.23,.61,.05),'blue',g);ell('tail fin',(-.49,0,.14),(.13,.05,.24),'yellow',g)
    for i in range(3):ell('window',(-.25+i*.18,-.15,.035),(.052,.022,.061),'blue',g)
def fish(g):
    ell('fish',(0,0,0),(.29,.14,.18),'gold',g);ell('tail',(-.31,0,0),(.14,.05,.17),'yellow',g);ell('eye',(.16,-.12,.055),(.043,.025,.045),'navy',g)
def frog(g):
    ell('frog body',(0,0,0),(.36,.26,.23),'leaf',g)
    for k in (-1,1):
        ell('eye',(k*.2,-.06,.21),(.12,.11,.12),'lime',g);ell('pupil',(k*.2,-.155,.21),(.045,.023,.06),'navy',g);ell('foot',(k*.29,-.12,-.13),(.19,.18,.07),'leaf',g)
def butterfly(g):
    ell('body',(0,0,0),(.045,.05,.20),'navy',g)
    for k in (-1,1):
        ell('wing',(k*.19,0,.08),(.22,.045,.19),'purple',g);ell('wing',(k*.15,0,-.12),(.17,.045,.13),'pink',g)
prop('plane',plane);prop('fish',fish);prop('frog',frog);prop('butterfly',butterfly)
for name,col in [('apple','red'),('orange','gold'),('circle','blue'),('sun','yellow'),('moon','cream'),('water','blue'),('balloons','rose'),('bubbles','sky'),('hearts','pink'),('stars','yellow'),('seed','brown'),('leaves','leaf'),('flowers','purple'),('rainbow','rose'),('banana','yellow'),('grapes','purple'),('duck','yellow'),('birds','white'),('shapes','blue'),('square','yellow'),('triangle','lime')]:
    def build(g,name=name,col=col):
        if name=='square':box('square',(0,0,0),(.65,.2,.65),col,g,.07)
        elif name=='triangle':
            bpy.ops.mesh.primitive_cone_add(vertices=3,radius1=.45,depth=.65);o=bpy.context.object;o.parent=g;o.location=(0,0,0);apply(o,col)
        elif name=='banana':tube('banana', [(-.42,0,.12),(-.22,0,-.16),(0,0,-.22),(.24,0,-.14),(.40,0,.12)],.12,col,g)
        elif name=='grapes':
            for j in range(8):ell('grape',((j%3-1)*.20,0,.27-(j//3)*.20),(.135,.13,.14),col,g)
        elif name=='duck':
            for j in range(3):
                d=group('duck '+str(j),((j-1)*.48,0,0),g);ell('body',(0,0,0),(.21,.18,.15),col,d);ell('head',(.10,0,.16),(.13,.12,.13),col,d);ell('beak',(.23,-.015,.12),(.095,.08,.043),'gold',d);ell('eye',(.14,-.105,.2),(.027,.017,.032),'navy',d)
        elif name=='rainbow':
            for j,c in enumerate(['red','gold','yellow','leaf','blue','purple']):tube('rainbow stripe',[(cos(i*pi/16)*(.83-j*.10),0,sin(i*pi/16)*(.83-j*.10)) for i in range(17)],.055,c,g)
        elif name=='hearts':
            for k in (-1,1):ell('heart lobe',(k*.13,0,.12),(.19,.10,.20),col,g)
            ell('heart base',(0,0,-.08),(.21,.10,.24),col,g)
        elif name in ('balloons','bubbles'):
            for j in range(3):ell('balloon',((j-1)*.45,0,0),(.19,.16,.25),['red','yellow','blue'][j],g)
        else:ell(name,(0,0,0),(.34,.18,.34),col,g)
    prop(name,build)
# Captions are added in screen space by FFmpeg after rendering. No light or material can wash them out.
def pose(ch,t,local,dur,action,mouth,clap,speaking,look_at,viseme=None):
    w=min(1,max(0,local/.45),max(0,(dur-local)/.45));w=w*w*(3-2*w)
    jump=abs(sin(local*2.5))*.25*w if action=='jump' else 0
    walk=sin(local*3.2)*w if action=='walk' else 0
    ch['root'].location.z=jump;ch['root'].location.x=ch['base_x']+.26*sin(local*1.15)*w if action=='walk' else ch['base_x'];ch['root'].rotation_euler.z=.045*sin(t*.9)+look_at*.12
    ch['head'].rotation_euler=(.035*sin(t*1.4)+(.06*sin(local*2.5)*w if speaking else 0),.04*sin(t*1.1),.045*sin(t*1.7)+look_at*.19)
    phase=(t+(1.3 if ch['base_x']>0 else 0))%4.7;blink=max(.08,min(1,abs(phase-2.3)/.12))
    for eye in ch['eyes']:eye.scale.z=blink
    for brow in ch['brows']:brow.location.z=.025*sin(local*3)*w if speaking else 0
    ch['body'].scale.z=1+.014*sin(t*2);ch['mouth'].scale.z=.025+mouth*.11;ch['mouth'].scale.x=.17*(1-.28*mouth);ch['tongue'].scale.z=.012+mouth*.038
    if viseme:
        shapes={'A':(.12,.018),'B':(.15,.036),'C':(.17,.080),'D':(.16,.125),'E':(.12,.075),'F':(.087,.065),'G':(.13,.035),'H':(.16,.060),'X':(.14,.018)}
        ch['mouth'].scale.x,ch['mouth'].scale.z=shapes.get(viseme,(.15,.045))
    for i,k in enumerate((-1,1)):
        arm=ch['arms'][i];arm.rotation_euler=(0,k*.12*walk,0)
        if action=='wave' and k==1:arm.rotation_euler.y=-1.55*w;arm.rotation_euler.x=.22*sin(local*5)*w
        elif action in ('clap','wash'):arm.rotation_euler.x=-.9*w;arm.rotation_euler.z=k*(.5+.32*clap)*w
        ch['legs'][i].rotation_euler.x=k*walk*.37
        ch['ears'][i].rotation_euler.y=k*(.18+.025*sin(t*2))
scenes=cfg['scenes'];idx=0;lastworld=None
for frame in range(cfg['frames']):
    while idx<len(scenes)-1 and frame>=scenes[idx]['end']:idx+=1
    s=scenes[idx];t=frame/24;local=(frame-s['start'])/24;dur=(s['end']-s['start'])/24;w=s.get('world') or cfg.get('world','garden')
    if w!=lastworld:
        for name,g in worlds.items():visible(g,name==w)
        lastworld=w
    e=s.get('effect','');action=s.get('action','idle');mouth=s['mouth'][frame-s['start']];clap=max([0]+[max(0,1-abs(local-q['at'])/.19) for q in s.get('cues',[]) if q['type']=='clap'])
    v=s.get('visemes',[]);viseme=v[frame-s['start']] if len(v)>frame-s['start'] else None
    pose(lio,t,local,dur,action if s['speaker']=='Lio' or action in ('clap','wash') else 'idle',mouth if s['speaker']=='Lio' else 0,clap,s['speaker']=='Lio',-.50 if s['speaker']=='Pip' else 0,viseme if s['speaker']=='Lio' else None)
    pose(pip,t,local,dur,action if s['speaker']=='Pip' or action in ('clap','wash') else 'idle',mouth if s['speaker']=='Pip' else 0,clap,s['speaker']=='Pip',.50 if s['speaker']=='Lio' else 0,viseme if s['speaker']=='Pip' else None)
    for name,g in props.items():visible(g,False)
    if w not in ('bathroom','bedroom','playroom','greenhouse'):
        g=props['plane'];visible(g,True);g.location=(-6+(t%20)*.6,4,3.65)
    if e in props:
        g=props[e];visible(g,True);g.location=(0,.10,2.1+.06*sin(local*2))
        if e=='fish':g.location=(.5*sin(local*2),1,.35+.7*abs(sin(local*2.2)))
        if e=='frog':g.location=(0,-.12,.2+.5*abs(sin(local*2.2)))
        if e=='butterfly':g.location=(.35*sin(local*1.7),.1,2.55+.1*sin(local*3));g.rotation_euler.z=.35*sin(local*6)
        if e=='duck':
            count=int(s.get('label','3')) if s.get('label') in ('1','2','3') else 3
            for j,d in enumerate(g.children):visible(d,j<count)
        if e in ('bubbles','balloons'):
            for j,d in enumerate(g.children):d.hide_render=any(q['type']=='pop' and local>=q['at'] for q in s.get('cues',[])[j:j+1])
    if e=='airplane':visible(props['plane'],True)
    # Deliberate establishing shots and gentle speaker-focused dolly movement.
    u=max(0,min(1,local/max(.01,dur)));ease=sin(pi*u)**2
    speaker_x=-1.36 if s['speaker']=='Lio' else 1.36
    focus=0 if e in ('duck','frog','fish','rainbow','airplane','shapes') or action in ('clap','jump') else .48*speaker_x*ease
    cam.location=(.26*sin(t*.16)+focus*.45,-9.7+.65*ease,3.15+.12*sin(t*.23))
    aim(cam,(focus,0,1.66));cam.data.lens=43+2.5*ease
    scene.render.filepath=os.path.join(out,'frame_%06d.png'%frame)
    bpy.context.view_layer.update();bpy.ops.render.render(write_still=True)
    print('NEXUS_FRAME %d %d'%(frame+1,cfg['frames']),flush=True)
