import { NextResponse } from "next/server";
import type { z } from "zod";

/* Shared protection for the public write routes. The limiter is per process,
 * which is enough for one small instance. docs/08-architecture.md covers what
 * to replace it with before running several. */
const hits = new Map<string, { n: number; reset: number }>();
export function rateLimit(key: string, max: number, windowMs: number, now = Date.now()): boolean {
  if (hits.size > 5000) for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
  const h = hits.get(key);
  if (!h || h.reset < now) { hits.set(key, { n: 1, reset: now + windowMs }); return true; }
  h.n += 1;
  return h.n <= max;
}
export const clientKey = (req: Request) => req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
export const fail = (status: number, error: string) => NextResponse.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

/** Browsers always send Origin on a cross site POST, so a mismatch is refused. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try { return new URL(origin).host === (req.headers.get("x-forwarded-host") ?? req.headers.get("host")); } catch { return false; }
}

export async function readBody<T>(req: Request, schema: z.ZodType<T>, maxBytes: number): Promise<{ ok: true; data: T } | { ok: false; res: NextResponse }> {
  if (!sameOrigin(req)) return { ok: false, res: fail(403, "This request came from another site.") };
  const text = await req.text();
  if (new TextEncoder().encode(text).length > maxBytes) return { ok: false, res: fail(413, "That is too much text to process.") };
  let json: unknown;
  try { json = JSON.parse(text); } catch { return { ok: false, res: fail(400, "The request was not valid.") }; }
  const r = schema.safeParse(json);
  return r.success ? { ok: true, data: r.data } : { ok: false, res: fail(400, "The request was not valid.") };
}
