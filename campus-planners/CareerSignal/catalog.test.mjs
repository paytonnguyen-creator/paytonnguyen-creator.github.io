import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const catalog = JSON.parse(
  readFileSync(new URL("./berkeley.json", import.meta.url)),
);
test("Berkeley catalog snapshot has distinct checked program IDs", () => {
  assert.equal(new Set(catalog.map((c) => c.id)).size, 239);
  assert.equal(catalog.length, 239);
  assert.ok(
    catalog.every(
      (c) => c.name.trim() && c.verified && /^[a-zA-Z0-9_-]+$/.test(c.id),
    ),
  );
  assert.equal(catalog.filter((c) => c.kind === "Minor").length, 124);
});
test("Employment examples are sourced and limited to degree entries", () => {
  const rows = catalog.filter((c) => c.jobs);
  assert.ok(
    rows.every(
      (c) => c.kind !== "Minor" && c.slug && c.jobs.every((j) => j.trim()),
    ),
  );
  assert.equal(rows.length, 70);
  assert.equal(rows.flatMap((r) => r.jobs).length, 895);
  assert.ok(
    rows
      .find((c) => c.name === "Environmental Economics and Policy")
      .jobs.includes("Consultant"),
  );
});
