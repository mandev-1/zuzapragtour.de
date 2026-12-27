// Same interface as netlify/lib/blobs.mjs over one JSON file, for `npm run dev`.
// Reads and writes are synchronous, so conditional writes are atomic here too.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export function fileStore(file) {
  const read = () => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {});
  const write = (all) => {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(all, null, 2), { mode: 0o600 });
  };
  const tag = (v) => crypto.createHash('sha1').update(JSON.stringify(v)).digest('hex');
  return {
    list: async (prefix) => Object.keys(read()).filter((k) => k.startsWith(prefix)),
    get: async (key) => { const v = read()[key]; return v === undefined ? null : { data: v, etag: tag(v) }; },
    put: async (key, data, cond = {}) => {
      const all = read();
      const cur = all[key];
      if (cond.isNew && cur !== undefined) return false;
      if (cond.etag && (cur === undefined || tag(cur) !== cond.etag)) return false;
      write({ ...all, [key]: data });
      return true;
    },
    del: async (key) => { const { [key]: _gone, ...rest } = read(); write(rest); },
  };
}
