import {randomUUID,randomInt} from 'node:crypto';
import {mkdir,readdir,readFile,writeFile,rename} from 'node:fs/promises';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {adventureWorlds} from './public/worlds.mjs';
import {normalize} from './public/story.mjs';
import {fiveMinuteMovie} from './public/five-minute.mjs';

const folder=fileURLToPath(new URL('./exports/episode-history/',import.meta.url));
const actions=['idle','wave','jump','clap','walk','wash'];
const effects=['sun','hearts','stars','butterfly','flowers','duck','bubbles','balloons','leaves','frog','rainbow','circle','square','triangle','apple','banana','orange','grapes','water','seed','moon','airplane','fish','birds','shapes',''];
const rainbow=[
 ['rain-hill','A pista da chuva','The rainy clue','water',[
 ['Lio','Pip! A chuva parou. O arco-íris sumiu!','Pip! The rain stopped. The rainbow is gone!','wave'],
 ['Pip','Olha! Uma gotinha brilhante deixou uma pista.','Look! A shiny raindrop left a clue.','idle'],
 ['Lio','Vamos procurar as cores? Venha com a gente!','Will you help us find the colors? Come along!','walk'],
 ['Pip','Primeira pista: uma flor que parece um coração!','First clue: a flower that looks like a heart!','wave']]],
 ['poppy-field','O campo vermelho','The red meadow','flowers',[
 ['Pip','Achei um campo de flores vermelhinhas!','I found a field of little red flowers!','jump'],
 ['Lio','Vermelho! Você consegue apontar uma flor?','Red! Can you point to a flower?','wave'],
 ['Pip','Vamos cheirar de longe. Ah, que delícia!','Let us smell from here. Ah, lovely!','idle'],
 ['Lio','Primeira cor encontrada! Nossa próxima pista faz chuá!','First color found! Our next clue goes splash!','wave']]],
 ['blue-lagoon','A lagoa azul','The blue lagoon','fish',[
 ['Lio','Chuá! Que lagoa azul! Tem um peixinho nadando.','Splash! What a blue lagoon! A little fish is swimming.','idle'],
 ['Pip','Vamos ficar na margem e acenar para ele. Oi, peixinho!','Let us stay on the shore and wave. Hello, fish!','wave'],
 ['Lio','Qual é a cor da lagoa? Azul! Isso mesmo!','What color is the lagoon? Blue! That is right!','idle'],
 ['Pip','Duas cores! A próxima pista é redonda como o sol.','Two colors! Our next clue is round like the sun.','walk']]],
 ['sunflower-field','O sol das flores','The sunny flowers','sun',[
 ['Pip','Uau! Girassóis amarelos! Parecem pequenos sóis.','Wow! Yellow sunflowers! They look like little suns.','wave'],
 ['Lio','Abra os braços como uma flor se abrindo!','Open your arms like a flower blooming!','wave'],
 ['Pip','Amarelo! Agora temos vermelho, azul e amarelo.','Yellow! Now we have red, blue and yellow.','idle'],
 ['Lio','Escute! As folhas estão fazendo xiii, xiii!','Listen! The leaves are going swish, swish!','walk']]],
 ['bamboo-grove','A música das folhas','The rustling leaves','leaves',[
 ['Lio','Pip, os bambus são tão altos! E tão verdes!','Pip, the bamboo is so tall! And so green!','wave'],
 ['Pip','Mexa os dedinhos como folhinhas ao vento.','Wiggle your fingers like leaves in the wind.','wave'],
 ['Lio','Verde! Você encontrou a quarta cor! Oba!','Green! You found the fourth color! Yay!','jump'],
 ['Pip','Hum, nossa próxima pista nasceu na terra.','Hmm, our next clue grew in the soil.','walk']]],
 ['carrot-farm','A horta laranja','The carrot patch','',[
 ['Pip','Lio, uma horta de cenouras! Que surpresa!','Lio, a carrot patch! What a surprise!','jump'],
 ['Lio','A cenoura é laranja. Vamos contar três cenouras?','The carrot is orange. Shall we count three carrots?','idle'],
 ['Pip','Uma, duas, três! Muito bem!','One, two, three! Well done!','wave'],
 ['Lio','Faltam duas cores! A montanha está brilhando.','Two colors to go! The mountain is shining.','walk']]],
 ['crystal-mountain','As pedras brilhantes','The shining stones','stars',[
 ['Lio','Olha as pedras brilhantes! Essa tem cor azul escuro.','Look at the shiny stones! This one is deep blue.','wave'],
 ['Pip','Azul escuro também se chama anil. Que bonito!','Deep blue is also called indigo. How pretty!','idle'],
 ['Lio','Vamos observar sem tirar as pedras do lugar.','Let us look without moving the stones.','idle'],
 ['Pip','A nuvem lá em cima parece apontar o caminho!','That cloud looks like it is pointing the way!','wave']]],
 ['cloud-bridge','O caminho das nuvens','The cloud path','',[
 ['Pip','Imagine que estamos passeando numa nuvem fofinha.','Imagine walking on a fluffy cloud.','idle'],
 ['Lio','Pare! O vento levou nossa última pista!','Wait! The wind blew our last clue away!','wave'],
 ['Pip','Sopre bem devagar, como um ventinho. Fuuu!','Blow very gently, like a breeze. Whooo!','idle'],
 ['Lio','Achei! Uma flor violeta! Vamos seguir por aqui.','Found it! A violet flower! Let us go this way.','walk']]],
 ['violet-meadow','A última cor','The last color','',[
 ['Lio','Que campo lindo! Flores violetas por todo lado!','What a lovely meadow! Violet flowers everywhere!','wave'],
 ['Pip','Faltava violeta! Agora encontramos as sete cores!','Violet was missing! Now we found all seven colors!','jump'],
 ['Lio','Vamos bater palminhas para os nossos amigos!','Let us clap for our friends!','clap'],
 ['Pip','O sol saiu! Olha o que apareceu atrás das colinas!','The sun came out! Look behind the hills!','wave']]],
 ['rainbow-festival','A festa do arco-íris','The rainbow festival','stars',[
 ['Pip','Uau! O arco-íris voltou! Que aventura linda!','Wow! The rainbow is back! What a lovely adventure!','jump'],
 ['Lio','Aprendemos sete cores, e ajudamos um ao outro.','We learned seven colors and helped each other.','wave'],
 ['Pip','Qual foi sua cor favorita? Eu vou esperar!','Which color was your favorite? I will wait for you!','idle'],
 ['Lio','Obrigado, amiguinho! Até nossa próxima descoberta!','Thank you, friend! See you on our next discovery!','wave']]]
];
const canonical=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const titles=s=>canonical(s).replace(/^lio (e|and) pip /,'');
export function rainbowDraft(language='pt'){
 const pt=language==='pt';
 return {title:pt?'O Mistério do Arco-Íris':'The Rainbow Mystery',synopsis:pt?'Uma gotinha dá pistas para recuperar as sete cores do arco-íris.':'A raindrop gives clues to recover the seven rainbow colors.',chapters:rainbow.map(([world,p,e,effect,lines])=>({world,title:pt?p:e,dialogue:lines.map(([speaker,br,en,action])=>({speaker,line:pt?br:en,action,effect}))}))};
}
export function assembleEpisode(draft,{language='pt',theme='',id=randomUUID(),seed=randomInt(1,2147483647)}={}){
 if(!draft||typeof draft.title!=='string'||!draft.title.trim()||draft.title.length>78||typeof draft.synopsis!=='string'||!draft.synopsis.trim()||!Array.isArray(draft.chapters)||draft.chapters.length!==10)throw Error('Episode must have a title, synopsis and exactly 10 chapters.');
 const used=new Set(),chapterNames=new Set(),spoken=new Set();
 const scenes=draft.chapters.flatMap((ch,i)=>{
  if(!adventureWorlds.includes(ch.world)||used.has(ch.world)||typeof ch.title!=='string'||!ch.title.trim()||ch.title.length>40||chapterNames.has(canonical(ch.title))||!Array.isArray(ch.dialogue)||ch.dialogue.length!==4)throw Error('Each chapter requires a unique named setting and four dialogue lines.');
  used.add(ch.world);chapterNames.add(canonical(ch.title));
  return ch.dialogue.map((d,j)=>{
   if(!['Lio','Pip'].includes(d.speaker)||typeof d.line!=='string'||!d.line.trim()||d.line.length>110||spoken.has(canonical(d.line))||!actions.includes(d.action)||!effects.includes(d.effect))throw Error('Invalid or repeated dialogue, action or effect.');
   spoken.add(canonical(d.line));
   return {world:ch.world,chapter:ch.title,scenerySeed:(seed+i*104729)>>>0,transition:i&&j===0?'stars':'',speaker:d.speaker,line:d.line,action:d.action,effect:d.effect,seconds:7.5,setting:['blue-lagoon','waterfall','seaside','desert-oasis'].includes(ch.world)?'pond':ch.world==='moon-camp'?'space':'garden'};
  });
 });
 if(new Set(scenes.map(s=>s.speaker)).size!==2)throw Error('Both Lio and Pip must speak.');
 return {...normalize({episodeId:id,theme,language,title:(language==='pt'?'Lio e Pip — ':'Lio and Pip — ')+draft.title,world:scenes[0].world,movie:true,targetSeconds:300,scenes}),synopsis:draft.synopsis.slice(0,300),createdAt:new Date().toISOString()};
}
export function isRepeated(candidate,history){
 const fresh=new Set(candidate.scenes.map(s=>canonical(s.line)));
 return history.some(previous=>titles(previous.title)===titles(candidate.title)||(previous.synopsis&&candidate.synopsis&&canonical(previous.synopsis)===canonical(candidate.synopsis))||
 previous.scenes.filter(s=>fresh.has(canonical(s.line))).length>=Math.ceil(candidate.scenes.length*.35));
}
export async function readHistory(dir=folder){
 let names;try{names=await readdir(dir);}catch(e){if(e.code==='ENOENT')return [];throw e;}
 const history=await Promise.all(names.filter(n=>/^[a-f0-9-]+\.json$/.test(n)).map(async n=>JSON.parse(await readFile(join(dir,n),'utf8'))));
 return history.sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
}
export async function saveEpisode(ep,dir=folder){
 await mkdir(dir,{recursive:true});const final=join(dir,ep.episodeId+'.json'),temp=final+'.tmp';
 await writeFile(temp,JSON.stringify(ep,null,2),{flag:'wx'});await rename(temp,final);return ep;
}
const schema={type:'object',required:['title','synopsis','chapters'],properties:{title:{type:'string'},synopsis:{type:'string'},chapters:{type:'array',minItems:10,maxItems:10,items:{type:'object',required:['world','title','dialogue'],properties:{world:{type:'string',enum:adventureWorlds},title:{type:'string'},dialogue:{type:'array',minItems:4,maxItems:4,items:{type:'object',required:['speaker','line','action','effect'],properties:{speaker:{type:'string',enum:['Lio','Pip']},line:{type:'string'},action:{type:'string',enum:actions},effect:{type:'string',enum:effects}}}}}}}}};
let generating=false;
export async function newEpisode(data,{dir=folder,fetcher=fetch}={}){
 if(generating)throw Error('An episode is already being written. Please wait.');
 generating=true;try{
 const history=await readHistory(dir),language=data.language==='en'?'en':'pt',theme=String(data.theme||'').trim().slice(0,200);
 const old=[...history,fiveMinuteMovie('pt'),fiveMinuteMovie('en')];
 if((!theme||/^(o mistério do arco-íris|the rainbow mystery)$/i.test(theme))&&!history.some(e=>/mistério do arco-íris|rainbow mystery/i.test(e.title))){
  return saveEpisode(assembleEpisode(rainbowDraft(language),{language,theme:theme||'Rainbow mystery'}),dir);
 }
 const prompt='Write ONE new original, gentle, coherent animated adventure for ages 1–4 featuring only speaking characters Lio the lion and Pip the rabbit. No danger, no frightening moments, no advertising, no music or song. Use '+(language==='pt'?'natural Brazilian Portuguese':'English')+'. Theme suggestion: '+JSON.stringify(theme||'Choose a fresh educational adventure unlike all past stories')+'. A connected plot: establish a simple problem, discover clues or solve it together, joyful ending. Exactly ten chapters, each in a DIFFERENT location from '+adventureWorlds.join(', ')+'. The location must match dialogue. Four short natural spoken lines per chapter, ideally 4–10 words each, maximum 110 characters; alternate speakers, express excitement and warmth, ask simple questions and include time for response. Use only actions '+actions.join(', ')+' and effects '+effects.join(', ')+'; blank effect is allowed. No narrator. Do not repeat dialogue or retell any of these prior episodes: '+JSON.stringify(old.slice(0,35).map(e=>({title:e.title,synopsis:e.synopsis||'',theme:e.theme||''})))+'. Output JSON matching schema, do not include character names inside the spoken line.';
 let error;
 for(let attempt=0;attempt<2;attempt++){
  try{
   const response=await fetcher('http://127.0.0.1:11434/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:String(data.model||'qwen3:8b'),prompt:prompt+(error?'\nCorrect the previous failure: '+error:''),format:schema,stream:false,think:false,options:{temperature:.85,num_predict:8500,num_ctx:16384}}),signal:AbortSignal.timeout(360000)});
   if(!response.ok)throw Error('Ollama HTTP '+response.status);
   const episode=assembleEpisode(JSON.parse((await response.json()).response),{language,theme});
   if(isRepeated(episode,old))throw Error('Repeated story rejected. Choose a different plot and title.');
   return await saveEpisode(episode,dir);
  }catch(e){error=e.message;}
 }
 throw Error('Não foi possível criar uma história nova. Verifique o Ollama, selecione um modelo de texto e tente novamente. Nenhuma história antiga será reutilizada. '+error);
 }finally{generating=false;}
}
