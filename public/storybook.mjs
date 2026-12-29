import {paintAdventure,adventureWorlds} from './worlds.mjs';
// Original pre-rendered 3D-look artwork + deterministic 2.5D compositing.
// All positions are in a 1280x720 virtual stage, independent of export resolution.
import {paintEffects} from './effects.mjs';
import {actionFor,clapAmount,clapActive,cues} from './cues.mjs';
const images=new Map(), W=1280,H=720;
const worlds=['garden','counting','playroom','orchard','playground','friendship','bathroom','greenhouse','bedroom'];
const names=[...worlds,...['lio','pip'].flatMap(x=>['idle','talk','wave','clap-open','clap-mid','clap-touch'].map(p=>x+'-'+p))];
export async function loadStorybook(){
 await Promise.all(names.map(async n=>{
  if(images.has(n))return;
  const im=new Image();im.src='/storybook/'+n+'.webp';await im.decode();images.set(n,im);
 }));
}
const resolvedWorld=w=>w==='wildlife'?'counting':worlds.includes(w)?w:'garden';
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x);};
function ellipse(c,x,y,a,b,color){c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fillStyle=color;c.fill();}
function shape(c,d,col,edge){const p=new Path2D(d);c.fillStyle=col;c.fill(p);if(edge){c.strokeStyle=edge;c.lineWidth=2;c.stroke(p);}}
function sky(c,t,plane){
 const x=plane?-160+(t%9)/9*1600:-180+(t%36)/36*1640,y=plane?100:65;
 if(plane){c.save();c.translate(x,y);c.scale(.68,.68);c.rotate(-.035);shape(c,'M -85 -5 Q -10 -15 70 -8 Q 99 -2 72 8 L -64 13 Q -90 14 -85 -5','#fff8da','#46739a');shape(c,'M -9 -8 L -47 -60 L -20 -60 L 35 -8 M -7 9 L -45 47 L -18 47 L 35 9','#e96a25');shape(c,'M -66 -9 L -88 -40 L -72 -40 L -38 -7','#e96a25');for(let j=0;j<5;j++)ellipse(c,4+j*12,-1,3,3,'#17618c');c.restore();}
 else for(let j=0;j<4;j++){const px=x-j*65,py=y+Math.sin(j*1.7)*28;c.save();c.translate(px,py);let flap=Math.sin(t*5+j)*8;shape(c,'M -18 '+flap+' Q -10 -10 0 0 Q 10 -10 18 '+flap+' Q 12 -2 0 6 Q -12 -2 -18 '+flap,'#264f73');c.restore();}
}
function aquatic(c,t,kind){
 const u=(t*.55)%1, x=610+145*u,y=385-Math.sin(u*Math.PI)*100;
 c.save();c.translate(x,y);
 if(kind==='fish'){c.rotate(Math.cos(u*Math.PI)*-.55);const g=c.createLinearGradient(-35,-25,35,25);g.addColorStop(0,'#ffd45c');g.addColorStop(1,'#e64c20');ellipse(c,0,0,41,22,g);shape(c,'M -34 0 L -66 -24 L -61 22 Z','#f58c17');ellipse(c,19,-7,9,9,'#fff');ellipse(c,22,-7,4,5,'#1b2c3e');shape(c,'M -3 -16 L -15 -37 L 15 -20 Z','#ff9d23');}
 else {const g=c.createLinearGradient(0,-30,0,30);g.addColorStop(0,'#b0ed47');g.addColorStop(1,'#14873c');ellipse(c,0,0,38,26,g);ellipse(c,-25,13,23,11,'#23913d');ellipse(c,25,13,23,11,'#23913d');ellipse(c,-20,-23,13,14,'#6bc83e');ellipse(c,20,-23,13,14,'#6bc83e');for(const x of [-20,20]){ellipse(c,x,-24,8,9,'#fff');ellipse(c,x+2,-24,4,5,'#163326');}c.strokeStyle='#225b2a';c.lineWidth=2;c.beginPath();c.arc(0,-3,15,.2,Math.PI-.2);c.stroke();}
 c.restore();c.save();c.globalAlpha=(1-u)*.6;c.strokeStyle='#dcfaff';c.lineWidth=2;c.beginPath();c.ellipse(610+145*u,390,15+50*u,4+12*u,0,0,Math.PI*2);c.stroke();c.restore();
}
function particles(c,t,world){
 const night=world==='bedroom';
 for(let j=0;j<13;j++){const x=(j*171+t*(night?8:19))%1360-40,y=120+(j*97)%440+Math.sin(t*.8+j)*13;const a=.17+.16*Math.sin(t*1.5+j);ellipse(c,x,y,night?2.7:2.2,night?2.7:2.2,'rgba(255,232,144,'+a+')');}
}
// Blend poses in a transparent, isolated surface so the background remains solid.
let blendCanvas=null;
function blendPose(a,b,amount){
 if(!a||!b||amount<=0)return a||b;if(amount>=1)return b;
 if(!blendCanvas){blendCanvas=document.createElement('canvas');blendCanvas.width=blendCanvas.height=512;}
 const g=blendCanvas.getContext('2d');g.clearRect(0,0,512,512);g.globalAlpha=1-amount;g.globalCompositeOperation='source-over';g.drawImage(a,0,0);
 g.globalAlpha=amount;g.globalCompositeOperation='lighter';g.drawImage(b,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';return blendCanvas;
}
function sprite(c,name,x,foot,t,action,level,speaking,scene){
 const get=key=>images.get(name+'-'+key);
 const idle=get('idle');if(!idle)return;
 let pose=idle,clapping=action==='clap'&&clapActive(scene,t);
 if(clapping){
  const q=clapAmount(scene,t),beats=cues(scene).filter(v=>v.type==='clap');
  const entry=ease((t-(beats[0].at-.30))/.16),exit=ease((beats.at(-1).at+.30-t)/.16);
  if(entry*exit<.99&&q<.08)pose=blendPose(idle,get('clap-open'),entry*exit);
  else pose=q<.5?blendPose(get('clap-open'),get('clap-mid'),q*2):blendPose(get('clap-mid'),get('clap-touch'),(q-.5)*2);
 }
 // One relaxed wave, not rapid switching throughout the dialogue.
 const wave=action==='wave'?ease((t-.25)/.32)*ease((1.65-t)/.38):0;
 if(wave>0&&!clapping)pose=blendPose(idle,get('wave'),wave);
 let jump=0;
 if(action==='jump')for(const at of [.65,1.9]){const u=(t-at+.14)/.64;if(u>0&&u<1)jump=Math.max(jump,42*Math.sin(Math.PI*u));}
 const walk=action==='walk'?-24*(1-ease(t/1.7)):0;
 const bob=jump+Math.sin(t*1.35)*.8;
 const height=name==='lio'?350:330;
 c.save();c.translate(x+walk,foot);
 const shadow=c.createRadialGradient(0,0,4,0,0,90);shadow.addColorStop(0,'#24311b66');shadow.addColorStop(1,'#24311b00');ellipse(c,0,0,97,21,shadow);
 c.translate(0,-bob);c.rotate(Math.sin(t*.9)*.003);c.scale(1+.002*Math.sin(t*1.15),1-.002*Math.sin(t*1.15));
 c.drawImage(pose,-height*.5,-height,height,height);
 // Animate only the muzzle: the original talk sprites are offset about 27 px.
 // This keeps the head, eyes, torso, feet and tail stationary while speaking.
 if(speaking&&level>.045&&!clapping&&wave<.06){
  const k=height/512,dx=name==='lio'?27:26,dy=2;
  c.save();c.translate(-height*.5,-height);c.scale(k,k);
  c.beginPath();if(name==='lio')c.ellipse(278,195,66,46,0,0,Math.PI*2);else c.ellipse(304,238,48,37,0,0,Math.PI*2);c.clip();
  c.globalAlpha=ease((level-.045)/.4);c.drawImage(get('talk'),dx,dy);c.restore();
 }
 c.restore();
}
export function paintStorybook(c,s,i,t,world,level=()=>0){
 world=s.world||world;const fresh=adventureWorlds.includes(world);if(!fresh)world=resolvedWorld(world);const im=images.get(world);if(!fresh&&!im)return false;
 const night=world==='bedroom',outside=!['playroom','bathroom','bedroom','greenhouse'].includes(world);
 c.save();const zoom=1.025+.012*ease(t/Math.max(1,s.seconds));const pan=Math.sin(t*.12)*5;
 c.translate(W/2+pan,H/2);c.scale(zoom,zoom);c.translate(-W/2,-H/2);if(fresh)paintAdventure(c,world,s.scenerySeed);else c.drawImage(im,0,0,W,H);
 if(outside)sky(c,t+i*2,s.effect==='airplane');
 if(s.effect==='fish'||s.effect==='frog')aquatic(c,t,s.effect);else if(!['airplane','birds'].includes(s.effect))paintEffects(c,s,t);
 particles(c,t,world);
 const action=actionFor(s)||'idle';const feet=night?600:604;
 sprite(c,'lio',405,feet,t,s.speaker==='Lio'||action==='clap'?action:'idle',level(i,t),s.speaker==='Lio',s);
 sprite(c,'pip',875,feet,t,s.speaker==='Pip'||action==='clap'?action:'idle',level(i,t),s.speaker==='Pip',s);
 c.restore();
 // Soft edge darkening improves focus without bleaching the saturated artwork.
 const v=c.createRadialGradient(640,350,220,640,350,760);v.addColorStop(0,'#0000');v.addColorStop(1,'#071a3d44');c.fillStyle=v;c.fillRect(0,0,W,H);
 return true;
}
export function paintCaptions(c,line){
 c.save();c.font='900 35px Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';const lines=[''];for(const word of line.split(/\s+/)){const i=lines.length-1;const next=lines[i]?(lines[i]+' '+word):word;if(c.measureText(next).width>1090&&lines[i])lines.push(word);else lines[i]=next;}
 const height=lines.length*43+20,top=704-height; c.fillStyle='rgba(8,15,27,.91)';c.beginPath();c.roundRect(69,top,1142,height,17);c.fill();c.strokeStyle='#000';c.lineWidth=5;c.lineJoin='round';c.fillStyle='#fff';
 lines.forEach((l,i)=>{const y=top+31+i*43;c.strokeText(l,640,y,1090);c.fillText(l,640,y,1090);});c.restore();
}
