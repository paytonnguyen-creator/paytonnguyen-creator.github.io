import { describe, expect, it } from "vitest";
import { PERSONAS } from "@/lib/domain/personas";
import { PRODUCT_UX_IDS, ROLE_BY_ID, ROLES } from "@/lib/domain/roles";
import { DEFAULT_WEIGHTS, EMPTY_PROFILE, ProfileSchema, type FeedbackSignal, type Profile } from "@/lib/domain/schema";
import { PAIRINGS, pairingsFor } from "@/lib/domain/pairings";
import { DISCIPLINES, FAMILIES, INTERESTS, MAJOR_GROUPS, MINOR_GROUPS, SKILLS, WORK_STYLES } from "@/lib/domain/taxonomy";
import { checkClaims } from "@/lib/engine/claims";
import { gatherEvidence, suggestSkills } from "@/lib/engine/evidence";
import { buildPathMap, connections } from "@/lib/engine/explore";
import { LENSES, rankNarratives } from "@/lib/engine/narrative";
import { diversify, feed, MAX_ADJUSTMENT, recommend, similarRoles } from "@/lib/engine/recommend";
import { parseResume } from "@/lib/engine/resume";

const [maya, theo, ines] = PERSONAS.map((p) => p.profile);
const rec = (p: Profile, signals: FeedbackSignal[] = [], w = DEFAULT_WEIGHTS) => recommend(p, w, signals);
const score = (p: Profile, id: string, signals: FeedbackSignal[] = []) => rec(p, signals).find((r) => r.role.id === id)!.score;

describe("content", () => {
  it("refers only to ids that exist", () => {
    expect(new Set(ROLES.map((r) => r.id)).size).toBe(ROLES.length);
    for (const r of ROLES) {
      for (const s of [...r.required, ...r.preferred]) expect(SKILLS[s]).toBeTruthy();
      for (const i of r.interests) expect(INTERESTS[i]).toBeTruthy();
      for (const w of r.work) expect(WORK_STYLES[w]).toBeTruthy();
      for (const x of r.related) { expect(ROLE_BY_ID[x], `${r.id} to ${x}`).toBeTruthy(); expect(x).not.toBe(r.id); }
      for (const b of r.backgrounds) expect(DISCIPLINES[b.discipline]).toBeTruthy();
      expect(FAMILIES[r.family]).toBeTruthy();
      expect(r.required.filter((s) => r.preferred.includes(s))).toEqual([]);
    }
    for (const l of LENSES) for (const r of l.roles) expect(ROLE_BY_ID[r]).toBeTruthy();
    expect(PRODUCT_UX_IDS).toHaveLength(12);
  });
  it("covers every area with at least two careers and complete content", () => {
    for (const f of Object.keys(FAMILIES)) expect(ROLES.filter((r) => r.family === f).length, f).toBeGreaterThanOrEqual(2);
    for (const r of ROLES) for (const list of [r.responsibilities, r.required, r.preferred, r.industries, r.backgrounds, r.useful, r.learn, r.positioning, r.related]) expect(list.length, r.id).toBeGreaterThanOrEqual(2);
  });
  it("reaches corporate functions from ordinary evidence", () => {
    const top = (p: Partial<Profile>) => rec({ ...EMPTY_PROFILE, ...p }).slice(0, 4).map((r) => r.role.family);
    expect(top({ disciplines: ["accounting"], interests: ["finance"] })).toContain("finance");
    expect(top({ interests: ["people"], work: ["advise"], experiences: [{ id: "a", kind: "work", title: "Camp trainer", detail: "", skills: ["hiring", "stakeholders"] }] })).toContain("people");
    expect(suggestSkills("Barista who trained new staff and handled invoices")).toEqual(expect.arrayContaining(["customerService", "hiring", "accounting"]));
  });
  it("has valid demo profiles", () => { for (const p of PERSONAS) expect(ProfileSchema.safeParse(p.profile).success).toBe(true); });
});

