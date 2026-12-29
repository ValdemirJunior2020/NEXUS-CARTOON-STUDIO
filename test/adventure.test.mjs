import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {rainbowDraft,assembleEpisode,isRepeated,readHistory,newEpisode} from '../episode-director.mjs';
import {normalize,total} from '../public/story.mjs';
import {adventureWorlds} from '../public/worlds.mjs';
import {fiveMinuteMovie,fitFiveMinutes} from '../public/five-minute.mjs';
import {chapterChanged} from '../public/page-turn.mjs';
test('new bilingual rainbow episode uses 10 distinct new environments and has 9 page turns',()=>{
 for(const language of ['pt','en']){
  const ep=assembleEpisode(rainbowDraft(language),{language,seed:123});
  const restored=normalize(JSON.parse(JSON.stringify(ep)));
  assert.equal(restored.scenes.length,80);assert.equal(total(restored),300);
  assert.equal(new Set(restored.scenes.map(s=>s.world)).size,10);
  assert.ok(restored.scenes.every(s=>adventureWorlds.includes(s.world)&&Number.isInteger(s.scenerySeed)));
  assert.equal(restored.scenes.filter((s,i)=>chapterChanged(restored.scenes[i-1],s,restored.world)).length,9);
  assert.equal(Math.round(fitFiveMinutes(restored.scenes,restored.scenes.map(()=>3)).reduce((a,b)=>a+b,0)*24),7200);
  assert.equal(isRepeated(ep,[fiveMinuteMovie(language)]),false);
  assert.equal(isRepeated(ep,[ep]),true);
 }
});
test('rejects repeated scene locations, duplicate dialogue, missing chapters',()=>{
 const d=rainbowDraft();d.chapters[1].world=d.chapters[0].world;assert.throws(()=>assembleEpisode(d),/unique/);
 const e=rainbowDraft();e.chapters[1].dialogue[0].line=e.chapters[0].dialogue[0].line;assert.throws(()=>assembleEpisode(e),/repeated/);
 assert.throws(()=>assembleEpisode({...rainbowDraft(),chapters:[]}),/exactly 10/);
});
test('first preview is offline, next calls local model, archive survives reread and repeated model result fails closed',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'nexus-episodes-'));
 try{
  const a=await newEpisode({language:'pt'},{dir,fetcher:()=>{throw Error('should not call model');}});
  const output=rainbowDraft('pt');output.title='O piquenique encantado';output.synopsis='Uma aventura nova.';
  output.chapters.forEach((ch,i)=>{ch.dialogue.forEach((d,j)=>{d.line='Nova fala '+i+' '+j;});});
  let calls=0;
  const fetcher=async(url,opts)=>{calls++;assert.match(url,/11434/);const req=JSON.parse(opts.body);assert.match(req.prompt,/Mistério do Arco-Íris/);return {ok:true,json:async()=>({response:JSON.stringify(output)})};};
  const b=await newEpisode({language:'pt',theme:'piquenique'},{dir,fetcher});
  assert.equal(calls,1);assert.notEqual(a.episodeId,b.episodeId);
  assert.notEqual(a.scenes[0].scenerySeed,b.scenes[0].scenerySeed);
  assert.equal((await readHistory(dir)).length,2);
  await assert.rejects(newEpisode({language:'pt',theme:'piquenique'},{dir,fetcher}),/Nenhuma história antiga/);
  assert.equal((await readHistory(dir)).length,2);
 }finally{await rm(dir,{recursive:true,force:true});}
});

import {sceneDirection,leadFor,audiencePause} from '../public/cues.mjs';
import {fitAdventure} from '../public/five-minute.mjs';
import {upgradeRainbow} from '../episode-director.mjs';
import {paintEffects} from '../public/effects.mjs';

