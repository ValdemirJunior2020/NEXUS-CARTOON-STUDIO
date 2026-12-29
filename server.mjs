import {storybookRoute,storybookBusy} from './storybook-render.mjs';
import {productionVersion,productionStatus,renderProduction} from './blender-production.mjs';
import {raeaVersion,raeaStatus,renderRaea} from './raea-render.mjs';
import http from 'node:http';
import {launchPreview,previewStatus,previewPath,assetStatus,stillPath} from './blender-preview.mjs';
import {readFile} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {tmpdir} from 'node:os';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {createRequire} from 'node:module';
import {createWriteStream} from 'node:fs';
import {open} from 'node:fs/promises';
import {pipeline} from 'node:stream/promises';
import {Transform} from 'node:stream';
const require=createRequire(import.meta.url);
function ffmpegPath(){try{return require('ffmpeg-static')||'ffmpeg';}catch{return 'ffmpeg';}}
let converting=false;
async function compress(req,res){
 if(storybookBusy()||converting)return send(res,409,{error:'Another video is being compressed.'});
 converting=true;let dir;try{
 dir=await mkdtemp(join(tmpdir(),'nexus-video-'));const input=join(dir,req.headers['content-type'].startsWith('video/mp4')?'input.mp4':'input.webm'),output=join(dir,'output.mp4');let size=0;
 await pipeline(req,new Transform({transform(chunk,enc,cb){size+=chunk.length;if(size>200*1024*1024)return cb(Error('Recording exceeds 200 MB. Use a shorter cartoon.'));cb(null,chunk);}}),createWriteStream(input));
 if(!size)throw Error('Empty recording. Please render again.');
 await new Promise((resolve,reject)=>{const p=spawn(ffmpegPath(),['-hide_banner','-loglevel','error','-nostdin','-y','-i',input,'-map','0:v:0','-map','0:a:0?','-vf','scale=854:480:force_original_aspect_ratio=decrease:force_divisible_by=2','-r','24','-c:v','libx264','-preset','fast','-crf','24','-maxrate','900k','-bufsize','1800k','-pix_fmt','yuv420p','-c:a','aac','-b:a','64k','-ac','1','-movflags','+faststart',output],{windowsHide:true});let err='';const timer=setTimeout(()=>p.kill(),180000);p.stderr.on('data',d=>{err=(err+d).slice(-4000);});p.once('error',e=>{clearTimeout(timer);reject(Error(e.code==='ENOENT'?'FFmpeg missing. Run npm install and restart the studio.':e.message));});p.once('close',code=>{clearTimeout(timer);code===0?resolve():reject(Error('MP4 compression failed: '+(err||'encoder stopped')));});});
 const mp4=await readFile(output);res.writeHead(200,{'Content-Type':'video/mp4','Content-Length':mp4.length,'Cache-Control':'no-store'});res.end(mp4);
 }finally{converting=false;if(dir)await rm(dir,{recursive:true,force:true}).catch(()=>{});}
}