describe("fields of study", () => {
  it("lists real fields once per group list and gives each one content", () => {
    for (const groups of [MAJOR_GROUPS, MINOR_GROUPS]) { const ids = groups.flatMap((g) => g.fields); expect(new Set(ids).size).toBe(ids.length); }
    const listed = new Set([...MAJOR_GROUPS, ...MINOR_GROUPS].flatMap((g) => g.fields));
    for (const [id, d] of Object.entries(DISCIPLINES)) if (id !== "undeclared") { expect(listed.has(id as never), id).toBe(true); expect(d.builds.length, id).toBeGreaterThanOrEqual(3); }
  });
  it("points every pairing at fields and careers people can reach", () => {
    expect(PAIRINGS).toHaveLength(15);
    for (const p of PAIRINGS) {
      expect(MAJOR_GROUPS.some((g) => g.fields.includes(p.major))).toBe(true);
      expect(MINOR_GROUPS.some((g) => g.fields.includes(p.minor))).toBe(true);
      for (const r of p.roles) expect(ROLE_BY_ID[r], r).toBeTruthy();
      expect(pairingsFor({ disciplines: [p.major], minors: [p.minor] })).toContain(p);
    }
  });
  it("counts a minor as studied, below a major, and never twice", () => {
    const major = gatherEvidence({ disciplines: ["economics"], experiences: [] }).statistics;
    const minor = gatherEvidence({ disciplines: [], minors: ["economics"], experiences: [] }).statistics;
    expect(minor.level).toBe("studied"); expect(minor.strength).toBeLessThan(major.strength);
    expect(gatherEvidence({ disciplines: ["economics"], minors: ["economics"], experiences: [] }).statistics.sources).toHaveLength(1);
  });
  it("still opens a profile saved before minors existed", () => expect(ProfileSchema.parse({ disciplines: ["infosci"] }).minors).toEqual([]));
  it("names the minor in a positioning", () => {
    const n = rankNarratives({ ...EMPTY_PROFILE, disciplines: ["physics"], minors: ["economics"] })[0];
    expect(n.fields.headline).toContain("Physics student and Economics minor"); expect(n.fields.intro).toContain("with a minor in Economics");
  });
});

describe("evidence", () => {
  it("never treats a major or a class project as demonstrated", () => {
    const e = gatherEvidence({ disciplines: ["datascience"], experiences: [{ id: "a", kind: "course", title: "Class", detail: "", skills: ["sql"] }] });
    expect(e.sql.level).toBe("studied");
    expect(Object.values(e).some((x) => x.level === "demonstrated")).toBe(false);
  });
  it("ranks one real application above several mentions in coursework", () => {
    const course = gatherEvidence({ disciplines: ["datascience", "compsci"], experiences: [{ id: "a", kind: "course", title: "Class", detail: "", skills: ["sql"] }] });
    const work = gatherEvidence({ disciplines: [], experiences: [{ id: "b", kind: "work", title: "Job", detail: "", skills: ["sql"] }] });
    expect(work.sql.strength).toBeGreaterThan(course.sql.strength);
  });
  it("suggests skills from plain words", () => expect(suggestSkills("Interviewed twelve students and built a Figma prototype")).toEqual(expect.arrayContaining(["userInterviews", "prototyping"])));
});

describe("recommendations", () => {
  it("is deterministic and bounded", () => {
    for (const p of [maya, theo, ines]) { expect(rec(p)).toEqual(rec(p)); for (const r of rec(p)) { expect(r.score).toBeGreaterThanOrEqual(0); expect(r.score).toBeLessThanOrEqual(1); } }
  });
  it("shows parts that add up to the total", () => { for (const r of rec(theo)) expect(r.parts.reduce((n, p) => n + p.share, 0)).toBeCloseTo(r.base, 10); });
  it("does not penalize unanswered questions", () => {
    const only = { ...EMPTY_PROFILE, interests: ["design" as const] };
    const top = rec(only)[0];
    expect(top.role.interests).toContain("design");
    expect(top.parts.filter((p) => p.used).map((p) => p.key)).toEqual(["interests"]);
  });
  it("survives an empty profile and zero weights", () => {
    expect(rec(EMPTY_PROFILE)).toHaveLength(ROLES.length);
    expect(rec(theo, [], { skills: 0, interests: 0, work: 0, goals: 0 }).every((r) => r.score === 0)).toBe(true);
  });
  it("moves with feedback, within a fixed limit, and only on the tags the reason names", () => {
    const at = 1, id = "ux-researcher", twin = "ux-designer";
    expect(score(maya, twin, [{ roleId: id, kind: "more", at }])).toBeGreaterThan(score(maya, twin));
    expect(score(maya, twin, [{ roleId: id, kind: "dismiss", reason: "work", at }])).toBeLessThan(score(maya, twin));
    expect(score(maya, twin, [{ roleId: id, kind: "dismiss", reason: "known", at }])).toBe(score(maya, twin));
    const many: FeedbackSignal[] = ROLES.map((r) => ({ roleId: r.id, kind: "dismiss", reason: "work", at }));
    for (const r of rec(theo, many)) expect(Math.abs(r.adjustment)).toBeLessThanOrEqual(MAX_ADJUSTMENT);
  });
  it("credits the strongest source in the reason", () => {
    for (const p of [maya, theo, ines]) for (const r of rec(p)) {
      const shown = r.matched.filter((e) => e.level === "demonstrated");
      if (shown.length) expect(p.experiences.some((x) => r.why.startsWith(x.title))).toBe(true);
    }
  });
  it("marks a path as less expected only with some evidence behind it", () => { for (const p of [maya, theo, ines]) for (const r of rec(p)) if (r.lessExpected) { expect(r.coverage).toBeGreaterThanOrEqual(0.25); expect(p.goals).not.toContain(r.role.family); } });
  it("limits runs of one family while others remain, and loses nothing", () => {
    const d = diversify(rec(ines));
    expect(new Set(d.map((r) => r.role.id)).size).toBe(ROLES.length);
    for (let i = 2; i < 12; i++) expect(new Set([d[i], d[i - 1], d[i - 2]].map((r) => r.role.family)).size).toBeGreaterThan(1);
  });
  it("hides dismissed careers in both views", () => { for (const m of ["for-you", "outside"] as const) expect(feed(rec(maya), m, ["ux-researcher"]).some((r) => r.role.id === "ux-researcher")).toBe(false); });
  it("finds similar roles", () => expect(similarRoles("ux-researcher").map((r) => r.role.id)).not.toContain("ux-researcher"));
});

