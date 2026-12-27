import { MAX_AGE, cookie } from '../lib/auth.mjs';
import { signIn } from '../lib/accounts.mjs';
import { blobStore, readBody, reply } from '../lib/blobs.mjs';

export default async (req) => {
  if (req.method !== 'POST') return reply({ status: 405, body: { error: 'Method Not Allowed' } });
  const secret = process.env.SESSION_SECRET;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!secret || !adminPassword) {
    return reply({ status: 500, body: { error: 'Server není nakonfigurován (chybí ADMIN_PASSWORD / SESSION_SECRET).' } });
  }
  const body = (await readBody(req)) || {};
  try {
    const store = { get: (key) => blobStore('accounts').get(key) }; // opened only for accounts, not for the admin
    const ok = await signIn(body, { secret, adminPassword, store });
    if (!ok) return reply({ status: 401, body: { error: 'Nesprávné jméno nebo heslo.' } });
    const res = reply({ status: 200, body: { ok: true, user: ok.user, role: ok.role } });
    res.headers.set('Set-Cookie', cookie(ok.token, body.remember === false ? undefined : MAX_AGE));
    return res;
  } catch {
    return reply({ status: 502, body: { error: 'Přihlášení teď nefunguje. Zkus to za chvíli.' } });
  }
};
