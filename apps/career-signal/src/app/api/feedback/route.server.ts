import { NextResponse } from "next/server";
import { FeedbackEntrySchema } from "@/lib/domain/schema";
import { db } from "@/lib/server/db";
import { clientKey, fail, rateLimit, readBody } from "@/lib/server/guard";

export const dynamic = "force-dynamic";
const Body = FeedbackEntrySchema.pick({ topic: true, rating: true, text: true }).strict();

export async function POST(req: Request) {
  const body = await readBody(req, Body, 8_000);
  if (!body.ok) return body.res;
  if (!rateLimit(`feedback:${clientKey(req)}`, 10, 3_600_000)) return fail(429, "Too many requests.");
  const pool = db();
  if (!pool) return fail(503, "Feedback is not collected on this server.");
  try {
    await pool.query("insert into career_signal.feedback (topic, rating, comment) values ($1, $2, $3)", [body.data.topic, body.data.rating, body.data.text || null]);
    return NextResponse.json({ stored: true }, { status: 201 });
  } catch (e) { console.error("Feedback insert failed", (e as { code?: string }).code); return fail(503, "Feedback could not be stored."); }
}
