import {leadFor,cues,sound} from './cues.mjs';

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
