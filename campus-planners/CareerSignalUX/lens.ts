import { Profile, Match } from "./engine";
export const lenses: Record<string, [string, string, string]> = {
  "Environmental Economics and Policy": [
    "Economics",
    "how sustainability, regulation and resource scarcity change costs and business decisions",
    "Compare two suppliers on price, emissions and exposure to changing regulations",
  ],
  Economics: [
    "Economics",
    "how incentives and pricing affect customer behavior",
    "Estimate demand at three price points and explain the tradeoffs",
  ],
  "Data Science": [
    "Data Science",
    "how evidence can reduce uncertainty in business decisions",
    "Compare two decisions using a real dataset and a sensitivity check",
  ],
  "Cognitive Science": [
    "Psychology",
    "how attention and decision biases influence product adoption",
    "Test a simpler signup flow and measure comprehension",
  ],
  Psychology: [
    "Psychology",
    "how motivation shapes customer and team behavior",
    "Interview users about why they leave a service",
  ],
  Business: [
    "Business",
    "how operating choices translate into growth and margins",
    "Model unit economics for a new service",
  ],
  Engineering: [
    "Engineering",
    "how technical constraints shape cost and reliability",
    "Compare the cost and reliability of two implementation options",
  ],
  Communications: [
    "Communications",
    "how clear narratives earn stakeholder trust",
    "Rewrite one product announcement for buyers and executives",
  ],
  Design: [
    "Design",
    "how accessibility and usability affect adoption",
    "Run an accessibility audit on a checkout flow",
  ],
  English: [
    "Communications",
    "how close reading surfaces conflicting stakeholder needs",
    "Synthesize customer reviews into a product brief",
  ],
  "Political Science": [
    "Communications",
    "how policy and stakeholder incentives affect market entry",
    "Map the risks of launching in a regulated market",
  ],
  Statistics: [
    "Data Science",
    "how uncertainty changes the interpretation of performance metrics",
    "Build confidence intervals for a conversion experiment",
  ],
  "Applied Mathematics": [
    "Data Science",
    "how probability and modeling can inform risk decisions",
    "Use synthetic incident counts to explain uncertainty and recommend a staffing plan",
  ],
  "Computer Science": [
    "Engineering",
    "how software can remove costly manual work",
    "Prototype a workflow and measure time saved",
  ],
};
export function story(p: Profile, r: Match) {
  const name = p.major || p.field;
  const [, theme, proof] = lenses[name] || [
    p.field,
    "how " + name + " can inform practical decisions",
    r.task,
  ];
  const bridge = p.angle?.trim() || theme;
  return {
    bridge,
    proof,
    statement:
      "I study " +
      name +
      " with a focus on " +
      bridge +
      ". In " +
      r.name +
      ", I want to apply " +
      (r.matched.slice(0, 2).join(" and ") || "that perspective") +
      " to " +
      r.task[0].toLowerCase() +
      r.task.slice(1) +
      ".",
  };
}
export const berk = "https://math.berkeley.edu/undergraduate/major/applied";
export const cluster =
  "Berkeley Applied Mathematics requires a coherent cluster of at least three upper-division or graduate electives with faculty approval. Consider a statistics or data science focus for security analytics. Check prerequisites and enrollment limits before committing. This is a proposed career route, not an official cybersecurity cluster.";
export const routes = [
  {
    a: "Applied Mathematics",
    b: "Computer Science",
    role: "Cybersecurity Analyst",
    left: "Lead with probability, anomaly interpretation and risk modeling. Add evidence of programming and operating systems knowledge.",
    right:
      "Lead with systems and software fundamentals. Add statistical reasoning to explain noisy alerts.",
    note: cluster,
  },
  {
    a: "Environmental Economics and Policy",
    b: "Economics",
    role: "Corporate Strategy",
    left: "Translate sustainability into operating costs, supply risk and changing regulation. Quantify the business impact.",
    right:
      "Lead with market incentives, pricing and competitive analysis. Add sector expertise to make the story concrete.",
    note: "Both can support business recruiting. Choose the story you can back up with coursework and a tangible result.",
  },
];
