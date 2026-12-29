import {durationFor,leadFor,actionFor,audiencePause} from './cues.mjs';
// One original bilingual lesson per world: four short lines, one repeating cast.
const chapters=[
 ['garden','Colors','Cores','rainbow',[
 ['Lio',"Hello, friend! I\'m Lio. Let\'s play! A red apple!",'Oba, amiguinho! Sou o Lio! Vamos brincar? Uma maçã vermelha!','wave','apple'],
 ['Pip',"I\'m Pip! Can you see the yellow sun?",'Sou a Pip! Você consegue ver o sol amarelo?','wave','sun'],
 ['Lio','Blue sky up high! Green leaves down low! Point to green!','Céu azul lá em cima! Folhinhas verdes! Aponte o verde!','wave','leaves'],
 ['Pip','Wow, Lio! Red, yellow, blue, green! A rainbow!','Uau, Lio! Vermelho, amarelo, azul e verde! Olha o nosso arco-íris!','idle','rainbow']]],
 ['counting','Numbers','Números','stars',[
 ['Lio','Quack, quack! One duck! Can you say one?','Quá, quá! Olha, um patinho! Vamos contar juntos? Um!','idle','duck','1'],
 ['Pip','Here comes another duck, Lio! One, two! Count with me!','Lio, chegou outro patinho! Um, dois! Conta comigo!','idle','duck','2'],
 ['Lio','Here comes another! One, two, three! Three ducks!','Chegou mais um! Um, dois, três! Temos três patinhos! Oba!','wave','duck','3'],
 ['Pip','You did it! One, two, three! Quack, quack!','Muito bem, amiguinho! Um, dois, três! Quá, quá, quá!','wave','duck','3']]],
 ['wildlife','Animals','Animais','butterfly',[
 ['Pip','Lio, a fish in the pond! Splash, splash!','Lio, olha no lago! Um peixinho! Chuá, chuá!','idle','fish'],
 ['Lio','Pip, a green frog! Hop, hop! Can you hop?','Pip, um sapinho verde! Pula, pula! Você consegue pular?','jump','frog'],
 ['Pip','Look at the butterfly! Let\'s flap our hands like wings!','Que linda borboleta! Vamos mexer as mãos como asinhas? Voa, voa!','wave','butterfly'],
 ['Lio','Wow! Birds flying high! Hello, birds! Wave with me!','Uau! Passarinhos lá no alto! Dê um tchauzinho comigo!','wave','birds']]],
 ['playroom','Shapes','Formas','circle',[
 ['Lio','Pip, a circle! Round and round, like a ball!','Pip, um círculo! Redondinho, igual a uma bola!','idle','circle'],
 ['Pip','A square! Four sides. One, two, three, four!','Achei um quadrado! Olha os quatro lados. Um, dois, três, quatro!','wave','square'],
 ['Lio','A triangle! Three corners. One, two, three!','Olha o triângulo! Três pontinhas. Conta comigo! Um, dois, três!','idle','triangle'],
 ['Pip','Circle, square, triangle! Which one is round? That\'s right, the circle!','Círculo, quadrado, triângulo! Qual é redondinho? Muito bem, o círculo!','wave','shapes']]],
 ['orchard','Fruits','Frutas','apple',[
 ['Lio','Pip, look! A red apple on the tree! It looks delicious!','Pip, olha! Uma maçã vermelhinha na árvore! Que delícia!','idle','apple'],
 ['Pip','Lio, a yellow banana! It looks like a smile!','Olha, Lio! Uma banana amarelinha! Parece um sorrisinho!','idle','banana'],
 ['Lio','Wow! An orange! Round like a ball, and orange!','Uau! Uma laranja redondinha! E da cor laranja!','idle','orange'],
 ['Pip','Purple grapes! A whole bunch of them! Yummy!','Olha as uvinhas roxas! Juntinhas num cacho. Que delícia!','idle','grapes']]],
 ['playground','Movement','Movimento','stars',[
 ['Pip','Lio, let\'s clap! Little friend, clap with us! One, two, three!','Lio, vamos bater palmas! Amiguinho, bata palminhas comigo! Uma, duas, três!','clap','hearts'],
 ['Lio','Hi, Pip! Wave your hand! Hi, little friend!','Oi, Pip! Dê um tchauzinho com a mão! Oi, amiguinho!','wave','stars'],
 ['Pip','If you can, jump with me! Hop, hop, hop!','Se puder, dê um pulinho comigo! Pula, pula, pula!','jump','stars'],
 ['Lio','Well done! Let\'s rest. Breathe in and out.','Muito bem! Vamos descansar. Inspire e solte o ar.','idle','hearts']]],
 ['friendship','Kindness','Carinho','hearts',[
 ['Lio','Pip, playing together makes me so happy!','Pip, brincar juntinhos me deixa tão feliz!','wave','hearts'],
 ['Pip','Sometimes we feel sad, Lio. It\'s okay to ask for a hug.','Às vezes ficamos tristes, Lio. Podemos pedir um abraço.','idle','hearts'],
 ['Lio','Let\'s share our toys, Pip! Your turn, then my turn. Lovely!','Vamos dividir os brinquedos, Pip? Sua vez, depois a minha vez!','idle','stars'],
 ['Pip','Thank you, Lio! Can you say something kind too?','Obrigada, Lio! Você consegue dizer uma palavra carinhosa?','wave','hearts']]],
 ['bathroom','Clean hands','Higiene','bubbles',[
 ['Pip','Before we eat, let\'s wash! First, wet your hands.','Antes de comer, vamos lavar as mãos! Primeiro, molhe com água.','idle','water'],
 ['Lio','Add soap, Pip! Rub, rub, rub your hands!','Agora, um pouquinho de sabão, Pip! Esfrega, esfrega, esfrega as mãozinhas!','wash','bubbles'],
 ['Pip','Wash between each finger, Lio! Then rinse off the little bubbles!','Lave entre os dedinhos! Tire as bolhinhas com água!','wash','water'],
 ['Lio','Dry with a towel! Clean hands! Well done!','Seque com uma toalha! Mãozinhas limpas! Muito bem!','wave','stars']]],
 ['greenhouse','Nature','Natureza','leaves',[
 ['Pip','Lio, a tiny seed! Let\'s put it in the soil.','Lio, olha essa sementinha! Vamos colocar com carinho na terra?','idle','seed'],
 ['Lio','Here comes a little water for our seed! Splash! Grow, little plant!','Um pouquinho de água para a sementinha! Chuá! Cresce, plantinha!','idle','water'],
 ['Pip','Wow, Lio! Look, a little green leaf! Our plant is growing!','Uau, Lio! Uma folhinha verde! Nossa plantinha cresceu!','idle','leaves'],
 ['Lio','Lovely flowers! Plants need water and sunshine. Let\'s care for them!','Que lindas flores! Plantas precisam de água e sol. Vamos cuidar delas!','wave','flowers']]],
 ['bedroom','Bedtime','Hora de dormir','moon',[
 ['Pip','Lio, it\'s nearly bedtime. Let\'s put our toys away together.','Lio, hora de dormir. Vamos guardar os brinquedos juntinhos?','idle','stars'],
 ['Lio','Now brush your little teeth with a grown-up. Clean, shiny teeth!','Agora escove os dentinhos com um adulto. Dentinhos limpos e brilhantes!','idle','stars'],
 ['Pip','The moon is shining, Lio. Let\'s close our eyes and rest.','A lua está brilhando, Lio. Vamos fechar os olhinhos e descansar.','idle','moon'],
 ['Lio','Good night, little friend! Well done! See you next time!','Boa noite, amiguinho! Muito bem! Até a próxima aventura!','wave','hearts']]]
];
export const TARGET_SECONDS=300;
export function fiveMinuteMovie(language='en'){
 const pt=language==='pt';
 return {title:pt?'Lio e Pip — Cinco Minutos de Descobertas':'Lio & Pip — Five Minutes of Discovery',language:pt?'pt':'en',world:'garden',movie:true,targetSeconds:TARGET_SECONDS,
 scenes:chapters.flatMap(([world,en,br,transition,rows],i)=>rows.map(([speaker,english,portuguese,action,effect,label=''],j)=>({world,chapter:pt?br:en,transition:i>0&&j===0?transition:'',speaker,line:pt?portuguese:english,action,effect,label,seconds:7.5,setting:['counting','wildlife'].includes(world)?'pond':world==='bedroom'?'space':'garden'})))};
}
// Fit in whole 24fps ticks without ever trimming speech. Distribute available
// time between lessons as quiet response space, favoring shorter scenes.
export function fitFiveMinutes(scenes,speechDurations,target=TARGET_SECONDS){
 if(scenes.length!==speechDurations.length||!scenes.length)throw Error('Invalid voice timeline');
 if(scenes.every(s=>Number.isInteger(s.scenerySeed)))return fitAdventure(scenes,speechDurations,target);
 const fps=24,budget=Math.round(target*fps),frames=scenes.map((s,i)=>{
  const d=speechDurations[i];if(!Number.isFinite(d)||d<=0)throw Error('Invalid speech duration');
  return Math.ceil(durationFor(s,d)*fps-1e-7);
 });
 const minimum=frames.reduce((a,b)=>a+b,0);
 if(minimum>budget)throw Error('Voices need '+Math.ceil(minimum/fps)+' seconds. Shorten the dialogue or make a longer project; voices will not be cut.');
 for(let remaining=budget-minimum;remaining>0;remaining--){
  let shortest=0;for(let i=1;i<frames.length;i++)if(frames[i]<frames[shortest])shortest=i;
  frames[shortest]++;
 }
 return frames.map(n=>n/fps);
}

