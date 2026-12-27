import { ROLE_BY_ID, ROLES, type Role } from "../domain/roles";
import type { FeedbackSignal, Profile, Weights } from "../domain/schema";
import { DISCIPLINES, FAMILIES, INTERESTS, WORK_STYLES, type FamilyId, type InterestId, type SkillId, type WorkStyleId } from "../domain/taxonomy";
import { studyNames, gatherEvidence, hasAnyEvidence, joinList, skillName, type EvidenceMap, type SkillEvidence } from "./evidence";

/* A transparent, rule based ranking. The same inputs always give the same
 * order, and every number here can be shown to the person it describes.
 * docs/12-recommendation-engine.md explains the reasoning. */

export type PartKey = keyof Weights;
export type ScorePart = { key: PartKey; label: string; value: number; share: number; used: boolean; detail: string };
export type Band = "strong" | "some" | "new";
export const BANDS: Record<Band, { label: string; note: string }> = {
  strong: { label: "Strong evidence overlap", note: "Your background already shows most of what this role uses." },
  some: { label: "Some evidence overlap", note: "You have a base to build on and clear gaps to close." },
  new: { label: "Mostly new ground", note: "Interest may be real, but the evidence is still to come." },
};

export type Recommendation = {
  role: Role;
  score: number;
  base: number;
  adjustment: number;
  coverage: number;
  band: Band;
  parts: ScorePart[];
  matched: SkillEvidence[];
  gaps: { skill: SkillId; required: boolean; studied: boolean }[];
  lessExpected: boolean;
  why: string;
};

export const REQUIRED_WEIGHT = 2;
export const PREFERRED_WEIGHT = 1;
export const MAX_ADJUSTMENT = 0.2;
const TAG_STEP = 0.25;
const SIGNAL_VALUE = { save: 1, more: 2, dismiss: -2 } as const;

type Tag = `i:${InterestId}` | `w:${WorkStyleId}`;
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

export function coverageOf(role: Role, evidence: EvidenceMap): number {
  const total = role.required.length * REQUIRED_WEIGHT + role.preferred.length * PREFERRED_WEIGHT;
  const got = role.required.reduce((n, s) => n + REQUIRED_WEIGHT * evidence[s].strength, 0) + role.preferred.reduce((n, s) => n + PREFERRED_WEIGHT * evidence[s].strength, 0);
  return got / total;
}

/** Interests and kinds of work a signal touches. The dismissal reason decides which. */
function tagsFor(signal: FeedbackSignal): Tag[] {
  const role = ROLE_BY_ID[signal.roleId];
  if (!role) return [];
  const interests = role.interests.map((i) => `i:${i}` as Tag);
  const work = role.work.map((w) => `w:${w}` as Tag);
  if (signal.kind !== "dismiss") return [...interests, ...work];
  if (signal.reason === "industry") return interests;
  if (signal.reason === "work") return work;
  return []; // "Already know it" and "Something else" say nothing about preferences.
}

export type Affinity = { tag: Tag; label: string; value: number };
export function affinities(signals: FeedbackSignal[]): Affinity[] {
  const sums = new Map<Tag, number>();
  for (const s of signals) for (const t of tagsFor(s)) sums.set(t, (sums.get(t) ?? 0) + SIGNAL_VALUE[s.kind]);
  return [...sums].map(([tag, n]) => {
    const id = tag.slice(2);
    const label = tag.startsWith("i:") ? INTERESTS[id as InterestId].label : WORK_STYLES[id as WorkStyleId].label;
    return { tag, label, value: clamp(n * TAG_STEP, -1, 1) };
  }).filter((a) => a.value !== 0).sort((a, b) => Math.abs(b.value) - Math.abs(a.value) || a.label.localeCompare(b.label));
}

function adjustmentFor(role: Role, aff: Affinity[]): number {
  const tags = [...role.interests.map((i) => `i:${i}`), ...role.work.map((w) => `w:${w}`)];
  const sum = tags.reduce((n, t) => n + (aff.find((a) => a.tag === t)?.value ?? 0), 0);
  return (sum / tags.length) * MAX_ADJUSTMENT;
}

const overlap = <T,>(mine: T[], theirs: T[]) => theirs.filter((x) => mine.includes(x));
const LEAD: Record<PartKey, string> = { skills: "Evidence from your background", interests: "Interests you chose", work: "Work you enjoy", goals: "Goals you set" };

