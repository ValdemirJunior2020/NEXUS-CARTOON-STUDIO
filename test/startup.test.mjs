import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const publicRoot=new URL('../public/',import.meta.url);
// The last 2D release's running server only exposed these module paths.
// An update to the files on disk must not make its page unloadable.
const compatible=new Set(['app.mjs','story.mjs','effects.mjs','art.mjs','cues.mjs','library.mjs','worlds.mjs','movie.mjs','storybook.mjs','page-turn.mjs','five-minute.mjs']);
test('updated client module graph stays compatible with previous 2D server routes',async()=>{
 const seen=new Set();
 async function walk(path){
  if(seen.has(path))return;
  assert.ok(compatible.has(path),'Old server cannot serve '+path);
  seen.add(path);
  const source=await readFile(new URL(path,publicRoot),'utf8');
  for(const [,child] of source.matchAll(/(?:import|export)\s+[^;]*?\sfrom\s*['"]\.\/([^'"]+)['"]/g))await walk(child);
 }
 await walk('app.mjs');assert.ok(seen.has('cues.mjs'));assert.ok(!seen.has('audio-mix.mjs'));
});
test('frontend checks the backend voice profile before requesting speech',async()=>{
 const source=await readFile(new URL('app.mjs',publicRoot),'utf8');
 assert.match(source,/path==='\/api\/voice'&&\!\(await backendReady\)/);
 const backend=await readFile(new URL('../server.mjs',import.meta.url),'utf8');
 assert.match(backend,/voiceProfileVersion:'expressive-v2'/);
});
