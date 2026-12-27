# User journey map

The feelings below are assumptions until usability sessions replace them.

| Stage | Student goal | What they do | Assumed feeling | Product response | Event | Risk to watch |
| --- | --- | --- | --- | --- | --- | --- |
| 1. Arrive | Decide if this is worth time | Try the live example | Skeptical | A working signal and sample students | none | The example feels abstract |
| 2. Share | Give a fair picture | Add studies, experiences, interests, work and goals | Unsure what counts | Suggested skills, autosave, skip on any step | `onboarding_started`, `onboarding_step_completed` | Writing experiences feels like work |
| 3. Reflect | Check that it is right | Review strengths and gaps | Curious, perhaps surprised | Each strength names its source and can be edited | `onboarding_completed` | A gap feels like a verdict |
| 4. Discover | See new options | Scan cards, save, dismiss | Interested | Reasons on every card, less expected ideas marked | `recommendation_viewed`, `recommendation_saved` | Too many choices |
| 5. Understand | Judge one option | Open the reasons, the map or a role page | Weighing it up | Arithmetic, gaps, a typical day, similar careers | `recommendation_explanation_opened`, `career_path_explored` | Detail without a decision |
| 6. Position | Say it in words | Compare directions, edit one | Exposed | Statements marked by evidence, claim checks | `positioning_edited`, `positioning_saved` | Text feels unlike them |
| 7. Act | Start small | Save one next step | Ready | One step for each gap | `next_step_saved` | Nothing brings them back |

## Core journey

```mermaid
flowchart LR
  A[Landing] --> B[Onboarding] --> C[Profile] --> D[Discover]
  D --> E[Why this] --> D
  D --> F[Career Paths] --> G[Role page]
  D --> H[Identity Studio]
  G --> I[Saved]
  H --> I
```

## Moments that matter

1. **The first strength that comes from an unexpected source.** This is where the promise on the landing page is kept or broken.
2. **The first disagreement.** Dismissing a career shows what changed in plain words and can be undone.
3. **The first sentence worth using.** A positioning has value when a student would say it to another person.

## Paths other than the main one

- **Sample student.** The whole product opens with an invented profile, stored apart from the person's own.
- **Skips everything.** Discover explains what it needs and does not show a random list.
- **Returns later.** Home shows the direction being developed, saved items and the next useful action.
