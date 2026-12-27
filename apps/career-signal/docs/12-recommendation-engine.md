# Recommendation engine

## What it is

A set of written rules in `src/lib/engine`. The same answers always produce the same order. There is no machine learning, it does not learn from other people and AI plays no part in the ranking.

## Inputs

Majors, minors, experiences with confirmed skills, interests, kinds of work, goals, four weights and the person's own saves and dismissals. The name is never used. The engine does not ask for gender, race, age, school or grades.

## Step 1. Evidence for each skill

| Source | Strength | Label |
| --- | --- | --- |
| Work | 1.00 | Demonstrated |
| Research | 0.95 | Demonstrated |
| Project | 0.90 | Demonstrated |
| Leadership | 0.85 | Demonstrated |
| Volunteering | 0.80 | Demonstrated |
| Class project | 0.50 | Studied |
| Major | 0.35 | Studied |
| Minor | 0.25 | Studied |

The strength of a skill is its best source plus 0.1 for each further source, with a ceiling of 1.

## Step 2. Coverage of a role

Each role lists required and preferred skills.

```
coverage = (2 × sum of required strengths + 1 × sum of preferred strengths)
           ÷ (2 × number required + 1 × number preferred)
```

| Coverage | Band shown |
| --- | --- |
| 0.50 or more | Strong evidence overlap |
| 0.28 to 0.49 | Some evidence overlap |
| Below 0.28 | Mostly new ground |

A band describes the overlap with a hand written list. It is not a chance of being hired. Cards therefore show the band, and the percentages appear only in the breakdown.

## Step 3. Base score

| Part | Default weight | Value from 0 to 1 |
| --- | --- | --- |
| Evidence | 40 | Coverage |
| Interests | 25 | Shared interests ÷ 2, at most 1 |
| Kinds of work | 25 | Shared kinds of work ÷ 2, at most 1 |
| Goals | 10 | 1 when the family is a goal, 0.4 when it is not and the person is still exploring, otherwise 0 |

The base is the weighted average. A part the person has not answered is left out, so an empty answer never counts against them. For a role that lists a single interest or kind of work, one match is enough for full value.

## Step 4. Feedback from this person

| Action | Effect on each related tag |
| --- | --- |
| Save | +1 |
| Show similar | +2 |
| Dismiss, the work does not appeal | −2 on kinds of work |
| Dismiss, the industry does not appeal | −2 on interests |
| Dismiss for another reason | None, only that career is hidden |

Each point moves a tag by 0.25, limited to the range from −1 to 1. The average over a role's tags is multiplied by 0.2, so feedback can move a score by 20 points at most. The interface lists every active effect and offers a reset.

## Step 5. Order and variety

- A third career in a row from one family waits until another family has appeared.
- **Less expected** marks a career whose family is not typical for the major, is not a stated goal and has coverage of at least 0.25.
- **Outside the usual** skips the first eight results and sorts the rest by evidence alone, ignoring preferences.

## Major and minor pairings

Fifteen combinations, such as Data Science with Economics, are linked to a direction and three careers in `src/lib/domain/pairings.ts`. They are editorial ideas and **never change a score**. The order already reflects the skills of both fields. A second major counts the same way as a minor.

## Explanations

The sentence on a card is built from the strongest demonstrated skill, with required skills first, and credits the strongest source for it. If nothing is demonstrated, the sentence says that coursework introduces the skill. If there is no evidence, it says so.

## Positioning

Eleven directions each have five core skills. Fit is 65 percent average evidence and 35 percent shared interests. Every statement is labeled supported, studied or aspiration.

Claim checks look for numbers absent from the profile, words of seniority, results that no experience mentions, leadership without evidence and skills without evidence. They are rules, so they can miss a false claim or question a true one. The interface asks the person to judge.

## Worked example

Take a role with two required skills and one preferred skill. A student has shown the first at work (1.0), studied the second in a major (0.35) and lacks the third.

```
coverage = (2 × (1.0 + 0.35) + 0) ÷ (2 × 2 + 1) = 2.7 ÷ 5 = 0.54
```

With only the evidence and interest parts answered, and one shared interest of two, the base is `(40 × 0.54 + 25 × 0.5) ÷ 65 = 0.52`.

## Limits and bias

| Limit | Effect | Response |
| --- | --- | --- |
| One author wrote the roles, skills and strengths | One view of careers is built in | Second reader, then a public source |
| Paid work ranks above volunteering | May undervalue unpaid work and care | Ask about this in research |
| Skill suggestions rely on English terms | Unusual wording is missed | People choose skills directly |
| Self reported evidence | Cannot be verified | Labels name the source |
| Forty four roles, all corporate | Other careers are absent | Usability sessions ask what was missing, and Phase 3 plans a larger library |

## Tests

`tests/engine.test.ts` covers determinism, evidence strength, unanswered parts, feedback limits, reset, variety, sample students and claim checks.

## Changing the rules

1. Describe the reason and the expected effect.
2. Compare the order for the three sample students before and after.
3. Update this document and the tests in the same change.
