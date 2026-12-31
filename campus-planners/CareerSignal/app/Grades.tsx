"use client";
import { useEffect, useState } from "react";
import type { Match } from "../engine";
import { Academic, project, positioning, angle } from "../strategy";
import rules from "../gradeRules.json";
const policies: Record<string, string[][]> = rules;
const archives: Record<string, string[]> = {
  "UC Berkeley": [
    "berk",
    "Spring 2015 · Cal Answers archive",
    "https://github.com/rskwan/ucb-grade-dists",
  ],
  UCLA: [
    "ucla",
    "Fall 2024 through spring 2025 · UCLA Grades",
    "https://github.com/nathanhleung/uclagrades.com",
  ],
  "UC Irvine": [
    "uci",
    "Fall 2024 through spring 2025 · Anteater API",
    "https://anteaterapi.com/openapi.json",
  ],
  "UC Santa Barbara": [
    "sb",
    "Fall 2021 through spring 2022 · UCSB Grades",
    "https://github.com/rtora/UCSB_Grades",
  ],
  "UC San Diego": [
    "sd",
    "Winter, spring and fall 2017 · CAPE archive",
    "https://github.com/neal3560/UCSD-CAPEs-Data-Mining",
  ],
};
type Row = {
  code: string;
  gpa: number;
  n: number;
  a?: number;
  df?: number;
  hours?: number;
  sections?: number;
};
type Props = {
  name: string;
  domain: string;
  major: string;
  partner: string;
  role: Match;
  roles: Match[];
  academic: Academic;
  update: (a: Academic) => void;
  save: () => void;
  saved: boolean;
  choose: (r: string) => void;
  classes: string[];
};
const norm = (s: string) =>
  s
    .toLowerCase()
    .replace("computer science", "cs")
    .replace("mathematics", "math")
    .replace("economics", "econ")
    .replace("statistics", "stat")
    .replace(/[^a-z0-9]/g, "");
