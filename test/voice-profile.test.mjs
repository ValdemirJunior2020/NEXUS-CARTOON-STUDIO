import test from 'node:test';
import assert from 'node:assert/strict';
import {cartoonVoiceRequest} from '../voice-profile.mjs';
import {fiveMinuteMovie,fitFiveMinutes} from '../public/five-minute.mjs';
test('Lio keeps the original Ryan voice with expressive dialogue-specific settings',()=>{
 const normal=cartoonVoiceRequest({speaker:'Lio',language:'pt',line:'Uma maçã vermelha!',action:'idle',world:'garden'});
 assert.equal(normal.speaker,'Ryan');assert.equal(normal.style,'Heartfelt');assert.equal(normal.pace,'Natural');assert.equal(normal.intensity,4);
 assert.match(normal.direction,/Português brasileiro natural/);
 const lively=cartoonVoiceRequest({speaker:'Lio',language:'pt',line:'Oba! Vamos brincar?',action:'wave',world:'garden'});
 assert.equal(lively.style,'Heartfelt');assert.equal(lively.pace,'Fast');assert.equal(lively.intensity,4);assert.match(lively.direction,/curiosidade real/);
 const jumping=cartoonVoiceRequest({speaker:'Lio',language:'pt',line:'Pula, pula!',action:'jump',world:'playground'});
 assert.equal(jumping.style,'Energetic');assert.equal(jumping.pace,'Fast');
 const bedtime=cartoonVoiceRequest({speaker:'Lio',language:'pt',line:'Boa noite!',action:'wave',world:'bedroom'});
 assert.equal(bedtime.style,'Heartfelt');assert.equal(bedtime.pace,'Natural');assert.equal(bedtime.intensity,3);
 const pip=cartoonVoiceRequest({speaker:'Pip',language:'pt',line:'Olá!'});
 assert.equal(pip.speaker,'Vivian');assert.equal(pip.style,'Energetic');assert.equal(pip.intensity,3);
});
test('interactive bilingual script remains 40 scenes and fits 300s with plausible voice timings',()=>{
 for(const language of ['pt','en']){
  const film=fiveMinuteMovie(language);
  assert.equal(film.scenes.length,40);
  assert.ok(film.scenes.filter(s=>s.line.includes('?')).length>=5);
  const speech=film.scenes.map(s=>s.line.split(/\s+/).length/2.25+.35);
  const fitted=fitFiveMinutes(film.scenes,speech);
  const slower=fitFiveMinutes(film.scenes,film.scenes.map(s=>s.line.split(/\s+/).length/1.6+.35));
  assert.equal(Math.round(slower.reduce((a,b)=>a+b,0)*24),7200);
  assert.equal(Math.round(fitted.reduce((a,b)=>a+b,0)*24),7200);
  for(const [i,s] of film.scenes.entries()){
   const payload=cartoonVoiceRequest({...s,language});assert.equal(payload.text,s.line);
   assert.ok(payload.direction.length<=1200);
   assert.ok(['Ryan','Vivian'].includes(payload.speaker));
  }
 }
});
