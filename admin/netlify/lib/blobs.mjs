// Netlify Blobs behind the small store interface that lib/accounts.mjs and
// lib/leads.mjs use. The dev server has a file version (scripts/dev-store.mjs).
//   list(prefix) → keys · get(key) → { data, etag } | null · del(key)
//   put(key, data, cond?) → false when the condition fails
//     cond: { isNew: true } or { etag }
import { getStore } from '@netlify/blobs';

export function blobStore(name) {
  const blobs = getStore({ name, consistency: 'strong' });
  return {
    list: async (prefix) => (await blobs.list({ prefix })).blobs.map((b) => b.key),
    get: async (key) => {
      const r = await blobs.getWithMetadata(key, { type: 'json' });
      return r ? { data: r.data, etag: r.etag } : null;
    },
    put: async (key, data, cond = {}) => {
      const opts = cond.isNew ? { onlyIfNew: true } : cond.etag ? { onlyIfMatch: cond.etag } : {};
      const r = await blobs.setJSON(key, data, opts);
      return r?.modified !== false;
    },
    del: (key) => blobs.delete(key),
  };
}

const MAX_BODY = 100_000;
/** Parsed JSON body; null when it is too large or not JSON. */
export async function readBody(req) {
  const raw = await req.text();
  if (raw.length > MAX_BODY) return null;
  try { return JSON.parse(raw || '{}'); } catch { return null; }
}

export const reply = ({ status, body }) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
