/* The shared vocabulary. Every recommendation, graph edge and narrative is
 * expressed in these ids, which is what makes each one explainable. */

export const SKILL_GROUPS = ["Analysis", "Research", "Product", "Technical", "Strategy", "People"] as const;
export type SkillGroup = (typeof SKILL_GROUPS)[number];

type SkillDef = {
  label: string;
  group: SkillGroup;
  /** Reads after "experience in" or "Has applied". */
  phrase: string;
  /** Carries across most job functions. */
  transferable?: boolean;
  /** Lowercase terms that suggest the skill when someone describes an experience. */
  terms: string[];
  /** A small, concrete way to build evidence for the skill. */
  nextStep: string;
};

export const SKILLS = {
  statistics: { label: "Statistics", group: "Analysis", phrase: "statistical analysis", terms: ["statistic", "regression", "hypothesis test", "econometric", "significance"], nextStep: "Rerun one class analysis on a public dataset and write a one page summary of what is and is not certain." },
  sql: { label: "SQL", group: "Technical", phrase: "SQL", terms: ["sql", "postgres", "bigquery", "database query"], nextStep: "Learn SQL fundamentals, then answer five real questions from a public database and publish the queries." },
  dataviz: { label: "Data visualization", group: "Analysis", phrase: "data visualization", terms: ["dashboard", "visualiz", "tableau", "power bi", "chart", "looker"], nextStep: "Build one dashboard that answers a single question, then ask two people what they conclude from it." },
  spreadsheets: { label: "Spreadsheet modeling", group: "Analysis", phrase: "spreadsheet modeling", terms: ["excel", "spreadsheet", "google sheets", "forecast", "budget model"], nextStep: "Model a real decision in a spreadsheet with labeled assumptions and a sensitivity table." },
  experimentation: { label: "Experimentation", group: "Analysis", phrase: "designing experiments", terms: ["a/b test", "experiment", "control group", "randomized"], nextStep: "Design an A/B test for a product you use, including the metric, guardrail and sample size reasoning." },
  metrics: { label: "Metrics and measurement", group: "Analysis", phrase: "defining success metrics", terms: ["kpi", "metric", "conversion", "retention", "funnel", "tracked performance"], nextStep: "Pick a product, define its success metric mathematically and list three ways it could mislead a team." },
  userInterviews: { label: "User interviews", group: "Research", phrase: "interviewing users", terms: ["interviewed", "user interview", "customer interview", "focus group"], nextStep: "Conduct five user interviews for a product idea and write up what surprised you." },
  surveys: { label: "Survey design", group: "Research", phrase: "survey design", terms: ["survey", "questionnaire", "likert"], nextStep: "Write a ten question survey, pilot it with three people and document what you changed." },
  usability: { label: "Usability testing", group: "Research", phrase: "usability testing", terms: ["usability", "user test", "think aloud"], nextStep: "Run three moderated usability sessions on an existing app and rank the issues you find." },
  behavioral: { label: "Behavioral insight", group: "Research", phrase: "behavioral research", terms: ["behavior", "cognition", "cognitive", "psycholog", "decision making"], nextStep: "Explain one confusing product moment using a behavioral concept and propose a testable change." },
  synthesis: { label: "Research synthesis", group: "Research", phrase: "research synthesis", transferable: true, terms: ["literature review", "synthes", "findings", "affinity", "research report", "qualitative"], nextStep: "Turn a set of notes or reviews into three findings, each linked to its evidence." },
  marketResearch: { label: "Market research", group: "Strategy", phrase: "market research", terms: ["market research", "competitive analysis", "competitor", "market sizing", "industry analysis"], nextStep: "Complete a competitive analysis of three products and recommend one position to take." },
  segmentation: { label: "Customer segmentation", group: "Strategy", phrase: "customer segmentation", terms: ["segment", "persona", "target audience", "customer group"], nextStep: "Group a set of customers by need instead of demographics and explain how you would serve each group." },
  businessModeling: { label: "Business modeling", group: "Strategy", phrase: "business modeling", terms: ["business model", "pricing", "revenue", "unit economics", "business case", "cost analysis"], nextStep: "Write a two page business case with costs, benefits and the assumption that matters most." },
  strategy: { label: "Strategic framing", group: "Strategy", phrase: "framing strategic questions", transferable: true, terms: ["strategy", "strategic", "recommendation", "consult"], nextStep: "Structure one ambiguous problem into a decision, options and criteria on a single page." },
  prioritization: { label: "Prioritization", group: "Product", phrase: "prioritizing work", transferable: true, terms: ["priorit", "backlog", "roadmap", "tradeoff", "trade off"], nextStep: "Prioritize ten possible features for a product with RICE and defend what you left out." },
  productSense: { label: "Product sense", group: "Product", phrase: "product thinking", terms: ["product idea", "product requirement", "prd", "feature", "user need", "launched"], nextStep: "Write a short product requirements document for one real user problem." },
  prototyping: { label: "Prototyping", group: "Product", phrase: "prototyping", terms: ["prototype", "figma", "wireframe", "mockup"], nextStep: "Prototype one flow in a design tool and revise it after watching two people use it." },
  interactionDesign: { label: "Interaction design", group: "Product", phrase: "interaction design", terms: ["ux design", "ui design", "interface", "information architecture", "design system"], nextStep: "Redesign one task flow and document the problem, alternatives and reasoning." },
  programming: { label: "Programming", group: "Technical", phrase: "programming", terms: ["python", "javascript", "java ", "programmed", "software", "coded", "app develop", " r "], nextStep: "Ship one small tool that someone else uses, with a readme that explains your decisions." },
  machineLearning: { label: "Machine learning concepts", group: "Technical", phrase: "machine learning concepts", terms: ["machine learning", "classifier", "neural", "language model", "llm", "prediction model"], nextStep: "Evaluate one AI feature on twenty real inputs and categorize where it fails." },
  systems: { label: "Systems thinking", group: "Technical", phrase: "systems thinking", transferable: true, terms: ["system design", "architecture", "integration", "supply chain", "process map", "life cycle"], nextStep: "Diagram how one service works end to end and mark where it is most likely to break." },
  dataQuality: { label: "Data preparation", group: "Technical", phrase: "cleaning and preparing data", terms: ["cleaned data", "data cleaning", "data entry", "pipeline", "dataset", "etl"], nextStep: "Clean one messy public dataset and record every decision you made along the way." },
  processImprovement: { label: "Process improvement", group: "Strategy", phrase: "improving processes", transferable: true, terms: ["streamlin", "process improvement", "efficien", "automat", "reduced time", "workflow"], nextStep: "Map one process you take part in, measure it, change one step and measure it again." },
  projectManagement: { label: "Project coordination", group: "People", phrase: "coordinating projects", transferable: true, terms: ["coordinat", "organized", "scheduled", "project manag", "timeline", "logistics", "planned event"], nextStep: "Run one group project with a written scope, owner list and weekly status note." },
  leadership: { label: "Team leadership", group: "People", phrase: "leading teams", transferable: true, terms: ["led ", "president", "captain", "managed a team", "supervis", "director", "founded", "mentor"], nextStep: "Take ownership of one initiative with at least two other people and ask them for feedback at the end." },
  writing: { label: "Clear writing", group: "People", phrase: "writing for an audience", transferable: true, terms: ["wrote", "article", "blog", "newsletter", "editor", "copywrit", "documentation"], nextStep: "Publish one short piece that explains something technical to a reader who is new to it." },
  presenting: { label: "Presenting", group: "People", phrase: "presenting to stakeholders", transferable: true, terms: ["present", "pitch", "public speaking", "workshop", "taught", "tutor"], nextStep: "Present one recommendation in five minutes and record the questions people asked." },
  stakeholders: { label: "Stakeholder communication", group: "People", phrase: "working with stakeholders", transferable: true, terms: ["stakeholder", "client", "cross functional", "cross-functional", "partnered", "customers"], nextStep: "Interview two people who want different outcomes from the same project and write a shared goal." },
  storytelling: { label: "Marketing and messaging", group: "Strategy", phrase: "messaging and positioning", terms: ["marketing", "campaign", "social media", "brand", "messaging", "content strategy"], nextStep: "Write positioning for one product, including who it is not for, and test it with three people." },
  sustainability: { label: "Sustainability knowledge", group: "Strategy", phrase: "sustainability analysis", terms: ["sustainab", "climate", "carbon", "environment", "emission", "energy audit", "esg"], nextStep: "Read one company sustainability report and list which claims are measured and which are goals." },
  finance: { label: "Financial analysis", group: "Analysis", phrase: "financial analysis", terms: ["financial", "valuation", "investment", "budget"], nextStep: "Read one annual report and explain in a page how the company makes and spends money." },
  accounting: { label: "Accounting", group: "Analysis", phrase: "accounting", terms: ["accounting", "bookkeep", "reconcil", "invoice", "treasurer", "payroll", "quickbooks"], nextStep: "Reconcile one real budget to its receipts and write down how you resolved each difference." },
  sales: { label: "Sales", group: "People", phrase: "sales", terms: ["sales", "sold ", "upsell", "fundrais", "sponsor", "prospect"], nextStep: "Secure one sponsor or donation for a real event and write down what persuaded them." },
  customerService: { label: "Customer service", group: "People", phrase: "serving customers", transferable: true, terms: ["customer service", "served customers", "helped customers", "cashier", "barista", "front desk", "help desk", "support tickets"], nextStep: "Help three people with a recurring problem and write a short guide that prevents it." },
  hiring: { label: "Hiring and training", group: "People", phrase: "hiring and training people", terms: ["recruit", "hiring", "onboard", "trained", "training new"], nextStep: "Write an onboarding checklist for a group you belong to and test it with one new member." },
  compliance: { label: "Compliance and controls", group: "Strategy", phrase: "checking work against rules", terms: ["compliance", "audit", "regulat", "hipaa", "ferpa", "safety inspection"], nextStep: "Turn one policy into a checklist and use it to review a real process." },
  security: { label: "Information security", group: "Technical", phrase: "information security", terms: ["cybersecurity", "information security", "vulnerabil", "penetration test", "phishing"], nextStep: "Complete one beginner security lab and write up how you investigated it." },
} as const satisfies Record<string, SkillDef>;

