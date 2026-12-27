/* Builds the browser only version into ../../career-signal, the folder GitHub
 * Pages serves. The export is committed, like the Degree Ledger, so a deploy
 * never depends on a build step. */
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, readdirSync, rmSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const target = path.join(app, "../../career-signal");
const built = path.join(app, ".next-static");
rmSync(built, { recursive: true, force: true });
execFileSync("npx", ["next", "build"], { cwd: app, stdio: "inherit", env: { ...process.env, CAREER_SIGNAL_STATIC: "1" } });

const files = (dir) => readdirSync(dir, { recursive: true }).map((f) => path.join(dir, f)).filter((f) => statSync(f).isFile());
if (!existsSync(path.join(built, "index.html"))) throw new Error("The export has no index.html");
if (existsSync(path.join(built, "api"))) throw new Error("API routes leaked into the static export");
rmSync(target, { recursive: true, force: true });
cpSync(built, target, { recursive: true });
const all = files(target);
console.log(`career-signal/ has ${all.length} files, ${(all.reduce((n, f) => n + statSync(f).size, 0) / 1048576).toFixed(1)} MB`);
