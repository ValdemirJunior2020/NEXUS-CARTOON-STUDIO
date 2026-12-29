import {PAGE_SECONDS} from './page-turn.mjs';
export const LEAD=.08;
export const leadFor=s=>s?.transition?PAGE_SECONDS+LEAD:LEAD;
export function actionFor(s){if(Number.isInteger(s.scenerySeed))return sceneDirection(s).action;return /palminhas|bater (?:as )?mãos|bata (?:as )?palmas|clap/i.test(s.line)?'clap':s.action;}
export function cues(s){if(Number.isInteger(s.scenerySeed))s=sceneDirection(s);const d=s.seconds, result=[];const add=(type,at)=>{if(s.transition&&type!=='whoosh')at=Math.max(at,PAGE_SECONDS+.12);if(at>=0&&at+.15<=d)result.push({type,at});};
if(actionFor(s)==='clap'){const start=Number.isInteger(s.scenerySeed)?leadFor(s)+.35:Math.max(.45,d-2.12);for(let j=0;j<3;j++)add('clap',start+j*.62);}
if(s.effect==='bubbles'||s.effect==='balloons'){const start=Math.max(.4,d-1.5);for(let j=0;j<(s.count||(/^[123]$/.test(s.label)?Number(s.label):3));j++)add('pop',start+j*.4);}
if(s.transition)add('whoosh',.08);
if(s.effect==='fish')add('splash',leadFor(s)+.35);
if(s.effect==='birds')add('tweet',.55);
if(s.effect==='duck')for(let j=0;j<(s.count||(/^[123]$/.test(s.label)?Number(s.label):3));j++)add('quack',.65+j*.48);
if(s.effect==='frog')for(let j=0;j<3;j++)add('boing',.65+j*1.57);
if(s.effect==='stars'||s.effect==='rainbow')add('chime',.5);
if(actionFor(s)==='jump'&&s.effect!=='frog')for(let t=leadFor(s)+.55;t<Math.min(d-.2,leadFor(s)+2.5);t+=Math.PI/2.5)add('boing',t);
return result.sort((a,b)=>a.at-b.at);}
export function clapAmount(s,t){let v=0;for(const q of cues(s))if(q.type==='clap'){const delta=Math.abs(t-q.at);v=Math.max(v,Math.max(0,1-Math.max(0,delta-.055)/.22));}return v;}
export function clapActive(s,t){const beats=cues(s).filter(q=>q.type==='clap');return beats.length>0&&t>=beats[0].at-.3&&t<=beats.at(-1).at+.3;}
export function durationFor(s,speech){const action=actionFor(s);const extra=action==='clap'?2.35:action==='wash'?1.1:/vou esperar|wait for you|can you find/i.test(s.line)?2.5:s.transition?.65:.24;return Math.ceil((leadFor(s)+speech+extra)*24)/24;}
export function trimSpeech(context,b){const p=b.getChannelData(0),step=Math.max(1,Math.floor(b.sampleRate*.012));let first=-1,last=0;for(let i=0;i<p.length;i+=step){let sum=0,n=0;for(let j=i;j<Math.min(p.length,i+step);j++){sum+=p[j]*p[j];n++;}if(Math.sqrt(sum/n)>.008){if(first<0)first=i;last=i+n;}}if(first<0)return b;const pad=Math.floor(b.sampleRate*.065),a=Math.max(0,first-pad),z=Math.min(b.length,last+pad);const trimmed=context.createBuffer(b.numberOfChannels,z-a,b.sampleRate);for(let c=0;c<b.numberOfChannels;c++)trimmed.copyToChannel(b.getChannelData(c).subarray(a,z),c);return trimmed;}
export function sound(context,type,when){const duration={clap:.115,pop:.12,quack:.19,boing:.20,chime:.30,whoosh:.42,splash:.23,tweet:.24}[type]||.1;const rate=context.sampleRate,n=Math.ceil(duration*rate),b=context.createBuffer(1,n,rate),p=b.getChannelData(0);let seed=17,prev=0,phase=0;for(let i=0;i<n;i++){const t=i/rate;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const noise=seed/4294967296*2-1;const attack=Math.min(1,t/.003),tail=Math.min(1,(duration-t)/.015);let v=0;if(type==='clap'){v=(noise-prev*.65)*Math.exp(-t*47)*.32;}else if(type==='pop'){phase+=2*Math.PI*(160+550*Math.exp(-t*38))/rate;v=(.23*Math.sin(phase)+.14*noise)*Math.exp(-t*45);}else if(type==='quack'){phase+=2*Math.PI*(210+85*Math.sin(t*18))/rate;v=(Math.sin(phase)+.35*Math.sin(phase*3))*.11*Math.exp(-t*12);}else if(type==='boing'){phase+=2*Math.PI*(170+320*Math.exp(-t*10))/rate;v=Math.sin(phase)*.10*Math.exp(-t*15);}else if(type==='whoosh')v=noise*Math.sin(Math.PI*t/duration)*.045;else if(type==='splash')v=(noise-prev*.4)*Math.exp(-t*17)*.09;else if(type==='tweet'){phase+=2*Math.PI*(1200+600*Math.sin(t*19))/rate;v=Math.sin(phase)*.055*Math.sin(Math.PI*t/duration);}else v=(Math.sin(t*2*Math.PI*880)+.4*Math.sin(t*2*Math.PI*1320))*.08*Math.exp(-t*13);p[i]=v*attack*tail;prev=noise;}const node=context.createBufferSource();node.buffer=b;node.connect(context.destination);node.start(when);return node;}