export type SkillId = keyof typeof SKILLS;
export const SKILL_IDS = Object.keys(SKILLS) as [SkillId, ...SkillId[]];
export const skill = (id: SkillId): SkillDef => SKILLS[id];

export const INTERESTS = {
  strategy: { label: "Business strategy", hint: "How organizations choose what to do" },
  technology: { label: "Technology", hint: "How digital products and systems work" },
  ai: { label: "AI", hint: "Where machine intelligence helps and where it fails" },
  sustainability: { label: "Sustainability", hint: "Resources, climate and long term impact" },
  design: { label: "Product design", hint: "Making things clear and useful" },
  behavior: { label: "Human behavior", hint: "Why people think and act as they do" },
  data: { label: "Data analytics", hint: "Finding answers in evidence" },
  finance: { label: "Finance", hint: "How money moves and gets allocated" },
  entrepreneurship: { label: "Entrepreneurship", hint: "Starting something from nothing" },
  operations: { label: "Operations", hint: "Making work run better" },
  health: { label: "Health", hint: "Care, wellbeing and access" },
  media: { label: "Media and culture", hint: "Stories, brands and audiences" },
  people: { label: "People and workplaces", hint: "How teams hire, grow and work together" },
  law: { label: "Law and policy", hint: "Rules, rights and how they are applied" },
} as const;
export type InterestId = keyof typeof INTERESTS;
export const INTEREST_IDS = Object.keys(INTERESTS) as [InterestId, ...InterestId[]];

