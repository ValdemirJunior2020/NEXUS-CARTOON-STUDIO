"""Render imported, artist-authored assets. Never substitute primitive characters."""
import bpy, sys, math, json
from pathlib import Path
from mathutils import Vector
out=Path(sys.argv[sys.argv.index('--')+1])
cfg=json.loads((out/'assets.json').read_text(encoding='utf-8'))
mode=cfg['mode']
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene
engines={i.identifier for i in scene.render.bl_rna.properties['engine'].enum_items}
scene.render.engine='BLENDER_EEVEE' if 'BLENDER_EEVEE' in engines else 'BLENDER_EEVEE_NEXT'
scene.render.resolution_x=1280 if mode=='still' else 854
scene.render.resolution_y=720 if mode=='still' else 480
scene.render.resolution_percentage=100
scene.render.fps=24
scene.frame_start=1
scene.frame_end=240
scene.render.image_settings.file_format='PNG'
scene.view_settings.view_transform='AgX'
def import_asset(role):
 p=Path(cfg[role]);before=set(bpy.data.objects)
 if p.suffix.lower() in ('.glb','.gltf'):
  bpy.ops.import_scene.gltf(filepath=str(p))
 elif p.suffix.lower()=='.fbx':
  bpy.ops.import_scene.fbx(filepath=str(p))
 elif p.suffix.lower()=='.blend':
  with bpy.data.libraries.load(str(p),link=False) as (src,dst):
   dst.objects=src.objects
  for o in dst.objects:
   if o and not o.users_collection:scene.collection.objects.link(o)
 else:raise RuntimeError('Unsupported file: '+str(p))
 objects=[o for o in bpy.data.objects if o not in before and o.name in scene.objects]
 meshes=[o for o in objects if o.type=='MESH']
 if not meshes:raise RuntimeError(role+' contains no mesh objects')
 root=bpy.data.objects.new(role+' asset root',None);scene.collection.objects.link(root)
 for o in objects:
  if o.type in ('LIGHT','CAMERA'):
   o.hide_render=True
  if o.parent not in objects:
   world=o.matrix_world.copy();o.parent=root;o.matrix_world=world
 bpy.context.view_layer.update()
 return root,objects,meshes
def bounds(meshes):
 bpy.context.view_layer.update()
 pts=[o.matrix_world@Vector(v) for o in meshes for v in o.bound_box]
 return Vector(tuple(min(v[i] for v in pts) for i in range(3))),Vector(tuple(max(v[i] for v in pts) for i in range(3)))
def character(role,x):
 root,objs,meshes=import_asset(role)
 root.rotation_euler.z=math.radians(float(cfg.get(role+'Yaw',0)))
 lo,hi=bounds(meshes)
 if hi.z-lo.z<.0001:raise RuntimeError(role+' has zero height')
 root.scale=(2.25/(hi.z-lo.z),)*3
 lo,hi=bounds(meshes)
 root.location+=(Vector((x,0,0))-Vector(((lo.x+hi.x)/2,(lo.y+hi.y)/2,lo.z)))
 bpy.context.view_layer.update()
 return root,objs,meshes
envroot,envobjs,envmeshes=import_asset('environment')
# Environment is artist-authored and retains materials, textures, relative geometry.
envroot.scale=(float(cfg.get('environmentScale',1)),)*3
envroot.location=Vector(tuple(cfg.get('environmentOffset',[0,0,0])))
lio=character('lio',-1.2);pip=character('pip',1.2)
def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
def light(name,loc,power,col,size):
 bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.name=name;o.data.energy=power;o.data.color=col;o.data.size=size;aim(o,(0,0,1.1))
light('Soft warm key',(-4,-5,6),1100,(1,.84,.70),5)
light('Cool fill',(4,-3,4),500,(.68,.82,1),4)
light('Rim',(1,4,5),1000,(1,.76,.48),4)
scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.46,.57,.72,1)
scene.world.node_tree.nodes['Background'].inputs[1].default_value=.45
bpy.ops.object.camera_add(location=(.5,-8.5,2.8))
cam=bpy.context.object;scene.camera=cam;cam.data.lens=42;aim(cam,(0,0,1.15))
cam.data.dof.use_dof=True;cam.data.dof.focus_distance=(cam.location-Vector((0,0,1.15))).length;cam.data.dof.aperture_fstop=5.6
# Keep imported skeletal actions intact; only add subtle root motion when not animated.
def mouth_keys(meshes):
 result=[]
 for o in meshes:
  if o.data.shape_keys:
   for k in o.data.shape_keys.key_blocks:
    name=k.name.lower().replace('_','').replace(' ','')
    if name in ('jawopen','mouthopen','visemeaa','visemea','aa'):result.append(k)
 return result
if mode=='video':
 envelopes=json.loads((out/'mouth.json').read_text(encoding='utf-8'))
 for idx,(root,objs,meshes) in enumerate((lio,pip)):
  keys=mouth_keys(meshes)
  if not keys:print('NEXUS WARNING: no recognized mouth-open shape key for '+root.name,flush=True)
  base=root.location.copy()
  for frame in range(1,241):
   t=(frame-1)/24
   root.location=base+Vector((0,0,.012*math.sin(t*3+idx)))
   root.keyframe_insert('location',frame=frame)
   for k in keys:k.value=envelopes[idx][frame-1];k.keyframe_insert('value',frame=frame)
 for frame,loc in [(1,(.5,-8.5,2.8)),(120,(0,-8.0,2.65)),(240,(-.5,-8.5,2.8))]:
  cam.location=loc;aim(cam,(0,0,1.15));cam.keyframe_insert('location',frame=frame);cam.keyframe_insert('rotation_euler',frame=frame)
scene.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'artist-preview.blend'))
if mode=='still':
 scene.render.filepath=str(out/'quality.png')
 bpy.ops.render.render(write_still=True)
else:
 scene.render.filepath=str(out/'frame_')
 bpy.ops.render.render(animation=True)