export function Grades({
  name,
  domain,
  major,
  partner,
  role,
  roles,
  academic,
  update,
  save,
  saved,
  choose,
  classes,
}: Props) {
  const [q, set] = useState(""),
    [catalog, load] = useState<Row[]>([]),
    [status, message] = useState("Loading records…"),
    [scope, focus] = useState("Overall"),
    [limit, more] = useState(6),
    [sort, order] = useState("Most records");
  const source = archives[name],
    scale = name === "MIT" ? 5 : 4;
  useEffect(() => {
    let active = true;
    if (source)
      fetch(
        new URL(
          "grades/" + source[0] + ".json",
          location.href.split("?")[0].replace(/#.*$/, "").replace(/\/?$/, "/"),
        ),
      )
        .then((r) => r.json())
        .then((rows) => {
          if (active) {
            load(rows);
            message("");
          }
        })
        .catch(() => {
          if (active)
            message("Could not load this archive. Check the source below.");
        });
    return () => {
      active = false;
    };
  }, [name, source]);
  const all = catalog
    .filter((c) => norm(c.code).includes(norm(q)))
    .sort((a, b) =>
      sort === "Most records"
        ? b.n - a.n
        : sort === "Higher averages"
          ? b.gpa - a.gpa
          : a.gpa - b.gpa,
    );
  const rows = academic.rows || [],
    base = academic.bases?.[scope] || {},
    inScope = (s: string) => scope === "Overall" || s === scope,
    active = rows.filter((c) => inScope(c.scope)),
    result = project(base, active, scale);
  const edit = (v: Partial<Academic>) => update({ ...academic, ...v });
  function add(title: string) {
    edit({
      rows: [
        ...rows,
        {
          title,
          units: 4,
          points: 3,
          scope: scope === "Overall" ? "Elective" : scope,
        },
      ],
    });
  }
  const choices = roles
    .filter((r) => r.name !== role.name)
    .map((r) => ({
      r,
      common: r.skills.filter((s) => role.skills.includes(s)),
    }))
    .sort((a, b) => b.common.length - a.common.length || b.r.score - a.r.score)
    .slice(0, 3);
  const find =
    "https://www.google.com/search?q=" +
    encodeURIComponent(
      "site:" +
        domain +
        " " +
        (q || major) +
        " " +
        partner +
        " grade distribution GPA requirements major minor",
    );
  const target = Number(base.target),
    short = result?.average != null && !!base.target && result.average < target;
  const pitch = positioning(major, partner, role, academic.evidence);
  return (
    <>
      <section className="card">
        <div className="line">
          <h2>Grades & career options</h2>
          <button className="primary" onClick={save}>
            {saved ? "Saved ✓" : "Save plan"}
          </button>
        </div>
        <p>
          {name} ·{" "}
          {[major, partner].filter(Boolean).join(" + ") || "Exploring programs"}{" "}
          · {role.name}
        </p>
        <small>
          Historical grades describe past cohorts. They cannot isolate teaching
          quality, workload or your likely grade. Your GPA entries stay in this
          browser when you save and never affect career fit.
        </small>
      </section>
      <div className="split bottom">
        <div>
          <section className="card">
            <h2>Course history</h2>
            <input
              aria-label="Course search"
              value={q}
              placeholder={
                name === "UC Berkeley"
                  ? "Try CS 61A or Math 1B"
                  : "Search a course code"
              }
              onChange={(e) => {
                set(e.target.value);
                more(6);
              }}
            />
            {source ? (
              <>
                <p>
                  <a href={source[2]} target="_blank">
                    {source[1]} ↗
                  </a>
                </p>
                <small>
                  {source[0] === "sd"
                    ? "Mean of section GPAs received and reported study hours per week. Enrollment is not the number of survey respondents."
                    : "Letter grades only. A range includes A− through A+. D/F includes D− through D+ and F. A+ counts as 4.0."}{" "}
                  At least 30 records or enrollments per course. Verify current
                  course numbers and syllabi.
                </small>
                <label>
                  {all.length} matching courses
                  <select value={sort} onChange={(e) => order(e.target.value)}>
                    {["Most records", "Higher averages", "Lower averages"].map(
                      (x) => (
                        <option key={x}>{x}</option>
                      ),
                    )}
                  </select>
                </label>
                {status ||
                  (!all.length && <p>No matching course in this archive.</p>)}
                {all.slice(0, limit).map((r) => (
                  <div className="area" key={r.code}>
                    <div className="line">
                      <b>{r.code}</b>
                      <span className="tag">{r.gpa.toFixed(2)} GPA</span>
                    </div>
                    <progress value={r.gpa} max={4} />
                    <small>
                      {r.sections
                        ? r.n +
                          " enrolled · " +
                          r.sections +
                          " sections · " +
                          r.hours +
                          " study h/week"
                        : r.n.toLocaleString() +
                          " grades · " +
                          r.a +
                          "% A range · " +
                          r.df +
                          "% D/F"}
                    </small>
                    <div className="wrap">
                      <button
                        disabled={rows.some((c) => c.title === r.code)}
                        onClick={() => add(r.code)}
                      >
                        {rows.some((c) => c.title === r.code)
                          ? "Added"
                          : "Model this class"}
                      </button>
                    </div>
                  </div>
                ))}
                {all.length > limit && (
                  <button onClick={() => more(limit + 8)}>More courses</button>
                )}
              </>
            ) : (
              <p>
                No verified course archive is included for this school. Add your
                own grades and credits in the calculator.
              </p>
            )}
            <div className="wrap bottom">
              <a href={find} target="_blank">
                Research campus grades ↗
              </a>
              {name === "UC Berkeley" && (
                <a href="https://berkeleytime.com/grades" target="_blank">
                  Check Berkeleytime ↗
                </a>
              )}
            </div>
          </section>
          <section className="card bottom">
            <h2>Program requirements</h2>
            <p>
              Selected rules at {name}. Minimums are separate from average GPAs
              and competitive admission.
            </p>
            {policies[name]?.map(([title, text, url]) => (
              <div key={title} className="area">
                <a href={url} target="_blank">
                  {title} ↗
                </a>
                <p>{text}</p>
              </div>
            )) || (
              <p>
                Check your department’s catalog for the relevant year. No
                program-specific minimum has been entered here.
              </p>
            )}
            <a href={find} target="_blank">
              Check your major or minor ↗
            </a>
          </section>
        </div>
        <div>
          <section className="card">
            <h2>What if I take this class?</h2>
            <p>
              Use your own estimates on a {scale}.0 scale. Switch views to enter
              separate starting grades and credits. Overall includes all modeled
              courses once.
            </p>
            <div className="wrap">
              {["Overall", "Major", "Minor", "Second major"].map((s) => (
                <button
                  key={s}
                  aria-pressed={scope === s}
                  onClick={() => focus(s)}
                >
                  {s}
                </button>
              ))}
            </div>
            <div className="triplet">
              {(["gpa", "units", "target"] as const).map((k, i) => (
                <label key={k}>
                  {["Current GPA", "Graded units", "Goal GPA"][i]}
                  <input
                    type="number"
                    min={0}
                    step="any"
                    max={k === "units" ? undefined : scale}
                    value={base[k] ?? ""}
                    onChange={(e) =>
                      edit({
                        bases: {
                          ...academic.bases,
                          [scope]: { ...base, [k]: e.target.value },
                        },
                      })
                    }
                  />
                </label>
              ))}
            </div>
            <small>
              Leave both starting fields empty to model only new courses. New
              rows start with an editable 4 units and 3.0 grade points. Exclude
              pass/fail, repeats and transfer credits unless your registrar
              counts them.
            </small>
            {rows.map((row, i) => {
              const patch = (v: Partial<typeof row>) =>
                edit({
                  rows: rows.map((r, j) => (i === j ? { ...r, ...v } : r)),
                });
              return (
                <div className="area" key={i}>
                  <input
                    aria-label="Class name"
                    value={row.title}
                    placeholder="Class name"
                    onChange={(e) => patch({ title: e.target.value })}
                  />
                  <div className="triplet">
                    <label>
                      Units
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={row.units || ""}
                        onChange={(e) => patch({ units: +e.target.value })}
                      />
                    </label>
                    <label>
                      Points
                      <input
                        type="number"
                        step="any"
                        min={0}
                        max={scale}
                        value={row.points}
                        onChange={(e) => patch({ points: +e.target.value })}
                      />
                    </label>
                    <label>
                      Counts for
                      <select
                        value={row.scope}
                        onChange={(e) => patch({ scope: e.target.value })}
                      >
                        {["Elective", "Major", "Minor", "Second major"].map(
                          (s) => (
                            <option key={s}>{s}</option>
                          ),
                        )}
                      </select>
                    </label>
                  </div>
                  {inScope(row.scope) ? (
                    <small>
                      {(() => {
                        const other = project(
                          base,
                          rows.filter((r, j) => j !== i && inScope(r.scope)),
                          scale,
                        );
                        return other?.average != null
                          ? "Without this class: " + other.average.toFixed(2)
                          : base.gpa
                            ? "Without this class: " + base.gpa
                            : "Included in this scenario";
                      })()}
                    </small>
                  ) : (
                    <small>Excluded from this view</small>
                  )}{" "}
                  <button
                    onClick={() =>
                      edit({ rows: rows.filter((_, j) => j !== i) })
                    }
                  >
                    Remove
                  </button>
                </div>
              );
            })}
            <div className="wrap bottom">
              <button onClick={() => add("")}>Add a class</button>
              {classes
                .filter((t) => t && !rows.some((r) => r.title === t))
                .map((t, i) => (
                  <button key={i} onClick={() => add(t)}>
                    + {t}
                  </button>
                ))}
            </div>
            <div className="tint" aria-live="polite">
              {!result ? (
                "Check GPA range, starting units and class credits."
              ) : result.average === null ? (
                "Add a course in this view to see the projection."
              ) : (
                <>
                  <b>
                    {scope} projection · {result.average.toFixed(2)}
                  </b>
                  <p>
                    {result.credits} new units.{" "}
                    {result.needed !== null &&
                      (result.needed > scale
                        ? "Your goal needs more graded credits than this scenario allows."
                        : result.needed <= 0
                          ? "Your starting credits already cover this goal in this scenario."
                          : "Average needed across new courses: " +
                            result.needed.toFixed(2))}
                  </p>
                  {short && (
                    <p>
                      Try a different course mix or add support time before
                      enrolling. Moving the same grades to another term changes
                      timing, not the final average.
                    </p>
                  )}
                </>
              )}
            </div>
            <button className="primary" onClick={save}>
              {saved ? "Saved ✓" : "Save plan"}
            </button>
          </section>
          <section className="card bottom">
            <h2>How to position yourself</h2>
            <p>
              For {role.name}, {angle(major, role)}.{" "}
              {short
                ? "If an application has a firm cutoff, check which GPA it requests and when. "
                : ""}
              Use the requested GPA honestly. Lead with evidence when grades are
              optional.
            </p>
            <label>
              One result you actually achieved
              <textarea
                value={academic.evidence || ""}
                maxLength={500}
                placeholder="What did you do, how and with what result?"
                onChange={(e) => edit({ evidence: e.target.value })}
              />
            </label>
            <div className="tint">{pitch}</div>
            <p>
              To test the career without a full second program, try one course
              in {role.gaps[0] || role.skills[0]} and complete the project
              first.
            </p>
            <h3>Careers that share skills</h3>
            <small>
              Ranked by shared role requirements, then your profile fit. No GPA
              penalty is applied.
            </small>
            {choices.map(({ r, common }) => (
              <div className="area" key={r.name}>
                <b>{r.name}</b>
                <p>
                  Shared skills · {common.join(", ")}.{" "}
                  {r.gaps.length ? "Develop " + r.gaps[0] + ". " : ""}
                  {r.task}.
                </p>
                <button onClick={() => choose(r.name)}>Set as target</button>
              </div>
            ))}
          </section>
        </div>
      </div>
    </>
  );
}
