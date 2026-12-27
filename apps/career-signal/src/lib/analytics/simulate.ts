import { ROLES } from "../domain/roles";
import { LENSES } from "../engine/narrative";
import type { AnalyticsEvent, EventName, EventProps } from "./events";

/* Simulated sessions for demonstrating the dashboard. The rates below are typed
 * in by hand. They are inputs, so nothing that comes out of them is a finding. */
export const SIMULATION = { sessions: 200, seed: 7, completes: 0.6, views: [4, 12] as const, saveRate: 0.15, explainRate: 0.2, exploresPaths: 0.45, opensStudio: 0.4, savesPositioning: 0.5, rates: 0.2 };

function rng(seed: number) {
  let a = seed;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function simulateEvents(): AnalyticsEvent[] {
  const r = rng(SIMULATION.seed), out: AnalyticsEvent[] = [];
  for (let i = 0; i < SIMULATION.sessions; i++) {
    const session = `simulated${String(i).padStart(4, "0")}`;
    const add = <N extends EventName>(name: N, props: EventProps<N>) => out.push({ name, props: props as Record<string, unknown>, session, mode: "demo", at: i * 1000 });
    add("onboarding_started", {});
    if (r() > SIMULATION.completes) continue;
    add("onboarding_completed", { experiences: 1 + Math.floor(r() * 3), interests: 2 + Math.floor(r() * 3) });
    const [lo, hi] = SIMULATION.views, n = lo + Math.floor(r() * (hi - lo + 1));
    const start = Math.floor(r() * ROLES.length);
    for (let k = 0; k < n; k++) {
      const roleId = ROLES[(start + k) % ROLES.length].id;
      add("recommendation_viewed", { roleId, mode: "for-you" });
      if (r() < SIMULATION.explainRate) add("recommendation_explanation_opened", { roleId });
      if (r() < SIMULATION.saveRate) add("recommendation_saved", { roleId, lessExpected: r() < 0.4 });
    }
    if (r() < SIMULATION.exploresPaths) add("career_path_explored", { view: "map" });
    if (r() < SIMULATION.opensStudio) {
      const lensId = LENSES[Math.floor(r() * LENSES.length)].id;
      add("positioning_generated", { lensId });
      if (r() < SIMULATION.savesPositioning) add("positioning_saved", { lensId });
    }
    if (r() < SIMULATION.rates) add("feedback_submitted", { topic: "recommendations", rating: 1 + Math.floor(r() * 5) });
  }
  return out;
}
