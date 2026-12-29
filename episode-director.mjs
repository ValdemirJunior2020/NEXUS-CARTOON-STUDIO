import {shapesDraft} from './original-adventures.mjs';
import {randomUUID,randomInt} from 'node:crypto';
import {mkdir,readdir,readFile,writeFile,rename} from 'node:fs/promises';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {adventureWorlds} from './public/worlds.mjs';
import {normalize} from './public/story.mjs';
import {sceneDirection} from './public/cues.mjs';
import {fiveMinuteMovie} from './public/five-minute.mjs';

const folder=fileURLToPath(new URL('./exports/episode-history/',import.meta.url));
const actions=['idle','wave','jump','clap','walk','wash','open-arms','wiggle','blow'];
const effects=['sun','hearts','stars','butterfly','flowers','duck','bubbles','balloons','leaves','frog','rainbow','circle','square','triangle','apple','banana','orange','grapes','water','seed','moon','airplane','fish','birds','shapes','heart-flower','sunflower','carrot','crystal','cloud',''];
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
 ['Pip','Uma, duas, três cenouras! Muito bem!','One, two, three carrots! Well done!','wave'],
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
// Four extra story-specific responses per chapter. More dialogue instead of
// padding conversational turns with several seconds of inactivity.
const extra=[
 [['Lio','Uma gotinha azul! Ela brilha tanto!','A blue raindrop! It shines so brightly!','wave'],['Pip','Será uma mensagem para nós?','Could it be a message for us?','idle'],['Lio','Vamos olhar bem de pertinho.','Let us take a closer look.','idle'],['Pip','Eu vejo uma flor vermelha!','I see a red flower!','wave']],
 [['Pip','Olha esta flor vermelha em forma de coração!','Look at this red heart-shaped flower!','wave'],['Lio','É um coração! Que linda flor!','It is a heart! What a lovely flower!','idle'],['Pip','O vermelho me deixa tão feliz!','Red makes me feel so happy!','jump'],['Lio','Você vê algo vermelho aí também?','Can you see something red near you?','wave']],
 [['Lio','Só um peixinho! Ele está nadando.','Just one little fish! It is swimming.','wave'],['Pip','Tchau, peixinho! Faça um tchauzinho conosco!','Bye, fish! Wave goodbye with us!','wave'],['Lio','A água está brilhando, Pip!','The water is sparkling, Pip!','idle'],['Pip','Agora vamos encontrar outra cor.','Now let us find another color.','walk']],
 [['Pip','Olhe só, um girassol amarelo!','Look, one yellow sunflower!','wave'],['Lio','Abra os braços bem grandões comigo!','Open your arms wide with me!','open-arms'],['Pip','Olha os meus braços abertos!','Look at my open arms!','open-arms'],['Lio','Oba! Somos duas flores felizes!','Yay! We are two happy flowers!','jump']],
 [['Lio','Uma folhinha verde está balançando.','One green leaf is swaying.','idle'],['Pip','Que ventinho gostoso! Mexa os dedinhos!','What a lovely breeze! Wiggle your fingers!','wiggle'],['Lio','Meus dedinhos também estão dançando!','My fingers are dancing too!','wiggle'],['Pip','Nossa coleção está ficando colorida.','Our collection is getting colorful.','wave']],
 [['Pip','Olhe, três cenouras laranjas bem juntinhas!','Look, three orange carrots together!','wave'],['Lio','Uma aqui, outra ali, e mais uma!','One here, another there, and one more!','idle'],['Pip','Três cenouras! Conseguimos contar!','Three carrots! We counted them!','jump'],['Lio','A cor laranja também está na nossa coleção.','Orange is in our collection too.','wave']],
 [['Lio','Olha esta pedra azul escura!','Look at this deep blue stone!','wave'],['Pip','A pedra brilha como uma estrela!','The stone shines like a star!','idle'],['Lio','Anil! Uma nova cor para aprender.','Indigo! A new color to learn.','wave'],['Pip','Vamos guardar essa descoberta na memória.','Let us remember this discovery.','idle']],
 [['Pip','Uma nuvem branca parece algodão.','One white cloud looks like cotton.','wave'],['Lio','O vento faz fuuu! Sopre comigo.','The wind goes whooo! Blow with me.','blow'],['Pip','Estou soprando bem devagar!','I am blowing very gently!','blow'],['Lio','A pista está voltando! Que alegria!','The clue is coming back! How lovely!','jump']],
 [['Lio','Uma flor violeta! Olha bem a cor.','One violet flower! Look at its color.','wave'],['Pip','Violeta é tão bonita quanto roxo!','Violet is as pretty as purple!','idle'],['Lio','Conseguimos! Vamos celebrar juntos!','We did it! Let us celebrate!','jump'],['Pip','Obrigada por nos ajudar, amiguinho!','Thanks for helping us, little friend!','wave']],
 [['Pip','Veja o arco-íris com sete faixas!','Look at the rainbow with seven stripes!','wave'],['Lio','Vermelho, laranja, amarelo e verde!','Red, orange, yellow and green!','idle'],['Pip','Azul, anil e violeta também!','Blue, indigo and violet too!','wave'],['Lio','As sete cores ficaram juntinhas no céu.','All seven colors are together in the sky.','idle']]
];
const canonical=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const titles=s=>canonical(s).replace(/^lio (e|and) pip /,'');
export function rainbowDraft(language='pt'){
 const pt=language==='pt';
 return {title:pt?'O Mistério do Arco-Íris':'The Rainbow Mystery',synopsis:pt?'Uma gotinha dá pistas para recuperar as sete cores do arco-íris.':'A raindrop gives clues to recover the seven rainbow colors.',chapters:rainbow.map(([world,p,e,effect,lines],i)=>({world,title:pt?p:e,dialogue:[...lines.slice(0,2),...extra[i],...lines.slice(2)].map(([speaker,br,en,action])=>({speaker,line:pt?br:en,action,effect:''}))}))};
}
export function assembleEpisode(draft,{language='pt',theme='',id=randomUUID(),seed=randomInt(1,2147483647),modelOutput=false}={}){
 if(!draft||typeof draft.title!=='string'||!draft.title.trim()||draft.title.length>78||typeof draft.synopsis!=='string'||!draft.synopsis.trim()||!Array.isArray(draft.chapters)||draft.chapters.length!==10)throw Error('Episode must have a title, synopsis and exactly 10 chapters.');
 const used=new Set(),chapterNames=new Set(),spoken=new Map();let repeated=0;
 const sceneCount=draft.chapters.reduce((n,c)=>n+(Array.isArray(c?.dialogue)?c.dialogue.length:0),0);
 if(modelOutput&&(sceneCount<60||sceneCount>100))throw Error('Model must write 60–100 dialogue lines total.');
 const scenes=draft.chapters.flatMap((ch,i)=>{
  if(!adventureWorlds.includes(ch.world)||used.has(ch.world)||typeof ch.title!=='string'||!ch.title.trim()||ch.title.length>40||chapterNames.has(canonical(ch.title))||!Array.isArray(ch.dialogue)||(modelOutput?(ch.dialogue.length<6||ch.dialogue.length>10):ch.dialogue.length!==8))throw Error('Chapter '+(i+1)+' requires a unique location, name and '+(modelOutput?'6–10':'eight')+' dialogue lines.');
  used.add(ch.world);chapterNames.add(canonical(ch.title));
  return ch.dialogue.map((d,j)=>{
   const where='Chapter '+(i+1)+', dialogue '+(j+1);
   if(!d||!['Lio','Pip'].includes(d.speaker))throw Error(where+': invalid speaker (only Lio and Pip).');
   if(typeof d.line!=='string'||!d.line.trim()||d.line.length>(modelOutput?180:110))throw Error(where+': missing or overlong line.');
   if(!actions.includes(d.action)||!effects.includes(d.effect))throw Error(where+': invalid action or effect.');
   const key=canonical(d.line),prior=spoken.get(key)||0;
   if(prior){repeated++;if(!modelOutput||prior>=3||d.line.length>65||repeated>12)throw Error(where+': excessive repeated dialogue.');}
   spoken.set(key,prior+1);
   return sceneDirection({world:ch.world,chapter:ch.title,scenerySeed:(seed+i*104729)>>>0,transition:i&&j===0?'stars':'',speaker:d.speaker,line:d.line,action:d.action,effect:d.effect,count:d.count,propColor:d.propColor,seconds:300/sceneCount,setting:['blue-lagoon','waterfall','seaside','desert-oasis'].includes(ch.world)?'pond':ch.world==='moon-camp'?'space':'garden'});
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
export function upgradeRainbow(ep){
 if(ep.scenes?.length!==40||!['o misterio do arco iris','the rainbow mystery'].includes(titles(ep.title)))return ep;
 const revised=assembleEpisode(rainbowDraft(ep.language),{id:ep.episodeId,language:ep.language,theme:ep.theme,seed:ep.scenes[0].scenerySeed||1});
 return {...revised,createdAt:ep.createdAt};
}
export async function readHistory(dir=folder){
 let names;try{names=await readdir(dir);}catch(e){if(e.code==='ENOENT')return [];throw e;}
 const history=await Promise.all(names.filter(n=>/^[a-f0-9-]+\.json$/.test(n)).map(async n=>JSON.parse(await readFile(join(dir,n),'utf8'))));
 return history.map(ep=>upgradeRainbow(ep)).sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
}
export async function saveEpisode(ep,dir=folder){
 await mkdir(dir,{recursive:true});const final=join(dir,ep.episodeId+'.json'),temp=final+'.tmp';
 await writeFile(temp,JSON.stringify(ep,null,2),{flag:'wx'});await rename(temp,final);return ep;
}
const actionAliases={point:'wave',pointing:'wave',smile:'idle',talk:'idle',speak:'idle',look:'idle',listen:'idle',stand:'idle',sit:'idle',hug:'open-arms',openarms:'open-arms',spreadarms:'open-arms',abracos:'open-arms',abrirbracos:'open-arms',acenar:'wave',pular:'jump',andar:'walk',palmas:'clap',soprar:'blow',mexerdedos:'wiggle'};
const effectAliases={flower:'flowers',flor:'flowers',flores:'flowers',heartflower:'heart-flower',florcoracao:'heart-flower',heart:'hearts',coracao:'hearts',peixe:'fish',peixinho:'fish',cenoura:'carrot',girassol:'sunflower',nuvem:'cloud',circulo:'circle',quadrado:'square',triangulo:'triangle',arcoiris:'rainbow',estrela:'stars',bola:'circle',sol:'sun',agua:'water',bolhas:'bubbles',folhas:'leaves',patinho:'duck',none:'',null:'',sem:'',nada:''};
const colorAliases={vermelho:'red',vermelha:'red',roxo:'violet',roxa:'violet',purple:'violet',violeta:'violet',amarelo:'yellow',amarela:'yellow',azul:'blue',laranja:'orange',verde:'green'};
const token=v=>canonical(v).replace(/ /g,'');
function enumValue(value,allowed,aliases,fallback){
 const raw=String(value??'').trim().toLowerCase().replace(/[_ ]+/g,'-');
 if(allowed.includes(raw))return raw;
 const alias=aliases[token(value)];return allowed.includes(alias)?alias:fallback;
}
// Do not throw away 80 valid spoken lines over optional animation metadata.
// The existing per-line semantic director recalculates recognized props/gestures.
export function repairModelDraft(draft){
 if(!draft||!Array.isArray(draft.chapters))throw Error('Model did not return a chapter list.');
 const title=String(draft.title||'').trim().replace(/^lio (?:e|and) pip\s*[-—:]+\s*/i,'');
 return {...draft,title,chapters:draft.chapters.map(ch=>{
  if(!ch||!Array.isArray(ch.dialogue))throw Error('Model chapter has no dialogue list.');
  const world=String(ch.world||'').trim().toLowerCase().replace(/[_ ]+/g,'-');
  return {...ch,world,title:String(ch.title||'').trim(),dialogue:ch.dialogue.map(raw=>{
   const d=typeof raw==='string'?{line:raw}:raw||{};
   const sp=token(d.speaker),speaker=sp==='lio'||sp==='leao'||sp==='lion'?'Lio':sp==='pip'||sp==='coelhinha'||sp==='rabbit'?'Pip':d.speaker;
   const line=typeof d.line==='string'?d.line.trim().replace(/^(?:Lio|Pip)\s*:\s*/i,''):d.line;
   const action=enumValue(d.action,actions,actionAliases,'idle'),effect=enumValue(d.effect,effects,effectAliases,'');
   const count=Number(d.count),propColor=enumValue(d.propColor,['red','violet','yellow','blue','orange','green',''],colorAliases,'');
   return {speaker,line,action,effect,count:Number.isInteger(count)&&count>=1&&count<=5?count:undefined,propColor};
  })};
 })};
}
const offlineDrafts=[rainbowDraft,shapesDraft];
function unusedOffline(history,language){
 return offlineDrafts.map(make=>make(language)).find(d=>!history.some(e=>e.language===language&&titles(e.title)===titles(d.title)));
}
const schema={type:'object',required:['title','synopsis','chapters'],properties:{title:{type:'string'},synopsis:{type:'string'},chapters:{type:'array',minItems:10,maxItems:10,items:{type:'object',required:['world','title','dialogue'],properties:{world:{type:'string',enum:adventureWorlds},title:{type:'string'},dialogue:{type:'array',minItems:6,maxItems:10,items:{type:'object',required:['speaker','line'],properties:{speaker:{type:'string',enum:['Lio','Pip']},line:{type:'string'},action:{type:'string',enum:actions},effect:{type:'string',enum:effects},count:{type:'integer',minimum:1,maximum:5},propColor:{type:'string',enum:['red','violet','yellow','blue','orange','green','']}}}}}}}}};
let generating=false;
export async function newEpisode(data,{dir=folder,fetcher=fetch}={}){
 if(generating)throw Error('An episode is already being written. Please wait.');
 generating=true;try{
 const history=await readHistory(dir),language=data.language==='en'?'en':'pt',theme=String(data.theme||'').trim().slice(0,200);
 const old=[...history,fiveMinuteMovie('pt'),fiveMinuteMovie('en')];
 const requested=offlineDrafts.map(make=>make(language)).find(d=>titles(theme)===titles(d.title));
 if(requested){
  const existing=history.find(e=>e.language===language&&titles(e.title)===titles(requested.title));
  if(existing)return existing;
  return saveEpisode({...assembleEpisode(requested,{language,theme,seed:randomInt(1,2147483647)}),source:'original-library'},dir);
 }
 if(!theme){const fresh=unusedOffline(history,language);if(fresh&&!isRepeated(assembleEpisode(fresh,{language}),old))return saveEpisode({...assembleEpisode(fresh,{language,theme:fresh.title}),source:'original-library'},dir);}
 const prompt='Write ONE new original, gentle, coherent animated adventure for ages 1–4 featuring only speaking characters Lio the lion and Pip the rabbit. No danger, no frightening moments, no advertising, no music or song. Use '+(language==='pt'?'natural Brazilian Portuguese':'English')+'. Theme suggestion: '+JSON.stringify(theme||'Choose a fresh educational adventure unlike all past stories')+'. A connected plot: establish a simple problem, discover clues or solve it together, joyful ending. Exactly ten chapters, each in a DIFFERENT location from '+adventureWorlds.join(', ')+'. The location must match dialogue. Aim for eight short natural spoken lines per chapter (6–10 accepted), ideally 3–8 words each, maximum 110 characters; alternate speakers, express excitement and warmth, ask simple questions and include time for response. Optional action and effect fields: use actions '+actions.join(', ')+' and effects '+effects.join(', ')+'; omit them when uncertain. Set effect independently for EVERY line, never reuse a chapter effect. Match exact quantity (one fish means count 1), match object color, use open-arms when asking to open arms, wiggle for fingers, blow for blowing. Use ONLY objects and actions rendered by this vocabulary; avoid unrenderable specific shapes or props. No narrator. Do not repeat dialogue or retell any of these prior episodes: '+JSON.stringify(old.slice(0,35).map(e=>({title:e.title,synopsis:e.synopsis||'',theme:e.theme||''})))+'. Output JSON matching schema, do not include character names inside the spoken line.';
 let error;
 for(let attempt=0;attempt<2;attempt++){
  try{
   const response=await fetcher('http://127.0.0.1:11434/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:String(data.model||'qwen3:8b'),prompt:prompt+(error?'\nCorrect the previous failure: '+error:''),format:schema,stream:false,think:false,options:{temperature:.85,num_predict:9500,num_ctx:16384}}),signal:AbortSignal.timeout(180000)});
   if(!response.ok)throw Error('Ollama HTTP '+response.status);
   const result=await response.json();const episode=assembleEpisode(repairModelDraft(JSON.parse(result.response)),{language,theme,modelOutput:true});
   if(isRepeated(episode,old))throw Error('Repeated story rejected. Choose a different plot and title.');
   return await saveEpisode({...episode,source:'ollama'},dir);
  }catch(e){error=e.message;console.warn('Adventure generation attempt '+(attempt+1)+': '+error);}
 }
 throw Error('Não foi possível criar uma história nova. Verifique o Ollama, selecione um modelo de texto e tente novamente. Nenhuma história antiga será reutilizada. '+error);
 }finally{generating=false;}
}
