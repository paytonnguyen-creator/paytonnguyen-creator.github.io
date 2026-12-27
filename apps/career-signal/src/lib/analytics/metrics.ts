import type { AnalyticsEvent, EventName } from "./events";

/* Every metric is a ratio of counted things, written so that the formula on
 * screen and the code that computes it are the same definition. The unit is a
 * session, because the product does not identify people. */

export type Metric = { key: string; label: string; formula: string; numerator: number; denominator: number; value: number | null; note: string };

const sessionsWith = (events: AnalyticsEvent[], ...names: EventName[]) => new Set(events.filter((e) => names.includes(e.name)).map((e) => e.session));
const both = (a: Set<string>, b: Set<string>) => [...a].filter((x) => b.has(x)).length;

export function computeMetrics(events: AnalyticsEvent[]): Metric[] {
  const active = new Set(events.map((e) => e.session));
  const started = sessionsWith(events, "onboarding_started");
  const completed = sessionsWith(events, "onboarding_completed");
  const valued = sessionsWith(events, "recommendation_saved", "positioning_saved");
  const activated = new Set([...completed].filter((s) => valued.has(s)));
  const pair = (name: EventName) => new Set(events.filter((e) => e.name === name).map((e) => `${e.session}:${String(e.props.roleId)}`));
  const viewed = pair("recommendation_viewed"), saved = pair("recommendation_saved"), explained = pair("recommendation_explanation_opened");
  const studio = sessionsWith(events, "positioning_edited", "positioning_saved");
  const ratings = events.filter((e) => e.name === "feedback_submitted" && e.props.topic === "recommendations").map((e) => Number(e.props.rating));
  const make = (key: string, label: string, formula: string, numerator: number, denominator: number, note: string): Metric => ({ key, label, formula, numerator, denominator, value: denominator ? numerator / denominator : null, note });
  return [
    make("completion", "Onboarding completion", "sessions with onboarding_started and onboarding_completed ÷ sessions with onboarding_started", both(started, completed), started.size, "Counts a person who leaves and finishes in a later session as incomplete."),
    make("activation", "Activation rate", "sessions that completed onboarding and saved a career or a positioning ÷ sessions with onboarding_started", both(started, activated), started.size, "Saving stands in for finding value. Research should check that it does."),
    make("save", "Discovery to save conversion", "unique (session, career) pairs saved ÷ unique (session, career) pairs viewed", both(viewed, saved), viewed.size, "A card counts as viewed after one second at least half on screen."),
    make("explain", "Explanation open rate", "unique (session, career) pairs explained ÷ unique (session, career) pairs viewed", both(viewed, explained), viewed.size, "High values can mean curiosity or confusion."),
    make("studio", "Positioning Studio adoption", "sessions that edited or saved a positioning ÷ active sessions", studio.size, active.size, "Opening the page is not counted as adoption."),
    make("useful", "Reported usefulness", "recommendation ratings of 4 or 5 ÷ all recommendation ratings", ratings.filter((r) => r >= 4).length, ratings.length, "People who choose to rate are not a random sample."),
  ];
}

export function funnel(events: AnalyticsEvent[]): { step: string; sessions: number }[] {
  const steps: [string, EventName[]][] = [["Started onboarding", ["onboarding_started"]], ["Completed onboarding", ["onboarding_completed"]], ["Viewed a career", ["recommendation_viewed"]], ["Saved a career", ["recommendation_saved"]], ["Saved a positioning", ["positioning_saved"]]];
  // Each step keeps only the sessions that reached every step before it.
  let keep: Set<string> | null = null;
  return steps.map(([step, names]) => {
    const here = sessionsWith(events, ...names);
    const reached: Set<string> = keep ? new Set([...here].filter((s) => keep!.has(s))) : here;
    keep = reached;
    return { step, sessions: reached.size };
  });
}

const FEATURES: [string, EventName[]][] = [["Discover", ["recommendation_viewed", "recommendation_saved", "recommendation_dismissed", "recommendation_more_like"]], ["Explanations", ["recommendation_explanation_opened"]], ["Career Paths", ["career_path_explored"]], ["Identity Studio", ["positioning_generated", "positioning_edited", "positioning_saved"]], ["Comparison", ["careers_compared"]], ["Next steps", ["next_step_saved"]], ["Criteria changes", ["recommendation_criteria_changed"]]];
export const featureUsage = (events: AnalyticsEvent[]) => FEATURES.map(([feature, names]) => ({ feature, sessions: sessionsWith(events, ...names).size })).sort((a, b) => b.sessions - a.sessions);
