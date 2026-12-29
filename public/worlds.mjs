// Ten original themed environments; cached at the existing renderer's native 1280x720.
export const worlds=['garden','counting','wildlife','playroom','orchard','playground','friendship','bathroom','greenhouse','bedroom'];
export const worldFor=id=>({cores:'garden',numeros:'counting',animais:'wildlife',formas:'playroom',frutas:'orchard',movimentos:'playground',emocoes:'friendship',higiene:'bathroom',natureza:'greenhouse','boa-noite':'bedroom'})[id]||'';
export const indoor=w=>['playroom','bathroom','greenhouse','bedroom'].includes(w);
const W=1280,H=720,cache=new Map();
function oval(c,x,y,a,b,color){c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fillStyle=color;c.fill();}
function path(c,d,color,edge){const p=new Path2D(d);c.fillStyle=color;c.fill(p);if(edge){c.strokeStyle=edge;c.lineWidth=3;c.stroke(p);}}
function grad(c,y,Y,a,b){const g=c.createLinearGradient(0,y,0,Y);g.addColorStop(0,a);g.addColorStop(1,b);return g;}
function rect(c,x,y,w,h,r,color,edge){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=3;c.stroke();}}
function line(c,x,y,X,Y,color,w){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.stroke();}
function flower(c,x,y,r,color){line(c,x,y,x,y+34,'#227a3a',4);oval(c,x-8,y+18,11,5,'#47bf42');for(let i=0;i<6;i++)oval(c,x+Math.cos(i*Math.PI/3)*r,y+Math.sin(i*Math.PI/3)*r,r*.72,r*.72,color);oval(c,x,y,r*.66,r*.66,'#ffd843');}
function tree(c,x,y,fruit=false){line(c,x,y,x,y-150,'#8b512c',28);line(c,x,y-60,x-42,y-125,'#9c6134',12);line(c,x,y-70,x+45,y-140,'#a36732',12);for(let j=0;j<5;j++){const X=x+Math.cos(j*1.8)*62,Y=y-160+Math.sin(j*1.8)*36;oval(c,X,Y,68,57,grad(c,Y-50,Y+50,'#a1ec38','#168c39'));}if(fruit)for(let j=0;j<8;j++){const X=x+Math.cos(j*2.3)*80,Y=y-152+Math.sin(j*2.3)*51;oval(c,X,Y,13,14,grad(c,Y-13,Y+13,'#ff7858','#e32330'));oval(c,X-4,Y-5,3,4,'#ffffffaa');}}
function window(c,x,y,night){rect(c,x,y,220,215,24,'#f6c985','#98633c');rect(c,x+12,y+12,196,191,15,grad(c,y,y+200,night?'#21346e':'#33bfff',night?'#7462a8':'#c3f8ff'));if(night){oval(c,x+143,y+53,30,30,'#fff3a5');oval(c,x+156,y+45,25,25,'#38477d');for(let i=0;i<6;i++)oval(c,x+28+i*28,y+36+(i%3)*35,3,3,'#fff4b7');}else{oval(c,x+53,y+45,24,24,'#fff08b');path(c,'M'+(x+14)+' '+(y+155)+' Q'+(x+80)+' '+(y+75)+' '+(x+130)+' '+(y+153)+' T'+(x+207)+' '+(y+130)+' V'+(y+202)+' H'+(x+14)+' Z','#68cf50');}line(c,x+110,y+15,x+110,y+202,'#ffdfac',8);line(c,x+15,y+110,x+204,y+110,'#ffdfac',8);}
function room(c,w){const n=w==='bedroom',b=w==='bathroom';c.fillStyle=grad(c,0,500,n?'#746ab2':b?'#a6effa':'#fff1ac',n?'#b2a4e2':b?'#d9ffff':'#ffdb83');c.fillRect(0,0,W,H);if(b){for(let x=0;x<W;x+=105)line(c,x,0,x,500,'#ffffff99',2);for(let y=0;y<500;y+=70)line(c,0,y,W,y,'#ffffff99',2);}c.fillStyle=grad(c,500,720,n?'#9988c4':b?'#71c4dc':'#eab975',n?'#675c9c':b?'#399abf':'#b77a42');c.fillRect(0,500,W,220);line(c,0,500,W,500,'#fff1c5',10);for(let i=0;i<8;i++)line(c,640+(i-4)*55,505,(i-3)*240,720,'#ffffff24',2);window(c,100,75,n);
if(w==='playroom'){rect(c,985,145,240,295,18,'#e39b4f','#a76b39');for(let j=0;j<3;j++){rect(c,1000,160+j*86,210,67,7,'#fff2c9');for(let i=0;i<3;i++)rect(c,1010+i*61,175+j*86,42,40,7,['#ff6275','#49b9ff','#76d942'][(i+j)%3]);}oval(c,640,650,360,56,'#f89d9b');oval(c,640,650,315,42,'#ffe6a7');}
if(b){rect(c,940,265,262,198,30,'#ffffff','#82bacd');oval(c,1070,267,131,38,'#e1f9ff');oval(c,1070,267,100,23,'#81cde0');line(c,1070,258,1070,211,'#7996ab',15);line(c,1070,211,1102,211,'#7996ab',15);rect(c,1000,80,150,115,25,'#f6ffff','#81b8cc');rect(c,1020,100,110,75,15,'#c2e6ee');rect(c,80,365,170,100,15,'#28a8bc');for(let j=0;j<3;j++)line(c,105,385+j*20,225,385+j*20,'#b7f9f9',5);}
if(n){rect(c,955,285,270,175,22,'#b98256','#7e537b');rect(c,970,300,245,85,22,'#fff0cf');rect(c,970,354,245,105,20,'#856ac7');for(let j=0;j<5;j++)oval(c,995+j*47,400,7,7,'#ffe7a0');rect(c,85,345,150,115,16,'#b78069');line(c,159,345,159,260,'#c48c49',8);path(c,'M115 265 L140 208 H180 L205 265 Z','#ffe5a2');oval(c,640,655,365,47,'#b2a1e9');}
if(w==='greenhouse'){for(let x=0;x<W;x+=230)line(c,x,0,x,500,'#52aa8c',8);for(const x of [95,1100]){rect(c,x-50,370,145,100,10,'#bb6b39');for(let j=0;j<4;j++)flower(c,x-30+j*35,345-(j%2)*27,12,['#ff537d','#ffd32d','#c077fb'][j%3]);}}
}
function outdoor(c,w){c.fillStyle=grad(c,0,560,'#089eea','#c9faff');c.fillRect(0,0,W,H);oval(c,1060,103,58,58,'#fff6a0');for(let i=0;i<12;i++){const a=i*Math.PI/6;line(c,1060+Math.cos(a)*70,103+Math.sin(a)*70,1060+Math.cos(a)*91,103+Math.sin(a)*91,'#ffe576',7);}for(let j=0;j<3;j++){const x=130+j*310,y=80+(j%2)*65;for(let k=0;k<4;k++)oval(c,x+k*35,y-(k%2)*18,37,24,'#ffffffdb');}path(c,'M0 440 Q160 300 360 414 T780 390 T1280 400 V720 H0 Z','#8bdd57');path(c,'M0 510 Q220 380 460 487 T900 470 T1280 450 V720 H0 Z','#50c240');c.fillStyle=grad(c,475,720,'#9bed41','#28aa3c');c.fillRect(0,505,W,215);
if(w==='orchard'){for(const x of [100,290,1000,1180])tree(c,x,465,true);rect(c,105,484,140,65,14,'#ba843e','#885124');for(let i=0;i<5;i++)oval(c,122+i*26,484,17,14,'#ff4c43');}
else if(w==='wildlife'){for(const x of [45,220,1060,1240])tree(c,x,460);oval(c,640,527,340,62,'#29b8ef');oval(c,640,516,305,39,'#6ce8f5');for(let j=0;j<6;j++)oval(c,425+j*82,527+(j%2)*12,20,3,'#e9ffff');}
else if(w==='counting'){for(const x of [90,1180])tree(c,x,470);for(let j=0;j<5;j++){const x=110+j*41,y=240-(j%2)*35;oval(c,x,y,23,32,['#ff4671','#ffcb23','#3bb9ff'][j%3]);line(c,x,y+30,x-5,y+90,'#ddf7ff',2);}oval(c,1060,500,125,45,'#52d5f5');}
else if(w==='playground'){tree(c,70,465);tree(c,1220,465);line(c,960,450,960,235,'#eeb344',16);line(c,1090,450,1090,235,'#eeb344',16);line(c,950,235,1100,235,'#f26d54',16);line(c,1000,240,1000,371,'#fdf3bb',5);line(c,1050,240,1050,371,'#fdf3bb',5);rect(c,982,367,88,18,8,'#ff7d40');path(c,'M60 430 L60 260 H170 L295 430 H250 L130 300 H105 V430 Z','#45b5ef','#2580b8');}
else if(w==='friendship'){for(const x of [90,1190])tree(c,x,460);for(let j=0;j<5;j++){const x=100+j*34;oval(c,x,340,23,29,['#ff5579','#faae44','#bd77ec'][j%3]);line(c,x,368,165,443,'#ffffffaa',2);}rect(c,1000,385,200,18,9,'#edaf5e');rect(c,1015,403,170,44,8,'#e4a354');line(c,1030,448,1030,485,'#9b693f',11);line(c,1170,448,1170,485,'#9b693f',11);}
else{tree(c,70,465);tree(c,1210,465);tree(c,245,445);path(c,'M970 465 Q1085 380 1200 465 Z','#d39347','#945f37');for(let i=0;i<7;i++)line(c,985+i*31,458,985+i*31,430,'#f8d28c',5);}
for(let j=0;j<34;j++){const x=j%2?20+(j*83)%245:1020+(j*47)%240,y=535+(j*73)%145;flower(c,x,y,7+(j%4)*2,['#ff4778','#ffd231','#bb67ff','#ffffff'][j%4]);}}
export function paintWorld(ctx,w){if(!worlds.includes(w))return false;if(!cache.has(w)){const b=document.createElement('canvas');b.width=W;b.height=H;const c=b.getContext('2d');if(indoor(w))room(c,w);else outdoor(c,w);cache.set(w,b);}ctx.drawImage(cache.get(w),0,0);return true;}
export function worldMotion(c,w,t){if(!worlds.includes(w))return;c.save();if(w==='wildlife'||w==='counting'){for(let i=0;i<4;i++){c.globalAlpha=.5;oval(c,480+i*95,525+Math.sin(t*1.5+i)*3,13+Math.sin(t+i)*5,2,'#ffffff');}}else if(!indoor(w)){const x=110+Math.sin(t*.7)*50,y=330+Math.sin(t*1.1)*18;c.globalAlpha=.85;oval(c,x-9,y,10+Math.abs(Math.sin(t*5))*5,9,'#ff75a8');oval(c,x+9,y,10+Math.abs(Math.sin(t*5))*5,9,'#ffce42');oval(c,x,y,2,8,'#754b49');}c.restore();}

