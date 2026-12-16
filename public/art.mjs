// Original layered storybook artwork. Cached scenery and articulated shaded sprites.
const W=1280,H=720,cache=new Map(),sprites=new Map();
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function oval(c,x,y,rx,ry,fill){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();}
function stroke(c,x,y,X,Y,col,w){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.stroke();}
function shade(c,x,y,r,colors){const g=c.createRadialGradient(x-r*.3,y-r*.4,r*.07,x,y,r);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;}
function linear(c,x,y,X,Y,a,b){const g=c.createLinearGradient(x,y,X,Y);g.addColorStop(0,a);g.addColorStop(1,b);return g;}
function path(c,fill,fn){c.beginPath();fn(c);c.closePath();c.fillStyle=fill;c.fill();}
function flower(c,x,y,r,col){stroke(c,x,y,x-3,y+r*2,'#467849',Math.max(2,r*.16));for(let j=0;j<5;j++){const a=j*Math.PI*2/5;oval(c,x+Math.cos(a)*r*.62,y+Math.sin(a)*r*.62,r*.52,r*.52,col);}oval(c,x,y,r*.35,r*.35,'#ffe6a0');}
function hill(c,y,col,phase){path(c,col,p=>{p.moveTo(0,H);p.lineTo(0,y);for(let x=0;x<=W;x+=20)p.lineTo(x,y+Math.sin(x/180+phase)*45+Math.cos(x/310+phase)*22);p.lineTo(W,H);});}
function tree(c,x,y,s,back){c.save();c.translate(x,y);c.scale(s,s);const trunk=linear(c,-25,0,30,0,back?'#74958b':'#755345',back?'#98ad92':'#b7855e');path(c,trunk,p=>{p.moveTo(-34,0);p.quadraticCurveTo(-10,-94,-17,-240);p.lineTo(20,-240);p.quadraticCurveTo(9,-90,36,0);});stroke(c,2,-155,-62,-215,trunk,17);stroke(c,3,-175,57,-236,trunk,15);for(let j=0;j<9;j++){const a=j*2.4;const X=Math.cos(a)*(40+j*3),Y=-240+Math.sin(a)*54;oval(c,X,Y,66,76,shade(c,X,Y,82,back?['#c2d8ab','#83b5a1','#70a19b']:['#b8e1a0','#5daa83','#367861']));}c.restore();}
function makeBackground(setting,day){const b=canvas(W,H),c=b.getContext('2d');const space=setting==='space',village=setting==='village',forest=setting==='forest';c.fillStyle=linear(c,0,0,0,520,space?'#26294d':village?'#e7a1aa':forest&&!day?'#487b9e':'#83ccea',space?'#8b79b4':village?'#ffe7b3':'#f4f3c9');c.fillRect(0,0,W,H);
if(space){for(let i=0;i<80;i++)oval(c,(i*173+39)%W,(i*71)%400,1+i%3,1+i%3,'#fff8da');}else{const glow=shade(c,1040,116,155,['#fff9c9cc','#fff2a144','#fff2a100']);oval(c,1040,116,155,155,glow);oval(c,1040,116,52,52,'#fff2b0');for(let i=0;i<4;i++){const x=120+i*300,y=90+(i%2)*55;for(let j=0;j<4;j++)oval(c,x+j*34,y+Math.sin(j)*10,48,24,'#ffffff70');}}
hill(c,360,space?'#69618f':'#a2c7b2',1);hill(c,415,space?'#514b79':'#78ae97',3);
if(forest||setting==='garden'){for(let i=0;i<9;i++)tree(c,20+i*165,505,.7+(i%3)*.12,true);for(const [x,s] of [[-35,1.6],[150,1.15],[1130,1.2],[1300,1.6]])tree(c,x,560,s,false);}
hill(c,515,space?'#49456e':'#81b97d',2);
c.fillStyle=linear(c,0,480,0,H,space?'#766b9d':village?'#b8ad85':'#9fd18a',space?'#424064':village?'#827e70':'#579965');path(c,c.fillStyle,p=>{p.moveTo(0,530);p.quadraticCurveTo(640,460,1280,530);p.lineTo(W,H);p.lineTo(0,H);});
if(village){for(let i=0;i<5;i++){const x=80+i*250,y=400-(i%2)*25;c.fillStyle=linear(c,x,y,x+130,y,'#f6d8ae','#c99380');c.fillRect(x,y,134,118);path(c,'#876580',p=>{p.moveTo(x-15,y+5);p.lineTo(x+67,y-70);p.lineTo(x+149,y+5);});c.fillStyle='#ffe8a4';c.fillRect(x+22,y+24,30,34);c.fillStyle='#a87d76';c.fillRect(x+78,y+65,32,53);}}
if(setting==='pond'){oval(c,640,533,260,76,'#68a9ad');oval(c,640,523,245,65,linear(c,0,460,0,590,'#d6f5ef','#73c4de'));for(let i=0;i<7;i++)oval(c,460+i*56,515+(i%3)*12,24,2,'#ffffff90');}
else if(!space){path(c,'#f1d7ab90',p=>{p.moveTo(610,478);p.bezierCurveTo(480,530,690,600,420,720);p.lineTo(860,720);p.bezierCurveTo(700,610,690,540,670,478);});}
if(!space){for(let i=0;i<105;i++){const x=(i*137+19)%W,y=530+(i*53)%175;const r=3+(y-530)/30;if((x<270||x>1010||y>590)&&i%3===0)flower(c,x,y,r,['#fff1c2','#ec9eaa','#bfa9eb','#f4bd7e'][i%4]);else stroke(c,x,y,x+3,y-5,'#d0e2aa70',2);}}
return b;}
export function background(ctx,setting,day=true){const key=setting+day;if(!cache.has(key))cache.set(key,makeBackground(setting,day));ctx.drawImage(cache.get(key),0,0);}
function sprite(name,part){const key=name+part;if(sprites.has(key))return sprites.get(key);const b=canvas(320,340),c=b.getContext('2d'),rabbit=name==='Pip';c.translate(160,170);
const fur=rabbit?['#ffffff','#eee9f6','#b7b2d2']:['#ffe1a0','#f5ba68','#c47c3e'];const cream=rabbit?['#fffefb','#f5edf1','#d9c8d7']:['#fff4d2','#ffe4ae','#dfae6f'];
const f=(x,y,rx,ry)=>oval(c,x,y,rx,ry,shade(c,x,y,Math.max(rx,ry),fur));const cl=(x,y,rx,ry)=>oval(c,x,y,rx,ry,shade(c,x,y,Math.max(rx,ry),cream));
if(part==='body'){f(0,0,66,84);cl(0,15,45,57);for(let i=0;i<5;i++)stroke(c,-33+i*5,-43,-31+i*5,-35,'#ffffff28',1.4);}
if(part==='arm'){f(0,25,16,43);cl(0,61,19,17);for(let i=-1;i<=1;i++)stroke(c,i*7,62,i*7,67,'#8b6a6330',1.4);}
if(part==='leg'){f(0,19,20,34);cl(0,43,28,18);for(let i=-1;i<=1;i++)stroke(c,i*9,43,i*9,49,'#8b6a6345',1.5);}
if(part==='head'){
if(!rabbit){for(let i=0;i<14;i++){const a=i*Math.PI*2/14;const x=Math.cos(a)*73,y=Math.sin(a)*72;oval(c,x,y,37,40,shade(c,x,y,44,['#efb16b','#bf7745','#925133']));}for(let i=0;i<42;i++){const a=i*Math.PI*2/42;stroke(c,Math.cos(a)*83,Math.sin(a)*83,Math.cos(a)*95,Math.sin(a)*95,'#f9bf793f',2);}f(-67,-63,30,29);f(67,-63,30,29);oval(c,-67,-63,17,16,'#c78363');oval(c,67,-63,17,16,'#c78363');}
f(0,0,80,76);cl(-24,24,39,30);cl(24,24,39,30);oval(c,-51,14,13,7,'#e8978a55');oval(c,51,14,13,7,'#e8978a55');for(let i=0;i<3;i++){oval(c,-30-i*6,25+i%2*5,1.5,1.5,'#ba8b75');oval(c,30+i*6,25+i%2*5,1.5,1.5,'#ba8b75');}
path(c,shade(c,0,17,16,['#a57880','#624653']),p=>{p.moveTo(-12,10);p.quadraticCurveTo(0,5,12,10);p.quadraticCurveTo(18,17,0,25);p.quadraticCurveTo(-18,17,-12,10);});}
if(part==='ear'){f(0,-29,23,65);oval(c,0,-34,12,46,shade(c,0,-34,48,['#fbd1db','#e8a0b7','#c18da9']));}
sprites.set(key,b);return b;}
function stamp(c,name,part,x,y,a=0,s=1){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);c.drawImage(sprite(name,part),-160,-170);c.restore();}
export function actor(c,x,y,name,t,action,level,speaking){const rabbit=name==='Pip',bounce=action==='jump'?Math.abs(Math.sin(t*2.2))*30:0,walk=action==='walk'?Math.sin(t*2.8):0,breathe=Math.sin(t*2)*2;const dx=action==='walk'?Math.sin(t*.9)*34:0;oval(c,x+dx,y+153,86-bounce*.5,13,'#294b4940');c.save();c.translate(x+dx,y-bounce+breathe);c.rotate(Math.sin(t*1.5)*.025);const tail=rabbit?'#e7e1f1':'#c98346';if(rabbit)oval(c,63,79,27,27,shade(c,63,79,29,['#fff','#c8bfd9']));else{c.beginPath();c.moveTo(49,68);c.quadraticCurveTo(115,93,109,20+Math.sin(t*2)*12);c.lineWidth=10;c.strokeStyle=tail;c.lineCap='round';c.stroke();oval(c,109,20+Math.sin(t*2)*12,17,23,'#b77542');}
stamp(c,name,'leg',-30,98,walk*.28);stamp(c,name,'leg',30,98,-walk*.28);stamp(c,name,'body',0,45);stamp(c,name,'arm',-47,4,.55+walk*.15);stamp(c,name,'arm',47,4,action==='wave'?-2.2+Math.sin(t*4)*.3:-.55-walk*.15);
c.save();c.translate(0,-68);c.rotate(speaking?Math.sin(t*1.7)*.045:Math.sin(t)*.035);if(rabbit){stamp(c,name,'ear',-37,-73,-.19+Math.sin(t*2)*.045);stamp(c,name,'ear',37,-73,.19-Math.sin(t*2)*.045);}stamp(c,name,'head',0,0);
const blink=(t+(rabbit?1.7:0))%5.1>4.94;for(const side of [-1,1]){const X=side*30;if(blink){stroke(c,X-13,-12,X+13,-12,'#5e4550',3);continue;}oval(c,X,-13,20,26,'#fffdfa');oval(c,X+side*-2,-10,13,18,shade(c,X,-10,19,rabbit?['#a8d5d9','#4c859d','#35546d']:['#b69b68','#785134','#48302a']));oval(c,X-2,-9,8,12,'#242231');oval(c,X-6,-17,5,6,'#fff');oval(c,X+4,-4,2.5,3,'#fff');c.beginPath();c.moveTo(X-15,-42);c.quadraticCurveTo(X,-48-(speaking?2:0),X+15,-42);c.strokeStyle=rabbit?'#b6a3c0':'#a6673e';c.lineWidth=4;c.lineCap='round';c.stroke();}
const m=Math.max(0,Math.min(1,Number(level)||0));if(m>.08){oval(c,0,38,12+m*10,4+m*14,'#633d4b');oval(c,0,42+m*5,8+m*4,3+m*4,'#ed99a5');if(rabbit)oval(c,0,33,7,3,'#fff7e8');}else{c.beginPath();c.moveTo(-14,33);c.quadraticCurveTo(0,48,14,33);c.strokeStyle='#895661';c.lineWidth=2.8;c.lineCap='round';c.stroke();}
c.restore();c.restore();}
