import {fiveMinuteMovie,fitFiveMinutes} from './five-minute.mjs';
import {PAGE_SECONDS,chapterChanged,paintPageTurn} from './page-turn.mjs';
import {loadStorybook,paintStorybook,paintCaptions} from './storybook.mjs';
import {paintWorld,worldMotion,indoor,paintAdventure} from './worlds.mjs';
import {demo,demoPt,colorsEpisode,normalize,total,at} from './story.mjs';
import {episodes} from './library.mjs';
import {paintEffects} from './effects.mjs';
import {background,actor,foreground} from './art.mjs';
import {sceneDirection,leadFor,actionFor,cues,clapAmount,durationFor,trimSpeech,sound,mixSceneAudio} from './cues.mjs';
const $=id=>document.getElementById(id), canvas=$('screen'),ctx=canvas.getContext('2d');
let story=structuredClone(colorsEpisode), time=0, playing=false, busy=false, last=0, audio=null, buffers=[], source=null, recorder=null, chunks=[], destination=null, currentScene=-1;
let finishedVideo=null, rawVideo=null, packetQuality='sd';let batchPrefix='',batchStop=false;
let batchActive=false,loadingInterval=null,loadingStarted=0,episodeStarted=0,renderActive=false;
function elapsed(ms){const sec=Math.max(0,Math.floor(ms/1000));return [Math.floor(sec/3600),Math.floor(sec/60)%60,sec%60].map(x=>String(x).padStart(2,'0')).join(':');}
function tickLoading(){const now=performance.now();$('elapsedTime').textContent=elapsed(now-loadingStarted);$('episodeTime').textContent=episodeStarted?elapsed(now-episodeStarted):'--:--:--';}
function startLoading(){clearInterval(loadingInterval);loadingStarted=performance.now();episodeStarted=0;renderActive=true;$('renderLoading').hidden=false;$('renderLoading').dataset.state='running';$('loadingStage').textContent='Preparing…';$('loadingTitle').textContent=batchActive?'Generating all 10 stories':'Processing';$('loadingEpisode').textContent=story.title;tickLoading();loadingInterval=setInterval(tickLoading,250);}
function finishLoading(error){clearInterval(loadingInterval);loadingInterval=null;tickLoading();renderActive=false;$('renderLoading').dataset.state=error?'error':'done';$('loadingTitle').textContent=error?'Generation stopped':'Completed';}
const say=s=>{const msg=batchPrefix+s;$('message').textContent=msg;if(batchActive)$('batchStatus').textContent=msg;if(renderActive)$('loadingStage').textContent=msg;};
function ellipse(x,y,rx,ry,c){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();}
function line(x,y,x2,y2,c,w){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.stroke();}
let fxNodes=[];
let artReady=false,exportingFrames=false,transitionCache=null;
function paintScene(ctx,s,i,local){
 const newAdventure=Number.isInteger(s.scenerySeed);if(newAdventure)s=sceneDirection(s);
 if(!newAdventure&&artReady&&$('quality').value.startsWith('storybook')){
  paintStorybook(ctx,s,i,local,story.world,mouthLevel);
  if($('captions').checked)paintCaptions(ctx,s.line);
  return;
 }
const speakingTime=newAdventure?Math.max(0,local-leadFor(s)):local,action=newAdventure&&local<leadFor(s)?'idle':actionFor(s),clap=clapAmount(s,local);if(!paintAdventure(ctx,s.world||story.world,s.scenerySeed)&&!paintWorld(ctx,s.world||story.world))background(ctx,s.setting,story.title===colorsEpisode.title||s.setting!=='forest');worldMotion(ctx,s.world||story.world,local);
ctx.save();const zoom=1+.035*(.5-.5*Math.cos(Math.min(1,local/Math.max(1,s.seconds))*Math.PI));ctx.translate(640,365);ctx.scale(zoom,zoom);ctx.translate(-640,-365);
if(!newAdventure||local>=leadFor(s))paintEffects(ctx,s,local);
actor(ctx,405,435,'Lio',speakingTime,s.both||action==='clap'?action:s.speaker==='Lio'?action:'idle',s.speaker==='Lio'?mouthLevel(i,local):0,s.speaker==='Lio',clap);
actor(ctx,875,435,'Pip',speakingTime,s.both||action==='clap'?action:s.speaker==='Pip'?action:'idle',s.speaker==='Pip'?mouthLevel(i,local):0,s.speaker==='Pip',clap);if(!indoor(s.world||story.world))foreground(ctx,s.setting,local);ctx.restore();
const fade=Math.min(1,local/.28);if(!newAdventure&&i>0&&!s.transition&&fade<1){ctx.fillStyle='rgba(255,244,220,'+((1-fade)*.20)+')';ctx.fillRect(0,0,1280,615);}
// Clean picture-first presentation; optional captions, no debug watermark.
if($('captions').checked){ctx.font='bold 25px system-ui';ctx.textAlign='center';let words=s.line.split(/\s+/),lines=[''];for(const w of words){let n=lines.length-1;if(ctx.measureText(lines[n]+' '+w).width>1070&&lines[n])lines.push(w);else lines[n]+=(lines[n]?' ':'')+w;}const shown=lines.slice(0,2),top=680-shown.length*30;ctx.fillStyle='#243348b8';ctx.beginPath();ctx.roundRect(70,top-15,1140,shown.length*30+26,18);ctx.fill();ctx.fillStyle='#fff';shown.forEach((v,j)=>ctx.fillText(v,640,top+12+j*30,1070));}
}
function draw(){
 ctx.setTransform(canvas.width/1280,0,0,canvas.height/720,0,0);
 const {s,i,local}=at(story,time);
 paintScene(ctx,s,i,local);
 const prior=story.scenes[i-1];
 if(chapterChanged(prior,s,story.world)&&local<PAGE_SECONDS){
  if(!transitionCache||transitionCache.story!==story||transitionCache.scene!==i||transitionCache.canvas.width!==canvas.width){
   const outgoing=document.createElement('canvas');outgoing.width=canvas.width;outgoing.height=canvas.height;
   const layer=outgoing.getContext('2d');layer.scale(outgoing.width/1280,outgoing.height/720);
   paintScene(layer,prior,i-1,Math.max(0,prior.seconds-.04));
   transitionCache={story,scene:i,canvas:outgoing};
  }
  paintPageTurn(ctx,transitionCache.canvas,local);
 }
 if(!exportingFrames){updateTimeline(i);updateQualityBadge();}
}
function updateQualityBadge(){
 const q=$('quality'),badge=$('qualityBadge');if(!q||!badge)return;
 const label=q.value==='vector720'?'Vector 2D · 720p · 24 FPS':q.value.startsWith('storybook')?'Storybook · '+(q.value==='storybook1080'?'1080p':'720p')+' · '+$('frameRate').value+' FPS':q.selectedOptions[0].textContent;
 if(badge.textContent!==label)badge.textContent=label;
}
function updateTimeline(i){$('seek').value=time;$('clock').textContent=Math.floor(time/60)+':'+String(Math.floor(time%60)).padStart(2,'0');if(!busy||playing)document.querySelectorAll('.scene').forEach((el,j)=>el.classList.toggle('active',j===i));}
function stopAudio(){for(const n of fxNodes){try{n.stop()}catch{}}fxNodes=[];if(source){try{source.stop()}catch{}source=null;}currentScene=-1;}
async function initAudio(){if(!audio){audio=new AudioContext();destination=audio.createMediaStreamDestination();}await audio.resume();}
function syncAudio(){const {s,i,local}=at(story,time);if(i===currentScene)return;stopAudio();currentScene=i;if(!audio)return;for(const q of cues(s))if(q.at>=local)fxNodes.push(sound(audio,q.type,audio.currentTime+q.at-local));const b=buffers[i],lead=leadFor(s),skip=Math.max(0,local-lead);if(b&&skip<b.duration){source=audio.createBufferSource();source.buffer=b;source.connect(audio.destination);source.connect(destination);const d=Math.min(b.duration-skip,s.seconds-Math.max(local,lead));if(d>0)source.start(audio.currentTime+Math.max(0,lead-local),skip,d);}}
function tick(now){if(!playing)return;time+=Math.min(.2,(now-last)/1000);last=now;if(time>=total(story)){time=total(story);draw();stop();return;}syncAudio();draw();requestAnimationFrame(tick);}
function stop(){playing=false;stopAudio();$('lioVoicePreview')?.pause();$('play').textContent='▶ Play';if(recorder&&recorder.state==='recording')recorder.stop();}
async function play(){if(playing){stop();return;}if(time>=total(story))time=0;await initAudio();playing=true;last=performance.now();$('play').textContent='Ⅱ Pause';requestAnimationFrame(tick);}
function download(blob,name){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function refresh(){transitionCache=null;stop();time=0;buffers=[];finishedVideo=null;rawVideo=null;$('downloadFinished').disabled=true;$('retryMp4').hidden=true;$('retryMp4').disabled=true;$('title').textContent=story.title;$('seek').max=total(story);$('scenes').replaceChildren();story.scenes.forEach((s,i)=>{const card=document.createElement('div');card.className='scene';const h=document.createElement('strong');h.textContent='SCENE '+String(i+1).padStart(2,'0')+' · '+s.speaker;card.append(h);for(const [key,options] of [['setting',['forest','space','village','meadow','pond','garden']],['speaker',['Lio','Pip']],['action',['walk','jump','wave','idle','clap','wash','open-arms','wiggle','blow']]]){const select=document.createElement('select');for(const v of options)select.add(new Option(v,v));select.value=s[key];select.setAttribute('aria-label',key);select.onchange=()=>{s[key]=select.value;buffers=[];stop();draw();};card.append(select);}const text=document.createElement('textarea');text.value=s.line;text.maxLength=180;text.setAttribute('aria-label','Dialogue');text.onchange=()=>{s.line=text.value;if(Number.isInteger(s.scenerySeed)){s.effect='';s.count=undefined;s.propColor=undefined;Object.assign(s,sceneDirection(s));}buffers=[];stop();draw();};card.append(text);const dur=document.createElement('input');dur.type='number';dur.min=3;dur.max=20;dur.value=s.seconds;dur.setAttribute('aria-label','Seconds');dur.onchange=()=>{s.seconds=Math.max(3,Math.min(20,Number(dur.value)||6));dur.value=s.seconds;$('seek').max=total(story);time=Math.min(time,total(story));stop();draw();};card.append(dur);$('scenes').append(card);});draw();}
async function task(fn){if(busy)return;busy=true;cancelRequested=false;startLoading();let failed=false;document.querySelectorAll('button').forEach(b=>b.disabled=true);try{await fn();}catch(e){failed=true;say(cancelRequested?'Production cancelled. Prepared voices retained for retry.':e.message);}finally{voiceAbort=null;$('cancelRender').hidden=true;finishLoading(failed);busy=false;document.querySelectorAll('button').forEach(b=>b.disabled=false);$('downloadFinished').disabled=!finishedVideo;$('stopBatch').hidden=true;$('retryMp4').hidden=!rawVideo;$('retryMp4').disabled=!rawVideo;$('download3d').disabled=$('video3d').hidden;}}
async function post(path,data,signal){if(path==='/api/voice'&&!(await backendReady))throw Error('Restart only Nexus Cartoon Studio (START-STUDIO.bat). The currently running server is from an older version.');const r=await fetch(path,{signal,method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});if(!r.ok)throw Error((await r.json()).error);return r;}
$('generate').onclick=()=>task(async()=>{stop();say('Local AI director is writing…');story=normalize({...await (await post('/api/story',{idea:$('idea').value,model:$('model').value,language:$('language').value})).json(),language:$('language').value});refresh();say('Storyboard ready. Edit any scene.');});
$('language').onchange=()=>{const pt=$('language').value==='pt';const previous=$('idea').value;if(previous==="Um pequeno leão e seu amigo coelho curioso encontram uma estrela caída em uma floresta encantada."||previous==='A little lion and his curious rabbit friend find a fallen star in an enchanted forest.')$('idea').value=pt?"Um pequeno leão e seu amigo coelho curioso encontram uma estrela caída em uma floresta encantada.":'A little lion and his curious rabbit friend find a fallen star in an enchanted forest.';if([demo.title,demoPt.title].includes(story.title)){story=structuredClone(pt?demoPt:demo);refresh();say(pt?'História original em português.':'Original English pilot loaded.');}else say('Language selected for next generated story.');};
$('episode').onclick=()=>{story=structuredClone(colorsEpisode);$('language').value='pt';refresh();say('Episódio carregado. Duração ajustada à fala.');};
$('demo').onclick=()=>{story=structuredClone($('language').value==='pt'?demoPt:demo);refresh();say('Original pilot loaded.');};
$('play').onclick=()=>{if(playing){stop();return;}task(async()=>{await prepareVoices();await play();});};$('stop').onclick=()=>{stop();time=0;draw();};$('seek').oninput=()=>{stop();time=Number($('seek').value);draw();};
const voiceCache=new Map();
let cancelRequested=false,voiceAbort=null;
function checkCancelled(){if(cancelRequested)throw Error("Production cancelled. Prepared voices are retained for retry.");}
async function prepareVoices(){
 $('lioVoicePreview').pause();
 if(buffers.length===story.scenes.length&&buffers.every(Boolean))return;
 stop();await initAudio();const prepared=[];const cache=voiceCache;const controls=[...document.querySelectorAll('input,select,textarea')],old=controls.map(c=>c.disabled);controls.forEach(c=>c.disabled=true);
 try{
 for(let i=0;i<story.scenes.length;i++){checkCancelled();say('Gerando voz '+(i+1)+' / '+story.scenes.length+'…');const scene=story.scenes[i],key=JSON.stringify(['expressive-v3',story.language,scene.speaker,scene.world,scene.action,scene.line]);let b=cache.get(key);if(!b){voiceAbort=new AbortController();const r=await post('/api/voice',{...scene,language:story.language},voiceAbort.signal);b=trimSpeech(audio,await audio.decodeAudioData(await r.arrayBuffer()));cache.set(key,b);if(cache.size>160)cache.delete(cache.keys().next().value);}const pcm=b.getChannelData(0);let peak=0;for(let j=0;j<pcm.length;j++)peak=Math.max(peak,Math.abs(pcm[j]));if(peak<.005)throw Error('Speech engine returned silent audio for scene '+(i+1)+'. Check the installed voice.');prepared.push(b);}
 checkCancelled();const durations=story.targetSeconds===300?fitFiveMinutes(story.scenes,prepared.map(b=>b.duration)):story.scenes.map((s,i)=>durationFor(s,prepared[i].duration));story.scenes.forEach((s,i)=>s.seconds=durations[i]);refresh();buffers=prepared;draw();say('Vozes sincronizadas · duração real '+Math.round(total(story))+' segundos. Sem pausas artificiais.');
 }finally{controls.forEach((c,i)=>c.disabled=old[i]);}
}
$('voice').onclick=()=>task(prepareVoices);
let auditionUrl='';
$('testLioVoice').onclick=()=>task(async()=>{
 stop();const player=$('lioVoicePreview');player.pause();
 if(auditionUrl){URL.revokeObjectURL(auditionUrl);auditionUrl='';}
 player.hidden=true;player.removeAttribute('src');player.load();
 const language=$('language').value;
 const line=language==='pt'?'Oba, amiguinho! Eu sou o Lio! Olha só, uma maçã vermelha! Vamos brincar juntos?':'Hello, little friend! I am Lio! Look, a red apple! Shall we play together?';
 say('Generating one expressive Lio voice sample…');
 const r=await post('/api/voice',{speaker:'Lio',language,line,world:'garden',action:'wave'});
 const wav=await r.blob();auditionUrl=URL.createObjectURL(wav);player.src=auditionUrl;player.hidden=false;
 say('Lio voice sample ready. Listen before rendering your movie.');
 await player.play().catch(()=>{});
});
function mouthLevel(index,t){const b=buffers[index],lead=leadFor(story.scenes[index]);if(!b||t<lead||t-lead>=b.duration)return 0;const pcm=b.getChannelData(0),center=Math.floor((t-lead)*b.sampleRate),radius=Math.floor(b.sampleRate*.095);let sum=0,n=0;for(let k=Math.max(0,center-radius);k<Math.min(pcm.length,center+radius);k++){sum+=pcm[k]*pcm[k];n++;}return Math.min(1,Math.max(0,(Math.sqrt(sum/Math.max(1,n))-.012)*9));}
// Export individual JPEG frames and a PCM audio track, not a browser recording.
const FPS=24;
function wavBlob(samples,rate){
 const b=new ArrayBuffer(44+samples.length*2),v=new DataView(b);
 function str(o,s){for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i));}
 str(0,'RIFF');v.setUint32(4,b.byteLength-8,true);str(8,'WAVE');str(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,samples.length*2,true);
 for(let i=0;i<samples.length;i++){const x=Math.max(-1,Math.min(1,samples[i]));v.setInt16(44+i*2,x<0?x*32768:x*32767,true);}
 return new Blob([b],{type:'audio/wav'});
}
async function exportAudio(seconds,visualOnly=false){
 const {samples,rate}=await mixSceneAudio(story,buffers,seconds,{requireAudible:!visualOnly});
 return wavBlob(samples,rate);
}
function jpeg(c){return new Promise((resolve,reject)=>c.toBlob(b=>b&&b.size?resolve(b):reject(Error('Could not draw video frame')),'image/jpeg',c.width>854?.72:.55));}
let renderedUrl='';
function clearRaeaPreview(){if(renderedUrl){URL.revokeObjectURL(renderedUrl);renderedUrl='';}$('raeaVideo').hidden=true;$('raeaVideo').removeAttribute('src');$('screen').hidden=false;}
async function renderBlender(){episodeStarted=performance.now();$('loadingTitle').textContent=story.movie?'Rendering full English movie':batchActive?'Generating all 10 stories':'Rendering Blender 3D video';$('loadingEpisode').textContent=batchPrefix+story.title;tickLoading();say('Checking Blender production engine…');finishedVideo=null;rawVideo=null;stop();clearRaeaPreview();const engine=await (await fetch('/api/production/engine')).json();if(!engine.version)throw Error('Blender not found. Set BLENDER_EXE or use your installed Blender.');say('Preparing '+(story.language==='en'?'English':'Brazilian Portuguese')+' voices…');await prepareVoices();say('Preparing animation timeline and sound effects…');const controls=[...document.querySelectorAll('input,select,textarea')],old=controls.map(c=>c.disabled);controls.forEach(c=>c.disabled=true);let poll;try{let start=0;const scenes=story.scenes.map((s,i)=>{const n=Math.max(1,Math.round(s.seconds*FPS)),entry={...s,action:actionFor(s),start,end:start+n,mouth:Array.from({length:n},(_,j)=>Math.round(mouthLevel(i,j/FPS)*1000)/1000),cues:cues(s)};start+=n;return entry;});if(start>14400)throw Error('Maximum 10 minutes');const quality=$('quality').value,hd=quality!=='sd',meta={qualityMode:quality==='eevee'?'eevee':'cinema',language:story.language,movie:story.movie===true,world:story.world||'garden',width:quality==='cinema'?1920:hd?1280:854,height:quality==='cinema'?1080:hd?720:480,frames:start,captions:$('captions').checked,scenes};const wav=await exportAudio(start/FPS),json=new TextEncoder().encode(JSON.stringify(meta)),header=new ArrayBuffer(4);new DataView(header).setUint32(0,json.length,false);say('Blender: rendering 3D animation, voices and effects…');poll=setInterval(async()=>{try{const s=await (await fetch('/api/production/status')).json();if(s.state==='running'&&s.message)say(s.message);}catch{}},1800);const r=await fetch('/api/production/render',{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:new Blob([header,json,wav],{type:'application/octet-stream'})});if(!r.ok)throw Error((await r.json()).error);const result=await r.blob();if(result.type!=='video/mp4'||!result.size)throw Error('No Blender MP4 returned');finishedVideo=result;renderedUrl=URL.createObjectURL(result);$('raeaVideo').src=renderedUrl;$('raeaVideo').hidden=false;$('screen').hidden=true;const review=await fetch('/api/production/status').then(r=>r.json()).catch(()=>({}));say((review.reviewWarning?review.reviewWarning+' ':'')+'Blender 3D MP4 ready: '+(result.size/1048576).toFixed(2)+' MB.');}finally{clearInterval(poll);controls.forEach((c,i)=>c.disabled=old[i]);}}
async function storybookRequest(action,id,payload=new Blob([]),fps=null){const response=await fetch('/api/storybook/'+action+(id?'?id='+encodeURIComponent(id):fps?'?fps='+fps:''),{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:payload});if(!response.ok)throw Error((await response.json()).error||'Frame renderer error');return response;}
async function renderStorybook(visualOnly=false){
 $('lioVoicePreview').pause();
 episodeStarted=performance.now();$('loadingTitle').textContent=visualOnly?'Quick visual test':story.movie?'Rendering full 10-chapter movie':'Rendering illustrated movie';$('loadingEpisode').textContent=story.title;
 finishedVideo=null;rawVideo=null;stop();clearRaeaPreview();const vector=$('quality').value==='vector720';if(!vector){say('Loading original movie artwork…');await loadStorybook();artReady=true;} $('cancelRender').hidden=false;$('cancelRender').disabled=false;
 if(!visualOnly)await prepareVoices();
 const controls=[...document.querySelectorAll('input,select,textarea')],old=controls.map(c=>c.disabled);controls.forEach(c=>c.disabled=true);
 const width=$('quality').value==='storybook1080'?1920:1280,height=width*9/16;
 const fps=vector?24:Number($('frameRate').value);if(![24,30,60].includes(fps))throw Error('Unsupported frame rate');
 const originalTime=time,originalWidth=canvas.width,originalHeight=canvas.height;
 let session=null;try{
  const frames=Math.ceil(total(story)*fps-1e-7);if(frames>1200*fps)throw Error('Maximum 20 minutes');
  say('Mixing dialogue and sound effects (no music)…');const wav=await exportAudio(frames/fps,visualOnly);
  session=(await (await storybookRequest('begin',null,wav,fps)).json()).id;
  exportingFrames=true;transitionCache=null;canvas.width=width;canvas.height=height;
  let batch=[],bytes=0;const frameStarted=performance.now();
  for(let f=0;f<frames;f++){
   checkCancelled();time=f/fps;draw();
   const frame=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Frame encoding failed')),'image/jpeg',vector ? .80 : .89));
   batch.push(frame);bytes+=frame.size;
   if(batch.length>=32||bytes>=12*1024*1024||f===frames-1){
    await storybookRequest('chunk',session,new Blob(batch));batch=[];bytes=0;
    const remaining=(performance.now()-frameStarted)/(f+1)*(frames-f-1);say(fps+' FPS · Frames '+(f+1).toLocaleString()+' / '+frames.toLocaleString()+' · '+Math.round(100*(f+1)/frames)+'% · ETA '+elapsed(remaining));
    await new Promise(r=>setTimeout(r,0));
   }
  }
  checkCancelled();$('cancelRender').hidden=true;say('Finishing MP4…');const response=await storybookRequest('finish',session);session=null;
  const mp4=await response.blob();if(mp4.type!=='video/mp4'||!mp4.size)throw Error('No MP4 returned');
  finishedVideo=mp4;renderedUrl=URL.createObjectURL(mp4);$('raeaVideo').src=renderedUrl;$('raeaVideo').hidden=false;canvas.hidden=true;
  say('MP4 pronto · '+Math.round(total(story))+' segundos · '+(mp4.size/1048576).toFixed(1)+' MB. Salvo em exports/storybook.');
 }finally{
  if(session)await storybookRequest('cancel',session).catch(()=>{});
  exportingFrames=false;canvas.width=originalWidth;canvas.height=originalHeight;time=originalTime;controls.forEach((c,i)=>c.disabled=old[i]);draw();
 }
}
async function renderVideo(){if(story.scenes.some(s=>Number.isInteger(s.scenerySeed))){$('quality').value='vector720';return renderStorybook();}return $('quality').value==='vector720'||$('quality').value.startsWith('storybook')?renderStorybook():renderBlender();}
$('export').onclick=()=>task(renderVideo);
$('retryMp4').onclick=()=>task(renderVideo);
$('downloadFinished').onclick=()=>{if(finishedVideo)download(finishedVideo,story.title.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9]+/g,'-').toLowerCase()+'.mp4');};
$('save').onclick=()=>download(new Blob([JSON.stringify(story,null,2)],{type:'application/json'}),'nexus-project.json');$('open').onchange=async()=>{try{if(busy)return;story=normalize(JSON.parse(await $('open').files[0].text()));$('language').value=story.language;refresh();say('Project loaded.');}catch(e){say(e.message);}};
const backendReady=fetch('/api/status',{cache:'no-store'}).then(r=>r.json()).then(s=>{$('status').textContent=(s.models.length?'● Ollama online':'○ Ollama offline')+' · '+(s.voice?'Nexus AI voices ready':'Start Nexus Voice Studio')+' · No CUDA';if(s.models.length){$('model').replaceChildren(...s.models.map(n=>new Option(n,n)));if(s.models.includes('qwen3:8b'))$('model').value='qwen3:8b';}if(!s.voiceProfileVersion){$('engineStatus').textContent='Studio server is from an older version. Close only the Cartoon Studio terminal, then start START-STUDIO.bat again.';return false;}return true;}).catch(()=>{$('status').textContent='Local server unavailable';return false;});
refresh();
$('captions').onchange=()=>draw();$('frameRate').onchange=()=>updateQualityBadge();
$('saveFrame').onclick=()=>{draw();canvas.toBlob(b=>{if(b)download(b,'nexus-cartoon-quality.png');},'image/png');};

