import {episodes} from './library.mjs';
// Original continuous English screenplay. Each chapter carries its own 3D world.
const chapters=[
['garden','Colors','rainbow',[
['Lio',"Hi, I'm Lio! Welcome to our wonderful adventure!",'wave','sun'],
['Pip',"And I'm Pip! Come along. We'll discover so many things together!",'wave','butterfly'],
['Lio',"Look at the red apple. Red is a bright and happy color.",'idle','apple'],
['Pip',"The sun is yellow. Can you find something yellow?",'idle','sun'],
['Lio',"Blue like the sky! Look up. A little airplane is flying by.",'wave','airplane'],
['Pip',"Green like a leaf. And all the colors make a rainbow!",'idle','rainbow']]],
['counting','Numbers','stars',[
['Lio',"Our rainbow leads to the counting pond. Let's count together!",'walk','stars'],
['Pip',"One little duck. One!",'idle','duck','1'],
['Lio',"Two little ducks. One, two!",'idle','duck','2'],
['Pip',"Three little ducks. One, two, three!",'idle','duck','3'],
['Lio',"Three balloons! Let's count as they pop. One, two, three!",'idle','balloons','3']]],
['wildlife','Animals','butterfly',[
['Pip',"The ducks are leading us to meet their animal friends.",'walk','duck'],
['Lio',"Look, a little fish is jumping out of the water!",'idle','fish'],
['Pip',"Here comes a green frog. Hop, hop, hop!",'jump','frog'],
['Lio',"A butterfly flaps its wings. Hello, butterfly!",'wave','butterfly'],
['Pip',"Look at the birds flying home. Bye-bye, birds!",'wave','birds']]],
['playroom','Shapes','circle',[
['Lio',"Those birds have shown us the way to the playroom. Let's find some shapes!",'walk','circle'],
['Pip',"A circle is round, just like a ball.",'idle','circle'],
['Lio',"A square has four sides. Can you see them?",'idle','square'],
['Pip',"A triangle has three corners. One, two, three!",'idle','triangle'],
['Lio',"A circle, a square and a triangle. You did it!",'wave','shapes']]],
['orchard','Fruits','apple',[
['Pip',"A round shape reminds me of an apple. Let's visit the orchard!",'walk','apple'],
['Lio',"A red apple. Crunch, crunch! What a lovely fruit.",'idle','apple'],
['Pip',"A yellow banana. It looks like a little smile!",'idle','banana'],
['Lio',"An orange is round and orange. It smells so sweet!",'idle','orange'],
['Pip',"Purple grapes grow in little bunches. Yummy!",'idle','grapes']]],
['playground','Movement','stars',[
['Lio',"After our fruit snack, let's move our bodies at the playground!",'walk','stars'],
['Pip',"Can you clap your hands with us? Clap, clap, clap!",'clap','hearts'],
['Lio',"Let's jump together! If you can, jump with me!",'jump','stars'],
['Pip',"Wave your hand. Hello, little friends!",'wave','butterfly'],
['Lio',"Now let's rest for a moment. Take a gentle breath.",'idle','hearts']]],
['friendship','Feelings','hearts',[
['Pip',"While we rest, let's talk about how we feel.",'idle','hearts'],
['Lio',"When I play with my friend, I feel happy.",'wave','hearts'],
['Pip',"Sometimes I feel sad. It's okay to feel sad.",'idle','hearts'],
['Lio',"A kind word or a hug can help a friend feel better.",'idle','hearts'],
['Pip',"We can share our toys and take turns. That's being kind!",'wave','stars']]],
['bathroom','Clean hands','bubbles',[
['Lio',"We've played outside. Before our next snack, let's wash our hands!",'walk','water'],
['Pip',"First, wet your hands with water. Splash, splash!",'idle','water'],
['Lio',"Add soap and rub your hands together.",'wash','bubbles'],
['Pip',"Scrub between your fingers, then rinse the soap away.",'wash','water'],
['Lio',"Dry your hands with a towel. Clean hands, happy hands!",'wave','stars']]],
['greenhouse','Nature','leaves',[
['Pip',"Our clean hands are ready to plant a tiny seed!",'walk','seed'],
['Lio',"Put the seed in the soil. A little water helps it grow.",'idle','seed'],
['Pip',"The sunshine warms the earth. Look, a tiny green leaf!",'idle','leaves'],
['Lio',"Our little plant grows a beautiful flower. Nature is wonderful!",'idle','flowers'],
['Pip',"The butterfly is getting sleepy. The day is almost over.",'idle','butterfly']]],
['bedroom','Bedtime','moon',[
['Lio',"The sun is going down. Let's go home and get ready for bed.",'walk','moon'],
['Pip',"We put away our toys and brush our teeth with a grown-up.",'idle','stars'],
['Lio',"Time for cozy pajamas. The moon is shining outside.",'idle','moon'],
['Pip',"Take a slow breath. In, and out. Everything is peaceful.",'idle','stars'],
['Lio',"We learned so much today. Thank you for coming with us!",'wave','hearts'],
['Pip',"Good night, little friend. Sweet dreams. See you next time!",'wave','moon']]]
];
export const movie={title:'Lio & Pip: A Wonderful Day of Discovery',language:'en',world:'garden',movie:true,scenes:chapters.flatMap(([world,chapter,transition,rows],i)=>rows.map(([speaker,line,action,effect,label=''],j)=>({world,chapter,transition:i>0&&j===0?transition:'',speaker,line,action,effect,label,seconds:6,setting:world==='wildlife'||world==='counting'?'pond':world==='bedroom'?'space':'garden'})))};

// Portuguese compilation: retain every lesson scene, but introduce the cast only once.
const ptTransitions=['','stars','butterfly','circle','apple','stars','hearts','bubbles','leaves','moon'];
const ptLinks=['','Agora vamos contar juntos no lago!','Vamos conhecer os animais que moram por aqui!','Vamos brincar com as formas!','Que tal visitar o pomar e conhecer as frutas?','Depois do lanche, vamos nos movimentar!','Agora vamos descansar e conversar sobre sentimentos.','Antes do próximo lanche, precisamos lavar as mãos.','Vamos cuidar das plantinhas da natureza!','O dia está terminando. Vamos para casa descansar.'];
export const moviePt={title:'Lio e Pip: Um Dia de Descobertas',language:'pt',world:'garden',movie:true,scenes:episodes.flatMap((ep,i)=>{
 const decorate=s=>({...s,world:ep.world,chapter:ep.title.replace('Lio e Pip: ',''),transition:''});
 const lesson=ep.scenes.slice(2,-2).map(decorate);
 const intro=i===0?ep.scenes.slice(0,2).map(decorate):[{...decorate(lesson[0]),speaker:i%2?'Pip':'Lio',line:ptLinks[i],action:'idle',effect:ptTransitions[i],label:'',seconds:5,transition:ptTransitions[i]}];
 const outro=i===episodes.length-1?ep.scenes.slice(-2).map(decorate):[];
 return [...intro,...lesson,...outro];
})};
export const fullMovie=language=>language==='en'?movie:moviePt;
