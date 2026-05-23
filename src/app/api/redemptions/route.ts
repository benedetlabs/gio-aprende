import { NextRequest, NextResponse } from 'next/server';
import { db, initializeDatabase } from '@/lib/db';

export async function GET() {
  try {
    await initializeDatabase();
    
    const redemptionsRes = await db.execute(`
      SELECT * FROM robux_redemptions 
      ORDER BY created_at DESC
    `);
    
    return NextResponse.json(redemptionsRes.rows);
  } catch (error) {
    console.error('[API Redemptions GET Error]', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await initializeDatabase();
    const body = await request.json();
    const { user_id, points_spent, robux_amount } = body;

    if (!user_id || !points_spent || !robux_amount) {
      return NextResponse.json({ error: 'Parâmetros incompletos' }, { status: 400 });
    }

    const ptsSpent = parseInt(points_spent, 10);
    const robuxAmt = parseInt(robux_amount, 10);

    if (isNaN(ptsSpent) || ptsSpent <= 0 || isNaN(robuxAmt) || robuxAmt <= 0) {
      return NextResponse.json({ error: 'Valores inválidos' }, { status: 400 });
    }

    // 1. Verificar se o usuário tem pontos suficientes
    const userRes = await db.execute({
      sql: `SELECT points FROM users WHERE id = ?`,
      args: [user_id]
    });

    if (userRes.rows.length === 0) {
      return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 });
    }

    const currentPoints = Number(userRes.rows[0].points);
    if (currentPoints < ptsSpent) {
      return NextResponse.json({ error: 'Pontos insuficientes para realizar o resgate' }, { status: 400 });
    }

    const redemptionId = `redemption_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

    // 2. Deduzir pontos do usuário no banco de dados
    await db.execute({
      sql: `UPDATE users SET points = points - ? WHERE id = ?`,
      args: [ptsSpent, user_id]
    });

    // 3. Criar registro de resgate com status 'pending'
    await db.execute({
      sql: `INSERT INTO robux_redemptions (id, user_id, points_spent, robux_amount, status)
            VALUES (?, ?, ?, ?, 'pending')`,
      args: [redemptionId, user_id, ptsSpent, robuxAmt]
    });

    return NextResponse.json({ 
      success: true, 
      redemption_id: redemptionId, 
      points_remaining: currentPoints - ptsSpent 
    });
  } catch (error) {
    console.error('[API Redemptions POST Error]', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    await initializeDatabase();
    const body = await request.json();
    const { redemption_id, status } = body;

    if (!redemption_id || !status) {
      return NextResponse.json({ error: 'Parâmetros incompletos' }, { status: 400 });
    }

    const allowedStatus = ['pending', 'approved', 'delivered'];
    if (!allowedStatus.includes(status)) {
      return NextResponse.json({ error: 'Status inválido' }, { status: 400 });
    }

    const nowStr = status === 'delivered' ? new Date().toISOString() : null;

    if (status === 'delivered') {
      await db.execute({
        sql: `UPDATE robux_redemptions SET status = ?, resolved_at = ? WHERE id = ?`,
        args: [status, nowStr, redemption_id]
      });
    } else {
      await db.execute({
        sql: `UPDATE robux_redemptions SET status = ? WHERE id = ?`,
        args: [status, redemption_id]
      });
    }

    return NextResponse.json({ success: true, status });
  } catch (error) {
    console.error('[API Redemptions PUT Error]', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
