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
// Character silhouettes are authored Bezier paths, with independent animation joints.
function ink(c,d,fill,edge='#50394b',w=3){const p=new Path2D(d);c.fillStyle=fill;c.fill(p);if(w){c.strokeStyle=edge;c.lineWidth=w;c.lineJoin='round';c.lineCap='round';c.stroke(p);}}
function palette(r){return r?{fur:'#fff5f5',shadow:'#e2cce1',cream:'#fffdf8',edge:'#896b91',inner:'#f6a7bd',accent:'#37a9a1'}:{fur:'#ffca65',shadow:'#e9a34d',cream:'#fff0c6',edge:'#985332',inner:'#efa68d',accent:'#36a49e'};}
function sprite(name,part){const key=name+part;if(sprites.has(key))return sprites.get(key);const b=canvas(340,360),c=b.getContext('2d'),r=name==='Pip',p=palette(r);c.translate(170,180);const f=linear(c,-50,-50,70,100,p.fur,p.shadow);
if(part==='body'){
ink(c,'M -44 -56 C -71 -34 -74 29 -50 60 Q -29 83 0 80 Q 40 83 57 54 C 75 20 66 -32 40 -55 Q 0 -76 -44 -56 Z',f,p.edge);
ink(c,'M -27 -24 Q 0 -38 27 -24 C 55 3 48 55 13 66 Q -28 73 -40 39 Q -46 5 -27 -24 Z',p.cream,p.edge,1.2);
ink(c,'M -47 -49 Q 0 -35 47 -49 L 41 -30 Q 0 -14 -41 -30 Z',p.accent,'#267d81',2);
ink(c,'M 2 -35 Q 25 -31 36 -16 L 17 -11 L 7 2 L -4 -26 Z','#57c4b7','#267d81',2);
}
if(part==='arm'){ink(c,'M -14 -9 Q -25 0 -19 25 L -12 42 Q -25 53 -15 65 Q -5 75 11 66 Q 25 61 19 47 L 13 18 Q 18 -8 0 -13 Z',f,p.edge);for(let j=0;j<2;j++)stroke(c,-5+j*9,59,-5+j*9,64,p.edge,1.4);}
if(part==='leg'){ink(c,'M -17 -9 Q -27 8 -19 26 L -23 34 Q -37 47 -22 57 Q 0 67 27 55 Q 36 45 22 34 L 15 6 Q 13 -13 -17 -9 Z',f,p.edge);ink(c,'M -21 39 Q -3 30 21 39 Q 31 51 18 55 Q -8 60 -23 51 Z',p.cream,p.edge,1);for(let j=0;j<2;j++)stroke(c,-5+j*11,49,-5+j*11,55,p.edge,1.2);}
if(part==='ear'){ink(c,'M -21 22 C -38 -7 -39 -68 -19 -93 C -8 -110 12 -104 24 -82 C 42 -48 30 1 17 23 Q 0 34 -21 22 Z',f,p.edge);ink(c,'M -11 8 C -21 -16 -24 -62 -10 -80 Q 3 -92 13 -72 C 24 -44 17 -8 9 10 Q 0 19 -11 8 Z',p.inner,p.edge,1.3);}
if(part==='head'){
if(!r){
ink(c,'M -94 -30 Q -111 -57 -82 -71 Q -89 -99 -56 -97 Q -49 -123 -20 -105 Q 0 -129 25 -105 Q 53 -119 65 -91 Q 100 -99 98 -65 Q 122 -53 101 -28 Q 120 -6 100 18 Q 111 45 83 54 Q 79 87 49 80 Q 24 106 0 87 Q -27 105 -48 80 Q -82 90 -88 57 Q -119 48 -103 19 Q -124 -8 -94 -30 Z',linear(c,-80,-100,90,100,'#c86e39','#97482e'),'#7e422e',4);
for(const side of [-1,1]){ink(c,side<0?'M -67 -37 C -109 -49 -111 -88 -82 -96 Q -51 -98 -46 -63 Z':'M 67 -37 C 109 -49 111 -88 82 -96 Q 51 -98 46 -63 Z',p.fur,p.edge);oval(c,side*80,-73,13,15,p.inner);}
}
ink(c,'M -75 -47 C -57 -84 -20 -85 0 -76 C 25 -87 62 -75 77 -45 C 99 -15 91 28 69 47 C 49 69 24 72 0 68 C -32 74 -58 64 -76 43 C -99 19 -94 -19 -75 -47 Z',f,p.edge,3.5);
ink(c,'M -24 -73 Q -8 -91 6 -78 Q 14 -88 29 -77 Q 4 -63 -9 -54 Q -6 -66 -24 -73 Z',r?'#fffdfd':'#eaa54c',p.edge,1.5);
ink(c,'M -60 17 C -46 0 -19 9 0 15 C 20 9 48 0 61 17 C 74 39 46 60 20 54 Q 0 65 -20 54 C -47 61 -74 39 -60 17 Z',p.cream,p.edge,1.4);
oval(c,-61,15,12,6,'#f098a377');oval(c,61,15,12,6,'#f098a377');
for(let i=0;i<3;i++){oval(c,-29-i*7,24+(i%2)*7,1.7,1.7,p.edge);oval(c,29+i*7,24+(i%2)*7,1.7,1.7,p.edge);}
ink(c,'M -12 13 Q 0 7 12 13 Q 19 19 0 27 Q -19 19 -12 13 Z',r?'#c66d83':'#70444a',p.edge,1.8);oval(c,-4,15,4,2,'#ffffff88');
}
sprites.set(key,b);return b;}
function stamp(c,name,part,x,y,a=0,s=1){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);c.drawImage(sprite(name,part),-170,-180);c.restore();}
export function actor(c,x,y,name,t,action,level,speaking){const r=name==='Pip',p=palette(r),phase=t*3.2,bounce=action==='jump'?Math.pow(Math.abs(Math.sin(t*2.5)),1.6)*46:0,walk=action==='walk'?Math.sin(phase):0,dx=action==='walk'?Math.sin(t*1.1)*32:0;
oval(c,x+dx,y+153,86-bounce*.6,12,'#294b4938');c.save();c.translate(x+dx,y-bounce+Math.sin(t*2.3)*2);c.rotate(Math.sin(t*1.4)*.026);
if(r){ink(c,'M 50 63 Q 69 38 80 55 Q 105 50 101 76 Q 114 93 87 99 Q 63 109 50 85 Z',p.cream,p.edge,2.5);}else{c.beginPath();c.moveTo(49,70);c.bezierCurveTo(126,110,137,40,112,25+Math.sin(t*2)*12);c.lineWidth=12;c.strokeStyle=p.edge;c.lineCap='round';c.stroke();c.lineWidth=7;c.strokeStyle=p.fur;c.stroke();c.save();c.translate(112,25+Math.sin(t*2)*12);ink(c,'M -10 13 Q -27 -9 -8 -29 Q 17 -21 14 -4 Q 22 12 0 16 Z','#b85f36',p.edge,2);c.restore();}
stamp(c,name,'leg',-28,95,walk*.34);stamp(c,name,'leg',28,95,-walk*.34);stamp(c,name,'body',0,44);
stamp(c,name,'arm',-47,5,.58+walk*.25);stamp(c,name,'arm',47,5,action==='wave'?-2.25+Math.sin(t*5)*.38:-.58-walk*.25);
c.save();c.translate(0,-68);c.rotate(Math.sin(t*1.8)*.035+(speaking?Math.sin(t*3.1)*.024:0));
if(r){stamp(c,name,'ear',-36,-65,-.23+Math.sin(t*2)*.08);stamp(c,name,'ear',36,-65,.23-Math.sin(t*2)*.08);}
stamp(c,name,'head',0,0);
const blink=(t+(r?1.8:0))%4.7>4.51;
for(const side of [-1,1]){const X=side*30;c.save();c.translate(X,-13);
if(blink){c.beginPath();c.moveTo(-17,0);c.quadraticCurveTo(0,12,17,0);c.strokeStyle=p.edge;c.lineWidth=3;c.stroke();}else{
ink(c,'M -21 -5 C -22 -29 -2 -34 12 -23 C 28 -12 23 16 9 23 C -12 30 -25 13 -21 -5 Z','#fffdfa',p.edge,2);
oval(c,side*-2,0,13,18,r?'#5e9eb4':'#a16c39');oval(c,side*-2,1,8,13,'#302839');oval(c,-6,-9,5,6,'#fff');oval(c,5,8,2.7,3,'#fff');}
c.beginPath();c.moveTo(-15,-34);c.quadraticCurveTo(0,-43-(speaking?3:0),15,-34);c.strokeStyle=p.edge;c.lineWidth=3;c.lineCap='round';c.stroke();c.restore();}
const m=Math.max(0,Math.min(1,Number(level)||0));if(m>.075){c.save();c.translate(0,37);c.scale(1+m*.28,.4+m*.8);ink(c,'M -15 -4 Q 0 -9 15 -4 C 17 14 6 20 0 20 Q -16 18 -15 -4 Z','#713b4c',p.edge,2);oval(c,0,12,8,5,'#ef9aa8');if(r)ink(c,'M -8 -4 L 8 -4 L 7 3 Q 0 6 -7 3 Z','#fffaf3',p.edge,.8);c.restore();}else{c.beginPath();c.moveTo(-17,33);c.quadraticCurveTo(0,49,17,33);c.strokeStyle=p.edge;c.lineWidth=2.8;c.lineCap='round';c.stroke();}
c.restore();c.restore();}