let cinemaApproved=false,cinemaBusy=false;
async function checkAssets(){try{const r=await fetch('/api/3d/assets');const assets=await r.json();const ready=['lio','pip','environment'].every(k=>assets[k]?.length===1);$('assetStatus').textContent=['lio','pip','environment'].map(k=>k+': '+(assets[k]?.join(', ')||'missing')).join(' | ');$('still3d').disabled=!ready||cinemaBusy;return ready;}catch(e){$('assetStatus').textContent=e.message;return false;}}
$('checkAssets').onclick=()=>{cinemaApproved=false;$('preview3d').disabled=true;checkAssets();};
for(const id of ['lioYaw','pipYaw','environmentScale','environmentX','environmentY','environmentZ'])$(id).onchange=()=>{cinemaApproved=false;$('preview3d').disabled=true;};
async function cinema(mode){if(cinemaBusy||busy)return;if(mode==='video'&&!cinemaApproved)return;cinemaBusy=true;stop();$('still3d').disabled=true;$('preview3d').disabled=true;$('download3d').disabled=true;$('video3d').hidden=true;if(mode==='still'){$('image3d').hidden=true;cinemaApproved=false;}try{const options={mode};for(const id of ['lioYaw','pipYaw','environmentScale','environmentX','environmentY','environmentZ'])options[id]=Number($(id).value);await post('/api/3d/start',options);for(;;){await new Promise(r=>setTimeout(r,1500));const r=await fetch('/api/3d/status',{cache:'no-store'});if(!r.ok)throw Error('3D status unavailable');const s=await r.json();$('status3d').textContent=s.message;if(s.status==='error')throw Error(s.message);if(s.status==='still'){const im=$('image3d');im.src='/api/3d/still?'+Date.now();im.hidden=false;cinemaApproved=true;break;}if(s.status==='done'){const v=$('video3d');v.src='/api/3d/video?'+Date.now();v.hidden=false;$('download3d').disabled=false;break;}}}catch(e){$('status3d').textContent=e.message;}finally{cinemaBusy=false;await checkAssets();$('preview3d').disabled=!cinemaApproved;}}
$('still3d').onclick=()=>cinema('still');$('preview3d').onclick=()=>cinema('video');
$('download3d').onclick=async()=>{const r=await fetch('/api/3d/video');if(r.ok)download(await r.blob(),'nexus-3d-preview.mp4');};
checkAssets();

