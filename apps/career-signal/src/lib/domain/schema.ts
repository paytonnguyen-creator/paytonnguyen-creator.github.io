import { z } from "zod";
import { DISCIPLINE_IDS, EXPERIENCE_KIND_IDS, FAMILY_IDS, INTEREST_IDS, SKILL_IDS, WORK_STYLE_IDS } from "./taxonomy";

/* Everything stored on the device is parsed through these schemas on the way
 * back in, so a stale or edited record can never crash the product. */

export const LIMITS = { experiences: 12, title: 80, detail: 600, name: 40, narrativeText: 900, savedVersions: 20 } as const;

export const ExperienceSchema = z.object({
  id: z.string().min(1).max(64),
  kind: z.enum(EXPERIENCE_KIND_IDS),
  title: z.string().trim().min(1).max(LIMITS.title),
  detail: z.string().max(LIMITS.detail).default(""),
  skills: z.array(z.enum(SKILL_IDS)).max(8),
});
export type Experience = z.infer<typeof ExperienceSchema>;

export const ProfileSchema = z.object({
  name: z.string().max(LIMITS.name).default(""),
  disciplines: z.array(z.enum(DISCIPLINE_IDS)).max(3).default([]),
  minors: z.array(z.enum(DISCIPLINE_IDS)).max(2).default([]),
  experiences: z.array(ExperienceSchema).max(LIMITS.experiences).default([]),
  interests: z.array(z.enum(INTEREST_IDS)).default([]),
  work: z.array(z.enum(WORK_STYLE_IDS)).default([]),
  goals: z.array(z.enum(FAMILY_IDS)).default([]),
  exploring: z.boolean().default(true),
});
export type Profile = z.infer<typeof ProfileSchema>;

export const WeightsSchema = z.object({
  skills: z.number().min(0).max(100),
  interests: z.number().min(0).max(100),
  work: z.number().min(0).max(100),
  goals: z.number().min(0).max(100),
});
export type Weights = z.infer<typeof WeightsSchema>;
export const DEFAULT_WEIGHTS: Weights = { skills: 40, interests: 25, work: 25, goals: 10 };

export const DISMISS_REASONS = {
  work: "The day to day work does not appeal to me",
  industry: "The subject matter does not interest me",
  known: "I already know about this path",
  other: "Something else",
} as const;
export type DismissReason = keyof typeof DISMISS_REASONS;

export const FeedbackSignalSchema = z.object({
  roleId: z.string(),
  kind: z.enum(["save", "more", "dismiss"]),
  reason: z.enum(["work", "industry", "known", "other"]).optional(),
  at: z.number(),
});
export type FeedbackSignal = z.infer<typeof FeedbackSignalSchema>;

export const NARRATIVE_FIELDS = ["headline", "value", "linkedin", "intro"] as const;
export type NarrativeField = (typeof NARRATIVE_FIELDS)[number];

export const SavedNarrativeSchema = z.object({
  id: z.string(),
  lensId: z.string(),
  name: z.string().max(60),
  edits: z.partialRecord(z.enum(NARRATIVE_FIELDS), z.string().max(LIMITS.narrativeText)),
  updatedAt: z.number(),
});
export type SavedNarrative = z.infer<typeof SavedNarrativeSchema>;

export const SavedStepSchema = z.object({
  id: z.string(),
  skillId: z.enum(SKILL_IDS),
  roleId: z.string().optional(),
  at: z.number(),
});
export type SavedStep = z.infer<typeof SavedStepSchema>;

export const FeedbackEntrySchema = z.object({
  id: z.string(),
  topic: z.enum(["recommendations", "identity", "paths", "onboarding", "other"]),
  rating: z.number().int().min(1).max(5),
  text: z.string().max(1000).default(""),
  at: z.number(),
});
export type FeedbackEntry = z.infer<typeof FeedbackEntrySchema>;

export const WorkspaceSchema = z.object({
  version: z.literal(1),
  profile: ProfileSchema,
  onboarding: z.object({ step: z.number().int().min(0).max(4), completedAt: z.number().nullable() }),
  weights: WeightsSchema,
  signals: z.array(FeedbackSignalSchema).max(300),
  saved: z.array(z.string()).max(100),
  dismissed: z.array(z.string()).max(100),
  steps: z.array(SavedStepSchema).max(50),
  narratives: z.array(SavedNarrativeSchema).max(LIMITS.savedVersions),
  activeNarrativeId: z.string().nullable(),
  feedback: z.array(FeedbackEntrySchema).max(100),
});
export type Workspace = z.infer<typeof WorkspaceSchema>;

export const EMPTY_PROFILE: Profile = { name: "", disciplines: [], minors: [], experiences: [], interests: [], work: [], goals: [], exploring: true };

export const emptyWorkspace = (): Workspace => ({
  version: 1,
  profile: { ...EMPTY_PROFILE },
  onboarding: { step: 0, completedAt: null },
  weights: { ...DEFAULT_WEIGHTS },
  signals: [],
  saved: [],
  dismissed: [],
  steps: [],
  narratives: [],
  activeNarrativeId: null,
  feedback: [],
});
