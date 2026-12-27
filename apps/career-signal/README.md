# Career Signal

A career discovery product for college students. It connects what a student has studied and done to work they may not have considered, shows the evidence and helps them describe themselves honestly.

This is a portfolio project. The sample students are invented, no user research has been run yet and the role content covers corporate jobs only, as an editorial summary, not labor market data.

## Run it

```bash
npm install
```

```bash
npm run dev
```

The product works in full without any configuration. `.env.example` lists the optional settings for PostgreSQL and AI drafting. Apply `db/schema.sql` before setting `DATABASE_URL`.

## Check it

| Command | What it does |
| --- | --- |
| `npm run check` | Types and unit tests |
| `npm run e2e` | Builds the server version, then runs browser and accessibility tests against the server build |
| `npm run build:static` | Rebuilds `career-signal/` at the repository root, the version GitHub Pages serves |

Run `npm run build:static` and commit the result after any change to the interface. Both builds use the `.next` folder while they work, so they cannot run at the same time, and `npm run build` is needed again before `npm run start` after a static export. To test the export itself, serve the repository root and set `BASE_URL`, for example `BASE_URL=http://localhost:8000/career-signal/ npx playwright test`.

## What is built

| Area | Phase 1 | Later |
| --- | --- | --- |
| Landing, onboarding, profile | Yes | |
| Discover, Career Paths, Identity Studio | Yes | |
| Saved items, feedback, product analytics | Yes | |
| Decision Lab, AI Copilot, My Roadmap | Marked as planned | Phase 2 |

## Documents

1. [Product requirements](docs/01-product-requirements.md)
2. [Product strategy](docs/02-product-strategy.md)
3. [User journey map](docs/03-user-journey-map.md)
4. [UX design system](docs/04-design-system.md)
5. [Initial research plan](docs/05-research-plan.md)
6. [Product roadmap](docs/06-product-roadmap.md)
7. [Prioritized backlog](docs/07-prioritized-backlog.md)
8. [Architecture](docs/08-architecture.md)
9. [Analytics tracking plan](docs/09-analytics-tracking-plan.md)
10. [Experimentation plan](docs/10-experimentation-plan.md)
11. [Usability testing guide](docs/11-usability-testing-guide.md)
12. [Recommendation engine](docs/12-recommendation-engine.md)
13. [Case study template](docs/13-portfolio-case-study-template.md)
