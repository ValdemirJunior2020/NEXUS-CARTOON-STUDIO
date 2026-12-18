import {spawn} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {mkdir,mkdtemp,writeFile,rm,stat} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pipeline} from 'node:stream/promises';
let job=null;
const LIMIT=32*1024*1024, AUDIO_LIMIT=64*1024*1024, MAX=48*1024*1024*1024;
export const storybookBusy=()=>Boolean(job);
const json=(res,status,payload)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(payload));};
async function bytes(req,max){const parts=[];let n=0;for await(const part of req){n+=part.length;if(n>max)throw Error('Upload chunk too large');parts.push(part);}return Buffer.concat(parts);}
async function dispose(j){clearTimeout(j.timer);if(!j.closed)j.p?.kill();if(job===j)job=null;await rm(j.dir,{recursive:true,force:true}).catch(()=>{});}
function pulse(j){clearTimeout(j.timer);j.timer=setTimeout(()=>dispose(j),30*60*1000);j.timer.unref();}
export async function storybookRoute(req,res,url,ffmpeg,otherBusy=false){
 const action=url.pathname.split('/').pop();
 if(req.method!=='POST'||!['http://127.0.0.1:43172','http://localhost:43172'].includes(req.headers.origin)||req.headers['content-type']!=='application/octet-stream')return json(res,403,{error:'Local render only'});
 if(action==='begin'){
  if(job||otherBusy)return json(res,409,{error:'Another renderer is busy'});
  const fps=Number(url.searchParams.get('fps')||24);if(![24,30,60].includes(fps))return json(res,400,{error:'Unsupported frame rate'});
  const j={id:randomUUID(),dir:await mkdtemp(join(tmpdir(),'nexus-storybook-')),bytes:0,closed:false,busy:true};
  if(job){await dispose(j);return json(res,409,{error:'Another renderer is busy'});}
  job=j;pulse(j);
  try{
   const wav=await bytes(req,AUDIO_LIMIT);
   if(wav.length<44||wav.toString('ascii',0,4)!=='RIFF'||wav.toString('ascii',8,12)!=='WAVE')throw Error('Expected PCM WAV');
   const audio=join(j.dir,'audio.wav');j.output=join(j.dir,'movie.mp4');await writeFile(audio,wav);
   const p=j.p=spawn(ffmpeg,['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','pipe:0','-i',audio,'-map','0:v:0','-map','1:a:0','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-movflags','+faststart','-shortest',j.output],{windowsHide:true,stdio:['pipe','ignore','pipe']});
   let error='';p.stderr.on('data',d=>error=(error+d).slice(-4000));p.stdin.on('error',()=>{});
   j.done=new Promise(resolve=>{p.once('error',e=>{j.closed=true;resolve({code:-1,error:e.message});});p.once('close',code=>{j.closed=true;resolve({code,error});});});
   j.busy=false;return json(res,200,{id:j.id});
  }catch(e){await dispose(j);throw e;}
 }
 const j=job;if(!j||url.searchParams.get('id')!==j.id)return json(res,404,{error:'Render session expired'});
 if(j.busy)return json(res,409,{error:'Chunk already processing'});
 j.busy=true;pulse(j);
 try{
  if(action==='cancel'){await dispose(j);return json(res,200,{cancelled:true});}
  if(action==='chunk'){
   const data=await bytes(req,LIMIT);j.bytes+=data.length;if(j.bytes>MAX)throw Error('Frame budget exceeded');
   if(data.length<4||data[0]!==255||data[1]!==216||data.at(-2)!==255||data.at(-1)!==217)throw Error('Invalid JPEG frame batch');
   if(j.closed)throw Error('FFmpeg stopped: '+(await j.done).error);
   await new Promise((resolve,reject)=>j.p.stdin.write(data,e=>e?reject(e):resolve()));
   return json(res,200,{received:j.bytes});
  }
  if(action==='finish'){
   j.p.stdin.end();const result=await j.done;if(result.code!==0)throw Error('FFmpeg failed: '+result.error);
   const info=await stat(j.output);if(info.size<100)throw Error('Empty movie');
   const exportDir=new URL('./exports/storybook/',import.meta.url);await mkdir(exportDir,{recursive:true});
   // Copy across volumes (Windows TEMP can be on another drive).
   const {copyFile}=await import('node:fs/promises');const saved=new URL('nexus-'+j.id+'.mp4',exportDir);await copyFile(j.output,saved);
   res.writeHead(200,{'Content-Type':'video/mp4','Content-Length':info.size,'Cache-Control':'no-store'});await pipeline(createReadStream(j.output),res);await dispose(j);return;
  }
  return json(res,404,{error:'Unknown render action'});
 }catch(e){await dispose(j);if(res.headersSent){res.destroy(e);return;}throw e;}finally{j.busy=false;}
}
