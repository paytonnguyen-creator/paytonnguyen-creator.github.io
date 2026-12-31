import access from "./access.json";
import { Match } from "./engine";
export const campuses: Record<string, typeof access.MIT | typeof access.UCSF> =
  access;
export type Scenario = {
  title: string;
  units: number;
  points: number;
  scope: string;
};
export type Baseline = { gpa?: string; units?: string; target?: string };
export type Academic = {
  bases?: Record<string, Baseline>;
  rows?: Scenario[];
  evidence?: string;
};
export function project(base: Baseline, rows: Scenario[], max: number) {
  const u = Number(base.units || 0),
    g = Number(base.gpa || 0),
    t = Number(base.target || 0);
  if (
    u < 0 ||
    g < 0 ||
    g > max ||
    t < 0 ||
    t > max ||
    (!base.gpa && u > 0) ||
    (!!base.gpa && !u) ||
    rows.some((r) => r.units <= 0 || r.points < 0 || r.points > max)
  )
    return null;
  const credits = rows.reduce((a, c) => a + c.units, 0),
    points = rows.reduce((a, c) => a + c.units * c.points, 0);
  return {
    credits,
    average: credits ? (u * g + points) / (u + credits) : null,
    needed:
      credits && base.target ? (t * (u + credits) - u * g) / credits : null,
  };
}
export function positioning(
  major: string,
  partner: string,
  role: Match,
  proof = "",
) {
  const identity = major ? "I study " + major + ". " : "";
  const skill = role.matched.length
    ? "I can bring " + role.matched.slice(0, 2).join(" and ") + " to the work. "
    : "";
  return (
    identity +
    (partner
      ? "I’m exploring " + partner + " to complement that background. "
      : "") +
    "I’m pursuing " +
    role.name +
    ". " +
    skill +
    (proof.trim() ? proof.trim() + " " : "") +
    "My next project is to " +
    role.task.charAt(0).toLowerCase() +
    role.task.slice(1) +
    "."
  );
}
export function angle(major: string, role: Match) {
  const subject = major.toLowerCase();
  const options = [
    [
      /environment|sustainab|natural resource/,
      "test how energy prices or environmental rules affect operating costs",
    ],
    [
      /math|statistic|data sci|analytics/,
      "quantify uncertainty and explain how it changes a decision",
    ],
    [
      /econom|business|finance|management/,
      "connect incentives and unit costs to a pricing decision",
    ],
    [
      /computer|software|engineering/,
      "prototype a tool and measure time saved or errors reduced",
    ],
    [
      /cognitive|psych|sociol|behavior/,
      "test why people abandon a workflow and propose a change",
    ],
    [
      /biology|health|neuro|biomed/,
      "measure a service bottleneck using public health data",
    ],
    [
      /media|art|design|communication|film/,
      "compare audience reactions to two versions of a message",
    ],
    [
      /history|english|politic|policy|international/,
      "turn conflicting sources into a one-page recommendation",
    ],
  ] as const;
  return (
    options.find(([re]) => re.test(subject))?.[1] ||
    "use a method from your coursework to address a problem in " + role.name
  );
}