// New adventures use original, seedable scenic compositions rather than the
// nine fixed WebP backdrops. The seed is stored with the editable episode.
export const adventureWorlds=['rain-hill','poppy-field','blue-lagoon','sunflower-field','bamboo-grove','carrot-farm','crystal-mountain','cloud-bridge','violet-meadow','rainbow-festival','seaside','snow-valley','desert-oasis','moon-camp','toy-town','autumn-woods','waterfall','kite-park'];
export const validWorld=w=>worlds.includes(w)||adventureWorlds.includes(w);
const palettes=[
 ['#a7c4e7','#f6e3f9','#86bba9','#58ab7b'],['#87d7f9','#fff2d0','#a4cf83','#69b85e'],['#75d8f5','#e5fcff','#64b7c7','#50bca7'],
 ['#ffd88f','#fff8d0','#b7d65c','#86b64f'],['#b6eec7','#e5f8c9','#69b88c','#389c6a'],['#a9dcff','#fff0cf','#b6d18f','#e2ae70'],
 ['#9bb8f1','#e9daff','#a6a9d9','#93c7ad'],['#9fdafa','#fff5ec','#c4d4f2','#b6b2e5'],['#d0c3ff','#ffe4f6','#aaa4d9','#81b38c'],
 ['#96dfff','#fff2c7','#b3e4a0','#62b87c'],['#8fdefb','#fff2d0','#7ed3ca','#f6d79b'],['#b4d8fb','#f5fbff','#a3c5eb','#e4f4fa'],
 ['#ffdb9a','#fff5dd','#eeb37c','#f4d295'],['#273f80','#7b77c0','#627bb6','#a2b1dc'],['#a7dbfc','#ffe9c5','#e9b3b8','#e7c5aa'],
 ['#fbd5a2','#fff1d4','#e6a76b','#cfad72'],['#9bcffc','#e9f9ff','#6db8a8','#91caa0'],['#9bdafa','#fff5d4','#9fd2a2','#7dc18d']
];
function seeded(v){let n=v>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
const adventureCache=new Map();
export function paintAdventure(c,w,seed=1){
 const k=adventureWorlds.indexOf(w);if(k<0)return false;
 const key=w+'/'+seed;if(!adventureCache.has(key)){
 const b=document.createElement('canvas');b.width=W;b.height=H;const g=b.getContext('2d'),r=seeded((seed>>>0)^Math.imul(k+1,419831)),p=palettes[k];
 g.save();
 g.fillStyle=grad(g,0,540,p[0],p[1]);g.fillRect(0,0,W,H);
 const moon=w==='moon-camp',rain=w==='rain-hill',cloud=w==='cloud-bridge',snow=w==='snow-valley';
 oval(g,1000+r()*130,95,58,58,moon?'#fff5df':'#fff4b1');
 if(moon){for(let j=0;j<55;j++)oval(g,r()*W,r()*330,1+r()*3,2,'#fff9e8');}
 for(let j=0;j<5;j++){const x=r()*W,y=48+r()*180;for(let q=0;q<4;q++)oval(g,x+q*39,y-(q%2)*19,42,26,rain?'#dae3f2':'#ffffffdd');}
 if(rain)for(let j=0;j<45;j++){const x=r()*W,y=70+r()*300;line(g,x,y,x-7,y+18,'#9ab8e1',3);}
 const peak=['crystal-mountain','snow-valley','waterfall'].includes(w);
 for(let j=0;j<5;j++){const x=j*300-95,y=peak?90+r()*135:245+r()*95;
 if(peak){path(g,'M'+x+' 480 L'+(x+150)+' '+y+' L'+(x+330)+' 480 Z',p[2]);path(g,'M'+(x+150)+' '+y+' L'+(x+215)+' '+(y+125)+' L'+(x+150)+' '+(y+90)+' L'+(x+95)+' '+(y+120)+' Z','#fbf8ff');}
 else oval(g,x+130,480,280,480-y,grad(g,y,490,p[2],p[3]));}
 g.fillStyle=grad(g,460,720,p[3],snow?'#d5e8f1':p[3]);g.fillRect(0,472,W,248);
 // A different ground composition for each location; paths only where useful.
 if(['rain-hill','poppy-field','sunflower-field','bamboo-grove','violet-meadow','autumn-woods','toy-town','kite-park'].includes(w)){
 const bend=470+r()*350;
 path(g,'M'+(bend-140)+' 720 Q'+(bend+160)+' 575 635 477 Q'+(bend+220)+' 540 '+(bend+165)+' 720 Z','#f8e4b8');
 }
 for(let j=0;j<70;j++){const x=r()*W,y=500+r()*208;g.globalAlpha=.16;oval(g,x,y,3+r()*13,1+r()*3,j%2?'#fffef0':'#375b66');}g.globalAlpha=1;
 // Different focal objects and silhouettes for each location, kept clear of the cast.
 if(['blue-lagoon','seaside','desert-oasis','waterfall'].includes(w)){
  oval(g,640,445,400,70,'#43b8d9');oval(g,640,438,360,47,'#91e7ed');
  for(let i=0;i<12;i++)oval(g,335+r()*610,415+r()*45,16+r()*28,2,'#e7ffff');
  if(w==='blue-lagoon'){for(const x of [560,680,760]){oval(g,x,435,19,10,'#f9a454');path(g,'M'+(x-14)+' 435 L'+(x-35)+' 421 L'+(x-35)+' 449 Z','#ea8c4d');oval(g,x+10,432,3,3,'#374f67');}}
  if(w==='waterfall'){path(g,'M580 155 Q655 120 700 155 L730 430 Q650 470 550 430 Z','#e2faff');path(g,'M615 160 L665 160 L690 420 L600 430 Z','#78d8ee');}
  for(const x of [100,1150]){line(g,x,480,x+25,285,'#a77d4a',20);for(let j=0;j<6;j++){const a=j*Math.PI/3;g.save();g.translate(x+25,285);g.rotate(a);oval(g,48,0,62,19,'#4ab87a');g.restore();}}
 }else if(w==='bamboo-grove'){
  for(let i=0;i<12;i++){const x=i<6?20+i*47:1000+(i-6)*47,y=90+r()*90;line(g,x,480,x+14,y,'#4ca45d',21);for(let j=0;j<5;j++){line(g,x+3,450-j*65,x+20,450-j*65,'#b4df79',4);oval(g,x+(j%2?31:-20),420-j*65,28,9,'#75c76a');}}
 }else if(w==='carrot-farm'){
  for(let j=0;j<6;j++){const x=j<3?65+j*95:1025+(j-3)*95;oval(g,x,565+r()*65,51,18,'#b17b47');path(g,'M'+(x-22)+' 543 Q'+x+' 530 '+(x+22)+' 543 L'+x+' 597 Z','#f48a35');for(let q=-1;q<=1;q++)line(g,x,543,x+q*20,510,'#4b9f54',8);}
  for(let j=0;j<10;j++)rect(g,35+j*125,438,25,70,6,'#e8c995');
 }else if(w==='cloud-bridge'){
  for(let j=0;j<12;j++)oval(g,j*120,477+(j%2)*20,115,62,'#fff9f5');
  path(g,'M320 490 Q640 335 960 490 L960 520 Q640 390 320 520 Z','#e7b8df');
 }else if(w==='crystal-mountain'||snow){
  for(let j=0;j<9;j++){const x=j<5?20+j*55:1050+(j-5)*55,y=475-r()*60;path(g,'M'+(x-24)+' 525 L'+x+' '+(y-80)+' L'+(x+32)+' 525 Z',snow?'#fdfdff':['#7277c6','#c5b0f3','#7fcde7'][j%3]);}
 }else if(w==='toy-town'){
  for(let j=0;j<6;j++){const x=j<3?20+j*95:990+(j-3)*95,y=255+r()*55;rect(g,x,y,86,220,9,['#edb3ad','#9ccde3','#f9d992'][j%3]);path(g,'M'+(x-8)+' '+y+' L'+(x+43)+' '+(y-62)+' L'+(x+94)+' '+y+' Z','#d6818d');rect(g,x+24,y+42,38,45,5,'#fff5d9');}
 }else if(w==='moon-camp'){
  for(const x of [130,1140]){path(g,'M'+(x-100)+' 510 L'+x+' 330 L'+(x+100)+' 510 Z','#e8aeae');path(g,'M'+(x-24)+' 510 L'+x+' 395 L'+(x+24)+' 510 Z','#574d79');}
 }else if(w==='kite-park'||w==='rainbow-festival'){
  for(let j=0;j<6;j++){const x=70+j*220,y=170+r()*70;path(g,'M'+x+' '+(y-30)+' L'+(x+33)+' '+y+' L'+x+' '+(y+45)+' L'+(x-33)+' '+y+' Z',['#f47a8a','#ffd25a','#7bd4e4','#c796e6'][j%4]);line(g,x,y+45,x-14,y+140,'#f9f3e2',3);}
  if(w==='rainbow-festival'){g.lineWidth=15;for(let j=0;j<7;j++){g.strokeStyle=['#ed777a','#fab45b','#fbe277','#86d787','#75bee9','#676abf','#b99ee7'][j];g.beginPath();g.arc(640,418,270-j*15,Math.PI,Math.PI*2);g.stroke();}}
 }else{
  const colors=w==='poppy-field'?['#ec4d68','#ff9b9f']:w==='sunflower-field'?['#ffd34e','#ffb72f']:w==='violet-meadow'?['#a87ae6','#d7a6ed']:w==='autumn-woods'?['#f1a04e','#d77556']:['#f5b6d5','#fff0ae','#a6d5ee'];
  if(w==='autumn-woods')for(const x of [75,230,1050,1210]){line(g,x,490,x,265,'#a66b4b',28);for(let j=0;j<5;j++)oval(g,x+Math.cos(j*1.3)*55,250+Math.sin(j*1.3)*40,58,47,colors[j%2]);}
  for(let j=0;j<40;j++){const x=j%2?18+r()*285:990+r()*285,y=455+r()*220;flower(g,x,y,8+r()*(w==='sunflower-field'?18:10),colors[j%colors.length]);}
 }
 g.restore();if(adventureCache.size>=30)adventureCache.delete(adventureCache.keys().next().value);adventureCache.set(key,b);
 }
 c.drawImage(adventureCache.get(key),0,0);return true;
}
