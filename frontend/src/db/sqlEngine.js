import initSqlJs from 'sql.js';
import { SEED_SQL } from './seedData.js';

let sqlModulePromise = null;

const SQL_KEYWORDS = new Set([
  'SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'NOT', 'IN', 'IS', 'NULL', 'BETWEEN', 'LIKE', 'ESCAPE',
  'DISTINCT', 'ORDER', 'BY', 'ASC', 'DESC', 'LIMIT', 'OFFSET', 'GROUP', 'HAVING', 'AS',
  'JOIN', 'INNER', 'LEFT', 'RIGHT', 'FULL', 'OUTER', 'CROSS', 'ON', 'USING',
  'UNION', 'INTERSECT', 'EXCEPT', 'ALL', 'EXISTS',
  'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'CAST',
  'WITH', 'RECURSIVE', 'OVER', 'PARTITION', 'ROWS', 'RANGE', 'PRECEDING', 'FOLLOWING', 'UNBOUNDED', 'CURRENT', 'ROW',
  'CREATE', 'TABLE', 'VIEW', 'INDEX', 'TRIGGER', 'DROP', 'ALTER', 'ADD', 'COLUMN', 'IF',
  'PRIMARY', 'KEY', 'FOREIGN', 'REFERENCES', 'UNIQUE', 'CHECK', 'DEFAULT', 'AUTOINCREMENT',
  'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'REPLACE', 'CONFLICT', 'DO', 'NOTHING',
  'BEGIN', 'COMMIT', 'ROLLBACK', 'SAVEPOINT', 'RELEASE', 'TRANSACTION', 'AFTER', 'BEFORE', 'FOR', 'EACH',
  'INTEGER', 'TEXT', 'REAL', 'NUMERIC', 'BLOB', 'EXPLAIN', 'QUERY', 'PRAGMA', 'TRUE', 'FALSE',
  'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'ROUND', 'COALESCE', 'NULLIF', 'UPPER', 'LOWER', 'LENGTH', 'SUBSTR', 'ABS',
  'ROW_NUMBER', 'RANK', 'DENSE_RANK', 'NTILE', 'LAG', 'LEAD', 'FIRST_VALUE', 'LAST_VALUE', 'GROUP_CONCAT',
]);

/**
 * Finds SQL keywords written in lowercase or mixed case outside string literals,
 * double-quoted identifiers, dot-prefixed column references, and comments.
 */
export function findNonUppercaseSqlKeywords(sql) {
  const cleaned = String(sql || '')
    .replace(/'(?:''|[^'])*'/g, ' ')
    .replace(/"(?:""|[^"])*"/g, ' ')
    .replace(/--[^\n]*/g, ' ')
    .replace(/\/\*[\s\S]*?\*\//g, ' ');

  const bad = [];
  const seen = new Set();
  const re = /(^|[^.\w$])([a-zA-Z_][a-zA-Z0-9_]*)\b/g;
  for (const m of cleaned.matchAll(re)) {
    const word = m[2];
    const up = word.toUpperCase();
    if (SQL_KEYWORDS.has(up) && word !== up && !seen.has(word)) {
      seen.add(word);
      bad.push(word);
    }
  }

  // Check EXPLAIN QUERY PLAN separately because "plan" is also a table column in subscriptions
  for (const m of cleaned.matchAll(/\bexplain\s+query\s+(plan)\b/gi)) {
    const planWord = m[1];
    if (planWord !== 'PLAN' && !seen.has(planWord)) {
      seen.add(planWord);
      bad.push(planWord);
    }
  }

  return bad;
}

export function validateUppercaseSqlKeywords(sql) {
  const bad = findNonUppercaseSqlKeywords(sql);
  if (bad.length === 0) return null;
  const suggestions = bad.map((w) => `${w} → ${w.toUpperCase()}`).join(', ');
  return `SQL keywords must be in CAPITAL letters (UPPERCASE). Please capitalize: ${suggestions}`;
}

export async function getSqlModule() {
  if (!sqlModulePromise) {
    const loader = typeof initSqlJs === 'function' ? initSqlJs : initSqlJs.default;
    sqlModulePromise = loader({
      locateFile: (file) => `/${file}`,
    });
  }
  return sqlModulePromise;
}

export async function createSeededDatabase() {
  const SQL = await getSqlModule();
  const db = new SQL.Database();
  db.run(SEED_SQL);
  return db;
}

export function executeQuery(db, sql) {
  const start = performance.now();
  try {
    const trimmed = sql.trim();
    if (!trimmed) {
      return {
        columns: [],
        rows: [],
        rowCount: 0,
        durationMs: 0,
        error: 'Write a SQL query first, then press Run (Ctrl+Enter).',
      };
    }

    const keywordCaseError = validateUppercaseSqlKeywords(trimmed);
    if (keywordCaseError) {
      return {
        columns: [],
        rows: [],
        rowCount: 0,
        durationMs: 0,
        error: keywordCaseError,
      };
    }

    const results = db.exec(trimmed);
    const durationMs = Math.max(0.1, +(performance.now() - start).toFixed(2));
    const changes = db.getRowsModified();

    if (!results || results.length === 0) {
      return {
        columns: [],
        rows: [],
        rowCount: 0,
        changes,
        durationMs,
        message: changes > 0
          ? `Query executed successfully. ${changes} row(s) affected.`
          : 'Statement executed successfully (0 rows returned).',
        error: null,
      };
    }

    const lastResult = results[results.length - 1];
    return {
      columns: lastResult.columns,
      rows: lastResult.values,
      rowCount: lastResult.values.length,
      changes,
      durationMs,
      allResults: results,
      error: null,
    };
  } catch (err) {
    return {
      columns: [],
      rows: [],
      rowCount: 0,
      durationMs: +(performance.now() - start).toFixed(2),
      error: err?.message || String(err),
    };
  }
}

