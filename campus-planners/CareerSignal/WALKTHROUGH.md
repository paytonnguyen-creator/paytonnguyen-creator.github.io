# Career Signal 2.0

[Open the dashboard](https://paytonnguyen-creator.github.io/career-signal-planner/) · [Inspect the method](https://paytonnguyen-creator.github.io/career-signal-planner/#Methodology)

## One-minute demo
Start with the sample profile. Move Skills to zero and watch Shift. Reset, open Why this path? and read the linked occupational task. Compare two roles, then build a roadmap and check one milestone. Return to Rankings to see why a progress update leaves fit unchanged.

![Ranking dashboard](docs/dashboard.png)

## Product decision
A student deciding whether to add a second program needs a way to test its value before committing semesters. Start with one target role, identify a missing skill and price out one elective against the extra requirements. For example, an environmental economics student can model how a carbon price changes a supplier decision, explain the assumptions and show the break-even point. Ask an analyst to critique the memo before investing in another credential. This tests a business skill without assuming the major improves placement.

## Architecture
```mermaid
flowchart LR
  A[Profile] --> B[engine.ts]
  B --> C[scoring.ts]
  C --> D[React rankings and comparison]
  E[Program and task data] --> D
  D --> F[Roadmap]
  F --> G[Browser storage]
  D --> G
  D --> H[Local guide]
  D -. optional Next.js server .-> I[Responses API with web search]
```

The two Next.js apps run independently. GitHub Pages serves static exports with the local guide. The server source includes the opt-in search route. No generative model chooses scores. Browser storage persists across reloads on one origin and offers no account sync. Public demos share the portfolio origin, so avoid sensitive details.

## Interview questions

**How does the engine handle priorities?** Divide earned points by each factor maximum (40, 25, 15, 20). Multiply each fraction by its weight, sum and divide by total weight, then scale to 100. At defaults this recovers the original point total. The UI rejects zero total weight. Sort before rounding and break ties by name. Shift equals default position minus current position. A move can reflect changes to competing roles.

**What does readiness measure?** Each of four reported skill matches and four distinct completed milestones counts equally toward a checklist. Completing one adds 12.5 percentage points before rounding. Self-reports can be wrong. Inspect a work sample to validate them.

**What would scale poorly?** Two sorts take O(n log n) time with bounded profile lists and O(n) space. For larger catalogs, cache the baseline per profile, index relevant skills and select the top k if exact global shifts can be omitted.

**How would you validate usefulness?** Ask students to choose a role and justify a next step using a job task. Compare unaided decisions with guided decisions and blind-score the plans for specificity and feasibility. Track whether the student produces the proposed work sample a week later. Hiring effects would require separate longitudinal evidence.

## Measurement and next releases
Local counters capture visits, profile saves, comparisons, plan selections and milestone checks. Suggested activation is saving a profile and selecting a plan. Engagement is returning on another UTC date and completing a milestone. Local totals cannot establish ordering or cross-user rates. Consent and timestamped events would be needed for cohort reporting.

RICE estimates for a hypothetical pilot use reach per quarter × impact × confidence / person-months. All inputs are planning assumptions.

| Priority | Reach | Impact | Confidence | Months | Score |
|---|---:|---:|---:|---:|---:|
| Test task relevance with advisors | 60 | 2 | 0.8 | 1 | 96 |
| Check course prerequisites against catalogs | 50 | 3 | 0.6 | 2 | 45 |
| Opt-in progress sync | 30 | 1 | 0.5 | 2 | 7.5 |

Keep the default rankings focused. Remove redundant counters from the main flow if usability tests show they distract from selecting a path.

## Résumé bullets
- Implemented an explainable TypeScript ranking engine across 44 careers with four adjustable factors, baseline comparisons and deterministic tie-breaking.
- Mapped 44 career profiles to O*NET task evidence and built a personalized roadmap combining four skill checks with four project milestones.
- Built two independent Next.js applications with 23 passing automated tests and checked school themes across 35 campus profiles in Chromium.
