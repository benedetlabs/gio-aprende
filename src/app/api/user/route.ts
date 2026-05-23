import { NextResponse } from 'next/server';
import { db, initializeDatabase } from '@/lib/db';

export async function GET() {
  try {
    await initializeDatabase();
    
    const userRes = await db.execute({
      sql: `SELECT id, name, role, points FROM users WHERE id = 'giovanna'`,
      args: []
    });
    
    if (userRes.rows.length === 0) {
      return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 });
    }
    
    const robuxRateRes = await db.execute({
      sql: `SELECT value FROM config WHERE key = 'robux_rate'`,
      args: []
    });
    
    const rate = robuxRateRes.rows.length > 0 ? parseInt(robuxRateRes.rows[0].value as string, 10) : 100;
    const user = userRes.rows[0];
    
    return NextResponse.json({
      id: user.id,
      name: user.name,
      role: user.role,
      points: Number(user.points),
      robux_rate: rate,
      robux_amount: Math.floor(Number(user.points) / rate)
    });
  } catch (error) {
    console.error('[API User Error]', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
