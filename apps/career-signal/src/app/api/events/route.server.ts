import { NextResponse } from "next/server";
import { z } from "zod";
import { EventSchema } from "@/lib/analytics/events";
import { db } from "@/lib/server/db";
import { clientKey, fail, rateLimit, readBody } from "@/lib/server/guard";

export const dynamic = "force-dynamic";
const Body = z.strictObject({ events: z.array(EventSchema).min(1).max(50) });

/* Stores what the schema allows and nothing else. The address used for rate
 * limiting is held in memory and never written. */
export async function POST(req: Request) {
  if (req.headers.get("sec-gpc") === "1") return new NextResponse(null, { status: 204 });
  const body = await readBody(req, Body, 32_000);
  if (!body.ok) return body.res;
  if (!rateLimit(`events:${clientKey(req)}`, 120, 60_000)) return fail(429, "Too many requests.");
  const pool = db();
  if (!pool) return NextResponse.json({ stored: 0 }, { status: 202 });
  try {
    // The server clock is authoritative, since a device clock can be wrong.
    await pool.query("insert into career_signal.events (name, props, session, mode) select name, props, session, mode from jsonb_to_recordset($1::jsonb) as e(name text, props jsonb, session text, mode text)", [JSON.stringify(body.data.events)]);
    return NextResponse.json({ stored: body.data.events.length });
  } catch (e) { console.error("Event insert failed", (e as { code?: string }).code); return fail(503, "Events could not be stored."); }
}
