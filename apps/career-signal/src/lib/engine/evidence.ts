import type { Experience, Profile } from "../domain/schema";
import { DISCIPLINES, EXPERIENCE_KINDS, SKILL_IDS, SKILLS, type DisciplineId, type SkillId } from "../domain/taxonomy";

/** demonstrated = applied outside a class. studied = coursework or major. */
export type EvidenceLevel = "demonstrated" | "studied" | "none";
export type EvidenceSource = { type: "experience" | "discipline"; id: string; label: string };
export type SkillEvidence = { skill: SkillId; level: EvidenceLevel; strength: number; sources: EvidenceSource[] };
export type EvidenceMap = Record<SkillId, SkillEvidence>;

export const DISCIPLINE_STRENGTH = 0.35;
export const MINOR_STRENGTH = 0.25;
/** What the engine needs to know about a person. Minors are optional so that a map can be drawn from fields alone. */
export type Background = Pick<Profile, "disciplines" | "experiences"> & { minors?: DisciplineId[] };
const REPEAT_BONUS = 0.1;

/* Strength is the best single source plus a small bonus for each further one,
 * so ten class mentions can never outrank one real application by much. */
export function gatherEvidence(profile: Background): EvidenceMap {
  const map = {} as EvidenceMap;
  for (const id of SKILL_IDS) map[id] = { skill: id, level: "none", strength: 0, sources: [] };
  const best = {} as Record<SkillId, number>;

  const add = (id: SkillId, strength: number, level: EvidenceLevel, source: EvidenceSource) => {
    const e = map[id];
    e.sources.push(source);
    best[id] = Math.max(best[id] ?? 0, strength);
    if (level === "demonstrated" || e.level === "none") e.level = level;
    e.strength = Math.min(1, best[id] + REPEAT_BONUS * (e.sources.length - 1));
  };

  // Experiences first so the strongest evidence is always listed first.
  const ordered = [...profile.experiences].sort((a, b) => EXPERIENCE_KINDS[b.kind].strength - EXPERIENCE_KINDS[a.kind].strength);
  for (const x of ordered)
    for (const s of new Set(x.skills))
      add(s, EXPERIENCE_KINDS[x.kind].strength, x.kind === "course" ? "studied" : "demonstrated", { type: "experience", id: x.id, label: x.title });
  for (const d of profile.disciplines)
    for (const s of DISCIPLINES[d].builds) add(s, DISCIPLINE_STRENGTH, "studied", { type: "discipline", id: d, label: DISCIPLINES[d].label });
  for (const d of profile.minors ?? [])
    if (!profile.disciplines.includes(d)) for (const s of DISCIPLINES[d].builds) add(s, MINOR_STRENGTH, "studied", { type: "discipline", id: d, label: minorName(d) });
  return map;
}

export const demonstrated = (map: EvidenceMap): SkillEvidence[] =>
  Object.values(map).filter((e) => e.level === "demonstrated").sort((a, b) => b.strength - a.strength || b.sources.length - a.sources.length);

export const hasAnyEvidence = (map: EvidenceMap) => Object.values(map).some((e) => e.level !== "none");

/** Suggests skills by matching a fixed list of terms. The user confirms each one. */
export function suggestSkills(text: string, limit = 6): SkillId[] {
  const hay = ` ${text.toLowerCase().replace(/\s+/g, " ")} `;
  return SKILL_IDS.map((id) => ({ id, hits: SKILLS[id].terms.filter((t) => hay.includes(t)).length }))
    .filter((x) => x.hits > 0).sort((a, b) => b.hits - a.hits).slice(0, limit).map((x) => x.id);
}

export function joinList(items: string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

export const disciplineNames = (ids: DisciplineId[]) => joinList(ids.filter((d) => d !== "undeclared").map((d) => DISCIPLINES[d].label));

export const minorName = (d: DisciplineId) => `${DISCIPLINES[d].label} minor`;
/** Majors and minors in one phrase, such as "Data Science and Economics minor". */
export const studyNames = (p: Pick<Profile, "disciplines" | "minors">) => joinList([...p.disciplines.filter((d) => d !== "undeclared").map((d) => DISCIPLINES[d].label), ...p.minors.map(minorName)]);

/** A skill label as it reads in the middle of a sentence. */
export const skillName = (id: SkillId) => SKILLS[id].label.toLowerCase().replace("sql", "SQL");

const ROLE_TITLE = /\b(assistant|intern|fellow|lead|leader|volunteer|analyst|coordinator|manager|president|director|tutor|mentor|captain|editor|developer|designer|associate|barista|cashier|server|officer|chair)\b/i;

/** Refers to an experience inside a sentence written in the first person. */
export function experienceRef(x: Experience): string {
  if (ROLE_TITLE.test(x.title)) return `my role as ${x.title}`;
  switch (x.kind) {
    case "work": case "leadership": case "volunteer": return `my time with ${x.title}`;
    case "research": return `my research on ${x.title}`;
    case "project": return `my project, ${x.title}`;
    case "course": return `a class project, ${x.title}`;
  }
}
