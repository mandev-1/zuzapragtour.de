// Accounts besides the admin. Today one: `karla-agent` with the role lead_agent.
// Stored as account/<username> with a scrypt hash, never the password itself.
// The account is read again on every request, so switching it off or changing
// the password ends its open sessions at once. The API token (lib/api.mjs) is
// kept as a SHA-256 hash of 32 random bytes; switching the account off deletes it.
import crypto from 'node:crypto';
import { COOKIE, MAX_AGE, makeToken, verify } from './auth.mjs';

export const AGENT = 'karla-agent';
export const MIN_PASSWORD = 24;
const ROLES = { [AGENT]: 'lead_agent' };

const TOKEN_DAYS = 365;

const same = (a, b) => {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};
const hash = (password, salt) => crypto.scryptSync(password, salt, 32).toString('hex');
const mac = (payload, secret) => crypto.createHmac('sha256', secret).update('account|' + payload).digest('hex');

/** → { user, role } or null. The admin session needs no storage. */
export async function getSession(cookieHeader, secret, store) {
  if (!secret) return null;
  if (verify(cookieHeader, secret)) return { user: 'admin', role: 'admin' };
  const token = String(cookieHeader || '').match(new RegExp(`${COOKIE}=([^;]+)`))?.[1] || '';
  const m = token.match(/^(([a-z][a-z0-9-]*)_(\d+)_([\w-]+))\.([a-f0-9]+)$/);
  if (!m || Number(m[3]) < Date.now() || !same(m[5], mac(m[1], secret))) return null;
  const account = (await store.get(`account/${m[2]}`))?.data;
  if (!account || !account.active || account.session !== m[4]) return null;
  return { user: account.username, role: account.role };
}

/** → { token, user, role } or null. An empty username or `admin` is the admin. */
export async function signIn({ username, password }, { secret, adminPassword, store }) {
  const name = String(username || '').trim().toLowerCase();
  const pass = String(password || '');
  if (!pass || pass.length > 500) return null;
  if (!name || name === 'admin') {
    return adminPassword && same(pass, adminPassword) ? { token: makeToken(secret), user: 'admin', role: 'admin' } : null;
  }
  if (!ROLES[name]) return null;
  const account = (await store.get(`account/${name}`))?.data;
  if (!account || !account.active || !same(hash(pass, account.salt), account.hash)) return null;
  const payload = `${name}_${Date.now() + MAX_AGE * 1000}_${account.session}`;
  return { token: `${payload}.${mac(payload, secret)}`, user: name, role: account.role };
}

const sha = (t) => crypto.createHash('sha256').update(t).digest('hex');

/** `Authorization: Bearer zptk_…` → { user, role, via: 'api' } or null. Never an admin. */
export async function getApiSession(header, store) {
  const token = String(header || '').match(/^Bearer (zptk_[\w-]{43})$/i)?.[1];
  if (!token) return null;
  const a = (await store.get(`account/${AGENT}`))?.data;
  if (!a?.active || !a.token || Date.parse(a.token.expiresAt) < Date.now() || !same(sha(token), a.token.hash)) return null;
  return { user: a.username, role: ROLES[AGENT], via: 'api' };
}

const view = (a) => ({
  username: a.username, role: a.role, active: a.active, createdAt: a.createdAt, updatedAt: a.updatedAt,
  token: a.token ? { createdAt: a.token.createdAt, expiresAt: a.token.expiresAt } : null,
});

/** Account management, admin only. */
export async function handleAccounts({ method, body, session }, store) {
  if (!session) return { status: 401, body: { error: 'Nepřihlášeno.' } };
  if (session.role !== 'admin') return { status: 403, body: { error: 'Na správu účtů nemáš oprávnění.' } };

  if (method === 'GET') {
    const found = (await store.get(`account/${AGENT}`))?.data;
    return { status: 200, body: { account: found ? view(found) : null } };
  }
  if (method !== 'POST') return { status: 405, body: { error: 'Method Not Allowed' } };

  const key = `account/${AGENT}`;
  const cur = (await store.get(key))?.data;
  const now = new Date().toISOString();
  const session_ = crypto.randomUUID(); // a new value signs out every open session
  let next;
  let action;
  let token; // sent back once, never stored
  if (typeof body?.password === 'string') {
    if (body.password.length < MIN_PASSWORD || body.password.length > 500) {
      return { status: 400, body: { error: `Heslo musí mít aspoň ${MIN_PASSWORD} znaků.` } };
    }
    const salt = crypto.randomBytes(16).toString('hex');
    next = { username: AGENT, role: ROLES[AGENT], active: cur ? cur.active : true, token: cur?.token || null, createdAt: cur?.createdAt || now, updatedAt: now, session: session_, salt, hash: hash(body.password, salt) };
    action = cur ? 'account.password' : 'account.create';
  } else if (typeof body?.active === 'boolean' && cur) {
    next = { ...cur, active: body.active, token: body.active ? cur.token || null : null, updatedAt: now, session: session_ };
    action = body.active ? 'account.enable' : 'account.disable';
  } else if (body?.token === 'create' && cur) {
    if (!cur.active) return { status: 400, body: { error: 'Účet je vypnutý. Nejdřív ho zapni.' } };
    token = 'zptk_' + crypto.randomBytes(32).toString('base64url');
    next = { ...cur, updatedAt: now, token: { hash: sha(token), createdAt: now, expiresAt: new Date(Date.now() + TOKEN_DAYS * 86400000).toISOString() } };
    action = 'token.create';
  } else if (body?.token === 'revoke' && cur) {
    next = { ...cur, updatedAt: now, token: null };
    action = 'token.revoke';
  } else {
    return { status: 400, body: { error: 'Neplatná data.' } };
  }
  await store.put(key, next);
  await store.put(`audit/${now}-${crypto.randomUUID()}`, { at: now, author: session.user, action, account: AGENT });
  return { status: 200, body: { account: view(next), ...(token ? { token } : {}) } };
}
