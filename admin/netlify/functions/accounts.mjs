// /.netlify/functions/accounts — Karla's account, admin only (../lib/accounts.mjs).
//   GET → { account } · POST { password } creates it or changes the password ·
//   POST { active } switches it on or off · POST { token: 'create' | 'revoke' } API token. Changes apply to open sessions at once.
import { getSession, handleAccounts } from '../lib/accounts.mjs';
import { blobStore, readBody, reply } from '../lib/blobs.mjs';

export default async (req) => {
  try {
    const store = blobStore('accounts');
    const session = await getSession(req.headers.get('cookie'), process.env.SESSION_SECRET, store);
    const body = session && req.method === 'POST' ? await readBody(req) : null;
    return reply(await handleAccounts({ method: req.method, body, session }, store));
  } catch (e) {
    console.error('accounts', req.method, e?.name);
    return reply({ status: 502, body: { error: 'Úložiště účtů neodpovídá.' } });
  }
};
