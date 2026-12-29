import {cues} from './cues.mjs';
// Original deterministic, low-cost Canvas particle effects. No external engine or GPU required.
export function paintEffects(ctx,scene,t){
 const {effect,label}=scene;const count=scene.count||1, color=({red:'#df244e',violet:'#a45ad9',yellow:'#ffd23c',blue:'#438adf',orange:'#ff9737',green:'#54bc61'})[scene.propColor]||'#ff3c69'; if(!effect)return;ctx.save();
 const circle=(x,y,r,c)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
 const star=(x,y,r,c)=>{ctx.beginPath();for(let k=0;k<10;k++){const a=k*Math.PI/5-Math.PI/2,d=k%2?r*.45:r;const X=x+Math.cos(a)*d,Y=y+Math.sin(a)*d;k?ctx.lineTo(X,Y):ctx.moveTo(X,Y);}ctx.closePath();ctx.fillStyle=c;ctx.fill();};
 const oval=(x,y,rx,ry,c)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
 const heart=(x,y,r)=>{ctx.beginPath();ctx.moveTo(x,y+r);ctx.bezierCurveTo(x-2*r,y-r,x-r,y-2*r,x,y-r*.5);ctx.bezierCurveTo(x+r,y-2*r,x+2*r,y-r,x,y+r);ctx.fillStyle='#ff438a';ctx.fill();};
 const x=640+Math.sin(t*.8)*20,y=240+Math.sin(t*1.5)*10;
 if(effect==='rainbow'&&scene.world!=='rainbow-festival'){['#ff375e','#ff9826','#ffe01b','#39d75c','#20b8ff','#5355ad','#9657ec'].forEach((c,i)=>{ctx.beginPath();ctx.arc(640,350,235-i*21,Math.PI,2*Math.PI);ctx.lineWidth=21;ctx.strokeStyle=c;ctx.stroke();});}
 if(effect==='sun'){circle(640,185,57,'#ffda28');for(let j=0;j<12;j++){const a=j*Math.PI/6+t*.15;circle(640+Math.cos(a)*83,185+Math.sin(a)*83,9,'#ffda28');}}
 if(effect==='stars'||effect==='hearts'){for(let j=0;j<(effect==='hearts'&&scene.count?scene.count:9);j++){const a=j*2.4+t*.35;const px=640+Math.cos(a)*(75+j*13),py=220+Math.sin(a)*75;ctx.globalAlpha=.6+.35*Math.sin(t+j)**2;const r=10+j%3*5;if(effect==='stars')star(px,py,r,'#fff1a0');else if(effect==='hearts')heart(px,py,r);else{circle(px,py,r+9,'#91dfff55');ctx.beginPath();ctx.arc(px,py,r+9,0,Math.PI*2);ctx.lineWidth=3;ctx.strokeStyle='#d7f9ff';ctx.stroke();circle(px-5,py-6,3,'#fff');}}ctx.globalAlpha=1;}
 if(effect==='bubbles'||effect==='balloons'){const pops=cues(scene).filter(q=>q.type==='pop').slice(0,scene.count||(/^[123]$/.test(label)?Number(label):3));for(let j=0;j<pops.length;j++){const delta=t-pops[j].at,px=560+j*80,py=265-Math.min(1,t/Math.max(.1,pops[j].at))*85;if(delta<0){const r=25+j*4;circle(px,py,r,effect==='balloons'?['#ff3870','#ffcf18','#00b7ff'][j]:'#67dfff88');ctx.beginPath();ctx.arc(px,py,r,0,Math.PI*2);ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.stroke();circle(px-8,py-10,5,'#fff');if(effect==='balloons'){ctx.beginPath();ctx.moveTo(px,py+r);ctx.quadraticCurveTo(px+15,py+r+20,px,py+r+38);ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();}}else if(delta<.24){ctx.globalAlpha=1-delta/.24;for(let k=0;k<8;k++){const angle=k*Math.PI/4,r=22+delta*130;star(px+Math.cos(angle)*r,py+Math.sin(angle)*r,5,'#fff6ac');}ctx.globalAlpha=1;}}}
 if(effect==='butterfly'){const w=25+Math.abs(Math.sin(t*3))*20;oval(x-w*.65,y,w,25,'#ff3c69');oval(x+w*.65,y,w,25,'#ff3c69');oval(x,y,5,28,'#603c52');circle(x-20,y,7,'#ffcebd');circle(x+20,y,7,'#ffcebd');}
 if(effect==='flowers'||effect==='leaves'){const n=scene.count||5;for(let j=0;j<n;j++){const px=640+(j-(n-1)/2)*66,py=265+Math.sin(j)*12;ctx.strokeStyle='#39845a';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(px,py+70);ctx.lineTo(px,py);ctx.stroke();if(effect==='flowers'){for(let k=0;k<5;k++)circle(px+Math.cos(k*1.256)*14,py+Math.sin(k*1.256)*14,16,color);circle(px,py,9,'#ffe69a');}else{oval(px-10,py+15,17,9,'#74ce7b');oval(px+10,py-5,16,9,'#a1e294');}}}
 if(['fish','heart-flower','sunflower','carrot','crystal','cloud'].includes(effect)){
 const n=effect==='heart-flower'?1:count;
 for(let j=0;j<n;j++){
  const px=640+(j-(n-1)/2)*Math.min(95,330/n),py=(effect==='fish'&&['blue-lagoon','seaside','waterfall','desert-oasis'].includes(scene.world)?435:effect==='carrot'?480:285)+Math.sin(t*2+j)*5;
  ctx.save();ctx.translate(px,py);const scale=n===1?1.35:n>=4?.65:1;ctx.scale(scale,scale);
  if(effect==='fish'){const drift=Math.sin(t*1.5)*20;ctx.translate(drift,0);oval(0,0,39,24,scene.propColor?color:'#f9a444');ctx.beginPath();ctx.moveTo(-28,0);ctx.lineTo(-64,-25);ctx.lineTo(-64,25);ctx.closePath();ctx.fillStyle='#ed7938';ctx.fill();circle(20,-6,9,'#fff');circle(23,-6,4,'#28384d');ctx.beginPath();ctx.arc(24,6,9,0,1.5);ctx.strokeStyle='#823d31';ctx.lineWidth=2;ctx.stroke();}
  if(effect==='heart-flower'||effect==='sunflower'){ctx.strokeStyle='#348c40';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,91);ctx.stroke();oval(-16,61,21,9,'#66c95e');oval(17,41,21,9,'#58bc54');if(effect==='heart-flower'){ctx.beginPath();ctx.moveTo(0,31);ctx.bezierCurveTo(-75,-12,-38,-64,0,-30);ctx.bezierCurveTo(38,-64,75,-12,0,31);ctx.fillStyle='#e52943';ctx.fill();ctx.strokeStyle='#a91a35';ctx.lineWidth=3;ctx.stroke();}else{for(let k=0;k<12;k++){const a=k*Math.PI/6;ctx.save();ctx.translate(Math.cos(a)*35,Math.sin(a)*35);ctx.rotate(a);oval(0,0,22,12,'#ffd337');ctx.restore();}circle(0,0,28,'#875129');}}
  if(effect==='carrot'){ctx.beginPath();ctx.moveTo(-28,-22);ctx.quadraticCurveTo(0,-37,28,-22);ctx.quadraticCurveTo(24,16,0,63);ctx.quadraticCurveTo(-25,15,-28,-22);ctx.fillStyle='#f8892f';ctx.fill();for(let k=-1;k<=1;k++){ctx.beginPath();ctx.moveTo(0,-28);ctx.lineTo(k*18,-65);ctx.strokeStyle='#459b47';ctx.lineWidth=8;ctx.lineCap='round';ctx.stroke();}}
  if(effect==='crystal'){ctx.beginPath();ctx.moveTo(-36,40);ctx.lineTo(-29,-12);ctx.lineTo(0,-68);ctx.lineTo(38,-12);ctx.lineTo(30,40);ctx.closePath();ctx.fillStyle=color==='#ff3c69'?'#565cc3':color;ctx.fill();ctx.beginPath();ctx.moveTo(0,-68);ctx.lineTo(9,40);ctx.lineTo(38,-12);ctx.closePath();ctx.fillStyle='#ffffff55';ctx.fill();}
  if(effect==='cloud'){for(let k=0;k<4;k++)oval((k-1.5)*25,Math.sin(k*2)*12,33,24,'#fffdf7');}
  ctx.restore();
 }
 }
 if(effect==='duck'){for(let j=0;j<(scene.count||(/^[123]$/.test(label)?Number(label):3));j++){const px=640+(j-((scene.count||(/^[123]$/.test(label)?Number(label):3))-1)/2)*70,py=305+Math.sin(t*2+j)*5;oval(px,py,25,16,'#ffd321');circle(px+16,py-17,15,'#ffd321');oval(px+30,py-13,10,5,'#ee984e');circle(px+21,py-20,2.5,'#493c45');}}
 if(effect==='frog'){const py=y+Math.abs(Math.sin(t*2))*-25;oval(x,py,43,30,'#38c858');circle(x-23,py-25,15,'#38c858');circle(x+23,py-25,15,'#38c858');circle(x-23,py-26,7,'#fff');circle(x+23,py-26,7,'#fff');circle(x-23,py-26,3,'#344');circle(x+23,py-26,3,'#344');ctx.beginPath();ctx.arc(x,py,17,0,Math.PI);ctx.strokeStyle='#39594c';ctx.lineWidth=3;ctx.stroke();}
 if(['circle','square','triangle','apple','banana','orange','grapes','water','seed','moon'].includes(effect)){ctx.save();ctx.translate(640,225+Math.sin(t*1.7)*6);const draw=(d,fill)=>{const p=new Path2D(d);ctx.fillStyle=fill;ctx.fill(p);ctx.strokeStyle='#28495e';ctx.lineWidth=2.5;ctx.lineJoin='round';ctx.stroke(p);};const grad=(a,b)=>{const g=ctx.createLinearGradient(-55,-65,55,60);g.addColorStop(0,a);g.addColorStop(1,b);return g;};
if(effect==='circle')circle(0,0,58,grad('#64dcff','#0078ed'));
if(effect==='square')draw('M -54 -54 H 54 V 54 H -54 Z',grad('#ffdf36','#ff9c00'));
if(effect==='triangle')draw('M 0 -65 L 65 53 L -65 53 Z',grad('#70f04d','#18a448'));
if(effect==='apple'){draw('M 0 -42 C -75 -95 -89 12 -45 51 Q -20 69 0 54 Q 25 70 47 49 C 91 9 72 -92 0 -42 Z',grad('#ff6656','#df1536'));draw('M -3 -40 Q -12 -69 9 -79 L 15 -73 Q 0 -53 6 -42 Z','#926035');draw('M 8 -57 Q 29 -88 53 -64 Q 36 -43 8 -57 Z','#28bf52');oval(-29,-20,8,16,'#ffffff66');}
if(effect==='banana')draw('M -65 -42 Q -50 46 43 13 Q 59 0 57 -26 L 72 -24 Q 92 32 48 58 Q -48 89 -76 -19 Z',grad('#fff36c','#ffbd09'));
if(effect==='orange'){circle(0,0,58,grad('#ffc14a','#f47a10'));draw('M -4 -55 Q 9 -91 44 -70 Q 30 -44 -4 -55 Z','#26ba53');for(let j=0;j<9;j++)circle(-30+(j%3)*13,-12+Math.floor(j/3)*11,1.5,'#d97b13');}
if(effect==='grapes'){for(let j=0;j<9;j++)circle((j%3-1)*27+(Math.floor(j/3)%2)*8,-32+Math.floor(j/3)*29,21,grad('#ba75ff','#6636b7'));draw('M -7 -52 Q 8 -85 40 -69 Q 23 -48 -7 -52 Z','#21b957');}
if(effect==='water'){draw('M 0 -68 C -16 -40 -54 3 -54 24 A 54 54 0 0 0 54 24 C 54 3 16 -40 0 -68 Z',grad('#79efff','#038ee6'));oval(-20,11,8,18,'#ffffff88');}
if(effect==='seed'){oval(0,40,66,18,'#996638');oval(0,23,13,23,'#bd873e');draw('M -4 12 Q -8 -19 -5 -46 L 2 -46 Q 0 -14 5 12 Z','#42bd47');draw('M -3 -24 Q -50 -63 -53 -25 Q -34 -2 -3 -24 Z','#4cce47');draw('M 0 -34 Q 35 -72 49 -42 Q 38 -18 0 -34 Z','#25af49');}
if(effect==='moon'){circle(0,0,60,'#fff19b');circle(23,-19,49,'#7169aa');}
ctx.restore();}
 if(label){ctx.font='bold 44px system-ui';ctx.textAlign='center';ctx.lineWidth=7;ctx.strokeStyle='#29364d';ctx.strokeText(label,640,100);ctx.fillStyle=({VERMELHO:'#ff8a91',AMARELO:'#ffe378',AZUL:'#9bdbff',VERDE:'#a6ed9e'})[label]||'#fff';ctx.fillText(label,640,100);}
 ctx.restore();
}
