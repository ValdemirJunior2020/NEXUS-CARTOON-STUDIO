"""Actual geometry, lighting and camera animation; Blender 4.2+."""
import bpy, math, random, sys, json, wave, struct, os
from mathutils import Vector
from pathlib import Path
args=sys.argv[sys.argv.index('--')+1:]
out=Path(args[0])
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene
engines = {item.identifier for item in scene.render.bl_rna.properties['engine'].enum_items}
scene.render.engine = 'BLENDER_EEVEE' if 'BLENDER_EEVEE' in engines else 'BLENDER_EEVEE_NEXT'
scene.render.resolution_x=854
scene.render.resolution_y=480
scene.render.resolution_percentage=100
scene.render.fps=24
scene.frame_start=1
scene.frame_end=240
scene.render.image_settings.file_format='PNG'
scene.render.filepath=str(out/'frame_')
scene.view_settings.view_transform='AgX'
random.seed(22)
def mat(name,c,rough=.55):
 m=bpy.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=rough
 return m
gold=mat('Honey velvet',(.86,.43,.09));cream=mat('Vanilla',(.99,.79,.46));mane=mat('Caramel',(.49,.19,.055));white=mat('Lavender snow',(.83,.79,.96));pink=mat('Rose',(.95,.38,.53));black=mat('Eyes',(.035,.018,.025),.18);iris=mat('Amber',(.32,.13,.035),.25);blue=mat('Blue iris',(.07,.35,.49),.25);shine=mat('Eye white',(.99,.99,.99),.2);mouth=mat('Mouth',(.15,.035,.06));leaf=mat('Leaf',(.17,.44,.13));leaf2=mat('Lime',(.36,.64,.18));wood=mat('Bark',(.34,.17,.07));ground=mat('Meadow',(.28,.52,.15));pathmat=mat('Sand',(.74,.53,.27));petals=[mat('Flower'+str(i),col) for i,col in enumerate([(.95,.16,.29),(.99,.65,.10),(.55,.24,.81),(.25,.65,.90)])]
def parent_local(o,p):
 if p:o.parent=p
 return o
def ball(name,loc,scale,material,parent=None):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=16,location=loc)
 o=bpy.context.object;o.name=name;o.scale=scale;o.data.materials.append(material)
 for f in o.data.polygons:f.use_smooth=True
 return parent_local(o,parent)
def empty(name,loc,parent=None):
 o=bpy.data.objects.new(name,None);scene.collection.objects.link(o);o.location=loc
 return parent_local(o,parent)
def rod(name,a,b,r,m,parent=None):
 a,b=Vector(a),Vector(b);v=b-a
 bpy.ops.mesh.primitive_cylinder_add(vertices=16,radius=r,depth=v.length,location=(a+b)/2)
 o=bpy.context.object;o.name=name;o.rotation_euler=v.to_track_quat('Z','Y').to_euler();o.data.materials.append(m)
 for f in o.data.polygons:f.use_smooth=True
 return parent_local(o,parent)
def character(name,x,rabbit):
 fur=white if rabbit else gold
 root=empty(name,(x,0,0))
 ball('Body',(0,0,.88),(.48,.36,.62),fur,root)
 ball('Tummy',(0,-.29,.85),(.33,.11,.43),cream if not rabbit else shine,root)
 for side in [-1,1]:ball('Foot',(side*.24,-.12,.19),(.24,.32,.18),fur,root)
 arms=[]
 for side in [-1,1]:
  arm=empty('Arm',(side*.40,0,1.12),root);arms.append(arm)
  ball('Upper arm',(side*.13,0,-.19),(.16,.17,.30),fur,arm);ball('Paw',(side*.16,-.02,-.42),(.18,.17,.18),fur,arm)
 head=empty('Head',(0,0,1.86),root)
 if not rabbit:
  for j in range(14):
   a=j*math.tau/14;ball('Mane tuft',(.51*math.cos(a),.035,.52*math.sin(a)),(.28,.24,.29),mane,head)
  for side in [-1,1]:
   ball('Ear',(side*.50,0,.40),(.21,.15,.20),fur,head);ball('Ear inside',(side*.50,-.115,.40),(.13,.05,.12),pink,head)
 else:
  for side in [-1,1]:
   ear=empty('Ear',(side*.25,0,.40),head);ear.rotation_euler.y=side*.18
   ball('Long ear',(0,0,.38),(.16,.13,.48),fur,ear);ball('Inner ear',(0,-.105,.40),(.085,.035,.34),pink,ear)
 ball('Head',(0,0,0),(.58,.45,.55),fur,head)
 for side in [-1,1]:
  ball('Muzzle',(side*.15,-.365,-.17),(.24,.15,.17),cream if not rabbit else shine,head)
  ball('Eye white',(side*.235,-.38,.105),(.16,.09,.20),shine,head)
  ball('Iris',(side*.225,-.452,.105),(.108,.048,.145),blue if rabbit else iris,head)
  ball('Pupil',(side*.225,-.486,.11),(.063,.025,.099),black,head)
  ball('Catchlight',(side*.225-.025,-.509,.16),(.027,.012,.034),shine,head)
 ball('Nose',(0,-.50,-.095),(.11,.065,.071),pink if rabbit else black,head)
 jaw=ball('Speech mouth',(0,-.474,-.265),(.115,.044,.028),mouth,head)
 ball('Tail',(0,.37,.67),(.20,.22,.20),fur,root)
 return root,head,arms,jaw