// Only the character dialogue and scene-synchronized sound effects enter the
// output. No soundtrack or repeating musical oscillator is scheduled.
export async function mixSceneAudio(story,buffers,seconds,{createContext=(channels,frames,rate)=>new OfflineAudioContext(channels,frames,rate),requireAudible=true}={}){
 const rate=24000,offline=createContext(1,Math.ceil(seconds*rate),rate);let offset=0;
 for(let i=0;i<story.scenes.length;i++){
  const s=story.scenes[i],lead=leadFor(s);
  if(buffers[i]&&offset<seconds){
   const node=offline.createBufferSource();node.buffer=buffers[i];node.connect(offline.destination);
   const d=Math.min(s.seconds-lead,buffers[i].duration,seconds-offset-lead);
   if(d>0)node.start(offset+lead,0,d);
  }
  for(const q of cues(s))if(offset+q.at<seconds)sound(offline,q.type,offset+q.at);
  offset+=s.seconds;
 }
 const rendered=await offline.startRendering(),samples=rendered.getChannelData(0);
 let peak=0;for(let i=0;i<samples.length;i++)peak=Math.max(peak,Math.abs(samples[i]));
 if(requireAudible&&peak<.005)throw Error('Audio mix is silent; export stopped.');
 return {samples,rate};
}

