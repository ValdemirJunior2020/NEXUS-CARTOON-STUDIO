import {worldFor} from './worlds.mjs';
// Ten curated Brazilian Portuguese episodes, independent of Ollama.
const specs=[
  [
    "cores",
    "🌈",
    "O Jardim das Cores",
    [
      [
        "Lio",
        "Olha o céu azul! Azul, azul!",
        "sun",
        "wave",
        "AZUL"
      ],
      [
        "Pip",
        "Uma flor vermelha! Que linda!",
        "flowers",
        "wave",
        "VERMELHO"
      ],
      [
        "Lio",
        "O sol é amarelo. Bom dia, sol!",
        "sun",
        "wave",
        "AMARELO"
      ],
      [
        "Pip",
        "A folhinha é verde. Verde!",
        "leaves",
        "idle",
        "VERDE"
      ],
      [
        "Lio",
        "A borboleta é vermelha. Olha ela voar!",
        "butterfly",
        "wave",
        "VERMELHO"
      ],
      [
        "Pip",
        "Azul como a água!",
        "bubbles",
        "idle",
        "AZUL"
      ],
      [
        "Lio",
        "Qual é a sua cor favorita? Vou esperar.",
        "rainbow",
        "idle",
        ""
      ],
      [
        "Pip",
        "Todas as cores são lindas! Bata palminhas!",
        "rainbow",
        "clap",
        ""
      ]
    ]
  ],
  [
    "numeros",
    "🔢",
    "Um, Dois, Três!",
    [
      [
        "Lio",
        "Vamos contar um patinho! Um!",
        "duck",
        "wave",
        "1"
      ],
      [
        "Pip",
        "Agora dois patinhos. Um, dois!",
        "duck",
        "wave",
        "2"
      ],
      [
        "Lio",
        "Chegou mais um. Um, dois, três!",
        "duck",
        "jump",
        "3"
      ],
      [
        "Pip",
        "Uma bolha! Olha ela subir!",
        "bubbles",
        "wave",
        "1"
      ],
      [
        "Lio",
        "Duas bolhas. Uma, duas!",
        "bubbles",
        "idle",
        "2"
      ],
      [
        "Pip",
        "Três balões coloridos!",
        "balloons",
        "wave",
        "3"
      ],
      [
        "Lio",
        "Vamos bater as mãos três vezes!",
        "hearts",
        "clap",
        "1  2  3"
      ],
      [
        "Pip",
        "Você contou comigo? Muito bem!",
        "stars",
        "wave",
        ""
      ]
    ]
  ],
  [
    "animais",
    "🐥",
    "Os Amigos do Jardim",
    [
      [
        "Lio",
        "Quem chegou? Um patinho!",
        "duck",
        "wave",
        ""
      ],
      [
        "Pip",
        "O patinho faz quá, quá!",
        "duck",
        "idle",
        ""
      ],
      [
        "Lio",
        "Olha o sapinho verde!",
        "frog",
        "wave",
        ""
      ],
      [
        "Pip",
        "O sapinho pula! Pula comigo!",
        "frog",
        "jump",
        ""
      ],
      [
        "Lio",
        "Uma borboleta voa no jardim.",
        "butterfly",
        "wave",
        ""
      ],
      [
        "Pip",
        "Ela tem duas asas bonitas!",
        "butterfly",
        "idle",
        ""
      ],
      [
        "Lio",
        "Qual amigo faz quá? Vou esperar.",
        "duck",
        "idle",
        ""
      ],
      [
        "Pip",
        "O patinho! Bata palminhas!",
        "hearts",
        "clap",
        ""
      ]
    ]
  ],
  [
    "formas",
    "🔵",
    "As Formas Mágicas",
    [
      [
        "Lio",
        "Veja o círculo! Ele é redondinho.",
        "circle",
        "wave",
        "CÍRCULO"
      ],
      [
        "Pip",
        "O quadrado tem quatro lados.",
        "square",
        "wave",
        "QUADRADO"
      ],
      [
        "Lio",
        "O triângulo tem três pontinhas.",
        "triangle",
        "wave",
        "TRIÂNGULO"
      ],
      [
        "Pip",
        "Olha a estrela! Que bonita!",
        "stars",
        "jump",
        "ESTRELA"
      ],
      [
        "Lio",
        "O coração lembra carinho.",
        "hearts",
        "idle",
        "CORAÇÃO"
      ],
      [
        "Pip",
        "Qual forma é redondinha? Vou esperar.",
        "circle",
        "idle",
        ""
      ],
      [
        "Lio",
        "O círculo! Muito bem!",
        "circle",
        "wave",
        "CÍRCULO"
      ],
      [
        "Pip",
        "Vamos bater palminhas para as formas!",
        "stars",
        "clap",
        ""
      ]
    ]
  ],
  [
    "frutas",
    "🍎",
    "A Cestinha de Frutas",
    [
      [
        "Lio",
        "Olha a maçã vermelha!",
        "apple",
        "wave",
        "MAÇÃ"
      ],
      [
        "Pip",
        "A banana é amarelinha.",
        "banana",
        "wave",
        "BANANA"
      ],
      [
        "Lio",
        "Esta é uma laranja redonda.",
        "orange",
        "idle",
        "LARANJA"
      ],
      [
        "Pip",
        "Olha as uvinhas roxas!",
        "grapes",
        "jump",
        "UVAS"
      ],
      [
        "Lio",
        "Vamos lavar as frutas com a ajuda de um adulto.",
        "bubbles",
        "idle",
        ""
      ],
      [
        "Pip",
        "Um adulto prepara pedacinhos seguros para nós.",
        "apple",
        "wave",
        ""
      ],
      [
        "Lio",
        "Qual fruta é amarela? Vou esperar.",
        "banana",
        "idle",
        ""
      ],
      [
        "Pip",
        "A banana! Que gostoso aprender!",
        "hearts",
        "clap",
        ""
      ]
    ]
  ],
  [
    "movimentos",
    "👏",
    "Pula, Bate Palma e Dá Tchau",
    [
      [
        "Lio",
        "Vamos bater as mãos! Uma, duas, três!",
        "hearts",
        "clap",
        ""
      ],
      [
        "Pip",
        "Agora pule comigo, se conseguir!",
        "stars",
        "jump",
        ""
      ],
      [
        "Lio",
        "Vamos dar tchau com a mão!",
        "hearts",
        "wave",
        ""
      ],
      [
        "Pip",
        "Um passinho de cada vez.",
        "flowers",
        "walk",
        ""
      ],
      [
        "Lio",
        "Agora descanse um pouquinho.",
        "leaves",
        "idle",
        ""
      ],
      [
        "Pip",
        "Vamos bater palminhas de novo!",
        "stars",
        "clap",
        ""
      ],
      [
        "Lio",
        "Pula, pula, com cuidado!",
        "rainbow",
        "jump",
        ""
      ],
      [
        "Pip",
        "Muito bem! Um sorriso para você!",
        "hearts",
        "wave",
        ""
      ]
    ]
  ],
  [
    "emocoes",
    "💛",
    "O Coração do Lio",
    [
      [
        "Lio",
        "Hoje estou feliz! Olha meu sorriso!",
        "hearts",
        "wave",
        "FELIZ"
      ],
      [
        "Pip",
        "Às vezes eu fico triste.",
        "hearts",
        "idle",
        "TRISTE"
      ],
      [
        "Lio",
        "Tudo bem ficar triste. Estou aqui com você.",
        "hearts",
        "idle",
        ""
      ],
      [
        "Pip",
        "Posso pedir ajuda quando precisar.",
        "flowers",
        "wave",
        ""
      ],
      [
        "Lio",
        "Vamos respirar devagar, sem pressa.",
        "leaves",
        "idle",
        ""
      ],
      [
        "Pip",
        "Agora estou mais tranquila.",
        "butterfly",
        "idle",
        "CALMA"
      ],
      [
        "Lio",
        "Quer um abraço? Só se você quiser.",
        "hearts",
        "idle",
        ""
      ],
      [
        "Pip",
        "Um carinho e palminhas para todos!",
        "hearts",
        "clap",
        ""
      ]
    ]
  ],
  [
    "higiene",
    "🫧",
    "Mãozinhas Limpas",
    [
      [
        "Lio",
        "Brincamos no jardim. Vamos lavar as mãos!",
        "leaves",
        "wave",
        ""
      ],
      [
        "Pip",
        "Um adulto ajuda a abrir a água.",
        "bubbles",
        "idle",
        ""
      ],
      [
        "Lio",
        "Molhe as mãos com água.",
        "water",
        "wave",
        "ÁGUA"
      ],
      [
        "Pip",
        "Um pouquinho de sabonete faz espuma.",
        "bubbles",
        "idle",
        ""
      ],
      [
        "Lio",
        "Esfregue as palmas e os dedinhos com ajuda.",
        "bubbles",
        "clap",
        ""
      ],
      [
        "Pip",
        "Continue esfregando por vinte segundos, com um adulto.",
        "bubbles",
        "idle",
        ""
      ],
      [
        "Lio",
        "Enxágue e seque bem as mãozinhas.",
        "water",
        "wave",
        ""
      ],
      [
        "Pip",
        "Mãos limpinhas! Muito bem!",
        "stars",
        "clap",
        ""
      ]
    ]
  ],
  [
    "natureza",
    "🌱",
    "A Sementinha do Jardim",
    [
      [
        "Lio",
        "Uma sementinha pequenina!",
        "seed",
        "idle",
        ""
      ],
      [
        "Pip",
        "Vamos plantar com a ajuda de um adulto.",
        "seed",
        "wave",
        ""
      ],
      [
        "Lio",
        "A plantinha precisa de água.",
        "water",
        "wave",
        "ÁGUA"
      ],
      [
        "Pip",
        "E também de luz do sol!",
        "sun",
        "wave",
        "SOL"
      ],
      [
        "Lio",
        "Olha! Apareceu uma folhinha.",
        "leaves",
        "jump",
        ""
      ],
      [
        "Pip",
        "Com o tempo, cresceu uma flor!",
        "flowers",
        "wave",
        "FLOR"
      ],
      [
        "Lio",
        "A borboleta veio visitar a flor.",
        "butterfly",
        "idle",
        ""
      ],
      [
        "Pip",
        "Vamos cuidar da natureza!",
        "rainbow",
        "clap",
        ""
      ]
    ]
  ],
  [
    "boa-noite",
    "🌙",
    "Boa Noite, Lio e Pip",
    [
      [
        "Lio",
        "O sol está indo descansar.",
        "sun",
        "idle",
        ""
      ],
      [
        "Pip",
        "Olha a lua lá no céu.",
        "moon",
        "idle",
        "LUA"
      ],
      [
        "Lio",
        "Uma estrelinha brilha devagar.",
        "stars",
        "idle",
        ""
      ],
      [
        "Pip",
        "Vamos guardar os brinquedos com ajuda.",
        "hearts",
        "idle",
        ""
      ],
      [
        "Lio",
        "É hora de escovar os dentes com um adulto.",
        "hearts",
        "idle",
        ""
      ],
      [
        "Pip",
        "Vamos colocar o pijaminha.",
        "moon",
        "idle",
        ""
      ],
      [
        "Lio",
        "Respire devagar. Está tudo tranquilo.",
        "moon",
        "idle",
        ""
      ],
      [
        "Pip",
        "Boa noite, amiguinho. Durma bem.",
        "stars",
        "idle",
        ""
      ]
    ]
  ]
];
const settingFor=(id,e)=>id==='boa-noite'?(e==='sun'?'meadow':'space'):['duck','frog','bubbles','water'].includes(e)?'pond':id==='formas'?'meadow':'garden';
export const episodes=specs.map(([id,icon,title,rows])=>({id,icon,title:'Lio e Pip: '+title,language:'pt',world:worldFor(id),scenes:[{setting:'garden',speaker:'Lio',line:'Olá, amiguinho! Eu sou o Lio. Vamos aprender juntos?',action:'wave',effect:'hearts',seconds:6,label:''},{setting:'garden',speaker:'Pip',line:'Eu sou a Pip! Vamos brincar e descobrir!',action:'wave',effect:'stars',seconds:6,label:''},...rows.map(([speaker,line,effect,action,label])=>({setting:settingFor(id,effect),speaker,line,effect,action,label,seconds:6})),{setting:id==='boa-noite'?'space':'garden',speaker:'Lio',line:'Obrigado por aprender com a gente!',action:id==='boa-noite'?'idle':'wave',effect:'hearts',seconds:5,label:''},{setting:id==='boa-noite'?'space':'garden',speaker:'Pip',line:'Até a próxima aventura. Tchau, tchau!',action:id==='boa-noite'?'idle':'wave',effect:'stars',seconds:5,label:''}]}));
