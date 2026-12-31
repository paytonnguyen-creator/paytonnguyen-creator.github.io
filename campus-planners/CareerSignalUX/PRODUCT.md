# Career Signal UX · Product requirements

## Outcome
Help a student turn coursework into a credible interview story and decide which career to investigate next. A route is a hypothesis to test. The product should never imply that a major guarantees a job.

## Release acceptance
1. A first-time visitor sees a labeled example. Editing a profile accepts arbitrary majors and an optional business angle. A student can correct the related field, select skills, experiences and an objective. Reload retains the profile locally.
2. A student can search career paths, compare two distinct careers and explain the difference using skill gaps, related fields, AI task changes and project prompts.
3. A student can compare two majors for one career. Each route shows a distinct argument and an exercise. The Berkeley example links to departmental guidance and explains enrollment constraints.
4. A student can copy a forward-looking pitch. Suggested work remains separate from claims of prior accomplishment.
5. Guidance works without credentials. With consent and server configuration, the advisor searches the web and renders source links. Offline guidance is labeled.
6. Activity is visible from the chart icon. No questions or pitch text are logged as analytics.

## RICE roadmap
Planning assumptions per quarter. Score = people reached × impact × confidence / person-months. Impact ranges from 0.25 to 3. Replace assumptions after a pilot.

|Priority|Initiative|Reach|Impact|Confidence|Effort|Score|Status|
|---|---|---:|---:|---:|---:|---:|---|
|1|Profile to pitch|800|3|90%|3|720|Built|
|2|Side-by-side career comparison|600|2|85%|2|510|Built|
|3|Two major comparison guides|500|2|80%|2|400|Built|
|4|Advisor with web research|400|2|70%|3|187|Needs live validation|
|5|Expand verified department guides|350|2|65%|3|152|Next|
|6|Opt-in longitudinal follow-up|200|1|60%|2|60|Later|

## Measurement
Local counters are grouped by UTC date. A visit is a page load. Profile saves measure explicit onboarding. Route selection persists a prefilled profile. Activation records a subsequent comparison, question or successful pitch copy with a saved profile. A comparison fires on opening Compare or changing a compared role. Questions count submissions, including fallback. Active days count days with events.

For a consented multi-user pilot, measure onboarding as distinct visitors saving a profile divided by visitors. Measure activation as onboarded users completing a meaningful action within seven days divided by onboarded users with seven days of observation. Measure repeat engagement as activated users returning for a meaningful action on days 7–13 divided by eligible activated users. Local counters demonstrate instrumentation only. They do not provide cohort rates.

## Risks
Review role labels with practitioners, test major mapping with students, and audit changing course requirements each term. Before public AI access, require authentication, spending limits and rate limits. Never request transcripts or personal identifiers.
