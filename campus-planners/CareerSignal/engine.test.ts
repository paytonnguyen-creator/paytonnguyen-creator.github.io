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
  assert.equal(new Set(schools.map(s => s.id)).size, 35);
  assert.equal(schools.filter(s => s.pay && s.grad).length, 34);
  assert.equal(schools.filter(s => s.full.startsWith("University of California-")).length,10);
  assert.equal(schools.find(s => s.name==="UCSF")?.programs.length,0);
  for(const s of schools.filter(s => s.name!=="UCSF")){
    assert.ok(s.programs.length && s.minor.length && s.link.startsWith("https://"));
    assert.ok(s.programs.every(x=>x.count>0 && (!x.money || x.family)));
  }
  assert.ok(["NYU","USC"].every(n=>schools.some(s=>s.name===n)));
});
