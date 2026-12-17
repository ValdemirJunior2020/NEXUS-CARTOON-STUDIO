import {paintWorld,worldMotion,indoor} from './worlds.mjs';
import {demo,demoPt,colorsEpisode,normalize,total,at} from './story.mjs';
import {episodes} from './library.mjs';
import {paintEffects} from './effects.mjs';
import {background,actor,foreground} from './art.mjs';
import {LEAD,actionFor,cues,clapAmount,durationFor,trimSpeech,sound} from './cues.mjs';
const $=id=>document.getElementById(id), canvas=$('screen'),ctx=canvas.getContext('2d');
let story=structuredClone(colorsEpisode), time=0, playing=false, busy=false, last=0, audio=null, buffers=[], source=null, recorder=null, chunks=[], destination=null, currentScene=-1;
let finishedVideo=null, rawVideo=null, packetQuality='sd';let batchPrefix='',batchStop=false;
let batchActive=false;const say=s=>{const msg=batchPrefix+s;$('message').textContent=msg;if(batchActive)$('batchStatus').textContent=msg;};
function ellipse(x,y,rx,ry,c){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();}
function line(x,y,x2,y2,c,w){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.stroke();}
let fxNodes=[];
function draw(){const {s,i,local}=at(story,time);const action=actionFor(s),clap=clapAmount(s,local);if(!paintWorld(ctx,story.world))background(ctx,s.setting,story.title===colorsEpisode.title||s.setting!=='forest');worldMotion(ctx,story.world,local);
ctx.save();const zoom=1+.035*(.5-.5*Math.cos(Math.min(1,local/Math.max(1,s.seconds))*Math.PI));ctx.translate(640,365);ctx.scale(zoom,zoom);ctx.translate(-640,-365);
paintEffects(ctx,s,local);
actor(ctx,405,435,'Lio',local,action==='clap'?'clap':s.speaker==='Lio'?action:'idle',s.speaker==='Lio'?mouthLevel(i,local):0,s.speaker==='Lio',clap);
actor(ctx,875,435,'Pip',local,action==='clap'?'clap':s.speaker==='Pip'?action:'idle',s.speaker==='Pip'?mouthLevel(i,local):0,s.speaker==='Pip',clap);if(!indoor(story.world))foreground(ctx,s.setting,local);ctx.restore();
const fade=Math.min(1,local/.28);if(i>0&&fade<1){ctx.fillStyle='rgba(255,244,220,'+((1-fade)*.20)+')';ctx.fillRect(0,0,1280,615);}
// Clean picture-first presentation; optional captions, no debug watermark.
if($('captions').checked){ctx.font='bold 25px system-ui';ctx.textAlign='center';let words=s.line.split(/\s+/),lines=[''];for(const w of words){let n=lines.length-1;if(ctx.measureText(lines[n]+' '+w).width>1070&&lines[n])lines.push(w);else lines[n]+=(lines[n]?' ':'')+w;}const shown=lines.slice(0,2),top=680-shown.length*30;ctx.fillStyle='#243348b8';ctx.beginPath();ctx.roundRect(70,top-15,1140,shown.length*30+26,18);ctx.fill();ctx.fillStyle='#fff';shown.forEach((v,j)=>ctx.fillText(v,640,top+12+j*30,1070));}
$('seek').value=time;$('clock').textContent=Math.floor(time/60)+':'+String(Math.floor(time%60)).padStart(2,'0');if(!busy||playing)document.querySelectorAll('.scene').forEach((el,j)=>el.classList.toggle('active',j===i));}
function stopAudio(){for(const n of fxNodes){try{n.stop()}catch{}}fxNodes=[];if(source){try{source.stop()}catch{}source=null;}currentScene=-1;}
async function initAudio(){if(!audio){audio=new AudioContext();destination=audio.createMediaStreamDestination();}await audio.resume();}
function syncAudio(){const {s,i,local}=at(story,time);if(i===currentScene)return;stopAudio();currentScene=i;if(!audio)return;for(const q of cues(s))if(q.at>=local)fxNodes.push(sound(audio,q.type,audio.currentTime+q.at-local));const b=buffers[i],skip=Math.max(0,local-LEAD);if(b&&skip<b.duration){source=audio.createBufferSource();source.buffer=b;source.connect(audio.destination);source.connect(destination);const d=Math.min(b.duration-skip,s.seconds-Math.max(local,LEAD));if(d>0)source.start(audio.currentTime+Math.max(0,LEAD-local),skip,d);}}
function tick(now){if(!playing)return;time+=Math.min(.2,(now-last)/1000);last=now;if(time>=total(story)){time=total(story);draw();stop();return;}syncAudio();draw();requestAnimationFrame(tick);}
function stop(){playing=false;stopAudio();$('play').textContent='▶ Play';if(recorder&&recorder.state==='recording')recorder.stop();}
async function play(){if(playing){stop();return;}if(time>=total(story))time=0;await initAudio();playing=true;last=performance.now();$('play').textContent='Ⅱ Pause';requestAnimationFrame(tick);}
function download(blob,name){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function refresh(){stop();time=0;buffers=[];finishedVideo=null;rawVideo=null;$('downloadFinished').disabled=true;$('retryMp4').hidden=true;$('retryMp4').disabled=true;$('title').textContent=story.title;$('seek').max=total(story);$('scenes').replaceChildren();story.scenes.forEach((s,i)=>{const card=document.createElement('div');card.className='scene';const h=document.createElement('strong');h.textContent='SCENE '+String(i+1).padStart(2,'0')+' · '+s.speaker;card.append(h);for(const [key,options] of [['setting',['forest','space','village','meadow','pond','garden']],['speaker',['Lio','Pip']],['action',['walk','jump','wave','idle','clap']]]){const select=document.createElement('select');for(const v of options)select.add(new Option(v,v));select.value=s[key];select.setAttribute('aria-label',key);select.onchange=()=>{s[key]=select.value;buffers=[];stop();draw();};card.append(select);}const text=document.createElement('textarea');text.value=s.line;text.maxLength=180;text.setAttribute('aria-label','Dialogue');text.onchange=()=>{s.line=text.value;buffers=[];stop();draw();};card.append(text);const dur=document.createElement('input');dur.type='number';dur.min=3;dur.max=20;dur.value=s.seconds;dur.setAttribute('aria-label','Seconds');dur.onchange=()=>{s.seconds=Math.max(3,Math.min(20,Number(dur.value)||6));dur.value=s.seconds;$('seek').max=total(story);time=Math.min(time,total(story));stop();draw();};card.append(dur);$('scenes').append(card);});draw();}
async function task(fn){if(busy)return;busy=true;document.querySelectorAll('button').forEach(b=>b.disabled=true);try{await fn();}catch(e){say(e.message);}finally{busy=false;document.querySelectorAll('button').forEach(b=>b.disabled=false);$('downloadFinished').disabled=!finishedVideo;$('stopBatch').hidden=true;$('retryMp4').hidden=!rawVideo;$('retryMp4').disabled=!rawVideo;$('download3d').disabled=$('video3d').hidden;}}
async function post(path,data){const r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});if(!r.ok)throw Error((await r.json()).error);return r;}
$('generate').onclick=()=>task(async()=>{stop();say('Local AI director is writing…');story=normalize({...await (await post('/api/story',{idea:$('idea').value,model:$('model').value,language:$('language').value})).json(),language:$('language').value});refresh();say('Storyboard ready. Edit any scene.');});
$('language').onchange=()=>{const pt=$('language').value==='pt';const previous=$('idea').value;if(previous==="Um pequeno leão e seu amigo coelho curioso encontram uma estrela caída em uma floresta encantada."||previous==='A little lion and his curious rabbit friend find a fallen star in an enchanted forest.')$('idea').value=pt?"Um pequeno leão e seu amigo coelho curioso encontram uma estrela caída em uma floresta encantada.":'A little lion and his curious rabbit friend find a fallen star in an enchanted forest.';if([demo.title,demoPt.title].includes(story.title)){story=structuredClone(pt?demoPt:demo);refresh();say(pt?'História original em português.':'Original English pilot loaded.');}else say('Language selected for next generated story.');};
$('episode').onclick=()=>{story=structuredClone(colorsEpisode);$('language').value='pt';refresh();say('Episódio carregado. Duração ajustada à fala.');};
$('demo').onclick=()=>{story=structuredClone($('language').value==='pt'?demoPt:demo);refresh();say('Original pilot loaded.');};
$('play').onclick=()=>{if(playing){stop();return;}task(async()=>{await prepareVoices();await play();});};$('stop').onclick=()=>{stop();time=0;draw();};$('seek').oninput=()=>{stop();time=Number($('seek').value);draw();};
async function prepareVoices(){
 if(buffers.length===story.scenes.length&&buffers.every(Boolean))return;
 stop();await initAudio();const prepared=[];const cache=new Map();const controls=[...document.querySelectorAll('input,select,textarea')],old=controls.map(c=>c.disabled);controls.forEach(c=>c.disabled=true);
 try{
 for(let i=0;i<story.scenes.length;i++){say('Gerando voz '+(i+1)+' / '+story.scenes.length+'…');const scene=story.scenes[i],key=scene.speaker+'|'+scene.line;let b=cache.get(key);if(!b){const r=await post('/api/voice',{...scene,language:story.language});b=trimSpeech(audio,await audio.decodeAudioData(await r.arrayBuffer()));cache.set(key,b);}const pcm=b.getChannelData(0);let peak=0;for(let j=0;j<pcm.length;j++)peak=Math.max(peak,Math.abs(pcm[j]));if(peak<.005)throw Error('Speech engine returned silent audio for scene '+(i+1)+'. Check the installed voice.');prepared.push(b);}
 story.scenes.forEach((s,i)=>s.seconds=durationFor(s,prepared[i].duration));refresh();buffers=prepared;draw();say('Character voices ready. Playback and MP4 include dialogue.');
 }finally{controls.forEach((c,i)=>c.disabled=old[i]);}
}
$('voice').onclick=()=>task(prepareVoices);
function mouthLevel(index,t){const b=buffers[index];if(!b||t<LEAD||t-LEAD>=b.duration)return 0;const pcm=b.getChannelData(0),center=Math.floor((t-LEAD)*b.sampleRate),radius=Math.floor(b.sampleRate*.018);let sum=0,n=0;for(let k=Math.max(0,center-radius);k<Math.min(pcm.length,center+radius);k++){sum+=pcm[k]*pcm[k];n++;}return Math.min(1,Math.max(0,(Math.sqrt(sum/Math.max(1,n))-.012)*9));}
// Export individual JPEG frames and a PCM audio track, not a browser recording.
const FPS=24;
function wavBlob(samples,rate){
 const b=new ArrayBuffer(44+samples.length*2),v=new DataView(b);
 function str(o,s){for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i));}
 str(0,'RIFF');v.setUint32(4,b.byteLength-8,true);str(8,'WAVE');str(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,samples.length*2,true);
 for(let i=0;i<samples.length;i++){const x=Math.max(-1,Math.min(1,samples[i]));v.setInt16(44+i*2,x<0?x*32768:x*32767,true);}
 return new Blob([b],{type:'audio/wav'});
}
async function exportAudio(seconds){
 const rate=24000,offline=new OfflineAudioContext(1,Math.ceil(seconds*rate),rate);let offset=0;
 for(let i=0;i<story.scenes.length;i++){const s=story.scenes[i];if(buffers[i]&&offset<seconds){const node=offline.createBufferSource();node.buffer=buffers[i];node.connect(offline.destination);const d=Math.min(s.seconds-LEAD,buffers[i].duration,seconds-offset-LEAD);if(d>0)node.start(offset+LEAD,0,d);}for(const q of cues(s))if(offset+q.at<seconds)sound(offline,q.type,offset+q.at);offset+=s.seconds;}
 // Original soft pentatonic music and gentle scene chimes, mixed below dialogue.
 const notes=[261.63,329.63,392,440,392,329.63,293.66,261.63];for(let t=0,k=0;t<seconds;t+=.8,k++){const o=offline.createOscillator(),g=offline.createGain();o.type='sine';o.frequency.value=notes[k%notes.length];g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.018,t+.05);g.gain.exponentialRampToValueAtTime(.0001,t+.65);o.connect(g);g.connect(offline.destination);o.start(t);o.stop(t+.7);}
 const rendered=await offline.startRendering();const samples=rendered.getChannelData(0);let peak=0;for(let i=0;i<samples.length;i++)peak=Math.max(peak,Math.abs(samples[i]));if(peak<.005)throw Error('Audio mix is silent; export stopped.');return wavBlob(samples,rate);
}
function jpeg(c){return new Promise((resolve,reject)=>c.toBlob(b=>b&&b.size?resolve(b):reject(Error('Could not draw video frame')),'image/jpeg',c.width>854?.72:.55));}
async function renderVideo(){
 finishedVideo=null;rawVideo=null;stop();await prepareVoices();const previous=time;
 const controls=[...document.querySelectorAll('input,select,textarea')],old=controls.map(c=>c.disabled);controls.forEach(c=>c.disabled=true);
 try{
 const count=Math.ceil(total(story)*FPS);if(count<1||count>14400)throw Error('Export supports up to ten minutes.');
 const preview=document.createElement('canvas');preview.width=$('quality').value==='hd'?1280:854;preview.height=$('quality').value==='hd'?720:480;const pc=preview.getContext('2d');const frames=[];let bytes=0;
 for(let i=0;i<count;i++){time=i/FPS;draw();pc.drawImage(canvas,0,0,preview.width,preview.height);const frame=await jpeg(preview);frames.push(frame);bytes+=frame.size;if(bytes>650*1024*1024)throw Error('Frame data exceeds 650 MB. Choose 480p or shorten the story.');if(i%24===0){say('Renderizando vídeo: '+Math.floor(100*(i+1)/count)+'% ('+(i+1)+'/'+count+')');await new Promise(resolve=>setTimeout(resolve,0));}}
 say('Encoding audio and MP4…');const audio=await exportAudio(count/FPS);
 // JPEG image2pipe can read concatenated complete JPEG images.
 const video=new Blob(frames,{type:'application/octet-stream'});const prefix=new ArrayBuffer(4);new DataView(prefix).setUint32(0,audio.size,false);
 packetQuality=preview.width>854?'hd':'sd';rawVideo=new Blob([prefix,audio,video],{type:'application/octet-stream'});await compressVideo();
 }finally{time=previous;draw();controls.forEach((c,i)=>c.disabled=old[i]);}
}
$('export').onclick=()=>task(renderVideo);
async function compressVideo(){say('Encoding compressed MP4 with FFmpeg…');const r=await fetch('/api/render-frames?quality='+packetQuality,{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:rawVideo});if(!r.ok)throw Error((await r.json()).error+' Click Retry MP4.');const result=await r.blob();if(result.type!=='video/mp4'||!result.size)throw Error('No MP4 returned. Retry encoding.');finishedVideo=result;rawVideo=null;say('MP4 ready: '+(result.size/1048576).toFixed(2)+' MB. Click Download Finished Video. '+(buffers.length?'Dialogue included.':'Silent video: prepare voices for dialogue.'));}
$('retryMp4').onclick=()=>task(async()=>{if(rawVideo)await compressVideo();});
$('downloadFinished').onclick=()=>{if(finishedVideo)download(finishedVideo,story.title.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9]+/g,'-').toLowerCase()+'.mp4');};
$('save').onclick=()=>download(new Blob([JSON.stringify(story,null,2)],{type:'application/json'}),'nexus-project.json');$('open').onchange=async()=>{try{if(busy)return;story=normalize(JSON.parse(await $('open').files[0].text()));$('language').value=story.language;refresh();say('Project loaded.');}catch(e){say(e.message);}};
fetch('/api/status').then(r=>r.json()).then(s=>{$('status').textContent=(s.models.length?'● Ollama online':'○ Ollama offline')+' · '+(s.voice?'Nexus AI voices ready':'Start Nexus Voice Studio')+' · No CUDA';if(s.models.length){$('model').replaceChildren(...s.models.map(n=>new Option(n,n)));if(s.models.includes('qwen3:8b'))$('model').value='qwen3:8b';}}).catch(()=>{$('status').textContent='Local server unavailable';});
refresh();
$('captions').onchange=()=>draw();
$('saveFrame').onclick=()=>{draw();canvas.toBlob(b=>{if(b)download(b,'nexus-cartoon-quality.png');},'image/png');};

