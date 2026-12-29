// A cheap deterministic book-page curl. The incoming scene is already painted;
// only the old page's visible portion and its paper reverse are composited.
export const PAGE_SECONDS=1.2;
export function pageGeometry(elapsed,width=1280){
 const t=Math.max(0,Math.min(1,elapsed/PAGE_SECONDS));
 const u=t*t*(3-2*t);
 const edge=width*(1-u);
 const curl=Math.min(edge,width-edge,Math.sin(Math.PI*u)*width*.22);
 return {t,edge,curl};
}
export function chapterChanged(previous,current,defaultWorld=''){
 return Boolean(previous&&current&&(current.transition||
 (previous.chapter&&current.chapter&&previous.chapter!==current.chapter)||
 (previous.world||defaultWorld)!==(current.world||defaultWorld)));
}
export function paintPageTurn(ctx,previous,elapsed,w=1280,h=720){
 const {t,edge,curl}=pageGeometry(elapsed,w);
 if(t>=1)return;
 if(t<=0){ctx.drawImage(previous,0,0,w,h);return;}
 ctx.save();
 // The front of the old page is clipped by a gently bowed turning edge.
 ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(edge,0);
 ctx.quadraticCurveTo(edge-curl*.7,h*.54,edge,h);ctx.lineTo(0,h);ctx.closePath();
 ctx.clip();ctx.drawImage(previous,0,0,w,h);ctx.restore();
 if(curl>1){
  ctx.save();
  const shadow=ctx.createLinearGradient(edge-curl,0,edge+curl*.35,0);
  shadow.addColorStop(0,'rgba(44,30,22,0)');shadow.addColorStop(.73,'rgba(44,30,22,.27)');shadow.addColorStop(1,'rgba(44,30,22,0)');
  ctx.fillStyle=shadow;ctx.fillRect(Math.max(0,edge-curl),0,curl*1.35,h);
  const paper=ctx.createLinearGradient(edge-curl,0,edge,0);
  paper.addColorStop(0,'#fdf5df');paper.addColorStop(.5,'#fffdf5');paper.addColorStop(1,'#d4bd96');
  ctx.beginPath();ctx.moveTo(edge,0);ctx.quadraticCurveTo(edge-curl*.7,h*.54,edge,h);
  ctx.quadraticCurveTo(edge-curl*1.6,h*.62,Math.max(0,edge-curl),h*.5);
  ctx.quadraticCurveTo(edge-curl*.9,h*.15,edge,0);ctx.closePath();
  ctx.fillStyle=paper;ctx.fill();ctx.strokeStyle='#c9ad83';ctx.lineWidth=1.5;ctx.stroke();ctx.restore();
 }
}
