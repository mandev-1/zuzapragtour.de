import { getSession } from '../lib/accounts.mjs';
import { blobStore, reply } from '../lib/blobs.mjs';

export default async (req) => {
  const store = { get: (key) => blobStore('accounts').get(key) };
  const s = await getSession(req.headers.get('cookie'), process.env.SESSION_SECRET, store).catch(() => null);
  return reply({ status: 200, body: s ? { authed: true, ...s } : { authed: false } });
};
