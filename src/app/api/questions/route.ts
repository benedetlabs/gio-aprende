import { NextRequest, NextResponse } from 'next/server';
import { db, initializeDatabase } from '@/lib/db';
import { generateMathQuestion, OperationType, MathQuestion } from '@/lib/math';

export async function GET(request: NextRequest) {
  try {
    await initializeDatabase();
    
    const { searchParams } = new URL(request.url);
    const opParam = searchParams.get('operation') || 'todas';
    
    // Lista de operações a gerar
    const allowedOps: Exclude<OperationType, 'custom'>[] = ['soma', 'subtracao', 'multiplicacao', 'divisao'];
    let opsToGenerate: Exclude<OperationType, 'custom'>[] = [];
    
    if (opParam === 'todas') {
      opsToGenerate = allowedOps;
    } else if (allowedOps.includes(opParam as any)) {
      opsToGenerate = [opParam as Exclude<OperationType, 'custom'>];
    } else {
      opsToGenerate = allowedOps;
    }
    
    const questions: MathQuestion[] = [];
    
    // 1. Buscar questões customizadas cadastradas pelo papai no banco de dados
    let customQuestionsRes;
    if (opParam === 'todas' || opParam === 'custom') {
      customQuestionsRes = await db.execute(`
        SELECT * FROM custom_questions 
        ORDER BY created_at DESC 
        LIMIT 3
      `);
    } else {
      customQuestionsRes = await db.execute({
        sql: `SELECT * FROM custom_questions WHERE operation = ? ORDER BY created_at DESC LIMIT 2`,
        args: [opParam]
      });
    }
    
    // Se houverem questões customizadas, adiciona-as no início da lista
    if (customQuestionsRes && customQuestionsRes.rows.length > 0) {
      customQuestionsRes.rows.forEach((row) => {
        questions.push({
          id: row.id as string,
          question: row.question as string,
          correct_answer: row.correct_answer as string,
          option_a: row.option_a as string,
          option_b: row.option_b as string,
          option_c: row.option_c as string,
          option_d: row.option_d as string,
          operation: 'custom',
          points_reward: Number(row.points_reward)
        });
      });
    }
    
    // 2. Gerar questões matemáticas dinâmicas aleatórias para preencher a lista (até termos 5 questões)
    const targetCount = 6;
    while (questions.length < targetCount) {
      // Sorteia uma das operações selecionadas
      const op = opsToGenerate[Math.floor(Math.random() * opsToGenerate.length)];
      const q = generateMathQuestion(op);
      
      // Evita ID duplicado (improvável)
      if (!questions.some(item => item.id === q.id)) {
        questions.push(q);
      }
    }
    
    // Embaralha as questões para que as customizadas não apareçam sempre no mesmo lugar
    const shuffledQuestions = questions.sort(() => Math.random() - 0.5);
    
    return NextResponse.json(shuffledQuestions);
  } catch (error) {
    console.error('[API Questions Error]', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
