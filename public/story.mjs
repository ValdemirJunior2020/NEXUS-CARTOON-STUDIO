import {validWorld} from './worlds.mjs';
export const demo={title:'The Lantern of Little Wonders',scenes:[
{setting:'forest',speaker:'Lio',line:'Pip! Look at that little golden light.',seconds:6,action:'walk'},
{setting:'forest',speaker:'Pip',line:'Maybe it is a star that forgot its way home!',seconds:6,action:'jump'},
{setting:'space',speaker:'Lio',line:'Then we will help it find the sky.',seconds:6,action:'wave'},
{setting:'village',speaker:'Pip',line:'Even a tiny light can make a big difference.',seconds:7,action:'jump'}]};
export const demoPt={title:'A Lanterna das Pequenas Maravilhas',language:'pt',scenes:demo.scenes.map((s,i)=>({...s,line:['Pip! Olhe aquela luz dourada!','Talvez seja uma estrela que esqueceu o caminho de casa!','Então vamos ajudá-la a encontrar o céu.','Até uma pequena luz pode fazer uma grande diferença.'][i]}))};
export const colorsEpisode={
  "title": "Lio e Pip: O Jardim das Cores",
  "language": "pt",
  "scenes": [
    {
      "setting": "forest",
      "speaker": "Lio",
      "line": "Bom dia, amiguinho! Eu sou o Lio. Vamos brincar com as cores?",
      "action": "wave",
      "effect": "sun",
      "label": "",
      "seconds": 11
    },
    {
      "setting": "forest",
      "speaker": "Pip",
      "line": "Eu sou a Pip! Bata palminhas comigo. Uma, duas, três!",
      "action": "clap",
      "effect": "hearts",
      "label": "1  2  3",
      "seconds": 11
    },
    {
      "setting": "forest",
      "speaker": "Lio",
      "line": "Pula, pula, Pip! Brilha, brilha, coração!",
      "action": "jump",
      "effect": "stars",
      "label": "",
      "seconds": 11
    },
    {
      "setting": "forest",
      "speaker": "Pip",
      "line": "Olha! Uma borboleta vermelha. Vermelho, vermelho!",
      "action": "wave",
      "effect": "butterfly",
      "label": "VERMELHO",
      "seconds": 11
    },
    {
      "setting": "forest",
      "speaker": "Lio",
      "line": "A borboleta voa devagar. Vamos voar com as mãos?",
      "action": "wave",
      "effect": "butterfly",
      "label": "",
      "seconds": 11
    },
    {
      "setting": "forest",
      "speaker": "Pip",
      "line": "Olha a flor vermelha! Que cheirinho gostoso!",
      "action": "idle",
      "effect": "flowers",
      "label": "VERMELHO",
      "seconds": 11
    },
    {
      "setting": "forest",
      "speaker": "Lio",
      "line": "Pula, pula, Pip! Brilha, brilha, coração!",
      "action": "jump",
      "effect": "stars",
      "label": "",
      "seconds": 11
    },
    {
      "setting": "meadow",
      "speaker": "Pip",
      "line": "Agora vamos procurar a cor amarela. Onde será?",
      "action": "walk",
      "effect": "sun",
      "label": "",
      "seconds": 11
    },
    {
      "setting": "meadow",
      "speaker": "Lio",
      "line": "Achei! O sol é amarelo. Olá, solzinho!",
      "action": "wave",
      "effect": "sun",
      "label": "AMARELO",
      "seconds": 11
    },
    {
      "setting": "meadow",
      "speaker": "Pip",
      "line": "Um patinho amarelo faz quá, quá, quá! Faz comigo!",
      "action": "jump",
      "effect": "duck",
      "label": "AMARELO",
      "seconds": 11
    },
    {
      "setting": "meadow",
      "speaker": "Lio",
      "line": "Um patinho, dois patinhos, três patinhos!",
      "action": "wave",
      "effect": "duck",
      "label": "1  2  3",
      "seconds": 11
    },
    {
      "setting": "meadow",
      "speaker": "Pip",
      "line": "Pula, pula, Pip! Brilha, brilha, coração!",
      "action": "jump",
      "effect": "stars",
      "label": "",
      "seconds": 11
    },
    {
      "setting": "pond",
      "speaker": "Lio",
      "line": "Escute! A água faz plim, plim, plim. Que som bonito!",
      "action": "idle",
      "effect": "bubbles",
      "label": "",
      "seconds": 11
    },
    {
      "setting": "pond",
      "speaker": "Pip",
      "line": "O céu é azul! E a gotinha também é azul!",
      "action": "wave",
      "effect": "bubbles",
      "label": "AZUL",
      "seconds": 11
    },
    {
      "setting": "pond",
      "speaker": "Lio",
      "line": "Uma bolha, duas bolhas, três bolhas! Pop, pop, pop!",
      "action": "jump",
      "effect": "bubbles",
      "label": "1  2  3",
      "seconds": 11
    },
    {
      "setting": "pond",
      "speaker": "Pip",
      "line": "Vamos soprar bem devagar. Inspira... e sopra!",
      "action": "idle",
      "effect": "bubbles",
      "label": "",
      "seconds": 11
    },
    {
      "setting": "pond",
      "speaker": "Lio",
      "line": "Pula, pula, Pip! Brilha, brilha, coração!",
      "action": "jump",
      "effect": "stars",
      "label": "",
      "seconds": 11
    },
    {
      "setting": "garden",
      "speaker": "Pip",
      "line": "O que será que está escondido no jardim? Vamos olhar!",
      "action": "walk",
      "effect": "leaves",
      "label": "",
      "seconds": 11
    },
    {
      "setting": "garden",
      "speaker": "Lio",
      "line": "Achei uma folhinha verde! Verde, verde!",
      "action": "wave",
      "effect": "leaves",
      "label": "VERDE",
      "seconds": 11
    },
    {
      "setting": "garden",
      "speaker": "Pip",
      "line": "Um sapinho verde pula assim. Pula, sapinho!",
      "action": "jump",
      "effect": "frog",
      "label": "VERDE",
      "seconds": 11
    },
    {
      "setting": "garden",
      "speaker": "Lio",
      "line": "Uma flor vermelha, um sol amarelo, uma gota azul e uma folha verde!",
      "action": "wave",
      "effect": "rainbow",
      "label": "",
      "seconds": 11
    },
    {
      "setting": "garden",
      "speaker": "Pip",
      "line": "Pula, pula, Pip! Brilha, brilha, coração!",
      "action": "jump",
      "effect": "stars",
      "label": "",
      "seconds": 11
    },
    {
      "setting": "meadow",
      "speaker": "Lio",
      "line": "Olha só! Todas as cores viraram um arco-íris!",
      "action": "wave",
      "effect": "rainbow",
      "label": "",
      "seconds": 11
    },
    {
      "setting": "meadow",
      "speaker": "Pip",
      "line": "Vermelho, amarelo, azul e verde. Que lindo!",
      "action": "jump",
      "effect": "rainbow",
      "label": "",
      "seconds": 11
    },
    {
      "setting": "meadow",
      "speaker": "Lio",
      "line": "Qual é a sua cor favorita? Eu vou esperar você responder.",
      "action": "idle",
      "effect": "rainbow",
      "label": "",
      "seconds": 11
    },
    {
      "setting": "meadow",
      "speaker": "Pip",
      "line": "Muito bem! Todas as cores são especiais, assim como você!",
      "action": "wave",
      "effect": "hearts",
      "label": "",
      "seconds": 11
    },
    {
      "setting": "village",
      "speaker": "Lio",
      "line": "Está chegando a hora de descansar. Vamos dar um abraço?",
      "action": "idle",
      "effect": "hearts",
      "label": "",
      "seconds": 11
    },
    {
      "setting": "village",
      "speaker": "Pip",
      "line": "Pula, pula, Pip! Brilha, brilha, coração!",
      "action": "jump",
      "effect": "stars",
      "label": "",
      "seconds": 11
    },
    {
      "setting": "village",
      "speaker": "Lio",
      "line": "Obrigado por brincar com a gente. Você foi muito bem!",
      "action": "wave",
      "effect": "hearts",
      "label": "",
      "seconds": 11
    },
    {
      "setting": "village",
      "speaker": "Pip",
      "line": "Tchau, tchau, amiguinho! Até a próxima aventura!",
      "action": "wave",
      "effect": "stars",
      "label": "",
      "seconds": 11
    }
  ]
};
export function normalize(x){if(!x||!Array.isArray(x.scenes)||!x.scenes.length)throw Error('No scenes in story');return {episodeId:typeof x.episodeId==='string'?x.episodeId.slice(0,80):undefined,theme:typeof x.theme==='string'?x.theme.slice(0,200):undefined,language:x.language==='pt'?'pt':'en',world:validWorld(x.world)?x.world:'',movie:x.movie===true,targetSeconds:x.targetSeconds===300?300:undefined,title:String(x.title||'Untitled').slice(0,100),scenes:x.scenes.slice(0,x.movie===true?120:80).map(s=>({world:validWorld(s.world)?s.world:'',scenerySeed:Number.isInteger(s.scenerySeed)&&s.scenerySeed>=0&&s.scenerySeed<=4294967295?s.scenerySeed:undefined,chapter:String(s.chapter||'').slice(0,40),transition:['rainbow','stars','butterfly','circle','apple','hearts','bubbles','leaves','moon'].includes(s.transition)?s.transition:'',setting:['forest','space','village','meadow','pond','garden'].includes(s.setting)?s.setting:'forest',speaker:s.speaker==='Pip'?'Pip':'Lio',line:String(s.line||'').slice(0,180),effect:['sun','hearts','stars','butterfly','flowers','duck','bubbles','balloons','leaves','frog','rainbow','circle','square','triangle','apple','banana','orange','grapes','water','seed','moon','airplane','fish','birds','shapes','heart-flower','sunflower','carrot','crystal','cloud'].includes(s.effect)?s.effect:'',count:Number.isInteger(s.count)&&s.count>=1&&s.count<=5?s.count:undefined,propColor:['red','violet','yellow','blue','orange','green'].includes(s.propColor)?s.propColor:undefined,label:String(s.label||'').slice(0,30),seconds:Math.max(.25,Math.min(120,Number(s.seconds)<0?3:Number(s.seconds)||6)),action:['walk','jump','wave','idle','clap','wash','open-arms','wiggle','blow'].includes(s.action)?s.action:'idle'}))};}
export function total(story){return story.scenes.reduce((a,s)=>a+s.seconds,0)}
export function at(story,t){let start=0;for(let i=0;i<story.scenes.length;i++){const s=story.scenes[i];if(t<start+s.seconds||i===story.scenes.length-1)return {s,i,local:Math.max(0,t-start),start};start+=s.seconds;}}