function loadEpisode(ep){clearRaeaPreview();if(cinemaBusy)throw Error('Aguarde o render 3D terminar.');story=normalize(structuredClone(ep));$('language').value=story.language;refresh();}
function fileName(ep){return ep.title.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9]+/g,'-').toLowerCase()+'.mp4';}
const completed=new Map();
function showCompleted(){const box=$('batchResults');box.replaceChildren();for(const [id,entry] of completed){const b=document.createElement('button');b.textContent='↓ '+entry.title+' ('+(entry.blob.size/1048576).toFixed(1)+' MB)';b.onclick=()=>download(entry.blob,entry.name);box.append(b);}}
$('stopBatch').onclick=()=>{batchStop=true;$('stopBatch').disabled=true;};
$('generateAll').onclick=()=>$('generateMovie').click();
$('generateAll').disabled=false;
for(const [i,ep] of episodes.entries()){const card=document.createElement('div');card.className='episode-card';const img=document.createElement('canvas');img.width=160;img.height=90;try{const p=img.getContext('2d');p.scale(160/1280,90/720);paintWorld(p,ep.world);actor(p,405,435,'Lio',.4,'wave',0,false);actor(p,875,435,'Pip',.4,'idle',0,false);card.append(img);}catch(e){console.warn('Thumbnail unavailable:',ep.id,e);}const name=document.createElement('strong');name.textContent=String(i+1).padStart(2,'0')+' '+ep.icon+' '+ep.title.replace('Lio e Pip: ','');card.append(name);const prev=document.createElement('button');prev.textContent='Prévia';prev.onclick=()=>task(async()=>{loadEpisode(ep);say('Prévia carregada.');});const gen=document.createElement('button');gen.className='primary';gen.textContent='Gerar MP4';gen.onclick=()=>task(async()=>{loadEpisode(ep);await renderVideo();});const actions=document.createElement('div');actions.className='episode-actions';actions.append(prev,gen);card.append(actions);$('episodeLibrary').append(card);}

