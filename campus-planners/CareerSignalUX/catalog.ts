import records from "./campuses.json";
import tasks from "./evidence.json";
import type { Match } from "./engine";
export const identity: Record<string, typeof records.MIT> = records;
export const evidence: Record<string, (typeof tasks)["Data Science"]> = tasks;
export const aliases: Record<string, string> = {
  cs: "computer science",
  econ: "economics",
  ds: "data science",
  eecs: "electrical engineering and computer sciences",
  ieor: "industrial engineering and operations research",
  eep: "environmental economics and policy",
  envecon: "environmental economics and policy",
  cogsci: "cognitive science",
  psych: "psychology",
  poliSci: "political science",
  polisci: "political science",
  biz: "business",
  stats: "statistics",
  bio: "biology",
  bme: "biomedical engineering",
  mechE: "mechanical engineering",
  meche: "mechanical engineering",
  orfe: "operations research and financial engineering",
  ai: "artificial intelligence",
  ppe: "philosophy politics and economics",
  hci: "human computer interaction",
};
function normalize(s: string) {
  return s
    .trim()
    .toLowerCase()
    .replaceAll("&", " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}
export function matches(name: string, query: string) {
  const key = normalize(query),
    phrase = aliases[key] || key;
  return (
    normalize(name).includes(phrase) || normalize(name).split(" ").includes(key)
  );
}
export function approach(r: Match) {
  return [
    [
      "Review five job postings",
      "Find five entry-level " +
        r.name +
        " postings. Count mentions of " +
        r.skills.join(", ") +
        ". Save examples of the work employers expect. If the same missing skill appears repeatedly, prioritize it over the app’s default order.",
    ],
    [
      "Build one work sample",
      r.task +
        ". Start with a baseline, explain the decision you made, and test whether a change in your assumptions would reverse it.",
    ],
    [
      "Get feedback",
      "Ask a practitioner to evaluate your " +
        (r.gaps[0] || r.skills[0]) +
        " work. Can they reproduce the result and explain what they would do next? Record one objection and revise your work.",
    ],
    [
      "Prepare for an interview",
      "Use the revised example in a 60-second story. Describe the problem, your contribution, the result and a limitation. Quantify only what you measured.",
    ],
  ];
}
