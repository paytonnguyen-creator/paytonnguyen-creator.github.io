import { rank, Profile } from "./engine";
export const standard = [40, 25, 15, 20];
export const factors = [
  "Skills",
  "Experience",
  "Academic field",
  "Career goal",
];
export function valid(w: unknown): w is number[] {
  return (
    Array.isArray(w) &&
    w.length === 4 &&
    w.every((x) => Number.isFinite(x) && x >= 0 && x <= 100) &&
    w.some((x) => x > 0)
  );
}
export function weighted(p: Profile, weights: number[] = standard) {
  const w = valid(weights) ? weights : standard;
  const total = w.reduce((a, b) => a + b, 0);
  return rank(p)
    .map((r, i) => {
      const contributions = r.parts.map(
        (points, j) => ((points / standard[j]) * w[j] * 100) / total,
      );
      const exact = contributions.reduce((a, b) => a + b, 0);
      return {
        ...r,
        defaultRank: i + 1,
        baseline: r.score,
        contributions,
        exact,
        score: Math.round(exact),
      };
    })
    .sort((a, b) => b.exact - a.exact || a.name.localeCompare(b.name))
    .map((r, i) => ({ ...r, position: i + 1, delta: r.defaultRank - i - 1 }));
}
export type Result = ReturnType<typeof weighted>[number];
export function readiness(r: Result, completed: number[]) {
  const milestones = new Set(
    completed.filter((x) => Number.isInteger(x) && x >= 0 && x < 4),
  ).size;
  return Math.round((100 * (r.matched.length + milestones)) / 8);
}
