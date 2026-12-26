// Desktop homepage tours A/B test (see src/config/abTours.ts):
//   a = Leporello
//   b = Bühne (evening stage)
// Runs only for GET `/` — Netlify Forms POST to `/` and must pass untouched.
//
// - Assigns a variant 50/50 and keeps it for 60 days in `zpt_ab_tours`.
// - Adds data-ab-tours="a|b" to <html> before the first paint, so one static
//   HTML serves both variants without flicker.
// - Crawlers and Lighthouse get no cookie and no attribute (CSS shows Bühne).
// - `?ab=a|leporello|1` or `?ab=b|buehne|2` forces a variant for previewing and
//   sets `zpt_ab_tours_qa=1` to exclude those visits from counts (`?ab=off` clears).
//
// To stop the test, set ENABLED = false: everyone gets the default (Bühne).
import type { Config, Context } from "@netlify/edge-functions";

const ENABLED = true;
const COOKIE = "zpt_ab_tours";
const QA_COOKIE = "zpt_ab_tours_qa";
const MAX_AGE = 60 * 60 * 24 * 60;
const BOT = /bot|crawl|spider|slurp|lighthouse|pagespeed|headless|facebookexternalhit|embedly|preview/i;

type Variant = "a" | "b";

function parseVariant(raw: string | null | undefined): Variant | null {
  if (!raw) return null;
  const v = raw.trim().toLowerCase();
  if (v === "a" || v === "1" || v === "leporello") return "a";
  if (v === "b" || v === "2" || v === "buehne" || v === "stage") return "b";
  return null;
}

const randomVariant = (): Variant => (Math.random() < 0.5 ? "a" : "b");

export default async (request: Request, context: Context) => {
  if (!ENABLED || request.method !== "GET") return;
  // Page loads only (not prefetches or RSC/data requests).
  if (!(request.headers.get("accept") ?? "").includes("text/html")) return;

  const search = new URL(request.url).searchParams;
  if (search.get("track") === "off" || context.cookies.get("zpt_consent") !== "v1.yes") return;
  const param = search.get("ab");
  // Only the browser knows whether the desktop layout is visible on first consent.
  if (!param && !context.cookies.get(COOKIE)) return;
  const forced = parseVariant(param);
  const ua = request.headers.get("user-agent") ?? "";
  if (!param && BOT.test(ua)) return;

  const stored = parseVariant(context.cookies.get(COOKIE));
  const cookies: string[] = [];
  let qa = context.cookies.get(QA_COOKIE) === "1";
  let variant: Variant;

  if (param === "off") {
    cookies.push(`${QA_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax; Secure`);
    qa = false;
    variant = randomVariant();
  } else if (forced) {
    variant = forced;
    if (!qa) cookies.push(`${QA_COOKIE}=1; Path=/; Max-Age=${MAX_AGE}; SameSite=Lax; Secure`);
    qa = true;
  } else {
    variant = stored ?? randomVariant();
  }
  if (variant !== context.cookies.get(COOKIE)) {
    cookies.push(`${COOKIE}=${variant}; Path=/; Max-Age=${MAX_AGE}; SameSite=Lax; Secure`);
  }

  const response = await context.next();
  if (!(response.headers.get("content-type") ?? "").includes("text/html")) return response;

  const attrs = `data-ab-tours="${variant}"${qa ? ' data-ab-tours-qa="1"' : ""}`;
  const html = (await response.text()).replace(/<html(\s|>)/i, `<html ${attrs}$1`);
  const headers = new Headers(response.headers);
  headers.delete("content-length");
  // The HTML varies per visitor cookie: never store it in a shared CDN cache.
  headers.set("cache-control", "private, no-cache");
  headers.append("vary", "Cookie");
  for (const c of cookies) headers.append("set-cookie", c);
  return new Response(html, { status: response.status, headers });
};

export const config: Config = {
  path: "/",
  method: ["GET"],
};
