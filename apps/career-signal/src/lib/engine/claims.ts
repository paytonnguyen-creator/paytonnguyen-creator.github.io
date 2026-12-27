import type { Profile } from "../domain/schema";
import { SKILL_IDS, SKILLS } from "../domain/taxonomy";
import { gatherEvidence } from "./evidence";

/* Looks for statements the profile cannot back up. It runs on text people edit
 * and on every AI draft. It is a set of rules, so it can miss things, and the
 * interface says that too. */

export type ClaimFlag = { kind: "number" | "seniority" | "outcome" | "skill"; match: string; message: string };

const SENIORITY = /\b(expert|expertise|seasoned|world[- ]class|proven track record|senior|years of experience|certified|award[- ]winning|thought leader|guru|mastery|mastered)\b/gi;
const OUTCOME = /\b(increased|grew|reduced|boosted|doubled|tripled|saved|generated|improved)\b/gi;
const LEADING = /\b(led|managed|directed|supervised|founded)\b/gi;
const SCALE = /\b(dozens|hundreds|thousands|millions)\b/gi;
const ASPIRING = /\b(want|wants|hope|hopes|learning|building toward|build toward|exploring|interested|next step|still|plan to|working toward|aspiring|goal is|not yet|developing)\b/i;

export function checkClaims(text: string, profile: Profile): ClaimFlag[] {
  const flags: ClaimFlag[] = [];
  const known = profile.experiences.map((x) => `${x.title} ${x.detail}`).join(" ").toLowerCase();
  const evidence = gatherEvidence(profile);
  const push = (kind: ClaimFlag["kind"], match: string, message: string) => {
    if (!flags.some((f) => f.kind === kind && f.match.toLowerCase() === match.toLowerCase())) flags.push({ kind, match, message });
  };
  // Experience titles are the person's own facts, so quoting one is never a claim.
  let body = text;
  for (const x of profile.experiences) body = body.split(x.title).join(" ");

  for (const m of body.match(/\d[\d,.]*\d%?|\d%?/g) ?? []) {
    const digits = m.replace(/[^\d]/g, "");
    if (!new RegExp(`(^|\\D)${digits}(\\D|$)`).test(known.replace(/,/g, ""))) push("number", m, `The number ${m} does not appear in your experiences.`);
  }
  for (const m of body.match(SCALE) ?? []) if (!known.includes(m.toLowerCase())) push("number", m, `Nothing in your experiences mentions ${m.toLowerCase()}.`);
  for (const m of body.match(SENIORITY) ?? []) push("seniority", m, `"${m}" is a strong claim. A specific example will be more convincing.`);

  for (const sentence of body.split(/(?<=[.!?])\s+|\s\|\s|\n/)) {
    if (ASPIRING.test(sentence)) continue;
    for (const m of sentence.match(OUTCOME) ?? []) if (!known.includes(m.toLowerCase())) push("outcome", m, `"${m}" describes a result that your experiences do not mention.`);
    if (evidence.leadership.level === "none") for (const m of sentence.match(LEADING) ?? []) if (!known.includes(m.toLowerCase())) push("outcome", m, `"${m}" suggests leadership that your experiences do not show.`);
    const s = sentence.toLowerCase();
    for (const id of SKILL_IDS) {
      if (evidence[id].level !== "none") continue;
      const { label, phrase } = SKILLS[id];
      if (new RegExp(`\\b(${label.toLowerCase()}|${phrase.toLowerCase()})\\b`).test(s)) push("skill", label, `${label} has no evidence in your profile yet.`);
    }
  }
  return flags;
}
