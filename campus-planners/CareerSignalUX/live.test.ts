import test from "node:test";
import assert from "node:assert/strict";
import { digest, searchLive } from "./live";
import { research } from "./signal";
import { sample } from "./engine";
const url = "https://www.bls.gov/ooh/math/data-scientists.htm";
const wrap = (body: string, source = url) =>
  "URL Source: " + source + "\nMarkdown Content:\n" + body;
test("extracts dated wage and projection without mixing in other text", () => {
  const line =
    "The median annual wage for data scientists was $100,000 in May 2023.";
  assert.equal(
    digest(wrap("Advertising\n" + line + "\nIgnore this"), url, "salary"),
    line,
  );
  assert.equal(
    digest(wrap(line, "https://different.example/"), url, "salary"),
    "",
  );
  assert.equal(digest(wrap("Access denied\n" + line), url, "salary"), "");
});
test("keeps internship lists out of alumni outcomes", () => {
  const u = "https://discovery.berkeley.edu/students/major-maps/test";
  assert.equal(
    digest(wrap("### Employment\nIntern employers\n* Example", u), u, "alumni"),
    "",
  );
  assert.match(
    digest(
      wrap(
        "### Employment\nAlumni find employment\n* Analyst\n### Next\n* Other",
        u,
      ),
      u,
      "alumni",
    ),
    /Analyst/,
  );
});
test("returns available evidence when one provider fails and does not send profile text", async () => {
  const original = globalThis.fetch;
  const t = research(
    sample,
    { role: "Data Science", school: "UC Berkeley", subjects: [] },
    "data scientist salary private@example.com",
  );
  const calls: string[] = [];
  try {
    globalThis.fetch = async (input) => {
      const link = String(input);
      calls.push(link);
      if (link.includes("onetonline")) throw Error();
      return new Response(
        wrap(
          "The median annual wage for data scientists was $100,000 in May 2023.",
        ),
      );
    };
    const report = await searchLive(t, new AbortController().signal);
    assert.equal(report.findings.length, 1);
    assert.equal(report.missing.length, 1);
    assert.ok(calls.every((link) => !link.includes("private")));
  } finally {
    globalThis.fetch = original;
  }
});
test("Berkeley minors do not cite unrelated major GPA rules", () => {
  const t = research(
    sample,
    { role: "Strategy Consulting", school: "UC Berkeley", subjects: [] },
    "Data Science minor GPA requirements",
  );
  assert.ok(!t.links.some((x) => x.label === "Data Science major"));
  assert.ok(t.links.some((x) => x.label === "Data Science minor"));
});
test("cluster question extracts the actual approved list", () => {
  const u = "https://undergraduate.catalog.berkeley.edu/programs/25072U";
  assert.match(
    digest(
      wrap(
        "The following are approved clusters:\n\n*   Computer Science\n\n*   Life Science\n\nAdmission",
        u,
      ),
      u,
      "Applied Math clusters",
    ),
    /Computer Science, Life Science/,
  );
});
import { POST } from "./app/api/advisor/route";
test("server search requires a completed call and a citation and deduplicates links", async () => {
  const original = globalThis.fetch,
    saved = process.env.OPENAI_API_KEY;
  try {
    process.env.OPENAI_API_KEY = "mock";
    const source = {
      type: "url_citation",
      title: "Catalog",
      url: "https://undergraduate.catalog.berkeley.edu/",
    };
    for (const [status, annotations, expected] of [
      ["failed", [source], 0],
      ["completed", [], 0],
      ["completed", [source, source], 1],
    ] as const) {
      globalThis.fetch = async () =>
        Response.json({
          output: [
            { type: "web_search_call", status },
            {
              type: "message",
              content: [{ type: "output_text", text: "Example", annotations }],
            },
          ],
        });
      const response = await POST(
        new Request("https://localhost/api/advisor", {
          method: "POST",
          body: JSON.stringify({
            question: "What is my plan?",
            profile: sample,
            target: "Data Science",
            online: true,
          }),
        }),
      );
      assert.equal((await response.json()).links.length, expected);
    }
  } finally {
    globalThis.fetch = original;
    if (saved === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = saved;
  }
});
