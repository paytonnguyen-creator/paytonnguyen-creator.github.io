export const fields = [
  "Data Science",
  "Business",
  "Economics",
  "Engineering",
  "Psychology",
  "Communications",
  "Design",
  "Other",
];
export const skills = [
  "SQL",
  "Python",
  "Excel",
  "Storytelling",
  "Research",
  "Financial modeling",
  "Strategy",
  "Prototyping",
  "Leadership",
  "Statistics",
  "Negotiation",
  "Project planning",
];
export const experiences = [
  "Analytics",
  "Consulting",
  "Finance",
  "Product",
  "Operations",
  "Marketing",
  "Engineering",
  "People",
];
export const goals = [
  "Solve complex problems",
  "Build products",
  "Grow revenue",
  "Advise clients",
  "Improve operations",
  "Understand people",
];
export type Profile = {
  school?: string;
  minor?: string;
  year?: string;
  weeklyHours?: number;
  major?: string;
  angle?: string;
  field: string;
  skills: string[];
  experience: string[];
  goal: string;
};
export const sample: Profile = {
  major: "Environmental Economics and Policy",
  field: "Economics",
  skills: [2, 3, 4, 6, 8].map((i) => skills[i]),
  experience: ["Analytics", "Consulting"],
  goal: goals[0],
};
// Columns: title, practice, academic fields, skills, relevant work, objectives, portfolio exercise.
const table = `Strategy Consulting|Strategy|012|2368|10|03|Size a new market and defend a go or no-go recommendation in five slides
Corporate Strategy|Strategy|012|2563|12|02|Compare three expansion markets using a weighted decision matrix
Operations Consulting|Strategy|123|2b63|14|34|Map a service bottleneck and estimate the savings from a process change
Technology Consulting|Strategy|013|1b36|16|31|Prepare a phased cloud migration proposal for a retailer
Business Intelligence|Data|032|0239|04|04|Build a dashboard explaining monthly changes in customer retention
Data Science|Data|032|0194|06|01|Validate a churn model against a baseline and explain false positives
Product Analytics|Data|023|0193|03|01|Analyze a signup funnel and propose a controlled experiment
Data Engineering|Data|03|01b9|60|14|Build a repeatable sales pipeline with data quality checks
Machine Learning Engineering|Data|03|190b|60|10|Deploy a classifier and track latency and prediction drift
Risk Analytics|Data|023|0925|02|04|Stress test a loan portfolio under two default scenarios
Business Analytics|Data|012|0123|01|04|Use transaction data to explain a margin decline and recommend a fix
Investment Banking|Finance|12|5238|21|32|Create a comparable company valuation and pitch a transaction
Equity Research|Finance|120|5243|20|03|Publish an investment thesis with downside and upside cases
Corporate Finance|Finance|12|5203|24|42|Forecast cash flow and explain budget variances
Private Equity|Finance|12|526a|21|02|Model a buyout and identify two operating improvements
Venture Capital|Finance|123|4653|23|12|Write a seed investment memo with a competitor map
Asset Management|Finance|120|5924|20|30|Compare a sample portfolio to a benchmark and explain risk
Commercial Banking|Finance|12|52a3|21|32|Write a credit memo for a small business loan
Product Management|Product|013|648b|31|15|Interview users and prioritize a release with success metrics
Technical Product Management|Product|03|10b6|36|10|Specify an API and define its adoption metrics
Product Design|Product|64|7436|35|15|Prototype a checkout flow and test it with five users
UX Research|Product|460|4937|30|51|Plan a usability study and summarize observed friction
Product Operations|Product|13|b028|34|41|Design a launch checklist and feedback triage system
Software Engineering|Technology|03|10b7|63|10|Ship a small web app with tests and deployment notes
Solutions Engineering|Technology|031|137a|61|32|Record a tailored product demo for a customer use case
Cybersecurity Analyst|Technology|30|0193|60|04|Build a dashboard summarizing synthetic security alerts and explain the triage priorities
Cloud Operations|Technology|30|1b02|64|40|Compare cloud spending under three traffic scenarios
Brand Management|Marketing|154|3648|53|25|Design a positioning brief for a challenger brand
Growth Marketing|Marketing|150|0963|50|20|Compare acquisition channels by cost per activated user
Product Marketing|Marketing|156|3467|53|21|Build a launch narrative and competitor battlecard
Market Research|Marketing|420|4923|50|50|Design a survey and segment responses by buyer needs
Corporate Communications|Marketing|54|34b8|57|53|Write an executive announcement and stakeholder FAQ
Enterprise Sales|Commercial|154|a368|51|23|Prepare a discovery call and an account expansion plan
Customer Success|Commercial|145|3ba2|54|35|Build a customer health score and renewal playbook
Business Development|Commercial|12|a635|51|23|Prioritize target accounts and outline a joint offer
Strategic Partnerships|Commercial|125|a6b3|51|21|Draft a partner business case with shared KPIs
Revenue Operations|Commercial|102|026b|40|24|Audit pipeline conversion and redesign lead routing
Supply Chain Planning|Operations|312|209b|40|40|Forecast demand and calculate reorder points
Procurement|Operations|123|a256|42|42|Score supplier proposals on cost and reliability
Program Management|Operations|13|b836|43|41|Plan a cross-team rollout with milestones and owners
Business Operations|Operations|102|026b|41|40|Create an operating review with a capacity forecast
People Analytics|People|402|0943|70|50|Analyze anonymized survey responses and propose a retention pilot
Talent Acquisition|People|451|3a4b|75|54|Design a structured interview rubric and hiring funnel
Learning and Development|People|45|384b|71|51|Build a training module with pre and post assessments`;
const decode = (s: string, list: string[]) =>
  [...s].map((c) => list[parseInt(c, 16)]);
export const roles = table.split("\n").map((line) => {
  const [name, group, f, s, e, g, task] = line.split("|");
  return {
    name,
    group,
    fields: decode(f, fields),
    skills: decode(s, skills),
    experience: decode(e, experiences),
    goals: decode(g, goals),
    task,
  };
});
export function rank(p: Profile) {
  return roles
    .map((r) => {
      const matched = r.skills.filter((s) => p.skills.includes(s));
      const gaps = r.skills.filter((s) => !p.skills.includes(s));
      const work = r.experience.filter((e) => p.experience.includes(e));
      const parts = [
        matched.length * 10,
        work.length ? 20 + (work.length - 1) * 5 : 0,
        r.fields.includes(p.field) ? 15 : 0,
        r.goals.includes(p.goal) ? 20 : 0,
      ];
      return {
        ...r,
        matched,
        gaps,
        work,
        parts,
        score: parts.reduce((a, b) => a + b),
      };
    })
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
}
export type Match = ReturnType<typeof rank>[number];
export function pitch(p: Profile, r: Match) {
  return (
    [
      p.field === "Other" ? "Interdisciplinary" : p.field,
      "candidate targeting",
      r.name,
    ].join(" ") +
    (r.work.length ? " with experience in " + r.work.join(" and ") : "") +
    (r.matched.length ? ", bringing skills in " + r.matched.join(", ") : "") +
    ". My goal is to " +
    p.goal.toLowerCase() +
    "."
  );
}
