export type OperationType = 'soma' | 'subtracao' | 'multiplicacao' | 'divisao' | 'custom';

export interface MathQuestion {
  id: string;
  question: string;
  correct_answer: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  operation: OperationType;
  points_reward: number;
  level_id: string;
}

export interface Level {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  points_reward: number;
  subject: string;
}

// Configuração dos Níveis da Trilha de Matemática da 3ª Série
export const LEVELS: Level[] = [
  {
    id: "level_1",
    title: "Detetive do Dia a Dia",
    description: "Desafios de somar e subtrair brinquedos, frutas e doces da rotina.",
    icon: "🍎",
    color: "from-emerald-400 to-teal-500",
    points_reward: 10,
    subject: "matematica"
  },
  {
    id: "level_2",
    title: "Mistério na Fazenda",
    description: "Charadas divertidas contando patinhas, asas e animais no curral.",
    icon: "🐷",
    color: "from-sky-400 to-blue-500",
    points_reward: 10,
    subject: "matematica"
  },
  {
    id: "level_3",
    title: "O Reino do Dobro",
    description: "Tabuadas simples do 2 e do 3 aplicadas em situações do cotidiano.",
    icon: "⚔️",
    color: "from-purple-400 to-indigo-500",
    points_reward: 12,
    subject: "matematica"
  },
  {
    id: "level_4",
    title: "Desafio dos Brinquedos",
    description: "Multiplicações do 4, 5 e 10 com carrinhos, bonecas e caixas.",
    icon: "🚗",
    color: "from-pink-400 to-rose-500",
    points_reward: 12,
    subject: "matematica"
  },
  {
    id: "level_5",
    title: "Dividir para Compartilhar",
    description: "Reparta doces, figurinhas e lanches de forma justa com os amigos.",
    icon: "🍬",
    color: "from-amber-400 to-orange-500",
    points_reward: 15,
    subject: "matematica"
  },
  {
    id: "level_6",
    title: "Detetive da Pizza",
    description: "Enigmas visuais envolvendo metades, terços e pedaços de delícias.",
    icon: "🍕",
    color: "from-cyan-400 to-sky-500",
    points_reward: 15,
    subject: "matematica"
  },
  {
    id: "level_7",
    title: "Pegadinhas Engraçadas",
    description: "Cuidado! Perguntas com pegadinhas e charadas que exigem muita atenção.",
    icon: "🧠",
    color: "from-amber-500 to-yellow-400",
    points_reward: 20,
    subject: "matematica"
  },
  {
    id: "level_8",
    title: "O Grande Mistério",
    description: "Desafios de duas etapas para provar que você é uma super matemática!",
    icon: "🏆",
    color: "from-indigo-600 to-violet-600",
    points_reward: 25,
    subject: "matematica"
  }
];

