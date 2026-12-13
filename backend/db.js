import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { parseProgressRow } from './auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_DB_DIR = path.join(__dirname, 'data');

const pgPools = new Map();
const pgInitPromises = new Map();

function getPostgresConnectionString(explicit) {
  return (
    explicit ||
    process.env.POSTGRES_URL ||
    process.env.DATABASE_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    ''
  ).trim();
}

function shouldUseSsl(connStr) {
  if (process.env.PGSSLMODE === 'disable') return false;
  return !/localhost|127\.0\.0\.1/i.test(connStr);
}

async function createPostgresAdapter(connectionString) {
  let pool = pgPools.get(connectionString);
  if (!pool) {
    pool = new pg.Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 10000,
      ssl: shouldUseSsl(connectionString) ? { rejectUnauthorized: false } : false,
    });
    pgPools.set(connectionString, pool);
  }

  let initPromise = pgInitPromises.get(connectionString);
  if (!initPromise) {
    initPromise = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS auth_users (
          id SERIAL PRIMARY KEY,
          name TEXT NOT NULL,
          username TEXT NOT NULL UNIQUE,
          email TEXT NOT NULL UNIQUE,
          password_hash TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS sessions (
          id SERIAL PRIMARY KEY,
          user_id INTEGER NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
          token_hash TEXT NOT NULL UNIQUE,
          expires_at TIMESTAMPTZ NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS password_resets (
          id SERIAL PRIMARY KEY,
          user_id INTEGER NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
          code_hash TEXT NOT NULL,
          expires_at TIMESTAMPTZ NOT NULL,
          used INTEGER NOT NULL DEFAULT 0,
          attempts INTEGER NOT NULL DEFAULT 0,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS user_progress (
          user_id INTEGER PRIMARY KEY REFERENCES auth_users(id) ON DELETE CASCADE,
          completed_ids TEXT NOT NULL DEFAULT '[]',
          solved_question_ids TEXT NOT NULL DEFAULT '[]',
          saved_answers TEXT NOT NULL DEFAULT '{}',
          recent_ids TEXT NOT NULL DEFAULT '[]',
          important_ids TEXT NOT NULL DEFAULT '[]',
          xp_penalty INTEGER NOT NULL DEFAULT 0,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        ALTER TABLE user_progress ADD COLUMN IF NOT EXISTS saved_answers TEXT NOT NULL DEFAULT '{}';
        ALTER TABLE user_progress ADD COLUMN IF NOT EXISTS recent_ids TEXT NOT NULL DEFAULT '[]';
        ALTER TABLE user_progress ADD COLUMN IF NOT EXISTS important_ids TEXT NOT NULL DEFAULT '[]';
        ALTER TABLE user_progress ADD COLUMN IF NOT EXISTS xp_penalty INTEGER NOT NULL DEFAULT 0;
      `);
    })();
    pgInitPromises.set(connectionString, initPromise);
  }
  await initPromise;

  return {
    driver: 'postgres',

    async getUserByEmail(email) {
      const { rows } = await pool.query('SELECT * FROM auth_users WHERE email = $1 LIMIT 1', [email]);
      return rows[0] || null;
    },

    async getUserByUsername(username) {
      const { rows } = await pool.query('SELECT * FROM auth_users WHERE username = $1 LIMIT 1', [username]);
      return rows[0] || null;
    },

    async getUserByIdentifier(identifier) {
      const { rows } = await pool.query(
        'SELECT * FROM auth_users WHERE email = $1 OR username = $1 LIMIT 1',
        [identifier]
      );
      return rows[0] || null;
    },

    async createUser({ name, username, email, passwordHash }) {
      const { rows } = await pool.query(
        'INSERT INTO auth_users (name, username, email, password_hash) VALUES ($1, $2, $3, $4) RETURNING *',
        [name, username, email, passwordHash]
      );
      return rows[0];
    },

    async updateUserPassword(userId, passwordHash) {
      await pool.query(
        'UPDATE auth_users SET password_hash = $1, updated_at = NOW() WHERE id = $2',
        [passwordHash, userId]
      );
    },

    async createSession(userId, tokenHash, expiresAt) {
      await pool.query(
        'INSERT INTO sessions (user_id, token_hash, expires_at) VALUES ($1, $2, $3)',
        [userId, tokenHash, expiresAt]
      );
    },

    async getSessionWithUser(tokenHash) {
      const { rows } = await pool.query(
        `SELECT s.id AS session_id, s.expires_at, u.*
         FROM sessions s
         JOIN auth_users u ON u.id = s.user_id
         WHERE s.token_hash = $1
         LIMIT 1`,
        [tokenHash]
      );
      return rows[0] || null;
    },

    async deleteSessionById(sessionId) {
      await pool.query('DELETE FROM sessions WHERE id = $1', [sessionId]);
    },

    async deleteUserSessions(userId) {
      await pool.query('DELETE FROM sessions WHERE user_id = $1', [userId]);
    },

    async invalidateActiveResetCodes(userId) {
      await pool.query('UPDATE password_resets SET used = 1 WHERE user_id = $1 AND used = 0', [userId]);
    },

    async createPasswordReset(userId, codeHash, expiresAt) {
      await pool.query(
        'INSERT INTO password_resets (user_id, code_hash, expires_at) VALUES ($1, $2, $3)',
        [userId, codeHash, expiresAt]
      );
    },

    async getLatestActiveResetCode(userId) {
      const { rows } = await pool.query(
        `SELECT * FROM password_resets
         WHERE user_id = $1 AND used = 0
         ORDER BY id DESC LIMIT 1`,
        [userId]
      );
      return rows[0] || null;
    },

    async markResetUsed(resetId) {
      await pool.query('UPDATE password_resets SET used = 1 WHERE id = $1', [resetId]);
    },

    async incrementResetAttempts(resetId) {
      await pool.query('UPDATE password_resets SET attempts = attempts + 1 WHERE id = $1', [resetId]);
    },

    async getUserProgress(userId) {
      const { rows } = await pool.query(
        `SELECT completed_ids, solved_question_ids, saved_answers, recent_ids, important_ids, xp_penalty
         FROM user_progress WHERE user_id = $1`,
        [userId]
      );
      return parseProgressRow(rows[0]);
    },

    async saveUserProgress(userId, progress) {
      await pool.query(
        `INSERT INTO user_progress (user_id, completed_ids, solved_question_ids, saved_answers, recent_ids, important_ids, xp_penalty, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
         ON CONFLICT (user_id) DO UPDATE SET
           completed_ids = EXCLUDED.completed_ids,
           solved_question_ids = EXCLUDED.solved_question_ids,
           saved_answers = EXCLUDED.saved_answers,
           recent_ids = EXCLUDED.recent_ids,
           important_ids = EXCLUDED.important_ids,
           xp_penalty = EXCLUDED.xp_penalty,
           updated_at = NOW()`,
        [
          userId,
          JSON.stringify(progress.completedIds),
          JSON.stringify(progress.solvedQuestionIds),
          JSON.stringify(progress.savedAnswers),
          JSON.stringify(progress.recentQuestionIds),
          JSON.stringify(progress.importantQuestionIds),
          progress.xpPenalty,
        ]
      );
      return progress;
    },

    async close() {
      // Keep pooled connections reusable across serverless requests
    },
  };
}

/**
 * Opens (and initializes if needed) the persistent local SQLite database for auth and progress.
 */
export async function createAuthDatabase(
  dbPath = process.env.SQLFLIX_DB_PATH || path.join(DEFAULT_DB_DIR, 'sqlflix.db')
) {
  const { DatabaseSync } = await import('node:sqlite');
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS auth_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      username TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS password_resets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
      code_hash TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      used INTEGER NOT NULL DEFAULT 0,
      attempts INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS user_progress (
      user_id INTEGER PRIMARY KEY REFERENCES auth_users(id) ON DELETE CASCADE,
      completed_ids TEXT NOT NULL DEFAULT '[]',
      solved_question_ids TEXT NOT NULL DEFAULT '[]',
      saved_answers TEXT NOT NULL DEFAULT '{}',
      recent_ids TEXT NOT NULL DEFAULT '[]',
      important_ids TEXT NOT NULL DEFAULT '[]',
      xp_penalty INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const cols = db.prepare('PRAGMA table_info(user_progress)').all().map((c) => c.name);
  if (!cols.includes('saved_answers')) {
    db.exec("ALTER TABLE user_progress ADD COLUMN saved_answers TEXT NOT NULL DEFAULT '{}'");
  }
  if (!cols.includes('recent_ids')) {
    db.exec("ALTER TABLE user_progress ADD COLUMN recent_ids TEXT NOT NULL DEFAULT '[]'");
  }
  if (!cols.includes('important_ids')) {
    db.exec("ALTER TABLE user_progress ADD COLUMN important_ids TEXT NOT NULL DEFAULT '[]'");
  }
  if (!cols.includes('xp_penalty')) {
    db.exec('ALTER TABLE user_progress ADD COLUMN xp_penalty INTEGER NOT NULL DEFAULT 0');
  }

  return db;
}

async function createSqliteAdapter(dbPath) {
  const db = await createAuthDatabase(dbPath);
  return {
    driver: 'sqlite',
    rawDb: db,

    async getUserByEmail(email) {
      return db.prepare('SELECT * FROM auth_users WHERE email = ?').get(email) || null;
    },

    async getUserByUsername(username) {
      return db.prepare('SELECT * FROM auth_users WHERE username = ?').get(username) || null;
    },

    async getUserByIdentifier(identifier) {
      return (
        db.prepare('SELECT * FROM auth_users WHERE email = ? OR username = ?').get(identifier, identifier) ||
        null
      );
    },

    async createUser({ name, username, email, passwordHash }) {
      const res = db
        .prepare('INSERT INTO auth_users (name, username, email, password_hash) VALUES (?, ?, ?, ?)')
        .run(name, username, email, passwordHash);
      return db.prepare('SELECT * FROM auth_users WHERE id = ?').get(Number(res.lastInsertRowid));
    },

    async updateUserPassword(userId, passwordHash) {
      db.prepare("UPDATE auth_users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?").run(
        passwordHash,
        userId
      );
    },

    async createSession(userId, tokenHash, expiresAt) {
      db.prepare('INSERT INTO sessions (user_id, token_hash, expires_at) VALUES (?, ?, ?)').run(
        userId,
        tokenHash,
        expiresAt
      );
    },

    async getSessionWithUser(tokenHash) {
      return (
        db
          .prepare(
            `SELECT s.id AS session_id, s.expires_at, u.*
             FROM sessions s
             JOIN auth_users u ON u.id = s.user_id
             WHERE s.token_hash = ?`
          )
          .get(tokenHash) || null
      );
    },

    async deleteSessionById(sessionId) {
      db.prepare('DELETE FROM sessions WHERE id = ?').run(sessionId);
    },

    async deleteUserSessions(userId) {
      db.prepare('DELETE FROM sessions WHERE user_id = ?').run(userId);
    },

    async invalidateActiveResetCodes(userId) {
      db.prepare('UPDATE password_resets SET used = 1 WHERE user_id = ? AND used = 0').run(userId);
    },

    async createPasswordReset(userId, codeHash, expiresAt) {
      db.prepare('INSERT INTO password_resets (user_id, code_hash, expires_at) VALUES (?, ?, ?)').run(
        userId,
        codeHash,
        expiresAt
      );
    },

    async getLatestActiveResetCode(userId) {
      return (
        db
          .prepare(
            `SELECT * FROM password_resets
             WHERE user_id = ? AND used = 0
             ORDER BY id DESC LIMIT 1`
          )
          .get(userId) || null
      );
    },

    async markResetUsed(resetId) {
      db.prepare('UPDATE password_resets SET used = 1 WHERE id = ?').run(resetId);
    },

    async incrementResetAttempts(resetId) {
      db.prepare('UPDATE password_resets SET attempts = attempts + 1 WHERE id = ?').run(resetId);
    },

    async getUserProgress(userId) {
      const row = db
        .prepare(
          'SELECT completed_ids, solved_question_ids, saved_answers, recent_ids, important_ids, xp_penalty FROM user_progress WHERE user_id = ?'
        )
        .get(userId);
      return parseProgressRow(row);
    },

    async saveUserProgress(userId, progress) {
      db.prepare(
        `INSERT INTO user_progress (user_id, completed_ids, solved_question_ids, saved_answers, recent_ids, important_ids, xp_penalty, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))
         ON CONFLICT(user_id) DO UPDATE SET
           completed_ids = excluded.completed_ids,
           solved_question_ids = excluded.solved_question_ids,
           saved_answers = excluded.saved_answers,
           recent_ids = excluded.recent_ids,
           important_ids = excluded.important_ids,
           xp_penalty = excluded.xp_penalty,
           updated_at = datetime('now')`
      ).run(
        userId,
        JSON.stringify(progress.completedIds),
        JSON.stringify(progress.solvedQuestionIds),
        JSON.stringify(progress.savedAnswers),
        JSON.stringify(progress.recentQuestionIds),
        JSON.stringify(progress.importantQuestionIds),
        progress.xpPenalty
      );
      return progress;
    },

    async close() {
      try {
        db.close();
      } catch {
        // ignore close error
      }
    },
  };
}

/**
 * Returns a persistent database adapter: Postgres (Neon/Vercel/Supabase) when configured,
 * otherwise local SQLite file (in local dev). Rejects ephemeral storage on Vercel.
 */
export async function getDatabaseAdapter({ dbPath, connectionString } = {}) {
  if (dbPath) {
    return createSqliteAdapter(dbPath);
  }
  const pgUrl = getPostgresConnectionString(connectionString);
  if (pgUrl) {
    return createPostgresAdapter(pgUrl);
  }
  if (process.env.VERCEL === '1') {
    throw new Error(
      'PERSISTENT_DB_MISSING: Add a Postgres database (e.g. Neon Postgres in Vercel Storage) so POSTGRES_URL / DATABASE_URL is configured.'
    );
  }
  return createSqliteAdapter();
}
