import { createAuthDatabase, getDatabaseAdapter } from './db.js';
import { parseProgressRow } from './auth.js';

const connStr = (
  process.env.POSTGRES_URL ||
  process.env.DATABASE_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  ''
).trim();

if (!connStr) {
  console.error('Missing POSTGRES_URL or DATABASE_URL environment variable.');
  process.exit(1);
}

const sqlite = await createAuthDatabase();
const pgAdapter = await getDatabaseAdapter({ connectionString: connStr });

const users = sqlite.prepare('SELECT * FROM auth_users ORDER BY id ASC').all();
let migratedUsers = 0;

for (const u of users) {
  let targetUser = await pgAdapter.getUserByEmail(u.email);
  if (!targetUser) {
    targetUser = await pgAdapter.createUser({
      name: u.name,
      username: u.username,
      email: u.email,
      passwordHash: u.password_hash,
    });
    migratedUsers++;
  }

  const progRow = sqlite
    .prepare(
      'SELECT completed_ids, solved_question_ids, saved_answers, recent_ids, important_ids, xp_penalty FROM user_progress WHERE user_id = ?'
    )
    .get(u.id);
  if (progRow) {
    await pgAdapter.saveUserProgress(targetUser.id, parseProgressRow(progRow));
  }
}

sqlite.close();
console.log(`Migration complete! Processed ${users.length} local user(s), created ${migratedUsers} new user(s) in Postgres.`);
process.exit(0);