test('synchronized directions match spoken heart flower, exact fish and carrot counts, and both arms',()=>{
 const d=line=>sceneDirection({line,action:'idle',effect:'stars',scenerySeed:42});
 assert.deepEqual([d('Uma flor vermelha em forma de coração!').effect,d('Uma flor vermelha em forma de coração!').propColor,d('Uma flor vermelha em forma de coração!').count],['heart-flower','red',1]);
 for(const text of ['Olha um peixinho!','Tem um peixinho nadando.','Look, one little fish!'])assert.deepEqual([d(text).effect,d(text).count],['fish',1]);
 assert.equal(d('Look at two blue fish!').count,2);
 assert.equal(d('Olha três cenouras laranjas!').count,3);
 assert.equal(d('Abra os braços!').action,'open-arms');
 assert.equal(d('Abram os braços comigo!').both,true);
 assert.equal(d('Open your arms like a flower blooming!').action,'open-arms');
 const ep=assembleEpisode(rainbowDraft('pt'),{seed:42});
 assert.ok(ep.scenes.some(s=>s.effect==='heart-flower'&&s.propColor==='red'));
 assert.ok(ep.scenes.filter(s=>s.effect==='fish').every(s=>s.count===1));
 assert.ok(ep.scenes.some(s=>s.action==='open-arms'));
});
test('effect renderer draws exactly the requested number of fish bodies',()=>{
 for(const n of [1,2,3]){
  let fish=0;
  const ctx=new Proxy({ellipse(x,y,rx,ry){if(rx===39&&ry===24)fish++;}},{get(o,k){return k in o?o[k]:()=>{};}});
  paintEffects(ctx,{effect:'fish',count:n,world:'blue-lagoon'},1);
  assert.equal(fish,n);
 }
});
test('pacing leaves normal dialogue gaps below 0.35 seconds and never clips voices',()=>{
 const ep=assembleEpisode(rainbowDraft('pt'),{seed:42});
 const speech=ep.scenes.map(s=>s.line.split(/\s+/).length/2.25+.25);
 const durations=fitAdventure(ep.scenes,speech);
 assert.equal(Math.round(durations.reduce((a,b)=>a+b,0)*24),7200);
 ep.scenes.forEach((s,i)=>{
  const tail=durations[i]-leadFor(s)-speech[i];
  assert.ok(tail>=0);
  if(ep.scenes[i+1]?.chapter===s.chapter&&!audiencePause(s)&&s.action!=='clap')assert.ok(tail<.35,tail);
 });
 // Very short takes deliberately produce a shorter film instead of spreading dead air.
 assert.ok(fitAdventure(ep.scenes,ep.scenes.map(()=>.5)).reduce((a,b)=>a+b,0)<300);
 assert.ok(fitAdventure(ep.scenes,ep.scenes.map(()=>5)).every((v,i)=>v>=5+leadFor(ep.scenes[i])));
});
test('old archived rainbow is upgraded to 80 lines without changing the original record',()=>{
 const e=assembleEpisode(rainbowDraft(),{seed:23});const old={...e,scenes:e.scenes.filter((_,i)=>i%2===0)};
 const improved=upgradeRainbow(old);
 assert.equal(old.scenes.length,40);assert.equal(improved.scenes.length,80);assert.equal(improved.episodeId,old.episodeId);
 assert.equal(improved.createdAt,old.createdAt);
});

import {shapesDraft} from '../original-adventures.mjs';
import {repairModelDraft} from '../episode-director.mjs';
test('second automatic adventure is a different full original episode and requires no Ollama',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'nexus-offline-'));
 try{
  const noModel=()=>{throw Error('Ollama must not be called for a fresh authored episode');};
  const a=await newEpisode({language:'pt'},{dir,fetcher:noModel});
  const b=await newEpisode({language:'pt'},{dir,fetcher:noModel});
  assert.equal(b.title,'Lio e Pip — A Festa das Formas');
  assert.equal(b.scenes.length,80);assert.equal(total(b),300);
  assert.notEqual(a.episodeId,b.episodeId);assert.equal(isRepeated(b,[a]),false);
  assert.equal(b.source,'original-library');
  assert.equal((await readHistory(dir)).length,2);
  for(const language of ['pt','en'])assert.equal(assembleEpisode(shapesDraft(language),{language}).scenes.length,80);
 }finally{await rm(dir,{recursive:true,force:true});}
});
test('model metadata repair handles aliases, missing effects, and reasonable repeated reactions without discarding the episode',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'nexus-repair-'));
 try{
  const d=shapesDraft('pt');d.title='Uma nova expedição';d.synopsis='Descobertas e amizade em uma viagem diferente.';
  d.chapters.forEach((ch,i)=>ch.dialogue.forEach((s,j)=>{s.line='Descoberta número '+i+' etapa '+j+'!';}));
  d.chapters[0].dialogue[0]={speaker:'lio',line:'Lio: Olha um peixinho!',action:'point',effect:'peixe',count:'1'};
  d.chapters[0].dialogue[1]={speaker:'pip',line:'Que legal!',action:'smile',effect:'unknown'};
  d.chapters[1].dialogue[1]={speaker:'Pip',line:'Que legal!'};
  d.chapters[2].dialogue[0]={speaker:'Lio',line:'Abram os braços!',action:'abrir braços',effect:null};
  let calls=0;
  const ep=await newEpisode({language:'pt',theme:'expedição'},{dir,fetcher:async()=>{calls++;return {ok:true,json:async()=>({response:JSON.stringify(d)})};}});
  assert.equal(calls,1);assert.equal(ep.source,'ollama');
  assert.equal(ep.scenes[0].effect,'fish');assert.equal(ep.scenes[0].count,1);
  assert.equal(ep.scenes[1].effect,'');assert.equal(ep.scenes[1].action,'idle');
  assert.equal(ep.scenes[16].action,'open-arms');
  assert.equal(ep.scenes.length,80);
  assert.throws(()=>assembleEpisode({...repairModelDraft(d),chapters:[]},{modelOutput:true}),/exactly 10/);
 }finally{await rm(dir,{recursive:true,force:true});}
});
