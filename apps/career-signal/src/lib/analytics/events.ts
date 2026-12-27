import { z } from "zod";
import { LENSES } from "../engine/narrative";
import { ROLES } from "../domain/roles";

/* The complete list of events. Properties are fixed ids, counts and enums, and
 * every object is strict, so there is no field that could carry résumé text,
 * profile text or a name. docs/09-analytics-tracking-plan.md is the reference. */

const roleId = z.enum(ROLES.map((r) => r.id) as [string, ...string[]]);
const lensId = z.enum(LENSES.map((l) => l.id) as [string, ...string[]]);
const count = z.number().int().min(0).max(100);

export const EVENT_PROPS = {
  onboarding_started: z.strictObject({}),
  onboarding_step_completed: z.strictObject({ step: z.number().int().min(1).max(5), skipped: z.boolean() }),
  onboarding_completed: z.strictObject({ experiences: count, interests: count }),
  recommendation_viewed: z.strictObject({ roleId, mode: z.enum(["for-you", "outside"]) }),
  recommendation_saved: z.strictObject({ roleId, lessExpected: z.boolean() }),
  recommendation_dismissed: z.strictObject({ roleId, reason: z.enum(["work", "industry", "known", "other"]) }),
  recommendation_explanation_opened: z.strictObject({ roleId }),
  recommendation_more_like: z.strictObject({ roleId }),
  recommendation_criteria_changed: z.strictObject({ action: z.enum(["weights", "interests", "reset"]) }),
  careers_compared: z.strictObject({ count: z.number().int().min(2).max(3) }),
  career_path_explored: z.strictObject({ roleId: roleId.optional(), view: z.enum(["map", "list", "detail"]) }),
  positioning_generated: z.strictObject({ lensId }),
  positioning_edited: z.strictObject({ lensId, field: z.enum(["headline", "value", "linkedin", "intro"]) }),
  positioning_saved: z.strictObject({ lensId }),
  next_step_saved: z.strictObject({ roleId: roleId.optional() }),
  feedback_submitted: z.strictObject({ topic: z.enum(["recommendations", "identity", "paths", "onboarding", "other"]), rating: z.number().int().min(1).max(5) }),
} as const;

/** Named in the tracking plan and reserved until the features exist in Phase 2. */
export const PLANNED_EVENTS = ["decision_comparison_created", "roadmap_action_added", "roadmap_action_completed"] as const;

export type EventName = keyof typeof EVENT_PROPS;
export type EventProps<N extends EventName> = z.infer<(typeof EVENT_PROPS)[N]>;
export const EVENT_NAMES = Object.keys(EVENT_PROPS) as [EventName, ...EventName[]];

export const EventSchema = z.strictObject({
  name: z.enum(EVENT_NAMES),
  props: z.record(z.string(), z.unknown()),
  session: z.string().regex(/^[a-z0-9]{8,32}$/),
  mode: z.enum(["self", "demo"]),
  at: z.number().int(),
}).superRefine((e, ctx) => {
  const r = EVENT_PROPS[e.name].safeParse(e.props);
  if (!r.success) ctx.addIssue({ code: "custom", message: `Invalid properties for ${e.name}` });
});
export type AnalyticsEvent = z.infer<typeof EventSchema>;
