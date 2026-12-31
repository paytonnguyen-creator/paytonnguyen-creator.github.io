import test from "node:test";
import assert from "node:assert/strict";
import { sample } from "./engine";
import { research } from "./signal";
import schools from "./schools.json";
const start = {
  role: "Product Management",
  school: "UC Berkeley",
  subjects: ["Economics"],
};
test("resolves aliases and links both Berkeley degree records", () => {
  const t = research(
    sample,
    start,
    "Compare EnvEcon and Economics for consulting",
  );
  assert.equal(
    t.links.filter((x) => x.url.includes("discovery.berkeley")).length,
    2,
  );
  assert.equal(t.context.role, "Strategy Consulting");
  assert.match(t.notes, /Consultant/);
});
test("follow-up keeps target and subject and retrieves task impact", () => {
  const t = research(sample, start, "Applied math for cybersecurity");
  const f = research(sample, t.context, "Will AI change that?");
  assert.equal(f.context.role, "Cybersecurity Analyst");
  assert.deepEqual(f.context.subjects, ["Applied Mathematics"]);
  assert.ok(f.links.some((x) => x.url.includes("ilo.org")));
});
test("distinguishes the minor from the degree and keeps outcomes separate", () => {
  const t = research(sample, start, "Data Science minor GPA");
  assert.match(t.notes, /minor GPA/);
  assert.ok(!t.links.some((x) => x.url.includes("discovery.berkeley")));
});
test("each school supports a grounded plan", () => {
  for (const s of schools) {
    const t = research(
      sample,
      { ...start, school: s.name },
      "What project should I try?",
    );
    assert.equal(t.tasks.length, 3);
    assert.ok(t.links.every((x) => x.url.startsWith("https://")));
    assert.ok(t.links.some((x) => x.url.includes("onetonline")));
  }
});