let cinemaApproved=false,cinemaBusy=false;
async function checkAssets(){try{const r=await fetch('/api/3d/assets');const assets=await r.json();const ready=['lio','pip','environment'].every(k=>assets[k]?.length===1);$('assetStatus').textContent=['lio','pip','environment'].map(k=>k+': '+(assets[k]?.join(', ')||'missing')).join(' | ');$('still3d').disabled=!ready||cinemaBusy;return ready;}catch(e){$('assetStatus').textContent=e.message;return false;}}
$('checkAssets').onclick=()=>{cinemaApproved=false;$('preview3d').disabled=true;checkAssets();};
for(const id of ['lioYaw','pipYaw','environmentScale','environmentX','environmentY','environmentZ'])$(id).onchange=()=>{cinemaApproved=false;$('preview3d').disabled=true;};
async function cinema(mode){if(cinemaBusy||busy)return;if(mode==='video'&&!cinemaApproved)return;cinemaBusy=true;stop();$('still3d').disabled=true;$('preview3d').disabled=true;$('download3d').disabled=true;$('video3d').hidden=true;if(mode==='still'){$('image3d').hidden=true;cinemaApproved=false;}try{const options={mode};for(const id of ['lioYaw','pipYaw','environmentScale','environmentX','environmentY','environmentZ'])options[id]=Number($(id).value);await post('/api/3d/start',options);for(;;){await new Promise(r=>setTimeout(r,1500));const r=await fetch('/api/3d/status',{cache:'no-store'});if(!r.ok)throw Error('3D status unavailable');const s=await r.json();$('status3d').textContent=s.message;if(s.status==='error')throw Error(s.message);if(s.status==='still'){const im=$('image3d');im.src='/api/3d/still?'+Date.now();im.hidden=false;cinemaApproved=true;break;}if(s.status==='done'){const v=$('video3d');v.src='/api/3d/video?'+Date.now();v.hidden=false;$('download3d').disabled=false;break;}}}catch(e){$('status3d').textContent=e.message;}finally{cinemaBusy=false;await checkAssets();$('preview3d').disabled=!cinemaApproved;}}
$('still3d').onclick=()=>cinema('still');$('preview3d').onclick=()=>cinema('video');
$('download3d').onclick=async()=>{const r=await fetch('/api/3d/video');if(r.ok)download(await r.blob(),'nexus-3d-preview.mp4');};
checkAssets();