describe("path map", () => {
  it("connects cognitive science and data science to the expected careers", () => {
    const ids = buildPathMap(["cogsci", "datascience"], [], 12).roles.map((r) => r.role.id);
    expect(ids).toEqual(expect.arrayContaining(["product-analyst", "hci-researcher", "behavioral-analyst"]));
  });
  it("only reports connections where both sides contribute", () => { for (const p of [maya, theo, ines]) for (const c of connections(p)) { expect(c.fromA.length).toBeGreaterThan(0); expect(c.fromB.length).toBeGreaterThan(0); } });
  it("draws a line from every experience that builds a relevant skill", () => {
    for (const { profile } of PERSONAS) {
      const map = buildPathMap(profile.disciplines, profile.experiences);
      for (const o of map.origins) expect(o.skills.some((x) => map.skills.includes(x.id)), o.label).toBe(true);
      expect(map.skills.length).toBeLessThanOrEqual(9);
    }
  });
  it("handles nothing selected", () => expect(buildPathMap([], []).roles).toEqual([]));
});

describe("narratives", () => {
  const partial: Profile[] = [EMPTY_PROFILE, { ...EMPTY_PROFILE, disciplines: ["undeclared"] }, { ...EMPTY_PROFILE, disciplines: ["english"] }, maya, theo, ines];
  it("backs every supported statement with a named experience", () => {
    for (const p of partial) for (const n of rankNarratives(p)) for (const s of n.statements) {
      if (s.support === "supported") { expect(s.sources.length).toBeGreaterThan(0); for (const src of s.sources) expect(p.experiences.map((x) => x.title)).toContain(src); }
      if (s.support === "aspiration") expect(s.text.startsWith("Wants")).toBe(true);
    }
  });
  it("passes its own claim check and fits its limits", () => {
    for (const p of partial) for (const n of rankNarratives(p)) {
      for (const [f, t] of Object.entries(n.fields)) expect(checkClaims(t, p), `${n.lens.id} ${f}. ${t}`).toEqual([]);
      expect(n.fields.linkedin.length).toBeLessThanOrEqual(220);
      expect(n.fields.headline.length).toBeLessThanOrEqual(240);
      expect(n.fields.intro.length).toBeLessThanOrEqual(900);
    }
  });
});

describe("claim check", () => {
  const kinds = (t: string) => checkClaims(t, theo).map((f) => f.kind);
  it("flags numbers, seniority, results and unproven skills", () => {
    expect(kinds("Cut costs by 40%")).toContain("number");
    expect(kinds("A seasoned analyst")).toContain("seniority");
    expect(kinds("Increased revenue for the city")).toContain("outcome");
    expect(kinds("Skilled in usability testing")).toContain("skill");
    expect(kinds("Reached thousands of residents")).toContain("number");
  });
  it("allows goals and facts already in the profile", () => {
    expect(kinds("I am still learning usability testing.")).toEqual([]);
    const p = { ...theo, experiences: [{ ...theo.experiences[0], detail: "Reduced waste by 12% across 3 halls" }] };
    expect(checkClaims("I reduced waste by 12% in 3 halls.", p)).toEqual([]);
  });
});

describe("résumé reading", () => {
  const text = `JORDAN EXAMPLE\njordan@example.com | 555 010 2030\n\nEDUCATION\nExample University, BA Sociology\n\nEXPERIENCE\nLibrary Assistant, Example Library   Jan 2025 - Present\n• Trained new staff and coordinated the weekly schedule\n• Built a spreadsheet to track requests\n\nPROJECTS\nHousing survey project\n- Designed a survey and interviewed residents`;
  const found = parseResume(text);
  it("finds experiences and their skills", () => {
    expect(found.map((x) => x.title)).toEqual(["Library Assistant, Example Library", "Housing survey project"]);
    expect(found[0].kind).toBe("work");
    expect(found[0].skills).toEqual(expect.arrayContaining(["projectManagement", "spreadsheets"]));
    expect(found[1].skills).toEqual(expect.arrayContaining(["surveys", "userInterviews"]));
  });
  it("drops contact details and education", () => { const s = JSON.stringify(found); for (const x of ["example.com", "555", "Sociology"]) expect(s).not.toContain(x); });
  it("returns nothing for unusable text", () => expect(parseResume("hello there\nthis is a note")).toEqual([]));
});
