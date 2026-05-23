import { createClient } from '@libsql/client';

const url = process.env.TURSO_DATABASE_URL || 'file:local.db';
const authToken = process.env.TURSO_AUTH_TOKEN || undefined;

console.log(`[Database] Inicializando banco de dados em: ${url}`);

export const db = createClient({
  url,
  authToken,
});

let isInitialized = false;

/**
 * Inicializa o banco de dados criando as tabelas necessárias e inserindo dados iniciais (seed)
 */
export async function initializeDatabase() {
  if (isInitialized) return;

  try {
    // 1. Tabela de Configurações
    await db.execute(`
      CREATE TABLE IF NOT EXISTS config (
        key TEXT PRIMARY KEY,
        value TEXT
      )
    `);

    // 2. Tabela de Usuários (Giovanna e Pais)
    await db.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        role TEXT NOT NULL, -- 'student' | 'parent'
        points INTEGER DEFAULT 0,
        pin TEXT, -- PIN de segurança dos pais
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 3. Questões Customizadas criadas pelo papai
    await db.execute(`
      CREATE TABLE IF NOT EXISTS custom_questions (
        id TEXT PRIMARY KEY,
        question TEXT NOT NULL,
        correct_answer TEXT NOT NULL,
        option_a TEXT NOT NULL,
        option_b TEXT NOT NULL,
        option_c TEXT NOT NULL,
        option_d TEXT NOT NULL,
        points_reward INTEGER DEFAULT 15,
        operation TEXT DEFAULT 'custom',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 4. Histórico de tentativas da Giovanna (para relatórios de dificuldade)
    await db.execute(`
      CREATE TABLE IF NOT EXISTS user_attempts (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        operation TEXT NOT NULL, -- 'soma' | 'subtracao' | 'multiplicacao' | 'divisao' | 'custom'
        question TEXT NOT NULL,
        correct INTEGER NOT NULL, -- 0 para erro, 1 para acerto
        points_gained INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 5. Solicitações de Resgate de Robux
    await db.execute(`
      CREATE TABLE IF NOT EXISTS robux_redemptions (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        points_spent INTEGER NOT NULL,
        robux_amount INTEGER NOT NULL,
        status TEXT NOT NULL, -- 'pending' | 'approved' | 'delivered'
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        resolved_at DATETIME
      )
    `);

    // --- SEED DE DADOS INICIAIS ---

    // Configuração da taxa padrão: 100 pontos = 1 Robux
    await db.execute({
      sql: `INSERT OR IGNORE INTO config (key, value) VALUES ('robux_rate', '100')`,
      args: []
    });

    // Perfil da Giovanna (Estudante)
    await db.execute({
      sql: `INSERT OR IGNORE INTO users (id, name, role, points) VALUES ('giovanna', 'Giovanna', 'student', 0)`,
      args: []
    });

    // Perfil dos Pais (Papai Leonardo) - PIN padrão: 1234
    await db.execute({
      sql: `INSERT OR IGNORE INTO users (id, name, role, pin) VALUES ('pais', 'Leonardo', 'parent', '1234')`,
      args: []
    });

    isInitialized = true;
    console.log('[Database] Tabelas do banco de dados verificadas e prontas!');
  } catch (error) {
    console.error('[Database Error] Erro ao inicializar o banco de dados:', error);
    throw error;
  }
}
