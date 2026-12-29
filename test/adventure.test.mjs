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
  assert.equal(restored.scenes.length,40);assert.equal(total(restored),300);
  assert.equal(new Set(restored.scenes.map(s=>s.world)).size,10);
  assert.ok(restored.scenes.every(s=>adventureWorlds.includes(s.world)&&Number.isInteger(s.scenerySeed)));
  assert.equal(restored.scenes.filter((s,i)=>chapterChanged(restored.scenes[i-1],s,restored.world)).length,9);
  assert.equal(fitFiveMinutes(restored.scenes,restored.scenes.map(()=>3)).reduce((a,b)=>a+b,0),300);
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
