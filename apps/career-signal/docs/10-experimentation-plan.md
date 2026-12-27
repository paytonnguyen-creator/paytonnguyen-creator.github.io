# Experimentation plan

**No experiment has been run and there are no outcomes to report.** The thresholds are proposals for the smallest change worth acting on.

## Before any test

1. Collect a baseline from real sessions.
2. Calculate the sample size for the chosen effect. As a guide, detecting a move from 50 to 55 percent with 80 percent power at the 5 percent level takes about 1,565 sessions in each group.
3. Write down the metric, the end date and the decision rule.
4. If traffic is too low, run a moderated comparison and call it qualitative.

## 1. Interactive onboarding

| Part | Detail |
| --- | --- |
| Hypothesis | Showing evidence as answers are given will raise onboarding completion compared with a plain form. |
| Target users | New visitors who start onboarding |
| Control | A plain form with the same questions |
| Experimental experience | The current five step flow |
| Primary metric | Onboarding completion |
| Guardrails | Median time to finish, share of steps skipped, experiences added |
| Success criteria | Completion rises by at least 5 points and experiences per profile do not fall |
| Data limitations | Sessions that finish later count as incomplete in both groups |
| Outcome | Not run |

## 2. Recommendation explanations

| Part | Detail |
| --- | --- |
| Hypothesis | Showing reasons on the card will raise perceived usefulness. |
| Target users | Students viewing Discover for the first time |
| Control | Cards with the title and summary, reasons behind a button |
| Experimental experience | Cards with the reason in view |
| Primary metric | Reported usefulness |
| Guardrails | Discovery to save conversion, dismissals, time to first save |
| Success criteria | The share of ratings at 4 or 5 rises by at least 8 points |
| Data limitations | Few people leave ratings, and those who do may differ from the rest |
| Outcome | Not run |

## 3. Identity examples

| Part | Detail |
| --- | --- |
| Hypothesis | Showing one background told several ways will raise Studio adoption. |
| Target users | Students who finish onboarding |
| Control | A text link to the Studio |
| Experimental experience | A preview of two positionings from their own profile |
| Primary metric | Positioning Studio adoption |
| Guardrails | Unresolved claim flags in saved text, saves in Discover |
| Success criteria | Adoption rises by at least 5 points without more unresolved flags |
| Data limitations | Flags are not recorded today, so a count without text would be needed |
| Outcome | Not run |

## 4. Personal roadmap

| Part | Detail |
| --- | --- |
| Hypothesis | A roadmap built from saved gaps will raise return usage. |
| Target users | Students who saved a career |
| Control | A list of saved steps |
| Experimental experience | A dated plan (Phase 2) |
| Primary metric | Sessions on a later day per student who opted in |
| Guardrails | Actions removed, feedback about pressure |
| Success criteria | Return within 14 days rises by at least 5 points |
| Data limitations | Cannot run today. It needs the roadmap and a consented identifier |
| Outcome | Not run |

## 5. Adjustable criteria

| Part | Detail |
| --- | --- |
| Hypothesis | Visible weights will raise the sense of control. |
| Target users | Students viewing Discover |
| Control | A fixed order with dismiss only |
| Experimental experience | Weights and interests beside the feed |
| Primary metric | Agreement with "I could change what I was shown" on a five point scale |
| Guardrails | Discovery to save conversion, resets per session |
| Success criteria | Mean agreement rises by at least 0.4 |
| Data limitations | The question must be added, and answers are self reported |
| Outcome | Not run |

## Priority

| Order | Experiment | User value | Effort | Evidence today | Risk |
| --- | --- | --- | --- | --- | --- |
| 1 | Recommendation explanations | High | Low | None | Low |
| 2 | Adjustable criteria | Medium | Low | None | Low |
| 3 | Interactive onboarding | High | Medium | None | Medium, the control must be a fair form |
| 4 | Identity examples | Medium | Medium | None | Low |
| 5 | Personal roadmap | Medium | High | None | Medium, privacy and pressure |

## Reporting rules

- Report the size of the effect with its interval and not only whether it passed.
- Report guardrails even when the primary metric improves.
- Do not stop early because a result looks good.
- Exclude sample student and simulated data.
- Record results that disagree with the hypothesis with the same care.

## Assignment

There is no assignment system yet. A first version could assign a random group for each session and add the group as a fixed value in the event schema.
