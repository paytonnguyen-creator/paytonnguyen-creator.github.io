import { NextResponse } from "next/server";
import { DraftRequestSchema } from "@/lib/domain/ai";
import { aiConfigured, createDraft, DraftError } from "@/lib/server/draft";
import { clientKey, fail, rateLimit, readBody } from "@/lib/server/guard";

export const dynamic = "force-dynamic";
export const maxDuration = 90;
const HOUR = 3_600_000;

export const GET = () => NextResponse.json({ available: aiConfigured() }, { headers: { "Cache-Control": "no-store" } });

export async function POST(req: Request) {
  if (!aiConfigured()) return fail(503, "AI drafting is not set up here.");
  const body = await readBody(req, DraftRequestSchema, 24_000);
  if (!body.ok) return body.res;
  // One limit per visitor and one for everybody, because each call costs money.
  if (!rateLimit(`draft:${clientKey(req)}`, 10, HOUR) || !rateLimit("draft:all", Number(process.env.CAREER_SIGNAL_AI_DAILY_LIMIT) || 200, 24 * HOUR)) return fail(429, "The drafting limit has been reached. Please try again later.");
  try {
    return NextResponse.json({ draft: await createDraft(body.data) }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return e instanceof DraftError ? fail(e.status, e.message) : fail(500, "Something went wrong. Your current text is unchanged.");
  }
}
