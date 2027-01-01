import { enrich, namedSchools } from "./knowledge";
import { rank, Profile } from "./engine";
import schools from "./schools.json";
import records from "./berkeley.json";
import rules from "./gradeRules.json";
import { aliases, evidence, identity } from "./catalog";
import { campuses, angle } from "./strategy";
import { impact, aiSource } from "./insight";

export type Thread = {
  decision?: import("./decision").Decision;
  school: string;
  role: string;
  subjects: string[];
};
export type Link = { label: string; url: string };
export type Turn = {
  replies?: string[];
  report?: import("./live").Report;
  question: string;
  answer: string;
  notes: string;
  links: Link[];
  context: Thread;
  mode: string;
  tasks: string[];
  done: number[];
};
const clean = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const has = (q: string, n: string) =>
  !!n && (" " + clean(q) + " ").includes(" " + clean(n) + " ");
const roleAliases: Record<string, string> = {
  pm: "Product Management",
  "product manager": "Product Management",
  consulting: "Strategy Consulting",
  "cyber security": "Cybersecurity Analyst",
  "security analyst": "Cybersecurity Analyst",
  cybersecurity: "Cybersecurity Analyst",
  "data scientists": "Data Science",
  "software engineers": "Software Engineering",
  "product managers": "Product Management",
  "data scientist": "Data Science",
  "business analyst": "Business Analytics",
  "software engineer": "Software Engineering",
  "tech consulting": "Technology Consulting",
  swe: "Software Engineering",
  "financial analyst": "Corporate Finance",
};
export function research(p: Profile, context: Thread, question: string): Turn {
  const q = clean(question);
  const school =
    namedSchools(q)[0] ||
    schools.find(
      (x) => x.name === (has(q, "berkeley") ? "UC Berkeley" : context.school),
    ) ||
    schools.find((x) => x.name === "UC Berkeley")!;
  const cal = school.name === "UC Berkeley";
  const list = rank(p);
  const designated = Object.entries(roleAliases)
    .sort(([a], [b]) => b.length - a.length)
    .find(([k]) => has(q, k))?.[1];
  const named = list
    .filter((x) => has(q, x.name))
    .sort((a, b) => b.name.length - a.name.length);
  const exact = named.find(
    (x) =>
      !has(x.name, "Data Science") ||
      !/major|minor|degree|compare|applied math|vs|gpa/.test(q),
  );
  const role =
    list.find((x) => x.name === (designated || exact?.name || context.role)) ||
    list[0];
  const explicit = Object.entries({
    ...aliases,
    "applied math": "applied mathematics",
  })
    .filter(([a]) => a !== "ai" && has(q, a))
    .map(([, b]) => b);
  const pool = cal
    ? records.map((c) => c.name)
    : [...identity[school.name].picks, ...school.minor];
  const found = [
    ...new Set(pool.filter((n) => has(q, n) || explicit.includes(clean(n)))),
  ].filter(
    (n) =>
      !pool.some(
        (other) =>
          other !== n &&
          other.length > n.length &&
          has(other, n) &&
          has(q, other) &&
          !has(q.replace(clean(other), ""), n),
      ),
  );
  const subjects = (
    found.length
      ? found
      : school.name === context.school
        ? context.subjects
        : []
  ).slice(0, 4);
  const links: Link[] = [];
  function cite(label: string, url: string) {
    if (url?.startsWith("https://") && !links.some((x) => x.url === url))
      links.push({ label, url });
  }
  const bits: string[] = [];
  const main = subjects[0] || p.major || p.field;
  const next = role.gaps[0] || role.skills[0];
  const exposure = impact(role);
  const tasks = [
    `Find three entry-level ${role.name} job descriptions. Check how often they ask for ${next}.`,
    role.task + ". Include a baseline and one limitation.",
    `Ask a practitioner to critique how you handled ${exposure.human}. Revise your example.`,
  ];
  const grade =
    /gpa|grades?|difficult|prereq|declare|declaration|requirement/.test(q);
  const pitch = /pitch|resume|interview|frame|position myself|story/.test(q);
  const ai = /\b(ai|automate|automation|replace|threat|evolving)\b/.test(q);
  const programs =
    /cluster|course|requirement|prereq/.test(q) ||
    /which one|which should|which is|tradeoff|trade off|major|minor|degree|program|career opportun|outcome|alumni|compare|versus|\bvs\b/.test(
      q,
    ) ||
    found.length > 0;
  if (programs) {
    const minor = /minor/.test(q);
    const options = subjects.length
      ? subjects
      : minor
        ? (cal
            ? records.filter((x) => x.kind === "Minor").map((x) => x.name)
            : school.minor
          ).slice(0, 4)
        : identity[school.name].picks.slice(0, 3);
    for (const name of options) {
      const matches = cal
        ? records.filter((x) => clean(x.name) === clean(name))
        : [];
      const entries =
        minor && matches.some((x) => x.kind === "Minor")
          ? matches.filter((x) => x.kind === "Minor")
          : matches.filter((x) => x.kind !== "Minor" || matches.length === 1);
      for (const row of entries) {
        cite(
          row.name + " · " + row.kind,
          "https://undergraduate.catalog.berkeley.edu/programs/" + row.id,
        );
        const jobs = row.jobs
          ?.slice()
          .sort((a, b) => relevance(b, role.name) - relevance(a, role.name));
        if (row.slug)
          cite(
            row.name + " · Major Map",
            "https://discovery.berkeley.edu/students/major-maps/" + row.slug,
          );
        bits.push(
          row.name +
            " · " +
            row.kind +
            ". " +
            (jobs
              ? "Alumni examples include " + jobs.slice(0, 3).join(", ") + ". "
              : "") +
            "For " +
            role.name +
            ", " +
            angle(name, role) +
            ".",
        );
      }
      if (!entries.length)
        bits.push(
          name +
            " · Check availability in the " +
            school.name +
            " catalog. For " +
            role.name +
            ", " +
            angle(name, role) +
            ".",
        );
    }
    bits.push(
      minor
        ? "Check eligibility and credit overlap. A single elective may cover the skill you need."
        : "Alumni examples don’t establish hiring odds. Compare the extra coursework against the time available for a project.",
    );
    cite(school.name + " catalog", school.link);
  }
  if (grade) {
    const rows = (rules[school.name as keyof typeof rules] || []).filter(
      ([label]) =>
        subjects.some((n) =>
          clean(label).includes(clean(n).replace("mathematics", "math")),
        ) || has(q, label),
    );
    const relevant = rows.filter(
      ([label]) =>
        !(/minor/.test(q) && !/major/.test(q) && /major/i.test(label)) &&
        !(/major/.test(q) && !/minor/.test(q) && /minor/i.test(label)),
    );
    for (const [label, body, url] of relevant.slice(0, 3)) {
      bits.push(label + " · " + body);
      cite(label, url);
    }
    bits.push(
      "A minimum grade does not measure difficulty. Open My school → Grades & careers to check available course distributions and model a term. Confirm current rules in the catalog.",
    );
    cite(school.name + " catalog", school.link);
  }
  if (ai) {
    bits.push(
      role.name +
        " · " +
        exposure.text +
        " This is a task assessment, not a job-loss forecast.",
    );
    cite("ILO · AI exposure", aiSource);
  }
  if (pitch)
    bits.push(
      "Interview draft\n“I’m exploring " +
        role.name +
        " through " +
        main +
        ". I want to " +
        angle(main, role) +
        ". My next step is to demonstrate " +
        next +
        " with a work sample.”\nAdd your actual result once you have one.",
    );
  if (named.length > 1 && /compare|versus|\bvs\b/.test(q))
    for (const x of named.slice(0, 3))
      bits.push(x.name + " · " + x.score + "% profile fit. " + impact(x).text);
  if (
    !bits.length &&
    !/skill|plan|path|project|gap|prepare|next|internship|career|role|job|fit|opportun|build|start/.test(
      q,
    ) &&
    !named.length &&
    !designated
  ) {
    bits.push(
      "I couldn’t match this to a research tool. Try a specific career, a major comparison, a skill gap or a question about AI exposure. Device AI can interpret open-ended questions.",
    );
  }
  if (
    !bits.length ||
    /skill|plan|path|project|gap|prepare|next|internship/.test(q)
  ) {
    bits.push(
      role.name +
        " · " +
        role.score +
        "% fit on the current profile. " +
        (role.gaps.length
          ? "Skills to demonstrate include " + role.gaps.join(", ") + "."
          : "You listed all four core skills. Show how you applied them.") +
        "\nProject idea · " +
        role.task +
        ".",
    );
    const resource = campuses[school.name]?.resource;
    if (resource) {
      bits.push(school.name + " · " + resource[0] + ". " + resource[1]);
      cite(resource[0], resource[2]);
    }
  }
  const ref = evidence[role.name];
  cite(
    "O*NET · " + ref.title,
    "https://www.onetonline.org/link/summary/" + ref.code,
  );
  return enrich(
    {
      question,
      context: { school: school.name, role: role.name, subjects },
      links,
      notes: bits.join("\n\n"),
      tasks,
      done: [],
      answer: "",
      mode: "Research tools",
    },
    [
      ...named.map((r) => r.name),
      ...Object.entries(roleAliases)
        .filter(([name]) => has(q, name))
        .map(([, v]) => v),
    ],
  );
}
function relevance(title: string, target: string) {
  return clean(target)
    .split(" ")
    .filter((x) => x.length > 3 && clean(title).includes(x.slice(0, 5))).length;
}
