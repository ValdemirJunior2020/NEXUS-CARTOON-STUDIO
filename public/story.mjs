export const demo={title:'The Lantern of Little Wonders',scenes:[
{setting:'forest',speaker:'Lio',line:'Pip! Look at that little golden light.',seconds:6,action:'walk'},
{setting:'forest',speaker:'Pip',line:'Maybe it is a star that forgot its way home!',seconds:6,action:'jump'},
{setting:'space',speaker:'Lio',line:'Then we will help it find the sky.',seconds:6,action:'wave'},
{setting:'village',speaker:'Pip',line:'Even a tiny light can make a big difference.',seconds:7,action:'jump'}]};
export const demoPt={title:'A Lanterna das Pequenas Maravilhas',language:'pt',scenes:demo.scenes.map((s,i)=>({...s,line:['Pip! Olhe aquela luz dourada!','Talvez seja uma estrela que esqueceu o caminho de casa!','Então vamos ajudá-la a encontrar o céu.','Até uma pequena luz pode fazer uma grande diferença.'][i]}))};
export function normalize(x){if(!x||!Array.isArray(x.scenes)||!x.scenes.length)throw Error('No scenes in story');return {language:x.language==='pt'?'pt':'en',title:String(x.title||'Untitled').slice(0,100),scenes:x.scenes.slice(0,12).map(s=>({setting:['forest','space','village'].includes(s.setting)?s.setting:'forest',speaker:s.speaker==='Pip'?'Pip':'Lio',line:String(s.line||'').slice(0,180),seconds:Math.max(3,Math.min(20,Number(s.seconds)||6)),action:['walk','jump','wave','idle'].includes(s.action)?s.action:'idle'}))};}
export function total(story){return story.scenes.reduce((a,s)=>a+s.seconds,0)}
export function at(story,t){let start=0;for(let i=0;i<story.scenes.length;i++){const s=story.scenes[i];if(t<start+s.seconds||i===story.scenes.length-1)return {s,i,local:Math.max(0,t-start),start};start+=s.seconds;}}
