import { NextRequest, NextResponse } from 'next/server';
import { db, initializeDatabase } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    await initializeDatabase();
    const body = await request.json();
    const { pin } = body;

    if (!pin) {
      return NextResponse.json({ error: 'PIN é obrigatório' }, { status: 400 });
    }

    const pinRes = await db.execute({
      sql: `SELECT pin FROM users WHERE id = 'pais'`,
      args: []
    });

    if (pinRes.rows.length === 0) {
      return NextResponse.json({ error: 'Perfil dos pais não encontrado' }, { status: 404 });
    }

    const correctPin = pinRes.rows[0].pin;

    if (correctPin === pin) {
      return NextResponse.json({ success: true });
    } else {
      return NextResponse.json({ success: false, error: 'PIN incorreto' }, { status: 401 });
    }
  } catch (error) {
    console.error('[API PIN Error]', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
