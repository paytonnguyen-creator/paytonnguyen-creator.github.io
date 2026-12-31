"use client";
import { majors, minors, Directory, CalAdvice, calText } from "./Cal";
import Landmark from "./Landmark";
import { identity, matches, approach } from "../catalog";
import { Proof } from "./Proof";
import { useState } from "react";
import schools from "../schools.json";
import { Profile, fields } from "../engine";
import { Advisor, Exposure } from "./shared";
import {
  GraduationCap,
  ArrowRight,
  Download,
  Plus,
  Trash2,
} from "lucide-react";
type School = (typeof schools)[number];
type Course = { title: string; hours: number; level: number; term: number };
import { Combinations, Strengths } from "./Explore";
import { Pair, modes, verdict, rules } from "../pathways";
import { Access } from "./Access";
import { Grades } from "./Grades";
import { Academic, positioning, campuses } from "../strategy";
type Plan = Pair & {
  academic?: Academic;
  name: string;
  year: string;
  id: string;
  major: string;
  minor: string;
  role: string;
  budget: number;
  courses: Course[];
  field: string;
};
const people = [
  [
    "Stanford",
    "Marissa Mayer",
    "Symbolic Systems",
    "Google product leadership and Yahoo CEO",
    "marissamayer",
  ],
  [
    "Stanford",
    "Reid Hoffman",
    "Symbolic Systems",
    "LinkedIn cofounder and investor",
    "reidhoffman",
  ],
  [
    "Brown",
    "Dara Khosrowshahi",
    "Electrical and electronics engineering",
    "Expedia and Uber CEO",
    "dara-khosrowshahi-70949862",
  ],
  [
    "USC",
    "Marc Benioff",
    "Business administration",
    "Salesforce cofounder and CEO",
    "marcbenioff",
  ],
  [
    "UC Berkeley",
    "Steve Wozniak",
    "Electrical engineering and computer science",
    "Apple cofounder",
    "wozniaksteve",
  ],
];
const usd = (v: number | null) =>
  v ? "$" + v.toLocaleString("en-US") : "Unavailable";
const graduate = (s: School) =>
  s.grad ? (100 * s.grad).toFixed(1) + "%" : "—";
const search = (s: School, q: string) =>
  "https://www.google.com/search?q=" +
  encodeURIComponent(
    "site:" + s.link.split("/")[2].split(".").slice(-2).join(".") + " " + q,
  );