export function getSchemaSnapshot(db) {
  try {
    const tablesRes = db.exec(`
      SELECT name, type
      FROM sqlite_master
      WHERE type IN ('table', 'view') AND name NOT LIKE 'sqlite_%'
      ORDER BY type, name;
    `);
    if (!tablesRes.length) return [];

    return tablesRes[0].values.map(([name, type]) => {
      const safeName = `"${String(name).replace(/"/g, '""')}"`;
      const colsRes = db.exec(`PRAGMA table_info(${safeName});`);
      const countRes = db.exec(`SELECT COUNT(*) FROM ${safeName};`);
      const columns = colsRes.length
        ? colsRes[0].values.map((c) => ({
            name: c[1],
            type: c[2] || 'TEXT',
            notnull: Boolean(c[3]),
            pk: Boolean(c[5]),
          }))
        : [];
      const rowCount = countRes.length ? countRes[0].values[0][0] : 0;
      return { name, type, columns, rowCount };
    });
  } catch {
    return [];
  }
}

function normalizeCell(val) {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'number') {
    return Number.isInteger(val) ? String(val) : val.toFixed(2);
  }
  return String(val).trim();
}

function normalizeRows(rows, ordered) {
  const mapped = rows.map((r) => r.map(normalizeCell));
  if (ordered) return mapped;
  return [...mapped].sort((a, b) => a.join('|').localeCompare(b.join('|')));
}

export async function verifyChallenge(userSql, challenge) {
  const userDb = await createSeededDatabase();
  const expectedDb = await createSeededDatabase();

  try {
    const userRun = executeQuery(userDb, userSql);
    if (userRun.error) {
      return { passed: false, reason: `SQL Error: ${userRun.error}`, userResult: userRun };
    }

    // For DDL/DML/Transaction challenges that mutate DB and check via verifySql
    if (challenge.verifySql) {
      const expectedRun = executeQuery(expectedDb, challenge.solutionSql);
      if (expectedRun.error) {
        return { passed: false, reason: 'Internal verification error.', userResult: userRun };
      }

      const userCheck = executeQuery(userDb, challenge.verifySql);
      const expectedCheck = executeQuery(expectedDb, challenge.verifySql);

      if (userCheck.error) {
        return {
          passed: false,
          reason: `Verification check failed: ${userCheck.error}`,
          userResult: userRun,
        };
      }

      const normUser = normalizeRows(userCheck.rows, Boolean(challenge.ordered));
      const normExp = normalizeRows(expectedCheck.rows, Boolean(challenge.ordered));

      const match = JSON.stringify(normUser) === JSON.stringify(normExp);
      if (!match) {
        return {
          passed: false,
          reason: `Database state didn't match expected outcome yet. Expected ${normExp.length} verification row(s), got ${normUser.length}.`,
          userResult: userRun,
        };
      }

      if (challenge.requiredPattern) {
        const regex = new RegExp(challenge.requiredPattern, 'i');
        if (!regex.test(userSql)) {
          return {
            passed: false,
            reason: challenge.patternHint || 'Your query produced the right state, but try using the lesson keyword!',
            userResult: userRun,
          };
        }
      }

      return { passed: true, reason: 'Mission accomplished! Exact database state verified.', userResult: userRun };
    }

    // Standard SELECT / query verification
    const expectedRun = executeQuery(expectedDb, challenge.solutionSql);

    if (challenge.requiredPattern) {
      const regex = new RegExp(challenge.requiredPattern, 'i');
      if (!regex.test(userSql)) {
        return {
          passed: false,
          reason: challenge.patternHint || 'Make sure your query uses the SQL feature taught in this episode.',
          userResult: userRun,
        };
      }
    }

    if (userRun.columns.length !== expectedRun.columns.length) {
      return {
        passed: false,
        reason: `Expected ${expectedRun.columns.length} column(s) (${expectedRun.columns.join(', ')}), but got ${userRun.columns.length} (${userRun.columns.join(', ') || 'none'}).`,
        userResult: userRun,
      };
    }

    if (userRun.rows.length !== expectedRun.rows.length) {
      return {
        passed: false,
        reason: `Expected ${expectedRun.rows.length} row(s), but your query returned ${userRun.rows.length} row(s).`,
        userResult: userRun,
      };
    }

    const normUser = normalizeRows(userRun.rows, Boolean(challenge.ordered));
    const normExp = normalizeRows(expectedRun.rows, Boolean(challenge.ordered));

    if (JSON.stringify(normUser) !== JSON.stringify(normExp)) {
      return {
        passed: false,
        reason: challenge.ordered
          ? 'Row values or sort order do not match the expected result. Check your ORDER BY and filters!'
          : 'Row values do not match the expected output. Double-check your conditions or expressions.',
        userResult: userRun,
      };
    }

    return {
      passed: true,
      reason: `Perfect query! Matched all ${expectedRun.rows.length} row(s) in ${userRun.durationMs}ms.`,
      userResult: userRun,
    };
  } finally {
    userDb.close();
    expectedDb.close();
  }
}
