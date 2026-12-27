import { ROLE_BY_ID, type Role } from "../domain/roles";
import type { NarrativeField, Profile } from "../domain/schema";
import { DISCIPLINES, SKILLS, type InterestId, type SkillId } from "../domain/taxonomy";
import { disciplineNames, experienceRef, gatherEvidence, joinList, skillName, type SkillEvidence } from "./evidence";

/* A lens is one honest way to read the same background. Text is assembled from
 * evidence, so a sentence about something the person has done always points at
 * the experience behind it. */

export type Lens = { id: string; label: string; focus: string; idea: string; core: SkillId[]; interests: InterestId[]; roles: string[]; industries: string[] };

export const LENSES: Lens[] = [
  { id: "human-product", label: "Human centered product", focus: "building products around real user needs", idea: "understanding people before deciding what to build", core: ["productSense", "userInterviews", "behavioral", "prioritization", "prototyping"], interests: ["design", "behavior", "technology", "ai"], roles: ["associate-product-manager", "product-manager", "ai-product-manager"], industries: ["Consumer software", "Education technology", "Health technology"] },
  { id: "business-analytics", label: "Business analytics", focus: "turning data into business decisions", idea: "using numbers to answer practical business questions", core: ["statistics", "dataviz", "spreadsheets", "sql", "businessModeling"], interests: ["data", "finance", "strategy"], roles: ["business-analyst", "bi-analyst", "product-analyst"], industries: ["Financial services", "Retail", "Technology"] },
  { id: "sustainability-strategy", label: "Sustainability strategy", focus: "connecting environmental goals with corporate strategy", idea: "seeing how environmental and economic factors shape business decisions", core: ["sustainability", "strategy", "businessModeling", "systems", "stakeholders"], interests: ["sustainability", "strategy"], roles: ["sustainability-strategy", "climate-product"], industries: ["Energy", "Consumer goods", "Consulting"] },
  { id: "technology-consulting", label: "Technology consulting", focus: "helping organizations change how they work with technology", idea: "seeing how technology, operations and people fit together", core: ["systems", "processImprovement", "stakeholders", "programming", "projectManagement"], interests: ["technology", "operations", "strategy"], roles: ["technology-consultant", "strategy-consultant"], industries: ["Consulting", "Public sector", "Energy"] },
  { id: "product-strategy", label: "Product strategy", focus: "deciding where products should go as customers and markets change", idea: "linking market evidence with product choices", core: ["strategy", "marketResearch", "businessModeling", "productSense", "segmentation"], interests: ["strategy", "technology", "entrepreneurship"], roles: ["product-strategy-analyst", "product-manager"], industries: ["Technology", "Media", "Climate technology"] },
  { id: "user-insight", label: "User and customer insight", focus: "explaining what people need and why", idea: "listening carefully and turning what people say into findings", core: ["userInterviews", "synthesis", "behavioral", "surveys", "usability"], interests: ["behavior", "design", "health"], roles: ["ux-researcher", "customer-insights", "customer-experience-analyst"], industries: ["Consumer software", "Health care", "Market research firms"] },
  { id: "operations", label: "Operations improvement", focus: "making everyday work run better", idea: "noticing where a process breaks and helping fix it", core: ["processImprovement", "projectManagement", "leadership", "systems", "metrics"], interests: ["operations", "sustainability"], roles: ["operations-analyst", "product-operations", "program-coordinator"], industries: ["Logistics", "Health care", "Food and hospitality"] },
  { id: "growth-story", label: "Growth and messaging", focus: "helping the right people discover a product", idea: "combining audience understanding with clear communication", core: ["storytelling", "writing", "segmentation", "presenting", "experimentation"], interests: ["media", "behavior", "entrepreneurship"], roles: ["product-marketing", "growth-analyst"], industries: ["Media", "Consumer goods", "Consumer software"] },
  { id: "finance", label: "Finance and planning", focus: "helping organizations use money well", idea: "being careful with numbers and clear about what they mean", core: ["finance", "spreadsheets", "accounting", "businessModeling", "presenting"], interests: ["finance", "strategy", "data"], roles: ["financial-analyst", "accountant", "risk-analyst"], industries: ["Financial services", "Consumer goods", "Technology"] },
  { id: "people", label: "People and workplaces", focus: "helping people do well at work", idea: "supporting people fairly and explaining things clearly", core: ["hiring", "stakeholders", "leadership", "presenting", "writing"], interests: ["people", "behavior"], roles: ["hr-generalist", "recruiter", "learning-development"], industries: ["Health care", "Technology", "Retail"] },
  { id: "client-relationships", label: "Client relationships", focus: "helping clients get what they need", idea: "listening to clients and following through", core: ["customerService", "stakeholders", "sales", "presenting", "projectManagement"], interests: ["people", "entrepreneurship"], roles: ["account-manager", "customer-success-manager", "sales-development"], industries: ["Business software", "Advertising", "Financial services"] },
];
export const LENS_BY_ID: Record<string, Lens> = Object.fromEntries(LENSES.map((l) => [l.id, l]));

export type Support = "supported" | "studied" | "aspiration";
export const SUPPORT: Record<Support, { label: string; note: string }> = {
  supported: { label: "Supported", note: "You have done this, and an experience shows it." },
  studied: { label: "Studied", note: "Your coursework covers it. You have not shown it in practice." },
  aspiration: { label: "Aspiration", note: "A direction you want to grow in. Say it as a goal." },
};
export type Statement = { text: string; support: Support; sources: string[] };

