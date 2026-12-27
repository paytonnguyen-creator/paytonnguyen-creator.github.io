import { z } from "zod";
import { LIMITS, ProfileSchema } from "./schema";

/* The contract for AI drafting, shared by the server route and the client. */
export const DraftRequestSchema = z.strictObject({
  lensId: z.string().max(40),
  profile: ProfileSchema.pick({ disciplines: true, minors: true, experiences: true, interests: true }).strict(),
});
export type DraftRequest = z.infer<typeof DraftRequestSchema>;

/** What the model must return. Each field names the experiences it relied on. */
export const ModelDraftSchema = z.object({
  headline: z.string(),
  value: z.string(),
  linkedin: z.string(),
  intro: z.string(),
  evidence: z.array(z.string()).describe("Ids of the experiences the draft relies on"),
});
const text = (max: number) => z.string().trim().min(1).max(max);
export const DraftSchema = z.object({ headline: text(240), value: text(LIMITS.narrativeText), linkedin: text(220), intro: text(LIMITS.narrativeText), evidence: z.array(z.string()).max(LIMITS.experiences) });
export type Draft = z.infer<typeof DraftSchema>;