$('engineStatus').textContent='Fast vector 2D ready · optional Storybook artwork';
$('cancelRender').onclick=()=>{cancelRequested=true;voiceAbort?.abort();$('cancelRender').disabled=true;say('Cancelling production…');};
$('quality').onchange=async()=>{clearRaeaPreview();transitionCache=null;if($('quality').value.startsWith('storybook')&&!artReady){try{await loadStorybook();artReady=true;}catch(e){say(e.message);$('quality').value='vector720';}}draw();};

// Preview creates and archives an original adventure. Render uses that exact
// preview, so the story being reviewed is the story that gets exported.
let renderedAdventureId=null;
async function showAdventureHistory(){
 const box=$('adventureHistory');try{
  const response=await fetch('/api/episode-history',{cache:'no-store'});if(!response.ok)throw Error('Reinicie o Studio para ativar o histórico.');
  const list=await response.json();box.replaceChildren();
  if(!list.length)box.textContent='Nenhuma aventura nova ainda.';
  for(const ep of list){const button=document.createElement('button');button.textContent=ep.title;button.title=new Date(ep.createdAt).toLocaleString();button.onclick=()=>task(async()=>{loadEpisode(ep);renderedAdventureId=null;$('quality').value='vector720';draw();say('Aventura recuperada do histórico.');});box.append(button);}
 }catch(e){box.textContent=e.message;}
}
async function createAdventure(){
 say('Criando uma nova aventura original…');
 const ep=await (await post('/api/new-episode',{language:$('language').value,theme:$('episodeTheme').value,model:$('model').value})).json();
 loadEpisode(ep);$('quality').value='vector720';$('episodeTheme').value='';draw();await showAdventureHistory();
 say(ep.source==='original-library'?'Nova aventura original da biblioteca pronta, sem esperar o Ollama.':'Nova aventura pronta! Revise a história antes de gerar o MP4.');
}
$('generateMovie').onclick=()=>task(async()=>{
 if(!story.episodeId||story.episodeId===renderedAdventureId||story.language!==$('language').value||$('episodeTheme').value.trim())await createAdventure();
 $('quality').value='vector720';draw();await renderStorybook();renderedAdventureId=story.episodeId;
});
$('previewMovie').onclick=()=>task(createAdventure);
showAdventureHistory();

