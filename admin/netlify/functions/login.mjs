import crypto from 'node:crypto';
import { makeToken, cookie, MAX_AGE } from '../lib/auth.mjs';

const json = (statusCode, obj, extraHeaders = {}) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json', ...extraHeaders },
  body: JSON.stringify(obj),
});

export const handler = async (event) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method Not Allowed' };

  const secret = process.env.SESSION_SECRET;
  const expected = process.env.ADMIN_PASSWORD;
  if (!secret || !expected) {
    return json(500, { error: 'Server není nakonfigurován (chybí ADMIN_PASSWORD / SESSION_SECRET).' });
  }

  let password = '';
  let remember = true;
  try {
    const body = JSON.parse(event.body || '{}');
    password = body.password || '';
    if (typeof body.remember === 'boolean') remember = body.remember;
  } catch {
    /* ignore */
  }

  const a = Buffer.from(String(password));
  const b = Buffer.from(expected);
  const ok = a.length === b.length && crypto.timingSafeEqual(a, b);
  if (!ok) return json(401, { error: 'Nesprávné heslo.' });

  return json(200, { ok: true }, { 'Set-Cookie': cookie(makeToken(secret), remember ? MAX_AGE : undefined) });
};