function fieldFor(name: string) {
  const keys = [
    /statistic|data sci|applied math|analytics|informatics|computational math|operations research/i,
    /business|marketing|finance|accounting|management|accountancy|hotel administration/i,
    /econom/i,
    /engineer|computer|software|artificial intelligence|robotics/i,
    /psych|cognitive|neuroscience|behavioral|symbolic systems/i,
    /communication|journalism|media/i,
    /design|visual art/i,
  ];
  return fields[keys.findIndex((x) => x.test(name))] || "Other";
}
function title(s: School, n: string) {
  if (s.name === "UC Berkeley" && n === "Applied Mathematics, General")
    return "Applied Mathematics";
  return n;
}
import { weighted } from "../scoring";
export default function Campus({
  weights,
  p,
  save,
  exit,
  edit,
}: {
  weights?: number[];
  p: Profile;
  save: (v: Profile) => void;
  exit: () => void;
  edit: () => void;
}) {
  const key = "campus-plan-v2-CareerSignal";
  const [plan, set] = useState<Plan>(
    () =>
      JSON.parse(localStorage.getItem(key) || "null") || {
        name: "",
        year: "First year",
        id: "110635",
        major: "",
        minor: "",
        field: p.field,
        role: weighted(p, weights)[0].name,
        budget: 36,
        courses: [],
      },
  );
  const [tab, view] = useState("Profile"),
    [order, sort] = useState<"pay" | "grad">("pay"),
    [q, filter] = useState(""),
    [metric, metricSet] = useState("Career fit"),
    [done, mark] = useState(false);
  function update(edit: Partial<Plan>) {
    const next = { ...plan, ...edit };
    if (
      "major" in edit ||
      "minor" in edit ||
      "second" in edit ||
      "mode" in edit
    )
      next.measure = "";
    if ("minor" in edit && !edit.mode) {
      next.mode = modes[0];
      next.second = "";
    }
    set(next);
    mark(false);
  }
  const rawSchool = schools.find((s) => s.id === plan.id)!;
  const cal = rawSchool.name === "UC Berkeley";
  const school = cal
    ? {
        ...rawSchool,
        minor: minors,
        link: "https://undergraduate.catalog.berkeley.edu/programs?page=1&pq=",
      }
    : rawSchool;
  const sorted = [...schools].sort((a, b) => (b[order] || 0) - (a[order] || 0));
  const gradOnly = !school.programs.length;
  const mode = plan.mode || modes[0];
  const partner = plan.second || plan.minor;
  const route = [plan.major, partner].filter(Boolean).join(" + ");
  const routeType = partner || mode === modes[3] ? mode : "Single program";
  const context = {
    degreePath: routeType,
    secondProgram: plan.second,
    ...p,
    field: plan.major ? plan.field : p.field,
    major: plan.major || p.major || p.field,
    school: school.name,
    minor: plan.minor,
    year: plan.year,
    weeklyHours: plan.budget,
    angle: plan.major && plan.major !== p.major ? "" : p.angle,
  };
  const roles = weighted(context, weights),
    role = roles.find((r) => r.name === plan.role) || roles[0];
  const data = school.programs.map((x) => ({
    ...x,
    name: title(school, x.name),
  }));
  const campus = identity[school.name];
  const names = cal
    ? majors
    : [
        ...new Set([
          ...campus.picks,
          ...campus.secondary,
          ...data.map((x) => x.name),
        ]),
      ];
  const featured = campus.picks.filter((n) => matches(n, q));
  const extra = campus.secondary.filter((n) => matches(n, q));
  function selectMajor(major: string) {
    update({ major, field: fieldFor(major), mode: modes[0], second: "" });
    view("Profile");
  }
  const program = data.find((x) => x.name === plan.major);
  const results = data
    .filter((x) => matches(x.name, q))
    .sort((a, b) =>
      metric === "Career fit"
        ? Number(role.fields.includes(fieldFor(b.name))) -
            Number(role.fields.includes(fieldFor(a.name))) || b.count - a.count
        : metric === "Degrees"
          ? b.count - a.count
          : (b.money || 0) - (a.money || 0),
    );
  const terms = [1, 2].map((t) => {
    const cs = plan.courses.filter((c) => c.term === t);
    const total = cs.reduce((a, c) => a + c.hours, 0);
    const heavy = cs.filter((c) => c.level >= 4).length;
    return {
      total,
      advice: !cs.length
        ? "Add classes to estimate your workload."
        : total > plan.budget
          ? "Over budget by " +
            (total - plan.budget) +
            " hours. Move an elective or reduce other commitments."
          : heavy > 1
            ? "Two or more demanding courses. Consider splitting them across terms."
            : plan.budget -
              total +
              " hours available for projects, review or recruiting.",
    };
  });
  function switchSchool(id: string) {
    update({
      id,
      academic: undefined,
      mode: modes[0],
      second: "",
      major: "",
      minor: "",
      courses: [],
      field: p.field,
    });
    filter("");
    view("Profile");
  }
  const warning =
    !gradOnly &&
    ((plan.second && plan.minor) ||
      (partner &&
        (!plan.major.trim() ||
          partner
            .toLowerCase()
            .replace(/, general$/, "")
            .trim() ===
            plan.major
              .toLowerCase()
              .replace(/, general$/, "")
              .trim())) ||
      (mode !== modes[0] && mode !== modes[3] && !partner.trim()) ||
      (mode === modes[3] && !plan.major.trim()));
  function apply() {
    if (warning) {
      view("Combinations");
      return;
    }
    const out = {
      degreePath: routeType,
      secondProgram: plan.second,
      ...p,
      field: context.field,
      major: context.major,
      angle: context.angle,
      school: context.school,
      minor: plan.minor,
      year: plan.year,
      weeklyHours: plan.budget,
    };
    save(out);
    localStorage.setItem(key, JSON.stringify(plan));
    mark(true);
  }
  function change(i: number, delta: Partial<Course>) {
    update({
      courses: plan.courses.map((c, j) => (j === i ? { ...c, ...delta } : c)),
    });
  }
  const objective =
    plan.year === "Final year"
      ? "Prioritize applications and interview practice."
      : plan.year === "Transfer"
        ? "Confirm transfer credit and prerequisites before enrollment."
        : "Test the work before committing to a concentration.";
  const steps = [
    ...(partner || mode === modes[3]
      ? [
          "Confirm the " +
            routeType.toLowerCase() +
            " pathway for " +
            route +
            " with the departments. Compare the remaining required courses against your available terms.",
          verdict(school.name, plan),
        ].filter(Boolean)
      : []),
    objective +
      " Check " +
      (plan.major || "your major") +
      " requirements at " +
      school.name +
      (partner ? " and confirm overlap rules for " + partner : "") +
      ".",
    "Find a course or workshop in " +
      (role.gaps[0] || role.skills[0]) +
      ". " +
      (partner
        ? "Check whether " + partner + " teaches it before adding units."
        : "Use an elective to test interest first."),
    role.task +
      ". " +
      (terms[0].total + 3 <= plan.budget
        ? "Reserve three hours a week in term 1."
        : terms[1].total + 3 <= plan.budget
          ? "Use three hours a week in term 2."
          : "Reduce your planned load before adding project time."),
    "Ask two " +
      school.name +
      " alumni working in " +
      role.name +
      " to critique your work. Ask which courses they actually use.",
  ];
  function download() {
    const body = [
      plan.name,
      school.name,
      plan.year,
      plan.major,
      routeType,
      partner,
      verdict(school.name, plan),
      ...(rules[school.name] || []).map((x) => x.label + " — " + x.url),
      role.name,
      positioning(plan.major, partner, role, plan.academic?.evidence),
      ...(cal ? calText(plan.major, partner, role) : []),
      campuses[school.name].resource.join(" · "),
      school.link,
      "Weekly budget: " + plan.budget,
      ...steps,
      ...approach(role).map(([title, detail]) => title + " — " + detail),
      ...plan.courses.map(
        (c) =>
          "Term " +
          c.term +
          " · " +
          c.title +
          " · " +
          c.hours +
          "h · difficulty " +
          c.level +
          "/5",
      ),
      ...terms.map((t) => t.advice),
    ].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([body], { type: "text/plain" }));
    a.download = "my-career-plan.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  const network =
    "https://www.linkedin.com/search/results/people/?keywords=" +
    encodeURIComponent([school.full, plan.major, partner, role.name].join(" "));
  return (
    <div
      className="campus"
      style={
        {
          "--college": campus.color,
          "--trim": campus.trim,
        } as React.CSSProperties
      }
    >
      <div className="line">
        <button onClick={exit}>← Back</button>
        <small>Campus planner · 35 schools</small>
      </div>
      <section className="chero">
        <div>
          <GraduationCap /> {plan.name || "My profile"}
          <span className="city">
            {campus.city} ·{" "}
            {campuses[school.name].public ? "Public" : "Private nonprofit"}
          </span>
        </div>
        <h1>{school.name}</h1>
        <Landmark school={school.name} />
        <div className="wrap">
          <select
            aria-label="Choose school"
            value={school.id}
            onChange={(e) => switchSchool(e.target.value)}
          >
            {[...schools]
              .sort((a, b) => a.name.localeCompare(b.name))
              .map((s) => (
                <option value={s.id} key={s.id}>
                  {s.name}
                </option>
              ))}
          </select>
          <a href={school.link} target="_blank">
            Official catalog ↗
          </a>
        </div>
        {!gradOnly && (
          <div className="facts">
            <span>
              <b>#{sorted.findIndex((s) => s.id === school.id) + 1}</b> by{" "}
              {order === "pay" ? "earnings" : "completion"} among 34
            </span>
            <span>
              <b>{usd(school.pay)}</b>median earnings · 10 years after entry
            </span>
            <span>
              <b>{graduate(school)}</b>completion rate
            </span>
          </div>
        )}
      </section>
      <div className="wrap tabs" role="group" aria-label="Campus tools">
        {[
          "Profile",
          "Majors & minors",
          ...(!gradOnly ? ["Grades & careers"] : []),
          "Plan",
        ].map((t) => (
          <button key={t} aria-pressed={tab === t} onClick={() => view(t)}>
            {t}
          </button>
        ))}
        <select
          aria-label="More campus tools"
          value={
            ["Profile", "Majors & minors", "Grades & careers", "Plan"].includes(
              tab,
            )
              ? ""
              : tab
          }
          onChange={(e) => view(e.target.value)}
        >
          <option value="" disabled>
            More campus tools
          </option>
          {[
            "Strengths",
            "Public vs private",
            ...(!gradOnly ? ["Combinations"] : []),
            "Rankings",
            "Alumni",
            "Advisor",
          ].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </div>
      {gradOnly && (
        <div className="tint">
          UCSF is a graduate and professional campus. Undergraduate metrics and
          minors do not apply. Enter a graduate program manually and check the
          catalog.
        </div>
      )}
      {tab === "Public vs private" && (
        <Access
          key={school.id}
          school={school}
          major={plan.major}
          role={role}
        />
      )}
      {tab === "Grades & careers" && !gradOnly && (
        <Grades
          key={school.id}
          name={school.name}
          domain={school.link.split("/")[2].split(".").slice(-2).join(".")}
          major={plan.major}
          partner={partner}
          role={role}
          roles={roles}
          academic={plan.academic || {}}
          update={(academic) => update({ academic })}
          save={apply}
          saved={done}
          choose={(role) => update({ role })}
          classes={plan.courses.map((c) => c.title)}
        />
      )}
      {tab === "Strengths" && (
        <Strengths
          school={school}
          select={(id) => {
            switchSchool(id);
            view("Strengths");
          }}
          useMajor={(major) => {
            update({
              major,
              field: fieldFor(major),
              minor: "",
              second: "",
              mode: modes[0],
            });
            view("Combinations");
          }}
        />
      )}
      {tab === "Combinations" && !gradOnly && (
        <Combinations
          school={school}
          names={names}
          fieldFor={fieldFor}
          plan={plan}
          role={role}
          change={(e) =>
            update({
              ...e,
              ...(e.major !== undefined ? { field: fieldFor(e.major) } : {}),
            })
          }
          review={() => view("Plan")}
        />
      )}
      {tab === "Profile" && (
        <div className="split">
          <section className="card">
            <h2>Build your profile</h2>
            <p>
              One saved profile per browser. Changing schools resets draft
              classes and subjects. Save to replace your previous plan.
            </p>
            <label>
              First name or nickname
              <input
                value={plan.name}
                maxLength={45}
                onChange={(e) => update({ name: e.target.value })}
              />
            </label>
            <label>
              Stage
              <select
                value={plan.year}
                onChange={(e) => update({ year: e.target.value })}
              >
                {[
                  "Exploring",
                  "First year",
                  "Second year",
                  "Third year",
                  "Final year",
                  "Transfer",
                  "Graduate",
                ].map((y) => (
                  <option key={y}>{y}</option>
                ))}
              </select>
            </label>
            <label>
              {gradOnly ? "Graduate program" : "Major"}
              <input
                list="major-options"
                placeholder="Search or type your exact major"
                value={plan.major}
                onChange={(e) =>
                  update({
                    major: e.target.value,
                    field: fieldFor(e.target.value),
                  })
                }
              />
            </label>
            <datalist id="major-options">
              {names.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </datalist>
            {!gradOnly && (
              <div className="majors">
                <small>Explore at {school.name}</small>
                <div className="wrap">
                  {(cal
                    ? campus.picks.filter((n) => majors.includes(n))
                    : campus.picks
                  )
                    .filter((n) => !plan.major || matches(n, plan.major))
                    .slice(0, 5)
                    .map((n) => (
                      <button
                        key={n}
                        aria-pressed={plan.major === n}
                        onClick={() => update({ major: n, field: fieldFor(n) })}
                      >
                        {n}
                      </button>
                    ))}
                  <button
                    onClick={() => {
                      filter("");
                      view("Majors & minors");
                    }}
                  >
                    Browse all {names.length} fields →
                  </button>
                </div>
              </div>
            )}
            {plan.major && (
              <label>
                Closest field for matching
                <select
                  value={plan.field}
                  onChange={(e) => update({ field: e.target.value })}
                >
                  {fields.map((f) => (
                    <option key={f}>{f}</option>
                  ))}
                </select>
              </label>
            )}
            {!gradOnly && (
              <div className="tint">
                <b>{routeType}</b>
                <p>{route || "Compare programs and degree options."}</p>
                <button onClick={() => view("Combinations")}>
                  Explore combinations
                </button>
              </div>
            )}
            {!gradOnly && mode === modes[0] && (
              <label>
                Minor, certificate or secondary field
                <input
                  list="minors"
                  value={plan.minor}
                  placeholder="Optional"
                  onChange={(e) => update({ minor: e.target.value })}
                />
              </label>
            )}
            <datalist id="minors">
              {school.minor.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </datalist>
            <label>
              Target career
              <select
                value={plan.role}
                onChange={(e) => update({ role: e.target.value })}
              >
                {roles.map((r) => (
                  <option key={r.name} value={r.name}>
                    {r.name} · {r.score}% fit
                  </option>
                ))}
              </select>
            </label>
            <button onClick={edit}>Edit skills, experience & goals</button>
          </section>
          <section className="card">
            <small>YOUR TARGET</small>
            <h2>{role.name}</h2>
            <p>
              {role.score}% profile fit · {p.goal}
            </p>
            {cal && (
              <CalAdvice
                major={plan.major}
                minor={plan.minor}
                second={plan.second}
                r={role}
                target={(role) => update({ role })}
              />
            )}
            <Proof
              r={role}
              major={plan.major}
              partner={partner}
              school={school.name}
            />
            <h3>Skills on file</h3>
            {p.skills.join(" · ") || "None yet"}
            <h3>Experience</h3>
            {p.experience.join(" · ") || "None yet"}
            <h3>Next skill</h3>
            {role.gaps[0] || "Practice " + role.skills[0]}
            <Exposure r={role} />
            <button
              className="primary"
              onClick={() => {
                if (warning) {
                  view("Combinations");
                  return;
                }
                apply();
                view("Plan");
              }}
            >
              Save & build plan <ArrowRight />
            </button>
          </section>
        </div>
      )}
      {tab === "Rankings" && (
        <section className="card">
          <h2>Compare campuses</h2>
          <p>
            Rank within this selection by College Scorecard outcomes. Figures
            cover federal aid cohorts across fields. They do not measure
            academic prestige or the effect of attending a school.
          </p>
          <div className="wrap">
            <button aria-pressed={order === "pay"} onClick={() => sort("pay")}>
              Median earnings
            </button>
            <button
              aria-pressed={order === "grad"}
              onClick={() => sort("grad")}
            >
              Completion rate
            </button>
          </div>
          <div className="crow header">
            <span>Rank</span>
            <span>School</span>
            <span>10-year pay</span>
            <span>Completion</span>
          </div>
          {sorted.map((s, i) => (
            <button
              className="crow"
              key={s.id}
              onClick={() => switchSchool(s.id)}
            >
              <b>{s.pay ? i + 1 : "—"}</b>
              <span>{s.name}</span>
              <span>{usd(s.pay)}</span>
              <span>{graduate(s)}</span>
            </button>
          ))}
        </section>
      )}
      {tab === "Majors & minors" && (
        <section className="card">
          <h2>Research {school.name}</h2>
          <p>
            {cal
              ? "Search a program or alumni job title, then select a name to update your profile."
              : "Search for an exact catalog title, a minor or a course."}
          </p>
          <input
            placeholder={
              cal
                ? "Try EnvEcon or financial analyst"
                : "Try economics or statistics"
            }
            aria-label="Program search"
            value={q}
            onChange={(e) => filter(e.target.value)}
          />
          {cal ? (
            <Directory
              q={q}
              select={selectMajor}
              add={(minor) => {
                update({ minor });
                view("Profile");
              }}
            />
          ) : (
            <>
              <div className="wrap bottom">
                {[
                  "major requirements",
                  "minor or certificate",
                  "courses syllabus workload",
                ].map((t) => (
                  <a
                    key={t}
                    target="_blank"
                    href={search(school, (q || plan.major) + " " + t)}
                  >
                    {t} ↗
                  </a>
                ))}
              </div>
              {!gradOnly && (
                <>
                  <h3>Programs and concentrations at {school.name}</h3>
                  <p>
                    Explore familiar names, including tracks within larger
                    degrees. Confirm current titles and admission rules in the
                    catalog.
                  </p>
                  <div className="wrap majors">
                    {featured.map((n) => (
                      <button
                        key={n}
                        aria-pressed={plan.major === n}
                        onClick={() => selectMajor(n)}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                  {extra.length > 0 && (
                    <details>
                      <summary>
                        Also reported as second majors · {extra.length}
                      </summary>
                      <p>
                        IPEDS 2023–24 secondary fields. Verify availability
                        before declaring.
                      </p>
                      <div className="wrap majors">
                        {extra.map((n) => (
                          <button key={n} onClick={() => selectMajor(n)}>
                            {n}
                          </button>
                        ))}
                      </div>
                    </details>
                  )}
                  <h3>Secondary fields to investigate</h3>
                  <p>
                    Research leads only. Names, eligibility and availability
                    vary by college. Some schools offer certificates instead of
                    minors.
                  </p>
                  <div className="wrap">
                    {school.minor.map((m) => (
                      <button
                        key={m}
                        aria-pressed={plan.minor === m}
                        onClick={() => {
                          update({ minor: m });
                          filter(m);
                        }}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                  <h3>Undergraduate fields · {results.length} results</h3>
                  <p>
                    2023–24 primary bachelor's completions grouped by federal
                    field. Official titles can differ. Five-year pay is the
                    broader field median after graduation, where published. Fit
                    uses a suggested academic field only. Ties use degree
                    counts.
                  </p>
                  <div className="wrap">
                    {["Career fit", "5-year earnings", "Degrees"].map((m) => (
                      <button
                        aria-pressed={metric === m}
                        key={m}
                        onClick={() => metricSet(m)}
                      >
                        {m}
                      </button>
                    ))}
                    <button onClick={() => filter("")}>Clear search</button>
                  </div>
                  {!results.length && !extra.length && !featured.length && (
                    <p>
                      Try the official catalog above. You can also type a
                      program directly in Profile.
                    </p>
                  )}
                  {results.map((r, i) => (
                    <div className="program" key={r.name}>
                      <div>
                        <b>
                          {i + 1}. {r.name}
                        </b>
                        <p>
                          {role.fields.includes(fieldFor(r.name))
                            ? "Related to target · "
                            : ""}
                          {r.count} degrees ·{" "}
                          {r.money
                            ? usd(r.money) + " in " + r.family
                            : "Pay unavailable"}
                        </p>
                        <a
                          href={search(school, r.name + " major requirements")}
                          target="_blank"
                        >
                          Find requirements ↗
                        </a>
                      </div>
                      <button
                        onClick={() => {
                          update({
                            major: r.name,
                            field: fieldFor(r.name),
                            mode: modes[0],
                            second: "",
                          });
                          view("Profile");
                        }}
                      >
                        Use major
                      </button>
                    </div>
                  ))}
                </>
              )}
            </>
          )}
        </section>
      )}
      {tab === "Plan" && (
        <div className="split">
          <section className="card">
            <h2>Balance your classes</h2>
            {!gradOnly && (
              <button onClick={() => view("Grades & careers")}>
                Explore grades and career alternatives
              </button>
            )}
            <p>
              Use syllabus estimates including time in class. Difficulty is your
              own judgment, from 1 (light) to 5 (demanding).
            </p>
            <label>
              Available hours per week · {plan.budget}
              <input
                type="range"
                min={5}
                max={80}
                value={plan.budget}
                onChange={(e) => update({ budget: +e.target.value })}
              />
            </label>
            <a
              href={search(school, plan.major + " courses syllabus")}
              target="_blank"
            >
              Find syllabi at {school.name} ↗
            </a>
            {terms.map((t, j) => (
              <div key={j}>
                <h3>
                  Term {j + 1} · {t.total} / {plan.budget} h
                </h3>
                <progress max={plan.budget} value={t.total} />
                <p>{t.advice}</p>
                {plan.courses.map(
                  (c, i) =>
                    c.term === j + 1 && (
                      <div className="tint" key={i}>
                        <input
                          aria-label="Course title"
                          placeholder="Course title"
                          value={c.title}
                          onChange={(e) => change(i, { title: e.target.value })}
                        />
                        <div className="line">
                          <label>
                            Hours
                            <input
                              type="number"
                              min={0}
                              max={80}
                              value={c.hours}
                              onChange={(e) =>
                                change(i, {
                                  hours: Math.min(
                                    80,
                                    Math.max(0, +e.target.value),
                                  ),
                                })
                              }
                            />
                          </label>
                          <label>
                            Difficulty
                            <select
                              value={c.level}
                              onChange={(e) =>
                                change(i, { level: +e.target.value })
                              }
                            >
                              {[1, 2, 3, 4, 5].map((n) => (
                                <option key={n}>{n}</option>
                              ))}
                            </select>
                          </label>
                        </div>
                        <div className="line">
                          <button
                            onClick={() => change(i, { term: 3 - c.term })}
                          >
                            Move to term {3 - c.term}
                          </button>
                          <button
                            aria-label="Remove course"
                            onClick={() =>
                              update({
                                courses: plan.courses.filter((_, k) => k !== i),
                              })
                            }
                          >
                            <Trash2 />
                          </button>
                        </div>
                      </div>
                    ),
                )}
                <button
                  onClick={() =>
                    update({
                      courses: [
                        ...plan.courses,
                        { title: "", term: j + 1, hours: 8, level: 3 },
                      ],
                    })
                  }
                >
                  <Plus /> Add course
                </button>
              </div>
            ))}
          </section>
          <section className="card">
            <small>
              {plan.year} · {school.name}
            </small>
            <h2>{role.name}</h2>
            <h3>{routeType}</h3>
            <p>{route}</p>
            {cal && (
              <CalAdvice
                major={plan.major}
                minor={plan.minor}
                second={plan.second}
                r={role}
                target={(role) => update({ role })}
              />
            )}
            {!gradOnly && (
              <button onClick={() => view("Combinations")}>
                Edit combination
              </button>
            )}
            {warning && (
              <p>
                Choose different subjects and complete the combination before
                saving.
              </p>
            )}
            {program?.money && (
              <div className="tint">
                <b>{usd(program.money)}</b> median five years after graduation
                in {program.family} at this institution. Individual outcomes
                vary.
              </div>
            )}
            {steps.map((s, i) => (
              <div className="step" key={s}>
                <b>{i + 1}</b>
                {s}
              </div>
            ))}
            <div className="wrap bottom">
              <button className="primary" onClick={apply}>
                {done ? "Saved ✓" : "Save plan"}
              </button>
              <button onClick={download}>
                <Download /> Export plan
              </button>
              <button onClick={() => view("Advisor")}>Ask advisor</button>
            </div>
          </section>
        </div>
      )}
      {tab === "Alumni" && (
        <section className="card">
          <h2>Find people who took this route</h2>
          <p>
            Search LinkedIn for {school.name} alumni in{" "}
            {plan.major || "any major"} working in {role.name}. Check education,
            first job and later roles individually.
          </p>
          <a href={network} target="_blank">
            Search LinkedIn people ↗
          </a>
          <h3>Public career examples</h3>
          <p>
            Selected biographies across campuses, ordered with your school
            first. These are individual stories, not placement statistics.
          </p>
          {[...people]
            .sort(
              (a, b) =>
                Number(b[0] === school.name) - Number(a[0] === school.name),
            )
            .map(([uni, name, degree, job, slug]) => (
              <div className="program" key={slug}>
                <div>
                  <b>
                    {name} · {uni}
                  </b>
                  <p>
                    {degree} → {job}
                  </p>
                  <a
                    href={
                      "https://en.wikipedia.org/wiki/" +
                      name.replaceAll(" ", "_")
                    }
                    target="_blank"
                  >
                    Biography ↗
                  </a>{" "}
                  ·{" "}
                  <a
                    href={"https://www.linkedin.com/in/" + slug}
                    target="_blank"
                  >
                    LinkedIn ↗
                  </a>
                </div>
              </div>
            ))}
        </section>
      )}
      {tab === "Advisor" && (
        <section className="card">
          <h2>Ask about {school.name}</h2>
          <p>
            {route || "Undeclared"} · {plan.year} · {plan.budget} hours per week
          </p>
          <p>
            For current requirements, use online research or the official
            catalog. The offline guide uses matching rules.
          </p>
          <Advisor p={context} r={role} />
        </section>
      )}
      <footer>
        <a
          href={"https://collegescorecard.ed.gov/school/?" + school.id}
          target="_blank"
        >
          College Scorecard ↗
        </a>{" "}
        ·{" "}
        <a
          href="https://nces.ed.gov/ipeds/datacenter/DataFiles.aspx"
          target="_blank"
        >
          IPEDS completions ↗
        </a>{" "}
        ·{" "}
        <a href={school.link} target="_blank">
          Verify programs ↗
        </a>
        <p>
          Includes the U.S. News 2026 national top 20 group, additional peers,
          every UC campus, NYU and USC. Rankings here use federal outcomes only.
        </p>
      </footer>
    </div>
  );
}
