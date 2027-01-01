import test from "node:test";
import assert from "node:assert/strict";
import { roles, sample } from "./engine";
import { research } from "./signal";
import schoolList from "./schools.json";
import occupations from "./occupations.json";
import requirements from "./requirements.json";
import catalog from "./berkeley.json";
import { evidence } from "./catalog";
const ask = (
  question: string,
  school = "UC Berkeley",
  role = "Strategy Consulting",
) => research(sample, { school, role, subjects: [] }, question);
test("each career has a federal comparison, tasks, tools and related jobs", () => {
  for (const { name } of roles) {
    const x = occupations[evidence[name].code as keyof typeof occupations];
    assert.ok(
      x.tasks.length && x.tools.length && x.related.length && x.market.wage > 0,
    );
    const t = ask(
      "Salary, outlook, tools and similar jobs",
      "UC Berkeley",
      name,
    );
    assert.match(t.notes, /2025–35/);
    assert.ok(t.notes.includes(x.market.wage.toLocaleString("en-US")));
    assert.match(t.notes, /Example tools/);
    assert.ok(t.links.some((l) => l.url.includes("bls.gov")));
  }
});
test("all campuses have a cost response or graduate-only caveat", () => {
  for (const s of schoolList) {
    const t = ask("Tuition and admission rate", s.name);
    assert.match(
      t.notes,
      s.name === "UCSF" ? /graduate and professional/ : /Tuition \$/,
    );
    assert.doesNotMatch(t.notes, /undefined|NaN/);
  }
});
test("compares schools and distinguishes field earnings from salary", () => {
  const t = ask("Compare UCLA and USC tuition");
  assert.match(t.notes, /USC · Tuition/);
  assert.match(t.notes, /UCLA · Tuition/);
  assert.match(
    ask("UCLA economics major earnings").notes,
    /five years after graduation/,
  );
  assert.doesNotMatch(
    ask("UCLA economics major earnings").notes,
    /US median annual/,
  );
});
test("every Berkeley catalog ID maps to a requirement page with topics or notes", () => {
  for (const c of catalog) {
    const r = requirements[c.id as keyof typeof requirements];
    assert.ok(r.lines.length || r.topics.length);
  }
  const t = ask("Data Science minor GPA requirements");
  assert.match(t.notes, /minimum 2.0 GPA/);
  assert.doesNotMatch(t.notes.split("Check the full")[0], /overlap/);
  assert.match(ask("Applied math clusters").notes, /Computer Science/);
});
test("matches exact historical course IDs and flags missing ones", () => {
  const t = ask("How hard is CS 61A at Berkeley?");
  assert.match(t.notes, /2015/);
  assert.match(t.notes, /61A · mean GPA 3.11/);
  assert.doesNotMatch(t.notes, /61AS/);
  assert.match(ask("GPA of CS 999 at MIT").notes, /No exact course/);
});
test("campus aliases and degree policies", () => {
  assert.match(ask("UCSD strengths").notes, /UC San Diego/);
  assert.match(ask("Can I double major at Stanford?").notes, /180 total units/);
});