async function renderFrames(req,res,hd=false){
 if(storybookBusy()||converting)return send(res,409,{error:'Another video is encoding.'});converting=true;let dir;
 try{
 dir=await mkdtemp(join(tmpdir(),'nexus-frames-'));const packet=join(dir,'packet.bin'),frames=join(dir,'frames.jpg'),audio=join(dir,'audio.wav'),output=join(dir,'final.mp4');let size=0;
 await pipeline(req,new Transform({transform(chunk,enc,cb){size+=chunk.length;if(size>690*1024*1024)return cb(Error('Export too large.'));cb(null,chunk);}}),createWriteStream(packet));
 const f=await open(packet,'r');try{const prefix=Buffer.alloc(4);if((await f.read(prefix,0,4,0)).bytesRead!==4)throw Error('Missing export header');const n=prefix.readUInt32BE(0);if(n<44||n>32*1024*1024||size<=n+4)throw Error('Invalid audio or frame payload');const wav=Buffer.alloc(n);if((await f.read(wav,0,n,4)).bytesRead!==n)throw Error('Incomplete audio');if(wav.toString('ascii',0,4)!=='RIFF')throw Error('Invalid WAV');await writeFile(audio,wav);const img=Buffer.alloc(2);await f.read(img,0,2,4+n);if(img[0]!==255||img[1]!==216)throw Error('Invalid JPEG frames');await pipeline(f.createReadStream({start:4+n,autoClose:false}),createWriteStream(frames));}finally{await f.close();}
 await new Promise((resolve,reject)=>{const p=spawn(ffmpegPath(),['-hide_banner','-loglevel','error','-nostdin','-y','-f','image2pipe','-framerate','24','-c:v','mjpeg','-i',frames,'-i',audio,'-map','0:v:0','-map','1:a:0','-c:v','libx264','-threads','4','-preset','fast','-crf',hd?'20':'24','-maxrate',hd?'3000k':'900k','-bufsize',hd?'6000k':'1800k','-pix_fmt','yuv420p','-c:a','aac','-b:a','64k','-ac','1','-movflags','+faststart','-shortest',output],{windowsHide:true});let err='';const timer=setTimeout(()=>p.kill(),1200000);p.stderr.on('data',d=>err=(err+d).slice(-4000));p.once('error',e=>{clearTimeout(timer);reject(e);});p.once('close',code=>{clearTimeout(timer);code===0?resolve():reject(Error('FFmpeg frame encoding failed: '+(err||'encoder stopped')));});});
 const mp4=await readFile(output);if(mp4.length<100||mp4.toString('ascii',4,8)!=='ftyp')throw Error('Encoder did not create a valid MP4');res.writeHead(200,{'Content-Type':'video/mp4','Content-Length':mp4.length,'Cache-Control':'no-store'});res.end(mp4);
 }finally{converting=false;if(dir)await rm(dir,{recursive:true,force:true}).catch(()=>{});}
}

