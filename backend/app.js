import { getDatabaseAdapter } from './db.js';
import {
  generateResetCode,
  generateSessionToken,
  hashPassword,
  hashResetCode,
  normalizeEmail,
  sanitizeUser,
  sha256,
  validateSignupInput,
  verifyPassword,
} from './auth.js';

export function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

function readJsonBody(req) {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      const trimmed = req.body.trim();
      if (!trimmed) return Promise.resolve({});
      try {
        return Promise.resolve(JSON.parse(trimmed));
      } catch {
        return Promise.reject(new Error('INVALID_JSON'));
      }
    }
    return Promise.resolve(req.body || {});
  }

  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 1024 * 1024) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

function mergeUniqueIds(a = [], b = []) {
  return Array.from(new Set([...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])]));
}

function sanitizeSavedAnswers(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out = {};
  for (const [k, val] of Object.entries(raw)) {
    if (!k) continue;
    if (typeof val === 'string') {
      out[k] = { sql: val, status: 'attempted', updatedAt: new Date().toISOString() };
    } else if (val && typeof val === 'object' && typeof val.sql === 'string') {
      const entry = {
        sql: val.sql,
        status: val.status === 'solved' ? 'solved' : 'attempted',
        updatedAt: typeof val.updatedAt === 'string' ? val.updatedAt : new Date().toISOString(),
      };
      if (typeof val.solvedSql === 'string' && val.solvedSql.trim()) {
        entry.solvedSql = val.solvedSql;
      }
      out[k] = entry;
    }
  }
  return out;
}

function mergeSavedAnswers(existing = {}, incoming = {}) {
  const cleanExisting = sanitizeSavedAnswers(existing);
  const cleanIncoming = sanitizeSavedAnswers(incoming);
  const merged = { ...cleanExisting };
  for (const [id, item] of Object.entries(cleanIncoming)) {
    const prev = merged[id];
    const keptSolvedSql = item.solvedSql || prev?.solvedSql;
    if (!prev || String(item.updatedAt) >= String(prev.updatedAt)) {
      merged[id] = {
        ...item,
        status: item.status === 'solved' || prev?.status === 'solved' ? 'solved' : 'attempted',
        ...(keptSolvedSql ? { solvedSql: keptSolvedSql } : {}),
      };
    } else if (keptSolvedSql && !prev.solvedSql) {
      merged[id] = { ...prev, solvedSql: keptSolvedSql };
    }
  }
  return merged;
}

function normalizeProgressInput({
  completedIds,
  solvedQuestionIds,
  savedAnswers,
  recentQuestionIds,
  importantQuestionIds,
  xpPenalty,
} = {}) {
  return {
    completedIds: Array.from(new Set(Array.isArray(completedIds) ? completedIds : [])),
    solvedQuestionIds: Array.from(new Set(Array.isArray(solvedQuestionIds) ? solvedQuestionIds : [])),
    savedAnswers: sanitizeSavedAnswers(savedAnswers),
    recentQuestionIds: Array.from(
      new Set(Array.isArray(recentQuestionIds) ? recentQuestionIds : [])
    ).slice(0, 30),
    importantQuestionIds: Array.from(
      new Set(Array.isArray(importantQuestionIds) ? importantQuestionIds : [])
    ),
    xpPenalty: Number.isFinite(Number(xpPenalty)) ? Math.max(0, Math.trunc(Number(xpPenalty))) : 0,
  };
}

