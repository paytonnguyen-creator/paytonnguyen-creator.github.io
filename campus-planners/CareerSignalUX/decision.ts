import type { Profile } from "./engine";
import { rank } from "./engine";
import type { Thread, Turn } from "./signal";
import { angle } from "./strategy";
import records from "./berkeley.json";
export type Decision = {
  options: string[];
  priority: string;
  blocked: string[];
  hours?: number;
  current?: string;
};
const cs = "Computer Science",
  math = "Applied Mathematics",
  eep = "Environmental Economics and Policy",
  econ = "Economics",
  ds = "Data Science",
  biz = "Business Administration";
const patterns: Record<string, RegExp> = {
  [cs]: /\b(cs|computer science)\b/i,
  [math]: /applied math/i,
  [eep]: /envecon|environmental econ|\beep\b/i,
  [econ]: /\becon(omics)?\b/i,
  [ds]: /\bds\b|data science/i,
  [biz]: /business administration|haas/i,
};
function mentioned(text: string, n: string) {
  if (n === econ) text = text.replace(/environmental econ(omics)?/gi, "");
  return (
    patterns[n]?.test(text) ?? text.toLowerCase().includes(n.toLowerCase())
  );
}
export function decide(p: Profile, prev: Thread, t: Turn) {
  const q = t.question.toLowerCase().replace(/[’]/g, "'");
  const { role, school, subjects } = t.context;
  const old = prev.school === school ? prev.decision : undefined;
  const comparison =
    /compare|\bvs\b|versus|\bor\b|better|choose|between|which|rather|instead/.test(
      q,
    );
  const constraint =
    /can't|cannot|unable|already|priority|prefer|care more|switch|instead|only|graduat|hours?|less time|protect|focus|want|more into|actually|what if|how about|don't|avoid|interested|leaning|i like|i love|i hate/.test(
      q,
    );
  const continuation =
    old &&
    (constraint ||
      comparison ||
      /why|what about|recommend|pick|go with|both|first one|second one|how come|what would|decide|plan|pitch|next/.test(
        q,
      ));
  if (!continuation && !(comparison && subjects.length >= 2)) return;
  const explicit = subjects.filter((x) => mentioned(q, x));
  const options =
    explicit.length >= 2 && comparison
      ? [...explicit]
      : old
        ? [...old.options]
        : [...subjects];
  if (
    continuation &&
    explicit.length === 1 &&
    !options.includes(explicit[0]) &&
    /what about|how about|add|instead/.test(q)
  )
    options.push(explicit[0]);
  if (options.length < 2) return;
  const d: Decision = {
    options: options.slice(0, 4),
    priority: old?.priority || "",
    blocked: old?.blocked || [],
    hours: old?.hours,
    current: old?.current,
  };
  const hrs = q.match(/\b(\d{1,2})\s*(?:hours?|hrs?)\b/);
  if (hrs) d.hours = Number(hrs[1]);
  for (const n of d.options) {
    if (
      mentioned(
        q
          .split(
            /can't|cannot|unable to|not eligible for|don't have access to|ruled out/,
          )
          .slice(1)
          .join(" ")
          .split(/[,.;]| but /)[0],
        n,
      )
    )
      d.blocked = [...new Set([...d.blocked, n])];
    if (
      mentioned(
        q
          .split(
            /can (?:now )?(?:get into|declare|switch to)|got into|admitted to/,
          )
          .slice(1)
          .join(" "),
        n,
      )
    )
      d.blocked = d.blocked.filter((x) => x !== n);
    if (
      mentioned(
        q
          .split(
            /already (?:in|studying|doing)|currently (?:in|studying)|my (?:current )?major is|i'm (?:in|majoring in)/,
          )
          .slice(1)
          .join(" ")
          .split(/[,.;]| but /)[0],
        n,
      )
    )
      d.current = n;
  }
  const priorities: [RegExp, string][] = [
    [
      /on time|extra semester|graduate early|protect my gpa|workload|least time|less time|easier|difficulty/,
      "workload",
    ],
    [
      /don't (?:care about|like|want) (?:sustainab|climate)|generalist|broad|general business|flexibility|keep my options/,
      "breadth",
    ],
    [/climate|sustainab|energy|environmental consulting|carbon/, "climate"],
    [
      /modeling|modelling|quantitative|risk analysis|statistics|math heavy|love math|prefer math/,
      "quantitative",
    ],
    [
      /systems|building software|coding|technical pm|engineering teams/,
      "systems",
    ],
    [/experiment|product metrics|analytics|a\/b test/, "analytics"],
    [/founder|go.to.market|business side|recruiting network/, "commercial"],
  ];
  const priority = priorities.find(([re]) => re.test(q))?.[1];
  if (priority) d.priority = priority;
  t.context.decision = d;
  t.context.subjects = d.options;
  if (/salary|job openings|\bai\b|automation|tuition/.test(q) && !comparison)
    return;
  const r = rank(p).find((x) => x.name === role)!;
  const security = role === "Cybersecurity Analyst",
    product = /Product Management/.test(role);
  const direct =
    security || /Software Engineering|Cloud Operations/.test(role)
      ? [cs, math, ds]
      : product
        ? [ds, biz, cs, econ, math, eep]
        : /Consulting|Strategy|Finance|Banking|Management|Business Development/.test(
              role,
            )
          ? [biz, econ, eep, ds, math, cs]
          : /Analytics|Data |Machine Learning/.test(role)
            ? [ds, math, cs, econ]
            : [];
  const byInterest: Record<string, string[]> = {
    climate: [eep],
    breadth: [econ, biz],
    quantitative: [math, ds],
    systems: [cs],
    analytics: [ds],
    commercial: [biz, econ],
  };
  const candidates = d.options.filter((x) => !d.blocked.includes(x));
  const preference = byInterest[d.priority]?.find((x) =>
    candidates.includes(x),
  );
  const picked = preference || direct.find((x) => candidates.includes(x));
  const other = candidates.find((x) => x !== picked);
  const pair = (a: string, b: string) =>
    d.options.includes(a) && d.options.includes(b);
  const securityPair = security && pair(cs, math);
  const economicsPair = pair(eep, econ);
  const task = securityPair
    ? "Use a public, anonymized alert dataset to compare two review thresholds. Show how many false alarms the team would review and which cases would be missed."
    : economicsPair
      ? "Compare two suppliers on total cost. Change energy prices and identify the point where your recommendation flips."
      : product
        ? "Pick a campus app, interview three users about a specific problem and propose a metric that would tell you whether your change helped."
        : r.task + ".";
  let take = "",
    trade = "",
    ask = "";
  if (!candidates.length) {
    take =
      "Neither option looks accessible under your current constraints. Start with the degree you can complete and build evidence for " +
      role +
      " through an elective or project.";
    ask = "Which programs can you currently declare?";
  } else if (d.priority === "workload") {
    take =
      d.current && candidates.includes(d.current)
        ? "I’d stay in " +
          d.current +
          " for now. Switching only makes sense if the remaining requirements fit your graduation date."
        : "I’d check graduation timing before choosing. I don’t have your transcript or remaining prerequisites, so I can’t tell you which route is lighter.";
    trade =
      "Count prerequisites in sequence, including courses offered only once a year. One extra prerequisite can cost more time than two electives taken together.";
    ask =
      "How many terms do you have left, and which required courses have you completed for each option?";
  } else if (picked) {
    take =
      "I’d lean toward " +
      picked +
      " for " +
      role +
      " if " +
      (d.blocked.length
        ? "the access limits you described hold."
        : "the options are open to you and take similar time.");
    if (securityPair) {
      trade =
        picked === cs
          ? "For a systems-focused security role, programming, operating systems and networking are the most direct preparation. Applied Math becomes more compelling if you prefer quantitative risk work and can fit in systems coursework."
          : "Applied Math gives you a way to show how you evaluate uncertainty and trade-offs. The gap is practical systems experience. Check access to networking and operating systems courses before committing.";
      if (school === "UC Berkeley")
        trade +=
          " Berkeley’s Applied Math cluster is a way to focus electives. Confirm the approved courses and enrollment rules before counting on it.";
      ask = "Would you rather work on systems or quantify risk?";
    } else if (economicsPair) {
      trade =
        picked === eep
          ? "A concrete business problem gives the sustainability angle value. Use it to explain how regulation or energy costs affect margins. That story loses force if you cannot show the numbers."
          : "Economics gives you a straightforward way to discuss pricing and incentives across industries. I’d favor EnvEcon if you want to specialize in energy, sustainability or regulated markets and can show how policy affects a business decision.";
      if (
        school === "UC Berkeley" &&
        [econ, eep].every((n) =>
          records.some((x) => x.name === n && x.jobs?.includes("Consultant")),
        )
      )
        trade +=
          " Berkeley lists consultant among alumni examples for both majors. Those lists cannot tell us which one improves hiring odds.";
      ask =
        "Would you prefer general business roles or climate and energy work?";
    } else {
      const why: Record<string, string> = {
        [ds]: "You can use product data to decide whether a change worked. Pair the analysis with customer interviews to explain why.",
        [cs]: "You can show how implementation constraints change product decisions. Practice explaining those constraints to a nontechnical partner.",
        [biz]:
          "You can show how a pricing, distribution or investment decision affects customers and costs.",
        [math]:
          "You can show how uncertainty changes a decision. Add a practical example that a nontechnical teammate can use.",
        [econ]:
          "You can connect incentives, demand and pricing to a concrete decision.",
        [eep]:
          "You can connect regulatory changes to costs and operating decisions.",
      };
      trade = why[picked] || "";
      if (other)
        trade +=
          " I’d reconsider " +
          other +
          " if you would rather " +
          angle(other, r) +
          ".";
      ask =
        "Which matters more to you right now, technical depth, commercial work or graduating on time?";
    }
  } else {
    take =
      "I don’t have enough evidence to rank these programs for " +
      role +
      ". I’d compare which one lets you do the work employers ask for before recruiting starts.";
    trade = candidates.map((n) => n + " — " + angle(n, r) + ".").join("\n");
    ask = "What constraint would rule one of these out?";
  }
  if (d.blocked.length)
    trade +=
      " I’ve set aside " +
      d.blocked.join(" and ") +
      " based on what you told me.";
  if (/pitch|frame|position myself/.test(q) && picked)
    take =
      "Try this opener\n“I’m exploring " +
      role +
      " through " +
      picked +
      ". I’m interested in how to " +
      angle(picked, r) +
      ".” Add one actual outcome from your work before using it in an interview.";
  const timing =
    d.hours !== undefined
      ? "With " +
        d.hours +
        " hours a week, " +
        (d.hours < 4
          ? "start with a one-page outline and one worked example. "
          : "set aside one session for analysis and a second for feedback. ")
      : "";
  t.tasks = [
    task,
    "Check access, prerequisites and timing with " +
      school +
      " before changing programs.",
    "Show your work to someone in " +
      role +
      " and ask what would change their recommendation.",
  ];
  return {
    text: [take, trade, "Try this before committing\n" + timing + task, ask]
      .filter(Boolean)
      .join("\n\n"),
    replies:
      d.priority === "workload"
        ? ["I need help mapping prerequisites"]
        : securityPair
          ? ["I prefer systems work", "I prefer quantitative risk analysis"]
          : economicsPair
            ? ["I want general business roles", "I want climate consulting"]
            : ["I prefer analytics", "I prefer the business side"],
  };
}