// Scene direction is evaluated from the CURRENT line, including manual edits.
// A spoken object/gesture takes precedence over chapter-level decoration.
export function sceneDirection(s){
 const line=String(s.line||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 let effect=s.effect||'',action=s.action||'idle',count=s.count||1,color=s.propColor||'',both=false;
 const match=(r)=>r.test(line);
 if(match(/abr[aeim]+ (?:os |seus )?bracos|bracos abertos|open (?:your|our) arms|spread (?:your|our) arms/)){action='open-arms';both=true;}
 else if(match(/mexa os dedinhos|wiggle your fingers/)){action='wiggle';both=true;}
 else if(match(/sopre|soprar|blow (?:very |gently|a )/)){action='blow';both=true;}
 else if(match(/bater (?:as )?palminhas|bata (?:as )?palmas|clap/)){action='clap';both=true;}
 else if(match(/acenar|acene|wave|tchauzinho|de um tchau/)){action='wave';both=match(/vamos|let us|with me|juntos/);}
 if(match(/flor[^.!?]{0,45}coracao|flower[^.!?]{0,45}heart|heart.shaped flower/)){effect='heart-flower';count=1;color='red';}
 else if(match(/peix(?:inho|e)|\bfish\b/)){effect='fish';}
 else if(match(/patinho|duck/)){effect='duck';}
 else if(match(/cenoura|carrot/)){effect='carrot';}
 else if(match(/girassol|girassois|sunflower/)){effect='sunflower';}
 else if(match(/flor(?:es)?\b|flower/)){effect='flowers';}
 else if(match(/pedra|crystal|shining stone/)){effect='crystal';}
 else if(match(/nuvem|cloud/)){effect='cloud';}
 else if(match(/arco.iris|rainbow/)&&!match(/sumiu|gone|missing|desapareceu/)){effect='rainbow';}
 else if(match(/arco.iris|rainbow/)&&match(/sumiu|gone|missing|desapareceu/)){effect='';}
 else if(match(/gotinha|raindrop|water drop/)){effect='water';}
 else if(match(/folh(?:a|inha)|leaves|leaf/)){effect='leaves';}
 else if(match(/\bquadrado\b|\bsquare\b/)&&!match(/circulo|circle|triangulo|triangle/)){effect='square';}
 else if(match(/\btriangulo\b|\btriangle\b/)&&!match(/circulo|circle|quadrado|square/)){effect='triangle';}
 else if(match(/\bcirculo\b|\bcircle\b/)&&!match(/quadrado|square|triangulo|triangle/)){effect='circle';}
 else if(match(/\bsol\b|\bsun\b/)){effect='sun';}
 // Match the number adjacent to the object, never a number of colors or a chapter number.
 const object='(?:peixinho[s]?|peixe[s]?|fish|cenoura[s]?|carrot[s]?|flor(?:es)?|flower[s]?|girassol|girassois|sunflower[s]?|patinho[s]?|duck[s]?)';
 const words={um:1,uma:1,one:1,dois:2,duas:2,two:2,tres:3,three:3,quatro:4,four:4,cinco:5,five:5};
 const quantity=line.match(new RegExp('\\b(um|uma|one|dois|duas|two|tres|three|quatro|four|cinco|five|[1-5])\\s+(?:pequen[oa]s?\\s+|little\\s+|(?:red|blue|orange|yellow|green|purple|violet|vermelh[oa]s?|azul|laranjas?|amarel[oa]s?|verdes?|rox[oa]s?)\\s+)?'+object+'\\b'));
 if(quantity)count=words[quantity[1]]||Number(quantity[1]);
 else if(['fish','carrot','flowers','sunflower','duck'].includes(effect)&&match(/peixes|peixinhos|cenouras|carrots|flores|flowers|girassois|sunflowers|patinhos|ducks/)&&!s.count)count=3;
 if(effect==='heart-flower'){count=1;color='red';}
 else if(effect==='fish'){const m=line.match(/(?:peixinho[s]?|peixe[s]?)\s+(azul|vermelh[oa]|amarel[oa]|laranja|verde|roxo)|\b(blue|red|yellow|orange|green|purple)\s+fish/);const colors={azul:'blue',vermelho:'red',vermelha:'red',amarelo:'yellow',amarela:'yellow',laranja:'orange',verde:'green',roxo:'violet',purple:'violet'};if(m)color=colors[m[1]||m[2]]||m[2]||color;else color='orange';}
 else if(match(/vermelh|\bred\b/))color='red';
 else if(match(/violet|rox[oa]|purple/))color='violet';
 else if(match(/amarel|yellow/))color='yellow';
 else if(match(/azul|blue|anil|indigo/))color='blue';
 else if(match(/laranja|orange/))color='orange';
 else if(match(/verde|green/))color='green';
 return {...s,effect,action,count:Math.max(1,Math.min(5,Number(count)||1)),propColor:color,both:both||['open-arms','wiggle','blow','clap'].includes(action)};
}
export const audiencePause=s=>/vou esperar|wait for you|can you find|voce consegue|você consegue|comigo\?|with me\?|qual (?:e|é|foi)|which color|vamos contar|shall we count|abra os bracos|abra os braços|open your arms/i.test(s.line);
