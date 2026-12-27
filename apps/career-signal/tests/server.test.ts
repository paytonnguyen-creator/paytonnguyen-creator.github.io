import Anthropic from "@anthropic-ai/sdk";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PERSONAS } from "@/lib/domain/personas";
import { createDraft, draftInput } from "@/lib/server/draft";
import { rateLimit, readBody, sameOrigin } from "@/lib/server/guard";
import { DraftRequestSchema } from "@/lib/domain/ai";

/* The model is replaced here, so these cover our handling and not its writing. */
const { disciplines, minors, experiences, interests } = PERSONAS[1].profile;
const req = { lensId: "business-analytics", profile: { disciplines, minors, experiences, interests } };
const good = { headline: "Student", value: "I study data.", linkedin: "Student", intro: "I study.", evidence: ["theo-1"] };
const client = (r: unknown) => ({ messages: { parse: vi.fn(async () => { if (r instanceof Error) throw r; return r; }) } }) as never;
const status = (r: unknown) => createDraft(req, client(r)).then(() => 200, (e) => e.status);
beforeEach(() => { vi.stubEnv("CAREER_SIGNAL_MODEL", "test-model"); vi.spyOn(console, "error").mockImplementation(() => {}); });

describe("AI drafting", () => {
  it("accepts a valid draft", async () => expect(await createDraft(req, client({ stop_reason: "end_turn", parsed_output: good }))).toEqual(good));
  it("rejects invented evidence", async () => expect(await status({ stop_reason: "end_turn", parsed_output: { ...good, evidence: ["made-up"] } })).toBe(502));
  it("rejects missing or empty output", async () => { expect(await status({ stop_reason: "end_turn", parsed_output: null })).toBe(502); expect(await status({ stop_reason: "end_turn", parsed_output: { ...good, intro: " " } })).toBe(502); });
  it("handles refusals and cut off output", async () => { expect(await status({ stop_reason: "refusal", parsed_output: null })).toBe(422); expect(await status({ stop_reason: "max_tokens", parsed_output: good })).toBe(502); });
  it("handles service errors", async () => {
    expect(await status(new Anthropic.RateLimitError(429, undefined, "slow", new Headers()))).toBe(429);
    expect(await status(new Anthropic.APIConnectionError({ message: "down" }))).toBe(504);
    expect(await status(new SyntaxError("cut off"))).toBe(502);
  });
  it("never sends a name, and refuses one", () => {
    expect(draftInput(req)).not.toContain("Theo");
    expect(DraftRequestSchema.safeParse({ ...req, profile: { ...req.profile, name: "Theo" } }).success).toBe(false);
  });
});

describe("route guard", () => {
  const post = (body: string, h: Record<string, string> = {}) => new Request("http://app.test/api", { method: "POST", body, headers: { host: "app.test", ...h } });
  it("limits by key and recovers", () => { expect([1, 2, 3].map(() => rateLimit("k", 2, 1000, 0))).toEqual([true, true, false]); expect(rateLimit("other", 2, 1000, 0)).toBe(true); expect(rateLimit("k", 2, 1000, 2000)).toBe(true); });
  it("refuses other origins", () => { expect(sameOrigin(post("{}", { origin: "https://evil.test" }))).toBe(false); expect(sameOrigin(post("{}", { origin: "http://app.test" }))).toBe(true); });
  it("refuses bad, large and invalid bodies", async () => { for (const [b, n] of [["{", 400], ["{}", 400], ["x".repeat(30_000), 413]] as const) { const r = await readBody(post(b), DraftRequestSchema, 24_000); expect(!r.ok && r.res.status).toBe(n); } });
});
