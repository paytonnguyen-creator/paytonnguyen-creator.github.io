import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";
const walk = (d: string): string[] => readdirSync(d, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => path.join(f.parentPath, f.name));
/* House style for interface copy and docs. The résumé reader has to match dashes, so it is exempt. */
it("uses no em dashes", () => { for (const f of [...walk("src"), ...walk("docs")].filter((x) => /\.(tsx?|md)$/.test(x) && !x.endsWith("resume.ts"))) expect(readFileSync(f, "utf8").includes("\u2014"), f).toBe(false); });
