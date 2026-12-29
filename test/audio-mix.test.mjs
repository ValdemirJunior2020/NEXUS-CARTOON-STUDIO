import test from 'node:test';
import assert from 'node:assert/strict';
import {mixSceneAudio} from '../public/audio-mix.mjs';
import {leadFor} from '../public/cues.mjs';
function mockContext(starts){
 return {
  sampleRate:24000,destination:{},
  createBufferSource(){return {buffer:null,connect(){},start(...args){starts.push({duration:this.buffer.duration,args})}}},
  createBuffer(_channels,n,rate){const samples=new Float32Array(n);return {duration:n/rate,getChannelData:()=>samples}},
  // This throws if anyone accidentally schedules background music again.
  createOscillator(){throw Error('Music oscillator must not be added to a dialogue/SFX mix')},
  async startRendering(){return {getChannelData:()=>new Float32Array([0,.1,0])}}
 };
}
test('audio mix has only voice and synchronized effects; page turn precedes new speech',async()=>{
 const starts=[];
 const scenes=[{line:'Hello.',seconds:4,action:'idle'},{line:'Look!',seconds:4,transition:'stars',effect:'stars',action:'idle'}];
 const result=await mixSceneAudio({scenes},[{duration:2},{duration:2}],8,{createContext:()=>mockContext(starts)});
 assert.equal(result.rate,24000);
 assert.deepEqual(starts.filter(s=>s.duration===2).map(s=>s.args[0]),[leadFor(scenes[0]),4+leadFor(scenes[1])]);
 assert.equal(starts.length,4); // two voices, page whoosh, and one short chime
});
test('intentional silent visual test can export but a silent narrated movie is rejected',async()=>{
 const createContext=()=>({...mockContext([]),startRendering:async()=>({getChannelData:()=>new Float32Array(10)})});
 const story={scenes:[{line:'',seconds:1,action:'idle'}]};
 await assert.rejects(mixSceneAudio(story,[],1,{createContext}),/silent/);
 const result=await mixSceneAudio(story,[],1,{createContext,requireAudible:false});assert.equal(result.samples.length,10);
});
