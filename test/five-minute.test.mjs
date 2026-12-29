import test from 'node:test';
import assert from 'node:assert/strict';
import {fiveMinuteMovie,fitFiveMinutes} from '../public/five-minute.mjs';
import {normalize,total} from '../public/story.mjs';
import {durationFor,leadFor} from '../public/cues.mjs';
import {chapterChanged,pageGeometry,PAGE_SECONDS} from '../public/page-turn.mjs';
test('bilingual movie: ten unique backgrounds, nine page turns, exactly 300 seconds',()=>{
 for(const lang of ['en','pt']){
  const m=normalize(fiveMinuteMovie(lang));assert.equal(m.language,lang);assert.equal(m.targetSeconds,300);
  assert.equal(m.scenes.length,40);assert.equal(new Set(m.scenes.map(s=>s.world)).size,10);
  assert.equal(total(m),300);assert.equal(m.scenes.filter((s,i)=>chapterChanged(m.scenes[i-1],s,m.world)).length,9);
  const speech=m.scenes.map((_,i)=>2+(i%5)*.6);
  const d=fitFiveMinutes(m.scenes,speech);
  assert.equal(Math.round(d.reduce((a,b)=>a+b,0)*24),7200);
  d.forEach((v,i)=>assert.ok(v>=durationFor(m.scenes[i],speech[i])-1e-6));
  assert.throws(()=>fitFiveMinutes(m.scenes,m.scenes.map(()=>30)),/Shorten/);
 }
});
test('geometry opens on old page, curls halfway and reveals the next page',()=>{
 assert.equal(pageGeometry(0).edge,1280);
 assert.ok(pageGeometry(PAGE_SECONDS/2).curl>0);
 assert.equal(pageGeometry(PAGE_SECONDS).edge,0);
 assert.equal(pageGeometry(PAGE_SECONDS).curl,0);
 assert.ok(leadFor({transition:'stars'})>PAGE_SECONDS);
});
