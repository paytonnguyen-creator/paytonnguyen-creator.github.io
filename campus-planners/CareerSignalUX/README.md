# Career Signal UX
![Interactive career explorer](docs/opening.png)

Use the arrows to browse matches. Select a match to open it. Under My school, pick a campus and use More campus tools for strengths, rankings and alumni. The illustrations are stylized landmarks and local features. Motion follows your reduced-motion setting.

[Live demo](https://paytonnguyen-creator.github.io/career-signal-ux/)

![Career Signal UX](docs/dashboard.png)

Start in Studio to create a positioning statement. Use Major routes to explore two curated examples or edit your profile to enter another major and business angle. The related field drives scoring. Compare evaluates two careers side by side. See PRODUCT.md for requirements, roadmap and local analytics.

## Run independently
Use Node.js 22 or 24. From this folder run `npm ci`, then `npm run dev -- -p 3200`. Open http://localhost:3200. Run `npm test` for engine checks and `npm run build` followed by `npm start -- -p 3200` for production.

## Advisor
The default guide uses local rules and the selected role. It handles majors, comparisons, positioning, AI exposure and project prompts. Questions are independent. For live research, set OPENAI_API_KEY in a local .env.local file and restart the server. Optionally set ADVISOR_MODEL to a Responses API model supporting web search. Check AI web search before asking. This sends profile, role context and question to OpenAI and may incur charges. Never put credentials in browser code. Protect the server endpoint with access controls and usage limits before public deployment. No keys included.

## Interpretation
engine.ts holds the curated role table. Four matching skills award 10 points each, experience awards 20 for the first relevant area and 5 for a second, field alignment awards 15 and matching the goal awards 20. Ties sort alphabetically. This simple heuristic uses no hiring records. It cannot predict offers or rank universities. Missing skills mean missing profile evidence. The editorial AI task notes in insight.ts distinguish routine work from judgment. They are not measured displacement forecasts. The ILO link gives general research context. BLS and O*NET provide occupation research. Profiles are stored locally in this browser and origin.

## My school
Open My school in the navigation bar. Choose a campus and stage, enter or search for a major and optional minor, check the inferred matching field, then choose a career. Use Edit skills, experience & goals to replace the initial defaults. Save the plan after changing classes. The campus draft is independent of other profile edits until saved. One plan persists per project and browser origin in local storage. No account or cross-device sync. Export downloads a plain-text copy. Clearing site data deletes local records.

### Sources and boundaries

- Campus coverage includes the 2026 U.S. News national universities top 20 group and extra peers, all ten UC campuses, NYU and USC. The ranking metric is selectable and computed within the 34 undergraduate institutions. UCSF is graduate-only. These are not U.S. News rank numbers.
- [College Scorecard](https://collegescorecard.ed.gov/data/) school API fields latest.earnings.10_yrs_after_entry.median and latest.completion.rate_suppressed.overall supply school rankings. The first measures median earnings among working, non-enrolled federal aid recipients ten years after entry. Completion uses the Scorecard overall completion measure. Neither adjusts for admissions, location or program mix.
- [IPEDS 2024 completions](https://nces.ed.gov/ipeds/datacenter/data/C2024_A.zip) primary bachelor's fields with positive counts, joined to [2020 CIP titles](https://nces.ed.gov/ipeds/cipcode/Files/CIPCode2020.csv). Historical degree categories may combine multiple programs and omit new or small offerings. Campus catalogs are authoritative. Typed fields and selected local labels supplement the historical data.
- [Field of study data](https://ed-public-download.scorecard.network/downloads/Most-Recent-Cohorts-Field-of-Study_10152026.zip) uses bachelor's EARN_MDN_5YR by institution and four-digit CIP. Several six-digit majors can share one broader median. Pay is measured five years after completion, distinct from the school-wide figure. Missing or suppressed values stay unavailable.
- Secondary field suggestions are curated search terms. Verify certificates, minors, prerequisites, overlap and enrollment restrictions with the institution. Program sorting prioritizes fields associated with the selected role, then degree counts. A name-based mapping is editable in Profile.
- Class hours and difficulty are supplied by the student. The two-term planner flags more than one difficulty 4–5 course per term or hours above the student's budget. The plan reserves three weekly hours for a portfolio exercise when feasible. It is not an official degree audit.
- LinkedIn people searches identified profile links. Public biographies supply the five career examples. They illustrate individual journeys and are heavily selected toward executives, not representative hiring data. The search link passes your school, major and role to LinkedIn when opened. The optional online advisor receives selected academic details and the question, excluding the local nickname and individual class list.

## Undergraduate research
Open My school → Strengths to compare bachelor's degree volume and relative concentration. The 2023–24 IPEDS primary bachelor's awards from the 50 states and DC are grouped by two-digit CIP. The relative concentration is campus share divided by national share. Above US share lists areas with at least 10 awards, at least 3% of campus output and a ratio over one. This describes specialization rather than selectivity, instruction, or return on investment. Run strengths.py with Python 3 to regenerate strengths.json using the public NCES files. Downloaded raw data need not be committed.

Open Combinations for possible major–minor, double-major, joint and simultaneous degree paths. policy.json contains linked campus and department references. Pathways are illustrative unless the linked department explicitly offers the program. Numeric checks in pathways.ts cover a single published threshold at a time. The student must verify admissions, prerequisites, catalog year, restrictions, all other college requirements and course access. No combined salary estimate is inferred. Selecting a route does not automatically change the student's documented skills. Save from the Plan tab.

## Public vs private
Compare campuses from opposite sectors. Federal College Scorecard snapshot fields include school.ownership, school.price_calculator_url, latest.student.size, latest.student.demographics.student_faculty_ratio, latest.cost.tuition.in_state, latest.cost.tuition.out_of_state and latest.cost.avg_net_price.overall. The ratio does not measure class size. The net price applies to a defined aid population and may refer to a different reporting year than listed fees. For public colleges it generally reflects in-state students. Compare actual offers after grants and all living expenses. Typed cost comparisons reset when the panel closes. Resource links point to institutional programs. Eligibility, funding and placement are not guaranteed.

## Grades & careers
Use a starting GPA and completed graded units separately in each view, then add hypothetical courses. Overall includes each row once. Assign each row to at most one subject area. All new classes default to editable 4 units and 3.0 points, independent of historic grades. This simplified weighted model does not implement school-specific rules for repeats, transfer credit or pass/fail. Use registrar calculations for official purposes. Saved scenarios remain in local browser storage. The career pitch uses the result the student supplies. GPA is excluded from matching, the exported text plan and online advisor requests.

build_grades.py reconstructs public/grades using the linked archives. It caches inputs in the system temporary directory. Historical course conditions vary widely. Never compare these snapshots as a school ranking. Letter counts use A+/A = 4, then 3.7, 3.3, 3.0 and so on through D− = 0.7 and F = 0. UC Irvine uses reported section GPAs weighted by letter grades, deduplicating section codes within each quarter. UCSD uses the simple mean of sections with both reported GPA and study hours. Its enrollment is not a grade count. Rows below 30 total letter grades or enrollments are omitted. Course numbers below 200 are used as an undergraduate approximation except at UCSB, which provides a level field. Where only program requirements are available, they are labeled separately from course history. No major-wide grade distribution is inferred.

## Program discovery and career evidence
Campus themes draw on school colors. Search shortcuts group common fields and concentrations. Second-major records indicate historical reporting in IPEDS, with no assurance of eligibility for a specific pair today. Check the linked catalog for admission restrictions, overlap and residency requirements. UCSF is graduate-only.

Task excerpts come from [O*NET 30.1](https://www.onetcenter.org/database.html), U.S. Department of Labor, Employment and Training Administration, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The role mappings and project suggestions are editorial. A related occupation may cover a broader set of duties. No placement probability is inferred.

## Berkeley catalog and employment examples
The [undergraduate catalog](https://undergraduate.catalog.berkeley.edu/programs?page=1&pq=) snapshot covers all 12 results pages for 2026–27. Each of the 239 titles and program types matched its detail page. The 115 non-minor entries include joint and dual programs. Chemistry has separate BA and BS records. The remaining 124 entries are minors. Selection does not establish eligibility, degree compatibility or enrollment.

For a refresh, compare each program link to its detail page before updating berkeley.json. Match degree names against [Berkeley Major Maps](https://discovery.berkeley.edu/students/major-maps) after normalizing punctuation, case and ampersands. Keep alumni employment examples only. Exclude internships and graduate study. Each included list links to its source. The directory covers 895 examples across 70 degree records. These are job titles, potentially repeated across degrees. No hiring frequencies, causal effects or outcomes by minor are inferred. Suggested related careers use title keywords. Interview openers are aspirational and projects should be completed before claiming results. Run `node --test catalog.test.mjs` to validate snapshot counts and linkage.
