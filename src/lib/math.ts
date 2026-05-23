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
}

/**
 * Retorna um número inteiro aleatório entre min e max (inclusivo)
 */
function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Mistura um array (Fisher-Yates)
 */
function shuffleArray<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Cria opções de múltipla escolha inteligentes para uma resposta correta
 */
function generateOptions(correctVal: number, operation: OperationType): number[] {
  const options = new Set<number>([correctVal]);
  let attempts = 0;

  while (options.size < 4 && attempts < 50) {
    attempts++;
    let distractor = correctVal;

    // Distratores inteligentes baseados na operação
    const deviationType = randomInt(1, 3);
    if (operation === 'soma' || operation === 'subtracao') {
      if (deviationType === 1) {
        distractor = correctVal + randomInt(-5, 5); // Desvio pequeno
      } else if (deviationType === 2) {
        distractor = correctVal + (randomInt(0, 1) === 0 ? 10 : -10); // Erro de levar 1
      } else {
        distractor = correctVal + (randomInt(0, 1) === 0 ? 2 : -2);
      }
    } else if (operation === 'multiplicacao') {
      if (deviationType === 1) {
        distractor = correctVal + randomInt(-4, 4); // Pequeno desvio de soma
      } else if (deviationType === 2) {
        const neighboringFactors = [5, 6, 7, 8, 9, 10];
        const randomFactor = neighboringFactors[randomInt(0, neighboringFactors.length - 1)];
        distractor = correctVal + (randomInt(0, 1) === 0 ? randomFactor : -randomFactor); // Pular uma tabuada
      } else {
        distractor = correctVal + 10; // Erro decimal
      }
    } else if (operation === 'divisao') {
      if (deviationType === 1) {
        distractor = correctVal + randomInt(-2, 2); // Vizinhos
      } else {
        distractor = correctVal + (randomInt(0, 1) === 0 ? 3 : -3);
      }
    }

    // Evitar valores negativos e garantir unicidade
    if (distractor >= 0 && distractor !== correctVal) {
      options.add(distractor);
    }
  }

  // Fallback caso falhe em achar distratores únicos
  while (options.size < 4) {
    const fallback = correctVal + randomInt(1, 15);
    options.add(fallback);
  }

  return Array.from(options);
}

/**
 * Gera uma questão de matemática aleatória da 3ª série com base na operação
 */
export function generateMathQuestion(operation: Exclude<OperationType, 'custom'>): MathQuestion {
  const id = `math_${operation}_${Date.now()}_${randomInt(100, 999)}`;
  let question = '';
  let correctVal = 0;
  let points_reward = 10;

  switch (operation) {
    case 'soma': {
      // Níveis de dificuldade: simples (ex: 24+15) a médio (ex: 145+82)
      const difficulty = randomInt(1, 3);
      let num1 = 0, num2 = 0;
      if (difficulty === 1) {
        num1 = randomInt(5, 29);
        num2 = randomInt(5, 29);
      } else if (difficulty === 2) {
        num1 = randomInt(30, 99);
        num2 = randomInt(10, 89);
      } else {
        num1 = randomInt(100, 399);
        num2 = randomInt(50, 250);
        points_reward = 12;
      }
      correctVal = num1 + num2;
      question = `Quanto é ${num1} + ${num2}?`;
      break;
    }

    case 'subtracao': {
      const difficulty = randomInt(1, 3);
      let num1 = 0, num2 = 0;
      if (difficulty === 1) {
        num1 = randomInt(10, 50);
        num2 = randomInt(1, num1); // Garante resultado positivo
      } else if (difficulty === 2) {
        num1 = randomInt(50, 150);
        num2 = randomInt(10, num1);
      } else {
        num1 = randomInt(150, 500);
        num2 = randomInt(50, num1);
        points_reward = 12;
      }
      correctVal = num1 - num2;
      question = `Quanto é ${num1} - ${num2}?`;
      break;
    }

    case 'multiplicacao': {
      // Tabuada de 1 a 10
      const num1 = randomInt(2, 10);
      const num2 = randomInt(2, 10);
      correctVal = num1 * num2;
      question = `Quanto é ${num1} × ${num2}?`;
      points_reward = 15; // Multiplicação vale mais!
      break;
    }

    case 'divisao': {
      // Garante divisões exatas baseadas nas tabuadas de 2 a 10
      const divisor = randomInt(2, 10);
      const quotient = randomInt(2, 10);
      const dividend = divisor * quotient;
      correctVal = quotient;
      question = `Quanto é ${dividend} ÷ ${divisor}?`;
      points_reward = 15; // Divisão vale mais!
      break;
    }
  }

  // Gerar as opções embaralhadas
  const opts = generateOptions(correctVal, operation);
  const shuffledOpts = shuffleArray(opts);

  return {
    id,
    question,
    correct_answer: correctVal.toString(),
    option_a: shuffledOpts[0].toString(),
    option_b: shuffledOpts[1].toString(),
    option_c: shuffledOpts[2].toString(),
    option_d: shuffledOpts[3].toString(),
    operation,
    points_reward,
  };
}
