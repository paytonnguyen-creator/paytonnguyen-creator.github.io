import { story, routes } from "./lens";
import { roles, rank, pitch, Profile, Match } from "./engine";
// Exposure is a task-based editorial assessment, not a labor-market forecast.
const work = `market scans|defending decisions with clients
competitor summaries|setting investment priorities
process mapping|observing frontline constraints
migration checklists|resolving stakeholder tradeoffs
routine reporting|defining trustworthy metrics
baseline model code|choosing causal tests
funnel queries|interpreting experiment bias
pipeline boilerplate|designing reliable data contracts
model scaffolding|validating behavior in production
risk reports|judging unusual exposures
spreadsheet summaries|diagnosing business problems
comparable company tables|negotiating transactions
earnings summaries|challenging management assumptions
variance reports|owning budget decisions
deal screening|leading diligence
startup discovery|building founder relationships
portfolio commentary|managing client risk tolerance
credit memo drafts|assessing borrower context
requirements drafts|deciding which problems matter
API documentation|balancing engineering constraints
layout variations|testing accessibility with people
interview transcription|earning participant trust
feedback tagging|coordinating launches
routine code generation|reviewing architecture and reliability
demo scripts|handling live objections
alert summaries|judging incident severity
log summaries|managing production incidents
creative variants|building a distinctive brand
ad copy tests|evaluating incremental growth
launch copy|learning why buyers switch
survey coding|designing unbiased research
press release drafts|managing crises
outreach drafts|negotiating complex deals
support summaries|restoring customer trust
prospect research|forming commercial relationships
partner lists|aligning incentives
pipeline reports|designing fair incentives
forecast updates|handling supplier disruptions
bid comparisons|negotiating supplier commitments
meeting notes|resolving team conflicts
KPI reports|changing operating processes
survey summaries|protecting employee privacy
scheduling and sourcing|assessing candidates fairly
training drafts|coaching individuals`.split("\n");
export function impact(r: Match) {
  const i = roles.findIndex((x) => x.name === r.name);
  const [routine, human] = work[i].split("|");
  const label = [4, 10, 11, 12, 13, 28, 30, 31, 36, 41, 42].includes(i)
    ? "Higher task exposure"
    : "Evolving tasks";
  return {
    label,
    routine,
    human,
    text:
      "AI may speed up " +
      routine +
      ". Build an advantage by practicing " +
      human +
      ". Check generated work against primary evidence.",
  };
}
export const source = "https://www.bls.gov/ooh/";
export const aiSource =
  "https://www.ilo.org/publications/generative-ai-and-jobs-refined-global-index-occupational-exposure";
export function advise(p: Profile, target: string, q: string) {
  const list = rank(p);
  const query = q.toLowerCase();
  for (const x of routes)
    if (
      query.includes(x.a.toLowerCase()) ||
      query.includes(x.b.toLowerCase()) ||
      query.includes(x.a === "Applied Mathematics" ? "applied math" : "envecon")
    )
      return x.a + ": " + x.left + " " + x.b + ": " + x.right + " " + x.note;
  const named = list.filter((r) => query.includes(r.name.toLowerCase()));
  const r = named[0] || list.find((x) => x.name === target) || list[0];
  const intro = r.name + " · " + r.score + "/100 fit. ";
  const step =
    (r.gaps.length
      ? "Focus on " + r.gaps[0] + ". "
      : "Deepen " + r.skills[0] + ". ") +
    r.task +
    ". Document your method, result and one limitation.";
  if (named.length > 1 || /compar|versus| vs /.test(query)) {
    const b = named[1] || list.find((x) => x.name !== r.name)!;
    return (
      [r, b]
        .map(
          (x) =>
            x.name +
            " (" +
            x.score +
            "): practice " +
            impact(x).human +
            ". " +
            x.task +
            ".",
        )
        .join("\n\n") +
      "\n\nTry both exercises and choose the work you would repeat."
    );
  }
  if (/\bai\b|automat|threat|risk|future/.test(query))
    return intro + impact(r).text + " " + step;
  if (/major|degree|study|school/.test(query))
    return (
      intro +
      "Explore " +
      r.fields.join(" or ") +
      ". " +
      (r.fields.includes(p.field)
        ? "Your current field already aligns. "
        : "Try an elective before switching. ") +
      "Look for a class covering " +
      (r.gaps[0] || r.skills[0]) +
      ". " +
      step
    );
  if (/pitch|position|resume|linkedin|bio/.test(query))
    return (
      story(p, r).statement +
      " Add one verified achievement with a measurable result. " +
      step
    );
  if (/direction|best|where|which career/.test(query))
    return (
      "Start with " +
      list
        .slice(0, 3)
        .map((x) => x.name + " (" + x.score + ")")
        .join(", ") +
      ". Test your top match first. " +
      list[0].task +
      "."
    );
  return (
    intro +
    "Your evidence: " +
    [...r.matched, ...r.work]
      .join(", ")
      .replace(/^$/, "no direct matches yet") +
    ". " +
    step
  );
}
