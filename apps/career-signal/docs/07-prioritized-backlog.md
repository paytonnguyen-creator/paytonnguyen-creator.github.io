# Prioritized backlog

RICE is reach times impact times confidence, divided by effort. **Every input is an estimate made before research.** The scores help compare ideas and are not measurements.

- **Reach** is how many of ten new students would meet the feature.
- **Impact** is 3 for large, 2 for medium and 1 for small.
- **Confidence** is a share from 0 to 1. Nothing goes above 0.8 without real data.
- **Effort** is in person weeks for one builder.

| Item | Phase | Reach | Impact | Confidence | Effort | RICE | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Usability round one | 2 | 10 | 3 | 0.8 | 2 | 12.0 | Next |
| Evidence on every recommendation | 1 | 10 | 3 | 0.7 | 3 | 7.0 | Done |
| Sample students | 1 | 8 | 1 | 0.7 | 1 | 5.6 | Done |
| Restore a profile from a downloaded copy | 2 | 4 | 1 | 0.6 | 0.5 | 4.8 | Next |
| Interactive onboarding with autosave | 1 | 10 | 2 | 0.7 | 3 | 4.7 | Done |
| Career Discovery Feed | 1 | 10 | 3 | 0.6 | 4 | 4.5 | Done |
| Adjustable weights and visible feedback | 1 | 7 | 2 | 0.6 | 2 | 4.2 | Done |
| Saved items and next steps | 1 | 6 | 1 | 0.7 | 1 | 4.2 | Done |
| Privacy conscious analytics | 1 | 10 | 1 | 0.8 | 2 | 4.0 | Done |
| Identity Studio with evidence labels | 1 | 7 | 3 | 0.6 | 4 | 3.1 | Done |
| Career Path map and list | 1 | 6 | 2 | 0.5 | 4 | 1.5 | Done |
| Résumé paste on the device | 1 | 5 | 1 | 0.6 | 2 | 1.5 | Done |
| My Roadmap | 2 | 5 | 2 | 0.5 | 4 | 1.2 | Planned |
| Decision Lab | 2 | 5 | 2 | 0.5 | 5 | 1.0 | Planned |
| Larger role library from public data | 3 | 8 | 2 | 0.5 | 8 | 1.0 | Exploratory |
| Adviser share view | 2 | 3 | 2 | 0.3 | 3 | 0.6 | Research first |
| Optional AI wording | 1 | 3 | 1 | 0.5 | 3 | 0.5 | Built, not run against the live service |
| AI Copilot | 2 | 5 | 2 | 0.4 | 8 | 0.5 | Planned |
| Accounts and sync | 2 | 4 | 1 | 0.5 | 6 | 0.3 | Research first |
| Job market data | 3 | 6 | 1 | 0.4 | 8 | 0.3 | Exploratory |

## Reading the order

- The usability round scores high because every other confidence value depends on it. It comes before any Phase 2 feature.
- The optional AI wording scored low and was still built, small and off by default, because the brief asked for a responsible use of AI. It should not grow until students ask for it.
- AI Copilot is attractive and scores low. Its effort includes evaluation and safety work.

## Value, effort, evidence and risk

| Item | User value | Effort | Evidence today | Main risk |
| --- | --- | --- | --- | --- |
| Usability round one | High | Low | Not applicable | Recruiting only people who are already confident |
| My Roadmap | Medium | Medium | None | Becomes a list nobody opens |
| Decision Lab | Medium | Medium | None | False precision in a personal decision |
| AI Copilot | Medium | High | None | Confident advice without support |
| Accounts and sync | Low | High | None | Personal data on a server |
| Larger role library | High | High | None | Quality drops as breadth grows |

## Known product debt

- Role content has one author and needs a second reader.
- The match between text and skills uses fixed English terms.
- A profile cleared with the browser cannot be restored. A copy can be downloaded, but there is no way to load it back yet.
