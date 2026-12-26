// GET /api/ab-tours-results — aggregated counts of the desktop homepage
// tours A/B test (`ab-tours` store). Requires header `x-ab-key` matching
// STATS_KEY (or legacy AB_RESULTS_KEY).
//
// Variants:
//   a = leporello
//   b = buehne (evening stage)
import { getStore } from '@netlify/blobs';

export default async (req) => {
  const secret = process.env.STATS_KEY || process.env.AB_RESULTS_KEY;
  if (!secret || req.headers.get('x-ab-key') !== secret) {
    return Response.json({ error: 'unauthorized' }, { status: 401 });
  }

  const { blobs } = await getStore('ab-tours').list();

  // totals[variant][device][event] and days[day][variant][device][event]
  const totals = {};
  const days = {};
  const bump = (obj, path) => {
    let node = obj;
    for (const part of path.slice(0, -1)) node = node[part] ??= {};
    const last = path[path.length - 1];
    node[last] = (node[last] || 0) + 1;
  };
  for (const { key } of blobs) {
    const [day, variant, device, event] = key.split('/');
    if (!day || !variant || !device || !event) continue;
    bump(totals, [variant, device, event]);
    bump(days, [day, variant, device, event]);
  }
  const sortedDays = Object.keys(days).sort();

  return Response.json(
    {
      experiment: 'tours',
      variants: { a: 'leporello', b: 'buehne' },
      generatedAt: new Date().toISOString(),
      firstDay: sortedDays[0] ?? null,
      lastDay: sortedDays[sortedDays.length - 1] ?? null,
      events: blobs.length,
      totals,
      days,
    },
    { headers: { 'cache-control': 'no-store' } },
  );
};

export const config = { path: '/api/ab-tours-results' };