// Banco de dados estático de questões baseadas em charadas e pegadinhas para a 3ª série (9 anos)
const QUESTION_BANK: Record<string, Omit<MathQuestion, "id" | "level_id" | "points_reward">[]> = {
  level_1: [
    {
      question: "Lucas comprou 8 chocolates. Comeu 3 de manhã e guardou o resto. Quantos chocolates sobraram?",
      correct_answer: "5",
      option_a: "5", option_b: "6", option_c: "4", option_d: "3",
      operation: "subtracao"
    },
    {
      question: "Sofia tinha 12 figurinhas. Ganhou mais 5 do seu pai e perdeu 2 no caminho. Com quantas figurinhas ela ficou?",
      correct_answer: "15",
      option_a: "15", option_b: "17", option_c: "14", option_d: "13",
      operation: "soma"
    },
    {
      question: "Em uma caixa de giz de cera cabem 10 lápis. Se eu já tenho 7 lápis dentro dela, quantos faltam para encher?",
      correct_answer: "3",
      option_a: "3", option_b: "4", option_c: "2", option_d: "5",
      operation: "subtracao"
    },
    {
      question: "Mariana colheu 9 maçãs vermelhas e 6 maçãs verdes. Quantas maçãs ela colheu ao todo?",
      correct_answer: "15",
      option_a: "15", option_b: "14", option_c: "16", option_d: "13",
      operation: "soma"
    },
    {
      question: "Um estojo de canetinhas tinha 15 cores. 4 canetinhas secaram e o papai comprou 3 novas. Quantas canetinhas funcionando há no estojo agora?",
      correct_answer: "14",
      option_a: "14", option_b: "11", option_c: "12", option_d: "15",
      operation: "subtracao"
    },
    {
      question: "Júlia tinha 7 bexigas na sua festa. 3 estouraram com o vento. Quantas bexigas inteiras sobraram?",
      correct_answer: "4",
      option_a: "4", option_b: "3", option_c: "5", option_d: "2",
      operation: "subtracao"
    },
    {
      question: "No parquinho estavam brincando 6 crianças. Chegaram mais 4 e depois 2 foram embora lanchar. Quantas crianças ficaram no parquinho?",
      correct_answer: "8",
      option_a: "8", option_b: "10", option_c: "6", option_d: "7",
      operation: "soma"
    },
    {
      question: "Uma loja tinha 18 bonecas. Vendeu 10 em um dia. No dia seguinte, chegaram mais 2 novas bonecas para o estoque. Quantas bonecas a loja tem hoje?",
      correct_answer: "10",
      option_a: "10", option_b: "8", option_c: "12", option_d: "9",
      operation: "subtracao"
    }
  ],
  level_2: [
    {
      question: "No galinheiro da vovó há 4 galinhas e 2 patos. Quantas asas esses animais têm juntos?",
      correct_answer: "12",
      option_a: "12", option_b: "6", option_c: "8", option_d: "10",
      operation: "soma"
    },
    {
      question: "O porquinho Barnabé adora comer maçãs. Se ele comer 3 maçãs no café da manhã e 4 no almoço, quantas maçãs comerá em 2 dias iguais?",
      correct_answer: "14",
      option_a: "14", option_b: "7", option_c: "12", option_d: "16",
      operation: "multiplicacao"
    },
    {
      question: "Em uma árvore no curral pousaram 8 passarinhos. De repente, um trator barulhento passou e metade voou assustada. Quantos passarinhos ficaram na árvore?",
      correct_answer: "4",
      option_a: "4", option_b: "8", option_c: "2", option_d: "6",
      operation: "subtracao"
    },
    {
      question: "No cercado do vovô temos 3 ovelhas felizes. Quantas patinhas de ovelhas podemos contar ao todo no chão do cercado?",
      correct_answer: "12",
      option_a: "12", option_b: "6", option_c: "9", option_d: "15",
      operation: "multiplicacao"
    },
    {
      question: "Um fazendeiro colheu 20 cenouras. Ele deu 5 cenouras para o coelho saltador e colocou 10 na sopa. Quantas cenouras sobraram para ele comer cruas?",
      correct_answer: "5",
      option_a: "5", option_b: "10", option_c: "15", option_d: "8",
      operation: "subtracao"
    },
    {
      question: "Um ninho tinha 6 ovos de galinha. Três pintinhos nasceram e piaram felizes. Quantos ovos ainda faltam chocar?",
      correct_answer: "3",
      option_a: "3", option_b: "6", option_c: "2", option_d: "4",
      operation: "subtracao"
    },
    {
      question: "Temos 5 vaquinhas pintadas no pasto. Quantas orelhas de vaquinhas podemos ver no total?",
      correct_answer: "10",
      option_a: "10", option_b: "5", option_c: "15", option_d: "8",
      operation: "multiplicacao"
    },
    {
      question: "No lago da fazenda nadavam 9 patinhos. Três mergulharam para comer peixinhos e sumiram da superfície. Quantos patinhos continuam visíveis nadando?",
      correct_answer: "6",
      option_a: "6", option_b: "3", option_c: "9", option_d: "5",
      operation: "subtracao"
    }
  ],
  level_3: [
    {
      question: "Beatriz tem 4 anos. Sua irmã mais velha tem o dobro da sua idade. Quantos anos a irmã de Beatriz tem?",
      correct_answer: "8",
      option_a: "8", option_b: "6", option_c: "10", option_d: "12",
      operation: "multiplicacao"
    },
    {
      question: "Se você tem 3 ninhos de passarinhos e cada ninho tem 3 ovinhos azuis dentro, quantos ovinhos você tem no total?",
      correct_answer: "9",
      option_a: "9", option_b: "6", option_c: "12", option_d: "8",
      operation: "multiplicacao"
    },
    {
      question: "Uma borboleta tem 2 asas. Quantas asas têm 7 borboletas voando juntas no jardim?",
      correct_answer: "14",
      option_a: "14", option_b: "12", option_c: "16", option_d: "10",
      operation: "multiplicacao"
    },
    {
      question: "Lucas comprou 6 pacotes de chiclete. Cada pacote tem o triplo de 1 unidade, ou seja, 3 chicletes. Quantos chicletes ele comprou ao todo?",
      correct_answer: "18",
      option_a: "18", option_b: "12", option_c: "15", option_d: "20",
      operation: "multiplicacao"
    },
    {
      question: "Se um sorvete gostoso custa 3 moedas de ouro, quanto o papai vai gastar para comprar 5 sorvetes iguais para a família?",
      correct_answer: "15",
      option_a: "15", option_b: "12", option_c: "18", option_d: "20",
      operation: "multiplicacao"
    },
    {
      question: "Um par de sapatos tem 2 sapatos. Se você comprar 8 pares de sapatos coloridos, quantos sapatos terá no seu armário?",
      correct_answer: "16",
      option_a: "16", option_b: "14", option_c: "18", option_d: "12",
      operation: "multiplicacao"
    },
    {
      question: "Um gatinho manhoso come 3 peixinhos por dia. Quantos peixinhos ele vai comer em 4 dias?",
      correct_answer: "12",
      option_a: "12", option_b: "9", option_c: "15", option_d: "10",
      operation: "multiplicacao"
    },
    {
      question: "Ana desenhou 9 estrelas. Sua amiga Carol desenhou o dobro de estrelas. Quantas estrelas Carol desenhou?",
      correct_answer: "18",
      option_a: "18", option_b: "16", option_c: "20", option_d: "14",
      operation: "multiplicacao"
    }
  ],
  level_4: [
    {
      question: "Um carro tem 4 rodas pretas. Quantas rodas têm 4 carros estacionados na garagem da escola?",
      correct_answer: "16",
      option_a: "16", option_b: "12", option_c: "20", option_d: "8",
      operation: "multiplicacao"
    },
    {
      question: "Se você tem 5 caixas de lápis e em cada caixa há 6 lápis coloridos, quantos lápis você tem no total?",
      correct_answer: "30",
      option_a: "30", option_b: "25", option_c: "35", option_d: "20",
      operation: "multiplicacao"
    },
    {
      question: "Mariana comprou 10 pacotinhos de figurinhas do Roblox. Cada pacotinho veio com 4 figurinhas dentro. Quantas figurinhas ela ganhou?",
      correct_answer: "40",
      option_a: "40", option_b: "14", option_c: "30", option_d: "50",
      operation: "multiplicacao"
    },
    {
      question: "Em uma estante há 5 prateleiras. Cada prateleira tem 5 bonecas de pano. Quantas bonecas estão na estante?",
      correct_answer: "25",
      option_a: "25", option_b: "20", option_c: "30", option_d: "15",
      operation: "multiplicacao"
    },
    {
      question: "Se um pacote de pipoca custa 5 reais, quanto custam 8 pacotes de pipoca para a festa do pijama?",
      correct_answer: "40",
      option_a: "40", option_b: "35", option_c: "45", option_d: "30",
      operation: "multiplicacao"
    },
    {
      question: "Uma aranha de jardim tem 8 pernas longas. Quantas pernas têm 5 aranhas juntas tecendo uma teia?",
      correct_answer: "40",
      option_a: "40", option_b: "35", option_c: "48", option_d: "32",
      operation: "multiplicacao"
    },
    {
      question: "O papai Leonardo comprou 3 caixas de morango. Cada caixa veio com 10 morangos docinhos. Quantos morangos ele comprou no total?",
      correct_answer: "30",
      option_a: "30", option_b: "13", option_c: "20", option_d: "40",
      operation: "multiplicacao"
    },
    {
      question: "Se você piscar os olhos 4 vezes a cada minuto, quantas vezes vai piscar em 7 minutos?",
      correct_answer: "28",
      option_a: "28", option_b: "24", option_c: "32", option_d: "20",
      operation: "multiplicacao"
    }
  ],
  level_5: [
    {
      question: "Você tem 12 balas de morango e quer dividir igualmente entre você e mais 2 amigos (3 crianças no total). Quantas balas cada um vai receber?",
      correct_answer: "4",
      option_a: "4", option_b: "3", option_c: "6", option_d: "2",
      operation: "divisao"
    },
    {
      question: "Se a mamãe tem 10 pedaços de bolo para dividir entre seus 2 filhos, quantos pedaços de bolo cada filho vai comer?",
      correct_answer: "5",
      option_a: "5", option_b: "4", option_c: "6", option_d: "2",
      operation: "divisao"
    },
    {
      question: "Havia 15 figurinhas para serem divididas igualmente em 3 páginas do álbum. Quantas figurinhas vão ficar coladas em cada página?",
      correct_answer: "5",
      option_a: "5", option_b: "3", option_c: "6", option_d: "4",
      operation: "divisao"
    },
    {
      question: "Vovó colheu 16 laranjas maduras. Ela quer colocá-las em 4 saquinhos de forma que todos fiquem com a mesma quantidade. Quantas laranjas terá em cada saco?",
      correct_answer: "4",
      option_a: "4", option_b: "3", option_c: "5", option_d: "6",
      operation: "divisao"
    },
    {
      question: "Se um pacote de figurinhas tem 20 adesivos e você quer dividir igualmente com seu irmão (2 pessoas), quantos adesivos cada um vai ganhar?",
      correct_answer: "10",
      option_a: "10", option_b: "5", option_c: "8", option_d: "12",
      operation: "divisao"
    },
    {
      question: "Julia guardou 18 brinquedos espalhados em 2 baús de madeira. Se ela dividiu igualmente, quantos brinquedos guardou em cada baú?",
      correct_answer: "9",
      option_a: "9", option_b: "8", option_c: "10", option_d: "6",
      operation: "divisao"
    },
    {
      question: "Divida 24 chocolates com seus 4 melhores amigos de forma justa. Quantos chocolates cada amigo receberá?",
      correct_answer: "6",
      option_a: "6", option_b: "4", option_c: "8", option_d: "5",
      operation: "divisao"
    },
    {
      question: "Um professor tem 15 lápis novos e quer distribuir igualmente para 5 alunos que ajudaram na limpeza. Quantos lápis cada um ganha?",
      correct_answer: "3",
      option_a: "3", option_b: "5", option_c: "2", option_d: "4",
      operation: "divisao"
    }
  ],
  level_6: [
    {
      question: "Uma pizza deliciosa foi cortada em 8 fatias iguais. Se você comeu a metade da pizza todinha, quantas fatias você comeu?",
      correct_answer: "4",
      option_a: "4", option_b: "2", option_c: "3", option_d: "6",
      operation: "divisao"
    },
    {
      question: "Se você tem uma barra de chocolate com 6 pedacinhos e dá metade para o seu amigo, com quantos pedacinhos você fica?",
      correct_answer: "3",
      option_a: "3", option_b: "2", option_c: "4", option_d: "1",
      operation: "divisao"
    },
    {
      question: "Um bolo foi dividido em 4 partes iguais. Se você pegou um pedaço, que parte do bolo você pegou?",
      correct_answer: "Um quarto (1/4)",
      option_a: "Um quarto (1/4)", option_b: "Metade (1/2)", option_c: "Um terço (1/3)", option_d: "O bolo todo",
      operation: "custom"
    },
    {
      question: "Temos uma torta inteira. Se a dividirmos em 2 partes iguais e comermos uma dessas partes, como chamamos essa parte?",
      correct_answer: "Metade ou Meio",
      option_a: "Metade ou Meio", option_b: "Um terço", option_c: "Um quarto", option_d: "Dobro",
      operation: "custom"
    },
    {
      question: "Se uma folha de papel é dobrada ao meio e depois dobrada ao meio de novo, em quantas partes iguais ela fica dividida?",
      correct_answer: "4",
      option_a: "4", option_b: "2", option_c: "3", option_d: "6",
      operation: "divisao"
    },
    {
      question: "Um pacote tem 10 docinhos. Se eu der metade dos doces para a minha irmã Sofia, quantos doces ela vai ganhar?",
      correct_answer: "5",
      option_a: "5", option_b: "4", option_c: "6", option_d: "2",
      operation: "divisao"
    },
    {
      question: "Uma maçã inteira foi cortada de forma que você ficou com uma metade e seu primo com a outra metade. Quantas metades formam a maçã inteira?",
      correct_answer: "2",
      option_a: "2", option_b: "1", option_c: "4", option_d: "3",
      operation: "custom"
    },
    {
      question: "Um sanduíche quadrado foi cortado em 4 triângulos iguais. Se você comer 2 desses triângulos, terá comido que fração do sanduíche?",
      correct_answer: "Metade (2/4)",
      option_a: "Metade (2/4)", option_b: "Um quarto", option_c: "O sanduíche todo", option_d: "Nada",
      operation: "custom"
    }
  ],
  level_7: [
    {
      question: "Mário tinha 5 balas coloridas. Ele deu duas para o João e chupou uma logo em seguida. Quantas balas Mário tem agora guardadas?",
      correct_answer: "2",
      option_a: "2", option_b: "3", option_c: "1", option_d: "4",
      operation: "subtracao"
    },
    {
      question: "Se 3 gatos comem 3 ratos em 3 minutos, quantos minutos 1 gato leva para comer 1 rato?",
      correct_answer: "3 minutos",
      option_a: "3 minutos", option_b: "1 minuto", option_c: "9 minutos", option_d: "6 minutos",
      operation: "custom"
    },
    {
      question: "O pai da Giovanna tem 3 filhas: a Larinha, a Sofia e quem é a terceira filha?",
      correct_answer: "A Giovanna!",
      option_a: "A Giovanna!", option_b: "Maria", option_c: "Ana", option_d: "Clara",
      operation: "custom"
    },
    {
      question: "Em uma árvore havia 6 passarinhos cantando. Um gato pulou nela e pegou 1 passarinho. Quantos passarinhos continuaram cantando felizes na árvore?",
      correct_answer: "0",
      option_a: "0", option_b: "5", option_c: "4", option_d: "1",
      operation: "subtracao"
    },
    {
      question: "Alguns meses têm 30 dias, outros têm 31 dias. Quantos meses têm 28 dias no ano todo?",
      correct_answer: "Todos os 12 meses",
      option_a: "Todos os 12 meses", option_b: "Apenas 1 (Fevereiro)", option_c: "Nenhum", option_d: "Apenas 6 meses",
      operation: "custom"
    },
    {
      question: "Se você tem apenas uma vela acesa no quarto escuro e tem uma caixa com 1 fósforo, o que você acende primeiro?",
      correct_answer: "O fósforo",
      option_a: "O fósforo", option_b: "A vela", option_c: "A lâmpada", option_d: "A lareira",
      operation: "custom"
    },
    {
      question: "Um fazendeiro tinha 10 ovelhas no pasto. Todas morreram de velhice, menos 3. Quantas ovelhas vivas restaram no pasto?",
      correct_answer: "3",
      option_a: "3", option_b: "7", option_c: "0", option_d: "10",
      operation: "custom"
    },
    {
      question: "Se você correr uma corrida e passar a pessoa que está em segundo lugar, em qual posição você ficará?",
      correct_answer: "Segundo lugar",
      option_a: "Segundo lugar", option_b: "Primeiro lugar", option_c: "Terceiro lugar", option_d: "Último lugar",
      operation: "custom"
    }
  ],
  level_8: [
    {
      question: "Camila comprou 3 pacotes de balas. Cada pacote veio com 5 balas dentro. Ela comeu 2 balas no caminho. Quantas balas ela tem agora?",
      correct_answer: "13",
      option_a: "13", option_b: "15", option_c: "12", option_d: "10",
      operation: "custom"
    },
    {
      question: "No estojo de Mariana há 2 borrachas e o triplo de apontadores. Quantos apontadores ela tem no estojo?",
      correct_answer: "6",
      option_a: "6", option_b: "5", option_c: "8", option_d: "4",
      operation: "multiplicacao"
    },
    {
      question: "Um aquário tinha 10 peixinhos dourados. Infelizmente, metade deles se afogou de tanto nadar. Quantos peixes ficaram vivos no aquário?",
      correct_answer: "10",
      option_a: "10", option_b: "5", option_c: "0", option_d: "8",
      operation: "custom"
    },
    {
      question: "Se uma caixa de brinquedos vazia pesa 2 quilos, e cheia de blocos de montar pesa 6 quilos, quanto pesam somente os blocos?",
      correct_answer: "4 quilos",
      option_a: "4 quilos", option_b: "2 quilos", option_c: "8 quilos", option_d: "6 quilos",
      operation: "subtracao"
    },
    {
      question: "Sofia tinha R$ 20. Ela comprou um gibi por R$ 6 e um chiclete por R$ 4. Quanto dinheiro Sofia tem de troco?",
      correct_answer: "R$ 10",
      option_a: "R$ 10", option_b: "R$ 14", option_c: "R$ 12", option_d: "R$ 8",
      operation: "custom"
    },
    {
      question: "Um ônibus escolar saiu da garagem vazio. Na primeira parada subiram 8 alunos. Na segunda parada subiram mais 5 e desceram 3. Quantos alunos estão no ônibus agora?",
      correct_answer: "10",
      option_a: "10", option_b: "13", option_c: "11", option_d: "8",
      operation: "custom"
    },
    {
      question: "Se 4 maçãs custam R$ 8 reais, quanto você vai gastar para comprar 6 maçãs deliciosas?",
      correct_answer: "R$ 12",
      option_a: "R$ 12", option_b: "R$ 10", option_c: "R$ 16", option_d: "R$ 14",
      operation: "custom"
    },
    {
      question: "Um fazendeiro quer colocar 12 galinhas em cercados. Cada cercado só cabe 3 galinhas. Quantos cercados ele vai precisar para abrigar todas?",
      correct_answer: "4",
      option_a: "4", option_b: "3", option_c: "5", option_d: "6",
      operation: "divisao"
    }
  ]
};