export const WORK_STYLES = {
  analyze: { label: "Analyzing data", hint: "Questions, numbers, patterns" },
  strategize: { label: "Developing strategies", hint: "Options, tradeoffs, recommendations" },
  design: { label: "Designing products", hint: "Flows, prototypes, iteration" },
  interview: { label: "Interviewing customers", hint: "Listening, probing, making sense" },
  lead: { label: "Leading teams", hint: "Direction, alignment, follow through" },
  build: { label: "Building technology", hint: "Code, tools, systems" },
  improve: { label: "Improving business processes", hint: "Mapping, simplifying, measuring" },
  research: { label: "Conducting research", hint: "Methods, sources, careful claims" },
  advise: { label: "Helping people and clients", hint: "Questions, guidance, relationships" },
  communicate: { label: "Writing and communicating", hint: "Messages, stories, presentations" },
} as const;
export type WorkStyleId = keyof typeof WORK_STYLES;
export const WORK_STYLE_IDS = Object.keys(WORK_STYLES) as [WorkStyleId, ...WorkStyleId[]];

export const FAMILIES = {
  product: { label: "Product", goal: "Product management" },
  ux: { label: "User experience", goal: "UX research or design" },
  analytics: { label: "Analytics", goal: "Analytics or data science" },
  strategy: { label: "Strategy and consulting", goal: "Consulting or strategy" },
  growth: { label: "Marketing and growth", goal: "Marketing or communications" },
  operations: { label: "Operations", goal: "Operations, supply chain or project work" },
  finance: { label: "Finance and accounting", goal: "Finance or accounting" },
  people: { label: "People and HR", goal: "HR, recruiting or training" },
  sales: { label: "Sales and customer success", goal: "Sales or client work" },
  technology: { label: "Technology and security", goal: "Software, systems or security" },
  risk: { label: "Risk and compliance", goal: "Risk or compliance" },
  sustainability: { label: "Sustainability", goal: "Sustainability work" },
} as const;
export type FamilyId = keyof typeof FAMILIES;
export const FAMILY_IDS = Object.keys(FAMILIES) as [FamilyId, ...FamilyId[]];

