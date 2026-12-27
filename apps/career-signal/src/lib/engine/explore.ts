import { ROLES, type Role } from "../domain/roles";
import type { Profile } from "../domain/schema";
import { DISCIPLINES, type DisciplineId, type SkillId } from "../domain/taxonomy";
import { gatherEvidence, joinList, minorName, skillName, type Background, type EvidenceLevel, type EvidenceMap } from "./evidence";
import { coverageOf } from "./recommend";

export type Origin = { id: string; label: string; kind: "discipline" | "experience"; skills: { id: SkillId; level: Exclude<EvidenceLevel, "none"> }[] };
export type PathRole = { role: Role; coverage: number; has: SkillId[]; missing: SkillId[] };
export type PathMap = { origins: Origin[]; skills: SkillId[]; roles: PathRole[]; evidence: EvidenceMap };

/** Origins lead to skills, and skills lead to roles. The same data feeds the map and the list. */
export function buildPathMap(disciplines: DisciplineId[], experiences: Profile["experiences"], maxRoles = 6, maxSkills = 9, minors: DisciplineId[] = []): PathMap {
  const evidence = gatherEvidence({ disciplines, experiences, minors });
  const origins: Origin[] = [
    ...[...disciplines, ...minors.filter((m) => !disciplines.includes(m))].map((d) => ({ id: d as string, label: disciplines.includes(d) ? DISCIPLINES[d].label : minorName(d), kind: "discipline" as const, skills: DISCIPLINES[d].builds.map((id) => ({ id: id as SkillId, level: "studied" as const })) })),
    ...experiences.map((x) => ({ id: x.id, label: x.title, kind: "experience" as const, skills: x.skills.map((id) => ({ id, level: x.kind === "course" ? ("studied" as const) : ("demonstrated" as const) })) })),
  ];
  const roles = ROLES.map((role) => {
    const all = [...role.required, ...role.preferred];
    return { role, coverage: coverageOf(role, evidence), has: all.filter((s) => evidence[s].level !== "none"), missing: role.required.filter((s) => evidence[s].level === "none") };
  }).filter((r) => r.has.length > 0).sort((a, b) => b.coverage - a.coverage || b.has.length - a.has.length).slice(0, maxRoles);
  // The map shows the skills that connect the most careers. Required uses count double.
  const reach = (s: SkillId) => roles.reduce((n, r) => n + (r.role.required.includes(s) ? 2 : r.role.preferred.includes(s) ? 1 : 0), 0);
  const all = [...new Set(origins.flatMap((o) => o.skills.map((s) => s.id)))].filter((s) => reach(s) > 0);
  const ranked = [...all].sort((a, b) => reach(b) - reach(a) || evidence[b].strength - evidence[a].strength);
  // Each origin keeps its best skill first, so no part of a background is left without a line.
  const best = origins.map((o) => ranked.find((s) => o.skills.some((x) => x.id === s))).filter((s) => s !== undefined);
  const top = new Set([...new Set([...best, ...ranked])].slice(0, maxSkills));
  const skills = all.filter((s) => top.has(s));
  return { origins, skills, roles, evidence };
}

export type Connection = { a: string; b: string; role: Role; fromA: SkillId[]; fromB: SkillId[]; text: string; gain: number };

/* A connection exists when two parts of a background each supply something the
 * role needs and the other part lacks. */
export function connections(profile: Background, limit = 3): Connection[] {
  const { origins } = buildPathMap(profile.disciplines, profile.experiences, 6, 9, profile.minors);
  const found: Connection[] = [];
  for (let i = 0; i < origins.length; i++)
    for (let j = i + 1; j < origins.length; j++) {
      const [A, B] = [origins[i], origins[j]];
      const a = A.skills.map((s) => s.id), b = B.skills.map((s) => s.id);
      for (const role of ROLES) {
        const needs = [...role.required, ...role.preferred];
        const fromA = needs.filter((s) => a.includes(s) && !b.includes(s));
        const fromB = needs.filter((s) => b.includes(s) && !a.includes(s));
        if (!fromA.length || !fromB.length) continue;
        const req = [...fromA, ...fromB].filter((s) => role.required.includes(s)).length;
        found.push({ a: A.label, b: B.label, role, fromA, fromB, gain: req * 2 + fromA.length + fromB.length - Math.abs(fromA.length - fromB.length) * 0.5, text: `${A.label} brings ${joinList(fromA.slice(0, 2).map(skillName))}. ${B.label} brings ${joinList(fromB.slice(0, 2).map(skillName))}.` });
      }
    }
  const out: Connection[] = [];
  for (const c of found.sort((x, y) => y.gain - x.gain)) {
    if (out.some((o) => o.role.id === c.role.id || (o.a === c.a && o.b === c.b))) continue;
    out.push(c);
    if (out.length === limit) break;
  }
  return out;
}
