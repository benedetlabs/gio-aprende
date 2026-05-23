import { NextRequest, NextResponse } from 'next/server';
import { db, initializeDatabase } from '@/lib/db';
import { getQuestionsForLevel, MathQuestion } from '@/lib/math';

export async function GET(request: NextRequest) {
  try {
    await initializeDatabase();
    
    const { searchParams } = new URL(request.url);
    const levelId = searchParams.get('level_id') || 'level_1';
    
    if (levelId === 'custom') {
      // Buscar todas as questões customizadas cadastradas pelo papai no banco de dados
      const customQuestionsRes = await db.execute(`
        SELECT * FROM custom_questions 
        ORDER BY created_at DESC 
      `);
      
      const questions: MathQuestion[] = customQuestionsRes.rows.map((row) => ({
        id: row.id as string,
        question: row.question as string,
        correct_answer: row.correct_answer as string,
        option_a: row.option_a as string,
        option_b: row.option_b as string,
        option_c: row.option_c as string,
        option_d: row.option_d as string,
        operation: 'custom',
        points_reward: Number(row.points_reward),
        level_id: 'custom'
      }));
      
      // Embaralha as opções de cada questão customizada para que a correta não fique sempre no mesmo lugar
      const shuffledQuestions = questions.map(q => {
        const opts = [q.option_a, q.option_b, q.option_c, q.option_d];
        
        // Fisher-Yates local
        for (let i = opts.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [opts[i], opts[j]] = [opts[j], opts[i]];
        }
        
        return {
          ...q,
          option_a: opts[0],
          option_b: opts[1],
          option_c: opts[2],
          option_d: opts[3]
        };
      });

      // Retorna no máximo 6 questões customizadas
      return NextResponse.json(shuffledQuestions.slice(0, 6));
    }
    
    // Retorna as questões do nível específico cadastradas na trilha de matemática
    const questions = getQuestionsForLevel(levelId);
    return NextResponse.json(questions);
  } catch (error) {
    console.error('[API Questions Error]', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