export type Narrative = {
  lens: Lens;
  fields: Record<NarrativeField, string>;
  statements: Statement[];
  strengths: SkillEvidence[];
  experiences: { id: string; title: string; skills: SkillId[] }[];
  roles: Role[];
  industries: string[];
  weaknesses: string[];
  proof: { text: string; skill?: SkillId }[];
  fit: number;
};

const phrase = (id: SkillId) => SKILLS[id].phrase;
const lower = (s: string) => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);

export function buildNarrative(lens: Lens, profile: Profile): Narrative {
  const evidence = gatherEvidence(profile);
  const core = lens.core.map((s) => evidence[s]);
  const shown = core.filter((e) => e.level === "demonstrated").sort((a, b) => b.strength - a.strength);
  const studied = core.filter((e) => e.level === "studied").sort((a, b) => b.strength - a.strength);
  const missing = core.filter((e) => e.level === "none");
  const fields = disciplineNames(profile.disciplines);
  const minors = disciplineNames(profile.minors);
  const minorWord = profile.minors.length > 1 ? "minors" : "minor";
  const who = `${fields ? `${fields} student` : "Student"}${minors ? ` and ${minors} ${minorWord}` : ""}`;
  const two = (list: SkillEvidence[]) => joinList(list.slice(0, 2).map((e) => phrase(e.skill)));

  const headline = shown.length ? `${who} with hands-on experience in ${two(shown)}, focused on ${lens.focus}` : studied.length ? `${who} building from coursework in ${two(studied)} toward ${lens.focus}` : `${who} exploring ${lens.focus}`;
  const value = shown.length ? `I bring practice in ${two(shown)} to teams that care about ${lens.idea}.${studied.length ? ` My coursework adds a foundation in ${two(studied)}.` : ""}` : `I want to contribute by ${lens.idea}.${studied.length ? ` My coursework gives me a foundation in ${two(studied)}, and I am looking for a place to apply it.` : " I am looking for a first project where I can show it."}`;
  const linkedin = [`${fields ? `${fields} Student` : "Student"}${minors ? `, ${minors} ${minorWord === "minor" ? "Minor" : "Minors"}` : ""}`, shown.length ? joinList(shown.slice(0, 2).map((e) => SKILLS[e.skill].label)) : null, `Exploring ${lens.label.toLowerCase()}`].filter(Boolean).join(" | ");

  const experiences = profile.experiences.map((x) => ({ x, skills: x.skills.filter((s) => lens.core.includes(s)) })).filter((r) => r.skills.length).sort((a, b) => b.skills.length - a.skills.length);
  const gap = missing[0] ?? studied[0];
  const intro = [
    fields ? `I study ${fields}${minors ? ` with a minor in ${minors}` : ""}.` : "I am a student who is still choosing a direction.",
    ...experiences.slice(0, 2).map(({ x, skills }, i) => `${i === 0 ? "In" : "Then in"} ${experienceRef(x)}, I practiced ${joinList(skills.slice(0, 2).map(phrase))}.`),
    experiences.length ? `That work connects to my interest in ${lens.focus}.` : `I am interested in ${lens.focus}, and I am looking for a first chance to practice it.`,
    gap ? `I am still developing ${skillName(gap.skill)}. My next step is to ${lower(SKILLS[gap.skill].nextStep)}` : null,
  ].filter(Boolean).join(" ");

  const statements: Statement[] = [
    ...shown.map((e) => ({ support: "supported" as const, text: `Has applied ${skillName(e.skill)}`, sources: e.sources.filter((s) => s.type === "experience").map((s) => s.label) })),
    ...studied.map((e) => ({ support: "studied" as const, text: `Has studied ${skillName(e.skill)}`, sources: e.sources.map((s) => s.label) })),
    ...missing.map((e) => ({ support: "aspiration" as const, text: `Wants to build ${skillName(e.skill)}`, sources: [] })),
    { support: "aspiration", text: `Wants to focus on ${lens.focus}`, sources: [] },
  ];

  const weaknesses = [
    ...missing.slice(0, 2).map((e) => `An interviewer may ask for an example of ${phrase(e.skill)}. You do not have one yet.`),
    ...studied.slice(0, 1).map((e) => `${SKILLS[e.skill].label} appears only in coursework, so it may be questioned.`),
    ...profile.disciplines.slice(0, 1).map((d) => DISCIPLINES[d].caution),
  ].slice(0, 3);

  const proof: Narrative["proof"] = [
    ...experiences.slice(0, 1).map(({ x }) => ({ text: `Write up ${x.title} as a short story with the situation, your decision and what changed.` })),
    ...[...missing, ...studied].slice(0, 2).map((e) => ({ text: SKILLS[e.skill].nextStep, skill: e.skill })),
  ];

  const interestHit = lens.interests.filter((i) => profile.interests.includes(i)).length / lens.interests.length;
  const fit = (core.reduce((n, e) => n + e.strength, 0) / core.length) * 0.65 + interestHit * 0.35;
  return { lens, fields: { headline, value, linkedin, intro }, statements, strengths: [...shown, ...studied], experiences: experiences.map(({ x, skills }) => ({ id: x.id, title: x.title, skills })), roles: lens.roles.map((r) => ROLE_BY_ID[r]), industries: lens.industries, weaknesses, proof, fit };
}

export const rankNarratives = (profile: Profile): Narrative[] => LENSES.map((l) => buildNarrative(l, profile)).sort((a, b) => b.fit - a.fit || a.lens.label.localeCompare(b.lens.label));