import {normalize} from './public/story.mjs';
const port=43172;
const origin='http://127.0.0.1:'+port;
const staticFiles={'/':'index.html','/app.mjs':'app.mjs','/story.mjs':'story.mjs','/style.css':'style.css','/effects.mjs':'effects.mjs','/art.mjs':'art.mjs','/cues.mjs':'cues.mjs','/library.mjs':'library.mjs','/worlds.mjs':'worlds.mjs','/movie.mjs':'movie.mjs','/storybook.mjs':'storybook.mjs','/page-turn.mjs':'page-turn.mjs','/five-minute.mjs':'five-minute.mjs'};
const mime={html:'text/html; charset=utf-8',mjs:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8'};
async function body(req){let s='';for await(const c of req){s+=c;if(s.length>24000)throw Error('Request too large');}return JSON.parse(s);}
function send(res,status,data){res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data));}
const server=http.createServer({requestTimeout:1200000},async(req,res)=>{
try{
if(req.headers.host!=='127.0.0.1:'+port && req.headers.host!=='localhost:'+port)return send(res,403,{error:'Local access only'});
const url=new URL(req.url,origin),path=url.pathname;
if(path.startsWith('/api/storybook/'))return await storybookRoute(req,res,url,ffmpegPath(),converting||previewStatus().status==='running');
if(req.method==='GET'&&/^\/storybook\/[a-z0-9-]+\.(webp|png|jpg)$/.test(path)){try{const b=await readFile(new URL('./public'+path,import.meta.url));res.writeHead(200,{'Content-Type':path.endsWith('.webp')?'image/webp':path.endsWith('.png')?'image/png':'image/jpeg','Cache-Control':'no-store'});return res.end(b);}catch{return send(res,404,{error:'Art asset not found'});}}
if(req.method==='GET'&&path==='/api/production/engine')return send(res,200,{version:await productionVersion()});
if(req.method==='GET'&&path==='/api/production/status')return send(res,200,productionStatus());
if(req.method==='POST'&&path==='/api/production/render'){if(![origin,'http://localhost:'+port].includes(req.headers.origin)||req.headers['content-type']!=='application/octet-stream')return send(res,403,{error:'Local render only'});if(storybookBusy()||converting||previewStatus().status==='running')return send(res,409,{error:'Renderer busy'});converting=true;try{const out=await renderProduction(req,ffmpegPath());res.writeHead(200,{'Content-Type':'video/mp4','Content-Length':out.length,'Cache-Control':'no-store'});return res.end(out);}finally{converting=false;}}

if(req.method==='GET'&&path==='/api/raea/engine')return send(res,200,{version:await raeaVersion()});
if(req.method==='GET'&&path==='/api/raea/status')return send(res,200,raeaStatus());
if(req.method==='POST'&&path==='/api/raea/render'){if(![origin,'http://localhost:'+port].includes(req.headers.origin)||req.headers['content-type']!=='application/octet-stream')return send(res,403,{error:'Local render only'});if(storybookBusy()||converting||previewStatus().status==='running')return send(res,409,{error:'Renderer busy'});converting=true;try{const out=await renderRaea(req,ffmpegPath());res.writeHead(200,{'Content-Type':'video/mp4','Content-Length':out.length,'Cache-Control':'no-store'});return res.end(out);}finally{converting=false;}}

if(req.method==='GET'&&path==='/api/3d/assets')return send(res,200,await assetStatus());
if(req.method==='GET'&&path==='/api/3d/still'){if(previewStatus().status!=='still')return send(res,404,{error:'Still not ready'});const png=await readFile(stillPath());res.writeHead(200,{'Content-Type':'image/png','Content-Length':png.length,'Cache-Control':'no-store'});return res.end(png);}
if(req.method==='GET'&&path==='/api/3d/status')return send(res,200,previewStatus());
if(req.method==='GET'&&path==='/api/3d/video'){if(previewStatus().status!=='done')return send(res,404,{error:'Preview not ready'});const video=await readFile(previewPath());res.writeHead(200,{'Content-Type':'video/mp4','Content-Length':video.length,'Cache-Control':'no-store'});return res.end(video);}
if(req.method==='POST'&&path==='/api/3d/start'){if(![origin,'http://localhost:'+port].includes(req.headers.origin))return send(res,403,{error:'Local request required'});if(storybookBusy()||previewStatus().status==='running'||converting)return send(res,409,{error:'Renderer busy'});launchPreview(ffmpegPath(),await body(req)).catch(console.error);return send(res,202,{started:true});}
if(req.method==='GET'&&staticFiles[path]){const f=staticFiles[path];res.writeHead(200,{'Content-Type':mime[f.split('.').pop()],'Cache-Control':'no-store'});return res.end(await readFile(new URL('./public/'+f,import.meta.url)));}
if(req.method==='GET'&&path==='/api/status'){let models=[];try{const r=await fetch('http://127.0.0.1:11434/api/tags',{signal:AbortSignal.timeout(2500)});if(r.ok)models=(await r.json()).models.map(x=>x.name);}catch{}let voice=false;try{const r=await fetch('http://127.0.0.1:8776/api/status',{signal:AbortSignal.timeout(3500)});voice=r.ok&&(await r.json()).ready===true;}catch{}return send(res,200,{models,platform:process.platform,voice});}
if(path==='/api/render-frames')return send(res,410,{error:'Canvas export disabled. Use RAEA.'});
if(path==='/api/compress'&&req.method==='POST'){if(![origin,'http://localhost:'+port].includes(req.headers.origin)||!['video/webm','video/mp4'].includes(req.headers['content-type']?.split(';')[0]))return send(res,403,{error:'Invalid local video request'});return await compress(req,res);}
if(req.method!=='POST'||(req.headers.origin&& ![origin,'http://localhost:'+port].includes(req.headers.origin))||!req.headers['content-type']?.startsWith('application/json'))return send(res,403,{error:'Invalid request'});
const data=await body(req);
if(path==='/api/story'){
const prompt='Create a family-friendly animated short. Return JSON only: {"title":"...","scenes":[{"setting":"forest|space|village","speaker":"Lio|Pip","line":"dialogue","seconds":6,"action":"walk|jump|wave|idle|clap"}]}. Use 3 to 8 scenes, short dialogue, language '+(data.language==='pt'?'Brazilian Portuguese (pt-BR), using everyday Brazilian vocabulary, never European Portuguese':'English')+'. Idea: '+String(data.idea||'').slice(0,2000);
const r=await fetch('http://127.0.0.1:11434/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:String(data.model||'qwen3:8b'),prompt,format:'json',stream:false}),signal:AbortSignal.timeout(180000)});
if(!r.ok)throw Error('Ollama returned '+r.status);return send(res,200,normalize(JSON.parse((await r.json()).response)));
}
if(path==='/api/voice'){
 const text=String(data.line||'').trim().slice(0,300);if(!text)return send(res,400,{error:'Dialogue is empty.'});
 // Reuse the existing Nexus Voice Studio Qwen3-TTS service on this computer.
 const rabbit=data.speaker==='Pip';
 let voice;
 try{voice=await fetch('http://127.0.0.1:8776/api/speech',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text,title:'Cartoon '+(rabbit?'Pip':'Lio'),speaker:rabbit?'Vivian':'Ryan',language:data.language==='pt'?'Portuguese':'English',style:'Energetic',pace:'Natural',intensity:3,direction:data.language==='pt'?(rabbit?'Fale exclusivamente em português brasileiro, com sotaque natural do Brasil, como uma personagem alegre de desenho infantil. Pronuncie as palavras com ritmo de conversa, sem sotaque europeu, sem arrastar sílabas e sem pausas artificiais. Voz leve, carinhosa e expressiva.':'Fale exclusivamente em português brasileiro, com sotaque natural do Brasil, como um apresentador jovem e alegre de desenho infantil. Ritmo de conversa brasileiro, fluido e animado, sem alongar vogais, sem voz grave robótica e sem pausas exageradas. Diga a frase inteira com entusiasmo natural, sem cantar nem falar em câmera lenta.'):(rabbit?'A cheerful curious cartoon rabbit, natural conversational delivery, no stretched syllables.':'A friendly upbeat young cartoon lion, natural conversational rhythm, no stretched syllables or robotic cadence.')}),signal:AbortSignal.timeout(600000)});}
 catch(e){throw Error('Cannot reach Nexus Voice Studio on port 8776. Open ELEVEN-LABS-cLONE and run START-AMD.bat first. '+e.message);}
 if(!voice.ok){let detail;try{detail=(await voice.json()).detail;}catch{}throw Error('Nexus Voice Studio: '+(typeof detail==='string'?detail:'Speech request failed ('+voice.status+').'));}
 const wav=Buffer.from(await voice.arrayBuffer());if(wav.length<100||wav.toString('ascii',0,4)!=='RIFF'||wav.toString('ascii',8,12)!=='WAVE')throw Error('Nexus Voice Studio returned invalid WAV audio.');
 res.writeHead(200,{'Content-Type':'audio/wav','Content-Length':wav.length,'Cache-Control':'no-store'});return res.end(wav);
}
send(res,404,{error:'Not found'});
}catch(e){send(res,500,{error:e.message});}
});
server.on('error',err=>{console.error(err.code==='EADDRINUSE'?'Port '+port+' is already occupied. Close the other server before restarting.':err.message);process.exitCode=1;});
server.on('error',error=>{console.error(error.code==='EADDRINUSE'?'Cartoon Studio port '+port+' is already in use. Close the existing studio process before restarting.':error.message);process.exitCode=1;});
server.listen(port,'127.0.0.1',()=>console.log('Nexus Cartoon Studio: '+origin));
