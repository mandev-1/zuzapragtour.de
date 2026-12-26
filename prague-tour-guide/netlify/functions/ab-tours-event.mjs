// POST /api/ab-tours-event — counts one anonymous event of the desktop
// homepage tours A/B test (src/config/abTours.ts). Kept in its own Netlify
// Blobs store (`ab-tours`) so it never mixes with the finished mobile test
// (`ab-home`).
//
// Every event is a separate key:
//   YYYY-MM-DD/<variant>/<device>/<event>/<page>/<uuid>
// No IP, no user agent, no visitor ID.
import { getStore } from '@netlify/blobs';

const EVENTS = new Set([
  'visitor',
  'view',
  'tour_home',
  'tour',
  'form',
  'email',
  'call',
  'whatsapp',
  'enquiry',
]);
const BOT = /bot|crawl|spider|slurp|lighthouse|headless/i;

export default async (req) => {
  if (req.method !== 'POST') return new Response(null, { status: 405 });
  if (!/(?:^|;\s*)zpt_consent=v1\.yes(?:;|$)/.test(req.headers.get('cookie') || '')) {
    return new Response(null, { status: 204 });
  }
  if (BOT.test(req.headers.get('user-agent') || '')) return new Response(null, { status: 204 });

  let body;
  try {
    body = JSON.parse(await req.text());
  } catch {
    return new Response(null, { status: 400 });
  }
  const variant = body?.v;
  const event = body?.e;
  if ((variant !== 'a' && variant !== 'b') || !EVENTS.has(event)) {
    return new Response(null, { status: 400 });
  }
  const device = body.d === 'm' ? 'm' : 'd';
  const page = body.p === 'home' ? 'home' : 'other';

  const day = new Date().toISOString().slice(0, 10);
  await getStore('ab-tours').set(`${day}/${variant}/${device}/${event}/${page}/${crypto.randomUUID()}`, '1');
  return new Response(null, { status: 204 });
};

export const config = { path: '/api/ab-tours-event' };