$('testSync').onclick=()=>task(async()=>{
 const language=$('language').value;
 const ep=await (await post('/api/new-episode',{language,theme:language==='pt'?'O Mistério do Arco-Íris':'The Rainbow Mystery',model:$('model').value})).json();
 const shots=[ep.scenes.find(s=>sceneDirection(s).effect==='heart-flower'),ep.scenes.find(s=>sceneDirection(s).effect==='fish'),ep.scenes.find(s=>sceneDirection(s).action==='open-arms')];
 if(shots.some(s=>!s))throw Error('Faltam cenas de teste. Reinicie o Studio após atualizar.');
 loadEpisode({...ep,episodeId:undefined,movie:false,targetSeconds:undefined,title:'Lio e Pip — Teste de sincronização',scenes:shots.map((s,i)=>({...s,transition:i?'stars':''}))});
 $('quality').value='vector720';await showAdventureHistory();await renderStorybook();
 say('Teste pronto. Confira a flor-coração, um peixinho e os braços abertos. Para o filme completo, abra O Mistério do Arco-Íris no histórico.');
});

$('goldSample').onclick=()=>task(async()=>{const sample=fiveMinuteMovie($('language').value);sample.title='Lio & Pip — 8-second page-turn test';sample.movie=false;delete sample.targetSeconds;sample.scenes=[{...sample.scenes[0],seconds:4},{...sample.scenes[20],seconds:4,transition:'stars'}];loadEpisode(sample);$('quality').value='vector720';draw();await renderStorybook(true);});
