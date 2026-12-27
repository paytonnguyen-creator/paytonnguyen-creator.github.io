# Analytics tracking plan

## Rules

1. Events carry fixed ids, counts and enums. No event has a free text field.
2. Schemas are strict, so an unexpected property is rejected in the browser and again on the server.
3. A session is a random value that ends after 30 idle minutes. It is not linked to a person, and there is no user id.
4. Turning events off deletes stored ones. Global Privacy Control is treated as off.
5. Sample student use is marked `demo` and never mixed with a person's own use.
6. Simulated numbers are labeled on the page and are never stored with real ones.

## Events

| Event | Fires when | Properties |
| --- | --- | --- |
| `onboarding_started` | The first step opens and onboarding has not been completed. A reload on that step repeats it, which does not affect metrics counted by session | none |
| `onboarding_step_completed` | A step is passed | `step`, `skipped` |
| `onboarding_completed` | The profile is opened from the last step | `experiences`, `interests` as counts |
| `recommendation_viewed` | A card is half visible for one second | `roleId`, `mode` |
| `recommendation_saved` | A career is saved | `roleId`, `lessExpected` |
| `recommendation_dismissed` | A career is removed | `roleId`, `reason` |
| `recommendation_explanation_opened` | "Why this?" is opened | `roleId` |
| `recommendation_more_like` | Similar careers are requested | `roleId` |
| `recommendation_criteria_changed` | Weights or interests change, or are reset | `action` |
| `careers_compared` | A comparison opens | `count` |
| `career_path_explored` | The map or list view is shown, or a role page opens | `roleId`, `view` |
| `positioning_generated` | A direction is first written and shown in the Studio | `lensId` |
| `positioning_edited` | A field is changed | `lensId`, `field` |
| `positioning_saved` | A version is saved | `lensId` |
| `next_step_saved` | A step is saved | `roleId` |
| `feedback_submitted` | Feedback is sent | `topic`, `rating` |

Reserved for Phase 2 are `decision_comparison_created`, `roadmap_action_added` and `roadmap_action_completed`.

## Metric definitions

Let S(e) be the set of sessions with event e, and P(e) the set of unique pairs of session and career with event e.

| Metric | Formula | Caution |
| --- | --- | --- |
| Onboarding completion | \|S(started) ∩ S(completed)\| ÷ \|S(started)\| | Finishing in a later session counts as incomplete |
| Activation rate | \|S(started) ∩ S(completed) ∩ (S(career saved) ∪ S(positioning saved))\| ÷ \|S(started)\| | Saving stands in for value |
| Discovery to save conversion | \|P(viewed) ∩ P(saved)\| ÷ \|P(viewed)\| | Depends on how far people scroll |
| Explanation open rate | \|P(viewed) ∩ P(explained)\| ÷ \|P(viewed)\| | Can mean curiosity or confusion |
| Positioning Studio adoption | \|S(edited) ∪ S(positioning saved)\| ÷ \|all sessions\| | Opening the page is not adoption |
| Reported usefulness | recommendation ratings of 4 or 5 ÷ all recommendation ratings | Raters are not a random sample |

The Phase 2 definitions follow.

| Metric | Formula |
| --- | --- |
| Decision Lab adoption | \|S(decision_comparison_created)\| ÷ \|all sessions\| |
| Roadmap engagement | \|S(roadmap_action_completed)\| ÷ \|S(roadmap_action_added)\| |

**Return usage and retention cannot be measured today.** They need a stable identifier, which the product avoids on purpose. Measuring them would require opt in and an update to this plan.

## Where to see it

The Product analytics page computes these formulas from `src/lib/analytics/metrics.ts` for this browser, for sample student use, and for a simulated set. A metric with no denominator shows as not available and never as zero.

## Example query

```sql
with started as (select distinct session from career_signal.events where name = 'onboarding_started' and mode = 'self'),
     done as (select distinct session from career_signal.events where name = 'onboarding_completed' and mode = 'self')
select count(d.session)::numeric / nullif(count(*), 0) as onboarding_completion
from started s left join done d using (session);
```

## Results

No real usage has been collected.
