import { NextRequest, NextResponse } from 'next/server';
import { db, initializeDatabase } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    await initializeDatabase();
    const body = await request.json();
    const { rate } = body;

    const rateNum = parseInt(rate, 10);
    if (isNaN(rateNum) || rateNum <= 0) {
      return NextResponse.json({ error: 'Taxa inválida. Deve ser um número maior que zero.' }, { status: 400 });
    }

    await db.execute({
      sql: `UPDATE config SET value = ? WHERE key = 'robux_rate'`,
      args: [rateNum.toString()]
    });

    return NextResponse.json({ success: true, rate: rateNum });
  } catch (error) {
    console.error('[API Rate Error]', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
