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
import { decide } from "./decision";
import { brief } from "./advisorModel";
import type { Thread, Turn } from "./signal";
function conversation() {
  let ctx: Thread = start;
  return (q: string) => {
    const turn = research(sample, ctx, q);
    const answer = decide(sample, ctx, turn);
    ctx = turn.context;
    return { ...turn, answer: answer?.text || "" } as Turn;
  };
}
test("career comparisons change with stated preferences and access", () => {
  const ask = conversation();
  assert.match(
    ask("Applied Math or CS for cybersecurity?").answer,
    /lean toward Computer Science/,
  );
  assert.match(
    ask("I prefer quantitative risk analysis").answer,
    /lean toward Applied Mathematics/,
  );
  assert.match(
    ask("I prefer systems work").answer,
    /lean toward Computer Science/,
  );
  assert.match(
    ask("I can't get into CS").answer,
    /lean toward Applied Mathematics/,
  );
  assert.match(ask("only 3 hours each week").answer, /3 hours a week/);
  assert.match(
    ask("I need to graduate on time").answer,
    /remaining prerequisites/,
  );
});
test("distinguishes evidence from judgment and keeps conversation history for model use", () => {
  const ask = conversation();
  const first = ask("Compare EnvEcon and Economics for consulting");
  assert.match(first.answer, /lean toward Economics/);
  assert.match(first.answer, /cannot tell us/);
  const second = ask("I want climate consulting");
  assert.match(second.answer, /lean toward Environmental Economics and Policy/);
  const payload = JSON.parse(brief(sample, [first], second));
  assert.equal(payload.conversation[0].question, first.question);
  assert.equal(payload.context.decision.priority, "climate");
});
test("no recommendation if both degrees are inaccessible", () => {
  const ask = conversation();
  ask("Applied Math or CS for cybersecurity?");
  ask("I can't get into CS");
  assert.match(ask("I cannot declare Applied Math").answer, /Neither option/);
});
test("browser adapter carries follow-up context into the prompt and releases its session", async () => {
  const { onDevice } = await import("./advisorModel");
  const ask = conversation(),
    first = ask("Compare EnvEcon and Economics for consulting"),
    second = ask("I want climate consulting");
  let released = false;
  const host = globalThis as typeof globalThis & { LanguageModel?: unknown };
  const previous = host.LanguageModel;
  try {
    host.LanguageModel = {
      create: async () => ({
        prompt: async (input: string) => {
          assert.match(input, /climate consulting/);
          assert.match(input, /Compare EnvEcon/);
          return "Mock draft";
        },
        destroy: () => {
          released = true;
        },
      }),
    };
    assert.equal(
      await onDevice(sample, [first], second, new AbortController().signal),
      "Mock draft",
    );
    assert.ok(released);
  } finally {
    if (previous) host.LanguageModel = previous;
    else delete host.LanguageModel;
  }
});