export function scoreRole(role: Role, profile: Profile, evidence: EvidenceMap, weights: Weights, aff: Affinity[]): Recommendation {
  const coverage = coverageOf(role, evidence);
  const sharedInterests = overlap(profile.interests, role.interests);
  const sharedWork = overlap(profile.work, role.work);
  const inGoals = profile.goals.includes(role.family);
  const matched = [...role.required, ...role.preferred].map((s) => evidence[s]).filter((e) => e.level !== "none").sort((a, b) => b.strength - a.strength);

  // A part the person has not answered is left out instead of counted against them.
  const raw: Record<PartKey, { value: number; used: boolean; detail: string }> = {
    skills: { value: coverage, used: hasAnyEvidence(evidence), detail: matched.length ? `${matched.length} of the ${role.required.length + role.preferred.length} skills this role uses appear in your background.` : "None of the skills this role uses appear in your background yet." },
    interests: { value: Math.min(1, sharedInterests.length / Math.min(2, role.interests.length)), used: profile.interests.length > 0, detail: sharedInterests.length ? `Touches ${joinList(sharedInterests.map((i) => INTERESTS[i].label.toLowerCase().replace(/^ai$/, "AI")))}.` : "Outside the interests you chose." },
    work: { value: Math.min(1, sharedWork.length / Math.min(2, role.work.length)), used: profile.work.length > 0, detail: sharedWork.length ? `Involves ${joinList(sharedWork.map((w) => WORK_STYLES[w].label.toLowerCase()))}.` : "Different from the kinds of work you chose." },
    goals: { value: inGoals ? 1 : profile.exploring ? 0.4 : 0, used: profile.goals.length > 0, detail: inGoals ? `Matches your goal in ${FAMILIES[role.family].label.toLowerCase()}.` : profile.exploring ? "Outside your stated goals, counted partly because you are still exploring." : "Outside your stated goals." },
  };
  const keys = Object.keys(raw) as PartKey[];
  const totalWeight = keys.reduce((n, k) => n + (raw[k].used ? weights[k] : 0), 0);
  const parts = keys.map((k) => ({ key: k, label: LEAD[k], value: raw[k].value, used: raw[k].used, detail: raw[k].detail, share: raw[k].used && totalWeight > 0 ? (weights[k] * raw[k].value) / totalWeight : 0 }));
  const base = parts.reduce((n, p) => n + p.share, 0);
  const adjustment = adjustmentFor(role, aff);

  const expected = new Set<FamilyId>([...profile.disciplines, ...profile.minors].flatMap((d) => DISCIPLINES[d].expected));
  const lessExpected = profile.disciplines.length + profile.minors.length > 0 && !expected.has(role.family) && !profile.goals.includes(role.family) && coverage >= 0.25;

  const gaps = [...role.required.map((s) => ({ s, required: true })), ...role.preferred.map((s) => ({ s, required: false }))]
    .filter(({ s }) => evidence[s].level !== "demonstrated")
    .map(({ s, required }) => ({ skill: s, required, studied: evidence[s].level === "studied" }))
    .sort((a, b) => Number(b.required) - Number(a.required) || Number(a.studied) - Number(b.studied));

  return { role, base, adjustment, score: clamp(base + adjustment, 0, 1), coverage, band: coverage >= 0.5 ? "strong" : coverage >= 0.28 ? "some" : "new", parts, matched, gaps, lessExpected, why: whySentence(role, profile, matched, sharedInterests, sharedWork) };
}

function whySentence(role: Role, profile: Profile, matched: SkillEvidence[], interests: InterestId[], work: WorkStyleId[]): string {
  const shown = matched.filter((e) => e.level === "demonstrated").sort((a, b) => Number(role.required.includes(b.skill)) - Number(role.required.includes(a.skill)));
  const best = shown[0];
  if (best) {
    // The first source is always the strongest one, so credit goes to the right experience.
    const source = best.sources[0].label;
    const also = shown.find((e) => e.sources[0].label !== source);
    const verb = role.required.includes(best.skill) ? "a core skill here" : "a helpful skill here";
    return `${source} shows ${skillName(best.skill)}, ${verb}.${also ? ` ${also.sources[0].label} adds ${skillName(also.skill)}.` : ""}`;
  }
  if (matched.length) return `${studyNames(profile) || "Your coursework"} introduces ${joinList(matched.slice(0, 2).map((e) => skillName(e.skill)))}. You would need to show both in practice.`;
  if (interests.length || work.length) return `It connects to what you enjoy, ${joinList([...interests.map((i) => INTERESTS[i].label.toLowerCase().replace(/^ai$/, "AI")), ...work.map((w) => WORK_STYLES[w].label.toLowerCase())].slice(0, 2))}. Your background does not show evidence for it yet.`;
  return `${role.label} sits outside what you have told us so far, which can make it worth a look.`;
}

export type FeedMode = "for-you" | "outside";

export function recommend(profile: Profile, weights: Weights, signals: FeedbackSignal[]): Recommendation[] {
  const evidence = gatherEvidence(profile);
  const aff = affinities(signals);
  return ROLES.map((r) => scoreRole(r, profile, evidence, weights, aff)).sort((a, b) => b.score - a.score || a.role.label.localeCompare(b.role.label));
}

/* Two neighbors from one family are fine. A third waits until something else
 * has appeared, so one family cannot fill the first screen. */
export function diversify(list: Recommendation[]): Recommendation[] {
  const pool = [...list];
  const out: Recommendation[] = [];
  while (pool.length) {
    const [a, b] = out.slice(-2);
    const blocked = a && b && a.role.family === b.role.family ? a.role.family : null;
    const at = Math.max(0, pool.findIndex((r) => r.role.family !== blocked));
    out.push(...pool.splice(at, 1));
  }
  return out;
}

export const OUTSIDE_SKIP = 8;
export function feed(all: Recommendation[], mode: FeedMode, dismissed: string[]): Recommendation[] {
  const open = all.filter((r) => !dismissed.includes(r.role.id));
  if (mode === "for-you") return diversify(open);
  // Outside mode ignores preferences and asks only what the evidence could support.
  return diversify([...open.slice(OUTSIDE_SKIP)].sort((a, b) => b.coverage - a.coverage));
}

/** Shared skills count most, with a small lift for paths the role content names as related. */
export function similarRoles(id: string, limit = 3): { role: Role; shared: SkillId[] }[] {
  const base = ROLE_BY_ID[id];
  if (!base) return [];
  const mine = [...base.required, ...base.preferred];
  return ROLES.filter((r) => r.id !== id).map((role) => {
    const theirs = [...role.required, ...role.preferred];
    const shared = theirs.filter((s) => mine.includes(s));
    const union = new Set([...mine, ...theirs]).size;
    return { role, shared, sim: shared.length / union + (base.related.includes(role.id) ? 0.15 : 0) };
  }).sort((a, b) => b.sim - a.sim).slice(0, limit).map(({ role, shared }) => ({ role, shared }));
}
