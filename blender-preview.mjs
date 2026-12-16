import {spawn} from 'node:child_process';
import {readdir,access,mkdir,writeFile,readFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('./',import.meta.url));
const out=join(root,'exports','3d-preview');
let state={status:'idle',message:'Ready for a real 3D test.',frame:0};
let running=false;
async function locate(){if(process.env.BLENDER_EXE)return process.env.BLENDER_EXE;const base=join(process.env.ProgramFiles||'C:/Program Files','Blender Foundation');try{const dirs=(await readdir(base)).filter(x=>x.startsWith('Blender')).sort((a,b)=>b.localeCompare(a,undefined,{numeric:true}));for(const d of dirs){const p=join(base,d,'blender.exe');try{await access(p);return p;}catch{}}}catch{}return 'blender';}
function run(exe,args,progress=false){return new Promise((ok,no)=>{const p=spawn(exe,args,{windowsHide:true});let tail='';const timer=setTimeout(()=>p.kill(),3600000);const handle=d=>{const x=d.toString();tail=(tail+x).slice(-5000);if(progress){const matches=[...x.matchAll(/(?:Fra:|Saved:.*frame_)(\d+)/g)];if(matches.length)state.frame=Math.min(240,Number(matches.at(-1)[1]));state.message='Blender Eevee rendering frame '+state.frame+' / 240';}};p.stdout.on('data',handle);p.stderr.on('data',handle);p.once('error',e=>{clearTimeout(timer);no(Error(e.code==='ENOENT'?'Blender not found. Install Blender 4.2+ or set BLENDER_EXE.':e.message));});p.once('close',c=>{clearTimeout(timer);c===0?ok():no(Error(tail||'Renderer exited '+c));});});}
async function speech(text,speaker){const r=await fetch('http://127.0.0.1:8776/api/speech',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text,speaker,language:'Portuguese',title:'Nexus 3D test '+speaker,style:'Heartfelt',pace:'Natural',intensity:3,direction:'Warm playful cartoon character. Clear Brazilian Portuguese.'}),signal:AbortSignal.timeout(600000)});if(!r.ok)throw Error('Nexus Voice Studio returned '+r.status);return Buffer.from(await r.arrayBuffer());}
export function previewStatus(){return state;}
export function previewPath(){return join(out,'nexus-3d-preview.mp4');}
export async function launchPreview(ffmpeg){
 if(running)throw Error('3D preview already rendering');running=true;state={status:'running',message:'Checking Blender...',frame:0};
 try{await mkdir(out,{recursive:true});const blender=await locate();await run(blender,['--version']);state.message='Generating Lio and Pip voices';
 for(const [i,text,voice] of [[0,'Oi, amiguinho! Vamos brincar?','Ryan'],[1,'Vamos! Olha o jardim colorido!','Vivian']]){
 const wav=await speech(text,voice);await writeFile(join(out,'voice'+i+'.wav'),wav);
 await run(ffmpeg,['-y','-i',join(out,'voice'+i+'.wav'),'-ac','1','-ar','24000','-f','s16le',join(out,'voice'+i+'.pcm')]);}
 const tracks=[await readFile(join(out,'voice0.pcm')),await readFile(join(out,'voice1.pcm'))];const starts=[.35,5.0],env=[[],[]];const mix=Buffer.alloc(240000*2);
 tracks.forEach((pcm,i)=>{const max=Math.min(pcm.length/2,Math.floor((i===0?4.5:4.7)*24000));let peak=0;for(let j=0;j<max;j++){const v=pcm.readInt16LE(j*2);peak=Math.max(peak,Math.abs(v));mix.writeInt16LE(v,(Math.floor(starts[i]*24000)+j)*2);}if(peak<150)throw Error('Silent voice track');for(let f=0;f<240;f++){const sample=Math.floor((f/24-starts[i])*24000);let sum=0,n=0;for(let j=Math.max(0,sample-400);j<Math.min(max,sample+400);j++){sum+=(pcm.readInt16LE(j*2)/32768)**2;n++;}env[i].push(Math.min(1,Math.sqrt(sum/Math.max(1,n))*8));}});
 await writeFile(join(out,'mouth.json'),JSON.stringify(env));await writeFile(join(out,'mix.pcm'),mix);state.message='Rendering real 3D scene in Blender Eevee';
 await run(blender,['-b','--factory-startup','--python-exit-code','1','--python',join(root,'blender','preview.py'),'--',out],true);
 state.message='Encoding MP4';await run(ffmpeg,['-y','-framerate','24','-start_number','1','-i',join(out,'frame_%04d.png'),'-f','s16le','-ar','24000','-ac','1','-i',join(out,'mix.pcm'),'-c:v','libx264','-pix_fmt','yuv420p','-crf','22','-c:a','aac','-b:a','96k','-t','10','-movflags','+faststart',previewPath()]);
 state={status:'done',message:'Real 3D preview ready.',frame:240};
 }catch(e){state={status:'error',message:e.message,frame:state.frame};}finally{running=false;}
}