async function trySendResetEmail(email, name, code) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return false;
  const from = process.env.RESET_FROM_EMAIL || 'SQLFLIX <onboarding@resend.dev>';
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [email],
        subject: 'Your SQLFLIX Password Reset Code',
        html: `<p>Hi ${name || 'Subscriber'},</p><p>Your 6-digit SQLFLIX password reset code is: <strong style="font-size:20px;letter-spacing:3px">${code}</strong></p><p>This code expires in 15 minutes.</p>`,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export function createApiHandler({ dbPath, connectionString, exposeDevResetCode } = {}) {
  const showResetCode =
    exposeDevResetCode !== undefined ? exposeDevResetCode : process.env.DEV_SHOW_RESET_CODE !== 'false';
  let adapterPromise = null;

  async function getDb() {
    if (!adapterPromise) {
      adapterPromise = getDatabaseAdapter({ dbPath, connectionString });
    }
    try {
      return await adapterPromise;
    } catch (err) {
      adapterPromise = null;
      throw err;
    }
  }

  async function createSession(db, userId) {
    const token = generateSessionToken();
    const tokenHash = sha256(token);
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    await db.createSession(userId, tokenHash, expiresAt);
    return token;
  }

  async function getAuthenticatedSession(db, req) {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) return null;
    const token = authHeader.slice(7).trim();
    if (!token) return null;
    const tokenHash = sha256(token);
    const row = await db.getSessionWithUser(tokenHash);
    if (!row) return null;
    if (new Date(row.expires_at).getTime() <= Date.now()) {
      await db.deleteSessionById(row.session_id);
      return null;
    }
    return { sessionId: row.session_id, tokenHash, user: row };
  }

  async function validateActiveResetCode(db, userId, code) {
    const resetRow = await db.getLatestActiveResetCode(userId);
    if (!resetRow) {
      return { ok: false, status: 400, error: 'No active reset code found. Request a new code.' };
    }
    if (new Date(resetRow.expires_at).getTime() <= Date.now()) {
      await db.markResetUsed(resetRow.id);
      return { ok: false, status: 400, error: 'Reset code has expired. Please request a new one.' };
    }
    if (resetRow.attempts >= 5) {
      await db.markResetUsed(resetRow.id);
      return { ok: false, status: 429, error: 'Too many invalid attempts. Request a new code.' };
    }

    const candidateHash = hashResetCode(userId, code);
    if (candidateHash !== resetRow.code_hash) {
      await db.incrementResetAttempts(resetRow.id);
      return { ok: false, status: 400, error: 'Invalid verification code. Please check and try again.' };
    }

    return { ok: true, resetRow };
  }

  async function handleApi(req, res) {
    const origin = req.headers.origin || '*';
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return true;
    }

    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname;

    if (!pathname.startsWith('/api')) {
      return false;
    }

    try {
      if ((pathname === '/api' || pathname === '/api/health') && req.method === 'GET') {
        const db = await getDb();
        sendJson(res, 200, { ok: true, service: 'sqlflix-auth-api', database: db.driver });
        return true;
      }

      const db = await getDb();

      if (pathname === '/api/auth/signup' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const parsed = validateSignupInput(body);
        if (parsed.error) {
          sendJson(res, 400, { error: parsed.error });
          return true;
        }

        if (await db.getUserByEmail(parsed.email)) {
          sendJson(res, 409, { error: 'An account with this email already exists.' });
          return true;
        }

        if (await db.getUserByUsername(parsed.username)) {
          sendJson(res, 409, { error: 'That username is already taken.' });
          return true;
        }

        const passwordHash = hashPassword(parsed.password);
        const userRow = await db.createUser({
          name: parsed.name,
          username: parsed.username,
          email: parsed.email,
          passwordHash,
        });

        const normalized = normalizeProgressInput(body.guestProgress);
        const progress = await db.saveUserProgress(userRow.id, normalized);
        const token = await createSession(db, userRow.id);

        sendJson(res, 201, {
          token,
          user: sanitizeUser(userRow),
          progress,
        });
        return true;
      }

      if (pathname === '/api/auth/login' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const identifier = String(body.identifier || body.email || '').trim().toLowerCase();
        const password = String(body.password || '');

        if (!identifier || !password) {
          sendJson(res, 400, { error: 'Email/username and password are required.' });
          return true;
        }

        const userRow = await db.getUserByIdentifier(identifier);
        if (!userRow || !verifyPassword(password, userRow.password_hash)) {
          sendJson(res, 401, { error: 'Invalid email/username or password.' });
          return true;
        }

        let progress = await db.getUserProgress(userRow.id);
        const gp = body.guestProgress;
        if (
          gp &&
          (gp.completedIds?.length ||
            gp.solvedQuestionIds?.length ||
            Object.keys(gp.savedAnswers || {}).length ||
            gp.recentQuestionIds?.length ||
            gp.importantQuestionIds?.length ||
            Number(gp.xpPenalty) > 0)
        ) {
          progress = await db.saveUserProgress(
            userRow.id,
            normalizeProgressInput({
              completedIds: mergeUniqueIds(progress.completedIds, gp.completedIds),
              solvedQuestionIds: mergeUniqueIds(progress.solvedQuestionIds, gp.solvedQuestionIds),
              savedAnswers: mergeSavedAnswers(progress.savedAnswers, gp.savedAnswers),
              recentQuestionIds: mergeUniqueIds(gp.recentQuestionIds, progress.recentQuestionIds),
              importantQuestionIds: mergeUniqueIds(
                progress.importantQuestionIds,
                gp.importantQuestionIds
              ),
              xpPenalty: (progress.xpPenalty || 0) + (Number(gp.xpPenalty) || 0),
            })
          );
        }

        const token = await createSession(db, userRow.id);
        sendJson(res, 200, {
          token,
          user: sanitizeUser(userRow),
          progress,
        });
        return true;
      }

      if (pathname === '/api/auth/logout' && req.method === 'POST') {
        const session = await getAuthenticatedSession(db, req);
        if (session) {
          await db.deleteSessionById(session.sessionId);
        }
        sendJson(res, 200, { ok: true });
        return true;
      }

      if (pathname === '/api/auth/me' && req.method === 'GET') {
        const session = await getAuthenticatedSession(db, req);
        if (!session) {
          sendJson(res, 401, { error: 'Authentication required.' });
          return true;
        }
        const progress = await db.getUserProgress(session.user.id);
        sendJson(res, 200, {
          user: sanitizeUser(session.user),
          progress,
        });
        return true;
      }

      if (pathname === '/api/auth/forgot-password' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const email = normalizeEmail(body.email);
        if (!email) {
          sendJson(res, 400, { error: 'Please enter your account email.' });
          return true;
        }

        const userRow = await db.getUserByEmail(email);
        if (!userRow) {
          sendJson(res, 404, { error: 'No account found with that email address.' });
          return true;
        }

        await db.invalidateActiveResetCodes(userRow.id);
        const code = generateResetCode();
        const codeHash = hashResetCode(userRow.id, code);
        const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

        await db.createPasswordReset(userRow.id, codeHash, expiresAt);
        const emailed = await trySendResetEmail(userRow.email, userRow.name, code);
        console.log(`[SQLFLIX Auth] Password reset code for ${userRow.email}: ${code} (emailed=${emailed})`);

        sendJson(res, 200, {
          ok: true,
          message: emailed
            ? 'A 6-digit password reset code has been sent to your email.'
            : 'A 6-digit password reset code has been generated for your email.',
          expiresInMinutes: 15,
          ...(showResetCode ? { devResetCode: code } : {}),
        });
        return true;
      }

      if (pathname === '/api/auth/verify-reset-code' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const email = normalizeEmail(body.email);
        const code = String(body.code || '').trim();
        if (!email || !code) {
          sendJson(res, 400, { error: 'Email and 6-digit reset code are required.' });
          return true;
        }

        const userRow = await db.getUserByEmail(email);
        if (!userRow) {
          sendJson(res, 404, { error: 'No account found with that email.' });
          return true;
        }

        const check = await validateActiveResetCode(db, userRow.id, code);
        if (!check.ok) {
          sendJson(res, check.status, { error: check.error });
          return true;
        }

        sendJson(res, 200, { ok: true, valid: true });
        return true;
      }

      if (pathname === '/api/auth/reset-password' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const email = normalizeEmail(body.email);
        const code = String(body.code || '').trim();
        const newPassword = String(body.newPassword || '');

        if (!email || !code) {
          sendJson(res, 400, { error: 'Email and reset code are required.' });
          return true;
        }
        if (newPassword.length < 6) {
          sendJson(res, 400, { error: 'New password must be at least 6 characters long.' });
          return true;
        }

        const userRow = await db.getUserByEmail(email);
        if (!userRow) {
          sendJson(res, 404, { error: 'No account found with that email.' });
          return true;
        }

        const check = await validateActiveResetCode(db, userRow.id, code);
        if (!check.ok) {
          sendJson(res, check.status, { error: check.error });
          return true;
        }

        const newHash = hashPassword(newPassword);
        await db.updateUserPassword(userRow.id, newHash);
        await db.markResetUsed(check.resetRow.id);
        await db.deleteUserSessions(userRow.id);

        const token = await createSession(db, userRow.id);
        const progress = await db.getUserProgress(userRow.id);
        sendJson(res, 200, {
          ok: true,
          message: 'Password updated successfully.',
          token,
          user: sanitizeUser(userRow),
          progress,
        });
        return true;
      }

      if (pathname === '/api/auth/change-password' && req.method === 'POST') {
        const session = await getAuthenticatedSession(db, req);
        if (!session) {
          sendJson(res, 401, { error: 'Authentication required.' });
          return true;
        }

        const body = await readJsonBody(req);
        const currentPassword = String(body.currentPassword || '');
        const newPassword = String(body.newPassword || '');

        if (!verifyPassword(currentPassword, session.user.password_hash)) {
          sendJson(res, 401, { error: 'Current password is incorrect.' });
          return true;
        }
        if (newPassword.length < 6) {
          sendJson(res, 400, { error: 'New password must be at least 6 characters.' });
          return true;
        }

        const newHash = hashPassword(newPassword);
        await db.updateUserPassword(session.user.id, newHash);
        sendJson(res, 200, { ok: true, message: 'Password updated successfully.' });
        return true;
      }

      if (pathname === '/api/progress' && req.method === 'GET') {
        const session = await getAuthenticatedSession(db, req);
        if (!session) {
          sendJson(res, 401, { error: 'Authentication required.' });
          return true;
        }
        sendJson(res, 200, await db.getUserProgress(session.user.id));
        return true;
      }

      if (pathname === '/api/progress' && req.method === 'PUT') {
        const session = await getAuthenticatedSession(db, req);
        if (!session) {
          sendJson(res, 401, { error: 'Authentication required.' });
          return true;
        }
        const body = await readJsonBody(req);
        const updated = await db.saveUserProgress(session.user.id, normalizeProgressInput(body));
        sendJson(res, 200, updated);
        return true;
      }

      sendJson(res, 404, { error: 'API endpoint not found.' });
      return true;
    } catch (err) {
      if (err?.message === 'PAYLOAD_TOO_LARGE') {
        sendJson(res, 413, { error: 'Request payload too large.' });
        return true;
      }
      if (err?.message === 'INVALID_JSON') {
        sendJson(res, 400, { error: 'Invalid JSON request body.' });
        return true;
      }
      if (String(err?.message || '').startsWith('PERSISTENT_DB_MISSING')) {
        sendJson(res, 503, { error: err.message });
        return true;
      }
      console.error('[SQLFLIX Auth API Error]', err);
      sendJson(res, 500, { error: 'Internal server error.' });
      return true;
    }
  }

  async function close() {
    if (adapterPromise) {
      try {
        const db = await adapterPromise;
        await db.close();
      } catch {
        // ignore
      }
    }
  }

  return { handleApi, close };
}
