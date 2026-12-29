// Keep the original Ryan and Vivian character identities. Voice Studio's API
// accepts these exact preset names; direction is a performance prompt, not new dialogue.
export function cartoonVoiceRequest(scene){
 const text=String(scene.line||'').trim().slice(0,300);
 const rabbit=scene.speaker==='Pip',pt=scene.language==='pt';
 const base={text,title:'Cartoon '+(rabbit?'Pip':'Lio'),speaker:rabbit?'Vivian':'Ryan',language:pt?'Portuguese':'English'};
 if(rabbit)return {...base,style:'Energetic',pace:Number.isInteger(scene.scenerySeed)?'Fast':'Natural',intensity:3,direction:pt
  ?'Fale exclusivamente em português brasileiro, com sotaque natural do Brasil, como uma personagem alegre de desenho infantil. Pronuncie as palavras com ritmo de conversa, sem sotaque europeu, sem arrastar sílabas e sem pausas artificiais. Voz leve, carinhosa e expressiva.'
  :'A cheerful curious cartoon rabbit, natural conversational delivery, no stretched syllables.'};
 const gentle=scene.world==='bedroom'||scene.world==='friendship'||/\b(respir[ae]|descans[ae]|boa noite|triste|sleep|good night|sad|gentle breath)\b/i.test(text);
 const excited=!gentle&&(['wave','jump','clap','walk'].includes(scene.action)||/^(oba|uau|wow|hooray|achei|look!|olha!|olá!|hello!)/i.test(text));
 const activePlay=!gentle&&['jump','clap'].includes(scene.action);
 const question=text.includes('?');
 const direction=pt
  ?'Atue como Lio, um leãozinho jovem, carinhoso, curioso e brincalhão, conversando de verdade com Pip e com uma criança. Português brasileiro natural, sotaque do Brasil. '+(gentle?'Voz afetuosa e tranquilizadora, sem ser lenta ou sussurrada. ':excited?'Sorriso na voz, alegria contagiante e surpresa genuína, mudanças de entonação vivas, ritmo de conversa ágil e claro. ':'Entusiasmo gentil, sorriso na voz, entonação variada e ritmo de conversa fluido e um pouco ágil. ')+(question?'Faça a pergunta com curiosidade real e subida natural da entonação. ':'Destaque as palavras importantes com emoção. ')+'Não narre como locutor, não cante, não arraste sílabas, não faça pausas artificiais e não imite voz robótica. Fale somente a frase fornecida.'
  :'Act as Lio, a warm, curious, playful young cartoon lion talking directly to Pip and a child. '+(gentle?'Reassuring affectionate voice, neither slow nor whispered. ':excited?'Delighted, smiling voice, genuine surprise, lively pitch movement and brisk clear conversation. ':'Warm playful energy, a smile in the voice, expressive pitch and flowing conversational pace. ')+(question?'Ask with genuine curiosity and natural rising intonation. ':'Give key words emotional emphasis. ')+'No announcer voice, singing, dragged syllables or artificial pauses. Speak only the supplied line.';
 return {...base,style:activePlay?'Energetic':'Heartfelt',pace:excited||(!gentle&&Number.isInteger(scene.scenerySeed))?'Fast':'Natural',intensity:gentle?3:4,direction};
}
