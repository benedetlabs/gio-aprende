import { NextRequest, NextResponse } from 'next/server';
import { db, initializeDatabase } from '@/lib/db';

export async function GET() {
  try {
    await initializeDatabase();
    
    // 1. Obter as últimas 50 tentativas
    const attemptsRes = await db.execute(`
      SELECT * FROM user_attempts 
      ORDER BY created_at DESC 
      LIMIT 50
    `);
    
    // 2. Obter estatísticas agregadas por tipo de operação
    const statsRes = await db.execute(`
      SELECT operation, COUNT(*) as total, SUM(correct) as correct_count, SUM(points_gained) as total_points
      FROM user_attempts 
      GROUP BY operation
    `);
    
    const stats = statsRes.rows.map(row => ({
      operation: row.operation,
      total: Number(row.total),
      correct: Number(row.correct_count || 0),
      points: Number(row.total_points || 0),
      accuracy: row.total ? Math.round((Number(row.correct_count || 0) / Number(row.total)) * 100) : 0
    }));

    return NextResponse.json({
      attempts: attemptsRes.rows,
      stats
    });
  } catch (error) {
    console.error('[API Attempts GET Error]', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await initializeDatabase();
    const body = await request.json();
    const { user_id, operation, question, correct, points_gained } = body;

    if (!user_id || !operation || !question || correct === undefined) {
      return NextResponse.json({ error: 'Parâmetros incompletos' }, { status: 400 });
    }

    const id = `attempt_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const isCorrect = correct ? 1 : 0;
    const pts = isCorrect ? (parseInt(points_gained, 10) || 0) : 0;

    // 1. Inserir a tentativa no histórico
    await db.execute({
      sql: `INSERT INTO user_attempts (id, user_id, operation, question, correct, points_gained)
            VALUES (?, ?, ?, ?, ?, ?)`,
      args: [id, user_id, operation, question, isCorrect, pts]
    });

    // 2. Se a resposta foi correta e há pontos ganhos, atualiza os pontos do usuário
    if (isCorrect && pts > 0) {
      await db.execute({
        sql: `UPDATE users SET points = points + ? WHERE id = ?`,
        args: [pts, user_id]
      });
    }

    return NextResponse.json({ 
      success: true, 
      attempt_id: id, 
      points_gained: pts 
    });
  } catch (error) {
    console.error('[API Attempts POST Error]', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