lio=character('Lio',-1.12,False);pip=character('Pip',1.12,True)
ball('Ground',(0,1,-.27),(30,30,.28),ground)
ball('Garden path',(0,-1.4,-.012),(2.0,6.0,.018),pathmat)
for i in range(15):
 x=random.uniform(-8,8);y=random.uniform(2.4,9);h=random.uniform(1.6,3.1)
 rod('Tree trunk',(x,y,0),(x,y,h),.14,wood)
 for j in range(5):
  a=j*math.tau/5;ball('Canopy',(x+.42*math.cos(a),y+.40*math.sin(a),h+.1+random.random()*.3),(.72,.65,.77),leaf if j%2 else leaf2)
for i in range(65):
 x=random.choice([-1,1])*random.uniform(2.2,6);y=random.uniform(-3,6);z=random.uniform(.15,.45)
 rod('Flower stem',(x,y,0),(x,y,z),.018,leaf)
 for j in range(5):
  a=j*math.tau/5;ball('Petal',(x+math.cos(a)*.08,y+math.sin(a)*.08,z),(.065,.065,.045),petals[i%4])
 ball('Flower center',(x,y,z+.02),(.055,.055,.045),cream)
# Floating little golden fireflies, real emissive meshes.
glow=mat('Firefly',(.98,.66,.12));node=glow.node_tree.nodes.get('Principled BSDF');node.inputs['Emission Color'].default_value=(1,.65,.10,1);node.inputs['Emission Strength'].default_value=2
for i in range(12):
 o=ball('Firefly',(random.uniform(-3,3),random.uniform(.5,2),random.uniform(.8,2.8)),(.028,.028,.028),glow)
 base=o.location.copy()
 for f in range(1,241,12):
  t=(f-1)/24;o.location=base+Vector((.2*math.sin(t+i),.08*math.cos(t+i),.12*math.sin(t*1.4+i)));o.keyframe_insert('location',frame=f)
def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
def area(name,loc,power,color,size):
 bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.name=name;o.data.energy=power;o.data.color=color;o.data.shape='DISK';o.data.size=size;aim(o,(0,0,1))
area('Warm key',(-4,-5,7),1100,(1,.82,.62),5)
area('Sky fill',(4,-3,4),650,(.64,.80,1),5)
area('Golden rim',(0,4,5),1400,(1,.67,.35),4)
scene.world.use_nodes=True;scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.42,.62,.82,1);scene.world.node_tree.nodes['Background'].inputs[1].default_value=.45
bpy.ops.object.camera_add(location=(.6,-9.4,3.1));cam=bpy.context.object;scene.camera=cam;cam.data.lens=43
for f,loc in [(1,(.6,-9.4,3.1)),(120,(0,-8.7,2.9)),(240,(-.65,-9.0,3.0))]:
 cam.location=loc;aim(cam,(0,0,1.37));cam.keyframe_insert('location',frame=f);cam.keyframe_insert('rotation_euler',frame=f)
# Envelope measured from the real audio, with separate character turns.
env=json.loads((out/'mouth.json').read_text(encoding='utf-8'))
for f in range(1,241):
 t=(f-1)/24
 for idx,(root,head,arms,jaw) in enumerate([lio,pip]):
  speaking=env[idx][f-1];root.location.z=.025*math.sin(t*3+idx);root.rotation_euler.z=.07*math.sin(t*1.2+idx)
  head.rotation_euler.y=.045*math.sin(t*2+idx);head.rotation_euler.x=.035*math.sin(t*2.7+idx)
  arms[0].rotation_euler.y=-.20+.10*math.sin(t*3+idx)
  arms[1].rotation_euler.y=.35+.45*math.sin(t*3) if (idx==0 and t<2) or (idx==1 and t>7) else .22
  jaw.scale.z=.028+.10*speaking
  for o,prop in [(root,'location'),(root,'rotation_euler'),(head,'rotation_euler'),(arms[0],'rotation_euler'),(arms[1],'rotation_euler'),(jaw,'scale')]:o.keyframe_insert(prop,frame=f)
scene.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'preview.blend'))
bpy.ops.render.render(animation=True)
