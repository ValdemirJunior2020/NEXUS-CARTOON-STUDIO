// Original deterministic, low-cost Canvas particle effects. No external engine or GPU required.
export function paintEffects(ctx,scene,t){
 const {effect,label}=scene; if(!effect)return;ctx.save();
 const circle=(x,y,r,c)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
 const star=(x,y,r,c)=>{ctx.beginPath();for(let k=0;k<10;k++){const a=k*Math.PI/5-Math.PI/2,d=k%2?r*.45:r;const X=x+Math.cos(a)*d,Y=y+Math.sin(a)*d;k?ctx.lineTo(X,Y):ctx.moveTo(X,Y);}ctx.closePath();ctx.fillStyle=c;ctx.fill();};
 const oval=(x,y,rx,ry,c)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
 const heart=(x,y,r)=>{ctx.beginPath();ctx.moveTo(x,y+r);ctx.bezierCurveTo(x-2*r,y-r,x-r,y-2*r,x,y-r*.5);ctx.bezierCurveTo(x+r,y-2*r,x+2*r,y-r,x,y+r);ctx.fillStyle='#ff8ba7';ctx.fill();};
 const x=640+Math.sin(t*.8)*20,y=240+Math.sin(t*1.5)*10;
 if(effect==='rainbow'){['#ed777e','#ffb86a','#ffe28c','#82ca95','#8acdf2','#ac9de8'].forEach((c,i)=>{ctx.beginPath();ctx.arc(640,350,235-i*21,Math.PI,2*Math.PI);ctx.lineWidth=21;ctx.strokeStyle=c;ctx.stroke();});}
 if(effect==='sun'){circle(640,185,57,'#ffe499');for(let j=0;j<12;j++){const a=j*Math.PI/6+t*.15;circle(640+Math.cos(a)*83,185+Math.sin(a)*83,9,'#ffe499');}}
 if(effect==='stars'||effect==='hearts'||effect==='bubbles'){for(let j=0;j<9;j++){const a=j*2.4+t*.35;const px=640+Math.cos(a)*(75+j*13),py=220+Math.sin(a)*75;ctx.globalAlpha=.6+.35*Math.sin(t+j)**2;const r=10+j%3*5;if(effect==='stars')star(px,py,r,'#fff1a0');else if(effect==='hearts')heart(px,py,r);else{circle(px,py,r+9,'#91dfff55');ctx.beginPath();ctx.arc(px,py,r+9,0,Math.PI*2);ctx.lineWidth=3;ctx.strokeStyle='#d7f9ff';ctx.stroke();circle(px-5,py-6,3,'#fff');}}ctx.globalAlpha=1;}
 if(effect==='butterfly'){const w=25+Math.abs(Math.sin(t*3))*20;oval(x-w*.65,y,w,25,'#ef657a');oval(x+w*.65,y,w,25,'#ef657a');oval(x,y,5,28,'#603c52');circle(x-20,y,7,'#ffcebd');circle(x+20,y,7,'#ffcebd');}
 if(effect==='flowers'||effect==='leaves'){for(let j=0;j<5;j++){const px=590+j*24,py=265+Math.sin(j)*25;ctx.strokeStyle='#39845a';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(px,py+70);ctx.lineTo(px,py);ctx.stroke();if(effect==='flowers'){for(let k=0;k<5;k++)circle(px+Math.cos(k*1.256)*14,py+Math.sin(k*1.256)*14,12,'#ef657a');circle(px,py,9,'#ffe69a');}else{oval(px-10,py+15,17,9,'#74ce7b');oval(px+10,py-5,16,9,'#a1e294');}}}
 if(effect==='duck'){for(let j=0;j<3;j++){const px=570+j*70,py=305+Math.sin(t*2+j)*5;oval(px,py,25,16,'#ffdb69');circle(px+16,py-17,15,'#ffdb69');oval(px+30,py-13,10,5,'#ee984e');circle(px+21,py-20,2.5,'#493c45');}}
 if(effect==='frog'){const py=y+Math.abs(Math.sin(t*2))*-25;oval(x,py,43,30,'#79cf83');circle(x-23,py-25,15,'#79cf83');circle(x+23,py-25,15,'#79cf83');circle(x-23,py-26,7,'#fff');circle(x+23,py-26,7,'#fff');circle(x-23,py-26,3,'#344');circle(x+23,py-26,3,'#344');ctx.beginPath();ctx.arc(x,py,17,0,Math.PI);ctx.strokeStyle='#39594c';ctx.lineWidth=3;ctx.stroke();}
 if(label){ctx.font='bold 44px system-ui';ctx.textAlign='center';ctx.lineWidth=7;ctx.strokeStyle='#29364d';ctx.strokeText(label,640,100);ctx.fillStyle=({VERMELHO:'#ff8a91',AMARELO:'#ffe378',AZUL:'#9bdbff',VERDE:'#a6ed9e'})[label]||'#fff';ctx.fillText(label,640,100);}
 ctx.restore();
}
