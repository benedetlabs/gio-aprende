import { NextRequest, NextResponse } from 'next/server';
import { db, initializeDatabase } from '@/lib/db';

export async function GET() {
  try {
    await initializeDatabase();
    const result = await db.execute(`
      SELECT * FROM custom_questions ORDER BY created_at DESC
    `);
    
    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('[API Manage Questions GET Error]', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await initializeDatabase();
    const body = await request.json();
    const { question, correct_answer, option_a, option_b, option_c, option_d, points_reward } = body;

    if (!question || !correct_answer || !option_a || !option_b || !option_c || !option_d) {
      return NextResponse.json({ error: 'Todos os campos são obrigatórios' }, { status: 400 });
    }

    const id = `custom_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const pts = parseInt(points_reward, 10) || 15;

    await db.execute({
      sql: `INSERT INTO custom_questions (id, question, correct_answer, option_a, option_b, option_c, option_d, points_reward, operation) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'custom')`,
      args: [id, question, correct_answer, option_a, option_b, option_c, option_d, pts]
    });

    return NextResponse.json({ 
      success: true, 
      question: { id, question, correct_answer, option_a, option_b, option_c, option_d, points_reward: pts, operation: 'custom' } 
    });
  } catch (error) {
    console.error('[API Manage Questions POST Error]', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await initializeDatabase();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'ID da questão é obrigatório' }, { status: 400 });
    }

    await db.execute({
      sql: `DELETE FROM custom_questions WHERE id = ?`,
      args: [id]
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[API Manage Questions DELETE Error]', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