type DisciplineDef = {
  label: string;
  /** Skills a typical program introduces. Treated as studied, never demonstrated. */
  builds: SkillId[];
  /** Families people usually associate with the major, used to spot less expected paths. */
  expected: FamilyId[];
  /** What the discipline contributes. Reads as a standalone sentence. */
  contributes: string;
  /** The honest limit of that contribution. */
  caution: string;
};

export const DISCIPLINES = {
  cogsci: { label: "Cognitive Science", builds: ["behavioral", "statistics", "synthesis", "experimentation", "programming"], expected: ["ux"], contributes: "Explains how people perceive, decide and learn, which supports research, product decisions and the design of AI tools.", caution: "Theory needs to be paired with evidence that you have studied real users or shipped a decision." },
  psychology: { label: "Psychology", builds: ["behavioral", "statistics", "surveys", "experimentation", "synthesis"], expected: ["ux", "people"], contributes: "Behavioral research methods support user discovery, experimentation and customer understanding.", caution: "Employers will still look for applied work with products or customers." },
  datascience: { label: "Data Science", builds: ["statistics", "programming", "sql", "dataviz", "machineLearning", "dataQuality"], expected: ["analytics"], contributes: "Turns messy questions into measurable ones and makes product and business decisions testable.", caution: "Technical skill is easier to trust when a project shows the decision it informed." },
  compsci: { label: "Computer Science", builds: ["programming", "systems", "machineLearning", "sql"], expected: ["product", "technology"], contributes: "Technical expertise supports feasibility judgments, engineering collaboration and technical product strategy.", caution: "Customer understanding and communication need their own evidence." },
  business: { label: "Business Administration", builds: ["marketResearch", "segmentation", "businessModeling", "strategy", "finance", "presenting"], expected: ["strategy", "growth", "operations", "finance", "sales"], contributes: "Market analysis, customer segmentation and business modeling support product and strategy decisions.", caution: "Coursework frameworks carry more weight once applied to a real organization or customer." },
  accounting: { label: "Accounting and Finance", builds: ["accounting", "finance", "spreadsheets", "businessModeling", "compliance"], expected: ["finance", "risk"], contributes: "Reading and testing financial statements supports finance, audit, risk and strategy roles.", caution: "Show judgment and communication as well as technical accuracy." },
  economics: { label: "Economics", builds: ["statistics", "businessModeling", "spreadsheets", "strategy", "finance"], expected: ["strategy", "analytics", "finance"], contributes: "Incentives, tradeoffs and quantitative reasoning carry into pricing, analytics and strategy.", caution: "You will need examples that show analysis leading to a recommendation." },
  envecon: { label: "Environmental Economics", builds: ["sustainability", "statistics", "businessModeling", "spreadsheets", "systems"], expected: ["sustainability"], contributes: "Connects environmental impact with cost, incentives and policy, which many business questions now require.", caution: "Show that the same reasoning works outside environmental topics if you want broader roles." },
  envsci: { label: "Environmental Science", builds: ["sustainability", "dataQuality", "statistics", "systems", "synthesis"], expected: ["sustainability"], contributes: "Field data, systems thinking and careful measurement transfer to operations and analytics.", caution: "Business vocabulary and stakeholder examples will help employers see the connection." },
  statistics: { label: "Statistics", builds: ["statistics", "programming", "dataviz", "experimentation", "dataQuality"], expected: ["analytics"], contributes: "Rigor about uncertainty is valuable wherever teams run experiments or forecast.", caution: "Practice explaining results to people who will never read the model." },
  infosci: { label: "Information Science", builds: ["interactionDesign", "userInterviews", "sql", "usability", "systems"], expected: ["ux", "product", "technology"], contributes: "Sits between people and systems, which is where most product decisions happen.", caution: "Breadth reads best when one or two projects show depth." },
  design: { label: "Design", builds: ["interactionDesign", "prototyping", "usability", "storytelling"], expected: ["ux"], contributes: "Making ideas tangible early helps teams test direction before they invest.", caution: "Document the reasoning and results behind the work, not only the final screens." },
  sociology: { label: "Sociology", builds: ["userInterviews", "surveys", "synthesis", "statistics", "writing"], expected: [], contributes: "Interviewing, coding qualitative data and seeing group patterns support research and strategy.", caution: "Translate academic projects into the decision they could inform." },
  anthropology: { label: "Anthropology", builds: ["userInterviews", "synthesis", "behavioral", "writing"], expected: [], contributes: "Ethnographic methods reveal needs that surveys miss.", caution: "Practice shorter research cycles than an academic calendar allows." },
  polisci: { label: "Political Science", builds: ["writing", "synthesis", "strategy", "presenting"], expected: [], contributes: "Weighing evidence and competing interests supports strategy, policy and program roles.", caution: "Quantitative or operational evidence will widen your options." },
  communications: { label: "Communications", builds: ["writing", "storytelling", "presenting", "segmentation"], expected: ["growth"], contributes: "Knowing how messages land supports product marketing, research and stakeholder work.", caution: "Pair writing samples with a measure of what they achieved." },
  english: { label: "English and Humanities", builds: ["writing", "synthesis", "presenting"], expected: [], contributes: "Close reading, structure and clear prose support research synthesis, product writing and strategy.", caution: "Show applied work, since employers may not make the connection without help." },
  engineering: { label: "Engineering", builds: ["systems", "programming", "projectManagement", "processImprovement", "spreadsheets"], expected: ["operations"], contributes: "Structured problem solving under constraints supports operations, technical product and consulting roles.", caution: "Include evidence of understanding users, not only specifications." },
  biology: { label: "Biology and Health Sciences", builds: ["statistics", "synthesis", "experimentation", "dataQuality"], expected: [], contributes: "Experimental discipline and domain knowledge are useful in health products and research roles.", caution: "Lab methods need translation into business or product language." },
  undeclared: { label: "Undeclared or exploring", builds: [], expected: [], contributes: "Leaves room to follow evidence from your experiences rather than a major.", caution: "Experiences will carry more of your story until you choose a direction." },
} as const satisfies Record<string, DisciplineDef>;
export type DisciplineId = keyof typeof DISCIPLINES;
export const DISCIPLINE_IDS = Object.keys(DISCIPLINES) as [DisciplineId, ...DisciplineId[]];
export const discipline = (id: DisciplineId): DisciplineDef => DISCIPLINES[id];

export const EXPERIENCE_KINDS = {
  work: { label: "Job or internship", strength: 1 },
  research: { label: "Research", strength: 0.95 },
  project: { label: "Project", strength: 0.9 },
  leadership: { label: "Club or leadership", strength: 0.85 },
  volunteer: { label: "Volunteering", strength: 0.8 },
  course: { label: "Class project", strength: 0.5 },
} as const;
export type ExperienceKind = keyof typeof EXPERIENCE_KINDS;
export const EXPERIENCE_KIND_IDS = Object.keys(EXPERIENCE_KINDS) as [ExperienceKind, ...ExperienceKind[]];