function loadEpisode(ep){if(cinemaBusy)throw Error('Aguarde o render 3D terminar.');story=normalize(structuredClone(ep));$('language').value='pt';refresh();}
function fileName(ep){return ep.title.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9]+/g,'-').toLowerCase()+'.mp4';}
const completed=new Map();
function showCompleted(){const box=$('batchResults');box.replaceChildren();for(const [id,entry] of completed){const b=document.createElement('button');b.textContent='↓ '+entry.title+' ('+(entry.blob.size/1048576).toFixed(1)+' MB)';b.onclick=()=>download(entry.blob,entry.name);box.append(b);}}
$('stopBatch').onclick=()=>{batchStop=true;$('stopBatch').disabled=true;};
$('generateAll').onclick=()=>{if(busy){$('batchStatus').textContent='Já existe uma geração em andamento.';return;}batchActive=true;$('batchStatus').textContent='Iniciando geração de 10 histórias…';return task(async()=>{let done=0;batchStop=false;try{if(cinemaBusy)throw Error('Aguarde o render 3D terminar.');$('stopBatch').hidden=false;$('stopBatch').disabled=false;await new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)));for(const [i,ep] of episodes.entries()){if(batchStop)break;batchPrefix='['+(i+1)+'/10] ';say('Preparando '+ep.title);loadEpisode(ep);await renderVideo();if(!finishedVideo)throw Error('MP4 não disponível.');completed.set(ep.id,{title:ep.title,blob:finishedVideo,name:fileName(ep)});showCompleted();done++;}batchPrefix='';say(done+' de 10 vídeos prontos. Baixe os arquivos na lista.');}catch(e){batchPrefix='';say('Erro após '+done+' de 10 vídeos: '+e.message);throw e;}finally{batchPrefix='';$('stopBatch').hidden=true;batchActive=false;}});};
$('generateAll').disabled=false;
for(const [i,ep] of episodes.entries()){const card=document.createElement('div');card.className='episode-card';const img=document.createElement('canvas');img.width=160;img.height=90;try{const p=img.getContext('2d');p.scale(160/1280,90/720);paintWorld(p,ep.world);actor(p,405,435,'Lio',.4,'wave',0,false);actor(p,875,435,'Pip',.4,'idle',0,false);card.append(img);}catch(e){console.warn('Thumbnail unavailable:',ep.id,e);}const name=document.createElement('strong');name.textContent=String(i+1).padStart(2,'0')+' '+ep.icon+' '+ep.title.replace('Lio e Pip: ','');card.append(name);const prev=document.createElement('button');prev.textContent='Prévia';prev.onclick=()=>task(async()=>{loadEpisode(ep);say('Prévia carregada.');});const gen=document.createElement('button');gen.className='primary';gen.textContent='Gerar MP4';gen.onclick=()=>task(async()=>{loadEpisode(ep);await renderVideo();});const actions=document.createElement('div');actions.className='episode-actions';actions.append(prev,gen);card.append(actions);$('episodeLibrary').append(card);}
