import crypto from 'node:crypto';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_RE = /^[a-zA-Z0-9_]{3,24}$/;

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, expectedHex] = storedHash.split(':');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (derivedBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, expectedBuf);
}

export function sha256(value) {
  return crypto.createHash('sha256').update(String(value)).digest('hex');
}

export function generateSessionToken() {
  return crypto.randomBytes(32).toString('hex');
}

export function generateResetCode() {
  return String(crypto.randomInt(100000, 1000000));
}

export function hashResetCode(userId, code) {
  return sha256(`${userId}:${String(code).trim()}`);
}

export function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

export function normalizeUsername(username) {
  return String(username || '').trim().toLowerCase();
}

export function validateSignupInput({ name, username, email, password }) {
  const cleanName = String(name || '').trim();
  const cleanUser = normalizeUsername(username);
  const cleanEmail = normalizeEmail(email);
  const rawPass = String(password || '');

  if (cleanName.length < 2 || cleanName.length > 60) {
    return { error: 'Full name must be between 2 and 60 characters.' };
  }
  if (!USERNAME_RE.test(cleanUser)) {
    return { error: 'Username must be 3–24 characters (letters, numbers, underscores only).' };
  }
  if (!EMAIL_RE.test(cleanEmail)) {
    return { error: 'Please enter a valid email address.' };
  }
  if (rawPass.length < 6) {
    return { error: 'Password must be at least 6 characters long.' };
  }
  return { name: cleanName, username: cleanUser, email: cleanEmail, password: rawPass };
}

export function sanitizeUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    username: row.username,
    email: row.email,
    createdAt: row.created_at,
  };
}

export function parseProgressRow(row) {
  if (!row) {
    return {
      completedIds: [],
      solvedQuestionIds: [],
      savedAnswers: {},
      recentQuestionIds: [],
      importantQuestionIds: [],
      xpPenalty: 0,
    };
  }
  try {
    const completedIds = JSON.parse(row.completed_ids || '[]');
    const solvedQuestionIds = JSON.parse(row.solved_question_ids || '[]');
    const savedAnswers = JSON.parse(row.saved_answers || '{}');
    const recentQuestionIds = JSON.parse(row.recent_ids || '[]');
    const importantQuestionIds = JSON.parse(row.important_ids || '[]');
    const xpPenalty = Number.isFinite(Number(row.xp_penalty)) ? Math.max(0, Math.trunc(Number(row.xp_penalty))) : 0;
    return {
      completedIds: Array.isArray(completedIds) ? completedIds : [],
      solvedQuestionIds: Array.isArray(solvedQuestionIds) ? solvedQuestionIds : [],
      savedAnswers:
        savedAnswers && typeof savedAnswers === 'object' && !Array.isArray(savedAnswers)
          ? savedAnswers
          : {},
      recentQuestionIds: Array.isArray(recentQuestionIds) ? recentQuestionIds : [],
      importantQuestionIds: Array.isArray(importantQuestionIds) ? importantQuestionIds : [],
      xpPenalty,
    };
  } catch {
    return {
      completedIds: [],
      solvedQuestionIds: [],
      savedAnswers: {},
      recentQuestionIds: [],
      importantQuestionIds: [],
      xpPenalty: 0,
    };
  }
}