// Never stretch normal speaker-to-speaker gaps to force a five-minute runtime.
// Only intentional participation and chapter-end activity absorb spare time.
export function fitAdventure(scenes,speechDurations,target=300){
 if(!scenes.length||scenes.length!==speechDurations.length)throw Error('Invalid voice timeline');
 const fps=24,frames=[],caps=[];
 for(let i=0;i<scenes.length;i++){
  const s=scenes[i],d=speechDurations[i];if(!Number.isFinite(d)||d<=0)throw Error('Invalid speech duration');
  const end=i===scenes.length-1||scenes[i+1].chapter!==s.chapter;
  const interactive=audiencePause(s),clap=actionFor(s)==='clap';
  const base=leadFor(s)+d+(interactive?.95:.20);
  const min=Math.max(base,clap?leadFor(s)+2.0:0);
  frames.push(Math.ceil(min*fps-1e-7));
  caps.push(Math.ceil(Math.max(min,leadFor(s)+d+(end?4.0:interactive?2.7:.30))*fps));
 }
 let remaining=Math.round(target*fps)-frames.reduce((a,b)=>a+b,0);
 // Spread extra time across actual audience activities and chapter endings, capped.
 while(remaining>0){
  let changed=false;
  for(let i=0;i<frames.length&&remaining>0;i++){
   if(frames[i]<caps[i]){frames[i]++;remaining--;changed=true;}
  }
  if(!changed)break;
 }
 return frames.map(n=>n/fps);
}
