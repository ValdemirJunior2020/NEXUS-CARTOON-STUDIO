import {PAGE_SECONDS} from './page-turn.mjs';
export const LEAD=.08;
export const leadFor=s=>s?.transition?PAGE_SECONDS+LEAD:LEAD;
export function actionFor(s){return /palminhas|bater (?:as )?mãos|bata (?:as )?palmas|clap/i.test(s.line)?'clap':s.action;}
export function cues(s){const d=s.seconds, result=[];const add=(type,at)=>{if(s.transition&&type!=='whoosh')at=Math.max(at,PAGE_SECONDS+.12);if(at>=0&&at+.15<=d)result.push({type,at});};
if(actionFor(s)==='clap'){const start=Math.max(.45,d-2.12);for(let j=0;j<3;j++)add('clap',start+j*.62);}
if(s.effect==='bubbles'||s.effect==='balloons'){const start=Math.max(.4,d-1.5);for(let j=0;j<(/^[123]$/.test(s.label)?Number(s.label):3);j++)add('pop',start+j*.4);}
if(s.transition)add('whoosh',.08);
if(s.effect==='fish')for(let t=.8;t<d-.2;t+=2.8)add('splash',t);
if(s.effect==='birds')add('tweet',.55);
if(s.effect==='duck')for(let j=0;j<(/^[123]$/.test(s.label)?Number(s.label):3);j++)add('quack',.65+j*.48);
if(s.effect==='frog')for(let j=0;j<3;j++)add('boing',.65+j*1.57);
if(s.effect==='stars'||s.effect==='rainbow')add('chime',.5);
if(actionFor(s)==='jump'&&s.effect!=='frog')for(let t=.63;t<d-.2;t+=Math.PI/2.5)add('boing',t);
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
