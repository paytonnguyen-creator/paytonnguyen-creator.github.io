import test from "node:test";
import assert from "node:assert/strict";
import { rank, sample, roles } from "./engine";
import { impact, advise } from "./insight";
test("44 unique paths and complete evidence", () => {
  assert.equal(new Set(roles.map((x) => x.name)).size, 44);
  const list = rank(sample);
  for (const [i, r] of list.entries()) {
    assert.ok(
      r.score >= 0 && r.score <= 100 && (!i || list[i - 1].score >= r.score),
    );
    assert.ok(
      [
        ...r.fields,
        ...r.skills,
        ...r.goals,
        ...r.experience,
        impact(r).human,
      ].every(Boolean),
    );
    assert.equal(r.matched.length + r.gaps.length, 4);
  }
});
test("removing evidence lowers score", () =>
  assert.ok(
    rank({ ...sample, skills: [], experience: [] })[0].score <
      rank(sample)[0].score,
  ));
test("advisor explains automation", () =>
  assert.ok(
    advise(sample, "Product Design", "AI threat").includes("layout variations"),
  ));

import schools from "./schools.json";
test("campus dataset keeps missing scores distinct and covers required schools", () => {
  assert.equal(new Set(schools.map((s) => s.id)).size, 35);
  assert.equal(schools.filter((s) => s.pay && s.grad).length, 34);
  assert.equal(
    schools.filter((s) => s.full.startsWith("University of California-"))
      .length,
    10,
  );
  assert.equal(schools.find((s) => s.name === "UCSF")?.programs.length, 0);
  for (const s of schools.filter((s) => s.name !== "UCSF")) {
    assert.ok(
      s.programs.length && s.minor.length && s.link.startsWith("https://"),
    );
    assert.ok(s.programs.every((x) => x.count > 0 && (!x.money || x.family)));
  }
  assert.ok(["NYU", "USC"].every((n) => schools.some((s) => s.name === n)));
});

import records from "./strengths.json";
import { verdict, rules } from "./pathways";
test("undergraduate shares reconcile and every campus has a concentration", () => {
  assert.equal(Object.keys(records).length, 34);
  for (const [id, record] of Object.entries(records)) {
    const school = schools.find((s) => s.id === id)!;
    assert.equal(
      record.total,
      school.programs.reduce((a, x) => a + x.count, 0),
    );
    assert.ok(
      Math.abs(record.areas.reduce((a, x) => a + x.share, 0) - 100) < 0.001,
    );
    assert.ok(
      record.areas.some((x) => x.count >= 10 && x.share >= 3 && x.ratio > 1),
    );
  }
});
test("policy checks distinguish caps, floors, and unknown rules", () => {
  const plan = { mode: "Double major", minor: "", measure: "3" };
  assert.match(verdict("UC Berkeley", plan), /Outside/);
  assert.match(verdict("UCLA", plan), /Within/);
  assert.match(verdict("UC San Diego", plan), /Outside/);
  assert.match(verdict("UC San Diego", { ...plan, measure: "10" }), /Within/);
  assert.equal(verdict("UCSF", plan), "");
  assert.ok(
    Object.values(rules)
      .flat()
      .every((r) => r.url.startsWith("https://")),
  );
});

import { campuses, project, positioning } from "./strategy";
test("credit-weighted scenarios and scale constraints", () => {
  const courses = [{ title: "Model", units: 4, points: 3, scope: "Major" }];
  const r = project({ units: "12", gpa: "3.5", target: "3.5" }, courses, 4)!;
  assert.equal(r.average, 3.375);
  assert.equal(r.needed, 3.5);
  assert.equal(project({ units: "12" }, courses, 4), null);
  assert.equal(project({}, [], 4)?.average, null);
  assert.equal(project({ units: "2", gpa: "4.5" }, courses, 4), null);
  assert.equal(project({ units: "2", gpa: "4.5" }, courses, 5)?.average, 3.5);
});
test("campus comparisons have a source and research access", () => {
  assert.equal(Object.keys(campuses).length, 35);
  assert.equal(Object.values(campuses).filter((x) => x.public).length, 11);
  for (const s of schools) {
    const a = campuses[s.name];
    assert.ok(a.resource[2].startsWith("https://"));
    if (s.name !== "UCSF") assert.ok(a.size && a.net && a.ratio);
  }
  assert.ok(
    positioning(
      "Economics",
      "Data Science",
      rank(sample)[0],
      "I analyzed prices.",
    ).includes("I analyzed prices."),
  );
});
import { identity, matches, evidence, approach } from "./catalog";
test("program shortcuts, secondary fields and colors cover all campuses", () => {
  assert.equal(Object.keys(identity).length, 35);
  assert.equal(
    Object.values(identity).reduce((a, c) => a + c.secondary.length, 0),
    121,
  );
  for (const s of schools) {
    const c = identity[s.name];
    assert.ok(c.city && /^#[a-f0-9]{6}$/i.test(c.color) && c.trim !== c.color);
    assert.equal(c.picks.length === 0, s.name === "UCSF");
    assert.equal(new Set(c.picks).size, c.picks.length);
  }
  assert.ok(matches("Environmental Economics and Policy", "envecon"));
  assert.ok(matches("Computer Science", "cs"));
});
test("every career has a sourced task and four steps", () => {
  for (const r of rank(sample)) {
    const item = evidence[r.name];
    assert.ok(item.task && item.title && item.code);
    assert.equal(approach(r).length, 4);
  }
});
import { weighted, readiness, valid } from "./scoring";
test("default ranking matches baseline for all 44 roles", () => {
  const rows = weighted(sample);
  assert.deepEqual(
    rows.map((x) => [x.name, x.score]),
    rank(sample).map((x) => [x.name, x.score]),
  );
  assert.ok(rows.every((x) => x.delta === 0));
});
test("sensitivity, normalization and invalid weights", () => {
  assert.equal(valid([0, 0, 0, 0]), false);
  assert.equal(valid([0, 0, 0, NaN]), false);
  assert.deepEqual(weighted(sample, [0, 0, 0, 0]), weighted(sample));
  assert.deepEqual(
    weighted(sample, [0, 0, 0, 50]),
    weighted(sample, [0, 0, 0, 100]),
  );
  const changed = weighted(sample, [0, 0, 0, 100]);
  assert.ok(changed.some((x) => x.delta !== 0));
  assert.ok(
    changed.every((x) => x.score === (x.goals.includes(sample.goal) ? 100 : 0)),
  );
});
test("readiness ignores preference movement and repeated milestones", () => {
  const a = weighted(sample)[0];
  const b = weighted(sample, [0, 1, 1, 0]).find((x) => x.name === a.name)!;
  assert.equal(readiness(a, [1, 1, 1, 2]), readiness(b, [1, 2]));
  assert.equal(readiness(a, [0, 1, 2, 3]), 100);
});
