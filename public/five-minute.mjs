import {durationFor} from './cues.mjs';
// One original bilingual lesson per world: four short lines, one repeating cast.
const chapters=[
 ['garden','Colors','Cores','rainbow',[
 ['Lio',"Hello! I'm Lio. Look at the red apple!",'Olá! Eu sou o Lio. Veja a maçã vermelha!','wave','apple'],
 ['Pip',"I'm Pip. The sun is yellow!",'Eu sou a Pip. O sol é amarelo!','wave','sun'],
 ['Lio','Blue sky, green leaves. Point to the green!','Céu azul, folhas verdes. Aponte para o verde!','idle','leaves'],
 ['Pip','Red, yellow, blue and green. Wonderful colors!','Vermelho, amarelo, azul e verde. Que lindas cores!','idle','rainbow']]],
 ['counting','Numbers','Números','stars',[
 ['Lio','One duck. Can you say one?','Um patinho. Você consegue dizer um?','idle','duck','1'],
 ['Pip','Two ducks. One, two!','Dois patinhos. Um, dois!','idle','duck','2'],
 ['Lio','Three ducks. One, two, three!','Três patinhos. Um, dois, três!','idle','duck','3'],
 ['Pip','Great counting! One, two, three!','Muito bem! Um, dois, três!','wave','duck','3']]],
 ['wildlife','Animals','Animais','butterfly',[
 ['Pip','A fish swims in the pond. Splash!','Um peixe nada no lago. Chuá!','idle','fish'],
 ['Lio','A frog can hop. Hop, hop!','Um sapo pula. Pula, pula!','jump','frog'],
 ['Pip','A butterfly has lovely wings.','Uma borboleta tem lindas asas.','wave','butterfly'],
 ['Lio','Birds fly in the sky. Hello, birds!','Os pássaros voam no céu. Olá, pássaros!','wave','birds']]],
 ['playroom','Shapes','Formas','circle',[
 ['Lio','A circle is round like a ball.','O círculo é redondo como uma bola.','idle','circle'],
 ['Pip','A square has four sides.','O quadrado tem quatro lados.','idle','square'],
 ['Lio','A triangle has three corners.','O triângulo tem três pontas.','idle','triangle'],
 ['Pip','Circle, square, triangle. Which is round?','Círculo, quadrado, triângulo. Qual é redondo?','wave','shapes']]],
 ['orchard','Fruits','Frutas','apple',[
 ['Lio','A red apple grows on a tree.','Uma maçã vermelha cresce na árvore.','idle','apple'],
 ['Pip','A yellow banana looks like a smile!','Uma banana amarela parece um sorriso!','idle','banana'],
 ['Lio','An orange is round and orange.','A laranja é redonda e cor de laranja.','idle','orange'],
 ['Pip','Purple grapes grow together. Yummy!','Uvas roxas crescem em cachos. Que delícia!','idle','grapes']]],
 ['playground','Movement','Movimento','stars',[
 ['Pip','Clap your hands with me!','Bata palminhas comigo!','clap','hearts'],
 ['Lio','Wave hello with your hand.','Dê um tchauzinho com a mão.','wave','stars'],
 ['Pip','If you can, do a little jump!','Se puder, dê um pulinho!','jump','stars'],
 ['Lio','Now take a gentle breath. Well done!','Agora respire devagar. Muito bem!','idle','hearts']]],
 ['friendship','Kindness','Carinho','hearts',[
 ['Lio','Playing together makes me happy.','Brincar juntos me deixa feliz.','wave','hearts'],
 ['Pip','Sometimes we feel sad. That is okay.','Às vezes ficamos tristes. Tudo bem.','idle','hearts'],
 ['Lio','We can share and take turns.','Podemos compartilhar e esperar a nossa vez.','idle','stars'],
 ['Pip','A kind word helps a friend.','Uma palavra carinhosa ajuda um amigo.','wave','hearts']]],
 ['bathroom','Clean hands','Higiene','bubbles',[
 ['Pip','Wet your hands with water.','Molhe as mãos com água.','idle','water'],
 ['Lio','Add soap and rub your hands.','Passe sabão e esfregue as mãos.','wash','bubbles'],
 ['Pip','Wash between your fingers. Rinse well.','Lave entre os dedos. Enxágue bem.','wash','water'],
 ['Lio','Dry your hands. Clean hands!','Seque as mãos. Mãos limpinhas!','wave','stars']]],
 ['greenhouse','Nature','Natureza','leaves',[
 ['Pip','A tiny seed goes in the soil.','Uma sementinha vai na terra.','idle','seed'],
 ['Lio','Give it a little water.','Dê um pouquinho de água.','idle','water'],
 ['Pip','Look! A little green leaf!','Olhe! Uma folhinha verde!','idle','leaves'],
 ['Lio','Plants grow with water and sunshine.','Plantas crescem com água e luz do sol.','wave','flowers']]],
 ['bedroom','Bedtime','Hora de dormir','moon',[
 ['Pip','Time to put our toys away.','Hora de guardar nossos brinquedos.','idle','stars'],
 ['Lio','Brush your teeth with a grown-up.','Escove os dentes com um adulto.','idle','stars'],
 ['Pip','The moon is shining. Rest with me.','A lua está brilhando. Descanse comigo.','idle','moon'],
 ['Lio','Good night, little friend. See you soon!','Boa noite, amiguinho. Até logo!','wave','hearts']]]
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
