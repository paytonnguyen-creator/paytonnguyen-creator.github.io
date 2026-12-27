# Product requirements

Status is Phase 1 MVP. Personas, pain points and assumptions in this document are **hypotheses**. No interviews have been run yet. The plan for testing them is in [05-research-plan.md](05-research-plan.md).

## Problem statement

College students are asked to choose a direction before they can see what their background already supports. Job titles hide the work behind them, majors suggest a short list of obvious careers, and experience from a coffee shop or a club rarely gets translated into skills an employer would recognize. The result, we believe, is that students overlook careers they could reach and undersell the evidence they already have.

Career Signal helps a student answer three questions.

1. What could I do that I have not considered?
2. What in my background supports it, and what is missing?
3. How do I describe myself honestly for that direction?

## Target segments

| Segment | Why it matters | Phase 1 priority |
| --- | --- | --- |
| Students who have not chosen a direction | Broadest need for discovery | Primary |
| Students whose fields or experiences do not point to one obvious career | Hardest background to describe, clearest benefit from connections | Primary |
| Students aiming at product, UX, analytics or consulting | Clear goal, need evidence and positioning | Primary |
| Recent graduates changing direction | Similar need, more work history | Later |
| Career advisers | Could use the maps in a session | Later, needs research |

## Jobs to be done

- When I have to talk about my future, I want to see options that fit what I have done, so that I can explore without starting from a blank page.
- When a tool suggests a career, I want to know why, so that I can decide whether to trust it.
- When two parts of my background feel unrelated, I want to see where they meet, so that I can explain the combination.
- When I introduce myself, I want words that are accurate and specific, so that I do not feel generic or dishonest.
- When I find a promising path, I want one small next step, so that interest turns into evidence.

## Personas (hypothetical)

These people are invented. They also power demonstration mode.

| | Maya, undecided | Theo, interdisciplinary | Ines, ambitious |
| --- | --- | --- | --- |
| Background | Psychology. Barista and shift lead, memory lab assistant, peer wellness volunteer | Data Science with an Economics minor. Dining wait time study, city transit intern, regression project | Business Administration. Study group app, product club lead, SQL class project |
| Goal | Find a direction that feels real | Describe a mixed background in one line | Reach product management |
| Believed frustration | Thinks service work does not count | Every description sounds like a list | Unsure which experience proves product skill |
| Value we hope to give | Evidence drawn from work already done | Several focused positionings | A clear view of evidence and gaps |
| What would prove us wrong | She already sees these skills and needs contacts instead | He prefers one broad description | She trusts recruiters and peers more than a tool |

## Pain points (hypotheses to test)

| Pain point | Confidence | How we will check |
| --- | --- | --- |
| Students do not translate ordinary jobs into skills | Medium | Ask for an experience, then ask what it shows |
| Unexplained recommendations are not trusted | Medium | Compare reactions to cards with and without reasons |
| Interdisciplinary students struggle to introduce themselves | Medium | Ask for a thirty second introduction |
| Students want more options, not fewer | Low | Watch whether a longer feed helps or overwhelms |

## Value proposition

Career Signal draws a visible line from what a student has done to work they may not have considered, names what is missing and helps them say it honestly.

## Differentiation

These are design choices, not claims about the market. A structured competitor review is still to be done.

| Common pattern | Career Signal choice |
| --- | --- |
| A quiz returns a match score | Evidence bands with the reasons and the arithmetic in view |
| The major decides the suggestions | Work, projects and volunteering count more than the major |
| A generator writes polished claims | Every statement is marked supported, studied or aspiration |
| Gaps are hidden | Gaps appear beside strengths with one next step |
| An account comes first | The full journey works without an account |

## User journey

The full map is in [03-user-journey-map.md](03-user-journey-map.md). In short, a student arrives, shares a background, reviews a profile, discovers careers, understands one, chooses how to describe themselves and saves a next step.

## Feature prioritization

RICE scores and the full backlog are in [07-prioritized-backlog.md](07-prioritized-backlog.md). The inputs are estimates.

## MVP definition

| Feature | Requirement | Acceptance check |
| --- | --- | --- |
| Landing page | Shows the idea working before asking for anything | A visitor can change a major and an experience and see the lines move |
| Fields of study | Forty one majors in six areas and twenty six minors | A saved profile from an earlier version still opens |
| Onboarding | Five steps with autosave, back and skip | A reload keeps every answer |
| Résumé paste | Optional, consent first, read on the device | The pasted text is never stored |
| Profile | Strengths, evidence and gaps, all editable | Every strength names its source |
| Discover | Ranked cards with save, dismiss, explain, similar and compare | Moving a weight changes the order at once and can be reset |
| Career Paths | Map, list, search and a guide to product and UX roles | Usable with only a keyboard. Search covers forty four roles in twelve areas |
| Identity Studio | At least three positionings with evidence and gaps | A number that is not in the profile is flagged |
| Saved | Careers, positionings and next steps | Items can be removed and restored |
| Analytics | Sixteen defined events and six metrics | No field can hold free text |

## Non-goals

- Careers outside corporate jobs, such as nursing, teaching, legal practice or the arts. The app says so where careers are listed
- Job listings, applications and salary estimates
- Predicting success or ranking students against each other
- Accounts and sync between devices in Phase 1
- Automatic learning across users
- Streaks, points or reminders designed to create return visits

## Success metrics

Formulas are in [09-analytics-tracking-plan.md](09-analytics-tracking-plan.md). No targets are set because there is no baseline. The first release sets one.

- **Primary** is activation, the share of sessions that finish onboarding and save a career or a positioning.
- **Supporting** are onboarding completion, discovery to save conversion, explanation open rate, Studio adoption and reported usefulness.
- **Guardrails** are accuracy concerns raised in feedback, claim flags left in saved text and page errors.

## Assumptions

| Assumption | Risk if wrong | First test |
| --- | --- | --- |
| Students will enter experiences by hand | The feed has little evidence to work with | Watch the experience step in usability sessions |
| Saving is a sign of value | The primary metric misleads us | Ask why each item was saved |
| Forty four corporate roles are enough to feel useful | Suggestions seem narrow or miss a common job | Ask which careers were missing |
| The evidence line is understood without teaching | The main device adds noise | Ask people to explain a card in their own words |

## User research questions

1. How do students decide which careers to consider at all?
2. Which experiences do they leave out, and why?
3. What makes a suggestion believable?
4. Does seeing a gap motivate or discourage?
5. When would they show a positioning to another person?

## Risks and constraints

| Risk | Response |
| --- | --- |
| Role content is written by hand and may be incomplete | Labeled as an editorial summary, with a feedback route |
| Rules can reflect the author's view of careers | Rules are documented, and people can change weights and dismiss |
| Suggestions may be read as advice | Bands describe evidence and never predict an outcome |
| AI wording may overstate | Optional, server only, checked against the profile |
| Personal information | Stays in the browser unless the person agrees to an AI draft |
| Clearing the browser deletes the profile | Profile offers a download of the data. Restoring from that file is not built yet |
