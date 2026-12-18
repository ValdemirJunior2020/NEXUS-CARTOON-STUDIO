import test from 'node:test';
import assert from 'node:assert/strict';
import {movie,moviePt,fullMovie} from '../public/movie.mjs';
import {episodes} from '../public/library.mjs';
import {normalize} from '../public/story.mjs';
import {actionFor,cues,clapAmount,clapActive,durationFor,LEAD} from '../public/cues.mjs';
test('both languages form one 10-chapter movie; Portuguese keeps all original lessons',()=>{
 for(const m of [movie,moviePt]){
  const n=normalize(m);
  assert.equal(n.scenes.length,m.scenes.length);
  assert.equal(new Set(n.scenes.map(s=>s.chapter)).size,10);
  assert.equal(n.scenes.filter(s=>s.transition).length,9);
  assert.equal(n.movie,true);
 }
 assert.equal(fullMovie('pt'),moviePt);assert.equal(fullMovie('en'),movie);
 for(const ep of episodes)for(const lesson of ep.scenes.slice(2,-2))assert.ok(moviePt.scenes.some(s=>s.line===lesson.line&&s.world===ep.world));
 assert.equal(moviePt.scenes.filter(s=>s.line.includes('Eu sou o Lio')).length,1);
});
test('clap poses touch at the three exact sound cues, and return to idle',()=>{
 const s={action:'idle',line:'Batam palminhas!',seconds:durationFor({action:'idle',line:'Batam palminhas!'},3.2)};
 assert.equal(actionFor(s),'clap');const beats=cues(s).filter(q=>q.type==='clap');assert.equal(beats.length,3);
 for(const beat of beats){assert.ok(clapActive(s,beat.at));assert.equal(clapAmount(s,beat.at),1);assert.ok(beat.at>3.2+LEAD);}
 assert.equal(clapActive(s,0),false);assert.equal(clapActive(s,s.seconds),false);
 assert.equal(clapAmount(s,(beats[0].at+beats[1].at)/2),0);
});
