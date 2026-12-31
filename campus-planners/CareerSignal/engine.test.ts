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
