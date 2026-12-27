// /api/v1/* — Karla's REST API (../lib/api.mjs). Token only, cookies are ignored.
import { handleApi } from '../lib/api.mjs';
import { blobStore, readBody, reply } from '../lib/blobs.mjs';

export default async (req) => {
  try {
    const url = new URL(req.url);
    const body = req.method === 'POST' || req.method === 'PATCH' ? await readBody(req) : null;
    return reply(await handleApi({
      method: req.method, path: url.pathname, query: Object.fromEntries(url.searchParams), body, authorization: req.headers.get('authorization'),
    }, { accounts: blobStore('accounts'), leads: blobStore('leads') }));
  } catch (e) {
    console.error('api', req.method, e?.name); // no guest data in logs
    return reply({ status: 502, body: { error: 'Úložiště neodpovídá. Nic se neuložilo.' } });
  }
};

export const config = {
  path: ['/api/v1', '/api/v1/*'],
  rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
