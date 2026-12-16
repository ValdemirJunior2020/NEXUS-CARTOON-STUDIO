import {demo,demoPt,colorsEpisode,normalize,total,at} from './story.mjs';
import {paintEffects} from './effects.mjs';
const $=id=>document.getElementById(id), canvas=$('screen'),ctx=canvas.getContext('2d');
let story=structuredClone(colorsEpisode), time=0, playing=false, busy=false, last=0, audio=null, buffers=[], source=null, recorder=null, chunks=[], destination=null, currentScene=-1;
let finishedVideo=null, rawVideo=null;
const say=s=>$('message').textContent=s;
function ellipse(x,y,rx,ry,c){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();}
function line(x,y,x2,y2,c,w){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.stroke();}
function character(x,y,name,t,action,talking){const rabbit=name==='Pip',fur=rabbit?'#e4e9f9':'#f5bc65',dark=rabbit?'#a6a8d4':'#b66d39';const jump=action==='jump'?Math.abs(Math.sin(t*2.5))*45:0;ctx.save();ctx.translate(x+(action==='walk'?Math.sin(t*1.5)*38:0),y-jump);ellipse(0,160+jump,91,15,'#0004');const swing=action==='walk'?Math.sin(t*4)*25:0;line(-29,89,-35+swing,147,dark,26);line(29,89,35-swing,147,dark,26);ellipse(-35+swing,151,22,13,fur);ellipse(35-swing,151,22,13,fur);ellipse(0,55,65,87,fur);ellipse(0,70,40,56,rabbit?'#fff5ed':'#ffe4ae');line(-45,26,-83,66+Math.sin(t*4)*8,fur,26);line(45,26,83,action==='wave'? -42+Math.sin(t*4)*25:65,fur,26);
if(rabbit){ellipse(-39,-135,22,65,fur);ellipse(39,-135,22,65,fur);ellipse(-39,-140,10,44,'#efa6b8');ellipse(39,-140,10,44,'#efa6b8');}else{for(let i=0;i<12;i++){let a=i*Math.PI/6;ellipse(Math.cos(a)*65,-63+Math.sin(a)*65,37,37,dark);}ellipse(-62,-116,25,25,fur);ellipse(62,-116,25,25,fur);}
ellipse(0,-63,72,69,fur);ellipse(0,-35,45,30,'#fff0d4');const blink=(t%4.3)>4.12;for(const p of [-26,26]){ellipse(p,-76,13,blink?2:18,'#fff');if(!blink){ellipse(p+3,-74,7,11,'#252239');ellipse(p+5,-79,2.5,3,'#fff');}}ellipse(0,-47,13,9,'#624653');ellipse(0,-23, 11+6*talking,4+17*talking,'#733e48');ctx.fillStyle='#fff';ctx.font='bold 19px system-ui';ctx.textAlign='center';ctx.fillText(name,0,191);ctx.restore();}
function draw(){const {s,i,local}=at(story,time);const space=s.setting==='space';const village=s.setting==='village';const bright=['meadow','garden','pond'].includes(s.setting);const g=ctx.createLinearGradient(0,0,0,720);g.addColorStop(0,space?'#121333':village?'#e6a77f':bright?'#75c7ef':'#173e54');g.addColorStop(1,space?'#644b87':village?'#fbe3ad':bright?'#e4f6cd':'#80b8a0');ctx.fillStyle=g;ctx.fillRect(0,0,1280,720);ellipse(1050,135,75,75,space?'#ecdfff':'#ffe4a3');for(let j=0;j<45;j++){const x=(j*173+37)%1280,y=(j*89+17)%320;ellipse(x,y,2+Math.sin(local*2+j)**2*2,2,'#fff8');}
for(let j=0;j<6;j++)ellipse(j*260,470+(j%2)*40,280,140,space?'#443d68':village?'#b68f83':'#407a75');ctx.fillStyle=space?'#282b4a':village?'#786f65':bright?'#73b878':'#285c54';ctx.fillRect(0,500,1280,220);
if(!space&&!bright)for(let j=0;j<7;j++){const x=j*210+30;if(village){ctx.fillStyle='#a76e59';ctx.fillRect(x,310,120,190);ctx.beginPath();ctx.moveTo(x-15,315);ctx.lineTo(x+60,230);ctx.lineTo(x+135,315);ctx.fillStyle='#503e58';ctx.fill();ctx.fillStyle='#ffd68e';ctx.fillRect(x+25,355,35,42);}else{line(x,500,x+15,230,'#34524b',25);ellipse(x+10,235,95,125,'#387b68');ellipse(x-35,290,62,75,'#4e977b');}}
for(let j=0;j<25;j++)ellipse((j*197)%1280,535+(j*37)%100,4,3,'#d4e9a980');
if(s.setting==='pond'){ellipse(640,520,210,48,'#8cd7ec');for(let k=0;k<4;k++)ellipse(520+k*80,515+Math.sin(local+k)*4,23,3,'#d9faff');}
if(!s.effect){const glow=ctx.createRadialGradient(640,260,3,640,260,100);glow.addColorStop(0,'#fff7b8');glow.addColorStop(1,'#ffdb5500');ctx.fillStyle=glow;ctx.fillRect(540,160,200,200);ellipse(640,260+Math.sin(local*2)*12,12,12,'#fff8c4');}
paintEffects(ctx,s,local);
character(420,400,'Lio',local,s.speaker==='Lio'?s.action:'idle',s.speaker==='Lio'?mouthLevel(i,local):0);character(860,400,'Pip',local,s.speaker==='Pip'?s.action:'idle',s.speaker==='Pip'?mouthLevel(i,local):0);
ctx.fillStyle='#101222dd';ctx.fillRect(0,615,1280,105);ctx.fillStyle='#f6d78c';ctx.font='bold 21px system-ui';ctx.textAlign='center';ctx.fillText(s.speaker.toUpperCase(),640,644);ctx.fillStyle='#fff';ctx.font='27px system-ui';let words=s.line.split(/\s+/),lines=[''];for(const w of words){let n=lines.length-1;if(ctx.measureText(lines[n]+' '+w).width>1140&&lines[n])lines.push(w);else lines[n]+=(lines[n]?' ':'')+w;}lines.slice(0,2).forEach((v,j)=>ctx.fillText(v,640,675+j*30,1140));ctx.fillStyle='#fff9';ctx.textAlign='left';ctx.font='16px system-ui';ctx.fillText('NEXUS ORIGINAL • '+(i+1)+' / '+story.scenes.length,24,32);
$('seek').value=time;$('clock').textContent=Math.floor(time/60)+':'+String(Math.floor(time%60)).padStart(2,'0');if(!busy||playing)document.querySelectorAll('.scene').forEach((el,j)=>el.classList.toggle('active',j===i));}
function stopAudio(){if(source){try{source.stop()}catch{}source=null;}currentScene=-1;}
async function initAudio(){if(!audio){audio=new AudioContext();destination=audio.createMediaStreamDestination();}await audio.resume();}
function syncAudio(){const {i,local}=at(story,time);if(i===currentScene)return;stopAudio();currentScene=i;if(audio&&buffers[i]&&local<buffers[i].duration){source=audio.createBufferSource();source.buffer=buffers[i];source.connect(audio.destination);source.connect(destination);source.start(audio.currentTime+Math.max(0,.25-local),Math.max(0,local-.25),Math.min(buffers[i].duration-Math.max(0,local-.25),Math.max(.01,at(story,time).s.seconds-Math.max(local,.25))));}}
function tick(now){if(!playing)return;time+=Math.min(.2,(now-last)/1000);last=now;if(time>=total(story)){time=total(story);draw();stop();return;}syncAudio();draw();requestAnimationFrame(tick);}
function stop(){playing=false;stopAudio();$('play').textContent='▶ Play';if(recorder&&recorder.state==='recording')recorder.stop();}
async function play(){if(playing){stop();return;}if(time>=total(story))time=0;await initAudio();playing=true;last=performance.now();$('play').textContent='Ⅱ Pause';requestAnimationFrame(tick);}
function download(blob,name){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function refresh(){stop();time=0;buffers=[];$('title').textContent=story.title;$('seek').max=total(story);$('scenes').replaceChildren();story.scenes.forEach((s,i)=>{const card=document.createElement('div');card.className='scene';const h=document.createElement('strong');h.textContent='SCENE '+String(i+1).padStart(2,'0')+' · '+s.speaker;card.append(h);for(const [key,options] of [['setting',['forest','space','village','meadow','pond','garden']],['speaker',['Lio','Pip']],['action',['walk','jump','wave','idle']]]){const select=document.createElement('select');for(const v of options)select.add(new Option(v,v));select.value=s[key];select.setAttribute('aria-label',key);select.onchange=()=>{s[key]=select.value;buffers=[];stop();draw();};card.append(select);}const text=document.createElement('textarea');text.value=s.line;text.maxLength=180;text.setAttribute('aria-label','Dialogue');text.onchange=()=>{s.line=text.value;buffers=[];stop();draw();};card.append(text);const dur=document.createElement('input');dur.type='number';dur.min=3;dur.max=20;dur.value=s.seconds;dur.setAttribute('aria-label','Seconds');dur.onchange=()=>{s.seconds=Math.max(3,Math.min(20,Number(dur.value)||6));dur.value=s.seconds;$('seek').max=total(story);time=Math.min(time,total(story));stop();draw();};card.append(dur);$('scenes').append(card);});draw();}
async function task(fn){if(busy)return;busy=true;document.querySelectorAll('button').forEach(b=>b.disabled=true);try{await fn();}catch(e){say(e.message);}finally{busy=false;document.querySelectorAll('button').forEach(b=>b.disabled=false);$('downloadFinished').disabled=!finishedVideo;$('retryMp4').hidden=!rawVideo;$('retryMp4').disabled=!rawVideo;}}
async function post(path,data){const r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});if(!r.ok)throw Error((await r.json()).error);return r;}
$('generate').onclick=()=>task(async()=>{stop();say('Local AI director is writing…');story=normalize({...await (await post('/api/story',{idea:$('idea').value,model:$('model').value,language:$('language').value})).json(),language:$('language').value});refresh();say('Storyboard ready. Edit any scene.');});
$('language').onchange=()=>{const pt=$('language').value==='pt';const previous=$('idea').value;if(previous==="Um pequeno leão e seu amigo coelho curioso encontram uma estrela caída em uma floresta encantada."||previous==='A little lion and his curious rabbit friend find a fallen star in an enchanted forest.')$('idea').value=pt?"Um pequeno leão e seu amigo coelho curioso encontram uma estrela caída em uma floresta encantada.":'A little lion and his curious rabbit friend find a fallen star in an enchanted forest.';if([demo.title,demoPt.title].includes(story.title)){story=structuredClone(pt?demoPt:demo);refresh();say(pt?'História original em português.':'Original English pilot loaded.');}else say('Language selected for next generated story.');};
$('episode').onclick=()=>{story=structuredClone(colorsEpisode);$('language').value='pt';refresh();say('Episódio de 5:30 carregado.');};
$('demo').onclick=()=>{story=structuredClone($('language').value==='pt'?demoPt:demo);refresh();say('Original pilot loaded.');};
$('play').onclick=()=>{if(playing){stop();return;}task(async()=>{await prepareVoices();await play();});};$('stop').onclick=()=>{stop();time=0;draw();};$('seek').oninput=()=>{stop();time=Number($('seek').value);draw();};
async function prepareVoices(){
 if(buffers.length===story.scenes.length&&buffers.every(Boolean))return;
 stop();await initAudio();const prepared=[];const cache=new Map();const controls=[...document.querySelectorAll('input,select,textarea')],old=controls.map(c=>c.disabled);controls.forEach(c=>c.disabled=true);
 try{
 for(let i=0;i<story.scenes.length;i++){say('Generating character voice '+(i+1)+' / '+story.scenes.length+'…');const scene=story.scenes[i],key=scene.speaker+'|'+scene.line;let b=cache.get(key);if(!b){const r=await post('/api/voice',{...scene,language:story.language});b=await audio.decodeAudioData(await r.arrayBuffer());cache.set(key,b);}const pcm=b.getChannelData(0);let peak=0;for(let j=0;j<pcm.length;j++)peak=Math.max(peak,Math.abs(pcm[j]));if(peak<.005)throw Error('Speech engine returned silent audio for scene '+(i+1)+'. Check the installed voice.');prepared.push(b);}
 story.scenes.forEach((s,i)=>s.seconds=Math.max(s.seconds,Math.ceil(prepared[i].duration+1.2)));refresh();buffers=prepared;draw();say('Character voices ready. Playback and MP4 include dialogue.');
 }finally{controls.forEach((c,i)=>c.disabled=old[i]);}
}
$('voice').onclick=()=>task(prepareVoices);
function mouthLevel(index,t){const b=buffers[index];if(!b||t<.25||t-.25>=b.duration)return 0;const pcm=b.getChannelData(0),center=Math.floor((t-.25)*b.sampleRate),radius=Math.floor(b.sampleRate*.018);let sum=0,n=0;for(let k=Math.max(0,center-radius);k<Math.min(pcm.length,center+radius);k++){sum+=pcm[k]*pcm[k];n++;}return Math.min(1,Math.max(0,(Math.sqrt(sum/Math.max(1,n))-.012)*9));}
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
 for(let i=0;i<story.scenes.length;i++){const s=story.scenes[i];if(buffers[i]&&offset<seconds){const node=offline.createBufferSource();node.buffer=buffers[i];node.connect(offline.destination);const d=Math.min(s.seconds-.25,buffers[i].duration,seconds-offset-.25);if(d>0)node.start(offset+.25,0,d);}offset+=s.seconds;}
 // Original soft pentatonic music and gentle scene chimes, mixed below dialogue.
 const notes=[261.63,329.63,392,440,392,329.63,293.66,261.63];for(let t=0,k=0;t<seconds;t+=.8,k++){const o=offline.createOscillator(),g=offline.createGain();o.type='sine';o.frequency.value=notes[k%notes.length];g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.018,t+.05);g.gain.exponentialRampToValueAtTime(.0001,t+.65);o.connect(g);g.connect(offline.destination);o.start(t);o.stop(t+.7);}
 const rendered=await offline.startRendering();const samples=rendered.getChannelData(0);let peak=0;for(let i=0;i<samples.length;i++)peak=Math.max(peak,Math.abs(samples[i]));if(peak<.005)throw Error('Audio mix is silent; export stopped.');return wavBlob(samples,rate);
}
function jpeg(c){return new Promise((resolve,reject)=>c.toBlob(b=>b&&b.size?resolve(b):reject(Error('Could not draw video frame')),'image/jpeg',.55));}
$('export').onclick=()=>task(async()=>{
 finishedVideo=null;rawVideo=null;stop();await prepareVoices();const previous=time;
 const controls=[...document.querySelectorAll('input,select,textarea')],old=controls.map(c=>c.disabled);controls.forEach(c=>c.disabled=true);
 try{
 const count=Math.ceil(total(story)*FPS);if(count<1||count>14400)throw Error('Export supports up to ten minutes.');
 const preview=document.createElement('canvas');preview.width=854;preview.height=480;const pc=preview.getContext('2d');const frames=[];let bytes=0;
 for(let i=0;i<count;i++){time=i/FPS;draw();pc.drawImage(canvas,0,0,854,480);const frame=await jpeg(preview);frames.push(frame);bytes+=frame.size;if(bytes>650*1024*1024)throw Error('Frame data exceeds 650 MB. Shorten the story.');if(i%24===0)say('Rendering frames: '+Math.floor(100*(i+1)/count)+'% ('+(i+1)+'/'+count+')');}
 say('Encoding audio and MP4…');const audio=await exportAudio(count/FPS);
 // JPEG image2pipe can read concatenated complete JPEG images.
 const video=new Blob(frames,{type:'application/octet-stream'});const prefix=new ArrayBuffer(4);new DataView(prefix).setUint32(0,audio.size,false);
 rawVideo=new Blob([prefix,audio,video],{type:'application/octet-stream'});await compressVideo();
 }finally{time=previous;draw();controls.forEach((c,i)=>c.disabled=old[i]);}
});
async function compressVideo(){say('Encoding compressed MP4 with FFmpeg…');const r=await fetch('/api/render-frames',{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:rawVideo});if(!r.ok)throw Error((await r.json()).error+' Click Retry MP4.');const result=await r.blob();if(result.type!=='video/mp4'||!result.size)throw Error('No MP4 returned. Retry encoding.');finishedVideo=result;rawVideo=null;say('MP4 ready: '+(result.size/1048576).toFixed(2)+' MB. Click Download Finished Video. '+(buffers.length?'Dialogue included.':'Silent video: prepare voices for dialogue.'));}
$('retryMp4').onclick=()=>task(async()=>{if(rawVideo)await compressVideo();});
$('downloadFinished').onclick=()=>{if(finishedVideo)download(finishedVideo,'nexus-cartoon-whatsapp.mp4');};
$('save').onclick=()=>download(new Blob([JSON.stringify(story,null,2)],{type:'application/json'}),'nexus-project.json');$('open').onchange=async()=>{try{if(busy)return;story=normalize(JSON.parse(await $('open').files[0].text()));$('language').value=story.language;refresh();say('Project loaded.');}catch(e){say(e.message);}};
fetch('/api/status').then(r=>r.json()).then(s=>{$('status').textContent=(s.models.length?'● Ollama online':'○ Ollama offline')+' · '+(s.voice?'Nexus AI voices ready':'Start Nexus Voice Studio')+' · No CUDA';if(s.models.length){$('model').replaceChildren(...s.models.map(n=>new Option(n,n)));if(s.models.includes('qwen3:8b'))$('model').value='qwen3:8b';}}).catch(()=>{$('status').textContent='Local server unavailable';});
refresh();
