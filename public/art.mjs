// Original layered storybook artwork. Cached scenery and articulated shaded sprites.
const W=1280,H=720,cache=new Map(),sprites=new Map();
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function oval(c,x,y,rx,ry,fill){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();}
function stroke(c,x,y,X,Y,col,w){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.stroke();}
function shade(c,x,y,r,colors){const g=c.createRadialGradient(x-r*.3,y-r*.4,r*.07,x,y,r);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;}
function linear(c,x,y,X,Y,a,b){const g=c.createLinearGradient(x,y,X,Y);g.addColorStop(0,a);g.addColorStop(1,b);return g;}
function path(c,fill,fn){c.beginPath();fn(c);c.closePath();c.fillStyle=fill;c.fill();}
// Layered, original picture-book landscapes. All static artwork is cached.
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
function shape(c,d,fill,edge,w=1){const p=new Path2D(d);c.fillStyle=fill;c.fill(p);if(edge){c.strokeStyle=edge;c.lineWidth=w;c.lineJoin='round';c.stroke(p);}}
function petal(c,x,y,a,r,color){c.save();c.translate(x,y);c.rotate(a);shape(c,'M 0 0 C -0.7 -0.5 -1 -1.7 0 -2.2 C 1 -1.7 0.7 -0.5 0 0 Z',color);c.restore();}
function bloom(c,x,y,r,col,tilt=0){c.save();c.translate(x,y);c.rotate(tilt);c.scale(r,r);shape(c,'M -.08 0 Q -.32 1.25 .1 3.1 L .28 3.1 Q -.06 1.2 .1 0 Z','#477b50');shape(c,'M .02 1.7 Q -1.3 .8 -1.5 1.3 Q -1.2 2.1 .02 2 Z','#72aa59');shape(c,'M .12 2.3 Q 1.35 1.5 1.4 1.9 Q .9 2.8 .12 2.6 Z','#91bf69');for(let j=0;j<5;j++)petal(c,0,0,j*Math.PI*2/5,1,col);oval(c,0,0,.64,.64,'#fbd87d');oval(c,-.13,-.17,.25,.2,'#fff0b1');c.restore();}
function ridge(c,y,col,seed,amp){const rand=rng(seed);c.beginPath();c.moveTo(0,H);c.lineTo(0,y);for(let x=0;x<=W+160;x+=160)c.quadraticCurveTo(x+80,y+(rand()-.5)*amp,x+160,y+(rand()-.5)*amp*.5);c.lineTo(W,H);c.closePath();c.fillStyle=col;c.fill();}
function cloud(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);shape(c,'M -110 8 C -132 -18 -98 -44 -65 -33 C -63 -79 -10 -89 15 -49 C 48 -78 91 -55 94 -25 C 146 -29 162 23 112 33 L -80 34 Q -122 32 -110 8 Z','#fff8e9ba');c.restore();}
function leaf(c,x,y,a,s,color){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);shape(c,'M 0 0 C -13 -10 -22 -33 -8 -49 C 13 -39 22 -13 0 0 Z',color);stroke(c,0,0,-7,-36,'#ffffff20',1.8);c.restore();}
function tree(c,x,y,s,far,seed){const rand=rng(seed);c.save();c.translate(x,y);c.scale(s,s);const bark=linear(c,-42,0,47,0,far?'#8c9b80':'#815b4e',far?'#b4b59a':'#bc8f65');
shape(c,'M -64 3 Q -23 -18 -22 -93 C -23 -158 -5 -204 -42 -265 L -9 -268 Q 10 -206 23 -186 Q 55 -217 68 -249 L 84 -241 Q 63 -186 36 -152 Q 20 -80 38 -22 L 68 5 Q 16 -7 0 5 Q -23 -7 -64 3 Z',bark,far?null:'#765345',2);
stroke(c,-6,-22,-1,-129,'#ffffff27',4);stroke(c,16,-43,12,-99,'#694a382d',3);
for(let i=0;i<14;i++){const a=i*2.4;const X=Math.cos(a)*(38+i*4),Y=-254+Math.sin(a)*53;const r=55+rand()*27;oval(c,X,Y,r,r*.8,far?'#4fbf65':shade(c,X,Y,r,['#a2ed36','#39b837','#16883f']));}
for(let i=0;i<38;i++){const X=(rand()-.5)*200,Y=-300+rand()*95;leaf(c,X,Y,rand()*6.28,.42+rand()*.35,far?'#abc9a0':'#c3df8b77');}c.restore();}
function house(c,x,y,s,roof){c.save();c.translate(x,y);c.scale(s,s);shape(c,'M -78 0 L -78 -100 L 4 -153 L 82 -101 L 82 0 Z','#f3d5a2','#b78b72',2);shape(c,'M -93 -94 L 2 -170 L 95 -96 L 83 -83 L 2 -145 L -81 -81 Z',roof,'#805c79',3);shape(c,'M -12 0 L -12 -49 Q 12 -77 37 -49 L 37 0 Z','#ad826b','#916659',2);for(const a of [-51,50]){c.fillStyle='#fff1aa';c.fillRect(a-14,-76,28,29);c.strokeStyle='#b88c73';c.lineWidth=3;c.strokeRect(a-14,-76,28,29);stroke(c,a,-75,a,-48,'#caa18a',2);}c.restore();}
function grass(c,x,y,s,col){c.save();c.translate(x,y);c.scale(s,s);shape(c,'M -11 0 Q -29 -23 -24 -31 Q -4 -19 0 -6 Q -8 -42 1 -48 Q 13 -28 5 -7 Q 23 -38 31 -34 Q 25 -12 11 0 Z',col);c.restore();}
function makeBackground(setting,day){const b=canvas(W,H),c=b.getContext('2d'),rand=rng(173+setting.length*127),space=setting==='space',village=setting==='village',forest=setting==='forest',pond=setting==='pond',night=forest&&!day;
c.fillStyle=linear(c,0,0,0,H,space?'#283264':night?'#537da2':village?'#9bd7dc':'#09b5f5',space?'#aa84ba':night?'#b3c6c4':'#bff4ff');c.fillRect(0,0,W,H);
if(space){for(let i=0;i<95;i++){const x=rand()*W,y=rand()*470,r=.8+rand()*2;oval(c,x,y,r,r,'#fff5d8aa');}oval(c,1040,144,78,78,'#f8e8c9');oval(c,1070,130,65,65,'#6c72a1');}
else{const g=c.createRadialGradient(1045,112,10,1045,112,190);g.addColorStop(0,'#fff9d5cc');g.addColorStop(1,'#fff4b800');c.fillStyle=g;c.fillRect(840,0,410,310);oval(c,1045,112,54,54,'#fff1b3');cloud(c,150,115,.85);cloud(c,520,155,.58);cloud(c,860,75,.65);}
ridge(c,350,space?'#7774a5':'#8edb8e',10,200);ridge(c,410,space?'#645c91':'#59b87c',11,150);
if(forest||setting==='garden'){for(let i=0;i<10;i++)tree(c,i*150-30,485,.65+(i%3)*.12,true,i+19);tree(c,-10,570,1.5,false,11);tree(c,1260,575,1.6,false,17);tree(c,180,535,1.04,false,22);tree(c,1090,530,.92,false,25);}
ridge(c,493,space?'#514d83':'#62cd58',30,110);
c.fillStyle=linear(c,0,470,0,720,space?'#77719c':'#81e32b',space?'#4c527f':'#23a63b');c.beginPath();c.moveTo(0,535);c.bezierCurveTo(280,490,880,480,1280,535);c.lineTo(W,H);c.lineTo(0,H);c.fill();
if(village){house(c,145,494,1.1,'#ee639b');house(c,350,471,.72,'#35a9e0');house(c,1140,500,1.2,'#ff8052');house(c,930,473,.65,'#a969eb');}
if(pond){shape(c,'M 60 535 C 150 460 390 462 620 489 C 890 452 1170 488 1220 545 C 1260 615 860 655 610 627 C 330 651 5 604 60 535 Z','#36b887');shape(c,'M 92 536 C 210 480 450 475 620 500 C 850 473 1110 498 1187 547 C 1195 600 870 627 610 609 C 320 631 40 589 92 536 Z',linear(c,0,480,0,630,'#63e0ff','#079cde'));for(let j=0;j<18;j++){const x=150+rand()*980,y=515+rand()*75;stroke(c,x,y,x+15+rand()*55,y,'#ffffff65',2);}for(const [x,y] of [[210,565],[1035,568],[1130,532]]){oval(c,x,y,31,12,'#529c69');bloom(c,x,y-10,7,'#f5a9c5');}}
else if(!space){shape(c,'M 605 481 C 500 545 720 572 385 720 L 920 720 C 665 580 740 530 667 481 Z',linear(c,0,480,0,720,'#e6d2a6','#f8dfb4'));for(let j=0;j<30;j++){const x=440+rand()*420,y=615+rand()*105;oval(c,x,y,1+rand()*3,1,'#aa946b45');}}
if(!space){for(let j=0;j<130;j++){const x=rand()*W,y=525+rand()*195;if(x>320&&x<960&&y>570)continue;grass(c,x,y,.13+(y-500)/500,j%3?'#538f5d88':'#d3e79a99');}for(let j=0;j<40;j++){const x=j%2?rand()*245:W-rand()*245,y=550+rand()*130;bloom(c,x,y,2+(y-520)/28,['#ff4c84','#ffd323','#ac5dff','#fffbe7'][j%4],(rand()-.5)*.35);}}
return b;}
export function background(ctx,setting,day=true){const key=setting+day;if(!cache.has(key))cache.set(key,makeBackground(setting,day));ctx.drawImage(cache.get(key),0,0);}
export function foreground(c,setting,t){if(setting==='space')return;c.save();for(let i=0;i<9;i++){const x=i<4?12+i*52:1060+(i-4)*55,y=680+(i%3)*16;c.save();c.translate(x,y);c.rotate(Math.sin(t*1.6+i)*.045);grass(c,0,0,.7+(i%3)*.18,'#478d6599');if(i%2===0)bloom(c,0,-24,9+(i%3)*2,['#ff4684','#ffcf1d','#a65df5'][i%3]);c.restore();}c.restore();}
// Character silhouettes are authored Bezier paths, with independent animation joints.
function ink(c,d,fill,edge='#50394b',w=3){const p=new Path2D(d);c.fillStyle=fill;c.fill(p);if(w){c.strokeStyle=edge;c.lineWidth=w;c.lineJoin='round';c.lineCap='round';c.stroke(p);}}
function palette(r){return r?{fur:'#fffefc',shadow:'#d6c5ed',cream:'#fffdf8',edge:'#695881',inner:'#ff92ba',accent:'#00baa7'}:{fur:'#ffc22b',shadow:'#ee941c',cream:'#fff0c6',edge:'#985332',inner:'#efa68d',accent:'#00af9d'};}
function sprite(name,part){const key=name+part;if(sprites.has(key))return sprites.get(key);const b=canvas(340,360),c=b.getContext('2d'),r=name==='Pip',p=palette(r);c.translate(170,180);const f=shade(c,0,0,115,[r?'#ffffff':'#ffe28a',p.fur,p.shadow]);
if(part==='body'){
ink(c,'M -44 -56 C -71 -34 -74 29 -50 60 Q -29 83 0 80 Q 40 83 57 54 C 75 20 66 -32 40 -55 Q 0 -76 -44 -56 Z',f,p.edge);
ink(c,'M -27 -24 Q 0 -38 27 -24 C 55 3 48 55 13 66 Q -28 73 -40 39 Q -46 5 -27 -24 Z',p.cream,p.edge,1.2);
ink(c,'M -47 -49 Q 0 -35 47 -49 L 41 -30 Q 0 -14 -41 -30 Z',p.accent,'#267d81',2);
ink(c,'M 2 -35 Q 25 -31 36 -16 L 17 -11 L 7 2 L -4 -26 Z','#57c4b7','#267d81',2);
}
if(part==='arm'){ink(c,'M -14 -9 Q -25 0 -19 25 L -12 42 Q -25 53 -15 65 Q -5 75 11 66 Q 25 61 19 47 L 13 18 Q 18 -8 0 -13 Z',f,p.edge);oval(c,0,53,11,10,r?'#ffafc6':'#ed9466');for(let j=0;j<3;j++)oval(c,-8+j*8,42,3,4,r?'#ffafc6':'#ed9466');}
if(part==='leg'){ink(c,'M -17 -9 Q -27 8 -19 26 L -23 34 Q -37 47 -22 57 Q 0 67 27 55 Q 36 45 22 34 L 15 6 Q 13 -13 -17 -9 Z',f,p.edge);ink(c,'M -21 39 Q -3 30 21 39 Q 31 51 18 55 Q -8 60 -23 51 Z',p.cream,p.edge,1);for(let j=0;j<2;j++)stroke(c,-5+j*11,49,-5+j*11,55,p.edge,1.2);}
if(part==='ear'){ink(c,'M -21 22 C -38 -7 -39 -68 -19 -93 C -8 -110 12 -104 24 -82 C 42 -48 30 1 17 23 Q 0 34 -21 22 Z',f,p.edge);ink(c,'M -11 8 C -21 -16 -24 -62 -10 -80 Q 3 -92 13 -72 C 24 -44 17 -8 9 10 Q 0 19 -11 8 Z',p.inner,p.edge,1.3);}
if(part==='head'){
if(!r){
ink(c,'M -94 -30 Q -111 -57 -82 -71 Q -89 -99 -56 -97 Q -49 -123 -20 -105 Q 0 -129 25 -105 Q 53 -119 65 -91 Q 100 -99 98 -65 Q 122 -53 101 -28 Q 120 -6 100 18 Q 111 45 83 54 Q 79 87 49 80 Q 24 106 0 87 Q -27 105 -48 80 Q -82 90 -88 57 Q -119 48 -103 19 Q -124 -8 -94 -30 Z',linear(c,-80,-100,90,100,'#ffad36','#ba4c1d'),'#7e422e',4);
for(const side of [-1,1]){ink(c,side<0?'M -67 -37 C -109 -49 -111 -88 -82 -96 Q -51 -98 -46 -63 Z':'M 67 -37 C 109 -49 111 -88 82 -96 Q 51 -98 46 -63 Z',p.fur,p.edge);oval(c,side*80,-73,13,15,p.inner);}
}
ink(c,'M -75 -47 C -57 -84 -20 -85 0 -76 C 25 -87 62 -75 77 -45 C 99 -15 91 28 69 47 C 49 69 24 72 0 68 C -32 74 -58 64 -76 43 C -99 19 -94 -19 -75 -47 Z',f,p.edge,3.5);
ink(c,'M -24 -73 Q -8 -91 6 -78 Q 14 -88 29 -77 Q 4 -63 -9 -54 Q -6 -66 -24 -73 Z',r?'#fffdfd':'#eaa54c',p.edge,1.5);
ink(c,'M -60 17 C -46 0 -19 9 0 15 C 20 9 48 0 61 17 C 74 39 46 60 20 54 Q 0 65 -20 54 C -47 61 -74 39 -60 17 Z',p.cream,p.edge,1.4);
oval(c,-61,15,15,9,'#ff87a466');oval(c,61,15,15,9,'#ff87a466');oval(c,-52,-37,13,5,'#ffffff48');oval(c,45,-40,10,4,'#ffffff33');
for(let i=0;i<3;i++){oval(c,-29-i*7,24+(i%2)*7,1.7,1.7,p.edge);oval(c,29+i*7,24+(i%2)*7,1.7,1.7,p.edge);}
ink(c,'M -12 13 Q 0 7 12 13 Q 19 19 0 27 Q -19 19 -12 13 Z',r?'#c66d83':'#70444a',p.edge,1.8);oval(c,-4,15,4,2,'#ffffff88');
}
sprites.set(key,b);return b;}
function stamp(c,name,part,x,y,a=0,s=1){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);c.drawImage(sprite(name,part),-170,-180);c.restore();}
export function actor(c,x,y,name,t,action,level,speaking,clap=0){const r=name==='Pip',p=palette(r),phase=t*3.2,bounce=action==='jump'?Math.pow(Math.abs(Math.sin(t*2.5)),1.6)*46:0,walk=action==='walk'?Math.sin(phase):0,dx=action==='walk'?Math.sin(t*1.1)*32:0;
oval(c,x+dx,y+153,86-bounce*.6,12,'#294b4938');c.save();c.translate(x+dx,y-bounce+Math.sin(t*2.3)*2);c.rotate(Math.sin(t*1.4)*.026+walk*.035);c.scale(1+.012*Math.sin(t*2.4),1-.012*Math.sin(t*2.4));
if(r){ink(c,'M 50 63 Q 69 38 80 55 Q 105 50 101 76 Q 114 93 87 99 Q 63 109 50 85 Z',p.cream,p.edge,2.5);}else{c.beginPath();c.moveTo(49,70);c.bezierCurveTo(126,110,137,40,112,25+Math.sin(t*2)*12);c.lineWidth=12;c.strokeStyle=p.edge;c.lineCap='round';c.stroke();c.lineWidth=7;c.strokeStyle=p.fur;c.stroke();c.save();c.translate(112,25+Math.sin(t*2)*12);ink(c,'M -10 13 Q -27 -9 -8 -29 Q 17 -21 14 -4 Q 22 12 0 16 Z','#b85f36',p.edge,2);c.restore();}
stamp(c,name,'leg',-28,95-Math.max(0,walk)*10,walk*.42);stamp(c,name,'leg',28,95-Math.max(0,-walk)*10,-walk*.42);stamp(c,name,'body',0,44);
if(['open-arms','wiggle','blow'].includes(action)){
 for(const side of [-1,1]){
  const spread=action==='open-arms'?Math.min(1,.3+t*2.6):action==='wiggle'?.85:.18;
  const hx=side*(49+75*spread),hy=action==='blow'?8:5+12*Math.sin(t*(action==='wiggle'?7:2));
  c.beginPath();c.moveTo(side*48,6);c.quadraticCurveTo(side*(70+12*spread),12,hx,hy);c.lineCap='round';c.lineWidth=29;c.strokeStyle=p.edge;c.stroke();c.lineWidth=23;c.strokeStyle=p.fur;c.stroke();oval(c,hx,hy,13,16,p.cream);
 }
 if(action==='blow'){for(let j=0;j<3;j++){const q=(t*1.3+j*.25)%1;c.globalAlpha=(1-q)*.55;oval(c,-5+q*45,25-j*10,8+q*8,3,'#d8fbff');}c.globalAlpha=1;}
 }else if(action==='clap'){for(const side of [-1,1]){const handX=side*(43-32*clap),handY=32-9*clap;c.beginPath();c.moveTo(side*48,6);c.quadraticCurveTo(side*66,37,handX,handY);c.lineCap='round';c.lineWidth=29;c.strokeStyle=p.edge;c.stroke();c.lineWidth=23;c.strokeStyle=p.fur;c.stroke();oval(c,handX,handY,12,16,p.cream);}}else{
 // Give a speaking character small rhythmic hand gestures, while the listener stays calm.
 const talk=speaking?Math.min(1,Math.max(0,Number(level)||0)*1.5):0;
 const gesture=talk*(.35+.25*Math.sin(t*4));
 stamp(c,name,'arm',-47,5,.58+walk*.25+gesture);
 stamp(c,name,'arm',47,5,action==='wave'?-2.25+Math.sin(t*5)*.38:-.58-walk*.25-gesture);
 }
c.save();c.translate(0,-68);c.rotate(Math.sin(t*1.8)*.035+(speaking?Math.sin(t*3.1)*.024:0));
if(r){stamp(c,name,'ear',-36,-65,-.23+Math.sin(t*2)*.08);stamp(c,name,'ear',36,-65,.23-Math.sin(t*2)*.08);}
stamp(c,name,'head',0,0);
const blink=(t+(r?1.8:0))%4.7>4.51;
for(const side of [-1,1]){const X=side*30;c.save();c.translate(X,-13);c.scale(1.08,1.08);
if(blink){c.beginPath();c.moveTo(-17,0);c.quadraticCurveTo(0,12,17,0);c.strokeStyle=p.edge;c.lineWidth=3;c.stroke();}else{
ink(c,'M -21 -5 C -22 -29 -2 -34 12 -23 C 28 -12 23 16 9 23 C -12 30 -25 13 -21 -5 Z','#fffdfa',p.edge,2);
oval(c,side*-2,0,13,18,shade(c,0,0,20,r?['#86e8ff','#168bc5','#145680']:['#e7b76b','#a16c39','#623919']));oval(c,side*-2,1,8,13,'#302839');oval(c,-6,-9,6,7,'#fff');oval(c,-9,-13,2,2,'#fff');oval(c,5,8,2.7,3,'#fff');}
c.beginPath();c.moveTo(-15,-34);c.quadraticCurveTo(0,-43-(speaking?3:0),15,-34);c.strokeStyle=p.edge;c.lineWidth=3;c.lineCap='round';c.stroke();c.restore();}
const m=Math.max(0,Math.min(1,Number(level)||0));if(m>.075){c.save();c.translate(0,37);c.scale(1+m*.28,.4+m*.8);ink(c,'M -15 -4 Q 0 -9 15 -4 C 17 14 6 20 0 20 Q -16 18 -15 -4 Z','#713b4c',p.edge,2);oval(c,0,12,8,5,'#ef9aa8');if(r)ink(c,'M -8 -4 L 8 -4 L 7 3 Q 0 6 -7 3 Z','#fffaf3',p.edge,.8);c.restore();}else{c.beginPath();c.moveTo(-17,33);c.quadraticCurveTo(0,49,17,33);c.strokeStyle=p.edge;c.lineWidth=2.8;c.lineCap='round';c.stroke();}
c.restore();c.restore();}
