import type { Profile } from "./schema";
import type { DisciplineId } from "./taxonomy";

/* Editorial ideas about what a major and a minor can point toward together.
 * They never change a score. The skills of both fields already do that. */
export type Pairing = { major: DisciplineId; minor: DisciplineId; direction: string; roles: string[] };
export const PAIRINGS: Pairing[] = [
  { major: "compsci", minor: "business", direction: "technology leadership", roles: ["technical-product-manager", "technology-consultant", "project-manager"] },
  { major: "compsci", minor: "economics", direction: "technology strategy", roles: ["product-strategy-analyst", "technology-consultant", "data-scientist"] },
  { major: "mecheng", minor: "business", direction: "industrial management", roles: ["operations-analyst", "supply-chain-analyst", "project-manager"] },
  { major: "eleceng", minor: "economics", direction: "technology management", roles: ["technical-product-manager", "systems-analyst", "technology-consultant"] },
  { major: "indeng", minor: "business", direction: "management consulting", roles: ["strategy-consultant", "operations-analyst", "supply-chain-analyst"] },
  { major: "aeroeng", minor: "business", direction: "aerospace management", roles: ["project-manager", "procurement-specialist", "systems-analyst"] },
  { major: "economics", minor: "compsci", direction: "consulting and financial technology", roles: ["strategy-consultant", "product-analyst", "risk-analyst"] },
  { major: "economics", minor: "statistics", direction: "financial analysis", roles: ["financial-analyst", "risk-analyst", "business-analyst"] },
  { major: "business", minor: "datascience", direction: "corporate strategy", roles: ["strategy-consultant", "business-analyst", "product-strategy-analyst"] },
  { major: "business", minor: "compsci", direction: "technology management", roles: ["product-manager", "technology-consultant", "systems-analyst"] },
  { major: "datascience", minor: "economics", direction: "business analytics", roles: ["business-analyst", "bi-analyst", "product-analyst"] },
  { major: "appmath", minor: "economics", direction: "quantitative finance", roles: ["risk-analyst", "investment-banking-analyst", "data-scientist"] },
  { major: "chemeng", minor: "business", direction: "industrial management", roles: ["operations-analyst", "supply-chain-analyst", "procurement-specialist"] },
  { major: "physics", minor: "economics", direction: "finance and consulting", roles: ["investment-banking-analyst", "strategy-consultant", "risk-analyst"] },
  { major: "polisci", minor: "business", direction: "corporate affairs", roles: ["corporate-communications", "compliance-analyst", "strategy-consultant"] },
];

/** A second major counts the same way a minor does. */
export const pairingsFor = (p: Pick<Profile, "disciplines" | "minors">) => PAIRINGS.filter((x) => p.disciplines.includes(x.major) && [...p.minors, ...p.disciplines].includes(x.minor));
export const pairingIdeas = (p: Pick<Profile, "disciplines" | "minors">) => PAIRINGS.filter((x) => p.disciplines.includes(x.major) && ![...p.minors, ...p.disciplines].includes(x.minor));
