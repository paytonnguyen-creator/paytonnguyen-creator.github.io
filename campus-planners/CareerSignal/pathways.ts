import sources from "./policy.json";
export const rules: Record<string, typeof sources.NYU> = sources;
export const modes = [
  "Major + minor",
  "Double major",
  "Simultaneous degrees",
  "Joint program",
];
export type Pair = { mode?: string; second?: string; measure?: string };
export const routes: Record<string, string[][]> = {
  "UC Berkeley": [
    [
      "0",
      "Environmental Economics and Policy",
      "Data Science",
      "Quantify how changing energy prices affect supplier margins. Check Rausser and CDSS requirements.",
    ],
    [
      "0",
      "Applied Mathematics",
      "Data Science",
      "Pair a faculty-approved modeling cluster with a dashboard that distinguishes real risk from noisy alerts.",
    ],
    [
      "1",
      "Economics",
      "Applied Mathematics",
      "Combine economic incentives with optimization. Compare pricing scenarios under a budget constraint.",
    ],
    [
      "2",
      "Cognitive Science",
      "Data Science",
      "Explore L&S and CDSS admission separately. Test a product hypothesis using behavioral data.",
    ],
    [
      "2",
      "Business Administration",
      "Electrical Engineering and Computer Sciences",
      "Review M.E.T. admission before building an engineering and commercialization plan.",
    ],
  ],
  NYU: [
    [
      "3",
      "Economics and Computer Science",
      "",
      "Study the digital economy through a joint CAS major. Build a marketplace pricing simulation.",
    ],
  ],
  USC: [
    [
      "3",
      "Computer Science and Business Administration",
      "",
      "Use the combined BS for a product prototype and its business case. Do not add either field again.",
    ],
  ],
  MIT: [
    [
      "3",
      "Computer Science, Economics, and Data Science",
      "",
      "Course 6-14 brings market design and computing together. Test a matching algorithm on synthetic data.",
    ],
  ],
  Penn: [
    [
      "2",
      "Business",
      "Engineering",
      "Compare the coordinated M&T application with uncoordinated dual-degree requirements.",
    ],
  ],
  Stanford: [
    [
      "2",
      "Economics",
      "Computer Science",
      "Compare concurrent BA and BS degrees with the lower total-unit requirement for one degree.",
    ],
  ],
  "UC Davis": [
    [
      "0",
      "Economics",
      "Statistics",
      "Apply uncertainty estimates to an agricultural price forecast.",
    ],
  ],
  "UC Irvine": [
    [
      "0",
      "Criminology",
      "Statistics",
      "Study differences in reporting rates and test for sampling bias.",
    ],
  ],
  "UC Riverside": [
    [
      "0",
      "Economics",
      "Business Administration",
      "Frame economic trends as inventory and pricing decisions.",
    ],
  ],
  Northwestern: [
    [
      "0",
      "Economics",
      "Business Institutions",
      "Use pricing analysis to justify a new product launch.",
    ],
  ],
  "Johns Hopkins": [
    [
      "0",
      "Biomedical Engineering",
      "Computer Science",
      "Prototype a scheduling tool for a healthcare team.",
    ],
  ],
  Princeton: [
    [
      "0",
      "Operations Research and Financial Engineering",
      "Computer Science",
      "Turn an optimization model into a decision tool.",
    ],
  ],
};
export function check(n: string, mode: string, minor: string) {
  const double = mode === modes[1],
    dual = mode === modes[2],
    single = mode === modes[0];
  const cap = (label: string, limit: number, min = false) => ({
    label,
    limit,
    min,
  });
  if (n === "UC Berkeley") {
    if (single && minor === "Data Science")
      return cap(
        "Data Science minor · upper-division courses shared with one major",
        1,
      );
    if (single || double || dual)
      return cap(
        "If L&S rules apply · shared upper-division courses",
        single ? 1 : 2,
      );
  }
  if (n === "NYU" && (single || double))
    return cap("CAS · shared courses between these two programs", 2);
  if (n === "UCLA" && double)
    return cap("College · shared upper-division units", 20);
  if (n === "UC San Diego" && double)
    return cap(
      "Fewer unique upper-division courses of the two majors",
      10,
      true,
    );
  if (n === "UC Santa Cruz" && double)
    return cap(
      "Fewer unique upper-division credits of the two majors",
      40,
      true,
    );
  if (n === "UC Santa Cruz" && single)
    return cap("Unique upper-division credits in the minor", 25, true);
  if (n === "Stanford" && (dual || double))
    return cap("Total units toward graduation", dual ? 225 : 180, true);
  if (n === "Rice" && dual)
    return cap("Additional Rice semester hours beyond first degree", 30, true);
}
export function verdict(n: string, plan: Pair & { minor: string }) {
  const rule = check(n, plan.mode || modes[0], plan.minor);
  if (!rule || !plan.measure?.trim()) return "";
  const value = Number(plan.measure);
  if (!Number.isInteger(value) || value < 0)
    return "Enter a whole number of zero or more.";
  return (
    rule.label +
    " · " +
    value +
    " (required " +
    (rule.min ? "at least " : "at most ") +
    rule.limit +
    "). " +
    ((rule.min ? value >= rule.limit : value <= rule.limit)
      ? "Within this numeric limit. Check all other rules."
      : "Outside this limit. Revise the plan before applying.")
  );
}
