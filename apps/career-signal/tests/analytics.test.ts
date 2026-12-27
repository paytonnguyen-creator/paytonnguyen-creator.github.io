import { describe, expect, it } from "vitest";
import { EVENT_PROPS, EventSchema, type AnalyticsEvent } from "@/lib/analytics/events";
import { computeMetrics, funnel } from "@/lib/analytics/metrics";
import { simulateEvents } from "@/lib/analytics/simulate";

const e = (session: string, name: string, props: Record<string, unknown> = {}) => EventSchema.parse({ session, name, props, mode: "self", at: 1 }) as AnalyticsEvent;
const base = { session: "aaaaaaaa", mode: "self", at: 1 };

describe("event schema", () => {
  it("covers every Phase 1 event in the brief", () => { for (const n of ["onboarding_started", "onboarding_completed", "recommendation_viewed", "recommendation_saved", "recommendation_dismissed", "recommendation_explanation_opened", "career_path_explored", "positioning_generated", "positioning_edited", "feedback_submitted"]) expect(EVENT_PROPS).toHaveProperty(n); });
  it("refuses free text and unknown fields", () => {
    expect(EventSchema.safeParse({ ...base, name: "feedback_submitted", props: { topic: "other", rating: 3, text: "my name is" } }).success).toBe(false);
    expect(EventSchema.safeParse({ ...base, name: "recommendation_saved", props: { roleId: "Jordan Example", lessExpected: true } }).success).toBe(false);
    expect(EventSchema.safeParse({ ...base, name: "onboarding_started", props: {}, email: "a@b.c" }).success).toBe(false);
    expect(EventSchema.safeParse({ ...base, session: "someone@example.com", name: "onboarding_started", props: {} }).success).toBe(false);
  });
});

describe("metrics", () => {
  const view = { roleId: "product-manager", mode: "for-you" }, save = { roleId: "product-manager", lessExpected: false };
  const events = [
    e("aaaaaaaa", "onboarding_started"), e("aaaaaaaa", "onboarding_completed", { experiences: 1, interests: 1 }), e("aaaaaaaa", "recommendation_viewed", view), e("aaaaaaaa", "recommendation_viewed", { ...view, roleId: "ux-designer" }), e("aaaaaaaa", "recommendation_saved", save), e("aaaaaaaa", "recommendation_saved", save),
    e("bbbbbbbb", "onboarding_started"),
    e("cccccccc", "feedback_submitted", { topic: "recommendations", rating: 4 }), e("cccccccc", "feedback_submitted", { topic: "recommendations", rating: 2 }), e("cccccccc", "feedback_submitted", { topic: "identity", rating: 5 }),
  ];
  const m = Object.fromEntries(computeMetrics(events).map((x) => [x.key, x]));
  it("matches hand counted values", () => {
    expect(m.completion.value).toBe(0.5); expect(m.activation.value).toBe(0.5); expect(m.save.value).toBe(0.5); expect(m.useful.value).toBe(0.5);
  });
  it("reports no value instead of zero when nothing was measured", () => { for (const x of computeMetrics([])) expect(x.value).toBeNull(); });
  it("builds a funnel that never increases", () => { const f = funnel(simulateEvents()).map((x) => x.sessions); for (let i = 1; i < f.length; i++) expect(f[i]).toBeLessThanOrEqual(f[i - 1]); });
  it("simulates valid events the same way each time", () => { expect(simulateEvents()).toEqual(simulateEvents()); for (const x of simulateEvents()) expect(EventSchema.safeParse(x).success).toBe(true); });
});