// Mistura um array (Fisher-Yates)
function shuffleArray<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Retorna uma lista de 6 questões embaralhadas para um nível específico
export function getQuestionsForLevel(levelId: string): MathQuestion[] {
  const levelQuestions = QUESTION_BANK[levelId];
  if (!levelQuestions) return [];

  // Mapear adicionando ID e recompensa em pontos do nível correspondente
  const levelConf = LEVELS.find(l => l.id === levelId);
  const ptsReward = levelConf ? levelConf.points_reward : 15;

  const mapped = levelQuestions.map((q, idx) => ({
    ...q,
    id: `${levelId}_q_${idx}_${Date.now()}`,
    level_id: levelId,
    points_reward: ptsReward
  }));

  // Embaralha todas e pega 6
  const shuffled = shuffleArray(mapped);
  
  // Para cada questão, embaralhar as opções A, B, C, D para que a resposta certa não esteja sempre no mesmo lugar!
  return shuffled.slice(0, 6).map(q => {
    const opts = [q.option_a, q.option_b, q.option_c, q.option_d];
    const shuffledOpts = shuffleArray(opts);
    return {
      ...q,
      option_a: shuffledOpts[0],
      option_b: shuffledOpts[1],
      option_c: shuffledOpts[2],
      option_d: shuffledOpts[3]
    };
  });
}
